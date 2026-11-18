import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Ln, RingShape, Rim } from './figs';
import { AMB, BLU, Chime, Chip, Chips, DISC, Eq, GRN, Lbl, Mk, RightMark, SKY, SLATE, Tag, TexAt, TICK, TokRow, VIO, WrongRow, pulse, tAa, tCc, tR, tr, type ChipState, type Tok } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const P: React.FC<{ s: string; size?: number }> = ({ s, size = 44 }) => <Tex tex={s} size={size} />;

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; children: React.ReactNode }> = ({ x = 1090, y = 140, w = 760, size = 46, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

// ---------- Example 1 ----------
const E1: Pt = [560, 450];
const E1R = 220;

const E1Fig: React.FC<{ rad?: number; rimGlow?: number; showC?: boolean }> = ({ rad = 0, rimGlow = 0, showC = true }) => (
  <>
    <circle cx={E1[0]} cy={E1[1]} r={E1R} fill={DISC} stroke={SLATE} strokeWidth={2} />
    <circle cx={E1[0]} cy={E1[1]} r={E1R} fill="none" stroke={GRN} strokeWidth={6 + 12 * rimGlow} opacity={0.4 + 0.6 * (1 - rimGlow) * 0 + (rimGlow > 0 ? 0.3 : 0)} />
    <Ln a={E1} b={[E1[0] + E1R, E1[1]]} color={VIO} p={rad} w={6} />
    <circle cx={E1[0]} cy={E1[1]} r={8} fill={C.ink} />
    <Lbl p={[E1[0] + E1R / 2, E1[1] - 36]} text="6" size={60} color={VIO} o={rad >= 1 ? 1 : 0} />
    {showC && <circle cx={0} cy={0} r={0} />}
  </>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <E1Fig />
      </Stage>
      <TexAt p={[E1[0], E1[1] + 90]} tex={`${tAa('A')} = 36\\pi`} size={64} o={F(f, at(scene, 0, 0.3), 10)} />
      <TexAt p={[E1[0], E1[1] - E1R - 50]} tex={`${tCc('C')} = \\,?`} size={64} o={F(f, at(scene, 0, 0.6), 10)} />
      <QCard>A circle has an area of <P s="36\pi" />. What is its circumference?</QCard>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rad = F(f, at(scene, 2, 0.45), 16);
  const rg = pulse(f, at(scene, 3, 0.5), at(scene, 3, 0.95));
  const strike = F(f, at(scene, 1, 0.55), 14);
  const toks: Tok[] = [
    { tex: '\\pi', strike, color: C.ink },
    { tex: `${tr('r')}^2`, color: C.ink },
    { tex: '=' },
    { tex: '36' },
    { tex: '\\pi', strike },
  ];
  toks.forEach((t, i) => (t.show = F(f, at(scene, 1, 0.05 + i * 0.07), 10)));
  const hit = at(scene, 3, 0.85);
  return (
    <>
      <Stage>
        <E1Fig rad={rad} rimGlow={rg} />
      </Stage>
      <TexAt p={[E1[0], E1[1] + 90]} tex={`${tAa('A')} = 36\\pi`} size={56} />
      <TexAt p={[E1[0], E1[1] - E1R - 50]} tex={`${tCc('C')} = \\,?`} size={64} o={1 - F(f, at(scene, 3, 0.4), 8)} />
      <Tag x={940} y={150} start={at(scene, 0, 0.1)} color={BLU} size={46}>know A</Tag>
      <Tag x={1190} y={150} start={at(scene, 0, 0.4)} color={GRN} size={46}>want C</Tag>
      <Tag x={1440} y={150} start={at(scene, 0, 0.7)} color={VIO} size={46}>need r</Tag>
      <TokRow x={940} y={290} toks={toks} size={68} />
      <Tag x={1450} y={304} start={at(scene, 1, 0.58)} color={C.muted} size={40}>÷ π</Tag>
      <Eq x={940} y={410} start={at(scene, 1, 0.8)} tex={`${tr('r')}^2 = 36`} size={68} />
      <Eq x={940} y={520} start={at(scene, 2, 0.5)} tex={`${tr('r')} = 6`} size={68} />
      <Eq x={940} y={640} start={at(scene, 3, 0.1)} tex={`${tCc('C')} = 2\\pi \\cdot ${tr('6')} = 12\\pi`} size={68} />
      <Chip x={1730} y={630} start={hit}>
        <Tex tex="12\pi" size={92} color="#fff" />
      </Chip>
      <Chime at={at(scene, 3, 0.97)} />
      <Confetti x={1730} y={700} start={at(scene, 3, 0.97)} seed={4} />
    </>
  );
};

// ---------- Figure B: the belt ----------
const O1: Pt = [620, 430];
const O2: Pt = [1040, 430];
const D5 = 70; // old radius, px
const D9 = 126; // new radius, px (never labelled 9)
const MC: Pt = [330, 690]; // where the two half-arcs meet to make one circle

type BeltProps = {
  rho: number;
  ghost?: number;
  dim?: number; // dashed centre line + 30
  rad5?: number; // violet radius on wheel 1 labelled 5
  flashS?: number;
  flashC?: number;
  radii?: number; // four radii to the belt
  marks?: number;
  rect?: number;
  curveMove?: number; // 0 = on the wheels, 1 = merged into one circle at (830, 690)
  touch?: number; // touching points pulse
  lab30?: number;
  labMid?: number;
  check?: number;
  qMark?: number;
  oldLab?: string;
  bigCircle?: number;
};

const BeltFig: React.FC<BeltProps> = ({ rho, ghost = 0, dim = 0, rad5 = 0, flashS = 0, flashC = 0, radii = 0, marks = 0, rect = 0, curveMove = 0, touch = 0, lab30 = 0, labMid = 0, check = 0, qMark = 0, oldLab = '5', bigCircle = 0 }) => {
  const cm = (sx: number) => [(MC[0] - sx) * curveMove, (MC[1] - 430) * curveMove];
  const [lx, ly] = cm(620);
  const [rx, ry] = cm(1040);
  const sw = 6 + 5 * flashS;
  const cw = 6 + 5 * flashC;
  const T = [O1[0], O2[0]];
  void T;
  return (
    <>
      {ghost > 0 && (
        <g opacity={0.45 * ghost} fill="none" stroke={C.muted} strokeWidth={3} strokeDasharray="10 8">
          <circle cx={O1[0]} cy={O1[1]} r={D5} />
          <circle cx={O2[0]} cy={O2[1]} r={D5} />
          <line x1={O1[0]} y1={O1[1] - D5} x2={O2[0]} y2={O2[1] - D5} />
          <line x1={O1[0]} y1={O1[1] + D5} x2={O2[0]} y2={O2[1] + D5} />
        </g>
      )}
      {rect > 0 && <polygon points={`${O1[0]},${O1[1]} ${O1[0]},${O1[1] - rho} ${O2[0]},${O2[1] - rho} ${O2[0]},${O2[1]}`} fill="rgba(123,97,255,0.12)" opacity={rect} />}
      <circle cx={O1[0]} cy={O1[1]} r={rho} fill="#e8edf5" stroke={SLATE} strokeWidth={2} />
      <circle cx={O2[0]} cy={O2[1]} r={rho} fill="#e8edf5" stroke={SLATE} strokeWidth={2} />
      {dim > 0 && <line x1={O1[0]} y1={O1[1]} x2={O2[0]} y2={O2[1]} stroke={C.ink} strokeWidth={3} strokeDasharray="12 9" opacity={dim} />}
      {/* belt */}
      <line x1={O1[0]} y1={O1[1] - rho} x2={O2[0]} y2={O2[1] - rho} stroke={SLATE} strokeWidth={sw} strokeLinecap="round" />
      <line x1={O1[0]} y1={O1[1] + rho} x2={O2[0]} y2={O2[1] + rho} stroke={SLATE} strokeWidth={sw} strokeLinecap="round" />
      <path d={`M ${O1[0]} ${O1[1] - rho} A ${rho} ${rho} 0 0 0 ${O1[0]} ${O1[1] + rho}`} transform={`translate(${lx} ${ly})`} fill="none" stroke={GRN} strokeWidth={cw} strokeLinecap="round" />
      <path d={`M ${O2[0]} ${O2[1] + rho} A ${rho} ${rho} 0 0 0 ${O2[0]} ${O2[1] - rho}`} transform={`translate(${rx} ${ry})`} fill="none" stroke={GRN} strokeWidth={cw} strokeLinecap="round" />
      {/* centre dots */}
      <circle cx={O1[0]} cy={O1[1]} r={8} fill={C.ink} />
      <circle cx={O2[0]} cy={O2[1]} r={8} fill={C.ink} />
      {/* radius labelled 5 */}
      <Ln a={O1} b={[O1[0] - D5 * 0.707, O1[1] + D5 * 0.707]} color={VIO} w={6} p={rad5} />
      <Lbl p={[O1[0] - 52, O1[1] + 62]} text={oldLab} size={56} color={VIO} o={Math.max(0, (rad5 - 0.6) / 0.4)} />
      {/* radii to the belt */}
      {[O1, O2].map((O, i) => (
        <g key={i}>
          <Ln a={O} b={[O[0], O[1] - rho]} color={VIO} w={6} p={radii} />
          <Ln a={O} b={[O[0], O[1] + rho]} color={VIO} w={6} p={radii} />
          <RightMark at={[O[0], O[1] - rho]} toward={O} along={i === 0 ? O2.map((v, k) => (k === 1 ? v - rho : v)) as Pt : O1.map((v, k) => (k === 1 ? v - rho : v)) as Pt} o={marks} s={22} />
          <RightMark at={[O[0], O[1] + rho]} toward={O} along={i === 0 ? O2.map((v, k) => (k === 1 ? v + rho : v)) as Pt : O1.map((v, k) => (k === 1 ? v + rho : v)) as Pt} o={marks} s={22} />
        </g>
      ))}
      {touch > 0 &&
        [O1, O2].flatMap((O, i) => [-1, 1].map((sg) => <circle key={`${i}${sg}`} cx={O[0]} cy={O[1] + sg * rho} r={10 + 14 * touch} fill="none" stroke={GRN} strokeWidth={5} opacity={1 - touch * 0.3} />))}
      {bigCircle > 0 && null}
      <Lbl p={[830, O1[1] - 34]} text="30" size={56} o={labMid} />
      <Lbl p={[830, O1[1] - rho - 44]} text="30" size={56} o={lab30} />
      <Lbl p={[830, O1[1] + rho + 44]} text="30" size={56} o={lab30} />
      {check > 0 && (
        <g opacity={check} transform={`translate(${830 + 56} ${O1[1] - rho - 70})`}>
          <circle cx={27} cy={27} r={27} fill={GRN} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {qMark > 0 && <Ln a={O2} b={[O2[0] + rho * 0.707, O2[1] + rho * 0.707]} color={VIO} w={6} o={qMark} />}
      {qMark > 0 && <Lbl p={[O2[0] + rho * 0.707 + 80, O2[1] + rho * 0.707 + 30]} text="r = ?" size={56} color={VIO} o={qMark} />}
    </>
  );
};

const choiceChips = (fn: (i: number) => number, wrongs?: ChipState[]): ChipState[] => ['6', '7', '9', '11', '13'].map((l, i) => ({ label: l, start: fn(i), ...(wrongs?.[i] ?? {}) }));

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = F(f, at(scene, 2, 0.2), 40);
  const rho = lerp(D5, D9, grow);
  return (
    <>
      <Stage>
        <BeltFig rho={rho} ghost={grow} dim={F(f, at(scene, 1, 0.3), 10)} rad5={F(f, at(scene, 0, 0.55), 14) * (1 - grow)} labMid={F(f, at(scene, 1, 0.5), 10)} qMark={F(f, at(scene, 2, 0.7), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1220, top: 620, opacity: F(f, at(scene, 2, 0.55), 10) }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <Tex tex="+8\pi\ \text{longer}" size={56} color="#fff" />
        </div>
      </div>
      <QCard x={1220} y={90} w={650} size={40}>
        Belt around two equal wheels, radius 5 cm, centers 30 cm apart. Bigger equal wheels, same centers: the belt is <P s="8\pi" size={40} /> cm longer. New radius?
      </QCard>
      <Chips x={470} y={700} items={choiceChips((i) => at(scene, 3, 0.55 + i * 0.07))} />
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; children: React.ReactNode; cx: number; cy: number }> = ({ scene, children, cx, cy }) => (
  <>
    {children}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: `${cx}px ${cy - 260}px` }}>
      <Countdown scene={scene} seconds={5} x={cx} y={cy} tick={TICK} />
    </div>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <PauseLayout scene={scene} cx={1550} cy={720}>
    <Stage>
      <BeltFig rho={D9} ghost={1} dim={1} labMid={1} qMark={1} />
    </Stage>
    <QCard x={1220} y={90} w={650} size={40}>
      Belt around two equal wheels, radius 5 cm, centers 30 cm apart. Bigger equal wheels, same centers: the belt is <P s="8\pi" size={40} /> cm longer. New radius?
    </QCard>
    <Chips x={470} y={700} items={choiceChips(() => -10)} />
  </PauseLayout>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flashS = pulse(f, at(scene, 0, 0.2), at(scene, 0, 0.5));
  const flashC = pulse(f, at(scene, 0, 0.55), at(scene, 0, 0.85));
  const radii = F(f, at(scene, 1, 0.1), 18);
  const marks = F(f, at(scene, 1, 0.45), 10);
  const rect = F(f, at(scene, 1, 0.65), 14);
  const lab30 = F(f, at(scene, 2, 0.6), 10);
  const touch = pulse(f, at(scene, 3, 0.05), at(scene, 3, 0.3));
  const merge = F(f, at(scene, 3, 0.4), 36);
  const gro = F(f, at(scene, 5, 0.15), 40);
  const rho = lerp(D5, D9, gro);
  const radiiOut = radii * (1 - F(f, at(scene, 3, 0.35), 8));
  const circLab = lerp(0, 1, F(f, at(scene, 3, 0.8), 10));
  const hit = at(scene, 7, 0.88);
  const gone = at(scene, 8, 0.0);
  const e7 = f >= at(scene, 6, 0.0);
  const rowsOutA = at(scene, 8, 0.0);
  return (
    <>
      <Stage>
        <BeltFig rho={rho} dim={0} radii={radiiOut} marks={marks * (1 - F(f, at(scene, 3, 0.35), 8))} rect={rect * (1 - F(f, at(scene, 3, 0.35), 8))} flashS={flashS} flashC={flashC} curveMove={merge} touch={touch} lab30={lab30} check={F(f, at(scene, 5, 0.6), 10)} oldLab="5" />
      </Stage>
      <TexAt p={[MC[0] + rho + 140, MC[1]]} tex={e7 ? `2\\pi ${tr('r')}` : `2\\pi \\cdot ${tr('5')}`} size={60} o={circLab} />
      <Eq x={1220} y={150} start={at(scene, 4, 0.45)} tex={'30 + 30 + 2\\pi \\cdot 5'} size={60} out={rowsOutA} />
      <Eq x={1220} y={250} start={at(scene, 6, 0.45)} tex={`2\\pi ${tr('r')} - 2\\pi \\cdot 5 = 8\\pi`} size={56} out={rowsOutA} />
      <Eq x={1220} y={350} start={at(scene, 7, 0.1)} tex={`${tr('r')} - 5 = 4`} size={64} out={rowsOutA} />
      <Tag x={1570} y={366} start={at(scene, 7, 0.12)} color={C.muted} size={38} out={rowsOutA}>÷ 2π</Tag>
      <Eq x={1220} y={450} start={at(scene, 7, 0.55)} tex={`${tr('r')} = 9`} size={68} out={rowsOutA} />
      <Chip x={1740} y={430} start={hit} out={rowsOutA}>9</Chip>
      <Chime at={at(scene, 7, 0.97)} />
      <Confetti x={1740} y={520} start={at(scene, 7, 0.97)} seed={7} />
      <Chip x={1320} y={130} start={at(scene, 8, 0.0)} size={64}>
        <Tex tex={`r = 9`} size={64} color="#fff" />
      </Chip>
      {/* wrong choices */}
      <WrongRow x={1220} y={260} start={at(scene, 8, 0.4)} chip="7" tex={'2 \\times 2\\pi(r - 5) = 8\\pi'} size={44} />
      <WrongRow x={1220} y={340} start={at(scene, 9, 0.4)} chip="13" tex={'\\pi(r - 5) = 8\\pi'} size={44} />
      <WrongRow x={1220} y={420} start={at(scene, 10, 0.3)} chip="6" tex={'\\to +2\\pi'} size={44} />
      <WrongRow x={1220} y={500} start={at(scene, 10, 0.55)} chip="11" tex={'\\to +12\\pi'} size={44} />
      <div style={{ display: 'none' }}>{gone}</div>
    </>
  );
};

// ---------- Example 3: the hidden ring ----------
const HO: Pt = [600, 450];
const HP: Pt = [392, 294];
const HQ: Pt = [808, 294];
const HT: Pt = [600, 294];

type HProps = { chord?: number; l16?: number; q?: number; rT?: number; rQ?: number; rP?: number; triQ?: number; triP?: number; mark?: number; lr?: number; lR?: number; lq?: number; ticks?: number; l8?: number; pulseRing?: number; hotSides?: number };
const HFig: React.FC<HProps> = ({ chord = 0, l16 = 0, q = 0, rT = 0, rQ = 0, rP = 0, triQ = 0, triP = 0, mark = 0, lr = 0, lR = 0, lq = 0, ticks = 0, l8 = 0, pulseRing = 0, hotSides = 0 }) => (
  <>
    <RingShape c={HO} R={260} r={156} fill={`rgba(60,131,246,${0.22 + 0.3 * pulseRing})`} />
    <circle cx={HO[0]} cy={HO[1]} r={260} fill="none" stroke={SLATE} strokeWidth={2} />
    <circle cx={HO[0]} cy={HO[1]} r={156} fill="none" stroke={SLATE} strokeWidth={2} />
    {triQ > 0 && <polygon points={`${HO} ${HT} ${HQ}`} fill="rgba(123,97,255,0.14)" opacity={triQ} />}
    {triP > 0 && <polygon points={`${HO} ${HT} ${HP}`} fill="rgba(123,97,255,0.14)" opacity={triP} />}
    <Ln a={HP} b={HQ} color={C.ink} w={4} p={chord} />
    <Ln a={HO} b={HT} color={VIO} w={6 + 3 * hotSides} p={rT} />
    <Ln a={HO} b={HQ} color={AMB} w={6 + 3 * hotSides} p={rQ} />
    <Ln a={HO} b={HP} color={AMB} w={6} p={rP} />
    <RightMark at={HT} toward={HO} along={HQ} o={mark} s={24} />
    <circle cx={HO[0]} cy={HO[1]} r={8} fill={C.ink} />
    {ticks > 0 && (
      <g stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ticks}>
        {[HP[0] + 104, HQ[0] - 104].map((x) => (
          <line key={x} x1={x - 8} y1={HP[1] - 14} x2={x + 8} y2={HP[1] + 14} />
        ))}
      </g>
    )}
    <Lbl p={[HO[0], HP[1] - 56]} text="16" size={56} o={l16} />
    <Lbl p={[HO[0] + 80, HO[1] + 210]} text="?" size={90} color={C.muted} o={q} />
    <Lbl p={[HO[0] - 28, (HO[1] + HT[1]) / 2]} text="r" size={56} color={VIO} o={lr} anchor="end" />
    <Lbl p={[(HO[0] + HQ[0]) / 2 + 30, (HO[1] + HQ[1]) / 2 + 36]} text="R" size={56} color={AMB} o={lR} />
    <Lbl p={[HQ[0] - 104, HP[1] + 52]} text={l8 > 0 ? '8' : '?'} size={56} o={Math.max(lq, l8)} />
    <Lbl p={[HP[0] + 104, HP[1] + 52]} text="8" size={56} o={l8} />
  </>
);

const chips3 = (fn: (i: number) => number): ChipState[] => ['16\\pi', '32\\pi', '64\\pi', '128\\pi', '256\\pi'].map((l, i) => ({ label: <Tex tex={l} size={46} />, start: fn(i) }));
const Q3: React.FC = () => (
  <QCard x={1000} y={110} w={870} size={44}>
    Two circles share a center. A chord of the big circle, <b>16</b> long, touches the little circle. What is the area of the shaded ring?
  </QCard>
);
const Chips3: React.FC<{ fn: (i: number) => number }> = ({ fn }) => {
  const it = chips3(fn);
  return (
    <>
      <Chips x={1000} y={435} items={it.slice(0, 3)} />
      <Chips x={1000} y={530} items={it.slice(3)} off={3} />
    </>
  );
};

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <HFig chord={F(f, at(scene, 0, 0.55), 20)} l16={F(f, at(scene, 1, 0.1), 10)} q={F(f, at(scene, 1, 0.5), 10)} />
      </Stage>
      <Q3 />
      <Chips3 fn={(i) => (i < 3 ? at(scene, 2, 0.2 + i * 0.25) : at(scene, 3, 0.3 + (i - 3) * 0.3))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <PauseLayout scene={scene} cx={1720} cy={760}>
    <Stage>
      <HFig chord={1} l16={1} q={1} />
    </Stage>
    <Q3 />
    <Chips3 fn={() => -10} />
  </PauseLayout>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const toksR: Tok[] = [
    { tex: '\\pi' },
    { tex: `(${tR('R')}^2 - ${tr('r')}^2)` },
  ];
  void toksR;
  const hot4 = pulse(f, at(scene, 3, 0.1), at(scene, 3, 0.8));
  const ring9 = pulse(f, at(scene, 8, 0.1), at(scene, 8, 0.7));
  const out10 = at(scene, 9, 0.0);
  return (
    <>
      <Stage>
        <HFig
          chord={1}
          l16={1}
          q={1 - F(f, at(scene, 8, 0.1), 8)}
          rT={F(f, at(scene, 1, 0.25), 16)}
          rQ={F(f, at(scene, 2, 0.25), 16)}
          rP={F(f, at(scene, 4, 0.1), 16)}
          triQ={F(f, at(scene, 2, 0.5), 12)}
          triP={F(f, at(scene, 4, 0.4), 12)}
          mark={F(f, at(scene, 1, 0.65), 10)}
          lr={F(f, at(scene, 1, 0.7), 8)}
          lR={F(f, at(scene, 2, 0.7), 8)}
          lq={F(f, at(scene, 3, 0.55), 8)}
          ticks={F(f, at(scene, 4, 0.6), 10)}
          l8={F(f, at(scene, 5, 0.35), 10)}
          pulseRing={ring9}
          hotSides={hot4}
        />
      </Stage>
      <div style={{ opacity: 1 - F(f, out10, 10) }}>
        <Eq x={1000} y={130} start={at(scene, 0, 0.45)} tex={`\\pi(${tR('R')}^2 - ${tr('r')}^2)`} size={72} />
        <Tag x={1450} y={146} start={at(scene, 0, 0.7)} color={AMB} size={44}>R = ?</Tag>
        <Tag x={1660} y={146} start={at(scene, 0, 0.8)} color={VIO} size={44}>r = ?</Tag>
        <Eq x={1000} y={270} start={at(scene, 5, 0.4)} tex={'16 \\div 2 = 8'} size={64} />
        <Eq x={1000} y={380} start={at(scene, 6, 0.3)} tex={`${tr('r')}^2 + 8^2 = ${tR('R')}^2`} size={64} />
        <Eq x={1000} y={490} start={at(scene, 7, 0.3)} tex={`${tR('R')}^2 - ${tr('r')}^2 = 8^2 = 64`} size={64} />
      </div>
      <Eq x={1000} y={600} start={at(scene, 8, 0.2)} tex={`\\pi(${tR('R')}^2 - ${tr('r')}^2) = 64\\pi`} size={64} />
      <Chip x={1760} y={580} start={at(scene, 8, 0.78)}>
        <Tex tex="64\pi" size={80} color="#fff" />
      </Chip>
      <Chime at={at(scene, 8, 0.97)} />
      <Confetti x={1760} y={680} start={at(scene, 8, 0.97)} seed={11} />
      <div style={{ position: 'absolute', left: 1000, top: 140, opacity: F(f, at(scene, 9, 0.1), 10) }}>
        <div style={{ background: C.card, borderRadius: 999, padding: '8px 34px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          <span style={{ color: AMB }}>R</span> = ? <span style={{ color: VIO }}>r</span> = ? — never needed
        </div>
      </div>
      <WrongRow x={1000} y={240} start={at(scene, 10, 0.1)} chip={<Tex tex="16\pi" size={44} />} tex="16" note="not squared" />
      <WrongRow x={1000} y={320} start={at(scene, 10, 0.4)} chip={<Tex tex="256\pi" size={44} />} tex="16^2" />
      <WrongRow x={1000} y={400} start={at(scene, 11, 0.1)} chip={<Tex tex="128\pi" size={44} />} tex="16^2 \div 2" />
      <WrongRow x={1000} y={480} start={at(scene, 11, 0.5)} chip={<Tex tex="64\pi" size={44} />} tex="8^2 = 64" note="halve first" ok />
      <WrongRow x={1000} y={720} start={at(scene, 12, 0.2)} chip={<Tex tex="32\pi" size={44} />} tex="64 \div 2" />
      <div style={{ display: 'none' }}>
        <Rim c={HO} r={1} />
        {SKY}
        {lerp(0, 1, 0)}
        {BLU}
        <Mk x={0} y={0} ok start={0} />
      </div>
    </>
  );
};
