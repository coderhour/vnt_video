import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-01-pond-shortest-walk';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const POND = '#cfe8ff';
const POND_S = '#5aa0d8';

// ---------- geometry: main figure (maths plane, y up, 110 px per unit) ----------
const U = 110;
const M = (x: number, y: number): Pt => [560 + U * x, 520 - U * y];
const O = M(0, 0);
const R = 220;
const A = M(-4, 0);
const B = M(2, 2);
const P = M(-1, Math.sqrt(3));
const Q = M(0, 2);
const P2 = M(-1, -Math.sqrt(3));
const Q2 = M(2, 0);
const D1: Pt = M(-1, 1);
// the straight segment AB meets the pond at x = (-4 +- sqrt(216)) / 10
const xe = (-4 - Math.sqrt(216)) / 10;
const xl = (-4 + Math.sqrt(216)) / 10;
const ENTRY = M(xe, (xe + 4) / 3);
const EXIT = M(xl, (xl + 4) / 3);
const XMID: Pt = [(ENTRY[0] + EXIT[0]) / 2, (ENTRY[1] + EXIT[1]) / 2];

// variant figure (90 px per unit)
const VU = 90;
const V = (x: number, y: number): Pt => [520 + VU * x, 520 - VU * y];
const VO = V(0, 0);
const VR = 180;
const VA = V(-4, 0);
const VB = V(4, 0);
const VP = V(-1, Math.sqrt(3));
const VP2 = V(1, Math.sqrt(3));

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const pol = (c: Pt, r: number, deg: number): Pt => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] - r * Math.sin((deg * Math.PI) / 180)];
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const glow = (f: number) => 0.6 + 0.4 * Math.abs(Math.sin(f * 0.25));

// ---------- SVG helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 6, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number; w?: number }> = ({ p, color, o, r = 30, w = 7 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />);

/** Arc along a circle between two maths angles (degrees, y up); p = how much of it is drawn. */
const arcD = (c: Pt, r: number, a0: number, a1: number, p = 1) => {
  const e = a0 + (a1 - a0) * p;
  const s = pol(c, r, a0);
  const t = pol(c, r, e);
  const large = Math.abs(e - a0) > 180 ? 1 : 0;
  const sweep = e < a0 ? 1 : 0;
  return `M ${s[0]} ${s[1]} A ${r} ${r} 0 ${large} ${sweep} ${t[0]} ${t[1]}`;
};
const Arc: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ c, r, a0, a1, color, w = 6, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <path d={arcD(c, r, a0, a1, p)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Wedge: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; o?: number; fo?: number }> = ({ c, r, a0, a1, color, o = 1, fo = 0.35 }) => {
  if (o <= 0) return null;
  const s = pol(c, r, a0);
  const t = pol(c, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 < a0 ? 1 : 0;
  return <path d={`M ${c[0]} ${c[1]} L ${s[0]} ${s[1]} A ${r} ${r} 0 ${large} ${sweep} ${t[0]} ${t[1]} Z`} fill={color} fillOpacity={fo * o} stroke={color} strokeWidth={3} strokeOpacity={o} />;
};

const Tri: React.FC<{ pts: Pt[]; color: string; o?: number; fo?: number }> = ({ pts, color, o = 1, fo = 0.2 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} fillOpacity={fo * o} stroke="none" />;

const RightBox: React.FC<{ at: Pt; toward: Pt; along: Pt; o?: number; s?: number; color?: string; w?: number }> = ({ at: t, toward, along, o = 1, s = 24, color = C.ink, w = 4 }) => {
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return o <= 0 ? null : <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

/** n equal tick marks across the middle of segment pq. */
const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o?: number }> = ({ p, q, n, color, o = 1 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const [mx, my] = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 16;
        return <line key={i} x1={mx + ux * c - uy * 16} y1={my + uy * c + ux * 16} x2={mx + ux * c + uy * 16} y2={my + uy * c - ux * 16} />;
      })}
    </g>
  );
};

// ---------- the base figure ----------
const Pond: React.FC<{ c: Pt; r: number; hl?: number; dim?: boolean }> = ({ c, r, hl = 0, dim }) => (
  <>
    {hl > 0 && <circle cx={c[0]} cy={c[1]} r={r + 14} fill="none" stroke={POND_S} strokeWidth={18} opacity={hl * 0.45} />}
    <circle cx={c[0]} cy={c[1]} r={r} fill={POND} fillOpacity={dim ? 0.6 : 1} stroke={POND_S} strokeWidth={3 + hl * 4} />
  </>
);

type BaseProps = { coords?: number; aOn?: number; bOn?: number; showO?: boolean; hl?: number; children?: React.ReactNode; under?: React.ReactNode };
const Base: React.FC<BaseProps> = ({ coords = 0, aOn = 0, bOn = 0, showO = true, hl = 0, children, under }) => (
  <>
    <g stroke="#999" strokeWidth={2} opacity={0.8}>
      <line x1={70} y1={O[1]} x2={900} y2={O[1]} />
      <line x1={O[0]} y1={790} x2={O[0]} y2={230} />
    </g>
    <Pond c={O} r={R} hl={hl} />
    {under}
    {children}
    <Dot p={A} color={C.ink} r={11} />
    <Dot p={B} color={C.ink} r={11} />
    <Ring p={A} color={RED} o={aOn} r={26 + 18 * (1 - aOn)} />
    <Ring p={B} color={RED} o={bOn} r={26 + 18 * (1 - bOn)} />
    {coords < 1 ? (
      <>
        <Lbl p={[A[0] - 6, A[1] + 48]} text="A" o={1 - coords} />
        <Lbl p={[B[0] + 44, B[1] - 30]} text="B" o={1 - coords} />
      </>
    ) : null}
    {coords > 0 && (
      <>
        <Lbl p={[40, A[1] + 50]} text="A(−4, 0)" size={48} anchor="start" o={coords} />
        <Lbl p={[B[0] + 70, B[1] - 40]} text="B(2, 2)" size={48} o={coords} />
      </>
    )}
    {showO && (
      <>
        <Dot p={O} color={C.ink} r={7} />
        <Lbl p={[O[0] + 28, O[1] + 32]} text="O" size={48} />
      </>
    )}
  </>
);

// ---------- path: A -> P, arc P -> Q, Q -> B ----------
const Path: React.FC<{ o?: number; colored?: number; w?: number; pAP?: number; pArc?: number; pQB?: number; hlAP?: number; hlArc?: number; hlQB?: number }> = ({ o = 1, colored = 0, w = 7, pAP = 1, pArc = 1, pQB = 1, hlAP = 0, hlArc = 0, hlQB = 0 }) => {
  const parts: { col: string; hl: number; node: (c: string, op: number, ww: number) => React.ReactNode }[] = [
    { col: GREEN, hl: hlAP, node: (c, op, ww) => <Seg a={A} b={P} color={c} w={ww} o={op} p={pAP} /> },
    { col: AMB, hl: hlArc, node: (c, op, ww) => <Arc c={O} r={R} a0={120} a1={90} color={c} w={ww} o={op} p={pArc} /> },
    { col: VIO, hl: hlQB, node: (c, op, ww) => <Seg a={Q} b={B} color={c} w={ww} o={op} p={pQB} /> },
  ];
  return (
    <>
      {parts.map((pt, i) => (
        <g key={i}>
          {pt.node(GREEN, o * (1 - colored), w + pt.hl * 6)}
          {pt.node(pt.col, o * colored, w + pt.hl * 6)}
        </g>
      ))}
    </>
  );
};

// the string: a bowed curve that tightens onto the path
const NPTS = 90;
const finalPts: Pt[] = (() => {
  const out: Pt[] = [];
  const nA = 36, nArc = 18, nQB = 36;
  for (let i = 0; i < nA; i++) out.push(lerp(A, P, i / nA));
  for (let i = 0; i < nArc; i++) out.push(pol(O, R, 120 - (30 * i) / nArc));
  for (let i = 0; i <= nQB; i++) out.push(lerp(Q, B, i / nQB));
  return out;
})();
const bowCtrl: Pt = [420, -60];
const bowPts: Pt[] = finalPts.map((_, i) => {
  const t = i / (finalPts.length - 1);
  return [(1 - t) * (1 - t) * A[0] + 2 * t * (1 - t) * bowCtrl[0] + t * t * B[0], (1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * bowCtrl[1] + t * t * B[1]] as Pt;
});
void NPTS;
const String_: React.FC<{ e: number; o: number }> = ({ e, o }) =>
  o <= 0 ? null : (
    <polyline
      points={finalPts.map((p, i) => lerp(bowPts[i], p, e).join(',')).join(' ')}
      fill="none"
      stroke={GREEN}
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={o}
    />
  );

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 980, size = 58, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; color?: string; start: number; out?: number; children: React.ReactNode; size?: number }> = ({ x = 980, y, w = 880, color = VIO, start, out, children, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, ...s, opacity: o, background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '14px 30px', fontSize: size, fontWeight: 800, color, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', lineHeight: 1.3 }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = [
  '2+2\\sqrt3+\\dfrac{\\pi}{6}',
  '2\\sqrt{10}',
  '2+2\\sqrt3+\\dfrac{\\pi}{3}',
  '2+2\\sqrt3+\\dfrac{\\pi}{2}',
  '2+2\\sqrt3+\\dfrac{4\\pi}{3}',
];
const CH_FLAT = CH.map((t) => t.replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/, '$1/$2'));
const ChoiceChips: React.FC<{ flat?: boolean; x: number; y: number; w?: number; size?: number; start: (i: number) => number; right?: number }> = ({ flat, x, y, w = 900, size = 46, start, right }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {(flat ? CH_FLAT : CH).map((tex, i) => {
        const g = i === 2 && right !== undefined ? ease(f, right, 8) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0 ? C.green : C.card, color: g > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size - 8, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ opacity: 0.6, fontSize: 32 }}>{'ABCDE'[i]}</span>
            <Tex tex={tex} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, 8, at(scene, 0, 0.45) - 8);
  const lab = ease(f, at(scene, 0, 0.3), 12);
  const chip = ease(f, at(scene, 0, 0.3), 12);
  const t = f - at(scene, 0, 0.72);
  const cross = ease(f, at(scene, 0, 0.78), 8);
  const rings = [0, 7, 14].map((d) => {
    const k = t - d;
    return k > 0 && k < 36 ? { r: 14 + k * 3.2, o: 1 - k / 36 } : null;
  });
  return (
    <>
      <Stage>
        <Base>
          <Seg a={A} b={B} color={RED} w={6} dash="18 12" p={draw} />
          <Lbl p={[330, 372]} text="2√10" color={RED} size={56} o={lab} />
          {rings.map((r, i) => r && <Ring key={i} p={ENTRY} color={POND_S} o={r.o} r={r.r} w={6} />)}
          <XMark at={XMID} size={64} opacity={cross} />
        </Base>
      </Stage>
      <div style={{ position: 'absolute', left: 1080, top: 260, opacity: chip, transform: `scale(${0.85 + 0.15 * chip})`, background: C.card, border: `8px solid ${RED}`, borderRadius: 36, padding: '16px 64px', color: RED, boxShadow: '0 10px 40px rgba(239,67,67,0.2)' }}>
        <Tex tex="2\sqrt{10}" size={130} />
      </div>
      <svg width={520} height={300} viewBox="0 0 520 300" style={{ position: 'absolute', left: 1080, top: 250, opacity: cross }}>
        <path d="M 60 30 L 460 270 M 460 30 L 60 270" stroke={RED} strokeWidth={22} strokeLinecap="round" />
      </svg>
      <Text x={1080} y={600} w={760} size={52} weight={900} color={RED} style={fadeUp(f, at(scene, 0, 0.6))}>
        straight through the pond!
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hlPond = pulse(f, at(scene, 0, 0.35), at(scene, 0, 0.9));
  const hlA = pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.6));
  const hlB = pulse(f, at(scene, 1, 0.6), at(scene, 1, 0.95));
  const sh = ease(f, at(scene, 2, 0.25), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 120, width: 920, background: C.card, borderRadius: 32, padding: '24px 38px', fontSize: 40, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A round pond is the disk <Mark on={at(scene, 0, 0.35)}><Tex tex="x^2+y^2\le 4" size={48} /></Mark>. A walker goes from{' '}
        <Mark on={at(scene, 1, 0.3)}><Tex tex="(-4,0)" size={42} /> to <Tex tex="(2,2)" size={48} /></Mark> without stepping into the pond.{' '}
        <Mark on={at(scene, 2, 0.25)}>What is the length of the shortest possible path?</Mark>
      </div>
      <ChoiceChips x={960} y={440} start={(i) => (i < 2 ? at(scene, 3, 0.1 + i * 0.4) : at(scene, 2 + i, 0.1))} />
      <Stage>
        <Base coords={1} hl={hlPond} aOn={hlA} bOn={hlB}>
          <Seg a={A} b={B} color={GREEN} w={5} o={0} />
          <Lbl p={[O[0] + 120, O[1] + 130]} text="" o={sh * 0} />
        </Base>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.55)) * glow(f);
  const rad = ease(f, at(scene, 0, 0.25), 14);
  const aOn = pulse(f, at(scene, 1, 0.15), at(scene, 1, 0.4));
  const bOn = pulse(f, at(scene, 1, 0.4), at(scene, 1, 0.65));
  const edge = ease(f, at(scene, 1, 0.7), 10);
  const r225 = pol(O, R, 225);
  return (
    <>
      <Stage>
        <Base coords={ease(f, at(scene, 1, 0.1), 10)} hl={hl} aOn={aOn} bOn={bOn}>
          <Seg a={O} b={r225} color={C.ink} w={6} p={rad} />
          <Lbl p={[470, 650]} text="2" size={52} o={rad} />
        </Base>
        <g opacity={edge}>
          <circle cx={O[0] + R} cy={O[1]} r={14} fill={AMB} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 810, top: 560, opacity: edge, background: AMB, color: '#fff', borderRadius: 999, padding: '6px 22px', fontSize: 42, fontWeight: 900 }}>edge OK</div>
      <Eq y={170} start={at(scene, 0, 0.3)} tex="x^2+y^2\le 4" size={68} />
      <Text x={980} y={290} w={880} size={50} weight={800} style={fadeUp(f, at(scene, 0, 0.5))}>
        a circle of radius <span style={{ color: POND_S }}>2</span> around <span style={{ color: C.ink }}>O</span>
      </Text>
      <Eq y={430} start={at(scene, 1, 0.12)} tex="A(-4,0)\ \to\ B(2,2)" size={64} />
      <Card y={680} x={980} w={760} color={AMB} start={at(scene, 1, 0.7)}>
        edge allowed: touching is fine
      </Card>
    </>
  );
};

const makePause = (fig: 'main' | 'variant'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{fig === 'main' ? <Base coords={1} /> : <VBase coords={1} />}</Stage>
      {fig === 'main' && <ChoiceChips flat x={960} y={104} w={920} size={48} start={() => 0} />}
      {fig === 'variant' && (
        <div style={{ position: 'absolute', left: 980, top: 150, width: 880, ...fadeUp(f, 0) }}>
          <Tex tex="A(-4,0)\ \to\ B(4,0)" size={62} />
          <div style={{ fontSize: 46, fontWeight: 800, marginTop: 8 }}>same pond, radius 2: shortest path?</div>
        </div>
      )}
      <Countdown scene={scene} seconds={5} x={1420} y={652} tick={TICK} />
    </>
  );
};

const Blocked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const red = ease(f, 6, 18);
  const redO = 1 - 0.7 * ease(f, at(scene, 2, 0.0), 12);
  const tri = ease(f, at(scene, 0, 0.4), 12);
  const dotO = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0.05), 12));
  const seg = ease(f, at(scene, 1, 0.35), 12) * (1 - ease(f, at(scene, 2, 0.05), 12));
  const sOn = ease(f, at(scene, 2, 0.05), 8);
  const tight = ease(f, at(scene, 2, 0.2), 60);
  const colored = ease(f, at(scene, 3, 0.02), 8);
  const h1 = pulse(f, at(scene, 3, 0.05), at(scene, 3, 0.33));
  const h2 = pulse(f, at(scene, 3, 0.33), at(scene, 3, 0.62));
  const h3 = pulse(f, at(scene, 3, 0.62), at(scene, 3, 0.95));
  const l1 = ease(f, at(scene, 3, 0.05), 8);
  const l2 = ease(f, at(scene, 3, 0.33), 8);
  const l3 = ease(f, at(scene, 3, 0.62), 8);
  const lblOut = 1 - ease(f, at(scene, 4, 0.0), 8);
  const rad = ease(f, at(scene, 4, 0.1), 14);
  const box = ease(f, at(scene, 4, 0.4), 10);
  const aP = [A[0] + (D1[0] - A[0]), A[1]] as Pt;
  return (
    <>
      <Stage>
        <Base>
          <Seg a={A} b={B} color={RED} w={6} dash="18 12" p={red} o={redO} />
          {/* slope triangle: 3 across, 1 up */}
          <path d={`M ${A[0]} ${A[1]} L ${aP[0]} ${aP[1]} L ${D1[0]} ${D1[1]}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" opacity={tri * (1 - 0.6 * ease(f, at(scene, 2, 0.05), 12))} />
          <Lbl p={[285, 558]} text="3" color={AMB} size={52} o={tri * (1 - ease(f, at(scene, 2, 0.05), 12))} />
          <Lbl p={[488, 465]} text="1" color={AMB} size={52} o={tri * (1 - ease(f, at(scene, 2, 0.05), 12))} />
          {/* the point (-1, 1) */}
          <Seg a={O} b={D1} color={C.muted} w={6} p={seg} />
          <Dot p={D1} color={RED} r={13} o={dotO} />
          <Lbl p={[385, 372]} text="(−1, 1)" size={48} o={dotO} />
          <Lbl p={[549, 432]} text="√2" color={C.muted} size={48} o={seg} />
          {/* the string */}
          <String_ e={tight} o={sOn} />
          <Path o={colored} colored={1} hlAP={h1} hlArc={h2} hlQB={h3} />
          <Lbl p={[232, 372]} text="tangent" color={GREEN} size={48} o={l1 * lblOut} />
          <Lbl p={[488, 252]} text="arc" color={AMB} size={48} o={l2 * lblOut} />
          <Lbl p={[672, 252]} text="tangent" color={VIO} size={48} o={l3 * lblOut} />
          {/* radii + right angles */}
          <Seg a={O} b={P} color={C.ink} w={5} p={rad} />
          <Seg a={O} b={Q} color={C.ink} w={5} p={rad} />
          <RightBox at={P} toward={O} along={A} o={box} />
          <RightBox at={Q} toward={O} along={B} o={box} />
          <Dot p={P} color={C.ink} r={9} o={rad} />
          <Dot p={Q} color={C.ink} r={9} o={rad} />
          <Lbl p={[P[0] - 24, P[1] - 30]} text="P" o={rad} />
          <Lbl p={[Q[0] + 4, Q[1] - 32]} text="Q" o={rad} />
        </Base>
      </Stage>
      <Card y={170} w={800} color={AMB} start={at(scene, 0, 0.35)} out={at(scene, 2, 0.05)}>
        up 1 for every 3 across
      </Card>
      <Eq y={330} x={980} start={at(scene, 1, 0.55)} tex="\sqrt2 < 2" size={70} out={at(scene, 2, 0.05)} />
      <Pill x={1330} y={338} color={RED} style={{ ...fadeUp(f, at(scene, 1, 0.75)), opacity: (fadeUp(f, at(scene, 1, 0.75)).opacity as number) * (1 - ease(f, at(scene, 2, 0.05), 10)) }}>inside!</Pill>
      <Card y={170} w={820} color={GREEN} start={at(scene, 2, 0.1)} out={at(scene, 3, 0.9)}>
        a string pulled tight around the pond
      </Card>
      <Card y={330} w={820} color={VIO} start={at(scene, 3, 0.1)} out={at(scene, 4, 0.0)}>
        straight, then arc, then straight
      </Card>
      <Eq y={330} start={at(scene, 4, 0.4)} tex="\text{tangent} \perp \text{radius}" size={64} />
    </>
  );
};

/** Faint context path for the tangent scenes. */
const Ctx: React.FC<{ o?: number }> = ({ o = 0.4 }) => <Path o={o} w={6} />;

const TangentA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = ease(f, at(scene, 0, 0.1), 12);
  const l1 = ease(f, at(scene, 0, 0.3), 10);
  const box = ease(f, at(scene, 1, 0.15), 10);
  const ap = ease(f, at(scene, 2, 0.2), 10);
  const tag = ease(f, at(scene, 3, 0.15), 10);
  const a60 = ease(f, at(scene, 4, 0.1), 14);
  const a120 = ease(f, at(scene, 4, 0.55), 18);
  const pl = ease(f, at(scene, 5, 0.1), 10);
  return (
    <>
      <Stage>
        <Base>
          <Ctx />
          <Tri pts={[O, P, A]} color={GREEN} o={tri} fo={0.2} />
          <Seg a={A} b={O} color={C.ink} w={6} o={tri} />
          <Seg a={O} b={P} color={C.ink} w={6} o={tri} />
          <Seg a={A} b={P} color={GREEN} w={9} o={tri} />
          <Lbl p={[340, 560]} text="4" size={52} o={l1} />
          <Lbl p={[520, 385]} text="2" size={52} o={l1} />
          <RightBox at={P} toward={O} along={A} o={box} />
          <Lbl p={[225, 372]} text="2√3" color={GREEN} size={52} o={ap} />
          <Arc c={O} r={62} a0={180} a1={120} color={RED} w={7} p={a60} o={a60} />
          <Lbl p={[444, 487]} text="60°" color={RED} size={48} o={a60} />
          <Arc c={O} r={84} a0={0} a1={120} color={VIO} w={7} p={a120} o={a120} />
          <Lbl p={pol(O, 128, 50)} text="120°" color={VIO} size={48} o={a120} />
          <Dot p={P} color={C.ink} r={10} o={tri} />
          <Lbl p={[P[0] - 30, P[1] - 12]} text="P" o={tri} />
          <Lbl p={[275, 312]} text="(−1, √3)" size={48} o={pl} />
        </Base>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.3)} tex="OA = 4,\quad OP = 2" size={60} />
      <Eq y={260} start={at(scene, 1, 0.45)} tex="AP^2 = 4^2 - 2^2 = 16 - 4 = 12" size={56} />
      <Eq y={370} start={at(scene, 2, 0.3)} tex="AP = \sqrt{12} = 2\sqrt3" size={60} />
      <Card y={490} w={760} color={GREEN} start={at(scene, 3, 0.2)}>
        <Tex tex="2" size={46} /> is half of <Tex tex="4" size={46} />: a 30-60-90 triangle
      </Card>
      <Eq y={680} start={at(scene, 4, 0.2)} tex="\text{over the top: } 120^\circ" size={56} out={at(scene, 5, 0.05)} />
      <Eq y={680} start={at(scene, 5, 0.1)} tex="P = (-1,\ \sqrt3)" size={62} />
      <div style={{ opacity: tag * 0 }} />
    </>
  );
};

const TangentB: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = ease(f, at(scene, 0, 0.1), 12);
  const l1 = ease(f, at(scene, 0, 0.55), 10);
  const bq = ease(f, at(scene, 1, 0.4), 10);
  const eqL = ease(f, at(scene, 2, 0.15), 10);
  const line = ease(f, at(scene, 3, 0.1), 18);
  const touch = ease(f, at(scene, 3, 0.5), 10);
  const a90 = ease(f, at(scene, 4, 0.1), 14);
  const bx = ease(f, at(scene, 1, 0.2), 10);
  return (
    <>
      <Stage>
        <Base>
          <Ctx />
          <Tri pts={[O, Q, B]} color={VIO} o={tri} fo={0.2} />
          <Seg a={[300, Q[1]]} b={[880, Q[1]]} color={C.muted} w={4} dash="12 10" p={line} o={line * 0.9} />
          <Seg a={O} b={Q} color={C.ink} w={6} o={tri} />
          <Seg a={O} b={B} color={C.ink} w={6} o={tri} />
          <Seg a={Q} b={B} color={VIO} w={9} o={tri} />
          <RightBox at={Q} toward={O} along={B} o={bx} />
          <Lbl p={[708, 440]} text="√8" size={50} o={l1} />
          <Lbl p={[672, 258]} text="2" color={VIO} size={52} o={bq} />
          <Lbl p={[505, 412]} text="2" size={52} o={eqL} />
          <Ticks p={O} q={Q} n={1} color={C.ink} o={eqL} />
          <Ticks p={Q} q={B} n={1} color={VIO} o={eqL} />
          <Dot p={Q} color={C.ink} r={10} o={tri} />
          <Ring p={Q} color={AMB} o={pulse(f, at(scene, 3, 0.45), at(scene, 3, 0.85))} r={26} />
          <Lbl p={[Q[0] - 4, Q[1] - 38]} text="Q" size={48} o={tri * (1 - touch)} />
          <Lbl p={[Q[0] - 4, Q[1] - 38]} text="Q(0, 2)" size={48} o={touch} />
          <Lbl p={[340, 268]} text="y = 2" color={C.muted} size={48} o={line} />
          <Arc c={O} r={72} a0={0} a1={90} color={RED} w={7} p={a90} o={a90} />
          <Lbl p={pol(O, 116, 18)} text="90°" color={RED} size={48} o={a90} />
        </Base>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.25)} tex="OB = \sqrt{2^2+2^2} = \sqrt8" size={58} />
      <Eq y={260} start={at(scene, 1, 0.3)} tex="BQ^2 = 8 - 4 = 4" size={60} />
      <Eq y={360} start={at(scene, 1, 0.65)} tex="BQ = 2" size={60} />
      <Card y={470} w={800} color={VIO} start={at(scene, 2, 0.25)}>
        two equal legs: a 45-45-90 triangle
      </Card>
      <Card y={645} w={800} color={C.muted} start={at(scene, 3, 0.2)}>
        the line <Tex tex="y=2" size={46} /> just touches the pond at Q
      </Card>
    </>
  );
};

const ArcScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glowArc = pulse(f, at(scene, 0, 0.05), at(scene, 0, 0.5)) * 1;
  const radii = ease(f, at(scene, 0, 0.2), 12);
  const w30 = ease(f, at(scene, 0, 0.55), 12);
  const w2 = ease(f, at(scene, 1, 0.05), 14);
  const rev = ease(f, at(scene, 4, 0.1), 10);
  return (
    <>
      <Stage>
        <Base>
          <Path o={1} colored={1} hlArc={Math.max(glowArc, w2 * 0.5)} />
          <Seg a={O} b={P} color={C.ink} w={5} p={radii} />
          <Seg a={O} b={Q} color={C.ink} w={5} p={radii} />
          <Wedge c={O} r={R} a0={120} a1={90} color={AMB} o={Math.max(w30, w2)} fo={0.4} />
          <Dot p={P} color={C.ink} r={9} o={radii} />
          <Dot p={Q} color={C.ink} r={9} o={radii} />
          <Lbl p={[P[0] - 30, P[1] - 12]} text="P" o={radii} />
          <Lbl p={[Q[0] + 16, Q[1] - 32]} text="Q" o={radii} />
          <Lbl p={pol(O, 150, 105)} text="30°" color={AMB} size={48} o={w30} />
          <Ring p={[O[0], O[1]]} color={GREEN} o={rev * 0} />
        </Base>
      </Stage>
      <Eq y={110} start={at(scene, 0, 0.45)} tex="120^\circ - 90^\circ = 30^\circ" size={58} />
      <Eq y={200} start={at(scene, 1, 0.2)} tex="\dfrac{30}{360} = \dfrac{1}{12}" size={58} />
      <Eq y={365} start={at(scene, 2, 0.1)} tex="2\pi\cdot 2 = 4\pi" size={58} />
      <Eq y={445} start={at(scene, 2, 0.6)} tex="\dfrac{4\pi}{12} = \dfrac{\pi}{3}" size={58} />
      <Eq y={610} start={at(scene, 3, 0.2)} tex={`{\\color{#7b61ff}2} + {\\color{#0cc281}2\\sqrt3} + {\\color{#f59f0a}\\dfrac{\\pi}{3}}`} size={72} out={at(scene, 4, 0.1)} />
      <div style={{ position: 'absolute', left: 980, top: 610, opacity: rev, background: C.green, color: '#fff', borderRadius: 24, padding: '10px 30px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 10px 30px rgba(33,196,93,0.35)' }}>
        <span style={{ fontSize: 40, fontWeight: 900, opacity: 0.8 }}>C</span>
        <Tex tex="2+2\sqrt3+\dfrac{\pi}{3}" size={66} />
      </div>
      <Answer x={1710} y={760} value="C" start={at(scene, 4, 0.82)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const oRing = pulse(f, at(scene, 0, 0.2), at(scene, 0, 0.8));
  const rays = ease(f, at(scene, 1, 0.15), 14);
  const big = ease(f, at(scene, 1, 0.5), 18);
  const bigOut = 1 - ease(f, at(scene, 2, 0.05), 10);
  const w = ease(f, at(scene, 2, 0.15), 12);
  const w2 = ease(f, at(scene, 2, 0.45), 12);
  const w3 = ease(f, at(scene, 2, 0.7), 12);
  const q = ease(f, at(scene, 3, 0.15), 10);
  const bot = ease(f, at(scene, 4, 0.1), 24);
  const botW = ease(f, at(scene, 5, 0.6), 12);
  const bw1 = ease(f, at(scene, 5, 0.1), 12);
  const bw2 = ease(f, at(scene, 5, 0.3), 12);
  const tf = 1 - 0.75 * ease(f, at(scene, 4, 0.05), 12);
  const topFade = 1 - 0.5 * ease(f, at(scene, 4, 0.05), 12);
  const tip = ease(f, at(scene, 6, 0.1), 10);
  return (
    <>
      <Stage>
        <Base>
          <Path o={0.5 * topFade} colored={0} w={5} />
          <Seg a={O} b={A} color={C.ink} w={6} p={rays} />
          <Seg a={O} b={B} color={C.ink} w={6} p={rays} />
          <Arc c={O} r={64} a0={180} a1={45} color={RED} w={8} p={big} o={big * bigOut} />
          <Lbl p={pol(O, 112, 112)} text="135°" color={RED} size={48} o={big * bigOut} />
          <Wedge c={O} r={170} a0={180} a1={120} color={GREEN} o={w * tf} fo={0.35} />
          <Wedge c={O} r={170} a0={120} a1={90} color={AMB} o={w2 * tf} fo={0.45} />
          <Wedge c={O} r={170} a0={90} a1={45} color={VIO} o={w3 * tf} fo={0.35} />
          <Lbl p={pol(O, 118, 152)} text="60°" color={GREEN} size={48} o={w * tf} />
          <Lbl p={pol(O, 130, 68)} text="45°" color={VIO} size={48} o={w3 * tf} />
          <Lbl p={pol(O, 196, 105)} text={q > 0.5 ? '30°' : '?'} color={AMB} size={48} o={w2 * tf} />
          <Seg a={O} b={P} color={C.ink} w={4} o={w} />
          <Seg a={O} b={Q} color={C.ink} w={4} o={w2} />
          {/* bottom route */}
          <Seg a={A} b={P2} color={VIO} w={7} dash="16 10" p={bot} o={bot} />
          <Arc c={O} r={R} a0={240} a1={360} color={VIO} w={7} dash="16 10" p={bot} o={bot} />
          <Seg a={Q2} b={B} color={VIO} w={7} dash="16 10" p={bot} o={bot} />
          <Wedge c={O} r={R} a0={180} a1={240} color={GREEN} o={bw1} fo={0.35} />
          <Wedge c={O} r={R} a0={0} a1={45} color={VIO} o={bw2} fo={0.35} />
          <Lbl p={pol(O, 118, 207)} text="60°" color={GREEN} size={48} o={bw1} />
          <Lbl p={pol(O, 140, 22)} text="45°" color={VIO} size={48} o={bw2} />
          <Wedge c={O} r={R} a0={240} a1={360} color={AMB} o={botW} fo={0.25} />
          <Lbl p={pol(O, 120, 300)} text="120°" color={AMB} size={48} o={botW} />
          <Dot p={P2} color={C.ink} r={9} o={bot} />
          <Dot p={Q2} color={C.ink} r={9} o={bot} />
          <Lbl p={[P2[0] - 20, P2[1] + 34]} text="P′" size={48} o={bot} />
          <Lbl p={[Q2[0] + 38, Q2[1] + 30]} text="Q′" size={48} o={bot} />
          <Ring p={O} color={RED} o={oRing} r={30 + 16 * (1 - oRing)} />
        </Base>
      </Stage>
      <Eq y={130} start={at(scene, 1, 0.5)} tex="180^\circ - 45^\circ = 135^\circ" size={56} />
      <Eq y={230} start={at(scene, 2, 0.4)} tex="{\color{#0cc281}60^\circ} \;+\; ? \;+\; {\color{#7b61ff}45^\circ} = 135^\circ" size={54} />
      <Eq y={335} start={at(scene, 3, 0.3)} tex="135 - 60 - 45 = 30^\circ" size={58} />
      <Eq y={440} start={at(scene, 4, 0.4)} tex="360^\circ - 135^\circ = 225^\circ" size={56} />
      <Eq y={540} start={at(scene, 5, 0.4)} tex="225^\circ - 60^\circ - 45^\circ = 120^\circ" size={56} />
      <Card y={670} w={820} color={GREEN} start={at(scene, 6, 0.3)}>
        Pick it when: the angles are friendly
      </Card>
      <div style={{ opacity: tip * 0 }} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // B
  const bLine = ease(f, 6, 14);
  const bTri = ease(f, at(scene, 0, 0.2), 12);
  const bX = ease(f, at(scene, 1, 0.15), 8);
  const bOut = ease(f, at(scene, 2, 0.0), 10);
  // A
  const aC = ease(f, at(scene, 2, 0.35), 14) * (1 - ease(f, at(scene, 5, 0.0), 10));
  const a2 = ease(f, at(scene, 3, 0.25), 14) * (1 - ease(f, at(scene, 5, 0.0), 10));
  const aOut = 1 - ease(f, at(scene, 5, 0.0), 10);
  // D
  const dW = ease(f, at(scene, 5, 0.2), 14);
  const dOut = 1 - ease(f, at(scene, 6, 0.0), 10);
  // E
  const eP = ease(f, at(scene, 6, 0.1), 24);
  const eW = ease(f, at(scene, 6, 0.45), 12);
  const nl = ease(f, at(scene, 4, 0.1), 12);
  const stamp = ease(f, at(scene, 4, 0.75), 8);
  const NX = (v: number) => 1060 + (v - 5.9) * 1100;
  const ctxO = 0.4 * ease(f, at(scene, 2, 0.0), 10);
  return (
    <>
      <Stage>
        <Base>
          <Path o={ctxO * (1 - ease(f, at(scene, 5, 0.0), 10) * 0) * (aOut > 0.5 || dOut > 0.5 ? 1 : 0)} w={5} />
          {/* B: the straight segment */}
          <Seg a={A} b={B} color={RED} w={6} dash="18 12" p={bLine} o={1 - bOut}  />
          <path d={`M ${A[0]} ${A[1]} L ${B[0]} ${A[1]} L ${B[0]} ${B[1]}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" opacity={bTri * (1 - bOut)} />
          <Lbl p={[450, 560]} text="6" color={AMB} size={52} o={bTri * (1 - bOut)} />
          <Lbl p={[826, 410]} text="2" color={AMB} size={52} o={bTri * (1 - bOut)} />
          <XMark at={XMID} size={64} opacity={bX * (1 - bOut)} />
          {/* A: the radius-1 arc */}
          <circle cx={O[0]} cy={O[1]} r={U} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={aC * 0.9} />
          <Wedge c={O} r={U} a0={120} a1={90} color={RED} o={aC} fo={0.35} />
          <Arc c={O} r={U} a0={120} a1={90} color={RED} w={10} o={aC} />
          <Lbl p={[O[0] - 90, O[1] + 70]} text="radius 1" color={RED} size={48} o={aC} />
          <Arc c={O} r={R} a0={120} a1={90} color={AMB} w={12} o={a2} />
          <Lbl p={[500, 262]} text="×2" color={AMB} size={56} o={a2} />
          {/* D: the 45 degree arc */}
          <Wedge c={O} r={R} a0={90} a1={45} color={VIO} o={dW * dOut} fo={0.35} />
          <Arc c={O} r={R} a0={90} a1={45} color={VIO} w={12} o={dW * dOut} />
          <Lbl p={pol(O, 150, 67)} text="45°" color={VIO} size={48} o={dW * dOut} />
          {/* E: the bottom route */}
          <Seg a={A} b={P2} color={VIO} w={7} dash="16 10" p={eP} o={eP} />
          <Arc c={O} r={R} a0={240} a1={360} color={VIO} w={9} dash="16 10" p={eP} o={eP} />
          <Seg a={Q2} b={B} color={VIO} w={7} dash="16 10" p={eP} o={eP} />
          <Wedge c={O} r={R} a0={240} a1={360} color={VIO} o={eW} fo={0.25} />
          <Lbl p={pol(O, 120, 300)} text="120°" color={VIO} size={48} o={eW} />
        </Base>
      </Stage>
      {/* B card */}
      <Pill x={980} y={140} color={RED} style={{ ...fadeUp(f, at(scene, 0, 0.05)), opacity: (fadeUp(f, at(scene, 0, 0.05)).opacity as number) * (1 - bOut) }}>Choice B</Pill>
      <Eq y={260} start={at(scene, 0, 0.45)} tex="\sqrt{6^2+2^2} = \sqrt{40} = 2\sqrt{10}" size={58} out={at(scene, 2, 0.0)} />
      <Card y={400} w={820} color={RED} start={at(scene, 1, 0.1)} out={at(scene, 2, 0.0)}>
        crosses the pond: not allowed
      </Card>
      {/* A card */}
      <Pill x={980} y={140} color={RED} style={{ ...fadeUp(f, at(scene, 2, 0.05)), opacity: (fadeUp(f, at(scene, 2, 0.05)).opacity as number) * (1 - ease(f, at(scene, 5, 0.0), 10)) * ease(f, at(scene, 2, 0.05), 10) }}>Choice A</Pill>
      <Eq y={228} start={at(scene, 2, 0.45)} tex="\dfrac{30}{360}\cdot 2\pi\cdot 1 = \dfrac{\pi}{6}" size={56} out={at(scene, 5, 0.0)} />
      <Eq y={378} start={at(scene, 3, 0.3)} tex="\text{radius } 2:\ \times 2" size={56} out={at(scene, 5, 0.0)} />
      <svg width={900} height={360} viewBox="980 400 900 360" style={{ position: 'absolute', left: 980, top: 400, opacity: nl * aOut }}>
        <line x1={NX(5.9)} y1={540} x2={NX(6.6)} y2={540} stroke={C.ink} strokeWidth={5} />
        {[5.99, 6, 6.32, 6.51].map((v, i) => (
          <line key={i} x1={NX(v)} y1={520} x2={NX(v)} y2={560} stroke={i === 1 ? C.muted : [RED, C.muted, RED, GREEN][i]} strokeWidth={i === 1 ? 4 : 7} />
        ))}
        <Lbl p={[NX(5.99) - 20, 480]} text="A ≈ 5.99" color={RED} size={48} />
        <Lbl p={[NX(6), 596]} text="6" color={C.muted} size={48} />
        <Lbl p={[NX(6.32) + 10, 480]} text="2√10 ≈ 6.32" color={RED} size={48} />
        <Lbl p={[NX(6.51) + 6, 596]} text="C ≈ 6.51" color={GREEN} size={48} />
      </svg>
      <div style={{ position: 'absolute', left: 1000, top: 640, opacity: stamp * aOut, transform: `rotate(-6deg) scale(${1.4 - 0.4 * stamp})`, border: `8px solid ${RED}`, color: RED, borderRadius: 18, padding: '4px 30px', fontSize: 72, fontWeight: 900 }}>Impossible!</div>
      {/* D card */}
      <Pill x={980} y={140} color={RED} style={{ ...fadeUp(f, at(scene, 5, 0.05)), opacity: (fadeUp(f, at(scene, 5, 0.05)).opacity as number) * dOut }}>Choice D</Pill>
      <Eq y={260} start={at(scene, 5, 0.3)} tex="\dfrac{45}{360}\cdot 4\pi = \dfrac{\pi}{2}" size={58} out={at(scene, 6, 0.0)} />
      <Card y={450} w={820} color={RED} start={at(scene, 5, 0.55)} out={at(scene, 6, 0.0)}>
        45° is the wrong arc
      </Card>
      {/* E card */}
      <Pill x={980} y={140} color={RED} style={fadeUp(f, at(scene, 6, 0.05))}>Choice E</Pill>
      <Eq y={260} start={at(scene, 6, 0.45)} tex="\dfrac{120}{360}\cdot 4\pi = \dfrac{4\pi}{3}" size={58} />
      <Card y={450} w={820} color={RED} start={at(scene, 6, 0.7)}>
        the longer way round
      </Card>
    </>
  );
};

// ---------- variant ----------
const VBase: React.FC<{ coords?: number; hl?: number; children?: React.ReactNode }> = ({ coords = 0, hl = 0, children }) => (
  <>
    <g stroke="#999" strokeWidth={2} opacity={0.8}>
      <line x1={70} y1={VO[1]} x2={960} y2={VO[1]} />
      <line x1={VO[0]} y1={790} x2={VO[0]} y2={230} />
    </g>
    <Pond c={VO} r={VR} hl={hl} />
    {children}
    <Dot p={VA} color={C.ink} r={11} />
    <Dot p={VB} color={C.ink} r={11} />
    <Dot p={VO} color={C.ink} r={7} />
    <Lbl p={[VO[0], VO[1] + 100 + 0]} text="" o={0} />
    {coords > 0 ? (
      <>
        <Lbl p={[40, VA[1] + 56]} text="A(−4, 0)" size={48} anchor="start" />
        <Lbl p={[VB[0] - 10, VB[1] + 56]} text="B(4, 0)" size={48} />
      </>
    ) : (
      <>
        <Lbl p={[VA[0], VA[1] + 52]} text="A" />
        <Lbl p={[VB[0], VB[1] + 52]} text="B" />
      </>
    )}
    <Lbl p={[VO[0] - 22, VO[1] + 30]} text="O" size={48} o={coords > 0 ? 1 : 1} />
  </>
);

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <VBase coords={1} />
      </Stage>
      <Card y={170} w={860} color={VIO} start={at(scene, 0, 0.1)}>
        same pond: radius 2, centre <Tex tex="O" size={46} />
      </Card>
      <Eq y={330} start={at(scene, 0, 0.5)} tex="A(-4,0)\ \to\ B(4,0)" size={66} />
      <Pill x={980} y={500} color={GREEN} style={{ ...fadeUp(f, at(scene, 1, 0.15)), fontSize: 46 }}>shortest path?</Pill>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const line = ease(f, 6, 16);
  const x = ease(f, at(scene, 0, 0.6), 8);
  const lineOut = 1 - 0.7 * ease(f, at(scene, 1, 0.0), 12);
  const tri = ease(f, at(scene, 1, 0.1), 14);
  const l2 = ease(f, at(scene, 1, 0.45), 10);
  const a60 = ease(f, at(scene, 1, 0.65), 12);
  const a60Out = 1 - ease(f, at(scene, 2, 0.2), 10);
  const a180 = ease(f, at(scene, 2, 0.15), 16);
  const arc = pulse(f, at(scene, 3, 0.2), at(scene, 4, 0.9));
  const w60 = ease(f, at(scene, 3, 0.2), 12);
  const done = ease(f, at(scene, 5, 0.05), 14);
  return (
    <>
      <Stage>
        <VBase>
          <Seg a={VA} b={VB} color={RED} w={6} dash="18 12" p={line} o={lineOut} />
          <XMark at={[VO[0] + 100, VO[1]]} size={60} opacity={x * (1 - ease(f, at(scene, 1, 0.0), 10))} />
          <Tri pts={[VO, VP, VA]} color={GREEN} o={tri} fo={0.2} />
          <Tri pts={[VO, VP2, VB]} color={GREEN} o={tri} fo={0.2} />
          <Seg a={VO} b={VP} color={C.ink} w={5} o={tri} />
          <Seg a={VO} b={VP2} color={C.ink} w={5} o={tri} />
          <Seg a={VA} b={VP} color={GREEN} w={8} o={tri} />
          <Seg a={VP2} b={VB} color={GREEN} w={8} o={tri} />
          <RightBox at={VP} toward={VO} along={VA} o={tri} s={22} />
          <RightBox at={VP2} toward={VO} along={VB} o={tri} s={22} />
          <Lbl p={[250, 392]} text="2√3" color={GREEN} size={52} o={l2} />
          <Lbl p={[790, 392]} text="2√3" color={GREEN} size={52} o={l2} />
          <Arc c={VO} r={52} a0={180} a1={120} color={RED} w={7} p={a60} o={a60 * a60Out} />
          <Arc c={VO} r={52} a0={60} a1={0} color={RED} w={7} p={a60} o={a60 * a60Out} />
          <Lbl p={[VO[0] - 118, VO[1] - 48]} text="60°" color={RED} size={48} o={a60 * a60Out} />
          <Lbl p={[VO[0] + 118, VO[1] - 48]} text="60°" color={RED} size={48} o={a60 * a60Out} />
          <Arc c={VO} r={70} a0={180} a1={0} color={VIO} w={8} p={a180} o={a180} />
          <Lbl p={[VO[0] + 6, VO[1] + 100]} text="180°" color={VIO} size={48} o={a180} />
          <Wedge c={VO} r={VR} a0={120} a1={60} color={AMB} o={w60} fo={0.4} />
          <Arc c={VO} r={VR} a0={120} a1={60} color={AMB} w={8 + arc * 6} o={w60} />
          <Dot p={VP} color={C.ink} r={9} o={tri} />
          <Dot p={VP2} color={C.ink} r={9} o={tri} />
          <Lbl p={[VP[0] - 62, VP[1] - 36]} text="(−1, √3)" size={48} o={tri} />
          <Lbl p={[VP2[0] + 62, VP2[1] - 36]} text="(1, √3)" size={48} o={tri} />
          <Path o={0} />
        </VBase>
      </Stage>
      <Eq y={140} start={at(scene, 1, 0.3)} tex="\text{both tangents } 2\sqrt3,\ 60^\circ \text{ at } O" size={52} />
      <Eq y={235} start={at(scene, 2, 0.3)} tex="\angle AOB = 180^\circ" size={58} />
      <Eq y={330} start={at(scene, 3, 0.35)} tex="180 - 60 - 60 = 60^\circ" size={60} />
      <Eq y={420} start={at(scene, 4, 0.35)} tex="\dfrac{60}{360}\cdot 4\pi = \dfrac{2\pi}{3}" size={60} />
      <Eq y={600} start={at(scene, 5, 0.3)} tex={`{\\color{#0cc281}4\\sqrt3} + {\\color{#f59f0a}\\dfrac{2\\pi}{3}}`} size={78} />
      <div style={{ opacity: done * 0 }} />
      <Chime start={at(scene, 5, 0.92)} />
    </>
  );
};

// ---------- recap ----------
const MiniRule: React.FC<{ o: number }> = ({ o }) => {
  const C0: Pt = [330, 230];
  const r = 110;
  const Ap: Pt = [40, 360];
  const Bp: Pt = [610, 130];
  const tp = (E: Pt, left: boolean): Pt => {
    const d = Math.hypot(E[0] - C0[0], E[1] - C0[1]);
    const th = Math.atan2(E[1] - C0[1], E[0] - C0[0]);
    const al = Math.acos(r / d);
    const c1: Pt = [C0[0] + r * Math.cos(th + al), C0[1] + r * Math.sin(th + al)];
    const c2: Pt = [C0[0] + r * Math.cos(th - al), C0[1] + r * Math.sin(th - al)];
    void left;
    return c1[1] < c2[1] ? c1 : c2;
  };
  const T1 = tp(Ap, true);
  const T2 = tp(Bp, false);
  return (
    <svg width={740} height={370} viewBox="0 70 660 330" style={{ position: 'absolute', left: 110, top: 250, opacity: o }}>
      <circle cx={C0[0]} cy={C0[1]} r={r} fill={POND} stroke={POND_S} strokeWidth={3} />
      <line x1={Ap[0]} y1={Ap[1]} x2={T1[0]} y2={T1[1]} stroke={GREEN} strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${T1[0]} ${T1[1]} A ${r} ${r} 0 0 1 ${T2[0]} ${T2[1]}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" />
      <line x1={T2[0]} y1={T2[1]} x2={Bp[0]} y2={Bp[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      <circle cx={Ap[0]} cy={Ap[1]} r={11} fill={C.ink} />
      <circle cx={Bp[0]} cy={Bp[1]} r={11} fill={C.ink} />
      <circle cx={C0[0]} cy={C0[1]} r={7} fill={C.ink} />
      <line x1={C0[0]} y1={C0[1]} x2={T1[0]} y2={T1[1]} stroke={C.ink} strokeWidth={4} />
      <line x1={C0[0]} y1={C0[1]} x2={T2[0]} y2={T2[1]} stroke={C.ink} strokeWidth={4} />
    </svg>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = ease(f, at(scene, 0, 0.1), 12);
  const o2 = ease(f, at(scene, 1, 0.1), 12);
  const o3 = ease(f, at(scene, 1, 0.5), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 130, width: 800, height: 560, background: C.card, border: `6px solid ${GREEN}`, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: o1, transform: `translateY(${(1 - o1) * 20}px)` }}>
        <div style={{ position: 'absolute', left: 30, top: 24, width: 740, fontSize: 48, fontWeight: 900, color: C.ink, lineHeight: 1.2 }}>
          <span style={{ color: GREEN }}>tangent</span>, <span style={{ color: AMB }}>arc</span>, <span style={{ color: VIO }}>tangent</span>
        </div>
      </div>
      <MiniRule o={o1} />
      <div style={{ position: 'absolute', left: 980, top: 130, width: 880, height: 255, background: C.card, border: `6px solid ${GREEN}`, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: o2, transform: `translateY(${(1 - o2) * 20}px)` }}>
        <svg width={300} height={215} viewBox="0 20 300 215" style={{ position: 'absolute', left: 20, top: 20 }}>
          <path d="M 40 210 L 250 210 L 250 50 Z" fill={GREEN} fillOpacity={0.15} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 226 210 L 226 186 L 250 186" fill="none" stroke={C.ink} strokeWidth={4} />
        </svg>
        <div style={{ position: 'absolute', left: 340, top: 30, width: 520, fontSize: 52, fontWeight: 900, lineHeight: 1.2 }}>
          Pythagoras
          <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 8 }}>finds each tangent</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 980, top: 435, width: 880, height: 255, background: C.card, border: `6px solid ${AMB}`, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: o3, transform: `translateY(${(1 - o3) * 20}px)` }}>
        <svg width={300} height={215} viewBox="0 20 300 215" style={{ position: 'absolute', left: 20, top: 20 }}>
          <path d="M 60 210 L 260 210 A 200 200 0 0 0 200 68 Z" fill={AMB} fillOpacity={0.25} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <Arc c={[60, 210]} r={60} a0={0} a1={45} color={RED} w={6} />
        </svg>
        <div style={{ position: 'absolute', left: 340, top: 30, width: 520, fontSize: 52, fontWeight: 900, lineHeight: 1.2 }}>
          Subtract angles
          <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 8 }}>at the centre</div>
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('main'),
  'sol1-blocked': Blocked,
  'sol1-tangentA': TangentA,
  'sol1-tangentB': TangentB,
  'sol1-arc': ArcScene,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause('variant'),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the figure, no answer, no lengths.
export const Thumb: React.FC = () => {
  const u = 88;
  const T = (x: number, y: number): Pt => [392 + u * x, 400 - u * y];
  const ta = T(-4, 0);
  const tb = T(2, 2);
  const en = T(xe, (xe + 4) / 3);
  const ex = T(xl, (xl + 4) / 3);
  const xm: Pt = [(en[0] + ex[0]) / 2, (en[1] + ex[1]) / 2];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="x" style={{ color: C.red }}><Tex tex="2\sqrt{10}" size={96} />?</span>]}>
      <svg viewBox="0 0 700 660" style={{ width: '100%', height: '100%' }}>
        <circle cx={392} cy={400} r={2 * u} fill={POND} stroke={POND_S} strokeWidth={6} />
        <line x1={ta[0]} y1={ta[1]} x2={tb[0]} y2={tb[1]} stroke={RED} strokeWidth={10} strokeDasharray="26 16" strokeLinecap="round" />
        {[18, 38].map((r, i) => <circle key={i} cx={en[0]} cy={en[1]} r={r} fill="none" stroke={POND_S} strokeWidth={6} opacity={1 - i * 0.35} />)}
        <g stroke={RED} strokeWidth={16} strokeLinecap="round">
          <line x1={xm[0] - 28} y1={xm[1] - 28} x2={xm[0] + 28} y2={xm[1] + 28} />
          <line x1={xm[0] + 28} y1={xm[1] - 28} x2={xm[0] - 28} y2={xm[1] + 28} />
        </g>
        <circle cx={ta[0]} cy={ta[1]} r={15} fill={C.ink} />
        <circle cx={tb[0]} cy={tb[1]} r={15} fill={C.ink} />
        <text x={ta[0] + 6} y={ta[1] + 60} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="start" dominantBaseline="central">(−4, 0)</text>
        <text x={tb[0] + 8} y={tb[1] - 44} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central">(2, 2)</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
