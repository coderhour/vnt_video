import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-15-bisector-tangent-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; O: Pt; r: number; P: Pt; Q: Pt; lab: [string, string, string] };
const MAIN: Geo = { A: [0, 36], B: [0, 0], C: [27, 0], D: [12, 0], O: [12, 20], r: 20, P: [0, 4], Q: [24, 4], lab: ['36', '45', '27'] };
const s60 = Math.sqrt(60);
const rv = 48 / s60;
const VAR: Geo = { A: [-2, s60], B: [0, 0], C: [12, 0], D: [4, 0], O: [4, rv], r: rv, P: [-0.5, s60 / 4], Q: [8.5, s60 / 4], lab: ['8', '16', '12'] };

const mk = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u];
const M = mk(400, 790, 16); // main figure
const MV = mk(330, 790, 52); // variant figure
const PANEL = 980;
const ON = -1000; // "already on screen"

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const add = (a: Pt, d: Pt, k = 1): Pt => [a[0] + d[0] * k, a[1] + d[1] * k];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

// ---------- drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 44, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; p?: number; dash?: string; opacity?: number }> = ({ a, b, color, width = 8, p = 1, dash, opacity = 1 }) =>
  p <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; opacity?: number; ring?: boolean }> = ({ p, color, r = 13, opacity = 1, ring }) =>
  opacity <= 0 ? null : ring ? <circle cx={p[0]} cy={p[1]} r={r} fill={C.bg} stroke={color} strokeWidth={5} opacity={opacity} /> : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.bg} strokeWidth={4} opacity={opacity} />;

/** Right-angle square at corner `v`, opening toward points a and b. */
const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; opacity: number }> = ({ v, a, b, size = 30, color = C.red, opacity }) => {
  if (opacity <= 0) return null;
  const ua = unit(v, a);
  const ub = unit(v, b);
  const p1 = add(v, ua, size);
  const p3 = add(v, ub, size);
  const p2 = add(p1, ub, size);
  return <path d={`M ${p1.join(' ')} L ${p2.join(' ')} L ${p3.join(' ')}`} stroke={color} strokeWidth={6} fill="none" opacity={opacity} />;
};

/** Parallel-line chevrons (>>) at the middle of a segment. */
const Chevrons: React.FC<{ a: Pt; b: Pt; color: string; opacity: number }> = ({ a, b, color, opacity }) => {
  if (opacity <= 0) return null;
  const u = unit(a, b);
  const n: Pt = [-u[1], u[0]];
  const c = mid(a, b);
  return (
    <g opacity={opacity} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[-14, 14].map((o) => {
        const t = add(c, u, o);
        return <path key={o} d={`M ${add(t, [u[0], u[1]], -14)[0] + n[0] * 18} ${add(t, u, -14)[1] + n[1] * 18} L ${add(t, u, 6)[0]} ${add(t, u, 6)[1]} L ${add(t, u, -14)[0] - n[0] * 18} ${add(t, u, -14)[1] - n[1] * 18}`} />;
      })}
    </g>
  );
};

/** Arc at vertex v between directions toward a and b (screen coords), radius r. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; width?: number; opacity: number; tick?: boolean }> = ({ v, a, b, r, color, width = 6, opacity, tick }) => {
  if (opacity <= 0) return null;
  const ua = unit(v, a);
  const ub = unit(v, b);
  const p1 = add(v, ua, r);
  const p2 = add(v, ub, r);
  const cross = ua[0] * ub[1] - ua[1] * ub[0];
  const um = unit([0, 0], [ua[0] + ub[0], ua[1] + ub[1]]);
  const t1 = add(v, um, r - 12);
  const t2 = add(v, um, r + 12);
  return (
    <g opacity={opacity} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round">
      <path d={`M ${p1.join(' ')} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${p2.join(' ')}`} />
      {tick && <line x1={t1[0]} y1={t1[1]} x2={t2[0]} y2={t2[1]} />}
    </g>
  );
};

type FigProps = {
  geo: Geo;
  m: (p: Pt) => Pt;
  tri?: number;
  labs?: { ab?: number; ac?: number; bc?: number };
  labOut?: number;
  bis?: number;
  dl?: number;
  circ?: number;
  pond?: boolean;
  pq?: number;
  seg?: { start: number; color: string; label?: string; dashed?: boolean };
  hidePQ?: boolean;
  fade?: number;
};

const labelPos = (geo: Geo, m: (p: Pt) => Pt, which: 'ab' | 'ac' | 'bc', custom = true): Pt => {
  const [A, B, Cc] = [m(geo.A), m(geo.B), m(geo.C)];
  const cen: Pt = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3];
  const [s, e] = which === 'ab' ? [A, B] : which === 'ac' ? [A, Cc] : [B, Cc];
  const inside = custom && geo === VAR && which === 'ab'; // variant: AB's '8' sits inside, low, clear of the circle's bulge
  const c: Pt = inside ? [s[0] + (e[0] - s[0]) * 0.62, s[1] + (e[1] - s[1]) * 0.62] : mid(s, e);
  const u = unit(s, e);
  let n: Pt = [-u[1], u[0]];
  if ((c[0] - cen[0]) * n[0] + (c[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
  if (inside) return add(c, n, -42);
  return add(c, n, which === 'bc' ? 36 : 42);
};
const normalOut = (geo: Geo, m: (p: Pt) => Pt, which: 'ab' | 'ac'): Pt => {
  const a = labelPos(geo, m, which, false);
  const [s, e] = which === 'ab' ? [m(geo.A), m(geo.B)] : [m(geo.A), m(geo.C)];
  const c = mid(s, e);
  return unit(c, a);
};

/** The base figure: triangle, side labels, bisector, circle, P and Q. Scenes add their highlights as children. */
const Fig: React.FC<FigProps & { children?: React.ReactNode }> = ({ geo, m, tri = ON, labs = {}, labOut, bis, dl, circ, pond, pq, seg, fade = 1, children }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, O, P, Q] = [m(geo.A), m(geo.B), m(geo.C), m(geo.D), m(geo.O), m(geo.P), m(geo.Q)];
  const u = Math.abs(m([1, 0])[0] - m([0, 0])[0]);
  const R = geo.r * u;
  const lo = labOut === undefined ? 1 : 1 - ease(f, labOut, 10);
  const pqo = pq === undefined ? 0 : ease(f, pq, 8);
  const pulse = pq === undefined ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - pq) / 40)) * Math.PI));
  const cp = circ === undefined ? 0 : ease(f, circ, 40);
  const bp = bis === undefined ? 0 : ease(f, bis, 14);
  const uAB = unit(A, B);
  const uAD = unit(A, D);
  const uAC = unit(A, Cc);
  return (
    <g opacity={fade}>
      <Poly pts={[A, B, Cc]} color={C_INK} fill={C.primary} fillOpacity={0.1} width={7} progress={ease(f, tri, 18)} />
      {(['ab', 'ac', 'bc'] as const).map((k, i) => (
        <Lbl key={k} p={labelPos(geo, m, k)} text={geo.lab[i]} size={48} color={C.ink} opacity={labs[k] === undefined ? 0 : ease(f, labs[k]!, 10) * lo} />
      ))}
      {bp > 0 && <Seg a={A} b={D} color={C.violet} width={6} p={bp} dash="14 10" />}
      <Arc v={A} a={add(A, uAB, 100)} b={add(A, uAD, 100)} r={78} color={C.violet} opacity={bp} tick />
      <Arc v={A} a={add(A, uAD, 100)} b={add(A, uAC, 100)} r={78} color={C.violet} opacity={bp} tick />
      <Dot p={D} color={C.violet} r={11} opacity={bp} />
      {dl !== undefined && <Lbl p={add(D, [30, -34])} text="D" size={48} color={C.violet} opacity={ease(f, dl, 10)} />}
      {circ !== undefined && (
        <g>
          {pond && <circle cx={O[0]} cy={O[1]} r={R} fill={C.blue} opacity={0.14 * cp} />}
          <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.green} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cp} transform={`rotate(-90 ${O[0]} ${O[1]})`} />
        </g>
      )}
      {seg && (
        <g opacity={ease(f, seg.start, 12)}>
          <Seg a={P} b={Q} color={seg.color} width={10} dash={seg.dashed ? '16 12' : undefined} />
          {seg.label && <Lbl p={add(mid(P, Q), [0, -40])} text={seg.label} size={52} color={seg.color} />}
        </g>
      )}
      {pq !== undefined && (
        <g>
          <circle cx={P[0]} cy={P[1]} r={13 + 26 * pulse} fill="none" stroke={C.amber} strokeWidth={5} opacity={pulse * 0.9} />
          <circle cx={Q[0]} cy={Q[1]} r={13 + 26 * pulse} fill="none" stroke={C.amber} strokeWidth={5} opacity={pulse * 0.9} />
          <Dot p={P} color={C.amber} opacity={pqo} r={14 * pqo} />
          <Dot p={Q} color={C.amber} opacity={pqo} r={14 * pqo} />
          <Lbl p={add(P, normalOut(geo, m, 'ab'), 40)} text="P" size={48} color={C.amber} opacity={pqo} />
          <Lbl p={add(Q, normalOut(geo, m, 'ac'), 40)} text="Q" size={48} color={C.amber} opacity={pqo} />
        </g>
      )}
      {children}
    </g>
  );
};
const C_INK = C.ink;

/** A maths line on the right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ y: number; start: number; children: React.ReactNode; color?: string; x?: number; w?: number; h?: number; opacity?: number }> = ({ y, start, children, color = C.violet, x = PANEL, w = 880, h, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, border: `5px solid ${color}`, borderRadius: 26, padding: '14px 30px', display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 800, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => (
  <Stage>
    <Fig geo={MAIN} m={M} tri={0} circ={4} pond pq={at(scene, 0, 0.55)} seg={{ start: at(scene, 0, 0.8), color: C.amber, label: '?', dashed: true }} />
  </Stage>
);

const QUESTION_CHOICES = ['18', '21', '24', '32', '36'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  
  return (
    <>
      <Stage>
        <Fig geo={MAIN} m={M} labs={{ ab: at(scene, 1, 0.55), ac: at(scene, 2, 0.1), bc: at(scene, 2, 0.6) }} bis={at(scene, 3, 0.35)} dl={at(scene, 3, 0.8)} circ={at(scene, 4, 0.2)} pq={at(scene, 5, 0.3)} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 120, width: 880, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <span>In triangle <b>ABC</b>, <Mark on={at(scene, 1, 0.6)}>AB = 36</Mark>, </span>
        <span><Mark on={at(scene, 2, 0.15)}>AC = 45</Mark> and <Mark on={at(scene, 2, 0.65)}>BC = 27</Mark>. </span>
        <span><Mark on={at(scene, 3, 0.1)}>The bisector of angle A meets BC at D.</Mark> </span>
        <span><Mark on={at(scene, 4, 0.1)}>A circle through A touches BC at D</Mark> </span>
        <span><Mark on={at(scene, 5, 0.1)}>and crosses AB again at P and AC again at Q.</Mark> </span>
        <span><Mark on={at(scene, 6, 0.05)}>How long is PQ?</Mark></span>
      </div>
      <Choices x={PANEL} y={690} start={(i) => at(scene, 6, 0.3 + i * 0.1)} items={QUESTION_CHOICES.map((c) => <Tex key={c} tex={c} size={48} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [B, C2, D] = [M(MAIN.B), M(MAIN.C), M(MAIN.D)];
  const t0 = at(scene, 0, 0.2);
  return (
    <>
      <Stage>
        <Fig geo={MAIN} m={M} labs={{ ab: ON, ac: ON, bc: ON }} bis={ON} dl={ON} circ={ON} pq={ON} seg={{ start: at(scene, 1, 0.25), color: C.amber, label: '?' }}>
          <Seg a={B} b={C2} color={C.green} width={14} p={ease(f, t0, 14)} />
          <Dot p={D} color={C.green} r={15} opacity={ease(f, t0, 10)} />
        </Fig>
        <Lbl p={add(D, [10, 84])} text="tangent at D" size={48} color={C.green} opacity={ease(f, at(scene, 0, 0.5), 10) * 0} />
      </Stage>
      <Pill x={PANEL} y={180} color={C.green} style={{ ...fadeUp(f, at(scene, 0, 0.45)), fontSize: 44 }}>BC is a tangent at D</Pill>
      <Text x={PANEL} y={270} w={880} size={42} weight={700} color={C.muted} style={fadeUp(f, at(scene, 0, 0.6))}>It touches the circle at one point only.</Text>
      <Pill x={PANEL} y={420} color={C.amber} style={{ ...fadeUp(f, at(scene, 1, 0.3)), fontSize: 54 }}>Goal: PQ = ?</Pill>
    </>
  );
};

const makePause = (fig: 'main' | 'var'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {fig === 'main' ? (
          <Fig geo={MAIN} m={M} labs={{ ab: ON, ac: ON, bc: ON }} bis={ON} dl={ON} circ={ON} pq={ON} seg={{ start: ON, color: C.amber, label: '?' }} />
        ) : (
          <Fig geo={VAR} m={MV} labs={{ ab: ON, ac: ON, bc: ON }} bis={ON} dl={ON} circ={ON} pq={ON} seg={{ start: ON, color: C.amber, label: '?' }} />
        )}
      </Stage>
      <Countdown scene={scene} seconds={5} x={1430} y={440} tick={TICK} />
      {fig === 'main' && <Choices x={PANEL} y={720} start={() => ON} items={QUESTION_CHOICES.map((c) => <Tex key={c} tex={c} size={48} />)} />}
      {fig === 'var' && (
        <Text x={1420} y={730} w={880} size={46} weight={800} align="center" style={fadeUp(f, 4)}>
          AB = 8, AC = 16, BC = 12. PQ = ?
        </Text>
      )}
    </>
  );
};

const ALL = { geo: MAIN, m: M, labs: { ab: ON, ac: ON, bc: ON }, bis: ON, dl: ON, circ: ON, pq: ON };

const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, C2, D] = [M(MAIN.A), M(MAIN.B), M(MAIN.C), M(MAIN.D)];
  const glow = ease(f, at(scene, 0, 0.1), 12) * (1 - ease(f, at(scene, 1, 0.5), 12) * 0.6);
  const l3 = at(scene, 3, 0.35);
  const ringAB = ease(f, at(scene, 1, 0.55), 10);
  const k = Math.min(9, Math.floor(((f - at(scene, 2, 0.35)) / (at(scene, 2, 0.9) - at(scene, 2, 0.35))) * 10));
  const tickPts = Array.from({ length: 10 }, (_, i) => M([3 * i, 0]));
  return (
    <>
      <Stage>
        <Fig geo={MAIN} m={M} labs={{ ab: ON, ac: ON, bc: ON }} bis={ON} dl={ON} circ={ON} pq={undefined}>
          <Seg a={A} b={D} color={C.violet} width={16} opacity={0.3 * glow} />
          <circle cx={labelPos(MAIN, M, 'ab')[0]} cy={labelPos(MAIN, M, 'ab')[1]} r={40} fill="none" stroke={C.violet} strokeWidth={5} opacity={ringAB * (1 - ease(f, at(scene, 2, 0), 10))} />
          <circle cx={labelPos(MAIN, M, 'ac')[0]} cy={labelPos(MAIN, M, 'ac')[1]} r={40} fill="none" stroke={C.violet} strokeWidth={5} opacity={ringAB * (1 - ease(f, at(scene, 2, 0), 10))} />
          <Seg a={B} b={D} color={C.blue} width={14} p={ease(f, l3, 14)} />
          <Seg a={D} b={C2} color={C.amber} width={14} p={ease(f, l3 + 6, 14)} />
          {tickPts.map((p, i) => (
            <line key={i} x1={p[0]} y1={p[1] - 14} x2={p[0]} y2={p[1] + 14} stroke={C.ink} strokeWidth={5} opacity={i <= k ? 1 : 0} />
          ))}
          <Lbl p={add(mid(B, D), [0, 36])} text="12" size={48} color={C.blue} opacity={ease(f, l3 + 10, 10)} />
          <Lbl p={add(mid(D, C2), [0, 36])} text="15" size={48} color={C.amber} opacity={ease(f, l3 + 10, 10)} />
        </Fig>
      </Stage>
      <Card y={140} start={at(scene, 0, 0.35)}><Tex tex="BD : DC = AB : AC" size={62} /></Card>
      <Eq y={295} start={at(scene, 1, 0.55)} tex="36 : 45 = 4 : 5" />
      <Eq y={395} start={at(scene, 2, 0.4)} tex="27 \div 9 = 3 \text{ each}" />
      <Eq y={505} start={l3} color={C.blue} tex="BD = 4 \times 3 = 12" />
      <Eq y={595} start={l3 + 8} color="#d98200" tex="CD = 5 \times 3 = 15" />
    </>
  );
};

const SolPower: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, C2, D, P, Q] = [M(MAIN.A), M(MAIN.B), M(MAIN.C), M(MAIN.D), M(MAIN.P), M(MAIN.Q)];
  const l0 = at(scene, 0, 0.25);
  const l4 = at(scene, 4, 0.1);
  const phaseC = ease(f, l4, 12);
  return (
    <>
      <Stage>
        <Fig geo={MAIN} m={M} labs={{ ab: ON, ac: ON, bc: ON }} bis={ON} dl={ON} circ={ON} pq={ON}>
          <Seg a={B} b={A} color={C.violet} width={13} p={ease(f, l0, 16)} opacity={1 - phaseC} />
          <Seg a={B} b={D} color={C.green} width={15} p={ease(f, l0, 12)} opacity={1 - phaseC} />
          <Seg a={C2} b={A} color={C.violet} width={13} p={phaseC} />
          <Seg a={C2} b={D} color={C.green} width={15} p={phaseC} />
          <Lbl p={add(mid(B, P), [-92, 14])} text="BP = 4" size={48} color={C.violet} opacity={ease(f, at(scene, 3, 0.7), 10)} anchor="middle" />
          <Lbl p={add(mid(C2, Q), [70, 4])} text="CQ = 5" size={48} color={C.violet} opacity={ease(f, at(scene, 4, 0.7), 10)} />
          <Seg a={A} b={P} color={C.blue} width={10} opacity={0.55 * ease(f, at(scene, 5, 0.25), 10)} />
          <Seg a={A} b={Q} color={C.blue} width={10} opacity={0.55 * ease(f, at(scene, 5, 0.55), 10)} />
          <Lbl p={[145, 410]} text="AP = 32" size={48} color={C.blue} opacity={ease(f, at(scene, 5, 0.3), 10)} />
          <Lbl p={[790, 450]} text="AQ = 40" size={48} color={C.blue} opacity={ease(f, at(scene, 5, 0.6), 10)} />
        </Fig>
      </Stage>
      <Card y={130} start={at(scene, 1, 0.3)} color={C.green}><Tex tex="\text{tangent}^2 = \text{near piece} \times \text{whole}" size={46} /></Card>
      <Eq y={260} start={at(scene, 2, 0.4)} tex="BD^2 = BP \cdot BA" />
      <Eq y={345} start={at(scene, 3, 0.3)} size={48} tex="12^2 = 144 = BP \cdot 36 \Rightarrow BP = 4" />
      <Eq y={430} start={at(scene, 4, 0.35)} size={48} tex="15^2 = 225 = CQ \cdot 45 \Rightarrow CQ = 5" />
      <Eq y={530} start={at(scene, 5, 0.25)} color={C.blue} tex="AP = 36 - 4 = 32" />
      <Eq y={615} start={at(scene, 5, 0.6)} color={C.blue} tex="AQ = 45 - 5 = 40" />
    </>
  );
};

const SolSimilar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, C2, P, Q] = [M(MAIN.A), M(MAIN.B), M(MAIN.C), M(MAIN.P), M(MAIN.Q)];
  const done = at(scene, 5, 0.85);
  const ang = ease(f, at(scene, 3, 0.1), 12);
  const l4 = at(scene, 4, 0.3);
  return (
    <>
      <Stage>
        <Fig geo={MAIN} m={M} labs={{ ab: ON, ac: ON, bc: ON }} bis={ON} dl={ON} circ={ON} pq={ON} seg={{ start: at(scene, 0, 0.3), color: C.amber, label: f >= done - 6 ? '24' : '?' }}>
          <Poly pts={[A, P, Q]} color={C.amber} fill={C.amber} fillOpacity={0.24} width={5} progress={ease(f, at(scene, 0, 0.1), 16)} />
          <Seg a={P} b={Q} color={C.amber} width={12} />
          <Seg a={B} b={C2} color={C.amber} width={12} p={ease(f, l4, 12)} />
          <Arc v={A} a={add(A, unit(A, B), 100)} b={add(A, unit(A, C2), 100)} r={110} color={C.amber} width={9} opacity={ang} />
        </Fig>
      </Stage>
      <Eq y={125} start={at(scene, 1, 0.3)} tex="\dfrac{AP}{AB} = \dfrac{32}{36} = \dfrac{8}{9}" />
      <Eq y={300} start={at(scene, 2, 0.3)} tex="\dfrac{AQ}{AC} = \dfrac{40}{45} = \dfrac{8}{9}" />
      <div style={{ position: 'absolute', left: 1540, top: 305, fontSize: 70, color: C.green, fontWeight: 900, opacity: ease(f, at(scene, 2, 0.8), 8) }}>✓</div>
      <Pill x={PANEL} y={455} color={C.violet} style={{ ...fadeUp(f, at(scene, 3, 0.4)), fontSize: 38 }}>shared angle A · SAS similar</Pill>
      <Eq y={535} start={l4} tex="PQ = \dfrac{8}{9} \cdot BC" />
      <Eq y={665} start={at(scene, 5, 0.3)} color={C.green} size={52} tex="\dfrac{8}{9} \cdot 27 = 24" />
      <Answer x={1740} y={680} value="24" start={done} chime={CHIME} />
      <Confetti x={1740} y={680} start={done} seed={7} />
    </>
  );
};

/** Coordinates labels used in the hidden-right-angle solution. */
const CoordLbl: React.FC<{ g: 'A' | 'B' | 'C' | 'D' | 'P' | 'Q' | 'O'; text: string; start: number; color?: string; dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ g, text, start, color = C.ink, dx = 0, dy = 0, anchor = 'middle' }) => {
  const f = useCurrentFrame();
  const p = M(MAIN[g]);
  return <Lbl p={[p[0] + dx, p[1] + dy]} text={text} size={48} color={color} opacity={ease(f, start, 10)} anchor={anchor} />;
};

const Axes: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  return (
    <g opacity={o} stroke={C.muted} strokeWidth={4} fill="none" strokeLinecap="round">
      <line x1={330} y1={790} x2={940} y2={790} />
      <path d="M 920 776 L 944 790 L 920 804" />
      <line x1={400} y1={790} x2={400} y2={136} />
      <path d="M 386 160 L 400 134 L 414 160" />
      <Lbl p={[960, 760]} text="x" size={48} color={C.muted} />
      <Lbl p={[436, 150]} text="y" size={48} color={C.muted} />
    </g>
  );
};

const Sol2Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, C2] = [M(MAIN.A), M(MAIN.B), M(MAIN.C)];
  const rm = at(scene, 0, 0.7);
  const l1 = at(scene, 1, 0.2);
  const ax = at(scene, 2, 0.1);
  return (
    <>
      <Stage>
        <Axes start={ax} />
        <Fig geo={MAIN} m={M} labs={{ ab: ON, ac: ON, bc: ON }} labOut={ax + 40} bis={ON} dl={undefined} circ={ON}>
          <RightMark v={B} a={C2} b={A} opacity={ease(f, rm, 10)} />
          <Seg a={B} b={C2} color={C.blue} width={14} opacity={ease(f, l1, 12) * (1 - ease(f, ax, 10))} />
          <Seg a={B} b={A} color={C.blue} width={14} opacity={ease(f, l1, 12) * (1 - ease(f, ax, 10))} />
          <CoordLbl g="B" text="B (0, 0)" start={at(scene, 2, 0.45)} dx={-30} dy={36} />
          <CoordLbl g="C" text="C (27, 0)" start={at(scene, 2, 0.8)} dx={20} dy={38} />
          <CoordLbl g="A" text="A (0, 36)" start={at(scene, 3, 0.15)} dx={-28} anchor="end" />
          <CoordLbl g="D" text="D (12, 0)" start={at(scene, 3, 0.65)} dy={40} color={C.violet} />
          <Dot p={M(MAIN.D)} color={C.violet} r={11} opacity={ease(f, at(scene, 3, 0.6), 10)} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.1)} tex="27,\ 36,\ 45 \;\div 9 \to 3,\ 4,\ 5" />
      <Eq y={270} start={at(scene, 0, 0.7)} color={C.red} tex="\text{right angle at } B" />
      <Eq y={380} start={l1} color={C.blue} size={48} tex="BC = 27 \perp AB = 36" />
    </>
  );
};

const Sol2Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, D, O] = [M(MAIN.A), M(MAIN.B), M(MAIN.D), M(MAIN.O)];
  const K: Pt = [A[0], O[1]];
  const l0 = at(scene, 0, 0.1);
  const l1 = at(scene, 1, 0.15);
  const l2 = at(scene, 2, 0.2);
  const final = at(scene, 4, 0.75);
  const oLabel = f >= final ? '(12, 20)' : '(12, r)';
  return (
    <>
      <Stage>
        <Axes start={ON} />
        <Fig geo={MAIN} m={M} bis={ON} circ={ON}>
          <CoordLbl g="B" text="B (0, 0)" start={ON} dx={-30} dy={36} />
          <CoordLbl g="C" text="C (27, 0)" start={ON} dx={20} dy={38} />
          <CoordLbl g="A" text="A (0, 36)" start={ON} dx={-28} anchor="end" />
          <Seg a={D} b={O} color={C.green} width={6} dash="12 10" p={ease(f, l0, 16)} />
          <Dot p={D} color={C.violet} r={11} />
          <Dot p={O} color={C.green} r={14} opacity={ease(f, l0 + 14, 10)} />
          <Lbl p={add(O, [90, 8])} text={oLabel} size={48} color={C.green} opacity={ease(f, l1, 10)} />
          <Seg a={O} b={D} color={C.green} width={7} p={ease(f, l1 + 6, 12)} />
          <Seg a={O} b={A} color={C.green} width={7} p={ease(f, l1 + 12, 14)} />
          <Lbl p={add(mid(O, D), [-30, 0])} text="r" size={48} color={C.green} opacity={ease(f, l1 + 12, 10)} />
          <Lbl p={add(mid(O, A), [34, -26])} text="r" size={48} color={C.green} opacity={ease(f, l1 + 22, 10)} />
          <Poly pts={[O, K, A]} color={C.amber} fill={C.amber} fillOpacity={0.16} width={5} progress={ease(f, l2, 16)} />
          <RightMark v={K} a={O} b={A} size={22} color={C.amber} opacity={ease(f, l2 + 10, 10)} />
          <Lbl p={add(mid(O, K), [0, 30])} text="12" size={48} color={C.amber} opacity={ease(f, l2 + 8, 10)} />
          <Lbl p={add(mid(K, A), [-52, 0])} text="36 − r" size={48} color={C.amber} opacity={ease(f, l2 + 14, 10)} />
        </Fig>
      </Stage>
      <Eq y={150} start={l1} color={C.green} tex="O = (12,\ r)" />
      <Eq y={245} start={at(scene, 3, 0.25)} size={50} tex="12^2 + (36 - r)^2 = r^2" />
      <Eq y={345} start={at(scene, 4, 0.1)} size={50} tex="144 + 1296 - 72r + \cancel{r^2} = \cancel{r^2}" />
      <Eq y={445} start={at(scene, 4, 0.4)} tex="1440 = 72r" />
      <Eq y={545} start={final - 10} color={C.green} size={64} tex="r = 20" />
    </>
  );
};

const Sol2Points: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, C2, D, O, P, Q] = [M(MAIN.A), M(MAIN.B), M(MAIN.C), M(MAIN.D), M(MAIN.O), M(MAIN.P), M(MAIN.Q)];
  const K: Pt = [A[0], O[1]];
  const l1 = at(scene, 1, 0.15);
  const l2 = at(scene, 2, 0.35);
  const l3 = at(scene, 3, 0.15);
  const l5 = at(scene, 5, 0.5);
  const l6 = at(scene, 6, 0.1);
  const l7 = at(scene, 7, 0);
  const rowsOut = 1 - ease(f, l7, 12);
  const done = at(scene, 6, 0.85);
  const slide = ease(f, l3 + 25, 28);
  return (
    <>
      <Stage>
        <Axes start={ON} />
        <Fig geo={MAIN} m={M} bis={ON} circ={ON} fade={1}>
          <CoordLbl g="B" text="B (0, 0)" start={ON} dx={-30} dy={36} />
          <CoordLbl g="C" text="C (27, 0)" start={ON} dx={20} dy={38} />
          <CoordLbl g="A" text="A (0, 36)" start={ON} dx={-28} anchor="end" />
          <Seg a={B} b={A} color={C.blue} width={13} opacity={ease(f, at(scene, 0, 0.1), 12) * (1 - ease(f, l3, 10))} />
          <Dot p={O} color={C.green} r={13} />
          <Seg a={O} b={K} color={C.amber} width={7} p={ease(f, at(scene, 0, 0.45), 14)} />
          <Lbl p={add(mid(O, K), [0, -32])} text="12" size={48} color={C.amber} opacity={ease(f, at(scene, 0, 0.6), 10)} />
          <g opacity={ease(f, l1, 14)}>
            <Poly pts={[O, K, A]} color={C.amber} fill={C.amber} fillOpacity={0.14} width={4} />
            <Poly pts={[O, K, P]} color={C.blue} fill={C.blue} fillOpacity={0.14} width={4} />
            <Seg a={O} b={P} color={C.green} width={5} dash="10 8" />
            <Lbl p={add(mid(K, A), [-50, 0])} text="16" size={48} color={C.amber} />
            <Lbl p={add(mid(K, P), [-50, 0])} text="16" size={48} color={C.blue} />
            <Lbl p={add(mid(O, A), [40, -24])} text="20" size={48} color={C.green} />
            <Lbl p={add(mid(O, P), [40, 28])} text="20" size={48} color={C.green} />
          </g>
          <Dot p={P} color={C.amber} r={14} opacity={ease(f, l2, 10)} />
          <Lbl p={[P[0] - 34, P[1]]} text="P (0, 4)" size={48} color={C.amber} opacity={ease(f, l2 + 6, 10)} anchor="end" />
          <Seg a={[D[0], 810]} b={[D[0], 130]} color={C.violet} width={5} dash="12 10" p={ease(f, l3, 14)} />
          <Lbl p={[D[0] + 14, 128]} text="x = 12" size={48} color={C.violet} opacity={ease(f, l3 + 6, 10)} anchor="start" />
          <Seg a={P} b={Q} color={C.muted} width={5} dash="10 10" p={slide} opacity={1 - ease(f, l6, 10)} />
          <Dot p={Q} color={C.amber} r={14} ring opacity={ease(f, l3 + 45, 10) * (1 - ease(f, l5, 6))} />
          <Dot p={Q} color={C.amber} r={14} opacity={ease(f, l5, 10)} />
          <Lbl p={[Q[0] + 28, Q[1] - 4]} text="Q (24, 4)" size={48} color={C.amber} opacity={ease(f, l3 + 50, 10)} anchor="start" />
          <Seg a={P} b={Q} color={C.amber} width={12} p={ease(f, l6, 16)} />
          <Lbl p={add(mid(P, Q), [110, -40])} text="24" size={52} color={C.amber} opacity={ease(f, at(scene, 6, 0.75), 10)} />
          <Chevrons a={M([4, 4])} b={M([8, 4])} color={C.amber} opacity={ease(f, at(scene, 6, 0.6), 10)} />
          <Chevrons a={M([18, 0])} b={M([22, 0])} color={C.amber} opacity={ease(f, at(scene, 6, 0.6), 10)} />
        </Fig>
      </Stage>
      <Eq x={1070} y={140} start={at(scene, 0, 0.5)} size={46} opacity={rowsOut} tex="\text{across} = 12" />
      <Eq x={1070} y={212} start={l1} size={48} opacity={rowsOut} tex="12^2 + 16^2 = 20^2" />
      <Eq x={1070} y={284} start={l2 - 20} size={46} color={C.amber} opacity={rowsOut} tex="20 + 16 = 36 \to A" />
      <Eq x={1070} y={356} start={l2} size={46} color={C.amber} opacity={rowsOut} tex="20 - 16 = 4 \to P(0,\ 4)" />
      <Eq x={1070} y={432} start={l3 + 30} size={46} color={C.violet} opacity={rowsOut} tex="x = 12:\ (0,4) \to (24,4)" />
      <Eq x={1070} y={508} start={at(scene, 4, 0.2)} size={46} opacity={rowsOut} tex="y = 36 - \tfrac{4}{3}x" />
      <Eq x={1070} y={584} start={at(scene, 4, 0.55)} size={46} opacity={rowsOut} tex="x = 24:\ 36 - 32 = 4\ \checkmark" />
      <Eq x={1070} y={660} start={l5} size={46} color={C.amber} opacity={rowsOut} tex="\text{at most 2 points: } A,\ Q" />
      <Eq x={1070} y={736} start={l6} size={52} color={C.green} opacity={rowsOut} tex="PQ = 24 - 0 = 24" />
      <div style={{ opacity: rowsOut }}>
        <Answer x={1800} y={740} value="24" start={done} chime={CHIME} />
        <Confetti x={1800} y={740} start={done} seed={9} />
      </div>
      <Card y={170} start={l7 + 4} color={C.green} h={190}><div>Right angle?<br /><span style={{ color: C.primary }}>use coordinates</span></div></Card>
      <Card y={400} start={l7 + 22} color={C.violet} h={190}><div>No right angle?<br /><span style={{ color: C.violet }}>use power of a point</span></div></Card>
    </>
  );
};

const TRAP_CARDS: { tex: string; line: number; pre: string }[] = [
  { pre: 'A', line: 0, tex: '27 - 4 - 5 = 18' },
  { pre: 'D', line: 2, tex: '\\dfrac{8}{9} \\cdot 36 = 32' },
  { pre: 'E', line: 3, tex: '\\dfrac{32 + 40}{2} = 36' },
  { pre: 'B', line: 4, tex: '\\dfrac{7}{9} \\cdot 27 = 21' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, C2, D, P, Q] = [M(MAIN.A), M(MAIN.B), M(MAIN.C), M(MAIN.D), M(MAIN.P), M(MAIN.Q)];
  const l1 = at(scene, 1, 0.3);
  const l2 = at(scene, 2, 0.4);
  const l4 = at(scene, 4, 0.6);
  return (
    <>
      <Stage>
        <Fig geo={MAIN} m={M} labs={{ ab: ON, ac: ON, bc: ON }} bis={ON} dl={ON} circ={ON} pq={ON} seg={{ start: ON, color: C.amber, label: '?' }}>
          <Seg a={B} b={P} color={C.red} width={15} p={ease(f, l1, 12)} opacity={1 - ease(f, l2, 10)} />
          <Seg a={C2} b={Q} color={C.red} width={15} p={ease(f, l1 + 8, 12)} opacity={1 - ease(f, l2, 10)} />
          <Lbl p={add(mid(B, P), [-48, 0])} text="BP" size={48} color={C.red} opacity={ease(f, l1 + 6, 10) * (1 - ease(f, l2, 10))} />
          <Lbl p={add(mid(C2, Q), [52, 4])} text="CQ" size={48} color={C.red} opacity={ease(f, l1 + 12, 10) * (1 - ease(f, l2, 10))} />
          <Seg a={P} b={Q} color={C.green} width={15} opacity={ease(f, l2, 10) * (1 - ease(f, at(scene, 3, 0), 10))} />
          <Seg a={B} b={C2} color={C.green} width={15} opacity={ease(f, l2 + 6, 10) * (1 - ease(f, at(scene, 3, 0), 10))} />
          <Seg a={add(A, [0, 0])} b={B} color={C.red} width={9} dash="6 14" opacity={ease(f, l2 + 10, 10) * (1 - ease(f, at(scene, 3, 0), 10)) * 0.8} />
          <Lbl p={add(P, [-92, 44])} text="BP = 4" size={48} color={C.green} opacity={ease(f, l4, 10)} />
        </Fig>
      </Stage>
      {TRAP_CARDS.map((t, i) => (
        <Card key={t.pre} y={120 + i * 142} start={at(scene, t.line, 0.2)} color={C.red} h={124}>
          <div style={{ color: C.red, fontSize: 40, marginRight: 22 }}>Choice {t.pre}</div>
          <Tex tex={t.tex} size={46} />
          <div style={{ marginLeft: 'auto', color: C.red, fontSize: 60, fontWeight: 900 }}>✗</div>
        </Card>
      ))}
      <div style={{ position: 'absolute', left: PANEL, top: 700, width: 880, ...fadeUp(f, l4) }}>
        <Tex tex="BP = 8 \Rightarrow AP = 28,\ \tfrac{28}{36} = \tfrac{7}{9}" size={42} color={C.red} />
        <div style={{ marginTop: 6 }}><Tex tex="\text{but the real } BP = 4" size={42} color={C.green} /></div>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig geo={VAR} m={MV} tri={0} labs={{ ab: at(scene, 0, 0.35), ac: at(scene, 0, 0.55), bc: at(scene, 0, 0.75) }} bis={at(scene, 0, 0.3)} dl={at(scene, 0, 0.4)} circ={at(scene, 0, 0.5)} pq={at(scene, 0, 0.8)} seg={{ start: at(scene, 0, 0.85), color: C.amber, label: '?' }} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 170, width: 880, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 46, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
        Same setup. The bisector meets BC at D, and the circle through A touches BC at D.
        <div style={{ marginTop: 12, color: C.violet }}>AB = 8, AC = 16, BC = 12. Find PQ.</div>
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, C2, D, P, Q] = [MV(VAR.A), MV(VAR.B), MV(VAR.C), MV(VAR.D), MV(VAR.P), MV(VAR.Q)];
  const l0 = at(scene, 0, 0.5);
  const done = at(scene, 4, 0.85);
  return (
    <>
      <Stage>
        <Fig geo={VAR} m={MV} labs={{ ab: ON, ac: ON, bc: ON }} bis={ON} dl={ON} circ={ON} pq={ON} seg={{ start: ON, color: C.amber, label: f >= done - 6 ? '9' : '?' }}>
          <Seg a={B} b={D} color={C.blue} width={14} p={ease(f, l0, 14)} />
          <Seg a={D} b={C2} color="#e59400" width={14} p={ease(f, l0 + 6, 14)} />
          <Lbl p={add(mid(B, D), [0, 36])} text="4" size={48} color={C.blue} opacity={ease(f, l0 + 10, 10)} />
          <Lbl p={add(mid(D, C2), [0, 36])} text="8" size={48} color="#d98200" opacity={ease(f, l0 + 10, 10)} />
          <Lbl p={add(mid(B, P), [-40, 10])} text="2" size={48} color={C.violet} opacity={ease(f, at(scene, 1, 0.8), 10)} />
          <Lbl p={add(mid(C2, Q), [34, -30])} text="4" size={48} color={C.violet} opacity={ease(f, at(scene, 2, 0.8), 10)} />
          <Lbl p={add(mid(A, P), [42, 0])} text="6" size={48} color={C.blue} opacity={ease(f, at(scene, 3, 0.3), 10)} />
          <Lbl p={add(mid(A, Q), [-34, 46])} text="12" size={48} color={C.blue} opacity={ease(f, at(scene, 3, 0.4), 10)} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.1)} size={48} tex="8 : 16 = 1 : 2 \to BD = 4,\ CD = 8" />
      <Eq y={245} start={at(scene, 1, 0.35)} size={48} tex="4^2 = 16 = BP \cdot 8 \Rightarrow BP = 2" />
      <Eq y={340} start={at(scene, 2, 0.35)} size={48} tex="8^2 = 64 = CQ \cdot 16 \Rightarrow CQ = 4" />
      <Eq y={435} start={at(scene, 3, 0.2)} size={48} tex="AP = 6,\ AQ = 12" />
      <Eq y={520} start={at(scene, 3, 0.5)} size={48} tex="\dfrac{6}{8} = \dfrac{12}{16} = \dfrac{3}{4}" />
      <Eq y={650} start={at(scene, 4, 0.3)} color={C.green} size={56} tex="PQ = \dfrac{3}{4} \cdot 12 = 9" />
      <Answer x={1750} y={640} value="9" start={done} chime={CHIME} />
      <Confetti x={1750} y={640} start={done} seed={5} />
    </>
  );
};

const STEPS = ['Bisector splits BC', 'Power of a point from B and C', 'Scale BC'];

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [B, C2, P, Q] = [M(MAIN.B), M(MAIN.C), M(MAIN.P), M(MAIN.Q)];
  const o = fadeTo(f, at(scene, 2, 0.05), 0);
  const p1 = ease(f, at(scene, 1, 0.3), 10);
  return (
    <>
      <div style={{ opacity: o }}>
        <Stage>
          <Fig geo={MAIN} m={M} labs={{ ab: ON, ac: ON, bc: ON }} bis={ON} dl={ON} circ={ON} pq={ON} seg={{ start: ON, color: C.amber, label: '?' }}>
            <Chevrons a={M([4, 4])} b={M([8, 4])} color={C.amber} opacity={p1} />
            <Chevrons a={M([18, 0])} b={M([22, 0])} color={C.amber} opacity={p1} />
          </Fig>
        </Stage>
        {STEPS.map((s, i) => (
          <Card key={s} y={140 + i * 140} start={at(scene, 0, 0.1 + i * 0.28)} h={110}>
            <div style={{ width: 62, height: 62, borderRadius: 31, background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 24, fontSize: 40 }}>{i + 1}</div>
            <div style={{ fontSize: 42 }}>{s}</div>
          </Card>
        ))}
        <Eq y={575} start={at(scene, 1, 0.4)} size={56} color={C.amber} tex="\dfrac{BP}{BA} = \dfrac{CQ}{CA}" />
        <Text x={PANEL + 440} y={735} w={880} size={42} weight={800} color={C.amber} style={fadeUp(f, at(scene, 1, 0.5))}>PQ is parallel to BC</Text>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('main'),
  'sol1-split': SolSplit,
  'sol1-power': SolPower,
  'sol1-similar': SolSimilar,
  'sol2-setup': Sol2Setup,
  'sol2-center': Sol2Center,
  'sol2-points': Sol2Points,
  traps: Traps,
  variant: Variant,
  try2: makePause('var'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the figure, no answer, no right-angle mark.
export const Thumb: React.FC = () => {
  const m = mk(135, 585, 15);
  const [A, B, C2, D, O, P, Q] = [m(MAIN.A), m(MAIN.B), m(MAIN.C), m(MAIN.D), m(MAIN.O), m(MAIN.P), m(MAIN.Q)];
  const R = MAIN.r * 15;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="n"><span style={{ color: C.red }}>18</span>?</span>]}>
      <svg viewBox="0 0 680 650" style={{ width: '100%', height: '100%' }}>
        <Poly pts={[A, B, C2]} color={C.ink} fill={C.primary} fillOpacity={0.12} width={9} />
        <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.green} strokeWidth={10} />
        <Seg a={A} b={D} color={C.violet} width={7} dash="14 10" />
        <Seg a={P} b={Q} color={C.amber} width={13} />
        <Dot p={P} color={C.amber} r={15} />
        <Dot p={Q} color={C.amber} r={15} />
        <Lbl p={[P[0] + 180 + 30, P[1] - 40]} text="?" size={64} color={C.amber} />
        <Lbl p={[A[0] + 52, (A[1] + B[1]) / 2 + 110]} text="36" size={48} />
        <Lbl p={[(A[0] + C2[0]) / 2 + 40, (A[1] + C2[1]) / 2 - 40]} text="45" size={48} />
        <Lbl p={[(B[0] + C2[0]) / 2, B[1] + 34]} text="27" size={48} />
      </svg>
    </ThumbFrame>
  );
};
