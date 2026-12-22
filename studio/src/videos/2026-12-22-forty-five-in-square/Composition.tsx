import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-forty-five-in-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (screen px, y down; see verify.py and brief.md) ----------
type Gm = { u: number; n: number; be: number; A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt };
const mk = (u: number, n: number, be: number, df: number): Gm => ({
  u, n, be, A: [320, 780], B: [944, 780], C: [944, 156], D: [320, 156], E: [944, 780 - be * u], F: [320 + df * u, 156],
});
const G1 = mk(52, 12, 4, 6);
const GV = mk(31.2, 20, 5, 12);
const gp = (g: Gm, x: number, y: number): Pt => [320 + g.u * x, 780 - g.u * y];

const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
/** Rotate p about c by deg degrees counter-clockwise as seen on screen. */
const rot = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const d = sub(p, c);
  return [c[0] + d[0] * Math.cos(a) + d[1] * Math.sin(a), c[1] - d[0] * Math.sin(a) + d[1] * Math.cos(a)];
};

const AMBER = C.amber;
const AMBER_D = '#d98200';
const BLUE = C.blue;

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Tri: React.FC<{ pts: Pt[]; fill: string; o: number; stroke?: string; sw?: number; dash?: string; so?: number }> = ({ pts, fill, o, stroke, sw = 6, dash, so }) =>
  o <= 0 && !so ? null : (
    <path d={`M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`} fill={fill} fillOpacity={o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={so ?? Math.min(1, o * 2.5)} />
  );

const RightMark: React.FC<{ at: Pt; a: Pt; b: Pt; o: number; s?: number; color?: string }> = ({ at: t, a, b, o, s = 24, color = C.ink }) => {
  if (o <= 0) return null;
  const d1 = unit(sub(a, t)), d2 = unit(sub(b, t));
  const p1 = add(t, mul(d1, s)), p3 = add(t, mul(d2, s)), p2 = add(p1, mul(d2, s));
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number; text?: string; ts?: number; w?: number; tr?: number }> = ({ v, a, b, r, color, o, text, ts = 48, w = 7, tr }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const cross = da[0] * db[1] - da[1] * db[0];
  const bis = unit(add(da, db));
  return (
    <>
      <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={w} opacity={o} />
      {text && <Lbl p={add(v, mul(bis, tr ?? r + ts * 0.85))} text={text} color={color} size={ts} o={o} />}
    </>
  );
};

/** Bracket from a to b with end ticks on side `s` (+1 / -1 perpendicular). */
const Brk: React.FC<{ a: Pt; b: Pt; color: string; o?: number; s?: number; t?: number }> = ({ a, b, color, o = 1, s = 1, t = 16 }) => {
  if (o <= 0) return null;
  const d = unit(sub(b, a));
  const n: Pt = mul([-d[1], d[0]], s * t);
  return <path d={`M ${a[0] + n[0]} ${a[1] + n[1]} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b[0] + n[0]} ${b[1] + n[1]}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
};

/** Small tick marks across a segment's middle (1 or 2). */
const Ticks: React.FC<{ a: Pt; b: Pt; n: number; color: string; o: number }> = ({ a, b, n, color, o }) => {
  if (o <= 0) return null;
  const m = mid(a, b);
  const d = unit(sub(b, a));
  const nn: Pt = [-d[1], d[0]];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const c = add(m, mul(d, (i - (n - 1) / 2) * 16));
        const p = add(c, mul(nn, 16)), q = add(c, mul(nn, -16));
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
      })}
    </>
  );
};

type FP = {
  g?: Gm; F?: Pt; tri?: number; side?: number; sideText?: string; beLab?: number; e?: number; f?: number;
  ae?: number; af?: number; ef?: number; arc?: number; arcR?: number; arcText?: boolean; shade?: number; q?: number;
  fOff?: Pt; labels?: number; dim?: number; children?: React.ReactNode;
};

/** The main figure: square, labels, AE / AF / EF, the 45° arc, AEF shading. Everything is a 0→1 opacity / draw progress. */
const Fig: React.FC<FP> = ({ g = G1, F, tri = 1, side = 0, sideText, beLab = 0, e = 1, f = 1, ae = 1, af = 1, ef = 1, arc = 1, arcR = 90, arcText = true, shade = 0, q = 0, fOff = [0, 58], labels = 1, dim = 1, children }) => {
  const { A, B, C: Cc, D, E } = g;
  const FF = F ?? g.F;
  const bigU = g.u > 40;
  const fs = bigU ? 52 : 52;
  return (
    <>
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} L ${D.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />
      <Tri pts={[A, E, FF]} fill={C.primary} o={0.3 * shade} />
      <Seg a={A} b={E} color={C.primary} w={9} o={ae * dim} />
      <Seg a={A} b={FF} color={C.primary} w={9} o={af * dim} />
      <Seg a={E} b={FF} color={C.ink} w={7} o={ef * dim} />
      <Arc v={A} a={E} b={FF} r={arcR} color={C.primary} o={arc * dim} text={arcText ? '45°' : undefined} />
      <Dot p={E} r={10} o={e} />
      <Dot p={FF} r={10} o={f} />
      <Lbl p={off(A, -38, 40)} text="A" size={fs} o={labels} />
      <Lbl p={off(B, 38, 40)} text="B" size={fs} o={labels} />
      <Lbl p={off(Cc, 40, -38)} text="C" size={fs} o={labels} />
      <Lbl p={off(D, -50, 8)} text="D" size={fs} o={labels} />
      <Lbl p={off(E, 48, 0)} text="E" size={fs} o={e * labels} />
      <Lbl p={off(FF, fOff[0], fOff[1])} text="F" size={fs} o={f * labels} />
      <Lbl p={[632, 818]} text={sideText ?? String(g.n)} size={52} o={side} />
      <Lbl p={[1000, mid(g.B, E)[1]]} text={String(g.be)} size={52} color={C.violet} o={beLab} />
      {q > 0 && <Lbl p={mid(mid(A, E), FF)} text="?" size={80} color={C.red} o={q} />}
      {children}
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1020, size = 52, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 1020, y, w = 860, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 42 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const T = (s: string, size = 44) => <Tex tex={s} size={size} />;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
/** Plays the chime at frame `start` of the scene. */
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['48', '56', '60', '64', '72'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number; hs?: number; x?: number; size?: number; bad?: number }> = ({ y, start, hi, hs = 0, x = 1020, size = 46, bad }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        const bd = i === bad;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : bd ? C.red : C.ink, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QUESTION = (s: number) => (
  <>
    Square {T('ABCD', s)} has side {T('12', s)}. Point {T('E', s)} is on {T('BC', s)} with {T('BE=4', s)}, and {T('F', s)} is on {T('CD', s)} so that {T('\\angle EAF=45^\\circ', s)}. What is the area of triangle {T('AEF', s)}?
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const chip = ease(f, c(0, 0.3), 12);
  const x = ease(f, c(0, 0.72), 8);
  const slide = ease(f, c(1, 0.12), 38);
  const settled = ease(f, c(1, 0.12) + 36, 8);
  const fade = 1 - ease(f, c(1, 0.9), 14);
  const Fp: Pt = [528, 156];
  const gp0: Pt = [1000, 676];
  const gpos = lerp(gp0, [424, 112], slide);
  const gh = settled * fade;
  return (
    <>
      <Stage>
        <Fig beLab={1} side={1}>
          <Seg a={G1.A} b={Fp} color={C.red} w={8} dash="16 12" o={gh} />
          <Brk a={G1.D} b={Fp} color={C.red} o={gh} s={-1} />
          <Dot p={Fp} color={C.red} r={11} o={gh} />
          <Lbl p={off(Fp, 0, 52)} text="F′" color={C.red} o={gh} />
          <Arc v={G1.A} a={G1.E} b={Fp} r={150} color={C.red} o={gh} w={8} />
          {slide > 0 && <Lbl p={gpos} text="4" color={C.red} size={60} o={fade} />}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1130, top: 190, width: 330, height: 200, borderRadius: 48, background: C.red, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${0.6 + 0.4 * chip})`, opacity: chip, boxShadow: '0 16px 40px rgba(239,67,67,0.3)' }}>64?</div>
      <div style={{ position: 'absolute', left: 1500, top: 180, width: 200, height: 200, borderRadius: '50%', background: C.card, border: `12px solid ${C.red}`, color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${2 - x})`, opacity: x }}>✗</div>
      <Chip x={1130} y={470} start={c(1, 0.55)} color={C.red} out={c(1, 0.9)} size={64}>≠ 45°</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const glow = pulse(f, c(0, 0.1), c(0, 0.6));
  const eo = ease(f, c(1, 0.1), 10);
  const fo = ease(f, c(2, 0.1), 10);
  const arc = ease(f, c(2, 0.55), 14);
  const sh = ease(f, c(3, 0.1), 14);
  const starts = [c(5, 0.1), c(5, 0.4), c(5, 0.72), c(6, 0.05), c(6, 0.5)];
  return (
    <>
      <Card y={100} start={4} size={42}>{QUESTION(42)}</Card>
      <ChoiceRow y={520} start={(i) => starts[i]} />
      <Stage>
        <Fig tri={ease(f, 4, 24)} side={ease(f, c(0, 0.3), 10)} beLab={ease(f, c(1, 0.5), 10)} e={eo} f={fo} ae={eo} af={fo} ef={fo} arc={arc} shade={sh} q={sh} labels={ease(f, 10, 10)}>
          <path d={`M ${G1.A.join(' ')} L ${G1.B.join(' ')} L ${G1.C.join(' ')} L ${G1.D.join(' ')} Z`} fill="none" stroke={C.violet} strokeWidth={8 + 16 * glow} strokeLinejoin="round" opacity={0.8 * glow} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pa = pulse(f, c(0, 0.5), c(0, 0.9));
  const pin = ease(f, c(0, 0.1), 10);
  return (
    <>
      <Card y={150} start={c(0, 0.2)} size={46} border={C.violet}>
        <div><b style={{ color: C.violet }}>E</b> is fixed.</div>
        <div>The {T('45^\\circ', 46)} angle decides <b style={{ color: C.red }}>F</b>.</div>
      </Card>
      <Chip x={1020} y={430} start={c(1, 0.2)} color={C.blue} size={50}>Find F → area</Chip>
      <Stage>
        <Fig q={0.9} arcR={90 + 12 * pa}>
          {pin > 0 && <circle cx={G1.E[0]} cy={G1.E[1]} r={26 + 14 * pa} fill="none" stroke={C.violet} strokeWidth={7} opacity={pin} />}
          <Lbl p={off(G1.E, 120, 0)} text="fixed" color={C.violet} size={44} o={pin} />
          <Lbl p={off(G1.F, 70, -46)} text="?" color={C.red} size={64} o={ease(f, c(0, 0.3), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const makePause = (g: Gm, prompt: React.ReactNode, showCh: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} side={1} beLab={1} q={0.9} />
      </Stage>
      <Card y={90} start={6} size={40}>{prompt}</Card>
      {showCh && <ChoiceRow y={300} start={() => 8} size={40} />}
      <Countdown scene={scene} seconds={5} x={1450} y={680} tick={TICK} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

/** Dot grid at every unit of the big square. */
const GridDots: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0) return null;
  const pts: Pt[] = [];
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) pts.push(gp(G1, i, j));
  return <>{pts.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={5} fill={C.muted} opacity={0.55 * o} />)}</>;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; p?: number; w?: number }> = ({ a, b, color, o = 1, p = 1, w = 9 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  const d = unit(sub(b, a));
  const n: Pt = [-d[1], d[0]];
  const h1 = add(sub(e, mul(d, 24)), mul(n, 13)), h2 = add(sub(e, mul(d, 24)), mul(n, -13));
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {p > 0.5 && <path d={`M ${h1[0]} ${h1[1]} L ${e[0]} ${e[1]} L ${h2[0]} ${h2[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

const P1 = gp(G1, 3, 1);
const Q1 = gp(G1, 2, 4);

const SolGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const A = G1.A;
  const grid = ease(f, c(0, 0.15), 20);
  const steps = [0, 1, 2, 3].map((k) => ease(f, c(1, 0.42 + 0.13 * k), 10));
  const stairsO = 1 - ease(f, c(2, 0.05), 10);
  const ap = ease(f, c(2, 0.2), 14);
  // line 3: the copy slides from A to P, then turns 90° counter-clockwise about P
  const slide = ease(f, c(3, 0.05), 18);
  const turn = ease(f, c(3, 0.4), 34);
  const tail = lerp(A, P1, slide);
  const tv: Pt[] = [tail, add(tail, [3 * 52, 0]), add(tail, [3 * 52, -52])];
  const theta = 90 * turn;
  const tr = slide >= 1 ? tv.map((p) => rot(p, P1, theta)) : tv;
  const l3 = rot(add(tv[0], [78 * 1 + 0, 0]), P1, 0);
  const lab3 = slide >= 1 ? rot(add(P1, [78, 36]), P1, theta) : add(tail, [78, 36]);
  const lab1 = slide >= 1 ? rot(add(P1, [3 * 52 + 38, -26]), P1, theta) : add(tail, [3 * 52 + 38, -26]);
  const pq = ease(f, c(4, 0.15), 16);
  const showTri = f >= c(3, 0.0) ? 1 : 0;
  return (
    <>
      <Eq y={110} start={c(1, 0.12)} size={56} tex={'(12,\\,4)=4\\times(3,\\,1)'} />
      <Eq y={200} start={c(2, 0.5)} size={52} color={C.violet} tex={'\\text{one step: }(3,\\,1)'} />
      <Eq y={290} start={c(3, 0.55)} size={52} color={BLUE} tex={'(3,\\,1)\\to(-1,\\,3)'} />
      <Eq y={380} start={c(3, 0.8)} size={52} color={C.ink} tex={'\\text{1 left, 3 up}'} />
      <Eq y={470} start={c(4, 0.5)} size={56} color={C.violet} tex={'Q=(2,\\,4)'} />
      <Stage>
        <Fig af={0.5} arc={0} ef={0} f={0.7} labels={1}>
          <GridDots o={grid} />
          {[0, 1, 2, 3].map((k) => (
            <Arrow key={k} a={gp(G1, 3 * k, k)} b={gp(G1, 3 * k + 3, k + 1)} color={k % 2 ? AMBER : AMBER_D} p={steps[k]} o={k === 0 ? 1 - (1 - stairsO) * 0 : stairsO} w={11} />
          ))}
          <Arrow a={A} b={P1} color={AMBER_D} p={ap} o={1 - stairsO} w={12} />
          <Dot p={P1} r={12} color={AMBER_D} o={ap} />
          <Lbl p={off(P1, 20, 46)} text="P" color={AMBER_D} o={ap} />
          {showTri > 0 && <Tri pts={tr} fill={BLUE} o={0.4} stroke={BLUE} sw={6} />}
          {showTri > 0 && <Lbl p={lab3} text="3" color={BLUE} size={48} o={1} />}
          {showTri > 0 && <Lbl p={lab1} text="1" color={BLUE} size={48} o={1} />}
          <Arrow a={P1} b={Q1} color={C.violet} p={pq} w={12} />
          <Dot p={Q1} r={12} color={C.violet} o={pq} />
          <Lbl p={off(Q1, -40, -18)} text="Q" color={C.violet} o={pq} />
        </Fig>
      </Stage>
      <div style={{ display: 'none' }}>{String(l3)}</div>
    </>
  );
};

const SolAngle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const A = G1.A, F = G1.F;
  const sh = ease(f, c(0, 0.15), 14);
  const tk = ease(f, c(0, 0.5), 10);
  const a45 = ease(f, c(1, 0.15), 12);
  const glow = pulse(f, c(1, 0.6), c(1, 0.95));
  const ext = ease(f, c(2, 0.1), 30);
  const flash = pulse(f, c(2, 0.6), c(2, 0.9));
  const dots = [1, 2, 3, 4, 5, 6].map((k) => ease(f, c(3, 0.15 + 0.1 * k), 8));
  const br = ease(f, c(4, 0.1), 14);
  const grid = 0.9 - 0.65 * br;
  return (
    <>
      <Eq y={110} start={c(1, 0.5)} size={56} color={C.violet} tex={'\\angle PAQ=45^\\circ'} />
      <Eq y={210} start={c(3, 0.25)} size={52} tex={'\\text{each step: 1 right, 2 up}'} />
      <Eq y={310} start={c(3, 0.75)} size={56} color={C.green} tex={'12\\div2=6'} />
      <Eq y={420} start={c(4, 0.15)} size={56} tex={'DF=6,\\quad FC=6'} />
      <Stage>
        <Fig ae={0.6} af={0.6 + 0.4 * ext} ef={0} arc={0} f={0.3 + 0.7 * flash} fOff={br > 0 ? [40, 66] : [0, 58]}>
          <GridDots o={grid} />
          <Tri pts={[A, P1, Q1]} fill={C.violet} o={0.3 * sh} stroke={C.violet} sw={6} so={sh} />
          <Arrow a={A} b={P1} color={AMBER_D} w={9} o={sh} />
          <Arrow a={P1} b={Q1} color={C.violet} w={9} o={sh} />
          <Ticks a={A} b={P1} n={1} color={C.violet} o={tk} />
          <Ticks a={P1} b={Q1} n={1} color={C.violet} o={tk} />
          <RightMark at={P1} a={A} b={Q1} o={tk} color={C.violet} s={26} />
          <Arc v={A} a={P1} b={Q1} r={96} color={C.primary} o={a45} text="45°" tr={122} w={8 + 6 * glow} />
          <Arc v={Q1} a={A} b={P1} r={56} color={C.primary} o={a45} w={8} />
          <Lbl p={off(Q1, -78, 52)} text="45°" color={C.primary} size={44} o={a45} />
          <Dot p={P1} r={11} color={AMBER_D} o={sh} />
          <Dot p={Q1} r={11} color={C.violet} o={sh} />
          <Lbl p={off(P1, 20, 46)} text="P" color={AMBER_D} o={sh} />
          <Lbl p={off(Q1, -36, -22)} text="Q" color={C.violet} o={sh} />
          <Seg a={Q1} b={lerp(Q1, F, ext)} color={C.violet} w={9} dash="16 10" o={ext > 0 ? 1 : 0} />
          {dots.map((d, i) => <Dot key={i} p={gp(G1, i + 1, 2 * (i + 1))} r={11} color={C.primary} o={d} />)}
          <Brk a={off(G1.D, 0, 26)} b={off(F, 0, 26)} color={BLUE} o={br} s={1} />
          <Brk a={off(F, 0, 26)} b={off(G1.C, 0, 26)} color={C.violet} o={br} s={1} />
          <Lbl p={[476, 232]} text="6" color={BLUE} o={br} />
          <Lbl p={[788, 232]} text="6" color={C.violet} o={br} />
        </Fig>
      </Stage>
    </>
  );
};

const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = G1;
  const out = [0, 1, 2, 3].map((i) => ease(f, c(i + 1, 0.12), 22));
  const outl = ease(f, c(0, 0.6), 14);
  const tris: [Pt[], string, Pt][] = [
    [[A, B, E], C.red, [1090, 725]],
    [[A, D, F], BLUE, [1420, 705]],
    [[E, Cc, F], C.violet, [1720, 725]],
  ];
  const mapTri = (pts: Pt[], target: Pt, t: number) => {
    const cen: Pt = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
    return pts.map((p) => lerp(p, add(target, mul(sub(p, cen), 0.3)), t));
  };
  const res = ease(f, c(4, 0.85), 10);
  return (
    <>
      <Eq y={100} start={c(0, 0.45)} size={54} tex={'12\\times12=144'} />
      <Eq y={190} start={c(1, 0.55)} size={50} color={C.red} tex={'\\tfrac12\\cdot12\\cdot4=24'} />
      <Eq y={270} start={c(2, 0.55)} size={50} color={BLUE} tex={'\\tfrac12\\cdot12\\cdot6=36'} />
      <Eq y={350} start={c(3, 0.55)} size={50} color={C.violet} tex={'\\tfrac12\\cdot8\\cdot6=24'} />
      <Eq y={445} start={c(4, 0.05)} out={c(4, 0.85)} size={54} tex={'144-24-36-24=\\,?'} />
      <Eq y={445} start={c(4, 0.85)} size={54} color={C.green} tex={'144-24-36-24=60'} />
      <ChoiceRow y={525} start={() => 0} hi={2} hs={c(4, 0.97)} />
      <Answer x={1730} y={260} value="60" start={c(4, 0.97)} chime={CHIME} />
      <Stage>
        <Fig ef={0} af={0} ae={0} arc={0} shade={res} />
        {tris.map(([pts, col], i) => {
          const o = i === 0 ? out[0] : i === 1 ? out[1] : out[2];
          const staticO = (1 - o);
          return (
            <g key={i}>
              <Tri pts={pts} fill={col} o={0.12 * outl * staticO + 0.35 * ease(f, c(i + 1, 0.0), 10) * staticO} stroke={col} sw={7} dash="14 10" so={outl * staticO} />
              {o > 0 && <Tri pts={mapTri(pts, tris[i][2], o)} fill={col} o={0.45} stroke={col} sw={6} />}
            </g>
          );
        })}
        <Seg a={A} b={E} color={C.primary} w={9} o={res} />
        <Seg a={A} b={F} color={C.primary} w={9} o={res} />
        <Seg a={E} b={F} color={C.ink} w={7} o={res} />
        <Lbl p={[1235, 725]} text="24" color={C.red} size={52} o={out[0]} />
        <Lbl p={[1555, 705]} text="36" color={BLUE} size={52} o={out[1]} />
        <Lbl p={[1835, 725]} text="24" color={C.violet} size={52} o={out[2]} />
        <Lbl p={[mid(A, E)[0] - 20, mid(A, E)[1] - 40]} text="" o={0} />
      </Stage>
    </>
  );
};

/** The spun triangle ABE → ADG, drawn at rotation angle `deg` about A. */
const SpinTri: React.FC<{ deg: number; o: number }> = ({ deg, o }) => {
  const { A, B, E } = G1;
  const pts = [A, B, E].map((p) => rot(p, A, deg));
  return <Tri pts={pts} fill={AMBER} o={0.45 * o} stroke={AMBER_D} sw={7} so={o} />;
};

const SolSpin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, E, F } = G1;
  const G: Pt = gp(G1, -4, 12);
  const tint = ease(f, c(0, 0.1), 12);
  const spin = ease(f, c(0, 0.5), 50);
  const ext = ease(f, c(1, 0.25), 16);
  const a3 = ease(f, c(2, 0.1), 14);
  const gaf = ease(f, c(3, 0.55), 14);
  const tk = ease(f, c(4, 0.15), 12);
  const tw = ease(f, c(5, 0.1), 12);
  const lab = ease(f, c(5, 0.5), 12);
  const spun = f >= c(0, 0.5) ? 1 : 0;
  return (
    <>
      <Eq y={230} start={c(2, 0.5)} size={52} tex={'90^\\circ-45^\\circ=45^\\circ'} />
      <Eq y={330} start={c(3, 0.35)} size={52} color={AMBER_D} tex={'\\angle DAG=\\angle BAE'} />
      <Eq y={430} start={c(4, 0.35)} size={50} tex={'AE=AG,\\ \\text{shared }AF'} />
      <Chip x={1020} y={120} start={c(5, 0.1)} color={C.violet} size={56}><Tex tex={'\\triangle AEF\\cong\\triangle AGF'} size={52} color="#fff" /></Chip>
      <Eq x={1040} y={520} start={c(5, 0.55)} size={50} tex={'DF=x,\\quad GF=EF=4+x'} />
      <Stage>
        <Fig q={0} shade={0} arc={a3} arcText={true} ae={1} af={1} ef={1 - 0 * tw}>
          <Tri pts={[A, B, E]} fill={AMBER} o={0.3 * tint * (1 - spin)} stroke={AMBER_D} sw={7} dash="14 10" so={tint * (1 - 0.5 * spin)} />
          {spun > 0 && <SpinTri deg={90 * spin} o={1} />}
          <Seg a={D} b={lerp(D, G, ext)} color={AMBER_D} w={8} dash="14 10" o={ext > 0 ? 1 : 0} />
          <Dot p={G} r={11} color={AMBER_D} o={ext} />
          <Lbl p={off(G, -50, 10)} text="G" color={AMBER_D} o={ext} />
          <Lbl p={[216, 212]} text="4" color={AMBER_D} o={ext} />
          <Arc v={A} a={B} b={E} r={150} color={AMBER_D} o={a3} w={8} />
          <Arc v={A} a={F} b={D} r={150} color={BLUE} o={a3} w={8} />
          <Arc v={A} a={D} b={G} r={150} color={AMBER_D} o={gaf} w={8} />
          <Arc v={A} a={G} b={F} r={200} color={C.violet} o={gaf} w={8} text="45°" tr={250} />
          <Tri pts={[A, E, F]} fill="none" o={0} stroke={C.primary} sw={8} so={tk} />
          <Tri pts={[A, G, F]} fill="none" o={0} stroke={C.violet} sw={8} so={tk} dash="16 10" />
          <Ticks a={A} b={E} n={2} color={C.primary} o={tk} />
          <Ticks a={A} b={G} n={2} color={C.violet} o={tk} />
          <Seg a={A} b={F} color={C.ink} w={5} o={tk * 0.7} dash="2 12" />
          <Arc v={E} a={A} b={F} r={60} color={C.primary} o={0} />
          <Brk a={off(G, 0, -26)} b={off(F, 0, -26)} color={AMBER_D} o={lab} s={1} />
          <Lbl p={[640, 104]} text="4+x" color={AMBER_D} size={44} o={lab} />
          <Brk a={off(D, 0, 36)} b={off(F, 0, 36)} color={BLUE} o={lab} s={-1} />
          <Lbl p={[mid(D, F)[0], 80 + 156 - 20 + 20]} text="x" color={BLUE} o={lab} size={44} />
          <Lbl p={[mid(E, F)[0] + 70, mid(E, F)[1] + 20]} text="4+x" color={C.ink} size={48} o={lab} />
        </Fig>
      </Stage>
    </>
  );
};

const SolPyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { E, F, C: Cc } = G1;
  const sh = ease(f, c(0, 0.3), 14);
  const labs = ease(f, c(1, 0.2), 10);
  const l8 = ease(f, c(1, 0.1), 10);
  const l12 = ease(f, c(1, 0.45), 10);
  const l4x = ease(f, c(1, 0.75), 10);
  const res = ease(f, c(5, 0.75), 12);
  return (
    <>
      <Eq x={1060} y={100} start={c(2, 0.25)} size={52} tex={'8^2+(12-x)^2=(4+x)^2'} />
      <Eq x={1060} y={200} start={c(3, 0.3)} size={50} tex={'\\begin{aligned}&64+144-24x+\\cancel{x^2}\\\\&=16+8x+\\cancel{x^2}\\end{aligned}'} />
      <Eq x={1060} y={370} start={c(4, 0.3)} size={52} tex={'208-24x=16+8x'} />
      <Eq x={1060} y={460} start={c(5, 0.2)} size={52} tex={'32x=192'} />
      <Eq x={1060} y={550} start={c(5, 0.45)} size={56} tex={'x=6'} />
      <Eq x={1060} y={640} start={c(5, 0.75)} size={56} color={C.green} tex={'EF=10'} />
      <Stage>
        <Fig dim={0.45} arc={0} ef={1} labels={1}>
          <Tri pts={[E, Cc, F]} fill={C.violet} o={0.3 * sh} stroke={C.violet} sw={7} so={sh} />
          <Seg a={E} b={F} color={C.ink} w={9} o={1} />
          <RightMark at={Cc} a={E} b={F} o={sh} color={C.ink} s={30} />
          <Lbl p={[996, mid(E, Cc)[1]]} text="8" color={C.violet} o={l8} />
          <Lbl p={[788, 112]} text="12−x" color={C.violet} o={l12} size={48} />
          <Lbl p={[mid(E, F)[0] - 58, mid(E, F)[1] + 40]} text={res > 0.5 ? '10' : '4+x'} color={res > 0.5 ? C.green : C.violet} o={l4x} size={52} />
          <Lbl p={[476, 205]} text="x" color={BLUE} o={labs} size={52} />
        </Fig>
      </Stage>
    </>
  );
};

const SolArea2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, D, F } = G1;
  const G: Pt = gp(G1, -4, 12);
  const sh = ease(f, c(0, 0.1), 14);
  const base = ease(f, c(0, 0.5), 14);
  const hh = ease(f, c(0, 0.8), 14);
  return (
    <>
      <Eq y={130} start={c(1, 0.1)} size={58} tex={'\\tfrac12\\times10\\times12=60'} />
      <Chip x={1020} y={260} start={c(1, 0.65)} color={C.green} size={52}>✓ same answer</Chip>
      <Card y={410} start={c(2, 0.15)} border={C.violet} size={46}>
        <div>45° in a square&apos;s corner</div>
        <div><b style={{ color: C.violet }}>→ spin a triangle</b></div>
      </Card>
      <Stage>
        <Fig ae={1} af={1} ef={0} arc={0}>
          <Tri pts={[A, G, F]} fill={C.violet} o={0.3 * sh} stroke={C.violet} sw={8} so={sh} />
          <Seg a={D} b={G} color={AMBER_D} w={8} dash="14 10" o={sh} />
          <Dot p={G} r={11} color={AMBER_D} o={sh} />
          <Lbl p={off(G, -50, 10)} text="G" color={AMBER_D} o={sh} />
          <Seg a={A} b={F} color={C.primary} w={9} o={1} />
          <Seg a={A} b={G} color={C.violet} w={9} o={sh} />
          <Brk a={off(G, 0, 30)} b={off(F, 0, 30)} color={C.violet} o={base} s={1} />
          <Lbl p={[372, 232]} text="10" color={C.violet} o={base} />
          <Seg a={A} b={lerp(A, D, hh)} color={C.red} w={9} dash="14 9" o={hh > 0 ? 1 : 0} />
          <RightMark at={D} a={A} b={F} o={hh >= 1 ? 1 : 0} color={C.red} s={28} />
          <Lbl p={[392, 470]} text="12" color={C.red} o={hh} />
        </Fig>
      </Stage>
    </>
  );
};

const TRAP_ROWS: [number, number][] = [[0, 72], [4, 64], [6, 60], [8, 56], [12, 48]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E } = G1;
  // F STEPS between spots (no tween)
  const spot = f < c(1, 0.35) ? 6 : f < c(3, 0.15) ? 4 : f < c(4, 0.15) ? 12 : f < c(5, 0.12) ? 0 : 8;
  const xs = spot;
  const F: Pt = [320 + 52 * xs, 156];
  const rowStart = [c(4, 0.15), c(1, 0.35), c(0, 0.6), c(5, 0.12), c(3, 0.15)];
  const showD = f >= c(1, 0.35) && f < c(3, 0.0);
  const readD = ease(f, c(2, 0.3), 10) * (xs === 4 ? 1 : 0);
  const caseA = xs === 12;
  const caseE = xs === 0;
  const caseB = xs === 8;
  const fOff: Pt = xs === 12 ? [-14, 70] : xs === 0 ? [44, 58] : [0, 58];
  const a = ease(f, c(3, 0.45), 10);
  const e5 = ease(f, c(4, 0.45), 10);
  const b5 = ease(f, c(5, 0.35), 10);
  const verdict = (start: number, endF: number, color: string, children: React.ReactNode) => {
    const o = ease(f, start, 10) * (1 - ease(f, endF, 8));
    return o > 0 ? <div style={{ position: 'absolute', left: 1440, top: 245, width: 440, opacity: o, color, fontSize: 50, fontWeight: 900, lineHeight: 1.25 }}>{children}</div> : null;
  };
  return (
    <>
      <Eq x={1060} y={90} start={c(0, 0.2)} size={46} tex={'\\begin{aligned}&144-24-6x-4(12-x)\\\\&=72-2x\\end{aligned}'} />
      {TRAP_ROWS.map(([x, ar], i) => (
        <Eq key={i} x={1060} y={245 + 80 * i} start={rowStart[i]} size={52} color={x === 6 ? C.green : C.ink} tex={x === 6 ? `x=6\\ \\to\\ 60\\ \\checkmark` : `x=${x}\\ \\to\\ ${ar}`} />
      ))}
      {verdict(c(2, 0.2), c(3, 0.1), C.red, <>≈ 53°<br />not 45° ✗</>)}
      {verdict(c(3, 0.45), c(4, 0.1), C.red, <><span style={{ color: C.green }}>AC: 45° with AB</span><br />EAC ≈ 27° ✗</>)}
      {verdict(c(4, 0.4), c(5, 0.1), C.red, <>far too wide ✗</>)}
      {verdict(c(5, 0.3), 9999, C.red, <>DF = 8 = EC<br />not 45° ✗</>)}
      <Stage>
        <Fig F={F} fOff={fOff} ae={1} af={1} ef={xs === 0 || xs === 12 ? 1 : 1} arc={xs === 6 ? 1 : 0} f={1}>
          {showD && <Brk a={D} b={F} color={C.red} o={1} s={-1} />}
          {showD && <Lbl p={[424, 112]} text="4" color={C.red} o={1} />}
          <Arc v={A} a={E} b={F} r={150} color={C.red} o={readD} w={8} text="≈ 53°" tr={235} ts={44} />
          {caseA && <Seg a={A} b={Cc} color={C.green} w={9} o={a} />}
          {caseA && <Arc v={A} a={B} b={Cc} r={110} color={C.green} o={a} w={8} />}
          {caseA && <Arc v={A} a={E} b={Cc} r={175} color={C.red} o={a} w={8} text="≈ 27°" tr={265} ts={44} />}
          {caseE && <Tri pts={[A, E, D]} fill={C.red} o={0.18 * e5} stroke={C.red} sw={6} so={e5} />}
          {caseE && <Arc v={A} a={E} b={D} r={170} color={C.red} o={e5} w={9} />}
          {caseB && <Brk a={D} b={F} color={C.red} o={b5} s={-1} />}
          {caseB && <Lbl p={[528, 112]} text="8" color={C.red} o={b5} />}
          {caseB && <Brk a={E} b={Cc} color={C.red} o={b5} s={-1} />}
          {caseB && <Lbl p={[1000, 364]} text="8" color={C.red} o={b5} />}
        </Fig>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const eo = ease(f, c(0, 0.5), 10);
  const sh = ease(f, c(1, 0.5), 14);
  return (
    <>
      <Card y={110} start={4} size={44}>
        Now square {T('ABCD', 44)} has side {T('20', 44)} and {T('BE=5', 44)}. {T('\\angle EAF=45^\\circ', 44)}. What is the area of triangle {T('AEF', 44)}?
      </Card>
      <Stage>
        <Fig g={GV} tri={ease(f, 2, 20)} side={ease(f, c(0, 0.3), 10)} beLab={eo} e={eo} ae={eo} f={ease(f, c(1, 0.2), 10)} af={ease(f, c(1, 0.2), 10)} ef={ease(f, c(1, 0.2), 10)} arc={ease(f, c(1, 0.3), 12)} shade={sh} q={sh} />
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const A = GV.A;
  const P: Pt = gp(GV, 4, 1);
  const Q: Pt = gp(GV, 3, 5);
  const s = [0, 1, 2, 3, 4].map((k) => ease(f, c(0, 0.3 + 0.1 * k), 10));
  const stO = 1 - ease(f, c(1, 0.05), 10);
  const ap = ease(f, c(1, 0.15), 12);
  const pq = ease(f, c(1, 0.45), 14);
  const ext = ease(f, c(2, 0.15), 28);
  const df = ease(f, c(2, 0.6), 10);
  const l3 = ease(f, c(3, 0.15), 10);
  const l4 = ease(f, c(3, 0.4), 10);
  const Fv = GV.F;
  const Cc = GV.C;
  return (
    <>
      <Eq x={1075} y={95} start={c(0, 0.2)} size={50} tex={'(20,\\,5)=5\\times(4,\\,1)'} />
      <Eq x={1075} y={175} start={c(1, 0.3)} size={50} color={BLUE} tex={'(4,\\,1)\\to(-1,\\,4)'} />
      <Eq x={1075} y={255} start={c(1, 0.65)} size={50} color={C.violet} tex={"Q'=(3,\\,5)"} />
      <Eq x={1075} y={345} start={c(2, 0.45)} size={52} color={C.violet} tex={'20\\div5\\times3=12'} />
      <Eq x={1075} y={435} start={c(3, 0.15)} size={50} tex={'EF=5+12=17'} />
      <Eq x={1075} y={515} start={c(3, 0.4)} size={50} tex={'EC=15,\\ CF=8'} />
      <Eq x={1075} y={595} start={c(3, 0.65)} size={42} tex={'15^2+8^2=225+64=289=17^2'} />
      <Eq x={1075} y={690} start={c(4, 0.25)} size={56} tex={'\\tfrac12\\times17\\times20=170'} />
      <Answer x={1740} y={300} value="170" start={c(4, 0.97)} chime={CHIME} />
      <Stage>
        <Fig g={GV} side={1} beLab={1} ae={1} af={ext > 0 ? 0.6 : 1} shade={0} arc={ext > 0 ? 0 : 1}>
          {[0, 1, 2, 3, 4].map((k) => (
            <Arrow key={k} a={gp(GV, 4 * k, k)} b={gp(GV, 4 * k + 4, k + 1)} color={k % 2 ? AMBER : AMBER_D} p={s[k]} o={stO} w={9} />
          ))}
          <Arrow a={A} b={P} color={AMBER_D} p={ap} o={1 - stO} w={9} />
          <Arrow a={P} b={Q} color={C.violet} p={pq} w={9} />
          <Dot p={P} r={9} color={AMBER_D} o={ap} />
          <Dot p={Q} r={9} color={C.violet} o={pq} />
          <Lbl p={off(P, 36, 32)} text="P′" color={AMBER_D} size={44} o={ap} />
          <Lbl p={off(Q, -44, -16)} text="Q′" color={C.violet} size={44} o={pq} />
          <Seg a={Q} b={lerp(Q, Fv, ext)} color={C.violet} w={8} dash="14 10" o={ext > 0 ? 1 : 0} />
          <Brk a={off(GV.D, 0, 26)} b={off(Fv, 0, 26)} color={BLUE} o={df} s={1} />
          <Lbl p={[mid(GV.D, Fv)[0], 232]} text="12" color={BLUE} o={df} />
          <Lbl p={[1000, mid(GV.E, Cc)[1]]} text="15" color={C.violet} o={l3} />
          <Lbl p={[mid(Fv, Cc)[0], 112]} text="8" color={C.violet} o={l3} />
          <Lbl p={[mid(GV.E, Fv)[0] - 60, mid(GV.E, Fv)[1] + 36]} text="17" color={C.ink} o={l4} />
          <RightMark at={Cc} a={GV.E} b={Fv} o={l3} color={C.ink} s={26} />
          <Tri pts={[A, GV.E, Fv]} fill={C.primary} o={0.3 * ease(f, c(4, 0.1), 14)} />
        </Fig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, E, F, C: Cc } = G1;
  const spin = ease(f, c(0, 0.3), 50);
  const arrow = ease(f, c(0, 0.15), 14);
  const b2 = ease(f, c(1, 0.15), 14);
  const rt = ease(f, c(1, 0.55), 12);
  return (
    <>
      <Card y={110} start={c(0, 0.2)} border={AMBER_D} size={46}>
        <div>45° in the corner</div>
        <div><b style={{ color: AMBER_D }}>spin a triangle ↺ 90°</b></div>
      </Card>
      <Eq y={330} start={c(1, 0.1)} size={58} color={C.violet} tex={'EF=BE+DF'} />
      <Chip x={1020} y={450} start={c(1, 0.6)} color={C.blue} size={50}>+ Pythagoras</Chip>
      <Stage>
        <Fig>
          <Tri pts={[A, B, E].map((p) => rot(p, A, 90 * spin))} fill={AMBER} o={0.4 * arrow} stroke={AMBER_D} sw={7} so={arrow} />
          {arrow > 0 && <path d={`M ${A[0] + 170} ${A[1] - 40} A 175 175 0 0 0 ${A[0] + 60} ${A[1] - 165}`} fill="none" stroke={AMBER_D} strokeWidth={9} opacity={arrow} />}
          {arrow > 0 && <path d={`M ${A[0] + 40} ${A[1] - 150} L ${A[0] + 62} ${A[1] - 168} L ${A[0] + 80} ${A[1] - 150}`} fill="none" stroke={AMBER_D} strokeWidth={9} strokeLinecap="round" opacity={arrow} />}
          <Brk a={off(D, 0, 56)} b={off(F, 0, 56)} color={BLUE} o={b2} s={1} />
          <Brk a={off(E, 62, 0)} b={off(Cc, 62, 0)} color={C.violet} o={0} s={1} />
          <Tri pts={[E, Cc, F]} fill={C.violet} o={0.3 * rt} stroke={C.violet} sw={7} so={rt} />
          <RightMark at={Cc} a={E} b={F} o={rt} color={C.ink} s={30} />
          <Lbl p={[476, 210]} text="DF" color={BLUE} size={48} o={b2} />
          <Lbl p={[1010, 676]} text="BE" color={C.violet} size={44} o={b2} />
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(G1, <>Find the area of triangle {T('AEF', 40)} with {T('\\angle EAF=45^\\circ', 40)}.</>, true),
  'sol1-grid': SolGrid,
  'sol1-angle': SolAngle,
  'sol1-area': SolArea,
  'sol2-spin': SolSpin,
  'sol2-pyth': SolPyth,
  'sol2-area': SolArea2,
  traps: Traps,
  variant: Variant,
  try2: makePause(GV, <>Side {T('20', 40)}, {T('BE=5', 40)}, {T('\\angle EAF=45^\\circ', 40)}. Find the area of {T('AEF', 40)}.</>, false),
  'variant-answer': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook + the figure with the 45° angle and a red "?" in AEF. No answer, no 6.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <span style={{ color: C.red }}>64</span>?</span>]}>
    <svg viewBox="215 60 830 800" style={{ width: '100%', height: '100%' }}>
      <Fig g={G1} side={1} beLab={1} q={1} arcText />
      <Lbl p={[1010, 690]} text="" o={0} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
