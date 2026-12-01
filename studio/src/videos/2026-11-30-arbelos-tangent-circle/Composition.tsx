import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { Audio, Sequence } from 'remotion';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-arbelos-tangent-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, A at the origin, y up) ----------
type Lay = { s: number; x0: number; y0: number };
const P = (L: Lay, u: number, v: number): Pt => [L.x0 + L.s * u, L.y0 - L.s * v];

const geo = (a: number, b: number) => {
  const ab = a + b;
  const r1 = a / 2;
  const r2 = b / 2;
  const r3 = ab / 2;
  const c1 = r1;
  const c2 = a + r2;
  const c3 = r3;
  const k1 = 1 / r1;
  const k2 = 1 / r2;
  const k3 = -1 / r3;
  const r = 1 / (k1 + k2 + k3 + 2 * Math.sqrt(Math.max(0, k1 * k2 + k2 * k3 + k3 * k1)));
  const x = (r1 * r1 - r3 * r3 + 2 * r * (r1 + r3) - c1 * c1 + c3 * c3) / (2 * (c3 - c1));
  const y = Math.sqrt((r1 + r) ** 2 - (x - c1) ** 2);
  const tp = (c: number, rad: number): Pt => {
    const d = Math.hypot(x - c, y);
    return [c + (rad * (x - c)) / d, (rad * y) / d];
  };
  return { a, b, ab, r1, r2, r3, c1, c2, c3, r, x, y, T: [tp(c1, r1), tp(c2, r2), tp(c3, r3)] as Pt[] };
};
type G = ReturnType<typeof geo>;
const G1 = geo(4, 8);
const G2 = geo(2, 6);

const LB: Lay = { s: 90, x0: 420, y0: 760 }; // intro, asked
const LQ: Lay = { s: 55, x0: 100, y0: 660 }; // question
const LS: Lay = { s: 60, x0: 80, y0: 640 }; // solution 1, traps
const LD: Lay = { s: 45, x0: 100, y0: 445 }; // solution 2 (full circles fit above the captions)
const LV: Lay = { s: 100, x0: 80, y0: 640 }; // variant

const GREEN = C.primary;
const VIO = C.violet;
const DARK = C.ink;
const ACC = C.amber;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const cg = (s: string) => cl('#0cc281', s);
const cv = (s: string) => cl('#7b61ff', s);

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- drawing helpers ----------
const semi = (L: Lay, c: number, rad: number, up: boolean) => {
  const [x, y] = P(L, c, 0);
  const r = rad * L.s;
  return `M ${x - r} ${y} A ${r} ${r} 0 0 ${up ? 1 : 0} ${x + r} ${y}`;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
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

/** The arbelos: three semicircles on AB, AC, CB, the little circle, optional dashed lower halves. */
const Arb: React.FC<{
  L: Lay;
  g: G;
  draw?: [number, number, number];
  lc?: number;
  low?: number;
  letters?: number;
  lcColor?: string;
  lcFill?: number;
  lcDim?: number;
  letterDy?: number;
}> = ({ L, g, draw = [1, 1, 1], lc = 1, low = 0, letters = 1, lcColor = ACC, lcFill = 0.2, lcDim = 1, letterDy = 46 }) => {
  const defs: [number, number, string, number][] = [
    [g.c3, g.r3, DARK, draw[0]],
    [g.c1, g.r1, GREEN, draw[1]],
    [g.c2, g.r2, VIO, draw[2]],
  ];
  const A = P(L, 0, 0);
  const Cc = P(L, g.a, 0);
  const B = P(L, g.ab, 0);
  return (
    <>
      <Seg a={A} b={B} color={C.line} w={5} />
      {defs.map(([c, r, col, p], i) => (
        <g key={i}>
          {p > 0 && <path d={semi(L, c, r, true)} fill={col} fillOpacity={i === 0 ? 0.04 * p : 0.08 * p} stroke="none" />}
          {p > 0 && <path d={semi(L, c, r, true)} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />}
          {low > 0 && <path d={semi(L, c, r, false)} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" strokeDasharray="14 12" opacity={low} />}
        </g>
      ))}
      <Circ c={P(L, g.x, g.y)} r={g.r * L.s} color={lcColor} p={lc} fill={lcFill} o={lcDim} />
      <Dot p={A} r={8} o={letters} />
      <Dot p={Cc} r={8} o={letters} />
      <Dot p={B} r={8} o={letters} />
      <Lbl p={[A[0], A[1] + letterDy]} text="A" o={letters} />
      <Lbl p={[Cc[0], Cc[1] + letterDy]} text="C" o={letters} />
      <Lbl p={[B[0], B[1] + letterDy]} text="B" o={letters} />
    </>
  );
};

/** HTML maths centred on a pixel point (put after <Stage>). */
const At: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number; bg?: boolean }> = ({ p, tex, size = 48, color = C.ink, o = 1, bg = false }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', opacity: o, ...(bg ? { background: C.bg, borderRadius: 14, padding: '0 10px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 940, size = 52, color = C.ink, out }) => {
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

const BoxEq: React.FC<{ x: number; y: number; tex: string; start: number; color: string; size?: number; out?: number; px?: number; py?: number }> = ({ x, y, tex, start, color, size = 68, out, px, py }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (out === undefined ? 1 : 1 - ease(f, out, 10)) * (s.opacity as number);
  if (o <= 0) return null;
  const left = px === undefined ? x : x + (px - x) * ease(f, start, 1);
  return (
    <div style={{ position: 'absolute', left, top: py === undefined ? y : py, whiteSpace: 'nowrap', border: `6px solid ${color}`, borderRadius: 22, padding: '4px 26px', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={C.ink} />
    </div>
  );
};

const Num: React.FC<{ n: number; x: number; y: number; start: number; out?: number }> = ({ n, x, y, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 54, height: 54, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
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

const CHOICES = ['\\dfrac43', '\\dfrac32', '\\dfrac{12}{7}', '\\dfrac74', '\\dfrac{15}{8}'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: number; litAt?: number; out?: number }> = ({ x, y, start, lit = -1, litAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const on = i === lit ? ease(f, litAt, 8) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ opacity: 0.6, fontSize: 32 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} color={on > 0 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; o: number; color?: string }> = ({ x1, x2, y, o, color = C.muted }) =>
  o <= 0 ? null : <path d={`M ${x1 + 6} ${y} L ${x1 + 6} ${y + 16} L ${x2 - 6} ${y + 16} L ${x2 - 6} ${y}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

const RightMark: React.FC<{ at: Pt; d1: Pt; d2: Pt; o: number; s?: number }> = ({ at: t, d1, d2, o, s = 22 }) =>
  o <= 0 ? null : <path d={`M ${t[0] + d1[0] * s} ${t[1] + d1[1] * s} L ${t[0] + (d1[0] + d2[0]) * s} ${t[1] + (d1[1] + d2[1]) * s} L ${t[0] + d2[0] * s} ${t[1] + d2[1] * s}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;

const Tag: React.FC<{ p: Pt; text: string; color: string; o: number }> = ({ p, text, color, o }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', background: color, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 44, fontWeight: 900, opacity: o }}>{text}</div>
  );

const AnsCard: React.FC<{ x: number; y: number; tex: string; start: number; chime?: boolean; out?: number }> = ({ x, y, tex, start, chime = true, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (p <= 0) return null;
  return (
    <>
      {chime && (
        <Sequence from={start} durationInFrames={60} layout="none">
          <Audio src={CHIME} volume={0.3} />
        </Sequence>
      )}
      <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 28, padding: '8px 40px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', opacity: p, transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={60} color="#fff" />
      </div>
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const c = P(LB, g.x, g.y);
  const r = g.r * LB.s;
  const slip = at(scene, 0, 0.55);
  const wob = f > slip ? Math.sin((f - slip) * 0.7) * 6 * Math.max(0, 1 - (f - slip) / 60) : 0;
  const rr = ease(f, at(scene, 1, 0.1), 12);
  const pl = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.5));
  return (
    <>
      <Stage>
        <Arb L={LB} g={g} lcColor={ACC} />
        <Seg a={[262, 420]} b={[c[0] - r - 2, c[1] - 8]} color={C.red} w={5} dash="4 12" o={ease(f, 8, 10)} />
        <circle cx={c[0]} cy={c[1]} r={r + 8 * pl} fill="none" stroke={ACC} strokeWidth={5} opacity={pl} />
        <Seg a={c} b={[c[0] + r, c[1]]} color={C.ink} w={6} dash="12 9" o={rr} />
        <Dot p={c} r={9} o={rr} />
        <Lbl p={[c[0], c[1] + 70]} text="r = ?" size={56} o={rr} />
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 340, transform: `rotate(${wob}deg)`, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '14px 30px', color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, 4) }}>
        <Tex tex="\dfrac43\,?" size={72} color={C.red} />
      </div>
      <Mk x={300} y={310} ok={false} start={slip} size={84} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L = LQ;
  const A = P(L, 0, 0);
  const Cc = P(L, 4, 0);
  const B = P(L, 12, 0);
  const lab = ease(f, 4, 10);
  const sd: [number, number, number] = [1, 1, 1];
  const lcp = 1;
  const dots = ease(f, 6, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 880, top: 130, width: 940, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Point <Mark on={at(scene, 1, 0.3)}>C is on segment <Tex tex="AB" size={48} /></Mark>, with <Tex tex="AC = 4" size={48} /> and <Tex tex="CB = 8" size={48} />. <Mark on={at(scene, 2, 0.2)}>Semicircles on <Tex tex="AB" size={48} />, <Tex tex="AC" size={48} /> and <Tex tex="CB" size={48} /></Mark> are drawn on the same side. A circle inside the big semicircle <Mark on={at(scene, 3, 0.2)}>touches all three</Mark>. What is its <Mark on={at(scene, 3, 0.7)}>radius</Mark>?
      </div>
      <ChoiceRow x={880} y={650} start={(i) => (i < 3 ? at(scene, 4, 0.5 + i * 0.16) : at(scene, 5, 0.2 + (i - 3) * 0.3))} />
      <Stage>
        <Arb L={L} g={g} draw={sd} lc={lcp} lcFill={0.2} letters={1} letterDy={40} />
        <Bracket x1={A[0]} x2={Cc[0]} y={A[1] + 76} o={lab} color={GREEN} />
        <Bracket x1={Cc[0]} x2={B[0]} y={A[1] + 76} o={lab} color={VIO} />
        {g.T.map((t, i) => (
          <Dot key={i} p={P(L, t[0], t[1])} color={C.ink} r={10} o={dots} />
        ))}
        <Lbl p={P(L, g.x, g.y)} text="r = ?" size={48} o={ease(f, 8, 10)} />
      </Stage>
      <At p={[(A[0] + Cc[0]) / 2, A[1] + 128]} tex="AC = 4" color={GREEN} o={lab} />
      <At p={[(Cc[0] + B[0]) / 2, A[1] + 128]} tex="CB = 8" color={VIO} o={lab} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L = LB;
  const rad = ease(f, at(scene, 0, 0.45), 12) * (1 - ease(f, at(scene, 1, 0.05), 10));
  const tg = ease(f, at(scene, 1, 0.25), 10);
  const cen = [g.c1, g.c3, g.c2];
  const rad3 = [g.r1, g.r3, g.r2];
  const cols = [GREEN, DARK, VIO];
  const labs = ['2', '6', '4'];
  const T = g.T.map((t) => P(L, t[0], t[1]));
  return (
    <>
      <Stage>
        <Arb L={L} g={g} />
        {cen.map((c, i) => {
          const p0 = P(L, c, 0);
          return (
            <g key={i}>
              <Seg a={p0} b={[p0[0], p0[1] - rad3[i] * L.s]} color={cols[i]} w={9} o={rad} />
              <Dot p={p0} color={cols[i]} r={9} o={rad} />
              <Lbl p={[p0[0] + 40, p0[1] - (i === 1 ? 130 : 70)]} text={labs[i]} color={cols[i]} size={56} o={rad} />
            </g>
          );
        })}
        {T.map((t, i) => (
          <Dot key={i} p={t} color={i === 2 ? C.red : C.ink} r={12} o={tg} />
        ))}
        <Seg a={T[0]} b={[540, 690]} color={GREEN} w={4} o={tg} />
        <Seg a={T[1]} b={[1010, 640]} color={VIO} w={4} o={tg} />
        <Seg a={T[2]} b={[470, 270]} color={DARK} w={4} o={tg} />
      </Stage>
      <Tag p={[540, 690]} text="outside" color={GREEN} o={tg} />
      <Tag p={[1010, 640]} text="outside" color={VIO} o={tg} />
      <Tag p={[470, 270]} text="inside" color={DARK} o={tg} />
      <Eq x={100} y={130} start={at(scene, 0, 0.05)} size={60} tex={`AB = 4 + 8 = 12`} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; geom: G; L: Lay; ab: [string, string]; choices: boolean; prompt: React.ReactNode }> = ({ scene, geom, L, ab, choices, prompt }) => {
  const f = useCurrentFrame();
  const A = P(L, 0, 0);
  const Cc = P(L, geom.a, 0);
  const B = P(L, geom.ab, 0);
  return (
    <>
      <Stage>
        <Arb L={L} g={geom} letterDy={L.s > 80 ? 46 : 40} />
        <Bracket x1={A[0]} x2={Cc[0]} y={A[1] + 76} o={1} color={GREEN} />
        <Bracket x1={Cc[0]} x2={B[0]} y={A[1] + 76} o={1} color={VIO} />
        <Lbl p={P(L, geom.x, geom.y)} text="r = ?" size={48} />
      </Stage>
      <At p={[(A[0] + Cc[0]) / 2, A[1] + 128]} tex={ab[0]} color={GREEN} />
      <At p={[(Cc[0] + B[0]) / 2, A[1] + 128]} tex={ab[1]} color={VIO} />
      <Text x={choices ? 880 : 960} y={140} w={choices ? 500 : 900} size={choices ? 46 : 52} weight={900} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {choices && <ChoiceRow x={880} y={670} start={() => 0} />}
      <Countdown scene={scene} seconds={5} x={choices ? 1650 : 1400} y={choices ? 400 : 520} tick={TICK} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} geom={G1} L={LQ} ab={['AC = 4', 'CB = 8']} choices prompt="What is the radius of the little circle?" />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} geom={G2} L={LV} ab={['AC = 2', 'CB = 6']} choices={false} prompt="Now AC = 2 and CB = 6. What is r?" />;

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L = LS;
  const t0 = ease(f, at(scene, 0, 0.45), 10);
  const t1 = ease(f, at(scene, 1, 0.1), 10);
  const t2 = ease(f, at(scene, 1, 0.55), 10);
  const cen = ease(f, at(scene, 2, 0.4), 10);
  const lc = ease(f, at(scene, 3, 0.35), 10);
  const A = P(L, 0, 0);
  const Cc = P(L, 4, 0);
  const B = P(L, 12, 0);
  const pc = P(L, g.x, g.y);
  const R = g.r * L.s;
  const centers: [number, string, string][] = [
    [g.c1, '2', GREEN],
    [g.c2, '8', VIO],
    [g.c3, '6', DARK],
  ];
  return (
    <>
      <Stage>
        <Arb L={L} g={g} letters={0} />
        {[
          [A, t0],
          [Cc, t1],
          [B, t2],
        ].map(([p, o], i) => (
          <Seg key={i} a={[(p as Pt)[0], (p as Pt)[1] - 16]} b={[(p as Pt)[0], (p as Pt)[1] + 16]} color={C.ink} w={6} o={o as number} />
        ))}
        {centers.map(([c, , col], i) => {
          const p = P(L, c, 0);
          return (
            <g key={i}>
              <Seg a={p} b={[p[0], p[1] + 70]} color={col} w={4} dash="6 8" o={cen} />
              <Dot p={p} color={col} r={11} o={cen} />
            </g>
          );
        })}
        <Dot p={pc} color={C.ink} r={10} o={lc} />
        <Seg a={pc} b={[pc[0] + R, pc[1]]} color={C.ink} w={6} dash="10 8" o={lc} />
        <Lbl p={[pc[0] + R / 2, pc[1] - 32]} text="r" size={48} o={lc} />
        <Lbl p={[pc[0] - 10, pc[1] + 50]} text="(x, y)" size={48} o={lc} />
      </Stage>
      <At p={[A[0], A[1] + 46]} tex="0" o={t0} />
      <At p={[Cc[0], Cc[1] + 46]} tex="4" o={t1} />
      <At p={[B[0], B[1] + 46]} tex="12" o={t2} />
      {centers.map(([c, s, col], i) => (
        <At key={i} p={[P(L, c, 0)[0], A[1] + 100]} tex={s} color={col} o={cen} />
      ))}
      <Eq x={960} y={170} start={at(scene, 0, 0.3)} tex="A = 0" />
      <Eq x={960} y={290} start={at(scene, 1, 0.1)} tex={`C = 4, \\quad B = 12`} />
      <Eq x={960} y={410} start={at(scene, 2, 0.1)} tex={`\\text{centers: } ${cg('2')},\\; ${cv('8')},\\; 6`} />
      <Eq x={960} y={530} start={at(scene, 3, 0.1)} tex={`\\text{little circle: } (x, y), \\; r`} />
    </>
  );
};

const Touch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L = LS;
  const pc = P(L, g.x, g.y);
  const ctr = [P(L, g.c1, 0), P(L, g.c2, 0), P(L, g.c3, 0)];
  const segCols = [GREEN, VIO, DARK];
  const lab = ['2+r', '4+r', '6-r'];
  const labPos: Pt[] = [
    [230, 568],
    [491, 588],
    [347, 516],
  ];
  // insets
  const in1 = (1 - ease(f, at(scene, 2, 0.0), 10)) * ease(f, at(scene, 0, 0.1), 12);
  const in2 = ease(f, at(scene, 2, 0.05), 12) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const split = ease(f, at(scene, 1, 0.15), 10);
  const o1: Pt = [1150, 330];
  const o2: Pt = [1430, 330];
  const tp: Pt = [1260, 330];
  const ib: Pt = [1400, 330];
  const is: Pt = [1300, 330];
  const s3 = ease(f, at(scene, 3, 0.3), 10);
  return (
    <>
      <Stage>
        <Arb L={L} g={g} letters={1} />
        {ctr.map((c, i) => (
          <g key={i}>
            <Seg a={pc} b={c} color={segCols[i]} w={6} o={ease(f, at(scene, 3, 0.35 + i * 0.18), 12)} />
            <Dot p={c} color={segCols[i]} r={9} o={s3} />
          </g>
        ))}
        <Dot p={pc} r={9} o={s3} />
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
          <Circ c={ib} r={200} color={DARK} />
          <Circ c={is} r={100} color={GREEN} />
          <Seg a={is} b={ib} color={ACC} w={9} />
          <Seg a={ib} b={[1400, 130]} color={DARK} w={6} dash="10 8" />
          <Seg a={is} b={[1300, 230]} color={GREEN} w={6} dash="10 8" />
          <Dot p={is} r={9} />
          <Dot p={ib} r={9} />
          <Dot p={[1200, 330]} color={C.red} r={11} />
        </g>
      </Stage>
      <At p={[1188, 385]} tex="R_1" color={GREEN} o={in1 * split} bg />
      <At p={[1350, 385]} tex="R_2" color={VIO} o={in1 * split} bg />
      <At p={[1290, 580]} tex="d = R_1 + R_2" o={in1 * split} />
      <At p={[1350, 580]} tex="d = R - r" o={in2} color={C.ink} />
      <At p={[1440, 200]} tex="R" color={DARK} o={in2} size={48} />
      <At p={[1270, 275]} tex="r" color={GREEN} o={in2} size={48} bg />
      {lab.map((s, i) => (
        <At key={i} p={labPos[i]} tex={s} color={segCols[i]} size={48} bg o={ease(f, at(scene, 3, 0.4 + i * 0.18), 10)} />
      ))}
      <At p={[1200, 250]} tex="2 + r" color={GREEN} size={72} o={s3} />
      <At p={[1200, 400]} tex="4 + r" color={VIO} size={72} o={ease(f, at(scene, 3, 0.58), 10)} />
      <At p={[1200, 550]} tex="6 - r" color={DARK} size={72} o={ease(f, at(scene, 3, 0.76), 10)} />
    </>
  );
};

const E1 = `(x-${cg('2')})^2+y^2=(${cg('2')}+r)^2`;
const E2 = `(x-${cv('8')})^2+y^2=(${cv('4')}+r)^2`;
const E3 = `(x-6)^2+y^2=(6-r)^2`;

const EqScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L = LS;
  const pc = P(L, g.x, g.y);
  const foot: Pt = [pc[0], P(L, 0, 0)[1]];
  const c1 = P(L, g.c1, 0);
  const tri = ease(f, at(scene, 0, 0.2), 14);
  const lab = ease(f, at(scene, 0, 0.6), 10);
  const seg2 = ease(f, at(scene, 2, 0.1), 12);
  const glow = pulse(f, at(scene, 3, 0.1), at(scene, 3, 0.5));
  const ys = [190, 330, 470];
  return (
    <>
      <Stage>
        <Arb L={L} g={g} letters={1} />
        <Seg a={c1} b={foot} color={GREEN} w={9} o={tri} />
        <Seg a={foot} b={pc} color={ACC} w={9} o={tri} />
        <Seg a={c1} b={pc} color={C.ink} w={7} o={tri} />
        <Dot p={c1} color={GREEN} r={9} o={tri} />
        <Dot p={pc} r={9} o={tri} />
        <RightMark at={foot} d1={[-1, 0]} d2={[0, -1]} o={tri} s={22} />
        <Seg a={pc} b={P(L, g.c2, 0)} color={VIO} w={5} o={seg2 * 0.8} />
        <Seg a={pc} b={P(L, g.c3, 0)} color={DARK} w={5} o={seg2 * 0.8} />
      </Stage>
      <At p={[(c1[0] + foot[0]) / 2, c1[1] + 90]} tex="x-2" color={GREEN} o={lab} size={48} />
      <At p={[foot[0] + 38, (foot[1] + pc[1]) / 2 + 10]} tex="y" color={ACC} o={lab} size={48} bg />
      <At p={[225, 545]} tex="2+r" o={lab} size={48} bg />
      {[E1, E2, E3].map((e, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 920, top: ys[i] - 18, width: 900, height: 108, borderRadius: 24, background: ACC, opacity: glow * 0.25 }} />
          <Num n={i + 1} x={940} y={ys[i] + 14} start={at(scene, i === 0 ? 1 : 2, i === 2 ? 0.55 : 0.1)} />
          <Eq x={1020} y={ys[i]} start={at(scene, i === 0 ? 1 : 2, i === 2 ? 0.55 : 0.1)} tex={e} />
        </div>
      ))}
    </>
  );
};

const Subtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = at(scene, 0, 0.5);
  const o4 = at(scene, 4, 0);
  const rows: [string, string, string][] = [
    [`(x-2)^2+y^2=(2+r)^2`, `(x-2)^2+\\cancel{y^2}=(2+r)^2`, '0'],
    [`(x-8)^2+y^2=(4+r)^2`, `(x-8)^2+\\cancel{y^2}=(4+r)^2`, '1'],
    [`(x-6)^2+y^2=(6-r)^2`, `(x-6)^2+\\cancel{y^2}=(6-r)^2`, '2'],
  ];
  return (
    <>
      {rows.map(([a, b], i) => (
        <div key={i}>
          <Num n={i + 1} x={70} y={158 + i * 100 + 6} start={0} />
          <Eq x={140} y={150 + i * 100} size={48} tex={a} start={0} out={cx} />
          <Eq x={140} y={150 + i * 100} size={48} tex={b} start={cx} />
        </div>
      ))}
      <BoxEq x={100} y={480} tex="x = 2r" color={C.green} start={at(scene, 3, 0.15)} />
      {/* first subtraction */}
      <div style={{ opacity: 1 - ease(f, o4, 10) }}>
        <Pill x={900} y={120} color={VIO} style={{ ...fadeUp(f, at(scene, 1, 0.05)), fontSize: 36 }}>
          eq 1 − eq 3
        </Pill>
        <Eq x={860} y={205} size={48} start={at(scene, 1, 0.15)} out={at(scene, 1, 0.55)} tex="(x^2-4x+4)-(x^2-12x+36)" />
        <Eq x={860} y={205} size={48} start={at(scene, 1, 0.55)} tex="(\cancel{x^2}-4x+4)-(\cancel{x^2}-12x+36)" />
        <Eq x={860} y={295} size={48} start={at(scene, 1, 0.3)} out={at(scene, 1, 0.55)} tex="=(4+4r+r^2)-(36-12r+r^2)" />
        <Eq x={860} y={295} size={48} start={at(scene, 1, 0.55)} tex="=(4+4r+\cancel{r^2})-(36-12r+\cancel{r^2})" />
        <Eq x={860} y={400} start={at(scene, 2, 0.15)} size={56} tex="8x-32=16r-32" />
      </div>
      {/* second subtraction */}
      <Pill x={900} y={120} color={VIO} style={{ ...fadeUp(f, o4 + 4), fontSize: 36 }}>
        eq 2 − eq 3
      </Pill>
      <Eq x={860} y={205} size={48} start={at(scene, 4, 0.08)} out={at(scene, 4, 0.35)} tex="(x^2-16x+64)-(x^2-12x+36)" />
      <Eq x={860} y={205} size={48} start={at(scene, 4, 0.35)} tex="(\cancel{x^2}-16x+64)-(\cancel{x^2}-12x+36)" />
      <Eq x={860} y={295} size={48} start={at(scene, 4, 0.15)} out={at(scene, 4, 0.35)} tex="=(16+8r+r^2)-(36-12r+r^2)" />
      <Eq x={860} y={295} size={48} start={at(scene, 4, 0.35)} tex="=(16+8r+\cancel{r^2})-(36-12r+\cancel{r^2})" />
      <Eq x={860} y={400} start={at(scene, 4, 0.6)} size={56} tex="28-4x=20r-20" />
      <Eq x={860} y={500} start={at(scene, 5, 0.1)} size={56} tex="4x=48-20r" />
      <BoxEq x={900} y={600} tex="x = 12 - 5r" color={VIO} start={at(scene, 5, 0.5)} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, at(scene, 0, 0.0), 1);
  const move = ease(f, at(scene, 0, 0.05), 24);
  const merged = at(scene, 0, 0.5);
  const ans = at(scene, 1, 0.88);
  return (
    <>
      <ChoiceRow x={100} y={130} start={() => 0} lit={2} litAt={ans} />
      {/* the two boxes from the last scene slide together, then become one equation */}
      {slide > 0 && f < merged + 10 && (
        <>
          <div style={{ position: 'absolute', left: 100 + (140 - 100) * move, top: 480 + (270 - 480) * move, whiteSpace: 'nowrap', border: `6px solid ${C.green}`, borderRadius: 22, padding: '4px 26px', opacity: 1 - ease(f, merged, 10) }}>
            <Tex tex="x = 2r" size={68} />
          </div>
          <div style={{ position: 'absolute', left: 900 + (480 - 900) * move, top: 600 + (270 - 600) * move, whiteSpace: 'nowrap', border: `6px solid ${VIO}`, borderRadius: 22, padding: '4px 26px', opacity: 1 - ease(f, merged, 10) }}>
            <Tex tex="x = 12 - 5r" size={68} />
          </div>
        </>
      )}
      <Eq x={100} y={285} size={64} start={merged} tex="2r=12-5r" />
      <Eq x={100} y={385} size={64} start={at(scene, 1, 0.1)} tex="7r=12" />
      <div style={{ position: 'absolute', left: 80, top: 490, width: 460, height: 200, borderRadius: 26, background: C.green, opacity: ease(f, ans, 10) }} />
      <Eq x={110} y={505} size={64} start={at(scene, 1, 0.45)} color={f >= ans ? '#fff' : C.ink} tex={`r=\\dfrac{12}{7}`} />
      <Sequence from={ans} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={400} y={560} start={ans} seed={5} />
      <Eq x={940} y={255} size={56} start={at(scene, 2, 0.1)} tex={`x=\\dfrac{24}{7}`} />
      <Eq x={860} y={410} size={48} start={at(scene, 2, 0.35)} tex={`y^2=\\left(\\dfrac{26}{7}\\right)^2-\\left(\\dfrac{10}{7}\\right)^2=\\dfrac{576}{49}`} />
      <Eq x={940} y={590} size={56} start={at(scene, 2, 0.65)} tex={`y=\\dfrac{24}{7}`} />
      <Mk x={1260} y={615} ok start={at(scene, 2, 0.85)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L = LD;
  const low = ease(f, at(scene, 1, 0.35), 24);
  const bends = ease(f, at(scene, 3, 0.15), 10);
  const out4 = at(scene, 3, 0);
  const out7 = at(scene, 7, 0);
  const lbl = (c: number, v: number): Pt => P(L, c, v);
  return (
    <>
      <Stage>
        <Arb L={L} g={g} low={low} letterDy={40} />
      </Stage>
      <At p={lbl(g.c1, -1.3)} tex="\dfrac12" color={GREEN} o={bends} bg />
      <At p={lbl(g.c2 + 1.8, -2.6)} tex="\dfrac14" color={VIO} o={bends * ease(f, at(scene, 3, 0.45), 10)} bg />
      <At p={lbl(g.c3 - 1.5, -5.4)} tex="-\dfrac16" color={DARK} o={bends * ease(f, at(scene, 3, 0.75), 10)} bg />
      <At p={lbl(g.x, g.y)} tex="\dfrac{7}{12}" color={ACC} size={48} o={ease(f, at(scene, 7, 0.1), 10)} />
      <div style={{ opacity: 1 - ease(f, out4, 10) }}>
        <Eq x={800} y={110} size={60} start={at(scene, 2, 0.15)} tex={`\\text{bend} = \\dfrac{1}{\\text{radius}}`} />
        <Pill x={800} y={270} color={C.red} style={{ ...fadeUp(f, at(scene, 2, 0.6)), fontSize: 38 }}>
          the outside circle gets a minus sign
        </Pill>
      </div>
      <div style={{ opacity: 1 - ease(f, out7, 10) }}>
        <Eq x={800} y={150} size={54} start={at(scene, 3, 0.15)} tex={`k_1=${cg('\\dfrac12')},\\;\\; k_2=${cv('\\dfrac14')},\\;\\; k_3=-\\dfrac16`} />
        <Eq x={740} y={310} size={48} start={at(scene, 4, 0.2)} tex="k_4=k_1+k_2+k_3\pm2\sqrt{k_1k_2+k_2k_3+k_3k_1}"  />
        <Eq x={800} y={420} size={54} start={at(scene, 5, 0.25)} tex="\dfrac{6}{12}+\dfrac{3}{12}-\dfrac{2}{12}=\dfrac{7}{12}" />
        <Eq x={800} y={590} size={50} start={at(scene, 6, 0.2)} tex="\dfrac18-\dfrac1{24}-\dfrac1{12}=\dfrac{3-1-2}{24}=0" />
      </div>
      <Eq x={800} y={200} size={60} start={at(scene, 7, 0.1)} tex={`k_4=\\dfrac{7}{12}\\pm2\\sqrt{0}=\\dfrac{7}{12}`} />
      <Eq x={800} y={400} size={76} start={at(scene, 7, 0.6)} tex={`k_4=\\dfrac{7}{12}\\;\\Rightarrow\\; r=\\dfrac{12}{7}`} />
      <Mk x={1700} y={415} ok start={at(scene, 7, 0.7)} size={70} />
      <Pill x={800} y={470} color={VIO} style={{ ...fadeUp(f, at(scene, 8, 0.3)), fontSize: 40 }}>
        Pick it when: every circle touches every other
      </Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L = LS;
  const tw: Pt = [240, 444.0];
  const outT = at(scene, 5, 0.0);
  const twinP = ease(f, at(scene, 0, 0.5), 20) * (1 - ease(f, outT, 10));
  const lineP = ease(f, at(scene, 1, 0.1), 16) * (1 - ease(f, outT, 10));
  const real = 1 - twinP * 0.85 + (1 - twinP) * 0;
  const cardStyle = (y: number, h: number, start: number, border: string): React.CSSProperties => ({ position: 'absolute', left: 900, top: y, width: 980, height: h, background: C.card, border: `6px solid ${border}`, borderRadius: 26, boxShadow: '0 8px 24px rgba(239,67,67,0.10)', opacity: (ease(f, start, 12) * (1 - ease(f, outT, 10))) });
  const rows: { c: string; a: string; b: string; ok: boolean }[] = [
    { c: '\\dfrac43', a: '\\dfrac83', b: '\\dfrac{16}{3}', ok: false },
    { c: '\\dfrac32', a: '3', b: '\\dfrac92', ok: false },
    { c: '\\dfrac74', a: '\\dfrac72', b: '\\dfrac{13}{4}', ok: false },
    { c: '\\dfrac{15}{8}', a: '\\dfrac{15}{4}', b: '\\dfrac{21}{8}', ok: false },
    { c: '\\dfrac{12}{7}', a: '\\dfrac{24}{7}', b: '\\dfrac{24}{7}', ok: true },
  ];
  const t5 = at(scene, 5, 0.0);
  return (
    <>
      <Stage>
        <Arb L={L} g={g} lc={1} lcColor={C.ink} lcFill={0.05} lcDim={f < outT ? 0.18 + 0.82 * (1 - twinP) : 1} letters={1} />
        {f >= outT && <Circ c={P(L, g.x, g.y)} r={g.r * L.s} color={ACC} p={1} fill={0.25} o={ease(f, outT, 10)} />}
        <Seg a={[320, 640]} b={[320, 300.6]} color={C.red} w={5} dash="14 10" o={lineP} />
        <Circ c={tw} r={80} color={C.red} p={twinP > 0 ? Math.min(1, twinP * 1) : 0} fill={0.16} />
        <Dot p={P(L, 4, 0)} color={C.red} r={0} />
      </Stage>
      <At p={[240, 444]} tex="\dfrac43" color={C.red} size={48} o={twinP * ease(f, at(scene, 1, 0.1), 10)} />
      {/* A */}
      <div style={cardStyle(105, 150, at(scene, 0, 0.1), C.red)}>
        <div style={{ position: 'absolute', left: 30, top: 24, background: C.red, color: '#fff', width: 60, height: 60, borderRadius: 18, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>A</div>
      </div>
      <Eq x={1010} y={120} size={50} start={at(scene, 0, 0.1)} out={outT} tex="\dfrac43=\dfrac{2\cdot4}{2+4}" />
      <Text x={900} y={266} w={980} size={44} weight={800} color={C.red} style={{ ...fadeUp(f, at(scene, 1, 0.15)), opacity: ease(f, at(scene, 1, 0.15), 14) * (1 - ease(f, outT, 10)) }}>
        A real circle! It touches the dashed line up from C, not the purple semicircle on CB.
      </Text>
      {/* B */}
      <div style={cardStyle(385, 150, at(scene, 2, 0.1), C.red)}>
        <div style={{ position: 'absolute', left: 30, top: 24, background: C.red, color: '#fff', width: 60, height: 60, borderRadius: 18, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>B</div>
      </div>
      <Eq x={1010} y={400} size={50} start={at(scene, 2, 0.1)} out={outT} tex="\dfrac32=\dfrac12\cdot\dfrac{2+4}{2}" />
      {/* D, E */}
      <div style={cardStyle(552, 280, at(scene, 3, 0.1), C.red)}>
        <div style={{ position: 'absolute', left: 30, top: 24, background: C.red, color: '#fff', width: 96, height: 60, borderRadius: 18, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>D, E</div>
      </div>
      <Eq x={1060} y={565} size={48} start={at(scene, 3, 0.1)} out={outT} tex={`\\dfrac74\\approx1.75,\\;\\; \\dfrac{15}{8}\\approx1.88`} />
      <Eq x={1010} y={690} size={48} start={at(scene, 4, 0.3)} out={outT} tex={`\\text{true: } \\dfrac{12}{7}\\approx1.71, \\;\\; \\dfrac74-\\dfrac{12}{7}=\\dfrac1{28}`} />
      {/* test table */}
      <Eq x={1010} y={95} size={48} start={t5 + 4} color={C.muted} tex="\text{choice}" />
      <Eq x={1340} y={95} size={52} start={t5 + 4} tex="2r" />
      <Eq x={1600} y={95} size={52} start={t5 + 4} tex="12-5r" />
      {rows.map((r, i) => {
        const st = at(scene, 5, 0.12 + i * 0.13);
        const y = 165 + i * 128;
        return (
          <div key={i}>
            {r.ok && <div style={{ position: 'absolute', left: 920, top: y - 8, width: 940, height: 124, borderRadius: 24, background: C.green, opacity: 0.18 * ease(f, st, 10) }} />}
            <Eq x={1010} y={y} size={48} start={st} tex={r.c} />
            <Eq x={1340} y={y} size={48} start={st} tex={r.a} />
            <Eq x={1600} y={y} size={48} start={st} tex={r.b} />
            <Mk x={1790} y={y + 24} ok={r.ok} start={st + 8} size={60} />
          </div>
        );
      })}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G2;
  const L = LV;
  const A = P(L, 0, 0);
  const Cc = P(L, 2, 0);
  const B = P(L, 8, 0);
  return (
    <>
      <Stage>
        <Arb L={L} g={g} draw={[ease(f, 0, 20), ease(f, 8, 20), ease(f, 14, 20)]} lc={ease(f, at(scene, 1, 0.1), 22)} letterDy={46} />
        <Bracket x1={A[0]} x2={Cc[0]} y={A[1] + 76} o={ease(f, at(scene, 0, 0.5), 10)} color={GREEN} />
        <Bracket x1={Cc[0]} x2={B[0]} y={A[1] + 76} o={ease(f, at(scene, 0, 0.5), 10)} color={VIO} />
        <Lbl p={P(L, g.x, g.y)} text="r = ?" size={48} o={ease(f, at(scene, 1, 0.5), 10)} />
      </Stage>
      <At p={[(A[0] + Cc[0]) / 2, A[1] + 128]} tex="AC = 2" color={GREEN} o={ease(f, at(scene, 0, 0.5), 10)} />
      <At p={[(Cc[0] + B[0]) / 2, A[1] + 128]} tex="CB = 6" color={VIO} o={ease(f, at(scene, 0, 0.5), 10)} />
      <Text x={1000} y={200} w={860} size={64} weight={900} style={fadeUp(f, at(scene, 0, 0.3))}>
        Your turn!
      </Text>
      <Eq x={1000} y={330} size={64} start={at(scene, 0, 0.6)} tex={`AC = ${cg('2')}, \\;\\; CB = ${cv('6')}`} />
      <Text x={1000} y={470} w={860} size={52} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.2))}>
        Radius of the circle that touches all three?
      </Text>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G2;
  const L = LV;
  const out4 = at(scene, 4, 0);
  const rowsO = 1 - ease(f, out4, 10);
  const lbl = (c: number, v: number): Pt => P(L, c, v);
  const bd = ease(f, at(scene, 0, 0.55), 10);
  const ans = at(scene, 3, 0.85);
  return (
    <>
      <Stage>
        <Arb L={L} g={g} letterDy={46} />
      </Stage>
      <At p={lbl(g.c1, 0.6)} tex="1" color={GREEN} o={bd} size={52} />
      <At p={lbl(g.c2, 0.6)} tex="\dfrac13" color={VIO} o={bd} size={52} />
      <At p={lbl(3.1, 3.2)} tex="-\dfrac14" color={DARK} o={bd} size={48} bg />
      <div style={{ opacity: rowsO }}>
        <Eq x={980} y={120} size={52} start={at(scene, 0, 0.1)} tex={`r = ${cg('1')},\\; ${cv('3')},\\; 4`} />
        <Eq x={980} y={205} size={52} start={at(scene, 0, 0.55)} tex={`k = ${cg('1')},\\;\\; ${cv('\\dfrac13')},\\;\\; -\\dfrac14`} />
        <Eq x={980} y={345} size={52} start={at(scene, 1, 0.25)} tex="\dfrac13-\dfrac1{12}-\dfrac14=0" />
        <Eq x={980} y={485} size={52} start={at(scene, 2, 0.2)} tex="k_4=1+\dfrac13-\dfrac14=\dfrac{13}{12}" />
      </div>
      <AnsCard x={980} y={650} tex={`r=\\dfrac{12}{13}`} start={ans} out={out4} />
      <div style={{ opacity: 1 }} />
      <Eq x={980} y={125} size={56} start={at(scene, 4, 0.15)} tex={`x=\\dfrac{5r}{3},\\quad x=8-7r`} />
      <Eq x={980} y={285} size={56} start={at(scene, 4, 0.5)} tex={`\\dfrac{5r}{3}=8-7r`} />
      <Eq x={980} y={450} size={64} start={at(scene, 4, 0.8)} tex={`r=\\dfrac{12}{13}`} />
      <Mk x={1360} y={480} ok start={at(scene, 4, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L: Lay = { s: 40, x0: 1050, y0: 500 };
  const o1 = ease(f, at(scene, 1, 0.1), 12);
  const lb = (c: number, v: number): Pt => P(L, c, v);
  const fade = 1 - ease(f, at(scene, 2, 0.05), 10);
  return (
    <>
    <div style={{ opacity: fade }}>
      <Eq x={100} y={190} size={50} start={at(scene, 0, 0.15)} tex={`\\text{eq 1} - \\text{eq 3}:\\;\\; \\cancel{x^2},\\ \\cancel{y^2},\\ \\cancel{r^2}`} />
      <Eq x={100} y={310} size={56} start={at(scene, 0, 0.5)} tex="8x-32=16r-32" />
      <BoxEq x={100} y={430} tex="x = 2r" color={C.green} start={at(scene, 0, 0.7)} />
      <Stage>
        <g opacity={o1}>
          <Arb L={L} g={g} letterDy={36} />
        </g>
      </Stage>
      <At p={lb(g.c1, -1.4)} tex="\dfrac12" color={GREEN} size={48} o={o1} />
      <At p={lb(g.c2 + 1.5, -2.8)} tex="\dfrac14" color={VIO} size={48} o={o1} />
      <At p={lb(g.c3 - 1.2, -5.5)} tex="-\dfrac16" color={DARK} size={48} o={o1} />
      <At p={lb(g.x, g.y)} tex="\dfrac{7}{12}" color={ACC} size={48} o={o1} />
      <Eq x={860} y={180} size={50} start={at(scene, 1, 0.1)} tex="\text{four touching circles}" color={C.muted} />
    </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the trap, the three semicircles and the little circle with a "?", no answer.
export const Thumb: React.FC = () => {
  const L: Lay = { s: 50, x0: 40, y0: 440 };
  const g = G1;
  const c = P(L, g.x, g.y);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="t" style={{ color: C.red }}>4/3?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={semi(L, g.c3, g.r3, true)} fill="none" stroke={DARK} strokeWidth={12} strokeLinecap="round" />
        <path d={semi(L, g.c1, g.r1, true)} fill={GREEN} fillOpacity={0.12} stroke={GREEN} strokeWidth={12} strokeLinecap="round" />
        <path d={semi(L, g.c2, g.r2, true)} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
        <Seg a={P(L, 0, 0)} b={P(L, 12, 0)} color={C.line} w={6} />
        <circle cx={c[0]} cy={c[1]} r={g.r * L.s} fill={ACC} fillOpacity={0.35} stroke={ACC} strokeWidth={12} />
        <Lbl p={c} text="?" size={110} color={DARK} />
        <Lbl p={P(L, 2, -1.7)} text="4" size={76} color={GREEN} />
        <Lbl p={P(L, 8, -1.7)} text="8" size={76} color={VIO} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
