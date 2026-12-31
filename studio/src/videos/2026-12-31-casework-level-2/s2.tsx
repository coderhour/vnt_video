import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import FIG from './figures.json';
import { Badge, CC, Card, Chs, DK, Die, Fork, GOLD, GREY, Hi, LIVE, Lb, Mk, P, RED, Roll, Snd, Svg, T, TICK, at, beat, face, tw, useOn, wordsOf } from './kit';

// ---------- example 1 ----------
export const DX = [660, 860, 1060, 1260];
export const Box: React.FC<{ x: number; y: number; v?: string; hot?: number; lock?: boolean; q?: number; p?: number }> = ({ x, y, v, hot = 0, lock, q = 130, p = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + 0.1 * hot})`}><rect x={-q / 2} y={-q / 2} width={q} height={q} rx={20} fill={lock ? '#dcf7ec' : '#fff'} stroke={lock ? LIVE : hot > 0.1 ? GOLD : GREY} strokeWidth={7} />{v && <Lb x={0} y={4} s={q * 0.62} o={p}>{v}</Lb>}</g>
);
/** a + b + c, each part from its own frame; ring = index of the repeated digit, circled from rt. */
const Sum: React.FC<{ x: number; y: number; d: number[]; ts: number[]; ring?: number; rt?: number; s?: number; tail?: string; tt?: number }> = ({ x, y, d, ts, ring, rt = 1e6, s = 56, tail, tt = 1e6 }) => {
  const on = useOn();
  const bad = ring !== undefined;
  return (
    <g>
      {d.map((n, i) => <g key={i} opacity={on(ts[i])}>{i > 0 && <Lb x={x + i * 100 - 50} y={y} s={s * 0.85} col={C.muted}>+</Lb>}<Lb x={x + i * 100} y={y + 2} s={s} col={bad && on(rt) > 0.5 ? RED : C.ink}>{n}</Lb></g>)}
      {bad && <circle cx={x + ring * 100} cy={y} r={30} fill="none" stroke={RED} strokeWidth={6} opacity={on(rt)} />}
      {tail && <Lb x={x + 250} y={y + 2} s={s} col={DK} a="start" o={on(tt)}>{tail}</Lb>}
    </g>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const split = wf(2, 'split'), dead = wf(3, 'dead'), five = wf(4, 'five');
  const Y = 345, lab = 247;
  const rules: [string, number, number][] = [['4 digits', wf(0, 'four digit'), 0], ['multiple of 5', wf(0, 'multiples'), 1], ['all different', wf(0, 'four different'), 2], ['add up to 26', wf(0, 'add up'), 3]];
  const t9 = wf(5, 'nine'), rep = wf(5, 'repeat'), no9 = wf(6, 'without'), t7 = wf(7, 'six orders');
  const e1 = [t9, wf(5, 'eight'), wf(5, 'four')], b1 = wf(5, 'nine and three'), b2 = wf(5, 'or seven', 1);
  const e2 = [wf(6, 'eight'), wf(6, 'seven'), wf(6, 'six')];
  // what the boxes show
  const g = f >= t7 ? Math.floor((f - t7) / 8) : -1;
  const ord = g >= 0 && g < 6 ? FIG.orders[0][g] : g >= 6 && g < 12 ? FIG.orders[1][g - 6] : g >= 12 ? FIG.orders[1][5] : '';
  const zero = f >= wf(3, 'zero') && f < L[4];
  const dig = (i: number): [string | undefined, number] => {
    if (i === 3) return zero ? ['0', on(wf(3, 'zero'))] : f >= five ? ['5', on(five)] : [undefined, 0];
    if (zero) return ['987'[i], on([wf(3, 'nine'), wf(3, 'eight'), wf(3, 'seven')][i])];
    return ord ? [ord[i], 1] : [undefined, 0];
  };
  const qx = tw(f, [[0, DX[0]], [L[1] + 78, DX[1]], [L[1] + 98, DX[2]], [L[1] + 118, DX[3]], [L[1] + 138, DX[0]]], 12)[0];
  const x12 = wf(7, 'twelve');
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 125, display: 'flex', justifyContent: 'center', gap: 26 }}>
        {rules.map(([s, t, i]) => <div key={s} style={{ opacity: on(t), background: '#fff', border: `5px solid ${f >= wf(1, 'several') && beat(f, wf(1, 'several') + i * 7, 1, 22) > 0.2 ? LIVE : C.line}`, borderRadius: 20, padding: '2px 26px', fontSize: 50, fontWeight: 900 }}><Hi at={wf(1, 'several') + i * 7}>{s}</Hi></div>)}
      </div>
      <Svg>
        {DX.map((x, i) => { const [v, p] = dig(i); return <Box key={x} x={x} y={Y} v={v} p={p} lock={i === 3 && f >= split} hot={i === 0 ? beat(f, wf(2, 'first'), 2) : i === 3 ? beat(f, wf(2, 'last'), 2) : 0} />; })}
        <Lb x={qx} y={lab} s={66} col="#b98500" o={on(wf(1, 'which'), L[2] - 2)}>?</Lb>
        <Lb x={DX[0]} y={lab} s={50} o={on(wf(2, 'nine'), L[3] - 4)}>9 options</Lb>
        <Lb x={DX[3] + 20} y={lab} s={50} col={DK} o={on(wf(2, 'two'), L[3] - 4)}>2 options</Lb>
        <Lb x={DX[3] + 90} y={Y} s={56} col={DK} a="start" o={on(wf(2, 'zero'), L[3] - 4)}>0 or 5</Lb>
        {f < L[2] && <Lb x={960} y={600} s={76} col={C.violet} o={on(wf(0, 'how many'), L[2] - 6)}>How many numbers?</Lb>}
        <Fork x={DX[3]} y={Y + 68} to={[[330, 478], [1260, 478]]} p={ease(f, split, 14)} />
        <CC x={80} y={478} w={500} h={352} title="ends in 0" s={56} o={on(split + 10)} dead={on(dead)} st={[250, 282, 1.05]}>
          <P x={250} y={118} s={60} ps={[['9 ', on(wf(3, 'nine'))], ['+ 8 ', on(wf(3, 'plus eight'))], ['+ 7 ', on(wf(3, 'plus seven'))], ['= 24', on(wf(3, 'twenty four'))]]} />
          <Lb x={250} y={187} s={54} col={RED} o={on(wf(3, 'twenty four') + 14)}>less than 26</Lb>
        </CC>
        <CC x={640} y={478} w={1200} h={352} title="ends in 5" s={56} o={on(split + 14)}>
          <Lb x={350} y={48} s={52} a="start" o={on(wf(4, 'other three'))}>other three:</Lb>
          <Lb x={665} y={48} s={52} col={DK} a="start" o={on(wf(4, 'twenty one'))}>add up to 21</Lb>
          <g opacity={on(wf(4, 'none is'), t7 - 8)}><rect x={1050} y={14} width={68} height={68} rx={12} fill="#fff" stroke={GREY} strokeWidth={5} /><Lb x={1084} y={50} s={48}>5</Lb><path d="M1046 86 L1122 10" stroke={RED} strokeWidth={9} strokeLinecap="round" /></g>
        </CC>
        <CC x={672} y={582} w={600} h={230} title="with a 9" s={48} o={on(t9 - 6)} n={6} tp={on(t7)} hot={g >= 0 && g < 6 ? 1 : 0}>
          <Sum x={60} y={104} d={[9, 8, 4]} ts={e1} tail="= 21" tt={wf(5, 'four') + 8} s={54} />
          {/* every other pair that makes 12; the voice skips 6 + 6, so it only shows here */}
          <Sum x={55} y={186} d={[9, 3]} ts={[b1, wf(5, 'three')]} ring={0} rt={rep} s={52} />
          <Sum x={245} y={186} d={[7, 5]} ts={[b2, wf(5, 'five')]} ring={1} rt={rep + 5} s={52} />
          <Sum x={435} y={186} d={[6, 6]} ts={[rep, rep]} ring={1} rt={rep + 10} s={52} />
          {[b2, rep].map((t, i) => <line key={i} x1={200 + i * 190} x2={200 + i * 190} y1={158} y2={214} stroke={C.line} strokeWidth={5} opacity={on(t)} />)}
        </CC>
        <CC x={1300} y={582} w={510} h={230} title="no 9" s={48} o={on(no9)} n={6} tp={on(t7 + 4)} hot={g >= 6 && g < 12 ? 1 : 0}>
          <Sum x={60} y={104} d={[8, 7, 6]} ts={e2} tail="= 21" tt={wf(6, 'twenty one')} s={54} />
          <Lb x={60} y={186} s={48} a="start" col={C.muted} o={on(wf(6, 'biggest'))}>the biggest three</Lb>
        </CC>
        <P x={1610} y={Y} s={76} ps={[['2', on(wf(7, 'two times'))], [' × 6', on(wf(7, 'times six'))], [' = 12', on(x12), DK]]} />
        <Lb x={DX[0] - 110} y={Y} s={52} a="end" o={on(wf(7, 'two groups'))}>2 groups</Lb>
      </Svg>
      <Snd at={dead} src={TICK} v={0.25} /><Snd at={x12 + 6} />
    </>
  );
};

// ---------- example 2 ----------
const CH2 = ['16', '22', '24', '25', '27'];
const Q2: React.FC<{ b?: number; c?: number }> = ({ b = -9, c = -9 }) => {
  const on = useOn();
  return <>Roll a red, a white and a blue die: <span style={{ opacity: on(b) }}>216 rolls.</span> <span style={{ opacity: on(c) }}>In how many is one number equal to the <span style={{ color: C.violet }}>product of the other two</span>?</span></>;
};
const LAB = ['red', 'white', 'blue'];

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const t = [wf(0, 'red'), wf(0, 'white'), wf(0, 'blue')];
  const stop = wf(1, 'one number'), eq = wf(1, 'product');
  return (
    <>
      <Card o={on(-9)} s={54}><Q2 b={wf(0, 'two hundred')} c={wf(1, 'in how')} /></Card>
      <Svg>
        {[2, 3, 6].map((v, i) => { const run = f < stop + i * 5; return <g key={i}><Die v={run ? face(f + 9, i) : v} x={600 + i * 360} y={450} s={150} c={(['r', 'w', 'b'] as const)[i]} rot={run ? 9 * Math.sin(f * 0.35 + i) : 0} hot={beat(f, t[i], 1, 20)} /><Lb x={600 + i * 360} y={565} s={50} o={on(t[i])}>{LAB[i]}</Lb></g>; })}
        <P x={960} y={655} s={68} ps={[['6 = ', on(eq - 6)], ['2 × 3', on(eq)]]} />
      </Svg>
      <Chs y={738} items={CH2} o={on(170)} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card w={1240} s={50}><Q2 /></Card>
      <Svg>{[2, 3, 6].map((_, i) => <g key={i}><Die v={face(Math.floor(f / 6) * 6, i)} x={410 + i * 310} y={485} s={140} c={(['r', 'w', 'b'] as const)[i]} /><Lb x={410 + i * 310} y={600} s={48}>{LAB[i]}</Lb></g>)}</Svg>
      <Chs x={720} y={720} items={CH2} s={54} />
      <Countdown scene={scene} seconds={5} x={1620} y={440} tick={TICK} />
    </>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const dead = wf(1, 'dead'), so = wf(1, 'so the');
  const spl = wf(0, 'split');
  const slim = (i: number) => [105 + i * 290, 300, 260, 330];
  const r1 = tw(f, [[0, ...slim(0)], [so, 505, 300, 420, 330], [L[2], 60, 130, 1400, 710], [L[6], 60, 130, 350, 710], [L[8], 330, 330, 560, 300]], 18);
  const r2 = tw(f, [[0, ...slim(1)], [so, 995, 300, 420, 330], [L[2], 1500, 130, 360, 710], [L[6], 450, 130, 1410, 710], [L[8], 1030, 330, 560, 300]], 18);
  const small = f < L[2];
  const c1 = on(L[2] + 14, L[6] - 4), c2 = on(L[6] + 14, L[8] - 4), end = on(L[8] + 14);
  const m = wf(2, 'must match'), chg = wf(2, 'changes');
  const v = f < m ? 0 : 2 + (Math.floor((f - m) / 9) % 5);
  const all = wf(3, 'dice ones'), nt = wf(3, 'or not');
  const pw = ['twos', 'threes', 'fours', 'fives', 'sixes'].map((w) => wf(4, w));
  const h = [wf(5, 'any of'), wf(5, 'the three'), wf(5, 'dice')];
  const pos = f < h[1] ? 0 : f < h[2] ? 1 : f < h[2] + 14 ? 2 : 0; // place of the 1
  const put = (k: number) => { const r = [k, k, k]; r[pos] = 1; return r; };
  const two = [wf(6, 'two times two'), wf(6, 'is four'), wf(6, 'two times three'), wf(6, 'is six'), wf(6, 'after'), wf(6, 'too big')];
  const r3 = wf(7, 'three rolls'), r6 = wf(7, 'so six'), s224 = wf(7, 'two two'), s236 = wf(7, 'two three');
  const sum = [wf(8, 'sixteen'), wf(8, 'nine'), wf(8, 'twenty')], D = wf(8, 'd');
  const head = (n: number, r: number[]) => (small
    ? <><Lb x={r[0] + r[2] / 2} y={r[1] + 62} s={46} o={on(spl)}>smallest</Lb><Die v={n} x={r[0] + r[2] / 2} y={r[1] + 200} s={130} /></>
    : r[2] < 700 ? <><Lb x={r[0] + r[2] / 2} y={r[1] + 55} s={54}>{`case ${n}`}</Lb><Die v={n} x={r[0] + r[2] / 2} y={r[1] + 135} s={76} /></>
      : <><Lb x={r[0] + 36} y={r[1] + 55} s={54} a="start">{`case ${n}: smallest =`}</Lb><Die v={n} x={r[0] + 556} y={r[1] + 53} s={72} /></>);
  return (
    <>
      <T x={960} y={140} s={60} c k="chip" col={C.ink} o={on(-9, L[1] - 4)}><Hi at={wf(0, 'one thing')}>one thing controls the rest</Hi></T>
      <Svg>
        <P x={960} y={205} s={80} o={on(L[1], L[2] - 6)} ps={[['3 × 3', on(wf(1, 'multiply'))], [' = 9', on(wf(1, 'nine'))], [' > 6', on(dead - 6), RED]]} />
        {range(6).map((i) => {
          if (i < 2) return null;
          const [x, y, w, hh] = slim(i);
          return <CC key={i} x={x} y={y} w={w} h={hh} o={on(-5 + i * 3)} dead={on(dead + (i - 2) * 3)} drop={ease(f, so - 6 + i * 3, 20)} st={[w / 2, 200, 1]} hot={f < dead ? beat(f, wf(1, 'three or') + (i - 2) * 6, 1, 18) : 0}><Lb x={w / 2} y={62} s={46} o={on(spl)}>smallest</Lb><Die v={i + 1} x={w / 2} y={200} s={130} /></CC>;
        })}
        <CC x={r1[0]} y={r1[1]} w={r1[2]} h={r1[3]} hot={small ? beat(f, wf(1, 'one or'), 1, 20) : 0} />
        <g opacity={f >= L[2] && f < L[6] ? 0.4 : 1}><CC x={r2[0]} y={r2[1]} w={r2[2]} h={r2[3]} hot={small ? beat(f, wf(1, 'or two'), 1, 20) : 0} /></g>
        {head(1, r1)}<g opacity={f >= L[2] && f < L[6] ? 0.4 : 1}>{head(2, r2)}</g>
      </Svg>
      {/* case 1 */}
      <Svg o={c1}>
        <g opacity={on(wf(2, 'multiplying'))}>
          <Die v={1} x={520} y={300} s={110} c="r" /><Lb x={620} y={302} s={72}>×</Lb><Die v={v} x={720} y={300} s={110} c="w" /><Lb x={820} y={302} s={72} o={on(chg)}>=</Lb><Die v={v} x={920} y={300} s={110} c="b" o={on(chg)} />
          <Lb x={1010} y={302} s={56} col={DK} a="start" o={on(m)}>they match!</Lb>
        </g>
        <Fork x={720} y={364} to={[[290, 425], [975, 425]]} p={ease(f, wf(3, 'split'), 14)} />
        <CC x={90} y={425} w={400} h={390} title="all ones" tO={on(all)} s={52} o={on(wf(3, 'split') + 10)}>
          <Roll v={[1, 1, 1]} x={200} y={170} s={92} o={on(wf(4, 'all ones'))} hot={range(3).map(() => beat(f, wf(5, 'all ones'), 1, 20))} />
          <Lb x={200} y={300} s={64} col={DK} o={on(wf(4, 'just one'))}>1 roll</Lb>
        </CC>
        <CC x={520} y={425} w={910} h={390} title="not all ones" tO={on(nt)} s={52} o={on(wf(3, 'split') + 14)} n={3} tp={on(wf(5, 'the three'))}>
          {pw.map((t, i) => <Roll key={i} v={f < L[5] ? [1, i + 2, i + 2] : put(i + 2)} x={i < 3 ? 160 + i * 295 : 307 + (i - 3) * 295} y={i < 3 ? 133 : 225} s={70} o={on(t)} hot={range(3).map((k) => (f >= h[0] && f < h[2] + 14 && k === pos ? 0.8 : 0))} />)}
          <P x={455} y={330} s={68} ps={[['5', on(wf(5, 'five'))], [' × 3', on(wf(5, 'three dice'))], [' = 15', on(wf(5, 'fifteen')), DK]]} />
        </CC>
        <P x={1420} y={187} s={68} a="end" ps={[['15', on(wf(5, 'with all'))], [' + 1', on(wf(5, 'all ones'))], [' = 16', on(wf(5, 'sixteen')), DK]]} />
      </Svg>
      {/* case 2 */}
      <Svg o={on(L[6])}><Lb x={r1[0] + r1[2] / 2} y={r1[1] + (f < L[8] ? 300 : 230)} s={f < L[8] ? 100 : 90} col={DK}>16</Lb></Svg>
      <Svg o={c2}>
        {[2, 3, 4].map((k, i) => {
          const x = 560 + i * 450, a = two[i * 2], b = two[i * 2 + 1];
          return (
            <g key={k} opacity={on(a)}>
              <Die v={2} x={x} y={310} s={82} /><Lb x={x + 68} y={312} s={56}>×</Lb><Die v={k} x={x + 136} y={310} s={82} />
              <g opacity={on(k === 4 ? a + 8 : b)}><Lb x={x + 204} y={312} s={56}>=</Lb>{k < 4 ? <Die v={2 * k} x={x + 272} y={310} s={82} /> : <Lb x={x + 262} y={312} s={84} col={RED}>8</Lb>}</g>
              {k === 4 && <Mk x={x + 312} y={266} o={on(b)} s={0.9} />}
            </g>
          );
        })}
        <Lb x={1155} y={450} s={48} col={C.muted} o={on(two[0], L[7] - 6)}>2 is not the product: the others give at least 4</Lb>
        <Fork x={1155} y={372} to={[[790, 430], [1500, 430]]} p={ease(f, wf(7, 'split'), 14)} />
        <CC x={490} y={430} w={600} h={385} o={on(wf(7, 'split') + 10)}>
          <P x={300} y={52} s={56} ps={[['2, 2, 4', on(s224)]]} />
          {FIG.rolls224.map((r, i) => <Roll key={i} v={r} x={115 + i * 185} y={165} s={50} o={on(i === 0 ? s224 : r3 + (i - 1) * 7)} />)}
          <Lb x={300} y={320} s={64} col={DK} o={on(r3 + 6)}>3 rolls</Lb>
        </CC>
        <CC x={1180} y={430} w={640} h={385} o={on(wf(7, 'split') + 14)}>
          <P x={320} y={52} s={56} ps={[['2, 3, 6', on(s236)]]} />
          {FIG.rolls236.map((r, i) => <Roll key={i} v={r} x={120 + (i % 3) * 200} y={135 + Math.floor(i / 3) * 85} s={54} o={on(i === 0 ? s236 : r6 + i * 3)} />)}
          <Lb x={320} y={320} s={64} col={DK} o={on(r6 + 14)}>6 rolls</Lb>
        </CC>
        <P x={1820} y={187} s={68} a="end" ps={[['3', on(r6 + 14)], [' + 6', on(r6 + 14)], [' = 9', on(wf(7, 'nine')), DK]]} />
      </Svg>
      <Svg o={end}><Lb x={r2[0] + r2[2] / 2} y={r2[1] + 230} s={90} col={DK}>9</Lb>
        <P x={960} y={740} s={110} ps={[['16', on(sum[0])], [' + 9', on(sum[1])], [' = 25', on(sum[2]), DK]]} /></Svg>
      <Chs y={150} items={CH2} o={on(L[8] + 4)} right={[3, D]} />
      <Snd at={dead} src={TICK} v={0.25} /><Snd at={D + 4} />
      <Confetti x={1130} y={200} start={D} seed={7} />
    </>
  );
};

export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const o = (i: number) => on(i ? L[i] : -9, L[i + 1] ? L[i + 1] - 7 : undefined, 6);
  const why = (i: number, t: number, s: string) => <T x={960} y={255} s={60} c col={RED} o={on(t) * o(i)}>{s}</T>;
  const six = wf(1, 'six orders'), sw = ease(f, wf(3, 'swap'), 26), a = Math.PI * sw;
  return (
    <>
      <Chs y={132} items={CH2} s={54} red={{ 0: [0, L[1]], 1: [L[1], L[2]], 2: [L[2], L[3]], 4: [L[3], 1e6] }} />
      {why(0, wf(0, 'stops'), 'stops after case 1')}
      <Svg o={o(0)}>
        <CC x={400} y={390} w={500} h={300}><Lb x={250} y={65} s={56}>case 1</Lb><Lb x={250} y={185} s={120}>16</Lb></CC>
        <g opacity={on(wf(0, 'case'))}><rect x={1020} y={390} width={500} height={300} rx={22} fill="#fff" stroke={RED} strokeWidth={7} strokeDasharray="20 14" /><Lb x={1270} y={455} s={56}>case 2</Lb><Lb x={1270} y={575} s={64} col={RED}>missing</Lb></g>
      </Svg>
      {why(1, wf(1, 'only'), 'only 3 rolls for 2, 3, 6')}
      <Svg o={o(1)}>
        {FIG.rolls236.map((r, i) => {
          const x = 560 + (i % 3) * 400, y = 435 + Math.floor(i / 3) * 170, late = i > 2, p = on(late ? six + (i - 3) * 6 : wf(1, 'two three') + i * 6);
          return <g key={i} opacity={p}><Roll v={r} x={x} y={y} s={94} />{late && <rect x={x - 172} y={y - 66} width={344} height={132} rx={20} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="18 12" />}</g>;
        })}
        <Lb x={960} y={712} s={52} col={RED} o={on(six + 10)}>3 orders missing</Lb>
        <P x={960} y={796} s={68} ps={[['16 + 3 + ', on(wf(1, 'only'))], ['3', on(wf(1, 'only')), RED], [' = 22', on(wf(1, 'only'))]]} />
      </Svg>
      {why(2, wf(2, 'forgets'), 'forgets one roll')}
      <Svg o={o(2)}>
        <Roll v={[1, 1, 1]} x={960} y={480} s={150} o={on(wf(2, 'roll'))} hot={[0, 1, 2].map((i) => beat(f, wf(2, 'all ones') + i * 5, 1, 18))} />
        <P x={960} y={730} s={84} ps={[['25', on(L[2])], [' − 1', on(wf(2, 'twenty')), RED], [' = 24', on(wf(2, 'twenty'))]]} />
      </Svg>
      {why(3, wf(3, 'counts'), 'counts 1, 1, 1 three times')}
      <Svg o={o(3)}>
        {[0, 1, 2].map((i) => {
          const mid = 960 + 90, r = 90, on2 = i > 0; // white and blue dice trade places
          const x = on2 ? mid + (i === 1 ? -r : r) * Math.cos(a) : 780, y = on2 ? 480 + (i === 1 ? -1 : 1) * 75 * Math.sin(a) : 480;
          return <Die key={i} v={1} x={x} y={y} s={150} c={(['r', 'w', 'b'] as const)[i]} o={on(wf(3, 'all ones'))} />;
        })}
        <Lb x={1270} y={485} s={60} col={DK} a="start" o={on(wf(3, 'still'))}>same roll!</Lb>
        <P x={960} y={730} s={84} ps={[['25', on(wf(3, 'counts'))], [' + 2', on(wf(3, 'counts')), RED], [' = 27', on(wf(3, 'counts'))]]} />
      </Svg>
    </>
  );
};
