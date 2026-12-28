import { Audio, Sequence } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ab, AM, Bar, BarSeq, Card, CHIME, Chip, Cross, EqSplit, GR, Lbl, ON, PU, RED, TICK, TexAt, Tri, lineEnd, tc, wf } from './parts';

type Sc = Parameters<SceneComponent>[0]['scene'];
const ls = (s: Sc, i: number) => s.lines[i].from;
const TT = String.raw`\dfrac1a+\dfrac1b+\dfrac1c=1`;

// ============================================================ common traps
export const Traps: SceneComponent = ({ scene }) => {
  const s = scene;
  const card = (y: number, tex: string, t: number) => (
    <Card x={100} y={y} w={780} h={105} start={t} border={RED} bg="#fff5f5" style={{ display: 'flex', alignItems: 'center' }}>
      <Tex tex={tex} size={56} color={RED} />
    </Card>
  );
  const [e1, e2, e3, e4] = [1, 2, 3, 4].map((i) => ls(s, i));
  const grey = { fontSize: 64, fontWeight: 900, color: C.muted } as const;
  const RX = 1400;
  return (
    <>
      {card(150, String.raw`\text{A: }10`, wf(s, 0, 'choice a'))}
      {card(275, String.raw`\text{B: }6\times6=36`, wf(s, 1, 'choice b'))}
      {card(400, String.raw`\text{C: }36+9=45`, wf(s, 2, 'choice c'))}
      {card(525, String.raw`\text{E: }10\times6=60`, wf(s, 3, 'choice e'))}
      {/* A: stopped at the sorted list */}
      <Chip x={RX} y={200} start={wf(s, 0, 'sorted triples')} end={e1} color={C.muted} size={64} align="center">2 shuffle</Chip>
      <Cross x={RX} y={232} start={wf(s, 0, 'stopped')} end={e1} size={150} />
      <Lbl x={RX} y={330} start={wf(s, 0, 'stopped')} end={e1} size={52} color={RED} align="center">stopped before the shuffle</Lbl>
      {/* B: only the all-different triples */}
      {[[3, 12, 12], [4, 8, 8], [5, 5, 10], [6, 6, 6]].map((t, k) => (
        <Ab key={k} x={RX} y={190 + k * 90} start={wf(s, 1, 'three different') + k * 6} end={e2} align="center" style={grey}><Tri t={t} cols={t.map(() => C.muted)} /></Ab>
      ))}
      <Lbl x={RX} y={570} start={wf(s, 1, 'three different') + 30} end={e2} size={52} color={RED} align="center">pairs and (6, 6, 6) left out</Lbl>
      {/* C: forgot (6, 6, 6) */}
      <Ab x={RX} y={250} start={wf(s, 2, 'six six six')} end={e3} align="center" style={{ ...grey, fontSize: 88 }}><Tri t={[6, 6, 6]} cols={[C.muted, C.muted, C.muted]} /></Ab>
      <Cross x={RX} y={300} start={wf(s, 2, 'forgot')} end={e3} size={190} />
      <Lbl x={RX} y={440} start={wf(s, 2, 'forgot')} end={e3} size={52} color={RED} align="center">left out</Lbl>
      {/* E: six orders for every triple */}
      <Lbl x={RX} y={250} start={wf(s, 3, 'six orders')} end={e4} size={60} color={RED} align="center">six orders for every triple</Lbl>
      <Ab x={RX} y={380} start={wf(s, 3, 'six orders') + 10} end={e4} align="center" style={{ ...grey, fontSize: 64 }}><Tri t={[4, 8, 8]} cols={[C.muted, C.muted, C.muted]} /></Ab>
      {/* E: swapping two equal numbers changes nothing */}
      <Ab x={RX} y={230} start={wf(s, 4, 'swap')} align="center" style={{ fontSize: 80, fontWeight: 900 }}><Tri t={[4, 8, 8]} cols={[GR, PU, AM]} /></Ab>
      <TexAt x={RX} y={340} start={wf(s, 4, 'stays')} tex={String.raw`=`} size={80} align="center" />
      <Ab x={RX} y={440} start={wf(s, 4, 'stays')} align="center" style={{ fontSize: 80, fontWeight: 900 }}><Tri t={[4, 8, 8]} cols={[GR, AM, PU]} /></Ab>
      <Lbl x={RX} y={570} start={wf(s, 4, 'the same')} size={56} color={GR} align="center">same triple, not 6 orders</Lbl>
    </>
  );
};

// ============================================================ variant: the total is 1
export const Variant: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <EqSplit x={960} y={150} align="center" size={88} parts={[
        [String.raw`\dfrac1a`, wf(s, 0, 'one over a')],
        [String.raw`+\dfrac1b`, wf(s, 0, 'plus one over b')],
        [String.raw`+\dfrac1c`, wf(s, 0, 'plus one over c')],
        [String.raw`=1`, wf(s, 0, 'equals')],
      ]} />
      <TexAt x={960} y={405} start={wf(s, 0, 'equals')} tex={String.raw`1`} size={72} align="center" />
      <Bar x={160} y={525} U={1600} tot={1} start={wf(s, 0, 'equals')} pieces={[]} />
      <Chip x={960} y={690} start={wf(s, 1, 'how many')} color={PU} solid size={64} align="center">How many ordered triples?</Chip>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={100} y={150} start={ON} size={52} weight={700} style={{ whiteSpace: 'normal', width: 1150, lineHeight: 1.35 }}>
      How many ordered triples (<i>a</i>, <i>b</i>, <i>c</i>) of positive integers satisfy
    </Lbl>
    <TexAt x={100} y={330} start={ON} tex={`${TT}\\,?`} size={80} />
    <Countdown scene={scene} seconds={5} x={1500} y={540} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const s = scene;
  const [e1, e2, e3, e4] = [1, 2, 3, 4].map((i) => ls(s, i));
  const c6 = wf(s, 2, 'c six'), c4 = wf(s, 2, 'c four');
  const t3 = [0, 1, 2].map((k) => wf(s, 3, 'three three three', k));
  const chimeAt = lineEnd(s, 4);
  const cell = (v: number, x: number, bad: boolean, t: number) => (
    <Ab key={v} x={x} y={360} start={t} end={e2} align="center">
      <div style={{ width: 130, height: 110, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: bad ? '#fff' : GR, color: bad ? RED : '#fff', border: `5px solid ${bad ? RED : GR}` }}>{v}</div>
    </Ab>
  );
  const col = [GR, PU, AM];
  const fin = (x: number, t: number, tri: number[], n: string, tn: number) => (
    <>
      <Ab x={x} y={250} start={t} align="center" style={{ fontSize: 64, fontWeight: 900 }}><Tri t={tri} sum /></Ab>
      <TexAt x={x} y={350} start={tn} tex={tc(col[0], n)} size={96} align="center" color={C.ink} />
    </>
  );
  return (
    <>
      <TexAt x={960} y={130} start={ON} end={e2} tex={TT} size={64} align="center" />
      <Bar x={160} y={360} U={1600} tot={1} start={wf(s, 0, 'four')} end={e1} labSize={56} pieces={[GR, PU, AM].map((c, k) => ({ n: 4, col: c, t: wf(s, 0, 'four') + k * 8 }))} />
      <EqSplit x={960} y={610} align="center" size={80} end={e1} color={RED} parts={[[String.raw`\dfrac34`, wf(s, 0, 'three over four')], [String.raw`<1`, wf(s, 0, 'too small')]]} />
      {/* L1: a = 1 fills the bar */}
      {cell(1, 760, true, wf(s, 1, 'were one'))}
      {cell(2, 920, false, wf(s, 1, 'two'))}
      {cell(3, 1080, false, wf(s, 1, 'three'))}
      <Cross x={760} y={415} start={wf(s, 1, 'nothing')} end={e2} size={96} slash />
      <Bar x={160} y={560} U={1600} tot={1} start={wf(s, 1, 'were one')} end={e2} pieces={[{ n: 1, col: RED, t: wf(s, 1, 'were one'), lab: '1' }]} />
      {/* L2: a = 2 */}
      <EqSplit x={100} y={125} size={56} end={e3} parts={[[String.raw`1-\dfrac12`, wf(s, 2, 'a is two')], [String.raw`=\dfrac12`, wf(s, 2, 'one half')]]} />
      <TexAt x={700} y={125} start={wf(s, 2, 'so b')} end={e3} tex={String.raw`\dfrac14\le\dfrac1b<\dfrac12\ \to\ b=3,4`} size={56} />
      <EqSplit x={100} y={290} size={56} end={e3} parts={[[String.raw`\dfrac12-\dfrac13`, wf(s, 2, 'b is three')], [String.raw`=\dfrac16`, c6]]} />
      <EqSplit x={1000} y={290} size={56} end={e3} parts={[[String.raw`\dfrac12-\dfrac14`, wf(s, 2, 'b is four')], [String.raw`=\dfrac14`, c4]]} />
      <Ab x={420} y={450} start={c6 + 6} end={e3} align="center" style={{ fontSize: 64, fontWeight: 900 }}><Tri t={[2, 3, 6]} sum /></Ab>
      <Ab x={1320} y={450} start={c4 + 6} end={e3} align="center" style={{ fontSize: 64, fontWeight: 900 }}><Tri t={[2, 4, 4]} sum /></Ab>
      <BarSeq x={160} y={560} U={1600} tot={1} end={e3} seq={[[c6 + 6, [2, 3, 6]], [c4 + 6, [2, 4, 4]]]} noLab={60} />
      {/* L3: a = 3 */}
      <EqSplit x={960} y={140} align="center" size={96} end={e4} parts={[
        [String.raw`\dfrac13`, t3[0]], [String.raw`+\dfrac13`, t3[1]], [String.raw`+\dfrac13=1`, t3[2]],
      ]} />
      <Ab x={960} y={420} start={t3[2]} end={e4} align="center" style={{ fontSize: 80, fontWeight: 900 }}><Tri t={[3, 3, 3]} sum /></Ab>
      <Bar x={160} y={560} U={1600} tot={1} start={wf(s, 3, 'a is')} end={e4} pieces={[GR, PU, AM].map((c, k) => ({ n: 3, col: c, t: k ? t3[k] : wf(s, 3, 'a is') }))} />
      {/* L4: shuffle */}
      {fin(450, wf(s, 4, 'six orders') - 10, [2, 3, 6], '6', wf(s, 4, 'six orders'))}
      {fin(960, wf(s, 4, 'three orders') - 10, [2, 4, 4], '3', wf(s, 4, 'three orders'))}
      {fin(1470, wf(s, 4, 'plus one') - 10, [3, 3, 3], '1', wf(s, 4, 'one'))}
      <EqSplit x={960} y={520} align="center" size={140} parts={[
        [String.raw`6+3+1`, wf(s, 4, 'is ten') - 6],
        [String.raw`=10`, wf(s, 4, 'ten ordered')],
      ]} />
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const s = scene;
  const row = (y: number, t: number, a: string, n: string) => (
    <Card x={460} y={y} w={1000} h={100} start={t} border={C.line} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 56 }}>
      {a}: <b style={{ color: GR }}>{n}</b>
    </Card>
  );
  return (
    <>
      <Bar x={160} y={140} U={3200} tot={2} labSize={56} pieces={[
        { n: 4, col: GR, t: wf(s, 0, 'smallest'), lab: String.raw`\dfrac1a` },
        { n: 8, col: PU, t: wf(s, 0, 'smallest') + 10, lab: String.raw`\dfrac1b` },
        { n: 8, col: AM, t: wf(s, 0, 'smallest') + 20, lab: String.raw`\dfrac1c` },
      ]} />
      <Lbl x={960} y={400} start={wf(s, 0, 'biggest share')} size={52} color={GR} align="center">smallest number, biggest share</Lbl>
      {row(490, wf(s, 1, 'six orders'), 'all different', '6')}
      {row(600, wf(s, 1, 'three with'), 'one pair', '3')}
      {row(710, wf(s, 1, 'one if'), 'all equal', '1')}
      <SignOff start={at(s, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
void RED; void Chip;
