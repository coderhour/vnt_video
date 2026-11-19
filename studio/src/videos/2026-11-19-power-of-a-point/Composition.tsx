import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import type { Pt } from '../../lib/grid';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import { AngArc, Bracket, Card, ChoiceRow, Circ, CircArc, Icon, Line, NotToScale, PL, TexAt } from './bits';
import {
  AMB, BLU, CHIME, Chime, Cross, Dot, Eq, GRN, Lbl, Mk, PINK, RightMark, Rows, Say, Seg, SLUG, Tag, TICK, Tex, TokRow, VIO, Ticks, cl, pulse, tA, tB, tG, tP, tV, win, type Tok,
} from './parts';
import {
  E1, E1_R, E2, E2_R, H_P, H_R, H_STOP1, H_STOP2, I_A, I_B, I_C, I_D, I_P, I_R, O_A, O_B, O_C, O_D, O_P, O_R, O_T, O_TAN, T_P, T_R, T_S, T_T,
  angleOf, bisector, flipAbout, hits, along, lerp, mid, mk, oLine2, rotAbout, scaleAbout,
} from './geo';

export { SLUG };

const F = (f: number, a: number, d = 12) => ease(f, a, d);
void [CHIME, Dot, Cross, cl, tA, win, tG, tV];

const FORM = `${tG('PA \\cdot PB')} = ${tV('PC \\cdot PD')}`;
const FULL = `${tG('PA \\cdot PB')} = ${tV('PC \\cdot PD')} = ${cl(AMB, 'PT^2')}`;
const PX = 900; // right panel x

/** Where line i of a scene starts (frames, scene-relative). */
const mkL = (scene: Scene) => (i: number, t = 0) => at(scene, i, t);

// ---------------------------------------------------------------------------------------------
// Figure H: the hook circle (r 5, P three from the centre)
// ---------------------------------------------------------------------------------------------
const mH = mk(470, 470, 66);
const HO = mH([0, 0]);
const HP = mH(H_P);
const HR = H_R * 66;
const chordAt = (th: number): [Pt, Pt] => {
  const [t1, t2] = hits(H_P, th, H_R);
  return [mH(along(H_P, th, t1)), mH(along(H_P, th, t2))];
};
const normalSide = (a: Pt, b: Pt): Pt => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Pt = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len];
  const sc = n[0] * (HP[0] - HO[0]) + n[1] * (HP[1] - HO[1]) + 0.01 * -n[1];
  return sc >= 0 ? n : [-n[0], -n[1]];
};

const FigH: React.FC<{ th: number; col: string; ghost?: number; labels?: [number, number]; lc?: string; pr?: number; glow?: number }> = ({ th, col, ghost = 0, labels, lc = col, pr, glow = 0 }) => {
  const [e1, e2] = chordAt(th);
  const [g1, g2] = chordAt(H_STOP1);
  const ln = (a: Pt, b: Pt, c: string, w: number, o = 1) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" opacity={o} />;
  const lab = (e: Pt, v: string) => {
    const m = mid(HP, e);
    const n = normalSide(HP, e);
    return <Lbl key={v + e[0]} p={[m[0] + n[0] * 42, m[1] + n[1] * 42]} text={v} color={lc} size={60} o={labels ? labels[0] : 1} />;
  };
  return (
    <>
      <Circ c={HO} r={HR} />
      {ghost > 0 && ln(g1, g2, GRN, 8, 0.28 * ghost)}
      {ln(e1, e2, col, 10)}
      {labels && (
        <>
          {lab(e1, labels[1] === 0 ? '2' : '4')}
          {lab(e2, labels[1] === 0 ? '8' : '4')}
        </>
      )}
      <circle cx={HP[0]} cy={HP[1]} r={11} fill={C.ink} />
      {glow > 0 && <circle cx={HP[0]} cy={HP[1]} r={20 + 24 * glow} fill="none" stroke={C.amber} strokeWidth={8} opacity={glow} />}
      <Lbl p={[HP[0] - 40, HP[1] + 38]} text="P" size={56} o={pr ?? 1} />
    </>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const n = scene.frames;
  void n;
  // 0-0.3 spin to stop 1, labels at 0.3, 0.5-0.62 spin to stop 2, labels at 0.64
  const th = interpolate(f, [0, L(0, 0.3), L(0, 0.5), L(0, 0.62)], [0, H_STOP1, H_STOP1, H_STOP2], clamp);
  const e = (x: number) => x * x * (3 - 2 * x);
  const spin1 = e(Math.min(1, f / Math.max(1, L(0, 0.3))));
  const spin2 = e(Math.min(1, Math.max(0, (f - L(0, 0.5)) / (L(0, 0.62) - L(0, 0.5)))));
  const ang = f < L(0, 0.5) ? spin1 * H_STOP1 : H_STOP1 + spin2 * 90;
  void th;
  const stop2 = f >= L(0, 0.5);
  const show1 = F(f, L(0, 0.3), 8) * (1 - F(f, L(0, 0.5), 4));
  const show2 = F(f, L(0, 0.64), 8);
  const g = pulse(f, L(0, 0.86), L(0, 0.97));
  return (
    <>
      <Stage>
        <FigH th={ang} col={stop2 ? VIO : GRN} ghost={F(f, L(0, 0.5), 8)} labels={stop2 ? [show2, 1] : [show1, 0]} lc={stop2 ? VIO : GRN} />
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 290, whiteSpace: 'nowrap', ...fadeUp(f, L(0, 0.36)), transform: `translateY(${(1 - F(f, L(0, 0.36), 14)) * 24}px) scale(${1 + 0.1 * g})`, transformOrigin: 'left center' }}>
        <Tex tex={`${tG('2 \\times 8')} = 16`} size={110} />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 470, whiteSpace: 'nowrap', ...fadeUp(f, L(0, 0.66)), transform: `translateY(${(1 - F(f, L(0, 0.66), 14)) * 24}px) scale(${1 + 0.1 * g})`, transformOrigin: 'left center' }}>
        <Tex tex={`${tV('4 \\times 4')} = 16`} size={110} />
      </div>
    </>
  );
};

const Name: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const glow = pulse(f, L(1, 0.05), L(1, 0.45)) + pulse(f, L(1, 0.5), L(1, 0.9));
  return (
    <>
      <Stage>
        <FigH th={H_STOP2} col={VIO} ghost={1} glow={Math.min(1, glow)} />
      </Stage>
      <Say x={PX} y={330} start={L(1, 0.0)} w={980} size={96} weight={900}>
        Power of a <span style={{ color: GRN }}>Point</span>
      </Say>
    </>
  );
};

// ---------------------------------------------------------------------------------------------
// Figure I: two chords crossing inside (2, 6, 3, 4)
// ---------------------------------------------------------------------------------------------
const mI = mk(480, 470, 80);
const IO = mI([0, 0]);
const IR = I_R * 80;
const pI = { P: mI(I_P), A: mI(I_A), B: mI(I_B), C: mI(I_C), D: mI(I_D) };

const Dseg: React.FC<{ a: Pt; b: Pt; color: string; p?: number; w?: number; o?: number; dash?: string }> = ({ a, b, color, p = 1, w = 8, o = 1, dash }) =>
  p <= 0 ? null : <Seg a={a} b={lerp(a, b, p)} color={color} w={w} o={o} dash={dash} />;

const FigI: React.FC<{
  circ?: number; chords?: number; letters?: number; pieces?: [number, number, number, number]; numbers?: number; dim?: number; pl?: Pt;
}> = ({ circ = 1, chords = 1, letters = 1, pieces = [0, 0, 0, 0], numbers = 0, dim = 1, pl = [292, 338] }) => {
  const { P, A, B, C, D } = pI;
  const w = (i: number) => 8 + 8 * pieces[i];
  return (
    <g opacity={dim}>
      <Circ c={IO} r={IR} p={circ} />
      <Dseg a={P} b={A} color={GRN} p={chords} w={w(0)} />
      <Dseg a={P} b={B} color={GRN} p={chords} w={w(1)} />
      <Dseg a={P} b={C} color={VIO} p={chords} w={w(2)} />
      <Dseg a={P} b={D} color={VIO} p={chords} w={w(3)} />
      {chords > 0.9 && <circle cx={P[0]} cy={P[1]} r={11} fill={C_INK} />}
      <Lbl p={[110, 382]} text="A" size={52} o={letters} />
      <Lbl p={[840, 350]} text="B" size={52} o={letters} />
      <Lbl p={[395, 100]} text="C" size={52} o={letters} />
      <Lbl p={[180, 720]} text="D" size={52} o={letters} />
      <Lbl p={pl} text="P" size={52} o={chords > 0.9 ? letters : 0} />
      {numbers > 0 && (
        <>
          <Lbl p={[222, 352]} text="2" color={GRN} size={56} o={numbers} />
          <Lbl p={[555, 330]} text="6" color={GRN} size={56} o={numbers} />
          <Lbl p={[325, 255]} text="3" color={VIO} size={56} o={numbers} />
          <Lbl p={[240, 520]} text="4" color={VIO} size={56} o={numbers} />
        </>
      )}
    </g>
  );
};
const C_INK = C.ink;

const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const pcs: [number, number, number, number] = [
    pulse(f, L(1, 0.46), L(1, 0.58)),
    pulse(f, L(1, 0.56), L(1, 0.7)),
    pulse(f, L(1, 0.74), L(1, 0.86)),
    pulse(f, L(1, 0.88), L(1, 1.0) + 6),
  ];
  const toks: Tok[] = [
    { tex: tG('PA \\cdot PB'), show: F(f, L(1, 0.46), 10), hl: Math.max(pcs[0], pcs[1]) },
    { tex: '=', show: F(f, L(1, 0.66), 10) },
    { tex: tV('PC \\cdot PD'), show: F(f, L(1, 0.74), 10), hl: Math.max(pcs[2], pcs[3]) },
  ];
  return (
    <>
      <Stage>
        <FigI circ={F(f, 0, 40)} chords={F(f, 18, 34)} letters={F(f, L(0, 0.3), 12)} pieces={pcs} numbers={F(f, L(2, 0.1), 10)} />
      </Stage>
      <TokRow x={PX} y={250} toks={toks} size={72} />
      <Eq x={PX} y={450} start={L(2, 0.3)} tex={`${tG('2 \\times 6')} = 12`} size={64} />
      <Eq x={PX} y={560} start={L(2, 0.62)} tex={`${tV('3 \\times 4')} = 12`} size={64} />
    </>
  );
};

// ---------------------------------------------------------------------------------------------
// Figure O: P outside, two secants, one tangent
// ---------------------------------------------------------------------------------------------
const mO = mk(560, 470, 82);
const OO = mO([0, 0]);
const OR = O_R * 82;
const pO = { P: mO(O_P), A: mO(O_A), B: mO(O_B), C: mO(O_C), D: mO(O_D), T: mO(O_T) };

const FigO: React.FC<{
  line2?: number; // angle of the second line (degrees), default 30
  c2?: string; draw?: number; letters?: number; brackets?: number; brackets2?: number; tags?: number; tLabel?: number; line2o?: number;
}> = ({ line2 = 30, c2 = VIO, draw = 1, letters = 1, brackets = 0, brackets2 = 0, tags = 0, tLabel = 0, line2o = 1 }) => {
  const { P, A, B } = pO;
  const [Cn, Df] = oLine2(line2).map(mO);
  return (
    <>
      <Circ c={OO} r={OR} p={draw} />
      <Dseg a={P} b={B} color={GRN} p={draw} />
      <Dseg a={P} b={Df} color={c2} p={draw} o={line2o} />
      <circle cx={P[0]} cy={P[1]} r={11} fill={C.ink} />
      <Lbl p={[P[0] - 40, P[1] - 30]} text="P" size={52} o={letters} />
      <Lbl p={[A[0] + 4, A[1] + 44]} text="A" size={52} o={letters} />
      <Lbl p={[B[0] + 40, B[1] + 20]} text="B" size={52} o={letters} />
      {line2o > 0.5 && <Lbl p={[Cn[0] - 30, Cn[1] - 50]} text="C" size={52} o={letters * (tLabel > 0 ? 0 : 1)} />}
      {line2o > 0.5 && <Lbl p={[Df[0] + 38, Df[1] - 24]} text="D" size={52} o={letters * (tLabel > 0 ? 0 : 1)} />}
      <Lbl p={[Df[0] + 38, Df[1] - 24]} text="T" color={AMB} size={56} o={tLabel} />
      <circle cx={A[0]} cy={A[1]} r={9} fill={C.ink} opacity={letters} />
      <circle cx={B[0]} cy={B[1]} r={9} fill={C.ink} opacity={letters} />
      <circle cx={Cn[0]} cy={Cn[1]} r={9} fill={C.ink} opacity={letters * (tLabel > 0 ? 0 : 1)} />
      <circle cx={Df[0]} cy={Df[1]} r={9} fill={tLabel > 0 ? AMB : C.ink} opacity={letters} />
      <Bracket a={P} b={A} off={-60} color={GRN} label="PA" size={44} o={brackets} lab={32} />
      <Bracket a={P} b={B} off={-125} color={GRN} label="PB" size={44} o={brackets} lab={32} />
      <Bracket a={P} b={Cn} off={60} color={VIO} label="PC" size={44} o={brackets2} lab={32} />
      <Bracket a={P} b={Df} off={125} color={VIO} label="PD" size={44} o={brackets2} lab={32} />
      <Lbl p={[A[0] + 88, A[1] + 50]} text="near" color={C.muted} size={36} o={tags} />
      <Lbl p={[B[0] - 40, B[1] + 48]} text="far" color={C.muted} size={36} o={tags} />
      <Lbl p={[Cn[0] + 66, Cn[1] + 36]} text="near" color={C.muted} size={36} o={tags * brackets2} />
      <Lbl p={[Df[0] - 8, Df[1] + 62]} text="far" color={C.muted} size={36} o={tags * brackets2} />
    </>
  );
};

const SaysOut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const tilt0 = L(1, 0.3);
  const k = F(f, tilt0, 45);
  const line2 = 30 + (O_TAN - 30) * k;
  const done = k >= 1;
  const fadeIn = F(f, 0, 14);
  const toks: Tok[] = [
    { tex: tG('PA \\cdot PB'), show: F(f, L(0, 0.6), 10) },
    { tex: '=', show: F(f, L(0, 0.76), 10) },
    { tex: tV('PC \\cdot PD'), show: F(f, L(0, 0.8), 10) },
  ];
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: fadeIn }}>
        <Stage>
          <FigO
            line2={line2}
            c2={done ? AMB : VIO}
            draw={F(f, 6, 30)}
            letters={F(f, L(0, 0.1), 12)}
            brackets={F(f, L(0, 0.2), 14)}
            brackets2={F(f, L(0, 0.5), 14) * (1 - F(f, tilt0 - 4, 8))}
            tags={F(f, L(0, 0.3), 12) * (1 - F(f, tilt0 - 4, 8))}
            tLabel={F(f, tilt0 + 46, 10)}
          />
        </Stage>
      </div>
      <TokRow x={PX} y={230} toks={toks} size={72} />
      <Eq x={860} y={400} start={L(2, 0.55)} tex={`${tV('PC \\cdot PD')} \\;\\to\\; ${cl(AMB, 'PT \\cdot PT')} = ${cl(AMB, 'PT^2')}`} size={60} />
      <Eq x={880} y={560} start={L(2, 0.85)} tex={FULL} size={64} bg />
    </>
  );
};

// ---------------------------------------------------------------------------------------------
// Proofs
// ---------------------------------------------------------------------------------------------
const poly = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');
const Tri: React.FC<{ pts: Pt[]; color: string; fill?: number; o?: number; w?: number }> = ({ pts, color, fill = 0.3, o = 1, w = 5 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <polygon points={poly(pts)} fill={color} fillOpacity={fill} />
      <polygon points={poly(pts)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" />
    </g>
  );

const angI = (X: Pt) => (Math.atan2(X[1], X[0]) * 180) / Math.PI;

const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const { P, A, B, C: Cc, D } = pI;
  const base = L(3, 0.4);
  const s1 = F(f, base, 30);
  const s2 = F(f, base + 35, 30);
  const s3 = F(f, base + 70, 30);
  const mv = (X: Pt): Pt => {
    const q1 = scaleAbout(X, I_P, 1 - 0.5 * s1);
    const q2 = rotAbout(q1, I_P, 180 * s2);
    return flipAbout(q2, I_P, bisector(I_P, I_A, I_C), s3);
  };
  const Dm = mI(mv(I_D));
  const Bm = mI(mv(I_B));
  const lift = F(f, base - 6, 8);
  const land = pulse(f, base + 100, base + 128) ;
  const axisO = F(f, base + 62, 8) * (1 - F(f, base + 102, 8));
  const ax = (bisector(I_P, I_A, I_C) * Math.PI) / 180;
  const axA: Pt = [P[0] - 260 * Math.cos(ax), P[1] + 260 * Math.sin(ax)];
  const axB: Pt = [P[0] + 380 * Math.cos(ax), P[1] - 380 * Math.sin(ax)];
  const pcsA = pulse(f, L(4, 0.62), L(4, 0.78));
  const pcsB = pulse(f, L(4, 0.8), L(4, 0.98));
  const showVertical = F(f, L(1, 0.2), 10);
  const showArc = F(f, L(2, 0.35), 12);
  const aB = angI(I_B);
  const aC = angI(I_C);
  const toks: Tok[] = [
    { tex: `\\dfrac{${tG('PA')}}{${tV('PD')}}`, show: F(f, L(4, 0.55), 10), hl: pcsA },
    { tex: '=', show: F(f, L(4, 0.7), 10) },
    { tex: `\\dfrac{${tV('PC')}}{${tG('PB')}}`, show: F(f, L(4, 0.76), 10), hl: pcsB },
  ];
  const cross = F(f, L(5, 0.05), 16);
  return (
    <>
      <Stage>
        <FigI
          letters={1}
          numbers={0}
          pieces={[pcsA, pcsB, pcsB, pcsA]}
          pl={[374, 336]}
        />
        <Tri pts={[P, A, Cc]} color={GRN} o={F(f, L(0, 0.55), 12)} fill={0.28} />
        <Tri pts={[P, D, B]} color={VIO} o={F(f, L(0, 0.75), 12) * (1 - 0.65 * lift)} fill={0.28} />
        <Dseg a={A} b={Cc} color={GRN} p={F(f, L(0, 0.3), 16)} w={6} />
        <Dseg a={D} b={B} color={VIO} p={F(f, L(0, 0.5), 16)} w={6} />
        {/* 1: vertical angles */}
        <AngArc V={P} X={A} Y={Cc} r={52} n={2} o={showVertical} />
        <AngArc V={P} X={D} Y={B} r={52} n={2} o={showVertical} />
        {/* 2: the arc CB and the two inscribed angles */}
        <CircArc c={IO} r={IR} a0={aB} a1={aC} color={AMB} w={16} o={showArc} />
        <AngArc V={A} X={Cc} Y={B} r={100} n={1} color={AMB} w={8} o={showArc} />
        <AngArc V={D} X={Cc} Y={B} r={100} n={1} color={AMB} w={8} o={showArc} />
        {/* 3: the copy of PDB */}
        {lift > 0 && (
          <>
            <Seg a={axA} b={axB} color={C.muted} w={4} dash="10 10" o={axisO} />
            <Tri pts={[P, Dm, Bm]} color={VIO} o={lift * (1 - F(f, base + 110, 12))} fill={0.4} w={6} />
            <Lbl p={[Dm[0] + (Dm[0] > P[0] ? 34 : -34), Dm[1] + 4]} text="D" color={VIO} size={44} o={lift * (1 - s3)} />
            <Lbl p={[Bm[0] + (Bm[0] > P[0] ? 34 : -34), Bm[1] + 4]} text="B" color={VIO} size={44} o={lift * (1 - s3)} />
          </>
        )}
        {land > 0 && <Tri pts={[P, A, Cc]} color={C.green} o={land} fill={0.55} w={9} />}
      </Stage>
      <div style={{ position: 'absolute', left: 560, top: 640, opacity: F(f, base + 104, 8) * (1 - F(f, L(3, 1.0) + 4, 10)) }}>
        <Mkc />
      </div>
      <div style={{ position: 'absolute', left: PX, top: 230, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', zIndex: 2 }}>
        <div style={{ width: 240, textAlign: 'center', borderRadius: 16, background: `rgba(12,194,129,${0.28 * pcsA})`, opacity: toks[0].show, transform: `translateY(${(1 - (toks[0].show ?? 1)) * 20}px)` }}>
          <Tex tex={toks[0].tex} size={80} />
        </div>
        <div style={{ width: 100, textAlign: 'center', opacity: toks[1].show }}>
          <Tex tex="=" size={80} />
        </div>
        <div style={{ width: 240, textAlign: 'center', borderRadius: 16, background: `rgba(12,194,129,${0.28 * pcsB})`, opacity: toks[2].show, transform: `translateY(${(1 - (toks[2].show ?? 1)) * 20}px)` }}>
          <Tex tex={toks[2].tex} size={80} />
        </div>
      </div>
      {cross > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: cross, zIndex: 1 }}>
          <defs>
            <marker id="ah1" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={GRN} /></marker>
            <marker id="ah2" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={VIO} /></marker>
          </defs>
          <path d={`M ${PX + 225} 280 L ${PX + 355} 380`} stroke={GRN} strokeWidth={6} fill="none" strokeLinecap="round" markerEnd="url(#ah1)" />
          <path d={`M ${PX + 355} 280 L ${PX + 225} 380`} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" markerEnd="url(#ah2)" />
        </svg>
      )}
      <Eq x={PX} y={470} start={L(5, 0.4)} tex={`${tG('PA')} \\cdot ${tG('PB')} = ${tV('PC')} \\cdot ${tV('PD')}`} size={80} bg />
    </>
  );
};

const Mkc: React.FC<{ ok?: boolean }> = ({ ok = true }) => (
  <svg width={48} height={48} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
    {ok ? (
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    )}
  </svg>
);

const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const { P, A, B, C: Cc, D } = pO;
  const axis = 12;
  const base = L(1, 0.08);
  const s1 = F(f, base, 30);
  const s2 = F(f, base + 36, 30);
  const k = 1 - (1 - (dd(O_A, O_P) / dd(O_C, O_P))) * s2;
  const mv = (X: Pt): Pt => scaleAbout(flipAbout(X, O_P, axis, s1), O_P, k);
  const Cm = mO(mv(O_C));
  const Bm = mO(mv(O_B));
  const lift = F(f, base - 6, 8);
  const land = pulse(f, base + 70, base + 100);
  const axisO = F(f, base - 4, 8) * (1 - F(f, base + 34, 8));
  const aA = ((angI([O_A[0], O_A[1]]) % 360) + 360) % 360;
  const aC = ((angI([O_C[0], O_C[1]]) % 360) + 360) % 360;
  const a12 = (axis * Math.PI) / 180;
  const axA: Pt = [P[0] - 120 * Math.cos(a12), P[1] + 120 * Math.sin(a12)];
  const axB: Pt = [P[0] + 700 * Math.cos(a12), P[1] - 700 * Math.sin(a12)];
  const r1 = F(f, L(1, 0.5), 10);
  const r2 = F(f, L(1, 0.78), 10);
  const toks: Tok[] = [
    { tex: `\\dfrac{${tG('PA')}}{${tV('PC')}}`, show: r1 },
    { tex: '=', show: r1 },
    { tex: `\\dfrac{${tV('PD')}}{${tG('PB')}}`, show: r1 },
  ];
  return (
    <>
      <Stage>
        <Circ c={OO} r={OR} />
        <Dseg a={P} b={B} color={GRN} />
        <Dseg a={P} b={D} color={VIO} />
        <FigOLetters />
        <Tri pts={[P, A, D]} color={GRN} o={F(f, L(0, 0.3), 12)} fill={0.2} />
        <Tri pts={[P, Cc, B]} color={VIO} o={F(f, L(0, 0.4), 12) * (1 - 0.6 * lift)} fill={0.2} />
        <Dseg a={A} b={D} color={GRN} p={F(f, L(0, 0.12), 16)} w={6} />
        <Dseg a={Cc} b={B} color={VIO} p={F(f, L(0, 0.2), 16)} w={6} />
        <AngArc V={P} X={A} Y={Cc} r={86} n={1} o={F(f, L(0, 0.52), 10)} />
        <CircArc c={OO} r={OR} a0={aC} a1={aA} color={AMB} w={16} o={F(f, L(0, 0.85), 12)} />
        <AngArc V={D} X={Cc} Y={A} r={130} n={1} color={AMB} w={8} o={F(f, L(0, 0.85), 12)} />
        <AngArc V={B} X={A} Y={Cc} r={130} n={1} color={AMB} w={8} o={F(f, L(0, 0.85), 12)} />
        {lift > 0 && (
          <>
            <Seg a={axA} b={axB} color={C.muted} w={4} dash="10 10" o={axisO} />
            <Tri pts={[P, Cm, Bm]} color={VIO} o={lift * (1 - F(f, base + 80, 12))} fill={0.4} w={6} />
          </>
        )}
        {land > 0 && <Tri pts={[P, A, D]} color={C.green} o={land} fill={0.5} w={9} />}
      </Stage>
      <TokRow x={PX} y={300} toks={toks} size={80} out={undefined} />
      <Eq x={PX} y={540} start={L(1, 0.8)} tex={`${tG('PA')} \\cdot ${tG('PB')} = ${tV('PC')} \\cdot ${tV('PD')}`} size={80} bg />
    </>
  );
};
const dd = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const FigOLetters: React.FC = () => {
  const { P, A, B, C: Cc, D } = pO;
  return (
    <>
      {[P, A, B, Cc, D].map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={i === 0 ? 11 : 9} fill={C.ink} />
      ))}
      <Lbl p={[P[0] - 40, P[1] - 30]} text="P" size={52} />
      <Lbl p={[A[0] + 4, A[1] + 44]} text="A" size={52} />
      <Lbl p={[B[0] + 40, B[1] + 20]} text="B" size={52} />
      <Lbl p={[Cc[0] - 44, Cc[1] - 14]} text="C" size={52} />
      <Lbl p={[D[0] + 38, D[1] - 24]} text="D" size={52} />
    </>
  );
};

// Figure T
const mT = mk(560, 470, 78);
const TO = mT([0, 0]);
const TR = T_R * 78;
const pT = { P: mT(T_P), A: mT([-3, 0]), B: mT([3, 0]), T: mT(T_T), S: mT(T_S), O: TO };

const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const { P, A, B, T, O } = pT;
  const glow = pulse(f, L(4, 0.55), L(4, 0.85));
  const outRows = 1 - F(f, L(5, 0.0), 10);
  const t2: Tok[] = [
    { tex: `${tG('(d - r)(d + r)')}`, show: F(f, L(2, 0.3), 10) },
    { tex: '=', show: F(f, L(2, 0.55), 10) },
    { tex: 'd^2 - r^2', show: F(f, L(2, 0.7), 10), hl: glow },
  ];
  const t4: Tok[] = [{ tex: `${cl(AMB, 'PT^2')} = d^2 - r^2`, show: F(f, L(4, 0.5), 10), hl: glow }];
  const t3: Tok[] = [{ tex: `${cl(AMB, 'PT^2')} + ${tP('r^2')} = ${tB('d^2')}`, show: F(f, L(4, 0.25), 10) }];
  return (
    <>
      <Stage>
        <Circ c={TO} r={TR} p={F(f, 0, 24)} />
        <Dseg a={P} b={B} color={GRN} p={F(f, 10, 24)} />
        <circle cx={P[0]} cy={P[1]} r={11} fill={C.ink} />
        <circle cx={O[0]} cy={O[1]} r={10} fill={C.ink} opacity={F(f, L(0, 0.5), 8)} />
        <circle cx={A[0]} cy={A[1]} r={9} fill={C.ink} opacity={F(f, L(0, 0.5), 8)} />
        <circle cx={B[0]} cy={B[1]} r={9} fill={C.ink} opacity={F(f, L(0, 0.5), 8)} />
        <Lbl p={[P[0] - 6, P[1] + 44]} text="P" size={52} />
        <Lbl p={[A[0] + 8, A[1] + 44]} text="A" size={52} o={F(f, L(0, 0.55), 8)} />
        <Lbl p={[O[0] + 4, O[1] + 44]} text="O" size={52} o={F(f, L(0, 0.55), 8)} />
        <Lbl p={[B[0] + 40, B[1] - 8]} text="B" size={52} o={F(f, L(0, 0.55), 8)} />
        {/* brackets for d, r, d - r, d + r */}
        <Bracket a={P} b={O} off={-100} color={BLU} label="d" size={52} lab={36} o={F(f, L(1, 0.08), 10)} />
        <Dseg a={O} b={B} color={PINK} p={F(f, L(1, 0.25), 12)} w={9} />
        <Lbl p={[mid(O, B)[0], O[1] - 40]} text="r" color={PINK} size={52} o={F(f, L(1, 0.3), 10)} />
        <Lbl p={[mid(P, A)[0], P[1] - 40]} text="d − r" color={GRN} size={44} o={F(f, L(1, 0.5), 10) * (1 - F(f, L(3, 0.0), 10))} />
        <Bracket a={P} b={B} off={-215} color={GRN} label="d + r" size={48} lab={36} o={F(f, L(1, 0.75), 10)} />
        {/* tangent */}
        <polygon points={poly([P, T, O])} fill={AMB} fillOpacity={0.16 * F(f, L(4, 0.05), 14)} />
        <Dseg a={P} b={T} color={AMB} p={F(f, L(3, 0.1), 20)} w={9} />
        <Dseg a={O} b={T} color={PINK} p={F(f, L(3, 0.05), 20)} w={9} />
        <circle cx={T[0]} cy={T[1]} r={10} fill={C.ink} opacity={F(f, L(3, 0.2), 8)} />
        <Lbl p={[T[0] - 4, T[1] - 44]} text="T" size={52} o={F(f, L(3, 0.3), 8)} />
        <RightMark at={T} toward={O} along={P} o={F(f, L(3, 0.6), 8)} s={30} />
        {/* tie-back dim */}
      </Stage>
      <div style={{ opacity: outRows }}>
        <TokRow x={PX} y={200} toks={t2} size={64} />
        <TokRow x={PX} y={340} toks={t3} size={64} />
        <TokRow x={PX} y={460} toks={t4} size={64} />
        <Eq x={PX} y={620} start={L(4, 0.8)} tex={FORM} size={64} />
        <Say x={PX} y={720} start={L(4, 0.82)} size={40} w={900} color={C.muted}>every line from P</Say>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: F(f, L(5, 0.1), 14) }}>
        <div style={{ position: 'absolute', left: 880, top: 230 }}>
          <div style={{ background: C.card, borderRadius: 24, padding: '8px 30px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <Tex tex={FULL} size={64} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: PX, top: 420, display: 'flex', gap: 40 }}>
          {(['in', 'out', 'tan'] as const).map((k) => (
            <div key={k} style={{ textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>
              <Icon kind={k} size={190} />
              <div>{k === 'in' ? 'inside' : k === 'out' ? 'outside' : 'tangent'}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------------------------
// Examples
// ---------------------------------------------------------------------------------------------
const mE1 = mk(440, 470, 56);
const E1O = mE1([0, 0]);

const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const p = Object.fromEntries(Object.entries(E1).map(([k, v]) => [k, mE1(v)])) as Record<string, Pt>;
  const chime = L(3, 0.88);
  const val = F(f, L(2, 0.8), 8);
  return (
    <>
      <Stage>
        <Circ c={E1O} r={E1_R * 56} p={F(f, 0, 40)} />
        <Dseg a={p.A} b={p.B} color={GRN} p={F(f, 12, 30)} />
        <Dseg a={p.C} b={p.D} color={VIO} p={F(f, 24, 30)} />
        <circle cx={p.P[0]} cy={p.P[1]} r={11} fill={C.ink} opacity={F(f, 30, 8)} />
        <Lbl p={[125, 284]} text="A" size={52} o={F(f, 40, 10)} />
        <Lbl p={[765, 284]} text="B" size={52} o={F(f, 44, 10)} />
        <Lbl p={[522, 132]} text="C" size={52} o={F(f, 48, 10)} />
        <Lbl p={[152, 722]} text="D" size={52} o={F(f, 52, 10)} />
        <Lbl p={[420, 322]} text="P" size={52} o={F(f, 56, 10)} />
        <Lbl p={mid(p.P, p.A).map((v, i) => v + (i ? -38 : 0)) as Pt} text="4" color={GRN} size={56} o={F(f, L(0, 0.55), 10)} />
        <Lbl p={mid(p.P, p.B).map((v, i) => v + (i ? -38 : 0)) as Pt} text="6" color={GRN} size={56} o={F(f, L(0, 0.72), 10)} />
        <Lbl p={[mid(p.P, p.C)[0] - 44, mid(p.P, p.C)[1] - 10]} text="3" color={VIO} size={56} o={F(f, L(0, 0.9), 10)} />
        <Lbl p={[mid(p.P, p.D)[0] - 48, mid(p.P, p.D)[1]]} text="?" color={VIO} size={60} o={F(f, L(0, 0.9), 10) * (1 - val)} />
        <Lbl p={[mid(p.P, p.D)[0] - 48, mid(p.P, p.D)[1]]} text="8" color={VIO} size={60} o={val} />
        <Bracket a={p.D} b={p.C} off={-70} color={VIO} label="CD = ?" size={44} lab={80} o={F(f, L(1, 0.12), 12) * (1 - F(f, L(3, 0.85), 8))} />
        <Bracket a={p.D} b={p.C} off={-70} color={VIO} label="CD = 11" size={44} lab={80} o={F(f, L(3, 0.85), 8)} />
      </Stage>
      <Card x={PX} y={100} w={980} start={4} size={42}>
        Chords <b>AB</b> and <b>CD</b> meet at P. <b>AP = 4</b>, <b>PB = 6</b>, and <b>CP = 3</b>. What is <b>CD</b>?
      </Card>
      <Tag x={PX} y={300} start={L(1, 0.45)} color={C.violet} size={40}>two chords → power of a point</Tag>
      <Eq x={PX} y={390} start={L(2, 0.05)} tex={`${tG('4 \\times 6')} = 24`} size={60} />
      <Eq x={PX} y={480} start={L(2, 0.4)} tex={`3 \\times ${tV('PD')} = 24`} size={60} />
      <Eq x={PX} y={570} start={L(2, 0.75)} tex={`${tV('PD')} = 8`} size={60} />
      <TokRow x={PX} y={680} size={72} toks={[{ tex: 'CD = 3 + 8', show: F(f, L(3, 0.45), 10) }, { tex: '= 11', show: F(f, L(3, 0.85), 10) }]} />
      <AnswerBadge x={1700} y={560} start={chime} value="11" />
      <div style={{ position: 'absolute', left: PX, top: 785, opacity: F(f, L(4, 0.15), 8), whiteSpace: 'nowrap' }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 44, fontWeight: 900 }}>8 = PD, not CD ✗</div>
      </div>
    </>
  );
};

const AnswerBadge: React.FC<{ x: number; y: number; start: number; value: string; size?: number }> = ({ x, y, start, value, size = 200 }) => {
  const f = useCurrentFrame();
  const s = Math.min(1, F(f, start, 14) * 1.05);
  if (s <= 0) return null;
  return (
    <>
      <Chime at={start} />
      <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{value}</div>
    </>
  );
};

// Example 2 (off-scale)
const mE2 = mk(110, 640, 52);
const e2 = Object.fromEntries(Object.entries(E2).map(([k, v]) => [k, mE2(v)])) as Record<string, Pt>;
const E2c = e2.O;
const E2r = E2_R * 52;
const C2 = ['\\dfrac{15}{2}', '\\dfrac{17}{2}', '\\dfrac{23}{2}', '\\dfrac{25}{2}', '17'];

const FigE2: React.FC<{ draw?: number; sec?: number; drop?: number; vals?: number; m?: number; radii?: number; ticks?: number; b?: number; tri?: number; rq?: number; half?: number }> = ({
  draw = 1, sec = 0, drop = 0, vals = 0, m = 0, radii = 0, ticks = 0, b = 0, tri = 0, rq = 0, half = 0,
}) => (
  <>
    <Circ c={E2c} r={E2r} p={draw} />
    {tri > 0 && <polygon points={poly([e2.O, e2.A, e2.M])} fill={PINK} fillOpacity={0.16 * tri} />}
    <Dseg a={e2.P} b={e2.T} color={AMB} p={draw} w={9} />
    <Dseg a={e2.P} b={e2.B} color={GRN} p={sec} />
    <Dseg a={e2.O} b={e2.M} color={BLU} p={drop} w={6} dash="12 10" />
    <RightMark at={e2.M} toward={e2.O} along={e2.B} o={drop} s={26} />
    <Dseg a={e2.O} b={e2.A} color={PINK} p={radii} w={7} />
    <Dseg a={e2.O} b={e2.B} color={PINK} p={radii} w={7} />
    <Ticks p={e2.A} q={e2.M} n={1} color={C.ink} o={ticks} />
    <Ticks p={e2.M} q={e2.B} n={1} color={C.ink} o={ticks} />
    {[e2.P, e2.T, e2.O].map((q, i) => (
      <circle key={i} cx={q[0]} cy={q[1]} r={10} fill={C.ink} opacity={draw} />
    ))}
    {[e2.A, e2.B].map((q, i) => (
      <circle key={i} cx={q[0]} cy={q[1]} r={10} fill={C.ink} opacity={sec} />
    ))}
    <circle cx={e2.M[0]} cy={e2.M[1]} r={9} fill={C.ink} opacity={m} />
    <Lbl p={[e2.P[0] - 6, e2.P[1] + 48]} text="P" size={52} o={draw} />
    <Lbl p={[e2.T[0] - 36, e2.T[1] - 22]} text="T" size={52} o={draw} />
    <Lbl p={[e2.O[0] + 6, e2.O[1] - 38]} text="O" size={52} o={draw} />
    <Lbl p={[e2.A[0] - 8, e2.A[1] - 40]} text="A" size={52} o={sec} />
    <Lbl p={[e2.B[0] + 40, e2.B[1] - 30]} text="B" size={52} o={sec} />
    <Lbl p={[e2.M[0] + 38, e2.M[1] - 58]} text="M" size={52} o={m} />
    <Lbl p={[e2.O[0] - 34, (e2.O[1] + e2.M[1]) / 2]} text="4" color={BLU} size={52} o={drop} />
    <Lbl p={[e2.P[0] + 70 - 150 + 40, (e2.P[1] + e2.T[1]) / 2 + 8]} text="10" color={AMB} size={52} o={vals} />
    <Lbl p={[mid(e2.P, e2.A)[0], e2.P[1] + 44]} text="5" color={GRN} size={52} o={vals} />
    <Lbl p={[e2.O[0] + 110, e2.O[1] - 14]} text="r = ?" color={PINK} size={52} o={rq} />
    <Bracket a={e2.A} b={e2.B} off={-60} color={GRN} label="15" size={52} lab={38} o={b} />
    <Bracket a={e2.P} b={e2.B} off={-135} color={GRN} label="20" size={52} lab={38} o={b} />
    <NotToScaleSvg />
  </>
);
const NotToScaleSvg: React.FC = () => null;

const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const ch = C2.map((c, i) => ({ node: <Tex tex={c} size={48} />, start: L(3, 0.2 + i * 0.13) }));
  return (
    <>
      <Stage>
        <FigE2 draw={F(f, 6, 36)} sec={F(f, L(1, 0.15), 24)} drop={F(f, L(1, 0.55), 18)} vals={F(f, L(2, 0.3), 12)} rq={F(f, L(2, 0.8), 12)} />
      </Stage>
      <NotToScale x={60} y={812} />
      <Card x={PX} y={100} w={980} start={4} size={42}>
        <div>
          <b>PT</b> is tangent to a circle with center <b>O</b>.
        </div>
        <Line start={L(1, 0.0)}>A line from P meets the circle at A, then at B. The center is <b>4</b> away from that line.</Line>
        <Line start={L(2, 0.0)}>
          <b>PT = 10</b> and <b>PA = 5</b>. What is the radius?
        </Line>
      </Card>
      <ChoiceRow x={PX} y={430} items={ch} />
    </>
  );
};

const PauseCompact: React.FC<{ scene: Scene; text: string; items: React.ReactNode[]; fig: React.ReactNode }> = ({ scene, text, items, fig }) => (
  <>
    <Stage>{fig}</Stage>
    <Card x={PX} y={90} w={980} start={0} size={38}>{text}</Card>
    <ChoiceRow x={PX} y={285} items={items.map((n) => ({ node: n, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1390} y={690} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <PauseCompact
      scene={scene}
      text="PT is tangent to a circle with center O. A line from P meets the circle at A, then B. The center is 4 from that line. PT = 10, PA = 5. Radius?"
      items={C2.map((c) => <Tex key={c} tex={c} size={48} />)}
      fig={<FigE2 vals={1} drop={1} sec={1} rq={1} />}
    />
    <NotToScale x={60} y={812} />
  </>
);

const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const chime = L(6, 0.88);
  const ch = C2.map((c, i) => ({
    node: <Tex tex={c} size={48} />,
    start: 0,
    right: i === 1 ? L(6, 0.6) : undefined,
    wrong: i === 0 ? L(7, 0.2) : i === 2 ? L(7, 0.6) : i === 3 ? L(8, 0.2) : i === 4 ? L(8, 0.65) : undefined,
    tag: [<span key="a">= AM</span>, null, <span key="c">AM + 4</span>, <span key="d">10 as OM</span>, <span key="e">diameter</span>][i],
    tagStart: [L(7, 0.25), 0, L(7, 0.65), L(8, 0.25), L(8, 0.7)][i],
    tagDx: i === 2 ? -14 : i === 4 ? 36 : 0,
  }));
  const _unused = 0;
  void _unused;
  return (
    <>
      <Stage>
        <FigE2 vals={1} sec={1} drop={1} rq={1 - F(f, L(4, 0.0), 10)} b={F(f, L(1, 0.4), 14) * (1 - F(f, L(3, 0.1), 10))} radii={F(f, L(2, 0.2), 18)} m={F(f, L(2, 0.4), 10)} ticks={F(f, L(2, 0.75), 12)} tri={F(f, L(3, 0.1), 14)} />
      </Stage>
      <TexAt p={[408, 700]} tex="\dfrac{15}{2}" size={48} color={GRN} o={F(f, L(3, 0.1), 10)} bg />
      <NotToScale x={60} y={812} />
      <Rows
        x={PX}
        y={100}
        out={L(4, 0.0)}
        size={56}
        rows={[
          { tex: `${cl(AMB, 'PT^2')} = ${tG('PA \\cdot PB')}`, start: L(0, 0.55) },
          { tex: `${cl(AMB, '10^2')} = 100 = ${tG('5 \\cdot PB')}`, start: L(1, 0.0) },
          { tex: `${tG('PB')} = \\dfrac{100}{5} = 20`, start: L(1, 0.38) },
          { tex: `${tG('AB')} = 20 - 5 = 15`, start: L(1, 0.78) },
        ]}
      />
      <Rows
        x={PX}
        y={20}
        size={48}
        gap={24}
        rows={[
          { tex: `r^2 = \\left(\\dfrac{15}{2}\\right)^2 + 4^2`, start: L(4, 0.35) },
          { tex: `= \\dfrac{225}{4} + \\dfrac{64}{4}`, start: L(5, 0.3) },
          { tex: `= \\dfrac{289}{4}`, start: L(5, 0.8) },
          { tex: `r = \\dfrac{17}{2}`, start: L(6, 0.2), size: 60, color: PINK },
        ]}
      />
      <AnswerBadge x={1700} y={470} start={chime} value="B" size={170} />
      <ChoiceRow x={PX} y={650} items={ch} tagSize={36} />
    </>
  );
};

// Example 3 (off-scale)
const E3: Record<string, Pt> = { O: [440, 470], E: [308, 305], A: [154.2, 305], C: [725.8, 305], B: [308, 167.6], D: [308, 772.4], M: [440, 305], N: [308, 470] };
const E3R = 330;
const C3 = ['25', '26', '27', '30', '35'];

const FigE3: React.FC<{ quad?: number; diag?: number; vals?: number; bd?: number; rq?: number; o?: number; pairs?: number; mn?: number; dropM?: number; dropN?: number; rect?: number; tri?: number; rad?: number; lens?: number; fixB?: number; lenEN?: number; lenOM?: number; fadeAE?: number; nn?: number }> = ({
  quad = 1, diag = 1, vals = 0, bd = 0, rq = 0, o = 0, pairs = 0, mn = 0, dropM = 0, dropN = 0, rect = 0, tri = 0, rad = 0, lens = 0, fixB = 0, lenEN = 0, lenOM = 0, fadeAE = 1, nn,
}) => {
  const nOp = nn ?? mn;
  const { A, B, C: Cc, D, E, O, M, N } = E3;
  void pairs;
  return (
    <>
      <Circ c={O} r={E3R} />
      <polygon points={poly([A, B, Cc, D])} fill="none" stroke={C.ink} strokeWidth={3} opacity={quad * 0.6} strokeLinejoin="round" />
      {rect > 0 && <polygon points={poly([O, M, E, N])} fill={C.amber} fillOpacity={0.2 * rect} />}
      {tri > 0 && <polygon points={poly([O, M, A])} fill={PINK} fillOpacity={0.15 * tri} />}
      <Dseg a={A} b={Cc} color={GRN} p={diag} w={8} />
      <Dseg a={B} b={D} color={VIO} p={diag} w={8} />
      <RightMark at={E} toward={Cc} along={B} o={diag} s={26} />
      <circle cx={E[0]} cy={E[1]} r={9} fill={C.ink} opacity={diag} />
      {[A, B, Cc, D].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={9} fill={C.ink} />)}
      <Lbl p={[108, 300]} text="A" size={52} />
      <Lbl p={[772, 300]} text="C" size={52} />
      <Lbl p={[356, 138]} text="B" size={52} />
      <Lbl p={[340, 820]} text="D" size={52} />
      <Lbl p={[268, 338]} text="E" size={52} o={diag} />
      {/* values */}
      <Lbl p={[231, 266]} text="8" color={GRN} size={56} o={vals * fadeAE} />
      <Lbl p={[517, 266]} text="22" color={GRN} size={56} o={vals * fadeAE} />
      <Bracket a={D} b={B} off={110} color={VIO} label="48" size={52} lab={50} o={bd} />
      <Lbl p={[O[0] + 40, O[1] + 48]} text="R = ?" color={PINK} size={52} o={rq} />
      <circle cx={O[0]} cy={O[1]} r={10} fill={C.ink} opacity={o} />
      <Lbl p={[O[0] + 26, O[1] + 40]} text="O" size={52} o={o} />
      {/* BE = 4 / DE = 44 */}
      <Lbl p={[338, 228]} text="4" color={VIO} size={52} o={fixB} />
      <Lbl p={[272, 560]} text="44" color={VIO} size={52} o={fixB} />
      {/* drops */}
      <Dseg a={O} b={M} color={BLU} p={dropM} w={6} dash="12 10" />
      <RightMark at={M} toward={O} along={A} o={dropM} s={26} />
      <Dseg a={O} b={N} color={BLU} p={dropN} w={6} dash="12 10" />
      <RightMark at={N} toward={O} along={B} o={dropN} s={26} />
      <circle cx={M[0]} cy={M[1]} r={9} fill={C.ink} opacity={mn} />
      <circle cx={N[0]} cy={N[1]} r={9} fill={C.ink} opacity={nOp} />
      <Lbl p={[455, 270]} text="M" size={52} o={mn} />
      <Lbl p={[262, 490]} text="N" size={52} o={nOp} />
      <Ticks p={M} q={Cc} n={1} color={C.ink} o={dropM} />
      <Ticks p={N} q={D} n={2} color={C.ink} o={dropN} />
      <Dseg a={O} b={A} color={PINK} p={rad} w={8} />
    </>
  );
};

const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const ch = C3.map((c, i) => ({ node: <span>{c}</span>, start: L(3, 0.2 + i * 0.13) }));
  return (
    <>
      <Stage>
        <FigE3 quad={F(f, 8, 30)} diag={F(f, L(1, 0.2), 24)} vals={F(f, L(2, 0.25), 12)} bd={F(f, L(2, 0.55), 14)} rq={F(f, L(2, 0.85), 12)} />
      </Stage>
      <NotToScale x={60} y={812} />
      <Card x={PX} y={100} w={980} start={4} size={42}>
        <div>
          Quadrilateral <b>ABCD</b> has all 4 corners on a circle.
        </div>
        <Line start={L(1, 0.0)}>Its diagonals <b>AC</b> and <b>BD</b> are perpendicular and cross at <b>E</b>.</Line>
        <Line start={L(2, 0.0)}>
          <b>AE = 8</b>, <b>CE = 22</b>, <b>BD = 48</b>. What is the radius?
        </Line>
      </Card>
      <ChoiceRow x={PX} y={440} items={ch} gap={40} minW={150} />
    </>
  );
};

const Try3: SceneComponent = ({ scene }) => (
  <>
    <PauseCompact
      scene={scene}
      text="ABCD has all 4 corners on a circle. Diagonals AC and BD are perpendicular and cross at E. AE = 8, CE = 22, BD = 48. Radius?"
      items={C3.map((c) => <span key={c}>{c}</span>)}
      fig={<FigE3 vals={1} bd={1} rq={1} />}
    />
    <NotToScale x={60} y={812} />
  </>
);

const Len15: React.FC<{ o: number }> = ({ o }) => (
  <>
    <Bracket a={E3.A} b={E3.M} off={45} color={GRN} w={5} o={o} />
    <Lbl p={[225, 259]} text="15" color={GRN} size={52} o={o} />
  </>
);

const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const pairs = ['1 \\cdot 176', '2 \\cdot 88', '4 \\cdot 44', '8 \\cdot 22', '11 \\cdot 16'];
  const ghost = pulse(f, L(3, 0.2), L(3, 0.7));
  const rectOn = F(f, L(6, 0.15), 14);
  const pulseM = pulse(f, L(6, 0.45), L(6, 0.58));
  const pulseN = pulse(f, L(6, 0.6), L(6, 0.75));
  const pulseE = pulse(f, L(6, 0.78), L(6, 0.95));
  const slide = F(f, L(7, 0.2), 30);
  const o4 = L(4, 0.0); // the right-panel rows give way to the two length workings
  const rowsOut = 1 - F(f, o4, 10);
  return (
    <>
      <Stage>
        <FigE3
          vals={F(f, 0, 6) * (1 - F(f, o4, 10))}
          fadeAE={1}
          bd={F(f, 0, 6) * (1 - F(f, o4, 10))}
          fixB={F(f, L(2, 0.88), 12)}
          o={F(f, L(3, 0.25), 12)}
          mn={F(f, L(4, 0.3), 10)}
          nn={F(f, L(5, 0.3), 10)}
          dropM={F(f, L(4, 0.15), 18)}
          dropN={F(f, L(5, 0.15), 18)}
          lens={0}
          rect={rectOn}
          rad={0}
        />
        {/* lengths, shown step by step */}
        <Bracket a={E3.A} b={E3.C} off={90} color={GRN} w={5} o={F(f, o4, 12)} />
        <Lbl p={[610, 215]} text="30" color={GRN} size={52} o={F(f, o4, 12)} />
        <Len15 o={F(f, L(4, 0.5), 10)} />
        <Lbl p={[374, 348]} text="7" color={GRN} size={52} o={F(f, L(4, 0.82), 10)} />
        <Bracket a={E3.B} b={E3.N} off={-110} color={VIO} w={5} o={F(f, L(5, 0.4), 10) * (1 - F(f, L(7, 0.15), 8))} />
        <Lbl p={[200, 319]} text="24" color={VIO} size={52} o={F(f, L(5, 0.4), 10) * (1 - F(f, L(7, 0.15), 8))} />
        <Lbl p={[262, 404]} text="20" color={VIO} size={52} o={F(f, L(5, 0.85), 10) * (1 - slide)} />
        <Lbl p={[262 + (484 - 262) * slide, 404 - 16 * slide]} text="20" color={BLU} size={52} o={slide > 0 ? 1 : 0} />
        <Lbl p={[484, 440]} text="OM" color={BLU} size={36} o={slide} />
        {/* right angles pulse */}
        {[
          [E3.M, E3.O, E3.A, pulseM] as const,
          [E3.N, E3.O, E3.B, pulseN] as const,
          [E3.E, E3.C, E3.B, pulseE] as const,
        ].map(([at, to, al, o], i) => (
          <g key={i}>{o > 0 && <circle cx={at[0]} cy={at[1]} r={22 + 14 * o} fill="none" stroke={C.amber} strokeWidth={7} opacity={o} />}</g>
        ))}
        {/* ghost of the Example 2 drop */}
        {ghost > 0 && (
          <g opacity={ghost * 0.85} transform="translate(1500 640) scale(0.78)">
            <circle cx={0} cy={0} r={90} fill="none" stroke={C.muted} strokeWidth={4} />
            <line x1={-70} y1={56} x2={70} y2={56} stroke={C.muted} strokeWidth={5} />
            <line x1={0} y1={0} x2={0} y2={56} stroke={BLU} strokeWidth={5} strokeDasharray="10 8" />
          </g>
        )}
      </Stage>
      <NotToScale x={60} y={812} />
      <Eq x={PX} y={110} start={L(0, 0.55)} out={o4} tex={`${tG('BE')} \\cdot ${tV('DE')} = ${tG('8')} \\times ${tG('22')}`} size={56} />
      <Eq x={PX} y={200} start={L(1, 0.15)} out={o4} tex={`= 176`} size={56} />
      <Eq x={PX} y={290} start={L(1, 0.6)} out={o4} tex={`${tV('BE + DE')} = 48`} size={56} />
      <div style={{ position: 'absolute', left: PX, top: 390, display: 'flex', gap: 14, opacity: F(f, L(2, 0.05), 10) * rowsOut }}>
        {pairs.map((p, i) => {
          const hit = i === 2 ? F(f, L(2, 0.62), 8) : 0;
          return (
            <div key={i} style={{ position: 'relative', background: hit > 0 ? 'rgba(33,196,93,0.18)' : C.card, border: hit > 0 ? `4px solid ${C.green}` : `3px solid ${C.line}`, borderRadius: 16, padding: '6px 14px', opacity: F(f, L(2, 0.12 + i * 0.07), 8) }}>
              <Tex tex={p} size={48} />
              {i === 2 && <div style={{ position: 'absolute', right: -14, top: -22, opacity: hit }}><Mkc /></div>}
            </div>
          );
        })}
      </div>
      <Eq x={PX} y={490} start={L(2, 0.78)} out={o4} tex={`${tG('4')} \\times ${tV('44')} = 176,\\; 4 + 44 = 48`} size={56} />
      <Tag x={PX} y={600} start={L(2, 0.9)} out={o4} color={C.violet} size={40}>either order works</Tag>
      {ghost > 0 && <Say x={1420} y={740} start={L(3, 0.2)} size={40} w={400} color={C.muted}>like Example 2</Say>}
      <TokRow x={PX} y={150} size={56} toks={[{ tex: 'EM = 15 - 8', show: F(f, L(4, 0.66), 10) }, { tex: '= 7', show: F(f, L(4, 0.82), 10) }]} />
      <TokRow x={PX} y={260} size={56} toks={[{ tex: 'EN = 24 - 4', show: F(f, L(5, 0.68), 10) }, { tex: '= 20', show: F(f, L(5, 0.85), 10) }]} />
    </>
  );
};

const Ex3Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const chime = L(1, 0.85);
  const ch = C3.map((c, i) => ({ node: <span>{c}</span>, start: 0, right: i === 0 ? L(1, 0.4) : undefined }));
  const beat = F(f, L(1, 0.0), 14);
  return (
    <>
      <Stage>
        <FigE3 vals={0} bd={0} o={1} mn={1} dropM={1} dropN={1} rect={0} tri={F(f, L(0, 0.1), 14)} rad={F(f, L(0, 0.15), 14)} />
        <Len15 o={1} />
        <Lbl p={[484, 388]} text="20" color={BLU} size={52} />
      </Stage>
      <NotToScale x={60} y={812} />
      <TokRow x={PX} y={130} size={56} toks={[{ tex: `${tG('15')}^2 + ${tB('20')}^2`, show: F(f, L(0, 0.3), 10) }, { tex: '= 225 + 400 = 625', show: F(f, L(0, 0.8), 10) }]} />
      <Eq x={PX} y={260} start={L(1, 0.0)} tex={`R = 25`} size={96} color={PINK} />
      <AnswerBadge x={1650} y={450} start={chime} value="25" size={230 + 20 * (1 - beat)} />
      <Confetti x={1650} y={450} start={chime} seed={7} />
      <ChoiceRow x={PX} y={640} items={ch} />
    </>
  );
};

const Ex3Wrong: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const ch = C3.map((c, i) => ({
    node: <span>{c}</span>,
    start: 0,
    right: i === 0 ? 0 : undefined,
    wrong: [undefined, L(1, 0.7), L(1, 0.3), L(0, 0.25), L(0, 0.7)][i],
    tag: [null, <span key="b">CE + BE</span>, <span key="c">7 + 20</span>, <span key="d">AC = 30</span>, <span key="e">15 + 20</span>][i],
    tagStart: [0, L(1, 0.75), L(1, 0.35), L(0, 0.3), L(0, 0.75)][i],
  }));
  return (
    <>
      <Stage>
        <FigE3 vals={0} bd={0} o={1} mn={1} dropM={1} dropN={1} tri={1} rad={1} />
        <Len15 o={1} />
        <Lbl p={[484, 388]} text="20" color={BLU} size={52} />
        <Lbl p={[374, 348]} text="7" color={GRN} size={52} o={F(useCurrentFrame(), L(1, 0.2), 8)} />
      </Stage>
      <NotToScale x={60} y={812} />
      <ChoiceRow x={PX} y={300} items={ch} gap={40} minW={150} tagSize={38} />
    </>
  );
};

// ---------------------------------------------------------------------------------------------
// Traps, tips, summary
// ---------------------------------------------------------------------------------------------
const TrapCard: React.FC<{ y: number; start: number; title: string; rows: { tex: string; ok: boolean; start: number }[] }> = ({ y, start, title, rows }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '10px 28px 14px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 36, fontWeight: 900, color: C.muted, marginBottom: 4 }}>{title}</div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, r.start), borderLeft: `8px solid ${r.ok ? C.green : C.red}`, paddingLeft: 18, marginTop: 6, height: 64 }}>
          <Tex tex={r.tex} size={52} color={r.ok ? C.ink : C.red} />
          <Mkc ok={r.ok} />
        </div>
      ))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const P: Pt = [110, 560];
  const A: Pt = [272, 560];
  const B: Pt = [708, 560];
  const O: Pt = [480, 560];
  void O;
  return (
    <>
      <Stage>
        <Circ c={[480, 560]} r={230} />
        <Seg a={P} b={[740, 560]} color={GRN} w={8} />
        <circle cx={P[0]} cy={P[1]} r={10} fill={C.ink} />
        <circle cx={A[0]} cy={A[1]} r={9} fill={C.ink} />
        <circle cx={B[0]} cy={B[1]} r={9} fill={C.ink} />
        <Lbl p={[P[0], P[1] - 46]} text="P" size={52} />
        <Lbl p={[A[0] - 6, A[1] - 46]} text="A" size={52} />
        <Lbl p={[B[0] + 6, B[1] - 46]} text="B" size={52} />
        <Bracket a={P} b={A} off={-56} color={GRN} label="4" size={48} lab={38} o={F(f, L(0, 0.75), 10)} />
        <Bracket a={A} b={B} off={-56} color={GRN} label="5" size={48} lab={38} o={F(f, L(0, 0.9), 10)} />
        <Bracket a={P} b={B} off={-150} color={GRN} label="9" size={48} lab={38} o={F(f, L(1, 0.2), 10)} />
      </Stage>
      <NotToScale x={60} y={812} />
      <TrapCard
        y={100}
        start={L(0, 0.2)}
        title="Trap 1: use the whole line"
        rows={[
          { tex: `4 \\times 5`, ok: false, start: L(1, 0.8) },
          { tex: `4 \\times 9 = 36`, ok: true, start: L(1, 0.45) },
        ]}
      />
      <TrapCard
        y={320}
        start={L(2, 0.0)}
        title="Trap 2: square the tangent"
        rows={[
          { tex: `PT = 36`, ok: false, start: L(2, 0.6) },
          { tex: `PT^2 = 36 \\Rightarrow PT = 6`, ok: true, start: L(2, 0.35) },
        ]}
      />
      <TrapCard
        y={540}
        start={L(3, 0.0)}
        title="Trap 3: multiply, don't add"
        rows={[
          { tex: `4 + 6 = 3 + 8`, ok: false, start: L(3, 0.35) },
          { tex: `4 \\times 6 = 3 \\times 8`, ok: true, start: L(3, 0.7) },
        ]}
      />
    </>
  );
};

const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const { P, A, B, T, S } = pT;
  const toH = F(f, L(2, 0.0), 12);
  const figT = 1 - toH;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: figT }}>
        <Stage>
          <Circ c={TO} r={TR} />
          <Seg a={P} b={B} color={GRN} w={6} o={0.5} />
          <Seg a={P} b={T} color={AMB} w={9} />
          <Seg a={P} b={S} color={AMB} w={9} o={F(f, L(0, 0.2), 14)} />
          <Seg a={TO} b={T} color={PINK} w={5} o={0.6} />
          <Seg a={TO} b={S} color={PINK} w={5} o={0.6 * F(f, L(0, 0.2), 14)} />
          <Ticks p={P} q={T} n={2} color={C.ink} o={F(f, L(0, 0.4), 10)} />
          <Ticks p={P} q={S} n={2} color={C.ink} o={F(f, L(0, 0.4), 10)} />
          {[P, A, B, T, S].map((q, i) => (
            <circle key={i} cx={q[0]} cy={q[1]} r={9} fill={C.ink} opacity={i === 4 ? F(f, L(0, 0.2), 8) : 1} />
          ))}
          <Lbl p={[P[0] - 6, P[1] + 44]} text="P" size={52} />
          <Lbl p={[T[0], T[1] - 44]} text="T" size={52} />
          <Lbl p={[S[0], S[1] + 46]} text="S" size={52} o={F(f, L(0, 0.2), 8)} />
        </Stage>
      </div>
      <Eq x={PX} y={190} start={L(0, 0.55)} out={L(2, 0.0)} tex={`${cl(AMB, 'PS^2')} = ${tG('PA \\cdot PB')} = ${cl(AMB, 'PT^2')}`} size={64} />
      <Eq x={PX} y={290} start={L(0, 0.8)} out={L(2, 0.0)} tex={`\\Rightarrow ${cl(AMB, 'PS')} = ${cl(AMB, 'PT')}`} size={64} />
      <Eq x={PX} y={430} start={L(1, 0.35)} tex={`\\text{outside: } ${tB('d^2')} - ${tP('r^2')}`} size={64} />
      <Eq x={PX} y={540} start={L(1, 0.72)} tex={`\\text{inside: } ${tP('r^2')} - ${tB('d^2')}`} size={64} />
      <div style={{ position: 'absolute', inset: 0, opacity: toH }}>
        <Stage>
          <Circ c={HO} r={HR} />
          <line x1={HO[0]} y1={HO[1]} x2={HP[0]} y2={HP[1]} stroke={BLU} strokeWidth={8} />
          <line x1={HO[0]} y1={HO[1]} x2={HO[0] + 330 * Math.cos(0.5)} y2={HO[1] - 330 * Math.sin(0.5)} stroke={PINK} strokeWidth={8} />
          <circle cx={HO[0]} cy={HO[1]} r={10} fill={C.ink} />
          <circle cx={HP[0]} cy={HP[1]} r={11} fill={C.ink} />
          <Lbl p={[HP[0] - 40, HP[1] + 38]} text="P" size={52} />
          <Lbl p={[HO[0] + 28, HO[1] - 34]} text="O" size={48} />
          <Lbl p={[HO[0] + 150, HO[1] - 140]} text="r = 5" color={PINK} size={52} o={F(f, L(2, 0.2), 10)} />
          <Lbl p={[HO[0] - 20, HO[1] + 100]} text="d = 3" color={BLU} size={52} o={F(f, L(2, 0.35), 10)} />
        </Stage>
        <Eq x={PX} y={660} start={L(2, 0.6)} tex={`5^2 - 3^2 = 25 - 9 = 16`} size={64} />
      </div>
    </>
  );
};

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 100, display: 'flex', justifyContent: 'center', ...fadeUp(f, 4) }}>
        <div style={{ background: C.card, borderRadius: 28, padding: '10px 44px', boxShadow: '0 8px 28px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
          <Tex tex={FULL} size={84} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center', gap: 90 }}>
        {(['in', 'out', 'tan'] as const).map((k, i) => (
          <div key={k} style={{ textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, L(0, 0.4 + i * 0.15)) }}>
            <Icon kind={k} size={200} />
            <div>{k === 'in' ? 'inside' : k === 'out' ? 'outside' : 'tangent'}</div>
          </div>
        ))}
      </div>
      <Say x={960} y={560} w={1200} align="center" start={L(1, 0.5)} size={52} color={GRN} weight={900}>every length starts at P</Say>
      {['1. Split a chord', '2. Radius from a tangent', '3. Radius from crossing diagonals'].map((t, i) => (
        <Say key={t} x={960} y={640 + i * 62} w={1200} align="center" start={L(2, 0.15 + i * 0.25)} size={44} color={C.ink}>{t}</Say>
      ))}
      <SignOff start={L(3, 0.1)} text="Happy circle hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  name: Name,
  says: Says,
  'says-out': SaysOut,
  proof1: Proof1,
  proof2: Proof2,
  proof3: Proof3,
  ex1: Ex1,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  'ex3-reveal': Ex3Reveal,
  'ex3-wrong': Ex3Wrong,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook figure (chord at stop 1 with a ghost at stop 2), no example answers.
export const Thumb: React.FC = () => {
  const m = mk(320, 360, 54);
  const O = m([0, 0]);
  const P = m(H_P);
  const ends = (th: number): [Pt, Pt] => {
    const [t1, t2] = hits(H_P, th, H_R);
    return [m(along(H_P, th, t1)), m(along(H_P, th, t2))];
  };
  const [a1, a2] = ends(H_STOP1);
  const [b1, b2] = ends(H_STOP2);
  const lab = (p: Pt, q: Pt, t: string, c: string, side: number) => {
    const mm = mid(p, q);
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n: Pt = [((q[1] - p[1]) / len) * side, (-(q[0] - p[0]) / len) * side];
    return <Lbl p={[mm[0] + n[0] * 48, mm[1] + n[1] * 48]} text={t} color={c} size={80} />;
  };
  return (
    <ThumbFrame chip="AMC 10 Formula" lines={['Why Always', <span key="s" style={{ color: GRN }}>16?</span>]}>
      <svg viewBox="0 0 640 720" style={{ width: '100%', height: '100%' }}>
        <circle cx={O[0]} cy={O[1]} r={H_R * 54} fill="none" stroke={C.ink} strokeWidth={7} />
        <line x1={a1[0]} y1={a1[1]} x2={a2[0]} y2={a2[1]} stroke={GRN} strokeWidth={11} strokeLinecap="round" opacity={0.5} />
        <line x1={b1[0]} y1={b1[1]} x2={b2[0]} y2={b2[1]} stroke={VIO} strokeWidth={13} strokeLinecap="round" />
        {lab(P, a1, '2', GRN, -1)}
        {lab(P, a2, '8', GRN, 1)}
        {lab(P, b1, '4', VIO, -1)}
        {lab(P, b2, '4', VIO, -1)}
        <circle cx={P[0]} cy={P[1]} r={13} fill={C.ink} />
        <Lbl p={[P[0] + 14, P[1] - 54]} text="P" size={66} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void [angleOf, Ex1];
