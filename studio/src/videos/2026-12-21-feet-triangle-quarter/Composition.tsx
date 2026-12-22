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

export const SLUG = '2026-12-21-feet-triangle-quarter';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (screen px, y down; see verify.py and brief.md) ----------
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const dot = (p: Pt, q: Pt) => p[0] * q[0] + p[1] * q[1];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const d = sub(b, a);
  return add(a, mul(d, dot(sub(p, a), d) / dot(d, d)));
};

type G = { A: Pt; B: Pt; C: Pt; P: Pt; M: Pt; side: string; half: string };
const mkG = (A: Pt, B: Pt, C: Pt, P: Pt, side: string, half: string): G => ({ A, B, C, P, M: mid(B, C), side, half });
const GM = mkG([506.4, 200], [160, 800], [852.8, 800], [477.5, 650], '8√3', '4√3');
const GV = mkG([471.8, 260], [160, 800], [783.5, 800], [437.1, 680], '6√3', '3√3');
const CENTER: Pt = [506.4, 600];

/** Feet of the perpendiculars from P: on BC, on CA, on AB. */
const feetOf = (g: G, P: Pt = g.P): [Pt, Pt, Pt] => [foot(P, g.B, g.C), foot(P, g.C, g.A), foot(P, g.A, g.B)];

const PINK = '#ff6fa8';
const PINK_D = '#e0457f';
const PIECE = [C.blue, C.amber, C.violet]; // piece P-F1-F3 (arms 3,4), P-F3-F2 (arms 4,5), P-F2-F1 (arms 5,3)
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const Z3: [number, number, number] = [0, 0, 0];
const O3: [number, number, number] = [1, 1, 1];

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

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number; text?: string; ts?: number }> = ({ v, a, b, r, color, o, text, ts = 40 }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const cross = da[0] * db[1] - da[1] * db[0];
  const bis = unit(add(da, db));
  return (
    <>
      <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={7} opacity={o} />
      {text && <Lbl p={add(v, mul(bis, r + ts * 0.85))} text={text} color={color} size={ts} o={o} />}
    </>
  );
};

type Lab = [string, string, number]; // text, colour, opacity
const NOLAB: [Lab, Lab, Lab] = [['', C.ink, 0], ['', C.ink, 0], ['', C.ink, 0]];
const lab = (a: string, b: string, c: string, col: [string, string, string] = [C.ink, C.red, C.ink], o: [number, number, number] = O3): [Lab, Lab, Lab] => [[a, col[0], o[0]], [b, col[1], o[1]], [c, col[2], o[2]]];

type FigP = {
  g?: G; P?: Pt; tri?: number; side?: number; sideText?: string; pLabel?: number;
  perps?: [number, number, number]; labs?: [Lab, Lab, Lab]; labSize?: number; pc?: [string, string, string]; pw?: [number, number, number]; pdim?: number;
  pink?: number; pinkW?: number; pOff?: Pt; pieces?: [number, number, number]; labFlip?: [boolean, boolean, boolean]; children?: React.ReactNode;
};

/** The main figure: outline, pieces, pink feet triangle, three perpendiculars with right-angle marks, labels. */
const Fig: React.FC<FigP> = ({ g = GM, P, tri = 1, side = 0, sideText, pLabel = 0, perps = Z3, labs = NOLAB, labSize = 54, pc = [C.ink, C.ink, C.ink], pw = [5, 5, 5], pdim = 1, pink = 0, pinkW = 7, pieces = Z3, pOff = [-26, -34], labFlip = [false, false, false], children }) => {
  const { A, B, C: Cc } = g;
  const PP = P ?? g.P;
  const F = feetOf(g, PP);
  const far: Pt[] = [Cc, A, A];
  const ord = [0, 1, 2];
  const pieceTris: Pt[][] = [[PP, F[0], F[2]], [PP, F[2], F[1]], [PP, F[1], F[0]]];
  return (
    <>
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />
      <Tri pts={F} fill={PINK} o={0.55 * pink} stroke={PINK_D} sw={pinkW} so={pink > 0 ? 1 : 0} />
      {ord.map((i) => <Tri key={i} pts={pieceTris[i]} fill={PIECE[i]} o={0.5 * pieces[i]} stroke={PIECE[i]} sw={4} />)}
      {ord.map((k) => <Seg key={k} a={PP} b={lerp(PP, F[k], perps[k])} color={pc[k]} w={pw[k]} o={perps[k] > 0 ? pdim : 0} dash={pw[k] > 6 ? undefined : '14 9'} />)}
      {ord.map((k) => <RightMark key={k} at={F[k]} a={PP} b={far[k]} o={perps[k] >= 1 ? pdim : 0} />)}
      {ord.map((k) => <Dot key={k} p={F[k]} r={8} o={perps[k] >= 1 ? pdim : 0} />)}
      <Dot p={PP} r={11} o={Math.max(perps[0], perps[1], perps[2], pLabel) > 0 ? 1 : 0} />
      <Lbl p={off(PP, pOff[0], pOff[1])} text="P" o={pLabel} size={50} />
      {ord.map((k) => {
        const d = sub(F[k], PP);
        let n: Pt = unit([-d[1], d[0]]);
        if (n[1] > 0.01 || (Math.abs(n[1]) < 0.01 && n[0] < 0)) n = mul(n, -1);
        if (labFlip[k]) n = mul(n, -1);
        const m = mid(PP, F[k]);
        const L = labs[k];
        return <Lbl key={k} p={add(m, mul(n, Math.abs(n[0]) > 0.99 ? 30 : 34))} text={L[0]} color={L[1]} o={L[2] * Math.min(1, perps[k] * 2)} size={labSize} />;
      })}
      <Lbl p={off(g.M, 150, -34)} text={sideText ?? g.side} o={side} size={50} />
      {children}
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 960, size = 52, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 960, y, w = 900, start, out, border, children, size = 44 }) => {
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

const CH = ['\\dfrac{47\\sqrt3}{8}', '\\dfrac{35\\sqrt3}{4}', '\\dfrac{47\\sqrt3}{4}', '\\dfrac{47\\sqrt3}{2}', '47\\sqrt3'];
/** Answer choices, wrapped. hi = index to mark in colour hc from frame hs. */
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hc?: string; hs?: number; x?: number; size?: number }> = ({ y, start, hi, hc = C.green, hs = 0, x = 960, size = 46 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? hc : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on > 0 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pl = pulse(f, c(0, 0.1), c(0, 0.45));
  const badge = ease(f, c(0, 0.5), 12);
  const p2 = ease(f, c(1, 0.05), 12);
  const pill = (txt: string, x: number) => (
    <div style={{ position: 'absolute', left: x, top: 590, opacity: p2, transform: `translateY(${(1 - p2) * 20}px)`, background: C.card, border: `6px solid ${C.violet}`, color: C.violet, borderRadius: 999, padding: '12px 44px', fontSize: 58, fontWeight: 900 }}>{txt}</div>
  );
  return (
    <>
      <Stage>
        <Fig perps={O3} labs={lab('3', '?', '4')} pink={1} pLabel={1}>
          <path d={`M ${GM.A.join(' ')} L ${GM.B.join(' ')} L ${GM.C.join(' ')} Z`} fill="none" stroke={C.violet} strokeWidth={8 + 16 * pl} strokeLinejoin="round" opacity={0.8 * pl} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1130, top: 170, width: 300, height: 300, borderRadius: '50%', background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * badge})`, opacity: badge, boxShadow: '0 16px 40px rgba(123,97,255,0.3)' }}>
        <Tex tex={'\\tfrac14\\,?'} size={170} color="#fff" />
      </div>
      <div style={{ position: 'absolute', left: 880, top: 480, width: 800, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 40, fontWeight: 800, color: C.muted, opacity: badge }}>pink vs a quarter of the big one</div>
      {pill('Bigger', 1000)}
      {pill('Smaller', 1340)}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const perps: [number, number, number] = [ease(f, c(1, 0.1), 16), ease(f, c(2, 0.05), 18), ease(f, c(1, 0.5), 16)];
  const pk = ease(f, c(2, 0.6), 14);
  const pp = pulse(f, c(3, 0.1), c(3, 0.6));
  return (
    <>
      <Card y={100} start={0} size={40}>
        Point {T('P', 40)} is inside an equilateral triangle with side {T('8\\sqrt3', 40)}. Its distances to two of the sides are {T('3', 40)} and {T('4', 40)}. The feet of the perpendiculars from {T('P', 40)} to the three sides make a triangle. What is its area?
      </Card>
      <ChoiceRow y={520} start={40} />
      <Stage>
        <Fig tri={ease(f, 4, 24)} side={ease(f, c(0, 0.5), 12)} pLabel={perps[0]} perps={perps} labs={lab('3', '?', '4')} pink={pk} pinkW={7 + 7 * pp}>
          <Tri pts={feetOf(GM)} fill={PINK} o={0.25 * pp} so={0} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const d = pulse(f, c(0, 0.15), c(0, 0.9));
  const F1 = feetOf(GM)[0];
  const gl = 1 + 0.4 * pulse(f, c(1, 0.4), c(1, 0.8));
  return (
    <>
      <Card y={150} start={c(0, 0.3)} size={46}>
        <div><b style={{ color: C.red }}>foot</b> = where the perpendicular lands,</div>
        <div>at a <b>right angle</b></div>
      </Card>
      <Chip x={960} y={400} start={c(1, 0.15)} color={C.blue}>know: {T('3', 40)} and {T('4', 40)}</Chip>
      <Chip x={960} y={510} start={c(1, 0.4)} color={C.red}>unknown: {T('?', 40)}</Chip>
      <Chip x={960} y={620} start={c(1, 0.65)} color={PINK_D}>goal: the pink area</Chip>
      <Stage>
        <Fig perps={O3} labs={lab('3', '?', '4')} pink={0.6 + 0.4 * ease(f, c(1, 0), 10)} pLabel={1} pinkW={7 * gl}>
          {d > 0 && <circle cx={F1[0]} cy={F1[1]} r={34 + 14 * d} fill="none" stroke={C.red} strokeWidth={7} opacity={d} />}
          <RightMark at={F1} a={GM.P} b={GM.C} o={d} s={24 + 14 * d} color={C.red} />
          <Lbl p={off(F1, 100, -26)} text="foot" color={C.red} size={44} o={d} />
        </Fig>
      </Stage>
    </>
  );
};

const makePause = (g: G, labs: [Lab, Lab, Lab], side: string, prompt: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} perps={O3} labs={labs} pink={1} pLabel={1} side={1} sideText={side} />
      </Stage>
      <div style={{ position: 'absolute', left: 1040, top: 100, width: 800, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>{prompt}</div>
      <Countdown scene={scene} seconds={5} x={1440} y={640} tick={TICK} />
    </>
  );
};

const Third: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, M, P } = GM;
  const seg = [ease(f, c(0, 0.1), 14), ease(f, c(0, 0.25), 14), ease(f, c(0, 0.4), 14)];
  const tint = ease(f, c(0, 0.6), 14);
  const sl = ease(f, c(1, 0.05), 10); // slice PBC emphasised
  const h3 = pulse(f, c(1, 0.35), c(1, 0.6));
  const h4 = pulse(f, c(1, 0.65), c(1, 0.8));
  const hq = pulse(f, c(1, 0.8), c(1, 0.98));
  const hh = ease(f, c(3, 0.1), 18);
  const half = ease(f, c(4, 0.5), 10);
  const rt = ease(f, c(5, 0.05), 12);
  const five = ease(f, c(6, 0.7), 10);
  const hl = (x: number) => (x > 0.3 ? C.red : C.ink);
  return (
    <>
      <Eq y={105} start={c(2, 0.3)} size={50} tex={'\\text{big}=\\tfrac12\\cdot8\\sqrt3\\cdot(3+4+?)'} />
      <Eq y={210} start={c(3, 0.4)} size={50} tex={'\\text{big}=\\tfrac12\\cdot8\\sqrt3\\cdot h'} />
      <Eq y={315} start={c(4, 0.25)} size={52} tex={'3+4+?=h'} />
      <Eq y={420} start={c(5, 0.1)} size={48} color={C.muted} tex={'(8\\sqrt3)^2=192,\\ \\ (4\\sqrt3)^2=48'} />
      <Eq y={505} start={c(5, 0.45)} size={52} tex={'h^2=192-48=144'} />
      <Eq y={605} start={c(6, 0.2)} size={52} tex={'h=12'} />
      <Eq y={705} start={c(6, 0.5)} size={52} color={C.green} tex={'?=12-3-4=5'} />
      <Stage>
        <Fig tri={1} side={1 - half} pLabel={1} perps={O3} pdim={0.9} labFlip={[true, false, false]} labs={[['3', C.ink, 1], [five > 0.3 ? '5' : '?', five > 0.3 ? C.green : C.red, 1], ['4', C.ink, 1]]}
          pc={[hl(h3), hl(hq), hl(h4)]} pw={[5 + 5 * h3, 5 + 5 * hq, 5 + 5 * h4]}>
          <Tri pts={[P, A, B]} fill={C.blue} o={0.22 * tint} />
          <Tri pts={[P, B, Cc]} fill={C.primary} o={0.22 * tint + 0.28 * sl} />
          <Tri pts={[P, Cc, A]} fill={C.amber} o={0.22 * tint} />
          <Seg a={B} b={Cc} color={C.primary} w={14} o={sl} />
          {[A, B, Cc].map((v, i) => <Seg key={i} a={P} b={lerp(P, v, seg[i])} color={C.ink} w={5} o={seg[i] > 0 ? 1 : 0} />)}
          <Seg a={A} b={lerp(A, M, hh)} color={C.red} w={8} dash="14 9" o={hh > 0 ? 1 : 0} />
          <RightMark at={M} a={A} b={Cc} o={hh >= 1 ? 1 : 0} color={C.red} />
          <Lbl p={off(mid(A, M), 30, 0)} text="h" color={C.red} size={56} o={hh} />
          <Lbl p={off(mid(B, M), 0, -34)} text={GM.half} color={C.violet} size={50} o={half} />
          <Tri pts={[A, M, B]} fill={C.violet} o={0.25 * rt} stroke={C.violet} sw={6} so={rt} />
        </Fig>
      </Stage>
    </>
  );
};
const AngleScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, P } = GM;
  const [F1, F2, F3] = feetOf(GM);
  const quad = ease(f, c(0, 0.1), 14);
  const a90 = ease(f, c(0, 0.6), 12);
  const a60 = ease(f, c(1, 0.15), 12);
  const aP = ease(f, c(2, 0.45), 12);
  const o2 = ease(f, c(3, 0.15), 12);
  const o3 = ease(f, c(3, 0.5), 12);
  const flash = (t: number) => pulse(f, c(3, t), c(3, t + 0.2));
  return (
    <>
      <Eq y={190} start={c(1, 0.6)} size={52} tex={'90+90+60+\\angle P=360'} />
      <Eq y={320} start={c(2, 0.35)} size={52} tex={'\\angle P=360-90-90-60=120^\\circ'} />
      <Eq y={450} start={c(3, 0.7)} size={52} color={C.violet} tex={'120^\\circ,\\ \\ 120^\\circ,\\ \\ 120^\\circ'} />
      <Stage>
        <Fig perps={O3} pdim={0.9} labs={lab('3', '5', '4', [C.ink, C.green, C.ink])} pLabel={1} pink={0.25}>
          <Tri pts={[P, F1, Cc, F2]} fill={C.violet} o={0.3 * quad} stroke={C.violet} sw={5} so={quad} />
          <Lbl p={off(F1, 84, -22)} text="90°" color={C.violet} size={40} o={a90} />
          <Lbl p={off(F2, 62, -2)} text="90°" color={C.violet} size={40} o={a90} />
          <Arc v={Cc} a={F1} b={F2} r={74} color={C.violet} o={a60} text="60°" ts={40} />
          <Arc v={P} a={F1} b={F2} r={58} color={C.red} o={aP} text="120°" ts={38} />
          <Arc v={P} a={F2} b={F3} r={58} color={C.red} o={o2 * (1 - 0.5 * flash(0.2))} text="120°" ts={38} />
          <Arc v={P} a={F3} b={F1} r={58} color={C.red} o={o3} text="120°" ts={38} />
          <Tri pts={[A, F2, F3]} fill={C.violet} o={0.2 * flash(0.0) * o2} so={0} />
          <Tri pts={[B, F3, F1]} fill={C.violet} o={0.2 * flash(0.5) * o3} so={0} />
        </Fig>
      </Stage>
    </>
  );
};

const Pieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [F1, F2, F3] = feetOf(GM);
  const P = GM.P;
  const split = [ease(f, c(0, 0.3), 12), ease(f, c(0, 0.5), 12), ease(f, c(0, 0.7), 12)];
  // which piece is lit: 0 during lines 2-4 (arms 3,4), 1 in line 6, 2 in lines 7-8
  const cur = f < c(5, 0) ? 0 : f < c(6, 0) ? 1 : 2;
  const focus = f >= c(1, 0.1) && f < c(8, 0.4);
  const pieces: [number, number, number] = focus ? [0, 1, 2].map((i) => (i === cur ? 1 : 0.15)) as [number, number, number] : (split as [number, number, number]);
  const ext = ease(f, c(2, 0.2), 14);
  const ep = lerp(P, [P[0], 515], ext);
  const arc60 = ease(f, c(2, 0.6), 12);
  const hgt = ease(f, c(3, 0.1), 14);
  const H: Pt = [P[0], F3[1]];
  const done = ease(f, c(8, 0.4), 12);
  return (
    <>
      <Eq y={80} start={c(4, 0.35)} size={48} tex={`${cl(C.blue, '\\dfrac12\\cdot3\\cdot2\\sqrt3=3\\sqrt3')}`} />
      <Eq y={210} start={c(5, 0.35)} size={48} tex={`${cl(C.amber, '\\dfrac12\\cdot4\\cdot\\dfrac{5\\sqrt3}{2}=5\\sqrt3')}`} />
      <Eq y={340} start={c(6, 0.35)} size={48} tex={`${cl(C.violet, '\\dfrac12\\cdot5\\cdot\\dfrac{3\\sqrt3}{2}')}`} />
      <Eq y={340} start={c(7, 0.2)} size={48} tex={`\\phantom{\\dfrac12\\cdot5\\cdot\\dfrac{3\\sqrt3}{2}}${cl(C.violet, '=\\dfrac{15\\sqrt3}{4}')}`} />
      <Eq y={470} start={c(7, 0.6)} size={48} tex={`${cl(C.blue, '\\dfrac{12\\sqrt3}{4}')}+${cl(C.amber, '\\dfrac{20\\sqrt3}{4}')}+${cl(C.violet, '\\dfrac{15\\sqrt3}{4}')}`} />
      <Eq y={470} start={c(8, 0.35)} size={48} tex={`\\phantom{${cl(C.blue, '\\dfrac{12\\sqrt3}{4}')}+${cl(C.amber, '\\dfrac{20\\sqrt3}{4}')}+${cl(C.violet, '\\dfrac{15\\sqrt3}{4}')}}${cl(C.green, '=\\dfrac{47\\sqrt3}{4}')}`} />
      <ChoiceRow y={620} start={c(8, 0.4)} hi={2} hs={c(8, 0.9)} size={40} />
      <Answer x={1700} y={300} value="C" start={c(8, 0.97)} chime={CHIME} />
      <Stage>
        <Fig perps={O3} pdim={0.8} labs={lab('3', '5', '4', [C.ink, C.green, C.ink], [1, 1, focus && cur === 0 && f >= c(1, 0.1) ? 0 : 1])} pLabel={1} pOff={[66, 36]} pink={f < c(0, 0.3) ? 0.6 : 0.15} pieces={pieces} pinkW={focus ? 3 : 7}>
          <Arc v={P} a={F1} b={F2} r={38} color={C.red} o={1} />
          <Arc v={P} a={F2} b={F3} r={38} color={C.red} o={1} />
          <Arc v={P} a={F3} b={F1} r={38} color={C.red} o={1} />
          {focus && cur === 0 && (
            <>
              <Seg a={P} b={ep} color={C.ink} w={5} dash="12 9" o={ext > 0 ? 1 : 0} />
              <Arc v={P} a={F3} b={[P[0], 515]} r={50} color={C.blue} o={arc60} />
              <Lbl p={off(P, -54, -72)} text="60°" color={C.blue} size={36} o={arc60} />
              <Lbl p={off(mid(P, F3), -22, 30)} text="4" color={C.blue} size={46} o={ease(f, c(1, 0.2), 10)} />
              <Seg a={F3} b={lerp(F3, H, hgt)} color={C.red} w={7} dash="12 9" o={hgt > 0 ? 1 : 0} />
              <RightMark at={H} a={P} b={F3} o={hgt >= 1 ? 1 : 0} color={C.red} s={20} />
              <Lbl p={off(mid(F3, H), 0, -40)} text="2√3" color={C.red} size={44} o={hgt} />
            </>
          )}
          {done > 0 && <Tri pts={[F1, F2, F3]} fill={C.green} o={0.25 * done} stroke={C.green} sw={9} so={done} />}
        </Fig>
      </Stage>
    </>
  );
};

// ---- triangular grid for solution 2 ----
const GRID_S = 110;
const GO: Pt = [240, 770];
const gp = (i: number, j: number): Pt => [GO[0] + (i + j / 2) * GRID_S, GO[1] - j * GRID_S * 0.866];

const Tiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { P } = GM;
  const [F1, , F3] = feetOf(GM);
  const F3b: Pt = [2 * P[0] - F3[0], 2 * P[1] - F3[1]];
  const H: Pt = [P[0], F3[1]], Hb: Pt = [P[0], F3b[1]];
  // tile (L1-2)
  const tileO = ease(f, c(0, 0.15), 12) * (1 - ease(f, c(2, 0.0), 10));
  const T0: Pt[] = [[250, 740], [550, 740], [400, 480]];
  // figure (L3-4)
  const figO = ease(f, c(2, 0.05), 12) * (1 - ease(f, c(4, 0.0), 10));
  const swap = ease(f, c(2, 0.5), 10);
  const hts = ease(f, c(3, 0.2), 16);
  const tk = ease(f, c(3, 0.6), 10);
  // grid (L5-L9)
  const gridO = ease(f, c(4, 0.1), 14);
  const dia = ease(f, c(4, 0.3), 14);
  const tilesIn = (r: number) => ease(f, c(5, 0.08 + 0.17 * r), 12);
  const half = ease(f, c(5, 0.85), 12);
  const cnt = f < c(5, 0.08) ? 0 : f < c(5, 0.25) ? 6 : f < c(5, 0.42) ? 12 : f < c(5, 0.59) ? 18 : 24;
  const strip = (j: number) => [0, 1, 2].flatMap((i) => [[gp(i, j), gp(i + 1, j), gp(i, j + 1)], [gp(i + 1, j), gp(i + 1, j + 1), gp(i, j + 1)]]);
  const half3 = [gp(0, 0), gp(3, 0), gp(0, 4)];
  return (
    <>
      <Eq y={150} start={c(1, 0.3)} size={56} out={c(2, 0)} tex={'\\text{area}=\\dfrac{\\sqrt3}{4}'} />
      <Eq y={150} start={c(2, 0.55)} size={50} out={c(3, 0)} tex={'180^\\circ-120^\\circ=60^\\circ'} />
      <Card y={150} start={c(3, 0.15)} out={c(4, 0)} size={44}>same base, same height <br />so the same area</Card>
      <Eq y={150} start={c(5, 0.62)} out={c(6, 0.05)} size={64} tex={`${cnt}\\text{ tiles}`} />
      <Eq y={290} start={c(5, 0.88)} out={c(6, 0.05)} size={64} color={C.green} tex={'\\text{half}=12=3\\times4'} />
      <Chip x={960} y={150} start={c(6, 0.15)} color={C.blue} size={48}><Tex tex={'3\\times4=12'} size={48} color="#fff" /></Chip>
      <Chip x={1330} y={150} start={c(6, 0.4)} color={C.amber} size={48}><Tex tex={'4\\times5=20'} size={48} color="#fff" /></Chip>
      <Chip x={1330} y={260} start={c(6, 0.65)} color={C.violet} size={48}><Tex tex={'5\\times3=15'} size={48} color="#fff" /></Chip>
      <Eq y={400} start={c(7, 0.25)} size={56} tex={'47\\times\\dfrac{\\sqrt3}{4}=\\dfrac{47\\sqrt3}{4}'} />
      <div style={{ position: 'absolute', left: 1760, top: 400, opacity: ease(f, c(7, 0.8), 10), color: C.green, fontSize: 80, fontWeight: 900 }}>✓</div>
      <Card y={580} start={c(8, 0.35)} border={C.violet} size={44}>
        <b style={{ color: C.violet }}>60°</b> or <b style={{ color: C.violet }}>120°</b> angle
        <div>{T('\\to\\ \\text{arm}\\times\\text{arm tiles}', 48)}</div>
      </Card>
      <Stage>
        {/* L1-2: the unit tile */}
        <g opacity={tileO}>
          <Tri pts={T0} fill={C.primary} o={0.3} stroke={C.primary} sw={8} so={1} />
          <Lbl p={[400, 780]} text="side 1" size={44} />
        </g>
        {/* L3-4: flipping arm four through P */}
        {figO > 0 && (
          <g opacity={figO}>
            <Fig perps={O3} pdim={0.35} labs={NOLAB} pLabel={1} pink={0.2}>
              <Tri pts={[P, F1, F3]} fill={C.blue} o={0.4 * (1 - 0.6 * swap)} stroke={C.blue} sw={5} />
              <Seg a={P} b={F3} color={C.red} w={9} o={1 - 0.75 * swap} />
              <Lbl p={off(mid(P, F1), 28, 0)} text="3" size={46} />
              <Lbl p={off(mid(P, F3), -10, -34)} text="4" size={46} color={C.red} o={1 - 0.75 * swap} />
              <Arc v={P} a={F1} b={F3} r={46} color={C.red} o={1 - swap} text="120°" ts={36} />
              <Tri pts={[P, F1, F3b]} fill={C.green} o={0.35 * swap} stroke={C.green} sw={5} so={swap} />
              <Seg a={P} b={F3b} color={C.green} w={9} o={swap} />
              <Lbl p={off(mid(P, F3b), 20, -30)} text="4" size={46} color={C.green} o={swap} />
              <Arc v={P} a={F1} b={F3b} r={60} color={C.green} o={swap} text="60°" ts={36} />
              <Seg a={F3} b={lerp(F3, H, hts)} color={C.red} w={6} dash="10 8" o={hts > 0 ? 1 : 0} />
              <Seg a={F3b} b={lerp(F3b, Hb, hts)} color={C.green} w={6} dash="10 8" o={hts > 0 ? 1 : 0} />
              <Seg a={mid(F3, H).map((v, i) => v + [0, -14][i]) as Pt} b={mid(F3, H).map((v, i) => v + [0, 14][i]) as Pt} color={C.ink} w={6} o={tk} />
              <Seg a={mid(F3b, Hb).map((v, i) => v + [0, -14][i]) as Pt} b={mid(F3b, Hb).map((v, i) => v + [0, 14][i]) as Pt} color={C.ink} w={6} o={tk} />
            </Fig>
          </g>
        )}
        {/* L5-9: the 3 by 4 diamond of tiny triangles */}
        {gridO > 0 && (
          <g opacity={gridO}>
            {[0, 1, 2, 3].map((r) => strip(r).map((t, k) => <Tri key={`${r}-${k}`} pts={t} fill={C.blue} o={0.22 * tilesIn(r)} stroke={C.blue} sw={3} so={tilesIn(r) * 0.6} />))}
            <Tri pts={half3} fill={C.violet} o={0.45 * half} so={0} />
            <Tri pts={[gp(0, 0), gp(3, 0), gp(3, 4), gp(0, 4)]} fill="none" o={0} stroke={C.ink} sw={7} so={dia} />
            <Seg a={gp(3, 0)} b={lerp(gp(3, 0), gp(0, 4), dia)} color={C.ink} w={6} o={dia > 0 ? 1 : 0} />
            <Lbl p={off(mid(gp(0, 0), gp(3, 0)), 0, 40)} text="3" size={50} o={dia} />
            <Lbl p={off(mid(gp(0, 0), gp(0, 4)), -36, 0)} text="4" size={50} o={dia} />
            <Arc v={gp(0, 0)} a={gp(3, 0)} b={gp(0, 4)} r={50} color={C.red} o={dia} text="60°" ts={34} />
          </g>
        )}
      </Stage>
    </>
  );
};

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const bar = ease(f, c(2, 0.05), 18);
  const g = ease(f, c(2, 0.97), 10);
  const pill = (txt: string, x: number, on: number) => (
    <div style={{ position: 'absolute', left: x, top: 712, opacity: ease(f, c(2, 0.6), 10), background: on > 0 ? C.green : C.card, border: `6px solid ${on > 0 ? C.green : C.violet}`, color: on > 0 ? '#fff' : C.violet, borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900, transform: `scale(${1 + 0.1 * on})` }}>{txt}</div>
  );
  const U = 11; // px per tile
  return (
    <>
      <Eq y={95} start={c(0, 0.25)} size={50} tex={'\\dfrac{\\sqrt3}{4}(8\\sqrt3)^2=48\\sqrt3'} />
      <Eq y={230} start={c(1, 0.1)} size={50} tex={'48\\sqrt3\\div\\dfrac{\\sqrt3}{4}=192\\text{ tiles}'} />
      <Eq y={375} start={c(1, 0.55)} size={50} tex={'192\\div4=48\\text{ tiles}'} />
      <div style={{ position: 'absolute', left: 960, top: 472, opacity: bar, fontSize: 38, fontWeight: 800, color: PINK_D }}>pink: 47 tiles</div>
      <div style={{ position: 'absolute', left: 960, top: 524, width: 47 * U * bar, height: 40, background: PINK, borderRadius: 10 }} />
      <div style={{ position: 'absolute', left: 960, top: 584, opacity: bar, fontSize: 38, fontWeight: 800, color: C.violet }}>a quarter: 48 tiles</div>
      <div style={{ position: 'absolute', left: 960, top: 634, width: 48 * U * bar, height: 40, background: C.violet, borderRadius: 10 }} />
      <div style={{ position: 'absolute', left: 960 + 47 * U + 6, top: 517, opacity: ease(f, c(2, 0.4), 10), fontSize: 36, fontWeight: 900, color: C.red }}>1 tile</div>
      {pill('Bigger', 960, 0)}
      {pill('Smaller', 1290, g)}
      <Chime start={c(2, 0.97)} />
      <Stage>
        <Fig perps={O3} pdim={0.5} labs={lab('3', '5', '4', [C.ink, C.green, C.ink])} pLabel={1} pink={1}>
          <path d={`M ${GM.A.join(' ')} L ${GM.B.join(' ')} L ${GM.C.join(' ')} Z`} fill={C.violet} fillOpacity={0.12 * ease(f, c(0, 0.2), 12)} stroke="none" />
        </Fig>
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [F1, , F3] = feetOf(GM);
  const P = GM.P;
  const hiIdx = f < c(2, 0) ? 3 : f < c(3, 0) ? 4 : f < c(4, 0) ? 0 : 1;
  const hsAt = [c(0, 0.1), c(2, 0.1), c(3, 0.1), c(4, 0.1)][[3, 4, 0, 1].indexOf(hiIdx)];
  const grey = pulse(f, c(4, 0.15), c(5, 0.5));
  return (
    <>
      <Card y={110} start={c(0, 0.3)} out={c(2, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice D</b>: {T('\\dfrac{47\\sqrt3}{2}', 46)}
        <div style={{ marginTop: 6 }}>{T('{\\color{#ef4343}\\cancel{\\tfrac12}}\\Big(3\\cdot\\dfrac{4\\sqrt3}{2}+4\\cdot\\dfrac{5\\sqrt3}{2}+5\\cdot\\dfrac{3\\sqrt3}{2}\\Big)', 40)}</div>
        <div style={{ marginTop: 10, opacity: ease(f, c(1, 0.3), 12) }}>{T('\\tfrac12\\times\\text{base}\\times\\text{height}', 46)}</div>
      </Card>
      <Card y={110} start={c(2, 0.2)} out={c(3, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice E</b>: {T('47\\sqrt3', 46)}
        <div style={{ marginTop: 6 }}>{T('3\\cdot4\\sqrt3+4\\cdot5\\sqrt3+5\\cdot3\\sqrt3', 46)}</div>
      </Card>
      <Card y={110} start={c(3, 0.2)} out={c(4, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice A</b>: {T('\\dfrac{47\\sqrt3}{8}', 46)}
        <div style={{ marginTop: 6 }}>{T('=\\tfrac12\\cdot\\dfrac{47\\sqrt3}{4}', 44)}</div>
      </Card>
      <Card y={110} start={c(4, 0.15)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice B</b>: {T('\\dfrac{35\\sqrt3}{4}', 46)}
        <div style={{ marginTop: 6 }}>{T('=\\dfrac{(20+15)\\sqrt3}{4}', 46)}</div>
      </Card>
      <ChoiceRow y={560} start={0} hi={hiIdx} hc={C.red} hs={hsAt} size={40} />
      <Stage>
        <Fig perps={O3} pdim={0.5} labs={lab('3', '5', '4', [C.ink, C.green, C.ink])} pLabel={1} pink={1}>
          <Tri pts={[P, F1, F3]} fill={C.muted} o={0.75 * grey} stroke={C.red} sw={7} so={grey} />
        </Fig>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={150} start={0} size={46}>
        An equilateral triangle has side {T('6\\sqrt3', 46)}. Point {T('P', 46)} is {T('2', 46)} and {T('3', 46)} from two of the sides. What is the area of the feet triangle?
      </Card>
      <Stage>
        <Fig g={GV} tri={ease(f, 4, 24)} side={1} pLabel={1} perps={[ease(f, c(1, 0.1), 14), ease(f, c(1, 0.5), 14), ease(f, c(1, 0.3), 14)]} labs={lab('2', '?', '3')} pink={ease(f, c(1, 0.7), 14)} />
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, M } = GV;
  const hh = ease(f, c(0, 0.15), 16);
  const four = ease(f, c(1, 0.6), 10);
  return (
    <>
      <Eq y={95} start={c(0, 0.2)} size={48} tex={'h^2=(6\\sqrt3)^2-(3\\sqrt3)^2'} />
      <Eq y={175} start={c(0, 0.45)} size={48} tex={'=108-27=81'} />
      <Eq y={255} start={c(0, 0.75)} size={52} tex={'h=9'} />
      <Eq y={335} start={c(1, 0.25)} size={52} tex={'9-2-3=4'} />
      <Chip x={960} y={430} start={c(2, 0.1)} color={C.blue} size={46}><Tex tex={'2\\times3=6'} size={46} color="#fff" /></Chip>
      <Chip x={1290} y={430} start={c(2, 0.4)} color={C.amber} size={46}><Tex tex={'3\\times4=12'} size={46} color="#fff" /></Chip>
      <Chip x={1620} y={430} start={c(2, 0.7)} color={C.violet} size={46}><Tex tex={'4\\times2=8'} size={46} color="#fff" /></Chip>
      <Eq y={530} start={c(3, 0.1)} size={50} tex={'6+12+8=26\\text{ tiles}'} />
      <Eq y={620} start={c(3, 0.4)} size={54} color={C.green} tex={'\\dfrac{26\\sqrt3}{4}=\\dfrac{13\\sqrt3}{2}'} />
      <Answer x={1720} y={690} value="✓" start={c(3, 0.97)} chime={CHIME} />
      <Stage>
        <Fig g={GV} side={1} pLabel={1} perps={O3} pdim={0.9} labFlip={[true, false, false]} labs={[['2', C.ink, 1], ['4', C.green, four], ['3', C.ink, 1]]} pink={1}>
          <Seg a={A} b={lerp(A, M, hh)} color={C.red} w={8} dash="14 9" o={hh > 0 ? 1 : 0} />
          <Lbl p={off(mid(A, M), 30, 0)} text="h" color={C.red} size={52} o={hh} />
          <Lbl p={off(mid(GV.P, feetOf(GV)[1]), 0, 0)} text="?" color={C.red} size={54} o={(1 - four) * 0} />
        </Fig>
      </Stage>
      <div style={{ display: 'none' }}>{String([B, Cc])}</div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  // P slides to the centre in line 3, back in line 4. No readout while it moves.
  const toC = ease(f, c(2, 0.3), 40);
  const back = ease(f, c(3, 0.1), 40);
  const k = toC * (1 - back);
  const P = lerp(GM.P, CENTER, k);
  const atStart = f < c(2, 0.3) || f >= c(3, 0.1) + 40;
  const atCenter = f >= c(2, 0.3) + 40 && f < c(3, 0.1);
  const labs: [Lab, Lab, Lab] = atCenter ? lab('4', '4', '4', [C.ink, C.ink, C.ink]) : lab('3', '5', '4', [C.ink, C.green, C.ink], atStart ? O3 : Z3);
  const perpsO = O3;
  return (
    <>
      <Card y={100} start={c(0, 0.2)} border={C.primary} size={44}>
        <div>distances add up to the height</div>
        <div>{T('3+4+5=12', 54)}</div>
      </Card>
      <Card y={310} start={c(1, 0.25)} border={C.violet} size={44}>
        <div>three <b style={{ color: C.violet }}>120°</b> pieces</div>
        <div>{T('\\to\\ \\text{arm}\\times\\text{arm tiles}', 50)}</div>
      </Card>
      <Eq y={540} start={c(2, 0.05)} out={c(2, 0.28)} size={46} tex={'3\\cdot4+4\\cdot5+5\\cdot3=47'} />
      <Eq y={540} start={c(2, 0.62)} out={c(3, 0.08)} size={56} color={C.violet} tex={'4\\cdot4\\times3=48\\text{ tiles}=\\dfrac14\\text{ of }192'} />
      <Eq y={540} start={c(3, 0.62)} size={52} color={C.green} tex={'47<48'} />
      <Stage>
        <Fig P={P} perps={perpsO} pdim={0.8} labs={labs} pLabel={1} pink={1} />
      </Stage>
      <SignOff start={at(scene, 4, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(GM, lab('3', '?', '4'), '8√3', <>What is the area of the <b style={{ color: PINK_D }}>pink</b> triangle?</>),
  'sol1-third': Third,
  'sol1-angle': AngleScene,
  'sol1-pieces': Pieces,
  'sol2-tiles': Tiles,
  guess: Guess,
  traps: Traps,
  variant: Variant,
  try2: makePause(GV, lab('2', '?', '3'), '6√3', <>Find the <b style={{ color: PINK_D }}>pink</b> area. Count the tiles!</>),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + the figure with P, the three perpendiculars and the pink feet triangle. No 5, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Bigger', <span style={{ color: C.red, display: 'inline-flex', alignItems: 'center', gap: 14 }}>Than <Tex tex={'\\tfrac14'} size={124} color={C.red} />?</span>]}>
    <svg viewBox="110 150 800 740" style={{ width: '100%', height: '100%' }}>
      <Fig perps={O3} labs={lab('3', '?', '4')} labSize={70} pink={1} pinkW={9} pLabel={0} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
