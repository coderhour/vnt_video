import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Arr, Chip, Fade, INK, KIM, KIM_T, LEO, LEO_T, Swap, Trail, Walker, cue, lin, pulse, txt } from './figs';
import { Badge, Card, Chime, ChoiceRow, ERR, Eq, GRN, MarkIcon, OK, Say, SLUG, Tag, TICK, VIO } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [12, 16, 20, 24, 25];
const OFF = 0.52; // off-scale meeting point (before the pause)
const TRUE = 5 / 9; // true scale: Kim's part : Leo's part = 5 : 4

/** Answer reveal frames (end of the spoken line, after the last voiced words). Filled from WAV silence gaps. */
const REVEAL = { ans1: 0.05, chime1: 0.9, ans2: 0.05, chime2: 0.88 };

const Q = (
  <>
    Kim and Leo start at the same time from opposite ends of a trail and walk toward each other, each at a steady speed. They pass each other after 20 minutes. Kim reaches Leo's
    starting end 16 minutes after they pass. How many minutes after they pass does Leo reach Kim's starting end?
  </>
);

/** Figure for the question / pause scenes (off scale, no lengths). */
const QTrail: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; x0: number; x1: number; y: number; a20: number; a16: number; aQ: number; ends?: boolean; pq?: number; cmp?: boolean }> = ({ scene: _s, x0, x1, y, a20, a16, aQ, ends = true, pq, cmp }) => {
  const cp = cmp ? { w: 250, size: 44 } : {};
  const fx = x0 + (x1 - x0) * OFF;
  const mk = (x0 + fx) / 2;
  const ml = (fx + x1) / 2;
  return (
    <Trail x0={x0} x1={x1} y={y} pf={OFF} flagA={a20 - 6} r={28} hideEnds={!ends}>
      <Chip cx={fx} cy={y - 170} text="20 min" color={VIO} start={a20} {...cp} />
      <Arr xa={fx + 40} xb={x1 - 30} y={y - 108} color={KIM} start={a16} />
      <Chip cx={ml} cy={y - 170} text="16 min" color={KIM} start={a16} {...cp} />
      <Arr xa={fx - 40} xb={x0 + 30} y={y - 108} color={LEO} start={aQ} />
      <Chip cx={mk} cy={y - 170} text="? min" color={LEO} start={aQ} pulseAt={pq} {...cp} />
    </Trail>
  );
};

// ================================================================= intro .. try1
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.1);
  const t1 = at(scene, 0, 0.9);
  const k = lin(f, t0, t1, 0, 170);
  const x0 = 260;
  const x1 = 1660;
  const y = 600;
  return (
    <Bg>
      <Trail x0={x0} x1={x1} y={y} pf={OFF} kimX={x0 + k} leoX={x1 - k} r={34}>
        <Chip cx={x0 + k} cy={y - 100} text="?" w={150} color={KIM} start={at(scene, 0, 0.3)} />
        <Chip cx={x1 - k} cy={y - 100} text="?" w={150} color={LEO} start={at(scene, 0, 0.3)} />
        <g opacity={ease(f, at(scene, 0, 0.5), 12)}>
          <line x1={x0} y1={y - 250} x2={x1} y2={y - 250} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1={x0} y1={y - 275} x2={x0} y2={y - 225} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1={x1} y1={y - 275} x2={x1} y2={y - 225} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <rect x={(x0 + x1) / 2 - 70} y={y - 310} width={140} height={120} rx={30} fill={C.bg} />
          {txt((x0 + x1) / 2, y - 210, '?', 120, VIO, 'middle')}
        </g>
      </Trail>
    </Bg>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.32, padding: '18px 34px' }}>
      Kim and Leo start at the same time from opposite ends of a trail and walk toward each other, each at a steady speed. They pass each other after{' '}
      <Mark on={at(scene, 1, 0.4)}>20 minutes</Mark>. Kim reaches Leo's starting end <Mark on={at(scene, 2, 0.5)}>16 minutes</Mark> after they pass. How many minutes after they pass does Leo reach Kim's starting end?
    </Card>
    <ChoiceRow x={470} y={410} items={CH} size={48} start={() => 4}
      pulse={(i) => (i < 0 ? 0 : [cue(scene, 3, 'Twelve'), cue(scene, 3, 'sixteen,', 'Twelve'), cue(scene, 3, 'twenty,', 'Twelve'), cue(scene, 3, 'twenty-four'), cue(scene, 3, 'twenty-five')][i])} />
    <QTrail scene={scene} x0={300} x1={1620} y={740} a20={cue(scene, 1, 'twenty minutes', undefined, 0.04)} a16={cue(scene, 2, 'sixteen', undefined, 0.04)} aQ={cue(scene, 3, 'How many')} pq={at(scene, 3, 0.3)} />
  </Bg>
);

const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.32, padding: '18px 34px' }}>
      They pass each other after <Mark on={cue(scene, 0, 'twenty minutes')}>20 minutes</Mark>. Kim reaches Leo's starting end <Mark on={cue(scene, 0, 'sixteen more')}>16 minutes</Mark> after they pass.{' '}
      <Mark on={cue(scene, 0, 'We want')}>How many minutes after they pass does Leo reach Kim's starting end?</Mark>
    </Card>
    <QTrail scene={scene} x0={300} x1={1620} y={640} a20={-20} a16={-20} aQ={-20} pq={cue(scene, 0, 'We want')} />
  </Bg>
);

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1160} start={0} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>{Q}</Card>
    <ChoiceRow x={120} y={480} items={CH} size={46} start={() => 4} />
    <QTrail scene={scene} x0={140} x1={1280} y={800} a20={-20} a16={-20} aQ={-20} ends={false} cmp />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ================================================================= Solution 1
const T0 = 260;
const T1 = 1660;
const TY = 560;
const FX = T0 + (T1 - T0) * TRUE; // 1038
const FXo = T0 + (T1 - T0) * OFF;

const ARCS = (a: number, b?: number) => (
  <>
    <Swap xa={520} xb={1480} ya={TY - 135} h={165} color={KIM} start={a} end={b} />
    <Swap xa={1380} xb={620} ya={TY - 135} h={80} color={LEO} start={a === 1e9 ? a : a + 22} end={b} />
  </>
);

const Sol1Parts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = lin(f, at(scene, 1, 0.02), at(scene, 1, 0.12), OFF, TRUE);
  const w3 = lin(f, at(scene, 2, 0.15), at(scene, 2, 0.9), 0, 1);
  const w4 = lin(f, at(scene, 3, 0.35), at(scene, 3, 0.95), 0, 1);
  const kx = f < at(scene, 3, 0) ? T0 + (FX - 40 - T0) * w3 : FX - 40 + (T1 - FX + 40) * w4;
  const lx = f < at(scene, 3, 0) ? T1 - (T1 - FX - 40) * w3 : FX + 40 - (FX + 40 - T0) * w4;
  const show = (a: number) => ease(f, a, 12);
  void show;
  return (
    <Bg>
      <Trail x0={T0} x1={T1} y={TY} pf={slide} flagA={at(scene, 1, 0.02)} kimX={kx} leoX={lx} r={34} kimSegA={at(scene, 1, 0.45)} leoSegA={at(scene, 1, 0.65)}
        partsA={cue(scene, 1, 'Call the left')}>
        <Chip cx={(T0 + FX) / 2} cy={TY + 150} text="20 min" color={VIO} start={cue(scene, 2, 'twenty minutes', undefined, 0.02)} />
        <Chip cx={(FX + T1) / 2} cy={TY + 150} text="20 min" color={VIO} start={cue(scene, 2, 'twenty minutes', undefined, 0.02)} />
        {ARCS(at(scene, 3, 0.08))}
      </Trail>
    </Bg>
  );
};

/** Two-column table (Leo's part | Kim's part), rows Leo and Kim. */
const TX = 120;
const CW = 330;
const RH = 104;
const Cell: React.FC<{ x: number; y: number; start: number; color: string; text: string; bold?: boolean; pulseAt?: number; ok?: boolean }> = ({ x, y, start, color, text, bold, pulseAt = 1e9, ok }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.003) return null;
  const p = pulse(f, pulseAt);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: RH, boxSizing: 'border-box', background: ok ? OK : C.card, color: ok ? '#fff' : INK, borderRadius: 22, border: `6px solid ${ok ? OK : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: bold ? 900 : 800, opacity: o, transform: `translateY(${(1 - o) * 16}px) scale(${1 + 0.1 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {text}
    </div>
  );
};
const Head: React.FC<{ x: number; y: number; start: number; color: string; text: string; w?: number }> = ({ x, y, start, color, text, w = CW }) => (
  <Tag x={x + w / 2} y={y} center start={start} color={color} size={44}>{text}</Tag>
);
const TBL = { c1: TX + 190, c2: TX + 190 + CW + 40, hy: 360, r1: 450, r2: 570 };

const Sol1Compare: SceneComponent = ({ scene }) => (
  <Bg>
    <Trail x0={300} x1={1620} y={250} pf={TRUE} flagA={-20} r={26} hideEnds leoSegA={at(scene, 0, 0.02)} partsA={-10} labelSize={44} />
    <Head x={TBL.c1} y={TBL.hy} start={at(scene, 0, 0.02)} color={LEO_T} text="Leo's part" />
    <Say x={TX} y={TBL.r1 + 22} start={at(scene, 0, 0.04)} size={52} color={LEO_T}>Leo</Say>
    <Say x={TX} y={TBL.r2 + 22} start={at(scene, 0, 0.04)} size={52} color={KIM_T}>Kim</Say>
    <Cell x={TBL.c1} y={TBL.r1} start={cue(scene, 0, 'twenty minutes', undefined, 0.02)} color={LEO} text="20 min" />
    <Cell x={TBL.c1} y={TBL.r2} start={cue(scene, 0, 'sixteen', 'Kim walks', 0.02)} color={KIM} text="16 min" />
    <Tag x={TBL.c1 + CW / 2} y={TBL.r2 + 140} center start={at(scene, 1, 0.4)} color={KIM} size={48}>Kim is faster</Tag>
    <Card x={1020} y={360} w={780} start={cue(scene, 2, 'Sixteen to twenty')} style={{ textAlign: 'center', padding: '14px 20px' }}>
      <Tex tex={'16 : 20 = 4 : 5'} size={72} />
    </Card>
    <Card x={1020} y={530} w={360} start={cue(scene, 2, 'So Kim needs')} color={KIM} style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, padding: '14px 10px' }}>
      Kim <span style={{ color: KIM_T }}>4</span> min
    </Card>
    <Say x={1400} y={545} start={cue(scene, 2, 'for every')} size={64} color={C.muted}>↔</Say>
    <Card x={1480} y={530} w={320} start={cue(scene, 2, 'five of Leo')} color={LEO} style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, padding: '14px 10px' }}>
      Leo <span style={{ color: LEO_T }}>5</span> min
    </Card>
  </Bg>
);

const BAR = 24; // px per minute
const BX = 1080;
const Blocks: React.FC<{ y: number; n: number; each: number; color: string; label: string; start: (i: number) => number; total?: number; totalAt?: number }> = ({ y, n, each, color, label, start, total, totalAt = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Say x={BX} y={y - 78} start={start(0)} size={46} color={color}>{label}</Say>
      {Array.from({ length: n }, (_, i) => {
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: BX + i * each * BAR, top: y, width: each * BAR - 6, height: 92, borderRadius: 16, background: color, opacity: o, transform: `scale(${0.8 + 0.2 * o})`, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {each}
          </div>
        );
      })}
      {total !== undefined && <Eq x={BX + n * each * BAR + 24} y={y + 4} start={totalAt} tex={`= ${total}`} size={64} color={OK} />}
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ansAt = at(scene, 3, REVEAL.ans1);
  const ans = ease(f, ansAt, 12);
  const gl = ans;
  void gl;
  return (
    <Bg>
      <Confetti x={900} y={760} start={ansAt} seed={11} />
      <Trail x0={300} x1={1620} y={290} pf={TRUE} flagA={-20} r={26} hideEnds kimSegA={-30} leoSegA={-30}>
        <Arr xa={FXs(300, 1620) - 40} xb={330} y={225} color={LEO} start={at(scene, 4, 0.1)} />
        <Chip cx={450} cy={175} text="25 min" color={LEO} start={cue(scene, 4, 'Slower Leo', undefined, 0.02)} />
        {txt(640, 192, '>', 64, C.muted, 'middle', ease(f, cue(scene, 4, 'more than', undefined, 0.02), 10))}
        <Chip cx={820} cy={175} text="20 min" color={KIM} start={cue(scene, 4, 'more than', undefined, 0.02)} />
      </Trail>
      <Head x={TBL.c1} y={TBL.hy} start={-20} color={LEO_T} text="Leo's part" />
      <Head x={TBL.c2} y={TBL.hy} start={at(scene, 0, 0.02)} color={KIM_T} text="Kim's part" />
      <Say x={TX} y={TBL.r1 + 22} start={-20} size={52} color={LEO_T}>Leo</Say>
      <Say x={TX} y={TBL.r2 + 22} start={-20} size={52} color={KIM_T}>Kim</Say>
      <Cell x={TBL.c1} y={TBL.r1} start={-20} color={LEO} text="20 min" />
      <Cell x={TBL.c1} y={TBL.r2} start={-20} color={KIM} text="16 min" />
      <Cell x={TBL.c2} y={TBL.r2} start={cue(scene, 0, 'twenty minutes', 'Kim walked', 0.02)} color={KIM} text="20 min" />
      <Cell x={TBL.c2} y={TBL.r1} start={ansAt} color={OK} text={ans > 0.5 ? '25 min' : ''} ok />
      <Blocks y={400} n={5} each={4} color={KIM} label="Kim's 20 minutes" start={(i) => cue(scene, 0, 'five groups', undefined, 0.02) + i * 6} />
      <Blocks y={590} n={5} each={5} color={LEO} label="Leo's time" start={(i) => cue(scene, 1, 'five groups', 'So he needs', 0.01) + i * 7} total={25} totalAt={ansAt} />
      <Badge x={470} y={775} start={ansAt} text="E: 25" size={0.7} />
      <Chime at={at(scene, 3, REVEAL.chime1)} />
    </Bg>
  );
};
const FXs = (a: number, b: number) => a + (b - a) * TRUE;

// ================================================================= Solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 260;
  const x1 = 1660;
  const fx = x0 + (x1 - x0) * TRUE;
  const y = 250;
  const rows = [
    { y: 450, label: "Leo's speed", tex: '1600 \\div 20 = 80 \\text{ m/min}', a: cue(scene, 1, 'Sixteen hundred over twenty'), col: LEO_T },
    { y: 545, label: "Kim's speed", tex: '1600 \\div 16 = 100 \\text{ m/min}', a: cue(scene, 2, 'Sixteen hundred over sixteen'), col: KIM_T },
    { y: 640, label: "Kim's part", tex: '100 \\times 20 = 2000 \\text{ m}', a: cue(scene, 3, 'one hundred times'), col: KIM_T },
    { y: 735, label: "Leo's time", tex: '2000 \\div 80 = 25 \\text{ min}', a: cue(scene, 4, 'Two thousand over eighty'), col: LEO_T },
  ];
  return (
    <Bg>
      <Confetti x={1600} y={760} start={cue(scene, 5, 'It matches')} seed={5} />
      <Trail x0={x0} x1={x1} y={y} pf={TRUE} flagA={-20} r={30} hideEnds kimSegA={-20} leoSegA={-20}>
        {txt((fx + x1) / 2, y - 62, "Leo's part", 46, LEO_T, 'middle', 1)}
        {txt((x0 + fx) / 2, y - 62, "Kim's part", 46, KIM_T, 'middle', 1)}
        <g opacity={1 - ease(f, cue(scene, 1, 'Say Leo'), 8)}>{txt((fx + x1) / 2, y + 90, '? m', 56, INK, 'middle', ease(f, at(scene, 0, 0.1), 12))}</g>
        {txt((fx + x1) / 2, y + 90, '1600 m', 56, INK, 'middle', ease(f, cue(scene, 1, 'sixteen hundred meters'), 12))}
        {txt((x0 + fx) / 2, y + 90, '2000 m', 56, INK, 'middle', ease(f, cue(scene, 3, 'two thousand', undefined, 0.02), 12))}
      </Trail>
      <Tag x={(fx + x1) / 2} y={y + 112} center start={cue(scene, 0, 'Any length')} color="#2c3d55" size={44}>pick any length</Tag>
      {rows.map((r) => (
        <Say key={r.y} x={150} y={r.y + 16} start={r.a} size={42} color={r.col}>{r.label}</Say>
      ))}
      {rows.map((r) => (
        <Eq key={r.tex} x={500} y={r.y} start={r.a} tex={r.tex} size={62} />
      ))}
      <MarkIcon ok size={70} x={1150} y={740} start={cue(scene, 5, 'It matches')} />
      <Say x={1240} y={743} start={cue(scene, 5, 'It matches')} size={56} color={OK}>matches!</Say>
      <Say x={1150} y={652} start={cue(scene, 5, 'any other length')} size={44} color={C.muted}>any length gives 25</Say>
    </Bg>
  );
};

// ================================================================= Solution 3
const Sol3: SceneComponent = ({ scene }) => {
  const ans = cue(scene, 3, 'is twenty-five');
  return (
    <Bg>
      <Say x={140} y={128} start={at(scene, 0, 0.2)} size={52}>Kim's time to Leo's time: same on both parts</Say>
      <Card x={140} y={215} w={560} start={cue(scene, 1, 'On Leo')} color={LEO} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: LEO_T }}>Leo's part</div>
        <Tex tex={'\\dfrac{16}{20}'} size={64} />
      </Card>
      <Card x={800} y={215} w={560} start={cue(scene, 1, 'On Kim')} color={KIM} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: KIM_T }}>Kim's part</div>
        <Tex tex={'\\dfrac{20}{?}'} size={64} />
      </Card>
      <Say x={730} y={295} start={cue(scene, 2, 'Set them equal')} size={80}>=</Say>
      <Eq x={140} y={560} start={cue(scene, 2, 'sixteen times')} tex={'16 \\times {?} = 20 \\times 20'} size={64} />
      <Tag x={140} y={478} start={cue(scene, 2, 'cross-multiply')} color={VIO} size={44}>cross-multiply</Tag>
      <Eq x={140} y={655} start={cue(scene, 3, 'Twenty times')} tex={'20 \\times 20 = 400'} size={64} />
      <Eq x={140} y={750} start={cue(scene, 3, 'Four hundred over')} tex={'400 \\div 16 = 25'} size={64} />
      <Card x={980} y={545} w={840} start={cue(scene, 4, 'time to meet')} color={VIO} style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.3, textAlign: 'center' }}>
        <div>(time to meet) × (time to meet)</div>
        <div style={{ color: C.muted }}>=</div>
        <div>(Kim's after-time) × (Leo's after-time)</div>
        <div style={{ marginTop: 8 }}><Tex tex={'20 \\times 20 = 16 \\times 25'} size={58} /></div>
      </Card>
      <Tag x={1400} y={468} start={cue(scene, 5, 'timed test')} color="#2c3d55" size={46}>timed test</Tag>
      <span style={{ display: 'none' }}>{ans}</span>
    </Bg>
  );
};

// ================================================================= traps
const Struck: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -8, right: -8, top: '54%', height: 8, borderRadius: 4, background: ERR, transform: `scaleX(${p})`, transformOrigin: 'left' }} />
    </span>
  );
};
const TrapCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; letter: string; value: number; children: React.ReactNode }> = ({ x, y, w = 860, h = 295, start, end, letter, value, children }) => (
  <Card x={x} y={y} w={w} start={start} end={end} color={ERR} style={{ height: h, fontSize: 46, fontWeight: 800, lineHeight: 1.25 }}>
    <div style={{ display: 'inline-block', background: ERR, color: '#fff', borderRadius: 20, padding: '4px 22px', fontSize: 52, fontWeight: 900, marginBottom: 12 }}>
      <span style={{ opacity: 0.8, fontSize: 40, marginRight: 12 }}>{letter}</span>{value}
    </div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const e = at(scene, 6, 0.02);
  return (
    <Bg>
      <TrapCard x={90} y={140} start={at(scene, 0, 0.02)} end={e} letter="A" value={12}>
        <div><Struck start={cue(scene, 0, 'But slower')}>20, 16, 12</Struck> <span style={{ color: C.muted, fontSize: 38 }}>(down by 4)</span></div>
        <div style={{ color: ERR, marginTop: 8 }}>Slower Leo needs more than 20.</div>
      </TrapCard>
      <TrapCard x={970} y={140} start={at(scene, 1, 0.02)} end={e} letter="B" value={16}>
        <svg width={780} height={90} viewBox="0 10 780 90"><Stage2 /></svg>
        <div style={{ color: ERR }}>16 is Kim's time, not Leo's.</div>
      </TrapCard>
      <TrapCard x={90} y={450} start={at(scene, 2, 0.02)} end={e} letter="C" value={20} h={345}>
        <div><Struck start={cue(scene, 3, 'But then')}>same speed: 20</Struck></div>
        <div style={{ color: ERR, marginTop: 8 }}>Then Kim would need 20, not 16.</div>
      </TrapCard>
      <TrapCard x={970} y={450} start={at(scene, 4, 0.02)} end={e} letter="D" value={24} h={345}>
        <div><Tex tex={'20 - 16 = 4'} size={48} /></div>
        <div><Struck start={cue(scene, 4, 'so Leo adds')}><Tex tex={'20 + 4 = 24'} size={48} /></Struck></div>
        <Fade a={at(scene, 5, 0.02)} style={{ position: 'relative', inset: 'auto', opacity: undefined }}>
          <div style={{ color: ERR }}>5 for every 4: 25, not 24.</div>
        </Fade>
      </TrapCard>
      <Card x={260} y={330} w={1400} start={cue(scene, 6, 'habit')} color={VIO} style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.25, textAlign: 'center', padding: '40px 40px' }}>
        When two walkers pass, ask: <span style={{ color: VIO }}>who walks which part next?</span>
      </Card>
    </Bg>
  );
};
const Stage2: React.FC = () => (
  <g>
    <rect x={0} y={0} width={780} height={110} fill="none" />
    <circle cx={50} cy={55} r={28} fill="none" />
    <rect x={20} y={20} width={420} height={72} rx={36} fill="#fff" stroke={KIM} strokeWidth={6} />
    <g transform="translate(0 0)">
      <circle cx={66} cy={60} r={19} fill="#fff" stroke={KIM} strokeWidth={6} />
      <path d="M66 60 L66 47 M66 60 L74 64" stroke={KIM} strokeWidth={5} strokeLinecap="round" fill="none" />
    </g>
    {txt(104, 74, "16 min: Kim's", 44, INK)}
  </g>
);

// ================================================================= variant
const VTrail: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; x0: number; x1: number; y: number; a9: number; a16: number; aQ: number; pq?: number; ends?: boolean }> = ({ x0, x1, y, a9, a16, aQ, pq, ends = true }) => {
  const fx = (x0 + x1) / 2;
  return (
    <Trail x0={x0} x1={x1} y={y} pf={0.5} flagA={-20} r={30} tint="#9cc5b8" hideEnds={!ends}>
      <Chip cx={x0 + 20} cy={y - 262} text="? min" color={VIO} start={aQ} pulseAt={pq} />
      <Chip cx={x1 - 20} cy={y - 262} text="? min" color={VIO} start={aQ} pulseAt={pq} />
      <Arr xa={fx + 40} xb={x1 - 30} y={y - 108} color={KIM} start={a9} />
      <Chip cx={(fx + x1) / 2} cy={y - 170} text="9 min" color={KIM} start={a9} />
      <Arr xa={fx - 40} xb={x0 + 30} y={y - 108} color={LEO} start={a16} />
      <Chip cx={(x0 + fx) / 2} cy={y - 170} text="16 min" color={LEO} start={a16} />
    </Trail>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VTrail scene={scene} x0={260} x1={1660} y={620} aQ={at(scene, 0, 0.3)} a9={cue(scene, 1, 'nine minutes', undefined, 0.02)} a16={cue(scene, 1, 'sixteen minutes', 'Leo reaches', 0.02)} pq={at(scene, 2, 0.1)} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1160} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
      Kim reaches Leo's end 9 minutes after they pass. Leo reaches Kim's end 16 minutes after they pass. How many minutes after starting did they pass each other?
    </Card>
    <VTrail scene={scene} x0={200} x1={1140} y={700} aQ={-20} a9={-20} a16={-20} ends={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const ansAt = at(scene, 3, REVEAL.ans2);
  return (
    <Bg>
      <Confetti x={1560} y={560} start={ansAt} seed={9} />
      <VTrail scene={scene} x0={260} x1={1660} y={460} aQ={-20} a9={-20} a16={-20} />
      <Eq x={300} y={580} start={at(scene, 0, 0.3)} tex={'(\\text{time to meet}) \\times (\\text{time to meet}) = 9 \\times 16'} size={58} />
      <Eq x={300} y={670} start={cue(scene, 1, 'Nine times sixteen')} tex={'9 \\times 16 = 144'} size={64} />
      <Eq x={800} y={670} start={cue(scene, 1, 'Which number')} tex={'{?} \\times {?} = 144'} size={64} />
      <Eq x={300} y={780} start={ansAt} tex={'? = 12'} size={72} color={OK} />
      <Stage><Chip cx={960} cy={290} text="12 min" color={OK} start={ansAt} textColor={OK} /></Stage>
      <Eq x={800} y={780} start={cue(scene, 4, 'Check')} tex={'12 \\times 12 = 144'} size={64} />
      <Badge x={1610} y={790} start={ansAt} text="12" />
      <Chime at={at(scene, 3, REVEAL.chime2)} />
    </Bg>
  );
};

// ================================================================= recap
const BlockRow: React.FC<{ x: number; y: number; n: number; each: number; color: string; start: number }> = ({ x, y, n, each, color, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x + i * (each + 6)} y={y} width={each} height={52} rx={10} fill={color} />
      ))}
    </g>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const e1 = at(scene, 1, 0);
  const t2 = at(scene, 1, 0.05);
  return (
    <Bg>
      <Fade a={-10} b={e1}>
        <Trail x0={T0} x1={T1} y={TY} pf={TRUE} flagA={-20} r={34} kimX={T1 - 140} leoX={T0 + 140} kimSegA={-20} leoSegA={-20}>
          {ARCS(at(scene, 0, 0.3))}
        </Trail>
      </Fade>
      <Fade a={t2}>
        <Stage>
          <rect x={260} y={150} width={1400} height={300} rx={32} fill={C.card} stroke={C.line} strokeWidth={4} />
          {txt(560, 215, "Leo's part", 46, LEO_T, 'middle')}
          {txt(1260, 215, "Kim's part", 46, KIM_T, 'middle')}
          {txt(300, 305, 'Leo', 46, LEO_T)}
          {txt(300, 385, 'Kim', 46, KIM_T)}
          <BlockRow x={420} y={262} n={5} each={42} color={LEO} start={t2} />
          <BlockRow x={420} y={342} n={4} each={42} color={KIM} start={t2} />
          <BlockRow x={1070} y={262} n={5} each={54} color={LEO} start={at(scene, 1, 0.35)} />
          <BlockRow x={1070} y={342} n={4} each={54} color={KIM} start={at(scene, 1, 0.35)} />
        </Stage>
      </Fade>
      <Card x={160} y={500} w={1600} start={at(scene, 2, 0.05)} color={VIO} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '16px 30px' }}>
        <div>Start together, opposite ends, steady speeds:</div>
        <div style={{ color: VIO }}>(time to meet) × (time to meet)</div>
        <div>= (after-pass time) × (after-pass time)</div>
      </Card>
      <SignOff start={at(scene, 4, 0.1)} text="Lace up and try it again!" />
    </Bg>
  );
};

// ================================================================= wiring
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-parts': Sol1Parts,
  'sol1-compare': Sol1Compare,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ================================================================= thumbnail: off-scale trail, stopwatch chips, no answer
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">When Does</span>, <span key="b"><span style={{ color: LEO_T }}>Leo</span> Arrive?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <line x1={50} y1={360} x2={630} y2={360} stroke="#cdb68c" strokeWidth={40} strokeLinecap="round" />
      <line x1={58} y1={360} x2={622} y2={360} stroke="#f3ead6" strokeWidth={6} strokeDasharray="22 18" />
      <line x1={352} y1={344} x2={352} y2={290} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <polygon points="356,290 410,308 356,326" fill={ERR} />
      <circle cx={352} cy={360} r={0} />
      <Walker x={310} y={360} r={40} color={KIM} letter="K" />
      <Walker x={394} y={360} r={40} color={LEO} letter="L" />
      <g>
        <rect x={212} y={60} width={280} height={86} rx={43} fill="#fff" stroke={VIO} strokeWidth={7} />
        <circle cx={262} cy={103} r={22} fill="#fff" stroke={VIO} strokeWidth={7} />
        <path d="M262 103 L262 89 M262 103 L270 107" stroke={VIO} strokeWidth={6} strokeLinecap="round" fill="none" />
        {txt(300, 122, '20 min', 52, INK)}
      </g>
      <line x1={400} y1={282} x2={610} y2={282} stroke={KIM} strokeWidth={14} strokeLinecap="round" />
      <polygon points="634,282 596,260 596,304" fill={KIM} />
      <g>
        <rect x={440} y={176} width={200} height={72} rx={36} fill="#fff" stroke={KIM} strokeWidth={7} />
        {txt(540, 228, '16 min', 46, INK, 'middle')}
      </g>
      <line x1={310} y1={440} x2={90} y2={440} stroke={LEO} strokeWidth={14} strokeLinecap="round" />
      <polygon points="62,440 100,418 100,462" fill={LEO} />
      <rect x={70} y={470} width={250} height={100} rx={50} fill={LEO} />
      {txt(195, 545, '? min', 72, '#fff', 'middle')}
    </svg>
  </ThumbFrame>
);
