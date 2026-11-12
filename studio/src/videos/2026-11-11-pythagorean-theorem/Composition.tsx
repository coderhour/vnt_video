import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { PACIFICO } from '../../lib/fonts';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Cells, Circles, Fold, FA, FB, FC, FD, FDp, FE, Ladder, Proof, SQ, TriSquares, flip, sqCenter, A1, B1, R0 } from './figs';
import {
  AMB, CHIME, Chime, Chips, Cross, Dot, Eq, GRN, Lbl, Mk, PINK, Pg, RightMark, Say, Seg, SLUG, Tag, TICK, TokRow, VIO, away, cl, pulse, tA, tB, tC, view, win, Ticks,
  type ChipState, type Tok,
} from './parts';

export { SLUG };

const BLUE = '#3c83f6';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = `${tA('a')}^2 + ${tB('b')}^2 = ${tC('c')}^2`;

// ---------- Figure-1 view (right half): bbox x -3..7, y -4..7 at 62 px/unit ----------
const M1 = view(1280, 564, 62);
const M1s = view(340, 530, 46);

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ab = pulse(f, at(scene, 0, 0.7), at(scene, 0, 0.84));
  const all = pulse(f, at(scene, 0, 0.84), at(scene, 0, 1.0) + 8);
  const g: [number, number, number] = [ab, ab, all];
  const t1 = at(scene, 0, 0.55);
  const t2 = at(scene, 1, 0.0);
  return (
    <>
      <Stage>
        <TriSquares m={M1} glow={g} />
      </Stage>
      <Say x={90} y={310} start={t1} out={t2} size={84} weight={900}>Two small squares</Say>
      <Say x={90} y={420} start={t1 + 14} out={t2} size={84} weight={900} color={GRN}>= one big square</Say>
      <Say x={90} y={290} start={t2 + 6} size={108} weight={900} w={900} color={C.ink}>
        The <span style={{ color: VIO }}>Pythagorean</span> Theorem
      </Say>
    </>
  );
};


const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(1050, 700, 110);
  const R = m(R0);
  const rp = pulse(f, at(scene, 0, 0.35), at(scene, 0, 0.7));
  const legs = F(f, at(scene, 1, 0.35));
  const hyp = F(f, at(scene, 2, 0.15));
  return (
    <>
      <Stage>
        <TriSquares m={m} sq={[0, 0, 0]} lab={[legs, legs, hyp]} side={[legs, legs, hyp]} fs={64}>
          {rp > 0 && <circle cx={R[0] + 20} cy={R[1] - 20} r={22 + 22 * rp} fill="none" stroke={C.red} strokeWidth={7} opacity={rp} />}
          <Lbl p={m([1.1, 1.0])} text="90°" color={C.ink} size={56} o={win(f, at(scene, 0, 0.3), at(scene, 1, 0.1))} />
        </TriSquares>
      </Stage>
      <Say x={100} y={230} start={at(scene, 1, 0.5)} size={88} weight={900} color={C.ink}>
        <span style={{ color: VIO }}>legs</span>
      </Say>
      <Say x={100} y={350} start={at(scene, 2, 0.1)} size={88} weight={900}>
        <span style={{ color: GRN }}>hypotenuse</span>
      </Say>
      <Tag x={100} y={510} start={at(scene, 2, 0.65)} color={GRN} size={56}>
        longest side
      </Tag>
    </>
  );
};

const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 0, 0.28);
  const s2 = at(scene, 0, 0.38);
  const s3 = at(scene, 0, 0.45);
  const s4 = at(scene, 0, 0.55);
  const s5 = at(scene, 0, 0.62);
  const ga = pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.5));
  const gb = pulse(f, at(scene, 0, 0.45), at(scene, 0, 0.62));
  const gc = pulse(f, at(scene, 0, 0.62), at(scene, 0, 1.0));
  const toks: Tok[] = [
    { tex: `${tA('a')}^2`, show: F(f, s1, 10), hl: ga },
    { tex: '+', show: F(f, s2, 10) },
    { tex: `${tB('b')}^2`, show: F(f, s3, 10), hl: gb },
    { tex: '=', show: F(f, s4, 10) },
    { tex: `${tC('c')}^2`, show: F(f, s5, 10), hl: gc },
  ];
  return (
    <>
      <Stage>
        <TriSquares m={M1} glow={[ga, gb, gc]}>
          <Lbl p={M1(sqCenter(0))} text="a²" color={VIO} o={F(f, s1)} size={72} />
          <Lbl p={M1(sqCenter(1))} text="b²" color={AMB} o={F(f, s3)} size={72} />
          <Lbl p={M1(sqCenter(2))} text="c²" color={GRN} o={F(f, s5)} size={72} />
        </TriSquares>
      </Stage>
      <TokRow x={70} y={290} toks={toks} size={112} />
      <Say x={100} y={560} start={at(scene, 0, 0.75)} size={46} w={820} color={C.muted}>
        <div style={{ whiteSpace: 'nowrap' }}>area of the <span style={{ color: VIO }}>a-square</span></div>
        <div style={{ whiteSpace: 'nowrap' }}>+ area of the <span style={{ color: AMB }}>b-square</span></div>
        <div style={{ whiteSpace: 'nowrap' }}>= area of the <span style={{ color: GRN }}>c-square</span></div>
      </Say>
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n1 = F(f, at(scene, 1, 0.3));
  const n2 = F(f, at(scene, 1, 0.75));
  const n3 = F(f, at(scene, 2, 0.0), 14);
  const lab = F(f, at(scene, 0, 0.5));
  return (
    <>
      <Stage>
        <TriSquares m={M1} lab={[1, 1, 1]} text={['3', '4', '5']}>
          <Cells m={M1} o={[-3, 0]} u={[1, 0]} v={[0, 1]} n={3} color={VIO} p={n1} />
          <Cells m={M1} o={[0, -4]} u={[1, 0]} v={[0, 1]} n={4} color={AMB} p={n2} />
          <Cells m={M1} o={[0, 3]} u={[0.8, -0.6]} v={[0.6, 0.8]} n={5} color={GRN} p={n3} />
          <Lbl p={M1(sqCenter(0))} text="9" color={VIO} o={n1} size={84} />
          <Lbl p={M1(sqCenter(1))} text="16" color={AMB} o={n2} size={84} />
          <Lbl p={M1(sqCenter(2))} text="25" color={GRN} o={n3} size={84} />
        </TriSquares>
      </Stage>
      <div style={{ opacity: lab }} />
      <Eq x={100} y={190} start={at(scene, 1, 0.25)} tex={`${tA('3')}^2 = 9`} size={64} />
      <Eq x={100} y={285} start={at(scene, 1, 0.7)} tex={`${tB('4')}^2 = 16`} size={64} />
      <Eq x={100} y={410} start={at(scene, 2, 0.15)} tex="9 + 16 = 25" size={64} />
      <Eq x={100} y={505} start={at(scene, 2, 0.55)} tex={`${tC('5')}^2 = 25`} size={64} />
      <Mk x={500} y={522} ok start={at(scene, 2, 0.8)} />
      <Tag x={100} y={650} start={at(scene, 3, 0.55)} color={C.red} size={46}>RIGHT triangles only</Tag>
    </>
  );
};

// =====================================================================================
// Proof
// =====================================================================================
const PM = view(300, 700, 76);
const PX = 1010; // right panel

const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = F(f, at(scene, 1, 0.0), 40);
  const drop: [number, number, number, number] = [0, 1, 2, 3].map((i) => F(f, at(scene, 2, 0.25 + i * 0.17), 14)) as [number, number, number, number];
  const cs = F(f, at(scene, 3, 0.1), 10);
  const flash = pulse(f, at(scene, 3, 0.1), at(scene, 3, 0.5));
  const rm = F(f, at(scene, 4, 0.3));
  const aA = F(f, at(scene, 5, 0.3));
  const aB = F(f, at(scene, 5, 0.45));
  const edgeHL = win(f, at(scene, 6, 0.05), at(scene, 7, 0.0));
  const aG = F(f, at(scene, 6, 0.35));
  const fill = F(f, at(scene, 7, 0.3), 14);
  const c2 = F(f, at(scene, 7, 0.45));
  const tri1 = F(f, 4, 14) * (1 - F(f, at(scene, 1, 0.0), 10));
  const mT = view(760, 560, 70);
  const a1 = `${cl('#3c83f6', '\\angle 1')}`;
  const a2 = `${cl(PINK, '\\angle 2')}`;
  const gp = cl('#0cc281', '\\text{gap}');
  const out = at(scene, 8, 0.0);
  return (
    <>
      <div style={{ opacity: tri1 }}>
        <Stage>
          <Poly pts={[mT([0, 0]), mT([5, 0]), mT([0, 3])]} color={C.ink} width={7} fill="#d9e0f4" fillOpacity={1} progress={1} />
          <Seg a={mT([0, 0])} b={mT([5, 0])} color={AMB} w={12} />
          <Seg a={mT([0, 0])} b={mT([0, 3])} color={VIO} w={12} />
          <RightMark at={mT([0, 0])} toward={mT([0, 3])} along={mT([5, 0])} s={20} />
          <Lbl p={mT([2.5, -0.55])} text="b" color={AMB} size={56} />
          <Lbl p={mT([-0.55, 1.5])} text="a" color={VIO} size={56} />
          <Lbl p={mT([3.3, 2.1])} text="c" color={GRN} size={56} />
        </Stage>
        <div style={{ position: 'absolute', left: 1220, top: 360, fontSize: 130, fontWeight: 900, color: C.ink }}>× 4</div>
      </div>
      <Stage>
        <Proof m={PM} big={big} drop={drop} edge={F(f, at(scene, 1, 0.5))} cSides={cs} cLab={F(f, at(scene, 3, 0.4))} rm={rm} arcs={[aA, aB, aG]} gapFill={fill} c2={c2} edgeHL={edgeHL}>
          {flash > 0 && <Pg p={[[3, 0], [8, 3], [5, 8], [0, 5]]} m={PM} stroke={GRN} w={14} o={flash} />}
        </Proof>
      </Stage>
      <Eq x={PX} y={300} start={at(scene, 5, 0.4)} out={out} tex={`${a1} + ${a2} = 180° - 90° = 90°`} size={56} />
      <Eq x={PX} y={400} start={at(scene, 6, 0.3)} out={out} tex={`${a1} + ${gp} + ${a2} = 180°`} size={56} />
      <Eq x={PX} y={500} start={at(scene, 6, 0.8)} out={out} tex={`${gp} = 180° - 90° = 90°`} size={56} />
      <Eq x={PX} y={170} start={at(scene, 8, 0.35)} tex={`\\text{big square} = 4\\triangle + ${tC('c')}^2`} size={58} bg />
    </>
  );
};

const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // three slides, 35 frames each, one after another (the last may run into line 1)
  const t0 = at(scene, 0, 0.05);
  const sl = (i: number) => F(f, t0 + i * 39, 35);
  const mv: [number, number, number] = [sl(0), sl(1), sl(2)];
  const tEnd = t0 + 2 * 39 + 35;
  const gapFill = 1 - F(f, tEnd + 4, 14);
  const rects = F(f, Math.max(at(scene, 1, 0.3), tEnd + 6));
  const sqs = F(f, at(scene, 2, 0.35));
  const hl = pulse(f, at(scene, 4, 0.2), at(scene, 4, 0.62)) + F(f, at(scene, 4, 0.62), 4) * 0;
  const hlOn = F(f, at(scene, 4, 0.15), 8);
  const strike = F(f, at(scene, 4, 0.55), 14);
  void hl;
  const row1: Tok[] = [
    { tex: '\\text{big square}', hl: hlOn * (1 - strike * 0), strike },
    { tex: '=' },
    { tex: '4\\triangle', hl: hlOn, strike },
    { tex: '+' },
    { tex: `${tC('c')}^2`, hl: F(f, at(scene, 4, 0.7), 8) },
  ];
  const row2: Tok[] = [
    { tex: '\\text{big square}', hl: hlOn, strike },
    { tex: '=' },
    { tex: '4\\triangle', hl: hlOn, strike },
    { tex: '+' },
    { tex: `${tA('a')}^2`, hl: F(f, at(scene, 4, 0.7), 8) },
    { tex: '+' },
    { tex: `${tB('b')}^2`, hl: F(f, at(scene, 4, 0.7), 8) },
  ];
  const rowsOut = at(scene, 5, 0.0);
  const rowsO = 1 - F(f, rowsOut, 10);
  const figO = 1 - 0.85 * F(f, rowsOut, 12) - F(f, at(scene, 6, 0.0), 10) * 0.15;
  const reveal = at(scene, 5, 0.12);
  const rp = pop(f, reveal, 30);
  const mini1 = view(380, 540, 44);
  const mini2 = view(1180, 540, 44);
  const seven = F(f, at(scene, 6, 0.0), 12);
  return (
    <>
      <div style={{ opacity: 1 - seven }}>
        <Stage>
          <g opacity={figO}>
            <Proof m={PM} edge={1} gapFill={gapFill} mv={mv} rects={rects} sqs={sqs} />
          </g>
        </Stage>
        <div style={{ opacity: rowsO }}>
          <TokRow x={PX} y={170} toks={row1} size={54} />
          <Eq x={PX} y={265} start={at(scene, 3, 0.2)} tex="" size={1} />
          <div style={{ opacity: F(f, at(scene, 3, 0.2), 12) }}>
            <TokRow x={PX} y={265} toks={row2} size={54} />
          </div>
        </div>
        {rp > 0 && (
          <div style={{ position: 'absolute', left: 960 - 560, top: 330, width: 1120, textAlign: 'center', transform: `scale(${0.5 + 0.5 * rp})`, opacity: Math.min(1, rp * 1.5), background: C.card, borderRadius: 40, padding: '30px 0', boxShadow: `0 0 0 8px ${GRN}, 0 24px 80px rgba(12,194,129,0.35)` }}>
            <Tex tex={FORM} size={150} />
          </div>
        )}
        <Confetti x={960} y={470} start={reveal + 6} seed={11} />
        <Chime at={at(scene, 5, 0.92)} />
      </div>
      <div style={{ opacity: seven }}>
        <Stage>
          <Proof m={mini1} mini edge={0} gapFill={1} c2={1} />
          <Proof m={mini2} mini edge={0} mv={[1, 1, 1]} sqs={1} />
        </Stage>
        <div style={{ position: 'absolute', left: 860, top: 330, width: 200, textAlign: 'center', fontSize: 120, fontWeight: 900 }}>=</div>
        <Say x={960} y={590} start={at(scene, 6, 0.2)} w={1500} size={68} weight={900} align="center">Same area, counted two ways</Say>
        <Eq x={600} y={690} start={at(scene, 6, 0.6)} tex={FORM} size={100} />
      </div>
    </>
  );
};

// =====================================================================================
// Example 1: the ladder
// =====================================================================================
const LM = view(300, 770, 36);
const QCard: React.FC<{ y?: number; children: React.ReactNode }> = ({ y = 140, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 880, top: y, width: 960, background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 50, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
const T = (s: string) => <Tex tex={s} size={50} />;

const CH1 = ['9', '12', '15', '17', '25'];
const chips1 = (scene: Scene, line: number, extra: Partial<ChipState>[] = []): ChipState[] =>
  CH1.map((label, i) => ({ label, start: at(scene, line, 0.15 + i * 0.12), ...(extra[i] ?? {}) }));

const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lab = F(f, at(scene, 0, 0.5));
  return (
    <>
      <Stage>
        <Ladder m={LM} rm={F(f, 10)} lad={F(f, 6, 22)} lab={0} />
        <Lbl p={LM([5.7, 8.3])} text="17" color={GRN} o={lab} size={56} />
        <Lbl p={LM([4, -1.4])} text="8" o={F(f, at(scene, 1, 0.25))} size={56} />
        <Lbl p={LM([-1.7, 7.5])} text="h" o={F(f, at(scene, 1, 0.75))} size={56} />
      </Stage>
      <QCard>
        A <Mark on={at(scene, 0, 0.45)}>{T('17')}-foot ladder</Mark> leans against a wall. Its bottom is <Mark on={at(scene, 1, 0.15)}>{T('8')} feet from the wall</Mark>. <Mark on={at(scene, 1, 0.6)}>How many feet up the wall</Mark> does it reach?
      </QCard>
    </>
  );
};

const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rp = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.85));
  const R = LM([0, 0]);
  const rev = at(scene, 6, 0.5);
  const done = F(f, rev, 8);
  const rows: [string, number, number][] = [
    [`${tA('8')}^2 + ${tB('h')}^2 = ${tC('17')}^2`, 3, 0.25],
    ['64 + h^2 = 289', 4, 0.3],
    ['h^2 = 225', 5, 0.35],
  ];
  return (
    <>
      <Stage>
        <Ladder m={LM} lad={F(f, at(scene, 1, 0.5))} leg={F(f, at(scene, 2, 0.5))} h={done > 0.5 ? '15' : 'h'} hGlow={done} />
        {rp > 0 && <circle cx={R[0] + 22} cy={R[1] - 22} r={20 + 24 * rp} fill="none" stroke={C.red} strokeWidth={7} opacity={rp} />}
      </Stage>
      <Tag x={PX - 50} y={160} start={at(scene, 0, 0.55)} out={at(scene, 1, 0.0)} color={VIO} size={46}>Right angle → Pythagoras</Tag>
      <Say x={PX - 50} y={150} start={at(scene, 1, 0.35)} out={at(scene, 3, 0.0)} size={56} weight={900} color={GRN}>c = 17 (the ladder)</Say>
      <Say x={PX - 50} y={150} start={at(scene, 2, 0.45)} out={at(scene, 3, 0.0)} size={0} weight={900}>{''}</Say>
      {rows.map(([t, l, p], i) => (
        <Eq key={i} x={PX - 50} y={260 + i * 100} start={at(scene, l, p)} tex={t} size={62} />
      ))}
      <Eq x={PX - 50} y={560} start={rev} tex={`h = 15`} size={72} color={C.green} />
      <Chime at={at(scene, 6, 0.92)} />
      {done > 0 && <Confetti x={1300} y={420} start={rev} seed={5} />}
    </>
  );
};

// =====================================================================================
// Example 2: two circles
// =====================================================================================
const CM = view(210, 760, 30);
const CH2 = ['5', '12', '13', '14', '36'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Circles m={CM} draw={F(f, 4, 40)} hr={F(f, at(scene, 0, 0.55))} line={F(f, at(scene, 1, 0.12))} />
      </Stage>
      <QCard>
        Two circles, with <Mark on={at(scene, 0, 0.35)}>radius {T('4')} and radius {T('9')}</Mark>, touch each other. A straight line touches the small circle at <Tex tex="P" size={50} /> and the big circle at <Tex tex="Q" size={50} />. How long is <Mark on={at(scene, 1, 0.55)}><Tex tex="PQ" size={50} /></Mark>?
      </QCard>
      <Chips x={900} y={660} items={chips2((i) => at(scene, 2, 0.2 + i * 0.12))} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; fig: React.ReactNode; chips: ChipState[]; q: string }> = ({ scene, fig, chips, q }) => (
  <>
    <Stage>{fig}</Stage>
    <Say x={900} y={240} start={0} size={60} weight={900}>{q}</Say>
    <Chips x={900} y={140} items={chips} />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="How long is PQ?" chips={chips2(() => 0)} fig={<Circles m={CM} hr={1} line={1} />} />
);

const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vr = F(f, at(scene, 1, 0.35), 16);
  const rev = at(scene, 7, 0.8);
  const done = F(f, rev, 8);
  const inset = win(f, at(scene, 0, 0.5), at(scene, 1, 0.0));
  const ic: Pt = [1250, 360];
  const rows: [string, number, number][] = [
    [`${tA('5')}^2 + ${tB('PQ')}^2 = ${tC('13')}^2`, 5, 0.3],
    [`25 + PQ^2 = 169`, 6, 0.3],
    [`PQ^2 = 144`, 7, 0.15],
  ];
  return (
    <>
      <Stage>
        <Circles
          m={CM}
          hr={1 - vr}
          line={1}
          vr={vr}
          cc={F(f, at(scene, 2, 0.5))}
          ccText={f > at(scene, 3, 0.55) ? '13' : '4 + 9 = 13'}
          dash={F(f, at(scene, 3, 0.2))}
          tri={F(f, at(scene, 3, 0.6))}
          leg={F(f, at(scene, 4, 0.1))}
          five={F(f, at(scene, 4, 0.6))}
          pq12={done}
        />
        {inset > 0 && (
          <g opacity={inset}>
            <circle cx={ic[0]} cy={ic[1]} r={100} fill={VIO} fillOpacity={0.1} stroke={VIO} strokeWidth={7} />
            <Seg a={[ic[0] - 280, ic[1] + 100]} b={[ic[0] + 280, ic[1] + 100]} color={C.ink} w={7} />
            <Seg a={ic} b={[ic[0], ic[1] + 100]} color={C.ink} w={7} />
            <Dot p={ic} color={C.ink} r={8} />
            <RightMark at={[ic[0], ic[1] + 100]} toward={ic} along={[ic[0] + 100, ic[1] + 100]} s={26} />
          </g>
        )}
      </Stage>
      <Tag x={PX - 50} y={160} start={at(scene, 0, 0.05)} out={at(scene, 0, 0.5)} color={VIO} size={46}>Find a right triangle</Tag>
      <Say x={PX - 50} y={510} start={at(scene, 0, 0.55)} out={at(scene, 1, 0.0)} size={48} weight={800}>a radius meets the line at a right angle</Say>
      {rows.map(([t, l, p], i) => (
        <Eq key={i} x={PX - 50} y={290 + i * 100} start={at(scene, l, p)} tex={t} size={62} />
      ))}
      <Eq x={PX - 50} y={590} start={rev} tex="PQ = 12" size={72} color={C.green} />
      <Chips
        x={900}
        y={720}
        items={chips2(() => -20, [{ dim: at(scene, 8, 0.5) }, { right: rev }, { dim: at(scene, 8, 0.1) }, { dim: at(scene, 9, 0.7) }, { dim: at(scene, 9, 0.2) }])}
        tags={{ 0: { text: 'radii difference', start: at(scene, 8, 0.6) }, 2: { text: 'centers', start: at(scene, 8, 0.2) }, 4: { text: '4 × 9', start: at(scene, 9, 0.3) } }}
      />
      <Chime at={at(scene, 7, 0.95)} />
      {done > 0 && <Confetti x={1640} y={500} start={rev} seed={9} />}
    </>
  );
};

// =====================================================================================
// Example 3: the fold
// =====================================================================================
const FM = view(300, 790, 55);
const CH3 = ['3', '4', '5', '6', '8'];
const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));
const DP = 'D′';

const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, at(scene, 2, 0.12), 45);
  return (
    <>
      <Stage>
        <Fold m={FM} letters={F(f, 4)} foldLine={F(f, at(scene, 1, 0.45))} t={t} ghost={t > 0 ? 1 : 0}>
          <Lbl p={FM([4, -0.75])} text="8" o={F(f, at(scene, 0, 0.5))} size={56} />
          <Lbl p={FM([-1.1, 5])} text="10" o={F(f, at(scene, 0, 0.85))} size={56} />
          <Lbl p={FM([5.2, 10.7])} text="E" o={F(f, at(scene, 1, 0.8))} />
          <Lbl p={FM([9.1, 6])} text={DP} o={F(f, at(scene, 2, 0.75))} />
          <Lbl p={FM([2.5, 10.7])} text="?" color={C.muted} o={F(f, at(scene, 2, 0.8))} size={56} />
        </Fold>
      </Stage>
      <QCard>
        Rectangle <Tex tex="ABCD" size={50} /> has <Mark on={at(scene, 0, 0.5)}><Tex tex="AB = 8" size={50} /></Mark> and <Mark on={at(scene, 0, 0.85)}><Tex tex="AD = 10" size={50} /></Mark>. Fold it along a line from <Tex tex="A" size={50} /> to a point <Tex tex="E" size={50} /> on side <Tex tex="CD" size={50} />, so corner <Tex tex="D" size={50} /> lands at <Tex tex="D'" size={50} /> on side <Tex tex="BC" size={50} />. How long is <Mark on={at(scene, 2, 0.6)}><Tex tex="DE" size={50} /></Mark>?
      </QCard>
      <Chips x={900} y={700} items={chips3((i) => at(scene, 3, 0.2 + i * 0.12))} />
    </>
  );
};

const foldBase = (f: number, extra?: React.ReactNode) => extra;
void foldBase;

const Try3: SceneComponent = ({ scene }) => (
  <Pause
    scene={scene}
    q="How long is DE?"
    chips={chips3(() => 0)}
    fig={
      <Fold m={FM} t={1} ghost={1} foldLine={1}>
        <Lbl p={FM([4, -0.75])} text="8" size={56} />
        <Lbl p={FM([-1.1, 5])} text="10" size={56} />
        <Lbl p={FM([5.2, 10.7])} text="E" />
        <Lbl p={FM([9.1, 6])} text={DP} />
        <Lbl p={FM([2.5, 10.7])} text="?" color={C.muted} size={56} />
      </Fold>
    }
  />
);

/** Shared figure state for the two solve scenes. */
const FoldSolve: React.FC<{ f: number; scene: Scene; two: boolean }> = ({ f, scene, two }) => {
  const m = FM;
  const px = (p: Pt) => m(p);
  const s1 = (l: number, t = 0) => F(f, at(scene, l, t));
  const E = px(FE);
  const Dp = px(FDp);
  const A = px(FA);
  const B = px(FB);
  const Cc = px(FC);
  const D = px(FD);
  if (!two) {
    const ad = s1(1, 0.15);
    return (
      <Fold m={m} t={1} ghost={1} foldLine={1} tintTri={s1(2, 0.2)}>
        <Seg a={A} b={Dp} color={GRN} w={12} o={ad} />
        <Lbl p={m([3.4, 3.8])} text="10" color={GRN} o={ad} size={56} />
        <Lbl p={m([-1.1, 5])} text="10" color={ad > 0 ? GRN : C.ink} size={56} />
        <Ticks p={E} q={Dp} n={1} color={AMB} o={s1(1, 0.6)} />
        <Ticks p={E} q={D} n={1} color={AMB} o={s1(1, 0.6)} />
        <RightMark at={B} toward={A} along={Dp} s={26} o={s1(2, 0.55)} />
        <Lbl p={m([4, -0.75])} text="8" color={VIO} o={1} size={56} />
        <Lbl p={m([5.2, 10.7])} text="E" />
        <Lbl p={m([9.1, 5])} text={DP} />
        <Lbl p={m([8.75, 3])} text="6" color={AMB} o={s1(4, 0.9)} size={56} anchor="start" />
        <Lbl p={m([8.75, 8])} text="4" color={AMB} o={s1(5, 0.4)} size={56} anchor="start" />
      </Fold>
    );
  }
  const ec = s1(9, 0.3);
  return (
    <Fold m={m} t={1} ghost={1} foldLine={1} tintTri={0.0} tintTri2={s1(2, 0.2)}>
      <Seg a={E} b={Dp} color={s1(2, 0.25) > 0 ? GRN : C.ink} w={12} o={s1(2, 0.25)} />
      <Lbl p={m([4, -0.75])} text="8" color={C.ink} size={56} />
      <Lbl p={m([-1.1, 5])} text="10" size={56} />
      <Lbl p={m([5.2, 10.7])} text="E" />
      <Lbl p={m([9.1, 5])} text={DP} />
      <Lbl p={m([8.75, 3])} text="6" color={C.muted} size={56} anchor="start" />
      <Lbl p={m([8.75, 8])} text="4" color={AMB} size={56} anchor="start" />
      <Lbl p={m([2.5, 10.7])} text="x" color={GRN} o={s1(0, 0.3)} size={60} />
      <Lbl p={m([7.2, 8.9])} text="x" color={GRN} o={s1(0, 0.6)} size={60} />
      <Lbl p={m([6.5, 11.6])} text={ec > 0.5 ? '8 − x = 3' : '8 − x'} color={VIO} o={s1(1, 0.5)} size={52} />
      <RightMark at={Cc} toward={E} along={Dp} s={26} o={s1(2, 0.5)} />
    </Fold>
  );
};

const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = PX - 60;
  return (
    <>
      <Stage>
        <FoldSolve f={f} scene={scene} two={false} />
      </Stage>
      <Tag x={X} y={160} start={at(scene, 0, 0.4)} color={VIO} size={48}>folding keeps lengths</Tag>
      <Eq x={X} y={280} start={at(scene, 3, 0.55)} tex={`${tA('8')}^2 + BD'^2 = ${tC('10')}^2`} size={62} />
      <Eq x={X} y={380} start={at(scene, 4, 0.3)} tex="BD'^2 = 100 - 64 = 36" size={62} />
      <Eq x={X} y={480} start={at(scene, 4, 0.8)} tex="BD' = 6" size={62} color={C.green} />
      <Eq x={X} y={610} start={at(scene, 5, 0.3)} tex="D'C = 10 - 6 = 4" size={62} color={C.green} />
    </>
  );
};

const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = F(f, at(scene, 6, 0.2), 14);
  const rev = at(scene, 7, 0.65);
  const done = F(f, rev, 8);
  const X = PX - 60;
  const r5: Tok[] = [
    { tex: '64 - 16x' },
    { tex: '+ x^2', strike },
    { tex: '+ 16' },
    { tex: '=' },
    { tex: 'x^2', strike },
  ];
  const v = (t: string) => cl('#7b61ff', t);
  return (
    <>
      <Stage>
        <FoldSolve f={f} scene={scene} two />
      </Stage>
      <Eq x={X} y={160} start={at(scene, 3, 0.45)} tex={`(${v('8 - x')})^2 + ${tB('4')}^2 = ${tC('x')}^2`} size={58} />
      <Eq x={X - 20} y={245} start={at(scene, 4, 0.45)} tex={`(${v('8 - x')})(${v('8 - x')}) = 64 - 16x + x^2`} size={54} />
      <div style={{ opacity: F(f, at(scene, 5, 0.4), 12) }}>
        <TokRow x={X} y={330} toks={r5} size={58} />
      </div>
      <Eq x={X} y={415} start={at(scene, 6, 0.5)} tex="80 - 16x = 0" size={58} />
      <Eq x={X} y={500} start={at(scene, 7, 0.05)} tex="16x = 80" size={58} />
      <Eq x={X} y={585} start={rev} tex="x = 5" size={76} color={C.green} />
      <Chips
        x={900}
        y={700}
        items={chips3(() => -20, [{ dim: at(scene, 9, 0.6), }, { dim: at(scene, 8, 0.2) }, { right: rev }, { dim: at(scene, 8, 0.1) }, { dim: at(scene, 8, 0.4) }])}
        tags={{ 0: { text: 'EC', start: at(scene, 9, 0.35) }, 1: { text: 'D′C', start: at(scene, 8, 0.3) }, 3: { text: 'BD′', start: at(scene, 8, 0.15) }, 4: { text: 'whole side', start: at(scene, 8, 0.45) } }}
      />
      <Chime at={at(scene, 7, 0.95)} />
      {done > 0 && <Confetti x={1400} y={400} start={rev} seed={13} />}
    </>
  );
};

// =====================================================================================
// Traps (the ladder again)
// =====================================================================================
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const five = at(scene, 5, 0.0);
  const ladO = 1 - F(f, five, 10);
  const nr = F(f, five + 6);
  const L = view(300, 700, 34);
  const mt = (x: number, y: number): Pt => [x, y];
  const tri: Pt[] = [mt(330, 700), mt(800, 680), mt(640, 250)];
  const X = PX - 60;
  return (
    <>
      <div style={{ opacity: ladO }}>
        <Stage>
          <Ladder m={L} lad={F(f, at(scene, 4, 0.2))} leg={0} cross={win(f, at(scene, 3, 0.3), at(scene, 4, 0.0))} />
        </Stage>
      </div>
      <div style={{ opacity: nr }}>
        <Stage>
          <Poly pts={tri} color={C.ink} width={8} fill={C.card} fillOpacity={1} progress={1} />
          <Lbl p={[tri[0][0] + 70, tri[0][1] - 50]} text="?" color={C.red} size={80} />
        </Stage>
      </div>
      <Eq x={X} y={160} start={at(scene, 1, 0.3)} out={at(scene, 3, 0.0)} tex="17 - 8 = 9" color={C.red} size={62} />
      <Mk x={X + 420} y={176} ok={false} start={at(scene, 1, 0.55)} out={at(scene, 3, 0.0)} />
      <Eq x={X} y={260} start={at(scene, 2, 0.45)} out={at(scene, 3, 0.0)} tex="17 + 8 = 25" color={C.red} size={62} />
      <Mk x={X + 450} y={276} ok={false} start={at(scene, 2, 0.7)} out={at(scene, 3, 0.0)} />
      <Tag x={X} y={365} start={at(scene, 2, 0.05)} out={at(scene, 3, 0.0)} color={VIO} size={46}>square first!</Tag>
      <Eq x={X} y={160} start={at(scene, 3, 0.35)} out={five} tex="8^2 + 17^2" color={C.red} size={62} />
      <Mk x={X + 340} y={176} ok={false} start={at(scene, 3, 0.6)} out={five} />
      <Tag x={X} y={270} start={at(scene, 4, 0.5)} out={five} color={GRN} size={46}>c = longest side</Tag>
      <Tag x={X} y={300} start={at(scene, 5, 0.45)} color={C.red} size={52}>find the right angle first</Tag>
    </>
  );
};

// =====================================================================================
// Pro tips
// =====================================================================================
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cw = 410;
  const gap = 26;
  const x0 = 110;
  return (
    <>
      <Say x={960} y={110} start={at(scene, 0, 0.1)} w={1300} size={56} weight={900} align="center" out={at(scene, 1, 0.1)}>Pro tip: learn the famous triangles</Say>
      {TRIPLES.map(([a, b, c], i) => {
        const st = at(scene, 1, 0.08 + i * 0.2);
        const hot = i === 2 ? win(f, at(scene, 2, 0.2)) : i === 1 ? win(f, at(scene, 2, 0.6)) : 0;
        const x = x0 + i * (cw + gap);
        const s = 150 / Math.max(a, b);
        const bx = x + 70;
        const by = 400;
        const pts: Pt[] = [[bx, by], [bx + b * s, by], [bx, by - a * s]];
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: 190, width: cw, height: 300, borderRadius: 28, background: C.card, boxShadow: `0 6px 22px rgba(30,40,80,0.08)${hot > 0 ? `, 0 0 0 ${6 * hot}px ${GRN}` : ''}`, ...fadeUp(f, st) }} />
            <div style={{ position: 'absolute', left: x, top: 200, width: cw, textAlign: 'center', fontSize: 58, fontWeight: 900, ...fadeUp(f, st + 4) }}>
              {a}, {b}, {c}
            </div>
            <Stage>
              <g opacity={ease(f, st + 4, 12)}>
                <Poly pts={pts} color={C.ink} width={6} fill={GRN} fillOpacity={0.18} progress={1} />
                <RightMark at={pts[0]} toward={pts[2]} along={pts[1]} s={20} />
              </g>
            </Stage>
            {i === 2 && <Tag x={x + 70} y={425} start={at(scene, 2, 0.2)} color={VIO} size={36}>Ex 1 ladder</Tag>}
            {i === 0 && <Tag x={x + 70} y={425} start={at(scene, 2, 0.8)} color={VIO} size={36}>Ex 3 fold</Tag>}
            {i === 1 && <Tag x={x + 40} y={425} start={at(scene, 2, 0.6)} color={VIO} size={36}>Ex 2 circles</Tag>}
          </div>
        );
      })}
      <Eq x={x0} y={520} start={at(scene, 3, 0.3)} tex="6, 8, 10 = 2 \times (3, 4, 5)" size={56} />
      <Eq x={x0} y={600} start={at(scene, 4, 0.4)} tex="4^2 + 5^2 = 41 \ne 36 = 6^2" size={56} color={C.red} />
      <Mk x={x0 + 880} y={613} ok={false} start={at(scene, 4, 0.65)} />
      <Eq x={x0} y={680} start={at(scene, 5, 0.45)} tex={`${FORM} \\;\\Longleftrightarrow\\; \\text{right angle}`} size={56} />
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const toks: Tok[] = [
    { tex: `${tA('a')}^2`, show: F(f, at(scene, 1, 0.3), 10) },
    { tex: '+', show: F(f, at(scene, 1, 0.4), 10) },
    { tex: `${tB('b')}^2`, show: F(f, at(scene, 1, 0.5), 10) },
    { tex: '=', show: F(f, at(scene, 1, 0.65), 10) },
    { tex: `${tC('c')}^2`, show: F(f, at(scene, 1, 0.75), 10) },
  ];
  const cards = [
    ['Ladder: straight', VIO],
    ['Circles: hidden triangle', AMB],
    ['Fold: equation', GRN],
  ];
  return (
    <>
      <Stage>
        <TriSquares m={M1s} tri={F(f, 4, 20)} sq={[F(f, 10, 18), F(f, 16, 18), F(f, 22, 18)]} lab={[1, 1, 1]} fs={50} />
      </Stage>
      <TokRow x={700} y={220} toks={toks} size={130} />
      <Say x={720} y={410} start={at(scene, 2, 0.15)} size={52} w={1150} color={C.ink}>
        <span style={{ color: GRN }}>c</span> = hypotenuse, the longest side
      </Say>
      <Tag x={720} y={500} start={at(scene, 1, 0.5)} color={C.red} size={46}>right triangles only</Tag>
      <Say x={720} y={600} start={at(scene, 3, 0.35)} size={50} w={1150} color={C.muted}>the same area, counted two ways</Say>
      {cards.map(([t, c], i) => (
        <Tag key={t} x={300 + [0, 440, 1040][i]} y={745} start={at(scene, 4, 0.2 + i * 0.22)} color={c} size={44}>
          {t}
        </Tag>
      ))}
      <SignOff start={at(scene, 5, 0.6)} text="See you at the next formula!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  formula: Formula,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Core Formula" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the question + the figure with its three squares, no numbers.
export const Thumb: React.FC = () => {
  const m = view(198, 422, 56);
  return (
    <ThumbFrame
      chip="AMC 8 Formula"
      lines={[
        'Why is',
        <span key="f" style={{ fontSize: 88 }}>
          <span style={{ color: VIO }}>a²</span>+<span style={{ color: AMB }}>b²</span>=<span style={{ color: GRN }}>c²</span>?
        </span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <TriSquares m={m} lab={[1, 1, 1]} fs={50} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void [AbsoluteFill, useVideoConfig, clamp, CHIME, Cross, PINK, away, B1, A1, FB, Poly, flip, SQ, Pg, AMB];
