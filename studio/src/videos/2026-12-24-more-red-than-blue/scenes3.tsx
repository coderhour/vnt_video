import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Bag, C, COLS8, Card, Chime, Chip, Cmp, Lbl, PURPLE, RED, Svg, TICK, TableG, TexSeq, Tray, VText, bagAbs, ease, lineEnd, lineStart, tG, wf, win, type TRow } from './parts';
import { TexStage } from './scenes1';

const VBag: React.FC<{ cx: number; cy: number; sc: number; glowAt?: [number, number, number, number] }> = ({ cx, cy, sc, glowAt }) => {
  const f = useCurrentFrame();
  return (
    <Bag cx={cx} cy={cy} sc={sc} cols={COLS8} st={(i) => {
      if (!glowAt) return {};
      const [r0, r1, b0, b1] = glowAt;
      return { glow: ('RBBRBRBB'[i] === 'R' ? f >= r0 && f < r1 : f >= b0 && f < b1) };
    }} />
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBag = wf(scene, 0, 'a bag has'), tR = wf(scene, 0, 'three red'), tB = wf(scene, 0, 'five blue'), tDraw = wf(scene, 0, 'three are drawn');
  return (
    <>
      <Card x={90} y={130} w={1100} size={48} start={tBag}><VText /></Card>
      <Svg>
        <g opacity={ease(f, tBag, 12)}><VBag cx={1520} cy={430} sc={0.9} glowAt={[tR, tR + 40, tB, tB + 40]} /></g>
        <Tray cx={520} cy={620} gap={120} r={40} hand="QQQ" t={[0, 1, 2].map((k) => tDraw + 8 + k * 6)} op={ease(f, tDraw, 10)} />
      </Svg>
      <Cmp x={800} y={585} start={wf(scene, 1, 'more of them')} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={130} w={1180} size={48} start={-999}><VText /></Card>
    <Svg>
      <Bag cx={420} cy={645} sc={0.8} cols={COLS8} />
      <Tray cx={1000} cy={645} gap={110} r={38} hand="QQQ" />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const L = (i: number) => lineStart(scene, i);
  const t15 = a(1, 'fifteen');
  const rows: TRow[] = [
    { lab: '3 : 0', tL: a(1, 'all three'), val: '1', tV: a(1, 'one group'), color: PURPLE },
    { lab: '2 : 1', tL: a(1, 'two reds and a blue'), val: '15', tV: t15, color: PURPLE },
  ];
  return (
    <>
      <Svg><VBag cx={330} cy={500} sc={0.8} /></Svg>
      <TexSeq x={640} y={150} size={84} end={L(2) - 9} parts={[['8', a(0, 'eight times')], ['\\times 7', a(0, 'seven')], ['\\times 6', a(0, 'six')], ['\\div 6', a(0, 'divided by six', 2)], [`= ${tG('56')}`, a(0, 'fifty six')]]} />
      <Lbl x={640} y={280} w={700} size={52} color={PURPLE} start={a(0, 'six orders')} end={L(1)}>3 × 2 × 1 = 6 orders</Lbl>
      <TableG x={1110} y={290} rows={rows} tH={a(1, 'all three')} rh={84} />
      <TexSeq x={640} y={380} size={72} end={a(2, 'sixteen over') - 10} parts={[['3', a(1, 'three ways')], ['\\times 5', a(1, 'five ways')], ['= 15', t15]]} />
      <TexSeq x={640} y={150} size={84} end={L(3)} parts={[['1', a(2, 'one plus')], ['+ 15', a(2, 'fifteen')], ['= 16', a(2, 'sixteen')]]} />
      <TexStage x={640} y={400} size={96} end={L(3) + 400} stages={[[a(2, 'sixteen over'), '\\dfrac{16}{\\phantom{56}}'], [a(2, 'fifty six'), '\\dfrac{16}{56}']]} />
      <Chip x={800} y={410} start={a(2, 'divided by eight', 2)} end={L(3)} color={PURPLE} solid>÷ 8</Chip>
      <Chip x={800} y={510} start={a(2, 'divided by eight', 2)} end={L(3)} color={PURPLE} solid>÷ 8</Chip>
      <TexStage x={800} y={400} size={96} stages={[[a(3, 'two over seven'), `= ${tG('\\dfrac{2}{\\phantom{7}}')}`], [a(3, 'two over seven', 2), `= ${tG('\\dfrac{2}{7}')}`]]} />
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const tCases = a(0, 'cases'), tTie = a(1, 'a tie'), tNo = a(1, "doesn't count", 1);
  return (
    <>
      <Chip x={140} y={170} start={a(0, 'split')} color={PURPLE} solid>1. split into cases</Chip>
      <Chip x={140} y={290} start={a(0, 'count each')} color={PURPLE} solid>2. count each case</Chip>
      <Chip x={140} y={410} start={a(0, 'then add')} color={PURPLE} solid>3. add them up</Chip>
      <Svg>
        <Tray cx={1400} cy={200} gap={110} hand="RRRR" letters op={ease(f, tCases, 10)} />
        <Tray cx={1400} cy={400} gap={110} hand="RRRB" letters op={ease(f, tCases + 14, 10)} />
        <Tray cx={1400} cy={640} gap={110} hand="RRBB" letters op={ease(f, tTie, 10)} />
        <g opacity={win(f, tNo)}>
          <path d="M1190 560 L1610 720 M1610 560 L1190 720" stroke={RED} strokeWidth={14} strokeLinecap="round" />
        </g>
      </Svg>
      <Lbl x={1400} y={238} w={200} align="center" size={96} color={PURPLE} start={a(0, 'then add')}>+</Lbl>
      <Lbl x={140} y={600} w={900} size={56} color={C.ink} start={a(1, 'the word more')}>watch the word “more”</Lbl>
      <SignOff start={a(2, 'keep counting') - 8} text="Keep counting!" />
    </>
  );
};
void bagAbs;
