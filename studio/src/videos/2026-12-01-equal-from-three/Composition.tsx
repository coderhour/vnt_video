import { useCurrentFrame } from 'remotion';
import { staticFile } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-equal-from-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TEAL = '#0ea5a5';
const ORANGE = '#f08a1c';
const GREY = '#9aa1b0';
const D2R = Math.PI / 180;
const R3 = Math.sqrt(3);
const PX = 1040; // right panel left edge

// ---------- camera: maths coordinates (y up, equal scale) -> pixels ----------
// z = 0: zoom view (70 px/unit, origin (290, 780)); z = 1: wide view (18 px/unit, origin (458, 804)).
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
type PF = (p: Pt) => Pt;
const mkP = (z: number): PF => {
  const s = lerp(70, 18, z);
  const ox = lerp(290, 458, z);
  const oy = lerp(780, 804, z);
  return (p) => [ox + p[0] * s, oy - p[1] * s];
};
const zoomZ = (f: number, start: number, dur = 45) => ease(f, start, dur);

// ---------- drawing primitives (all take the camera P) ----------
const Seg: React.FC<{ P: PF; a: Pt; b: Pt; color: string; w?: number; p?: number; op?: number; dash?: string }> = ({ P, a, b, color, w = 7, p = 1, op = 1, dash }) => {
  if (p <= 0 || op <= 0) return null;
  const [x1, y1] = P(a);
  const [x2, y2] = P(b);
  return <line x1={x1} y1={y1} x2={lerp(x1, x2, p)} y2={lerp(y1, y2, p)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

/** Both halves of the line through the origin with angle `deg`, drawn outward by progress p. */
const OLine: React.FC<{ P: PF; deg: number; color: string; w?: number; p?: number; op?: number; dash?: string }> = ({ P, deg, color, w = 7, p = 1, op = 1, dash }) => {
  const c = Math.cos(deg * D2R);
  const s = Math.sin(deg * D2R);
  return (
    <>
      <Seg P={P} a={[0, 0]} b={[45 * c, 45 * s]} color={color} w={w} p={p} op={op} dash={dash} />
      <Seg P={P} a={[0, 0]} b={[-45 * c, -45 * s]} color={color} w={w} p={p} op={op} dash={dash} />
    </>
  );
};

const Dot: React.FC<{ P: PF; at: Pt; color: string; r?: number; s?: number }> = ({ P, at: q, color, r = 13, s = 1 }) => {
  if (s <= 0) return null;
  const [x, y] = P(q);
  return <circle cx={x} cy={y} r={r * s} fill={color} stroke="#fff" strokeWidth={4} />;
};

const Lab: React.FC<{ x: number; y: number; t: string; color?: string; anchor?: 'start' | 'end' | 'middle'; size?: number; op?: number }> = ({ x, y, t, color = C.ink, anchor = 'middle', size = 48, op = 1 }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );

/** Label at a maths point, offset in px. */
const MLab: React.FC<{ P: PF; at: Pt; dx?: number; dy?: number; t: string; color?: string; anchor?: 'start' | 'end' | 'middle'; size?: number; op?: number }> = ({ P, at: q, dx = 0, dy = 0, t, color, anchor, size, op }) => {
  const [x, y] = P(q);
  return <Lab x={x + dx} y={y + dy} t={t} color={color} anchor={anchor} size={size} op={op} />;
};

/** Short tick across a segment (equal-length mark) at fraction t. */
const Tk: React.FC<{ P: PF; a: Pt; b: Pt; t?: number; color: string; op?: number }> = ({ P, a, b, t = 0.5, color, op = 1 }) => {
  if (op <= 0) return null;
  const [x1, y1] = P(a);
  const [x2, y2] = P(b);
  const mx = lerp(x1, x2, t);
  const my = lerp(y1, y2, t);
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = (-(y2 - y1) / len) * 16;
  const ny = ((x2 - x1) / len) * 16;
  return <line x1={mx - nx} y1={my - ny} x2={mx + nx} y2={my + ny} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={op} />;
};

/** Angle arc at the maths point o, radius r px, from a1 to a2 degrees (maths, counter-clockwise), drawn by progress p. */
const Arc: React.FC<{ P: PF; o: Pt; r: number; a1: number; a2: number; color: string; p?: number; op?: number; w?: number }> = ({ P, o, r, a1, a2, color, p = 1, op = 1, w = 7 }) => {
  if (p <= 0 || op <= 0) return null;
  const [cx, cy] = P(o);
  const e = a1 + (a2 - a1) * p;
  const pt = (a: number) => `${cx + r * Math.cos(a * D2R)} ${cy - r * Math.sin(a * D2R)}`;
  return <path d={`M ${pt(a1)} A ${r} ${r} 0 ${e - a1 > 180 ? 1 : 0} 0 ${pt(e)}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" opacity={op} />;
};

/** Right-angle square at maths point o between unit directions u and v (maths). */
const Ra: React.FC<{ P: PF; o: Pt; u: Pt; v: Pt; size?: number; color?: string; op?: number }> = ({ P, o, u, v, size = 30, color = C.ink, op = 1 }) => {
  if (op <= 0) return null;
  const [cx, cy] = P(o);
  const a = [cx + size * u[0], cy - size * u[1]];
  const b = [a[0] + size * v[0], a[1] - size * v[1]];
  const c = [cx + size * v[0], cy - size * v[1]];
  return <polyline points={`${a.join(',')} ${b.join(',')} ${c.join(',')}`} stroke={color} strokeWidth={6} fill="none" opacity={op} />;
};

/** y = (x^2 + k) / a, drawn outward from the vertex by the half-width W (maths units). */
const Para: React.FC<{ P: PF; a: number; k: number; W: number; color?: string; op?: number; w?: number }> = ({ P, a, k, W, color = ORANGE, op = 1, w = 7 }) => {
  if (W <= 0 || op <= 0) return null;
  const pts: string[] = [];
  const n = Math.max(2, Math.ceil(W / 0.25));
  for (let i = 0; i <= 2 * n; i++) {
    const x = -W + (i * W) / n;
    const [px, py] = P([x, (x * x + k) / a]);
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return <polyline points={pts.join(' ')} stroke={color} strokeWidth={w} fill="none" strokeLinejoin="round" opacity={op} />;
};

const pulse = (f: number, start: number, dur = 26) => 1 + 1.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

const Clip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Stage>
    <defs>
      <clipPath id="eq3stage">
        <rect x={30} y={120} width={990} height={740} />
      </clipPath>
    </defs>
    <g clipPath="url(#eq3stage)">{children}</g>
  </Stage>
);

/** Axis, slanted line, dot and their labels. v = the variant figure (3x - 4y = 0, dot (0, 4)). */
const Base: React.FC<{ z: number; v?: boolean; pa?: number; pl?: number; pd?: number; dim?: number; grid?: boolean; labels?: boolean; dl?: [number, number] }> = ({ z, v = false, pa = 1, pl = 1, pd = 1, dim = 1, grid = true, labels = true, dl = [24, -6] }) => {
  const P = mkP(z);
  const f = useCurrentFrame();
  void f;
  const deg = v ? Math.atan2(3, 4) / D2R : Math.atan2(4, 3) / D2R;
  const dotY = v ? 4 : 5;
  const gOp = (1 - z) * 0.9;
  const zoomOp = Math.max(0, 1 - 2 * z);
  const wideOp = Math.max(0, 2 * z - 1);
  const [ox, oy] = P([0, 0]);
  return (
    <>
      {grid && gOp > 0.02 &&
        Array.from({ length: 14 }, (_, i) => i - 3).map((x) => <line key={`gx${x}`} x1={P([x, -2])[0]} y1={P([x, -2])[1]} x2={P([x, 8])[0]} y2={P([x, 8])[1]} stroke={C.line} strokeWidth={2} opacity={gOp} />)}
      {grid && gOp > 0.02 &&
        Array.from({ length: 11 }, (_, i) => i - 2).map((y) => <line key={`gy${y}`} x1={P([-3, y])[0]} y1={P([-3, y])[1]} x2={P([11, y])[0]} y2={P([11, y])[1]} stroke={C.line} strokeWidth={2} opacity={gOp} />)}
      <Seg P={P} a={[-45, 0]} b={[45, 0]} color="#333" w={7 * pa} op={dim} />
      <OLine P={P} deg={deg} color={C.violet} w={8 * pl} op={dim} />
      <Dot P={P} at={[0, dotY]} color={C.primary} r={15 * pd} />
      <circle cx={ox} cy={oy} r={7} fill="#333" opacity={dim} />
      {labels && (
        <>
          <MLab P={P} at={[0, dotY]} dx={dl[0]} dy={dl[1]} t={`(0, ${dotY})`} color={C.primary} anchor="start" op={dim * zoomOp} />
          <MLab P={P} at={[9.9, 0]} dx={0} dy={46} t="x-axis" color="#333" anchor="end" op={zoomOp * dim} />
          <MLab P={P} at={[29.5, 0]} dx={0} dy={-34} t="x-axis" color="#333" anchor="end" op={wideOp * dim} />
          {!v && <MLab P={P} at={[5.0, 6.67]} dx={-26} dy={-4} t="4x − 3y = 0" color={C.violet} anchor="end" op={zoomOp * dim} />}
          {!v && <MLab P={P} at={[12, 16]} dx={22} dy={0} t="4x − 3y = 0" color={C.violet} anchor="start" op={wideOp * dim} />}
          {v && <Lab x={987} y={490} t="3x − 4y = 0" color={C.violet} anchor="end" size={44} op={dim} />}
        </>
      )}
    </>
  );
};

// ---------- right-panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = 1e9, x = PX, size = 54, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ y: number; start: number; end?: number; color?: string; size?: number; x?: number; w?: number; children: React.ReactNode }> = ({ y, start, end = 1e9, color = C.ink, size = 48, x = PX, w = 840, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)), whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};

const Tag: React.FC<{ y: number; start: number; end?: number; color: string; x?: number; children: React.ReactNode }> = ({ y, start, end = 1e9, color, x = PX, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const TexInline = (tex: string, size = 48) => <Tex tex={tex} size={size} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mkP(0);
  const t45 = at(scene, 0, 0.3);
  const strike = at(scene, 0, 0.58);
  return (
    <>
      <Clip>
        <Base z={0} />
        <circle cx={P([0, 5])[0]} cy={P([0, 5])[1]} r={22 * pulse(f, 20)} fill="none" stroke={C.primary} strokeWidth={5} opacity={0.5} />
      </Clip>
      <div style={{ position: 'absolute', left: PX, top: 190, width: 840, textAlign: 'center', transform: `scale(${pop(f, t45)})`, opacity: f >= t45 ? 1 : 0 }}>
        <span style={{ position: 'relative', fontSize: 260, fontWeight: 900, color: C.red, lineHeight: 1 }}>
          45?
          <span style={{ position: 'absolute', left: -20, top: '48%', height: 18, borderRadius: 9, background: C.red, width: `${ease(f, strike, 12) * 112}%`, transform: 'rotate(-8deg)', transformOrigin: 'left' }} />
        </span>
      </div>
      <Text x={PX + 420} y={520} w={840} size={84} weight={900} color={C.red} align="center" style={fadeUp(f, strike)}>
        It's wrong!
      </Text>
      <Text x={PX + 420} y={650} w={840} size={56} weight={800} color={C.muted} align="center" style={fadeUp(f, at(scene, 0, 0.75))}>
        Here's the trap
      </Text>
    </>
  );
};

const CHOICES = ['20', '30', '40', '45', '80'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2);
  const pAxis = pulse(f, l2 + Math.round(scene.lines[2].frames * 0.12));
  const pLine = pulse(f, l2 + Math.round(scene.lines[2].frames * 0.3));
  const pDot = pulse(f, l2 + Math.round(scene.lines[2].frames * 0.7));
  const P = mkP(0);
  return (
    <>
      <Clip>
        <Base z={0} pa={f > l2 ? pAxis : 1} pl={f > l2 ? pLine : 1} pd={f > l2 ? pDot : 1} />
      </Clip>
      <div style={{ position: 'absolute', left: PX, top: 150, width: 850, background: C.card, borderRadius: 28, padding: '30px 38px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1)) }}>
        Some points are the same distance from <Mark on={l2 + Math.round(scene.lines[2].frames * 0.1)}>the x-axis</Mark>, <Mark on={l2 + Math.round(scene.lines[2].frames * 0.28)}>{TexInline('4x-3y=0')}</Mark> and{' '}
        <Mark on={l2 + Math.round(scene.lines[2].frames * 0.68)}>{TexInline('(0,5)')}</Mark>. What is the <Mark on={at(scene, 3, 0.3)}>sum of their y-coordinates</Mark>?
      </div>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ position: 'absolute', left: PX + (i % 3) * 190, top: i < 3 ? 600 : 700, ...fadeUp(f, i < 3 ? at(scene, 4, 0.1 + i * 0.3) : at(scene, 5, 0.1 + (i - 3) * 0.3), 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
      <div style={{ display: 'none' }}>{P([0, 0])[0]}</div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mkP(0);
  const q: Pt = [2, 4];
  const foot: Pt = [2.64, 3.52];
  const s0 = at(scene, 0, 0.25);
  const sp = ease(f, s0, 14);
  return (
    <>
      <Clip>
        <Base z={0} labels={false} />
        <MLab P={P} at={[0, 5]} dx={24} dy={-6} t="(0, 5)" color={C.primary} anchor="start" />
        <Seg P={P} a={q} b={[2, 0]} color={ORANGE} w={7} p={ease(f, at(scene, 0, 0.35), 14)} dash="14 12" />
        <Seg P={P} a={q} b={foot} color={C.blue} w={7} p={ease(f, at(scene, 0, 0.5), 14)} dash="14 12" />
        <Seg P={P} a={q} b={[0, 5]} color={C.red} w={7} p={ease(f, at(scene, 0, 0.65), 14)} dash="14 12" />
        <Dot P={P} at={q} color={GREY} r={14} s={sp} />
      </Clip>
      <Note y={170} start={at(scene, 0, 0.3)} color={GREY} size={44}>a sample point, just a picture</Note>
      <Note y={290} start={at(scene, 0, 0.38)} color={ORANGE}>distance to the axis</Note>
      <Note y={370} start={at(scene, 0, 0.55)} color={C.blue}>= distance to the line</Note>
      <Note y={450} start={at(scene, 0, 0.7)} color={C.red}>= distance to the dot</Note>
      <Eq y={620} start={at(scene, 1, 0.3)} tex={'\\text{Goal: }\\;y_1+y_2+\\cdots=\\,?'} size={60} color={C.violet} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Clip>
        <Base z={0} />
      </Clip>
      <div style={{ position: 'absolute', left: PX, top: 150, width: 850, fontSize: 44, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0) }}>
        Equally far from the x-axis, {TexInline('4x-3y=0')} and {TexInline('(0,5)')}. Sum of the y-coordinates?
      </div>
      <Countdown scene={scene} seconds={5} x={1460} y={600} tick={TICK} />
    </>
  );
};

const HA = Math.atan2(1, 2) / D2R; // y = x/2: 26.565 deg
const SL = Math.atan2(4, 3) / D2R; // slanted line: 53.13 deg
const HB = HA + 90; // y = -2x: 116.565 deg

const Sol1Lines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mkP(0);
  const B: Pt = [3, 4];
  const A: Pt = [5, 0];
  const Cc: Pt = [8, 4];
  const O: Pt = [0, 0];
  const s = (i: number, t = 0) => at(scene, i, t);
  const legsOp = 1 - ease(f, s(2), 10);
  const rhomb = ease(f, s(2, 0.9), 14);
  const ticksOp = ease(f, s(3, 0.2), 10);
  const diagP = ease(f, s(3, 0.6), 22);
  const arcP = ease(f, s(3, 0.82), 16);
  const fullP = ease(f, s(4, 0.55), 30);
  const foldP = ease(f, s(5, 0.05), 50);
  const fold = SL * foldP;
  const ptS = ease(f, s(5, 0.55), 12);
  const line5 = 1 - ease(f, s(6), 12);
  const otherArc = ease(f, s(6, 0.2), 20);
  const otherLine = ease(f, s(6, 0.55), 30);
  const sample: Pt = [4, 2];
  const tFoot: Pt = [2.4, 3.2];
  const dimTop = 1 - ease(f, s(6), 12) * 0.0;
  void dimTop;
  return (
    <>
      <Clip>
        <Base z={0} labels={false} />
        <MLab P={P} at={[0, 5]} dx={24} dy={-6} t="(0, 5)" color={C.primary} anchor="start" />
        <MLab P={P} at={[5.0, 6.67]} dx={-26} dy={-4} t="4x − 3y = 0" color={C.violet} anchor="end" />
        <MLab P={P} at={[0, 0]} dx={-22} dy={40} t="(0, 0)" color="#333" anchor="end" op={ease(f, s(0, 0.4), 10) * (1 - ease(f, s(1), 10))} />
        {/* rhombus fill */}
        <polygon points={[O, A, Cc, B].map((p) => P(p).join(',')).join(' ')} fill={C.primary} opacity={0.12 * rhomb} />
        {/* 3-4-5 legs */}
        <Seg P={P} a={O} b={[3, 0]} color={GREY} w={6} p={ease(f, s(1, 0.3), 12)} op={legsOp} dash="10 10" />
        <Seg P={P} a={[3, 0]} b={B} color={GREY} w={6} p={ease(f, s(1, 0.4), 12)} op={legsOp} dash="10 10" />
        <MLab P={P} at={[1.5, 0]} dy={40} t="3" color={GREY} op={ease(f, s(1, 0.35), 10) * legsOp} />
        <MLab P={P} at={[3.3, 2]} t="4" color={GREY} op={ease(f, s(1, 0.45), 10) * legsOp} anchor="start" />
        {/* O -> B */}
        <Seg P={P} a={O} b={B} color={C.violet} w={9} p={ease(f, s(1, 0.5), 18)} />
        <Dot P={P} at={B} color={C.violet} s={pop(f, s(1, 0.35))} />
        <MLab P={P} at={B} dx={-24} dy={-8} t="(3, 4)" color={C.violet} anchor="end" op={ease(f, s(1, 0.4), 10)} />
        <MLab P={P} at={[1.5, 2]} dx={-30} dy={-8} t="5" color={C.violet} anchor="end" op={ease(f, s(1, 0.7), 10)} />
        {/* O -> A */}
        <Dot P={P} at={A} color="#333" s={pop(f, s(2, 0.12))} />
        <MLab P={P} at={A} dy={48} t="(5, 0)" color="#333" op={ease(f, s(2, 0.15), 10)} />
        <Seg P={P} a={O} b={A} color={C.primary} w={9} p={ease(f, s(2, 0.3), 14)} />
        <MLab P={P} at={[2.5, 0]} dy={-30} t="5" color={C.primary} op={ease(f, s(2, 0.4), 10)} />
        {/* fourth corner */}
        <Dot P={P} at={Cc} color={C.primary} s={pop(f, s(2, 0.65))} />
        <MLab P={P} at={Cc} dx={22} dy={40} t="(8, 4)" color={C.primary} anchor="start" op={ease(f, s(2, 0.68), 10)} />
        <Seg P={P} a={A} b={Cc} color={C.primary} w={9} p={ease(f, s(2, 0.72), 16)} />
        <Seg P={P} a={B} b={Cc} color={C.violet} w={9} p={ease(f, s(2, 0.76), 16)} />
        {/* equal sides */}
        {[[O, B], [O, A], [A, Cc], [B, Cc]].map(([a, b], i) => <Tk key={i} P={P} a={a} b={b} t={0.5} color={C.red} op={ticksOp} />)}
        {/* diagonal + equal angles */}
        <Seg P={P} a={O} b={Cc} color={TEAL} w={8} p={diagP} dash="16 10" />
        <Arc P={P} o={O} r={95} a1={0} a2={HA} color={ORANGE} p={arcP} />
        <Arc P={P} o={O} r={95} a1={HA} a2={SL} color={ORANGE} p={arcP} />
        {/* the full line y = x/2 */}
        <OLine P={P} deg={HA} color={TEAL} w={7} p={fullP} dash="16 10" />
        <Lab x={987} y={396} t="y = x/2" color={TEAL} anchor="end" op={ease(f, s(4, 0.7), 10)} />
        {/* fold: the x-axis swings onto the slanted line */}
        {foldP > 0 && f < s(6) + 12 && <OLine P={P} deg={fold} color={ORANGE} w={8} op={0.85 * line5} dash="4 10" />}
        <Dot P={P} at={sample} color={TEAL} r={13} s={ptS} />
        <Seg P={P} a={sample} b={[4, 0]} color={C.red} w={7} p={ptS} dash="12 10" />
        <Seg P={P} a={sample} b={tFoot} color={C.red} w={7} p={ptS} dash="12 10" />
        <MLab P={P} at={[4.45, 1]} t="2" color={C.red} op={ptS} />
        <MLab P={P} at={[3.5, 2.9]} t="2" color={C.red} op={ptS} />
        {/* other angle pair and its half-angle line */}
        <Arc P={P} o={O} r={120} a1={SL} a2={HB} color={ORANGE} p={otherArc} />
        <Arc P={P} o={O} r={120} a1={HB} a2={180} color={ORANGE} p={otherArc} />
        <OLine P={P} deg={HB} color={C.green} w={8} p={otherLine} dash={f < s(7) ? '16 10' : undefined} />
        <Ra P={P} o={O} u={[2 / Math.sqrt(5), 1 / Math.sqrt(5)]} v={[-1 / Math.sqrt(5), 2 / Math.sqrt(5)]} size={34} op={ease(f, s(7, 0.5), 10)} />
      </Clip>
      <Eq y={190} start={s(1, 0.6)} end={s(2)} tex={'3^2+4^2=5^2'} size={64} />
      <Note y={170} start={s(3, 0.3)} end={s(4)}>all four sides are 5: a rhombus</Note>
      <Eq y={300} start={s(4, 0.3)} end={s(6)} tex={'\\text{slope}=\\dfrac{4}{8}=\\dfrac{1}{2}'} color={TEAL} />
      <Eq y={430} start={s(4, 0.65)} end={s(6)} tex={'y=\\dfrac{x}{2}'} color={TEAL} size={64} />
      <Note y={170} start={s(6, 0.5)} end={s(7)} color={C.green}>the other half-angle line</Note>
      <Eq y={190} start={s(7, 0.1)} tex={'\\text{slopes: }m_1\\cdot m_2=-1'} />
      <Eq y={320} start={s(7, 0.4)} tex={'\\dfrac{1}{2}\\times(-2)=-1'} />
      <Eq y={480} start={s(7, 0.7)} tex={'y=-2x'} color={C.green} size={64} />
    </>
  );
};

const Sol1Parabola: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mkP(0);
  const s = (i: number, t = 0) => at(scene, i, t);
  const Q: Pt = [6, 6.1];
  const D: Pt = [0, 5];
  const foot: Pt = [6, 5];
  const qd = ease(f, s(0, 0.3), 14);
  const fadeQ = 1 - ease(f, s(4, 0.1), 14);
  const W = 9 * ease(f, s(4, 0.1), 36);
  const vtx = ease(f, s(4, 0.6), 10);
  return (
    <>
      <Clip>
        <Base z={0} dl={[24, 46]} />
        <OLine P={P} deg={HA} color={TEAL} w={6} dash="16 10" op={0.35} />
        <OLine P={P} deg={HB} color={C.green} w={6} op={0.35} />
        <g opacity={fadeQ}>
          <Seg P={P} a={Q} b={[6, 0]} color={ORANGE} w={8} p={qd} />
          <Seg P={P} a={Q} b={D} color={C.red} w={8} p={ease(f, s(0, 0.6), 14)} />
          <Tk P={P} a={Q} b={[6, 0]} t={0.2} color={ORANGE} op={ease(f, s(0, 0.7), 8)} />
          <Tk P={P} a={Q} b={D} t={0.5} color={C.red} op={ease(f, s(0, 0.8), 8)} />
          <MLab P={P} at={[6, 2.6]} dx={26} t="y" color={ORANGE} anchor="start" op={ease(f, s(0, 0.45), 10)} />
          <Dot P={P} at={Q} color={ORANGE} s={pop(f, s(0, 0.2))} />
          <MLab P={P} at={Q} dx={24} dy={-24} t="(x, y)" color={ORANGE} anchor="start" op={ease(f, s(0, 0.25), 10)} />
          <Seg P={P} a={D} b={foot} color={GREY} w={7} p={ease(f, s(1, 0.2), 16)} dash="12 10" />
          <Ra P={P} o={foot} u={[-1, 0]} v={[0, 1]} size={24} op={ease(f, s(1, 0.4), 8)} />
          <MLab P={P} at={[2.4, 5]} dy={40} t="x" color={GREY} op={ease(f, s(1, 0.3), 10)} />
          <MLab P={P} at={[6, 5.55]} dx={26} dy={-4} t="y − 5" color={C.blue} anchor="start" op={ease(f, s(1, 0.45), 10)} />
          <MLab P={P} at={[1.0, 5.15]} dy={-46} t="dist" color={C.red} op={ease(f, s(1, 0.55), 10)} />
        </g>
        <Para P={P} a={10} k={25} W={W} />
        <Dot P={P} at={[0, 2.5]} color={ORANGE} s={vtx} r={11} />
        <MLab P={P} at={[0, 2.5]} dx={24} dy={26} t="vertex" color={ORANGE} anchor="start" size={48} op={vtx} />
        <MLab P={P} at={[4.7, 4.1]} dx={26} dy={14} t="parabola" color={ORANGE} anchor="start" op={ease(f, s(4, 0.4), 10)} />
      </Clip>
      <Eq y={170} start={s(1, 0.55)} tex={'\\text{dist}=\\sqrt{x^2+(y-5)^2}'} size={52} />
      <Eq y={290} start={s(2, 0.35)} tex={'y^2=x^2+(y-5)^2'} />
      <Eq y={410} start={s(3, 0.15)} tex={'\\cancel{y^2}=x^2+\\cancel{y^2}-10y+25'} size={52} />
      <Eq y={530} start={s(3, 0.65)} tex={'x^2=10y-25'} color={ORANGE} size={64} />
    </>
  );
};

const Sol1Meet: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const z = zoomZ(f, 4, 45);
  const P = mkP(z);
  const P1: Pt = [-10 + 5 * R3, 20 - 10 * R3];
  const P2: Pt = [-10 - 5 * R3, 20 + 10 * R3];
  const tealPulse = f > s(1, 0.4) ? pulse(f, s(1, 0.4), 30) : 1;
  const greenPulse = f > s(3, 0.1) ? pulse(f, s(3, 0.1), 30) : 1;
  const pp = pop(f, s(5, 0.55));
  const bar = ease(f, s(5, 0.8), 20);
  const vx = ease(f, s(2, 0.5), 10);
  return (
    <>
      <Clip>
        <Base z={z} labels />
        <OLine P={P} deg={HA} color={TEAL} w={7 * tealPulse} dash="16 10" />
        <OLine P={P} deg={HB} color={C.green} w={8 * greenPulse} />
        <Para P={P} a={10} k={25} W={24} />
        <MLab P={P} at={[8.5, 9.8]} dx={20} t="parabola" color={ORANGE} anchor="start" op={Math.max(0, 2 * z - 1)} />
        <MLab P={P} at={[4.7, 4.1]} dx={26} dy={14} t="parabola" color={ORANGE} anchor="start" op={Math.max(0, 1 - 2 * z)} />
        <Lab x={P([9, 4.5])[0] + 18} y={P([9, 4.5])[1]} t="y = x/2" color={TEAL} anchor="start" op={Math.max(0, 2 * z - 1)} />
        <Lab x={P([-15, 30])[0] + 24} y={P([-15, 30])[1]} t="y = −2x" color={C.green} anchor="start" op={Math.max(0, 2 * z - 1)} />
        <g opacity={vx}>
          <XMark at={P([5, 2.5])} size={46} opacity={1} />
        </g>
        <Seg P={P} a={P1} b={[P1[0], 0]} color={C.green} w={6} p={bar} dash="8 8" />
        <Seg P={P} a={P2} b={[P2[0], 0]} color={C.green} w={6} p={bar} dash="8 8" />
        <Dot P={P} at={P1} color={C.green} r={14} s={pp} />
        <Dot P={P} at={P2} color={C.green} r={14} s={pp} />
        <MLab P={P} at={P1} dx={20} dy={-34} t="P₁" color={C.green} anchor="start" op={pp} />
        <MLab P={P} at={P2} dx={22} dy={4} t="P₂" color={C.green} anchor="start" op={pp} />
      </Clip>
      {/* y = x/2 */}
      <Eq y={170} start={s(1, 0.45)} end={s(3)} tex={'x^2=10\\cdot\\dfrac{x}{2}-25'} size={52} />
      <Eq y={290} start={s(1, 0.75)} end={s(3)} tex={'x^2-5x+25=0'} />
      <Eq y={410} start={s(2, 0.4)} end={s(3)} tex={'\\Delta=25-100=-75<0'} color={C.red} />
      <Tag y={540} start={s(2, 0.7)} end={s(3)} color={C.red}>misses the parabola</Tag>
      {/* y = -2x */}
      <Eq y={170} start={s(3, 0.1)} end={s(5)} tex={'x^2=10(-2x)-25'} size={52} />
      <Eq y={290} start={s(3, 0.5)} end={s(5)} tex={'x^2+20x+25=0'} />
      <Eq y={410} start={s(4, 0.2)} end={s(5)} tex={'x=\\dfrac{-20\\pm\\sqrt{300}}{2}'} size={52} />
      <Eq y={560} start={s(4, 0.6)} end={s(5)} tex={'x=-10\\pm5\\sqrt3'} color={C.green} size={60} />
      {/* heights */}
      <Eq y={170} start={s(5, 0.1)} tex={'y=-2x'} color={C.green} size={56} />
      <Eq y={290} start={s(5, 0.5)} tex={'P_1:\\;y=20-10\\sqrt3'} color={C.green} />
      <Eq y={400} start={s(5, 0.7)} tex={'P_2:\\;y=20+10\\sqrt3'} color={C.green} />
      <Eq y={500} start={s(6, 0.12)} tex={'(20\\,\\cancel{-10\\sqrt3})+(20\\,\\cancel{+10\\sqrt3})'} size={50} />
      <Eq y={610} start={s(6, 0.78)} tex={'=40'} color={C.green} size={80} />
      <Answer x={1640} y={730} value="40" start={s(6, 0.86)} chime={CHIME} />
      <Pill x={1060} y={745} color={C.green} style={{ opacity: ease(f, s(6, 0.88), 8) }}>Choice C</Pill>
      <Confetti x={1640} y={730} start={s(6, 0.86)} seed={7} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const P = mkP(1);
  const P1: Pt = [-10 + 5 * R3, 20 - 10 * R3];
  const P2: Pt = [-10 - 5 * R3, 20 + 10 * R3];
  return (
    <>
      <Clip>
        <Base z={1} labels />
        <OLine P={P} deg={HA} color={TEAL} w={7} dash="16 10" op={0.5} />
        <OLine P={P} deg={HB} color={C.green} w={8} />
        <Para P={P} a={10} k={25} W={24} />
        <Dot P={P} at={P1} color={C.green} r={13} />
        <Dot P={P} at={P2} color={C.green} r={13} />
        <Lab x={P([9, 4.5])[0] + 18} y={P([9, 4.5])[1]} t="y = x/2" color={TEAL} anchor="start" />
        <Lab x={P([-15, 30])[0] + 24} y={P([-15, 30])[1]} t="y = −2x" color={C.green} anchor="start" />
        <MLab P={P} at={[8.5, 9.8]} dx={20} t="parabola" color={ORANGE} anchor="start" />
      </Clip>
      {/* page A */}
      <Note y={160} start={s(1, 0.1)} end={s(3)} color={C.violet} size={44}>distance to the slanted line</Note>
      <Eq y={225} start={s(1, 0.35)} end={s(3)} tex={'\\dfrac{|4x-3y|}{5}'} size={56} color={C.violet} />
      <Eq y={375} start={s(2, 0.15)} end={s(3)} tex={'|y|=\\dfrac{|4x-3y|}{5}'} />
      <Eq y={535} start={s(2, 0.4)} end={s(3)} tex={'5y=4x-3y\\text{ or }5y=3y-4x'} size={48} />
      <Eq y={680} start={s(2, 0.65)} end={s(3)} tex={'y=\\dfrac{x}{2}\\;\\text{or}\\;y=-2x'} />
      {/* page B */}
      <Eq y={170} start={s(3, 0.3)} end={s(6)} tex={'x=-\\dfrac{y}{2}'} color={C.green} size={64} />
      <Eq y={310} start={s(4, 0.15)} end={s(6)} tex={'\\dfrac{y^2}{4}=10y-25'} />
      <Eq y={480} start={s(4, 0.65)} end={s(6)} tex={'\\times4:\\;y^2-40y+100=0'} />
      <Eq y={610} start={s(5, 0.35)} end={s(6)} tex={'\\Delta=1600-400=1200>0\\;\\checkmark'} size={52} color={C.green} />
      {/* page C */}
      <Eq y={170} start={s(6, 0.3)} tex={'y^2\\textcolor{#f08a1c}{-40y}+\\textcolor{#7b61ff}{100}=0'} />
      <Eq y={290} start={s(6, 0.55)} tex={'=(y-r)(y-s)'} />
      <Eq y={420} start={s(7, 0.3)} tex={'y^2\\textcolor{#f08a1c}{-(r+s)y}+\\textcolor{#7b61ff}{rs}'} />
      <Eq y={560} start={s(8, 0.55)} tex={'r+s=40'} size={80} color={C.green} />
      <Boxed x={PX - 24} y={534} w={470} h={128} start={s(8, 0.6)} />
      <Tag y={720} start={s(9, 0.3)} color={C.primary}>Asked for a sum? Add the roots</Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const z = 1 - ease(f, 0, 30) + ease(f, s(4), 36) * 1;
  const zz = Math.min(1, Math.max(0, z));
  const P = mkP(zz);
  const wideOp = zz;
  const dim = 0.35;
  const dzoom = 1 - ease(f, s(4), 20);
  const E = ease(f, s(5, 0.1), 20);
  const D5: Pt = [5, 5];
  const d5foot: Pt = [4.2, 5.6];
  const ds = ease(f, s(3, 0.1), 14);
  return (
    <>
      <Clip>
        <Base z={zz} dim={1} dl={[24, 46]} />
        <OLine P={P} deg={HA} color={TEAL} w={6} dash="16 10" op={dim} />
        <OLine P={P} deg={HB} color={C.green} w={7} op={f >= s(5) && f < s(6) ? 1 : dim + 0.15 * wideOp} />
        <Para P={P} a={10} k={25} W={24} op={0.85} />
        {/* D: y = x and y = 2x */}
        <g opacity={dzoom}>
          <OLine P={P} deg={45} color={C.red} w={7} p={ease(f, s(1, 0.4), 20)} dash="14 10" />
          <OLine P={P} deg={Math.atan(2) / D2R} color={C.red} w={7} p={ease(f, s(1, 0.6), 20)} dash="14 10" />
          <Lab x={P([6.3, 6.3])[0] + 14} y={P([6.3, 6.3])[1] + 40} t="y = x" color={C.red} anchor="start" op={ease(f, s(1, 0.7), 10)} />
          <Lab x={P([4, 8])[0] - 16} y={P([4, 8])[1]} t="y = 2x" color={C.red} anchor="end" op={ease(f, s(1, 0.85), 10)} />
          <Dot P={P} at={D5} color={C.red} r={14} s={pop(f, s(2, 0.45))} />
          <Seg P={P} a={D5} b={[5, 0]} color={ORANGE} w={7} p={ds} dash="12 10" />
          <Seg P={P} a={D5} b={[0, 5]} color={C.green} w={7} p={ds} dash="12 10" />
          <Seg P={P} a={D5} b={d5foot} color={C.red} w={9} p={ds} />
          <MLab P={P} at={[5.3, 2.5]} t="5" color={ORANGE} anchor="start" op={ds} />
          <MLab P={P} at={[2.5, 5]} dy={-34} t="5" color={C.green} op={ds} />
          <MLab P={P} at={[4.2, 5.6]} dx={-34} dy={-16} t="1" color={C.red} anchor="end" op={ds} />
          <MLab P={P} at={D5} dx={24} dy={26} t="(5, 5)" color={C.red} anchor="start" size={48} op={ease(f, s(2, 0.5), 10)} />
        </g>
        {/* E: the mirror line y = 2x, no angle split */}
        <OLine P={P} deg={Math.atan(2) / D2R} color={C.red} w={7} p={E} dash="14 10" op={f >= s(5) ? 1 - ease(f, s(6), 10) : 0} />
        <Lab x={P([7.2, 14.4])[0] - 14} y={P([7.2, 14.4])[1]} t="y = 2x" color={C.red} anchor="end" op={E * (f >= s(5) ? 1 : 0) * (1 - ease(f, s(6), 10))} />
      </Clip>
      {/* D */}
      <Tag y={160} start={s(0, 0.05)} end={s(4)} color={C.red}>D · 45</Tag>
      <Note y={250} start={s(0, 0.3)} end={s(4)} color={C.red}>forgot to divide by 5</Note>
      <Eq y={320} start={s(0, 0.55)} end={s(4)} tex={'|y|=|4x-3y|'} />
      <Eq y={430} start={s(1, 0.3)} end={s(4)} tex={'y=x\\;\\text{or}\\;y=2x'} color={C.red} />
      <Eq y={540} start={s(2, 0.15)} end={s(3)} tex={'y=2x\\Rightarrow 40'} />
      <Eq y={640} start={s(2, 0.45)} end={s(3)} tex={'y=x\\Rightarrow +5'} />
      <Eq y={740} start={s(2, 0.8)} end={s(3)} tex={'40+5=45'} color={C.red} size={62} />
      <Eq y={540} start={s(3, 0.3)} end={s(4)} tex={'\\dfrac{|20-15|}{5}=1\\ne5'} color={C.red} />
      <div style={{ position: 'absolute', left: 1500, top: 640, opacity: ease(f, s(3, 0.5), 10) * (1 - ease(f, s(4), 10)) }}><svg width={120} height={120}><XMark at={[60, 60]} size={80} opacity={1} /></svg></div>
      {/* A */}
      <Tag y={160} start={s(4, 0.05)} end={s(5)} color={C.red}>A · 20</Tag>
      <Eq y={270} start={s(4, 0.3)} end={s(5)} tex={'x_1+x_2=-20'} />
      <Eq y={400} start={s(4, 0.65)} end={s(5)} tex={'\\text{drop the minus}\\to20'} color={C.red} />
      {/* E */}
      <Tag y={160} start={s(5, 0.05)} end={s(6)} color={C.red}>E · 80</Tag>
      <Eq y={270} start={s(5, 0.3)} end={s(6)} tex={'\\text{mirror of }y=-2x\\text{ is }y=2x'} color={C.red} size={52} />
      <Eq y={390} start={s(5, 0.6)} end={s(6)} tex={'40+40=80'} color={C.red} size={62} />
      <Note y={510} start={s(5, 0.7)} end={s(6)} size={48} color={C.muted}>y = 2x is not a half-angle line</Note>
      {/* B */}
      <Tag y={160} start={s(6, 0.05)} color={C.red}>B · 30</Tag>
      <Note y={270} start={s(6, 0.3)} color={C.red}>no step gives 30</Note>
      <Eq y={390} start={s(6, 0.6)} tex={'20<30<40'} color={C.muted} size={62} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Clip>
        <Base z={0} v />
      </Clip>
      <div style={{ position: 'absolute', left: PX, top: 150, width: 850, background: C.card, borderRadius: 28, padding: '30px 38px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        The line is <Mark on={at(scene, 0, 0.55)}>{TexInline('3x-4y=0')}</Mark>, the dot is <Mark on={at(scene, 0, 0.85)}>{TexInline('(0,4)')}</Mark>. Sum of the y-coordinates of the points equally far from all three?
      </div>
      <Eq y={560} start={at(scene, 1, 0.5)} tex={'y_1+y_2+\\cdots=\\,?'} size={64} color={C.violet} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Clip>
        <Base z={0} v />
      </Clip>
      <div style={{ position: 'absolute', left: PX, top: 150, width: 850, fontSize: 44, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0) }}>
        Line {TexInline('3x-4y=0')}, dot {TexInline('(0,4)')}: sum of the y-coordinates?
      </div>
      <Countdown scene={scene} seconds={5} x={1460} y={600} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mkP(0);
  const s = (i: number, t = 0) => at(scene, i, t);
  const O: Pt = [0, 0];
  const B: Pt = [4, 3];
  const A: Pt = [5, 0];
  const Cc: Pt = [9, 3];
  const dg = Math.atan2(1, 3) / D2R; // y = x/3
  const og = dg + 90; // y = -3x
  const rh = ease(f, s(0, 0.2), 24);
  return (
    <>
      <Clip>
        <Base z={0} v labels />
        <polygon points={[O, A, Cc, B].map((p) => P(p).join(',')).join(' ')} fill={C.primary} opacity={0.12 * rh} />
        <Seg P={P} a={O} b={B} color={C.violet} w={9} p={ease(f, s(0, 0.15), 14)} />
        <Seg P={P} a={O} b={A} color={C.primary} w={9} p={ease(f, s(0, 0.3), 14)} />
        <Seg P={P} a={A} b={Cc} color={C.primary} w={9} p={ease(f, s(0, 0.45), 14)} />
        <Seg P={P} a={B} b={Cc} color={C.violet} w={9} p={ease(f, s(0, 0.55), 14)} />
        <Dot P={P} at={B} color={C.violet} s={pop(f, s(0, 0.12))} />
        <Dot P={P} at={A} color="#333" s={pop(f, s(0, 0.28))} />
        <Dot P={P} at={Cc} color={C.primary} s={pop(f, s(0, 0.5))} />
        <MLab P={P} at={B} dx={14} dy={46} t="(4, 3)" color={C.violet} anchor="middle" op={ease(f, s(0, 0.15), 10)} />
        <MLab P={P} at={A} dy={48} t="(5, 0)" color="#333" op={ease(f, s(0, 0.3), 10)} />
        <MLab P={P} at={Cc} dx={-14} dy={66} t="(9, 3)" color={C.primary} anchor="end" size={48} op={ease(f, s(0, 0.55), 10)} />
        <OLine P={P} deg={dg} color={TEAL} w={7} p={ease(f, s(0, 0.7), 24)} dash="16 10" />
        <OLine P={P} deg={og} color={C.green} w={8} p={ease(f, s(1, 0.2), 28)} />
        <Ra P={P} o={O} u={[3 / Math.sqrt(10), 1 / Math.sqrt(10)]} v={[-1 / Math.sqrt(10), 3 / Math.sqrt(10)]} size={34} op={ease(f, s(1, 0.7), 10)} />
        <Para P={P} a={8} k={16} W={9} op={ease(f, s(2, 0.3), 10)} />
        <MLab P={P} at={[5.3, 5.3]} dx={22} dy={26} t="parabola" color={ORANGE} anchor="start" op={ease(f, s(2, 0.4), 10)} />
        <XMark at={P([3, 1])} size={46} opacity={ease(f, s(3, 0.7), 10)} />
      </Clip>
      <Eq y={170} start={s(0, 0.8)} end={s(2)} tex={'y=\\dfrac{x}{3}'} color={TEAL} size={64} />
      <Eq y={170} start={s(1, 0.4)} end={s(2)} x={PX + 330} tex={'y=-3x'} color={C.green} size={64} />
      <Eq y={170} start={s(2, 0.45)} tex={'x^2=8y-16'} color={ORANGE} size={60} />
      <Eq y={280} start={s(3, 0.2)} tex={'y=\\dfrac{x}{3}:\\;9y^2-8y+16=0'} size={48} />
      <Eq y={410} start={s(3, 0.6)} tex={'\\Delta=64-576<0'} color={C.red} />
      <Eq y={520} start={s(4, 0.2)} tex={'y=-3x:\\;y^2-72y+144=0'} size={48} />
      <Note y={600} start={s(4, 0.65)} size={48} color={C.muted}>{'(x = −y/3 into the parabola)'}</Note>
      <Eq y={650} start={s(5, 0.3)} tex={'\\Delta>0\\;\\checkmark'} color={C.green} />
      <Eq y={740} start={s(5, 0.8)} tex={'\\text{sum}=72'} color={C.green} size={64} />
      <Answer x={1730} y={720} value="72" start={s(5, 0.96)} chime={CHIME} />
      <Confetti x={1730} y={720} start={s(5, 0.96)} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rules = [
    ['2 lines', 'half-angle line', C.violet],
    ['line + dot', 'parabola', ORANGE],
    ['check Δ, then', 'add the roots', C.green],
  ] as const;
  return (
    <>
      {rules.map(([a, b, col], i) => (
        <div key={i} style={{ position: 'absolute', left: 300, top: 150 + i * 230, width: 1320, background: C.card, borderRadius: 32, padding: '30px 50px', display: 'flex', alignItems: 'center', gap: 36, borderLeft: `14px solid ${col}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, i)) }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{a}</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: col }}>→</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{b}</div>
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-lines': Sol1Lines,
  'sol1-parabola': Sol1Parabola,
  'sol1-meet': Sol1Meet,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with two "?" where the points are, no answer.
export const Thumb: React.FC = () => {
  const s = 15;
  const ox = 345;
  const oy = 612;
  const P = (p: Pt): Pt => [ox + p[0] * s, oy - p[1] * s];
  const pts: Pt[] = [[-1.34, 2.68], [-18.66, 37.32]];
  const arm = (sign: number) => Array.from({ length: 80 }, (_, i) => {
    const x = (sign * i * 24) / 79;
    return P([x, (x * x + 25) / 10]).join(',');
  }).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It's <span style={{ color: C.red }}>45?</span></span>]}>
      <svg viewBox="0 0 560 660" style={{ width: '100%', height: '100%' }}>
        <defs>
          <clipPath id="th"><rect x={10} y={10} width={540} height={640} /></clipPath>
        </defs>
        <g clipPath="url(#th)">
          <line x1={P([-30, 0])[0]} y1={P([-30, 0])[1]} x2={P([30, 0])[0]} y2={P([30, 0])[1]} stroke="#333" strokeWidth={9} />
          <line x1={P([-45, -60])[0]} y1={P([-45, -60])[1]} x2={P([45, 60])[0]} y2={P([45, 60])[1]} stroke={C.violet} strokeWidth={11} />
          <polyline points={arm(-1)} stroke={ORANGE} strokeWidth={8} fill="none" opacity={0.55} />
          <polyline points={arm(1)} stroke={ORANGE} strokeWidth={8} fill="none" opacity={0.55} />
          {pts.map((p, i) => (
            <g key={i}>
              <circle cx={P(p)[0]} cy={P(p)[1]} r={i === 0 ? 27 : 38} fill={C.amber} stroke="#fff" strokeWidth={5} />
              <text x={P(p)[0]} y={P(p)[1] + 2} fontFamily={NUNITO} fontWeight={900} fontSize={i === 0 ? 40 : 56} fill="#fff" textAnchor="middle" dominantBaseline="middle">?</text>
            </g>
          ))}
          <circle cx={P([0, 5])[0]} cy={P([0, 5])[1]} r={18} fill={C.primary} stroke="#fff" strokeWidth={5} />
        </g>
      </svg>
    </ThumbFrame>
  );
};

void clamp;
export type { Scene };
