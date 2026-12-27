import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-bisector-to-the-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ON = -1000; // "already on screen"
const ORANGE = '#f28b1d';
const GREEN = C.primary; // angle halves
const PURPLE = C.violet;
const GREY = '#8a91a0';
const CIRC = '#4f6bb5';

// ---------- geometry (maths coordinates, y up; the circle's centre is never drawn) ----------
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt; O: Pt; R: number; lab: [string, string, string] };
const geo = (ab: number, ac: number, bc: number): Geo => {
  const x = (ab * ab + bc * bc - ac * ac) / (2 * bc);
  const A: Pt = [x, Math.sqrt(ab * ab - x * x)];
  const D: Pt = [(bc * ab) / (ab + ac), 0];
  const k = (A[0] * A[0] + A[1] * A[1] - bc * A[0]) / (2 * A[1]);
  const O: Pt = [bc / 2, k];
  const ad = Math.hypot(A[0] - D[0], A[1] - D[1]);
  const de = ((D[0]) * (bc - D[0])) / ad;
  const E: Pt = [D[0] + ((D[0] - A[0]) / ad) * de, D[1] + ((D[1] - A[1]) / ad) * de];
  return { A, B: [0, 0], C: [bc, 0], D, E, F: [x, 0], O, R: Math.hypot(A[0] - O[0], A[1] - O[1]), lab: [String(ab), String(ac), String(bc)] };
};
const MAIN = geo(6, 8, 7);
const VAR = geo(14, 21, 25);

const mk = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u];
const UW = 66; // clear of the chapter pill (A label below y = 125)
const W = mk(130, 560, UW);
const V = mk(130, 445, 23);
const PANEL = 900;

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const add = (a: Pt, d: Pt, k = 1): Pt => [a[0] + d[0] * k, a[1] + d[1] * k];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const pulse = (f: number, s: number, d = 36) => Math.sin(Math.min(1, Math.max(0, (f - s) / d)) * Math.PI);

// ---------- drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; p?: number; dash?: string; opacity?: number }> = ({ a, b, color, width = 8, p = 1, dash, opacity = 1 }) =>
  p <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; opacity?: number }> = ({ p, color, r = 13, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.bg} strokeWidth={4} opacity={opacity} />;

const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; opacity: number }> = ({ v, a, b, size = 28, color = C.red, opacity }) => {
  if (opacity <= 0) return null;
  const ua = unit(v, a);
  const ub = unit(v, b);
  const p1 = add(v, ua, size);
  const p3 = add(v, ub, size);
  const p2 = add(p1, ub, size);
  return <path d={`M ${p1.join(' ')} L ${p2.join(' ')} L ${p3.join(' ')}`} stroke={color} strokeWidth={6} fill="none" opacity={opacity} />;
};

/** Parallel marks (>>) at the middle of segment a-b. */
const Chevrons: React.FC<{ a: Pt; b: Pt; color: string; opacity: number }> = ({ a, b, color, opacity }) => {
  if (opacity <= 0) return null;
  const u = unit(a, b);
  const n: Pt = [-u[1], u[0]];
  const c = mid(a, b);
  return (
    <g opacity={opacity} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[-14, 14].map((o) => {
        const t = add(c, u, o);
        const tip = add(t, u, 6);
        const l1 = add(add(t, u, -14), n, 18);
        const l2 = add(add(t, u, -14), n, -18);
        return <path key={o} d={`M ${l1.join(' ')} L ${tip.join(' ')} L ${l2.join(' ')}`} />;
      })}
    </g>
  );
};

/** Equal-length ticks across segment a-b (n = 1 or 2). */
const Ticks: React.FC<{ a: Pt; b: Pt; n: number; color: string; opacity: number }> = ({ a, b, n, color, opacity }) => {
  if (opacity <= 0) return null;
  const u = unit(a, b);
  const nn: Pt = [-u[1], u[0]];
  const c = mid(a, b);
  return (
    <g opacity={opacity} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 16;
        const t = add(c, u, o);
        const p1 = add(t, nn, 16);
        const p2 = add(t, nn, -16);
        return <line key={i} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />;
      })}
    </g>
  );
};

/** Arc at vertex v between directions toward a and b (screen coords), radius r. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; width?: number; opacity: number; tick?: boolean }> = ({ v, a, b, r, color, width = 7, opacity, tick }) => {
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

/** Shaded wedge at v between directions toward a and b. */
const Wedge: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; opacity: number }> = ({ v, a, b, r, color, opacity }) => {
  if (opacity <= 0) return null;
  const p1 = add(v, unit(v, a), r);
  const p2 = add(v, unit(v, b), r);
  const cross = unit(v, a)[0] * unit(v, b)[1] - unit(v, a)[1] * unit(v, b)[0];
  return <path d={`M ${v.join(' ')} L ${p1.join(' ')} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${p2.join(' ')} Z`} fill={color} opacity={opacity} />;
};

/** Horizontal bracket from a to b (same y) with a centred label; the line leaves a gap round the label. */
const Bracket: React.FC<{ a: Pt; b: Pt; color: string; label: string; start: number; size?: number }> = ({ a, b, color, label, start, size = 46 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p <= 0) return null;
  const x2 = a[0] + (b[0] - a[0]) * p;
  const c = (a[0] + b[0]) / 2;
  const half = label.length * size * 0.29 + 16;
  const show = ease(f, start + 8, 10);
  const e1 = Math.min(x2, c - half);
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={show > 0 ? e1 : x2} y2={a[1]} stroke={color} strokeWidth={7} strokeLinecap="round" />
      {show > 0 && x2 > c + half && <line x1={c + half} y1={a[1]} x2={x2} y2={a[1]} stroke={color} strokeWidth={7} strokeLinecap="round" />}
      <line x1={a[0]} y1={a[1] - 14} x2={a[0]} y2={a[1] + 14} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <line x1={x2} y1={a[1] - 14} x2={x2} y2={a[1] + 14} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={p} />
      <Lbl p={[c, a[1]]} text={label} color={color} size={size} opacity={show} />
    </g>
  );
};

/** Arc of the circle from p to q (screen coords, short way), counter-clockwise on screen. */
const CArc: React.FC<{ p: Pt; q: Pt; r: number; color: string; width?: number; opacity: number }> = ({ p, q, r, color, width = 12, opacity }) =>
  opacity <= 0 ? null : <path d={`M ${p.join(' ')} A ${r} ${r} 0 0 0 ${q.join(' ')}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" opacity={opacity} />;

/** Soft pulsing halo along a segment. */
const Glow: React.FC<{ a: Pt; b: Pt; color: string; start: number; dur?: number }> = ({ a, b, color, start, dur = 40 }) => {
  const f = useCurrentFrame();
  const o = pulse(f, start, dur);
  return o <= 0 ? null : <Seg a={a} b={b} color={color} width={26} opacity={0.5 * o} />;
};

/** Ring that pulses around a point. */
const Ring: React.FC<{ p: Pt; color: string; start: number; r?: number }> = ({ p, color, start, r = 34 }) => {
  const f = useCurrentFrame();
  const o = pulse(f, start, 30);
  return o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r + 14 * o} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
};

/** Maths label (KaTeX, HTML) centred on a point. */
const TexAt: React.FC<{ p: Pt; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ p, tex, start, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * opacity;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', opacity: o, textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type S = number | undefined;
type FigProps = {
  g: Geo;
  m: (p: Pt) => Pt;
  tri?: S; // triangle ABC
  circ?: S; // circle through A, B, C
  circO?: number; // circle opacity factor
  ad?: S; // A to D
  de?: S; // D to E
  deO?: number;
  pts?: S; // A, B, C letters
  dPt?: S;
  dOff?: Pt;
  ePt?: S;
  labs?: { ab?: S; ac?: S; bc?: S };
  halves?: S; // green arcs at A
  br?: S; // BC dimension bracket
  children?: React.ReactNode;
};

const Fig: React.FC<FigProps> = ({ g, m, tri, circ, circO = 1, ad, de, deO = 1, pts, dPt, dOff = [34, -34], ePt, labs = {}, halves, br, children }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, E, O] = [m(g.A), m(g.B), m(g.C), m(g.D), m(g.E), m(g.O)];
  const u = Math.abs(m([1, 0])[0] - m([0, 0])[0]);
  const main = u > 50;
  const r = g.R * u;
  const circP = circ === undefined ? 0 : ease(f, circ, 26);
  return (
    <>
      {circP > 0 && <circle cx={O[0]} cy={O[1]} r={r} fill="none" stroke={CIRC} strokeWidth={main ? 7 : 5} opacity={circO} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circP} transform={`rotate(-90 ${O[0]} ${O[1]})`} />}
      {tri !== undefined && <Poly pts={[A, B, Cc]} color={C.ink} fill={C.primary} fillOpacity={0.08} width={main ? 8 : 6} progress={ease(f, tri, 18)} />}
      {ad !== undefined && <Seg a={A} b={D} color={ORANGE} width={main ? 9 : 7} p={ease(f, ad, 20)} />}
      {de !== undefined && <Seg a={D} b={E} color={ORANGE} width={main ? 15 : 11} p={ease(f, de, 18)} opacity={deO} />}
      {halves !== undefined && (
        <>
          <Arc v={A} a={add(A, unit(A, B), 100)} b={add(A, unit(A, D), 100)} r={main ? 70 : 52} color={GREEN} opacity={ease(f, halves, 10)} width={8} />
          <Arc v={A} a={add(A, unit(A, D), 100)} b={add(A, unit(A, Cc), 100)} r={main ? 70 : 52} color={GREEN} opacity={ease(f, halves + 8, 10)} width={8} />
        </>
      )}
      {labs.ab !== undefined && <Lbl p={add(mid(A, B), [-46, -8])} text={g.lab[0]} opacity={ease(f, labs.ab, 10)} />}
      {labs.ac !== undefined && <Lbl p={add(mid(A, Cc), [46, -8])} text={g.lab[1]} opacity={ease(f, labs.ac, 10)} />}
      {br !== undefined && labs.bc !== undefined && <Bracket a={[B[0], B[1] + (main ? 255 : 390)]} b={[Cc[0], B[1] + (main ? 255 : 390)]} color={C.ink} label={g.lab[2]} start={Math.max(br, labs.bc)} />}
      {pts !== undefined && (
        <>
          <Lbl p={add(A, [-40, main ? -40 : -34])} text="A" opacity={ease(f, pts, 10)} />
          <Lbl p={add(B, [-44, 10])} text="B" opacity={ease(f, pts, 10)} />
          <Lbl p={add(Cc, [44, 10])} text="C" opacity={ease(f, pts, 10)} />
        </>
      )}
      {dPt !== undefined && (
        <>
          <Dot p={D} color={C.ink} opacity={ease(f, dPt, 10)} />
          <Lbl p={add(D, dOff)} text="D" opacity={ease(f, dPt, 10)} />
        </>
      )}
      {ePt !== undefined && (
        <>
          <Dot p={E} color={ORANGE} opacity={ease(f, ePt, 10)} />
          <Lbl p={add(E, [0, 52])} text="E" opacity={ease(f, ePt, 10)} />
        </>
      )}
      {children}
    </>
  );
};

/** Everything of the question figure, no numbers on DE / AD. */
const FULL: FigProps = { g: MAIN, m: W, tri: ON, circ: ON, ad: ON, de: ON, pts: ON, dPt: ON, ePt: ON, labs: { ab: ON, ac: ON, bc: ON }, br: ON, halves: ON };
const FULLV: FigProps = { g: VAR, m: V, tri: ON, circ: ON, ad: ON, de: ON, pts: ON, dPt: ON, ePt: ON, labs: { ab: ON, ac: ON, bc: ON }, br: ON, halves: ON };

// ---------- layout pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ y: number; start: number; children: React.ReactNode; color?: string; x?: number; w?: number; h?: number; opacity?: number }> = ({ y, start, children, color = C.violet, x = PANEL, w = 900, h, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 26, padding: '12px 28px', display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 800, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </div>
  );
};

const CHOICES = ['1', '2', '3', '4', '6'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number }> = ({ y, start, hi }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PANEL, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((c, i) => {
        const on = hi !== undefined && hi >= 0 && f >= hi && i === 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', boxShadow: on ? '0 8px 26px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 30, marginRight: 12, border: `3px solid ${on ? '#fff' : C.line}`, borderRadius: 10, padding: '0 8px' }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const AnswerBadge: React.FC<{ x: number; y: number; tex: string; start: number; w?: number; h?: number }> = ({ x, y, tex, start, w = 400, h = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: Math.max(60, h / 3), background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={64} color="#fff" /></div>
        </div>
      )}
    </>
  );
};

const XStamp: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: C.red, transform: `scale(${s}) rotate(-8deg)`, lineHeight: 1 }}>✗</div>;
};

// ---------- shared figure bits ----------
const PLAIN: FigProps = { ...FULL, labs: {}, br: undefined, halves: undefined };
const adLab = (dx = 46) => add(W(mid(MAIN.A, MAIN.D)), [dx, 0]);
const deLab = () => add(W(mid(MAIN.D, MAIN.E)), [-44, 0]);
const bdLab = () => W([1.5, -0.42]);
const dcLab = () => W([5.0, -0.42]);

/** The "+" signs between the pieces at D (intro, recap). */
const Pluses: React.FC<{ start: number; strike?: number }> = ({ start, strike }) => {
  const f = useCurrentFrame();
  const spots: Pt[] = [W([2.85, 2.9]), W([2.8, -0.95]), W([1.5, 0.5]), W([5.0, 0.5])];
  const o = ease(f, start, 10);
  const k = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <>
      {spots.map((p, i) => (
        <g key={i} opacity={o}>
          <Lbl p={p} text="+" color={k > 0 ? C.red : GREY} size={72} />
          {k > 0 && <line x1={p[0] - 30 * k} y1={p[1] + 30 * k} x2={p[0] + 30 * k} y2={p[1] - 30 * k} stroke={C.red} strokeWidth={8} strokeLinecap="round" />}
        </g>
      ))}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [B, Cc, A, E] = [W(MAIN.B), W(MAIN.C), W(MAIN.A), W(MAIN.E)];
  return (
    <>
      <Stage>
        <Fig {...PLAIN} />
        <Glow a={B} b={Cc} color={C.blue} start={at(scene, 0, 0.2)} />
        <Glow a={A} b={E} color={ORANGE} start={at(scene, 0, 0.5)} />
        <Pluses start={at(scene, 0, 0.7)} strike={at(scene, 1, 0.35)} />
      </Stage>
      <Card y={250} start={at(scene, 0, 0.55)} color={C.red} w={820} h={120}>
        <div>Add the pieces?</div>
      </Card>
      <XStamp x={1560} y={235} start={at(scene, 1, 0.45)} size={150} />
      {f < 0 && null}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, D, E, O] = [W(MAIN.A), W(MAIN.D), W(MAIN.E), W(MAIN.O)];
  const l3 = at(scene, 3, 0);
  const cg = pulse(f, at(scene, 3, 0.45), 30);
  return (
    <>
      <Stage>
        <Fig g={MAIN} m={W} tri={0} pts={at(scene, 0, 0.5)} circ={at(scene, 1, 0.2)} labs={{ ab: at(scene, 2, 0.3), ac: at(scene, 2, 0.55), bc: at(scene, 2, 0.8) }} br={at(scene, 2, 0.8)} ad={at(scene, 3, 0.1)} halves={at(scene, 3, 0.15)} dPt={at(scene, 3, 0.3)} de={at(scene, 3, 0.6)} ePt={at(scene, 3, 0.7)}>
          {cg > 0 && <circle cx={O[0]} cy={O[1]} r={MAIN.R * UW} fill="none" stroke={CIRC} strokeWidth={26} opacity={0.35 * cg} />}
          <Ring p={D} color={C.ink} start={at(scene, 3, 0.3)} />
          <Ring p={E} color={ORANGE} start={at(scene, 3, 0.7)} />
          <Lbl p={deLab()} text="?" color={ORANGE} size={72} opacity={ease(f, at(scene, 4, 0.1), 10)} />
        </Fig>
        {A[0] < 0 && <circle r={0} />}
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 110, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 42, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <span>In triangle <b>ABC</b>, </span>
        <span><Mark on={at(scene, 2, 0.3)}>AB = 6</Mark>, <Mark on={at(scene, 2, 0.55)}>AC = 8</Mark>, and <Mark on={at(scene, 2, 0.8)}>BC = 7</Mark>. </span>
        <span><Mark on={at(scene, 3, 0.05)}>The bisector of angle A meets BC at D and meets the circle through A, B, C again at E.</Mark> </span>
        <span><Mark on={at(scene, 4, 0.05)}>What is DE?</Mark></span>
      </div>
      <ChoiceRow y={560} start={(i) => at(scene, 4, 0.4 + i * 0.1)} />
      {l3 < 0 && null}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D] = [W(MAIN.A), W(MAIN.B), W(MAIN.C), W(MAIN.D)];
  const [E] = [W(MAIN.E)];
  const t0 = at(scene, 0, 0.25);
  const wd = (b: Pt, a: Pt) => ({ v: A, a: add(A, unit(A, b), 100), b: add(A, unit(A, a), 100) });
  const w1 = wd(B, D);
  const w2 = wd(D, Cc);
  return (
    <>
      <Stage>
        <Fig {...FULL} halves={undefined}>
          <Wedge v={A} a={w1.a} b={w1.b} r={110} color={GREEN} opacity={0.3 * ease(f, t0, 14)} />
          <Wedge v={A} a={w2.a} b={w2.b} r={110} color={GREEN} opacity={0.3 * ease(f, t0 + 8, 14)} />
          <Arc v={A} a={w1.a} b={w1.b} r={70} color={GREEN} opacity={ease(f, t0, 10)} width={8} tick />
          <Arc v={A} a={w2.a} b={w2.b} r={70} color={GREEN} opacity={ease(f, t0 + 8, 10)} width={8} tick />
          <Glow a={D} b={E} color={ORANGE} start={at(scene, 1, 0.2)} />
          <Lbl p={deLab()} text="?" color={ORANGE} size={72} opacity={ease(f, at(scene, 1, 0.3), 10)} />
          <Lbl p={add(D, [-125, -52])} text="where?" color={PURPLE} size={46} opacity={ease(f, at(scene, 2, 0.1), 10)} />
          <Ring p={D} color={PURPLE} start={at(scene, 2, 0.1)} />
          <Lbl p={adLab()} text="?" color={PURPLE} size={72} opacity={ease(f, at(scene, 2, 0.5), 10)} />
          <Seg a={B} b={B} color={C.ink} />
          <Seg a={Cc} b={Cc} color={C.ink} />
        </Fig>
      </Stage>
      <Card y={170} start={at(scene, 2, 0.1)} color={PURPLE} w={760} h={100}>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: PURPLE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 24, fontSize: 40 }}>1</div>
        <div>where is D?</div>
      </Card>
      <Card y={300} start={at(scene, 2, 0.5)} color={PURPLE} w={760} h={100}>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: PURPLE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 24, fontSize: 40 }}>2</div>
        <div>how long is AD?</div>
      </Card>
    </>
  );
};

const makePause = (v: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const E = V(VAR.E);
  return (
    <>
      <Stage>
        {v ? (
          <Fig {...FULLV}>
            <Lbl p={add(V(mid(VAR.D, VAR.E)), [-46, 0])} text="?" color={ORANGE} size={72} />
          </Fig>
        ) : (
          <Fig {...FULL}>
            <Lbl p={deLab()} text="?" color={ORANGE} size={72} />
          </Fig>
        )}
        {E[0] < 0 && null}
      </Stage>
      <Countdown scene={scene} seconds={5} x={1560} y={v ? 560 : 370} tick={TICK} />
      {!v && <ChoiceRow y={700} start={() => ON} />}
      {v && (
        <div style={{ position: 'absolute', left: PANEL, top: 120, ...fadeUp(f, 4) }}>
          <Tex tex="AB = 14,\ AC = 21,\ BC = 25" size={52} />
        </div>
      )}
    </>
  );
};

// ----- Solution 1 -----
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, Fp] = [W(MAIN.A), W(MAIN.B), W(MAIN.C), W(MAIN.D), W(MAIN.F)];
  const P = add(A, unit(A, B), 5.25 * UW);
  const Q = add(A, unit(A, Cc), 5.25 * UW);
  const l1 = at(scene, 1, 0.25);
  const l2 = at(scene, 2, 0.3);
  const l3 = at(scene, 3, 0.15);
  const l4 = at(scene, 4, 0.1);
  const dropO = 1 - ease(f, l3, 10);
  const shO = 1 - 0.7 * ease(f, l3 + 20, 14);
  return (
    <>
      <Stage>
        <Fig g={MAIN} m={W} tri={ON} circ={ON} circO={0.2} ad={ON} de={ON} deO={0.2} pts={ON} dPt={ON} dOff={[34, 40]} labs={{ ab: ON, ac: ON, bc: ON }} br={ON} halves={ON}>
          <Poly pts={[A, B, D]} color={GREEN} fill={GREEN} fillOpacity={0.28} width={0.01} progress={ease(f, l2, 14)} opacity={shO} />
          <Poly pts={[A, D, Cc]} color={C.blue} fill={C.blue} fillOpacity={0.24} width={0.01} progress={ease(f, l2 + 14, 14)} opacity={shO} />
          <Lbl p={add(D, [-125, -52])} text="where?" color={PURPLE} size={46} opacity={ease(f, at(scene, 0, 0.3), 10) * (1 - ease(f, l1, 10))} />
          <Seg a={D} b={P} color={PURPLE} width={8} p={ease(f, l1, 16)} opacity={dropO} />
          <Seg a={D} b={Q} color={PURPLE} width={8} p={ease(f, l1 + 6, 16)} opacity={dropO} />
          <RightMark v={P} a={D} b={A} size={26} color={PURPLE} opacity={ease(f, l1 + 22, 8) * dropO} />
          <RightMark v={Q} a={D} b={A} size={26} color={PURPLE} opacity={ease(f, l1 + 26, 8) * dropO} />
          <Ticks a={D} b={P} n={1} color={PURPLE} opacity={ease(f, l1 + 34, 8) * dropO} />
          <Ticks a={D} b={Q} n={1} color={PURPLE} opacity={ease(f, l1 + 34, 8) * dropO} />
          <Seg a={A} b={Fp} color={C.muted} width={7} dash="14 10" p={ease(f, l3, 16)} />
          <Glow a={B} b={D} color={GREEN} start={l3 + 14} />
          <Glow a={D} b={Cc} color={C.blue} start={l3 + 30} />
          {Array.from({ length: 6 }, (_, i) => {
            const t = W([i + 1, 0]);
            return <line key={i} x1={t[0]} y1={t[1] - 16} x2={t[0]} y2={t[1] + 16} stroke={i < 2 ? GREEN : C.ink} strokeWidth={6} opacity={ease(f, l4 + i * 3, 8)} />;
          })}
          <Lbl p={bdLab()} text="3" color={GREEN} opacity={ease(f, at(scene, 4, 0.6), 10)} />
          <Lbl p={dcLab()} text="4" color={C.blue} opacity={ease(f, at(scene, 4, 0.8), 10)} />
        </Fig>
      </Stage>
      <Eq y={90} start={l2} tex="\dfrac{\text{area }ABD}{\text{area }ADC}=\dfrac{6}{8}" />
      <Eq y={265} start={l3 + 10} tex="\dfrac{BD}{DC}=\dfrac{6}{8}" />
      <Eq y={430} start={l4} tex="\dfrac{BD}{DC}=\dfrac{3}{4}" color={C.green} />
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, Fp] = [W(MAIN.A), W(MAIN.B), W(MAIN.C), W(MAIN.D), W(MAIN.F)];
  const l = (i: number, t = 0.2) => at(scene, i, t);
  const yb = B[1] + 88;
  const back = ease(f, l(6, 0.1), 12);
  const away = ease(f, l(1, 0.1), 10);
  const s34 = 1 - away + back * away; // 3, 4 visible at the start and again from line 6
  const flip = ease(f, l(7, 0.1), 40);
  const sx = 1 - 2 * flip;
  const brO = 1 - ease(f, l(6, 0.1), 10);
  return (
    <>
      <Stage>
        <Fig g={MAIN} m={W} tri={ON} circ={ON} circO={0.15} ad={ON} deO={0} pts={ON} dPt={ON} labs={{ ab: ON, ac: ON, bc: ON }} br={ON}>
          <Seg a={A} b={Fp} color={C.ink} width={8} p={ease(f, l(0, 0.35), 16)} />
          <RightMark v={Fp} a={A} b={Cc} size={26} color={C.red} opacity={ease(f, l(0, 0.55), 8)} />
          <Lbl p={add(Fp, [-30, -36])} text="F" color={C.red} opacity={ease(f, l(0, 0.7), 10)} />
          <Lbl p={add(Fp, [40, -150])} text="h" opacity={ease(f, l(2, 0.2), 10)} />
          <g opacity={brO}>
            <Bracket a={[B[0], yb]} b={[Fp[0], yb]} color={GREEN} label="x" start={l(1, 0.25)} />
            <Bracket a={[Fp[0], yb]} b={[Cc[0], yb]} color={C.blue} label="7 − x" start={l(1, 0.5)} />
          </g>
          <Poly pts={[A, B, Fp]} color={GREEN} fill={GREEN} fillOpacity={0.3} width={0.01} progress={ease(f, l(2, 0.3), 14)} opacity={1 - ease(f, l(3, 0.1), 10)} />
          <Poly pts={[A, Fp, Cc]} color={C.blue} fill={C.blue} fillOpacity={0.26} width={0.01} progress={ease(f, l(3, 0.3), 14)} opacity={1 - ease(f, l(4, 0.1), 10)} />
          <Lbl p={bdLab()} text="3" color={GREEN} opacity={s34} />
          <Lbl p={dcLab()} text="4" color={C.blue} opacity={s34} />
          <Ticks a={B} b={Fp} n={1} color={PURPLE} opacity={ease(f, l(6, 0.5), 8)} />
          <Ticks a={Fp} b={D} n={1} color={PURPLE} opacity={ease(f, l(6, 0.5), 8)} />
          <g transform={`translate(${Fp[0]} 0) scale(${sx} 1) translate(${-Fp[0]} 0)`} opacity={flip > 0 ? 0.55 : 0}>
            <Poly pts={[A, B, Fp]} color={PURPLE} fill={PURPLE} fillOpacity={0.4} width={6} />
          </g>
          <Ticks a={A} b={B} n={2} color={PURPLE} opacity={ease(f, l(7, 0.7), 8)} />
          <Ticks a={A} b={D} n={2} color={PURPLE} opacity={ease(f, l(7, 0.7), 8)} />
          <Lbl p={adLab()} text="6" color={C.green} opacity={ease(f, l(7, 0.8), 10)} />
        </Fig>
      </Stage>
      <TexAt p={W([0.75, -0.95])} tex="\dfrac{3}{2}" start={l(6, 0.35)} color={C.green} size={44} />
      <TexAt p={W([2.25, -0.95])} tex="\dfrac{3}{2}" start={l(6, 0.35)} color={C.green} size={44} />
      <Eq y={105} start={l(2)} size={50} tex="h^2 = 36 - x^2" color={GREEN} />
      <Eq y={190} start={l(3)} size={50} tex="h^2 = 64 - (7 - x)^2" color={C.blue} />
      <Eq y={290} start={l(4, 0.1)} size={46} tex="36 - x^2 = 64 - (49 - 14x + x^2)" />
      <Eq y={375} start={l(4, 0.5)} size={46} tex="36 - \cancel{x^2} = 15 + 14x - \cancel{x^2}" />
      <Eq y={460} start={l(4, 0.8)} size={50} tex="36 = 15 + 14x" />
      <Eq y={545} start={l(5, 0.2)} size={50} tex="14x = 21" />
      <Eq y={630} start={l(5, 0.55)} size={50} tex="x = \dfrac{21}{14} = \dfrac{3}{2}" color={C.green} />
    </>
  );
};

/** Triangles lifted out of the figure: D at the origin, DA / DC along +x. */
const THETA = (() => {
  const [A, B, D] = [MAIN.A, MAIN.B, MAIN.D];
  const a: Pt = [A[0] - D[0], A[1] - D[1]];
  const b: Pt = [B[0] - D[0], B[1] - D[1]];
  return Math.acos((a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b));
})();
const pan = (ox: number, oy: number, k: number) => (len: number, ang: number): Pt => [ox + Math.cos(ang) * len * k, oy - Math.sin(ang) * len * k];

const Copy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, E] = [W(MAIN.A), W(MAIN.B), W(MAIN.C), W(MAIN.D), W(MAIN.E)];
  const l = (i: number, t = 0.2) => at(scene, i, t);
  const circO = 0.15 + 0.85 * ease(f, 4, 24);
  const rr = MAIN.R * UW;
  const o = (s: number) => ease(f, s, 10);
  const L = pan(930, 325, 45);
  const R = pan(1360, 325, 45);
  const [dL, aL, bL] = [L(0, 0), L(6, 0), L(3, THETA)];
  const [dR, cR, eR] = [R(0, 0), R(4, 0), R(2, THETA)];
  const p3 = l(3, 0.3);
  return (
    <>
      <Stage>
        <Fig g={MAIN} m={W} tri={ON} circ={ON} circO={circO} ad={ON} de={ON} pts={ON} dPt={ON} ePt={ON} labs={{ ab: ON, ac: ON, bc: ON }} br={ON}>
          <Seg a={Cc} b={E} color={C.ink} width={8} p={ease(f, l(0, 0.3), 18)} />
          <Poly pts={[A, B, D]} color={GREEN} fill={GREEN} fillOpacity={0.28} width={0.01} progress={ease(f, l(0, 0.5), 14)} />
          <Poly pts={[Cc, E, D]} color={C.blue} fill={C.blue} fillOpacity={0.28} width={0.01} progress={ease(f, l(0, 0.7), 14)} />
          {[30, 42, 54].map((r) => (
            <g key={r}>
              <Arc v={D} a={A} b={B} r={r} color={GREY} width={5} opacity={o(l(1, 0.4))} />
              <Arc v={D} a={Cc} b={E} r={r} color={GREY} width={5} opacity={o(l(1, 0.4))} />
            </g>
          ))}
          <CArc p={B} q={E} r={rr} color={PURPLE} width={14} opacity={pulse(f, l(2, 0.1), 60) > 0 ? 0.5 + 0.5 * Math.min(1, ease(f, l(2, 0.1), 10)) : 0} />
          <Arc v={A} a={add(A, unit(A, B), 100)} b={add(A, unit(A, D), 100)} r={90} color={GREEN} width={9} opacity={o(l(2, 0.45))} tick />
          <Arc v={Cc} a={add(Cc, unit(Cc, B), 100)} b={add(Cc, unit(Cc, E), 100)} r={70} color={GREEN} width={9} opacity={o(l(2, 0.65))} tick />
          <Lbl p={bdLab()} text="3" color={GREEN} />
          <Lbl p={dcLab()} text="4" color={C.blue} />
          <Lbl p={adLab()} text="6" color={C.green} />
          <Lbl p={deLab()} text="?" color={ORANGE} size={72} opacity={1 - o(l(5, 0.85))} />
          <Lbl p={deLab()} text="2" color={C.green} size={72} opacity={o(l(5, 0.85))} />
        </Fig>
        {/* lifted triangles */}
        <Poly pts={[dL, aL, bL]} color={GREEN} fill={GREEN} fillOpacity={0.28} width={7} progress={ease(f, p3, 20)} />
        <Poly pts={[dR, cR, eR]} color={C.blue} fill={C.blue} fillOpacity={0.28} width={7} progress={ease(f, p3 + 10, 20)} />
        <Lbl p={add(aL, [34, 0])} text="A" opacity={o(p3 + 20)} />
        <Lbl p={add(bL, [-8, -38])} text="B" opacity={o(p3 + 20)} />
        <Lbl p={add(dL, [-30, 28])} text="D" opacity={o(p3 + 20)} />
        <Lbl p={add(cR, [34, 0])} text="C" opacity={o(p3 + 30)} />
        <Lbl p={add(eR, [-8, -38])} text="E" opacity={o(p3 + 30)} />
        <Lbl p={add(dR, [-30, 28])} text="D" opacity={o(p3 + 30)} />
        <Lbl p={add(mid(dL, aL), [0, 42])} text="6" color={C.green} opacity={o(l(4, 0.25))} />
        <Lbl p={add(mid(dR, cR), [0, 42])} text="4" color={C.blue} opacity={o(l(4, 0.45))} />
        <Lbl p={add(mid(dL, bL), [-34, 0])} text="3" color={GREEN} opacity={o(l(5, 0.15))} />
        <Lbl p={add(mid(dR, eR), [-34, 0])} text="?" color={ORANGE} opacity={o(l(5, 0.4))} />
      </Stage>
      <Eq y={440} start={l(4, 0.3)} size={50} tex="6 \to 4" />
      <Eq y={440} x={1130} start={l(4, 0.65)} size={50} tex="\times \dfrac{4}{6} = \times \dfrac{2}{3}" />
      <Eq y={580} start={l(5, 0.2)} size={52} tex="3 \times \dfrac{2}{3} = 2" color={C.green} />
      <ChoiceRow y={735} start={() => ON} hi={at(scene, 5, 1.0)} />
      <AnswerBadge x={1640} y={640} tex="DE = 2" start={at(scene, 5, 1.0)} w={380} />
      <Confetti x={1640} y={640} start={at(scene, 5, 1.0)} seed={5} />
    </>
  );
};

// ----- Solution 2 -----
const Chords: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, E] = [W(MAIN.A), W(MAIN.B), W(MAIN.C), W(MAIN.D), W(MAIN.E)];
  const l = (i: number, t = 0.2) => at(scene, i, t);
  const l4 = l(4, 0.1);
  const fade = 1 - ease(f, l4, 12);
  const y3 = 335 + (105 - 335) * ease(f, l4 + 6, 20);
  const q = (s: number) => ease(f, s, 10);
  return (
    <>
      <Stage>
        <Fig g={MAIN} m={W} tri={ON} circ={ON} ad={ON} de={ON} pts={ON} dPt={ON} ePt={ON} labs={{ ab: ON, ac: ON, bc: ON }} br={ON}>
          <Seg a={Cc} b={E} color={C.ink} width={8} p={ease(f, l(1, 0.1), 14)} opacity={0.8} />
          <Poly pts={[A, B, D]} color={GREEN} fill={GREEN} fillOpacity={0.26} width={0.01} progress={ease(f, l(1, 0.3), 14)} />
          <Poly pts={[Cc, E, D]} color={C.blue} fill={C.blue} fillOpacity={0.26} width={0.01} progress={ease(f, l(1, 0.5), 14)} />
          <Glow a={A} b={E} color={ORANGE} start={l(2, 0.35)} />
          <Glow a={B} b={Cc} color={C.blue} start={l(2, 0.65)} />
          <Lbl p={bdLab()} text="3" color={GREEN} />
          <Lbl p={dcLab()} text="4" color={C.blue} />
          <Lbl p={adLab()} text="?" color={PURPLE} size={72} />
          <Lbl p={deLab()} text="?" color={ORANGE} size={72} />
          <Ring p={add(adLab(), [0, 0])} color={PURPLE} start={l4} r={30} />
          <Ring p={deLab()} color={ORANGE} start={l4 + 10} r={30} />
        </Fig>
      </Stage>
      <Eq y={110} start={l(1, 0.5)} tex="\dfrac{AD}{DC}=\dfrac{BD}{DE}" opacity={fade} />
      <Eq y={250} start={l(2, 0.3)} tex="AD \cdot DE = BD \cdot DC" opacity={fade} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: q(l(3, 0.3)) }}>
        <Eq y={y3} start={l(3, 0.3)} tex="AD \cdot DE = 3 \cdot 4 = 12" color={C.green} />
      </div>
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, E] = [W(MAIN.A), W(MAIN.B), W(MAIN.C), W(MAIN.D), W(MAIN.E)];
  const l = (i: number, t = 0.2) => at(scene, i, t);
  const o = (s: number) => ease(f, s, 10);
  const u = unit(A, E);
  const nR: Pt = [u[1], -u[0]];
  const off = (p: Pt, k: number) => add(p, nR, k);
  const rr = MAIN.R * UW;
  const l7 = l(7, 0.05);
  const rows = fadeTo(f, l7, 0, 12);
  const fly = ease(f, l(5, 0.1), 26);
  const bx = 1255;
  const by = (540 - 105) * fly + 112;
  return (
    <>
      <Stage>
        <Fig g={MAIN} m={W} tri={ON} circ={ON} ad={ON} de={ON} pts={ON} dPt={ON} dOff={[-36, -30]} ePt={ON} labs={{ ab: ON, ac: ON, bc: ON }} br={ON}>
          <Seg a={B} b={E} color={C.ink} width={8} p={ease(f, l(0, 0.2), 18)} />
          <Poly pts={[A, B, E]} color={PURPLE} fill={PURPLE} fillOpacity={0.14} width={6} progress={ease(f, l(0, 0.45), 16)} opacity={1 - 0.6 * o(l(0, 0.8))} />
          <Poly pts={[A, D, Cc]} color={C.blue} fill={C.blue} fillOpacity={0.18} width={6} progress={ease(f, l(0, 0.8), 16)} />
          <Arc v={A} a={add(A, unit(A, B), 100)} b={add(A, unit(A, D), 100)} r={90} color={GREEN} width={9} opacity={o(l(1, 0.1))} tick />
          <Arc v={A} a={add(A, unit(A, D), 100)} b={add(A, unit(A, Cc), 100)} r={90} color={GREEN} width={9} opacity={o(l(1, 0.1))} tick />
          <CArc p={A} q={B} r={rr} color={PURPLE} width={14} opacity={o(l(1, 0.35)) * 0.8} />
          {[52, 66].map((r) => (
            <g key={r}>
              <Arc v={E} a={A} b={B} r={r} color={PURPLE} width={6} opacity={o(l(1, 0.6))} />
              <Arc v={Cc} a={A} b={B} r={r} color={PURPLE} width={6} opacity={o(l(1, 0.75))} />
            </g>
          ))}
          <Lbl p={bdLab()} text="3" color={GREEN} />
          <Lbl p={dcLab()} text="4" color={C.blue} opacity={1 - o(l(4, 0.1))} />
          <Lbl p={add(adLab(-46), [0, 0])} text="?" color={PURPLE} size={72} opacity={1 - o(l(5, 0.85))} />
          <Lbl p={add(adLab(-46), [0, 0])} text="6" color={C.green} size={64} opacity={o(l(5, 0.85))} />
          <Lbl p={deLab()} text="?" color={ORANGE} size={72} opacity={1 - o(l(6, 0.85))} />
          <Lbl p={deLab()} text="2" color={C.green} size={72} opacity={o(l(6, 0.85))} />
          {/* AE = AD + DE */}
          <g opacity={o(l(4, 0.1))}>
            <Seg a={off(A, 46)} b={off(D, 46)} color={ORANGE} width={7} />
            <Seg a={off(D, 46)} b={off(E, 46)} color={C.green} width={7} />
            {[A, D, E].map((p, i) => {
              const a = off(p, 30);
              const b = off(p, 62);
              return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />;
            })}
            <Lbl p={off(lerp(A, D, 0.68), 88)} text="AD" color={ORANGE} size={44} />
            <Lbl p={off(mid(D, E), 118)} text="DE" color={C.green} size={44} />
          </g>
        </Fig>
      </Stage>
      <Eq y={105} start={ON} tex="AD \cdot DE = 12" color={C.green} />
      <div style={{ opacity: rows }}>
        <Eq y={185} start={l(2, 0.45)} tex="\dfrac{AB}{AD}=\dfrac{AE}{AC}" />
        <Eq y={325} start={l(3, 0.4)} size={50} tex="AD \cdot AE = 6 \cdot 8 = 48" />
        <Eq y={400} start={l(4, 0.5)} size={48} tex="48 = AD \cdot (AD + DE)" />
        <Eq y={470} start={l(4, 0.75)} size={48} tex="\phantom{48} = AD^2 + AD \cdot DE" />
        <Eq y={540} start={l(5, 0.45)} size={50} tex="48 = AD^2 + 12" />
        <Eq y={610} start={l(5, 0.7)} size={50} tex="AD^2 = 36,\ AD = 6" />
        <Eq y={680} start={l(6, 0.2)} size={50} tex="6 \cdot DE = 12" />
      </div>
      <Eq y={750} start={l(6, 0.55)} size={56} tex="DE = 2" color={C.green} />
      {fly > 0 && fly < 1 && (
        <div style={{ position: 'absolute', left: bx, top: by, color: C.green }}>
          <Tex tex="12" size={52} color={C.green} />
        </div>
      )}
      <AnswerBadge x={1560} y={775} tex="DE = 2" start={at(scene, 6, 0.92)} w={340} />
      <Card y={330} start={l7} color={C.green} w={900} h={190}>
        <div style={{ fontSize: 36, lineHeight: 1.3 }}>
          <div>Works for any triangle:</div>
          <Tex tex="AD^2 = AB \cdot AC - BD \cdot DC" size={52} />
        </div>
      </Card>
    </>
  );
};

// ----- Traps -----
const TrapCard: React.FC<{ y: number; x?: number; w?: number; start: number; letter: string; tex: string; color?: string }> = ({ y, x = PANEL, w = 900, start, letter, tex, color = C.red }) => (
  <Card y={y} x={x} w={w} start={start} color={color} h={96}>
    <div style={{ width: 54, height: 54, borderRadius: 14, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 24, fontSize: 36 }}>{letter}</div>
    <Tex tex={tex} size={50} color={color === C.red ? C.ink : color} />
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, E] = [W(MAIN.A), W(MAIN.B), W(MAIN.C), W(MAIN.D), W(MAIN.E)];
  const l = (i: number, t = 0.2) => at(scene, i, t);
  const ar = unit(D, E);
  const arN: Pt = [ar[1], -ar[0]];
  const arS = add(D, arN, 56);
  const arE = add(add(E, arN, 56), ar, 6);
  const ap = ease(f, l(3, 0.55), 18);
  return (
    <>
      <Stage>
        <Fig g={MAIN} m={W} tri={ON} circ={ON} ad={ON} de={ON} pts={ON} dPt={ON} ePt={ON} labs={{ ab: ON, ac: ON, bc: ON }} br={ON}>
          <Lbl p={bdLab()} text="3" color={GREEN} />
          <Lbl p={dcLab()} text="4" color={C.blue} />
          <Lbl p={adLab()} text="6" color={C.green} />
          <Lbl p={deLab()} text="2" color={C.green} size={64} />
          <Glow a={B} b={D} color={C.red} start={l(2, 0.15)} dur={50} />
          <Glow a={D} b={Cc} color={C.red} start={l(2, 0.55)} dur={50} />
          <Glow a={A} b={D} color={C.red} start={l(3, 0.15)} dur={50} />
          {ap > 0 && (
            <g opacity={ap} stroke={C.red} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1={arS[0]} y1={arS[1]} x2={arE[0]} y2={arE[1]} />
              <path d={`M ${add(add(arE, ar, -30), arN, 18).join(' ')} L ${arE.join(' ')} L ${add(add(arE, ar, -30), arN, -18).join(' ')}`} />
            </g>
          )}
        </Fig>
      </Stage>
      <TrapCard y={100} start={l(0, 0.4)} letter="A" tex="3 + 4 = 7,\ 7 - 6 = 1" />
      <Eq y={225} start={l(1, 0.15)} size={50} tex="6 + 2 = 8 \neq 7" color={C.red} />
      <Eq y={305} start={l(1, 0.6)} size={50} tex="6 \cdot 2 = 3 \cdot 4 = 12" color={C.green} />
      <TrapCard y={430} w={430} start={l(2, 0.15)} letter="C" tex="BD = 3" />
      <TrapCard y={430} x={PANEL + 470} w={430} start={l(2, 0.55)} letter="D" tex="DC = 4" />
      <TrapCard y={560} start={l(3, 0.1)} letter="E" tex="AD = 6" />
      <div style={{ position: 'absolute', left: PANEL, top: 680, ...fadeUp(f, l(3, 0.5)), fontSize: 40, fontWeight: 800, color: C.muted }}>one more step, to the circle</div>
    </>
  );
};

// ----- Variant -----
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={VAR} m={V} tri={0} circ={6} ad={10} de={14} pts={at(scene, 0, 0.05)} dPt={20} ePt={24} halves={at(scene, 0, 0.1)} labs={{ ab: at(scene, 0, 0.3), ac: at(scene, 0, 0.5), bc: at(scene, 0, 0.7) }} br={at(scene, 0, 0.7)}>
          <Lbl p={add(V(mid(VAR.D, VAR.E)), [-46, 0])} text="?" color={ORANGE} size={72} opacity={ease(f, at(scene, 1, 0.45), 10)} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 130, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
        <span><Mark on={at(scene, 0, 0.3)}>AB = 14</Mark>, <Mark on={at(scene, 0, 0.5)}>AC = 21</Mark>, <Mark on={at(scene, 0, 0.7)}>BC = 25</Mark>. </span>
        <span><Mark on={at(scene, 1, 0.2)}>How long is DE?</Mark></span>
      </div>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0.2) => at(scene, i, t);
  const o = (s: number) => ease(f, s, 10);
  const DEL = V(mid(VAR.D, VAR.E));
  return (
    <>
      <Stage>
        <Fig g={VAR} m={V} tri={ON} circ={ON} ad={ON} de={ON} pts={ON} dPt={ON} ePt={ON} halves={ON} labs={{ ab: ON, ac: ON, bc: ON }} br={ON}>
          {[1, 2, 3, 4].map((i) => {
            const t = V([i * 5, 0]);
            return <line key={i} x1={t[0]} y1={t[1] - 14} x2={t[0]} y2={t[1] + 14} stroke={i < 2 ? GREEN : i === 2 ? C.ink : C.ink} strokeWidth={5} opacity={o(l(0, 0.55) + i * 3)} />;
          })}
          <Lbl p={V([5, -1.5])} text="10" color={GREEN} opacity={o(l(1, 0.15))} />
          <Lbl p={V([17.5, -1.5])} text="15" color={C.blue} opacity={o(l(1, 0.35))} />
          <Lbl p={add(V(mid(VAR.A, VAR.D)), [-46, 0])} text="12" color={C.green} opacity={o(l(4, 0.4))} />
          <Lbl p={add(DEL, [-46, 0])} text="?" color={ORANGE} size={72} opacity={1 - o(l(5, 0.85))} />
          <Lbl p={add(DEL, [-70, 0])} text="25/2" color={C.green} size={52} opacity={o(l(5, 0.85))} />
        </Fig>
      </Stage>
      <Eq y={85} start={l(0, 0.1)} size={50} tex="\dfrac{14}{21} = \dfrac{2}{3}" />
      <Eq y={220} start={l(0, 0.5)} size={50} tex="2 + 3 = 5,\ 25 \div 5 = 5" />
      <Eq y={295} start={l(1, 0.4)} size={50} tex="10 \cdot 15 = 150" />
      <Eq y={370} start={l(2, 0.4)} size={50} tex="14 \cdot 21 = 294" />
      <Eq y={445} start={l(3, 0.4)} size={50} tex="AD^2 = 294 - 150 = 144" color={C.green} />
      <Eq y={520} start={l(3, 0.75)} size={40} tex="AD \cdot AE = AD^2 + AD \cdot DE" color={C.muted} />
      <Eq y={595} start={l(5, 0.1)} size={50} tex="12 \cdot DE = 150" />
      <Eq y={670} start={l(5, 0.45)} size={52} tex="DE = \dfrac{150}{12} = \dfrac{25}{2}" color={C.green} />
      <AnswerBadge x={1640} y={730} tex="DE = \dfrac{25}{2}" start={l(5, 1.0)} w={460} h={190} />
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, at(scene, 2, 0.05), 0);
  return (
    <>
      <div style={{ opacity: o }}>
        <Stage>
          <Fig {...FULL} halves={at(scene, 0, 0.1)} labs={{ ab: ON, ac: ON, bc: ON }}>
            <Lbl p={bdLab()} text="3" color={GREEN} opacity={ease(f, at(scene, 0, 0.5), 10)} />
            <Lbl p={dcLab()} text="4" color={C.blue} opacity={ease(f, at(scene, 0, 0.6), 10)} />
          </Fig>
          <Pluses start={at(scene, 1, 0.1)} strike={at(scene, 1, 0.5)} />
        </Stage>
        <Card y={110} start={at(scene, 0, 0.5)} color={C.green} w={900} h={170}>
          <div>
            <Tex tex="6 : 8 = 3 : 4" size={58} />
            <div style={{ fontSize: 34, color: C.muted, marginTop: 2 }}>the bisector splits the far side</div>
          </div>
        </Card>
        <Card y={320} start={at(scene, 1, 0.3)} color={PURPLE} w={900} h={170}>
          <div>
            <Tex tex="6 \cdot 2 = 3 \cdot 4" size={58} />
            <div style={{ fontSize: 34, color: C.muted, marginTop: 2 }}>crossing chords: multiply, don't add</div>
          </div>
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-split': Split,
  'sol1-height': Height,
  'sol1-copy': Copy,
  'sol2-chords': Chords,
  'sol2-big': Big,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(true),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + the figure, no answer, no captions.
export const Thumb: React.FC = () => {
  const m = mk(70, 508, 68);
  const g = MAIN;
  const [A, B, Cc, D, E, O] = [m(g.A), m(g.B), m(g.C), m(g.D), m(g.E), m(g.O)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Add Them', <span key="n" style={{ color: C.red }}>Up?</span>]}>
      <svg viewBox="0 0 680 650" style={{ width: '100%', height: '100%' }}>
        <circle cx={O[0]} cy={O[1]} r={g.R * 68} fill="none" stroke={CIRC} strokeWidth={9} />
        <Poly pts={[A, B, Cc]} color={C.ink} fill={C.primary} fillOpacity={0.12} width={10} />
        <Seg a={A} b={D} color={ORANGE} width={11} />
        <Seg a={D} b={E} color={ORANGE} width={20} />
        <Arc v={A} a={add(A, unit(A, B), 100)} b={add(A, unit(A, D), 100)} r={78} color={GREEN} width={10} opacity={1} tick />
        <Arc v={A} a={add(A, unit(A, D), 100)} b={add(A, unit(A, Cc), 100)} r={78} color={GREEN} width={10} opacity={1} tick />
        <Lbl p={add(mid(A, B), [-44, -6])} text="6" size={60} />
        <Lbl p={add(mid(A, Cc), [48, -6])} text="8" size={60} />
        {/* the 7 spans all of BC, not just DC */}
        <path d={`M ${B[0] + 26} ${B[1] - 38} v 24 M ${B[0] + 26} ${B[1] - 26} H ${Cc[0] - 46} M ${Cc[0] - 46} ${B[1] - 38} v 24`} stroke={C.ink} strokeWidth={5} fill="none" />
        <Lbl p={add([(B[0] + Cc[0]) / 2, B[1]], [62, -68])} text="7" size={60} />
        <Lbl p={add(mid(D, E), [-58, 0])} text="?" color={ORANGE} size={130} />
      </svg>
    </ThumbFrame>
  );
};
