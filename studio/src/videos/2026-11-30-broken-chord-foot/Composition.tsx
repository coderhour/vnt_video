import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C as K } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-broken-chord-foot';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (px on the 1920x1080 frame, y down; exact values from verify.py) ----------
type G = { A: Pt; B: Pt; M: Pt; F: Pt; P: Pt; C: Pt; O: Pt; r: number; tA: string; tB: string; mOff?: Pt };
const MAIN: G = { A: [253, 560.4], B: [326, 232.4], M: [452, 131.4], F: [452, 232.4], P: [578, 232.4], C: [914, 232.4], O: [620, 470], r: 378, tA: '8', tB: '14' };
const VAR: G = { A: [284, 474.5], B: [347, 274.1], M: [515, 150.8], F: [515, 274.1], P: [683, 274.1], C: [893, 274.1], O: [620, 470], r: 336, tA: '5', tB: '13', mOff: [38, -30] };

const GREEN = K.primary; // chord AB
const VIO = K.violet; // chord BC
const RED = K.red;
const OK = K.green;
const AMB = K.amber;
const GREY = '#9aa1b2';

const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

// ---------- drawing helpers (inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; cap?: 'round' | 'butt' }> = ({ a, b, color, w = 10, o = 1, dash, cap = 'round' }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap={cap} opacity={o} strokeDasharray={dash} />;

const Poly: React.FC<{ pts: Pt[]; fill: string; o?: number }> = ({ pts, fill, o = 1 }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={o} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = K.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={K.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 34 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

/** n equal tick marks across the middle of segment pq. */
const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const [mx, my] = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 15;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 17} y1={cy + ux * 17} x2={cx + uy * 17} y2={cy - ux * 17} />;
      })}
    </g>
  );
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
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={K.ink} strokeWidth={5} opacity={o} />;
};

/** A curly brace under a horizontal span, tip pointing down, label below. */
const Brace: React.FC<{ x1: number; x2: number; y: number; label: string; color: string; o: number; ls?: number }> = ({ x1, x2, y, label, color, o, ls = 48 }) => {
  if (o <= 0) return null;
  const xm = (x1 + x2) / 2;
  const d = `M ${x1} ${y} Q ${x1} ${y + 16} ${x1 + 14} ${y + 16} L ${xm - 14} ${y + 16} Q ${xm} ${y + 16} ${xm} ${y + 32} Q ${xm} ${y + 16} ${xm + 14} ${y + 16} L ${x2 - 14} ${y + 16} Q ${x2} ${y + 16} ${x2} ${y}`;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[xm, y + 72]} text={label} color={color} size={ls} />
    </g>
  );
};

/** Clockwise (on screen) arc of the circle from p to q; `prog` draws it. */
const arcD = (g: G, p: Pt, q: Pt) => {
  const a = Math.atan2(p[1] - g.O[1], p[0] - g.O[0]);
  const b = Math.atan2(q[1] - g.O[1], q[0] - g.O[0]);
  let d = b - a;
  while (d < 0) d += Math.PI * 2;
  return `M ${p[0]} ${p[1]} A ${g.r} ${g.r} 0 ${d > Math.PI ? 1 : 0} 1 ${q[0]} ${q[1]}`;
};
const Arc: React.FC<{ g: G; p: Pt; q: Pt; color: string; w?: number; prog: number; o?: number }> = ({ g, p, q, color, w = 14, prog, o = 1 }) =>
  prog <= 0 || o <= 0 ? null : <path d={arcD(g, p, q)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} opacity={o} />;

/** Angle wedge at vertex v between directions to p1 and p2. */
const bis = (v: Pt, p1: Pt, p2: Pt, d: number): Pt => {
  const n = (p: Pt): Pt => {
    const l = Math.hypot(p[0] - v[0], p[1] - v[1]);
    return [(p[0] - v[0]) / l, (p[1] - v[1]) / l];
  };
  const a = n(p1), b = n(p2);
  const s: Pt = [a[0] + b[0], a[1] + b[1]];
  const l = Math.hypot(s[0], s[1]);
  return [v[0] + (s[0] / l) * d, v[1] + (s[1] / l) * d];
};

const Wedge: React.FC<{ v: Pt; p1: Pt; p2: Pt; r?: number; color: string; o: number; label?: string; lab?: Pt; fillOp?: number }> = ({ v, p1, p2, r = 150, color, o, label, lab, fillOp = 0 }) => {
  if (o <= 0) return null;
  const u = (p: Pt): Pt => {
    const l = Math.hypot(p[0] - v[0], p[1] - v[1]);
    return [(p[0] - v[0]) / l, (p[1] - v[1]) / l];
  };
  const u1 = u(p1);
  const u2 = u(p2);
  let d = Math.atan2(u2[1], u2[0]) - Math.atan2(u1[1], u1[0]);
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  const a: Pt = [v[0] + u1[0] * r, v[1] + u1[1] * r];
  const b: Pt = [v[0] + u2[0] * r, v[1] + u2[1] * r];
  return (
    <g opacity={o}>
      {fillOp > 0 && <path d={`M ${v[0]} ${v[1]} L ${a[0]} ${a[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${b[0]} ${b[1]} Z`} fill={color} fillOpacity={fillOp} stroke="none" />}
      <path d={`M ${a[0]} ${a[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
      {fillOp > 0 && <path d={`M ${a[0]} ${a[1]} L ${v[0]} ${v[1]} L ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" opacity={0.9} />}
      {label && lab && (
        <>
          <circle cx={lab[0]} cy={lab[1]} r={34} fill="#fff" stroke={color} strokeWidth={6} />
          <Lbl p={lab} text={label} color={color} size={52} />
        </>
      )}
    </g>
  );
};

type FigOpts = { g: G; ls?: number; chords?: number; tags?: number; letters?: number; mf?: number; dashMF?: boolean; hideF?: boolean; under?: React.ReactNode; tagDx?: number; bcUp?: number; abTag?: number; dim?: number; rm?: number; children?: React.ReactNode };

/** The circle with chords AB (green), BC (purple), M, the perpendicular MF with its right-angle mark, and labels. Overlays go in `children`. */
const Fig: React.FC<FigOpts> = ({ g, ls = 48, chords = 1, tags = 1, letters = 1, mf = 1, dashMF = false, hideF = false, under, tagDx = 40, bcUp = 37, abTag = 1, dim = 1, rm = 22, children }) => {
  const { A, B, M, F, C: Cp, O, r } = g;
  const mAB = mid(A, B);
  return (
    <g opacity={dim}>
      <circle cx={O[0]} cy={O[1]} r={r} fill={K.card} stroke="#c3c8d6" strokeWidth={ls > 48 ? 10 : 6} />
      {under}
      <Seg a={A} b={lerp(A, B, chords)} color={GREEN} w={ls > 48 ? 14 : 10} />
      <Seg a={B} b={lerp(B, Cp, chords)} color={VIO} w={ls > 48 ? 14 : 10} />
      <Seg a={M} b={lerp(M, F, mf)} color={K.ink} w={ls > 48 ? 14 : 10} dash={dashMF ? '16 12' : undefined} cap={dashMF ? 'butt' : 'round'} />
      {!hideF && <RightMark at={F} toward={M} along={Cp} o={mf} s={rm} />}
      <Dot p={M} color={K.ink} r={ls > 48 ? 14 : 11} o={mf} />
      <Lbl p={[A[0] - 43, A[1] + 15]} text="A" size={ls} o={letters} />
      <Lbl p={[B[0] - 36, B[1] - 22]} text="B" size={ls} o={letters} />
      <Lbl p={g.mOff ? [M[0] + g.mOff[0], M[1] + g.mOff[1]] : [M[0], M[1] - 39]} text="M" size={ls} o={letters} />
      <Lbl p={[Cp[0] + 41, Cp[1] - 7]} text="C" size={ls} o={letters} />
      {!hideF && <Lbl p={[F[0], F[1] + 53]} text="F" size={ls} o={mf * letters} />}
      <Lbl p={[mAB[0] + (ls > 48 ? tagDx + 10 : tagDx), mAB[1] + 4]} text={g.tA} color={GREEN} size={ls} o={tags * abTag} />
      <Lbl p={[mid(B, Cp)[0] + 140, B[1] - bcUp]} text={g.tB} color={VIO} size={ls} o={tags} />
      {children}
    </g>
  );
};

// ---------- right-panel helpers ----------
const PX = 1060;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 52, color = K.ink, out }) => {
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

const Note: React.FC<{ y: number; start: number; children: React.ReactNode; color?: string; size?: number; x?: number; w?: number; out?: number }> = ({ y, start, children, color = K.ink, size = 48, x = PX, w = 820, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </Text>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = OK }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Title: React.FC<{ children: React.ReactNode; color?: string; y?: number }> = ({ children, color = VIO, y = 120 }) => {
  const f = useCurrentFrame();
  return (
    <Text x={PX} y={y} w={820} size={56} weight={900} color={color} style={fadeUp(f, 4)}>
      {children}
    </Text>
  );
};

const CH = ['3', '7', '11', '15', '22'];
/** Small answer-choice row. states: 0 plain, 1 red, 2 green. */
const ChoiceRow: React.FC<{ x: number; y: number; start: number; states?: number[]; gap?: number }> = ({ x, y, start, states = [0, 0, 0, 0, 0], gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const st = states[i] ?? 0;
        return (
          <div key={c} style={{ background: st === 2 ? OK : st === 1 ? RED : K.card, color: st ? '#fff' : K.ink, borderRadius: 18, padding: '10px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: 32, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const TX = (s: string) => <Tex tex={s} size={46} />;

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const mid_: Pt = [620, 232.4];
  const dot = ease(f, at(scene, 0, 0.55), 8) * (1 - ease(f, at(scene, 1, 0.75), 10));
  const tag = ease(f, at(scene, 0, 0.6), 10) * (1 - ease(f, at(scene, 1, 0.95), 10) * 0.55);
  const strike = ease(f, at(scene, 1, 0.3), 12);
  return (
    <>
      <Stage>
        <Fig g={g} chords={ease(f, 0, 6)}>
          <Dot p={mid_} color={RED} r={16} o={dot} />
          <g opacity={tag}>
            <Lbl p={[760, 312]} text="CF = 7?" color={RED} size={64} />
            <line x1={640} y1={312} x2={880} y2={312} stroke={RED} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - strike} />
          </g>
        </Fig>
      </Stage>
      <Text x={PX} y={380} w={820} size={120} weight={900} style={fadeUp(f, 6)}>
        Find <span style={{ color: VIO }}>CF</span>
      </Text>
      <Text x={PX} y={540} w={820} size={48} weight={700} color={K.muted} style={fadeUp(f, 12)}>
        an arc midpoint and a perpendicular
      </Text>
    </>
  );
};

const QuestionCard: React.FC<{ scene: Scene; show?: boolean }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: PX, top: 120, width: 820, boxSizing: 'border-box', background: K.card, borderRadius: 32, padding: '28px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Points {TX('A')}, {TX('B')} and {TX('C')} lie on a circle in that order, with <Mark on={at(scene, 2, 0.1)}>{TX('AB=8')}</Mark> and <Mark on={at(scene, 2, 0.6)}>{TX('BC=14')}</Mark>. Point {TX('M')} is the{' '}
        <Mark on={at(scene, 3, 0.3)}>midpoint of the arc</Mark> from {TX('A')} to {TX('C')} that passes through {TX('B')}, and {TX('F')} is the{' '}
        <Mark on={at(scene, 4, 0.2)}>foot of the perpendicular</Mark> from {TX('M')} to line {TX('BC')}. What is <Mark on={at(scene, 4, 0.7)}>{TX('CF')}</Mark>?
      </div>
      <ChoiceRow x={PX} y={700} start={at(scene, 5, 0)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const pA = pulse(f, at(scene, 1, 0.35), at(scene, 1, 0.5));
  const pB = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.65));
  const pC = pulse(f, at(scene, 1, 0.65), at(scene, 1, 0.82));
  const pAB = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.4));
  const pBC = pulse(f, at(scene, 2, 0.55), at(scene, 2, 0.9));
  const arc = ease(f, at(scene, 3, 0.25), 36);
  const pM = pulse(f, at(scene, 3, 0.7), at(scene, 3, 0.95));
  const pMF = pulse(f, at(scene, 4, 0.1), at(scene, 4, 0.45));
  const cf = ease(f, at(scene, 4, 0.55), 10);
  const chIdx = (i: number) => pulse(f, at(scene, 5, 0.05 + i * 0.17), at(scene, 5, 0.2 + i * 0.17));
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Seg a={g.A} b={g.B} color={GREEN} w={20} o={pAB} />
          <Seg a={g.B} b={g.C} color={VIO} w={20} o={pBC} />
          <Arc g={g} p={g.A} q={g.B} color={GREEN} w={16} prog={Math.min(1, arc * 3)} />
          <Arc g={g} p={g.B} q={g.M} color={AMB} w={16} prog={Math.max(0, Math.min(1, arc * 3 - 1))} />
          <Arc g={g} p={g.M} q={g.C} color={VIO} w={16} prog={Math.max(0, Math.min(1, arc * 3 - 2))} />
          <Ring p={g.A} color={K.ink} o={pA} />
          <Ring p={g.B} color={K.ink} o={pB} />
          <Ring p={g.C} color={K.ink} o={pC} />
          <Ring p={g.M} color={AMB} o={pM} r={40} />
          <Seg a={g.M} b={g.F} color={AMB} w={20} o={pMF * 0.8} />
          <Ring p={g.F} color={AMB} o={pMF} />
          <Lbl p={[683, 292]} text="CF = ?" color={K.ink} size={56} o={cf} />
          <Seg a={g.F} b={g.C} color={K.ink} w={14} o={cf * 0.5} />
        </Fig>
      </Stage>
      <QuestionCard scene={scene} />
      <ChoiceHi f={f} idx={chIdx} />
    </>
  );
};

const ChoiceHi: React.FC<{ f: number; idx: (i: number) => number }> = ({ idx }) => {
  // soft highlight sweeping over the choice chips as they are read
  return (
    <>
      {CH.map((_, i) => {
        const o = idx(i);
        if (o <= 0) return null;
        const x = PX + [0, 160, 330, 530, 720][i];
        return <div key={i} style={{ position: 'absolute', left: x - 6, top: 694, width: [150, 170, 190, 190, 180][i], height: 80, borderRadius: 20, border: `5px solid ${VIO}`, opacity: o }} />;
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const trace = ease(f, at(scene, 0, 0.08), 40);
  const bend = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.8));
  const arcP = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.55));
  const halfway = ease(f, at(scene, 1, 0.12), 10);
  const fc = ease(f, at(scene, 1, 0.6), 12);
  const p1 = Math.min(1, trace * 2);
  const p2 = Math.max(0, Math.min(1, trace * 2 - 1));
  const cardOut = 1 - ease(f, 0, 10);
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Seg a={g.A} b={lerp(g.A, g.B, p1)} color={GREEN} w={20} o={trace > 0 ? 1 : 0} />
          <Seg a={g.B} b={lerp(g.B, g.C, p2)} color={VIO} w={20} o={p2 > 0 ? 1 : 0} />
          <Ring p={g.B} color={K.ink} o={bend} r={40} />
          <Arc g={g} p={g.A} q={g.M} color={AMB} w={18} prog={1} o={arcP * 0.9} />
          <Arc g={g} p={g.M} q={g.C} color={AMB} w={18} prog={1} o={arcP * 0.9} />
          <Lbl p={[690, 52]} text="M = halfway" color={AMB} size={48} o={halfway} />
          <Seg a={g.F} b={g.C} color={K.ink} w={20} o={fc} />
          <Lbl p={[683, 292]} text="?" color={K.ink} size={72} o={fc} />
        </Fig>
      </Stage>
      <div style={{ opacity: cardOut }}>
        <QuestionCard scene={scene} />
      </div>
      <Note y={170} start={at(scene, 0, 0.1)} color={K.ink}>
        The bent path <span style={{ color: GREEN }}>A</span> to <span style={{ color: VIO }}>B</span> to <span style={{ color: VIO }}>C</span>
      </Note>
      <Eq y={270} start={at(scene, 0, 0.5)} size={64} tex={'\\color{#0cc281}{8}\\;+\\;\\color{#7b61ff}{14}'} />
      <Note y={420} start={at(scene, 1, 0.12)} color={K.ink}>
        <span style={{ color: AMB }}>M</span> is halfway along the arc
      </Note>
      <Note y={520} start={at(scene, 1, 0.6)} color={K.ink}>
        Goal: the length <span style={{ color: K.ink, textDecoration: 'underline' }}>CF</span>
      </Note>
    </>
  );
};

const makePause = (g: G, headline: string, extra: React.ReactNode, showChoices: boolean, mfDraw = true): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} hideF={false} mf={mfDraw ? 1 : 0}>
          {g === VAR && <Lbl p={[490, 400]} text="BF = ?" color={K.ink} size={48} />}
          {g === MAIN && (
            <>
              <Seg a={g.F} b={g.C} color={K.ink} w={14} o={0.5} />
              <Lbl p={[683, 292]} text="CF = ?" color={K.ink} size={56} />
            </>
          )}
        </Fig>
      </Stage>
      {showChoices && <ChoiceRow x={PX} y={130} start={4} />}
      <Text x={PX} y={showChoices ? 240 : 130} w={820} size={56} weight={900} style={fadeUp(f, 6)}>
        {headline}
      </Text>
      {extra}
      <Countdown scene={scene} seconds={5} x={1470} y={showChoices ? 610 : 600} tick={TICK} />
    </>
  );
};

const Try1 = makePause(MAIN, 'How long is CF?', null, true);
const Try2 = makePause(
  VAR,
  'Now AB = 5 and BC = 13. Find BF.',
  null,
  false,
);

// ---------- Solution 1 ----------
const SideTri = (g: G) => ({ MAB: [g.M, g.A, g.B] as Pt[], MCP: [g.M, g.C, g.P] as Pt[], MBP: [g.M, g.B, g.P] as Pt[] });

const Sol1Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  // L1: ghost of AB slides from AB onto PC (A -> P, B -> C), then fades
  const slide = ease(f, at(scene, 0, 0.35), 40);
  const ghostO = (f >= at(scene, 0, 0.3) ? 1 : 0) * (1 - ease(f, at(scene, 1, 0.0), 10));
  const gA = lerp(g.A, g.P, slide);
  const gB = lerp(g.B, g.C, slide);
  const eq = ease(f, at(scene, 1, 0.3), 30);
  const chords = ease(f, at(scene, 2, 0.15), 26);
  const solid = ease(f, at(scene, 2, 0.5), 12);
  const tick = ease(f, at(scene, 2, 0.75), 8);
  const pO = ease(f, at(scene, 3, 0.2), 10);
  const bp = ease(f, at(scene, 4, 0.2), 12);
  return (
    <>
      <Stage>
        <Fig g={g} tagDx={78} bcUp={77}>
          <Seg a={gA} b={gB} color={GREEN} w={14} o={ghostO * 0.75} />
          <Arc g={g} p={g.A} q={g.M} color={AMB} w={18} prog={eq} o={0.75} />
          <Arc g={g} p={g.M} q={g.C} color="#ffd27a" w={18} prog={eq} />
          <Seg a={g.M} b={lerp(g.M, g.A, chords)} color={GREY} w={8} dash="14 10" o={1 - solid} />
          <Seg a={g.M} b={lerp(g.M, g.C, chords)} color={GREY} w={8} dash="14 10" o={1 - solid} />
          <Seg a={g.M} b={g.A} color={AMB} w={9} o={solid} />
          <Seg a={g.M} b={g.C} color={AMB} w={9} o={solid} />
          <Ticks p={g.M} q={g.A} n={1} color={AMB} o={tick} />
          <Ticks p={g.M} q={g.C} n={1} color={AMB} o={tick} />
          <Seg a={g.P} b={g.C} color={GREEN} w={18} o={pO} />
          <Dot p={g.P} color={K.ink} r={11} o={pO} />
          <Lbl p={[g.P[0], g.P[1] + 53]} text="P" o={pO} />
          <Brace x1={g.P[0]} x2={g.C[0]} y={322} label="8" color={GREEN} o={pO} />
          <Brace x1={g.B[0]} x2={g.P[0]} y={322} label="6" color={VIO} o={bp} />
        </Fig>
      </Stage>
      <Title>Copy the short piece</Title>
      <Pill x={PX} y={225} color={AMB} style={{ ...fadeUp(f, at(scene, 1, 0.3)), fontSize: 44 }}>
        equal arcs
      </Pill>
      <Eq y={340} start={at(scene, 2, 0.5)} tex={'MA = MC'} size={60} />
      <Eq y={450} start={at(scene, 3, 0.35)} tex={'CP = AB = 8'} size={60} />
      <Eq y={560} start={at(scene, 4, 0.3)} tex={'BP = 14 - 8 = 6'} size={60} />
    </>
  );
};

const Sol1Congruent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = SideTri(g);
  const fill = ease(f, at(scene, 0, 0.3), 16);
  const dashed = ease(f, at(scene, 0, 0.55), 14);
  const tk1 = ease(f, at(scene, 1, 0.1), 8);
  const tk2 = ease(f, at(scene, 1, 0.55), 8);
  const wq = ease(f, at(scene, 2, 0.45), 10);
  const hl = ease(f, at(scene, 3, 0.15), 30);
  const rays = ease(f, at(scene, 3, 0.35), 20);
  const same = ease(f, at(scene, 4, 0.1), 12);
  const flash = pulse(f, at(scene, 5, 0.5), at(scene, 5, 0.85));
  return (
    <>
      <Stage>
        <Fig
          g={g}
          tagDx={78}
          bcUp={77}
          under={
            <>
              <Poly pts={t.MAB} fill="rgba(12,194,129,0.30)" o={fill} />
              <Poly pts={t.MCP} fill="rgba(123,97,255,0.22)" o={fill} />
              <Poly pts={t.MAB} fill="rgba(245,159,10,0.35)" o={flash} />
              <Poly pts={t.MCP} fill="rgba(245,159,10,0.35)" o={flash} />
            </>
          }
        >
          <Seg a={g.M} b={g.A} color={AMB} w={9} />
          <Seg a={g.M} b={g.C} color={AMB} w={9} />
          <Seg a={g.M} b={g.B} color={GREY} w={7} dash="12 9" o={dashed} />
          <Seg a={g.M} b={g.P} color={GREY} w={7} dash="12 9" o={dashed} />
          <Dot p={g.P} color={K.ink} r={11} o={fill} />
          <Lbl p={[g.P[0], g.P[1] + 53]} text="P" o={fill} />
          <Ticks p={g.M} q={g.A} n={1} color={AMB} o={tk1} />
          <Ticks p={g.M} q={g.C} n={1} color={AMB} o={tk1} />
          <Ticks p={g.A} q={g.B} n={2} color={GREEN} o={tk2} />
          <Ticks p={g.P} q={g.C} n={2} color={GREEN} o={tk2} />
          <Seg a={g.P} b={g.C} color={GREEN} w={14} o={fill} />
          <Seg a={g.A} b={g.B} color={GREEN} w={10} />
          <Arc g={g} p={g.B} q={g.M} color={AMB} w={22} prog={hl} />
          <Seg a={g.A} b={g.M} color={AMB} w={14} o={rays * 0.45} />
          <Seg a={g.C} b={g.M} color={AMB} w={14} o={rays * 0.45} />
          <Wedge v={g.A} p1={g.M} p2={g.B} r={300} color={RED} o={wq * (1 - same)} fillOp={0.35} label="?" lab={bis(g.A, g.M, g.B, 200)} />
          <Wedge v={g.C} p1={g.M} p2={g.P} r={300} color={RED} o={wq * (1 - same)} fillOp={0.35} label="?" lab={bis(g.C, g.M, g.P, 200)} />
          <Wedge v={g.A} p1={g.M} p2={g.B} r={300} color={AMB} o={same} fillOp={0.4} />
          <Wedge v={g.C} p1={g.M} p2={g.P} r={300} color={AMB} o={same} fillOp={0.4} />
        </Fig>
      </Stage>
      <Eq y={130} start={at(scene, 1, 0.1)} tex={'MA = MC'} size={56} />
      <Eq y={225} start={at(scene, 1, 0.55)} tex={'AB = CP = 8'} size={56} />
      <Eq y={360} start={at(scene, 4, 0.1)} tex={'\\angle MAB = \\angle MCP'} size={56} />
      <Eq y={470} start={at(scene, 5, 0.1)} tex={'\\triangle MAB \\cong \\triangle MCP'} size={60} color={OK} />
      <Pill x={PX} y={590} color={VIO} style={{ ...fadeUp(f, at(scene, 5, 0.35)), fontSize: 48 }}>
        SAS
      </Pill>
      <Note y={690} start={at(scene, 3, 0.4)} out={at(scene, 4, 0.1)} color={AMB}>
        both angles cut off arc MB
      </Note>
    </>
  );
};

const Sol1Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = SideTri(g);
  const fadeOld = 1 - ease(f, at(scene, 0, 0.5), 14);
  const mbp = ease(f, at(scene, 0, 0.5), 14);
  const tk = ease(f, at(scene, 0, 0.4), 8);
  const mfHi = pulse(f, at(scene, 1, 0.25), at(scene, 1, 0.8));
  const bpb = (1 - ease(f, at(scene, 2, 0.1), 10)) * ease(f, 0, 6);
  const halves = ease(f, at(scene, 2, 0.15), 12);
  const cp = ease(f, at(scene, 3, 0.05), 12);
  const final = ease(f, at(scene, 4, 0.05), 12);
  return (
    <>
      <Stage>
        <Fig
          g={g}
          tagDx={78}
          bcUp={77}
          abTag={0}
          under={
            <>
              <Poly pts={t.MAB} fill="rgba(12,194,129,0.30)" o={fadeOld} />
              <Poly pts={t.MCP} fill="rgba(123,97,255,0.22)" o={fadeOld} />
              <Poly pts={t.MBP} fill="rgba(60,131,246,0.28)" o={mbp} />
            </>
          }
        >
          <Seg a={g.M} b={g.A} color={AMB} w={8} o={0.4} />
          <Seg a={g.M} b={g.C} color={AMB} w={8} o={0.4} />
          <Seg a={g.P} b={g.C} color={GREEN} w={16} />
          <Seg a={g.M} b={g.B} color={K.blue} w={10} />
          <Seg a={g.M} b={g.P} color={K.blue} w={10} />
          <Ticks p={g.M} q={g.B} n={3} color={K.blue} o={tk} />
          <Ticks p={g.M} q={g.P} n={3} color={K.blue} o={tk} />
          <Seg a={g.M} b={g.F} color={K.ink} w={16} o={mfHi * 0.9} />
          <Dot p={g.P} color={K.ink} r={11} />
          <Lbl p={[g.P[0], g.P[1] + 53]} text="P" />
          <Brace x1={g.B[0]} x2={g.P[0]} y={322} label="6" color={VIO} o={bpb} />
          <Brace x1={g.B[0]} x2={g.F[0]} y={322} label="3" color={VIO} o={halves} />
          <Brace x1={g.F[0]} x2={g.P[0]} y={322} label="3" color={VIO} o={halves} />
          <Brace x1={g.P[0]} x2={g.C[0]} y={322} label="8" color={GREEN} o={1} />
          <Seg a={g.F} b={g.C} color={OK} w={12} o={cp * 0.0} />
        </Fig>
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.5)} tex={'MB = MP'} size={56} />
      <Note y={225} start={at(scene, 1, 0.1)} size={44} color={K.blue}>
        two equal sides: the perpendicular halves the base
      </Note>
      <Eq y={400} start={at(scene, 2, 0.4)} tex={'BF = FP = 3'} size={56} />
      <Eq y={500} start={at(scene, 3, 0.1)} tex={'CF = CP + PF = 8 + 3 = 11'} size={48} />
      <div style={{ opacity: final }}>
        <Eq y={625} start={at(scene, 4, 0.1)} tex={'CF = 11'} size={72} color={OK} x={PX + 20} />
      </div>
      <Boxed x={PX} y={606} w={430} h={112} start={at(scene, 4, 0.12)} />
      <ChoiceRow x={PX} y={745} start={at(scene, 4, 0.2)} states={[0, 0, 2, 0, 0]} />
      <Chime start={at(scene, 4, 0.82)} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const pFB = ease(f, at(scene, 0, 0.15), 14);
  const pBA = ease(f, at(scene, 0, 0.3), 16);
  const pFC = ease(f, at(scene, 0, 0.6), 20);
  const glow = 0.55 + 0.45 * Math.abs(Math.sin(f * 0.18));
  const glowOn = ease(f, at(scene, 1, 0.1), 8);
  const left = 1 - ease(f, at(scene, 5, 0.0), 10);
  const side = ease(f, at(scene, 5, 0.1), 14);
  const dimMain = 1 - 0.55 * ease(f, at(scene, 5, 0.0), 12);
  // side figure
  const O: Pt = [1470, 380];
  const r = 130;
  const pt = (deg: number): Pt => [O[0] + r * Math.cos((deg * Math.PI) / 180), O[1] + r * Math.sin((deg * Math.PI) / 180)];
  const sA = pt(200);
  const sB = pt(270);
  const sC = pt(340);
  const bcHi = ease(f, at(scene, 6, 0.15), 14);
  return (
    <>
      <Stage>
        <Fig g={g} dim={dimMain} under={null}>
          <Seg a={g.F} b={lerp(g.F, g.B, pFB)} color={GREEN} w={18} o={pFB > 0 ? 1 : 0} />
          <Seg a={g.B} b={lerp(g.B, g.A, pBA)} color={GREEN} w={18} o={pBA > 0 ? 1 : 0} />
          <Seg a={g.F} b={lerp(g.F, g.C, pFC)} color={VIO} w={18} o={pFC > 0 ? 1 : 0} />
          <Lbl p={[389, 190]} text="3" color={GREEN} o={pFB} />
          <Lbl p={[683, 292]} text="11" color={VIO} o={pFC} />
          <Seg a={g.F} b={g.B} color={AMB} w={10} o={glowOn * glow * left} />
          <Seg a={g.B} b={g.A} color={AMB} w={10} o={glowOn * glow * left} />
          <Seg a={g.F} b={g.C} color={AMB} w={10} o={glowOn * glow * left} />
          <Ring p={g.F} color={AMB} o={glowOn * left} r={30} />
        </Fig>
        <g opacity={side}>
          <circle cx={O[0]} cy={O[1]} r={r} fill={K.card} stroke="#c3c8d6" strokeWidth={6} />
          <Seg a={sA} b={sB} color={GREEN} w={10} />
          <Seg a={sB} b={sC} color={VIO} w={10} />
          <Seg a={sB} b={sC} color={OK} w={18} o={bcHi * 0.6} />
          <Ticks p={sA} q={sB} n={1} color={K.ink} o={1} />
          <Ticks p={sB} q={sC} n={1} color={K.ink} o={1} />
          <Dot p={sB} color={K.ink} r={12} />
          <Lbl p={[sA[0] - 36, sA[1] + 8]} text="A" />
          <Lbl p={[sC[0] + 38, sC[1] + 8]} text="C" />
          <Lbl p={[sB[0], sB[1] - 52]} text="M = B" color={AMB} size={48} />
        </g>
      </Stage>
      <div style={{ opacity: left }}>
        <Eq y={140} start={at(scene, 0, 0.55)} tex={'FB + BA = 3 + 8 = 11'} size={56} />
        <Pill x={PX} y={250} color={AMB} style={{ ...fadeUp(f, at(scene, 1, 0.2)), fontSize: 44 }}>
          two equal halves
        </Pill>
        <Pill x={PX} y={345} color={VIO} style={{ ...fadeUp(f, at(scene, 2, 0.45)), fontSize: 42 }}>
          Archimedes' broken chord theorem
        </Pill>
        <div style={{ position: 'absolute', left: PX, top: 440, width: 820, boxSizing: 'border-box', background: K.card, border: `5px solid ${AMB}`, borderRadius: 24, padding: '18px 30px', fontSize: 42, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, at(scene, 3, 0.3)) }}>
          <span style={{ color: AMB }}>M</span> halves the arc through the bend, so its foot on the <span style={{ color: VIO }}>LONGER</span> chord halves the path
        </div>
        <Eq y={660} start={at(scene, 4, 0.2)} tex={'CF = \\dfrac{8+14}{2} = \\dfrac{22}{2} = 11'} size={52} />
      </div>
      <Chime start={at(scene, 4, 0.82)} />
      <Note y={520} x={PX + 140} w={680} size={48} start={at(scene, 5, 0.45)} color={K.muted} out={at(scene, 6, 0.0)}>
        AB = BC
      </Note>
      <Note y={530} x={PX} w={820} size={48} start={at(scene, 6, 0.15)} color={OK}>
        CF = all of BC = half the path
      </Note>
      <div style={{ position: 'absolute', left: PX, top: 610, width: 820, boxSizing: 'border-box', background: K.card, border: `5px solid ${VIO}`, borderRadius: 24, padding: '12px 28px', fontSize: 42, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, at(scene, 7, 0.45)) }}>
        Pick it when: a bent path in a circle + an arc midpoint
      </div>
      <Pill x={PX} y={760} color={GREEN} style={{ ...fadeUp(f, at(scene, 8, 0.3)), fontSize: 40 }}>
        Solution 1 = the proof
      </Pill>
    </>
  );
};

// ---------- Traps ----------
const TrapCard: React.FC<{ start: number; out?: number; letter: string; tex: string; note?: React.ReactNode; y?: number }> = ({ start, out, letter, tex, note, y = 130 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 820, boxSizing: 'border-box', background: K.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '22px 36px', boxShadow: '0 8px 30px rgba(239,67,67,0.15)', ...s, opacity: o }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: RED, marginBottom: 6 }}>Choice {letter}</div>
      <Tex tex={tex} size={72} color={RED} />
      {note && <div style={{ fontSize: 44, fontWeight: 800, color: K.ink, marginTop: 10, lineHeight: 1.3 }}>{note}</div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const midBC: Pt = [620, 232.4];
  const top: Pt = [620, 92];
  const dotB = ease(f, at(scene, 0, 0.55), 8) * (1 - ease(f, at(scene, 2, 0.1), 10));
  const ghost = ease(f, at(scene, 1, 0.1), 14) * (1 - ease(f, at(scene, 2, 0.05), 10));
  const perp = ease(f, at(scene, 1, 0.4), 24);
  const slide = ease(f, at(scene, 2, 0.2), 30);
  const sx = 620 + (452 - 620) * slide;
  const arrow = ease(f, at(scene, 2, 0.15), 10) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const aTrap = ease(f, at(scene, 3, 0.2), 12) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const dTrap = ease(f, at(scene, 4, 0.3), 12) * (1 - ease(f, at(scene, 5, 0.0), 10));
  const eTrap = ease(f, at(scene, 5, 0.25), 14);
  const states: number[] = [0, 0, 0, 0, 0];
  if (f >= at(scene, 0, 0.0)) states[1] = 1;
  if (f >= at(scene, 3, 0.0)) states[0] = 1;
  if (f >= at(scene, 4, 0.0)) states[3] = 1;
  if (f >= at(scene, 5, 0.0)) states[4] = 1;
  states[2] = 0;
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Dot p={[sx, 232.4]} color={RED} r={16} o={dotB} />
          <Dot p={top} color={RED} r={16} o={ghost} />
          <Lbl p={[700, 52]} text="short-arc midpoint" color={RED} size={48} o={ghost} />
          <line x1={620} y1={92} x2={620} y2={92 + (232.4 - 92) * perp} stroke={RED} strokeWidth={8} strokeDasharray="14 12" opacity={ghost} />
          <g opacity={arrow}>
            <line x1={600} y1={196} x2={490} y2={196} stroke={RED} strokeWidth={10} strokeLinecap="round" />
            <path d="M 480 196 L 508 178 L 508 214 Z" fill={RED} />
          </g>
          <Seg a={g.B} b={g.F} color={RED} w={20} o={aTrap} />
          <Seg a={g.F} b={g.C} color={OK} w={16} o={aTrap} />
          <Lbl p={[389, 190]} text="3" color={RED} o={aTrap} />
          <Seg a={g.A} b={g.B} color={RED} w={20} o={dTrap} />
          <Seg a={g.B} b={midBC} color={RED} w={20} o={dTrap} />
          <Lbl p={[470, 190]} text="" o={0} />
          <Seg a={g.A} b={g.B} color={RED} w={20} o={eTrap} />
          <Seg a={g.B} b={g.C} color={RED} w={20} o={eTrap} />
        </Fig>
      </Stage>
      <ChoiceRow x={PX} y={745} start={0} states={states} gap={10} />
      <TrapCard letter="B" start={at(scene, 0, 0.2)} out={at(scene, 3, 0.0)} tex={'7 = \\dfrac{14}{2}'} note={<>
        {f < at(scene, 1, 0) && <>half of BC: F at the middle?</>}
        {f >= at(scene, 1, 0) && f < at(scene, 2, 0) && <>true only for the SHORT arc's midpoint</>}
        {f >= at(scene, 2, 0) && <>F slides toward B</>}
      </>} />
      <TrapCard letter="A" start={at(scene, 3, 0.15)} out={at(scene, 4, 0.0)} tex={'3 = BF'} note={<>the right piece, wrong end</>} />
      <TrapCard letter="D" start={at(scene, 4, 0.25)} out={at(scene, 5, 0.0)} tex={'15 = 8 + 7'} note={<>AB plus half of BC</>} />
      <TrapCard letter="E" start={at(scene, 5, 0.2)} tex={'22 = 8 + 14'} note={<>the whole path. CF is only half of it</>} />
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const q = ease(f, at(scene, 1, 0.25), 10);
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Lbl p={[490, 400]} text="BF = ?" color={K.ink} size={48} o={q} />
        </Fig>
      </Stage>
      <Title color={K.ink}>Your turn</Title>
      <Eq y={230} start={at(scene, 0, 0.35)} tex={'AB = 5'} size={64} color={GREEN} />
      <Eq y={340} start={at(scene, 0, 0.7)} tex={'BC = 13'} size={64} color={VIO} />
      <Eq y={450} start={at(scene, 1, 0.25)} tex={'BF = \\;?'} size={64} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const p = ease(f, at(scene, 0, 0.3), 10);
  const bp = ease(f, at(scene, 0, 0.7), 12) * (1 - ease(f, at(scene, 1, 0.2), 10));
  const hv = ease(f, at(scene, 1, 0.2), 12);
  const chk = ease(f, at(scene, 3, 0.55), 10);
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Seg a={g.P} b={g.C} color={GREEN} w={18} o={p} />
          <Dot p={g.P} color={K.ink} r={11} o={p} />
          <Lbl p={[g.P[0], g.P[1] + 53]} text="P" o={p} />
          <Brace x1={g.P[0]} x2={g.C[0]} y={410} label="5" color={GREEN} o={p} />
          <Brace x1={g.B[0]} x2={g.P[0]} y={410} label="8" color={VIO} o={bp} />
          <Brace x1={g.B[0]} x2={g.F[0]} y={410} label="4" color={VIO} o={hv} />
          <Brace x1={g.F[0]} x2={g.P[0]} y={410} label="4" color={VIO} o={hv} />
          <Seg a={g.B} b={g.C} color={OK} w={18} o={chk * 0.55} />
        </Fig>
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.55)} tex={'BP = 13 - 5 = 8'} size={58} />
      <Eq y={250} start={at(scene, 1, 0.2)} tex={'BF = 4'} size={72} color={OK} x={PX + 24} />
      <Boxed x={PX} y={232} w={380} h={112} start={at(scene, 1, 0.22)} />
      <Answer x={1680} y={340} value="4" start={at(scene, 1, 0.78)} chime={CHIME} />
      <Eq y={490} start={at(scene, 2, 0.45)} tex={'CF = \\dfrac{5+13}{2} = 9'} size={56} />
      <Eq y={630} start={at(scene, 3, 0.2)} tex={'9 + 4 = 13'} size={60} />
      <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: PX + 420, top: 632, opacity: chk }}>
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = SideTri(g);
  const l1 = pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.95));
  const halves = ease(f, at(scene, 1, 0.1), 14);
  const tri = ease(f, at(scene, 2, 0.15), 16);
  const card = (y: number, start: number, color: string, node: React.ReactNode) => (
    <div style={{ position: 'absolute', left: PX, top: y, width: 820, boxSizing: 'border-box', background: K.card, borderLeft: `10px solid ${color}`, borderRadius: 24, padding: '16px 30px', fontSize: 46, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {node}
    </div>
  );
  return (
    <>
      <Stage>
        <Fig g={g} under={<><Poly pts={t.MAB} fill="rgba(12,194,129,0.30)" o={tri} /><Poly pts={t.MCP} fill="rgba(123,97,255,0.22)" o={tri} /></>}>
          <Ring p={g.M} color={AMB} o={l1} r={42} />
          <Seg a={g.M} b={g.F} color={AMB} w={18} o={l1 * 0.8} />
          <Seg a={g.F} b={g.B} color={GREEN} w={16} o={halves} />
          <Seg a={g.B} b={g.A} color={GREEN} w={16} o={halves} />
          <Seg a={g.F} b={g.C} color={VIO} w={16} o={halves} />
          <Dot p={g.P} color={K.ink} r={11} o={tri} />
          <Lbl p={[g.P[0], g.P[1] + 53]} text="P" o={tri} />
          <Seg a={g.P} b={g.C} color={GREEN} w={14} o={tri} />
        </Fig>
      </Stage>
      {card(130, at(scene, 0, 0.1), AMB, <>Arc midpoint <span style={{ color: AMB }}>M</span>, then a perpendicular to the <span style={{ color: VIO }}>longer</span> chord</>)}
      {card(340, at(scene, 1, 0.05), GREEN, <>Its foot halves the bent path<div style={{ marginTop: 4 }}><Tex tex={'FC = FB + BA'} size={50} /></div></>)}
      {card(590, at(scene, 2, 0.1), VIO, <>Copy the short piece, match the triangles</>)}
      <SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Sol1Setup,
  'sol1-congruent': Sol1Congruent,
  'sol1-finish': Sol1Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap + the figure, no answer, no P / 3 / 11.
export const Thumb: React.FC = () => {
  const g = MAIN;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: RED }}>7?</span>]}>
      <svg viewBox="165 40 880 830" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} ls={68} dashMF rm={30} bcUp={78}>
          {/* the 14 spans all of BC, not just FC */}
          <path d={`M ${g.B[0]} ${g.B[1] - 44} v 24 M ${g.B[0]} ${g.B[1] - 32} H ${g.C[0]} M ${g.C[0]} ${g.C[1] - 44} v 24`} stroke={VIO} strokeWidth={6} fill="none" />
          <Seg a={g.F} b={g.C} color={K.ink} w={20} />
          <Lbl p={[683, 300]} text="?" color={RED} size={120} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
