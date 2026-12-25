import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-seams-across-the-sail';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const AM = '#f59f0a'; // median from A (9)
const VI = '#7b61ff'; // from B (12)
const BL = '#3c83f6'; // from C (15)
const GREEN = C.primary;
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GRAY = '#6b7280';
const PX = 1130; // right panel x
const NEVER = 1e9;

type V = [number, number];
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

// ---------- the true figure (same numbers as verify.py): G at the origin, GB and GA on the axes, then B moved to 0 and BC laid flat ----------
const TH = Math.atan(3 / 8);
const rot = (x: number, y: number): V => [x * Math.cos(TH) - y * Math.sin(TH), x * Math.sin(TH) + y * Math.cos(TH)];
const b0 = rot(-8, 0);
const fig = (x: number, y: number): V => { const r = rot(x, y); return [r[0] - b0[0], r[1] - b0[1]]; };
const S = (p: V): V => [80 + 56 * p[0], 620 - 56 * p[1]];
const mid = (p: V, q: V): V => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const gA = fig(0, 6), gB = fig(-8, 0), gC = fig(8, -6), gG = fig(0, 0);
const gD = mid(gB, gC), gE = mid(gA, gC), gF = mid(gA, gB);
const gP: V = [2 * gD[0] - gG[0], 2 * gD[1] - gG[1]];
const A = S(gA), B = S(gB), Cc = S(gC), G = S(gG), D = S(gD), E = S(gE), F = S(gF), P = S(gP);
const poly = (...p: V[]) => p.map((q) => q.join(',')).join(' ');
/** point at fraction t from a to b, pushed `off` px to the left of the way a→b (screen) */
const on = (a: V, b: V, t: number, off = 0): V => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const m = lerp(a, b, t);
  return [m[0] + (off * (b[1] - a[1])) / d, m[1] - (off * (b[0] - a[0])) / d];
};
const rotAbout = (p: V, c: V, a: number): V => {
  const dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};

// ---------- small building blocks ----------
const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = GRAY, w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

const Fill: React.FC<{ pts: V[]; color: string; op?: number }> = ({ pts, color, op = 1 }) =>
  op > 0 ? <polygon points={poly(...pts)} fill={color} opacity={op} /> : null;

const Outline: React.FC<{ pts: V[]; color?: string; w?: number; op?: number }> = ({ pts, color = INK, w = 9, op = 1 }) =>
  op > 0 ? <polygon points={poly(...pts)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" opacity={op} /> : null;

const Dot: React.FC<{ p: V; color?: string; r?: number; op?: number }> = ({ p, color = INK, r = 11, op = 1 }) =>
  op > 0 ? <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} /> : null;

const Ticks: React.FC<{ a: V; b: V; n?: number; color?: string; op?: number }> = ({ a, b, n = 1, color = INK, op = 1 }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, 0.5);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u: V = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nr: V = [-u[1], u[0]];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const c: V = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nr[0] * 14} y1={c[1] - nr[1] * 14} x2={c[0] + nr[0] * 14} y2={c[1] + nr[1] * 14} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 30, op = 1, color = INK }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

const Lbl: React.FC<{ p: V; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ p, tex, op = 1, size = 52, color = INK, halo = true }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Maths row in the right panel. */
const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = INK }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; bg?: string; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color, w, bg = C.card, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '10px 28px', fontSize: 48, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...s, opacity: o }}>{children}</div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => (
  <Box x={x} y={y} start={start} color={color} w={770}><span style={{ fontSize: 34, whiteSpace: 'nowrap' }}>{children}</span></Box>
);

const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color = INK, size = 46, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, lineHeight: 1.25, ...s, opacity: o }}>{children}</div>;
};

const AnsChip: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; letter?: string }> = ({ x, y, start, chime, tex, letter = '' }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>}
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};

/** Triangle ABC with its three medians (progress each), median glow, BC glow. */
const Tri: React.FC<{ fill?: number; med?: [number, number, number]; glow?: [number, number, number]; bc?: number; medOp?: number; side?: number }> = ({ fill = 1, med = [1, 1, 1], glow = [0, 0, 0], bc = 0, medOp = 1, side = 1 }) => (
  <>
    <Fill pts={[A, B, Cc]} color="rgba(60,131,246,0.07)" op={fill} />
    <Outline pts={[A, B, Cc]} w={8} op={side} />
    {bc > 0 && <Seg a={B} b={Cc} color={GREEN} w={8 + 10 * bc} />}
    <Seg a={A} b={D} p={med[0]} color={AM} w={9 + 7 * glow[0]} op={medOp} />
    <Seg a={B} b={E} p={med[1]} color={VI} w={9 + 7 * glow[1]} op={medOp} />
    <Seg a={Cc} b={F} p={med[2]} color={BL} w={9 + 7 * glow[2]} op={medOp} />
  </>
);

const Letters: React.FC<{ abc?: number; a?: number; def?: number; g?: number; p?: number; dLeft?: boolean }> = ({ abc = 0, a = abc, def = 0, g = 0, p = 0, dLeft = false }) => (
  <>
    <Lbl p={[A[0] + 66, A[1] + 2]} tex="A" op={a} halo={false} />
    <Lbl p={[B[0] - 42, B[1] + 14]} tex="B" op={abc} halo={false} />
    <Lbl p={[Cc[0] + 44, Cc[1] + 14]} tex="C" op={abc} halo={false} />
    <Lbl p={p > 0 || dLeft ? [D[0] - 36, D[1] + 40] : [D[0], D[1] + 50]} tex="D" op={def} halo={false} />
    <Lbl p={[E[0] + 46, E[1] - 20]} tex="E" op={def} halo={false} />
    <Lbl p={[F[0] - 46, F[1] - 20]} tex="F" op={def} halo={false} />
    <Lbl p={[G[0] + 34, G[1] - 48]} tex="G" op={g} halo={false} />
    <Lbl p={[P[0] + 48, P[1] + 4]} tex="P" op={p} halo={false} />
  </>
);

const CH = ['4\\sqrt{13}', '\\sqrt{219}', '2\\sqrt{57}', '2\\sqrt{73}', '3\\sqrt{73}'];

const QCard: React.FC<{ y?: number; text: string }> = ({ y = 100, text }) => (
  <div style={{ position: 'absolute', left: PX - 20, top: y, width: 790, background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: 38, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>{text}</div>
);

const MedChip: React.FC<{ p: V; tex: string; color: string; op?: number; size?: number }> = ({ p, tex, color, op = 1, size = 44 }) =>
  op > 0 ? (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * Math.min(1, op)})`, opacity: op, background: '#fff', border: `5px solid ${color}`, borderRadius: 24, padding: '0 14px', whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>
      <Tex tex={tex} size={size} color={INK} />
    </div>
  ) : null;

// chip spots (beside each median, inside the sail)
const QPOS: V = [D[0] + 120, 676];
const cA = on(A, D, 0.3, -88), cB = on(B, E, 0.3, 66), cC = on(Cc, F, 0.3, -66);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const bc = pulse(f, l(1, 0.35), l(1, 0.95));
  return (
    <>
      <Stage>
        <rect x={0} y={700} width={1130} height={110} fill="rgba(125,211,252,0.35)" />
        <path d="M 0 706 q 40 -16 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0" fill="none" stroke="#38bdf8" strokeWidth={6} />
        <polygon points="40,632 1085,632 965,706 165,706" fill="#b08968" stroke="#7c5a3c" strokeWidth={6} strokeLinejoin="round" />
        <line x1={62} y1={632} x2={62} y2={128} stroke="#7c5a3c" strokeWidth={9} strokeLinecap="round" />
        <Tri />
        <Ticks a={B} b={Cc} />
        <Ticks a={Cc} b={A} />
        <Ticks a={A} b={B} />
      </Stage>
      <MedChip p={cA} tex="9\text{ ft}" color={AM} op={ease(f, l(0, 0.5), 8)} />
      <MedChip p={cB} tex="12\text{ ft}" color={VI} op={ease(f, l(0, 0.66), 8)} />
      <MedChip p={cC} tex="15\text{ ft}" color={BL} op={ease(f, l(0, 0.82), 8)} />
      <Stage>{bc > 0 && <Seg a={B} b={Cc} color={GREEN} w={8 + 12 * bc} />}</Stage>
      <Lbl p={[558, 672]} tex="?" size={90} color={GREEN} op={ease(f, l(1, 0.5), 10)} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const boat = 1 - ease(f, 6, 24);
  const flash = (t: number) => pulse(f, l(1, t), l(1, t + 0.2));
  const gl: [number, number, number] = [flash(0.3), flash(0.55), flash(0.8)];
  const bc = pulse(f, l(2, 0.1), l(2, 0.9));
  const lit = [l(1, 0.3), l(1, 0.55), l(1, 0.8)];
  return (
    <>
      <Stage>
        {boat > 0 && (
          <g opacity={boat}>
            <rect x={0} y={700} width={1130} height={110} fill="rgba(125,211,252,0.35)" />
            <polygon points="40,632 1085,632 965,706 165,706" fill="#b08968" stroke="#7c5a3c" strokeWidth={6} strokeLinejoin="round" />
            <line x1={62} y1={632} x2={62} y2={128} stroke="#7c5a3c" strokeWidth={9} strokeLinecap="round" />
          </g>
        )}
        <Tri glow={gl} bc={bc} />
      </Stage>
      <Letters abc={ease(f, l(0, 0.3), 14)} />
      <QCard text="The medians of triangle ABC, from A, B and C, have lengths 9, 12 and 15. What is BC?" />
      {[['9', AM], ['12', VI], ['15', BL]].map(([n, col], i) => (
        <MedChip key={n} p={[cA, cB, cC][i]} tex={n} color={col} op={ease(f, lit[i], 8)} />
      ))}
      {CH.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: PX - 20, top: 340 + i * 100, width: 790, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', background: C.card, borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 36, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={50} />
        </div>
      ))}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g: [number, number, number] = [pulse(f, l(0, 0.05), l(0, 0.3)), pulse(f, l(0, 0.4), l(0, 0.62)), pulse(f, l(0, 0.7), l(0, 0.95))];
  const t1 = ease(f, l(0, 0.12), 10), t2 = ease(f, l(0, 0.45), 10), t3 = ease(f, l(0, 0.75), 10);
  const chips = pulse(f, l(1, 0.02), l(1, 0.3));
  const q = ease(f, l(1, 0.15), 10);
  const grow = ease(f, l(1, 0.62), 14);
  return (
    <>
      <Stage>
        <Tri glow={g} bc={grow} />
        <Ticks a={B} b={D} op={t1} color={AM} />
        <Ticks a={D} b={Cc} op={t1} color={AM} />
        <Ticks a={Cc} b={E} n={2} op={t2} color={VI} />
        <Ticks a={E} b={A} n={2} op={t2} color={VI} />
        <Ticks a={A} b={F} n={3} op={t3} color={BL} />
        <Ticks a={F} b={B} n={3} op={t3} color={BL} />
        <Dot p={D} op={t1} /><Dot p={E} op={t2} /><Dot p={F} op={t3} />
      </Stage>
      <Letters abc={1} />
      <MedChip p={cA} tex="AD=9" color={AM} op={1 + 0.25 * chips} />
      <MedChip p={cB} tex="BE=12" color={VI} op={1 + 0.25 * chips} />
      <MedChip p={cC} tex="CF=15" color={BL} op={1 + 0.25 * chips} />
      <Lbl p={on(B, A, 0.5, 52)} tex="?" size={64} color={C.muted} op={q} halo={false} />
      <Lbl p={on(A, Cc, 0.5, 52)} tex="?" size={64} color={C.muted} op={q} halo={false} />
      <Lbl p={[558, 676]} tex="?" size={64 + 36 * grow} color={GREEN} op={q} halo={false} />
      <Note x={PX} y={300} start={l(1, 0.3)} color={C.muted} size={44} w={700}>angle A is NOT 90°</Note>
    </>
  );
};

const QFig: React.FC = () => (
  <>
    <Stage><Tri /></Stage>
    <Letters abc={1} />
    <MedChip p={cA} tex="9" color={AM} />
    <MedChip p={cB} tex="12" color={VI} />
    <MedChip p={cC} tex="15" color={BL} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QFig />
    <Lbl p={[558, 676]} tex="?" size={80} color={GREEN} halo={false} />
    <QCard y={100} text="The medians of triangle ABC, from A, B and C, have lengths 9, 12 and 15. What is BC?" />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.75)', transformOrigin: '1500px 470px' }}><Countdown scene={scene} seconds={5} x={1500} y={730} tick={TICK} /></div>
    <div style={{ position: 'absolute', left: PX - 20, top: 290, width: 790, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: C.muted, fontSize: 30 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={48} />
        </div>
      ))}
    </div>
  </>
);

// ---------- solution 1 ----------
const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const gp = ease(f, l(0, 0.15), 12);
  const lt = ease(f, l(0, 0.55), 12);
  const de = ease(f, l(1, 0.1), 24);
  const gone = 1 - ease(f, l(3, 0.15), 14);
  const tint = ease(f, l(2, 0.1), 14) * gone;
  const pr = (a: number, b: number) => pulse(f, l(2, a), l(2, b));
  const pairs = [pr(0.3, 0.5), pr(0.5, 0.7), pr(0.7, 0.9)];
  const bar = ease(f, l(3, 0.2), 18);
  const barX = PX + 20, barW = 660, barY = 330;
  return (
    <>
      <Stage>
        <Tri />
        <Fill pts={[G, D, E]} color="rgba(236,72,153,0.28)" op={tint} />
        <Fill pts={[G, A, B]} color="rgba(20,184,166,0.26)" op={tint} />
        <Seg a={D} b={E} p={de} color={INK} w={8} op={gone} />
        <Seg a={G} b={D} color={RED} w={14} op={pairs[0]} />
        <Seg a={G} b={A} color={RED} w={14} op={pairs[0]} />
        <Seg a={G} b={E} color={C.violet} w={14} op={pairs[1]} />
        <Seg a={G} b={B} color={C.violet} w={14} op={pairs[1]} />
        <Seg a={D} b={E} color={INK} w={14} op={pairs[2]} />
        <Seg a={A} b={B} color={INK} w={14} op={pairs[2]} />
        <Dot p={G} op={gp} />
        <Dot p={D} op={lt} /><Dot p={E} op={lt} /><Dot p={F} op={lt} />
        {/* arrows: DE and AB point the same way */}
        <path d={`M ${on(D, E, 0.5, 0)[0] - 10} ${on(D, E, 0.5, 0)[1] - 22} l 22 -8 l -6 22`} fill="none" stroke={INK} strokeWidth={6} opacity={de * gone} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${on(A, B, 0.35, 0)[0] - 4} ${on(A, B, 0.35, 0)[1] - 22} l 22 -8 l -6 22`} fill="none" stroke={INK} strokeWidth={6} opacity={de * gone} strokeLinecap="round" strokeLinejoin="round" />
        {bar > 0 && (
          <g opacity={bar}>
            <rect x={barX} y={barY} width={barW * (2 / 3)} height={70} fill={AM} opacity={0.85} rx={10} />
            <rect x={barX + barW * (2 / 3)} y={barY} width={barW / 3} height={70} fill="rgba(245,159,10,0.35)" stroke={AM} strokeWidth={5} rx={10} />
            {[1, 2].map((k) => <line key={k} x1={barX + (barW * k) / 3} y1={barY} x2={barX + (barW * k) / 3} y2={barY + 70} stroke="#fff" strokeWidth={5} />)}
          </g>
        )}
      </Stage>
      <Letters abc={1} def={lt} g={gp} />
      <Lbl p={[G[0] - 100, G[1] - 70]} tex="\times 2" size={56} color={RED} op={ease(f, l(2, 0.3), 8) * gone} />
      <R y={190} tex="DE=\dfrac12\,AB" start={l(1, 0.5)} end={l(3, 0)} size={60} />
      <Lbl p={[barX + 20, barY - 38]} tex="A" op={bar} halo={false} size={48} />
      <Lbl p={[barX + barW * (2 / 3) + 10, barY - 38]} tex="G" op={bar} halo={false} size={48} />
      <Lbl p={[barX + barW, barY - 38]} tex="D" op={bar} halo={false} size={48} />
      <Lbl p={[barX + barW / 3, barY + 175]} tex="\dfrac23" size={64} color={AM} op={bar} halo={false} />
      <Lbl p={[barX + barW * (5 / 6), barY + 175]} tex="\dfrac13" size={64} color={AM} op={bar} halo={false} />
    </>
  );
};

const Lengths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const o6 = ease(f, l(0, 0.35), 10), o3 = ease(f, l(0, 0.8), 10);
  const o8 = ease(f, l(1, 0.5), 10), o10 = ease(f, l(2, 0.5), 10);
  const tri = ease(f, l(3, 0.1), 14);
  const q = ease(f, l(3, 0.5), 12);
  return (
    <>
      <Stage>
        <Tri />
        <Dot p={G} />
        <Outline pts={[G, B, Cc]} w={13} op={tri} />
        <Seg a={G} b={B} color={VI} w={14} op={o8 * (1 - tri) + 0} />
        <path d={`M ${G[0] + 72 * Math.cos(0.285)} ${G[1] + 72 * Math.sin(0.285)} A 72 72 0 0 1 ${G[0] + 72 * Math.cos(2.78)} ${G[1] + 72 * Math.sin(2.78)}`} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={q} />
      </Stage>
      <Letters abc={1} def={1} g={1} />
      <Lbl p={on(G, A, 0.5, -44)} tex="6" size={56} color={AM} op={o6} />
      <Lbl p={on(G, D, 0.5, -44)} tex="3" size={56} color={AM} op={o3} />
      <Lbl p={on(G, B, 0.5, -40)} tex="8" size={56} color={VI} op={o8} />
      <Lbl p={on(G, Cc, 0.5, 44)} tex="10" size={56} color={BL} op={o10} />
      <Lbl p={QPOS} tex="?" size={72} color={GREEN} op={q} halo={false} />
      <Lbl p={[G[0] + 100, G[1] + 85]} tex="?" size={60} color={RED} op={q} halo={false} />
      <R y={110} tex="GA=\dfrac23\cdot 9=6" start={l(0, 0.1)} />
      <R y={240} tex="GD=9-6=3" start={l(0, 0.6)} />
      <R y={360} tex="GB=\dfrac23\cdot 12=8" start={l(1, 0.1)} />
      <R y={500} tex="GC=\dfrac23\cdot 15=10" start={l(2, 0.1)} />
      <Note x={PX} y={700} start={l(3, 0.15)} color={C.muted} size={44} w={740}>triangle GBC: sides 8 and 10</Note>
    </>
  );
};

/** The rotating copy of triangle GDC: angle a (0..π) about D. */
const Moved: React.FC<{ a: number; op?: number; fillOp?: number }> = ({ a, op = 1, fillOp = 0.4 }) => {
  const pts = [G, D, Cc].map((p) => rotAbout(p, D, a));
  return <Fill pts={pts} color={`rgba(236,72,153,${fillOp})`} op={op} />;
};

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sh = ease(f, l(0, 0.1), 12);
  const turn = ease(f, l(0, 0.55), 70) * Math.PI;
  const p = ease(f, l(1, 0.5), 10);
  const hl = ease(f, l(2, 0.1), 12);
  const e3 = ease(f, l(3, 0.1), 12);
  const e4 = ease(f, l(4, 0.1), 14);
  return (
    <>
      <Stage>
        <Tri medOp={0.55} />
        <Fill pts={[G, D, Cc]} color="rgba(236,72,153,0.16)" op={sh * 0.9} />
        <Outline pts={[G, D, Cc]} color="rgba(236,72,153,0.5)" w={5} op={sh} />
        <Seg a={G} b={B} color={VI} w={12} />
        <Moved a={turn} op={sh} />
        <Outline pts={[G, D, Cc].map((q) => rotAbout(q, D, turn))} color="#be185d" w={7} op={sh} />
        <Seg a={G} b={Cc} color={BL} w={13} op={hl} />
        <Seg a={B} b={P} color={BL} w={13} op={hl} />
        <Seg a={G} b={D} color={AM} w={14} op={e3} />
        <Seg a={D} b={P} color={AM} w={14} op={e3} />
        <Outline pts={[G, B, P]} w={14} op={e4} />
        <Dot p={G} /><Dot p={D} color="#be185d" r={14} op={sh} />
        <Dot p={P} op={p} />
      </Stage>
      <Letters abc={1} def={1} g={1} p={p} dLeft />
      <Lbl p={on(G, B, 0.5, -40)} tex="8" size={56} color={VI} op={ease(f, 2, 2)} />
      <Lbl p={on(G, Cc, 0.5, 44)} tex="10" size={56} color={BL} op={hl} />
      <Lbl p={on(B, P, 0.5, -44)} tex="10" size={56} color={BL} op={hl} />
      <Lbl p={on(G, D, 0.5, -44)} tex="3" size={56} color={AM} op={e3} />
      <Lbl p={on(D, P, 0.5, 44)} tex="3" size={56} color={AM} op={e3} />
      <R y={160} tex="GP=3+3=6" start={l(3, 0.45)} />
      <R y={300} tex="6,\;8,\;10" start={l(4, 0.3)} size={72} />
      <Lbl p={on(G, P, 0.25, 44)} tex="6" size={56} color={AM} op={e4} />
    </>
  );
};

const Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const mark = ease(f, l(1, 0.4), 10);
  const bd = ease(f, l(2, 0.1), 14);
  const tk = ease(f, l(4, 0.4), 10);
  return (
    <>
      <Stage>
        <Tri medOp={0.45} />
        <Fill pts={[P, D, B]} color="rgba(236,72,153,0.18)" />
        <Outline pts={[G, B, P]} w={11} />
        <Outline pts={[G, B, D]} color={GREEN} w={14} op={bd} />
        <RightMark at={G} to1={B} to2={P} op={mark} size={34} />
        <Ticks a={B} b={D} n={1} op={tk} color={GREEN} />
        <Ticks a={D} b={Cc} n={1} op={tk} color={GREEN} />
        <Dot p={G} /><Dot p={D} /><Dot p={P} />
      </Stage>
      <Letters abc={1} def={1} g={1} p={1} />
      <Lbl p={on(G, B, 0.5, -40)} tex="8" size={56} color={VI} />
      <Lbl p={on(B, P, 0.5, -44)} tex="10" size={56} color={BL} />
      <Lbl p={on(G, P, 0.25, 44)} tex="6" size={56} color={AM} op={1 - bd} />
      <Lbl p={on(G, D, 0.5, 44)} tex="3" size={56} color={AM} op={bd} />
      <R y={110} tex="6^2+8^2=36+64" start={l(0, 0.2)} size={52} />
      <R y={195} tex="=100=10^2" start={l(0, 0.6)} size={52} />
      <R y={300} tex="BD^2=8^2+3^2" start={l(3, 0.3)} size={52} />
      <R y={385} tex="=64+9=73" start={l(3, 0.6)} size={52} />
      <R y={490} tex="BD=\sqrt{73}" start={l(4, 0.3)} size={60} />
      <R y={590} tex="BC=2\cdot\sqrt{73}=2\sqrt{73}" x={1190} start={l(5, 0.25)} size={56} />
      <AnsChip x={PX + 80} y={690} start={l(5, 0.55)} chime={l(5, 0.92)} tex="2\sqrt{73}" letter="D" />
    </>
  );
};

// ---------- solution 2 ----------
const HalfTurnArrow: React.FC<{ op: number }> = ({ op }) => {
  if (op <= 0) return null;
  const r = 52;
  const a0 = -150 * (Math.PI / 180), a1 = 20 * (Math.PI / 180);
  const pt = (a: number): V => [D[0] + r * Math.cos(a), D[1] + r * Math.sin(a)];
  const e = pt(a1), s = pt(a0);
  const t = a1 + Math.PI / 2;
  return (
    <g opacity={op} stroke="#be185d" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 1 ${e[0]} ${e[1]}`} />
      <path d={`M ${e[0] - 16 * Math.cos(t) + 14 * Math.cos(a1)} ${e[1] - 16 * Math.sin(t) + 14 * Math.sin(a1)} L ${e[0] + 16 * Math.cos(t) * 0.9} ${e[1] + 16 * Math.sin(t) * 0.9} L ${e[0] - 14 * Math.cos(a1)} ${e[1] - 14 * Math.sin(a1)}`} />
    </g>
  );
};

const ParFig: React.FC<{ nums?: number; diag?: number; ghost?: number; arrow?: number; q?: number }> = ({ nums = 0, diag = 0, ghost = 1, arrow = 0, q = 0 }) => (
  <>
    <Stage>
      <Fill pts={[G, D, Cc]} color="rgba(236,72,153,0.16)" op={ghost} />
      <Fill pts={[P, D, B]} color="rgba(236,72,153,0.30)" op={ghost} />
      <Outline pts={[G, B, P, Cc]} w={11} op={nums} />
      <Seg a={G} b={P} color={AM} w={9 + 7 * diag} op={nums} />
      <Seg a={B} b={Cc} color={GREEN} w={9 + 7 * diag} op={nums} />
      <Seg a={A} b={B} color={INK} w={6} op={1 - nums} />
      <Seg a={A} b={Cc} color={INK} w={6} op={1 - nums} />
      <HalfTurnArrow op={arrow} />
      <Dot p={D} color="#be185d" r={14} />
    </Stage>
    <Letters abc={1} a={0} g={1} p={0} />
    <Lbl p={[P[0], P[1] + 42]} tex="P" halo={false} />
    <Lbl p={on(G, B, 0.5, -40)} tex="8" size={56} color={VI} op={nums} />
    <Lbl p={on(P, Cc, 0.5, -44)} tex="8" size={56} color={VI} op={Math.max(arrow, q)} />
    <Lbl p={on(B, P, 0.5, -44)} tex="10" size={56} color={BL} op={nums} />
    <Lbl p={on(Cc, G, 0.5, -44)} tex="10" size={56} color={BL} op={nums} />
    <Lbl p={on(G, P, 0.28, 44)} tex="6" size={56} color={AM} op={diag} />
    <Lbl p={QPOS} tex="?" size={72} color={GREEN} op={q} halo={false} />
  </>
);

const Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fill pts={[G, D, Cc]} color="rgba(236,72,153,0.28)" op={ease(f, l(0, 0.1), 12)} />
      </Stage>
      <ParFig nums={ease(f, l(1, 0.1), 14)} arrow={ease(f, l(1, 0.5), 12)} diag={pulse(f, l(2, 0.1), l(2, 0.9)) * 0 + ease(f, l(2, 0.1), 12)} q={ease(f, l(2, 0.5), 12)} ghost={1} />
      <Box x={PX - 20} y={190} start={l(3, 0.5)} color={C.violet} w={790}>
        <Tex tex="d_1^2+d_2^2=\text{all 4 sides, squared and added}" size={44} />
      </Box>
      <Note x={PX} y={410} start={l(3, 0.6)} color={C.muted} size={44} w={760}>d₁ and d₂ are the two diagonals</Note>
    </>
  );
};

// the clean parallelogram of sol2-why
const Q = (x: number, y: number): V => [100 + 55 * x, 500 - 55 * y];
const p0 = Q(0, 0), p1 = Q(10, 0), p2 = Q(16.4, 4.8), p3 = Q(6.4, 4.8), pF = Q(6.4, 0), pF2 = Q(16.4, 0);

/** horizontal bracket under (dy>0) or over (dy<0) the span a-b */
const Br: React.FC<{ a: V; b: V; dy: number; color: string; op: number }> = ({ a, b, dy, color, op }) => (
  <g opacity={op} stroke={color} strokeWidth={6} strokeLinecap="round">
    <line x1={a[0]} y1={a[1] + dy} x2={b[0]} y2={b[1] + dy} />
    <line x1={a[0]} y1={a[1] + dy - 9} x2={a[0]} y2={a[1] + dy + 9} />
    <line x1={b[0]} y1={b[1] + dy - 9} x2={b[0]} y2={b[1] + dy + 9} />
  </g>
);

const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const move = ease(f, l(0, 0.3), 40);
  const dsh = ease(f, l(0, 0.65), 14);
  const longD = ease(f, l(1, 0.1), 18), shortD = ease(f, l(1, 0.5), 18);
  const cancel = ease(f, l(2, 0.62), 12);
  const tri = ease(f, l(4, 0.1), 14);
  const dy = -4.8 * 55 * move, dx = 6.4 * 55 * move;
  return (
    <>
      <Stage>
        <Fill pts={[p0, p1, p2, p3]} color="rgba(60,131,246,0.10)" />
        <Fill pts={[p0, p3, pF]} color="rgba(33,196,93,0.35)" op={tri} />
        <Outline pts={[p0, p1, p2, p3]} w={8} />
        <Seg a={[p0[0] + dx, p0[1] + dy]} b={[p1[0] + dx, p1[1] + dy]} color={C.violet} w={12} op={move > 0 && move < 1 ? 1 : 0} />
        <Seg a={p0} b={p1} color={C.violet} w={12} />
        <Seg a={p3} b={pF} p={dsh} color={GRAY} w={5} dash="12 10" />
        <Seg a={p2} b={pF2} p={dsh} color={GRAY} w={5} dash="12 10" />
        <Seg a={[p0[0], p0[1] + 24]} b={[pF[0], pF[1] + 24]} p={dsh} color={AM} w={8} />
        <Seg a={[p0[0], p0[1] + 10]} b={[p0[0], p0[1] + 38]} p={dsh} color={AM} w={6} />
        <Seg a={[pF[0], pF[1] + 10]} b={[pF[0], pF[1] + 38]} p={dsh} color={AM} w={6} />
        <Seg a={p0} b={p2} p={longD} color={BL} w={11} />
        <Seg a={p1} b={p3} p={shortD} color={RED} w={11} />
        <RightMark at={pF} to1={p0} to2={p3} op={dsh} size={24} />
        <Br a={p3} b={p2} dy={-26} color={C.violet} op={ease(f, l(0, 0.1), 10)} />
        <Br a={p0} b={pF2} dy={72} color={BL} op={longD} />
        <Br a={pF} b={p1} dy={48} color={RED} op={shortD} />
      </Stage>
      <Lbl p={[(p3[0] + p2[0]) / 2, p3[1] - 70]} tex="u" color={C.violet} op={ease(f, l(0, 0.1), 10)} halo={false} />
      <Lbl p={[pF[0] - 28, (pF[1] + p3[1]) / 2]} tex="h" op={dsh} halo={false} />
      <Lbl p={[(p0[0] + pF[0]) / 2, p0[1] - 36]} tex="x" color={AM} op={dsh} halo={false} />
      <Lbl p={[p0[0] + 120, p0[1] - 150]} tex="v" op={tri} color={OK} halo={false} />
      <Lbl p={[pF2[0] + 90, p0[1] + 72]} tex="u+x" color={BL} op={longD} size={44} halo={false} />
      <Lbl p={[p1[0] + 80, p0[1] + 44]} tex="u-x" color={RED} op={shortD} size={44} halo={false} />
      <R y={610} x={80} tex="(u+x)^2+h^2=u^2+2ux+x^2+h^2" start={l(2, 0.1)} end={l(2, 0.62) + 10} size={48} />
      <R y={610} x={80} tex="(u+x)^2+h^2=u^2\cancel{+2ux}+x^2+h^2" start={l(2, 0.62)} size={48} />
      <R y={690} x={80} tex="(u-x)^2+h^2=u^2-2ux+x^2+h^2" start={l(2, 0.3)} end={l(2, 0.7) + 10} size={48} />
      <R y={690} x={80} tex="(u-x)^2+h^2=u^2\cancel{-2ux}+x^2+h^2" start={l(2, 0.7)} size={48} />
      <R y={770} x={80} tex="\text{sum}=2u^2+2x^2+2h^2" start={l(3, 0.4)} end={l(4, 0.4)} size={48} />
      <R y={150} x={1060} tex="x^2+h^2=v^2" start={l(4, 0.3)} size={60} color={OK} />
      <R y={770} x={80} tex="\text{sum}=2u^2+2v^2" start={l(4, 0.55)} size={52} color={C.violet} />
      <div style={{ opacity: cancel * 0 }} />
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <ParFig nums={1} diag={1} arrow={0} q={1} ghost={0} />
      <R y={100} tex="6^2+BC^2=2\cdot 8^2+2\cdot 10^2" start={l(0, 0.1)} size={50} />
      <R y={185} tex="=128+200=328" start={l(0, 0.6)} size={52} />
      <R y={290} tex="BC^2=328-36=292" start={l(1, 0.3)} size={52} />
      <R y={385} tex="292=4\cdot 73" start={l(2, 0.1)} size={52} />
      <R y={475} tex="BC=2\sqrt{73}\;\checkmark" start={l(2, 0.5)} size={58} color={OK} />
      <AnsChip x={PX + 500} y={450} start={l(2, 0.75)} chime={l(2, 0.95)} tex="D" />
      <Pill x={PX + 10} y={610} start={l(3, 0.15)} color={GREEN}>Right angle? → flip + Pythagoras</Pill>
      <Pill x={PX + 10} y={715} start={l(3, 0.55)} color={C.violet}>No right angle? → parallelogram rule</Pill>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number) => [l(i, 0.05), i === 5 ? NEVER : l(i + 1, 0)] as const;
  const sm = (i: number): { start: number; end: number } => ({ start: w(i)[0], end: w(i)[1] });
  const tri2 = ease(f, l(1, 0.1), 12) * (1 - ease(f, l(2, 0), 12));
  const tri3 = ease(f, l(2, 0.1), 12) * (1 - ease(f, l(3, 0), 12));
  return (
    <>
      <Stage>
        <Tri medOp={0.5} />
        <Outline pts={[G, B, Cc]} w={13} op={tri2} />
        <Outline pts={[G, A, E]} color={RED} w={13} op={tri3} />
        <RightMark at={G} to1={A} to2={E} size={34} op={tri3} />
        <Dot p={G} />
      </Stage>
      <Letters abc={1} def={tri3} g={1 - tri3} />
      <Lbl p={on(G, B, 0.5, -40)} tex="8" size={52} color={VI} op={tri2} />
      <Lbl p={on(G, Cc, 0.5, 44)} tex="10" size={52} color={BL} op={tri2} />
      <Lbl p={QPOS} tex="?" size={64} color={GREEN} op={tri2} halo={false} />
      <Lbl p={on(G, A, 0.5, -44)} tex="6" size={52} color={AM} op={tri3} />
      <Lbl p={on(G, E, 0.5, -40)} tex="4" size={52} color={VI} op={tri3} />
      {/* E */}
      <Box x={PX - 20} y={90} start={w(0)[0]} end={l(2, 0)} color={RED}><Tex tex="E:\;3\sqrt{73}" size={56} /></Box>
      <R y={230} tex="2\cdot 12^2+2\cdot 15^2-9^2=657" {...sm(0)} end={l(2, 0)} size={48} />
      <R y={330} tex="\sqrt{657}=3\sqrt{73}" start={l(0, 0.6)} end={l(2, 0)} size={52} />
      <Note x={PX} y={415} start={l(0, 0.4)} end={l(2, 0)} color={RED} size={44} w={760}>full medians, not two-thirds</Note>
      <R y={500} tex="BC<8+10=18" start={l(1, 0.15)} end={l(2, 0)} size={52} />
      <R y={610} tex="3\sqrt{73}\approx 25.6" x={1190} start={l(1, 0.55)} end={l(1, 0.7)} size={52} color={RED} />
      <R y={610} tex="\cancel{3\sqrt{73}\approx 25.6}" x={1190} start={l(1, 0.7)} end={l(2, 0)} size={52} color={RED} />
      {/* A */}
      <Box x={PX - 20} y={90} start={l(2, 0.05)} end={l(3, 0)} color={RED}><Tex tex="A:\;4\sqrt{13}" size={56} /></Box>
      <R y={225} tex="AE=\sqrt{36+16}" start={l(2, 0.3)} end={l(3, 0)} size={52} />
      <R y={315} tex="=\sqrt{52}=2\sqrt{13}" start={l(2, 0.45)} end={l(3, 0)} size={52} />
      <R y={430} tex="AC=4\sqrt{13}\ne BC" start={l(2, 0.65)} end={l(3, 0)} size={52} color={RED} />
      {/* C */}
      <Box x={PX - 20} y={90} start={l(3, 0.05)} end={l(4, 0)} color={RED}><Tex tex="C:\;2\sqrt{57}" size={56} /></Box>
      <R y={230} tex="328-\textcolor{#ef4343}{10^2}=228" start={l(3, 0.3)} end={l(4, 0)} size={52} />
      <R y={340} tex="\sqrt{228}=2\sqrt{57}" start={l(3, 0.4)} end={l(4, 0)} size={52} />
      <Note x={PX} y={450} start={l(3, 0.6)} end={l(4, 0)} color={RED} size={44} w={760}>should be 6², the diagonal</Note>
      {/* B */}
      <Box x={PX - 20} y={90} start={l(4, 0.05)} end={l(5, 0)} color={RED}><Tex tex="B:\;\sqrt{219}" size={56} /></Box>
      <R y={230} tex="657\div 3=219" start={l(4, 0.3)} end={l(5, 0)} size={52} />
      <R y={340} tex="\sqrt{219}" start={l(4, 0.6)} end={l(5, 0)} size={52} />
      {/* the 4/9 */}
      <R y={85} tex="\left(\dfrac23\right)^2=\dfrac49" start={l(5, 0.1)} size={56} />
      <R y={285} tex="\dfrac49\cdot 657=292\;\checkmark" start={l(5, 0.45)} size={56} color={OK} />
      <R y={470} tex="\dfrac13" x={1190} start={l(5, 0.2)} end={l(5, 0.55)} size={64} color={RED} />
      <R y={470} tex="\cancel{\dfrac13}" x={1190} start={l(5, 0.55)} size={64} color={RED} />
    </>
  );
};

// ---------- variant: medians 18, 15, 15 (B (0,0), C (16,0), A (8,18)) ----------
const VS = (x: number, y: number): V => [300 + 28 * x, 640 - 28 * y];
const vA = VS(8, 18), vB = VS(0, 0), vC = VS(16, 0), vG = VS(8, 6), vD = VS(8, 0), vP = VS(8, -6), vE = VS(12, 9), vF = VS(4, 9);

const VFig: React.FC<{ chips?: number; g?: number; turn?: number; p?: number; outline?: number; ticks?: number; mark?: number; labels?: [number, number, number, number, number] }> = ({ chips = 1, g = 0, turn = 0, p = 0, outline = 0, ticks = 0, mark = 0, labels = [0, 0, 0, 0, 0] }) => {
  const mv = [vG, vD, vC].map((q) => rotAbout(q, vD, turn));
  return (
    <>
      <Stage>
        <Fill pts={[vA, vB, vC]} color="rgba(60,131,246,0.07)" />
        <Fill pts={mv} color="rgba(236,72,153,0.32)" op={turn > 0 ? 1 : 0} />
        <Outline pts={[vA, vB, vC]} w={8} />
        <Seg a={vA} b={vD} color={AM} w={9} />
        <Seg a={vB} b={vE} color={VI} w={9} />
        <Seg a={vC} b={vF} color={BL} w={9} />
        <Outline pts={[vG, vB, vP]} w={12} op={outline} />
        <Ticks a={vG} b={vB} n={2} op={ticks} color={GREEN} />
        <Ticks a={vB} b={vP} n={2} op={ticks} color={GREEN} />
        <RightMark at={vD} to1={vB} to2={vG} op={mark} size={34} />
        <Dot p={vG} op={g} /><Dot p={vD} op={g} /><Dot p={vP} op={p} />
      </Stage>
      <Lbl p={[vA[0], vA[1] - 40]} tex="A" halo={false} />
      <Lbl p={[vB[0] - 40, vB[1] + 14]} tex="B" halo={false} />
      <Lbl p={[vC[0] + 42, vC[1] + 14]} tex="C" halo={false} />
      <Lbl p={[vD[0] + 34, vD[1] + 34]} tex="D" op={g} halo={false} />
      <Lbl p={[vG[0] - 58, vG[1]]} tex="G" op={g} halo={false} />
      <Lbl p={[vP[0] + 40, vP[1] + 10]} tex="P" op={p} halo={false} />
      <MedChip p={[vA[0] - 170, vA[1] + 40]} tex="AD=18" color={AM} op={chips} />
      <MedChip p={[vB[0] - 110, vB[1] - 130]} tex="BE=15" color={VI} op={chips} />
      <MedChip p={[vC[0] + 110, vC[1] - 130]} tex="CF=15" color={BL} op={chips} />
      <Lbl p={on(vG, vA, 0.5, 44)} tex="12" size={52} color={AM} op={labels[0]} />
      <Lbl p={on(vG, vD, 0.5, 40)} tex="6" size={52} color={AM} op={labels[1]} />
      <Lbl p={on(vG, vB, 0.75, -40)} tex="10" size={52} color={VI} op={labels[2]} />
      <Lbl p={on(vG, vC, 0.75, 44)} tex="10" size={52} color={BL} op={labels[2]} />
      <Lbl p={on(vD, vP, 0.5, -40)} tex="6" size={52} color={AM} op={labels[3]} />
      <Lbl p={on(vB, vP, 0.5, -44)} tex="10" size={52} color={BL} op={labels[3]} />
      <Lbl p={on(vG, vP, 0.82, 56)} tex="12" size={52} color={AM} op={labels[4]} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  void f;
  return (
    <>
      <VFig chips={1} />
      <QCard y={120} text="Medians from A, B, C: 18, 15, 15. BC = ?" />
      <Note x={PX} y={330} start={l(1, 0.3)} color={C.muted} size={44} w={760}>same trick, new numbers</Note>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig chips={1} />
    <QCard y={120} text="Medians from A, B, C: 18, 15, 15. BC = ?" />
    <Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = ease(f, l(0, 0.1), 12);
  const turn = ease(f, l(2, 0.1), 60) * Math.PI;
  const hl = ease(f, l(2, 0.1), 12);
  return (
    <>
      <VFig chips={1} g={g} turn={turn} p={ease(f, l(2, 0.45), 10)}
        outline={ease(f, l(2, 0.55), 14)} ticks={ease(f, l(3, 0.15), 10)} mark={ease(f, l(3, 0.5), 10)}
        labels={[ease(f, l(0, 0.35), 10), ease(f, l(0, 0.8), 10), ease(f, l(1, 0.5), 10), ease(f, l(2, 0.5), 10) * hl, ease(f, l(2, 0.75), 10)]} />
      <R y={95} tex="GA=\dfrac23\cdot 18=12" start={l(0, 0.1)} size={50} />
      <R y={235} tex="GD=18-12=6" start={l(0, 0.6)} size={50} />
      <R y={335} tex="GB=GC=\dfrac23\cdot 15=10" start={l(1, 0.1)} size={50} />
      <R y={480} tex="GP=6+6=12" start={l(2, 0.5)} end={l(3, 0)} size={52} />
      <R y={580} tex="10,\;10,\;12" start={l(2, 0.7)} end={l(3, 0)} size={56} />
      <R y={480} tex="BD^2=10^2-6^2=64" start={l(4, 0.1)} size={50} />
      <R y={565} tex="BD=8" start={l(4, 0.35)} size={54} />
      <R y={650} tex="BC=2\cdot 8=16" start={l(4, 0.6)} size={56} />
      <AnsChip x={PX + 280} y={740} start={l(4, 0.78)} chime={l(4, 0.93)} tex="BC=16" />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const two = ease(f, l(0, 0.1), 12);
  const gbp = ease(f, l(0, 0.55), 14);
  return (
    <>
      <Stage>
        <Tri medOp={0.55} />
        <Fill pts={[P, D, B]} color="rgba(236,72,153,0.30)" />
        <Fill pts={[G, D, Cc]} color="rgba(236,72,153,0.14)" />
        <Outline pts={[G, B, P]} w={13} op={gbp} />
        <Seg a={G} b={A} color={RED} w={14} op={two} />
        <Seg a={G} b={D} color={OK} w={14} op={two} />
        <Dot p={G} /><Dot p={D} /><Dot p={P} />
      </Stage>
      <Letters abc={1} def={1} g={1} p={1} />
      <Lbl p={[G[0] - 130, G[1] - 120]} tex="2:1" size={64} color={RED} op={two} />
      <Pill x={PX + 10} y={250} start={l(1, 0.15)} color={GREEN}>Right angle? → flip + Pythagoras</Pill>
      <Pill x={PX + 10} y={370} start={l(1, 0.55)} color={C.violet}>No right angle? → parallelogram rule</Pill>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-center': Center,
  'sol1-lengths': Lengths,
  'sol1-flip': Flip,
  'sol1-right': Right,
  'sol2-shape': Shape,
  'sol2-why': Why,
  'sol2-use': Use,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sail with three thick coloured medians (9, 12, 15) and a green "?" under BC. No point letters, no flipped piece, no answer.
export const Thumb: React.FC = () => {
  const s = (p: V): V => [40 + 33 * p[0], 330 - 33 * p[1]];
  const a = s(gA), b = s(gB), c = s(gC), d = s(gD), e = s(gE), f = s(gF);
  const lab = (p: V, t: string, col: string) => (
    <text x={p[0]} y={p[1]} fontFamily={NUNITO} fontWeight={900} fontSize={68} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={12}>{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['No', <span key="s" style={{ color: C.red }}>Sides</span>, 'Given!']}>
      <svg viewBox="0 0 640 460" style={{ width: '100%', height: '100%' }}>
        <polygon points={poly(a, b, c)} fill="rgba(60,131,246,0.08)" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <line x1={a[0]} y1={a[1]} x2={d[0]} y2={d[1]} stroke={AM} strokeWidth={14} strokeLinecap="round" />
        <line x1={b[0]} y1={b[1]} x2={e[0]} y2={e[1]} stroke={VI} strokeWidth={14} strokeLinecap="round" />
        <line x1={c[0]} y1={c[1]} x2={f[0]} y2={f[1]} stroke={BL} strokeWidth={14} strokeLinecap="round" />
        {lab(on(a, d, 0.22, -52), '9', AM)}
        {lab(on(b, e, 0.3, 50), '12', VI)}
        {lab(on(c, f, 0.3, -50), '15', BL)}
        {lab([(b[0] + c[0]) / 2, b[1] + 56], '?', GREEN)}
      </svg>
    </ThumbFrame>
  );
};
