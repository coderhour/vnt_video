import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark } from '../../lib/ui';
import { AMB, G_MAIN, G_SMALL, G_VAR, G_VSMALL, type Geo, LC, LoopArrow, MAIN, MAIN_ROADS, RoadMap, Ride, VAR_ROADS, gMini, pt } from './map';
import { Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, GRN, Lock, MarkIcon, Say, Strike, TICK, Tag, VIO, range } from './parts';

export { SLUG } from './parts';

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};

const CH = ['1', '5', '7', '9', '13'];
const X0 = 1000; // left edge of the right-hand panel
const BLU = C.blue;
const TOPL: [string, string, string] = ['C', 'P', 'Q'];
const BOTL: [string, string, string] = ['C', 'R', 'S'];
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 12));

// ---------- shared pieces ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, size, m1, m2, m3 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      <M on={m1}>Mia rides her bike from town A to town B along the roads on this map.</M>{' '}
      <M on={m2}>She may pass through a town more than once, but she never rides the same road twice.</M>{' '}
      <M on={m3}>How many different rides are possible?</M>
    </Card>
  );
};

/** A small copy of the whole map (no town names) with chosen loops lit and optional direction arrows. */
const Mini: React.FC<{ x: number; y: number; k?: number; lit?: Record<string, number>; dim?: Record<string, number>; arrows?: { loop: [string, string, string]; cw: boolean; c: string }[]; o?: number; ab?: boolean }> = ({
  x, y, k = 0.3, lit = {}, dim = {}, arrows = [], o = 1, ab,
}) => {
  if (o < 0.01) return null;
  const g = gMini(x, y, k);
  return (
    <>
      <RoadMap g={g} lit={lit} dim={dim} labels={false} o={o} hl={ab ? { AC: { c: BLU, o: 1, w: 1.5 }, CB: { c: BLU, o: 1, w: 1.5 } } : {}} />
      {arrows.map((a, i) => (
        <LoopArrow key={i} g={g} loop={a.loop} cw={a.cw} color={a.c} o={o} r={9} head={2.4} sw={3.5} />
      ))}
    </>
  );
};

const Opt: React.FC<{ x: number; y: number; start: number; sel?: number; color: string; children: React.ReactNode }> = ({ x, y, start, sel = 0, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10), background: sel > 0.5 ? color : C.card, color: sel > 0.5 ? '#fff' : C.ink, border: `5px solid ${sel > 0.5 ? color : C.line}`, borderRadius: 22, padding: '6px 24px', fontSize: 42, fontWeight: 800, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Fadeout: React.FC<{ end: number; children: React.ReactNode }> = ({ end, children }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end, 10);
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (x: number) => at(scene, 0, x);
  const p = 0.5 + 0.5 * Math.sin(f / 9);
  const lit = { t: 0.35 + 0.5 * p, b: 0.35 + 0.5 * (1 - p) };
  return (
    <Bg>
      <RoadMap g={G_MAIN} lit={lit} />
      <Tag x={1415} y={640} center start={t(0.5)} size={56}>never the same road twice</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rAB = pulse(f, wt(scene, 0, 'town A'), wt(scene, 0, 'along'));
  const rC = pulse(f, wt(scene, 1, 'a town more than once'), wt(scene, 1, 'but she never'));
  return (
    <Bg>
      <RoadMap g={G_MAIN} lit={{ t: 0.45, b: 0.45 }} ringed={{ A: rAB, B: rAB, C: rC }} />
      <QCard x={980} y={150} w={880} size={40} m1={at(scene, 0, 0.1)} m2={wt(scene, 1, 'She may pass')} m3={at(scene, 2, 0.05)} />
      <ChoiceRow x={980} y={610} items={CH} size={42} start={() => 4} pulse={(i) => wt(scene, 2, 'Here are the choices') + 8 * i} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const hl = { AC: { c: BLU, o: ease(f, at(scene, 0, 0.1), 10), w: 1.9 }, CB: { c: BLU, o: ease(f, wt(scene, 0, 'The only road into B'), 10), w: 1.9 } };
  return (
    <Bg>
      <RoadMap g={G_MAIN} lit={{ t: 0.3, b: 0.3 }} hl={hl} ringed={{ C: ease(f, l2 + 6, 12) }} />
      <Ride g={G_MAIN} path={['A', 'C', 'B']} t0={at(scene, 1, 0.1)} step={26} color={() => BLU} end={l2} />
      <Tag x={80} y={385} start={at(scene, 0, 0.1)} end={l1} color={BLU} size={34}>only road out of A</Tag>
      <Tag x={545} y={385} start={wt(scene, 0, 'The only road into B')} end={l1} color={BLU} size={34}>only road into B</Tag>
      <Tag x={545} y={385} start={wt(scene, 1, 'Leaving')} end={l2} color={ERR} size={34}>leaving reuses it</Tag>
      <Lock x={628} y={505} start={wt(scene, 1, 'Leaving')} end={l2} />
      <Say x={X0} y={300} start={l2 + 4} size={62} weight={900}>What can she do at C?</Say>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={100} y={140} w={1100} size={38} />
    <ChoiceRow x={100} y={395} items={CH} size={44} start={() => -5} />
    <RoadMap g={{ ...G_SMALL, k: 1.2, oy: 490 }} lit={{ t: 0.4, b: 0.4 }} />
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-loops ----------
const Loops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = [0, 1, 2, 3, 4].map((i) => at(scene, i, 0));
  const lit = { t: ease(f, at(scene, 0, 0.35), 12) };
  const flash = pulse(f, wt(scene, 1, 'No.'), wt(scene, 1, "That's the same"));
  const GL = (cx: number): Geo => ({ towns: MAIN, ox: cx - 200 * 1.6, oy: 215, k: 1.6 });
  const g1 = GL(1170), g2 = GL(1600);
  const m3 = ease(f, l[3] + 4, 12) * (1 - ease(f, l[4], 10));
  const used = { CP: ease(f, l[4], 14), PQ: ease(f, l[4], 14), QC: ease(f, l[4], 14) };
  return (
    <Bg>
      <RoadMap g={G_MAIN} lit={lit} hl={{ CP: { c: ERR, o: flash * 0.9, w: 2 } }} used={used} />
      <Ride g={G_MAIN} path={['C', 'P']} t0={at(scene, 1, 0.15)} step={20} color={() => VIO} end={l[2]} />
      <Ride g={G_MAIN} path={['C', 'P', 'Q', 'C']} t0={at(scene, 2, 0.3)} step={34} color={() => VIO} end={l[4]} />
      <Ride g={G_MAIN} path={['C', 'P']} t0={at(scene, 4, 0.55)} step={18} color={() => ERR} />
      <Tag x={700} y={190} start={wt(scene, 0, 'three roads')} end={l[1]} size={42}>3 roads</Tag>
      <Tag x={700} y={190} start={wt(scene, 1, 'No.')} end={l[2]} color={ERR} size={42}>same road twice</Tag>
      <Fadeout end={l[2]}><MarkIcon ok={false} x={1100} y={196} start={wt(scene, 1, 'No.')} /></Fadeout>
      <Tag x={700} y={190} start={at(scene, 2, 0.5)} end={l[3]} size={42}>all the way around</Tag>
      <Tag x={700} y={190} start={wt(scene, 4, 'used up')} color={ERR} size={42}>roads used up</Tag>
      <MarkIcon ok={false} x={1090} y={196} start={wt(scene, 4, 'used up')} />
      <div style={{ opacity: m3 }}>
        <RoadMap g={g1} roads={['CP', 'PQ', 'QC']} towns={['C', 'P', 'Q']} lit={{ t: 1 }} r={24} fs={30} />
        <RoadMap g={g2} roads={['CP', 'PQ', 'QC']} towns={['C', 'P', 'Q']} lit={{ t: 1 }} r={24} fs={30} />
        <LoopArrow g={g1} loop={TOPL} cw color={VIO} p={ease(f, wt(scene, 3, 'P first') - 20, 24)} />
        <LoopArrow g={g2} loop={TOPL} cw={false} color={VIO} p={ease(f, wt(scene, 3, 'Q first') - 20, 24)} />
        <Say x={1170} y={520} center start={wt(scene, 3, 'P first')} size={46}>P first</Say>
        <Say x={1600} y={520} center start={wt(scene, 3, 'Q first')} size={46}>Q first</Say>
      </div>
      <Tag x={1385} y={610} center start={wt(scene, 3, 'two ways')} end={l[4]} size={52}>2 ways</Tag>
    </Bg>
  );
};

// ---------- sol1-cases ----------
const RY = [200, 296, 392, 488];
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const l5 = t(5), l6 = t(6), l7 = t(7);
  const row = (i: number, label: string, start: number) => <Say x={X0} y={RY[i] + 22} start={start} size={38}>{label}</Say>;
  const cnt = (i: number, n: string, start: number, color: string = C.ink) => <Say x={1790} y={RY[i] + 8} start={start} size={64} weight={900} color={color}>{n}</Say>;
  const mo = (a: number) => ease(f, a, 12);
  const mx = [1490, 1630];
  const lit = {
    t: ease(f, t(2), 10) * (1 - ease(f, t(3), 10)) + ease(f, t(4, 0.35), 10) * 0.9,
    b: ease(f, t(3), 10) * (1 - ease(f, t(4), 10)) + ease(f, t(4, 0.35), 10) * 0.9,
  };
  const seg = (i: number) => (i === 0 || i === 7 ? BLU : i < 4 ? GRN : VIO);
  const stepF = Math.round(scene.lines[4].frames * 0.085);
  return (
    <Bg>
      <Confetti x={1740} y={770} start={wt(scene, 7, 'Choice E')} seed={5} />
      <RoadMap g={G_MAIN} lit={lit} hl={{ AC: { c: BLU, o: ease(f, t(1), 10) * (1 - ease(f, t(2), 10)), w: 1.6 }, CB: { c: BLU, o: ease(f, t(1), 10) * (1 - ease(f, t(2), 10)), w: 1.6 } }} />
      <Ride g={G_MAIN} path={['A', 'C', 'B']} t0={t(1, 0.3)} step={24} color={() => BLU} end={t(2)} />
      <Ride g={G_MAIN} path={['A', 'C', 'S', 'R', 'C', 'P', 'Q', 'C', 'B']} t0={t(4, 0.2)} step={stepF} color={seg} end={t(5, 0.6)} />
      <Tag x={720} y={150} start={t(1, 0.3)} end={t(2)} color={BLU} size={42}>A, C, B</Tag>
      <Say x={X0} y={128} start={t(0, 0.1)} size={44} weight={900}>Cases: which loops?</Say>
      {row(0, 'Case 1: no loops', t(1))}
      <Mini x={mx[0]} y={RY[0] + 4} o={mo(t(1, 0.3))} ab />
      {cnt(0, '1', wt(scene, 1, 'one ride'))}
      {row(1, 'Case 2: top loop only', t(2))}
      <Mini x={mx[0]} y={RY[1] + 2} o={mo(t(2, 0.3))} lit={{ t: 1 }} arrows={[{ loop: TOPL, cw: true, c: VIO }]} />
      <Mini x={mx[1]} y={RY[1] + 2} o={mo(t(2, 0.5))} lit={{ t: 1 }} arrows={[{ loop: TOPL, cw: false, c: VIO }]} />
      {cnt(1, '2', wt(scene, 2, 'Two rides'))}
      {row(2, 'Case 3: bottom loop only', t(3))}
      <Mini x={mx[0]} y={RY[2] + 2} o={mo(t(3, 0.3))} lit={{ b: 1 }} arrows={[{ loop: BOTL, cw: false, c: GRN }]} />
      <Mini x={mx[1]} y={RY[2] + 2} o={mo(t(3, 0.5))} lit={{ b: 1 }} arrows={[{ loop: BOTL, cw: true, c: GRN }]} />
      {cnt(2, '2', wt(scene, 3, 'Two more'))}
      {row(3, 'Case 4: both loops', t(4))}
      {cnt(3, '8', wt(scene, 6, 'eight'), C.ink)}
      <Tag x={X0} y={620} start={t(5, 0.5)} end={l6} color={VIO} size={36}>top, then bottom</Tag>
      <Tag x={1400} y={620} start={t(5, 0.55)} end={l6} color={GRN} size={36}>bottom, then top</Tag>
      <Tag x={X0} y={690} start={wt(scene, 5, "That's two orders")} end={l6} color={C.ink} size={44}>2 orders</Tag>
      <EqRev x={X0} y={628} start={wt(scene, 6, 'Then')} revAt={wt(scene, 6, 'eight')} size={42} pre={'\\underset{\\text{orders}}{2} \\times \\underset{\\text{top ways}}{2} \\times \\underset{\\text{bottom ways}}{2} ='} post={'8'} />
      <EqRev x={X0} y={782} start={l7 + 4} revAt={wt(scene, 7, 'thirteen')} size={56} pre={'1 + 2 + 2 + 8 ='} post={'13'} postColor={C.green} />
      <AnswerE start={wt(scene, 7, 'Choice E')} />
      <Chime at={wt(scene, 7, 'Choice E') - 6} />
    </Bg>
  );
};

const AnswerE: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 1670, top: 695, width: 150, height: 150, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
      E
    </div>
  );
};

// ---------- sol2 ----------
const TOPO = ['–', 'P', 'Q'];
const BOTO = ['–', 'R', 'S'];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const l6 = t(6);
  const sel1 = ease(f, wt(scene, 1, 'skip the top'), 6);
  const sel2 = ease(f, wt(scene, 1, 'going to R'), 6);
  const gx = (j: number) => X0 + j * 106;
  const gy = (i: number) => 420 + i * 106;
  const cellO = (i: number, j: number) => ease(f, wt(scene, 2, 'Three times three') + 10 * (i * 3 + j), 8);
  const glow = ease(f, t(3, 0.3), 12);
  const split = ease(f, wt(scene, 4, 'Each one'), 12);
  const lit = { t: ease(f, t(0, 0.2), 12) * 0.8, b: Math.max(ease(f, t(0, 0.2), 12) * 0.8, sel2) };
  return (
    <Bg>
      <RoadMap g={G_MAIN} lit={lit} />
      <Ride g={G_MAIN} path={['A', 'C', 'R', 'S', 'C', 'B']} t0={wt(scene, 1, "That's A to C")} step={22} color={(i) => (i === 0 || i === 4 ? BLU : GRN)} end={t(2)} />
      <div style={{ opacity: 1 - ease(f, l6, 10) }}>
        <Tag x={X0} y={135} start={t(0, 0.3)} size={40}>3 choices</Tag>
        <Tag x={1290} y={135} start={wt(scene, 0, 'two ways')} size={40} color={GRN}>2 ways</Tag>
        <Say x={X0} y={235} start={t(0, 0.45)} size={40}>Top loop</Say>
        <Opt x={1230} y={226} start={t(0, 0.5)} sel={sel1} color={C.ink}>skip</Opt>
        <Opt x={1390} y={226} start={t(0, 0.55)} color={VIO}>P first</Opt>
        <Opt x={1590} y={226} start={t(0, 0.6)} color={VIO}>Q first</Opt>
        <Say x={X0} y={325} start={t(0, 0.65)} size={40}>Bottom loop</Say>
        <Opt x={1290} y={316} start={t(0, 0.7)} color={C.ink}>skip</Opt>
        <Opt x={1450} y={316} start={t(0, 0.75)} sel={sel2} color={GRN}>R first</Opt>
        <Opt x={1650} y={316} start={t(0, 0.8)} color={GRN}>S first</Opt>
        <Tag x={X0} y={520} start={wt(scene, 1, "That's A to C")} end={t(2)} color={BLU} size={42}>A, C, R, S, C, B</Tag>
        {range(9).map((n) => {
          const i = Math.floor(n / 3), j = n % 3;
          const both = i > 0 && j > 0;
          const gl = both ? glow : 0;
          return (
            <div key={n} style={{ position: 'absolute', left: gx(j), top: gy(i), width: 96, height: 96, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `${5 + 2 * gl}px solid ${gl > 0.5 ? VIO : C.line}`, opacity: cellO(i, j), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900, color: C.ink, boxShadow: gl > 0 ? `0 0 ${24 * gl}px rgba(123,97,255,${0.5 * gl})` : undefined }}>
              <span style={{ color: i === 0 ? C.muted : VIO }}>{TOPO[i]}</span>
              <span style={{ color: j === 0 ? C.muted : GRN, marginLeft: 8 }}>{BOTO[j]}</span>
              {both && split > 0.01 && <span style={{ position: 'absolute', right: -6, bottom: -14, background: VIO, color: '#fff', borderRadius: 14, padding: '0 10px', fontSize: 28, opacity: split }}>×2</span>}
            </div>
          );
        })}
        <EqRev x={1380} y={430} start={wt(scene, 2, 'Three times three')} revAt={wt(scene, 2, 'nine plans')} size={52} pre={'3 \\times 3 ='} post={'9 \\text{ plans}'} />
        <Tag x={1380} y={640} start={t(3, 0.3)} end={t(5)} color={VIO} size={42}>which loop first?</Tag>
        <EqRev x={1380} y={540} start={wt(scene, 4, 'two times two')} revAt={wt(scene, 4, 'four of them')} size={52} pre={'2 \\times 2 ='} post={'4'} />
        <EqRev x={1380} y={650} start={wt(scene, 5, 'Nine plus four')} revAt={wt(scene, 5, 'thirteen')} size={60} pre={'9 + 4 ='} post={'13'} postColor={C.green} />
        <Check x={1380} y={745} start={wt(scene, 5, 'Same answer')}>Same answer!</Check>
      </div>
      <Card x={X0} y={200} w={860} start={t(6, 0.05)} style={{ fontSize: 44, fontWeight: 800 }}>
        Solution 1: list the cases
      </Card>
      <Card x={X0} y={340} w={860} start={t(6, 0.12)} style={{ fontSize: 44, fontWeight: 800 }}>
        Solution 2: choices per loop, then the order
      </Card>
      <Tag x={X0} y={560} start={wt(scene, 6, 'lots of loops')} color={VIO} size={44}>lots of loops? choices per loop</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const arrows = ease(f, wt(scene, 3, 'two directions') - 30, 14);
  const dimA = ease(f, t(0), 10) * (1 - ease(f, t(1), 10));
  return (
    <Bg>
      <RoadMap g={G_MAIN} lit={{ t: 0.6 * (1 - dimA), b: 0.6 * (1 - dimA) }} dim={{ t: dimA, b: dimA }} hl={{ AC: { c: BLU, o: dimA, w: 1.6 }, CB: { c: BLU, o: dimA, w: 1.6 } }} />
      <LoopArrow g={G_MAIN} loop={TOPL} cw color={VIO} o={arrows} r={30} head={1.3} />
      <LoopArrow g={G_MAIN} loop={TOPL} cw={false} color={VIO} o={arrows} r={16} head={1.3} />
      <LoopArrow g={G_MAIN} loop={BOTL} cw color={GRN} o={arrows} r={30} head={1.3} />
      <LoopArrow g={G_MAIN} loop={BOTL} cw={false} color={GRN} o={arrows} r={16} head={1.3} />
      <ChoiceChip x={X0} y={140} letter="A" value="1" start={t(0)} end={t(1)} />
      <Tag x={X0} y={270} start={wt(scene, 0, 'left out')} end={t(1)} color={ERR} size={42}>skipped the loops</Tag>
      <ChoiceChip x={X0} y={140} letter="B" value="5" start={t(1)} end={t(2)} />
      <Eq x={X0} y={270} start={wt(scene, 1, 'one plus two')} end={t(2)} size={64} tex={'1 + 2 + 2 = 5'} />
      <div style={{ position: 'absolute', left: X0, top: 395, width: 400, height: 90, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, wt(scene, 1, 'both loops'), 10) * (1 - ease(f, t(2), 10)) }}>both loops?</div>
      <ChoiceChip x={X0} y={140} letter="C" value="7" start={t(2)} end={t(4)} />
      <Tag x={X0} y={270} start={wt(scene, 2, 'top first')} end={t(3)} color={VIO} size={40}>top first</Tag>
      <Tag x={1400} y={270} start={wt(scene, 2, 'bottom first')} end={t(3)} color={GRN} size={40}>bottom first</Tag>
      <Tag x={X0} y={380} start={wt(scene, 2, 'only two')} end={t(3)} color={ERR} size={42}>both loops: 2 trips?</Tag>
      <Eq x={X0} y={270} start={wt(scene, 3, 'one plus two')} end={t(4)} size={64} tex={'1 + 2 + 2 + 2 = 7'} />
      <Fadeout end={t(4)}><Strike x={X0 - 10} y={308} w={770} start={wt(scene, 3, 'It forgets')} /></Fadeout>
      <Tag x={X0} y={400} start={wt(scene, 3, 'two directions') - 8} end={t(4)} color={C.ink} size={42}>each loop: 2 directions</Tag>
      <ChoiceChip x={X0} y={140} letter="D" value="9" start={t(4)} end={t(5)} />
      <Eq x={X0} y={270} start={wt(scene, 4, 'three times three')} end={t(5)} size={64} tex={'3 \\times 3 = 9'} />
      <Fadeout end={t(5)}><Strike x={X0 - 10} y={308} w={400} start={wt(scene, 4, 'Order matters')} /></Fadeout>
      <Tag x={X0} y={400} start={wt(scene, 4, 'Order matters')} end={t(5)} color={VIO} size={42}>order matters too</Tag>
      <Card x={X0} y={250} w={860} start={t(5, 0.1)} color={GRN} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
        Two loops? Ask: which comes first?
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const LIT3 = { t: 1, b: 1, x: 1 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xy = pulse(f, wt(scene, 0, 'X to Y'), wt(scene, 0, 'Y back'));
  const xl = ease(f, wt(scene, 0, 'A third loop'), 12);
  return (
    <Bg>
      <RoadMap g={G_VAR} roads={VAR_ROADS} lit={{ t: 1, b: 1, x: xl }} hl={{ XY: { c: AMB, o: xy * 0.9, w: 2 } }} ringed={{ X: xy, Y: xy }} />
      <Card x={980} y={260} w={860} start={at(scene, 0, 0.1)} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        3 loops at C. Same rules. How many rides?
      </Card>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <RoadMap g={G_VAR} roads={VAR_ROADS} lit={LIT3} />
    <Card x={980} y={130} w={880} start={-10} style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.3 }}>3 loops at C. Same rules. How many rides?</Card>
    <Countdown scene={scene} seconds={5} x={1450} y={640} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const l5 = t(5);
  const L = (i: number) => scene.lines[i].frames;
  // which loop is "active" in a line, cycling through three thirds
  const cyc = (i: number, n: number) => {
    const a = t(i, 0.25), len = L(i) * 0.7;
    const k = Math.floor(((f - a) / len) * 3);
    return f >= a && f < a + len && k === n ? 1 : 0;
  };
  const one = ['t', 'b', 'x'].reduce<Record<string, number>>((m, k, n) => ({ ...m, [k]: cyc(1, n) || 0 }), {});
  const skip = ['t', 'b', 'x'].reduce<Record<string, number>>((m, k, n) => ({ ...m, [k]: cyc(2, n) || 0 }), {});
  const inL1 = f >= t(1) && f < t(2);
  const inL2 = f >= t(2) && f < t(3);
  const all = ease(f, t(3), 12);
  const lit = {
    t: inL1 ? one.t : inL2 ? 1 - skip.t * 0.9 : all,
    b: inL1 ? one.b : inL2 ? 1 - skip.b * 0.9 : all,
    x: inL1 ? one.x : inL2 ? 1 - skip.x * 0.9 : all,
  };
  const dim: Record<string, number> = inL2 ? { t: skip.t, b: skip.b, x: skip.x } : {};
  const fo = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  return (
    <Bg>
      <Confetti x={1780} y={640} start={t(5, 0.93)} seed={9} />
      <RoadMap g={G_VAR} roads={VAR_ROADS} lit={lit} dim={dim} />
      <Say x={X0} y={125} start={t(0, 0.1)} size={44} weight={900}>Sort by number of loops</Say>
      <Say x={X0} y={200} start={t(0, 0.4)} size={40}>0 loops:</Say>
      <Eq x={1260} y={186} start={wt(scene, 0, 'one ride')} size={58} tex={'1'} />
      <Say x={X0} y={282} start={t(1)} size={40}>1 loop:</Say>
      <EqRev x={1260} y={268} start={wt(scene, 1, 'Three times two')} revAt={wt(scene, 1, 'six rides')} size={54} pre={'3 \\times 2 ='} post={'6'} />
      <Say x={X0} y={382} start={t(2)} size={40}>2 loops:</Say>
      <Eq x={1260} y={352} start={wt(scene, 2, 'two orders')} end={t(3)} size={46} tex={'\\underset{\\text{orders}}{2} \\times \\underset{\\text{ways}}{2} \\times \\underset{\\text{ways}}{2} = 8'} />
      <Tag x={1260} y={458} start={wt(scene, 2, 'three ways')} end={t(3)} color={VIO} size={36}>3 ways to pick</Tag>
      <EqRev x={1260} y={368} start={t(3, 0.1)} revAt={wt(scene, 3, 'twenty-four')} size={54} pre={'3 \\times 8 ='} post={'24'} />
      <Say x={X0} y={480} start={t(4)} end={l5} size={40}>3 loops:</Say>
      <Eq x={1260} y={468} start={wt(scene, 4, 'three times two')} end={l5} size={44} tex={'3 \\times 2 \\times 1 = 6 \\text{ orders}'} />
      <Eq x={1260} y={548} start={wt(scene, 4, 'Two times two times')} end={l5} size={44} tex={'2 \\times 2 \\times 2 = 8 \\text{ directions}'} />
      <Say x={X0} y={482} start={l5} size={40}>3 loops:</Say>
      <EqRev x={1260} y={470} start={wt(scene, 5, 'Six times eight')} revAt={wt(scene, 5, 'forty-eight')} size={54} pre={'6 \\times 8 ='} post={'48'} />
      <EqRev x={X0} y={620} start={wt(scene, 5, 'One plus six')} revAt={wt(scene, 5, 'seventy-nine')} size={62} pre={'1 + 6 + 24 + 48 ='} post={'79'} postColor={C.green} />
      <Chime at={t(5, 0.93)} />
      <div style={{ opacity: fo(-1, 99999) * 0 }} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mo = (i: number) => ease(f, at(scene, 0, 0.35 + 0.1 * i), 12);
  const MX = [120, 540, 960, 1380];
  const labels = ['no loops', 'top loop', 'bottom loop', 'both loops'];
  const lits: Record<string, number>[] = [{}, { t: 1 }, { b: 1 }, { t: 1, b: 1 }];
  return (
    <Bg>
      <Card x={160} y={140} w={1600} start={at(scene, 0, 0.05)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>
        Split into cases: which loops get ridden?
      </Card>
      {range(4).map((i) => (
        <div key={i}>
          <Mini x={MX[i]} y={330} k={0.9} o={mo(i)} lit={lits[i]} ab={i === 0} />
          <Say x={MX[i] + 144} y={560} center start={at(scene, 0, 0.4 + 0.1 * i)} size={40} color={C.muted}>{labels[i]}</Say>
        </div>
      ))}
      <Card x={160} y={660} w={1600} start={at(scene, 1, 0.1)} color={VIO} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
        Loops at one town: orders × 2 directions per loop
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Draw your own map!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-loops': Loops,
  'sol1-cases': Cases,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the map with both loops, direction arrows and a bike at A ----------
export const Thumb: React.FC = () => {
  const g: Geo = { towns: MAIN, ox: 0, oy: 40, k: 1.8 };
  const [bx, by] = pt(g, 'A');
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How many', <span key="b" style={{ color: VIO }}>rides?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        <RoadMap g={g} bare lit={{ t: 1, b: 1 }} roads={MAIN_ROADS} r={30} fs={40} roadW={9} />
        <LoopArrow g={g} loop={TOPL} cw color={LC.t} bare r={40} head={1.4} sw={9} />
        <LoopArrow g={g} loop={BOTL} cw={false} color={LC.b} bare r={40} head={1.4} sw={9} />
        <g transform={`translate(${bx} ${by - 78})`} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={-26} cy={20} r={20} />
          <circle cx={26} cy={20} r={20} />
          <path d="M-26 20 L-6 -14 L18 -14 L26 20 M-6 -14 L8 20 L-26 20" />
          <path d="M18 -14 L12 -26 L24 -26" />
        </g>
      </svg>
    </ThumbFrame>
  );
};
