import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { F, tintStyle } from './common';
import { BLU, Chime, Chips, Eq, GRN, Lbl, Mk, Say, Tag, TICK, VIO, cl, pulse, tM, tN, tS, tV, view, win, type ChipState } from './parts';
import { Brace, Level, SLATE, Towers } from './towers';

const T = (s: string) => <Tex tex={s} size={46} />;
const QCard: React.FC<{ x?: number; y?: number; w?: number; children: React.ReactNode }> = ({ x = 1090, y = 140, w = 760, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 36px', fontSize: 46, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

const AMB_FILL = 'rgba(245,159,10,0.30)';

// =====================================================================================
// Figure E1: the bar graph (unit blocks, 48 px per goal)
// =====================================================================================
const E1_OX = 170;
const E1_BASE = 760;
const E1_U = 48;
const PITCH = 100 / E1_U;
const BW = 70 / E1_U;
const E1V = view(E1_OX, E1_BASE, E1_U);
const E1_XS = [0, 1, 2, 3, 4, 5, 6].map((i) => i * PITCH);
const E1_H = [5, 8, 3, 9, 6, 7];
const NAMES = ['Ava', 'Ben', 'Cai', 'Dan', 'Eva', 'Fay', 'New'];

const E1Fig: React.FC<{
  rise?: number; // frame the bars start rising (−999: all there)
  newDash?: number;
  line?: number;
  flash?: (i: number) => number;
  fill?: number; // frame the New column starts filling (huge = never)
  label11?: number;
}> = ({ rise = -999, newDash = 0, line = 0, flash = () => 0, fill = 99999, label11 = 0 }) => {
  const f = useCurrentFrame();
  const x1 = 6 * PITCH + BW + 0.3;
  const ghostY = E1V([0, 5])[1];
  const nx = E1V([E1_XS[6], 0])[0];
  const nw = BW * E1_U;
  return (
    <>
      <Stage>
        {Array.from({ length: 12 }, (_, g) => (
          <line key={g} x1={E1V([-0.3, g])[0]} x2={E1V([x1, g])[0]} y1={E1V([0, g])[1]} y2={E1V([0, g])[1]} stroke={g === 0 ? SLATE : C.line} strokeWidth={g === 0 ? 3 : 2} />
        ))}
        {Array.from({ length: 11 }, (_, g) => (
          <text key={g} x={E1V([-0.55, g])[0]} y={E1V([0, g])[1]} fill={C.muted} fontSize={40} fontWeight={700} textAnchor="end" dominantBaseline="central">
            {g}
          </text>
        ))}
        <text x={E1V([-0.3, 11.2])[0] - 20} y={E1V([0, 11.9])[1]} fill={C.ink} fontSize={48} fontWeight={900}>
          Goals
        </text>
        <Towers
          m={E1V}
          heights={[...E1_H, 11]}
          xs={E1_XS}
          bw={BW}
          appear={(i, j) => (i === 6 ? fill + j * 5 : rise + i * 14 + j * 2)}
          style={(i, j) => (i === 6 ? { fill: AMB_FILL, stroke: C.amber, sw: 3 } : tintStyle(C.blue, flash(i)))}
        />
        {newDash > 0 && (
          <g opacity={newDash * (1 - ease(f, fill, 6))}>
            <path d={`M ${nx} ${ghostY} L ${nx} ${E1V([0, 0])[1]} L ${nx + nw} ${E1V([0, 0])[1]} L ${nx + nw} ${ghostY}`} fill="none" stroke={C.amber} strokeWidth={5} strokeDasharray="12 9" strokeLinecap="round" />
            <text x={nx + nw / 2} y={E1V([0, 3])[1]} fill={C.amber} fontSize={90} fontWeight={900} textAnchor="middle" dominantBaseline="central" transform={`translate(0 ${-6 * Math.sin(f / 5)})`}>
              ?
            </text>
          </g>
        )}
        {NAMES.map((n, i) => (
          <text key={n} x={E1V([E1_XS[i] + BW / 2, 0])[0]} y={E1_BASE + 44} fill={i === 6 ? C.amber : C.ink} fontSize={48} fontWeight={800} textAnchor="middle" opacity={i === 6 ? newDash : 1}>
            {n}
          </text>
        ))}
        <Level m={E1V} y={7} x0={-0.3} x1={x1} o={line} />
        {label11 > 0 && (
          <text x={nx + nw / 2} y={E1V([0, 11])[1] - 34} fill={C.amber} fontSize={80} fontWeight={900} textAnchor="middle" opacity={label11} transform={`translate(${nx + nw / 2} ${E1V([0, 11])[1] - 34}) scale(${0.7 + 0.3 * label11}) translate(${-(nx + nw / 2)} ${-(E1V([0, 11])[1] - 34)})`}>
            11
          </text>
        )}
      </Stage>
      <Stage>
        <Lbl p={[E1V([x1, 7])[0] + 16, E1V([0, 7])[1]]} text="mean = 7" color={GRN} size={48} anchor="start" o={line} />
      </Stage>
    </>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <E1Fig rise={at(scene, 0, 0.2)} newDash={F(f, at(scene, 1, 0.1))} line={F(f, at(scene, 1, 0.5))} />
      <QCard>
        The bar graph shows the <Mark on={at(scene, 0, 0.5)}>goals scored by six players</Mark>. A seventh player joins, and now <Mark on={at(scene, 1, 0.5)}>the mean for all seven is {T('7')}</Mark>. <Mark on={at(scene, 2, 0.2)}>How many goals did the seventh player score?</Mark>
      </QCard>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = 1090;
  // running total readout (line 3: 5, 13, 16, 25; line 4: 31, 38)
  const fl = [at(scene, 2, 0.2), at(scene, 2, 0.4), at(scene, 2, 0.62), at(scene, 2, 0.88), at(scene, 3, 0.15), at(scene, 3, 0.55)];
  const run = [5, 13, 16, 25, 31, 38];
  let shown = 0;
  fl.forEach((t, i) => {
    if (f >= t) shown = run[i];
  });
  const flash = (i: number) => pulse(f, fl[i] - 2, fl[i] + 12);
  const fillAt = at(scene, 4, 0.5);
  const rev = at(scene, 4, 0.86);
  const lab = ease(f, rev, 10);
  return (
    <>
      <E1Fig line={1} newDash={1} flash={flash} fill={fillAt} label11={lab} />
      <Tag x={px} y={140} start={at(scene, 0, 0.2)} color={GRN} size={44}>mean ✓</Tag>
      <Tag x={px + 250} y={140} start={at(scene, 0, 0.45)} color={VIO} size={44}>count ✓</Tag>
      <Tag x={px + 530} y={140} start={at(scene, 0, 0.75)} color={BLU} size={44}>→ sum</Tag>
      <Eq x={px} y={250} start={at(scene, 1, 0.3)} tex={`${tM('7')} \\times ${tN('7')} = ${tS('49')}`} size={64} />
      {shown > 0 && (
        <div style={{ position: 'absolute', left: px, top: 380, display: 'flex', alignItems: 'baseline', gap: 24, whiteSpace: 'nowrap', opacity: f > fl[0] ? 1 : 0 }}>
          <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>running total</span>
          <span style={{ fontSize: 96, fontWeight: 900, color: BLU, minWidth: 130 }}>{shown}</span>
        </div>
      )}
      <Eq x={px} y={520} start={at(scene, 3, 0.62)} tex={`5 + 8 + 3 + 9 + 6 + 7 = ${tS('38')}`} size={52} />
      <Eq x={px} y={630} start={at(scene, 4, 0.2)} tex={`${tS('49')} - ${tS('38')} = ${tV('11')}`} size={72} />
      <Chime at={at(scene, 4, 0.95)} />
      <Confetti x={E1V([E1_XS[6] + 0.7, 6])[0]} y={E1V([0, 6])[1]} start={rev + 4} seed={7} />
      <Mk x={px + 520} y={640} ok start={rev} />
    </>
  );
};

// =====================================================================================
// Figure E2: Jo's tests (violet towers, unknown count)
// =====================================================================================
const E2B = 700;
const S2 = 5; // px per point
const yPt = (p: number) => E2B - p * S2;

const E2Fig: React.FC<{
  a100?: number;
  oldLine?: number;
  oldLabel?: string;
  l86?: number;
  l83?: number;
  g76?: number;
  bracePulse?: number;
  ext?: number;
  gap?: number;
  qMark?: number;
  plus2?: number;
  dim100?: number;
}> = ({ a100 = 0, oldLine = 1, oldLabel = 'mean 84', l86 = 0, l83 = 0, g76 = 0, bracePulse = 0, ext = 0, gap = 0, qMark = 0, plus2 = 0, dim100 = 1 }) => {
  const f = useCurrentFrame();
  const xs = [270, 360, 450, 610];
  const L0 = 250;
  const L1 = 1020;
  return (
    <Stage>
      {xs.map((x) => (
        <rect key={x} x={x} y={yPt(84)} width={70} height={84 * S2} rx={6} fill={C.violetSoft} stroke={C.violet} strokeWidth={4} />
      ))}
      <text x={568} y={yPt(42)} fontSize={64} fontWeight={900} fill={C.violet} textAnchor="middle" dominantBaseline="central">…</text>
      <Brace x0={270} x1={680} y={E2B + 16} color={C.violet} o={1} w={6 + 4 * bracePulse} />
      <text x={475} y={E2B + 100} fontSize={52 + 6 * bracePulse} fontWeight={900} fill={C.violet} textAnchor="middle">? tests</text>
      <line x1={L0} x2={L1} y1={E2B} y2={E2B} stroke={SLATE} strokeWidth={3} />
      {/* the 100 tower */}
      {a100 > 0 && (
        <g opacity={a100 * dim100}>
          <rect x={744} y={yPt(100)} width={96} height={100 * S2} rx={6} fill={AMB_FILL} stroke={C.amber} strokeWidth={4} />
          <text x={792} y={yPt(100) + 34} fontSize={48} fontWeight={900} fill={C.amber} textAnchor="middle" dominantBaseline="central">100</text>
          {ext > 0 && (
            <g opacity={ext}>
              <rect x={744} y={yPt(100)} width={96} height={16 * S2} rx={6} fill="rgba(245,159,10,0.5)" stroke={C.amber} strokeWidth={5} />
              <path d={`M 860 ${yPt(100)} L 872 ${yPt(100)} L 872 ${yPt(84)} L 860 ${yPt(84)}`} fill="none" stroke={C.amber} strokeWidth={5} strokeLinecap="round" />
              <text x={884} y={(yPt(100) + yPt(84)) / 2} fontSize={52} fontWeight={900} fill={C.amber} dominantBaseline="central">16</text>
            </g>
          )}
        </g>
      )}
      {g76 > 0 && (
        <g opacity={g76}>
          <rect x={900} y={yPt(76)} width={96} height={76 * S2} rx={6} fill="rgba(245,159,10,0.12)" stroke={C.amber} strokeWidth={4} strokeDasharray="12 9" />
          <text x={948} y={yPt(76) + 42} fontSize={48} fontWeight={900} fill={C.amber} textAnchor="middle" dominantBaseline="central">76</text>
        </g>
      )}
      {gap > 0 && (
        <g opacity={gap}>
          <path d={`M 1012 ${yPt(76)} L 1024 ${yPt(76)} L 1024 ${yPt(84)} L 1012 ${yPt(84)}`} fill="none" stroke={C.red} strokeWidth={5} strokeLinecap="round" />
          <text x={1036} y={(yPt(76) + yPt(84)) / 2} fontSize={52} fontWeight={900} fill={C.red} dominantBaseline="central">−8</text>
        </g>
      )}
      {/* level lines */}
      <line x1={L0} x2={L1} y1={yPt(84)} y2={yPt(84)} stroke={C.primary} strokeWidth={4} strokeDasharray="16 10" opacity={oldLine * (l86 > 0 ? 0.55 : 1)} />
      {l86 > 0 && <line x1={L0} x2={L1} y1={yPt(86)} y2={yPt(86)} stroke={C.primary} strokeWidth={5} strokeDasharray="16 10" opacity={l86 * dim100} />}
      {l83 > 0 && <line x1={L0} x2={L1} y1={yPt(83)} y2={yPt(83)} stroke={C.green} strokeWidth={6} opacity={l83} />}
      <text x={L0 - 12} y={yPt(84) + 36} fontSize={48} fontWeight={900} fill={C.primary} opacity={oldLine} textAnchor="end">{oldLabel}</text>
      {l86 > 0 && (
        <text x={L0 - 12} y={yPt(86) - 26} fontSize={48} fontWeight={900} fill={C.primary} opacity={l86 * dim100} textAnchor="end">
          mean 86
        </text>
      )}
      {plus2 > 0 && (
        <g opacity={plus2 * dim100} transform={`translate(${L0 + 20} ${yPt(86) - 90})`}>
          <rect x={0} y={-30} width={110} height={60} rx={30} fill={C.violet} />
          <text x={55} y={2} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill="#fff">+2</text>
        </g>
      )}
      {qMark > 0 && (
        <g opacity={qMark}>
          <rect x={L1 + 8} y={yPt(84) - 36} width={70} height={72} rx={18} fill={C.primary} transform={`scale(${1 + 0.06 * Math.sin(f / 4)})`} style={{ transformOrigin: `${L1 + 43}px ${yPt(84)}px` }} />
          <text x={L1 + 43} y={yPt(84) + 4} fontSize={56} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">?</text>
        </g>
      )}
    </Stage>
  );
};

const CH2 = ['80', '81', '82', '83', '84'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = F(f, at(scene, 1, 0.55), 18);
  return (
    <>
      <E2Fig a100={F(f, at(scene, 1, 0.2))} l86={mv} oldLabel="mean 84" plus2={F(f, at(scene, 1, 0.8))} g76={F(f, at(scene, 2, 0.5))} qMark={F(f, at(scene, 2, 0.8))} dim100={1 - 0.45 * F(f, at(scene, 2, 0.4))} />
      <QCard>
        Jo's <Mark on={at(scene, 0, 0.45)}>mean score on her tests so far is {T('84')}</Mark>. If she scores {T('100')} on the next test, <Mark on={at(scene, 1, 0.4)}>her mean will be {T('86')}</Mark>. <Mark on={at(scene, 2, 0.4)}>What will her mean be if she scores {T('76')} instead?</Mark>
      </QCard>
      <Chips x={1050} y={700} items={chips2((i) => at(scene, 3, 0.35 + i * 0.1))} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; fig: React.ReactNode; chips: ChipState[]; q: string; chipsX?: number }> = ({ scene, fig, chips, q, chipsX = 1050 }) => (
  <>
    {fig}
    <Say x={chipsX + 70} y={240} start={0} size={60} weight={900}>{q}</Say>
    <Chips x={chipsX} y={140} items={chips} />
    <Countdown scene={scene} seconds={5} x={1420} y={650} tick={TICK} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="What is Jo's new mean?" chips={chips2(() => 0)} fig={<E2Fig a100={1} l86={1} plus2={1} g76={1} qMark={1} dim100={0.55} />} />
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = 1050;
  const bp = pulse(f, at(scene, 0, 0.45), at(scene, 0, 0.8));
  const rev = at(scene, 4, 0.85);
  const toGhost = F(f, at(scene, 3, 0.0), 14);
  const rowsOut1 = at(scene, 3, 0.0);
  const rowsOut2 = at(scene, 5, 0.0);
  return (
    <>
      <E2Fig
        a100={1}
        l86={1 - toGhost}
        plus2={1 - toGhost}
        bracePulse={bp}
        ext={F(f, at(scene, 1, 0.3)) * (1 - toGhost)}
        dim100={1 - 0.65 * toGhost}
        g76={toGhost}
        gap={F(f, at(scene, 3, 0.55))}
        l83={F(f, rev, 10)}
        oldLabel="mean 84"
      />
      <Eq x={1150} y={150} start={at(scene, 1, 0.3)} out={rowsOut1} tex={`${tV('100')} - ${tM('84')} = ${tV('16')}`} size={60} />
      <Eq x={1150} y={240} start={at(scene, 2, 0.25)} out={rowsOut1} tex={`\\dfrac{${tV('16')}}{${tN('n + 1')}} = 2`} size={60} />
      <Eq x={1150} y={420} start={at(scene, 2, 0.65)} out={rowsOut1} tex={`${tN('n + 1')} = 16 \\div 2 = ${tN('8')}`} size={60} />
      <Eq x={1150} y={150} start={at(scene, 3, 0.5)} out={rowsOut2} tex={`${tV('76')} - ${tM('84')} = ${cl(C.red, '-8')}`} size={60} />
      <Eq x={1150} y={250} start={at(scene, 4, 0.2)} out={rowsOut2} tex={`\\dfrac{${cl(C.red, '-8')}}{${tN('8')}} = -1`} size={60} />
      <Eq x={1150} y={400} start={at(scene, 4, 0.7)} out={rowsOut2} tex={`${tM('84')} - 1 = ${tM('83')}`} size={64} />
      <Eq x={1150} y={150} start={at(scene, 7, 0.3)} tex={`${tV('100')} - ${tV('76')} = 24`} size={60} />
      <Eq x={1150} y={240} start={at(scene, 7, 0.7)} tex={`24 \\div ${tN('8')} = 3`} size={60} />
      <Eq x={1150} y={330} start={at(scene, 8, 0.15)} tex={`86 - 3 = ${tM('83')}`} size={60} />
      <Mk x={1150 + 400} y={344} ok start={at(scene, 8, 0.4)} />
      <Chips
        x={px}
        y={640}
        items={chips2(() => -20, [{ dim: at(scene, 6, 0.55) }, { dim: at(scene, 8, 0.6) }, { dim: at(scene, 5, 0.55) }, { right: rev }, { dim: at(scene, 9, 0.6) }])}
        tags={{ 0: { text: '(84 + 76) ÷ 2', start: at(scene, 6, 0.6) }, 1: { text: '84 − 3', start: at(scene, 8, 0.65), dy: 52 }, 2: { text: '84 − 2', start: at(scene, 5, 0.6) }, 4: { text: 'no change', start: at(scene, 9, 0.65), dy: 52 } }}
      />
      <Chime at={at(scene, 4, 0.96)} />
    </>
  );
};

// =====================================================================================
// Figure E3: a list, +30 and +6
// =====================================================================================
const E3B = 640;
const S3 = 11;
const E3Fig: React.FC<{ a30?: number; a6?: number; chip?: 'plus3' | 'minus1' | null; chipO?: number; lineAt?: number; qm?: number }> = ({ a30 = 0, a6 = 0, chip = null, chipO = 0, lineAt = 12, qm = 0 }) => {
  const hs = [11, 13, 12];
  const y = E3B - lineAt * S3;
  return (
    <>
      <Stage>
        {[...hs, 12].map((h, i) => (
          <rect key={i} x={i < 3 ? 150 + i * 90 : 490} y={E3B - h * S3} width={70} height={h * S3} rx={6} fill="#e3e6ee" stroke={SLATE} strokeWidth={3} />
        ))}
        <text x={448} y={E3B - 6 * S3} fontSize={64} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central">…</text>
        <Brace x0={150} x1={560} y={E3B + 16} color={C.muted} o={1} />
        <text x={355} y={E3B + 100} fontSize={52} fontWeight={900} fill={C.muted} textAnchor="middle">? numbers</text>
        <line x1={110} x2={880} y1={E3B} y2={E3B} stroke={SLATE} strokeWidth={3} />
        {a30 > 0 && (
          <g opacity={a30}>
            <rect x={680} y={E3B - 30 * S3} width={80} height={30 * S3} rx={6} fill={AMB_FILL} stroke={C.amber} strokeWidth={4} />
            <text x={720} y={E3B - 30 * S3 - 36} fontSize={60} fontWeight={900} fill={C.amber} textAnchor="middle">+30</text>
          </g>
        )}
        {a6 > 0 && (
          <g opacity={a6}>
            <rect x={680} y={E3B - 6 * S3} width={80} height={6 * S3} rx={6} fill={AMB_FILL} stroke={C.amber} strokeWidth={4} />
            <text x={720} y={E3B - 3 * S3} fontSize={44} fontWeight={900} fill={C.amber} textAnchor="middle" dominantBaseline="central">+6</text>
          </g>
        )}
        <line x1={110} x2={880} y1={y} y2={y} stroke={C.primary} strokeWidth={5} strokeDasharray="16 10" />
        <text x={72} y={y} fontSize={60} fontWeight={900} fill={C.primary} textAnchor="middle" dominantBaseline="central">m</text>
        {chip && (
          <g opacity={chipO} transform={`translate(${790} ${chip === 'minus1' ? E3B - 70 : y - 120})`}>
            <rect x={-10} y={-32} width={250} height={64} rx={32} fill={C.primary} />
            <text x={115} y={2} textAnchor="middle" dominantBaseline="central" fontSize={42} fontWeight={900} fill="#fff">{chip === 'plus3' ? 'mean +3' : 'mean −1'}</text>
          </g>
        )}
      </Stage>
      {qm > 0 && <Tag x={620} y={700} start={0} color={C.primary} size={56}>m = ?</Tag>}
    </>
  );
};

const CH3 = ['10', '11', '12', '13', '18'];
const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a30 = F(f, at(scene, 0, 0.35)) * (1 - F(f, at(scene, 1, 0.1), 10));
  const a6 = F(f, at(scene, 1, 0.35));
  const up = F(f, at(scene, 0, 0.7), 18);
  const dn = F(f, at(scene, 1, 0.7), 18);
  const lineAt = 12 + 3 * up * (1 - F(f, at(scene, 1, 0.1), 10)) - 1 * dn;
  const chip = f < at(scene, 1, 0.1) ? 'plus3' : 'minus1';
  const chipO = chip === 'plus3' ? up : dn;
  return (
    <>
      <E3Fig a30={a30} a6={a6} chip={chip} chipO={chipO} lineAt={lineAt} qm={F(f, at(scene, 2, 0.4))} />
      <QCard>
        <Mark on={at(scene, 0, 0.3)}>Adding {T('30')} to a list raises its mean by {T('3')}</Mark>. <Mark on={at(scene, 1, 0.3)}>Adding {T('6')} to the same list instead lowers its mean by {T('1')}</Mark>. <Mark on={at(scene, 2, 0.3)}>What is the mean of the original list?</Mark>
      </QCard>
      <Chips x={1010} y={700} items={chips3((i) => at(scene, 3, 0.35 + i * 0.1))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="What is the original mean?" chips={chips3(() => 0)} fig={<E3Fig a6={1} chip="minus1" chipO={1} lineAt={11} qm={1} />} />
);

// ----- number line -----
const NX = (v: number) => 240 + 40 * v;
const NY = 480;

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = (t: number) => F(f, at(scene, 4, t), 10);
  const rev = at(scene, 6, 0.86);
  const pop12 = ease(f, rev, 10);
  const bandOut = at(scene, 9, 0.0);
  const lineOut = 1 - F(f, bandOut, 10);
  const card10 = win(f, at(scene, 9, 0.05), at(scene, 10, 0.0));
  const card13 = win(f, at(scene, 10, 0.05));
  const gl = pulse(f, rev, rev + 40);
  return (
    <>
      <Stage>
        <g opacity={lineOut}>
          <line x1={NX(0)} x2={NX(36)} y1={NY} y2={NY} stroke={C.ink} strokeWidth={5 + 4 * gl} strokeLinecap="round" opacity={L5(0.0)} />
          {/* segments */}
          <line x1={NX(6)} x2={NX(12)} y1={NY} y2={NY} stroke={C.violet} strokeWidth={12} strokeLinecap="butt" opacity={L5(0.62)} />
          {[12, 18, 24].map((v, i) => (
            <line key={v} x1={NX(v) + 2} x2={NX(v + 6) - 2} y1={NY} y2={NY} stroke={C.violet} strokeWidth={12} strokeLinecap="butt" opacity={L5(0.72 + i * 0.05)} />
          ))}
          {[6, 12, 18, 24, 30].map((v) => (
            <line key={v} x1={NX(v)} x2={NX(v)} y1={NY - 18} y2={NY + 18} stroke={C.violet} strokeWidth={5} opacity={L5(0.68)} />
          ))}
          {[9, 15, 21, 27].map((v, i) => (
            <text key={v} x={NX(v)} y={NY - 56} fontSize={56} fontWeight={900} fill={C.violet} textAnchor="middle" opacity={L5(i === 0 ? 0.66 : 0.76 + i * 0.04)}>
              k
            </text>
          ))}
          <Brace x0={NX(6)} x1={NX(30)} y={NY + 40} color={C.violet} o={L5(0.88)} />
          <text x={(NX(6) + NX(30)) / 2} y={NY + 122} fontSize={56} fontWeight={900} fill={C.violet} textAnchor="middle" opacity={L5(0.85)}>4k</text>
          {/* dots */}
          <circle cx={NX(6)} cy={NY} r={16} fill={C.amber} opacity={L5(0.25)} />
          <circle cx={NX(30)} cy={NY} r={16} fill={C.amber} opacity={L5(0.55)} />
          <circle cx={NX(12)} cy={NY} r={16 + 14 * gl} fill={C.primary} opacity={L5(0.4)} />
          <text x={NX(6)} y={NY - 56} fontSize={56} fontWeight={900} fill={C.amber} textAnchor="middle" opacity={L5(0.25)}>6</text>
          <text x={NX(30)} y={NY - 56} fontSize={56} fontWeight={900} fill={C.amber} textAnchor="middle" opacity={L5(0.55)}>30</text>
          <text x={NX(12)} y={NY - 56 - 10 * gl} fontSize={56 + 14 * pop12} fontWeight={900} fill={C.primary} textAnchor="middle" opacity={L5(0.4)}>
            {pop12 > 0.5 ? '12' : 'm'}
          </text>
        </g>
      </Stage>
      {/* top band rows */}
      <Tag x={100} y={150} start={at(scene, 0, 0.3)} out={at(scene, 1, 0.1)} color={VIO} size={54}>run it backwards</Tag>
      <Eq x={100} y={150} start={at(scene, 1, 0.3)} out={at(scene, 5, 0.0)} tex={`${tM()} = \\text{old mean}`} size={56} />
      <Eq x={100} y={235} start={at(scene, 1, 0.6)} out={at(scene, 5, 0.0)} tex={`${tN('n')} = \\text{old count}`} size={56} />
      <Eq x={100} y={320} start={at(scene, 1, 0.85)} out={at(scene, 5, 0.0)} tex={`${tN('k')} = ${tN('n')} + 1`} size={56} />
      <Eq x={640} y={120} start={at(scene, 2, 0.45)} out={at(scene, 5, 0.0)} tex={`\\dfrac{${tV('30')} - ${tM()}}{${tN('k')}} = 3`} size={60} />
      <Eq x={1240} y={150} start={at(scene, 3, 0.2)} out={at(scene, 5, 0.0)} tex={`${tV('30')} - ${tM()} = 3${tN('k')}`} size={56} />
      <Eq x={1240} y={240} start={at(scene, 3, 0.65)} out={at(scene, 5, 0.0)} tex={`${tM()} - ${tV('6')} = ${tN('k')}`} size={56} />
      <div style={{ opacity: lineOut }}>
        <Eq x={100} y={150} start={at(scene, 5, 0.2)} tex={`${tV('30')} - ${tV('6')} = 24`} size={60} />
        <Eq x={640} y={150} start={at(scene, 5, 0.5)} tex={`4${tN('k')} = 24`} size={60} />
        <Eq x={1060} y={150} start={at(scene, 5, 0.8)} tex={`${tN('k')} = 6`} size={60} />
        <Eq x={100} y={250} start={at(scene, 6, 0.3)} tex={`${tM()} = ${tV('6')} + ${tN('6')} = ${tM('12')}`} size={60} />
        <Eq x={700} y={250} start={at(scene, 7, 0.2)} tex={`${tV('30')} - ${tM('12')} = 18`} size={60} />
        <Eq x={1200} y={250} start={at(scene, 7, 0.55)} tex={`18 \\div ${tN('6')} = 3`} size={60} />
      </div>
      <Mk x={1560} y={264} ok start={at(scene, 7, 0.8)} out={bandOut} />
      {/* wrong-choice check cards */}
      {card10 > 0 && (
        <div style={{ opacity: card10 }}>
          <Tag x={100} y={150} start={0} color={C.red} size={52}>Try m = 10</Tag>
          <Eq x={100} y={250} start={at(scene, 9, 0.25)} tex={`10 - ${tV('6')} = 4 \\Rightarrow ${tN('k')} = 4`} size={60} />
          <Eq x={100} y={340} start={at(scene, 9, 0.5)} tex={`${tV('30')} - 10 = 20`} size={60} />
          <Eq x={100} y={430} start={at(scene, 9, 0.7)} tex={`20 \\div 4 = 5 \\ne 3`} size={60} />
          <Mk x={660} y={446} ok={false} start={at(scene, 9, 0.85)} />
        </div>
      )}
      {card13 > 0 && (
        <div style={{ opacity: card13 }}>
          <Tag x={100} y={150} start={0} color={C.red} size={52}>Try m = 13</Tag>
          <Eq x={100} y={250} start={at(scene, 10, 0.2)} tex={`13 - ${tV('6')} = 7`} size={60} />
          <Eq x={100} y={340} start={at(scene, 10, 0.4)} tex={`${tV('30')} - 13 = 17`} size={60} />
          <Eq x={100} y={430} start={at(scene, 10, 0.65)} tex={`17 \\div 7 \\ne 3`} size={60} />
          <Mk x={560} y={446} ok={false} start={at(scene, 10, 0.8)} />
        </div>
      )}
      <Chips
        x={100}
        y={650}
        items={chips3(() => at(scene, 8, 0.0), [{ dim: at(scene, 9, 0.7) }, { dim: at(scene, 8, 0.5) }, { right: rev }, { dim: at(scene, 10, 0.5) }, { dim: at(scene, 8, 0.8) }])}
        tags={{ 1: { text: '12 − 1: after adding 6', start: at(scene, 8, 0.55) }, 4: { text: '(30 + 6) ÷ 2', start: at(scene, 8, 0.85) } }}
      />
      <Chime at={at(scene, 6, 0.97)} />
      <Confetti x={NX(12)} y={NY} start={rev + 4} seed={12} />
    </>
  );
};
void [BLU, Level];
