import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-pentagon-star-area';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- exact geometry (px, y down) ----------
const RAD = Math.PI / 180;
const inter = (p: Pt, q: Pt, r: Pt, s: Pt): Pt => {
  const d1x = q[0] - p[0];
  const d1y = q[1] - p[1];
  const d2x = s[0] - r[0];
  const d2y = s[1] - r[1];
  const t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / (d1x * d2y - d1y * d2x);
  return [p[0] + t * d1x, p[1] + t * d1y];
};
/** Regular pentagon A..E clockwise (A at angle `rot` from the top) and its diagonal crossings. */
const geo = (cx: number, cy: number, R: number, rot = 0) => {
  const v = (k: number): Pt => [cx + R * Math.sin((rot + 72 * k) * RAD), cy - R * Math.cos((rot + 72 * k) * RAD)];
  const [A, B, Cc, D, E] = [0, 1, 2, 3, 4].map(v);
  return {
    A, B, C: Cc, D, E,
    P: inter(A, Cc, B, E),
    Q: inter(A, D, B, E),
    R: inter(A, Cc, B, D),
    S: inter(B, D, Cc, E),
    T: inter(A, D, Cc, E),
  };
};
type G = ReturnType<typeof geo>;
const g0 = geo(560, 465, 330);
const { A, B, C: Cc, D, E, P, Q, R, S, T } = g0;
const DIAGS = (g: G): [Pt, Pt][] => [[g.A, g.C], [g.A, g.D], [g.B, g.D], [g.B, g.E], [g.C, g.E]];
const mid = (g: G): Pt[] => [g.P, g.R, g.S, g.T, g.Q];
const tips = (g: G): Pt[][] => [[g.A, g.P, g.Q], [g.B, g.R, g.P], [g.C, g.S, g.R], [g.D, g.T, g.S], [g.E, g.Q, g.T]];
const notches = (g: G): Pt[][] => [[g.A, g.B, g.P], [g.B, g.C, g.R], [g.C, g.D, g.S], [g.D, g.E, g.T], [g.E, g.A, g.Q]];
const outline = (g: G): Pt[] => [g.A, g.B, g.C, g.D, g.E];

const GREEN = C.primary;
const RED = C.red;
const VIO = C.violet;
const GREY = '#9aa1b2';
const NAVY = '#1e2a5a';
const PHI = (1 + Math.sqrt(5)) / 2;

// ---------- drawing helpers (px, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

const Fill: React.FC<{ pts: Pt[]; color: string; o?: number }> = ({ pts, color, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;

const Edge: React.FC<{ pts: Pt[]; color: string; w?: number; o?: number; dash?: string }> = ({ pts, color, w = 9, o = 1, dash }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" opacity={o} strokeDasharray={dash} />;

/** Equal-length tick marks across the middle of pq. */
const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o?: number }> = ({ p, q, n, color, o = 1 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 16;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 18} y1={cy + ux * 18} x2={cx + uy * 18} y2={cy - ux * 18} />;
      })}
    </g>
  );
};

/** Angle arc at v from direction a0 to a1 (degrees, screen coords: 0 = right, 90 = down). */
const Arc: React.FC<{ v: Pt; a0: number; a1: number; r: number; color: string; label?: string; lr?: number; o?: number; size?: number }> = ({ v, a0, a1, r, color, label, lr, o = 1, size = 48 }) => {
  if (o <= 0) return null;
  const pt = (a: number, rr: number): Pt => [v[0] + rr * Math.cos(a * RAD), v[1] + rr * Math.sin(a * RAD)];
  const s = pt(a0, r);
  const e = pt(a1, r);
  const m = pt((a0 + a1) / 2, lr ?? r + 48);
  return (
    <g opacity={o}>
      <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 1 ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
      {label && <Lbl p={m} text={label} color={color} size={size} />}
    </g>
  );
};

/** Pentagon figure: card-white pentagon, five self-drawing diagonals, optional fills (`under`) and overlays (`over`). */
const Fig: React.FC<{ g?: G; diag?: number | number[]; draw?: number; letters?: number; under?: React.ReactNode; over?: React.ReactNode; diagColor?: string; diagW?: number; diagO?: number }> = ({
  g = g0, diag = 1, draw = 1, letters = 0, under, over, diagColor = C.ink, diagW = 6, diagO = 1,
}) => {
  const dg = DIAGS(g);
  const pr = (i: number) => (Array.isArray(diag) ? diag[i] : Math.max(0, Math.min(1, diag * 5 - i)));
  return (
    <>
      <Poly pts={outline(g)} color={C.ink} width={8} fill={C.card} fillOpacity={1} progress={draw} />
      {under}
      {dg.map(([a, b], i) => (
        <Seg key={i} a={a} b={b} color={diagColor} w={diagW} o={diagO} p={pr(i)} />
      ))}
      {over}
      <Lbl p={[g.A[0] + 72, g.A[1] + 2]} text="A" o={letters} />
      <Lbl p={[g.B[0] + 44, g.B[1] - 22]} text="B" o={letters} />
      <Lbl p={[g.C[0] + 44, g.C[1] + 30]} text="C" o={letters} />
      <Lbl p={[g.D[0] - 44, g.D[1] + 30]} text="D" o={letters} />
      <Lbl p={[g.E[0] - 44, g.E[1] - 22]} text="E" o={letters} />
    </>
  );
};

// ---------- panel helpers ----------
const PX = 1040;
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={Math.max(size, 48)} color={color} />
    </div>
  );
};

const Note: React.FC<{ y: number; start: number; out?: number; color?: string; size?: number; w?: number; x?: number; children: React.ReactNode }> = ({ y, start, out, color = VIO, size = 44, w = 840, x = PX, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: o }}>
      {children}
    </Text>
  );
};

/** Fades `children` in at `start`, out at `out`. */
const Vis: React.FC<{ start: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <g opacity={o}>{children}</g>;
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

// ---------- the BE bar (right panel): B on the right, E on the left, side AB = 494 px = 1 ----------
const UNIT = 494;
const BX = 1840;
const bx = (u: number) => BX - u * UNIT;
type BarSeg = { u0: number; u1: number; color: string; label: string; o: number; lift?: number; tex?: boolean };
const BEBar: React.FC<{ y: number; segs: BarSeg[]; marks?: { q?: number; p?: number }; o?: number }> = ({ y, segs, marks = {}, o = 1 }) => {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <line x1={bx(PHI)} y1={y} x2={bx(0)} y2={y} stroke={C.line} strokeWidth={16} strokeLinecap="round" />
      {segs.map((s, i) =>
        s.o <= 0 ? null : (
          <g key={i} opacity={s.o}>
            <line x1={bx(s.u0)} y1={y} x2={bx(s.u1)} y2={y} stroke={s.color} strokeWidth={16} strokeLinecap="round" />
            <path d={`M ${bx(s.u0)} ${y - 30 - (s.lift ?? 0)} V ${y - 40 - (s.lift ?? 0)} H ${bx(s.u1)} V ${y - 30 - (s.lift ?? 0)}`} fill="none" stroke={s.color} strokeWidth={5} />
            <foreignObject x={(bx(s.u0) + bx(s.u1)) / 2 - 150} y={y - 46 - 130 - (s.lift ?? 0)} width={300} height={130}>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', height: 130, whiteSpace: 'nowrap' }}>
                <Tex tex={s.label} size={50} color={s.color} />
              </div>
            </foreignObject>
          </g>
        ),
      )}
      {[
        ['B', 0, 1],
        ['E', PHI, 1],
        ['Q', 1, marks.q ?? 0],
        ['P', 1 / PHI, marks.p ?? 0],
      ].map(([t, u, mo]) => (
        <g key={t as string}>
          <circle cx={bx(u as number)} cy={y} r={11} fill={C.ink} opacity={mo as number} />
          <Lbl p={[bx(u as number), y + 46]} text={t as string} o={mo as number} size={48} />
        </g>
      ))}
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const midO = ease(f, at(scene, 0, 0.3), 10) * 0.55;
  const tipsO = tips(g0).map((_, i) => ease(f, at(scene, 1, 0.08) + i * 5, 8) * 0.5);
  return (
    <>
      <Stage>
        <Fig
          under={
            <>
              <Fill pts={mid(g0)} color={RED} o={midO} />
              {tips(g0).map((t, i) => <Fill key={i} pts={t} color={GREEN} o={tipsO[i]} />)}
            </>
          }
        />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 290, display: 'flex', alignItems: 'center', gap: 24, background: C.card, borderRadius: 28, padding: '20px 34px', height: 150, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        <span style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>A</span>
        <Tex tex={'\\dfrac{7-3\\sqrt5}{2}'} size={60} />
        <svg width={64} height={64} viewBox="-32 -32 64 64"><XMark at={[0, 0]} size={44} opacity={ease(f, at(scene, 0, 0.45), 8)} /></svg>
      </div>
      <Text x={PX} y={470} w={840} size={44} weight={800} color={RED} style={fadeUp(f, at(scene, 0, 0.55))}>
        only the middle pentagon
      </Text>
      <Text x={PX} y={570} w={840} size={44} weight={800} color={GREEN} style={fadeUp(f, at(scene, 1, 0.4))}>
        the five points count too, and they add up to more than the middle
      </Text>
    </>
  );
};

const CHOICES = ['\\dfrac{7-3\\sqrt5}{2}', '\\sqrt5-2', '\\dfrac{3-\\sqrt5}{2}', '2\\sqrt5-4', '\\dfrac{\\sqrt5-1}{2}'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const diag = ease(f, at(scene, 2, 0.1), 60);
  const star = ease(f, at(scene, 3, 0.45), 14);
  const glow = ease(f, at(scene, 4, 0.55), 12);
  return (
    <>
      <Stage>
        <Fig
          diag={diag}
          draw={ease(f, 8, 28)}
          under={
            <>
              <Fill pts={mid(g0)} color={GREEN} o={0.3 * star} />
              {tips(g0).map((t, i) => <Fill key={i} pts={t} color={GREEN} o={0.3 * star} />)}
            </>
          }
        />
      </Stage>
      <Pill x={60} y={560} color={VIO} style={{ ...fadeUp(f, at(scene, 1, 0.7)), fontSize: 44 }}>Area = 1</Pill>
      <div style={{ position: 'absolute', left: PX - 40, top: 104, width: 900, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 40, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.15)) }}>
        A regular pentagon has area <b>1</b>. Its five diagonals are drawn and form a five-pointed star, made of the small pentagon in the middle and the five triangles at its points. What is the area of the star?
      </div>
      {CHOICES.map((c, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const s = fadeUp(f, at(scene, 3, 0.55) + i * 6, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: PX - 40 + col * 306, top: 440 + row * 170, width: 288, height: 150, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', background: C.card, borderRadius: 24, whiteSpace: 'nowrap', border: `6px solid ${glow > 0 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...s }}>
            <span style={{ fontSize: 36, fontWeight: 900, color: C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
          </div>
        );
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const keep = ease(f, at(scene, 1, 0.1), 12);
  const flash = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.8)) * 0.35;
  const nA = notches(g0);
  return (
    <>
      <Stage>
        <Fig
          under={
            <>
              <Fill pts={mid(g0)} color={GREEN} o={0.45 * keep} />
              {tips(g0).map((t, i) => <Fill key={i} pts={t} color={GREEN} o={0.45 * keep} />)}
              {nA.map((t, i) => <Fill key={i} pts={t} color={GREY} o={0.4 * keep + flash} />)}
            </>
          }
          over={
            <>
              <Seg a={[900, 262]} b={[700, 290]} color={C.muted} w={5} o={ease(f, at(scene, 1, 0.6), 10)} />
              <Lbl p={[905, 225]} text="leave out" size={46} color={C.muted} o={ease(f, at(scene, 1, 0.6), 10)} />
            </>
          }
        />
      </Stage>
      <Pill x={60} y={560} color={VIO} style={{ ...fadeUp(f, 4), fontSize: 44 }}>whole = 1</Pill>
      <Note y={180} start={at(scene, 1, 0.1)} color={GREEN} size={52}>the star keeps: the middle + the 5 points</Note>
      <Note y={340} start={at(scene, 1, 0.5)} color={C.muted} size={52}>and leaves out: the 5 notches</Note>
    </>
  );
};

const makePause = (prompt: string, body: (f: number) => React.ReactNode, note?: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {body(f)}
      <Text x={1440} y={110} w={820} size={44} align="center" style={fadeUp(f, 6)}>{prompt}</Text>
      {note && <Text x={1440} y={740} w={820} size={40} align="center" color={C.muted} style={fadeUp(f, 10)}>{note}</Text>}
      <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
    </>
  );
};

const GoldenAngles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = ease(f, at(scene, 0, 0.35), 10);
  const l2 = ease(f, at(scene, 1, 0.1), 12);
  const l3 = ease(f, at(scene, 2, 0.1), 12);
  return (
    <>
      <Stage>
        <Fig
          letters={1}
          diag={[0, 0, 0, 0, 0]}
          under={<Fill pts={[A, B, E]} color={VIO} o={0.22 * l2 * (1 - l3)} />}
          over={
            <>
              <Arc v={A} a0={36} a1={144} r={70} color={C.ink} o={l1 * (1 - l3)} />
              <Lbl p={[560, 262]} text="108°" o={l1 * (1 - l3)} />
              <Seg a={B} b={E} color={C.ink} w={7} p={l2} />
              <Ticks p={A} q={B} n={2} color={VIO} o={l2} />
              <Ticks p={A} q={E} n={2} color={VIO} o={l2} />
              <Arc v={B} a0={180} a1={216} r={95} color={GREEN} label="36°" lr={150} o={l2} />
              <Arc v={E} a0={324} a1={360} r={95} color={GREEN} label="36°" lr={150} o={l2} />
              <Seg a={A} b={Cc} color={C.ink} w={6} p={l3} />
              <Seg a={A} b={D} color={C.ink} w={6} p={l3} />
              <Arc v={A} a0={36} a1={72} r={90} color={GREEN} o={l3} />
              <Arc v={A} a0={72} a1={108} r={90} color={GREEN} o={l3} />
              <Arc v={A} a0={108} a1={144} r={90} color={GREEN} o={l3} />
              <Lbl p={[655, 262]} text="36°" color={GREEN} size={42} o={l3} />
              <Lbl p={[560, 322]} text="36°" color={GREEN} size={42} o={l3} />
              <Lbl p={[465, 262]} text="36°" color={GREEN} size={42} o={l3} />
            </>
          }
        />
      </Stage>
      <Eq y={200} start={at(scene, 0, 0.35)} tex={'\\text{each corner} = 108^\\circ'} />
      <Eq y={330} start={at(scene, 1, 0.3)} size={50} tex={'\\text{base angle} = \\dfrac{180^\\circ - 108^\\circ}{2} = 36^\\circ'} />
      <Eq y={520} start={at(scene, 2, 0.25)} size={58} tex={'108^\\circ = 36^\\circ + 36^\\circ + 36^\\circ'} />
    </>
  );
};

const GoldenRatio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const triABQ = L(1, 0.05);
  const eq3 = L(2, 0.3);
  const triABP = L(3, 0.05);
  const l8 = L(7, 0.15);
  // BE bar
  const lab = (a: string, b: string) => (f >= at(scene, 7, 0) ? b : a);
  const segs: BarSeg[] = [
    { u0: 0, u1: PHI, color: C.ink, label: 'd', o: 0, lift: f < at(scene, 2, 0) ? 0 : 175 },
    { u0: 0, u1: 1, color: VIO, label: '1', o: L(2, 0.3) * (1 - L(6, 0.0)) },
    { u0: 0, u1: 1 / PHI, color: GREEN, label: lab('\\dfrac1d', '\\dfrac1\\varphi'), o: L(4, 0.5) * (1 - L(5, 0.0)), lift: 75 },
    { u0: 1, u1: PHI, color: GREEN, label: lab('\\dfrac1d', '\\dfrac1\\varphi'), o: L(4, 0.6) * (1 - L(7, 0.1)) },
    { u0: 1 / PHI, u1: 1, color: RED, label: l8 > 0 && f < at(scene, 8, 0.1) ? '1-\\dfrac1\\varphi' : '\\dfrac1{\\varphi^2}', o: l8 * (1 - L(8, 0.9)) },
  ];
  const final = L(8, 0.8);
  const fin: BarSeg[] = [
    { u0: 0, u1: 1 / PHI, color: GREEN, label: '\\dfrac1\\varphi', o: final },
    { u0: 1 / PHI, u1: 1, color: RED, label: '\\dfrac1{\\varphi^2}', o: final },
    { u0: 1, u1: PHI, color: GREEN, label: '\\dfrac1\\varphi', o: final },
  ];
  // the d segment stays as a bracket until line 6
  segs[0].o = L(0, 0.55) * (1 - L(2, 0.3)) + L(5, 0.1) * (1 - L(6, 0.0));
  segs[0].o = Math.min(1, segs[0].o);
  return (
    <>
      <Stage>
        <Fig
          letters={1}
          diag={1}
          diagColor={C.muted}
          diagW={5}
          under={
            <>
              <Fill pts={[A, B, Q]} color={VIO} o={0.26 * triABQ * (1 - triABP)} />
              <Fill pts={[A, B, P]} color={GREEN} o={0.4 * triABP} />
              <Edge pts={[A, B, E]} color={VIO} w={7} dash="14 10" o={triABP * (1 - L(5, 0.0))} />
            </>
          }
          over={
            <>
              <Seg a={B} b={E} color={C.ink} w={11} />
              <Seg a={A} b={B} color={C.ink} w={11} />
              <Arc v={B} a0={180} a1={216} r={95} color={GREEN} label="36°" lr={150} o={triABQ} />
              <Arc v={A} a0={36} a1={108} r={95} color={VIO} label="72°" lr={125} o={triABQ * (1 - triABP)} />
              <Arc v={Q} a0={288} a1={360} r={50} color={VIO} label="72°" lr={78} o={L(1, 0.75)} />
              <Ticks p={B} q={Q} n={2} color={VIO} o={eq3 * (1 - L(5, 0.0))} />
              <Ticks p={A} q={B} n={2} color={VIO} o={eq3 * (1 - L(5, 0.0))} />
              <Arc v={A} a0={36} a1={72} r={95} color={GREEN} o={triABP} />
              <Lbl p={[665, 255]} text="36°" color={GREEN} size={44} o={triABP} />
              <Lbl p={[Q[0], Q[1] + 44]} text="Q" size={46} o={triABQ} />
              <Lbl p={[P[0] + 6, P[1] + 44]} text="P" size={46} o={triABP} />
              <Lbl p={[760, 215]} text="1" color={C.ink} size={56} o={L(0, 0.25)} />
            </>
          }
        />
      </Stage>
      <Eq y={115} start={at(scene, 0, 0.25)} x={PX} size={56} tex={'AB = 1'} />
      <Eq y={115} start={at(scene, 0, 0.5)} x={PX + 300} size={56} tex={'BE = d'} />
      <Eq y={215} start={at(scene, 1, 0.5)} size={46} tex={'\\angle Q = 180^\\circ - 36^\\circ - 72^\\circ = 72^\\circ'} out={at(scene, 3, 0)} />
      <Eq y={305} start={at(scene, 2, 0.35)} size={52} tex={'BQ = BA = 1'} out={at(scene, 4, 0)} x={PX} />
      <Note y={215} start={at(scene, 3, 0.45)} out={at(scene, 4, 0.0)} size={46}>{'ABP is a small copy of ear ABE'}</Note>
      <Eq y={210} start={at(scene, 4, 0.1)} size={50} tex={'\\dfrac{BP}{AB} = \\dfrac{AB}{BE}'} out={at(scene, 5, 0.0)} />
      <Eq y={350} start={at(scene, 4, 0.5)} size={54} tex={'BP = \\dfrac1d'} out={at(scene, 5, 0.0)} />
      <Eq y={210} start={at(scene, 5, 0.15)} size={54} tex={'BE = BQ + QE'} out={at(scene, 6, 0.0)} />
      <Eq y={310} start={at(scene, 5, 0.5)} size={58} tex={'d = 1 + \\dfrac1d'} out={at(scene, 6, 0.05)} />
      <Eq y={210} start={at(scene, 6, 0.05)} size={54} tex={'d^2 = d + 1'} out={at(scene, 7, 0.0)} />
      <Eq y={310} start={at(scene, 6, 0.4)} size={52} tex={'d = \\dfrac{1+\\sqrt5}{2} = \\varphi \\approx 1.618'} out={at(scene, 7, 0.0)} />
      <Pill x={PX} y={455} color={VIO} style={{ ...fadeUp(f, at(scene, 6, 0.75)), fontSize: 44, opacity: (fadeUp(f, at(scene, 6, 0.75)).opacity as number) * (1 - ease(f, at(scene, 7, 0), 10)) }}>
        φ, the golden ratio
      </Pill>
      <Eq y={210} start={at(scene, 7, 0.2)} size={54} tex={'PQ = 1 - \\dfrac1\\varphi'} out={at(scene, 8, 0.0)} />
      <Eq y={210} start={at(scene, 8, 0.1)} size={52} tex={'\\varphi^2 = \\varphi + 1'} />
      <Eq y={330} start={at(scene, 8, 0.35)} size={52} tex={'1-\\dfrac1\\varphi = \\dfrac1{\\varphi^2}'} />
      <Stage>
        <BEBar y={760} segs={[...segs, ...fin]} marks={{ q: L(1, 0.05), p: L(3, 0.05) }} />
      </Stage>
    </>
  );
};

const SolMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m2 = ease(f, at(scene, 1, 0.15), 12);
  const fillM = ease(f, at(scene, 3, 0.4), 12);
  const l5 = ease(f, at(scene, 4, 0.1), 12);
  const bigPent = outline(g0);
  return (
    <>
      <Stage>
        <Fig
          letters={0}
          under={
            <>
              <Fill pts={bigPent} color={GREY} o={0.2 * l5} />
              <Fill pts={mid(g0)} color={l5 > 0.5 ? RED : GREEN} o={0.5 * fillM} />
            </>
          }
          over={
            <>
              <Edge pts={mid(g0)} color={GREEN} w={11} o={m2} />
              <Lbl p={[560, 420]} text="1/φ²" color={GREEN} size={52} o={m2} />
              <Lbl p={[760, 190]} text="1" size={56} o={m2} />
              <Seg a={A} b={B} color={C.ink} w={11} o={m2} />
              <Seg a={P} b={Q} color={GREEN} w={13} o={m2} />
            </>
          }
        />
      </Stage>
      <Pill x={PX} y={115} color={VIO} style={{ ...fadeUp(f, at(scene, 0, 0.2)), fontSize: 44 }}>middle + 5 points</Pill>
      <Eq y={195} start={at(scene, 2, 0.1)} size={50} tex={'\\dfrac1{\\varphi^2} = \\dfrac{3-\\sqrt5}{2}'} out={at(scene, 4, 0)} />
      <Note y={335} start={at(scene, 2, 0.6)} size={42} color={C.muted} out={at(scene, 4, 0)}>area × (ratio)²</Note>
      <Eq y={395} start={at(scene, 3, 0.1)} size={44} tex={'\\left(\\dfrac{3-\\sqrt5}{2}\\right)^2 = \\dfrac{14-6\\sqrt5}{4}'} out={at(scene, 4, 0)} />
      <Eq y={565} start={at(scene, 3, 0.5)} size={50} tex={'= \\dfrac{7-3\\sqrt5}{2}'} out={at(scene, 4, 0)} />
      <Pill x={PX} y={200} color={RED} style={{ ...fadeUp(f, at(scene, 4, 0.1)), fontSize: 42 }}>choice A = middle only</Pill>
      <Eq y={310} start={at(scene, 4, 0.5)} size={50} tex={'1-\\dfrac{7-3\\sqrt5}{2} = \\dfrac{3\\sqrt5-5}{2}'} />
    </>
  );
};

const SolPoints: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const hl = L(0, 0.35);
  const alt = L(1, 0.3, 16) * (1 - L(5, 0.0));
  const all = L(5, 0.5);
  const clear = at(scene, 5, 0);
  const share = L(3, 0.2);
  const segs: BarSeg[] = [
    { u0: 1 / PHI, u1: 1, color: GREEN, label: '\\dfrac1{\\varphi^2}', o: L(1, 0.5) * (1 - L(5, 0.0)) },
    { u0: 0, u1: 1 / PHI, color: GREY, label: '\\dfrac1\\varphi', o: L(1, 0.7) * (1 - L(5, 0.0)) },
  ];
  return (
    <>
      <Stage>
        <Fig
          letters={1}
          under={
            <>
              <Fill pts={mid(g0)} color={GREEN} o={0.3} />
              {tips(g0).map((t, i) => <Fill key={i} pts={t} color={GREEN} o={i === 0 ? 0.55 * hl : 0.45 * all} />)}
              <Fill pts={[A, B, P]} color={GREY} o={0.6 * hl} />
            </>
          }
          over={
            <>
              <Seg a={A} b={[560, 363]} color={VIO} w={7} dash="12 10" o={alt} />
              <Seg a={P} b={B} color={GREY} w={14} o={alt} />
              <Seg a={Q} b={P} color={GREEN} w={14} o={alt} />
              <Lbl p={[P[0] + 20, P[1] + 40]} text="P" size={46} o={hl} />
              <Lbl p={[Q[0] - 10, Q[1] + 40]} text="Q" size={46} o={hl} />
            </>
          }
        />
      </Stage>
      <Eq y={110} start={at(scene, 2, 0.2)} size={46} tex={'\\dfrac{[APQ]}{[ABP]} = \\dfrac{PQ}{BP}'} out={clear} />
      <Eq y={245} start={at(scene, 2, 0.6)} size={46} tex={'= \\dfrac{1/\\varphi^2}{1/\\varphi} = \\dfrac1\\varphi'} out={clear} />
      <Pill x={PX} y={385} color={VIO} style={{ ...fadeUp(f, at(scene, 3, 0.2)), fontSize: 42, opacity: (fadeUp(f, at(scene, 3, 0.2)).opacity as number) * (1 - ease(f, clear, 10)) }}>
        point : notch = 1 : φ
      </Pill>
      <div style={{ position: 'absolute', left: PX, top: 485, width: 800, height: 6, opacity: share * (1 - ease(f, clear, 10)) }}>
        <div style={{ position: 'absolute', left: 0, width: 305, height: 52, top: -22, background: GREEN, borderRadius: '14px 0 0 14px', color: '#fff', fontSize: 40, fontWeight: 900, textAlign: 'center', lineHeight: '52px' }}>1</div>
        <div style={{ position: 'absolute', left: 305, width: 495, height: 52, top: -22, background: GREY, borderRadius: '0 14px 14px 0', color: '#fff', fontSize: 40, fontWeight: 900, textAlign: 'center', lineHeight: '52px' }}>φ</div>
      </div>
      <Eq y={540} start={at(scene, 4, 0.1)} size={46} tex={'1+\\varphi = \\varphi^2'} out={clear} />
      <Eq y={625} start={at(scene, 4, 0.5)} size={42} tex={'\\text{points} = \\dfrac1{\\varphi^2} \\text{ of the rest}'} out={clear} />
      <Eq y={120} start={at(scene, 5, 0.1)} size={50} tex={'\\dfrac{3\\sqrt5-5}{2}\\times\\dfrac{3-\\sqrt5}{2}'} />
      <Eq y={272} start={at(scene, 5, 0.4)} size={50} tex={'= \\dfrac{14\\sqrt5-30}{4}'} />
      <Eq y={430} start={at(scene, 5, 0.7)} size={56} color={C.green} tex={'= \\dfrac{7\\sqrt5-15}{2}'} />
      <Stage>
        <BEBar y={770} segs={segs} marks={{ q: 1, p: 1 }} o={hl * (1 - L(3, 0.0))} />
      </Stage>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = ease(f, at(scene, 1, 0.62), 10);
  return (
    <>
      <Stage>
        <Fig
          under={
            <>
              <Fill pts={mid(g0)} color={GREEN} o={0.55} />
              {tips(g0).map((t, i) => <Fill key={i} pts={t} color={GREEN} o={0.55} />)}
            </>
          }
        />
      </Stage>
      <Eq y={125} start={at(scene, 0, 0.3)} size={52} tex={'\\dfrac{7-3\\sqrt5}{2}+\\dfrac{7\\sqrt5-15}{2}'} />
      <Eq y={300} start={at(scene, 0, 0.6)} size={54} tex={'= \\dfrac{4\\sqrt5-8}{2}'} />
      <div style={{ position: 'absolute', left: PX, top: 470, opacity: big, transform: `scale(${0.85 + 0.15 * big})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
        <Tex tex={'2\\sqrt5-4 \\approx 0.47'} size={96} color={C.green} />
      </div>
      <Answer x={1700} y={725} value="D" start={at(scene, 1, 1.0)} chime={CHIME} />
      <Confetti x={1700} y={725} start={at(scene, 1, 1.0)} seed={5} />
    </>
  );
};

/** Altitude foot of p on the line a–b. */
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
};

const SolEars: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const pieces = L(1, 0.15);
  const bd = L(2, 0.2, 20);
  const fb = foot(B, A, Cc);
  const fd = foot(D, A, Cc);
  const l4 = L(3, 0.2);
  const EAR = C.blue;
  return (
    <>
      <Stage>
        <Fig
          letters={1}
          diag={[1, 1, bd, 0, 0]}
          under={
            <>
              <Fill pts={[A, B, Cc]} color={EAR} o={0.35 * pieces} />
              <Fill pts={[A, Cc, D]} color={GREEN} o={0.35 * pieces} />
              <Fill pts={[A, D, E]} color={EAR} o={0.35 * pieces} />
            </>
          }
          over={
            <>
              <Lbl p={[R[0] + 40, R[1] + 8]} text="R" size={50} o={bd > 0.9 ? 1 : 0} />
              <circle cx={R[0]} cy={R[1]} r={11} fill={C.ink} opacity={bd > 0.9 ? 1 : 0} />
              <Seg a={B} b={fb} color={VIO} w={6} dash="12 9" o={l4} />
              <Seg a={D} b={fd} color={VIO} w={6} dash="12 9" o={l4} />
              <Seg a={B} b={R} color={GREEN} w={13} o={l4} />
              <Seg a={R} b={D} color={RED} w={13} o={l4} />
              <Lbl p={[742, 392]} text="1/φ" color={GREEN} size={46} o={l4} />
              <Lbl p={[488, 580]} text="1" color={RED} size={50} o={l4} />
            </>
          }
        />
      </Stage>
      <Pill x={PX} y={115} color={VIO} style={{ ...fadeUp(f, at(scene, 0, 0.2)), fontSize: 44 }}>whole − 5 notches</Pill>
      <Note y={205} start={at(scene, 1, 0.3)} size={44} color={EAR}>ear ABC and ear ADE: the same size</Note>
      <Note y={265} start={at(scene, 1, 0.5)} size={44} color={GREEN}>tall triangle ACD</Note>
      <Eq y={360} start={at(scene, 3, 0.55)} size={46} tex={'\\dfrac{[ACD]}{[ABC]} = \\dfrac{RD}{BR} = \\varphi'} />
      <Note y={500} start={at(scene, 4, 0.5)} size={44} color={GREEN}>{'tall triangle = φ × ear'}</Note>
      <Eq y={590} start={at(scene, 5, 0.2)} size={52} tex={'1 = (2+\\varphi)\\,\\text{ear}'} />
      <Eq y={680} start={at(scene, 5, 0.6)} size={52} color={C.green} tex={'\\text{ear} = \\dfrac{1}{2+\\varphi}'} />
    </>
  );
};

const SolNotches: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const l1 = L(0, 0.2);
  const five = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.85));
  const fadeA = at(scene, 3, 0.0);
  const l5 = L(4, 0.15);
  const segs: BarSeg[] = [
    { u0: 0, u1: PHI, color: C.ink, label: '\\varphi', o: L(0, 0.65) * (1 - L(1, 0.3)), lift: 150 },
    { u0: 0, u1: 1 / PHI, color: GREEN, label: '\\dfrac1\\varphi', o: L(0, 0.45) * (1 - L(1, 0.3)) },
  ];
  return (
    <>
      <Stage>
        <Fig
          letters={1}
          under={
            <>
              <Fill pts={[A, B, E]} color={C.blue} o={0.25 * l1 * (1 - five)} />
              <Fill pts={[A, B, P]} color={GREY} o={0.7 * l1} />
              {notches(g0).slice(1).map((t, i) => <Fill key={i} pts={t} color={GREY} o={0.7 * five} />)}
            </>
          }
          over={<Seg a={B} b={E} color={C.ink} w={9} o={l1 * (1 - five)} />}
        />
      </Stage>
      <Stage>
        <BEBar y={770} segs={segs} marks={{ q: 0, p: 1 }} o={l1 * (1 - L(1, 0.3))} />
      </Stage>
      <div style={{ opacity: 1 - l5 }}>
        <Eq y={110} start={at(scene, 1, 0.1)} size={48} tex={'\\text{notch} = \\dfrac1{\\varphi^2}\\,\\text{ear}'} out={fadeA} />
        <Eq y={240} start={at(scene, 1, 0.55)} size={46} tex={'5\\ \\text{notches} = \\dfrac{5}{\\varphi^2(2+\\varphi)}'} out={fadeA} />
        <Eq y={385} start={at(scene, 2, 0.1)} size={46} tex={'\\varphi^2(2+\\varphi) = (\\varphi+1)(\\varphi+2)'} out={fadeA} />
        <Eq y={465} start={at(scene, 2, 0.4)} size={48} tex={'= 4\\varphi+3 = 5+2\\sqrt5'} out={fadeA} />
        <Eq y={555} start={at(scene, 2, 0.75)} size={48} tex={'\\text{star} = 1-\\dfrac{5}{5+2\\sqrt5}'} out={fadeA} />
        <Eq y={110} start={at(scene, 3, 0.1)} size={48} tex={'\\text{star} = 1-\\dfrac{5}{5+2\\sqrt5}'} />
        <Eq y={250} start={at(scene, 3, 0.25)} size={44} tex={'= \\dfrac{2\\sqrt5}{5+2\\sqrt5}\\cdot\\dfrac{5-2\\sqrt5}{5-2\\sqrt5}'} />
        <Eq y={400} start={at(scene, 3, 0.5)} size={48} tex={'= \\dfrac{10\\sqrt5-20}{5} = 2\\sqrt5-4'} />
        <div style={{ position: 'absolute', left: PX + 700, top: 440, ...fadeUp(f, at(scene, 3, 0.8)) }}>
          <svg width={64} height={64} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={GREEN} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div style={{ opacity: l5 }}>
        <div style={{ position: 'absolute', left: PX - 20, top: 150, width: 430, height: 420, background: C.card, borderRadius: 28, padding: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: `6px solid ${GREEN}` }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: GREEN }}>keep</div>
          <div style={{ fontSize: 40, fontWeight: 700, marginTop: 14 }}>the middle and the 5 points</div>
          <div style={{ fontSize: 36, fontWeight: 700, color: C.muted, marginTop: 14 }}>Solution 1</div>
        </div>
        <div style={{ position: 'absolute', left: PX + 450, top: 150, width: 430, height: 420, background: C.card, borderRadius: 28, padding: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: `6px solid ${GREY}` }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: GREY }}>throw away</div>
          <div style={{ fontSize: 40, fontWeight: 700, marginTop: 14 }}>5 notches, all the same</div>
          <div style={{ fontSize: 36, fontWeight: 700, color: C.muted, marginTop: 14 }}>Solution 2</div>
        </div>
        <Note y={640} start={at(scene, 4, 0.45)} size={44}>pick the side with the simpler pieces</Note>
      </div>
    </>
  );
};

const TrapCard: React.FC<{ y?: number; start: number; out?: number; children: React.ReactNode }> = ({ y = 120, start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX - 20, top: y, width: 860, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '24px 34px', boxShadow: '0 8px 30px rgba(239,67,67,0.12)', ...s, opacity: o }}>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const s1 = at(scene, 1, 0);
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0);
  const a = L(0, 0.05) * (1 - L(1, 0));
  const c = L(1, 0.05) * (1 - L(2, 0));
  const b = L(2, 0.05) * (1 - L(3, 0));
  const e = L(3, 0.05);
  return (
    <>
      <Stage>
        <Fig
          under={
            <>
              <Fill pts={mid(g0)} color={RED} o={0.55 * a} />
              {tips(g0).map((t, i) => <Fill key={i} pts={t} color={GREEN} o={0.5 * b + 0.45 * e} />)}
              <Fill pts={mid(g0)} color={GREEN} o={0.45 * e} />
            </>
          }
          over={
            <>
              <Seg a={A} b={B} color={C.amber} w={14} o={c} />
              <Seg a={P} b={Q} color={RED} w={14} o={c} />
              <Lbl p={[760, 190]} text="1" color={C.amber} size={52} o={c} />
              <Lbl p={[560, 420]} text="0.38" color={RED} size={48} o={0} />
            </>
          }
        />
      </Stage>
      <TrapCard start={at(scene, 0, 0.05)} out={s1}>
        <Tex tex={'A:\\ \\dfrac{7-3\\sqrt5}{2} \\approx 0.146'} size={54} color={RED} />
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 14 }}>only the middle pentagon</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 8 }}>the five points count too</div>
      </TrapCard>
      <TrapCard start={at(scene, 1, 0.05)} out={s2}>
        <Tex tex={'C:\\ \\dfrac{3-\\sqrt5}{2} \\approx 0.382'} size={54} color={RED} />
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 14 }}>a side ratio: PQ ÷ AB, a length</div>
        <div style={{ marginTop: 8 }}><Tex tex={'\\text{area} = (\\text{ratio})^2 \\to 0.146'} size={50} color={C.ink} /></div>
      </TrapCard>
      <TrapCard start={at(scene, 2, 0.05)} out={s3}>
        <Tex tex={'B:\\ \\sqrt5-2 \\approx 0.236'} size={54} color={RED} />
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 14 }}>the five points alone, with</div>
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 8 }}>point : notch = <span style={{ color: RED }}>1 : φ² ✗</span></div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 8 }}>the true ratio is 1 : φ</div>
      </TrapCard>
      <TrapCard start={at(scene, 3, 0.05)}>
        <Tex tex={'E:\\ \\dfrac{\\sqrt5-1}{2} = \\dfrac1\\varphi \\approx 0.618'} size={54} color={RED} />
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 14 }}>a length ratio, not an area</div>
      </TrapCard>
      <div style={{ opacity: L(3, 0.45) }}>
        <div style={{ position: 'absolute', left: PX, top: 560, width: 800, height: 56, background: C.line, borderRadius: 14 }} />
        <div style={{ position: 'absolute', left: PX, top: 560, width: 800 * 0.472, height: 56, background: GREEN, borderRadius: 14 }} />
        <div style={{ position: 'absolute', left: PX + 400 - 3, top: 540, width: 6, height: 96, background: C.ink }} />
        <div style={{ position: 'absolute', left: PX + 800 * 0.618 - 3, top: 540, width: 6, height: 96, background: RED }} />
        <Text x={PX} y={640} w={200} size={44} weight={800} color={C.muted}>0</Text>
        <Text x={PX + 330} y={640} w={150} size={46} weight={900} color={C.ink}>½</Text>
        <Text x={PX + 800 * 0.618 - 20} y={640} w={200} size={46} weight={900} color={RED}>0.618</Text>
        <Text x={PX + 760} y={640} w={100} size={44} weight={800} color={C.muted}>1</Text>
        <Text x={PX} y={720} w={840} size={42} weight={800} color={GREEN}>the star is under half the pentagon</Text>
      </div>
    </>
  );
};

const VG = geo(560, 470, 300, 180); // the middle pentagon, enlarged (it points downwards)
const MIDV = geo(560, 470, 300 * 0.382, 0);
void MIDV;
const VarFig: React.FC<{ diag: number; star: number; fade?: number }> = ({ diag, star, fade = 1 }) => {
  // the enlarged middle pentagon with its own diagonals; the tiny star sits in its centre
  const g = VG;
  return (
    <g opacity={fade}>
      <Fig
        g={g}
        diag={diag}
        under={
          <>
            <Fill pts={mid(g)} color={GREEN} o={0.6 * star} />
            {tips(g).map((t, i) => <Fill key={i} pts={t} color={GREEN} o={0.6 * star} />)}
          </>
        }
      />
    </g>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, 6, 24);
  const diag = ease(f, at(scene, 0, 0.35), 50);
  const star = ease(f, at(scene, 1, 0.55), 14);
  const m = mid(g0);
  return (
    <>
      <Stage>
        <g opacity={1 - z}>
          <Fig under={<Fill pts={m} color={GREEN} o={0.3} />} />
        </g>
        <g opacity={z}>
          <VarFig diag={diag} star={star} />
        </g>
      </Stage>
      <Note y={150} start={at(scene, 0, 0.1)} size={48} color={C.ink}>the middle pentagon is regular too</Note>
      <Note y={260} start={at(scene, 1, 0.1)} size={48} color={GREEN}>draw its diagonals: a tiny star</Note>
      <Pill x={PX} y={400} color={VIO} style={{ ...fadeUp(f, at(scene, 1, 0.45)), fontSize: 56 }}>Area = ?</Pill>
      <Note y={540} start={at(scene, 1, 0.6)} size={40} color={C.muted}>(the big pentagon still has area 1)</Note>
    </>
  );
};

/** A small pentagon icon: outline only, or the star shaded. */
const Mini: React.FC<{ cx: number; cy: number; R: number; rot?: number; star?: boolean; o?: number }> = ({ cx, cy, R, rot = 0, star = false, o = 1 }) => {
  const g = geo(cx, cy, R, rot);
  return (
    <g opacity={o}>
      <Fig g={g} diag={1} diagW={4} under={star ? <><Fill pts={mid(g)} color={GREEN} o={0.6} />{tips(g).map((t, i) => <Fill key={i} pts={t} color={GREEN} o={0.6} />)}</> : undefined} />
    </g>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const r = 0.382;
  const a1 = L(0, 0.25);
  const a2 = L(0, 0.6);
  return (
    <>
      <Stage>
        {/* row 1: the pentagon -> the middle pentagon */}
        <Mini cx={170} cy={340} R={100} />
        <g opacity={a1}>
          <Seg a={[320, 340]} b={[600, 340]} color={VIO} w={8} />
          <path d="M 580 320 L 610 340 L 580 360" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <Fig g={geo(760, 340, 100 * r, 180)} diag={0} draw={1} />
        </g>
        {/* row 2: the star -> the tiny star */}
        <Mini cx={170} cy={650} R={100} star />
        <g opacity={a2}>
          <Seg a={[320, 650]} b={[600, 650]} color={VIO} w={8} />
          <path d="M 580 630 L 610 650 L 580 670" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <Mini cx={760} cy={650} R={100 * r} rot={180} star />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 300, top: 180, opacity: a1, whiteSpace: 'nowrap' }}>
        <Tex tex={'\\times\\ \\dfrac{7-3\\sqrt5}{2}'} size={50} color={VIO} />
      </div>
      <div style={{ position: 'absolute', left: 340, top: 560, opacity: a2, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: VIO }}>the same ×</div>
      <Eq y={140} start={at(scene, 1, 0.2)} size={50} tex={'(2\\sqrt5-4)\\times\\dfrac{7-3\\sqrt5}{2}'} />
      <Eq y={300} start={at(scene, 1, 0.55)} size={52} tex={'= (\\sqrt5-2)(7-3\\sqrt5)'} />
      <Eq y={440} start={at(scene, 2, 0.1)} size={52} tex={'= 7\\sqrt5-15-14+6\\sqrt5'} />
      <Eq y={550} start={at(scene, 2, 0.45)} size={60} color={C.green} tex={'= 13\\sqrt5-29 \\approx 0.069'} />
      <Answer x={1700} y={730} value="✓" start={at(scene, 2, 0.88)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = ease(f, at(scene, 0, 0.35), 12);
  const segs: BarSeg[] = [
    { u0: 0, u1: 1 / PHI, color: GREEN, label: '\\dfrac1\\varphi', o: l1 },
    { u0: 1 / PHI, u1: 1, color: RED, label: '\\dfrac1{\\varphi^2}', o: l1 },
    { u0: 1, u1: PHI, color: GREEN, label: '\\dfrac1\\varphi', o: l1 },
  ];
  return (
    <>
      <Stage>
        <Fig
          letters={1}
          under={<Fill pts={mid(g0)} color={GREEN} o={0.15} />}
          over={
            <>
              <Seg a={B} b={P} color={GREEN} w={15} o={l1} />
              <Seg a={P} b={Q} color={RED} w={15} o={l1} />
              <Seg a={Q} b={E} color={GREEN} w={15} o={l1} />
            </>
          }
        />
        <BEBar y={420} segs={segs} marks={{ q: l1, p: l1 }} o={l1} />
      </Stage>
      <Text x={PX} y={130} w={840} size={44} weight={900} color={VIO} style={fadeUp(f, at(scene, 0, 0.2))}>diagonal BE, cut by P and Q</Text>
      <div style={{ position: 'absolute', left: PX - 20, top: 540, width: 860, background: C.card, borderRadius: 28, padding: '26px 34px', border: `6px solid ${VIO}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 1, 0.3)) }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: VIO }}>Key idea</div>
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 10, lineHeight: 1.3 }}>similar shapes + a shared corner → powers of φ</div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('What is the area of the star?', () => (
    <Stage>
      <Fig />
    </Stage>
  ), 'the whole pentagon has area 1'),
  'golden-angles': GoldenAngles,
  'golden-ratio': GoldenRatio,
  'sol1-middle': SolMiddle,
  'sol1-points': SolPoints,
  'sol1-answer': SolAnswer,
  'sol2-ears': SolEars,
  'sol2-notches': SolNotches,
  traps: Traps,
  variant: Variant,
  try2: makePause('Area of the tiny star?', () => (
    <Stage>
      <VarFig diag={1} star={0.0} />
    </Stage>
  ), 'the big pentagon has area 1'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap (just the middle?), no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Just the', <span style={{ color: C.red }}>Middle?</span>]}>
    <svg viewBox="170 70 780 720" style={{ width: '100%', height: '100%' }}>
      <Poly pts={outline(g0)} color={NAVY} width={14} fill={C.card} fillOpacity={1} />
      <Fill pts={mid(g0)} color={RED} o={1} />
      {DIAGS(g0).map(([a, b], i) => <Seg key={i} a={a} b={b} color={NAVY} w={14} />)}
      {tips(g0).map((t, i) => {
        const cx = (t[0][0] + t[1][0] + t[2][0]) / 3;
        const cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
        return <Edge key={i} pts={t.map((p): Pt => [cx + (p[0] - cx) * 0.62, cy + (p[1] - cy) * 0.62])} color={GREEN} w={13} />;
      })}
      <text x={560} y={482} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={150} textAnchor="middle" dominantBaseline="central">?</text>
      <g>
        <rect x={700} y={110} width={250} height={80} rx={40} fill={VIO} />
        <text x={825} y={150} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="central">Area = 1</text>
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
