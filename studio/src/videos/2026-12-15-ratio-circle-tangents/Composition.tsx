import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Choices, Confetti, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-ratio-circle-tangents';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
// A(-2,0) B(7,0) Q(1,8); omega: centre C(-5,0), r = 6; S = (1,0); T = (-167/25, 144/25); M = (-2.84, 2.88) (midpoint of ST, foot of S on CQ).
type Map = (p: Pt) => Pt;
const view = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const M0 = view(540, 470, 42);
const pA = M0([-2, 0]);
const pB = M0([7, 0]);
const pC = M0([-5, 0]);
const pQ = M0([1, 8]);
const pS = M0([1, 0]);
const pT = M0([-167 / 25, 144 / 25]);
const pM = M0([-2.84, 2.88]);
const pL = M0([-11, 0]);
const R0 = 252;

const ORANGE = '#f5731a';
const AMBER = C.amber;
const TEAL = '#14b8a6';
const GREEN = C.primary;
const VIO = C.violet;
const BLUE = C.blue;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const shift = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const hPos: Pt = shift(mid(pS, pM), -23, 30);
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 10, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke={C.bg} strokeWidth={3} />;

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

/** Point `d` px from the middle of pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 24 }) => {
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

/** Arc at vertex v between directions toward a and toward b. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o: number }> = ({ v, a, b, r = 60, color, o }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  const p1: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const p2: Pt = [v[0] + r * Math.cos(a2), v[1] + r * Math.sin(a2)];
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};

// ---------- small icons for the story ----------
const Owner: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) => (
  <g opacity={o} transform={`translate(${p[0]} ${p[1]})`}>
    <circle cx={0} cy={-62} r={17} fill="#f2c9a0" stroke={C.ink} strokeWidth={4} />
    <path d="M -22 0 L -22 -26 Q 0 -48 22 -26 L 22 0 Z" fill={BLUE} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
const Cat: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) => (
  <g opacity={o} transform={`translate(${p[0]} ${p[1]})`}>
    <path d="M -26 -40 L -24 -78 L -6 -60 L 6 -60 L 24 -78 L 26 -40 Z" fill="#9aa3b5" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={0} cy={-34} rx={30} ry={24} fill="#9aa3b5" stroke={C.ink} strokeWidth={4} />
    <circle cx={-10} cy={-38} r={4} fill={C.ink} />
    <circle cx={10} cy={-38} r={4} fill={C.ink} />
  </g>
);
const Pup: React.FC<{ p: Pt }> = ({ p }) => (
  <g transform={`translate(${p[0]} ${p[1]})`}>
    <ellipse cx={-22} cy={-4} rx={9} ry={18} fill="#8a5a2b" stroke={C.ink} strokeWidth={3} />
    <ellipse cx={22} cy={-4} rx={9} ry={18} fill="#8a5a2b" stroke={C.ink} strokeWidth={3} />
    <circle cx={0} cy={0} r={22} fill="#d9a066" stroke={C.ink} strokeWidth={4} />
    <circle cx={-8} cy={-4} r={3.5} fill={C.ink} />
    <circle cx={8} cy={-4} r={3.5} fill={C.ink} />
    <ellipse cx={0} cy={8} rx={5} ry={4} fill={C.ink} />
  </g>
);
const Tree: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]})`}>
      <rect x={-7} y={-34} width={14} height={34} fill="#8a5a2b" />
      <circle cx={0} cy={-52} r={30} fill="#2f9e5a" stroke={C.ink} strokeWidth={4} />
    </g>
  );

// ---------- the stage: x-axis + omega ----------
const Base: React.FC<{
  circ?: number;
  axis?: number;
  c?: Pt;
  r?: number;
  x0?: number;
  x1?: number;
  y?: number;
  children?: React.ReactNode;
}> = ({ circ = 1, axis = 1, c = pC, r = R0, x0 = 60, x1 = 900, y = pC[1], children }) => (
  <>
    <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.muted} strokeWidth={4} opacity={axis} />
    {circ > 0 && <circle cx={c[0]} cy={c[1]} r={r} fill={GREEN} fillOpacity={0.08 * circ} stroke={GREEN} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${c[0]} ${c[1]})`} />}
    {children}
  </>
);

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 960, size = 48, color = C.ink, out }) => {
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; out?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, color, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', padding: '14px 30px', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '12px 36px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: p, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

const choiceItems = ['\\dfrac{18}{5}', '\\dfrac{24}{5}', '\\dfrac{32}{5}', '\\dfrac{36}{5}', '\\dfrac{48}{5}'].map((t) => <Tex key={t} tex={t} size={50} />);

// A generic point P on omega, used in "asked" and Solution 1.
const ang = (deg: number) => (deg * Math.PI) / 180;
const P1: Pt = M0([-5 + 6 * Math.cos(ang(-110)), 6 * Math.sin(ang(-110))]);

/** The question's figure: axis, A, B, omega, Q, tangents, S, T, ST?. Each piece fades in by its own 0..1 value. */
const QFig: React.FC<{ ab?: number; circ?: number; q?: number; tan?: number; st?: number; coords?: boolean }> = ({ ab = 1, circ = 1, q = 1, tan = 1, st = 1, coords = false }) => (
  <>
    <Base circ={circ} />
    <Seg a={pQ} b={pS} color={VIO} w={8} p={tan} />
    <Seg a={pQ} b={pT} color={VIO} w={8} p={tan} />
    <Seg a={pS} b={pT} color={ORANGE} w={8} dash="14 12" o={st} />
    <Dot p={pA} o={ab} />
    <Dot p={pB} o={ab} />
    <Dot p={pQ} color={VIO} o={q} />
    <Dot p={pS} color={VIO} o={tan} />
    <Dot p={pT} color={VIO} o={tan} />
    <Lbl p={[pA[0], pA[1] + 44]} text={coords ? 'A(−2, 0)' : 'A'} o={ab} size={coords ? 44 : 48} />
    <Lbl p={[pB[0], pB[1] + 44]} text={coords ? 'B(7, 0)' : 'B'} o={ab} size={coords ? 44 : 48} />
    <Lbl p={[pQ[0] + (coords ? 90 : 40), pQ[1] - 8]} text={coords ? 'Q(1, 8)' : 'Q'} color={VIO} o={q} size={coords ? 44 : 48} />
    <Lbl p={[pS[0] + 36, pS[1] + 44]} text="S" color={VIO} o={tan} />
    <Lbl p={[pT[0] - 20, pT[1] - 40]} text="T" color={VIO} o={tan} />
    <Lbl p={[pM[0] + 50, pM[1] - 30]} text="?" color={ORANGE} o={st} size={64} />
  </>
);

// ================= scenes =================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(900, 470, 42);
  const c = m([-5, 0]);
  const A = m([-2, 0]);
  const B = m([7, 0]);
  const Q = m([1, 8]);
  const S = m([1, 0]);
  const T = m([-167 / 25, 144 / 25]);
  const M = m([-2.84, 2.88]);
  const endTrace = at(scene, 1, 0.3);
  const prog = ease(f, 0, endTrace);
  const phi = ang(-120) + 2 * Math.PI * prog;
  const pup: Pt = [c[0] + R0 * Math.cos(phi), c[1] + R0 * Math.sin(phi)];
  const lines = 1 - ease(f, at(scene, 1, 0.3), 10);
  const tan = ease(f, at(scene, 1, 0.35), 18);
  const st = ease(f, at(scene, 1, 0.55), 12);
  return (
    <Stage>
      <line x1={420} y1={470} x2={1340} y2={470} stroke={C.muted} strokeWidth={4} />
      <circle cx={c[0]} cy={c[1]} r={R0} fill="none" stroke={GREEN} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} transform={`rotate(-120 ${c[0]} ${c[1]})`} />
      <Seg a={Q} b={S} color={VIO} p={tan} />
      <Seg a={Q} b={T} color={VIO} p={tan} />
      <Seg a={S} b={T} color={ORANGE} dash="14 12" o={st} />
      <Lbl p={[M[0] + 50, M[1] - 30]} text="?" color={ORANGE} o={st} size={64} />
      <Seg a={pup} b={A} color={GREEN} w={6} dash="10 10" o={lines} />
      <Seg a={pup} b={B} color={BLUE} w={6} dash="10 10" o={lines} />
      <Lbl p={shift(mid(pup, B), 10, -36)} text="×2" color={C.red} o={lines * ease(f, 20, 10)} size={56} />
      <Owner p={A} />
      <Cat p={B} />
      <Lbl p={[A[0], A[1] + 56]} text="owner" size={40} color={C.muted} />
      <Lbl p={[B[0], B[1] + 56]} text="cat" size={40} color={C.muted} />
      <Tree p={Q} o={ease(f, at(scene, 1, 0.2), 10)} />
      <Pup p={pup} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const txt = { fontSize: 40, fontWeight: 700 } as const;
  // The whole question is on screen from frame 0; each row lights up while it is read.
  const hl = (a: number, b: number) => pulse(f, a, b);
  const rowStyle = (o: number) => ({ position: 'absolute' as const, left: 14, right: 14, borderRadius: 16, padding: '6px 16px', whiteSpace: 'nowrap' as const, background: `rgba(245, 158, 11, ${0.2 * o})` });
  const hAB = hl(t(1, 0.05), t(2, 0.0));
  const hR = hl(t(2, 0.05), t(3, 0.0));
  const hQ = hl(t(3, 0.05), t(4, 0.0));
  return (
    <>
      <Stage>
        <QFig coords />
        <Lbl p={[pC[0] + 206, pC[1] + 206]} text="ω" color={GREEN} size={60} />
      </Stage>
      <Card x={930} y={120} w={950} h={500} start={-30}>
        <div style={{ ...rowStyle(hAB), top: 14 }}>
          <Tex tex={'A = (-2,\\,0),\\quad B = (7,\\,0)'} size={48} />
        </div>
        <div style={{ ...rowStyle(hR), top: 130 }}>
          <Tex tex={'PA : PB = 1 : 2'} size={48} />
          <span style={txt}>{'  ⇒ circle '}</span>
          <Tex tex={'\\omega'} size={52} color={GREEN} />
        </div>
        <div style={{ ...rowStyle(hQ), top: 246 }}>
          <Tex tex={'Q = (1,\\,8)'} size={48} />
          <span style={txt}>{'  tangents touch '}</span>
          <Tex tex={'\\omega'} size={52} color={GREEN} />
        </div>
        <div style={{ ...rowStyle(hQ), top: 356 }}>
          <span style={txt}>at </span>
          <Tex tex={'S'} size={48} color={VIO} />
          <span style={txt}> and </span>
          <Tex tex={'T'} size={48} color={VIO} />
          <span style={txt}>.   </span>
          <Tex tex={'ST = \\,?'} size={52} color={ORANGE} />
        </div>
      </Card>
      <Choices x={930} y={670} start={() => -30} items={choiceItems} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const goal = t(1, 0.05);
  return (
    <>
      <Stage>
        <QFig q={ease(f, goal, 10)} tan={ease(f, goal, 22)} st={ease(f, t(1, 0.5), 12)} />
        <Seg a={pA} b={P1} color={GREEN} w={7} p={ease(f, t(0, 0.2), 14)} />
        <Seg a={pB} b={P1} color={BLUE} w={7} p={ease(f, t(0, 0.35), 18)} />
        <Dot p={P1} color={C.red} r={12} o={ease(f, t(0, 0.1), 8)} />
        <Lbl p={shift(P1, -30, 40)} text="P" color={C.red} o={ease(f, t(0, 0.1), 8)} />
        <Lbl p={shift(lerp(pA, P1, 0.5), -34, 6)} text="PA" color={GREEN} size={44} o={ease(f, t(0, 0.4), 10)} />
        <Lbl p={shift(lerp(pB, P1, 0.5), 20, 40)} text="PB" color={BLUE} size={44} o={ease(f, t(0, 0.5), 10)} />
      </Stage>
      <Eq x={1060} y={150} start={t(0, 0.55)} size={60} tex={`${cl('#3c83f6', 'PB')} = 2\\,${cl('#0cc281', 'PA')}`} />
      <Text x={1060} y={290} w={800} size={46} weight={800} color={C.muted} style={fadeUp(f, goal)}>
        first we need
      </Text>
      <div style={{ position: 'absolute', left: 1060, top: 360, display: 'flex', gap: 24, ...fadeUp(f, t(1, 0.1)) }}>
        <div style={{ background: C.primarySoft, color: C.ink, borderRadius: 24, padding: '14px 30px', fontSize: 50, fontWeight: 900 }}>center?</div>
        <div style={{ background: C.primarySoft, color: C.ink, borderRadius: 24, padding: '14px 30px', fontSize: 50, fontWeight: 900 }}>radius?</div>
      </div>
      <Text x={1060} y={480} w={800} size={46} weight={800} color={C.muted} style={fadeUp(f, t(1, 0.45))}>
        then we chase
      </Text>
      <div style={{ position: 'absolute', left: 1060, top: 550, background: ORANGE, color: '#fff', borderRadius: 24, padding: '14px 36px', fontSize: 56, fontWeight: 900, ...fadeUp(f, t(1, 0.5)) }}>ST = ?</div>
    </>
  );
};

const makePause = (prompt: string, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{variant ? <VFig k={2} /> : <QFig />}</Stage>
      <Text x={1330} y={120} w={1000} size={44} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1400} y={440} tick={TICK} />
      {!variant && <Choices x={930} y={690} start={() => 0} items={choiceItems} />}
    </>
  );
};

// ---------- Solution 1 ----------
const Sol1Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const rows: { y: number; tex: string; start: number }[] = [
    { y: 170, tex: 'PB = 2\\,PA', start: t(1, 0.1) },
    { y: 236, tex: 'PB^2 = 4\\,PA^2', start: t(1, 0.55) },
    { y: 302, tex: 'PA^2 = (x+2)^2 + y^2', start: t(2, 0.3) },
    { y: 368, tex: 'PB^2 = (x-7)^2 + y^2', start: t(3, 0.3) },
    { y: 434, tex: '4\\big((x+2)^2+y^2\\big) = (x-7)^2+y^2', start: t(4, 0.1) },
    { y: 500, tex: '3x^2 + 30x + 3y^2 = 33', start: t(4, 0.6) },
    { y: 566, tex: 'x^2 + 10x + y^2 = 11', start: t(5, 0.1) },
    { y: 632, tex: `x^2 + 10x + ${cl('#0cc281', '25')} + y^2 = 11 + ${cl('#0cc281', '25')}`, start: t(5, 0.5) },
    { y: 698, tex: '(x+5)^2 + y^2 = 36', start: t(6, 0.25) },
  ];
  const cr = ease(f, t(7, 0.2), 12);
  const pp = ease(f, t(2, 0.1), 10);
  return (
    <>
      <Stage>
        <Base circ={1}>
          <Dot p={pA} />
          <Dot p={pB} />
          <Lbl p={[pA[0], pA[1] + 44]} text="A" />
          <Lbl p={[pB[0], pB[1] + 44]} text="B" />
          <Seg a={pA} b={P1} color={GREEN} w={7} o={pp} />
          <Seg a={pB} b={P1} color={BLUE} w={7} o={pp} />
          <Dot p={P1} color={C.red} r={12} o={pp} />
          <Lbl p={shift(P1, -30, 40)} text="P" color={C.red} o={pp} />
          <Seg a={pC} b={[pC[0], pC[1] - R0]} color={AMBER} w={7} o={cr} />
          <Dot p={pC} color={AMBER} r={11} o={cr} />
          <Lbl p={[pC[0] - 40, pC[1] + 40]} text="C" color={AMBER} o={cr} />
          <Lbl p={[pC[0] + 30, pC[1] - 140]} text="6" color={AMBER} o={cr} />
        </Base>
      </Stage>
      <Text x={960} y={100} w={700} size={42} weight={800} color={C.violet} style={fadeUp(f, t(0, 0.2))}>
        ratio → equation
      </Text>
      {rows.map((r, i) => (
        <Eq key={i} x={960} y={r.y} start={r.start} size={46} tex={r.tex} />
      ))}
      <Eq x={960} y={764} start={t(7, 0.15)} size={52} color={C.green} tex={'C = (-5,\\,0),\\quad r = 6'} />
    </>
  );
};

const Sol1Tangent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const shade = ease(f, t(1, 0.3), 14);
  const cq = ease(f, t(2, 0.15), 16);
  const stair = ease(f, t(2, 0.4), 16);
  const qt = ease(f, t(3, 0.55), 12);
  return (
    <>
      <Stage>
        <Base circ={1}>
          <path d={`M ${pC[0]} ${pC[1]} L ${pS[0]} ${pS[1]} L ${pQ[0]} ${pQ[1]} Z`} fill={GREEN} opacity={0.18 * shade} />
          <Seg a={pQ} b={pS} color={VIO} />
          <Seg a={pQ} b={pT} color={VIO} />
          <Seg a={pC} b={pS} color={AMBER} w={7} p={ease(f, t(0, 0.25), 14)} />
          <Seg a={pC} b={pQ} color={C.ink} w={6} dash="12 10" p={cq} />
          <RightMark at={pS} toward={pC} along={pQ} o={ease(f, t(0, 0.5), 10)} />
          <Dot p={pC} color={AMBER} r={11} />
          <Dot p={pS} color={VIO} />
          <Dot p={pT} color={VIO} />
          <Dot p={pQ} color={VIO} />
          <Lbl p={[pC[0] - 40, pC[1] + 40]} text="C" color={AMBER} />
          <Lbl p={[pS[0] + 36, pS[1] + 44]} text="S" color={VIO} />
          <Lbl p={[pT[0] - 20, pT[1] - 40]} text="T" color={VIO} />
          <Lbl p={[pQ[0] + 52, pQ[1] - 4]} text="Q" color={VIO} />
          <Lbl p={[mid(pC, pS)[0], pC[1] + 44]} text="6" color={AMBER} o={stair} />
          <Lbl p={[pS[0] + 40, mid(pS, pQ)[1]]} text="8" color={BLUE} o={ease(f, t(2, 0.4), 10)} />
          <Lbl p={away(pC, pQ, pS, 40)} text="10" color={C.ink} o={ease(f, t(2, 0.6), 10)} />
          <Lbl p={shift(mid(pQ, pT), -10, -44)} text="8" color={BLUE} o={qt} />
        </Base>
      </Stage>
      <Card x={960} y={130} w={900} h={170} start={t(0, 0.1)} color={VIO}>
        <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>radius ⟂ tangent, at the touch point</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 6, ...fadeUp(f, t(1, 0.1)) }}>right angle at S in triangle CSQ</div>
      </Card>
      <Eq x={960} y={350} start={t(2, 0.35)} size={50} tex={'6^2 + 8^2 = 10^2'} />
      <Eq x={960} y={430} start={t(2, 0.6)} size={52} tex={'CQ = 10'} />
      <Eq x={960} y={540} start={t(3, 0.3)} size={50} tex={'QS^2 = 10^2 - 6^2 = 64'} />
      <Eq x={960} y={620} start={t(3, 0.6)} size={52} tex={'QS = 8'} />
      <Eq x={1230} y={620} start={t(3, 0.75)} size={52} color={C.muted} tex={'QT = 8\\ \\text{too}'} />
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const kite = ease(f, t(0, 0.15), 24);
  const tk = ease(f, t(0, 0.6), 10);
  const mirror = ease(f, t(1, 0.1), 14);
  const rm = ease(f, t(1, 0.5), 10);
  const hh = ease(f, t(2, 0.2), 12);
  const legs = pulse(f, t(3, 0.1), t(4, 0.0));
  const base = pulse(f, t(4, 0.1), t(5, 0.0));
  return (
    <>
      <Stage>
        <Base circ={1}>
          <path d={`M ${pC[0]} ${pC[1]} L ${pS[0]} ${pS[1]} L ${pQ[0]} ${pQ[1]} L ${pT[0]} ${pT[1]} Z`} fill={VIO} opacity={0.1 * kite} />
          <Seg a={pC} b={pS} color={AMBER} w={8} o={0.5 + 0.5 * legs} />
          <Seg a={pS} b={pQ} color={VIO} w={8} />
          <Seg a={pQ} b={pT} color={VIO} w={8} />
          <Seg a={pT} b={pC} color={AMBER} w={8} p={kite} />
          <Seg a={pC} b={pQ} color={C.ink} w={5} dash="12 10" o={mirror} />
          <Seg a={pS} b={pT} color={ORANGE} w={8} o={mirror} />
          <Seg a={pS} b={pM} color={AMBER} w={12} o={hh} />
          <Seg a={pC} b={pQ} color={AMBER} w={10} o={base * 0.8} />
          <Ticks p={pC} q={pS} n={1} color={AMBER} o={tk} />
          <Ticks p={pC} q={pT} n={1} color={AMBER} o={tk} />
          <Ticks p={pQ} q={pS} n={2} color={VIO} o={tk} />
          <Ticks p={pQ} q={pT} n={2} color={VIO} o={tk} />
          <Ticks p={pS} q={pM} n={1} color={ORANGE} o={mirror} />
          <Ticks p={pM} q={pT} n={1} color={ORANGE} o={mirror} />
          <RightMark at={pM} toward={pS} along={pQ} o={rm} s={22} />
          <Dot p={pC} color={AMBER} r={11} />
          <Dot p={pS} color={VIO} />
          <Dot p={pT} color={VIO} />
          <Dot p={pQ} color={VIO} />
          <Dot p={pM} color={ORANGE} o={mirror} />
          <Lbl p={[pC[0] - 40, pC[1] + 40]} text="C" color={AMBER} />
          <Lbl p={[pS[0] + 36, pS[1] + 44]} text="S" color={VIO} />
          <Lbl p={[pT[0] - 20, pT[1] - 40]} text="T" color={VIO} />
          <Lbl p={[pQ[0] + 52, pQ[1] - 4]} text="Q" color={VIO} />
          <Lbl p={[pM[0] - 36, pM[1] + 36]} text="M" color={ORANGE} o={mirror} />
          <Lbl p={[mid(pC, pS)[0], pC[1] + 44]} text="6" color={AMBER} o={ease(f, t(3, 0.2), 8)} />
          <Lbl p={[pS[0] + 40, mid(pS, pQ)[1]]} text="8" color={BLUE} o={ease(f, t(3, 0.2), 8)} />
          <Lbl p={away(pC, pQ, pS, 40)} text="10" o={ease(f, t(4, 0.2), 8)} />
          <Lbl p={hPos} text="h" color={AMBER} o={hh} />
        </Base>
      </Stage>
      <Eq x={960} y={70} start={t(3, 0.3)} size={52} tex={'\\dfrac{1}{2} \\cdot 6 \\cdot 8 = 24'} />
      <Eq x={960} y={225} start={t(4, 0.3)} size={52} tex={'\\dfrac{1}{2} \\cdot 10 \\cdot h = 5h'} />
      <Eq x={960} y={370} start={t(5, 0.2)} size={52} tex={'5h = 24'} />
      <Eq x={960} y={450} start={t(5, 0.55)} size={56} tex={'h = \\dfrac{24}{5}'} />
      <Eq x={960} y={600} start={t(6, 0.2)} size={58} tex={'ST = 2h = \\dfrac{48}{5}'} />
      <Badge x={960} y={750} text="ST = 48/5 (E)" start={t(6, 0.86)} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const Pm: Pt = M0([-5 + 6 * Math.cos(ang(120)), 6 * Math.sin(ang(120))]);
  const Pm2: Pt = [Pm[0], 2 * pC[1] - Pm[1]];
  const mir = ease(f, t(1, 0.2), 14) * (1 - ease(f, t(3, 0.0), 10));
  const flip = ease(f, t(2, 0.1), 40);
  const sc = 1 - 2 * flip; // ghost circle flips over the axis onto itself
  const cdot = ease(f, t(2, 0.7), 10);
  const split = ease(f, t(3, 0.2), 12);
  const gone = 1 - ease(f, t(4, 0.1), 8);
  const left = ease(f, t(4, 0.15), 24);
  const diam = ease(f, t(5, 0.1), 16);
  return (
    <>
      <Stage>
        <Base circ={1}>
          <g opacity={ease(f, t(2, 0.05), 6) * (1 - ease(f, t(2, 0.95), 8)) * 0.8} transform={`translate(0 ${pC[1]}) scale(1 ${sc}) translate(0 ${-pC[1]})`}>
            <circle cx={pC[0]} cy={pC[1]} r={R0} fill="none" stroke={BLUE} strokeWidth={6} strokeDasharray="12 10" />
          </g>
          <Dot p={pA} />
          <Dot p={pB} />
          <Lbl p={[pA[0], pA[1] + 44]} text="A" o={gone} />
          <Lbl p={[pB[0], pB[1] + 44]} text="B" o={gone} />
          <Seg a={Pm} b={Pm2} color={C.muted} w={5} dash="10 10" o={mir} />
          <Seg a={pA} b={Pm} color={GREEN} w={7} o={mir} />
          <Seg a={pA} b={Pm2} color={GREEN} w={7} o={mir} />
          <Seg a={pB} b={Pm} color={BLUE} w={7} o={mir} />
          <Seg a={pB} b={Pm2} color={BLUE} w={7} o={mir} />
          <Ticks p={pA} q={Pm} n={1} color={GREEN} o={mir} />
          <Ticks p={pA} q={Pm2} n={1} color={GREEN} o={mir} />
          <Ticks p={pB} q={Pm} n={2} color={BLUE} o={mir} />
          <Ticks p={pB} q={Pm2} n={2} color={BLUE} o={mir} />
          <Dot p={Pm} color={C.red} o={mir} r={11} />
          <Dot p={Pm2} color={C.red} o={mir} r={11} />
          <Lbl p={shift(Pm, -30, -10)} text="P" color={C.red} o={mir} />
          <Lbl p={shift(Pm2, -36, 10)} text="P′" color={C.red} o={mir} />
          <Dot p={pC} color={AMBER} r={12} o={cdot} />
          <Seg a={pA} b={pS} color={GREEN} w={12} o={split * gone} />
          <Seg a={pS} b={pB} color={BLUE} w={12} o={split * gone} />
          <Dot p={pS} color={AMBER} r={13} o={split} />
          <Lbl p={shift(mid(pA, pS), 0, -42)} text="PA=3" color={GREEN} size={42} o={split * gone} />
          <Lbl p={shift(mid(pS, pB), 0, -42)} text="PB=6" color={BLUE} size={42} o={split * gone} />
          <Lbl p={[mid(pA, pB)[0], pA[1] + 100]} text="AB = 9" size={44} o={split * gone} />
          <Lbl p={[pS[0] + 14, pS[1] + 44]} text="(1, 0)" color={AMBER} size={42} o={split} />
          <Seg a={pA} b={pL} color={AMBER} w={9} p={left} />
          <Dot p={pL} color={AMBER} r={13} o={ease(f, t(4, 0.6), 8)} />
          <Lbl p={[mid(pA, pL)[0], pA[1] - 40]} text="9" color={AMBER} o={ease(f, t(4, 0.3), 10) * (1 - diam)} />
          <Lbl p={[pL[0] + 110, pL[1] + 110]} text="PA=9  PB=18" color={AMBER} size={42} o={ease(f, t(4, 0.6), 10) * (1 - ease(f, t(5, 0.0), 8))} />
          <Lbl p={[pL[0] + 70, pL[1] + 52]} text="(−11, 0)" color={AMBER} size={42} o={ease(f, t(4, 0.7), 10)} />
          <Seg a={pL} b={pS} color={AMBER} w={14} p={diam} o={0.9 * diam} />
          <Lbl p={[pC[0] + 40, pC[1] - 44]} text="12" color={AMBER} o={diam} />
          <Dot p={pC} color={C.ink} r={12} o={diam} />
          <Lbl p={[pC[0], pC[1] + 100]} text="C(−5, 0)" size={44} o={ease(f, t(5, 0.45), 10)} />
        </Base>
      </Stage>
      <Eq x={960} y={150} start={t(1, 0.3)} size={44} tex={'\\text{flip a point: } PA,\\ PB \\text{ stay the same}'} />
      <Eq x={960} y={240} start={t(2, 0.4)} size={44} tex={'\\omega \\text{ is its own mirror: center on line } AB'} />
      <Eq x={960} y={330} start={t(3, 0.3)} size={48} tex={'9 = 3 + 6 \\;\\Rightarrow\\; (1,\\,0)'} />
      <Eq x={960} y={430} start={t(4, 0.4)} size={48} tex={'PA = 9,\\ PB = 18 \\;\\Rightarrow\\; (-11,\\,0)'} />
      <Eq x={960} y={530} start={t(5, 0.2)} size={48} tex={'\\text{diameter } 12:\\ C = (-5,\\,0),\\ r = 6'} />
      <Check x={960} y={640} start={t(5, 0.75)}>
        same circle
      </Check>
    </>
  );
};

const Sol2Tangent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const pl = pulse(f, t(0, 0.05), t(0, 0.5));
  return (
    <>
      <Stage>
        <Base circ={1}>
          <Seg a={pQ} b={pS} color={C.ink} w={5} dash="10 10" p={ease(f, t(0, 0.3), 20)} o={1 - ease(f, t(1, 0.3), 8)} />
          <Seg a={pQ} b={pS} color={VIO} w={9} p={ease(f, t(1, 0.3), 14)} />
          <Seg a={pC} b={pS} color={AMBER} w={7} p={ease(f, t(1, 0.1), 14)} />
          <RightMark at={pS} toward={pC} along={pQ} o={ease(f, t(1, 0.5), 10)} />
          <Dot p={pL} color={AMBER} r={11} />
          <Dot p={pC} color={AMBER} r={11} />
          <Dot p={pS} color={VIO} r={13} />
          <Dot p={pQ} color={VIO} r={12} />
          <Ring p={pQ} color={C.red} o={pl} r={34} />
          <Lbl p={[pC[0] - 40, pC[1] + 40]} text="C" color={AMBER} />
          <Lbl p={[pQ[0] + 52, pQ[1] - 4]} text="Q" color={VIO} />
          <Lbl p={[pS[0] + 36, pS[1] + 44]} text="S" color={VIO} o={ease(f, t(2, 0.1), 8)} />
          <Lbl p={[pS[0] + 40, mid(pS, pQ)[1]]} text="8" color={BLUE} o={ease(f, t(2, 0.4), 10)} />
          <Lbl p={[pS[0] + 90, mid(pS, pQ)[1] - 80]} text="x = 1" color={VIO} o={ease(f, t(1, 0.2), 10)} />
        </Base>
      </Stage>
      <Card x={960} y={130} w={900} h={250} start={t(1, 0.15)} color={VIO}>
        <div style={{ fontSize: 46, fontWeight: 800 }}>
          the line <Tex tex={'x = 1'} size={50} color={VIO} /> meets the radius at a right angle
        </div>
        <div style={{ fontSize: 42, fontWeight: 800, color: C.green, marginTop: 6 }}>so it touches ω</div>
      </Card>
      <Eq x={960} y={440} start={t(2, 0.15)} size={54} tex={'S = (1,\\,0)'} />
      <Eq x={960} y={530} start={t(2, 0.45)} size={54} tex={'QS = 8'} />
    </>
  );
};

const Sol2Similar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const sm = ease(f, t(0, 0.15), 14);
  const tri = ease(f, t(1, 0.2), 14);
  const lbl = ease(f, t(4, 0.2), 12);
  return (
    <>
      <Stage>
        <Base circ={1}>
          <path d={`M ${pC[0]} ${pC[1]} L ${pM[0]} ${pM[1]} L ${pS[0]} ${pS[1]} Z`} fill={VIO} opacity={0.25 * tri} />
          <Seg a={pQ} b={pS} color={VIO} />
          <Seg a={pQ} b={pT} color={VIO} />
          <Seg a={pC} b={pS} color={AMBER} w={6} />
          <Seg a={pC} b={pQ} color={C.ink} w={5} dash="12 10" />
          <Seg a={pS} b={pT} color={ORANGE} w={8} />
          <Seg a={pS} b={pM} color={AMBER} w={12} o={sm} />
          <Ticks p={pS} q={pM} n={1} color={ORANGE} o={sm} />
          <Ticks p={pM} q={pT} n={1} color={ORANGE} o={sm} />
          <RightMark at={pM} toward={pS} along={pQ} o={tri} s={22} />
          <RightMark at={pS} toward={pC} along={pQ} o={tri} s={22} />
          <Arc v={pC} a={pS} b={pQ} r={90} color={C.red} o={tri} />
          <Seg a={pC} b={pM} color={BLUE} w={11} o={lbl * 0.9} />
          <Seg a={pM} b={pQ} color={TEAL} w={11} o={lbl * 0.9} />
          <Dot p={pC} color={AMBER} r={11} />
          <Dot p={pS} color={VIO} />
          <Dot p={pT} color={VIO} />
          <Dot p={pQ} color={VIO} />
          <Dot p={pM} color={ORANGE} />
          <Lbl p={[pC[0] - 40, pC[1] + 40]} text="C" color={AMBER} />
          <Lbl p={[pS[0] + 36, pS[1] + 44]} text="S" color={VIO} />
          <Lbl p={[pT[0] - 20, pT[1] - 40]} text="T" color={VIO} />
          <Lbl p={[pQ[0] + 52, pQ[1] - 4]} text="Q" color={VIO} />
          <Lbl p={shift(pM, 36, 32)} text="M" color={ORANGE} />
          <Lbl p={hPos} text="h" color={AMBER} o={sm} />
          <Lbl p={[mid(pC, pS)[0], pC[1] + 44]} text="6" color={AMBER} o={tri} />
          <Lbl p={[pS[0] + 40, mid(pS, pQ)[1]]} text="8" color={BLUE} o={tri} />
          <Lbl p={away(pC, pQ, pS, 40)} text="10" o={tri * (1 - lbl)} />
          <Lbl p={away(pC, pM, pS, 62)} text="36/10" color={BLUE} size={42} o={lbl} />
          <Lbl p={shift(mid(pM, pQ), -80, 6)} text="64/10" color={TEAL} size={42} o={lbl} />
        </Base>
      </Stage>
      <Eq x={960} y={100} start={t(2, 0.3)} size={48} tex={'\\dfrac{h}{6} = \\dfrac{8}{10}'} />
      <Eq x={1220} y={100} start={t(2, 0.65)} size={48} tex={'\\Rightarrow\\; h = \\dfrac{48}{10} = \\dfrac{24}{5}'} />
      <Eq x={960} y={255} start={t(3, 0.2)} size={48} tex={'ST = 2h = \\dfrac{48}{5}'} />
      <Badge x={1400} y={265} text="(E)" start={t(3, 0.86)} />
      <Eq x={960} y={410} start={t(4, 0.25)} out={t(5, 0.05)} size={48} tex={`${cl('#3c83f6', 'CM = \\dfrac{36}{10}')},\\quad ${cl('#14b8a6', 'MQ = \\dfrac{64}{10}')}`} />
      <Eq x={960} y={565} start={t(4, 0.65)} out={t(5, 0.05)} size={48} color={C.muted} tex={'\\dfrac{36}{10} + \\dfrac{64}{10} = 10'} />
      <Card x={960} y={430} w={900} h={160} start={t(5, 0.2)}>
        <div style={{ display: 'flex', gap: 30, fontSize: 34, fontWeight: 800, lineHeight: 1.2 }}>
          <div style={{ flex: 1 }}>
            <div style={{ color: C.muted }}>A, B on an axis?</div>
            <div style={{ color: C.green, marginTop: 8 }}>→ find the diameter</div>
          </div>
          <div style={{ width: 4, background: C.line }} />
          <div style={{ flex: 1 }}>
            <div style={{ color: C.muted }}>Otherwise</div>
            <div style={{ color: VIO, marginTop: 8 }}>→ square and complete the square</div>
          </div>
        </div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const soft = ease(f, t(0, 0.4), 14);
  const hB = pulse(f, t(1, 0.1), t(2, 0.0));
  const hA = pulse(f, t(2, 0.1), t(3, 0.0));
  const hD = pulse(f, t(3, 0.1), t(4, 0.0));
  const hC = pulse(f, t(4, 0.1), t(5, 0.0));
  const cards: { i: number; letter: string; tex: string; note: string }[] = [
    { i: 1, letter: 'B', tex: '\\dfrac{24}{5} = h', note: 'only half of ST: double it!' },
    { i: 2, letter: 'A', tex: '\\dfrac{18}{5} = \\dfrac{36}{10} = CM', note: 'on CQ, not on ST' },
    { i: 3, letter: 'D', tex: '\\dfrac{36}{5} = 2 \\cdot CM', note: 'right doubling, wrong segment' },
    { i: 4, letter: 'C', tex: '\\dfrac{32}{5} = \\dfrac{64}{10} = MQ', note: 'also on the wrong line' },
  ];
  return (
    <>
      <Stage>
        <Base circ={1}>
          <Seg a={pQ} b={pS} color={VIO} />
          <Seg a={pQ} b={pT} color={VIO} />
          <Seg a={pC} b={pQ} color={C.ink} w={4} dash="12 10" />
          <Seg a={pS} b={pT} color={ORANGE} w={8} />
          <Seg a={pS} b={pM} color={AMBER} w={12} o={0.55 * soft + 0.45 * hB} />
          <Seg a={pC} b={pM} color={BLUE} w={12} o={0.55 * soft + 0.45 * Math.max(hA, hD)} />
          <Seg a={pM} b={pQ} color={TEAL} w={12} o={0.55 * soft + 0.45 * hC} />
          <Dot p={pC} color={AMBER} r={11} />
          <Dot p={pS} color={VIO} />
          <Dot p={pT} color={VIO} />
          <Dot p={pQ} color={VIO} />
          <Dot p={pM} color={ORANGE} />
          <Lbl p={[pC[0] - 40, pC[1] + 40]} text="C" color={AMBER} />
          <Lbl p={[pS[0] + 36, pS[1] + 44]} text="S" color={VIO} />
          <Lbl p={[pT[0] - 20, pT[1] - 40]} text="T" color={VIO} />
          <Lbl p={[pQ[0] + 52, pQ[1] - 4]} text="Q" color={VIO} />
          <Lbl p={shift(pM, 38, 30)} text="M" color={ORANGE} />
          <Lbl p={hPos} text="h" color={AMBER} o={soft} />
          <Lbl p={away(pC, pM, pS, 44)} text="CM" color={BLUE} size={44} o={soft} />
          <Lbl p={away(pM, pQ, pT, 50)} text="MQ" color={TEAL} size={44} o={soft} />
        </Base>
      </Stage>
      <Text x={960} y={112} w={900} size={38} weight={900} color={C.ink} style={fadeUp(f, t(0, 0.15))}>
        Every wrong choice comes from a real length
      </Text>
      {cards.map((c, k) => (
        <Card key={c.letter} x={960} y={170 + k * 168} w={900} h={156} start={t(c.i, 0.08)} color={C.red}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: '100%' }}>
            <div style={{ background: C.red, color: '#fff', borderRadius: 14, fontSize: 40, fontWeight: 900, padding: '2px 18px' }}>{c.letter}</div>
            <div style={{ flex: 1 }}>
              <Tex tex={c.tex} size={44} />
              <div style={{ fontSize: 32, fontWeight: 800, color: C.red, marginTop: 2 }}>{c.note}</div>
            </div>
            <svg width={54} height={54} viewBox="0 0 54 54">
              <circle cx={27} cy={27} r={27} fill={C.red} />
              <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
            </svg>
          </div>
        </Card>
      ))}
    </>
  );
};

// ---------- variant ----------
// A(0,0) B(18,0) Q(6,5); centre (-6,0), r = 12; S = (6,0); T = (2.45, 8.52). 22 px/unit.
const MV = view(480, 440, 22);
const vA = MV([0, 0]);
const vB = MV([18, 0]);
const vQ = MV([6, 5]);
const vS = MV([6, 0]);
const vT: Pt = [534, 253];
const vC = MV([-6, 0]);
const vL = MV([-18, 0]);
const VR = 264;

/** The variant's figure. `k`: 0 = just A and B, 1 = + circle, 2 = + Q and tangents. */
const VFig: React.FC<{ k: number; circ?: number; q?: number; tan?: number; st?: number }> = ({ k, circ = 1, q = 1, tan = 1, st = 1 }) => (
  <Base circ={k >= 1 ? circ : 0} c={vC} r={VR} y={440}>
    <Seg a={vQ} b={vS} color={VIO} w={8} p={k >= 2 ? tan : 0} />
    <Seg a={vQ} b={vT} color={VIO} w={8} p={k >= 2 ? tan : 0} />
    <Seg a={vS} b={vT} color={ORANGE} w={8} dash="14 12" o={k >= 2 ? st : 0} />
    <Dot p={vA} />
    <Dot p={vB} />
    <Lbl p={[vA[0], vA[1] + 44]} text="A(0, 0)" size={40} />
    <Lbl p={[vB[0] - 10, vB[1] + 44]} text="B(18, 0)" size={40} />
    <Dot p={vQ} color={VIO} o={k >= 2 ? q : 0} />
    <Dot p={vS} color={VIO} o={k >= 2 ? tan : 0} />
    <Dot p={vT} color={VIO} o={k >= 2 ? tan : 0} />
    <Lbl p={[vQ[0] + 80, vQ[1] - 14]} text="Q(6, 5)" color={VIO} size={44} o={k >= 2 ? q : 0} />
    <Lbl p={[vS[0] + 14, vS[1] + 90]} text="S" color={VIO} o={k >= 2 ? tan : 0} />
    <Lbl p={[vT[0] - 20, vT[1] - 40]} text="T" color={VIO} o={k >= 2 ? tan : 0} />
    <Lbl p={shift(mid(vS, vT), -42, 14)} text="?" color={ORANGE} size={64} o={k >= 2 ? st : 0} />
  </Base>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <Stage>
        <VFig k={2} circ={ease(f, t(1, 0.0), 40)} q={ease(f, t(1, 0.05), 8)} tan={ease(f, t(1, 0.3), 22)} st={ease(f, t(1, 0.75), 12)} />
      </Stage>
      <Card x={1000} y={160} w={860} h={390} start={t(0, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 24, whiteSpace: 'nowrap' }}>
          <Tex tex={'A = (0,\\,0),\\quad B = (18,\\,0)'} size={48} />
        </div>
        <div style={{ position: 'absolute', left: 30, top: 120, whiteSpace: 'nowrap', ...fadeUp(f, t(0, 0.5)) }}>
          <Tex tex={'PA : PB = 1 : 2'} size={52} />
        </div>
        <div style={{ position: 'absolute', left: 30, top: 230, whiteSpace: 'nowrap', ...fadeUp(f, t(1, 0.1)) }}>
          <Tex tex={'Q = (6,\\,5)'} size={48} />
          <span style={{ fontSize: 40, fontWeight: 700 }}>{'   ST = '}</span>
          <Tex tex={'?'} size={56} color={ORANGE} />
        </div>
      </Card>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const d6 = ease(f, t(0, 0.35), 12);
  const d18 = ease(f, t(1, 0.4), 12);
  const diam = ease(f, t(2, 0.15), 16);
  const tri = ease(f, t(3, 0.3), 14);
  return (
    <>
      <Stage>
        <Base circ={1} c={vC} r={VR} y={440}>
          <Seg a={vQ} b={vS} color={VIO} w={8} />
          <Seg a={vQ} b={vT} color={VIO} w={8} />
          <Seg a={vS} b={vT} color={ORANGE} w={8} o={0.9} />
          <Seg a={vA} b={vS} color={GREEN} w={11} o={d6 * (1 - diam)} />
          <Seg a={vS} b={vB} color={BLUE} w={11} o={d6 * (1 - diam)} />
          <Seg a={vL} b={vS} color={AMBER} w={12} p={diam} o={diam} />
          <path d={`M ${vC[0]} ${vC[1]} L ${vS[0]} ${vS[1]} L ${vQ[0]} ${vQ[1]} Z`} fill={GREEN} opacity={0.15 * tri} />
          <Seg a={vC} b={vQ} color={C.ink} w={5} dash="12 10" p={tri} />
          <RightMark at={vS} toward={vC} along={vQ} o={tri} s={18} />
          <Dot p={vA} />
          <Dot p={vB} />
          <Dot p={vS} color={VIO} r={12} />
          <Dot p={vQ} color={VIO} />
          <Dot p={vT} color={VIO} />
          <Dot p={vL} color={AMBER} o={d18} r={12} />
          <Dot p={vC} color={C.ink} o={diam} r={12} />
          <Lbl p={[vA[0], vA[1] + 44]} text="A" />
          <Lbl p={[vB[0], vB[1] + 44]} text="B" />
          <Lbl p={[vQ[0] + 40, vQ[1] - 8]} text="Q" color={VIO} />
          <Lbl p={[vS[0] + 14, vS[1] + 90]} text="S" color={VIO} />
          <Lbl p={[vT[0] - 20, vT[1] - 40]} text="T" color={VIO} />
          <Lbl p={[mid(vA, vS)[0], vA[1] - 38]} text="6" color={GREEN} o={d6 * (1 - diam)} />
          <Lbl p={[mid(vS, vB)[0], vA[1] - 38]} text="12" color={BLUE} o={d6 * (1 - diam)} />
          <Lbl p={[vS[0] - 10, vS[1] + 44]} text="x = 6" color={AMBER} size={40} o={d6} />
          <Lbl p={[vL[0] + 40, vL[1] + 44]} text="x = −18" color={AMBER} size={40} o={d18} />
          <Lbl p={[vL[0] + 90, vL[1] + 96]} text="PA=18  PB=36" color={AMBER} size={40} o={d18 * (1 - diam)} />
          <Lbl p={[vC[0], vC[1] + 44]} text="C" o={diam} />
          <Lbl p={[mid(vL, vC)[0], vC[1] - 36]} text="12" color={AMBER} o={diam} size={44} />
          <Lbl p={[vS[0] + 36, mid(vS, vQ)[1]]} text="5" color={BLUE} o={ease(f, t(3, 0.1), 10)} />
          <Lbl p={away(vC, vQ, vS, 40)} text="13" o={ease(f, t(3, 0.6), 10)} />
        </Base>
      </Stage>
      <Eq x={960} y={150} start={t(0, 0.3)} size={50} tex={'18 = 6 + 12'} />
      <Eq x={960} y={240} start={t(1, 0.35)} size={50} tex={'PA = 18,\\quad PB = 36'} />
      <Eq x={960} y={330} start={t(2, 0.2)} size={50} tex={'r = 12,\\quad C = (-6,\\,0)'} />
      <Eq x={960} y={420} start={t(3, 0.2)} size={50} tex={'QS = 5,\\quad CQ = 13'} />
      <Eq x={960} y={530} start={t(4, 0.15)} size={50} tex={'h = \\dfrac{12 \\cdot 5}{13} = \\dfrac{60}{13}'} />
      <Eq x={960} y={680} start={t(4, 0.5)} size={54} tex={'ST = 2h = \\dfrac{120}{13}'} />
      <Badge x={1560} y={685} text="120/13" start={t(4, 0.88)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const k = ease(f, t(1, 0.1), 20);
  const fade = 1 - ease(f, t(2, 0.0), 6);
  return (
    <>
      <div style={{ opacity: fade }}>
        <Stage>
          <Base circ={1}>
            <path d={`M ${pC[0]} ${pC[1]} L ${pS[0]} ${pS[1]} L ${pQ[0]} ${pQ[1]} L ${pT[0]} ${pT[1]} Z`} fill={VIO} opacity={0.1 * k} />
            <Seg a={pC} b={pS} color={AMBER} p={k} />
            <Seg a={pC} b={pT} color={AMBER} p={k} />
            <Seg a={pQ} b={pS} color={VIO} p={k} />
            <Seg a={pQ} b={pT} color={VIO} p={k} />
            <Seg a={pC} b={pQ} color={C.ink} w={5} dash="12 10" o={k} />
            <Seg a={pS} b={pT} color={ORANGE} o={k} />
            <Seg a={pS} b={pM} color={AMBER} w={12} o={ease(f, t(1, 0.4), 10)} />
            <Dot p={pC} color={AMBER} r={11} />
            <Dot p={pS} color={VIO} o={k} />
            <Dot p={pT} color={VIO} o={k} />
            <Dot p={pQ} color={VIO} o={k} />
            <Dot p={pM} color={ORANGE} o={k} />
            <Lbl p={hPos} text="h" color={AMBER} o={ease(f, t(1, 0.4), 10)} />
            <Lbl p={[pC[0] - 40, pC[1] + 40]} text="C" color={AMBER} />
            <Lbl p={[pS[0] + 36, pS[1] + 44]} text="S" color={VIO} o={k} />
            <Lbl p={[pT[0] - 20, pT[1] - 40]} text="T" color={VIO} o={k} />
            <Lbl p={[pQ[0] + 52, pQ[1] - 4]} text="Q" color={VIO} o={k} />
          </Base>
        </Stage>
        <Card x={960} y={150} w={900} h={130} start={t(0, 0.15)} color={GREEN}>
          <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.3 }}>
            <Tex tex={'PA : PB = 1 : 2'} size={46} /> <span style={{ color: GREEN }}>→ circle</span>
          </div>
        </Card>
        <Card x={960} y={320} w={900} h={110} start={t(0, 0.55)} color={GREEN}>
          <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.6 }}>
            <span style={{ color: GREEN }}>→</span> center + radius first
          </div>
        </Card>
        <Card x={960} y={480} w={900} h={110} start={t(1, 0.2)} color={VIO}>
          <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.6 }}>
            tangents <span style={{ color: VIO }}>→ kite</span>
          </div>
        </Card>
        <Eq x={980} y={640} start={t(1, 0.55)} size={64} color={ORANGE} tex={'ST = 2h'} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Find ST. Which choice?', false),
  'sol1-circle': Sol1Circle,
  'sol1-tangent': Sol1Tangent,
  'sol1-area': Sol1Area,
  'sol2-circle': Sol2Circle,
  'sol2-tangent': Sol2Tangent,
  'sol2-similar': Sol2Similar,
  traps: Traps,
  variant: Variant,
  try2: makePause('Variant: find ST.', true),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the problem's figure, no answer, no center label.
const TM = view(404, 332, 34);
export const Thumb: React.FC = () => {
  const c = TM([-5, 0]);
  const Q = TM([1, 8]);
  const S = TM([1, 0]);
  const T = TM([-167 / 25, 144 / 25]);
  const A = TM([-2, 0]);
  const B = TM([7, 0]);
  const M = TM([-2.84, 2.88]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: C.red }}>24/5?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <line x1={20} y1={c[1]} x2={660} y2={c[1]} stroke={C.muted} strokeWidth={4} />
        <circle cx={c[0]} cy={c[1]} r={6 * 34} fill={GREEN} fillOpacity={0.1} stroke={GREEN} strokeWidth={8} />
        <Seg a={Q} b={S} color={VIO} w={10} />
        <Seg a={Q} b={T} color={VIO} w={10} />
        <Seg a={S} b={T} color={ORANGE} w={10} dash="16 12" />
        <Dot p={A} r={12} />
        <Dot p={B} r={12} />
        <Dot p={Q} color={VIO} r={13} />
        <Dot p={S} color={VIO} r={12} />
        <Dot p={T} color={VIO} r={12} />
        <Lbl p={[A[0], A[1] + 46]} text="A" size={52} />
        <Lbl p={[B[0], B[1] + 46]} text="B" size={52} />
        <Lbl p={[M[0] + 44, M[1] - 52]} text="?" color={ORANGE} size={130} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
