import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ArcS, Chip, Circ, Dt, FIG, INK, Ln, O, Wedge, fade, polar, pt, pu, wedgeLbl, type G } from './geo';
import { AMB, GRN, Lbl, PNK, Say, TokRow, VIO, pulse, tG, tV, tX, type Tok } from './parts';
import { F, FORM_TEX, track } from './s1';

const g = FIG;
const Op = O(g);
const rowToks = (f: number, parts: [string, number | null][]): Tok[] => parts.map(([tex, t]) => ({ tex, show: t === null ? 1 : F(f, t, 10) }));

// ---------------- Traps ----------------
const E1B = pt(g, 215);
const E1C = pt(g, 315);
const A1 = pt(g, 100);
const A2 = pt(g, 265);

const Tri: React.FC<{ a: [number, number]; o: number; color?: string }> = ({ a, o, color = INK }) => (
  <g opacity={o}>
    <Ln a={a} b={E1B} color={color} />
    <Ln a={a} b={E1C} color={color} />
  </g>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L0: chords fade, the green A dot slides along the circle (counter-clockwise, through B) to A', chords redraw
  const hop0 = at(scene, 0, 0.45);
  const chOut = 1 - F(f, hop0, 8);
  const slideA = track(f, [[hop0 + 8, 100], [hop0 + 48, 265]]);
  const dotP = pt(g, slideA);
  const ghostA = 1 - 0.75 * F(f, hop0, 12);
  const chIn = F(f, hop0 + 50, 15);
  const wA2 = F(f, hop0 + 64, 8);
  const a1o = 1;
  const a2o = 1;
  const noCol = 1 - F(f, at(scene, 3, 0.0), 10);
  const toL2 = F(f, at(scene, 3, 0.0), 10);
  // L1: the amber arc switches to the long one
  const longArc = F(f, at(scene, 1, 0.1), 16);
  const w100 = F(f, at(scene, 1, 0.4), 10);
  const t130 = F(f, at(scene, 2, 0.38), 10);
  const cross = F(f, at(scene, 2, 0.72), 8);
  const Qin = pu(g, 0, -1);
  const Xout = pu(g, -5.5, 3);
  const qa = F(f, at(scene, 3, 0.32), 10);
  const xa = F(f, at(scene, 3, 0.58), 10);
  const ca = pu(g, 0, 0);
  void ca;
  // L3
  const P3 = pt(g, 100);
  const c200 = pt(g, 200);
  const c340 = pt(g, 340);
  const l3 = F(f, at(scene, 4, 0.1), 10);
  const l3b = F(f, at(scene, 4, 0.5), 10);
  return (
    <>
      <Stage>
        {/* Example 1 figure (L0, L1) */}
        <g opacity={noCol}>
          <Circ g={g} />
          <Ln a={E1B} b={E1C} />
          <ArcS g={g} a0={215} a1={315} o={(1 - longArc) * 1} />
          <ArcS g={g} a0={315} a1={575} o={longArc} />
          <Tri a={A1} o={chOut} />
          <Ln a={A2} b={E1B} p={chIn} />
          <Ln a={A2} b={E1C} p={chIn} />
          <Wedge v={A1} a={E1B} b={E1C} color={GRN} r={60} o={ghostA} />
          <Lbl p={[A1[0], A1[1] + 150]} text="50°" size={56} color={GRN} o={ghostA} />
          <Wedge v={A2} a={E1B} b={E1C} color={GRN} r={60} o={wA2} />
          <Lbl p={[A2[0], A2[1] - 160]} text="130°" size={48} color={C.red} o={t130} />
          <Wedge v={Op} a={E1B} b={E1C} color={VIO} r={50} o={w100} fo={0.25} />
          <Lbl p={polar(Op, 265, 88)} text="100°" size={44} color={VIO} o={w100} />
          <Dt p={Op} color={VIO} r={9} />
          <Dt p={E1B} />
          <Dt p={E1C} />
          <Dt p={dotP} color={GRN} r={11} />
          <Lbl p={[428, 168]} text="A" o={chOut} />
          <Lbl p={[455, 735]} text="A" o={wA2} />
          <Lbl p={polar(Op, 215, g.R * g.k + 50)} text="B" />
          <Lbl p={polar(Op, 315, g.R * g.k + 50)} text="C" />
        </g>
        {/* trap 2: points inside and outside (Figure F) */}
        <g opacity={toL2 * (1 - F(f, at(scene, 4, 0.0), 10))}>
          <FigFBase />
          <g opacity={qa}>
            <Ln a={Qin} b={pt(g, 220)} color={C.red} />
            <Ln a={Qin} b={pt(g, 330)} color={C.red} />
            <Dt p={Qin} color={C.red} r={12} />
            <Lbl p={[Qin[0] - 50, Qin[1] + 10]} text="Q" color={C.red} />
          </g>
          <g opacity={xa}>
            <Ln a={Xout} b={pt(g, 220)} color={C.red} />
            <Ln a={Xout} b={pt(g, 330)} color={C.red} />
            <Dt p={Xout} color={C.red} r={12} />
            <Lbl p={[Xout[0] - 50, Xout[1] - 4]} text="R" color={C.red} />
          </g>
        </g>
        {/* trap 3: a chord that misses the centre */}
        <g opacity={F(f, at(scene, 4, 0.0), 10)}>
          <Circ g={g} />
          <Ln a={c200} b={c340} color={C.red} w={5} dash="14 10" p={l3} />
          <Ln a={P3} b={c200} />
          <Ln a={P3} b={c340} />
          <Wedge v={P3} a={c200} b={c340} color={C.red} r={58} o={l3b} />
          <Dt p={Op} color={VIO} r={11} />
          <Lbl p={polar(Op, 150, 50)} text="O" color={VIO} />
          <Dt p={c200} />
          <Dt p={c340} />
          <Dt p={P3} color={C.red} r={11} />
        </g>
      </Stage>
      <TokRow x={1010} y={290} size={60} toks={rowToks(f, [['360^\\circ - 100^\\circ =', at(scene, 1, 0.3)], [tV('260^\\circ'), at(scene, 1, 0.8)]])} out={at(scene, 3, 0.0)} />
      <TokRow x={1010} y={390} size={60} toks={rowToks(f, [['260^\\circ \\div 2 =', at(scene, 2, 0.05)], [`{\\color{#ef4343}130^\\circ}`, at(scene, 2, 0.38)]])} out={at(scene, 3, 0.0)} />
      <div style={{ position: 'absolute', left: 1010, top: 510, opacity: cross * (1 - F(f, at(scene, 3, 0.0), 10)), display: 'flex', alignItems: 'center', gap: 20 }}>
        <span style={{ fontSize: 76, fontWeight: 900, color: C.muted, position: 'relative' }}>
          50°
          <span style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, background: C.red, borderRadius: 4, transform: 'rotate(-8deg)' }} />
        </span>
        <span style={{ fontSize: 56, fontWeight: 900, color: C.red }}>✗ not this</span>
      </div>
      <Chip x={1010} y={190} o={0} color={C.red}>.</Chip>
      <Chip x={580} y={460} o={qa * (1 - F(f, at(scene, 4, 0.0), 10)) * toL2} color={C.red} size={46}>≠ ½</Chip>
      <Chip x={215} y={150} o={xa * (1 - F(f, at(scene, 4, 0.0), 10)) * toL2} color={C.red} size={46}>≠ ½</Chip>
      <Chip x={420} y={300} o={l3b} color={C.red} size={44}>not 90°</Chip>
      <Chip x={1010} y={300} o={l3} color={C.red} size={46}>chord misses the center</Chip>
      <Say x={1010} y={180} start={at(scene, 0, 0.1)} out={at(scene, 3, 0.0)} size={52} weight={900} color={C.red} w={800}>Trap 1: the wrong arc</Say>
      <Say x={1010} y={180} start={at(scene, 3, 0.1)} out={at(scene, 4, 0.0)} size={52} weight={900} color={C.red} w={800}>Trap 2: corner not ON the circle</Say>
      <Say x={1010} y={180} start={at(scene, 4, 0.1)} size={52} weight={900} color={C.red} w={800}>Trap 3: a chord, not a diameter</Say>
    </>
  );
};

const FigFBase: React.FC = () => (
  <>
    <Circ g={g} />
    <ArcS g={g} a0={220} a1={330} />
    <Dt p={pt(g, 220)} />
    <Dt p={pt(g, 330)} />
    <Lbl p={polar(Op, 220, g.R * g.k + 50)} text="A" />
    <Lbl p={polar(Op, 330, g.R * g.k + 50)} text="B" />
  </>
);

// ---------------- Summary ----------------
const GS: G = { cx: 400, cy: 480, k: 40, R: 5 };

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = GS;
  const A = pt(h, 220);
  const B = pt(h, 330);
  const Cc = pt(h, 110);
  const Oh = O(h);
  const b = (i: number, t: number) => F(f, at(scene, i, t), 12);
  return (
    <>
      <Stage>
        <rect x={100} y={150} width={1720} height={660} rx={40} fill={C.card} />
        <Circ g={h} />
        <ArcS g={h} a0={220} a1={330} w={9} />
        <Ln a={Cc} b={A} w={4} />
        <Ln a={Cc} b={B} w={4} />
        <Ln a={Oh} b={A} color={VIO} w={4} />
        <Ln a={Oh} b={B} color={VIO} w={4} />
        <Wedge v={Cc} a={A} b={B} color={GRN} r={40} />
        <Wedge v={Oh} a={A} b={B} color={VIO} r={44} />
        <Dt p={Oh} color={VIO} r={7} />
        <Dt p={A} r={7} />
        <Dt p={B} r={7} />
        <Dt p={Cc} color={GRN} r={8} />
        <Lbl p={polar(Oh, 220, h.R * h.k + 36)} text="A" size={40} />
        <Lbl p={polar(Oh, 330, h.R * h.k + 36)} text="B" size={40} />
        <Lbl p={polar(Oh, 110, h.R * h.k + 36)} text="C" size={40} />
      </Stage>
      <div style={{ position: 'absolute', left: 720, top: 190, opacity: b(0, 0.05), whiteSpace: 'nowrap' }}>
        <Tex tex={FORM_TEX} size={104} />
      </div>
      <div style={{ position: 'absolute', left: 720, top: 345, fontSize: 40, fontWeight: 800, color: AMB, opacity: b(0, 0.3) }}>on the same arc <span style={{ color: AMB }}>AB</span></div>
      {[
        { t: 'same arc → same angle', i: 0, c: GRN },
        { t: 'on a diameter → 90°', i: 1, c: VIO },
        { t: 'corner ON the circle, far arc', i: 2, c: AMB },
      ].map(({ t, i, c }, k) => (
        <div key={k} style={{ position: 'absolute', left: 720, top: 470 + k * 110, display: 'flex', alignItems: 'center', gap: 26, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: b(i, 0.25 + (i === 0 ? 0.3 : 0)), transform: `translateX(${(1 - b(i, 0.25 + (i === 0 ? 0.3 : 0))) * 30}px)` }}>
          <span style={{ width: 22, height: 22, borderRadius: 11, background: c, display: 'inline-block' }} />
          {t}
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.6)} text="Keep exploring!" />
    </>
  );
};

void wedgeLbl;
void tG;
void tX;
void pulse;
