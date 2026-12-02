import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Step, XMark, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-slanted-tangent-circles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
type Map = (p: Pt) => Pt;
const view = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const kOf = (m: Map) => m([1, 0])[0] - m([0, 0])[0];

const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BIGC = '#9a93c9'; // the big circle: lighter so it doesn't dominate
const R1 = Math.sqrt(50);
const R2 = Math.sqrt(1250);

type Cfg = { m: Map; W: { x: number; y: number; w: number; h: number }; B: Pt; c: number; lab: string; labAt: Pt };
const CFG1: Cfg = { m: view(588, 550, 22), W: { x: 60, y: 110, w: 924, h: 748 }, B: [10, 0], c: 10, lab: 'y = x + 10', labAt: [4.2, 17.8] };
const CFG2: Cfg = { m: view(330, 418, 22), W: { x: 90, y: 110, w: 735, h: 748 }, B: [14, 0], c: 2, lab: 'y = x + 2', labAt: [8, 12.6] };
const M1 = CFG1.m;
const M2 = CFG2.m;

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; prog?: number }> = ({ a, b, color, w = 8, o = 1, dash, prog = 1 }) =>
  o <= 0 || prog <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * prog} y2={a[1] + (b[1] - a[1]) * prog} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

const Circ: React.FC<{ m: Map; c: Pt; r: number; color: string; prog?: number; w?: number; o?: number; fill?: number }> = ({ m, c, r, color, prog = 1, w = 7, o = 1, fill = 0.06 }) => {
  if (prog <= 0 || o <= 0) return null;
  const [cx, cy] = m(c);
  const R = r * kOf(m);
  return <circle cx={cx} cy={cy} r={R} fill={color} fillOpacity={fill * prog} stroke={color} strokeWidth={w} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} transform={`rotate(-90 ${cx} ${cy})`} />;
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Angle arc at vertex v between the directions towards p and q (pixels). */
const AngArc: React.FC<{ v: Pt; p: Pt; q: Pt; r?: number; color: string; o: number }> = ({ v, p, q, r = 60, color, o }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(p[1] - v[1], p[0] - v[0]);
  const a2 = Math.atan2(q[1] - v[1], q[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const s1: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const s2: Pt = [v[0] + r * Math.cos(a2), v[1] + r * Math.sin(a2)];
  return <path d={`M ${s1[0]} ${s1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${s2[0]} ${s2[1]}`} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};

/** A measured segment: line with end ticks and a label. */
const Dim: React.FC<{ a: Pt; b: Pt; label: string; color: string; o: number; lo?: Pt }> = ({ a, b, label, color, o, lo = [0, 40] }) => {
  if (o <= 0) return null;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      {[a, b].map((p, i) => (
        <line key={i} x1={p[0] - uy * 14} y1={p[1] + ux * 14} x2={p[0] + uy * 14} y2={p[1] - ux * 14} stroke={color} strokeWidth={6} strokeLinecap="round" />
      ))}
      <Lbl p={[(a[0] + b[0]) / 2 + lo[0], (a[1] + b[1]) / 2 + lo[1]]} text={label} color={color} size={52} />
    </g>
  );
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

/** The coordinate plane: window card, axes, the tangent line, A and B. `children` are clipped to the window; `over` is not. */
const Fig: React.FC<{ cfg: Cfg; lineO?: number; linePulse?: number; labelO?: number; children?: React.ReactNode; over?: React.ReactNode; zoom?: { at: Pt; s: number } }> = ({
  cfg,
  lineO = 1,
  linePulse = 0,
  labelO = 1,
  children,
  over,
  zoom,
}) => {
  const { m, W, B, c } = cfg;
  const A0 = m([0, 0]);
  const Bp = m(B);
  const id = `clip-${cfg.c}`;
  const z = zoom ? `translate(${zoom.at[0]} ${zoom.at[1]}) scale(${zoom.s}) translate(${-zoom.at[0]} ${-zoom.at[1]})` : undefined;
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x={W.x} y={W.y} width={W.w} height={W.h} rx={22} />
        </clipPath>
      </defs>
      <rect x={W.x} y={W.y} width={W.w} height={W.h} rx={22} fill={C.card} stroke={C.line} strokeWidth={4} />
      <g clipPath={`url(#${id})`}>
        <g transform={z}>
          <line x1={W.x} y1={A0[1]} x2={W.x + W.w} y2={A0[1]} stroke="#c9cedb" strokeWidth={3} />
          <line x1={A0[0]} y1={W.y} x2={A0[0]} y2={W.y + W.h} stroke="#c9cedb" strokeWidth={3} />
          <Seg a={m([-60, -60 + c])} b={m([60, 60 + c])} color={VIO} w={7 + 6 * linePulse} o={lineO} />
          {children}
          <Lbl p={m(cfg.labAt)} text={cfg.lab} color={VIO} size={52} anchor="end" o={labelO * lineO} />
          <Dot p={A0} color={C.ink} />
          <Dot p={Bp} color={C.ink} />
          <Lbl p={c === 2 ? [A0[0] - 90, A0[1] - 60] : [A0[0] - 90, A0[1] + 40]} text="(0, 0)" size={48} />
          <Lbl p={[Bp[0] + (c === 2 ? 104 : 88), Bp[1] + (c === 2 ? -44 : 40)]} text={`(${B[0]}, 0)`} size={48} />
        </g>
      </g>
      {over}
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, x = 1030, size = 54, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if ((s.opacity as number) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; color?: string; start: number; children: React.ReactNode }> = ({ x, y, w, h, color = C.violet, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '16px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

/** Round answer badge like ui.Answer, with a smaller font for longer values. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const CHOICES = ['5', '5\\sqrt{2}', '10', '10\\sqrt{2}', '25\\sqrt{2}'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const up = ease(f, c(0, 0.2), 20);
  const tip = M1([5, 15]);
  const base = M1([5, 5]);
  const p1 = pulse(f, c(1, 0.08), c(1, 0.3));
  const p2 = pulse(f, c(1, 0.38), c(1, 0.56));
  return (
    <>
      <Stage>
        <Fig
          cfg={CFG1}
          linePulse={p2}
          over={
            <>
            </>
          }
        >
          <Circ m={M1} c={[5, -35]} r={R2} color={BIGC} w={6 + 6 * p1} />
          <Circ m={M1} c={[5, 5]} r={R1} color={GREEN} w={7 + 7 * p1} />
          <Seg a={base} b={tip} color={RED} w={8} dash="16 12" prog={up} />
          <XMark at={M1([5, 10])} size={70} opacity={ease(f, c(0, 0.6), 8)} />
        </Fig>
        <Lbl p={M1([7.6, 8])} text="10" color={RED} size={64} o={ease(f, c(0, 0.45), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1180, top: 190, background: C.card, border: `7px solid ${RED}`, borderRadius: 30, padding: '12px 56px', fontSize: 130, fontWeight: 900, color: RED, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, c(0, 0.08)) }}>10?</div>
      <Text x={1070} y={470} w={780} size={58} weight={900} color={C.ink} style={fadeUp(f, c(1, 0.12))}>
        2 circles
      </Text>
      <Text x={1070} y={560} w={780} size={58} weight={900} color={VIO} style={fadeUp(f, c(1, 0.4))}>
        1 slanted line
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ab = pulse(f, c(0, 0.45), c(0, 0.95));
  const lp = pulse(f, c(1, 0.4), c(1, 0.85));
  const sp = pulse(f, c(2, 0.2), c(2, 0.9));
  return (
    <>
      <Stage>
        <Fig cfg={CFG1} linePulse={lp}>
          <Circ m={M1} c={[5, -35]} r={R2} color={BIGC} w={6} />
          <Circ m={M1} c={[5, 5]} r={R1} color={GREEN} w={7 + 6 * sp} />
        </Fig>
        <Ring p={M1([0, 0])} color={RED} o={ab} r={28} />
        <Ring p={M1([10, 0])} color={RED} o={ab} r={28} />
      </Stage>
      <div style={{ position: 'absolute', left: 1030, top: 130, width: 850, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Two different circles pass through <Mark on={c(0, 0.45)}>(0, 0) and (10, 0)</Mark> and are{' '}
        <Mark on={c(1, 0.35)}>tangent to the line <Tex tex="y = x + 10" size={46} /></Mark>. What is the radius of the <Mark on={c(2, 0.55)}>smaller</Mark> one?
      </div>
      <div style={{ position: 'absolute', left: 1030, top: 530, width: 850, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
        {CHOICES.map((t, i) => (
          <div key={t} style={{ ...fadeUp(f, c(2, 0.5 + i * 0.1), 10), background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={50} />
          </div>
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const T = M1([0, 10]);
  const z = 1 + 0 * ease(f, c(0, 0.1), 25) * (1 - ease(f, c(1, 0), 20));
  const touch = ease(f, c(0, 0.35), 10);
  const flash = pulse(f, c(1, 0.05), c(1, 0.3));
  const pick = ease(f, c(1, 0.4), 14);
  return (
    <>
      <Stage>
        <Fig cfg={CFG1} zoom={{ at: T, s: z }} labelO={1 - ease(f, c(0, 0.05), 8) + ease(f, c(1, 0), 10)}>
          <Circ m={M1} c={[5, -35]} r={R2} color={BIGC} w={6 + 6 * flash} o={1 - 0.6 * pick} />
          <Circ m={M1} c={[5, 5]} r={R1} color={GREEN} w={7 + 6 * flash + 4 * pick} />
          <Dot p={T} color={RED} r={13} o={touch} />
          <Ring p={T} color={RED} o={touch * 0.9} r={30} />
        </Fig>
        <Lbl p={M1([-8, 13.4])} text="touches once" color={RED} size={52} o={touch} />
        <Lbl p={M1([5, -6.5])} text="smaller → r = ?" color={GREEN} size={56} o={pick} />
      </Stage>
      <Check x={1030} y={230} start={c(0, 0.3)}>Tangent: touches the line once</Check>
      <Check x={1030} y={340} start={c(1, 0.1)}>Two circles do it</Check>
      <Pill x={1030} y={470} color={GREEN} style={{ ...fadeUp(f, c(1, 0.45)), fontSize: 46 }}>
        Goal: the SMALLER radius
      </Pill>
    </>
  );
};

const makePause = (prompt: string, cfg: Cfg, circles: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const m = cfg.m;
  return (
    <>
      <Stage>
        <Fig cfg={cfg}>
          {circles && (
            <>
              <Circ m={m} c={[5, -35]} r={R2} color={BIGC} w={6} />
              <Circ m={m} c={[5, 5]} r={R1} color={GREEN} w={7} />
            </>
          )}
        </Fig>
      </Stage>
      <Text x={cfg === CFG1 ? 1030 : 850} y={140} w={cfg === CFG1 ? 850 : 1000} size={54} weight={900} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={cfg === CFG1 ? 1450 : 1380} y={560} tick={TICK} />
    </>
  );
};

// the placeholder centre C = (5, -3) used while we hunt for k
const CC: Pt = [5, -3];

const SolCenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const C0 = M1(CC);
  const A = M1([0, 0]);
  const B = M1([10, 0]);
  const segs = ease(f, c(0, 0.25), 22);
  const bis = ease(f, c(1, 0.2), 24);
  return (
    <>
      <Stage>
        <Fig
          cfg={CFG1}
          over={
            <>
              <Lbl p={[C0[0], C0[1] + 62]} text="C" color={GREEN} size={56} o={ease(f, c(0, 0.2), 8) * (1 - ease(f, c(2, 0.1), 8))} />
              <Lbl p={M1([5.6, -12.4])} text="x = 5" color={AMB} size={52} o={bis} anchor="start" />
            </>
          }
        >
          <Seg a={M1([5, 18])} b={M1([5, -14])} color={AMB} w={6} dash="14 12" o={bis} />
          <Seg a={C0} b={A} color={GREEN} w={7} dash="14 10" prog={segs} />
          <Seg a={C0} b={B} color={GREEN} w={7} dash="14 10" prog={segs} />
          <Dot p={M1([5, 0])} color={AMB} r={13} o={bis} />
          <Dot p={C0} color={GREEN} r={14} o={ease(f, c(0, 0.2), 8)} />
        </Fig>
        <Lbl p={[C0[0], C0[1] + 62]} text="C = (5, k)" color={GREEN} size={52} o={ease(f, c(2, 0.2), 10)} />
      </Stage>
      <Eq y={170} start={c(0, 0.5)} tex={'CA = CB'} />
      <Text x={1030} y={260} w={800} size={44} weight={700} color={C.muted} style={fadeUp(f, c(0, 0.5))}>
        same distance from both dots
      </Text>
      <Eq y={380} start={c(1, 0.5)} tex={'x = 5'} color={AMB} />
      <Text x={1030} y={470} w={800} size={44} weight={700} color={C.muted} style={fadeUp(f, c(1, 0.5))}>
        halfway between 0 and 10
      </Text>
      <Eq y={590} start={c(2, 0.3)} tex={'C = (5,\\ k)'} color={GREEN} />
    </>
  );
};

const SolRadius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const C0 = M1(CC);
  const A = M1([0, 0]);
  const D = M1([5, 0]);
  const rad = ease(f, c(0, 0.05), 20);
  const legs = ease(f, c(0, 0.5), 12);
  return (
    <>
      <Stage>
        <Fig cfg={CFG1}>
          <Seg a={M1([5, 18])} b={M1([5, -14])} color={AMB} w={5} dash="14 12" o={0.6} />
          <Seg a={D} b={C0} color={C.ink} w={6} dash="12 9" o={ease(f, c(0, 0.4), 10)} />
          <Seg a={A} b={D} color={C.ink} w={6} o={ease(f, c(0, 0.4), 10)} />
          <Seg a={C0} b={A} color={GREEN} w={9} prog={rad} />
          <Dot p={C0} color={GREEN} r={14} />
          <RightMark at={D} toward={A} along={C0} o={legs} />
        </Fig>
        <Lbl p={[(A[0] + C0[0]) / 2 - 40, (A[1] + C0[1]) / 2 + 20]} text="r" color={GREEN} size={56} o={rad} />
        <Lbl p={[(A[0] + D[0]) / 2, A[1] - 34]} text="5" size={56} o={legs} />
        <Lbl p={[D[0] + 38, (D[1] + C0[1]) / 2]} text="k" size={56} o={legs} />
      </Stage>
      <Eq y={170} start={c(1, 0.3)} tex={'r^2 = 25 + k^2'} size={64} color={GREEN} />
    </>
  );
};

const SolSlant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const C0 = M1(CC);
  const U = M1([5, 15]);
  const F = M1([-4, 6]);
  const A = M1([0, 0]);
  const cf = ease(f, c(0, 0.15), 22);
  const up = ease(f, c(1, 0.15), 22);
  const gap = ease(f, c(2, 0.3), 10);
  const a45 = ease(f, c(3, 0.45), 12);
  const tri = ease(f, c(4, 0.1), 16);
  const marks = ease(f, c(4, 0.45), 12);
  const hyp = ease(f, c(5, 0.35), 12);
  return (
    <>
      <Stage>
        <Fig cfg={CFG1}>
          <Seg a={M1([5, 18])} b={M1([5, -14])} color={AMB} w={5} dash="14 12" o={0.35} />
          <Seg a={C0} b={A} color={GREEN} w={6} dash="12 10" o={0.35} />
          <path d={`M ${C0[0]} ${C0[1]} L ${F[0]} ${F[1]} L ${U[0]} ${U[1]} Z`} fill={VIO} fillOpacity={0.14 * tri} />
          <Seg a={C0} b={F} color={GREEN} w={9} prog={cf} />
          <Seg a={C0} b={U} color={hyp > 0 ? AMB : C.ink} w={hyp > 0 ? 11 : 6} dash={hyp > 0 ? undefined : '14 10'} prog={up} />
          <Seg a={F} b={U} color={GREEN} w={7} o={marks} />
          <RightMark at={F} toward={C0} along={U} o={cf} />
          <AngArc v={U} p={C0} q={F} r={70} color={C.ink} o={a45} />
          <AngArc v={C0} p={U} q={F} r={70} color={C.ink} o={marks} />
          <Dot p={C0} color={GREEN} r={14} />
          <Dot p={U} color={C.ink} r={13} o={up} />
        </Fig>
        <Lbl p={[(C0[0] + F[0]) / 2 - 44, (C0[1] + F[1]) / 2 - 30]} text="r" color={GREEN} size={56} o={cf} />
        <Lbl p={[(F[0] + U[0]) / 2 - 46, (F[1] + U[1]) / 2 - 26]} text="r" color={GREEN} size={56} o={marks} />
        <Lbl p={[U[0] + 100, U[1] - 28]} text="(5, 15)" size={48} o={up} />
        <Lbl p={[C0[0] + 112, (C0[1] + U[1]) / 2 + 10]} text="15 − k" color={AMB} size={52} o={gap} />
        <Lbl p={[U[0] - 85, U[1] + 150]} text="45°" size={48} o={a45} />
        <Lbl p={[C0[0] - 100, C0[1] + 52]} text="45°" size={48} o={marks} />
        <Lbl p={[F[0] - 80, F[1] + 40]} text="90°" size={48} o={marks} />
      </Stage>
      <Eq y={130} start={0} tex={'r^2 = 25 + k^2'} size={50} color={C.muted} />
      <Eq y={230} start={c(2, 0.4)} tex={'\\text{gap} = 15 - k'} color={AMB} />
      <Eq y={330} start={c(5, 0.55)} tex={'r = \\dfrac{15 - k}{\\sqrt{2}}'} color={AMB} size={62} />
      <Eq y={520} start={c(6, 0.5)} tex={'r^2 = \\dfrac{(15 - k)^2}{2}'} color={GREEN} size={62} />
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const P1 = M1([5, 5]);
  const P2 = M1([5, -35]);
  const cen = ease(f, c(5, 0.35), 14);
  const draw = ease(f, c(5, 0.5), 32);
  return (
    <>
      <Stage>
        <Fig
          cfg={CFG1}
          over={
            <>
              <Lbl p={[P1[0] + 4, P1[1] - 50]} text="(5, 5)" size={48} o={cen} />
              <Lbl p={[M1([5, -12.4])[0] + 100, M1([5, -12.4])[1] - 6]} text="(5, −35)" size={48} o={cen} />
            </>
          }
        >
          <Seg a={M1([5, 18])} b={M1([5, -14])} color={AMB} w={5} dash="14 12" />
          <Circ m={M1} c={[5, -35]} r={R2} color={BIGC} w={6} prog={draw} />
          <Circ m={M1} c={[5, 5]} r={R1} color={GREEN} w={7} prog={draw} />
          <Dot p={P1} color={GREEN} r={14} o={cen} />
          <Dot p={M1([5, -10])} color={BIGC} r={0} />
          <g opacity={cen} stroke={BIGC} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <line x1={P2[0] - 0} y1={M1([5, -9.5])[1]} x2={M1([5, -12.4])[0]} y2={M1([5, -12.4])[1]} />
            <path d={`M ${M1([5, -12.4])[0] - 16} ${M1([5, -12.4])[1] - 18} L ${M1([5, -12.4])[0]} ${M1([5, -12.4])[1]} L ${M1([5, -12.4])[0] + 16} ${M1([5, -12.4])[1] - 18}`} />
          </g>
        </Fig>
      </Stage>
      <Eq y={120} start={c(0, 0.5)} tex={'\\dfrac{(15 - k)^2}{2} = 25 + k^2'} size={52} />
      <Eq y={280} start={c(1, 0.5)} tex={'(15 - k)^2 = 50 + 2k^2'} size={52} />
      <Eq y={375} start={c(2, 0.5)} tex={'225 - 30k + k^2 = 50 + 2k^2'} size={52} />
      <Eq y={470} start={c(3, 0.5)} tex={'k^2 + 30k - 175 = 0'} size={52} />
      <Eq y={565} start={c(4, 0.5)} tex={'(k - 5)(k + 35) = 0'} size={52} />
      <Eq y={675} start={c(5, 0.15)} tex={'k = 5 \\ \\text{ or } \\ k = -35'} size={58} color={GREEN} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const P1 = M1([5, 5]);
  const A = M1([0, 0]);
  const D = M1([5, 0]);
  const rad = ease(f, c(0, 0.3), 16);
  const bigHL = ease(f, c(1, 0.2), 16);
  const win = ease(f, c(3, 0.6), 12);
  const P2b = M1([5, -12.4]);
  return (
    <>
      <Stage>
        <Fig
          cfg={CFG1}
          over={
            <>
              <Lbl p={[P1[0] + 84, P1[1] - 56]} text="(5, 5)" size={48} />
              <Lbl p={[P2b[0] + 100, P2b[1] - 6]} text="(5, −35)" size={48} o={bigHL} />
            </>
          }
        >
          <Seg a={M1([5, 18])} b={M1([5, -14])} color={AMB} w={5} dash="14 12" o={0.5} />
          <Circ m={M1} c={[5, -35]} r={R2} color={BIGC} w={6 + 6 * bigHL} />
          <Circ m={M1} c={[5, 5]} r={R1} color={GREEN} w={8 + 4 * win} fill={0.08 + 0.1 * win} />
          <Seg a={D} b={P1} color={C.ink} w={6} dash="12 9" o={rad} />
          <Seg a={A} b={D} color={C.ink} w={6} o={rad} />
          <Seg a={P1} b={A} color={GREEN} w={9} o={rad} />
          <RightMark at={D} toward={A} along={P1} o={rad} />
          <Dot p={P1} color={GREEN} r={14} />
          <g opacity={bigHL} stroke={BIGC} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <line x1={P2b[0]} y1={M1([5, -9.5])[1]} x2={P2b[0]} y2={P2b[1]} />
            <path d={`M ${P2b[0] - 16} ${P2b[1] - 18} L ${P2b[0]} ${P2b[1]} L ${P2b[0] + 16} ${P2b[1] - 18}`} />
          </g>
        </Fig>
        <Lbl p={[(A[0] + D[0]) / 2, A[1] + 44 - 78]} text="5" size={52} o={rad} />
        <Lbl p={[D[0] + 38, (D[1] + P1[1]) / 2]} text="5" size={52} o={rad} />
      </Stage>
      <Eq y={130} start={c(0, 0.45)} tex={'r^2 = 25 + 25 = 50'} color={GREEN} />
      <Eq y={235} start={c(1, 0.45)} tex={'r^2 = 25 + 35^2 = 25 + 1225'} />
      <Eq y={340} start={c(2, 0.4)} tex={'= 1250, \\ \\ r = 25\\sqrt{2}'} color={BIGC} />
      <Eq y={445} start={c(3, 0.3)} tex={'r = \\sqrt{50} = 5\\sqrt{2}'} color={C.green} size={60} />
      <div style={{ position: 'absolute', left: 1030, top: 770, display: 'flex', gap: 10 }}>
        {CHOICES.map((t, i) => (
          <div key={t} style={{ background: i === 1 && win > 0 ? C.green : C.card, color: i === 1 && win > 0 ? '#fff' : C.ink, borderRadius: 16, padding: '4px 12px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: i === 1 ? 1 : 1 - 0.55 * win }}>
            <span style={{ opacity: 0.6, fontSize: 30, marginRight: 6 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={48} />
          </div>
        ))}
      </div>
      <Answer x={1700} y={630} value="B" start={c(3, 0.95)} chime={CHIME} />
    </>
  );
};

const P: Pt = [-10, 0];
const SolPoint: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const Pp = M1(P);
  const A = M1([0, 0]);
  const B = M1([10, 0]);
  const T = M1([0, 10]);
  const d1 = ease(f, c(2, 0.2), 14);
  const d2 = ease(f, c(2, 0.55), 14);
  const seg = ease(f, c(4, 0.35), 22);
  return (
    <>
      <Stage>
        <Fig
          cfg={CFG1}
          over={
            <>
              <Lbl p={M1([-11.2, 2.2])} text="P" size={52} o={ease(f, c(1, 0.4), 10)} />
              <Lbl p={M1([-15.4, -2.0])} text="(−10, 0)" size={48} o={ease(f, c(1, 0.4), 10)} />
            </>
          }
        >
          <Circ m={M1} c={[5, 5]} r={R1} color={GREEN} w={7} />
          <Dot p={Pp} color={RED} r={14} o={ease(f, c(1, 0.35), 8)} />
          <Seg a={Pp} b={T} color={AMB} w={13} prog={seg} />
          <Dim a={Pp} b={A} label="10" color={AMB} o={d1} lo={[0, -44]} />
          <Dim a={[Pp[0], Pp[1] + 80]} b={[B[0], B[1] + 80]} label="20" color={RED} o={d2} lo={[0, 60]} />
        </Fig>
        <Lbl p={M1([-6.9, 8.4])} text="10√2" color={AMB} size={56} o={seg} />
      </Stage>
      <Pill x={1030} y={150} color={VIO} style={{ ...fadeUp(f, c(0, 0.4)), fontSize: 46 }}>
        Tangent-secant rule
      </Pill>
      <Eq y={290} start={c(3, 0.4)} tex={'\\text{tangent}^2 = 10 \\times 20'} />
      <Eq y={400} start={c(3, 0.75)} tex={'= 200'} />
      <Eq y={540} start={c(4, 0.4)} tex={'\\text{tangent} = \\sqrt{200} = 10\\sqrt{2}'} color={AMB} size={58} />
    </>
  );
};

const SolTouch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const Pp = M1(P);
  const A = M1([0, 0]);
  const T = M1([0, 10]);
  const Cn = M1([5, 5]);
  const s1 = ease(f, c(0, 0.25), 14);
  const s2 = ease(f, c(0, 0.6), 14);
  const tdot = ease(f, c(1, 0.3), 8);
  const perp = ease(f, c(2, 0.3), 20);
  const e1 = ease(f, c(3, 0.3), 14);
  const e2 = ease(f, c(3, 0.6), 14);
  const rad = ease(f, c(4, 0.1), 16);
  const back = ease(f, c(5, 0.25), 14);
  const back2 = ease(f, c(5, 0.5), 14);
  const bigO = ease(f, c(5, 0.7), 26);
  const Q0 = M1([-20, 0]);
  const Q1 = M1([-20, -10]);
  return (
    <>
      <Stage>
        <Fig
          cfg={CFG1}
          over={
            <>
              <Lbl p={M1([-15.6, 12.2])} text="T = (0, 10)" size={48} o={tdot} anchor="start" />
              <Lbl p={M1([-11.2, 2.2])} text="P" size={52} />
              <Lbl p={M1([-15.4, -2.0])} text="(−10, 0)" size={48} />
              <Lbl p={M1([-20.5, -11.8])} text="(−20, −10)" size={48} o={back2} anchor="start" />
            </>
          }
        >
          <Seg a={M1([5, 18])} b={M1([5, -14])} color={AMB} w={5} dash="14 12" o={e1} />
          <Circ m={M1} c={[5, -35]} r={R2} color={BIGC} w={7} prog={bigO} />
          <Circ m={M1} c={[5, 5]} r={R1} color={GREEN} w={7 + 3 * rad} o={0.55 + 0.45 * rad} />
          <Dot p={Pp} color={RED} r={14} />
          <Step a={Pp} b={A} label="" color={AMB} opacity={s1} />
          <Step a={A} b={T} label="" color={AMB} opacity={s2} />
          <Seg a={T} b={[T[0] + 150, T[1] + 150]} color={C.ink} w={6} dash="12 9" prog={perp} />
          <RightMark at={T} toward={[T[0] + 100, T[1] - 100]} along={[T[0] + 100, T[1] + 100]} o={perp} s={26} />
          <Step a={T} b={M1([5, 10])} label="" color={VIO} opacity={e1} />
          <Step a={M1([5, 10])} b={Cn} label="" color={VIO} opacity={e2} />
          <Seg a={T} b={Cn} color={GREEN} w={9} prog={rad} />
          <Dot p={T} color={RED} r={14} o={tdot} />
          <Dot p={Cn} color={GREEN} r={14} o={rad} />
          <Step a={Pp} b={Q0} label="" color={BIGC} opacity={back} />
          <Step a={Q0} b={Q1} label="" color={BIGC} opacity={back2} />
          <Dot p={Q1} color={BIGC} r={13} o={back2} />
        </Fig>
        <Lbl p={[(Pp[0] + A[0]) / 2, Pp[1] - 46]} text="10" color={AMB} size={52} o={s1} />
        <Lbl p={[A[0] - 62, (A[1] + T[1]) / 2]} text="10" color={AMB} size={52} o={s2} />
        <Lbl p={[T[0] + 150, T[1] - 30]} text="5 →" color={VIO} size={52} o={e1} />
        <Lbl p={[Cn[0] + 54, (Cn[1] + M1([5, 10])[1]) / 2]} text="5 ↓" color={VIO} size={52} o={e2} />
        <Lbl p={[(T[0] + Cn[0]) / 2 - 24, (T[1] + Cn[1]) / 2 + 36]} text="5√2" color={GREEN} size={56} o={rad} />
        <Lbl p={[(Pp[0] + Q0[0]) / 2, Pp[1] - 46]} text="10" color={BIGC} size={52} o={back} />
        <Lbl p={[Q0[0] + 44, (Q0[1] + Q1[1]) / 2]} text="10" color={BIGC} size={52} o={back2} />
      </Stage>
      <Eq y={150} start={c(0, 0.5)} tex={'10\\sqrt{2} \\;\\to\\; 10 \\text{ across},\\ 10 \\text{ up}'} size={46} />
      <Eq y={250} start={c(1, 0.5)} tex={'T = (0,\\ 10)'} color={RED} />
      <Eq y={360} start={c(3, 0.7)} tex={'C = (5,\\ 10 - 5) = (5,\\ 5)'} color={VIO} size={50} />
      <Eq y={470} start={c(4, 0.45)} tex={'r = 5\\sqrt{2}'} color={GREEN} size={62} />
      <Eq y={580} start={c(5, 0.6)} tex={'\\text{other way: the big circle}'} color={BIGC} size={46} />
      <Card x={1030} y={690} w={850} start={c(6, 0.35)}>
        <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.25 }}>
          Tangent line meets the line through both dots → <span style={{ color: VIO }}>tangent-secant</span>
        </div>
      </Card>
    </>
  );
};

const TrapCard: React.FC<{ start: number; title: React.ReactNode; children: React.ReactNode }> = ({ start, title, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '12px 28px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ width: 250, fontSize: 44, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const U = M1([5, 15]);
  const Cn = M1([5, 5]);
  const T = M1([0, 10]);
  const Pp = M1(P);
  const B = M1([10, 0]);
  // which line is on
  const inLine = (i: number) => (f >= c(i, 0) && f < c(i + 1, 0) ? 1 : 0);
  const l0 = inLine(0);
  const l1 = f >= c(1, 0) && f < c(2, 0) ? 1 : 0;
  const l2 = inLine(2);
  const l3 = inLine(3);
  const l4 = f >= c(4, 0) ? 1 : 0;
  const bigHL = ease(f, c(4, 0.1), 16);
  return (
    <>
      <Stage>
        <Fig cfg={CFG1}>
          <Circ m={M1} c={[5, -35]} r={R2} color={BIGC} w={6 + 8 * bigHL} o={l4 ? 1 : 0.7} />
          <Circ m={M1} c={[5, 5]} r={R1} color={GREEN} w={7} o={l4 ? 0.4 : 1} />
          {(l0 || l1) && <Seg a={Cn} b={U} color={RED} w={8} dash="16 12" o={l1 ? 0.45 : 1} prog={ease(f, c(0, 0.1), 18)} />}
          {l1 > 0 && <Seg a={T} b={Cn} color={GREEN} w={10} prog={ease(f, c(1, 0.4), 18)} />}
          {l2 > 0 && <Seg a={M1([5, 0])} b={Cn} color={AMB} w={12} prog={ease(f, c(2, 0.2), 14)} />}
          {l3 > 0 && (
            <>
              <Seg a={Pp} b={T} color={RED} w={12} prog={ease(f, c(3, 0.15), 18)} />
              <Seg a={T} b={B} color={RED} w={9} dash="16 10" prog={ease(f, c(3, 0.55), 20)} />
            </>
          )}
          <Dot p={Cn} color={GREEN} r={14} />
        </Fig>
        {(l0 || l1) > 0 && <Lbl p={[Cn[0] + 14, (U[1] + Cn[1]) / 2]} anchor="start" text="15 − 5 = 10" color={RED} size={48} o={l1 ? 0.5 : ease(f, c(0, 0.45), 10)} />}
        {l2 > 0 && <Lbl p={[Cn[0] + 90, (Cn[1] + M1([5, 0])[1]) / 2]} text="k = 5" color={AMB} size={52} o={ease(f, c(2, 0.4), 10)} />}
        {l3 > 0 && <Lbl p={M1([-6.9, 8.4])} text="PT" color={RED} size={56} o={ease(f, c(3, 0.4), 10)} />}
        {l3 > 0 && <Lbl p={M1([6.5, 6.7])} text="diameter" color={RED} size={48} o={ease(f, c(3, 0.8), 10)} anchor="start" />}
      </Stage>
      <div style={{ position: 'absolute', left: 1030, top: 130, width: 850, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <TrapCard start={c(0, 0.1)} title={<>C · 10 ✗</>}>
          <Tex tex={'15 - 5 = 10'} size={46} />
          <div style={{ opacity: ease(f, c(1, 0.5), 12) }}><Tex tex={'10 \\div \\sqrt{2} = 5\\sqrt{2}'} size={46} color={C.green} /></div>
        </TrapCard>
        <TrapCard start={c(2, 0.1)} title={<>A · 5 ✗</>}>
          <div style={{ fontSize: 42, fontWeight: 700 }}>height <Tex tex="k = 5" size={44} />, not <Tex tex="r" size={44} /></div>
        </TrapCard>
        <TrapCard start={c(3, 0.1)} title={<>D · <Tex tex={'10\\sqrt{2}'} size={46} color={RED} /> ✗</>}>
          <Tex tex={'PT = 10\\sqrt{2}'} size={46} />
          <Tex tex={'= 2 \\times 5\\sqrt{2}'} size={48} />
          <Tex tex={'= \\text{diameter}'} size={48} />
        </TrapCard>
        <TrapCard start={c(4, 0.1)} title={<>E · <Tex tex={'25\\sqrt{2}'} size={46} color={RED} /> ✗</>}>
          <div style={{ fontSize: 42, fontWeight: 700 }}>the bigger circle</div>
        </TrapCard>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig cfg={CFG2} />
      </Stage>
      <Card x={850} y={200} w={1000} start={c(0, 0.3)} color={VIO}>
        <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.4 }}>
          Through <Mark on={c(0, 0.6)}>(0, 0) and (14, 0)</Mark>, tangent to <Mark on={c(1, 0.2)}><Tex tex="y = x + 2" size={50} /></Mark>.
        </div>
        <div style={{ fontSize: 56, fontWeight: 900, color: VIO, marginTop: 10, opacity: ease(f, c(1, 0.5), 12) }}>
          <Mark on={c(1, 0.6)}>LARGER</Mark> radius?
        </div>
      </Card>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const U = M2([7, 9]);
  const Ck = M2([7, -4]);
  const small = M2([7, -1]);
  const big = M2([7, -17]);
  const circ = ease(f, c(4, 0.55), 30);
  const dots = ease(f, c(4, 0.5), 12);
  const hl = ease(f, c(5, 0.2), 14);
  return (
    <>
      <Stage>
        <Fig
          cfg={CFG2}
          over={
            <>
              <Lbl p={[U[0] + 24, U[1] + 34]} text="(7, 9)" size={48} anchor="start" o={ease(f, c(0, 0.5), 10)} />
              <Lbl p={[Ck[0] + 32, Ck[1] + 44]} text="(7, k)" size={48} color={GREEN} anchor="start" o={(1 - dots) * ease(f, c(0, 0.4), 10)} />
              <Lbl p={[small[0] - 8, small[1] + 50]} text="(7, −1)" size={48} color={BIGC} o={dots} anchor="end" />
              <Lbl p={[big[0] + 30, big[1] - 46]} text="(7, −17)" size={48} color={GREEN} o={dots} anchor="start" />
            </>
          }
        >
          <Seg a={M2([7, 14])} b={M2([7, -20])} color={AMB} w={5} dash="14 12" o={ease(f, c(0, 0.15), 12)} />
          <Circ m={M2} c={[7, -17]} r={13 * Math.SQRT2} color={GREEN} w={8 + 4 * hl} prog={circ} fill={0.05 + 0.08 * hl} />
          <Circ m={M2} c={[7, -1]} r={5 * Math.SQRT2} color={BIGC} w={6} prog={circ} o={1 - 0.2 * hl} />
          <Seg a={Ck} b={U} color={AMB} w={9} o={(1 - dots) * ease(f, c(0, 0.5), 14)} />
          <Dot p={U} color={C.ink} r={13} o={ease(f, c(0, 0.45), 8)} />
          <Dot p={Ck} color={GREEN} r={14} o={(1 - dots) * ease(f, c(0, 0.4), 8)} />
          <Dot p={small} color={BIGC} r={13} o={dots} />
          <Dot p={big} color={GREEN} r={14} o={dots} />
          <Dot p={M2([2, 4])} color={RED} r={11} o={dots} />
          <Dot p={M2([-6, -4])} color={RED} r={11} o={dots} />
        </Fig>
        <Lbl p={[Ck[0] + 100, (Ck[1] + U[1]) / 2 + 20]} text="9 − k" color={AMB} size={52} o={(1 - dots) * ease(f, c(0, 0.65), 10)} />
      </Stage>
      <Eq x={850} y={120} start={c(1, 0.5)} tex={'\\dfrac{(9 - k)^2}{2} = 49 + k^2'} size={52} />
      <Eq x={850} y={265} start={c(2, 0.1)} tex={'81 - 18k + k^2 = 98 + 2k^2'} size={50} />
      <Eq x={850} y={355} start={c(2, 0.55)} tex={'k^2 + 18k + 17 = 0'} size={52} />
      <Eq x={850} y={445} start={c(3, 0.5)} tex={'(k + 1)(k + 17) = 0'} size={52} />
      <Eq x={850} y={535} start={c(4, 0.35)} tex={'k = -1 \\ \\text{ or } \\ k = -17'} size={52} />
      <Eq x={850} y={635} start={c(5, 0.5)} tex={'r^2 = 49 + 289 = 338'} size={54} color={GREEN} />
      <Eq x={850} y={735} start={c(6, 0.3)} tex={'r = \\sqrt{338} = 13\\sqrt{2}'} size={58} color={C.green} />
      <Badge x={1690} y={470} value="13√2" start={c(6, 0.88)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const T = M1([0, 10]);
  const Cn = M1([5, 5]);
  return (
    <>
      <Stage>
        <Fig cfg={CFG1}>
          <Seg a={M1([5, 18])} b={M1([5, -14])} color={AMB} w={6} dash="14 12" o={ease(f, c(0, 0.15), 14)} />
          <Circ m={M1} c={[5, 5]} r={R1} color={GREEN} w={7} prog={ease(f, 6, 24)} />
          <Seg a={T} b={Cn} color={GREEN} w={9} prog={ease(f, c(0, 0.55), 18)} />
          <Dot p={Cn} color={GREEN} r={14} o={ease(f, c(0, 0.5), 8)} />
          <Dot p={T} color={RED} r={13} o={ease(f, c(0, 0.5), 8)} />
        </Fig>
      </Stage>
      <Card x={1030} y={200} w={850} start={c(0, 0.15)} color={VIO}>
        <div style={{ fontSize: 54, fontWeight: 900, color: AMB, lineHeight: 1.3 }}>The center sits on the halfway line.</div>
        <div style={{ fontSize: 54, fontWeight: 900, color: GREEN, lineHeight: 1.3, marginTop: 10, opacity: ease(f, c(0, 0.55), 12) }}>Its distance to the tangent line is the radius.</div>
      </Card>
      <SignOff start={c(1, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={c(1, 0.3)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Radius of the smaller circle?', CFG1, true),
  'sol1-center': SolCenter,
  'sol1-radius': SolRadius,
  'sol1-slant': SolSlant,
  'sol1-solve': SolSolve,
  'sol1-answer': SolAnswer,
  'sol2-point': SolPoint,
  'sol2-touch': SolTouch,
  traps: Traps,
  variant: Variant,
  try2: makePause('Larger radius?', CFG2, false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the figure, no answer.
const TM = view(208, 510, 28);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think it's", <span style={{ color: C.red }}>10?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <defs>
        <clipPath id="tclip">
          <rect x={30} y={20} width={620} height={610} rx={26} />
        </clipPath>
      </defs>
      <rect x={30} y={20} width={620} height={610} rx={26} fill={C.card} stroke={C.line} strokeWidth={4} />
      <g clipPath="url(#tclip)">
        <Seg a={[30, TM([0, 0])[1]]} b={[650, TM([0, 0])[1]]} color="#c9cedb" w={3} />
        <Seg a={TM([-40, -30])} b={TM([40, 50])} color={VIO} w={10} />
        <Circ m={TM} c={[5, -35]} r={R2} color={BIGC} w={7} />
        <Circ m={TM} c={[5, 5]} r={R1} color={GREEN} w={10} fill={0.1} />
        <Seg a={TM([5, 5])} b={TM([5, 15])} color={RED} w={10} dash="20 14" />
        <Dot p={TM([0, 0])} color={C.ink} r={13} />
        <Dot p={TM([10, 0])} color={C.ink} r={13} />
      </g>
      <Lbl p={[TM([5, 10])[0] + 66, TM([5, 10])[1]]} text="?" color={RED} size={110} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
