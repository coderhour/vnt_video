import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { ANN, ANN_T, Arr, BO, BO_T, Chip, Fade, House, INK, Road, Stopwatch, Swap, Walker, lin, lineEnd, pulse, txt, wf } from './figs';
import { Badge, Card, Chime, ChoiceRow, ERR, Eq, MarkIcon, OK, Say, SLUG, Tag, TICK, VIO } from './parts';

export { SLUG };

const CH = [80, 120, 160, 180, 240];
const OFF = 0.52; // off-scale meeting point (before the pause)
const TRUE = 0.6; // true scale: Ann's part : Bo's part = 3 : 2
const PROMPT: React.CSSProperties = { fontSize: 48, fontWeight: 600, lineHeight: 1.25, padding: '16px 34px' };

/** Question card; the four marks light up at the given frames. */
const Prompt: React.FC<{ road?: number; speed?: number; meet?: number; after?: number; ask?: number }> = ({ road = 1e9, speed = 1e9, meet = 1e9, after = 1e9, ask = 1e9 }) => (
  <Card x={120} y={126} w={1680} start={0} style={PROMPT}>
    Ann and Bo start at the same time from towns P and Q and walk toward each other on the <Mark on={road}>same road</Mark>, each at a <Mark on={speed}>steady speed</Mark>. They meet after{' '}
    <Mark on={meet}>2{'\u00a0'}hours</Mark>. Ann reaches Q <Mark on={after}>80 minutes</Mark> after they meet. <Mark on={ask}>How many minutes after they meet does Bo reach P?</Mark>
  </Card>
);

/** Figure for the question / pause scenes (off scale, no distances). */
const QRoad: React.FC<{ x0: number; x1: number; y: number; aMeet: number; aAnn: number; aQ: number; pq?: number; swapAt?: number; pm?: number; townPulse?: number }> = ({ x0, x1, y, aMeet, aAnn, aQ, pq, swapAt = 1e9, pm, townPulse }) => {
  const f = useCurrentFrame();
  const fx = x0 + (x1 - x0) * OFF;
  return (
    <Road x0={x0} x1={x1} y={y} pf={OFF} flagA={aMeet - 6} r={28} townPulse={townPulse}>
      <Chip cx={fx} cy={y - 170} text="2 hours" w={300} color={VIO} start={aMeet} end={swapAt} pulseAt={pm} />
      <Chip cx={fx} cy={y - 170} text="120 min" color={VIO} start={swapAt} pulseAt={pm} />
      <Arr xa={fx + 40} xb={x1 - 30} y={y - 108} color={ANN} start={aAnn} />
      <Chip cx={(fx + x1) / 2 + 20} cy={y - 170} text="80 min" color={ANN} start={aAnn} pulseAt={f >= swapAt ? pm : undefined} />
      <Arr xa={fx - 40} xb={x0 + 30} y={y - 108} color={BO} start={aQ} />
      <Chip cx={(x0 + fx) / 2} cy={y - 170} text="? min" color={BO} start={aQ} pulseAt={pq} />
    </Road>
  );
};

/** Countdown, shrunk so it clears the card and the Q house. */
const Timer: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.82)', transformOrigin: '1700px 640px' }}>
    <Countdown scene={scene} seconds={5} x={1700} y={640} tick={TICK} />
  </div>
);

// ================================================================= intro .. try1
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = lin(f, 0, scene.frames, 0, 460);
  const x0 = 260;
  const x1 = 1660;
  const y = 600;
  const q = wf(scene, 0, 'watch');
  return (
    <AbsoluteFill>
      <Road x0={x0} x1={x1} y={y} annX={x0 + k} boX={x1 - k} r={34}>
        <Chip cx={x0 + k} cy={y - 100} text="?" w={150} color={ANN} start={-10} pulseAt={q} />
        <Chip cx={x1 - k} cy={y - 100} text="?" w={150} color={BO} start={-10} pulseAt={q} />
      </Road>
    </AbsoluteFill>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Prompt road={wf(scene, 2, 'same road')} speed={wf(scene, 2, 'steady speed')} meet={wf(scene, 3, 'two hours')} after={wf(scene, 3, 'eighty')} ask={wf(scene, 4, 'how many')} />
    <ChoiceRow x={430} y={420} items={CH} size={48} start={() => 4}
      pulse={(i) => [wf(scene, 5, 'eighty'), wf(scene, 5, 'one hundred twenty'), wf(scene, 5, 'one hundred sixty'), wf(scene, 5, 'one hundred eighty'), wf(scene, 5, 'two hundred forty')][i]} />
    <QRoad x0={260} x1={1660} y={750} townPulse={wf(scene, 1, 'town')} aMeet={wf(scene, 3, 'two hours')} aAnn={wf(scene, 3, 'eighty')} aQ={wf(scene, 4, 'how many')} pq={wf(scene, 4, 'bo')} />
  </AbsoluteFill>
);

const Asked: SceneComponent = ({ scene }) => {
  const sw = wf(scene, 0, 'one hundred twenty');
  return (
    <AbsoluteFill>
      <Prompt meet={wf(scene, 0, 'two hours')} after={wf(scene, 1, 'eighty')} ask={wf(scene, 1, 'we want')} />
      <ChoiceRow x={120} y={420} items={CH} size={48} start={() => -20} />
      <Tag x={1370} y={432} start={sw} color={VIO} size={48}>2 hours = 120 min</Tag>
      <QRoad x0={260} x1={1660} y={750} aMeet={-20} aAnn={-20} aQ={-20} swapAt={sw} pm={wf(scene, 1, 'one hundred twenty')} pq={wf(scene, 1, "bo's")} />
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Prompt />
    <ChoiceRow x={120} y={420} items={CH} size={48} start={() => -20} />
    <QRoad x0={190} x1={1390} y={750} aMeet={-20} aAnn={-20} aQ={-20} />
    <Timer scene={scene} />
  </AbsoluteFill>
);

// ================================================================= Solution 1
const T0 = 260;
const T1 = 1660;
const TY = 560;
const FX = T0 + (T1 - T0) * TRUE; // 1100

const ARCS = (a: number) => (
  <>
    <Swap xa={680} xb={1430} ya={TY - 135} h={140} color={ANN} start={a} />
    <Swap xa={1330} xb={780} ya={TY - 135} h={65} color={BO} start={a + 22} />
  </>
);

const Sol1Parts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const meet = wf(scene, 1, 'meet');
  const slide = lin(f, meet, meet + 15, OFF, TRUE);
  const w3 = lin(f, wf(scene, 2, 'first'), at(scene, 2, 0.98), 0, 1);
  const sw = wf(scene, 3, 'swap');
  const after = wf(scene, 3, 'ann now');
  const w4 = lin(f, after, scene.lines[3].from + scene.lines[3].frames, 0, 1);
  const moved = f >= after;
  const ax = moved ? FX - 40 + (T1 - FX + 40) * w4 : T0 + (FX - 40 - T0) * w3;
  const bx = moved ? FX + 40 - (FX + 40 - T0) * w4 : T1 - (T1 - FX - 40) * w3;
  return (
    <AbsoluteFill>
      <Road x0={T0} x1={T1} y={TY} pf={slide} flagA={-20} annX={ax} boX={bx} r={34} annSegA={wf(scene, 1, "ann's part")} boSegA={wf(scene, 1, "bo's part")} partsA={wf(scene, 1, "ann's part")}>
        <Chip cx={(T0 + FX) / 2} cy={TY + 165} text="120 min" color={VIO} start={wf(scene, 2, 'one hundred twenty')} end={after} />
        <Chip cx={(FX + T1) / 2} cy={TY + 165} text="120 min" color={VIO} start={wf(scene, 2, 'one hundred twenty')} end={after} />
        {ARCS(sw)}
      </Road>
    </AbsoluteFill>
  );
};

/** Two-column table (Bo's part | Ann's part), rows Ann and Bo. */
const TX = 120;
const CW = 330;
const RH = 104;
const TBL = { c1: TX + 190, c2: TX + 190 + CW + 40, hy: 376, r1: 470, r2: 590 };
const Cell: React.FC<{ x: number; y: number; start: number; color: string; text: string; ok?: boolean }> = ({ x, y, start, color, text, ok }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: RH, boxSizing: 'border-box', background: ok ? OK : C.card, color: ok ? '#fff' : INK, borderRadius: 22, border: `6px solid ${ok ? OK : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {text}
    </div>
  );
};
const Head: React.FC<{ x: number; start: number; color: string; text: string }> = ({ x, start, color, text }) => (
  <Tag x={x + CW / 2} y={TBL.hy} center start={start} color={color} size={48}>{text}</Tag>
);
const RowNames = () => (
  <>
    <Say x={TX} y={TBL.r1 + 16} start={-20} size={56} color={ANN_T}>Ann</Say>
    <Say x={TX} y={TBL.r2 + 16} start={-20} size={56} color={BO_T}>Bo</Say>
  </>
);

const BX = 1060;
const Block: React.FC<{ x: number; y: number; w: number; color: string; start: number; label: string }> = ({ x, y, w, color, start, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y + 6, width: w, height: 92, borderRadius: 16, background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>
      {label}
    </div>
  );
};

const Sol1Compare: SceneComponent = ({ scene }) => {
  const g2 = wf(scene, 2, 'two groups');
  const g3 = wf(scene, 2, 'three groups');
  return (
    <AbsoluteFill>
      <Road x0={300} x1={1620} y={240} pf={TRUE} flagA={-20} r={26} boSegA={wf(scene, 0, "bo's part")} partsA={-10} />
      <Head x={TBL.c1} start={wf(scene, 0, "bo's part")} color={BO_T} text="Bo's part" />
      <RowNames />
      <Cell x={TBL.c1} y={TBL.r2} start={wf(scene, 0, 'one hundred twenty')} color={BO} text="120 min" />
      <Cell x={TBL.c1} y={TBL.r1} start={wf(scene, 0, 'eighty')} color={ANN} text="80 min" />
      <Tag x={TBL.c2} y={TBL.r1 + 16} end={g2 - 10} start={wf(scene, 1, 'faster')} color={ANN_T} size={48}>Ann is faster</Tag>
      {[0, 1].map((i) => <Block key={i} x={BX + i * 176} y={TBL.r1} w={164} color={ANN} start={g2 + i * 8} label="40" />)}
      {[0, 1, 2].map((i) => <Block key={i} x={BX + i * 176} y={TBL.r2} w={164} color={BO} start={g3 + i * 8} label="40" />)}
      <Say x={BX + 2 * 176 + 10} y={TBL.r1 + 14} start={g2 + 14} size={56} color={ANN_T}>= 80</Say>
      <Say x={BX + 3 * 176 + 10} y={TBL.r2 + 14} start={g3 + 20} size={56} color={BO_T}>= 120</Say>
      <Card x={520} y={735} w={880} start={wf(scene, 3, 'two minutes')} color={VIO} style={{ textAlign: 'center', fontSize: 60, fontWeight: 900, padding: '8px 20px' }}>
        <span style={{ color: ANN_T }}>Ann 2 min</span>
        <span style={{ color: C.muted }}> ↔ </span>
        <span style={{ color: BO_T, opacity: 1 }}>Bo 3 min</span>
      </Card>
    </AbsoluteFill>
  );
};

/** "n | n | n | ... × 60" */
const Groups: React.FC<{ y: number; n: number; color: string; start: number; times: number }> = ({ y, n, color, start, times }) => (
  <>
    {[0, 1, 2].map((i) => <Block key={i} x={BX + i * 130} y={y} w={116} color={color} start={start + i * 8} label={String(n)} />)}
    <Say x={BX + 400} y={y + 14} start={start + 24} size={56} color={color}>…</Say>
    <Say x={BX + 490} y={y + 14} start={times} size={60}>× 60</Say>
  </>
);

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ansAt = wf(scene, 3, 'one hundred eighty');
  const q = wf(scene, 2, 'the answer');
  const gt = wf(scene, 4, 'more than');
  return (
    <AbsoluteFill>
      <Confetti x={900} y={760} start={ansAt} seed={11} />
      <Road x0={300} x1={1620} y={290} pf={TRUE} flagA={-20} r={26} annSegA={-30} boSegA={-30}>
        <Arr xa={300 + 1320 * TRUE - 40} xb={330} y={222} color={BO} start={wf(scene, 4, 'slower')} />
        <Chip cx={480} cy={165} text="180 min" color={BO} start={wf(scene, 4, 'slower')} />
        {txt(690, 188, '>', 72, C.muted, 'middle', ease(f, gt, 10))}
        <Chip cx={900} cy={165} text="120 min" color={VIO} start={gt} />
      </Road>
      <Head x={TBL.c1} start={-20} color={BO_T} text="Bo's part" />
      <Head x={TBL.c2} start={wf(scene, 0, "ann's part")} color={ANN_T} text="Ann's part" />
      <RowNames />
      <Cell x={TBL.c1} y={TBL.r1} start={-20} color={ANN} text="80 min" />
      <Cell x={TBL.c1} y={TBL.r2} start={-20} color={BO} text="120 min" />
      <Cell x={TBL.c2} y={TBL.r1} start={wf(scene, 0, 'one hundred twenty')} color={ANN} text="120 min" />
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${TBL.c2 + CW / 2}px ${TBL.r2 + RH / 2}px`, transform: `scale(${1 + 0.1 * pulse(f, q)})` }}>
        <Cell x={TBL.c2} y={TBL.r2} start={q} color={BO} text="?" />
      </div>
      <Cell x={TBL.c2} y={TBL.r2} start={ansAt} color={OK} text="180 min" ok />
      <Groups y={TBL.r1} n={2} color={ANN} start={wf(scene, 0, 'two minutes') - 30} times={wf(scene, 0, 'sixty')} />
      <Groups y={TBL.r2} n={3} color={BO} start={wf(scene, 1, 'three minutes')} times={wf(scene, 1, 'sixty')} />
      <Eq x={1060} y={730} start={ansAt} tex={'60 \\times 3 = 180'} size={72} color={OK} />
      <Badge x={560} y={770} start={ansAt} text="D: 180" size={0.62} />
      <Chime at={lineEnd(scene, 3)} />
    </AbsoluteFill>
  );
};

// ================================================================= Solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const ans = wf(scene, 3, 'one hundred eighty');
  return (
    <AbsoluteFill>
      <Confetti x={1500} y={600} start={ans} seed={5} />
      <Say x={140} y={128} start={at(scene, 0, 0.1)} size={56}>Ann's time ÷ Bo's time: same on both parts</Say>
      <Card x={140} y={215} w={560} start={wf(scene, 1, "bo's part")} color={BO} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: BO_T }}>Bo's part</div>
        <Tex tex={'\\dfrac{80}{120}'} size={64} />
      </Card>
      <Card x={800} y={215} w={560} start={wf(scene, 1, "ann's part")} color={ANN} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: ANN_T }}>Ann's part</div>
        <Tex tex={'\\dfrac{120}{?}'} size={64} />
      </Card>
      <Say x={728} y={295} start={wf(scene, 2, 'equal')} size={80}>=</Say>
      <Tag x={140} y={502} start={wf(scene, 2, 'cross')} color={VIO} size={48}>cross-multiply</Tag>
      <Eq x={140} y={580} start={wf(scene, 2, 'eighty')} tex={'80 \\times {?} = 120 \\times 120'} size={64} />
      <Eq x={140} y={668} start={wf(scene, 3, 'fourteen')} tex={'120 \\times 120 = 14400'} size={64} />
      <Eq x={140} y={756} start={wf(scene, 3, 'divide')} tex={'14400 \\div 80'} size={64} />
      <Eq x={535} y={756} start={ans} tex={'= 180'} size={64} color={OK} />
      <MarkIcon ok size={70} x={750} y={762} start={wf(scene, 3, 'matches')} />
      <Card x={890} y={506} w={950} start={wf(scene, 4, 'time to meet')} color={VIO} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.28, textAlign: 'center', padding: '16px 12px' }}>
        <div>(time to meet) × (time to meet)</div>
        <div style={{ color: C.muted }}>=</div>
        <div>(Ann's after-time) × (Bo's after-time)</div>
        <div style={{ marginTop: 8 }}><Tex tex={'120 \\times 120 = 80 \\times 180'} size={58} /></div>
      </Card>
      <Tag x={1440} y={290} start={wf(scene, 5, 'timed test')} color="#2c3d55" size={48}>timed test</Tag>
    </AbsoluteFill>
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
const In: React.FC<{ start: number; color?: string; children: React.ReactNode }> = ({ start, color, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, start, 12), color, marginTop: 6 }}>{children}</div>;
};
const TrapCard: React.FC<{ x: number; y: number; h: number; start: number; end: number; letter: string; value: number; children: React.ReactNode }> = ({ x, y, h, start, end, letter, value, children }) => (
  <Card x={x} y={y} w={860} start={start} end={end} color={ERR} style={{ height: h, fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
    <div style={{ display: 'inline-block', background: ERR, color: '#fff', borderRadius: 20, padding: '2px 22px', fontSize: 52, fontWeight: 900, marginBottom: 8 }}>
      <span style={{ opacity: 0.8, fontSize: 48, marginRight: 12 }}>{letter}</span>{value}
    </div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const e = scene.lines[6].from;
  return (
    <AbsoluteFill>
      <TrapCard x={90} y={140} h={255} start={wf(scene, 0, 'choice')} end={e} letter="A" value={80}>
        <In start={wf(scene, 0, "ann's time")}>
          <svg width={60} height={56} viewBox="0 0 60 56" style={{ verticalAlign: 'middle', marginRight: 10 }}><Stopwatch cx={30} cy={32} r={20} color={ANN} /></svg>
          That's <span style={{ color: ANN_T }}>Ann's</span> time.
        </In>
        <In start={wf(scene, 0, "bo's")} color={ERR}>The question asks for Bo's.</In>
      </TrapCard>
      <TrapCard x={970} y={140} h={255} start={wf(scene, 1, 'choice')} end={e} letter="B" value={120}>
        <In start={wf(scene, 1, 'how long')}>Time before they met.</In>
        <In start={wf(scene, 1, 'next part')} color={ERR}>Bo's next part is longer.</In>
      </TrapCard>
      <TrapCard x={90} y={415} h={425} start={wf(scene, 2, 'choice')} end={e} letter="C" value={160}>
        <In start={wf(scene, 2, 'adding')}><Tex tex={'120 - 80 = 40'} size={56} /></In>
        <In start={wf(scene, 2, 'adds forty')}><Tex tex={'120 + 40 = 160'} size={56} /></In>
        <In start={wf(scene, 2, 'adds forty')}><Struck start={wf(scene, 3, 'not by')}>Bo adds 40, too</Struck></In>
        <In start={wf(scene, 3, 'three for')} color={ERR}>3 for every 2 → 180</In>
      </TrapCard>
      <TrapCard x={970} y={415} h={425} start={wf(scene, 4, 'choice')} end={e} letter="E" value={240}>
        <In start={wf(scene, 4, 'if')}><Struck start={wf(scene, 5, 'but')}>Ann twice as fast</Struck></In>
        <In start={wf(scene, 4, 'twice')}><Tex tex={'2 \\times 120 = 240'} size={56} /></In>
        <In start={wf(scene, 5, 'sixty')} color={ERR}>Then Ann would need<br /><Tex tex={'120 \\div 2 = 60'} size={56} color={ERR} />, not 80.</In>
      </TrapCard>
      <Card x={260} y={330} w={1400} start={wf(scene, 6, 'habit')} color={VIO} style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.25, textAlign: 'center', padding: '40px 40px' }}>
        When two walkers pass, ask: <span style={{ color: VIO }}>who walks which part next?</span>
      </Card>
    </AbsoluteFill>
  );
};

// ================================================================= variant
const VRoad: React.FC<{ x0: number; x1: number; y: number; aAnn: number; aBo: number; aQ: number; pq?: number; known?: number }> = ({ x0, x1, y, aAnn, aBo, aQ, pq, known = 1e9 }) => {
  const fx = (x0 + x1) / 2;
  return (
    <Road x0={x0} x1={x1} y={y} pf={0.5} flagA={-20} r={30} tint="#b4a9e0">
      <Chip cx={fx} cy={y - 170} text="? min" color={VIO} start={aQ} end={known} pulseAt={pq} />
      <Chip cx={fx} cy={y - 170} text="60 min" color={OK} textColor={OK} start={known} />
      <Arr xa={fx + 40} xb={x1 - 30} y={y - 108} color={ANN} start={aAnn} />
      <Chip cx={(fx + x1) / 2} cy={y - 170} text="36 min" color={ANN} start={aAnn} />
      <Arr xa={fx - 40} xb={x0 + 30} y={y - 108} color={BO} start={aBo} />
      <Chip cx={(x0 + fx) / 2} cy={y - 170} text="100 min" color={BO} start={aBo} />
    </Road>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VRoad x0={260} x1={1660} y={620} aQ={wf(scene, 0, 'when')} aAnn={wf(scene, 1, 'thirty')} aBo={wf(scene, 1, 'one hundred')} pq={wf(scene, 2, 'how many')} />
  </AbsoluteFill>
);

const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={120} y={126} w={1680} start={0} style={PROMPT}>
      Ann and Bo start at the same time from P and Q and walk toward each other, each at a steady speed. Ann reaches Q 36 minutes after they meet. Bo reaches P 100 minutes after they meet. How many minutes after starting did they meet?
    </Card>
    <VRoad x0={190} x1={1390} y={700} aQ={-20} aAnn={-20} aBo={-20} />
    <Timer scene={scene} />
  </AbsoluteFill>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ansAt = wf(scene, 3, 'sixty');
  const q = scene.lines[2].from;
  return (
    <AbsoluteFill>
      <Confetti x={1560} y={560} start={ansAt} seed={9} />
      <VRoad x0={260} x1={1660} y={420} aQ={-20} aAnn={-20} aBo={-20} known={ansAt} pq={q} />
      <Eq x={160} y={540} start={wf(scene, 0, 'time')} tex={'(\\text{time to meet}) \\times (\\text{time to meet}) = 36 \\times 100'} size={58} />
      <Eq x={160} y={640} start={wf(scene, 1, 'three thousand')} tex={'36 \\times 100 = 3600'} size={64} />
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '1150px 680px', transform: `scale(${1 + 0.08 * pulse(f, q)})` }}>
        <Eq x={900} y={640} start={wf(scene, 1, 'which')} tex={'{?} \\times {?} = 3600'} size={64} />
      </div>
      <Eq x={160} y={750} start={ansAt} tex={'? = 60'} size={72} color={OK} />
      <Eq x={900} y={758} start={wf(scene, 4, 'check')} tex={'60 \\times 60 = 3600'} size={64} />
      <MarkIcon ok size={70} x={1500} y={764} start={wf(scene, 4, 'works')} />
      <Chime at={lineEnd(scene, 3)} />
    </AbsoluteFill>
  );
};

// ================================================================= recap
const BlockRow: React.FC<{ x: number; y: number; n: number; each: number; color: string; start: number }> = ({ x, y, n, each, color, start }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start, 12)}>
      {Array.from({ length: n }, (_, i) => <rect key={i} x={x + i * (each + 6)} y={y} width={each} height={52} rx={10} fill={color} />)}
    </g>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const t2 = scene.lines[1].from;
  const card = scene.lines[2].from;
  return (
    <AbsoluteFill>
      <Fade a={-10} b={t2}>
        <Road x0={T0} x1={T1} y={TY} pf={TRUE} flagA={-20} r={34} annX={T1 - 140} boX={T0 + 140} annSegA={-20} boSegA={-20}>
          {ARCS(wf(scene, 0, 'after'))}
        </Road>
      </Fade>
      <Fade a={t2 + 8}>
        <Stage>
          <rect x={260} y={145} width={1400} height={300} rx={32} fill={C.card} stroke={C.line} strokeWidth={4} />
          {txt(640, 215, "Bo's part", 48, BO_T, 'middle')}
          {txt(1300, 215, "Ann's part", 48, ANN_T, 'middle')}
          {txt(300, 310, 'Ann', 48, ANN_T)}
          {txt(300, 390, 'Bo', 48, BO_T)}
          <BlockRow x={480} y={266} n={2} each={90} color={ANN} start={t2 + 8} />
          <BlockRow x={480} y={346} n={3} each={90} color={BO} start={t2 + 8} />
          <BlockRow x={1070} y={266} n={2} each={135} color={ANN} start={wf(scene, 1, 'other part') - 20} />
          <BlockRow x={1070} y={346} n={3} each={135} color={BO} start={wf(scene, 1, 'other part') - 20} />
        </Stage>
      </Fade>
      <Card x={160} y={500} w={1600} start={card} color={VIO} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.35, textAlign: 'center', padding: '16px 30px', minHeight: 250 }}>
        <div>Start together, opposite ends, steady speeds:</div>
        <In start={wf(scene, 2, 'speeds')}>
          <div style={{ color: VIO }}>(time to meet) × (time to meet)</div>
          <div>= (after-pass time) × (after-pass time)</div>
        </In>
      </Card>
      <SignOff start={wf(scene, 4, 'think')} text="Think of the swap!" />
    </AbsoluteFill>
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
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ================================================================= thumbnail: off-scale road, no answer
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">They Meet.</span>, <span key="b" style={{ color: VIO }}>Then What?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <line x1={130} y1={360} x2={550} y2={360} stroke="#9aa3b2" strokeWidth={40} strokeLinecap="round" />
      <line x1={138} y1={360} x2={542} y2={360} stroke="#fff" strokeWidth={6} strokeDasharray="22 18" />
      <House x={62} y={360} letter="P" />
      <House x={618} y={360} letter="Q" />
      <line x1={348} y1={344} x2={348} y2={274} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <polygon points="352,274 404,292 352,310" fill={ERR} />
      <Walker x={300} y={360} r={38} color={ANN} name="Ann" />
      <Walker x={396} y={360} r={38} color={BO} name="Bo" />
      <Chip cx={340} cy={80} text="2 hours" color={VIO} start={-20} />
      <line x1={392} y1={240} x2={560} y2={240} stroke={ANN} strokeWidth={14} strokeLinecap="round" />
      <polygon points="584,240 546,218 546,262" fill={ANN} />
      <Chip cx={530} cy={170} text="80 min" color={ANN} start={-20} />
      <line x1={300} y1={490} x2={90} y2={490} stroke={BO} strokeWidth={14} strokeLinecap="round" />
      <polygon points="62,490 100,468 100,512" fill={BO} />
      <rect x={90} y={515} width={260} height={84} rx={42} fill={BO} />
      {txt(220, 579, '? min', 68, '#fff', 'middle')}
    </svg>
  </ThumbFrame>
);
