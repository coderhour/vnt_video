import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-circles-stacked-in-bowl';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const r = String.raw;
const TEAL = C.primary;
const PURP = C.violet;
const BLUE = C.blue;
const AMB = C.amber;
const INK = '#333333';

// ---------- geometry (maths coordinates, y up; equal scale on both axes) ----------
const mapper = (ox: number, oy: number, k: number) => (x: number, y: number): Pt => [ox + k * x, oy - k * y];
const M = mapper(480, 835, 20);
const S32 = Math.sqrt(32);
const S96 = Math.sqrt(96);
const S48 = Math.sqrt(48);

const parabolaPath = (m: (x: number, y: number) => Pt, xmax: number) => {
  const pts: string[] = [];
  for (let x = -xmax; x <= xmax + 1e-9; x += 0.2) pts.push(m(x, (x * x) / 4).join(','));
  return 'M ' + pts.join(' L ');
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Dot: React.FC<{ p: Pt; color: string; o?: number; rad?: number }> = ({ p, color, o = 1, rad = 11 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={rad} fill={color} stroke={C.bg} strokeWidth={3} opacity={o} />;

const Circ: React.FC<{ c: Pt; rad: number; color: string; o?: number; w?: number; fillO?: number }> = ({ c, rad, color, o = 1, w = 8, fillO = 0.1 }) =>
  o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={rad} fill={color} fillOpacity={fillO * o} stroke={color} strokeWidth={w} strokeOpacity={o} />;

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const u = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = u(t, toward);
  const d2 = u(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [t[0] + (d1[0] + d2[0]) * s, t[1] + (d1[1] + d2[1]) * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />;
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- the shared figure (k1 = 10, r1 = 6, k2 = 26, r2 = 10) ----------
const C1 = M(0, 10);
const C2 = M(0, 26);

/** Bowl + y-axis + the two circles. c1/c2 are opacities. Children are drawn on top. */
const Fig: React.FC<{ c1?: number; c2?: number; axis?: number; children?: React.ReactNode }> = ({ c1 = 1, c2 = 1, axis = 1, children }) => (
  <Stage>
    <Seg a={M(0, 0)} b={M(0, 37.5)} color={C.muted} w={3} dash="10 10" o={0.6 * axis} />
    <Lbl p={M(-3.4, 0.6)} text="O" color={C.muted} size={40} />
    <path d={parabolaPath(M, 12)} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <Circ c={C1} rad={120} color={TEAL} o={c1} />
    <Circ c={C2} rad={200} color={PURP} o={c2} />
    {children}
  </Stage>
);

// ---------- panel helpers ----------
const PX = 780;
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 52, color = C.ink, out }) => {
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

const Fade: React.FC<{ start: number; out?: number; x: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, x, y, w, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: 'nowrap', ...s, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string }> = ({ x, y, w, h, start, out, color = C.green }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) * o }} />;
};

const Chip: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 12px 30px rgba(0,0,0,0.15)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; children: React.ReactNode; border?: string; style?: React.CSSProperties }> = ({ x, y, w, start, out, children, border, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '20px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, ...s, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const CH: React.ReactNode[] = ['20', '22', '24', '25', '26'].map((v) => <span key={v}>{v}</span>);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = at(scene, 0, 0.1);
  const strike = at(scene, 0, 0.5);
  return (
    <>
      <Fig>
        <Seg a={C1} b={M(6, 10)} color={TEAL} w={8} />
        <Dot p={C1} color={TEAL} />
        <Lbl p={M(2.6, 11.6)} text="r = 6" color={TEAL} size={40} />
        <Dot p={C2} color={PURP} />
        <Lbl p={M(1.3, 27.6)} text="?" color={C.red} size={90} o={ease(f, 4, 8)} />
      </Fig>
      <Chip x={1000} y={330} start={chip} color={C.red} size={150}>25?</Chip>
      {f >= strike && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <line x1={980} y1={430} x2={interpolate(f, [strike, strike + 10], [980, 1330], clamp)} y2={interpolate(f, [strike, strike + 10], [470, 400], clamp)} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        </svg>
      )}
      <Fade start={at(scene, 0, 0.55)} x={1000} y={580}>
        <div style={{ background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '16px 34px', fontSize: 52, fontWeight: 900, color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)' }}>a trap!</div>
      </Fade>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const touch: Pt[] = [M(S32, 8), M(-S32, 8), M(S96, 24), M(-S96, 24)];
  const bl = pulse(f, at(scene, 1, 0.25), at(scene, 1, 0.95));
  const b3 = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.5));
  return (
    <>
      <Fig axis={1 + bl}>
        <Seg a={M(0, 0)} b={M(0, 37.5)} color={PURP} w={10} o={bl} />
        {touch.map((p, i) => (
          <Dot key={i} p={p} color={C.red} rad={16} o={bl} />
        ))}
        <Dot p={M(0, 16)} color={C.red} rad={16} o={b3} />
        <Seg a={C1} b={M(6, 10)} color={TEAL} w={8} o={ease(f, at(scene, 2, 0.5), 8)} />
        <Lbl p={M(2.6, 11.6)} text="r = 6" color={TEAL} size={40} o={ease(f, at(scene, 2, 0.5), 8)} />
        <Dot p={C2} color={PURP} />
        <Lbl p={M(1.3, 27.6)} text="?" color={C.red} size={90} />
      </Fig>
      <div style={{ position: 'absolute', left: PX, top: 130, width: 1080, background: C.card, borderRadius: 32, padding: '26px 42px', fontSize: 42, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Two circles sit inside the parabola <Mark on={at(scene, 0, 0.5)}>y = x²/4</Mark>. Their centers are <Mark on={at(scene, 1, 0.1)}>on the y-axis</Mark> and each circle <Mark on={at(scene, 1, 0.5)}>touches the parabola at two points</Mark>. The circles <Mark on={at(scene, 2, 0.1)}>touch each other</Mark>. Circle 1 has <Mark on={at(scene, 2, 0.6)}>radius 6</Mark>, and circle 2 is bigger. What is the <Mark on={at(scene, 3, 0.4)}>y-coordinate of the center of circle 2</Mark>?
      </div>
      <Choices x={PX} y={620} start={(i) => [at(scene, 4, 0.0), at(scene, 4, 0.3), at(scene, 4, 0.6), at(scene, 5, 0.0), at(scene, 5, 0.5)][i]} items={CH} />
      <Fade start={at(scene, 6, 0.05)} x={1230} y={730}>
        <div style={{ fontFamily: PACIFICO, fontSize: 84, color: PURP }}>Vantee</div>
        <div style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </Fade>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow1 = pulse(f, at(scene, 0, 0.15), at(scene, 0, 0.5));
  const glow2 = pulse(f, at(scene, 0, 0.55), at(scene, 1, 0));
  const lv = ease(f, at(scene, 1, 0.5), 12);
  return (
    <>
      <Fig>
        <Circ c={C1} rad={120} color={TEAL} o={glow1} w={16} fillO={0.25} />
        <Circ c={C2} rad={200} color={PURP} o={glow2} w={16} fillO={0.25} />
        <Seg a={C1} b={M(6, 10)} color={TEAL} w={8} />
        <Dot p={C1} color={TEAL} />
        <Lbl p={M(2.6, 11.6)} text="r = 6" color={TEAL} size={40} />
        <Seg a={C2} b={[C2[0] - 200 + 0, C2[1]]} color={PURP} w={6} dash="12 10" o={lv} />
        <Seg a={[C2[0] - 200, C2[1]]} b={M(-10.2, 26)} color={PURP} w={6} dash="12 10" o={lv} />
        <Dot p={C2} color={PURP} />
        <Lbl p={M(-14.4, 26)} text="k₂ = ?" color={PURP} size={46} o={lv} />
      </Fig>
      <Card x={PX} y={200} w={1000} start={at(scene, 0, 0.2)}>
        <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.6 }}>
          Given: <Mark on={at(scene, 1, 0.1)}>small radius 6</Mark>
        </div>
        <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.6 }}>
          Goal: <Mark on={at(scene, 1, 0.55)}>height of the big center</Mark>
        </div>
      </Card>
    </>
  );
};

const makePause = (prompt: string, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? <VarFig stage={3} /> : <Fig>
        <Dot p={C1} color={TEAL} />
        <Seg a={C1} b={M(6, 10)} color={TEAL} w={8} />
        <Lbl p={M(2.6, 11.6)} text="r = 6" color={TEAL} size={40} />
        <Dot p={C2} color={PURP} />
        <Lbl p={M(1.3, 27.6)} text="?" color={C.red} size={90} />
      </Fig>}
      <div style={{ position: 'absolute', left: 1000, top: 100, width: 860, fontSize: 48, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 6) }}>{prompt}</div>
      <Countdown scene={scene} seconds={5} x={1420} y={590} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------
const Dist: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = M(4, 4);
  const Q = M(0, 4);
  const spokes: { p: Pt; hot: boolean }[] = [
    { p: M(0, 0), hot: false },
    { p: P, hot: false },
    { p: M(S48, 12), hot: false },
    { p: M(S32, 8), hot: true },
  ];
  const sp = ease(f, at(scene, 3, 0.05), 10);
  const hot = ease(f, at(scene, 3, 0.55), 10);
  const dim = ease(f, at(scene, 3, 0.05), 10);
  return (
    <>
      <Fig c2={0.12}>
        <Seg a={C1} b={M(-6.3, 10)} color={TEAL} w={5} dash="10 9" o={ease(f, at(scene, 0, 0.3), 10)} />
        <Dot p={C1} color={TEAL} />
        <Lbl p={[C1[0] - 160 - 30, C1[1]]} text="(0, k)" color={TEAL} size={46} anchor="end" o={ease(f, at(scene, 0, 0.35), 8)} />
        {/* the point on the curve and its triangle */}
        <Seg a={P} b={Q} color={C.ink} w={5} dash="8 8" o={ease(f, at(scene, 1, 0.3), 10) * (1 - dim)} />
        <Dot p={P} color={AMB} rad={14} o={ease(f, at(scene, 1, 0.3), 8) * (1 - dim)} />
        <Lbl p={[P[0] + 24, P[1] + 38]} text="(x, y)" color={AMB} size={42} anchor="start" o={ease(f, at(scene, 1, 0.35), 8) * (1 - dim)} />
        <Seg a={C1} b={Q} color={BLUE} w={8} o={ease(f, at(scene, 2, 0.35), 10) * (1 - dim)} />
        <Seg a={Q} b={P} color={PURP} w={8} o={ease(f, at(scene, 2, 0.15), 10) * (1 - dim)} />
        <RightMark at={Q} toward={C1} along={P} o={ease(f, at(scene, 2, 0.4), 8) * (1 - dim)} s={22} />
        <Seg a={C1} b={P} color={C.red} w={7} dash="14 10" o={ease(f, at(scene, 2, 0.55), 10) * (1 - dim)} />
        <Lbl p={[Q[0] + 40, Q[1] + 44]} text="x" color={PURP} size={46} o={ease(f, at(scene, 2, 0.2), 8) * (1 - dim)} />
        <Lbl p={[Q[0] - 14, (C1[1] + Q[1]) / 2]} text="y − k" color={BLUE} size={44} anchor="end" o={ease(f, at(scene, 2, 0.4), 8) * (1 - dim)} />
        {/* spokes */}
        {spokes.map((s, i) => (
          <Seg key={i} a={C1} b={s.p} color={s.hot ? C.green : C.muted} w={s.hot ? 10 : 4} dash={s.hot ? undefined : '10 9'} o={s.hot ? hot : sp * (1 - 0.5 * hot)} />
        ))}
        <Dot p={M(S32, 8)} color={C.green} rad={16} o={hot} />
      </Fig>
      <Eq y={170} start={at(scene, 1, 0.4)} size={54} tex={r`x^2 = 4y`} />
      <Eq y={290} start={at(scene, 2, 0.5)} size={50} tex={r`d^2 = x^2 + (y-k)^2`} />
      <Eq y={400} start={at(scene, 2, 0.8)} size={54} tex={r`d^2 = 4y + (y-k)^2`} color={C.green} />
      <Fade start={at(scene, 3, 0.5)} x={PX} y={540}>
        <Pill x={0} y={0} color={C.green} style={{ position: 'static', fontSize: 46 }}>the closest point = the radius</Pill>
      </Fade>
    </>
  );
};

const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o5 = at(scene, 5, 0);
  const tp = ease(f, at(scene, 4, 0.2), 8);
  const T1 = M(S32, 8);
  const T2 = M(-S32, 8);
  const lvl = ease(f, at(scene, 4, 0.05), 10);
  const sp4 = ease(f, at(scene, 6, 0.25), 10);
  const sp8 = ease(f, at(scene, 7, 0.3), 10);
  return (
    <>
      <Fig c2={0.12}>
        <Seg a={M(-6.3, 10)} b={M(6.3, 10)} color={TEAL} w={5} dash="10 9" o={lvl} />
        <Dot p={C1} color={TEAL} />
        <Lbl p={[C1[0] - 190, C1[1]]} text={f >= o5 ? '(0, 10)' : '(0, k)'} color={TEAL} size={46} anchor="end" />
        <Dot p={T1} color={C.green} rad={16} o={tp} />
        <Dot p={T2} color={C.green} rad={16} o={tp} />
        <Seg a={[T1[0] + 34, C1[1]]} b={[T1[0] + 34, T1[1]]} color={C.red} w={9} o={tp} />
        <Seg a={[T1[0] + 22, C1[1]]} b={[T1[0] + 46, C1[1]]} color={C.red} w={5} o={tp} />
        <Seg a={[T1[0] + 22, T1[1]]} b={[T1[0] + 46, T1[1]]} color={C.red} w={5} o={tp} />
        <Lbl p={[T1[0] + 104, (C1[1] + T1[1]) / 2]} text="2" color={C.red} size={60} o={tp} />
        {[M(4, 4), M(S48, 12)].map((p, i) => (
          <Seg key={i} a={C1} b={p} color={C.red} w={6} o={sp4 * (1 - ease(f, at(scene, 7, 0.3), 10) * 0.6)} />
        ))}
        <Seg a={C1} b={T1} color={C.green} w={10} o={sp8} />
      </Fig>
      <Eq y={150} out={o5} start={at(scene, 0, 0.55)} size={48} tex={r`d^2 = y^2 - 2ky + 4y + k^2`} />
      <Eq y={225} out={o5} start={at(scene, 1, 0.5)} size={48} tex={r`= y^2 - 2(k-2)\,y + k^2`} />
      <Eq y={300} out={o5} start={at(scene, 2, 0.15)} size={48} tex={r`= \big(y-(k-2)\big)^2 + k^2 - (k-2)^2`} />
      <Eq y={375} out={o5} start={at(scene, 2, 0.6)} size={48} tex={r`= (y-k+2)^2 + 4k - 4`} />
      <Eq y={455} out={o5} start={at(scene, 3, 0.25)} size={48} tex={r`(y-k+2)^2 \ge 0 \text{ always}`} color={C.muted} />
      <Eq y={535} out={o5} start={at(scene, 3, 0.65)} size={50} tex={r`\text{smallest } d^2 = 4k-4`} color={C.green} />
      <Eq y={615} out={o5} start={at(scene, 4, 0.1)} size={50} tex={r`\text{at } y = k-2`} color={PURP} />
      <Fade start={at(scene, 4, 0.5)} out={o5} x={PX} y={705}>
        <Pill x={0} y={0} color={C.red} style={{ position: 'static', fontSize: 44 }}>touch points: 2 below the center</Pill>
      </Fade>
      <Eq y={170} start={at(scene, 5, 0.2)} size={58} tex={r`4k - 4 = 6^2 = 36`} />
      <Eq y={290} start={at(scene, 5, 0.65)} size={64} tex={r`k = 10`} color={C.green} />
      <Boxed x={PX - 24} y={265} w={330} h={120} start={at(scene, 5, 0.8)} />
      <Eq y={430} start={at(scene, 6, 0.2)} size={48} tex={r`y=4:\; 4\cdot 4+(4-10)^2 = 16+36 = 52`} />
      <Eq y={520} start={at(scene, 6, 0.6)} size={48} tex={r`y=12:\; 4\cdot 12+(12-10)^2 = 48+4 = 52`} />
      <Eq y={620} start={at(scene, 7, 0.2)} size={48} tex={r`y=8:\; 4\cdot 8+(8-10)^2 = 32+4 = 36`} color={C.green} />
      <Boxed x={PX - 24} y={600} w={1010} h={100} start={at(scene, 7, 0.55)} />
    </>
  );
};

const Stack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c2 = ease(f, at(scene, 0, 0.0), 14) * 0.9 + 0.1;
  const L = M(0, 16);
  const o8 = at(scene, 7, 0);
  const l1 = ease(f, at(scene, 0, 0.4), 10);
  const l2 = ease(f, at(scene, 1, 0.3), 10);
  const fin = ease(f, at(scene, 7, 0.8), 10);
  return (
    <>
      <Fig c2={c2}>
        <Dot p={C1} color={TEAL} />
        <Dot p={L} color={C.red} rad={14} o={l1} />
        <Seg a={L} b={[L[0] + 150, L[1]]} color={C.red} w={4} dash="8 8" o={l1 * (1 - ease(f, at(scene, 3, 0), 10))} />
        <Lbl p={[L[0] + 190, L[1]]} text="10 + 6 = 16" color={C.red} size={44} anchor="start" o={l1 * (1 - ease(f, at(scene, 3, 0), 10))} />
        <Seg a={L} b={C2} color={PURP} w={9} o={l2} />
        <Lbl p={M(1.1, 21)} text="r" color={PURP} size={54} o={l2} />
        <Dot p={C2} color={PURP} o={l2} />
        <Seg a={C2} b={M(-10.2, 26)} color={PURP} w={4} dash="10 9" o={l2} />
        <Lbl p={M(-11.6, 26)} text="16 + r" color={PURP} size={46} anchor="end" o={l2 * (1 - fin)} />
        <Lbl p={M(-11.6, 26)} text="26" color={C.green} size={60} anchor="end" o={fin} />
      </Fig>
      <Eq y={150} out={o8} start={at(scene, 2, 0.5)} size={50} tex={r`r^2 = 4\,(\text{height}) - 4`} />
      <Eq y={240} out={o8} start={at(scene, 3, 0.2)} size={50} tex={r`r^2 = 4(16 + r) - 4`} />
      <Eq y={330} out={o8} start={at(scene, 3, 0.7)} size={50} tex={r`r^2 = 60 + 4r`} />
      <Eq y={420} out={o8} start={at(scene, 4, 0.4)} size={52} tex={r`r^2 - 4r - 60 = 0`} />
      <Fade start={at(scene, 5, 0.35)} out={o8} x={1380} y={420} style={{ lineHeight: 1.1 }}>
        <Tex tex={r`-10 \times 6 = -60`} size={48} color={C.ink} />
        <br />
        <Tex tex={r`-10 + 6 = -4`} size={48} color={C.ink} />
      </Fade>
      <Eq y={520} out={o8} start={at(scene, 6, 0.1)} size={52} tex={r`(r-10)(r+6) = 0`} />
      <Eq y={610} out={o8} start={at(scene, 6, 0.55)} size={48} tex={r`r = -6 \;\text{ no: } r>0`} color={C.red} />
      <Eq y={690} out={o8} start={at(scene, 6, 0.8)} size={58} tex={r`r = 10`} color={C.green} />
      <Eq y={250} start={at(scene, 7, 0.1)} size={80} tex={r`16 + 10 =`} color={C.green} />
      <Eq y={250} start={at(scene, 7, 0.8)} size={80} tex={r`\phantom{16 + 10 =}\;26`} color={C.green} />
      <Boxed x={PX - 24} y={225} w={640} h={130} start={at(scene, 7, 0.85)} />
      <Answer x={1480} y={560} value="E" start={at(scene, 7, 0.97)} chime={CHIME} />
      <Confetti x={1480} y={560} start={at(scene, 7, 0.98)} seed={11} />
    </>
  );
};

// ---------- Solution 2 ----------
const Disc: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o7 = at(scene, 6, 0);
  const T = [M(S96, 24), M(-S96, 24)];
  const l4 = ease(f, at(scene, 3, 0.1), 10);
  return (
    <>
      <Fig c1={0.3}>
        <Dot p={C2} color={PURP} />
        <Seg a={T[1]} b={T[0]} color={C.green} w={8} o={l4} />
        <Dot p={T[0]} color={C.green} rad={15} o={l4} />
        <Dot p={T[1]} color={C.green} rad={15} o={l4} />
        <Lbl p={[C2[0], T[0][1] + 52]} text="one height" color={C.green} size={46} o={l4} />
      </Fig>
      <Eq y={150} out={o7} start={at(scene, 0, 0.5)} size={50} tex={r`x^2 + (y-k)^2 = r^2`} />
      <Eq y={240} out={o7} start={at(scene, 1, 0.45)} size={50} tex={r`\mathbf{4y} + (y-k)^2 = r^2`} color={PURP} />
      <Eq y={330} out={o7} start={at(scene, 2, 0.6)} size={48} tex={r`y^2 + (4-2k)\,y + (k^2 - r^2) = 0`} />
      <Eq y={430} out={o7} start={at(scene, 4, 0.45)} size={50} tex={r`b^2 - 4ac = 0`} color={C.green} />
      <Eq y={520} out={o7} start={at(scene, 5, 0.1)} size={48} tex={r`(4-2k)^2 - 4(k^2 - r^2) = 0`} />
      <Eq y={610} out={o7} start={at(scene, 5, 0.4)} size={48} tex={r`16 - 16k + \cancel{4k^2} - \cancel{4k^2} + 4r^2 = 0`} />
      <Eq y={700} out={o7} start={at(scene, 5, 0.75)} size={50} tex={r`16 - 16k + 4r^2 = 0`} />
      <Eq y={212} x={PX + 20} start={at(scene, 6, 0.2)} size={64} tex={r`k = \dfrac{r^2}{4} + 1`} color={C.green} />
      <Boxed x={PX - 24} y={185} w={460} h={205} start={at(scene, 6, 0.4)} />
      <Chip x={PX} y={410} start={at(scene, 6, 0.6)} color={C.green} size={46}>same rule as before!</Chip>
    </>
  );
};

const Diff: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o6 = at(scene, 5, 0);
  const o5 = at(scene, 4, 0);
  const g = ease(f, at(scene, 0, 0.25), 12);
  return (
    <>
      <Fig>
        <Dot p={C1} color={TEAL} />
        <Dot p={C2} color={PURP} />
        <Seg a={[C1[0] - 22, C1[1]]} b={[C1[0] - 22, C2[1]]} color={C.red} w={8} o={g} />
        <Seg a={[C1[0] - 36, C1[1]]} b={[C1[0] - 8, C1[1]]} color={C.red} w={5} o={g} />
        <Seg a={[C1[0] - 36, C2[1]]} b={[C1[0] - 8, C2[1]]} color={C.red} w={5} o={g} />
        <Lbl p={[C1[0] + 18, (C1[1] + C2[1]) / 2 - 45]} text="6 + r" color={C.red} size={46} anchor="start" o={g} />
      </Fig>
      <Eq y={120} out={o5} start={at(scene, 0, 0.55)} size={50} tex={r`k_2 - k_1 = r + 6`} />
      <Eq y={215} out={o5} start={at(scene, 1, 0.25)} size={48} tex={r`k_2 - k_1 = \left(\dfrac{r^2}{4}+1\right) - \left(\dfrac{36}{4}+1\right)`} />
      <Eq y={345} out={o5} start={at(scene, 1, 0.65)} size={50} tex={r`= \dfrac{r^2 - 36}{4}`} />
      <Eq y={525} out={at(scene, 3, 0.1)} start={at(scene, 2, 0.45)} size={48} tex={r`\dfrac{(r-6)(r+6)}{4} = r + 6`} />
      <Eq y={525} out={o5} start={at(scene, 3, 0.1)} size={48} tex={r`\dfrac{(r-6)\cancel{(r+6)}}{4} = \cancel{r + 6}`} />
      <Eq y={705} out={o5} start={at(scene, 3, 0.45)} size={52} tex={r`\dfrac{r-6}{4} = 1`} />
      <Eq y={170} out={o6} start={at(scene, 4, 0.1)} size={52} tex={r`r - 6 = 4,\quad r = 10`} />
      <Eq y={290} out={o6} start={at(scene, 4, 0.55)} size={56} tex={r`k_2 = \dfrac{10^2}{4} + 1 = 26`} color={C.green} />
      {/* ladder of radii */}
      <Fade start={at(scene, 5, 0.15)} x={PX} y={200}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <div style={{ background: TEAL, color: '#fff', borderRadius: 999, width: 130, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>6</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>+4 →</div>
          <div style={{ background: PURP, color: '#fff', borderRadius: 999, width: 130, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>10</div>
        </div>
      </Fade>
      <Chip x={PX} y={440} start={at(scene, 5, 0.5)} color={C.green} size={54}>next radius = +4</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lvl = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0.05), 10) * 0.7);
  const real = ease(f, at(scene, 2, 0.15), 10);
  const tc = ease(f, at(scene, 3, 0.3), 10);
  const XL = M(-Math.sqrt(104), 26);
  const XR = M(Math.sqrt(104), 26);
  const row = (a: number, tex: string, color: string) => (
    <Fade start={a} x={0} y={0} style={{ position: 'static' }}>
      <Tex tex={tex} size={48} color={color} />
    </Fade>
  );
  return (
    <>
      <Fig>
        <Dot p={C2} color={PURP} />
        <Seg a={XL} b={XR} color={C.red} w={5} dash="12 9" o={lvl} />
        <XMark at={XL} size={44} opacity={lvl} />
        <XMark at={XR} size={44} opacity={lvl} />
        <Seg a={M(-S96, 24)} b={M(S96, 24)} color={C.green} w={5} dash="12 9" o={real} />
        <Dot p={M(S96, 24)} color={C.green} rad={16} o={real} />
        <Dot p={M(-S96, 24)} color={C.green} rad={16} o={real} />
        <Seg a={[C2[0] + 222, C2[1]]} b={[C2[0] + 222, M(0, 24)[1]]} color={C.red} w={8} o={real} />
        <Lbl p={[C2[0] + 258, (C2[1] + M(0, 24)[1]) / 2]} text="2" color={C.red} size={54} o={real} />
        <Circ c={M(S96, 24)} rad={34} color={C.amber} o={tc} w={8} fillO={0} />
      </Fig>
      <Card x={PX} y={130} w={1040} start={at(scene, 0, 0.2)} border={C.red}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.red }}>Choice D: 25</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minHeight: 130 }}>
          {row(at(scene, 1, 0.3), r`10^2 / 4 = 25`, C.ink)}
          {row(at(scene, 2, 0.45), r`10^2 / 4 + 1 = 26 \;\text{(2 below: +1)}`, C.green)}
        </div>
      </Card>
      <Card x={PX} y={385} w={1040} start={at(scene, 3, 0.05)} border={C.red} style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.red }}>C: 24</div>
        <Tex tex={r`26 - 2 = 24 \;\text{(touch height)}`} size={44} />
      </Card>
      <Card x={PX} y={515} w={1040} start={at(scene, 4, 0.05)} border={C.red} style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.red }}>A: 20</div>
        <Tex tex={r`10 + 10 = 20 \;\text{(no 6)}`} size={44} />
      </Card>
      <Card x={PX} y={645} w={1040} start={at(scene, 5, 0.05)} border={C.red} style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.red }}>B: 22</div>
        <Tex tex={r`10 + 6 + 6 = 22 \;\text{(gap 6 + 6)}`} size={44} />
      </Card>
      <Chip x={PX} y={770} start={at(scene, 5, 0.85)} color={C.green} size={46}>E: 26 ✓</Chip>
    </>
  );
};

// ---------- variant ----------
const MV = mapper(480, 840, 11);
const VC: { k: number; rad: number; col: string }[] = [
  { k: 5, rad: 4, col: TEAL },
  { k: 17, rad: 8, col: AMB },
  { k: 37, rad: 12, col: PURP },
];

const VarFig: React.FC<{ stage: number; answer?: number; children?: React.ReactNode }> = ({ stage, answer = 0, children }) => (
  <Stage>
    <Seg a={MV(0, 0)} b={MV(0, 51)} color={C.muted} w={3} dash="10 10" o={0.6} />
    <Lbl p={MV(-4.5, 0.8)} text="O" color={C.muted} size={40} />
    <path d={parabolaPath(MV, 14.2)} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    {VC.map((c, i) => (
      <Circ key={i} c={MV(0, c.k)} rad={c.rad * 11} color={c.col} o={i < stage ? 1 : 0} w={6} fillO={0.08} />
    ))}
    {stage >= 1 && (
      <>
        <Seg a={MV(0, 5)} b={MV(4, 5)} color={TEAL} w={6} />
        <Lbl p={MV(4.4, 5)} text="r = 4" color={TEAL} size={44} anchor="start" />
      </>
    )}
    {answer < 1 && stage >= 3 && (
      <>
        <Dot p={MV(0, 37)} color={PURP} />
        <Lbl p={MV(1.6, 38.5)} text="?" color={C.red} size={80} />
      </>
    )}
    {children}
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stage = f >= at(scene, 2, 0.1) ? 3 : f >= at(scene, 1, 0.1) ? 3 : 1;
  const second = ease(f, at(scene, 1, 0.1), 12);
  const third = ease(f, at(scene, 1, 0.55), 12);
  void stage;
  return (
    <>
      <Stage>
        <Seg a={MV(0, 0)} b={MV(0, 51)} color={C.muted} w={3} dash="10 10" o={0.6} />
        <Lbl p={MV(-4.5, 0.8)} text="O" color={C.muted} size={40} />
        <path d={parabolaPath(MV, 14.2)} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <Circ c={MV(0, 5)} rad={44} color={TEAL} o={ease(f, 0, 10)} w={6} fillO={0.08} />
        <Seg a={MV(0, 5)} b={MV(4, 5)} color={TEAL} w={6} />
        <Lbl p={MV(4.4, 5)} text="r = 4" color={TEAL} size={44} anchor="start" />
        <Circ c={MV(0, 17)} rad={88} color={AMB} o={second} w={6} fillO={0.08} />
        <Circ c={MV(0, 37)} rad={132} color={PURP} o={third} w={6} fillO={0.08} />
        <Dot p={MV(0, 37)} color={PURP} o={ease(f, at(scene, 2, 0.1), 8)} />
        <Lbl p={MV(1.6, 38.5)} text="?" color={C.red} size={80} o={ease(f, at(scene, 2, 0.1), 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 130, width: 1060, background: C.card, borderRadius: 32, padding: '26px 42px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Same bowl, <Mark on={at(scene, 0, 0.4)}>y = x²/4</Mark>. A circle of <Mark on={at(scene, 0, 0.7)}>radius 4</Mark> sits at the bottom. <Mark on={at(scene, 1, 0.1)}>Two bigger circles</Mark> stack on top, each touching the one below <Mark on={at(scene, 1, 0.6)}>and the parabola at two points</Mark>. What is the <Mark on={at(scene, 2, 0.3)}>y-coordinate of the top circle's center</Mark>?
      </div>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const segs: [number, number, string][] = [
    [0, 5, C.muted],
    [5, 9, TEAL],
    [9, 17, AMB],
    [17, 25, AMB],
    [25, 37, PURP],
  ];
  const labs = ['5', '4', '8', '8', '12'];
  const sc = ease(f, at(scene, 3, 0.1), 40);
  return (
    <>
      <VarFig stage={3} answer={ease(f, at(scene, 2, 0.86), 1)}>
        <Dot p={MV(0, 5)} color={TEAL} o={ease(f, at(scene, 0, 0.7), 8)} />
        <Lbl p={MV(-1.8, 5)} text="5" color={TEAL} size={44} anchor="end" o={ease(f, at(scene, 0, 0.7), 8)} />
        <Dot p={MV(0, 37)} color={C.green} rad={14} o={ease(f, at(scene, 2, 0.88), 8)} />
        <Lbl p={MV(-1.8, 37)} text="37" color={C.green} size={52} anchor="end" o={ease(f, at(scene, 2, 0.88), 8)} />
        {segs.map(([a, b, col], i) => {
          const t = Math.max(0, Math.min(1, sc * 5 - i));
          return <Seg key={i} a={MV(0, a)} b={MV(0, a + (b - a) * t)} color={col} w={i % 2 ? 14 : 20} o={t > 0 ? 1 : 0} />;
        })}
      </VarFig>
      <Eq y={150} start={at(scene, 0, 0.35)} size={52} tex={r`\dfrac{4^2}{4} + 1 = 5`} />
      <Fade start={at(scene, 1, 0.3)} x={PX} y={290}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900 }}>
          <span style={{ color: TEAL }}>4</span>
          <span style={{ color: C.red, fontSize: 44 }}>+4</span>
          <span style={{ color: AMB }}>8</span>
          <span style={{ color: C.red, fontSize: 44 }}>+4</span>
          <span style={{ color: PURP }}>12</span>
        </div>
      </Fade>
      <Eq y={410} start={at(scene, 2, 0.25)} size={56} tex={r`\dfrac{12^2}{4} + 1 = 36 + 1 =`} color={C.green} />
      <Eq y={410} start={at(scene, 2, 0.86)} size={56} tex={r`\phantom{\dfrac{12^2}{4} + 1 = 36 + 1 =}\;37`} color={C.green} />
      <Answer x={1640} y={440} value="37" start={at(scene, 2, 0.97)} chime={CHIME} />
      <Fade start={at(scene, 3, 0.4)} x={PX} y={620}>
        <Tex tex={r`5 + 4 + 8 + 8 + 12 = 37`} size={58} />
      </Fade>
      <div style={{ position: 'absolute', left: PX + 180, top: 570, display: 'flex', gap: 26, opacity: ease(f, at(scene, 3, 0.4), 10) }}>
        {segs.map(([, , col], i) => (
          <div key={i} style={{ width: 74, height: 16, borderRadius: 8, background: col }} />
        ))}
      </div>
      {void labs}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig>
        <Dot p={C1} color={TEAL} />
        <Dot p={C2} color={PURP} />
        <Dot p={M(S32, 8)} color={C.green} rad={14} />
        <Dot p={M(-S32, 8)} color={C.green} rad={14} />
        <Dot p={M(S96, 24)} color={C.green} rad={14} />
        <Dot p={M(-S96, 24)} color={C.green} rad={14} />
      </Fig>
      <Card x={PX} y={170} w={1040} start={at(scene, 0, 0.15)} border={TEAL}>
        <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.35 }}>
          A circle touches a curve where the curve is <span style={{ color: C.green }}>closest</span> to its center.
        </div>
      </Card>
      <Card x={PX} y={460} w={1040} start={at(scene, 1, 0.15)} border={PURP}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>y = x²/4</div>
        <Tex tex={r`\text{center} = \dfrac{r^2}{4} + 1`} size={70} color={PURP} />
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
      {f < 0 && null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Two stacked circles in the bowl. The small one has radius 6. How high is the big center?', false),
  'sol1-dist': Dist,
  'sol1-square': Square,
  'sol1-stack': Stack,
  'sol2-disc': Disc,
  'sol2-diff': Diff,
  traps: Traps,
  variant: Variant,
  try2: makePause('Three stacked circles, bottom radius 4. How high is the top center?', true),
  'variant-answer': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bowl with both circles, r = 6 on the small one, a red "?" at the big center. No answer.
export const Thumb: React.FC = () => {
  const m = mapper(330, 615, 16);
  const c1 = m(0, 10);
  const c2 = m(0, 26);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How</span>, <span key="b" style={{ color: C.red }}>High?</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <path d={parabolaPath(m, 12)} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <Circ c={c1} rad={96} color={TEAL} w={12} fillO={0.14} />
        <Circ c={c2} rad={160} color={PURP} w={12} fillO={0.1} />
        <Seg a={c2} b={m(-10.2, 26)} color={PURP} w={7} dash="14 11" />
        <Seg a={c1} b={m(6, 10)} color={TEAL} w={9} />
        <Dot p={c1} color={TEAL} rad={13} />
        <Lbl p={m(2.6, 12.9)} text="r = 6" color={TEAL} size={44} />
        <Dot p={c2} color={PURP} rad={15} />
        <Lbl p={m(2.7, 28)} text="?" color={C.red} size={130} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
