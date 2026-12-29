import { useCurrentFrame } from 'remotion';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import {
  Bag, Card, Chime, Choices, Chip, Cmp, Fly, Hl, Lbl, Marble, PURPLE, QText, RED, BLUE, Svg, TICK, TexSeq, TableG, TexRow, Tray, bagAbs, ease, lineEnd, lineStart, slotXY, tG, wf, win, C, Tex, type TRow,
} from './parts';

/** A KaTeX expression that is swapped for a later stage at given frames (stage tex must have the same layout, use \phantom). */
export const TexStage: React.FC<{ x: number; y: number; stages: [number, string][]; end?: number; size?: number; color?: string }> = ({ x, y, stages, end, size = 64, color }) => {
  const f = useCurrentFrame();
  const o = win(f, stages[0][0], end);
  if (o <= 0) return null;
  let j = 0;
  stages.forEach(([t], k) => { if (f >= t) j = k; });
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={stages[j][1]} size={Math.max(56, size)} color={color} />
    </div>
  );
};

const Flag: React.FC<{ x: number; y: number; c: string; dir: 1 | -1; op: number }> = ({ x, y, c, dir, op }) => (
  <g opacity={op}>
    <line x1={x} y1={y} x2={x} y2={y + 190} stroke="#6b7280" strokeWidth={9} strokeLinecap="round" />
    <path d={`M${x} ${y} L${x + dir * 130} ${y + 40} L${x} ${y + 80} Z`} fill={c} stroke={c} strokeWidth={6} strokeLinejoin="round" />
    <text x={x + dir * 34} y={y + 57} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">{c === RED ? 'R' : 'B'}</text>
  </g>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBlue = wf(scene, 0, 'five blues'), tRed = wf(scene, 0, 'four reds'), tDraw = wf(scene, 0, 'four draws'), tCan = wf(scene, 0, 'can red');
  const leave = [1, 4, 2, 7];
  const lt = (k: number) => tDraw + 4 + k * 11;
  return (
    <>
      <Svg>
        <Bag cx={480} cy={470} sc={1} st={(i) => ({ hide: leave.includes(i) && f >= lt(leave.indexOf(i)) })} />
        <Tray cx={1350} cy={470} hand="QQQQ" t={[0, 1, 2, 3].map((k) => lt(k) + 16)} op={ease(f, tDraw, 10)} />
        {leave.map((bi, k) => <Fly key={k} from={bagAbs(bi, 480, 470, 1)} to={slotXY(k, 1350, 470, 110)} t0={lt(k)} c="Q" r0={34} r1={38} />)}
        <Flag x={1070} y={290} c={RED} dir={1} op={ease(f, tCan, 10)} />
        <Flag x={1630} y={290} c={BLUE} dir={-1} op={ease(f, tCan + 12, 10)} />
      </Svg>
      <Lbl x={330} y={730} w={300} align="center" size={56} color={BLUE} start={tBlue}>5 blue</Lbl>
      <Lbl x={640} y={730} w={300} align="center" size={56} color={RED} start={tRed}>4 red</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number) => win(f, a, a + 70);
  const rd = wf(scene, 1, 'four red'), bl = wf(scene, 1, 'five blue');
  const tTray = wf(scene, 2, 'four marbles');
  const pulse = [wf(scene, 4, 'one over one'), wf(scene, 4, 'five over'), wf(scene, 4, 'one over six'), wf(scene, 4, 'ten over'), wf(scene, 4, 'one over two')];
  return (
    <>
      <Card x={90} y={130} w={1130} size={48} start={20}>
        <QText hl={[wf(scene, 2, 'without replacement'), wf(scene, 3, 'more of them')]} />
      </Card>
      <Svg>
        <Bag cx={1570} cy={300} sc={0.74} op={ease(f, wf(scene, 1, 'a bag'), 12)} st={(i) => ({ glow: ('RBRBBRBBR'[i] === 'R' ? g(rd) : g(bl)) > 0.5 })} />
        <Tray cx={1570} cy={545} gap={100} hand="QQQQ" t={[0, 1, 2, 3].map((k) => tTray + 6 + k * 6)} op={ease(f, tTray, 10)} />
      </Svg>
      <Lbl x={1570} y={625} w={500} align="center" size={52} color={RED} start={wf(scene, 2, 'without replacement')} end={lineStart(scene, 3)}>stays out</Lbl>
      <Cmp x={1390} y={628} start={wf(scene, 3, 'more of them')} />
      <Choices x={110} y={640} start={30} size={56} gap={30} pulse={(i) => pulse[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tOut = wf(scene, 0, 'comes out'), tStay = wf(scene, 0, 'stays out');
  const tFour = wf(scene, 1, 'the four');
  return (
    <>
      <Card x={90} y={130} w={1740} size={48} start={0}>
        <QText hl={[wf(scene, 0, 'without replacement'), wf(scene, 1, 'compare')]} />
      </Card>
      <Svg>
        <Bag cx={380} cy={552} sc={0.68} st={(i) => ({ hide: i === 4 && f >= tOut })} />
        <Fly from={bagAbs(4, 380, 552, 0.68)} to={slotXY(0, 1300, 540, 110)} t0={tOut} c="Q" r0={20} r1={38} />
        <Tray cx={1300} cy={540} hand="QQQQ" t={[tOut + 16, tFour + 4, tFour + 12, tFour + 20]} />
        {/* the arrow back into the bag, crossed out */}
        <g opacity={win(f, tStay, lineStart(scene, 1))}>
          <path d="M1050 540 L600 540 M640 505 L600 540 L640 575" stroke={C.muted} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M800 490 L860 590 M860 490 L800 590" stroke={RED} strokeWidth={14} strokeLinecap="round" />
        </g>
      </Svg>
      <Lbl x={1300} y={630} w={600} align="center" size={52} color={RED} start={tStay} end={lineStart(scene, 1)}>stays out</Lbl>
      <Cmp x={1112} y={616} start={wf(scene, 1, 'compare')} />
      <Choices x={110} y={730} start={0} flat size={56} gap={24} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={130} w={1180} size={48} start={-999}><QText /></Card>
    <Choices x={110} y={482} start={-999} flat size={48} gap={16} />
    <Svg>
      <Bag cx={420} cy={708} sc={0.5} />
      <Tray cx={1000} cy={712} gap={100} r={36} hand="QQQQ" />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-total
export const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tAll = wf(scene, 0, 'all different');
  // four marbles shuffling: slot of each marble per stage
  const P = [[0, 1, 2, 3], [2, 0, 3, 1], [3, 2, 1, 0], [1, 3, 0, 2], [0, 2, 3, 1]];
  const base = wf(scene, 2, 'come out');
  const T = [base + 10, base + 45, base + 80, base + 115];
  const slotOf = (m: number) => {
    let x = P[0][m];
    T.forEach((t, k) => { x += (P[k + 1][m] - x) * ease(f, t, 14); });
    return x;
  };
  const trayO = win(f, wf(scene, 2, 'four marbles'));
  const [TX, TY, GAP] = [1250, 400, 130];
  return (
    <>
      <Svg>
        <Bag cx={430} cy={470} sc={1} fs={48} st={(i) => ({ label: f >= tAll + i * 4 ? String(i + 1) : undefined, op: i < 4 ? 1 - 0.7 * trayO : 1 })} />
        <g opacity={trayO}>
          <rect x={TX - 2 * GAP - 8} y={TY - 44 - 22} width={4 * GAP + 16} height={2 * 44 + 44} rx={30} fill="#fff" stroke={C.line} strokeWidth={5} />
          {[0, 1, 2, 3].map((j) => <circle key={j} cx={slotXY(j, TX, TY, GAP)[0]} cy={TY} r={52} fill="#f1f3f9" stroke={C.line} strokeWidth={4} />)}
          {[0, 1, 2, 3].map((m) => <Marble key={m} cx={slotXY(slotOf(m), TX, TY, GAP)[0]} cy={TY} r={44} c={'RBRB'[m]} label={String(m + 1)} fs={48} />)}
        </g>
      </Svg>
      <TexSeq x={900} y={190} size={84} end={lineStart(scene, 3)} parts={[['9', wf(scene, 1, 'nine')], ['\\times 8', wf(scene, 1, 'eight')], ['\\times 7', wf(scene, 1, 'seven')], ['\\times 6', wf(scene, 1, 'six')], ['= 3024', wf(scene, 1, 'three thousand')]]} />
      <TexSeq x={900} y={510} size={84} parts={[['4', wf(scene, 2, 'four times')], ['\\times 3', wf(scene, 2, 'three')], ['\\times 2', wf(scene, 2, 'two')], ['\\times 1', wf(scene, 2, 'one')], ['= 24', wf(scene, 2, 'twenty four')]]} />
      <TexSeq x={900} y={680} size={84} parts={[['3024', wf(scene, 3, 'divide')], ['\\div 24', wf(scene, 3, 'twenty four')], [`= ${tG('126')}`, wf(scene, 3, 'one hundred twenty six')]]} />
    </>
  );
};

// ============================================================ sol1-cases
const TXY = { x: 1000, y: 150 };
export const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const L1 = lineStart(scene, 1), L2 = lineStart(scene, 2), L3 = lineStart(scene, 3), L4 = lineStart(scene, 4), L5 = lineStart(scene, 5), L6 = lineStart(scene, 6);
  const tOne = a(1, 'one group'), tTwenty = a(3, 'twenty groups');
  const t21 = a(4, 'twenty one');
  const rows: TRow[] = [
    { lab: '4 : 0', tL: a(1, 'case one'), val: '1', tV: tOne, hot: [tOne, tOne + 30] },
    { lab: '3 : 1', tL: a(2, 'case two'), val: '20', tV: tTwenty, hot: [tTwenty, tTwenty + 30] },
  ];
  // case two, L2: the one red left behind dims in turn
  const tLeave = a(2, 'leaving');
  const dim = [0, 1, 2, 3].map((k) => 1 - 0.75 * win(f, tLeave + k * 10, tLeave + k * 10 + 14));
  // case two, L3: the five blues light up in turn
  const tFive = a(3, 'five ways');
  const bl = (k: number) => win(f, tFive + k * 7, tFive + k * 7 + 12);
  const L0end = a(1, 'all four') - 8;
  const mid = [
    [430, 250, 'RRBB'], [430, 420, 'RRRR'], [430, 590, 'RRRB'],
  ] as const;
  const tt = [a(0, 'two red'), a(0, 'four reds'), a(0, 'three reds')];
  return (
    <>
      <Svg>
        {/* L0: the three hands */}
        {mid.map(([cx, cy, h], k) => <Tray key={k} cx={cx} cy={cy} gap={110} hand={h} letters op={win(f, tt[k], L0end)} />)}
        {/* L1: all four red */}
        <Tray cx={430} cy={330} gap={130} r={46} hand="RRRR" letters op={win(f, a(1, 'all four'), L2)} />
        {/* L2: three reds and one blue; picking three of the four reds */}
        <Tray cx={430} cy={220} gap={130} r={46} hand="RRRB" letters op={win(f, a(2, 'three reds'), tFive - 10)} />
        <Tray cx={430} cy={420} gap={130} r={46} hand="RRRR" letters dim={dim} op={win(f, a(2, 'picking'), tFive - 10)} />
        {/* L3: five blues */}
        {[0, 1, 2, 3, 4].map((k) => <Marble key={k} cx={190 + k * 130} cy={330} r={46} c="B" label="B" fs={48} op={win(f, tFive, L4)} glow={bl(k) > 0.5} />)}
      </Svg>
      <Chip x={720} y={212} start={a(0, 'a tie')} end={L0end} color={RED} solid>tie: no</Chip>
      <Chip x={720} y={382} start={a(0, 'four reds', 1)} end={L0end} color={C.green} solid>yes</Chip>
      <Chip x={720} y={552} start={a(0, 'three reds', 1)} end={L0end} color={C.green} solid>yes</Chip>
      <Lbl x={430} y={510} w={500} align="center" size={56} color={PURPLE} start={a(2, 'four ways')} end={tFive - 10}>4 ways</Lbl>
      <Lbl x={430} y={430} w={500} align="center" size={56} color={PURPLE} start={tFive} end={L4}>5 ways</Lbl>
      <TexSeq x={130} y={560} size={96} end={L4} parts={[['4', a(3, 'four times')], ['\\times 5', a(3, 'five', 0, 0, 1)], ['= 20', a(3, 'twenty')]]} />
      <TexSeq x={130} y={300} size={110} end={L5} parts={[['1', a(4, 'one plus')], ['+ 20', a(4, 'twenty')], [`= ${tG('21')}`, t21]]} />
      <Lbl x={TXY.x} y={470} w={860} size={52} color={C.green} start={a(4, 'with more red')}>21 groups with more red</Lbl>
      <TableG x={TXY.x} y={TXY.y} rows={rows} tH={L1} />
      <TexStage x={130} y={250} size={120} end={L6 + 400} stages={[[a(5, 'twenty one'), '\\dfrac{21}{\\phantom{126}}'], [a(5, 'one hundred twenty six'), '\\dfrac{21}{126}']]} />
      <Chip x={420} y={262} start={a(5, 'twenty one', 0, 0, 1)} end={L6} color={PURPLE} solid>÷ 21</Chip>
      <Chip x={420} y={372} start={a(5, 'twenty one', 0, 0, 1)} end={L6} color={PURPLE} solid>÷ 21</Chip>
      <TexStage x={430} y={250} size={120} stages={[[a(6, 'one over six'), `=\\; ${tG('\\dfrac{1}{\\phantom{6}}')}`], [a(6, 'one over six', 2), `=\\; ${tG('\\dfrac{1}{6}')}`]]} />
      <Choices x={110} y={730} start={L5} flat size={56} gap={24} green={2} greenT={a(6, 'choice')} />
      <Chime at={lineEnd(scene, 6)} />
    </>
  );
};
void [Hl, TexRow];
