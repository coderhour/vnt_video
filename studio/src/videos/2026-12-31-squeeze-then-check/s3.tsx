import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, BLUE, Boxes, Card, Chime, Chs, In, Mk, OK, P, RED, Rail, Row, Svg, T, TICK, Trap, Wrong, beat, useOn, wordsOf } from './kit';

const CH3 = ['40', '55', '60', '64', '66'];
export const Ex3: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  return (
    <>
      <Card y={140} h={490} o={on(0)} />
      <T x={150} y={170} s={50} k="solid" col={C.violet} o={on(wf(0, 'challenge'))}>challenge</T>
      <div style={{ position: 'absolute', left: 960, top: 250, transform: 'translateX(-50%)', opacity: on(wf(0, 'our')) }}><Boxes s={92} /></div>
      <T x={960} y={405} s={58} c o={on(wf(1, 'three'))}>three <Mark on={wf(1, 'different')}>different</Mark> positive whole numbers</T>
      <T x={960} y={510} s={58} c o={on(wf(1, 'what'))}><Mark on={wf(1, 'smallest')}>smallest possible</Mark> <span style={{ opacity: on(wf(1, 'least')) }}>least common multiple = ?</span></T>
      <Chs x={400} y={705} items={CH3} gap={36} s={62} o={on(wf(1, 'what'))} />
    </>
  );
};
export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Card y={140} h={490} w={1240} />
    <div style={{ position: 'absolute', left: 720, top: 190, transform: 'translateX(-50%)' }}><Boxes s={92} /></div>
    <T x={720} y={365} s={56} c>three different positive whole numbers</T>
    <T x={720} y={490} s={54} c>smallest possible least common multiple = ?</T>
    <Chs x={120} y={690} items={CH3} gap={28} s={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

const U = 7.6; // px per 1 in the test bars, 100 ends at the wall mark
const BX = 560;
const SEG = ['#3c83f6', '#7aa9f9', '#a9c8fb'];
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  // bars of L, L/2, L/3: stacked first (1200 px = L), then in one line (792 px = L)
  const hit = [wf(2, 'l plus'), wf(2, 'half'), wf(2, 'third')];
  const born = [wf(1, 'one is l', 2), wf(1, 'half'), wf(1, 'third')];
  const bars = 1 - ease(f, L[4] - 8, 8);
  const copies = on(0) * (1 - ease(f, L[2] - 4, 8));
  const name = ['L', 'L/2', 'L/3'];
  const X = (v: number) => 330 + 140 * (v - 52);
  // the tests: three biggest divisors, when each is shown, when the sum is said, verdict
  const s9 = wf(9, 'ten'), full = wf(9, 'one hundred');
  type Test = { d: number[]; at: number[]; sum: number; v: number; end: number };
  const tests: Test[] = [
    { d: [55, 11, 5], at: [wf(5, 'fifty five'), wf(5, 'three'), wf(5, 'biggest')], sum: wf(5, 'seventy'), v: wf(5, 'too small'), end: L[6] - 4 },
    { d: [56, 28, 14], at: [wf(6, 'fifty six'), wf(6, 'twenty'), wf(6, 'fourteen')], sum: wf(6, 'ninety'), v: wf(6, 'no'), end: L[7] - 4 },
    { d: [57, 19, 3], at: [wf(7, 'fifty seven'), wf(7, 'fifty seven') + 5, wf(7, 'reaches')], sum: wf(7, 'seventy'), v: wf(7, 'seventy') + 16, end: wf(7, 'fifty eight') - 4 },
    { d: [58, 29, 2], at: [wf(7, 'fifty eight'), wf(7, 'fifty eight') + 5, wf(7, 'fifty eight') + 10], sum: wf(7, 'eighty'), v: wf(7, 'eighty') + 16, end: wf(7, 'fifty nine') - 4 },
    { d: [59, 1], at: [wf(7, 'fifty nine'), wf(7, 'prime')], sum: 1e6, v: wf(7, 'only'), end: L[8] - 4 },
    { d: [60, 30, 20], at: [wf(8, 'sixty'), wf(8, 'thirty'), wf(8, 'twenty')], sum: wf(8, 'one hundred'), v: 1e6, end: 1e6 },
  ];
  const cur = tests.findIndex((t) => f < t.end + 4);
  const T0 = tests[cur];
  const sw = ease(f, s9, 14); // the 20 becomes a 10
  const third = cur === 5 ? 20 - 10 * sw : 0;
  const parts = T0.d.map((d, i) => (cur === 5 && i === 2 ? third : d));
  const shown = parts.map((d, i) => d * on(T0.at[i], undefined, 10));
  const total = shown.reduce((a, b) => a + b, 0);
  const cards = on(wf(4, 'three biggest')) * (1 - ease(f, L[10] + 14, 8));
  const bad = f >= T0.v;
  const sum = cur === 5 && f >= s9 ? 100 : T0.d.reduce((a, b) => a + b, 0);
  const sumO = cur === 5 && f >= wf(9, 'swap') ? (f < s9 ? 1 - on(wf(9, 'swap')) : on(full)) : on(T0.sum);
  const win = f >= full;
  const tC = wf(10, 'is c', 1), lcmAt = wf(10, 'least');
  return (
    <Trap.Provider value="L">
      <Card x={100} y={132} w={1720} h={98} />
      <T x={140} y={150} s={50} o={1}>3 different positive whole numbers, sum 100</T>
      <T x={1250} y={143} s={50}><Mark on={wf(0, 'smallest')}>smallest LCM</Mark> <span style={{ opacity: on(wf(0, 'l and')) }}>= <In t="L" s={50} /></span></T>
      <div style={{ opacity: on(wf(0, 'call'), L[1] - 8) }}>
        <Rail y={440} w={150} h={150} half={90} wh={230} s={96} x1={500} x2={1420} tiles={[{ x: 960, t: 'L', la: wf(0, 'l and') }]} walls={[{ side: 'l', x: 840, at: wf(0, 'trap'), s: 480 }, { side: 'r', x: 1080, at: wf(0, 'trap') + 4, s: 1440 }]} />
        <T x={960} y={640} s={58} c o={on(wf(0, 'least'))}>the smallest number all three divide into</T>
      </div>

      {f < L[4] && f >= L[1] - 4 && (
        <div style={{ opacity: bars }}>
          <T x={960} y={735} s={56} c o={on(L[1], L[2] - 6)}>each number divides <In t="L" s={56} /></T>
          {name.map((s, i) => {
            const k = i + 1, q = ease(f, hit[i], 16);
            const bx = 360 + (234 + [0, 792, 1188][i] - 360) * q, by = 270 + i * 110 + (300 - 270 - i * 110) * q, bw = (1200 - 408 * q) / k;
            return (
              <div key={s} style={{ opacity: on(born[i]) }}>
                {copies > 0 && i > 0 && range(k - 1).map((j) => <div key={j} style={{ position: 'absolute', left: 360 + (j + 1) * (1200 / k), top: by, width: 1200 / k, height: 90, boxSizing: 'border-box', border: `4px dashed ${SEG[i]}`, borderRadius: 14, opacity: copies }} />)}
                <div style={{ position: 'absolute', left: bx, top: by, width: bw, height: 90, boxSizing: 'border-box', background: SEG[i], border: '4px solid #fff', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><In t={s} s={48} col={i ? C.ink : '#fff'} /></div>
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 360, top: 600, width: 300, height: 90, boxSizing: 'border-box', borderRadius: 16, border: `5px dashed ${C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: '#6d7484', opacity: on(wf(1, 'less'), L[2] - 4) }}>or less</div>
          <T x={960} y={735} s={56} c o={on(wf(2, 'different'), wf(2, 'at most') - 4)}>three different numbers: each bar only once</T>
          <Row x={960} y={610 - 180 * ease(f, hit[2] + 4, 16)} s={62} mid c o={on(wf(2, 'together'))}><P t="\text{sum}\le" a={wf(2, 'at most')} /><P t="L" a={hit[0]} /><P t="+\:\dfrac{L}{2}" a={hit[1]} /><P t="+\:\dfrac{L}{3}" a={hit[2]} /><P t="=\dfrac{11}{6}\,L" a={wf(3, 'eleven')} /></Row>
          <Row x={250} y={640} s={62} mid><P t="100\le\dfrac{11}{6}\,L" a={wf(3, 'must')} hl={[wf(3, 'one hundred'), wf(3, 'so')]} /></Row>
          <Row x={860} y={640} s={62} mid><P t="L\ge\dfrac{600}{11}" a={wf(3, 'so l', 1)} /><P t="\approx 54.5" a={wf(3, 'fifty four')} /></Row>
        </div>
      )}

      {f >= L[4] - 4 && (
        <>
          <Rail y={365} half={70} o={on(L[4] - 2)} walls={[{ side: 'l', x: X(54.5), at: wf(4, 'wall') - 6 }]} lens={tests.map((t) => [t.at[0], X(t.d[0])])} lensOut={L[10]}
            tiles={range(10).map((i) => { const v = 52 + i, t = tests.find((q) => q.d[0] === v); return { x: X(v), t: String(v), a: L[4] + i * 2, wait: v > 54 ? wf(4, 'now') + (v - 55) * 4 : undefined, no: t && v < 60 ? t.v : undefined, ok: v === 60 ? wf(10, 'sixty') : undefined }; })} />
          {tests.map((t, i) => i !== 4 && <T key={t.d[0]} x={X(t.d[0])} y={424} s={44} col={i === 5 ? OK : RED} c o={on(i === 5 ? full : t.v)}>{i === 5 ? 100 : t.d.reduce((a, b) => a + b, 0)}</T>)}
          <T x={X(54.5) + 24} y={246} s={48} o={on(wf(4, 'fifty five'), L[5] - 8)}>L is at least 55</T>
          <div style={{ opacity: cards }}>
            <T x={140} y={497} s={50} col={C.muted}>{cur === 5 && f >= s9 ? '3 different' : cur === 4 ? 'all its' : '3 biggest'}</T><T x={140} y={557} s={50} col={C.muted}>divisors</T>
            <Row x={BX} y={510} s={74}>
              {T0.d.map((d, i) => <P key={i} t={`${i ? '+\\:' : ''}${cur === 5 && i === 2 && f >= s9 ? 10 : d}`} a={T0.at[i]} k={cur === 5 ? 1 + 0.12 * beat(f, [wf(9, 'sixty'), wf(9, 'thirty'), wf(9, 'and ten', 1)][i], 1, 16) : 1} col={cur === 5 && i === 2 && f >= wf(9, 'swap') && !win ? AMB : undefined} />)}
              {cur !== 4 && <P t={`=${sum}`} col={bad ? RED : win ? OK : undefined} o={sumO} />}
            </Row>
            {cur === 4 && <T x={BX + 330} y={520} s={56} col={RED} o={on(T0.v)}>only two divisors</T>}
            <Svg>
              <rect x={BX} y={650} width={100 * U} height={76} rx={12} fill="#e9ecf3" />
              {shown.map((d, i) => { const x0 = BX + U * shown.slice(0, i).reduce((a, b) => a + b, 0); return <rect key={i} x={x0} y={650} width={d * U} height={76} fill={win ? OK : SEG[i]} stroke="#fff" strokeWidth={4} />; })}
              {total > 100 && <rect x={BX + 100 * U} y={650} width={(total - 100) * U} height={76} fill={C.amber} />}
              <line x1={BX + 100 * U} x2={BX + 100 * U} y1={630} y2={746} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
            </Svg>
            <T x={BX + 100 * U} y={748} s={50} c>100</T>
            <T x={BX + 100 * U + 110} y={658} s={52} col={RED} o={bad && cur < 4 ? on(T0.v) : cur === 1 ? on(wf(6, 'so close')) : 0}>{cur === 1 ? '2 short' : 'too small'}</T>
            <T x={BX + 100 * U + 110} y={658} s={52} col={AMB} o={cur === 5 ? on(wf(8, 'ten too'), wf(9, 'swap')) : 0}>10 too many</T>
            <Mk x={BX + 100 * U + 110} y={658} s={64} ok o={cur === 5 ? on(full + 4) : 0} />
          </div>
          <Row x={960} y={505} s={80} c><P t="\text{LCM}(60,30,10)" a={lcmAt + 14} /><P t="=60" col={OK} a={wf(10, 'sixty')} /></Row>
          <T x={960} y={635} s={52} c o={on(wf(10, 'example'))}><In t="60+30+10=100" s={52} />: a real example</T>
          <Chs x={390} y={738} items={CH3} s={58} o={on(wf(10, 'example'))} right={tC} ri={2} />
          <Chime at={full} v={0.2} /><Chime at={tC} v={0.45} /><Confetti x={960} y={720} start={tC} seed={7} />
        </>
      )}
    </Trap.Provider>
  );
};

export const Ex3Check: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const y = (i: number) => 135 + i * 177;
  const X = 480, diff = on(wf(0, 'but'));
  const box = { borderRadius: 14, boxShadow: `0 0 0 5px rgba(239,67,67,${diff})` };
  const small = on(wf(2, 'but'));
  return (
    <>
      <Wrong y={y(0)} l="A" v="40" a={wf(0, 'a')} av={wf(0, 'forty')}>
        <Row x={X} y={y(0) + 37} s={58}><P t="20" a={wf(0, 'twenty')} /><P t="+" a={wf(0, 'forty and')} /><span style={box}><P t="40" a={wf(0, 'forty and')} /></span><P t="+" a={wf(0, 'and forty')} /><span style={box}><P t="40" a={wf(0, 'and forty', 1)} /></span><P t="=100" a={wf(0, 'and forty', 1) + 8} /></Row>
        <T x={1190} y={y(0) + 45} s={54} col={RED} o={diff}>not different</T>
      </Wrong>
      <Wrong y={y(1)} l="B" v="55" a={wf(1, 'b')} av={wf(1, 'fifty')}>
        <T x={X} y={y(1) + 45} s={54} o={on(wf(1, 'wall'))}>only the wall</T>
        <Row x={1190} y={y(1) + 37} s={58}><P t="71<100" col={RED} a={wf(1, 'check')} /></Row>
      </Wrong>
      {([['D', '64', ['four', 'thirty two', 'sixty four'], [4, 32, 64]], ['E', '66', ['one', 'thirty three', 'sixty six'], [1, 33, 66]]] as const).map(([l, v, w, n], i) => (
        <Wrong key={l} y={y(2 + i)} l={l} v={v} a={wf(2, l.toLowerCase())} av={wf(2, l.toLowerCase())}>
          <Row x={X} y={y(2 + i) + 37} s={58}>{n.map((q, j) => <P key={q} t={`${j ? '+\\:' : ''}${q}`} a={wf(2, w[j])} />)}<P t="=100" a={wf(2, w[2]) + 8} /></Row>
          <Row x={1190} y={y(2 + i) + 37} s={58}><P t={`60<${v}`} col={RED} o={small} /></Row>
          <T x={1480} y={y(2 + i) + 45} s={54} col={RED} o={small}>not least</T>
        </Wrong>
      ))}
    </>
  );
};
