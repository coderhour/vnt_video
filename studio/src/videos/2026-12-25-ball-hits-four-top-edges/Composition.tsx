import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-ball-hits-four-top-edges';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // ball, r
const VIO = C.violet; // h
const BLUE = C.blue; // face circle, x
const RED = C.red;
const AMB = C.amber; // top edges

const SQ41 = Math.sqrt(41);
const R = SQ41 / 2; // 3.20
const RV = Math.sqrt(34);

// ---------- projection (brief): orthographic, turned 25 deg, seen from 20 deg above ----------
const c25 = Math.cos((25 * Math.PI) / 180), s25 = Math.sin((25 * Math.PI) / 180);
const c20 = Math.cos((20 * Math.PI) / 180), s20 = Math.sin((20 * Math.PI) / 180);
type Proj = (x: number, y: number, z: number) => Pt;
const mkP = (ox: number, oy: number, s: number): Proj => (x, y, z) => [ox + s * (x * c25 - y * s25), oy - s * (z * c20 + (x * s25 + y * c25) * s20)];
const scaleOf = (P: Proj) => (P(0, 0, 1)[1] - P(0, 0, 0)[1]) / -c20; // px per unit

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const ring = (a: number): [number, number][] => [[-a, -a], [a, -a], [a, a], [-a, a]]; // front, right, back, left

// ---------- svg helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 7, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 11, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);
const Tick: React.FC<{ a: Pt; b: Pt; o?: number; color?: string }> = ({ a, b, o = 1, color = C.ink }) => {
  const m = mid(a, b);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const n: Pt = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  return o <= 0 ? null : <line x1={m[0] - n[0] * 13} y1={m[1] - n[1] * 13} x2={m[0] + n[0] * 13} y2={m[1] + n[1] * 13} stroke={color} strokeWidth={5} opacity={o} strokeLinecap="round" />;
};
const RightBox: React.FC<{ at: Pt; toward: Pt; along: Pt; o?: number; s?: number }> = ({ at: t, toward, along, o = 1, s = 24 }) => {
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward), d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return o <= 0 ? null : <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

// ---------- the 3D cube and ball ----------
type Ball = { c: Pt; r: number; o: number };
const ballOf = (P: Proj, h: number, r: number, o = 1): Ball => ({ c: P(0, 0, h), r: r * scaleOf(P), o });

const BallSvg: React.FC<{ b: Ball; fo?: number; w?: number }> = ({ b, fo = 0.14, w = 5 }) =>
  b.o <= 0 ? null : (
    <g opacity={b.o}>
      <circle cx={b.c[0]} cy={b.c[1]} r={b.r} fill={GREEN} fillOpacity={fo} stroke={GREEN} strokeWidth={w} />
    </g>
  );

/** Part of the ball outside the cube silhouette, tinted. */
const OutsideTint: React.FC<{ P: Proj; a: number; H: number; b: Ball; id: string; o: number }> = ({ P, a, H, b, id, o }) => {
  if (o <= 0) return null;
  const rg = ring(a);
  const sil = [P(rg[0][0], rg[0][1], 0), P(rg[1][0], rg[1][1], 0), P(rg[1][0], rg[1][1], H), P(rg[2][0], rg[2][1], H), P(rg[3][0], rg[3][1], H), P(rg[3][0], rg[3][1], 0)];
  return (
    <>
      <defs>
        <mask id={id}>
          <rect x={-100} y={-100} width={2300} height={1400} fill="white" />
          <polygon points={sil.map((p) => p.join(',')).join(' ')} fill="black" />
        </mask>
      </defs>
      <circle cx={b.c[0]} cy={b.c[1]} r={b.r} fill={AMB} fillOpacity={0.55 * o} mask={`url(#${id})`} />
    </>
  );
};

type CubeProps = { P: Proj; a?: number; H?: number; id: string; ball?: Ball | null; glow?: number[]; glowColor?: string; o?: number; shade?: Pt[]; shadeColor?: string; shadeO?: number };
const Cube3: React.FC<CubeProps> = ({ P, a = 2, H = 4, id, ball, glow = [0, 0, 0, 0], glowColor = AMB, o = 1, shade, shadeColor = BLUE, shadeO = 0 }) => {
  const rg = ring(a);
  const B = rg.map(([x, y]) => P(x, y, 0));
  const T = rg.map(([x, y]) => P(x, y, H));
  const edges: { a: Pt; b: Pt; hid: boolean }[] = [];
  for (let i = 0; i < 4; i++) {
    edges.push({ a: B[i], b: B[(i + 1) % 4], hid: i === 1 || i === 2 });
    edges.push({ a: B[i], b: T[i], hid: i === 2 });
    edges.push({ a: T[i], b: T[(i + 1) % 4], hid: false });
  }
  const draw = (mode: 'solid' | 'faint') =>
    edges.map((e, k) => (
      <line key={k} x1={e.a[0]} y1={e.a[1]} x2={e.b[0]} y2={e.b[1]} stroke={mode === 'faint' || e.hid ? C.muted : C.ink} strokeWidth={mode === 'faint' ? 2.5 : e.hid ? 3.5 : 6} strokeLinecap="round" strokeDasharray={e.hid ? '12 9' : undefined} opacity={mode === 'faint' ? 0.7 : 1} />
    ));
  const bo = ball ? ball.o : 0;
  return (
    <g opacity={o}>
      {shade && shadeO > 0 && <polygon points={shade.map((p) => p.join(',')).join(' ')} fill={shadeColor} fillOpacity={0.3 * shadeO} stroke={shadeColor} strokeWidth={4} strokeOpacity={shadeO} />}
      {ball && bo > 0 ? (
        <>
          <defs>
            <clipPath id={`${id}-in`}><circle cx={ball.c[0]} cy={ball.c[1]} r={ball.r} /></clipPath>
            <mask id={`${id}-out`}>
              <rect x={-100} y={-100} width={2300} height={1400} fill="white" />
              <circle cx={ball.c[0]} cy={ball.c[1]} r={ball.r} fill="black" fillOpacity={bo} />
            </mask>
          </defs>
          <g mask={`url(#${id}-out)`}>{draw('solid')}</g>
          <g clipPath={`url(#${id}-in)`}>
            <g opacity={1 - bo}>{draw('solid')}</g>
            <g opacity={bo}>{draw('faint')}</g>
          </g>
        </>
      ) : (
        draw('solid')
      )}
      {glow.map((g, i) => (g > 0 ? <Seg key={i} a={T[i]} b={T[(i + 1) % 4]} color={glowColor} w={14} o={g} /> : null))}
    </g>
  );
};

// ---------- shared HTML pieces ----------
const PRow: React.FC<{ x: number; y: number; tex: string; start: number; color?: string; size?: number; o?: number }> = ({ x, y, tex, start, color = C.ink, size = 54, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; start: number; w?: number; size?: number; color?: string; o?: number; children: React.ReactNode }> = ({ x, y, start, w = 900, size = 46, color = C.ink, o = 1, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, lineHeight: 1.25, color, ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 46, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
/** A label placed over the stage in px (HTML so Tex works). */
const TexAt: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = C.ink, size = 54, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', opacity: o, textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const CHOICES = ['\\dfrac52', '2\\sqrt2', '3', '\\dfrac{\\sqrt{41}}2', '2\\sqrt3'];
const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; green?: number; w?: number; hi?: number[]; size?: number }> = ({ x, y, start, green = -1, w = 900, hi = [], size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const g = i === green;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g ? C.green : C.card, color: g ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: hi.includes(i) ? `6px solid ${GREEN}` : 'none', display: 'flex', alignItems: 'center' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 36, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = 'A cube has edge length 4. A ball passes through the four corners of the bottom face of the cube and touches each of the four edges of the top face.';

// ---------- common views ----------
const PL = mkP(470, 665, 85); // left 3D view, panel on the right
const PQ = mkP(1400, 675, 80); // question: 3D on the right
const PBIG = mkP(900, 620, 105); // intro
const PV = mkP(470, 720, 60); // 6 x 6 x 9 box
const PT = mkP(520, 640, 105); // thumb / recap

// 2D slice frame: square of half-width w, height 4 (or 9), floor centre (ox, oy), scale u
const mk2 = (ox: number, oy: number, u: number) => (x: number, y: number): Pt => [ox + u * x, oy - u * y];
const Square2: React.FC<{ Q: (x: number, y: number) => Pt; w?: number; H?: number; hl?: number; color?: string; o?: number }> = ({ Q, w = 2, H = 4, color = C.ink, o = 1 }) => {
  const pts = [Q(-w, 0), Q(w, 0), Q(w, H), Q(-w, H)];
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={C.card} fillOpacity={0.7 * o} stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
};
const Circ2: React.FC<{ c: Pt; r: number; color: string; o?: number; dash?: string; fo?: number; p?: number }> = ({ c, r, color, o = 1, dash, fo = 0.12, p = 1 }) =>
  o <= 0 || p <= 0 ? null : (
    <g opacity={o}>
      <circle cx={c[0]} cy={c[1]} r={r} fill={color} fillOpacity={fo * Math.min(1, p * 1.5)} />
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={5} strokeDasharray={dash ?? (p < 1 ? `${2 * Math.PI * r * p} ${2 * Math.PI * r}` : undefined)} transform={`rotate(-90 ${c[0]} ${c[1]})`} />
    </g>
  );

// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = PBIG;
  const b = ballOf(P, 1, 3);
  const flash = pulse(f, at(scene, 0, 0.62), at(scene, 0, 0.92));
  const T = ring(2).map(([x, y]) => P(x, y, 4));
  return (
    <>
      <Stage>
        <BallSvg b={b} />
        <Cube3 P={P} id="in" ball={b} />
        {[0, 1, 2, 3].map((i) => (
          <Seg key={i} a={T[i]} b={T[(i + 1) % 4]} color={RED} w={16} o={flash} />
        ))}
        <Dot p={P(0, 0, 4)} color={GREEN} o={ease(f, 8, 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1330, top: 330, background: C.card, border: `6px solid ${RED}`, color: RED, borderRadius: 999, padding: '10px 40px', fontSize: 80, fontWeight: 900, ...fadeUp(f, 6) }}>
        <Tex tex="3\,?" size={80} color={RED} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = PQ;
  const b = ballOf(P, 1.5, R, ease(f, l(1, 0.15), 18));
  const rg = ring(2);
  const Bt = rg.map(([x, y]) => P(x, y, 0));
  const gl = [0, 1, 2, 3].map((i) => pulse(f, l(2, 0.15 + i * 0.12), l(2, 0.9 + i * 0.04) + 100));
  return (
    <>
      <Stage>
        <BallSvg b={b} />
        <Cube3 P={P} id="q" ball={b} glow={gl.map((g) => Math.min(1, g * 1.2))} o={ease(f, l(0, 0.1), 14)} />
        {Bt.map((p, i) => (
          <Dot key={i} p={p} color={GREEN} o={ease(f, l(1, 0.35 + i * 0.1), 8)} />
        ))}
        <Lbl p={[P(-2, -2, 2)[0] - 30, P(-2, -2, 2)[1]]} text="4" color={AMB} o={ease(f, l(0, 0.4), 10)} size={60} />
      </Stage>
      <Note x={60} y={130} start={0} w={1040} size={46}>{QTEXT}</Note>
      <Note x={60} y={360} start={0} w={1040} size={50}>
        What is the <Mark on={l(2, 0.5)}>radius</Mark> of the ball?
      </Note>
      <ChoiceGrid x={60} y={500} start={(i) => (i < 3 ? l(3, 0.3 + i * 0.2) : l(4, 0.2 + (i - 3) * 0.2))} w={1040} hi={f >= l(5) ? [] : []} />
      <Note x={60} y={730} start={l(2, 0.5)} size={56} color={GREEN} w={900}>
        <Tex tex="r=\,?" size={64} color={GREEN} />
      </Note>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = PL;
  const b = ballOf(P, 1.5, R);
  const tint = pulse(f, l(0, 0.15), l(0, 0.95));
  const t1 = ease(f, l(1, 0.05), 12);
  // small side pictures: a line grazing a circle, a line cutting through
  const cx1 = 1130, cx2 = 1560, cy = 420, rr = 110;
  return (
    <>
      <Stage>
        <BallSvg b={b} />
        <OutsideTint P={P} a={2} H={4} b={b} id="tint" o={tint} />
        <Cube3 P={P} id="as" ball={b} />
        <circle cx={cx1} cy={cy} r={rr} fill={GREEN} fillOpacity={0.12} stroke={GREEN} strokeWidth={6} opacity={t1} />
        <Seg a={[cx1 - 170, cy - rr]} b={[cx1 + 170, cy - rr]} color={C.ink} w={7} o={t1} />
        <Dot p={[cx1, cy - rr]} color={GREEN} o={t1} />
        <circle cx={cx2} cy={cy} r={rr} fill={GREEN} fillOpacity={0.12} stroke={GREEN} strokeWidth={6} opacity={t1} />
        <Seg a={[cx2 - 170, cy - rr * 0.45]} b={[cx2 + 170, cy - rr * 0.45]} color={C.ink} w={7} o={t1} />
        <Dot p={[cx2 - rr * 0.893, cy - rr * 0.45]} color={RED} o={t1} />
        <Dot p={[cx2 + rr * 0.893, cy - rr * 0.45]} color={RED} o={t1} />
      </Stage>
      <Note x={cx1 - 150} y={cy + 150} start={l(1, 0.1)} w={400} size={46} color={C.green}>✓ touches</Note>
      <Note x={cx2 - 190} y={cy + 150} start={l(1, 0.5)} w={460} size={46} color={RED}>✗ cuts through</Note>
      <Note x={900} y={140} start={l(0, 0.1)} w={900} size={50} color={AMB}>The ball bulges out of the cube.</Note>
      <Note x={1000} y={680} start={l(2, 0.2)} w={800} size={56}>
        <Tex tex="r=\,?" size={96} color={GREEN} />
      </Note>
    </>
  );
};

const makePause = (v: 'main' | 'variant'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const Pm = mkP(330, 700, 55);
  const Pv = mkP(330, 700, 38);
  return (
    <>
      <Stage>
        {v === 'main' ? (
          <>
            <BallSvg b={ballOf(Pm, 1.5, R)} />
            <Cube3 P={Pm} id="p1" ball={ballOf(Pm, 1.5, R)} glow={[1, 1, 1, 1].map(() => 0.8)} />
          </>
        ) : (
          <>
            <BallSvg b={ballOf(Pv, 4, RV)} />
            <Cube3 P={Pv} a={3} H={9} id="p2" ball={ballOf(Pv, 4, RV)} glow={[0.8, 0.8, 0.8, 0.8]} />
          </>
        )}
      </Stage>
      {v === 'main' ? (
        <>
          <Note x={720} y={90} start={0} w={700} size={38}>{QTEXT}</Note>
          <Note x={720} y={350} start={0} w={700} size={42}>What is the radius of the ball?</Note>
          <ChoiceGrid x={720} y={440} start={() => 0} w={700} size={50} />
        </>
      ) : (
        <>
          <Note x={720} y={130} start={0} w={700} size={46}>A 6 by 6 by 9 box. A ball through its four bottom corners touches all four top edges.</Note>
          <Note x={720} y={420} start={0} w={700} size={64}>
            <Tex tex="r=\,?" size={80} color={GREEN} />
          </Note>
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1650} y={580} tick={TICK} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---- Solution 1 ----
const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = PL;
  const h = 1.5;
  const b = ballOf(P, h, R, 0.8);
  const slide = ease(f, l(1, 0.35), 50); // 0..1 along the axis
  const z = f < l(1, 0.35) ? h : f < l(2) ? h + 1.2 * Math.sin(slide * Math.PI * 2) * (1 - slide) : h;
  const zz = f < l(1, 0.35) ? h : f < l(2, 0.0) ? z : h;
  const Cc = P(0, 0, zz);
  const rg = ring(2).map(([x, y]) => P(x, y, 0));
  const axis = ease(f, l(1, 0.05), 20);
  const hseg = ease(f, l(2, 0.2), 14);
  const F0 = P(0, 0, 0);
  return (
    <>
      <Stage>
        <BallSvg b={b} fo={0.08} w={4} />
        <Cube3 P={P} id="ce" ball={b} />
        {rg.map((p, i) => (
          <g key={i}>
            <Seg a={p} b={Cc} color={GREEN} w={6} dash="12 9" p={ease(f, l(0, 0.25 + i * 0.12), 12)} />
            <Tick a={p} b={Cc} o={ease(f, l(0, 0.5 + i * 0.1), 8)} color={GREEN} />
            <Dot p={p} color={GREEN} o={ease(f, l(0, 0.2 + i * 0.1), 8)} />
          </g>
        ))}
        <Seg a={F0} b={P(0, 0, 5)} color={VIO} w={6} dash="12 9" p={axis} o={f >= l(2, 0.2) ? 0.5 : 1} />
        <Dot p={F0} color={VIO} o={axis} r={9} />
        <Seg a={F0} b={Cc} color={VIO} w={12} o={hseg} />
        <Dot p={Cc} color={GREEN} r={13} o={ease(f, l(0, 0.1), 8)} />
        <Lbl p={[F0[0] + 34, (F0[1] + Cc[1]) / 2 + 20]} text="h" color={VIO} size={64} o={hseg} />
      </Stage>
      <Note x={920} y={140} start={l(0, 0.3)} size={50} w={900}>Same distance to all <span style={{ color: GREEN }}>four corners</span></Note>
      <Note x={920} y={330} start={l(1, 0.3)} size={50} w={900}>So it sits on the <span style={{ color: VIO }}>line straight up</span> from the middle of the floor</Note>
      <Note x={920} y={580} start={l(2, 0.3)} size={56} w={900}>Height <Tex tex="h" size={64} color={VIO} /></Note>
    </>
  );
};

const Bottom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = PL;
  const h = 1.5;
  const b = ballOf(P, h, R, 0.8);
  const Cc = P(0, 0, h), F0 = P(0, 0, 0), K = P(2, 2, 0);
  // top view of the floor
  const T = mk2(1180, 380, 80);
  const tv = ease(f, l(1, 0.05), 14);
  const across = ease(f, l(1, 0.35), 14);
  const back = ease(f, l(1, 0.6), 14);
  // triangle (diagonal slice)
  const tx = 960, ty = 790;
  const TR: Pt = [tx, ty], TB: Pt = [tx + 380, ty], TT: Pt = [tx + 380, ty - 200];
  const tri = ease(f, l(3, 0.1), 16);
  return (
    <>
      <Stage>
        <BallSvg b={b} fo={0.08} w={4} />
        <Cube3 P={P} id="bo" ball={b} />
        <Seg a={F0} b={Cc} color={VIO} w={9} />
        <Lbl p={[F0[0] + 32, (F0[1] + Cc[1]) / 2 + 20]} text="h" color={VIO} size={56} />
        <Seg a={Cc} b={K} color={GREEN} w={9} p={ease(f, l(0, 0.5), 16)} />
        <Dot p={K} color={GREEN} />
        <Dot p={Cc} color={GREEN} r={13} />
        <Lbl p={[mid(Cc, K)[0] + 22, mid(Cc, K)[1] - 38]} text="r" color={GREEN} size={60} o={ease(f, l(0, 0.7), 10)} />
        {/* floor from above */}
        <g opacity={tv}>
          <polygon points={[T(-2, -2), T(2, -2), T(2, 2), T(-2, 2)].map((p) => p.join(',')).join(' ')} fill={C.card} stroke={C.ink} strokeWidth={5} />
          <Seg a={T(0, 0)} b={T(2, 0)} color={AMB} w={9} p={across} />
          <Seg a={T(2, 0)} b={T(2, 2)} color={AMB} w={9} p={back} />
          <Seg a={T(0, 0)} b={T(2, 2)} color={GREEN} w={7} dash="12 9" p={back} />
          <RightBox at={T(2, 0)} toward={T(0, 0)} along={T(2, 2)} o={back} />
          <Dot p={T(0, 0)} color={VIO} r={9} />
          <Dot p={T(2, 2)} color={GREEN} />
          <Lbl p={[T(1, 0)[0], T(1, 0)[1] + 38]} text="2" color={AMB} o={across} />
          <Lbl p={[T(2, 1)[0] + 38, T(2, 1)[1]]} text="2" color={AMB} o={back} />
        </g>
        {/* diagonal slice triangle */}
        <g opacity={tri}>
          <polygon points={`${TR.join(',')} ${TB.join(',')} ${TT.join(',')}`} fill={GREEN} fillOpacity={0.1} />
          <Seg a={TR} b={TB} color={AMB} w={9} />
          <Seg a={TB} b={TT} color={VIO} w={9} />
          <Seg a={TR} b={TT} color={GREEN} w={9} />
          <RightBox at={TB} toward={TR} along={TT} s={26} />
          <Lbl p={[mid(TR, TB)[0], TR[1] - 34]} text="floor" color={AMB} size={48} />
          <Lbl p={[TB[0] + 34, mid(TB, TT)[1]]} text="h" color={VIO} size={56} />
          <Lbl p={[mid(TR, TT)[0] - 30, mid(TR, TT)[1] - 34]} text="r" color={GREEN} size={56} />
        </g>
      </Stage>
      <Note x={900} y={50} start={l(0, 0.05)} size={50} w={900} color={GREEN}>One radius, two ways</Note>
      <PRow x={1440} y={290} tex="2^2+2^2=8" start={l(2, 0.2)} size={56} />
      <Note x={1440} y={375} start={l(2, 0.5)} size={36} w={450} color={AMB}>
        <Tex tex="\text{distance}^2=8" size={48} color={AMB} />
      </Note>
      <PRow x={1450} y={640} tex="r^2=8+h^2" start={l(3, 0.55)} size={64} color={GREEN} />
      <div style={{ position: 'absolute', left: 1380, top: 650, width: 460, height: 110, border: `5px solid ${GREEN}`, borderRadius: 20, opacity: ease(f, l(3, 0.55), 12), display: 'none' }} />
    </>
  );
};

const Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = PL;
  const h = 1.5;
  const b = ballOf(P, h, R, 0.8);
  const Cc = P(0, 0, h);
  const A = P(-2, -2, 4), B = P(2, -2, 4); // front -> right top edge
  const M = P(0, -2, 4);
  const L0 = at(scene, 0), L1 = l(1, 0.1), L2 = l(2);
  // sliding point along the edge
  const tt = f < L1 ? 0.5 + 0.5 * Math.sin(((f - L0) / 38) * Math.PI) * ease(f, l(0, 0.1), 6) : 0.5;
  const S = lerp(A, B, tt);
  const glow = [ease(f, l(0, 0.05), 12), 0, 0, 0];
  const ends = ease(f, l(2, 0.15), 12);
  // middle slice (right panel)
  const Q = mk2(1180, 720, 68);
  const sl = ease(f, l(3, 0.05), 14);
  const sh = [P(0, -2, 0), P(0, 2, 0), P(0, 2, 4), P(0, -2, 4)];
  const cz = Q(0, h);
  return (
    <>
      <Stage>
        <BallSvg b={b} fo={0.08} w={4} />
        <Cube3 P={P} id="to" ball={b} glow={glow} shade={sh} shadeO={sl} shadeColor={BLUE} />
        <Dot p={Cc} color={GREEN} r={13} />
        <Seg a={Cc} b={S} color={GREEN} w={7} o={f < L2 ? 1 : 0} />
        <Lbl p={[S[0], S[1] - 44]} text="?" color={RED} size={64} o={f < L1 ? 1 : 0} />
        <Seg a={Cc} b={A} color={GREEN} w={7} dash="12 9" o={ends} />
        <Seg a={Cc} b={B} color={GREEN} w={7} dash="12 9" o={ends} />
        <Tick a={Cc} b={A} o={ends} color={GREEN} />
        <Tick a={Cc} b={B} o={ends} color={GREEN} />
        <Seg a={Cc} b={M} color={GREEN} w={8} o={f >= L2 ? ease(f, l(2, 0.5), 10) : 0} />
        <Dot p={M} color={RED} o={ease(f, l(2, 0.45), 8)} />
        <RightBox at={M} toward={Cc} along={B} o={ease(f, l(2, 0.7), 10)} s={22} />
        {/* middle slice */}
        <g opacity={sl}>
          <Square2 Q={Q} />
          <Circ2 c={cz} r={R * 68} color={GREEN} o={0.9} fo={0.06} />
          <Seg a={Q(0, 0)} b={Q(0, h)} color={VIO} w={8} o={ease(f, l(3, 0.45), 10)} />
          <Seg a={Q(0, h)} b={Q(0, 4)} color={AMB} w={8} o={ease(f, l(3, 0.6), 10)} />
          <Seg a={Q(0, 4)} b={Q(2, 4)} color={BLUE} w={8} o={ease(f, l(3, 0.3), 10)} />
          <Seg a={cz} b={Q(2, 4)} color={GREEN} w={8} o={ease(f, l(4, 0.1), 10)} />
          <Dot p={cz} color={GREEN} r={12} />
          <Dot p={Q(2, 4)} color={RED} o={ease(f, l(3, 0.3), 8)} />
          <Lbl p={[Q(1, 4)[0], Q(1, 4)[1] - 36]} text="2" color={BLUE} o={ease(f, l(3, 0.3), 10)} />
          <Lbl p={[Q(0, 0.75)[0] + 34, Q(0, 0.75)[1]]} text="h" color={VIO} o={ease(f, l(3, 0.45), 10)} size={52} />
          <Lbl p={[Q(0, 2.75)[0] - 14, Q(0, 2.75)[1]]} text="4 − h" color={AMB} o={ease(f, l(3, 0.6), 10)} size={48} anchor="end" />
        </g>
      </Stage>
      <Note x={900} y={120} start={l(1, 0.05)} size={44} w={950} o={f < l(3) ? 1 : 0}>The ball only <span style={{ color: AMB }}>grazes</span> the edge</Note>
      <Note x={900} y={190} start={l(1, 0.5)} size={44} w={950} o={f < l(3) ? 1 : 0}>Nearest point to the center</Note>
      <Note x={900} y={260} start={l(2, 0.4)} size={44} w={950} o={f < l(3) ? 1 : 0}>Both ends equally far, so the <span style={{ color: RED }}>middle</span></Note>
      <PRow x={1100} y={200} tex="r^2=8+h^2" start={l(3, 0.05)} size={48} color={C.muted} o={f >= l(3) ? 1 : 0} />
      <PRow x={1100} y={300} tex="r^2=2^2+(4-h)^2" start={l(4, 0.4)} size={52} color={GREEN} />
      <div style={{ position: 'absolute', left: 1392, top: 395, width: 480, height: 80, border: `5px solid ${GREEN}`, borderRadius: 16, display: 'none' }} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const Q = mk2(350, 700, 75);
  const h = 1.5;
  const X = 700;
  const hl = ease(f, l(3, 0.5), 12);
  const old = 1 - ease(f, l(4), 10); // the first rows clear out before h goes back in
  const up = ease(f, l(4) + 8, 16);
  return (
    <>
      <Stage>
        <Square2 Q={Q} />
        <Circ2 c={Q(0, h)} r={R * 75} color={GREEN} fo={0.06} />
        <Seg a={Q(0, h)} b={Q(0, 4)} color={AMB} w={8} />
        <Seg a={Q(0, 0)} b={Q(0, h)} color={VIO} w={8} />
        <Dot p={Q(0, h)} color={GREEN} r={11} />
        <Dot p={Q(2, 4)} color={RED} r={9} />
        <Lbl p={[Q(0, 0.75)[0] + 28, Q(0, 0.75)[1]]} text="h" color={VIO} size={48} o={1 - hl} />
        <Lbl p={[Q(0, 2.75)[0] + 16, Q(0, 2.75)[1]]} text="4 − h" color={AMB} size={48} anchor="start" />
        <Lbl p={[Q(0, 0.75)[0] + 28, Q(0, 0.75)[1]]} text="3/2" color={VIO} size={52} o={hl} anchor="start" />
      </Stage>
      <PRow x={X} y={90} tex="8+h^2=4+(4-h)^2" start={l(0, 0.3)} size={52} o={old} />
      <PRow x={X} y={170} tex="(4-h)^2=16-8h+h^2" start={l(1, 0.35)} size={52} o={old} color={AMB} />
      <PRow x={X} y={250} tex="8+h^2=4+16-8h+h^2" start={l(1, 0.75)} size={52} o={f >= l(2, 0.4) ? 0 : 1} />
      <PRow x={X} y={250} tex="8+\cancel{h^2}=4+16-8h+\cancel{h^2}" start={l(2, 0.4)} size={52} o={old} />
      <PRow x={X} y={330} tex="8=20-8h" start={l(2, 0.75)} size={52} o={old} />
      <PRow x={X} y={410} tex="8h=12" start={l(3, 0.15)} size={52} o={old} />
      <PRow x={X} y={500 - 410 * up} tex="h=\dfrac{12}{8}=\dfrac32" start={l(3, 0.5)} size={56} color={VIO} />
      <PRow x={X} y={290} tex="r^2=8+h^2=8+\dfrac94=\dfrac{41}4" start={l(4, 0.4)} size={56} color={GREEN} />
      <PRow x={1560} y={280} tex="\left(\dfrac32\right)^2=\dfrac94" start={l(4, 0.15)} size={48} color={C.muted} />
      <PRow x={1560} y={440} tex="8=\dfrac{32}4" start={l(4, 0.3)} size={48} color={C.muted} />
      <PRow x={X} y={500} tex="r=\dfrac{\sqrt{41}}{\sqrt4}=\dfrac{\sqrt{41}}2" start={l(5, 0.35)} size={56} color={C.green} />
      <Answer x={1640} y={705} value="D" start={at(scene, 5, 0.92)} chime={CHIME} />
    </>
  );
};

// ---- Solution 2 ----
const Face: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = PL;
  const b = ballOf(P, 1.5, R, 1 - ease(f, l(1, 0.1), 14));
  const sh = [P(-2, -2, 0), P(2, -2, 0), P(2, -2, 4), P(-2, -2, 4)];
  const three = 1 - ease(f, l(1, 0.15), 14);
  const Q = mk2(500, 740, 105);
  const x = 2.5;
  const c = Q(0, 4 - x);
  const two = ease(f, l(1, 0.2), 16);
  const X = 940;
  return (
    <>
      <Stage>
        <g opacity={three}>
          <BallSvg b={b} fo={0.08} w={4} />
          <Cube3 P={P} id="fa" ball={b} shade={sh} shadeO={ease(f, l(0, 0.3), 14)} />
        </g>
        <g opacity={two}>
          <Square2 Q={Q} />
          <Circ2 c={c} r={x * 105} color={BLUE} fo={0.1} p={ease(f, l(1, 0.35), 24)} />
          <Seg a={Q(0, 4)} b={c} color={BLUE} w={8} o={ease(f, l(3, 0.3), 10)} />
          <Seg a={c} b={Q(0, 0)} color={AMB} w={8} o={ease(f, l(4, 0.15), 10)} />
          <Seg a={Q(0, 0)} b={Q(2, 0)} color={C.ink} w={8} o={ease(f, l(4, 0.5), 10)} />
          <Seg a={c} b={Q(2, 0)} color={BLUE} w={8} o={ease(f, l(5, 0.15), 10)} />
          <polygon points={[c, Q(0, 0), Q(2, 0)].map((p) => p.join(',')).join(' ')} fill={BLUE} fillOpacity={0.14 * ease(f, l(5, 0.3), 12)} />
          <Dot p={Q(-2, 0)} color={RED} o={ease(f, l(2, 0.3), 8)} />
          <Dot p={Q(2, 0)} color={RED} o={ease(f, l(2, 0.3), 8)} />
          <Dot p={Q(0, 4)} color={RED} o={ease(f, l(2, 0.7), 8)} />
          <Dot p={c} color={BLUE} r={13} o={ease(f, l(3, 0.15), 10)} />
          <Lbl p={[c[0] + 40, (Q(0, 4)[1] + c[1]) / 2]} text="x" color={BLUE} size={62} o={ease(f, l(3, 0.4), 10)} />
          <Lbl p={[c[0] - 85, (c[1] + Q(0, 0)[1]) / 2]} text="4 − x" color={AMB} size={50} o={ease(f, l(4, 0.25), 10)} />
          <Lbl p={[Q(1, 0)[0], Q(1, 0)[1] + 40]} text="2" color={C.ink} size={52} o={ease(f, l(4, 0.55), 10)} />
          <Lbl p={[mid(c, Q(2, 0))[0] + 40, mid(c, Q(2, 0))[1] - 45]} text="x" color={BLUE} size={58} o={ease(f, l(5, 0.2), 10)} />
        </g>
      </Stage>
      <Note x={920} y={120} start={l(0, 0.3)} size={48} w={900} o={f < l(1) ? 1 : 0}>Look straight at <span style={{ color: BLUE }}>one side face</span></Note>
      <Note x={X} y={120} start={l(1, 0.5)} size={46} w={900} o={f < l(3) ? 1 : 0}>A flat slice of a ball is a <span style={{ color: BLUE }}>circle</span></Note>
      <PRow x={X} y={220} tex="x^2=2^2+(4-x)^2" start={l(5, 0.45)} size={56} color={BLUE} />
      <PRow x={X} y={330} tex="x^2=4+16-8x+x^2" start={l(6, 0.1)} size={56} o={f >= l(6, 0.4) ? 0 : 1} />
      <PRow x={X} y={330} tex="\cancel{x^2}=4+16-8x+\cancel{x^2}" start={l(6, 0.4)} size={56} />
      <PRow x={X} y={440} tex="8x=20" start={l(6, 0.6)} size={56} />
      <PRow x={X} y={540} tex="x=\dfrac{20}8=\dfrac52" start={l(6, 0.8)} size={60} color={BLUE} />
    </>
  );
};

const Depth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const Q2 = mk2(420, 740, 105);
  const x = 2.5;
  const c2 = Q2(0, 4 - x);
  const face = 1 - ease(f, l(1, 0.1), 14);
  const P = PL;
  const b = ballOf(P, 1.5, R, ease(f, l(0, 0.5), 18));
  const d3 = ease(f, l(1, 0.1), 14);
  const Qp = P(0, -2, 1.5), Pc = P(0, 0, 1.5);
  const seg = ease(f, l(1, 0.4), 16);
  const T = mk2(1500, 330, 40);
  const tvw = ease(f, l(1, 0.7), 14);
  // depth triangle
  const tx = 1080, ty = 660;
  const TQ: Pt = [tx, ty], TP: Pt = [tx + 200, ty], TT: Pt = [tx, ty - 250];
  const tri = ease(f, l(2, 0.1), 16);
  return (
    <>
      <Stage>
        <g opacity={face}>
          <Square2 Q={Q2} />
          <Circ2 c={c2} r={x * 105} color={BLUE} fo={0.1} />
          <Dot p={c2} color={BLUE} r={12} />
        </g>
        <g opacity={d3}>
          <BallSvg b={b} fo={0.08} w={4} />
          <Cube3 P={P} id="de" ball={b} />
          <Seg a={Qp} b={Pc} color={VIO} w={10} p={seg} />
          <Dot p={Qp} color={BLUE} r={12} />
          <Dot p={Pc} color={GREEN} r={13} o={seg} />
          <Lbl p={[mid(Qp, Pc)[0], mid(Qp, Pc)[1] - 36]} text="2" color={VIO} size={56} o={seg} />
        </g>
        {/* top view */}
        <g opacity={tvw * (f < l(2) ? 1 : 0)}>
          <polygon points={[T(-2, -2), T(2, -2), T(2, 2), T(-2, 2)].map((p) => p.join(',')).join(' ')} fill={C.card} stroke={C.ink} strokeWidth={4} />
          <Seg a={T(-2, -2)} b={T(2, -2)} color={BLUE} w={9} />
          <Seg a={T(0, -2)} b={T(0, 0)} color={VIO} w={8} />
          <Dot p={T(0, 0)} color={GREEN} r={9} />
          <Lbl p={[T(0, -1)[0] + 30, T(0, -1)[1]]} text="2" color={VIO} size={44} />
        </g>
        {/* depth triangle */}
        <g opacity={tri}>
          <polygon points={`${TQ.join(',')} ${TP.join(',')} ${TT.join(',')}`} fill={GREEN} fillOpacity={0.1} />
          <Seg a={TQ} b={TP} color={VIO} w={9} />
          <Seg a={TQ} b={TT} color={BLUE} w={9} />
          <Seg a={TP} b={TT} color={GREEN} w={9} />
          <RightBox at={TQ} toward={TP} along={TT} s={26} />
          <Lbl p={[mid(TQ, TP)[0], TQ[1] + 40]} text="2" color={VIO} size={52} />
          <Lbl p={[mid(TP, TT)[0] + 36, mid(TP, TT)[1] - 20]} text="r" color={GREEN} size={56} />
        </g>
      </Stage>
      <TexAt p={[tx - 50, mid(TQ, TT)[1]]} tex="\dfrac52" color={BLUE} size={54} o={tri} />
      <Note x={760} y={120} start={l(0, 0.1)} size={44} w={600} o={f < l(1) ? 1 : 0}>
        <span style={{ color: BLUE }}>x</span> <Tex tex="=\dfrac52" size={50} color={BLUE} />
      </Note>
      <div style={{ position: 'absolute', left: 960, top: 110, opacity: pulse(f, l(0, 0.2), l(1, 0.0)) * 1, background: RED, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 46, fontWeight: 900 }}>
        circle ≠ ball
      </div>
      <PRow x={900} y={120} tex="r^2=4+\dfrac{25}4=\dfrac{16}4+\dfrac{25}4=\dfrac{41}4" start={l(3, 0.15)} size={48} />
      <PRow x={1500} y={280} tex="r=\dfrac{\sqrt{41}}2" start={l(3, 0.55)} size={60} color={C.green} />
      <Chip x={900} y={745} start={l(4, 0.15)} color={VIO} size={44}>Flat face → circle → one step deeper</Chip>
      <Answer x={1700} y={600} value="D" start={at(scene, 3, 0.96)} chime={CHIME} />
    </>
  );
};

// ---- traps ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const win = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  const wC = win(l(0), l(1)), wA = win(l(1), l(2)), wB = win(l(2), l(3)), wE = win(l(3), l(4)), wE2 = ease(f, l(4), 10);
  const u = 55;
  const Q = mk2(330, 690, u);
  const P = PL;
  const wEc = ease(f, l(3), 10); // the 8-corner cube stays for both E lines
  const bE = ballOf(P, 2, Math.sqrt(12), wEc);
  const PA = mkP(340, 650, 85); // A: the 3D view of sol2-depth
  const bA = ballOf(PA, 1.5, R);
  const Qp = PA(0, -2, 1.5), Pc = PA(0, 0, 1.5);
  const faceCircle = Array.from({ length: 72 }, (_, i) => PA(2.5 * Math.cos((i * Math.PI) / 36), -2, 1.5 + 2.5 * Math.sin((i * Math.PI) / 36)));
  const deep = ease(f, l(1, 0.5), 12);
  const rg = ring(2);
  const corners = [...rg.map(([x, y]) => P(x, y, 0)), ...rg.map(([x, y]) => P(x, y, 4))];
  const X = 700;
  // zoom on one top edge (E, line 4)
  const zc: Pt = [1200, 600], zr = 230;
  const half = 170;
  const zy = zc[1] - Math.sqrt(zr * zr - half * half);
  return (
    <>
      <Stage>
        {/* C */}
        <g opacity={wC}>
          <Square2 Q={Q} />
          <Circ2 c={Q(0, 1)} r={3 * u} color={GREEN} fo={0.08} />
          <Seg a={Q(-2, 4)} b={Q(2, 4)} color={AMB} w={8} />
          <Dot p={Q(0, 4)} color={GREEN} r={11} />
          <Seg a={Q(2, 4)} b={Q(2.9, 4)} color={RED} w={7} o={ease(f, l(0, 0.6), 10)} dash="6 8" />
          <Dot p={Q(2, 4)} color={RED} o={ease(f, l(0, 0.5), 8)} />
          <Dot p={Q(-2, 4)} color={RED} o={ease(f, l(0, 0.5), 8)} />
          <Lbl p={[Q(0, 1)[0] + 20, Q(0, 1)[1] + 4]} text="3" color={GREEN} size={56} />
        </g>
        {/* A */}
        <g opacity={wA}>
          <BallSvg b={bA} fo={0.08} w={4} />
          <Cube3 P={PA} id="tra" ball={bA} />
          <polygon points={faceCircle.map((p) => p.join(',')).join(' ')} fill={BLUE} fillOpacity={0.14} stroke={BLUE} strokeWidth={6} />
          <Seg a={Qp} b={PA(0, -2, 4)} color={BLUE} w={7} />
          <Lbl p={[Qp[0] + 34, mid(Qp, PA(0, -2, 4))[1]]} text="x" color={BLUE} size={52} />
          <Seg a={Qp} b={Pc} color={VIO} w={10} p={deep} />
          <Dot p={Qp} color={BLUE} r={12} />
          <Dot p={Pc} color={GREEN} r={13} o={deep} />
          <Lbl p={[mid(Qp, Pc)[0], mid(Qp, Pc)[1] - 36]} text="2" color={VIO} size={56} o={deep} />
        </g>
        {/* B */}
        <g opacity={wB}>
          <Square2 Q={Q} />
          <Circ2 c={Q(0, 0)} r={Math.sqrt(8) * u} color={GREEN} fo={0.08} />
          <Seg a={Q(-2, 4)} b={Q(2, 4)} color={AMB} w={8} />
          <Seg a={Q(0, 0)} b={Q(2, 0)} color={AMB} w={7} />
          <Seg a={Q(2, 0)} b={Q(2, 2)} color={AMB} w={7} />
          <Seg a={Q(0, 0)} b={Q(2, 2)} color={GREEN} w={7} />
          <Dot p={Q(0, 0)} color={VIO} r={10} />
          <Seg a={Q(0, Math.sqrt(8))} b={Q(0, 4)} color={RED} w={8} dash="6 8" o={ease(f, l(2, 0.55), 10)} />
          <Lbl p={[Q(0, 3.4)[0] + 44, Q(0, 3.4)[1]]} text="gap" color={RED} size={44} o={ease(f, l(2, 0.55), 10)} />
        </g>
        {/* E */}
        <g>
          <BallSvg b={bE} />
          <Cube3 P={P} id="tre" ball={bE} o={wEc} glow={[wE2, 0, 0, 0]} glowColor={RED} />
          {corners.map((p, i) => (
            <Dot key={i} p={p} color={RED} o={wEc * ease(f, l(3, 0.15 + i * 0.05), 8)} />
          ))}
          <Dot p={P(0, 0, 2)} color={GREEN} r={11} o={wEc} />
        </g>
        <g opacity={wE2}>
          <circle cx={zc[0]} cy={zc[1]} r={zr} fill={GREEN} fillOpacity={0.14} stroke={GREEN} strokeWidth={6} />
          <Seg a={[zc[0] - half, zy]} b={[zc[0] + half, zy]} color={RED} w={14} />
          <Dot p={[zc[0] - half, zy]} color={RED} r={14} />
          <Dot p={[zc[0] + half, zy]} color={RED} r={14} />
          <Lbl p={[zc[0], zy + 46]} text="edge" color={RED} />
        </g>
      </Stage>
      {/* C text */}
      <Note x={X} y={110} start={l(0, 0.1)} size={44} w={1100} o={wC}>Ball touches the <span style={{ color: AMB }}>top face</span> at its middle</Note>
      <PRow x={X} y={230} tex="r^2=8+(4-r)^2" start={l(0, 0.4)} size={54} o={wC} />
      <PRow x={X} y={340} tex="r=3" start={l(0, 0.7)} size={60} color={RED} o={wC} />
      <Note x={X} y={450} start={l(0, 0.6)} size={42} w={1100} color={RED} o={wC}>It misses all four edges.</Note>
      {/* A text */}
      <Note x={X} y={110} start={l(1, 0.1)} size={44} w={1100} o={wA}>The <span style={{ color: BLUE }}>circle</span> on one face</Note>
      <PRow x={X} y={230} tex="x=\dfrac52" start={l(1, 0.2)} size={60} color={BLUE} o={wA} />
      <Note x={X} y={410} start={l(1, 0.55)} size={42} w={1100} color={RED} o={wA}>Not the ball: go 2 deeper.</Note>
      {/* B text */}
      <Note x={X} y={110} start={l(2, 0.1)} size={44} w={1100} o={wB}>Center on the floor</Note>
      <PRow x={X} y={230} tex="2^2+2^2=8" start={l(2, 0.25)} size={54} o={wB} />
      <PRow x={X} y={330} tex="\sqrt8=2\sqrt2" start={l(2, 0.45)} size={60} color={RED} o={wB} />
      <Note x={X} y={450} start={l(2, 0.6)} size={42} w={1100} color={RED} o={wB}>Its top is below the top edges.</Note>
      {/* E text */}
      <PRow x={900} y={130} tex="\sqrt{2^2+2^2+2^2}=\sqrt{12}=2\sqrt3" start={l(3, 0.35)} size={50} o={wE} />
      <Note x={900} y={260} start={l(3, 0.5)} size={42} w={900} color={RED} o={wE}>Through all 8 corners</Note>
      <Note x={900} y={140} start={l(4, 0.15)} size={44} w={900} o={wE2}>
        The edge <span style={{ color: RED }}>cuts through</span> the ball
      </Note>
      <Chip x={900} y={230} start={l(4, 0.7)} color={RED} size={44}>✗ not touching</Chip>
    </>
  );
};

// ---- variant ----
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = PV;
  const b = ballOf(P, 4, RV, ease(f, l(1, 0.1), 18));
  const rg = ring(3);
  const gl = [0, 1, 2, 3].map((i) => ease(f, l(1, 0.4 + i * 0.1), 10));
  return (
    <>
      <Stage>
        <BallSvg b={b} />
        <Cube3 P={P} a={3} H={9} id="vq" ball={b} glow={gl} o={ease(f, l(0, 0.05), 12)} />
        {rg.map(([x, y], i) => (
          <Dot key={i} p={P(x, y, 0)} color={GREEN} o={ease(f, l(1, 0.25 + i * 0.08), 8)} />
        ))}
        <Lbl p={[mid(P(-3, -3, 0), P(3, -3, 0))[0], mid(P(-3, -3, 0), P(3, -3, 0))[1] + 40]} text="6" color={AMB} o={ease(f, l(0, 0.3), 10)} />
        <Lbl p={[mid(P(-3, -3, 0), P(-3, 3, 0))[0] - 32, mid(P(-3, -3, 0), P(-3, 3, 0))[1] + 28]} text="6" color={AMB} o={ease(f, l(0, 0.5), 10)} />
        <Lbl p={[P(-3, -3, 4.5)[0] - 36, P(-3, -3, 4.5)[1]]} text="9" color={AMB} o={ease(f, l(0, 0.7), 10)} />
      </Stage>
      <Note x={980} y={140} start={l(0, 0.1)} size={56} w={850} color={VIO}>Your turn</Note>
      <Note x={980} y={250} start={l(0, 0.3)} size={50} w={850}>A box: 6 by 6, and 9 tall</Note>
      <Note x={980} y={400} start={l(1, 0.1)} size={50} w={850}>A ball through the <span style={{ color: GREEN }}>4 bottom corners</span></Note>
      <Note x={980} y={540} start={l(1, 0.4)} size={50} w={850}>It touches all <span style={{ color: AMB }}>4 top edges</span></Note>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = PV;
  const hv = 4;
  const b = ballOf(P, hv, RV, 0.9);
  const Cc = P(0, 0, hv);
  const F0 = P(0, 0, 0);
  const K = P(3, 3, 0);
  const M = P(0, -3, 9);
  const first = f < l(4, 0.0) ? 1 : 0;
  const X = 960;
  return (
    <>
      <Stage>
        <BallSvg b={b} fo={0.08} w={4} />
        <Cube3 P={P} a={3} H={9} id="va" ball={b} glow={[ease(f, l(1, 0.1), 10), 0, 0, 0]} />
        <Seg a={F0} b={Cc} color={VIO} w={9} o={ease(f, l(0, 0.1), 10)} />
        <Lbl p={[F0[0] + 30, mid(F0, Cc)[1] + 10]} text="h" color={VIO} size={52} o={ease(f, l(0, 0.1), 10)} />
        <Seg a={Cc} b={K} color={GREEN} w={8} o={ease(f, l(0, 0.35), 10)} />
        <Dot p={K} color={GREEN} o={ease(f, l(0, 0.35), 8)} />
        <Dot p={Cc} color={GREEN} r={13} />
        <Seg a={Cc} b={M} color={GREEN} w={8} o={ease(f, l(1, 0.3), 10)} />
        <Dot p={M} color={RED} o={ease(f, l(1, 0.3), 8)} />
      </Stage>
      <PRow x={X} y={110} tex="3^2+3^2=9+9=18" start={l(0, 0.4)} size={50} o={first} />
      <PRow x={X} y={195} tex="r^2=18+h^2" start={l(0, 0.8)} size={52} color={GREEN} o={first} />
      <PRow x={X} y={285} tex="r^2=3^2+(9-h)^2" start={l(1, 0.4)} size={50} color={GREEN} o={first} />
      <PRow x={X} y={375} tex="18+h^2=9+(9-h)^2" start={l(2, 0.3)} size={50} o={first} />
      <PRow x={X} y={465} tex="18+h^2=9+81-18h+h^2" start={l(3, 0.1)} size={50} o={first * (f >= l(3, 0.35) ? 0 : 1)} />
      <PRow x={X} y={465} tex="18+\cancel{h^2}=9+81-18h+\cancel{h^2}" start={l(3, 0.35)} size={50} o={first} />
      <PRow x={X} y={555} tex="18=90-18h" start={l(3, 0.5)} size={50} o={first} />
      <PRow x={X} y={635} tex="18h=72" start={l(3, 0.7)} size={50} o={first} />
      <PRow x={X} y={715} tex="h=4" start={l(3, 0.88)} size={56} color={VIO} o={first} />
      <PRow x={X} y={200} tex="r^2=18+4^2=18+16=34" start={l(4, 0.15)} size={56} color={GREEN} />
      <PRow x={X} y={330} tex="r=\sqrt{34}" start={l(4, 0.55)} size={70} color={C.green} />
      <Answer x={1560} y={640} value="√34" start={at(scene, 4, 0.96)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = PL;
  const b = ballOf(P, 1.5, R, 0.9);
  const Cc = P(0, 0, 1.5), M = P(0, -2, 4), K = P(2, 2, 0);
  const p0 = pulse(f, l(0, 0.4), l(0, 0.8));
  const two = ease(f, l(1, 0.1), 14);
  return (
    <>
      <Stage>
        <BallSvg b={b} fo={0.08} w={4} />
        <Cube3 P={P} id="re" ball={b} glow={[0.9, 0, 0, 0]} />
        <Dot p={Cc} color={GREEN} r={13} />
        <Seg a={Cc} b={M} color={GREEN} w={9} o={ease(f, l(0, 0.25), 12)} />
        <Dot p={M} color={RED} r={11 + 9 * p0} o={ease(f, l(0, 0.25), 8)} />
        <Seg a={Cc} b={K} color={GREEN} w={9} o={two} />
        <Dot p={K} color={GREEN} o={two} />
      </Stage>
      <Note x={940} y={120} start={l(0, 0.1)} size={46} w={900} o={f < l(2) ? 1 : 0}>
        Touches an edge at the point <span style={{ color: RED }}>nearest the center</span>
      </Note>
      <PRow x={960} y={350} tex="r^2=8+h^2" start={l(1, 0.2)} size={60} color={GREEN} o={f < l(2) ? 1 : 0} />
      <PRow x={1330} y={440} tex="=" start={l(1, 0.4)} size={64} o={f < l(2) ? 1 : 0} />
      <PRow x={960} y={520} tex="r^2=4+(4-h)^2" start={l(1, 0.6)} size={60} color={GREEN} o={f < l(2) ? 1 : 0} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('main'),
  'sol1-center': Center,
  'sol1-bottom': Bottom,
  'sol1-top': Top,
  'sol1-solve': Solve,
  'sol2-face': Face,
  'sol2-depth': Depth,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause('variant'),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube, the see-through ball bulging out, 4 bottom corners dotted, 4 top edges orange, label 4. No answer.
export const Thumb: React.FC = () => {
  const P = PT;
  const b = ballOf(P, 1.5, R);
  const rg = ring(2);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Just a', <span key="x" style={{ color: RED }}>Touch?</span>]}>
      <svg viewBox="150 100 740 760" style={{ width: '100%', height: '100%' }}>
        <BallSvg b={b} fo={0.18} w={7} />
        <Cube3 P={P} id="th" ball={b} glow={[1, 1, 1, 1]} />
        {rg.map(([x, y], i) => (
          <Dot key={i} p={P(x, y, 0)} color={GREEN} r={17} />
        ))}
        <Lbl p={[P(-2, -2, 2)[0] - 40, P(-2, -2, 2)[1]]} text="4" color={AMB} size={80} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
