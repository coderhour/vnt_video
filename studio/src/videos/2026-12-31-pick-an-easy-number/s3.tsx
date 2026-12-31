import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Arrow, Card, Chime, Choice, Chs, Coin, Eq, Fr, HL, Hi, Jar, Kid, Lb, Mk, PUR, Pick, RED, Square, Svg, T, TEAL, TICK, beat, useOn, wordsOf } from './kit';

const TEAL_D = '#0c8f81';
const CH3: [string, string][] = [['1', '4'], ['1', '3'], ['5', '12'], ['5', '7'], ['3', '4']];
// Before the pause the cut is drawn at x = 420 on purpose (200/560, not 1/4); the true place is 360.
const FALSE_CUT = 420, TRUE_CUT = 360;
const Q3: React.FC<{ a?: number; q?: number }> = ({ a = 1e6, q = 1e6 }) => (
  <>One straight cut, parallel to a side, splits a square into two rectangles. The <Hi at={a}>perimeters</Hi> of the two rectangles are in the ratio <Hi at={a}>5 : 7</Hi>. <Hi at={q}>What fraction of the square's area is the smaller rectangle?</Hi></>
);

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const tc = wf(0, 'cut');
  const sq = on(wf(0, 'one straight') - 10);
  const tr = [wf(1, 'five'), wf(1, 'seven')];
  return (
    <>
      <Svg>
        <g opacity={sq}><rect x={220} y={240} width={560} height={560} fill="#fff" stroke={C.ink} strokeWidth={8} /></g>
        <Square cut={FALSE_CUT} o={on(wf(0, 'splits'))} />
        <line x1={420} y1={240} x2={420} y2={240 + 560 * ease(f, tc, 20)} stroke={C.ink} strokeWidth={8} opacity={f >= tc ? 1 : 0} />
        <Trace x={220} w={200} col={TEAL} p={ease(f, tr[0], 18)} /><Trace x={420} w={360} col={PUR} p={ease(f, tr[1], 22)} />
      </Svg>
      <T x={500} y={150} s={50} k="dash" col={C.muted} c o={on(tc)}>not to scale</T>
      <Card x={880} y={135} w={960} o={on(0)}><Q3 a={wf(1, 'perimeters')} q={wf(2, 'what')} /></Card>
      <Chs x={880} y={600} items={CH3} o={on(150)} />
      <T x={880} y={738} s={52} k="chip" col={PUR} o={on(tr[0])}>perimeters 5 : 7</T>
    </>
  );
};

const Trace: React.FC<{ x: number; w: number; col: string; p: number; o?: number }> = ({ x, w, col, p, o = 1 }) =>
  p <= 0 ? null : <rect x={x + 16} y={256} width={w - 32} height={528} fill="none" stroke={col} strokeWidth={12} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o} />;

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Svg><Square cut={FALSE_CUT} /></Svg>
    <T x={500} y={150} s={50} k="dash" col={C.muted} c>not to scale</T>
    <Card x={860} y={130} w={1000} s={48}><Q3 /></Card>
    <Chs x={870} y={565} w={560} items={CH3} />
    <div style={{ position: 'absolute', left: 1490, top: 480, transform: 'scale(0.76)', transformOrigin: '0 0' }}><Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} /></div>
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const cut = FALSE_CUT - (FALSE_CUT - TRUE_CUT) * ease(f, L[4], 24);
  const pen = 1 - ease(f, wf(2, 'so the two'), 10);
  const tAll = wf(1, 'all four'), tCut = wf(1, 'the cut'), tPick = wf(3, 'two six');
  const tA = wf(8, 'is a', 1), half = wf(6, 'one half');
  const sides: [number, number, number, number][] = [[220, 240, 780, 240], [780, 240, 780, 800], [780, 800, 220, 800], [220, 800, 220, 240]];
  const long = Math.max(beat(f, wf(2, 'cut'), 1, 24), beat(f, wf(5, 'two long'), 1, 30));
  const c1 = 1 - ease(f, L[5] - 6, 8); // column of lines 1–4
  const copy = (i: number) => on(wf(8, 'fourth') + i * 8);
  const tW = wf(7, 'the whole');
  const p1 = 1 - ease(f, wf(7, 'two times') - 8, 8); // sides page, then area page
  return (
    <>
      <Svg>
        <Square cut={cut} />
        <rect x={220} y={240} width={140} height={560} fill={TEAL} opacity={0.55 * on(wf(7, 'its area'))} />
        <rect x={220} y={240} width={560} height={560} fill={HL} opacity={0.3 * beat(f, tW, 1, 30)} />
        {range(3).map((i) => <rect key={i} x={360 + 140 * i} y={240} width={140} height={560} fill="#a9e6df" stroke={TEAL_D} strokeWidth={5} strokeDasharray="16 12" opacity={copy(i)} />)}
        <Trace x={220} w={200} col={TEAL} p={ease(f, wf(1, 'trace'), 22)} o={pen} />
        <Trace x={420} w={360} col={PUR} p={ease(f, wf(1, 'rectangles'), 26)} o={pen} />
        {sides.map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={HL} strokeWidth={18} strokeLinecap="round" opacity={on(tAll + i * 5, L[2] - 4)} />)}
        <line x1={cut} y1={240} x2={cut} y2={800} stroke={HL} strokeWidth={18} strokeLinecap="round" opacity={Math.max(beat(f, tCut, 2, 16), long)} />
        <line x1={220} y1={240} x2={220} y2={800} stroke={HL} strokeWidth={18} strokeLinecap="round" opacity={long} />
        <rect x={220} y={240} width={560} height={560} fill="none" stroke={C.ink} strokeWidth={8} opacity={on(wf(8, 'fourth'))} />
        <Lb x={290} y={520} rot={-90} s={52} col={TEAL_D} o={on(wf(4, 'five'), wf(7, 'its area'))}>perimeter 5</Lb>
        <Lb x={585} y={520} s={52} col={PUR} o={on(wf(4, 'seven'), wf(8, 'fourth') - 6)}>perimeter 7</Lb>
        <Lb x={186} y={520} s={62} o={on(wf(5, 'two each'))}>2</Lb>
        <Lb x={396} y={640} s={62} o={on(wf(5, 'two each') + 6, wf(8, 'fourth') - 6)}>2</Lb>
        <Lb x={290} y={520} s={90} o={on(wf(7, 'one the'), undefined)}>1</Lb>
        {/* 12 equal parts */}
        <g opacity={c1}>
          {range(12).map((i) => <rect key={i} x={960 + i * 68} y={385} width={62} height={62} rx={10} fill={i < 5 ? TEAL : PUR} opacity={i < 5 ? on(wf(3, 'five') + i * 2) : on(wf(3, 'seven') + (i - 5) * 2)} />)}
        </g>
      </Svg>
      <T x={90} y={138} s={48} k="dash" col={C.muted} o={1 - ease(f, L[4], 10)}>not to scale</T>
      <Pick x={600} y={175} s={96} n={2} pre="side" show={wf(0, 'no lengths')} t={tPick} />
      {[0, 1].map((i) => <T key={i} x={290} y={i ? 690 : 250} s={56} c o={on(half + i * 8)}><Fr n={1} d={2} /></T>)}

      <T x={960} y={160} k="chip" col={C.primary} o={on(wf(0, 'ratio'), L[1] - 4)}>a ratio, a fraction</T>
      <T x={1470} y={160} k="chip" col={C.primary} o={on(wf(0, 'no lengths'), L[1] - 4)}>no lengths</T>
      <T x={960} y={290} s={60} col={PUR} o={on(wf(0, 'pick'), L[1] - 4)}>pick the side of the square</T>
      <T x={960} y={150} s={58} o={on(wf(1, 'both'), L[5] - 6)}>both rectangles together:</T>
      <T x={960} y={250} s={62} col="#2563eb" o={on(tAll + 7, L[5] - 6)}>4 sides</T>
      <T x={1190} y={250} s={62} col="#2563eb" o={on(wf(1, 'twice'), L[5] - 6)}>+ 2 cuts</T>
      <T x={1450} y={250} s={62} col="#2563eb" o={on(wf(2, 'six'), L[5] - 6)}>= 6 sides</T>
      <Eq x={960} y={470} o={c1} ps={[['5', on(wf(3, 'five')), TEAL_D], ['+\\;7', on(wf(3, 'seven')), PUR], ['=12\\text{ parts}', on(wf(3, 'twelve equal'))]]} />
      <Eq x={960} y={600} o={c1} s={68} ps={[['6\\times2', on(wf(3, 'sides of two'))], ['=12', on(wf(3, 'make twelve', 1))]]} />
      <T x={960} y={710} s={56} col={PUR} o={on(wf(4, 'exactly')) * c1}>one part = 1</T>

      <T x={960} y={115} s={56} col={TEAL_D} o={on(L[5])}>smaller rectangle</T>
      <Eq x={960} y={215} s={62} o={p1} ps={[['2+2', on(wf(5, 'two each'))], ['=4', on(wf(5, 'four'))], ['\\text{ of the }5', on(wf(5, 'of the five'))]]} />
      <Eq x={960} y={330} s={62} o={p1} ps={[['5-4', on(L[6])], ['=1', on(wf(6, 'left'))], ['\\;\\rightarrow\\;\\dfrac12\\text{ each}', on(half)]]} />
      <Eq x={960} y={195} s={60} ps={[['\\text{its area: }2', on(wf(7, 'two times'))], ['\\times\\;\\dfrac12', on(wf(7, 'one half'))], ['=1', on(wf(7, 'one the'))]]} />
      <Eq x={960} y={375} s={60} ps={[['\\text{whole square: }', on(tW)], ['2\\times2', on(wf(7, 'two times two'))], ['=4', on(wf(7, 'four'))]]} />
      <Eq x={960} y={490} s={64} ps={[['1\\text{ out of }4', on(wf(8, 'out of'))], ['=\\dfrac14', on(wf(8, 'one fourth'))]]} />
      <Chs x={960} y={705} items={CH3} o={on(L[8])} right={tA} ri={0} />
      <Chime at={tA} />
      <Confetti x={1040} y={710} start={tA} seed={4} />
    </>
  );
};

export const Ex3Check: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const L3 = scene.lines[3].from;
  const a = 1 - on(L3 - 6);
  const L1 = scene.lines[1].from;
  const rows: [number, number, React.ReactNode, number][] = [
    [1, wf(0, 'b'), 'small ÷ big, not ÷ square', wf(0, 'compares')],
    [2, wf(1, 'c'), 'compares perimeters, not areas', wf(1, 'compare')],
    [3, wf(1, 'd'), 'compares perimeters, not areas', wf(1, 'compare')],
    [4, wf(2, 'e'), 'the bigger rectangle', wf(2, 'bigger')],
  ];
  return (
    <>
      <Svg>
        <g opacity={a}>
          <Square x={120} y={250} s={480} cut={240} />
          <rect x={240} y={250} width={360} height={480} fill={RED} opacity={0.22 * on(wf(2, 'bigger'))} />
          <Lb x={180} y={490} s={80} col={TEAL_D} o={on(wf(0, 'small'), L1 - 4) + on(wf(2, 'three'))}>1</Lb>
          <Lb x={420} y={490} s={80} col={PUR} o={on(wf(0, 'big'), L1 - 4) + on(wf(2, 'three'))}>3</Lb>
          <Lb x={180} y={490} rot={-90} s={52} col={TEAL_D} o={on(wf(1, 'five'), scene.lines[2].from)}>perimeter 5</Lb>
          <Lb x={420} y={490} s={52} col={PUR} o={on(wf(1, 'sevenths'), scene.lines[2].from)}>perimeter 7</Lb>
        </g>
        <g opacity={on(L3)}>
          <Square x={180} y={550} s={240} cut={240} />
          <Lb x={300} y={510} s={54}>side 2</Lb>
        </g>
        <g opacity={on(wf(3, 'side four'))}>
          <Square x={560} y={310} s={480} cut={680} />
          <Lb x={800} y={270} s={54}>side 4</Lb>
          <Lb x={620} y={550} s={80} col={TEAL_D} o={on(wf(3, 'four and'))}>4</Lb>
        </g>
      </Svg>
      {rows.map(([i, t, why, tw]) => (
        <div key={i} style={{ position: 'absolute', left: 680, top: 145 + (i - 1) * 165, display: 'flex', gap: 34, alignItems: 'center', opacity: a * (0.35 + 0.65 * on(t)), fontSize: 54, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
          <Choice i={i} n={CH3[i][0]} d={CH3[i][1]} state={on(t) > 0.5 ? 'red' : undefined} />
          <span style={{ opacity: on(tw) }}>{why}</span>
        </div>
      ))}
      <T x={1130} y={300} s={60} col={TEAL_D} o={on(wf(3, 'four and'))}>small: 4</T>
      <T x={1130} y={385} s={60} o={on(wf(3, 'sixteen'))}>square: 16</T>
      <Eq x={1130} y={480} s={68} ps={[['\\dfrac{4}{16}', on(wf(3, 'sixteen') + 8)], ['=\\dfrac14', on(wf(3, 'one fourth'))]]} />
      <T x={1130} y={690} s={50} w={560} col={PUR} o={on(wf(3, 'still'))}>lengths × 2, areas × 4, same fraction</T>
    </>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const t2 = wf(4, 'two') + 8; // trap 1's result stays 2 s
  const o1 = 1 - on(t2 - 6), o2 = on(t2, L[8] - 6), o3 = on(L[8]);
  const head = (n: number, s: string) => <T x={130} y={135} s={54} k="solid" col={RED}>{`Trap ${n}: ${s}`}</T>;
  // trap 1: 30 choir kids, 40 px each, 6 per block
  const t12 = wf(3, 'twelve'), tSix = wf(3, 'is six', 1), tFive = wf(3, 'five parts');
  // trap 2: one cup = 32 px in both jars
  const pour = (t: number) => 3 * ease(f, t, 16);
  const tCan = wf(9, "that can't"), tEnd = wf(10, 'pick');
  const barO = on(wf(1, 'two fifths'), L[2] - 6) + on(L[3]);
  const o3a = 1 - on(tEnd - 6);
  return (
    <>
      <Card y={122} h={716} bar={RED} />
      <div style={{ opacity: o1 }}>
        {head(1, 'a real amount is given')}
        {(['number of kids', '$', 'inches']).map((s, i) => <T key={s} x={[480, 960, 1360][i]} y={430} s={64} k="chip" col={RED} c o={on([wf(0, 'gives'), wf(0, 'real'), wf(0, 'amount')][i], L[1] - 6)}>{s}</T>)}
        <T x={150} y={245} s={56} o={on(L[1])}><Fr n={2} d={5} /> of a choir are boys. <span style={{ opacity: on(wf(1, 'there are')) }}>There are <Hi at={wf(1, 'twelve')}>12 boys</Hi>.</span> <span style={{ opacity: on(wf(1, 'how many')) }}>How many kids?</span></T>
        <Pick x={300} y={480} n={100} unit="kids" show={L[2]} t={wf(2, 'one hundred')} out={L[3] - 6} />
        <Eq x={480} y={410} s={68} o={1 - on(L[3] - 6)} ps={[['\\dfrac25\\times100', on(wf(2, "you'd"))], ['=40\\text{ boys}', on(wf(2, 'forty'))]]} />
        <Eq x={1210} y={435} s={72} col={RED} o={1 - on(L[3] - 6)} ps={[['40\\ne12', on(wf(2, 'not'))]]} />
        <Mk x={1580} y={440} s={76} o={on(wf(2, 'not') + 6, L[3] - 6)} />
        <T x={960} y={640} s={60} col={RED} c o={on(wf(2, 'the size'), L[3] - 6)}>the size is already fixed</T>
        <Svg>
          <g opacity={barO}>
            {range(5).map((i) => (
              <g key={i}>
                <rect x={360 + i * 240} y={450} width={240} height={100} fill={i < 2 ? '#e6e1ff' : '#eceef3'} stroke={i < 2 ? PUR : '#8a91a0'} strokeWidth={5} />
                {range(6).map((j) => <Kid key={j} x={380 + i * 240 + j * 40} y={495} s={0.85} col={i < 2 ? PUR : '#6b7280'} o={i < 2 ? on(t12 + (i * 6 + j)) : on(tFive + (i - 2) * 8)} />)}
              </g>
            ))}
          </g>
          <path d="M 366 436 V 416 H 834 V 436" fill="none" stroke={PUR} strokeWidth={6} opacity={barO * on(wf(1, 'twelve'))} />
          <Lb x={600} y={373} s={58} col={PUR} o={barO * on(wf(1, 'twelve'))}>12 boys</Lb>
          {range(5).map((i) => <Lb key={i} x={480 + i * 240} y={592} s={58} o={i < 2 ? on(tSix + i * 6) : on(tFive + (i - 2) * 8)}>6</Lb>)}
        </Svg>
        <Eq x={420} y={655} s={66} ps={[['12\\div2', on(wf(3, 'one part'))], ['=6', on(tSix)]]} />
        <Eq x={1020} y={655} s={66} ps={[['5\\times6', on(tFive)], ['=30\\text{ kids}', on(wf(3, 'thirty'))]]} />
        <T x={1130} y={140} s={48} k="chip" col={C.primary} o={on(wf(3, 'equal'))}>Core Formula: Ratios</T>
      </div>
      <div style={{ opacity: o2 }}>
        {head(2, 'a fixed amount is added')}
        <Svg>
          <Jar x={300} y={620} size={9} u={32} base={4.5} add={0} ticks={false} o={on(wf(4, 'half full'))} />
          <Arrow x1={300} y1={345} x2={300} y2={455} p={on(wf(4, 'three'))} col={C.blue} />
          <Jar x={720} y={620} size={12} u={32} base={6 * on(wf(5, 'six'))} add={pour(wf(5, 'three'))} o={on(wf(5, 'twelve cup'))} />
          <Jar x={1330} y={620} size={6} u={32} base={3 * on(wf(6, 'three'))} add={pour(wf(6, 'plus three', 1) + 4)} o={on(wf(6, 'six cup'))} />
        </Svg>
        <T x={300} y={240} s={54} col={C.blue} c o={on(wf(4, 'three'))}>+ 3 cups</T>
        <T x={300} y={645} s={54} c o={on(wf(4, 'how full'))}>How full?</T>
        <Pick x={720} y={682} s={86} n={12} unit="cups" show={L[5]} t={wf(5, 'twelve cup')} />
        <Pick x={1330} y={682} s={86} n={6} unit="cups" show={L[6]} t={wf(6, 'six cup')} />
        <Eq x={850} y={365} ps={[['6+3', on(wf(5, 'six plus'))], ['=9', on(wf(5, 'nine'))]]} />
        <Eq x={850} y={465} ps={[['\\dfrac{9}{12}', on(wf(5, "that's"))], ['=\\dfrac34', on(wf(5, 'three fourths'))]]} />
        <Eq x={1460} y={365} ps={[['3+3', on(wf(6, 'three plus'))], ['=6', on(wf(6, 'six cups'))]]} />
        <Eq x={1460} y={465} ps={[['\\dfrac{6}{6}', on(wf(6, "that's"))], ['=\\text{full}', on(wf(6, 'full'))]]} />
        <Eq x={1250} y={183} s={68} col={RED} ps={[['\\dfrac34', on(wf(7, 'two answers'))], ['\\ne', on(wf(7, 'two answers'))], ['\\text{full}', on(wf(7, 'two answers'))]]} />
        <T x={960} y={746} s={50} k="solid" col={RED} c o={on(wf(7, "you can't"))}>you can't pick: the size of the jar is missing</T>
      </div>
      <div style={{ opacity: o3 }}>
        {head(3, 'picking two linked numbers')}
        <Svg>
          <g opacity={o3a}>
            {range(10).map((i) => <Kid key={i} x={260 + i * 64} y={440} s={1.3} col={TEAL} o={on(wf(8, 'ten') + 8 + i)} ring={i >= 6 ? on(wf(9, 'four kids')) : 0} />)}
            {range(8).map((i) => <Kid key={i} x={1130 + i * 64} y={440} s={1.3} col={PUR} o={on(wf(8, 'eight') + 8 + i)} ring={i < 6 ? on(wf(9, 'six kids')) : 0} />)}
          </g>
          <Arrow x1={885} y1={380} x2={560} y2={560} p={on(wf(10, 'let'), undefined, 14)} col={TEAL} />
          <Arrow x1={960} y1={408} x2={960} y2={560} p={on(wf(10, 'decide'), undefined, 14)} />
          <Arrow x1={1035} y1={380} x2={1360} y2={560} p={on(wf(10, 'question'), undefined, 14)} col={PUR} />
        </Svg>
        <Pick x={548} y={300} n={10} unit="singers" show={wf(8, 'two linked')} t={wf(8, 'ten')} out={tEnd - 6} />
        <Pick x={1354} y={300} n={8} unit="dancers" show={wf(8, 'two linked')} t={wf(8, 'eight')} out={tEnd - 6} />
        <Eq x={548} y={540} c o={o3a} ps={[['\\dfrac25\\times10', on(wf(9, 'two fifths'))], ['=4\\text{ both}', on(wf(9, 'four kids'))]]} />
        <Eq x={1354} y={540} c o={o3a} ps={[['\\dfrac34\\times8', on(wf(9, 'three quarters'))], ['=6\\text{ both}', on(wf(9, 'six kids'))]]} />
        <Eq x={930} y={710} s={84} col={RED} c o={o3a} ps={[['4\\ne6', on(tCan)]]} />
        <Mk x={1085} y={722} s={76} o={on(tCan) * o3a} />
        <Pick x={960} y={320} s={140} n="#" show={tEnd} t={wf(10, 'one number')} />
        <T x={620} y={280} s={60} o={on(wf(10, 'one number'))}>one pick</T>
        <T x={480} y={585} s={64} col={TEAL_D} c o={on(wf(10, 'let') + 8)}>singers</T>
        <T x={960} y={585} s={64} c o={on(wf(10, 'decide') + 8)}>the club</T>
        <T x={1440} y={585} s={64} col={PUR} c o={on(wf(10, 'question') + 8)}>dancers</T>
        <T x={960} y={710} s={56} col={C.muted} c o={on(wf(10, 'rest'))}>the question decides the rest</T>
      </div>
    </>
  );
};

export const Tips: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const [, L1, L2] = scene.lines.map((l) => l.from);
  const t1 = wf(1, 'number') + 6; // the 12 of tip 1 stays 2 s
  const o0 = 1 - on(t1 - 6), o1 = on(t1, L2 - 6), o2 = on(L2);
  const t100 = wf(0, 'one hundred');
  return (
    <>
      <div style={{ opacity: o0 }}>
        <Card y={150} h={300} o={on(0)} /><Card y={500} h={300} o={on(wf(0, 'for thirds'))} />
        <T x={330} y={245} s={84} o={on(wf(0, 'percents'))}>percents %</T>
        <Svg><Arrow x1={880} y1={300} x2={1080} y2={300} p={on(wf(0, 'start'), undefined, 14)} /><Arrow x1={1360} y1={650} x2={1500} y2={650} p={on(wf(0, 'four'), undefined, 14)} /></Svg>
        <Pick x={1260} y={300} s={150} n={100} show={wf(0, 'start')} t={t100} />
        <T x={200} y={585} s={76} o={on(wf(0, 'thirds'))}><Fr n={1} d={3} /><span style={{ opacity: on(wf(0, 'quarters')) }}> and <Fr n={1} d={4} /></span></T>
        <Svg><Arrow x1={620} y1={650} x2={800} y2={650} p={on(wf(0, 'multiply'), undefined, 14)} /></Svg>
        <Eq x={900} y={595} s={90} ps={[['3', on(wf(0, 'three times'))], ['\\times\\;4', on(wf(0, 'four'))]]} />
        <Pick x={1610} y={650} s={150} n={12} show={wf(0, 'four')} t={wf(0, 'twelve')} />
      </div>
      <div style={{ opacity: o1 }}>
        <Card y={150} h={330} />
        <Pick x={330} y={310} s={130} n={10} show={t1} t={wf(1, 'ten')} />
        <Eq x={500} y={240} s={76} ps={[['\\dfrac13\\text{ of }10', on(wf(1, 'one third'))], ['=\\dfrac{10}{3}', on(wf(1, 'ten') + 12)]]} />
        <T x={1130} y={235} s={62} col="#15803d" o={on(wf(1, "isn't wrong"))}>not wrong,</T>
        <T x={1130} y={320} s={62} col={C.muted} o={on(wf(1, 'not easy'))}>just messy</T>
        <Svg><Arrow x1={330} y1={500} x2={330} y2={590} p={on(wf(1, 'try'), undefined, 12)} /></Svg>
        <Pick x={330} y={690} s={130} n={12} show={wf(1, 'try')} t={wf(1, 'another')} />
        <Eq x={500} y={620} s={76} ps={[['\\dfrac13\\text{ of }12', on(wf(1, 'another') + 6)]]} />
        <T x={900} y={650} s={62} col="#15803d" o={on(wf(1, 'another') + 10)}>easy!</T>
      </div>
      <div style={{ opacity: o2 }}>
        <T x={960} y={140} s={64} c o={on(wf(2, 'allowed'))}>Am I allowed to pick?</T>
        <Svg>
          <Jar x={520} y={620} size={12} u={30} base={6} add={3} o={on(wf(2, 'pick'))} />
          <Jar x={1240} y={620} size={6} u={30} base={3} add={3} o={on(wf(2, 'second'))} />
        </Svg>
        <Pick x={520} y={688} s={90} n={12} unit="cups" show={wf(2, 'allowed')} t={wf(2, 'pick')} />
        <Pick x={1240} y={688} s={90} n={6} unit="cups" show={wf(2, 'test')} t={wf(2, 'second')} />
        <Eq x={680} y={400} s={84} ps={[['\\dfrac34', on(wf(2, 'answer'))]]} />
        <Eq x={1400} y={440} s={84} ps={[['\\text{full}', on(wf(2, 'answer') + 6)]]} />
        <Mk x={930} y={425} s={100} o={on(wf(2, 'changes'))} />
        <T x={960} y={752} s={60} col={RED} c o={on(wf(2, "you can't"))}>the answer changes → you can't pick</T>
      </div>
    </>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const sig: [string, number][] = [['only fractions, percents or ratios', wf(0, 'only')], ['asks for one of them too', wf(0, 'ratios')], ['no real amount', wf(0, 'no real')]];
  const stp: [string, number][] = [['No real amount?', wf(1, 'check')], ['Pick one number that divides well', wf(1, 'pick one')], ['Work it through', wf(1, 'work')], ['Back to a fraction, percent or ratio', wf(1, 'turn')]];
  const list = (x: number, w: number, head: string, col: string, items: [string, number][], num: boolean, t: number) => (
    <div style={{ position: 'absolute', left: x, top: 245, width: w, opacity: on(t) }}>
      <div style={{ fontSize: 48, fontWeight: 900, letterSpacing: 3, color: col }}>{head}</div>
      {items.map(([s, tt], i) => <div key={s} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.38, whiteSpace: 'nowrap', opacity: on(tt) }}><span style={{ color: col, fontWeight: 900 }}>{num ? `${i + 1}. ` : '● '}</span>{s}</div>)}
    </div>
  );
  return (
    <>
      <Card x={80} y={125} w={1760} h={712} o={on(0)} />
      <T x={130} y={145} s={76} col={PUR} o={on(4)}>Pick an easy number</T>
      {list(130, 800, 'SIGNALS', C.primary, sig, false, wf(0, 'signals'))}
      {list(965, 860, 'STEPS', PUR, stp, true, wf(1, 'steps'))}
      <div style={{ position: 'absolute', left: 130, top: 610, display: 'flex', gap: 90, fontSize: 54, fontWeight: 900 }}>
        {([['100', '', 'kids', wf(1, 'pick one')], ['6', '', 'do both', wf(1, 'divides')], ['2', 'side', '', wf(1, 'work')]] as [string, string, string, number][]).map(([n, a, b, t]) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: on(t) }}>{a}<Coin n={n} s={92} />{b}</div>
        ))}
      </div>
      <T x={130} y={735} s={60} o={on(wf(2, 'no amount'))}>No amount given? <span style={{ color: PUR, opacity: on(wf(2, 'then the choice')) }}>You choose it.</span></T>
      <SignOff start={wf(2, 'pick wisely')} text="Pick wisely!" />
    </>
  );
};
