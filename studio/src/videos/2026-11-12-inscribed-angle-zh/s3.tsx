import { useCurrentFrame } from 'remotion';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ChoiceRow, type Choice } from './ch';
import { ArcS, Chip, Circ, Dt, FIGQ, INK, Ln, O, Sq, Tint, Wedge, fade, lerpP, pt, wedgeLbl, mid, polar } from './geo';
import { AMB, BLU, Chime, PAUSE, GRN, Lbl, TICK, TokRow, VIO, pulse, tG, tV, type Tok } from './parts';
import { F, track } from './s1';

const g = FIGQ;
const Op = O(g);
const DA = 200;
const DB = 334.76;
const DC = 69.76;
const DD = 115;
const Ap = pt(g, DA);
const Bp = pt(g, DB);
const Cp = pt(g, DC);
const Dp = pt(g, DD);
const D2 = pt(g, 20);
/** Crossing point of the diagonals AC and BD. */
const inter = (p1: [number, number], p2: [number, number], p3: [number, number], p4: [number, number]): [number, number] => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const a = p1[0] * p2[1] - p1[1] * p2[0];
  const b = p3[0] * p4[1] - p3[1] * p4[0];
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
};
const Pp = inter(Ap, Cp, Bp, Dp);

const rowToks = (f: number, parts: [string, number | null][]): Tok[] => parts.map(([tex, t]) => ({ tex, show: t === null ? 1 : F(f, t, 10) }));

const CH = ['\\sqrt{69}', '12', '24', '26', '2\\sqrt{194}'];
const choiceItems = (starts: number[], extra: Partial<Choice>[] = []): Choice[] => CH.map((tex, i) => ({ tex, start: starts[i], ...extra[i] }));

const QLbl: React.FC<{ p: [number, number]; text: string; o?: number; color?: string }> = ({ p, text, o = 1, color }) => <Lbl p={p} text={text} o={o} color={color} />;

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const quad = F(f, at(scene, 0, 0.2), 30);
  const rad = F(f, at(scene, 0, 0.62), 18);
  const l13 = F(f, at(scene, 0, 0.85), 8);
  const diag = F(f, at(scene, 1, 0.08), 22);
  const rt = F(f, at(scene, 1, 0.38), 8);
  const l10 = F(f, at(scene, 1, 0.74), 8);
  const q = F(f, at(scene, 1, 0.85), 8);
  const ch = [0.22, 0.4, 0.55, 0.7, 0.85].map((t) => at(scene, 2, t));
  return (
    <>
      <Stage>
        <QFig quad={quad} diag={diag} rt={rt} l10={l10} q={q}>
          <Ln a={Op} b={Cp} color={VIO} w={5} p={rad} />
          <Lbl p={[Op[0] + 128, Op[1] - 150]} text="13" color={VIO} size={52} o={l13} />
        </QFig>
      </Stage>
      <TokRow x={1010} y={170} size={60} toks={rowToks(f, [['\\text{半径} = 13', at(scene, 0, 0.7)]])} />
      <TokRow x={1010} y={250} size={60} toks={rowToks(f, [['AC \\perp BD', at(scene, 1, 0.3)]])} />
      <TokRow x={1010} y={330} size={60} toks={rowToks(f, [['CD = 10', at(scene, 1, 0.74)]])} />
      <TokRow x={1010} y={410} size={60} toks={rowToks(f, [['AB = \\,?', at(scene, 1, 0.9)]])} />
      <ChoiceRow x={1000} y={720} items={choiceItems(ch)} />
    </>
  );
};

/** Figure Q base. `quad` / `diag` are draw progress, `l10` the 10 on CD, `q` the ? on AB. */
const QFig: React.FC<{ quad?: number; diag?: number; rt?: number; l10?: number; q?: number; dim?: number; cdO?: number; children?: React.ReactNode }> = ({ quad = 1, diag = 1, rt = 1, l10 = 1, q = 1, dim = 1, cdO = 1, children }) => (
  <>
    <Circ g={g} />
    <g opacity={dim}>
      <Ln a={Ap} b={Bp} p={quad} />
      <Ln a={Bp} b={Cp} p={quad} />
      <Ln a={Cp} b={Dp} p={quad} color={AMB} w={7} />
      <Ln a={Dp} b={Ap} p={quad} />
      <Ln a={Ap} b={Cp} p={diag} w={3} />
      <Ln a={Bp} b={Dp} p={diag} w={3} />
      <Sq v={Pp} a={Bp} b={Cp} s={28} o={rt} />
    </g>
    {children}
    <Dt p={Op} color={VIO} r={9} />
    <Dt p={Ap} />
    <Dt p={Bp} />
    <Dt p={Cp} o={dim * cdO} />
    <Dt p={Dp} o={dim * cdO} />
    <Lbl p={polar(Op, DA, g.R * g.k + 48)} text="A" />
    <Lbl p={polar(Op, DB, g.R * g.k + 48)} text="B" />
    <Lbl p={[730, 152]} text="C" o={dim * cdO} />
    <Lbl p={[366, 150]} text="D" o={dim * cdO} />
    <Lbl p={[mid(Cp, Dp)[0], mid(Cp, Dp)[1] + 52]} text="10" color={AMB} size={52} o={l10 * dim * cdO} />
    <Lbl p={[mid(Ap, Bp)[0], mid(Ap, Bp)[1] + 52]} text="?" size={60} o={q} />
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <QFig>
        <Ln a={Op} b={Cp} color={VIO} w={5} />
        <Lbl p={[Op[0] + 128, Op[1] - 150]} text="13" color={VIO} size={52} />
      </QFig>
    </Stage>
    <ChoiceRow x={1000} y={720} items={choiceItems([-30, -30, -30, -30, -30])} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1440px 150px' }}>
      <Countdown scene={scene} seconds={5} x={1440} y={410} tick={TICK} label={PAUSE} />
    </div>
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lP = F(f, at(scene, 0, 0.2), 8);
  const tintO = F(f, at(scene, 0, 0.5), 12);
  const rtPulse = pulse(f, at(scene, 0, 0.7), at(scene, 0, 0.95));
  const wAB = F(f, at(scene, 1, 0.2), 10);
  // arcs BC / AD (blue) glow with their wedges
  const arcBC = pulse(f, at(scene, 2, 0.4), at(scene, 2, 0.68));
  const arcAD = pulse(f, at(scene, 2, 0.8), at(scene, 3, 0.0));
  const keepBC = F(f, at(scene, 2, 0.4), 8) * (1 - F(f, at(scene, 4, 0.0), 8));
  const keepAD = F(f, at(scene, 2, 0.8), 8) * (1 - F(f, at(scene, 4, 0.0), 8));
  // L4: arcs AB and CD amber
  const arcABCD = F(f, at(scene, 4, 0.3), 8);
  const abKeep = arcABCD * (1 - F(f, at(scene, 5, 0.0), 8));
  // L5: rotate chord CD clockwise by 95
  const r0 = at(scene, 5, 0.5);
  const rot = track(f, [[r0, 0], [r0 + 45, 95]]);
  const moved = rot > 0;
  const dim = 1 - 0.75 * F(f, at(scene, 5, 0.08), 12);
  const Cr = pt(g, DC - rot);
  const Dr = pt(g, DD - rot);
  const ghost = F(f, r0 - 4, 6) * (1 - F(f, at(scene, 6, 0.8), 10));
  const landed = f >= r0 + 45;
  // L6
  const half = pulse(f, at(scene, 6, 0.15), at(scene, 7, 0.0));
  const dLine = F(f, at(scene, 6, 0.4), 26);
  const solid = F(f, at(scene, 6, 0.7), 8);
  const l26 = F(f, at(scene, 6, 0.9), 8);
  // L7
  const rtB = F(f, at(scene, 7, 0.1), 8);
  const hit = at(scene, 9, 0.82);
  const t24 = F(f, hit, 8);
  const qA = 1 - t24;
  const perp = pulse(f, at(scene, 11, 0.2), at(scene, 11, 0.7));
  const perpKeep = F(f, at(scene, 11, 0.2), 6) * (1 - F(f, at(scene, 12, 0.0), 10));
  const M = mid(Bp, D2);
  const lab = (p: [number, number], text: string, o: number, color = INK, size = 52) => <Lbl p={p} text={text} o={o} color={color} size={size} />;
  return (
    <>
      <Stage>
        <QFig dim={dim} cdO={1 - F(f, r0 - 4, 8)} quad={1} diag={1} rt={1} l10={1} q={qA}>
          <Tint pts={[Ap, Bp, Pp]} color={GRN} o={tintO * (1 - F(f, at(scene, 5, 0.0), 10))} fo={0.1} />
          <Sq v={Pp} a={Bp} b={Cp} s={22 + 12 * rtPulse} color={GRN} o={rtPulse} />
          {lab([Pp[0] - 50, Pp[1] + 6], 'P', lP * (1 - F(f, at(scene, 5, 0.0), 10)), INK, 48)}
          {/* the two inscribed angles */}
          <Wedge v={Ap} a={Bp} b={Cp} color={GRN} r={70} o={wAB * (1 - F(f, at(scene, 5, 0.0), 10))} />
          <Wedge v={Bp} a={Ap} b={Dp} color={GRN} r={70} o={wAB * (1 - F(f, at(scene, 5, 0.0), 10))} />
          <ArcS g={g} a0={DB} a1={DC} color={BLU} w={10 + 10 * arcBC} o={keepBC} />
          <ArcS g={g} a0={DD} a1={DA} color={BLU} w={10 + 10 * arcAD} o={keepAD} />
          <ArcS g={g} a0={DA} a1={DB} color={AMB} w={10} o={abKeep} />
          <ArcS g={g} a0={DC} a1={DD} color={AMB} w={10} o={abKeep} />
          {/* rotating chord CD (rigid), with its arc, ghost of the old one */}
          <Ln a={Cp} b={Dp} color={AMB} w={6} dash="12 10" o={ghost * 0.55} />
          <ArcS g={g} a0={DC} a1={DD} color={AMB} w={8} o={ghost * 0.4} />
          {moved && <Ln a={Cr} b={Dr} color={AMB} w={8} />}
          {moved && <ArcS g={g} a0={DC - rot} a1={DD - rot} color={AMB} w={10} />}
          {moved && <Lbl p={lerpP(mid(Cr, Dr), Op, 0.17)} text="10" color={AMB} size={52} o={1 - perpKeep} />}
          {/* half circle AB + moved arc */}
          <ArcS g={g} a0={DA} a1={DB} color={AMB} w={10 + 12 * half} o={landed ? 0.5 + 0.5 * half : 0} />
          <ArcS g={g} a0={DB} a1={380} color={AMB} w={10 + 12 * half} o={landed ? 0.5 + 0.5 * half : 0} />
          <Ln a={Ap} b={D2} color={INK} w={3} dash="12 10" p={dLine} o={1 - solid} />
          <Ln a={Ap} b={D2} color={VIO} w={7} p={dLine} o={solid} />
          <Dt p={D2} o={landed ? 1 : 0} />
          <Lbl p={[D2[0] + 62, D2[1] - 14]} text="D′" o={landed ? 1 : 0} />
          <Lbl p={[Op[0] - 150, Op[1] - 6 - 36]} text="26" color={VIO} size={56} o={l26} />
          <Sq v={Bp} a={Ap} b={D2} s={24} o={rtB} />
          {/* answer 24 on AB */}
          <Lbl p={[mid(Ap, Bp)[0], mid(Ap, Bp)[1] + 52]} text="24" color={C.green} size={60} o={t24} />
          {/* 12: perpendicular from O to the midpoint of the (moved) chord */}
          <Ln a={Op} b={M} color={VIO} w={6 + 5 * perp} o={perpKeep} />
          <Sq v={M} a={Op} b={Bp} s={20} o={perpKeep} />
          <Lbl p={[(Op[0] + M[0]) / 2 + 40, (Op[1] + M[1]) / 2 + 40]} text="12" color={VIO} size={52} o={perpKeep} />
        </QFig>
      </Stage>
      <TokRow x={1000} y={170} size={54} toks={rowToks(f, [[`${tG('\\angle A')} + ${tG('\\angle B')} =`, at(scene, 1, 0.4)], ['90^\\circ', at(scene, 1, 0.9)]])} />
      <TokRow x={1000} y={250} size={50} toks={rowToks(f, [[`\\widehat{BC} + \\widehat{AD} =`, at(scene, 3, 0.35)], ['2 \\times 90^\\circ =', at(scene, 3, 0.6)], [tV('180^\\circ'), at(scene, 3, 0.82)]])} />
      <TokRow x={1000} y={330} size={50} toks={rowToks(f, [[`\\widehat{AB} + \\widehat{CD} =`, at(scene, 4, 0.3)], ['360^\\circ - 180^\\circ =', at(scene, 4, 0.55)], [tV('180^\\circ'), at(scene, 4, 0.85)]])} />
      <TokRow x={1000} y={410} size={54} toks={rowToks(f, [['2 \\times 13 =', at(scene, 6, 0.55)], [tV('26'), at(scene, 6, 0.9)]])} />
      <Chip x={1000} y={488} o={fade(f, at(scene, 7, 0.05))} color={GRN} size={50}>泰勒斯！</Chip>
      <TokRow x={1000} y={570} size={52} toks={rowToks(f, [['AB^2 =', at(scene, 8, 0.1)], ['26^2 - 10^2 =', at(scene, 8, 0.3)], ['676 \\;{-}\\;', at(scene, 8, 0.64)], ['100', at(scene, 8, 0.86)]])} />
      <TokRow x={1000} y={640} size={52} toks={rowToks(f, [['= 576', at(scene, 9, 0.2)], ['\\Rightarrow\\; AB = {\\color{#21c45d}24}', at(scene, 9, 0.84)]])} />
      <ChoiceRow
        x={1000}
        y={720}
        items={choiceItems(
          [-30, -30, -30, -30, -30],
          [
            { dim: at(scene, 10, 0.55), tag: { node: <span>13²−10²</span>, start: at(scene, 10, 0.7) } },
            { dim: at(scene, 11, 0.2), tag: { node: <span>13²−5²</span>, start: at(scene, 11, 0.25) } },
            { right: hit },
            { dim: at(scene, 10, 0.0), tag: { node: '直径', start: at(scene, 10, 0.1) } },
            { dim: at(scene, 12, 0.1), tag: { node: <span>26²+10²</span>, start: at(scene, 12, 0.3) } },
          ],
        )}
      />
      <Chime at={at(scene, 9, 0.97)} />
    </>
  );
};

void BLU;
void Tint;
