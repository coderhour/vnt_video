import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ab, AM, CHIME, Choices, Card, EqSplit, GR, Lbl, OK, ON, PU, RED, TexAt, Tri, lineEnd, tc, win, wf } from './parts';

type Sc = Parameters<SceneComponent>[0]['scene'];
const ls = (s: Sc, i: number) => s.lines[i].from;

// ============================================================ solution 1: shuffle
const LIST: number[][] = [[3, 7, 42], [3, 8, 24], [3, 9, 18], [3, 10, 15], [3, 12, 12], [4, 5, 20], [4, 6, 12], [4, 8, 8], [5, 5, 10], [6, 6, 6]];
const DIFF = [0, 1, 2, 3, 5, 6], PAIR = [4, 7, 8], SAME = [9];
const CX = 1210; // centre of the right-hand area
const D = [GR, PU, AM];

export const SolOrders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const L2 = ls(s, 2), L3 = ls(s, 3), L4 = ls(s, 4), L5 = ls(s, 5), L6 = ls(s, 6);
  const tD = wf(s, 2, 'six of'), tP = wf(s, 3, 'three sorted'), tS = wf(s, 5, 'six six six');
  const tint = (i: number) => (DIFF.includes(i) ? [tD, PU] : PAIR.includes(i) ? [tP, AM] : [tS, GR]) as [number, string];
  const t0 = wf(s, 0, 'three seven forty two');
  const orders: number[][] = [[3, 7, 42], [3, 42, 7], [7, 3, 42], [7, 42, 3], [42, 3, 7], [42, 7, 3]];
  const grid = (items: number[][], t: number, y0: number, end: number, step = 8, size = 60) =>
    items.map((it, k) => (
      <Ab key={k} x={k % 2 === 0 ? 880 : 1380} y={y0 + Math.floor(k / 2) * 95} start={t + k * step} end={end} align="center" style={{ fontSize: size, fontWeight: 900 }}><Tri t={it} /></Ab>
    ));
  const sumT = [wf(s, 6, 'thirty six'), wf(s, 6, 'nine'), wf(s, 6, 'one'), wf(s, 6, 'forty six')];
  const chimeAt = lineEnd(s, 6);
  return (
    <>
      {/* the sorted list, in order */}
      {LIST.map((t, i) => {
        const [tt, c] = tint(i);
        const g = ease(f, tt, 10);
        return (
          <Ab key={i} x={100} y={150 + i * 62} start={wf(s, 0, 'shuffle') - 10 + i * 3} style={{ width: 340, padding: '0 14px', borderRadius: 14, background: g > 0 ? `${c}${g > 0.5 ? '33' : '14'}` : 'transparent', fontSize: 48, fontWeight: 800, lineHeight: '58px' }}>
            <Tri t={t} cols={i === 0 ? D : undefined} />
          </Ab>
        );
      })}
      {/* L0, L1: one all-different triple */}
      <Ab x={CX} y={170} start={t0} end={L2} align="center" style={{ fontSize: 88, fontWeight: 900 }}><Tri t={[3, 7, 42]} sum /></Ab>
      <EqSplit x={CX} y={300} align="center" size={80} end={L2} parts={[
        [String.raw`3`, wf(s, 1, 'three choices')],
        [String.raw`\times2`, wf(s, 1, 'then two')],
        [String.raw`\times1`, wf(s, 1, 'then one')],
        [String.raw`=6`, wf(s, 1, 'six orders')],
      ]} />
      {grid(orders, wf(s, 1, 'six orders') + 6, 440, L2, 8)}
      {/* L2: the six all-different triples */}
      {grid(DIFF.map((i) => LIST[i]), tD, 200, L3, 10)}
      <Lbl x={CX} y={500} start={tD + 70} end={L3} size={52} color={PU} align="center">all three different</Lbl>
      {/* L3: a matching pair */}
      {PAIR.map((i, k) => <Ab key={i} x={CX} y={200 + k * 95} start={tP + k * 10} end={L4} align="center" style={{ fontSize: 64, fontWeight: 900 }}><Tri t={LIST[i]} /></Ab>)}
      <Lbl x={CX} y={520} start={wf(s, 3, 'matching pair')} end={L4} size={52} color={AM} align="center">a matching pair</Lbl>
      {/* L4: three orders each */}
      {[[4, 8, 8], [8, 4, 8], [8, 8, 4]].map((t, k) => (
        <Ab key={k} x={800 + k * 350} y={250} start={wf(s, 4, ['first', 'second', 'third'][k])} end={L5} align="center" style={{ fontSize: 64, fontWeight: 900 }}><Tri t={t} cols={t.map((n) => (n === 4 ? GR : C.ink))} /></Ab>
      ))}
      <Lbl x={1150} y={380} start={wf(s, 4, 'three orders')} end={L5} size={56} color={GR} align="center">3 orders</Lbl>
      {/* L5 */}
      <Ab x={CX} y={250} start={tS} end={L6} align="center" style={{ fontSize: 80, fontWeight: 900 }}><Tri t={[6, 6, 6]} /></Ab>
      <Lbl x={CX} y={380} start={wf(s, 5, 'the same')} end={L6} size={56} color={GR} align="center">looks the same</Lbl>
      {/* the three results stay apart until L6 */}
      <EqSplit x={560} y={715} size={64} end={L6} parts={[[String.raw`6\times6`, wf(s, 2, 'six times six')], [String.raw`=36`, wf(s, 2, 'thirty six')]]} />
      <EqSplit x={1050} y={715} size={64} end={L6} parts={[[String.raw`3\times3`, wf(s, 4, 'three orders')], [String.raw`=9`, wf(s, 4, 'nine')]]} />
      <EqSplit x={1450} y={715} size={64} end={L6} parts={[[String.raw`1`, wf(s, 5, 'just one')]]} />
      {/* L6 */}
      <EqSplit x={CX} y={230} align="center" size={120} parts={[
        [String.raw`36`, sumT[0]], [String.raw`+9`, sumT[1]], [String.raw`+1`, sumT[2]], [String.raw`=46`, sumT[3]],
      ]} end={undefined} />
      <Ab x={560} y={480} start={wf(s, 6, 'answer')} style={{ transform: 'none' }}>
        <Choices x={0} y={0} size={56} show={() => wf(s, 6, 'answer')} mark={(i) => (i === 3 ? [chimeAt, OK] : null)} />
      </Ab>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};
void win; void tc; void Tex; void Card; void RED; void ON; void TexAt;

// ============================================================ solution 2: factor pairs
export const Sol2Product: SceneComponent = ({ scene }) => {
  const s = scene;
  const pairs: [string, string][] = [['1\\times36', '(7,\\ 42)'], ['2\\times18', '(8,\\ 24)'], ['3\\times12', '(9,\\ 18)'], ['4\\times9', '(10,\\ 15)'], ['6\\times6', '(12,\\ 12)']];
  const p0 = wf(s, 3, 'five factor'), p1 = wf(s, 3, 'triples');
  const t36 = wf(s, 2, 'thirty six', 0, 0, 1);
  return (
    <>
      <TexAt x={100} y={130} start={ON} tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{6}`} size={56} />
      <TexAt x={500} y={172} start={wf(s, 1, 'six times b')} tex={String.raw`\times\,6bc`} size={56} color={PU} />
      <TexAt x={100} y={290} start={wf(s, 1, 'six c')} tex={String.raw`6c+6b=bc`} size={56} />
      <TexAt x={100} y={370} start={wf(s, 2, 'one side')} tex={String.raw`bc-6b-6c=0`} size={56} />
      <TexAt x={100} y={450} start={wf(s, 2, 'thirty six')} tex={String.raw`bc-6b-6c+36=36`} size={56} />
      <EqSplit x={100} y={530} size={64} parts={[[String.raw`(b-6)(c-6)`, wf(s, 2, 'b minus')], [String.raw`=36`, t36]]} />
      <TexAt x={100} y={635} start={t36 + 10} tex={String.raw`(b-6)(c-6)=bc-6b-6c+36`} size={56} color={C.muted} />
      <Lbl x={100} y={740} start={t36 + 10} size={52} color={PU}>1/<i>b</i> and 1/<i>c</i> are under 1/6, so <i>b</i> and <i>c</i> are over 6</Lbl>
      {pairs.map(([p, t], i) => (
        <TexAt key={i} x={1240} y={170 + i * 115} start={Math.round(p0 + ((p1 - p0) * i) / 4)} tex={`${p}\\ \\xrightarrow{\\textstyle+6}\\ ${t}`} size={56} />
      ))}
    </>
  );
};

export const Sol2Finish: SceneComponent = ({ scene }) => {
  const s = scene;
  const pairs: [string, string][] = [['1\\times16', '(5,\\ 20)'], ['2\\times8', '(6,\\ 12)'], ['4\\times4', '(8,\\ 8)']];
  const p0 = wf(s, 1, 'three factor'), p1 = wf(s, 1, 'three triples');
  return (
    <>
      <EqSplit x={960} y={140} align="center" size={64} parts={[
        [String.raw`\dfrac1b+\dfrac1c=\dfrac14`, wf(s, 0, 'when a')],
        [String.raw`\ \to\ (b-4)(c-4)`, wf(s, 0, 'b minus four')],
        [String.raw`=16`, wf(s, 0, 'sixteen')],
      ]} />
      {pairs.map(([p, t], i) => (
        <TexAt key={i} x={150} y={330 + i * 95} start={Math.round(p0 + ((p1 - p0) * i) / 2)} tex={`${p}\\ \\xrightarrow{\\textstyle+4}\\ ${t}`} size={56} />
      ))}
      <TexAt x={1050} y={345} start={wf(s, 1, 'five and')} tex={`${tc(GR, 'a=5:')}\\ (5,\\ 5,\\ 10)`} size={56} />
      <TexAt x={1050} y={440} start={wf(s, 1, 'six still')} tex={`${tc(GR, 'a=6:')}\\ (6,\\ 6,\\ 6)`} size={56} />
      <EqSplit x={150} y={628} size={64} parts={[
        [String.raw`5+3+1+1`, wf(s, 1, 'five and')],
        [String.raw`=10\ \text{sorted}`, wf(s, 1, 'ten again')],
        [String.raw`\ \to\ 46\ \text{ordered}`, wf(s, 2, 'forty six')],
      ]} />
      <Card x={100} y={730} w={800} h={100} start={wf(s, 3, 'pick the list')} border={C.line} style={{ display: 'flex', alignItems: 'center' }}>Short list: test each <i style={{ margin: '0 8px' }}>b</i></Card>
      <Card x={980} y={730} w={800} h={100} start={wf(s, 3, 'pick factor')} border={C.line} style={{ display: 'flex', alignItems: 'center' }}>Long list: factor pairs</Card>
    </>
  );
};
