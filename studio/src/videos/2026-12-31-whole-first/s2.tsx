import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Chs } from './choices';
import { ACC, BOX, Bar, BoxI, CheckRows, Chime, Mk, OK, On, Platform, QCard, Run, SLA, Say, TICK, Tag, mix, pulse, takeTurns, win, wordsOf } from './parts';

// ================================================================= EXAMPLE 1
const NAMES = ['Ana', 'Ben', 'Cy', 'Dee'];
const FX = [330, 750, 1170, 1590];
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const tFr = wf(0, 'four friends');
  const tPass = wf(0, 'marbles only');
  const tChip = [wf(1, 'seven'), wf(1, 'four'), wf(1, 'two'), wf(1, 'what happened')];
  const tFive = wf(6, 'five');
  const tDee = wf(6, 'down five');
  const tPile = wf(3, 'the whole pile');
  const chips = ['+7', '−4', '+2', f >= tDee ? '−5' : '?'];
  const up = (i: number) => i === 0 || i === 2;
  const glow = win(f, wf(2, 'no marbles'), L(3)) + win(f, tPile, L(4) - 6);
  const U = 74; // px per marble in the bars
  const barsO = win(f, L(5) - 4, L(7) - 6);
  const HOP = 34;
  const hopping = f >= tPass;
  // seeded-by-hand tour of who passes to whom
  const TOUR: [number, number][] = [[0, 1], [3, 2], [1, 3], [2, 0], [1, 2], [3, 0], [0, 2], [2, 3]];
  const hop = Math.floor((f - tPass) / HOP);
  return (
    <>
      <Stage>
        <rect x={100} y={128} width={1720} height={378} rx={34} fill="#fff" stroke={ACC} strokeWidth={7 + 7 * Math.min(1, glow)} opacity={ease(f, wf(0, 'example'), 12)} />
        {/* piles: a few marbles each, the number unknown */}
        {FX.map((x, i) => <g key={i} opacity={ease(f, wf(0, 'marble game') + i * 5, 10)}>{[[-34, 0], [0, 0], [34, 0], [-17, -28], [17, -28]].map(([dx, dy], j) => <circle key={j} cx={x - 60 + dx} cy={438 + dy} r={16} fill={SLA} />)}</g>)}
        {hopping && f < L(4) && [0, 3].map((d) => {
          const [a, b] = TOUR[(hop + d) % TOUR.length];
          const p = ease((f - tPass) % HOP, 2, HOP - 6);
          return <circle key={d} cx={mix(FX[a], FX[b], p) - 60} cy={410 - Math.sin(Math.PI * p) * 84} r={16} fill={ACC} />;
        })}
      </Stage>
      {FX.map((x, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x - 170, width: 170, top: 150, textAlign: 'center', fontSize: 66, fontWeight: 900, ...fadeUp(f, tFr + i * 6, 10) }}>{NAMES[i]}</div>
          <div style={{ position: 'absolute', left: x + 6, top: 394, fontSize: 66, fontWeight: 900, lineHeight: 1, color: SLA, opacity: ease(f, wf(3, 'how many') + i * 5, 8) }}>?</div>
          <div style={{ position: 'absolute', left: x + 10, top: 146, minWidth: 120, boxSizing: 'border-box', textAlign: 'center', borderRadius: 20, padding: '0 14px', background: i === 3 && f < tDee ? '#fff' : up(i) ? ACC : SLA, border: `5px solid ${i === 3 || !up(i) ? SLA : ACC}`, color: i === 3 && f < tDee ? C.ink : '#fff', fontSize: 64, fontWeight: 900, opacity: ease(f, tChip[i], 8), transform: `scale(${pop(f, i === 3 && f >= tDee ? tDee : tChip[i])})` }}>{chips[i]}</div>
        </div>
      ))}
      <Say x={960} y={590} w={1500} align="center" start={wf(1, 'dee')} out={L(2) - 4} size={76} weight={900}>What happened to Dee?</Say>
      <Tag x={960} y={560} center start={wf(2, 'things')} out={L(3) - 4} color={SLA} size={60} outline>signal: things only move around</Tag>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 690, textAlign: 'center', fontSize: 64, fontWeight: 900, opacity: win(f, wf(2, 'no marbles'), L(3) - 4) }}>nothing in{f >= wf(2, 'none go out') ? ', nothing out' : ''}</div>
      <Tag x={960} y={580} center start={tPile} out={L(4) - 4} color={ACC} size={68}>whole pile: same as before</Tag>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 590, display: 'flex', justifyContent: 'center', gap: 36, fontSize: 96, fontWeight: 900, opacity: win(f, wf(4, 'all the ups'), L(5) - 4) }}>
        <span style={{ color: ACC }}>all ups</span><On t={wf(4, 'equal')}>=</On><On t={wf(4, 'all the downs')} color={SLA}>all downs</On>
      </div>
      {/* ups and downs as bars, one marble = one length */}
      <div style={{ opacity: barsO }}>
        <Say x={110} y={558} w={240} start={wf(5, 'the ups')} size={62} weight={900} color={ACC}>ups</Say>
        <Bar x={330} y={550} h={96} gap={0} size={58} segs={[{ w: 7 * U, c: ACC, label: '7', o: ease(f, wf(5, 'seven'), 8) }, { w: 2 * U, c: '#0a9d69', label: '2', o: ease(f, wf(5, 'two'), 8) }]} />
        <Run x={1110} y={552} size={74} items={[['7', wf(5, 'seven')], ['+', wf(5, 'plus')], ['2', wf(5, 'two')], ['=', wf(5, 'is')], ['9', wf(5, 'nine')]]} />
        <Say x={110} y={708} w={240} start={wf(5, 'the downs')} size={62} weight={900} color={SLA}>downs</Say>
        <Bar x={330} y={700} h={96} gap={0} size={58} segs={[{ w: 4 * U, c: SLA, label: '4', o: ease(f, wf(5, 'four'), 8) }, f >= tFive ? { w: 5 * U, c: '#7c869b', label: '5', o: ease(f, tFive, 8) } : { w: 5 * U, c: SLA, dash: true, label: '?', ink: SLA, o: ease(f, wf(5, 'so far'), 8) }]} />
        <Run x={1110} y={702} size={74} items={[['9', wf(6, 'nine')], ['-', wf(6, 'minus')], ['4', wf(6, 'four')], ['=', tFive - 6], ['5', tFive]]} />
      </div>
      <Run x={960} y={590} center size={110} items={[['9', wf(7, 'nine')], ['-', wf(7, 'down four')], ['4', wf(7, 'four')], ['-', wf(7, 'down five')], ['5', wf(7, 'five')], ['=', wf(7, "that's")], ['0', wf(7, 'zero'), OK]]} />
      <Mk x={1400} y={610} ok start={wf(7, 'zero') + 8} size={90} />
      <Chime at={wf(7, 'zero') + 8} />
    </>
  );
};

// ================================================================= EXAMPLE 2
const CH2 = ['5', '6', '11', '27', '33'];
const Q2: [string, string, string] = ['Four boxes are weighed three at a time, once for every group of three.', ' The scale shows 22, 24, 26 and 27 pounds.', ' How many pounds is the heaviest box?'];
const READ = [22, 24, 26, 27];
const Readings: React.FC<{ x: number; y: number; t: number[]; o?: number }> = ({ x, y, t, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, opacity: o }}>
      {READ.map((r, i) => (
        <div key={r} style={{ ...fadeUp(f, t[i], 8), width: 216, boxSizing: 'border-box', background: '#fff', border: `5px solid ${SLA}`, borderRadius: 18, textAlign: 'center', fontSize: 64, fontWeight: 900, padding: '8px 0' }}>{r} lb</div>
      ))}
    </div>
  );
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const t3 = wf(0, 'three at a time');
  const lift = takeTurns(f, wf(0, 'every group'), 34).map((v, k) => (k === 3 ? Math.max(v, win(f, t3, wf(0, 'every group') - 6)) : v));
  const tR = [wf(1, 'twenty two'), wf(1, 'twenty four'), wf(1, 'twenty six'), wf(1, 'twenty seven')];
  const tQ = wf(2, 'how many');
  return (
    <>
      <QCard x={100} y={128} w={1720} size={50} o={ease(f, wf(0, 'four boxes') - 20, 10)}>
        {Q2[0]}<span style={{ opacity: ease(f, tR[0] - 10, 10) }}>{Q2[1]}</span><b style={{ opacity: ease(f, tQ, 8), fontWeight: 900 }}>{Q2[2]}</b>
      </QCard>
      <Platform cx={560} y={580} lift={lift} show={range(4).map((k) => ease(f, wf(0, 'four boxes') + k * 5, 8))} o={ease(f, wf(0, 'example'), 10)} />
      <Readings x={1230} y={420} t={tR} />
      <Chs x={270} y={740} size={60} gap={26} items={CH2.map((c, i) => ({ label: c, start: Math.min(tQ, 215) + i * 4 }))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={128} w={1230} size={50}>{Q2.join('')}</QCard>
    <div style={{ position: 'absolute', left: 0, top: 0 }}>
      {range(4).map((k) => <BoxI key={k} k={k} cx={200 + k * 170} by={680} />)}
    </div>
    <Readings x={860} y={480} t={[0, 0, 0, 0]} />
    <Chs x={270} y={740} size={60} gap={20} items={CH2.map((c) => ({ label: c, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1610} y={400} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex2-solve
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const tCount = wf(2, 'did we count');
  const tSits = wf(2, 'sits out');
  const tThree = wf(2, 'three times');
  const t33 = wf(3, 'thirty three');
  const tPiece = wf(4, 'one piece');
  const tHeavy = wf(4, 'the heaviest');
  const tLeave = wf(5, 'leave out');
  const t22 = wf(5, 'twenty two');
  const t11 = wf(6, 'eleven');
  const tAns = wf(6, 'answer') + 14;
  const platO = win(f, 0, L(1) - 6);
  const gridO = win(f, tCount, L(4) - 6);
  const CX = (k: number) => 420 + k * 150;
  const RY = (r: number) => 402 + r * 66;
  const barO = ease(f, wf(3, 'all four'), 10);
  const lit = ease(f, tPiece, 10);
  const grp = ease(f, t22, 10);
  const BW = 250;
  const w: [string, number][] = [['22', wf(1, 'twenty two')], ['24', wf(1, 'twenty four')], ['26', wf(1, 'twenty six')], ['27', wf(1, 'twenty seven')]];
  return (
    <>
      <Tag x={960} y={140} center start={wf(0, 'the totals')} out={L(1) - 6} color={SLA} size={60} outline>signal: the totals overlap</Tag>
      <Platform cx={960} y={560} o={platO} lift={takeTurns(f, wf(0, 'each box'), 24)} />
      {/* the sum of the four readings */}
      <Run x={960} y={150} center size={86} out={L(4) - 6} items={w.flatMap(([v, t], i): [string, number, string?][] => (i ? [['+', t - 8], [v, t]] : [[v, t]])).concat([['=', wf(1, 'is')], ['99', wf(1, 'ninety nine')]])} />
      {/* before the grid: each reading as one bar, sliding into one long bar */}
      <div style={{ opacity: win(f, w[0][1], tCount - 4) }}>
        {READ.map((r, i) => {
          const j = ease(f, wf(1, 'ninety nine') + 4, 18);
          const x0 = 218 + READ.slice(0, i).reduce((a, b) => a + b, 0) * 15 * j;
          return <Bar key={r} x={mix(400, x0, j)} y={mix(300 + i * 104, 460, j)} h={90} o={ease(f, w[i][1], 8)} segs={[{ w: r * 15 - 6, c: ACC, label: `${r}` }]} size={56} />;
        })}
      </div>
      {/* weighings × boxes */}
      <div style={{ opacity: gridO }}>
        {range(4).map((k) => <BoxI key={k} k={k} cx={CX(k)} by={372} sc={0.68} size={50} />)}
        <Stage>
          {range(4).map((r) => <line key={r} x1={340} y1={RY(r) + 33} x2={940} y2={RY(r) + 33} stroke={C.line} strokeWidth={3} />)}
          {range(4).flatMap((r) => range(4).map((k) => {
            const off = r === k;
            const o = ease(f, wf(2, 'each box') + r * 8 + k * 2, 8);
            return off ? (
              <circle key={`${r}${k}`} cx={CX(k)} cy={RY(r)} r={20 + 4 * pulse(f, tSits + k * 6, 30)} fill={f >= tSits ? '#fff' : 'none'} stroke={f >= tSits ? C.ink : 'none'} strokeWidth={5} strokeDasharray="8 7" opacity={ease(f, tSits + k * 6, 8)} />
            ) : (
              <circle key={`${r}${k}`} cx={CX(k)} cy={RY(r)} r={22 + 5 * pulse(f, tThree + r * 5, 24)} fill={ACC} opacity={o} />
            );
          }))}
        </Stage>
        {range(4).map((k) => <Say key={k} x={CX(k)} y={644} w={140} align="center" start={tThree + k * 4} size={56} weight={900} color={ACC}>3 ×</Say>)}
        <Say x={70} y={RY(0) + 66} w={270} start={wf(2, 'four weighings')} size={50} weight={800} color={SLA}>four weighings</Say>
        <Say x={1030} y={330} w={800} start={tSits} out={L(3)} size={58} weight={900}>out: 1 time</Say>
        <Say x={1030} y={430} w={800} start={tThree} out={L(3)} size={58} weight={900} color={ACC}>on the scale: 3 times</Say>
        <Run x={1030} y={330} size={76} items={[['99', L(3) + 4], ['=', wf(3, 'is')], ['3\\times\\text{whole}', wf(3, 'three of')]]} />
        <Run x={1030} y={450} size={76} items={[['99\\div3', wf(3, 'divide')], ['=', t33 - 6], ['33', t33]]} />
        <Say x={1030} y={575} w={800} start={wf(3, 'all four')} size={56} weight={900} color={ACC}>all four boxes: 33 lb</Say>
      </div>
      {/* the whole as a bar of four pieces */}
      <div style={{ opacity: win(f, L(4) - 4, undefined, 10) * barO }}>
        <Say x={960} y={122} w={1200} align="center" start={L(4)} size={60} weight={900} color={ACC}>whole = 33</Say>
        <Bar x={448} y={206} h={92} size={60} segs={grp > 0 ? [{ w: mix(3 * BW + 12, (4 * BW + 12) * 2 / 3, grp), c: ACC, label: '22' }, { w: mix(BW, (4 * BW + 12) / 3, grp), c: '#fff', ink: C.ink, ring: lit, label: f >= t11 ? '11' : '?' }] : range(4).map((k) => ({ w: BW, c: k === 3 && lit > 0.5 ? '#fff' : ACC, ink: k === 3 && lit > 0.5 ? C.ink : '#fff', ring: k === 3 ? lit : 0, label: '?' }))} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 430, display: 'flex', justifyContent: 'center', gap: 60, fontSize: 80, fontWeight: 900, opacity: win(f, L(4) + 6, L(5) - 6) }}>
        <span style={{ color: '#a9b0c0' }}>the whole?</span><On t={tPiece}><span style={{ background: ACC, color: '#fff', borderRadius: 24, padding: '0 34px' }}>one piece!</span></On>
      </div>
      <Say x={960} y={570} w={1200} align="center" start={tHeavy} out={L(5) - 6} size={64} weight={900}>the heaviest box = ?</Say>
      <Platform cx={560} y={570} o={ease(f, L(5) - 2, 8)} lift={[0, 0, 0, ease(f, tLeave, 16)]} ringZ={ACC} tag={ease(f, wf(5, 'the heaviest'), 8)} read={f >= t22 ? '22' : '?'} zLab={f >= t11 ? '11' : undefined} />
      <Say x={1180} y={480} w={680} start={wf(5, 'weigh the least')} out={L(6) - 2} size={58} weight={900}>the lightest group</Say>
      <Run x={1150} y={500} size={100} items={[['33', wf(6, 'thirty three')], ['-', wf(6, 'minus')], ['22', wf(6, 'twenty two')], ['=', t11 - 8], ['11', t11, f >= tAns ? OK : C.ink]]} />
      <Chs x={270} y={740} size={60} gap={26} items={CH2.map((c, i) => ({ label: c, start: 0, right: i === 2 ? tAns : undefined, dim: i !== 2 && f > tAns ? tAns : undefined }))} />
      <Chime at={tAns} />
      <Confetti x={720} y={780} start={tAns} seed={5} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
/** the four boxes, small; `on` = full strength, the others pale */
const Mini: React.FC<{ y: number; on: number[]; o: number }> = ({ y, on, o }) => (
  <div style={{ opacity: o }}>
    {range(4).map((k) => <BoxI key={k} k={k} cx={1430 + k * 112} by={y + 100} sc={0.7} o={on.includes(k) ? 1 : 0.2} fill={on.includes(k) ? '#d5f5e9' : '#fff'} label="" />)}
  </div>
);
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const tE = wf(0, 'thirty three');
  const tB = wf(1, 'six');
  const tA = wf(2, 'five');
  const tD = wf(3, 'twenty seven');
  const DY = 132;
  return (
    <>
      <CheckRows right="C" rows={CH2.map((c, i) => ['ABCDE'[i], c])} reason={{
        E: { t: tE, at: wf(0, 'the whole'), node: <><span>the whole,</span><On t={wf(0, 'not one')}>not one box</On></> },
        B: { t: tB, at: wf(1, 'thirty three'), node: <><span>33 <On t={wf(1, 'minus')}>−</On> <On t={wf(1, 'twenty seven')}>27</On></span><On t={wf(1, 'the lightest')}>the lightest box</On></> },
        A: { t: tA, at: wf(2, 'twenty seven'), node: <><span>27 <On t={wf(2, 'minus')}>−</On> <On t={wf(2, 'twenty two')}>22</On></span><On t={wf(2, 'the heaviest')}>heaviest <On t={wf(2, 'the lightest')}>− lightest</On></On></> },
        D: { t: tD, at: wf(3, 'the heaviest'), node: <span>the heaviest group of three</span> },
      }} />
      <Mini y={135 + 4 * DY} on={[0, 1, 2, 3]} o={ease(f, wf(0, 'the whole'), 8)} />
      <Mini y={135 + DY} on={[0]} o={ease(f, wf(1, 'the lightest'), 8)} />
      <Mini y={135} on={[3, 0]} o={ease(f, wf(2, 'the heaviest'), 8)} />
      <Mini y={135 + 3 * DY} on={[1, 2, 3]} o={ease(f, wf(3, 'the heaviest'), 8)} />
    </>
  );
};
void BOX;
