import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-widest-view-from-axis';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // sight lines, angle at the eye
const GRN = '#0cc281'; // the circle
const RED = C.red; // other spots, traps
const OK = C.green;
const AMB = '#f59e0b';
const BLU = '#3c83f6';
const GREY = '#7a8aa8'; // diameter

// ---------- the figure (brief.md): X = 110 + 85x, Y = 760 - 85y ----------
const U = 85;
const X = (x: number) => 110 + U * x;
const Y = (y: number) => 760 - U * y;
const S = (x: number, y: number): Pt => [X(x), Y(y)];
const A: Pt = S(2, 1);
const B: Pt = S(8, 4);
const O: Pt = S(0, 0);
const S5 = Math.sqrt(5);
const PXV = 2 * S5;
const T0 = 5 - PXV; // t at which the circle touches the axis
const P: Pt = S(PXV, 0);
const circ = (t: number) => ({ cx: 5 - t, cy: 2.5 + 2 * t, r: Math.sqrt(11.25 + 5 * t * t) });
const R0 = circ(T0).r;
const CC: Pt = S(PXV, R0);
const DD: Pt = S(PXV, 2 * R0);

const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const win = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
/** Eased piecewise track through [frame, value] keys. */
const track = (f: number, k: [number, number][]) => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (f <= k[i][0]) {
      const [a, x0] = k[i - 1];
      const [b, x1] = k[i];
      return x0 + (x1 - x0) * ease(f, a, Math.max(1, b - a));
    }
  }
  return k[k.length - 1][1];
};

/** Second intersection of the line from q to e (e on the circle) with circle t. */
const crossing = (q: [number, number], e: [number, number], t: number): [number, number] => {
  const c = circ(t);
  const d = [e[0] - q[0], e[1] - q[1]];
  const s = ((q[0] - c.cx) ** 2 + (q[1] - c.cy) ** 2 - c.r * c.r) / (d[0] ** 2 + d[1] ** 2);
  return [q[0] + s * d[0], q[1] + s * d[1]];
};
const RQ = crossing([8.5, 0], [2, 1], T0); // (6.062, 0.375)
const RQ2 = crossing([1.5, 0], [8, 4], T0); // (2.486, 0.607)

/** Point on the lower arc of circle t, u in [0, 1] from A to B (math coords). */
const arcPt = (t: number, u: number): [number, number] => {
  const c = circ(t);
  const aA = Math.atan2(1 - c.cy, 2 - c.cx);
  const aB = Math.atan2(4 - c.cy, 8 - c.cx);
  const a = aA + (aB - aA) * u;
  return [c.cx + c.r * Math.cos(a), c.cy + c.r * Math.sin(a)];
};
const lowest = (t: number): [number, number] => {
  const c = circ(t);
  return [c.cx + c.r / S5, c.cy - (2 * c.r) / S5];
};

// ---------- svg / html atoms ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; cap?: 'round' | 'butt' }> = ({ a, b, color, w = 8, o = 1, dash, cap = 'round' }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap={cap} opacity={o} strokeDasharray={dash} vectorEffect="non-scaling-stroke" />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 40, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number; ring?: number }> = ({ p, color = C.ink, r = 15, o = 1, ring = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {ring > 0 && ring < 1 && <circle cx={p[0]} cy={p[1]} r={r + 10 + 50 * ring} fill="none" stroke={color} strokeWidth={8} opacity={1 - ring} />}
      <circle cx={p[0]} cy={p[1]} r={r} fill={color} />
    </g>
  );

/** Angle arc at vertex v from direction a to direction b. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color?: string; o?: number; w?: number; double?: boolean }> = ({ v, a, b, r = 56, color = AMB, o = 1, w = 8, double }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const cross = da[0] * db[1] - da[1] * db[0];
  const one = (rr: number) => {
    const p = add(v, mul(da, rr)), q = add(v, mul(db, rr));
    return <path d={`M ${p[0]} ${p[1]} A ${rr} ${rr} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" vectorEffect="non-scaling-stroke" />;
  };
  return <g opacity={o}>{one(r)}{double && one(r + 14)}</g>;
};

/** Square right-angle mark at v toward a and b. */
const RA: React.FC<{ v: Pt; a: Pt; b: Pt; s?: number; o?: number; color?: string }> = ({ v, a, b, s = 30, o = 1, color = C.ink }) => {
  if (o <= 0) return null;
  const u1 = mul(unit(sub(a, v)), s), u2 = mul(unit(sub(b, v)), s);
  const p1 = add(v, u1), p2 = add(add(v, u1), u2), p3 = add(v, u2);
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
};

const Brk: React.FC<{ x0: number; x1: number; y: number; start: number; out?: number; color?: string }> = ({ x0, x1, y, start, out, color = C.ink }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (p <= 0) return null;
  const xe = x0 + (x1 - x0) * Math.min(1, ease(f, start, 14));
  return (
    <g opacity={Math.min(1, p * 3)}>
      <line x1={x0} y1={y} x2={xe} y2={y} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <line x1={x0} y1={y - 16} x2={x0} y2={y + 16} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <line x1={xe} y1={y - 16} x2={xe} y2={y + 16} stroke={color} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

const Tick: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

const Defs = () => (
  <defs>
    <clipPath id="stg"><rect x={40} y={125} width={930} height={735} /></clipPath>
  </defs>
);

// ---------- html atoms (right panel) ----------
const PX0 = 990;
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX0, size = 56, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = PX0, y, w = 880, start, out, border, children, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const T = (s: string, size = 56) => <Tex tex={s} size={size} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- figure parts ----------
const Axes: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <line x1={80} y1={760} x2={890} y2={760} stroke={C.ink} strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    <path d="M 905 760 L 878 745 L 878 775 Z" fill={C.ink} />
    <line x1={110} y1={800} x2={110} y2={150} stroke={C.ink} strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    <path d="M 110 130 L 95 157 L 125 157 Z" fill={C.ink} />
    {range(9).map((i) => <line key={i} x1={X(i + 1)} y1={748} x2={X(i + 1)} y2={772} stroke={C.muted} strokeWidth={4} vectorEffect="non-scaling-stroke" />)}
    <text x={78} y={808} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">O</text>
  </g>
);

/** Axes, segment AB, dots and labels. `coord` = 0 shows plain A / B, 1 shows the coordinates; `ra` / `rb` = pulse rings. */
const Base: React.FC<{ coord?: number; ra?: number; rb?: number; labels?: number; axes?: number; hiA?: boolean }> = ({ coord = 1, ra = 0, rb = 0, labels = 1, axes = 1, hiA }) => (
  <g>
    <Axes o={axes} />
    <Seg a={A} b={B} color={C.ink} w={11} />
    <Dot p={A} r={hiA ? 20 : 15} color={hiA ? OK : C.ink} ring={ra} />
    <Dot p={B} ring={rb} />
    <Lbl p={[A[0] - 58, A[1] - 52]} text={coord > 0.5 ? 'A (2, 1)' : 'A'} o={labels} color={hiA ? OK : C.ink} />
    <Lbl p={[B[0] - 20, B[1] - 52]} text={coord > 0.5 ? 'B (8, 4)' : 'B'} o={labels} />
  </g>
);

/** Eye icon centred at p. */
const Eye: React.FC<{ p: Pt; s?: number; o?: number; color?: string }> = ({ p, s = 1, o = 1, color = PUR }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <path d="M -36 0 Q 0 -32 36 0 Q 0 32 -36 0 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <circle r={11} fill={color} />
    </g>
  );

/** Sight lines from p to A and B with the filled wedge. */
const Wedge: React.FC<{ p: Pt; o?: number; fill?: number; w?: number; color?: string; a?: Pt; b?: Pt }> = ({ p, o = 1, fill = 0.22, w = 6, color = PUR, a = A, b = B }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${p[0]} ${p[1]} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} Z`} fill={color} fillOpacity={fill} />
      <Seg a={p} b={a} color={color} w={w} />
      <Seg a={p} b={b} color={color} w={w} />
    </g>
  );

/** Circle t through A and B: faint full circle, solid lower arc (below line AB), clipped to the stage. */
const Circ: React.FC<{ t: number; draw?: number; low?: number; faint?: number; color?: string; lw?: number }> = ({ t, draw = 1, low = 1, faint = 0.4, color = GRN, lw = 13 }) => {
  const c = circ(t);
  const [cx, cy] = S(c.cx, c.cy);
  const R = c.r * U;
  return (
    <g clipPath="url(#stg)">
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={color} strokeWidth={6} opacity={faint} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${cx} ${cy})`} />
      <path d={`M ${A[0]} ${A[1]} A ${R} ${R} 0 0 0 ${B[0]} ${B[1]}`} fill="none" stroke={color} strokeWidth={lw} strokeLinecap="round" opacity={low} />
    </g>
  );
};

const wedgeLbl = (p: Pt): Pt => {
  const u = unit(add(unit(sub(A, p)), unit(sub(B, p))));
  return add(p, mul(u, 135));
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ex = track(f, [[0, 1.2], [c(0, 0.28), 5], [c(0, 0.45), 5], [c(0, 0.58), 3], [c(0, 0.7), 3], [c(0, 0.84), 7], [c(0, 1), 7]]);
  const P0 = S(ex, 0);
  return (
    <>
      <Chip x={PX0} y={190} start={c(0, 0.3)} color={PUR} size={52}>under the middle</Chip>
      <Chip x={PX0} y={300} start={c(0, 0.58)} color={AMB} size={52}>to the left</Chip>
      <Chip x={PX0} y={410} start={c(0, 0.82)} color={BLU} size={52}>to the right</Chip>
      <Chip x={PX0} y={600} start={c(1, 0.05)} color={OK} size={90}>Guess now!</Chip>
      <Stage>
        <Base coord={0} />
        <Brk x0={X(4.35)} x1={X(5.65)} y={805} start={c(0, 0.3)} color={PUR} />
        <Brk x0={X(2.35)} x1={X(3.65)} y={805} start={c(0, 0.58)} color={AMB} />
        <Brk x0={X(6.35)} x1={X(7.65)} y={805} start={c(0, 0.82)} color={BLU} />
        <Wedge p={P0} />
        <Eye p={P0} />
      </Stage>
    </>
  );
};

const QText: React.FC<{ scene?: Scene; size?: number; mark?: boolean }> = ({ scene, size = 46, mark }) => {
  const c = (i: number, t = 0) => (scene ? at(scene, i, t) : 0);
  const M = ({ on, children }: { on: number; children: React.ReactNode }) => (mark && scene ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  return (
    <>
      Let A = (2, 1) and B = (8, 4). Point P is on the <M on={c(1, 0.3)}>positive x-axis</M>, placed so that ∠APB is <M on={c(1, 0.6)}>as large as possible</M>.{' '}
      <M on={c(2, 0.2)}>What is the x-coordinate of P?</M>
    </>
  );
};

const CHS = ['2\\sqrt5', '5', '\\dfrac{5\\sqrt5}{2}', '\\dfrac{25}{4}', '4\\sqrt5'];
const ChoiceRow: React.FC<{ y: number; start: number; x?: number; size?: number }> = ({ y, start, x = PX0, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: C.card, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
          <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ex = 7;
  const P7 = S(ex, 0);
  return (
    <>
      <Card y={130} start={4} size={46}><QText scene={scene} mark /></Card>
      <ChoiceRow y={500} start={c(1, 0.45)} />
      <Stage>
        <Base coord={ease(f, c(0, 0.1), 6)} ra={lin(f, c(0, 0.1), c(0, 0.3))} rb={lin(f, c(0, 0.5), c(0, 0.75))} labels={1} />
        <Wedge p={P7} o={ease(f, c(1, 0.1), 12)} />
        <Eye p={P7} o={ease(f, c(1, 0.1), 12)} />
        <Lbl p={[P7[0], 812]} text="P" color={PUR} size={52} o={ease(f, c(1, 0.1), 12)} />
        <Arc v={P7} a={A} b={B} r={62} color={PUR} o={ease(f, c(1, 0.25), 12)} />
        <Lbl p={wedgeLbl(P7)} text="∠APB" color={PUR} o={ease(f, c(1, 0.3), 12)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const zoom = track(f, [[c(1, 0), 1], [c(1, 0.38), 0.2], [c(1, 0.5), 0.2], [c(1, 0.62), 1]]);
  const ex = track(f, [[0, 7], [c(1, 0.04), 7], [c(1, 0.4), 40], [c(1, 0.5), 40], [c(1, 0.64), 9], [c(1, 0.85), 0.2], [c(2, 0), 0.2], [c(2, 0.25), 3], [scene.frames, 7]]); // line 2: one slow sweep, never resting at the answer
  const xp = (x: number) => O[0] + (X(x) - O[0]) * zoom; // screen x of the eye
  const Pe: Pt = [xp(ex), 760];
  const tr = `translate(${O[0]} ${O[1]}) scale(${zoom}) translate(${-O[0]} ${-O[1]})`;
  const hi = pulse(f, c(0, 0.15), c(0, 0.95));
  return (
    <>
      <Card y={170} start={c(0, 0.45)} out={c(1, 0.05)} size={46} border={PUR}>∠APB shows how wide A to B looks</Card>
      <Card y={170} start={c(2, 0.15)} size={50} border={PUR}>somewhere in between</Card>
      <Eq y={300} start={c(2, 0.7)} tex={'OP = \\ ?'} size={64} />
      <Stage>
        <g transform={tr}>
          <Base coord={1} labels={zoom > 0.9 ? 1 : 0} />
          <Wedge p={[X(ex), 760]} fill={0.22 + 0.2 * hi} w={6 + 4 * hi} />
        </g>
        <Seg a={S(0.3, 0)} b={S(8.8, 0)} color={PUR} w={24} o={0.35 * ease(f, c(2, 0.15), 12)} />
        <Eye p={Pe} s={1 / Math.max(zoom, 0.55)} />
        <Lbl p={[Math.max(Pe[0], 145), 815]} text="P" color={PUR} size={52} />
        <Tag p={[xp(40) - 40, 690]} text="tiny" bg={RED} size={48} o={win(f, c(1, 0.4), c(1, 0.56))} />
        <Tag p={[215, 540]} text="tiny" bg={RED} size={48} o={win(f, c(1, 0.84), c(2, 0))} />
      </Stage>
    </>
  );
};

const QCard: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <Card y={125} start={0} size={size}><QText /></Card>
);

const Pause1: SceneComponent = ({ scene }) => {
  const P7 = S(7, 0);
  return (
    <>
      <QCard />
      <Countdown scene={scene} seconds={5} x={1430} y={595} tick={TICK} />
      <Stage>
        <Base />
        <Wedge p={P7} o={0.5} />
        <Eye p={P7} o={0.5} />
        <Lbl p={[P7[0], 812]} text="P" color={PUR} size={52} />
      </Stage>
    </>
  );
};

const Circle1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  // circle parameter t over the lines
  const t = track(f, [
    [0, 1.5], [c(2, 0.45), 1.5], [c(2, 0.62), 0], [c(3, 0), 0], [c(3, 0.12), 1.5], [c(4, 0.05), 1.5], [c(4, 0.55), T0],
  ]);
  const drawn = ease(f, c(0, 0.05), 40);
  const lowO = ease(f, c(0, 0.6), 16);
  // L1 dot sliding with ghost wedges
  const u = track(f, [[c(1, 0.08), 0.05], [c(1, 0.62), 0.95]]);
  const ghosts = [0.2, 0.5, 0.8];
  const dotO = win(f, c(1, 0.05), c(2, 0));
  const Q1 = arcPt(1.5, u);
  const dotP = S(Q1[0], Q1[1]);
  const lw = lowest(t);
  const lwP = S(lw[0], lw[1]);
  const wideO = win(f, c(2, 0.08), c(3, 0)) ;
  const touch = ease(f, c(4, 0.55), 6);
  const touched = f >= c(4, 0.55);
  const c15 = circ(1.5);
  const gapBottom = Y(c15.cy - c15.r);
  return (
    <>
      <Card y={170} start={c(1, 0.3)} out={c(2, 0)} border={PUR} size={50}>same angle on the arc</Card>
      <Card y={170} start={c(2, 0.15)} out={c(2, 0.58)} border={OK} size={50}>shallow: wide angle</Card>
      <Card y={170} start={c(2, 0.64)} out={c(3, 0)} border={RED} size={50}>deep: narrower angle</Card>
      <Card y={170} start={c(3, 0.3)} out={c(4, 0)} border={RED} size={50}>too shallow: misses the axis</Card>
      <Stage>
        <Defs />
        <Base />
        <Circ t={t} draw={drawn} low={lowO} faint={touched ? 0.55 : 0.4} />
        {/* L1: ghosts and the sliding dot */}
        {ghosts.map((g, i) => {
          const gp = arcPt(1.5, g);
          const p = S(gp[0], gp[1]);
          const o = u >= g ? 0.9 * ease(f, c(1, 0.08), 4) * dotO : 0;
          return (
            <g key={i}>
              <Wedge p={p} o={o * 0.45} fill={0} w={4} />
              <Arc v={p} a={A} b={B} r={34} color={AMB} o={o} double w={6} />
            </g>
          );
        })}
        <Wedge p={dotP} o={dotO} />
        <Arc v={dotP} a={A} b={B} r={34} color={AMB} o={dotO} double w={6} />
        <Dot p={dotP} color={PUR} r={14} o={dotO} />
        {/* L2: wedge at the lowest point of the arc */}
        <Wedge p={lwP} o={wideO} />
        <Arc v={lwP} a={A} b={B} r={52} color={AMB} o={wideO} w={9} />
        <Dot p={lwP} color={PUR} r={14} o={wideO} />
        {/* L3: gap */}
        <g opacity={win(f, c(3, 0.3), c(4, 0))}>
          <line x1={X(c15.cx)} y1={gapBottom + 4} x2={X(c15.cx)} y2={756} stroke={RED} strokeWidth={8} strokeDasharray="10 8" />
        </g>
        {/* L4: the touch */}
        <Dot p={P} color={GRN} r={18} o={touch} ring={lin(f, c(4, 0.55), c(4, 0.8))} />
        {touched && <circle cx={P[0]} cy={P[1]} r={30 + 90 * lin(f, c(4, 0.58), c(4, 0.9))} fill="none" stroke={GRN} strokeWidth={6} opacity={1 - lin(f, c(4, 0.58), c(4, 0.9))} />}
        <Lbl p={[P[0] - 6, 815]} text="P" color={GRN} size={56} o={touch} />
      </Stage>
    </>
  );
};

const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const Q = S(8.5, 0);
  const R = S(RQ[0], RQ[1]);
  const Q2 = S(1.5, 0);
  const R2 = S(RQ2[0], RQ2[1]);
  const rightO = win(f, c(0, 0.35), c(3, 0.38));
  const lineO = win(f, c(1, 0.1), c(3, 0.38));
  const triO = win(f, c(2, 0.1), c(3, 0.38));
  const leftO = win(f, c(3, 0.42));
  return (
    <>
      <Eq y={170} start={c(2, 0.4)} size={56} tex={'\\angle ARB = \\angle RQB + \\angle RBQ'} />
      <Eq y={290} start={c(3, 0.1)} size={56} tex={'\\angle AQB < \\angle ARB = \\angle APB'} />
      <Stage>
        <Defs />
        <Base />
        <Circ t={T0} />
        <Dot p={P} color={GRN} r={16} />
        <Lbl p={[P[0], 815]} text="P" color={GRN} size={52} />
        {/* right: Q, line QA, R */}
        <path d={`M ${Q[0]} ${Q[1]} L ${R[0]} ${R[1]} L ${B[0]} ${B[1]} Z`} fill={RED} fillOpacity={0.14 * triO} />
        <Seg a={Q} b={A} color={RED} w={6} o={lineO} />
        <Seg a={R} b={B} color={RED} w={5} o={triO} />
        <Seg a={Q} b={B} color={RED} w={5} o={triO} />
        <Arc v={R} a={A} b={B} r={30} color={AMB} double o={lineO} w={6} />
        <Arc v={P} a={A} b={B} r={34} color={AMB} double o={lineO} w={6} />
        <Arc v={Q} a={A} b={B} r={70} color={RED} o={triO} />
        <Arc v={B} a={R} b={Q} r={64} color={RED} o={triO} />
        <Dot p={Q} color={RED} r={16} o={rightO} ring={lin(f, c(0, 0.35), c(0, 0.6))} />
        <Lbl p={[Q[0], 812]} text="Q" color={RED} size={52} o={rightO} />
        <Dot p={R} color={RED} r={14} o={lineO * ease(f, c(1, 0.4), 6)} ring={lin(f, c(1, 0.4), c(1, 0.65))} />
        <Lbl p={[R[0] + 44, R[1] - 52]} text="R" color={RED} size={52} o={lineO * ease(f, c(1, 0.4), 6)} />
        {/* left mirror */}
        <path d={`M ${Q2[0]} ${Q2[1]} L ${R2[0]} ${R2[1]} L ${A[0]} ${A[1]} Z`} fill={RED} fillOpacity={0.14 * leftO} />
        <Seg a={Q2} b={B} color={RED} w={6} o={leftO} />
        <Seg a={Q2} b={A} color={RED} w={5} o={leftO} />
        <Seg a={R2} b={A} color={RED} w={5} o={leftO} />
        <Arc v={R2} a={A} b={B} r={26} color={AMB} double o={leftO} w={6} />
        <Arc v={Q2} a={A} b={B} r={70} color={RED} o={leftO} />
        <Dot p={Q2} color={RED} r={16} o={leftO} />
        <Lbl p={[Q2[0], 812]} text="Q′" color={RED} size={52} o={leftO} />
        <Dot p={R2} color={RED} r={12} o={leftO} />
        <Lbl p={[R2[0] + 58, R2[1] + 2]} text="R′" color={RED} size={48} o={leftO} />
        {/* check by P */}
        <g opacity={ease(f, c(3, 0.82), 10)} transform={`translate(${P[0] + 56} ${P[1] + 28})`}>
          <path d="M 0 22 L 22 46 L 62 -6" stroke={OK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      </Stage>
    </>
  );
};

const triPath = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;

/** The two similar triangles pulled out of the figure, base line at y: small OPA (scaled by k) and big OBP.
 *  arcO = second matching angle, h1 = highlight OP with OB, h2 = highlight OA with OP. */
const Copies: React.FC<{ y: number; k?: number; o?: number; arcO?: number; h1?: number; h2?: number }> = ({ y, k = 2, o = 1, arcO = 1, h1 = 0, h2 = 0 }) => {
  const loc = (ox: number, s: number) => (p: [number, number]): Pt => [ox + s * p[0], y - s * p[1]];
  const cp1 = ([[0, 0], [2 * S5, 0], [2, 1]] as [number, number][]).map(loc(1010, 40 * k));
  const cp2 = ([[0, 0], [4 * S5, 0], [4, 2]] as [number, number][]).map(loc(1490, 40));
  return (
    <g opacity={o}>
      <path d={triPath(cp1)} fill={PUR} fillOpacity={0.2} stroke={PUR} strokeWidth={6} strokeLinejoin="round" />
      <path d={triPath(cp2)} fill="none" stroke={GRN} strokeWidth={7} strokeLinejoin="round" />
      <Seg a={cp1[0]} b={cp1[1]} color={BLU} w={15} o={h1} />
      <Seg a={cp2[0]} b={cp2[1]} color={BLU} w={15} o={h1} />
      <Seg a={cp1[0]} b={cp1[2]} color={AMB} w={15} o={h2} />
      <Seg a={cp2[0]} b={cp2[2]} color={AMB} w={15} o={h2} />
      <Lbl p={[cp1[0][0] - 28, cp1[0][1] + 30]} text="O" size={48} />
      <Lbl p={[cp1[1][0] + 8, cp1[1][1] + 38]} text="P" size={48} />
      <Lbl p={[cp1[2][0] - 8, cp1[2][1] - 44]} text="A" size={48} />
      <Lbl p={[cp2[0][0] - 24, cp2[0][1] + 30]} text="O" size={48} />
      <Lbl p={[cp2[1][0] + 8, cp2[1][1] + 38]} text="B" size={48} />
      <Lbl p={[cp2[2][0] - 8, cp2[2][1] - 44]} text="P" size={48} />
      <Arc v={cp1[0]} a={cp1[1]} b={cp1[2]} r={46} color={AMB} o={1 - h1} />
      <Arc v={cp2[0]} a={cp2[1]} b={cp2[2]} r={46} color={AMB} o={1 - h1} />
      <Arc v={cp1[1]} a={cp1[0]} b={cp1[2]} r={46} color={AMB} o={arcO * (1 - h1)} />
      <Arc v={cp2[1]} a={cp2[0]} b={cp2[2]} r={46} color={AMB} o={arcO * (1 - h1)} />
    </g>
  );
};

const Similar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const k = 1 + ease(f, c(2, 0.78), 18); // small copy scales 1 -> 2
  const o1 = ease(f, c(2, 0.3), 12);
  const arcO = ease(f, c(6, 0) + 20, 10);
  return (
    <>
      <Eq y={105} start={c(1, 0.3)} size={56} tex={'(8, 4) = 4 \\cdot (2, 1)'} />
      {/* panel rows */}
      <Eq y={430} start={c(4, 0.55)} size={52} tex={'\\angle ADP + \\angle APD = 90^\\circ'} />
      <Eq y={508} start={c(5, 0.55)} size={52} tex={'\\angle OPA + \\angle APD = 90^\\circ'} />
      <Eq y={586} start={c(5, 0.85)} size={52} tex={'\\angle OPA = \\angle ADP'} color={AMB} />
      <Eq y={664} start={c(6, 0.5)} size={52} tex={'\\angle ADP = \\angle PBA'} />
      <Eq y={742} start={c(6, 0.8)} size={52} tex={'\\angle OPA = \\angle PBA'} color={AMB} />
      <Stage>
        <Defs />
        <Base coord={f < c(3, 0) ? 1 : 0} />
        <Circ t={T0} faint={0.5} low={0.5} lw={9} />
        <Seg a={O} b={A} color={C.ink} w={7} dash="4 12" o={ease(f, c(0, 0.45), 20)} />
        <Seg a={A} b={B} color={C.ink} w={7} o={1} />
        <Dot p={P} color={GRN} r={15} />
        <Lbl p={[P[0], 812]} text="P" color={GRN} size={52} />
        {/* L1 triangles */}
        <path d={triPath([O, P, A])} fill={PUR} fillOpacity={0.2 * o1} stroke={PUR} strokeWidth={6} strokeOpacity={o1} strokeLinejoin="round" />
        <path d={triPath([O, B, P])} fill="none" stroke={GRN} strokeWidth={7} strokeOpacity={o1} strokeLinejoin="round" strokeDasharray="22 14" />
        <Arc v={O} a={P} b={A} r={92} color={AMB} o={o1} />
        {/* L2: diameter */}
        <Seg a={P} b={DD} color={GREY} w={8} dash="16 11" o={ease(f, c(3, 0.2), 20)} />
        <Dot p={DD} color={GREY} r={13} o={ease(f, c(3, 0.5), 8)} />
        <Lbl p={[DD[0] + 44, DD[1] + 6]} text="D" color={GREY} size={52} o={ease(f, c(3, 0.5), 8)} />
        {/* L3: right angle at A */}
        <Seg a={A} b={P} color={GREY} w={6} o={ease(f, c(4, 0.15), 10)} />
        <Seg a={A} b={DD} color={GREY} w={6} o={ease(f, c(4, 0.15), 10)} />
        <RA v={A} a={P} b={DD} s={28} o={ease(f, c(4, 0.3), 10)} />
        {/* L4: right angle at P */}
        <RA v={P} a={O} b={DD} s={30} o={ease(f, c(5, 0.3), 10)} />
        <Arc v={P} a={O} b={A} r={66} color={AMB} o={ease(f, c(5, 0.85), 10)} />
        {/* L5: chord PA, sight lines from D and B */}
        <Seg a={P} b={A} color={AMB} w={11} o={win(f, c(6, 0.05))} />
        <Seg a={B} b={P} color={BLU} w={6} o={ease(f, c(6, 0.12), 10)} />
        <Arc v={DD} a={A} b={P} r={64} color={AMB} o={ease(f, c(6, 0.3), 10)} />
        <Arc v={B} a={P} b={A} r={80} color={AMB} o={ease(f, c(6, 0.55), 10)} />
        {/* copies in the panel */}
        <Copies y={345} k={k} o={o1} arcO={arcO} />
      </Stage>
    </>
  );
};

const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const legs = ease(f, c(2, 0.3), 14) * (1 - ease(f, c(3, 0.2), 10));
  const steps = [0, 1, 2, 3].map((i) => ease(f, c(3, 0.25 + 0.17 * i), 8));
  const stepC = [AMB, BLU, AMB, BLU];
  const bar = ease(f, c(5, 0.15), 16);
  return (
    <>
      <Eq y={105} start={c(0, 0.5)} tex={`\\dfrac{${col(BLU, 'OP')}}{${col(AMB, 'OA')}} = \\dfrac{${col(BLU, 'OB')}}{${col(AMB, 'OP')}}`} />
      <Eq y={268} start={c(1, 0.5)} tex={'OP^2 = OA \\cdot OB'} />
      <Eq y={358} start={c(2, 0.5)} tex={'OA = \\sqrt{2^2 + 1^2} = \\sqrt5'} />
      <Eq y={448} start={c(3, 0.55)} tex={'OB = 4\\sqrt5'} />
      <Eq y={538} start={c(4, 0.55)} tex={'\\sqrt5 \\cdot 4\\sqrt5 = 4 \\cdot 5 = 20'} />
      <Eq y={628} start={c(5, 0.2)} tex={'OP = \\sqrt{20} = 2\\sqrt5'} />
      {f >= c(5, 0.55) && (
        <div style={{ position: 'absolute', left: PX0, top: 722, transform: `scale(${pop(f, c(5, 0.55))})`, transformOrigin: 'left center', background: OK, color: '#fff', borderRadius: 999, padding: '4px 46px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          A &nbsp;2√5
        </div>
      )}
      <Chime start={c(5, 1)} />
      <Stage>
        <Defs />
        <Base />
        <Circ t={T0} faint={0.5} low={0.5} lw={9} />
        <Seg a={O} b={A} color={C.ink} w={7} dash="4 12" />
        <Dot p={P} color={GRN} r={18} />
        <Lbl p={[P[0], 812]} text="P" color={GRN} size={52} />
        {/* L0-1: which sides match */}
        <Copies y={600} o={1 - ease(f, c(2, 0) - 10, 10)} h1={ease(f, c(0, 0.55), 10)} h2={ease(f, c(0, 0.68), 10)} />
        {/* L2: legs */}
        <Seg a={O} b={S(2, 0)} color={PUR} w={9} o={legs} />
        <Seg a={S(2, 0)} b={A} color={PUR} w={9} o={legs} />
        <Seg a={O} b={A} color={AMB} w={9} o={legs} dash="4 12" />
        <Lbl p={[X(1), 806]} text="2" color={PUR} size={52} o={legs} />
        <Lbl p={[X(2) + 36, Y(0.5)]} text="1" color={PUR} size={52} o={legs} />
        {/* L3: four copies of OA along OB */}
        {steps.map((s, i) => (
          <g key={i}>
            <Seg a={S(2 * i, i)} b={lerp(S(2 * i, i), S(2 * i + 2, i + 1), s)} color={stepC[i]} w={15} o={s > 0 ? 1 : 0} cap="butt" />
            <Lbl p={add(S(2 * i + 1, i + 0.5), [-34, -30])} text={String(i + 1)} color={stepC[i]} size={50} o={s} />
          </g>
        ))}
        <Tag p={[640, 300]} text="4 × OA" bg={BLU} size={52} o={steps[3]} />
        {/* L5 */}
        <Seg a={O} b={P} color={GRN} w={16} o={bar} cap="butt" />
        <Lbl p={[300, 812]} text="2√5" color={GRN} size={50} o={bar} />
      </Stage>
    </>
  );
};

const Setup2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={170} start={c(0, 0.3)} out={c(1, 0)} border={GRN} size={50}>circle + coordinates</Card>
      <Eq y={130} start={c(1, 0.45)} size={52} tex={'P = (t, 0), \\quad C = (t, r)'} />
      <Eq y={235} start={c(2, 0.55)} size={52} tex={'(t-2)^2 + (r-1)^2 = r^2'} />
      <Eq y={335} start={c(3, 0.2)} size={50} tex={'(t-2)^2 + \\cancel{r^2} - 2r + 1 = \\cancel{r^2}'} />
      <Eq y={435} start={c(3, 0.65)} size={52} tex={'(t-2)^2 + 1 = 2r'} color={GRN} />
      <Eq y={545} start={c(4, 0.3)} size={52} tex={'(t-8)^2 + (r-4)^2 = r^2'} />
      <Eq y={645} start={c(4, 0.7)} size={52} tex={'(t-8)^2 + 16 = 8r'} color={BLU} />
      <Stage>
        <Defs />
        <Base />
        <Circ t={T0} draw={ease(f, 6, 30)} />
        <Seg a={P} b={CC} color={GRN} w={8} o={ease(f, c(1, 0.35), 12)} />
        <Seg a={CC} b={A} color={GRN} w={8} o={ease(f, c(2, 0.3), 12)} />
        <Seg a={CC} b={B} color={BLU} w={8} o={ease(f, c(4, 0.12), 12)} />
        <Dot p={P} color={GRN} r={15} o={ease(f, c(1, 0.2), 8)} />
        <Dot p={CC} color={GRN} r={14} o={ease(f, c(1, 0.35), 8)} />
        <Lbl p={[P[0], 812]} text="P" color={GRN} size={52} o={ease(f, c(1, 0.2), 8)} />
        <Lbl p={[CC[0] + 34, CC[1] + 46]} text="C" color={GRN} size={52} o={ease(f, c(1, 0.35), 8)} />
        <Lbl p={[P[0] - 34, 610]} text="r" color={GRN} size={52} o={ease(f, c(1, 0.5), 8)} />
        <Lbl p={add(mid(CC, A), [-22, -34])} text="r" color={GRN} size={52} o={ease(f, c(2, 0.45), 8)} />
        <Lbl p={add(mid(CC, B), [0, -34])} text="r" color={BLU} size={52} o={ease(f, c(4, 0.25), 8)} />
      </Stage>
    </>
  );
};

const Finish2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq y={105} start={c(0, 0.15)} size={52} tex={'8r = 4 \\cdot 2r'} />
      <Eq y={190} start={c(0, 0.6)} size={52} tex={'4\\left[(t-2)^2 + 1\\right] = (t-8)^2 + 16'} />
      <Eq y={275} start={c(1, 0.5)} size={52} out={c(2, 0.1)} tex={'4t^2 - 16t + 20 = t^2 - 16t + 80'} />
      <Eq y={275} start={c(2, 0.1)} size={52} tex={'4t^2 \\cancel{- 16t} + 20 = t^2 \\cancel{- 16t} + 80'} />
      <Eq y={360} start={c(2, 0.6)} size={56} tex={'3t^2 = 60'} />
      <Eq y={445} start={c(3, 0.3)} size={56} tex={'t^2 = 20'} />
      <Eq y={530} start={c(3, 0.6)} size={56} tex={'t = 2\\sqrt5'} color={GRN} />
      <Chip x={1350} y={540} start={c(3, 0.7)} color={PUR} size={44}>t &gt; 0</Chip>
      <Chime start={c(3, 0.88)} />
      <Card y={640} start={c(4, 0.15)} size={40} border={BLU}>AB misses a handy point on the axis → use equations</Card>
      <Stage>
        <Defs />
        <Base />
        <Circ t={T0} />
        <Dot p={P} color={GRN} r={15} />
        <Lbl p={[P[0], 812]} text="P" color={GRN} size={52} />
        <Seg a={P} b={CC} color={GRN} w={8} />
        <Dot p={CC} color={GRN} r={13} />
        <Seg a={CC} b={A} color={GRN} w={6} />
        <Seg a={CC} b={B} color={BLU} w={6} />
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sp = (x: number): Pt => S(x, 0);
  const Q5 = sp(5), M5 = S(5, 2.5);
  const Qc = sp(5 * S5 / 2), Qd = sp(6.25);
  const L = (n: number) => c(n, 0);
  // choice cards
  const pick = (letter: string, val: string, start: number, out?: number) => (
    <Card y={125} w={560} start={start} out={out} border={RED} size={64}>
      <span style={{ background: RED, color: '#fff', borderRadius: 14, padding: '0 18px', marginRight: 22 }}>{letter}</span>
      {val}
    </Card>
  );
  // L5: OB swinging down onto the axis
  const phi = track(f, [[c(5, 0.35), Math.atan2(4, 8)], [c(5, 0.75), 0]]);
  const obLen = 4 * S5 * U;
  const Eend: Pt = [O[0] + obLen * Math.cos(phi), O[1] - obLen * Math.sin(phi)];
  const swingO = ease(f, c(5, 0.3), 8);
  // level inset
  const iy = 380, ix = 1300, ie = 520;
  const iA: Pt = [ix - 190, iy], iB: Pt = [ix + 190, iy], iE: Pt = [ix, ie];
  const insetO = win(f, c(0, 0.45), c(1, 0));
  return (
    <>
      {pick('B', '5', c(0, 0.1), c(3, 0))}
      {pick('C', '5√5/2', c(3, 0.05), c(4, 0))}
      {pick('D', '25/4', c(4, 0.05), c(5, 0))}
      {pick('E', '4√5', c(5, 0.05))}
      <Card y={280} start={c(1, 0.45)} out={c(3, 0)} border={AMB} size={48}>here: a little to the left</Card>
      <Chip x={PX0} y={400} start={c(2, 0.45)} out={c(3, 0)} color={RED} size={56}>at 5: ≈ 108°</Chip>
      <Chip x={PX0} y={510} start={c(2, 0.7)} out={c(3, 0)} color={OK} size={56}>at P: ≈ 109°</Chip>
      {/* C */}
      <Eq y={280} start={c(3, 0.3)} size={56} out={c(4, 0)} tex={'\\dfrac{\\sqrt5 + 4\\sqrt5}{2} = \\dfrac{5\\sqrt5}{2}'} />
      <Chip x={1580} y={328} start={c(3, 0.45)} color={RED} size={46} out={c(4, 0)}>average ✗</Chip>
      <Eq y={480} start={c(3, 0.7)} size={56} out={c(4, 0)} color={GRN} tex={'\\sqrt{\\sqrt5 \\cdot 4\\sqrt5} = 2\\sqrt5'} />
      {/* D */}
      <Eq y={280} start={c(4, 0.35)} size={60} out={c(5, 0)} tex={'\\left(\\tfrac{25}{4},\\, 0\\right)'} />
      <Chip x={PX0} y={420} start={c(4, 0.6)} color={RED} size={46} out={c(5, 0)}>same distance ≠ widest angle</Chip>
      {/* E */}
      <Eq y={280} start={c(5, 0.3)} size={60} tex={'OB = 4\\sqrt5'} />
      <Eq y={400} start={c(5, 0.7)} size={60} tex={'\\sqrt{OA \\cdot OB}'} color={GRN} />
      <Stage>
        <Defs />
        <Base />
        <Dot p={P} color={GRN} r={17} />
        <Lbl p={[P[0] - 10, 812]} text="P" color={GRN} size={52} />
        <Wedge p={P} o={0.12} fill={0.1} w={4} color={GRN} />
        {/* L0 spot at the middle */}
        <Dot p={Q5} color={RED} r={16} o={win(f, c(0, 0.15), c(3, 0))} />
        <Lbl p={[Q5[0] + 28, 812]} text="5" color={RED} size={52} o={win(f, c(0, 0.15), c(3, 0))} />
        <Seg a={Q5} b={M5} color={RED} w={6} dash="12 9" o={win(f, c(0, 0.2), c(1, 0.4))} />
        <Dot p={M5} color={RED} r={11} o={win(f, c(0, 0.3), c(1, 0.4))} />
        {/* inset: a level segment */}
        <g opacity={insetO}>
          <rect x={ix - 270} y={iy - 70} width={540} height={290} rx={28} fill={C.card} stroke={C.line} strokeWidth={5} />
          <Seg a={iA} b={iB} color={C.ink} w={11} />
          <Wedge p={iE} a={iA} b={iB} fill={0.2} />
          <Eye p={iE} s={0.9} />
          <Dot p={iA} r={13} />
          <Dot p={iB} r={13} />
        </g>
        <Tag p={[1300, 600]} text="level: the middle works" bg={BLU} size={44} o={insetO} />
        {/* L1 arrow */}
        <g opacity={win(f, c(1, 0.3), c(3, 0))}>
          <line x1={Q5[0] - 4} y1={812} x2={P[0] + 22} y2={812} stroke={AMB} strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${P[0] + 6} 812 L ${P[0] + 30} 797 L ${P[0] + 30} 827 Z`} fill={AMB} />
        </g>
        {/* L2 both wedges */}
        <Wedge p={Q5} o={win(f, c(2, 0.3), c(3, 0))} fill={0.08} w={5} color={RED} />
        <Wedge p={P} o={win(f, c(2, 0.5), c(3, 0))} fill={0.08} w={5} color={OK} />
        {/* C */}
        <Dot p={Qc} color={RED} r={16} o={win(f, c(3, 0.1), c(4, 0))} />
        <Lbl p={[Qc[0] + 50, 812]} text="5√5/2" color={RED} size={52} o={win(f, c(3, 0.1), c(4, 0))} />
        {/* D */}
        <g opacity={win(f, c(4, 0.08), c(5, 0))}>
          <Seg a={Qd} b={A} color={RED} w={6} />
          <Seg a={Qd} b={B} color={RED} w={6} />
          {[0.45, 0.55].map((s, i) => {
            const m = lerp(Qd, A, s);
            const d = unit(sub(A, Qd));
            return <Seg key={i} a={add(m, mul([-d[1], d[0]], 16))} b={add(m, mul([d[1], -d[0]], 16))} color={RED} w={6} />;
          })}
          {[0.45, 0.55].map((s, i) => {
            const m = lerp(Qd, B, s);
            const d = unit(sub(B, Qd));
            return <Seg key={i} a={add(m, mul([-d[1], d[0]], 16))} b={add(m, mul([d[1], -d[0]], 16))} color={RED} w={6} />;
          })}
          <Dot p={Qd} color={RED} r={16} />
          <Lbl p={[Qd[0] + 34, 812]} text="25/4" color={RED} size={52} />
        </g>
        {/* E */}
        <Seg a={O} b={Eend} color={RED} w={10} o={swingO * ease(f, c(5, 0.3), 8)} />
        <Dot p={Eend} color={RED} r={16} o={ease(f, c(5, 0.78), 6)} />
        <Lbl p={[Eend[0] - 4, 812]} text="4√5" color={RED} size={52} o={ease(f, c(5, 0.78), 6)} />
      </Stage>
    </>
  );
};

// ---------- variant ----------
const WALL = 330, EYEY = 655, UF = 56;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const yb = EYEY - 4 * UF, yt = EYEY - 9 * UF;
  const PXe = 1150;
  const eye: Pt = [PXe, EYEY];
  const pb: Pt = [WALL + 50, yb], pt: Pt = [WALL + 50, yt];
  const o1 = ease(f, c(1, 0.12), 12);
  return (
    <>
      <VariantFig f={f} c={c} />
      <Stage>
        <Wedge p={eye} a={pt} b={pb} o={o1} />
        <Arc v={eye} a={pt} b={pb} r={70} color={PUR} o={o1} />
        <Lbl p={[PXe - 160, EYEY - 130]} text="largest angle" color={PUR} size={50} o={o1} />
        {/* person */}
        <g opacity={o1}>
          <circle cx={PXe} cy={EYEY} r={26} fill="#fff" stroke={C.ink} strokeWidth={7} />
          <circle cx={PXe - 8} cy={EYEY - 2} r={7} fill={PUR} />
          <line x1={PXe} y1={EYEY + 26} x2={PXe} y2={715} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
          <line x1={PXe} y1={715} x2={PXe - 16} y2={745} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
          <line x1={PXe} y1={715} x2={PXe + 16} y2={745} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        </g>
        {/* floor bar with a broken end */}
        <g opacity={o1}>
          <polyline points={`${WALL},${800} ${PXe - 80},${800} ${PXe - 66},${784} ${PXe - 46},${816} ${PXe - 26},${784} ${PXe - 6},${816}`} fill="none" stroke={BLU} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <Lbl p={[PXe + 70, 800]} text="? ft" color={BLU} size={60} />
        </g>
      </Stage>
    </>
  );
};

/** Side view: wall, poster, eye-level line, the 4 ft / 9 ft marks. */
const VariantFig: React.FC<{ f: number; c: (i: number, t?: number) => number }> = ({ f, c }) => {
  const yb = EYEY - 4 * UF, yt = EYEY - 9 * UF;
  const o0 = ease(f, 4, 14);
  return (
    <Stage>
      <g opacity={o0}>
        <rect x={WALL - 30} y={120} width={30} height={625} fill="#c9cdd8" />
        <rect x={WALL} y={yt} width={50} height={yb - yt} fill={PUR} fillOpacity={0.25} stroke={PUR} strokeWidth={7} strokeLinejoin="round" />
        <line x1={WALL - 30} y1={EYEY} x2={1700} y2={EYEY} stroke={GREY} strokeWidth={6} strokeDasharray="16 12" />
        <line x1={WALL - 30} y1={745} x2={1700} y2={745} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <Lbl p={[1290, EYEY - 38]} text="eye level" color={GREY} size={48} />
      </g>
      {/* 4 ft and 9 ft, both from eye level */}
      <g opacity={ease(f, c(0, 0.45), 12)}>
        <line x1={500} y1={EYEY} x2={500} y2={yb} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
        <line x1={WALL + 50} y1={yb} x2={510} y2={yb} stroke={AMB} strokeWidth={4} strokeDasharray="8 8" />
        <Lbl p={[435, (EYEY + yb) / 2 + 20]} text="4 ft" color={AMB} size={56} />
      </g>
      <g opacity={ease(f, c(0, 0.75), 12)}>
        <line x1={700} y1={EYEY} x2={700} y2={yt} stroke={BLU} strokeWidth={8} strokeLinecap="round" />
        <line x1={WALL + 50} y1={yt} x2={710} y2={yt} stroke={BLU} strokeWidth={4} strokeDasharray="8 8" />
        <Lbl p={[630, (EYEY + yt) / 2]} text="9 ft" color={BLU} size={56} />
      </g>
    </Stage>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PXe = 1150;
  const eye: Pt = [PXe, EYEY];
  const yb = EYEY - 4 * UF, yt = EYEY - 9 * UF;
  return (
    <>
      <VariantFig f={f + 400} c={() => 0} />
      <Countdown scene={scene} seconds={5} x={1560} y={360} tick={TICK} />
      <Stage>
        <Lbl p={[1030, 180]} text="Largest angle:" color={PUR} size={50} />
        <Lbl p={[1030, 245]} text="how far from the wall?" color={BLU} size={50} />
        <Wedge p={eye} a={[WALL + 50, yt]} b={[WALL + 50, yb]} />
        <circle cx={PXe} cy={EYEY} r={26} fill="#fff" stroke={C.ink} strokeWidth={7} />
        <circle cx={PXe - 8} cy={EYEY - 2} r={7} fill={PUR} />
        <line x1={PXe} y1={EYEY + 26} x2={PXe} y2={715} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <line x1={PXe} y1={715} x2={PXe - 16} y2={745} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <line x1={PXe} y1={715} x2={PXe + 16} y2={745} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <polyline points={`${WALL},${800} ${PXe - 80},${800} ${PXe - 66},${784} ${PXe - 46},${816} ${PXe - 26},${784} ${PXe - 6},${816}`} fill="none" stroke={BLU} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <Lbl p={[PXe + 70, 800]} text="? ft" color={BLU} size={60} />
      </Stage>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const V = 40, WX = 240, EY = 700;
  const vo: Pt = [WX, EY], va: Pt = [WX, EY - 4 * V], vb: Pt = [WX, EY - 9 * V];
  const vp: Pt = [WX + 6 * V, EY];
  const cc: Pt = [WX + 6 * V, EY - 6.5 * V];
  const R = 6.5 * V;
  const wall = 1 - ease(f, 8, 20);
  return (
    <>
      <Eq y={150} start={c(1, 0.2)} tex={'OA = 4'} color={AMB} size={60} />
      <Eq y={150} x={1300} start={c(1, 0.65)} tex={'OB = 9'} color={BLU} size={60} />
      <Eq y={270} start={c(2, 0.4)} tex={'OP^2 = 4 \\cdot 9 = 36'} />
      <Eq y={390} start={c(3, 0.35)} tex={'OP = 6'} color={GRN} />
      <Chip x={1270} y={398} start={c(3, 0.45)} color={OK} size={52}>6 ft</Chip>
      <Chime start={c(3, 1)} />
      <Stage>
        <rect x={WX - 30 * wall - 3} y={110} width={30 * wall + 6} height={715} fill="#c9cdd8" opacity={wall} />
        <rect x={WX} y={vb[1]} width={50 * wall} height={va[1] - vb[1]} fill={PUR} fillOpacity={0.25 * wall} />
        <line x1={WX} y1={110} x2={WX} y2={760} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={1 - wall} />
        <line x1={WX} y1={EY} x2={930} y2={EY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <Seg a={vo} b={va} color={AMB} w={14} o={ease(f, c(1, 0.2), 12)} cap="butt" />
        {/* OB = 9 is the whole span from O, so it gets its own bar beside the wall */}
        <g opacity={ease(f, c(1, 0.65), 12)}>
          <Seg a={[WX - 120, EY]} b={[WX - 120, vb[1]]} color={BLU} w={12} />
          <Seg a={[WX - 138, EY]} b={[WX - 102, EY]} color={BLU} w={8} />
          <Seg a={[WX - 138, vb[1]]} b={[WX - 102, vb[1]]} color={BLU} w={8} />
        </g>
        <Dot p={vo} r={15} o={ease(f, c(0, 0.5), 8)} />
        <Dot p={va} r={15} o={ease(f, c(0, 0.6), 8)} />
        <Dot p={vb} r={15} o={ease(f, c(0, 0.7), 8)} />
        <Lbl p={[WX - 50, vo[1]]} text="O" size={52} o={ease(f, c(0, 0.5), 8)} />
        <Lbl p={[WX - 50, va[1]]} text="A" size={52} o={ease(f, c(0, 0.6), 8)} />
        <Lbl p={[WX - 50, vb[1]]} text="B" size={52} o={ease(f, c(0, 0.7), 8)} />
        <Lbl p={[WX - 50, (vo[1] + va[1]) / 2]} text="4" color={AMB} size={52} o={ease(f, c(1, 0.3), 8)} />
        <Lbl p={[WX - 165, (vo[1] + vb[1]) / 2]} text="9" color={BLU} size={52} o={ease(f, c(1, 0.75), 8)} />
        {/* L3: the circle through A and B touching eye level at P */}
        <circle cx={cc[0]} cy={cc[1]} r={R} fill="none" stroke={GRN} strokeWidth={9} opacity={0.9 * ease(f, c(3, 0.2), 18)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, c(3, 0.2), 30)} transform={`rotate(-90 ${cc[0]} ${cc[1]})`} />
        <Seg a={vo} b={vp} color={GRN} w={14} o={ease(f, c(3, 0.3), 14)} cap="butt" />
        <Eye p={vp} s={1.1} o={ease(f, c(3, 0.55), 10)} />
        <Lbl p={[vp[0], 785]} text="P" color={GRN} size={52} o={ease(f, c(3, 0.55), 10)} />
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const on = ease(f, c(1, 0.1), 12);
  return (
    <>
      <Eq y={300} start={c(1, 0.15)} size={64} tex={`${col(GRN, 'OP')} = \\sqrt{${col(AMB, 'OA')} \\cdot ${col(BLU, 'OB')}}`} />
      <Stage>
        <Defs />
        <Base />
        <Circ t={T0} draw={ease(f, 4, 40)} />
        <Wedge p={P} o={ease(f, c(0, 0.5), 14)} />
        <Dot p={P} color={GRN} r={16} />
        <Lbl p={[P[0], 812]} text="P" color={GRN} size={52} />
        <Seg a={O} b={A} color={AMB} w={14} o={on} cap="butt" />
        <Seg a={O} b={P} color={GRN} w={14} o={on} cap="butt" />
        <path d={`M ${O[0]} ${O[1]} L ${B[0]} ${B[1]}`} stroke={BLU} strokeWidth={6} strokeDasharray="14 10" opacity={on} fill="none" transform="translate(0 -22) " />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-circle': Circle1,
  'sol1-why': Why,
  'sol1-similar': Similar,
  'sol1-answer': AnswerScene,
  'sol2-setup': Setup2,
  'sol2-finish': Finish2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Best / View?", AB with one eye at x = 7 and its wedge. No circle, no answer.
export const Thumb: React.FC = () => {
  const e = S(7, 0);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Best', <span style={{ color: RED }}>View?</span>]}>
      <svg viewBox="40 330 900 560" style={{ width: '100%', height: '100%' }}>
        <line x1={60} y1={760} x2={900} y2={760} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <path d="M 930 760 L 890 738 L 890 782 Z" fill={C.ink} />
        <line x1={110} y1={800} x2={110} y2={400} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <Wedge p={e} w={11} fill={0.25} />
        <Seg a={A} b={B} color={C.ink} w={20} />
        <Dot p={A} r={26} />
        <Dot p={B} r={26} />
        <Eye p={e} s={2.2} />
        <Lbl p={[e[0] + 118, 830]} text="?" color={RED} size={120} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
