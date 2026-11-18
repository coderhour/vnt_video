import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A_DEG, ArcS, B_DEG, Chip, Circ, C_DEG, D_DEG, Dt, FIG, GREY, INK, Ln, O, OutLbl, Sq, Tint, Wedge, angAt, fade, lerp, lerpP, polar, pt, wedgeLbl, type G } from './geo';
import { AMB, BLU, Chime, GRN, Lbl, PNK, Say, Tag, Ticks, TokRow, VIO, pulse, tG, tV, tX, tY, type Tok } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);

const easeIO = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
/** Piecewise value track with ease-in-out between keys [frame, value]. */
export const track = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i];
    const [f1, v1] = keys[i + 1];
    if (f <= f1) return lerp(v0, v1, easeIO((f - f0) / (f1 - f0)));
  }
  return keys[keys.length - 1][1];
};

export const FORM_TEX = `${tG('\\angle ACB')} = \\tfrac12\\,${tV('\\angle AOB')}`;

/** Row of tokens whose parts show up at their own times. */
const toks = (f: number, parts: [string, number | null, string?][]): Tok[] =>
  parts.map(([tex, t, color]) => ({ tex, color, show: t === null ? 1 : F(f, t, 10) }));

const g = FIG;
const Ap = pt(g, A_DEG);
const Bp = pt(g, B_DEG);
const Cp = pt(g, C_DEG);
const Dp = pt(g, D_DEG);
const Op = O(g);

/** Dark card behind the right-panel title/formula. */
const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; children?: React.ReactNode }> = ({ x, y, w, h, o = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
);

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const th = track(f, [[0, 160], [18, 160], [105, 40], [118, 40], [195, 110]]);
  const P = pt(g, th);
  const val = Math.round(angAt(Ap, P, Bp));
  const named = F(f, 200, 8);
  const pls = pulse(f, at(scene, 0, 0.78), at(scene, 0, 0.92));
  const t1 = at(scene, 1, 0.05);
  const lab = wedgeLbl(P, Ap, Bp, 138);
  return (
    <>
      <Stage>
        <Circ g={g} />
        <ArcS g={g} a0={A_DEG} a1={B_DEG} />
        <Ln a={P} b={Ap} />
        <Ln a={P} b={Bp} />
        <Wedge v={P} a={Ap} b={Bp} color={GRN} r={58} />
        <Dt p={Ap} />
        <Dt p={Bp} />
        <Dt p={P} color={GRN} r={13} />
        <OutLbl g={g} deg={A_DEG} text="A" />
        <OutLbl g={g} deg={B_DEG} text="B" />
        <Lbl p={lab} text={`${val}°`} size={56 * (1 + 0.25 * pls)} color={GRN} />
        <Lbl p={polar(Op, th, g.R * g.k + 46)} text="C" o={named} />
      </Stage>
      <Card x={1010} y={290} w={820} h={290} o={F(f, t1, 12)}>
        <div style={{ fontSize: 88, fontWeight: 900, lineHeight: 1.12, textAlign: 'center', transform: `translateY(${(1 - F(f, t1, 12)) * 16}px)` }}>
          The <span style={{ color: GRN }}>Inscribed</span>
          <br />
          Angle Theorem
        </div>
      </Card>
    </>
  );
};

// =====================================================================================
/** The shared Figure F base: circle, A, B, C, chords from C, labels. */
const FigBase: React.FC<{ arc?: number; labels?: boolean; cLabel?: boolean }> = ({ arc = 1, labels = true, cLabel = true }) => (
  <>
    <Circ g={g} />
    <ArcS g={g} a0={A_DEG} a1={B_DEG} o={arc} />
    {labels && (
      <>
        <OutLbl g={g} deg={A_DEG} text="A" />
        <OutLbl g={g} deg={B_DEG} text="B" />
        {cLabel && <OutLbl g={g} deg={C_DEG} text="C" d={44} />}
      </>
    )}
  </>
);

/** Arrow from p toward q (stops `gap` short), with a head. */
const Arrow: React.FC<{ p: Pt2; q: Pt2; color: string; o: number; gap?: number }> = ({ p, q, color, o, gap = 14 }) => {
  if (o <= 0) return null;
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  const e: Pt2 = [q[0] - u[0] * gap, q[1] - u[1] * gap];
  const h = (s: number): Pt2 => [e[0] - 30 * (u[0] * Math.cos(s) - u[1] * Math.sin(s)), e[1] - 30 * (u[1] * Math.cos(s) + u[0] * Math.sin(s))];
  return (
    <g opacity={o} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none">
      <line x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]} />
      <path d={`M ${h(0.5)[0]} ${h(0.5)[1]} L ${e[0]} ${e[1]} L ${h(-0.5)[0]} ${h(-0.5)[1]}`} />
    </g>
  );
};
type Pt2 = [number, number];

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rad = (t: number) => F(f, at(scene, 0, t), 22);
  const radO = rad(0.1);
  const wO = F(f, at(scene, 0, 0.55), 10);
  const chipC = fade(f, at(scene, 0, 0.55), at(scene, 3, 0));
  const chipI = fade(f, at(scene, 1, 0.55), at(scene, 3, 0));
  const chordPulse = pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.6));
  const arcGlow = pulse(f, at(scene, 2, 0.25), at(scene, 3, 0.0));
  const arrows = fade(f, at(scene, 2, 0.5), at(scene, 3, 0.0));
  const chipArc = fade(f, at(scene, 2, 0.55), at(scene, 3, 0.0));
  const M = pt(g, 275);
  const bis1 = lerpP(Cp, M, 0.17);
  const bis2 = lerpP(Op, M, 0.4);
  // formula card
  const fo = F(f, at(scene, 3, 0.1), 10);
  const parts: [string, number][] = [
    [tG('\\angle ACB'), 0.42],
    ['=', 0.55],
    ['\\tfrac12', 0.7],
    [tV('\\angle AOB'), 0.82],
  ];
  const ftoks: Tok[] = parts.map(([tex, t]) => ({ tex, show: F(f, at(scene, 3, t), 10) }));
  const t110 = F(f, at(scene, 4, 0.72), 10);
  const flash55 = pulse(f, at(scene, 5, 0.38), at(scene, 5, 0.8));
  const ring = pulse(f, at(scene, 6, 0.2), at(scene, 6, 0.5));
  const farGlow = pulse(f, at(scene, 6, 0.55), at(scene, 6, 0.95));
  const wC = wedgeLbl(Cp, Ap, Bp, 150);
  return (
    <>
      <Stage>
        <FigBase arc={1} />
        <ArcS g={g} a0={A_DEG} a1={B_DEG} w={10 + 12 * arcGlow + 8 * farGlow} color={AMB} o={Math.max(arcGlow, farGlow) * 0.5} />
        <Ln a={Cp} b={Ap} />
        <Ln a={Cp} b={Bp} />
        <Ln a={Cp} b={Ap} color={GRN} w={4 + 6 * chordPulse} o={chordPulse} />
        <Ln a={Cp} b={Bp} color={GRN} w={4 + 6 * chordPulse} o={chordPulse} />
        <Wedge v={Cp} a={Ap} b={Bp} color={GRN} r={58} o={F(f, at(scene, 1, 0.1), 10)} />
        <Ln a={Op} b={Ap} color={VIO} w={6} p={radO} />
        <Ln a={Op} b={Bp} color={VIO} w={6} p={radO} />
        <Wedge v={Op} a={Ap} b={Bp} color={VIO} r={62} o={wO} />
        <Dt p={Op} color={VIO} r={11} />
        <Lbl p={polar(Op, 90, 50)} text="O" color={VIO} o={F(f, 6, 10)} />
        <Dt p={Ap} />
        <Dt p={Bp} />
        <Dt p={Cp} color={GRN} r={11} ring={ring} />
        <Arrow p={bis1} q={M} color={GRN} o={arrows} />
        <Arrow p={bis2} q={M} color={VIO} o={arrows} />
        <Lbl p={polar(Op, 265, 150)} text="110°" size={52} color={VIO} o={t110} />
        <Lbl p={wC} text="55°" size={56 * (1 + 0.3 * flash55)} color={GRN} o={F(f, at(scene, 5, 0.38), 8)} />
      </Stage>
      <Chip x={455} y={640} o={chipC} color={VIO} size={40}>central angle</Chip>
      <Chip x={470} y={52} o={chipI} color={GRN} size={40}>inscribed angle</Chip>
      <Chip x={930} y={730} o={chipArc} color={AMB} size={44}>same arc AB</Chip>
      <Card x={990} y={160} w={890} h={150} o={fo}>
        <div style={{ width: 860, height: 130 }} />
      </Card>
      <TokRow x={1010} y={180} toks={ftoks} size={80} />
      <Say x={1010} y={318} start={at(scene, 3, 0.9)} size={38} weight={800} color={AMB} w={600}>same arc AB</Say>
      <TokRow
        x={1010}
        y={400}
        size={64}
        toks={toks(f, [
          [`${tV('110^\\circ')} \\div 2 =`, at(scene, 5, 0.05)],
          [tG(`55^\\circ`), at(scene, 5, 0.38)],
        ])}
      />
      <Chip x={1010} y={560} o={fade(f, at(scene, 6, 0.22))} color={GRN} size={44}>corner ON the circle</Chip>
      <Chip x={1010} y={650} o={fade(f, at(scene, 6, 0.55))} color={AMB} size={44}>the far arc, away from the corner</Chip>
      <Chip x={50} y={265} o={fade(f, at(scene, 6, 0.6), at(scene, 6, 0.6) + 45)} color="#9aa0ad" size={34}>not this one</Chip>
    </>
  );
};

// =====================================================================================
const P1_ROW_X = 990;

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const num = 1 - F(f, 4, 14);
  const diam = F(f, at(scene, 0, 0.35), 25);
  const dLbl = F(f, at(scene, 0, 0.78), 8);
  const chipD = fade(f, at(scene, 0, 0.82), at(scene, 2, 0));
  const flash12 = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.5));
  const tick1 = F(f, at(scene, 1, 0.4), 8);
  const tintX = F(f, at(scene, 1, 0.72), 14);
  const wx = F(f, at(scene, 2, 0.5), 10);
  const xLbl = F(f, at(scene, 2, 0.78), 8);
  const wAOC = F(f, at(scene, 3, 0.62), 10);
  const lineGlow = pulse(f, at(scene, 4, 0.05), at(scene, 4, 0.45));
  const l180 = fade(f, at(scene, 4, 0.08), at(scene, 5, 0.0));
  const wAOD = F(f, at(scene, 4, 0.76), 10);
  const tick2 = F(f, at(scene, 5, 0.18), 8);
  const tintY = F(f, at(scene, 5, 0.26), 14);
  const wy = F(f, at(scene, 5, 0.5), 10);
  const yLbl = F(f, at(scene, 5, 0.64), 8);
  const w2y = F(f, at(scene, 5, 0.78), 10);
  const glowACB = pulse(f, at(scene, 6, 0.3), at(scene, 6, 0.85));
  const glowAOB = pulse(f, at(scene, 6, 0.75), at(scene, 7, 0.0));
  const boxAt = at(scene, 7, 0.72);
  const boxP = pop(f, boxAt);
  // inset (centre outside)
  const ins = F(f, at(scene, 8, 0.08), 14);
  const rowsOut = at(scene, 8, 0.0);
  return (
    <>
      <Stage>
        <g opacity={1 - 0.7 * ins}>
          <Circ g={g} />
          <Tint pts={[Op, Ap, Cp]} color={BLU} o={tintX} fo={0.14} />
          <Tint pts={[Op, Bp, Cp]} color={PNK} o={tintY} fo={0.14} />
          <ArcS g={g} a0={A_DEG} a1={B_DEG} o={num * 0.0} />
          <Ln a={Cp} b={Ap} />
          <Ln a={Cp} b={Bp} />
          <Ln a={Op} b={Ap} color={VIO} w={5} o={1} />
          <Ln a={Op} b={Bp} color={VIO} w={5} o={Math.max(num, F(f, at(scene, 5, 0.1), 10))} />
          <Ln a={Op} b={Ap} color={VIO} w={10} o={flash12} />
          <Ln a={Op} b={Cp} color={VIO} w={10} o={flash12} />
          <Wedge v={Cp} a={Ap} b={Bp} color={GRN} r={58} o={num} />
          <Wedge v={Op} a={Ap} b={Bp} color={VIO} r={62} o={num} />
          <Lbl p={polar(Op, 265, 150)} text="110°" size={52} color={VIO} o={num} />
          <Lbl p={polar(Cp, 270, 135)} text="55°" size={52} color={GRN} o={num} />
          {/* the diameter C -> O -> D */}
          <Ln a={Cp} b={Dp} color={INK} w={3} dash="12 10" p={diam} o={1 - lineGlow} />
          <Ln a={Cp} b={Dp} color={AMB} w={9} p={1} o={lineGlow} />
          <Ticks p={Op} q={Ap} n={1} color={VIO} o={tick1} />
          <Ticks p={Op} q={lerpP(Op, Cp, 0.5)} n={1} color={VIO} o={tick1} />
          <Ticks p={Op} q={Bp} n={2} color={VIO} o={tick2} />
          <Ticks p={Op} q={lerpP(Op, Cp, 1.56)} n={2} color={VIO} o={tick2} />
          {/* x wedges */}
          <Wedge v={Ap} a={Op} b={Cp} color={BLU} r={64} o={wx} />
          <Wedge v={Cp} a={Op} b={Ap} color={BLU} r={70} o={wx} />
          <Lbl p={wedgeLbl(Ap, Op, Cp, 112)} text="x" color={BLU} size={52} o={xLbl} />
          <Lbl p={wedgeLbl(Cp, Op, Ap, 118)} text="x" color={BLU} size={52} o={xLbl} />
          {/* angle AOC */}
          <Wedge v={Op} a={Ap} b={Cp} color={VIO} r={56} o={wAOC} fo={0.35} />
          <Lbl p={[428, 430]} text="180° − 2x" color={VIO} size={32} o={wAOC} />
          {/* angle AOD, BOD */}
          <Wedge v={Op} a={Ap} b={Dp} color={BLU} r={60} o={wAOD} fo={0.4} />
          <Lbl p={polar(Op, 255, 112)} text="2x" color={BLU} size={52} o={wAOD} />
          <Lbl p={[705, 690]} text="180°" color={AMB} size={44} o={l180} />
          <Wedge v={Bp} a={Op} b={Cp} color={PNK} r={64} o={wy} />
          <Wedge v={Cp} a={Op} b={Bp} color={PNK} r={90} o={wy} />
          <Lbl p={wedgeLbl(Bp, Op, Cp, 90)} text="y" color={PNK} size={52} o={yLbl} />
          <Lbl p={wedgeLbl(Cp, Op, Bp, 200)} text="y" color={PNK} size={52} o={yLbl} />
          <Wedge v={Op} a={Bp} b={Dp} color={PNK} r={70} o={w2y} fo={0.4} />
          <Lbl p={polar(Op, 310, 138)} text="2y" color={PNK} size={52} o={w2y} />
          {/* glows */}
          <Wedge v={Cp} a={Ap} b={Bp} color={GRN} r={110} o={glowACB} fo={0.15} w={6} />
          <Wedge v={Op} a={Ap} b={Bp} color={VIO} r={190} o={glowAOB} fo={0.12} w={6} />
          <Dt p={Op} color={VIO} r={11} />
          <Dt p={Ap} />
          <Dt p={Bp} />
          <Dt p={Cp} color={GRN} r={11} />
          <Dt p={Dp} r={10} o={diam > 0.95 ? 1 : 0} />
          <OutLbl g={g} deg={A_DEG} text="A" />
          <OutLbl g={g} deg={B_DEG} text="B" />
          <OutLbl g={g} deg={C_DEG} text="C" d={44} />
          <Lbl p={[Dp[0] + 54, Dp[1] + 14]} text="D" o={dLbl} />
          <Lbl p={polar(Op, 30, 54)} text="O" color={VIO} />
        </g>
        <InsetCase scene={scene} o={ins} />
      </Stage>
      <Chip x={1010} y={172} o={chipD} color={INK} size={44}>diameter</Chip>
      <RowAOC scene={scene} />
      <RowAOD scene={scene} />
      <RowBOD scene={scene} />
      <RowsTotal scene={scene} />
      <InsetRowsHtml scene={scene} />
      <div style={{ position: 'absolute', left: 1000, top: 530, transform: `scale(${boxP})`, transformOrigin: '0 50%', opacity: Math.min(1, boxP) * (1 - F(f, rowsOut, 8)), background: C.card, border: `6px solid ${C.green}`, borderRadius: 28, padding: '12px 30px', boxShadow: '0 12px 36px rgba(33,196,93,0.25)', whiteSpace: 'nowrap' }}>
        <Tex tex={`${tG('\\angle ACB')} = \\tfrac12\\,${tV('\\angle AOB')}`} size={74} />
      </div>
      <Chime at={at(scene, 7, 0.97)} />
    </>
  );
};

const RowAOC: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - F(f, at(scene, 6, 0), 10);
  return (
    <div style={{ opacity: out }}>
      <TokRow x={P1_ROW_X} y={170} size={46} toks={toks(f, [[tV('\\angle AOC'), at(scene, 3, 0.4)], ['=', at(scene, 3, 0.5)], [`180^\\circ - 2${tX('x')}`, at(scene, 3, 0.72)]])} />
    </div>
  );
};
const RowAOD: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - F(f, at(scene, 6, 0), 10);
  return (
    <div style={{ opacity: out }}>
      <TokRow
        x={P1_ROW_X}
        y={265}
        size={46}
        toks={toks(f, [
          [tV('\\angle AOD'), at(scene, 4, 0.3)],
          ['=', at(scene, 4, 0.4)],
          [`180^\\circ - (180^\\circ - 2${tX('x')})`, at(scene, 4, 0.55)],
          ['=', at(scene, 4, 0.78)],
          [tX('2x'), at(scene, 4, 0.85)],
        ])}
      />
    </div>
  );
};
const RowBOD: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - F(f, at(scene, 8, 0), 10);
  return (
    <div style={{ opacity: out }}>
      <TokRow x={P1_ROW_X} y={360} size={46} toks={toks(f, [[tV('\\angle BOD'), at(scene, 5, 0.66)], ['=', at(scene, 5, 0.74)], [tY('2y'), at(scene, 5, 0.86)]])} />
    </div>
  );
};
const RowsTotal: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - F(f, at(scene, 8, 0), 10);
  return (
    <div style={{ opacity: out }}>
      <TokRow x={P1_ROW_X} y={170} size={54} toks={toks(f, [[tG('\\angle ACB'), at(scene, 6, 0.12)], ['=', at(scene, 6, 0.22)], [`${tX('x')} + ${tY('y')}`, at(scene, 6, 0.4)]])} />
      <TokRow x={P1_ROW_X} y={265} size={54} toks={toks(f, [[tV('\\angle AOB'), at(scene, 6, 0.55)], ['=', at(scene, 6, 0.65)], [`${tX('2x')} + ${tY('2y')}`, at(scene, 6, 0.88)]])} />
      <TokRow x={P1_ROW_X} y={450} size={54} toks={toks(f, [[`${tX('2x')} + ${tY('2y')}`, at(scene, 7, 0.05)], ['=', at(scene, 7, 0.2)], [`2(${tX('x')} + ${tY('y')})`, at(scene, 7, 0.3)]])} />
    </div>
  );
};

/** Case 2: the centre is outside the angle (inset at the right). */
const G2: G = { cx: 1400, cy: 570, k: 44, R: 5 };
const InsetCase: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; o: number }> = ({ scene, o }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const h = G2;
  const A2 = pt(h, A_DEG);
  const B2 = pt(h, B_DEG);
  const C2 = pt(h, 0);
  const D2 = pt(h, 180);
  const O2 = O(h);
  const wxy = F(f, at(scene, 8, 0.4), 10);
  const w2 = F(f, at(scene, 8, 0.86), 10);
  return (
    <g opacity={o}>
      <Circ g={h} />
      <Ln a={C2} b={A2} w={4} />
      <Ln a={C2} b={B2} w={4} />
      <Ln a={C2} b={D2} w={3} dash="10 8" />
      <Ln a={O2} b={A2} color={VIO} w={4} />
      <Ln a={O2} b={B2} color={VIO} w={4} />
      <Wedge v={C2} a={D2} b={B2} color={PNK} r={140} o={wxy} />
      <Wedge v={C2} a={D2} b={A2} color={BLU} r={90} o={wxy} />
      <Lbl p={wedgeLbl(C2, D2, A2, 125)} text="x" color={BLU} size={48} o={wxy} />
      <Lbl p={wedgeLbl(C2, D2, B2, 190)} text="y" color={PNK} size={48} o={wxy} />
      <Wedge v={O2} a={B2} b={D2} color={PNK} r={48} o={w2} fo={0.4} />
      <Wedge v={O2} a={A2} b={D2} color={BLU} r={40} o={w2} fo={0.45} />
      <Lbl p={polar(O2, 200, 108)} text="2x" color={BLU} size={40} o={w2} />
      <Lbl p={polar(O2, 285, 62)} text="2y" color={PNK} size={40} o={w2} />
      <Dt p={O2} color={VIO} r={9} />
      <Dt p={A2} r={9} />
      <Dt p={B2} r={9} />
      <Dt p={C2} color={GRN} r={10} />
      <Lbl p={polar(O2, 110, 40)} text="O" color={VIO} size={44} />
      <Lbl p={polar(O2, 220, h.R * h.k + 42)} text="A" size={44} />
      <Lbl p={polar(O2, 330, h.R * h.k + 42)} text="B" size={44} />
      <Lbl p={polar(O2, 0, h.R * h.k + 48)} text="C₂" size={44} />
      <Lbl p={polar(O2, 180, h.R * h.k + 42)} text="D₂" size={44} />
    </g>
  );
};
export const InsetRowsHtml: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TokRow x={1000} y={170} size={54} toks={toks(f, [[tG('\\angle AC_2B'), at(scene, 8, 0.45)], ['=', at(scene, 8, 0.5)], [`${tY('y')} - ${tX('x')}`, at(scene, 8, 0.62)]])} />
      <TokRow x={1000} y={265} size={54} toks={toks(f, [[tV('\\angle AOB'), at(scene, 8, 0.7)], ['=', at(scene, 8, 0.75)], [`${tY('2y')} - ${tX('2x')}`, at(scene, 8, 0.9)]])} />
    </>
  );
};

// =====================================================================================
const ghostChords = (p: [number, number], o: number) => (
  <g opacity={o}>
    <Ln a={p} b={Ap} color={GRN} w={3} />
    <Ln a={p} b={Bp} color={GRN} w={3} />
    <Wedge v={p} a={Ap} b={Bp} color={GRN} r={46} fo={0.22} w={2} />
  </g>
);

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L0: C slides along the top arc, leaving ghosts
  const a0 = at(scene, 0, 0.25);
  const c2 = at(scene, 3, 0.1);
  const cdegNow = track(f, [[a0, 110], [a0 + 38, 60], [a0 + 46, 60], [a0 + 105, 160], [a0 + 113, 160], [a0 + 150, 110], [c2, 110], [c2 + 34, 70], [c2 + 42, 70], [c2 + 100, 160]]);
  const ghost1 = F(f, a0 + 20, 8);
  const ghost2 = F(f, a0 + 60, 8);
  const ghost3 = F(f, a0 + 125, 8);
  const chip1 = fade(f, at(scene, 0, 0.8), at(scene, 1, 0.0));
  // L1: B slides to 40, amber arc grows, then the diameter and the straight angle
  const b0 = at(scene, 1, 0.08);
  const bdeg = track(f, [[b0, 330], [b0 + 75, 400]]);
  const diam = F(f, b0 + 80, 14);
  const st180 = F(f, at(scene, 1, 0.62), 10);
  const oO = F(f, at(scene, 1, 0.05), 10);
  // L2: right angle + Thales
  const Cn = pt(g, cdegNow);
  const An = Ap;
  const Bn = pt(g, bdeg);
  const sqO = F(f, at(scene, 2, 0.12), 8);
  const thalesO = fade(f, at(scene, 3, 0.72));
  const tie = F(f, at(scene, 4, 0.0), 14);
  const gOut = 1 - F(f, at(scene, 1, 0.0), 8);
  const mainOut = 1 - tie;
  return (
    <>
      <Stage>
        <g opacity={mainOut}>
          <Circ g={g} />
          <ArcS g={g} a0={A_DEG} a1={bdeg} color={AMB} />
          {gOut > 0 && (
            <g opacity={gOut}>
              {ghostChords(pt(g, 110), ghost1)}
              {ghostChords(pt(g, 60), ghost2)}
              {ghostChords(pt(g, 160), ghost3)}
            </g>
          )}
          <Ln a={Cn} b={An} />
          <Ln a={Cn} b={Bn} />
          <Wedge v={Cn} a={An} b={Bn} color={GRN} r={58} o={1 - sqO} />
          <Sq v={Cn} a={An} b={Bn} o={sqO} />
          <Ln a={An} b={Bn} color={VIO} w={7} p={diam} />
          <SemiMark o={st180} a={A_DEG} b={bdeg} />
          <Lbl p={polar(Op, 270, 100)} text="180°" color={VIO} size={52} o={st180} />
          <Dt p={Op} color={VIO} r={11} o={oO} />
          <Dt p={An} />
          <Dt p={Bn} />
          <Dt p={Cn} color={GRN} r={11} />
          <OutLbl g={g} deg={A_DEG} text="A" />
          <Lbl p={polar(Op, bdeg, g.R * g.k + 48)} text="B" />
          <Lbl p={polar(Op, cdegNow, g.R * g.k + 46)} text="C" />
          <Lbl p={polar(Op, 150, 52)} text="O" color={VIO} o={oO} />
        </g>
        <MiniTie scene={scene} o={tie} />
      </Stage>
      <Chip x={1010} y={250} o={chip1} color={GRN} size={50}>same arc → same angle</Chip>
      <TokRow
        x={1010}
        y={300}
        size={72}
        toks={toks(f, [
          [`${tV('180^\\circ')} \\div 2 =`, at(scene, 2, 0.05)],
          [tG('90^\\circ'), at(scene, 2, 0.3)],
        ])}
        out={at(scene, 4, 0)}
      />
      <Chip x={1010} y={470} o={thalesO * (1 - tie)} color={GRN} size={56}>Thales' theorem</Chip>
      <Card x={990} y={170} w={880} h={290} o={tie}>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.18, textAlign: 'center', padding: '0 36px' }}>
          Two <span style={{ color: BLU }}>isosceles</span> triangles, hiding in every circle.
        </div>
      </Card>
    </>
  );
};

/** Half-disc mark at O from angle a ccw to b (the straight angle). */
const SemiMark: React.FC<{ o: number; a: number; b: number }> = ({ o, a, b }) => {
  if (o <= 0) return null;
  const r = 56;
  const p0 = polar(Op, a, r);
  const p1 = polar(Op, b, r);
  return <path d={`M ${Op[0]} ${Op[1]} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 0 ${p1[0]} ${p1[1]} Z`} fill={VIO} fillOpacity={0.3} stroke={VIO} strokeWidth={3} opacity={o} />;
};

const G3: G = { cx: 1430, cy: 640, k: 36, R: 5 };
const MiniTie: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; o: number }> = ({ o }) => {
  if (o <= 0) return null;
  const h = G3;
  const A3 = pt(h, A_DEG);
  const B3 = pt(h, B_DEG);
  const C3 = pt(h, C_DEG);
  const O3 = O(h);
  return (
    <g opacity={o}>
      <Circ g={h} />
      <Tint pts={[O3, A3, C3]} color={BLU} fo={0.22} />
      <Tint pts={[O3, B3, C3]} color={PNK} fo={0.22} />
      <Ln a={O3} b={A3} color={VIO} w={4} />
      <Ln a={O3} b={B3} color={VIO} w={4} />
      <Ln a={O3} b={C3} color={VIO} w={4} />
      <Ln a={C3} b={A3} w={4} />
      <Ln a={C3} b={B3} w={4} />
      <Dt p={O3} color={VIO} r={8} />
      <Dt p={A3} r={8} />
      <Dt p={B3} r={8} />
      <Dt p={C3} r={8} />
    </g>
  );
};

void GREY;
void Tag;
void lerpP;
void Tex;
