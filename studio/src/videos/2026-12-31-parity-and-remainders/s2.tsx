import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { Bd, Card, Chime, Chs, DARK, Dial, DigitRow, In, Mk, NC, Ne, OK, P, RC, RED, Row, Sieve, Svg, T, TICK, To, W, Wrong, beat, through, useOn, wordsOf } from './kit';

const PR: [number, number][] = [[5, 2], [7, 1], [11, 2], [13, 1], [17, 2], [19, 1]]; // prime, remainder ÷ 3
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const big = 1 - ease(f, L[1] - 4, 16); // the question fills the screen, then moves up
  const three = wf(2, 'three'), sq = wf(3, 'p squared'), one = wf(3, 'always leaves', 1), out = wf(5, 'every p');
  const flip = ease(f, one, 14);
  const strip = on(three + 8) * (1 - ease(f, L[6] - 6, 8));
  const l1 = on(L[1], L[2] - 6), l3 = on(L[3], L[4] - 6), l4 = on(L[4], L[6] - 6);
  const ans = wf(7, 'is one', 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, transformOrigin: '960px 135px', transform: `translateY(${big * 190}px) scale(${1 + 0.18 * big})` }}>
        <Card x={250} y={130} w={1420} h={120} o={on(0)} />
        <Row x={960} y={147} s={54} c>
          <W a={wf(0, 'how many')}>How many <Mark on={wf(1, 'primes')}><b style={{ fontWeight: 900 }}>primes</b></Mark></W><P t="p" a={wf(0, 'primes')} /><W a={wf(0, 'is p')}>make</W><Mark on={wf(1, 'a square')}><P t="p^2" a={wf(0, 'p squared')} /></Mark><P t="+\,20" a={wf(0, 'p squared')} /><W a={wf(0, 'also')}>prime?</W>
        </Row>
      </div>

      <Dial x={960} y={345} d={2} s={90} o={on(wf(1, 'two is'), L[2] - 6)} col={f >= wf(1, 'no help') ? RED : DARK} k={1 + 0.08 * beat(f, wf(1, 'no help'), 1, 16)} />
      <Row x={960} y={450} s={76} c o={l1}><W a={wf(1, 'odd p')}>odd</W><P t="p:" a={wf(1, 'odd p')} /><P t="p^2+20=" a={wf(1, 'gives')} /><W a={wf(1, 'an odd')}>odd</W></Row>
      <T x={960} y={640} s={62} col={RED} c o={on(wf(1, 'no help'), L[2] - 6)}>crosses out nothing</T>

      <Dial x={170} y={385} d={3} s={74} o={on(three, L[6] - 6)} />
      {strip > 0 && PR.map(([p, r], i) => {
        const x = 420 + i * 256, gone = f >= out;
        const back = flip > 0.5;
        const isSq = back; // 5² shows up together with its new remainder
        return (
          <div key={p} style={{ opacity: strip }}>
            <NC x={x} y={385} w={210} h={170} s={66} n={isSq ? <>{p}<sup style={{ fontSize: 40, lineHeight: 0 }}>2</sup></> : p} r={back ? 1 : r} ra={back ? -99 : wf(2, r === 1 ? 'one or' : 'or two', r === 1 ? 0 : 1) + i * 2} st={gone ? 'grey' : undefined} o={on(three + 8 + i * 4)} k={1 + 0.06 * Math.sin(Math.PI * flip)} strike={ease(f, out + i * 4, 10)} />
          </div>
        );
      })}
      <T x={1060} y={510} s={54} c o={on(wf(2, 'no prime'), L[3] - 6)}>primes above 3: never a multiple of 3</T>
      <T x={1060} y={640} s={60} c o={on(wf(2, 'so p'), L[3] - 6)}>so <In t="p" s={56} /> leaves <span style={{ opacity: on(wf(2, 'one or')) }}>1</span><span style={{ opacity: on(wf(2, 'or two')) }}> or 2</span></T>

      <Row x={560} y={510} s={66} o={l3}><P t="1^2" a={wf(3, 'one squared')} /><P t="=1" a={wf(3, 'is one', 1)} /></Row>
      <Bd r={1} x={1240} y={563} s={78} a={wf(3, 'is one', 1) + 6} />
      <Row x={560} y={620} s={66} o={l3}><P t="2^2" a={wf(3, 'two squared')} /><P t="=4" a={wf(3, 'four')} /><P t="=3+1" a={wf(3, 'and that')} /></Row>
      <Bd r={1} x={1240} y={673} s={78} a={wf(3, 'one again')} />
      {f >= L[4] - 6 && <div style={{ position: 'absolute', left: 1180, top: 510, width: 130, height: 220, background: C.bg }} />}
      <Row x={960} y={735} s={60} c o={l3}><P t="p^2" a={sq} /><W a={wf(3, 'always')}>always leaves</W><W a={one}>1</W></Row>

      <div style={{ opacity: l4 }}>
        {([['p^2', 1, 640, L[4]], ['20', 2, 960, wf(4, 'twenty')]] as const).map(([t, r, x, a]) => (
          <div key={t}><Row x={x} y={500} s={72} c><P t={t} a={a} /></Row><Bd r={r} x={x} y={675} s={96} a={t === '20' ? wf(4, 'two') : a} /></div>
        ))}
        <Row x={800} y={500} s={72} c><P t="+" a={wf(4, 'twenty')} /></Row>
        <Row x={800} y={620} s={72} c><P t="+" a={wf(4, 'plus')} /></Row>
        <Row x={1130} y={620} s={72} c><P t="=" a={wf(4, 'is three')} /></Row>
        <Row x={1220} y={620} s={72} c><P t="3" a={wf(4, 'three')} /></Row>
        <Row x={1310} y={620} s={72} c><P t="\to" a={wf(4, 'so the')} /></Row>
        <Bd r={0} x={1440} y={675} s={96} a={wf(4, 'multiple')} />
        <T x={1510} y={640} s={54} o={on(wf(4, 'multiple'))}>multiple of 3</T>
        <T x={960} y={760} s={58} c o={on(wf(5, 'bigger'))}>bigger than 3 <To /> <span style={{ color: RED, opacity: on(wf(5, "can't be")) }}>not prime</span><span style={{ color: RED, opacity: on(wf(5, 'is out')) }}>: every <In t="p" s={52} col={RED} /> above 3 is out</span></T>
      </div>

      <T x={960} y={285} s={60} c o={on(wf(6, 'only the'))}>primes left to test</T>
      {[{ p: 2, y: 480, a: wf(6, 'two and'), t: wf(6, 'two gives'), v: wf(6, 'gives twenty', 1), m: wf(6, 'not prime'), s: '24' }, { p: 3, y: 690, a: wf(6, 'and three', 1), t: L[7], v: wf(7, 'twenty'), m: wf(7, 'prime'), s: '29' }].map(({ p, y, a, t, v, m, s }) => (
        <div key={p}>
          <NC x={300} y={y} w={200} h={150} n={p} s={100} o={on(a)} st={f >= m ? (p === 3 ? 'ok' : 'no') : f >= a ? 'maybe' : undefined} />
          <Row x={470} y={y - 52} s={66}><P t={`${p}^2+20`} a={t} /><P t={`=${s}`} a={v} /></Row>
          <Mk x={1000} y={y - 36} s={74} ok={p === 3} o={on(m)} />
        </div>
      ))}
      <T x={1100} y={450} s={52} col={RED} o={on(wf(6, 'not prime'))}>not prime</T>
      <T x={1100} y={660} s={52} col={OK} o={on(wf(7, 'prime'))}>prime</T>
      {f >= ans && <div style={{ position: 'absolute', left: 1400, top: 470, width: 380, height: 260, borderRadius: 34, background: OK, color: '#fff', textAlign: 'center', fontWeight: 900, transform: `scale(${pop(f, ans)})`, boxShadow: '0 14px 34px rgba(23,163,74,0.35)' }}><div style={{ fontSize: 120, lineHeight: 1.2 }}>1</div><div style={{ fontSize: 60, opacity: on(wf(7, 'only p')) }}>only <In t="p=3" s={54} col="#fff" /></div></div>}
      <Chime at={ans + 6} />
    </>
  );
};

const CH2 = ['1', '2', '3', '4', '28'];
export const Ex2: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  return (
    <>
      <Card y={150} h={420} o={on(0)} />
      <T x={150} y={180} s={50} k="solid" col={DARK} o={on(wf(0, 'contest'))}>contest-style</T>
      <Row x={960} y={285} s={76} c><P t="n" a={wf(0, 'positive')} /><P t="+" a={wf(0, 'add')} /><P t="3\times" a={wf(0, 'three')} /><W a={wf(0, 'digit')}>(digit sum of <In t="n" s={72} />)</W><P t="=2034" a={wf(0, 'get two', 1)} /></Row>
      <T x={960} y={440} s={66} c o={on(wf(0, 'positive'))}><span style={{ color: C.muted }}><In t="n" s={60} col={C.muted} /> is a positive whole number.</span> <span style={{ opacity: on(wf(1, 'how')) }}>How many <In t="n" s={60} />?</span></T>
      <Chs x={440} y={660} items={CH2} gap={46} s={70} o={on(wf(1, 'numbers'))} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card y={150} h={420} w={1240} />
    <Row x={720} y={235} s={60} c><P t="n+3\times" /><W>(digit sum of <In t="n" s={57} />)</W><P t="=2034" /></Row>
    <T x={720} y={420} s={66} c>How many <In t="n" s={60} />?</T>
    <Chs x={120} y={660} items={CH2} gap={30} s={66} />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

const COLX = [480, 960, 1440];
const REST = [480, 720, 960]; // under the sieve, before they become the three columns
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const pg = (a: number, b: number) => on(L[a], L[b] - 7);
  const block = (t: string, a: number, bg: string, col: string) => <span style={{ opacity: on(a), background: bg, borderRadius: 18, padding: '4px 20px 10px' }}><In t={t} s={60} col={col} /></span>;
  const tens = [['10', '9', 'ten'], ['100', '99', 'hundred'], ['1000', '999', 'thousand']];
  const tn = [wf(7, 'nine'), wf(7, 'eighteen'), wf(7, 'twenty seven')];
  const sw = wf(7, 'd is');
  const l3 = pg(3, 6), l4 = pg(4, 6);
  const done5 = 1 - 0.55 * ease(f, L[5], 10); // finished rows dim
  const up = ease(f, L[8] - 8, 14);
  const cnt = wf(7, 'twenty eight'), cnt3 = wf(7, 'to three', 1);
  const res = [
    { i: 8, m: '27', v: '2007', ds: 9, ok: true, ms: 'twenty seven', vs: 'two thousand', dsw: 'sum nine', done: 'works' },
    { i: 9, m: '54', v: '1980', ds: 18, ok: true, ms: 'fifty', vs: 'one thousand', dsw: 'sum eighteen', done: 'works' },
    { i: 10, m: '81', v: '1953', ds: 18, ok: false, ms: 'eighty', vs: 'one thousand', dsw: 'is eighteen', done: 'fails' },
  ];
  const tC = wf(11, 'b');
  const tab = on(L[7], L[8] - 8);
  const act = wf(3, 'acts');
  const q = ease(f, act, 14);
  return (
    <>
      <Card x={100} y={130} w={1230} h={116} />
      <Row x={715} y={144} s={54} c><P t="n+3\times" /><W>(<Mark on={wf(0, 'digits')}><b style={{ fontWeight: 900 }}>digit sum of <In t="n" s={51} /></b></Mark>)</W><P t="=2034" /></Row>
      <Dial x={1700} y={188} d={9} s={74} o={on(wf(0, 'nine'))} k={1 + 0.1 * beat(f, wf(0, 'nine'), 1, 18)} />
      <T x={960} y={440} s={84} c o={on(wf(0, "here's"), L[1] - 5)}>Why 9?</T>
      <T x={960} y={440} s={84} c o={on(wf(0, 'signal'), wf(0, "here's") - 8)}>signal: digits</T>

      {/* 10, 100, 1000 are each one more than a multiple of 9 */}
      <div style={{ opacity: pg(1, 2) }}>
        {tens.map(([n, m, w], i) => {
          const y = 300 + i * 150, a = wf(1, 'one more') + i * 6;
          return (
            <div key={n}>
              <div style={{ position: 'absolute', right: 1920 - 780, top: y, opacity: on(wf(1, w)) }}><In t={n} s={80} /></div>
              <Row x={820} y={y} s={80}><P t="=" a={a} /><span style={{ opacity: on(a), background: '#dfe3ec', borderRadius: 18, padding: '0 22px', minWidth: 210, textAlign: 'center' }}><In t={m} s={80} /></span><P t="+" a={a} /><P t="1" a={a} col={RC[1]} /></Row>
            </div>
          );
        })}
        <T x={960} y={760} s={54} col={C.muted} c o={on(wf(1, 'multiple'))}>gray: multiples of 9</T>
      </div>

      {/* any number = multiple of 9 + digit sum */}
      <div style={{ opacity: pg(2, 3) }}>
        <Row x={960} y={300} s={66} c><P t="n=1000a+100b+10c+e" a={L[2]} /></Row>
        <T x={960} y={405} s={50} col={C.muted} c o={on(wf(2, 'digit'))}><In t="a,b,c,e" s={48} col={C.muted} />: the digits of <In t="n" s={48} col={C.muted} /></T>
        <Row x={960} y={490} s={60} c><P t="=" a={wf(2, 'adds')} />{block('999a+99b+9c', wf(2, 'adds'), '#dfe3ec', C.ink)}<P t="+" a={wf(2, 'just')} />{block('a+b+c+e', wf(2, 'just'), '#fff', C.ink)}</Row>
        <T x={760} y={605} s={50} col={C.muted} c o={on(wf(2, 'remainder'))}>multiple of 9</T>
        <T x={1355} y={605} s={50} c o={on(wf(2, 'digit sum'))}>digit sum</T>
        <T x={960} y={710} s={58} k="chip" col={DARK} c o={on(wf(2, 'the same'))}><In t="n" s={54} /> and its digit sum: same remainder ÷ 9</T>
      </div>

      {/* n acts like d, the total acts like 4d */}
      <div style={{ opacity: l3 }}>
        <Row x={140} y={262} s={58} o={done5}><P t="d" a={wf(3, 'sum d', 1)} /><W a={wf(3, 'sum d', 1)}>= digit sum of <In t="n" s={55} /></W></Row>
        <Row x={140} y={362} s={64} o={done5}>
          <span style={{ position: 'relative', display: 'inline-block', width: 60, textAlign: 'center', background: q > 0 ? '#dfe3ec' : undefined, borderRadius: 14, opacity: on(wf(3, 'the number')), transform: `scaleX(${Math.max(0.05, Math.abs(Math.cos(Math.PI * q)))})` }}><In t={q > 0.5 ? 'd' : 'n'} s={64} /></span>
          <P t="+\;3d" a={wf(3, 'add')} /><P t="\to\;4d" a={wf(3, 'like four', 1)} />
        </Row>
        <T x={820} y={385} s={50} col={C.muted} o={on(act)}>same remainder ÷ 9</T>
      </div>
      <div style={{ opacity: l4 }}>
        <Row x={140} y={482} s={62} o={done5}><P t="2034:" a={L[4]} /><P t="2+0+3+4" a={wf(4, 'digit')} /><P t="=9" a={wf(4, 'nine')} /></Row>
        {f < L[6] && <Bd r={0} x={1180} y={532} s={78} a={wf(4, 'multiple')} />}
        <T x={1240} y={500} s={50} o={on(wf(4, 'multiple'))}>multiple of 9</T>
        <Row x={140} y={595} s={62}><P t="4d:" a={wf(4, 'four d')} /></Row>
        {f < L[6] && <Bd r={0} x={330} y={645} s={78} a={wf(4, 'one too')} />}
        <T x={420} y={613} s={50} o={on(L[5])}>4 and 9: no common factor except 1</T>
        <Row x={140} y={708} s={62}><P t="d:" a={wf(5, 'so d', 1)} /></Row>
        {f < L[6] && <Bd r={0} x={330} y={758} s={78} a={wf(5, 'is a')} />}
        <T x={420} y={723} s={54} o={on(wf(5, 'multiple'))}><In t="d" s={50} /> is a multiple of 9</T>
      </div>

      {/* how big can d be */}
      <div style={{ opacity: pg(6, 7) }}>
        <T x={960} y={300} s={66} c>How big can <In t="d" s={62} /> be?</T>
        <T x={960} y={390} s={56} col={C.muted} c o={on(wf(6, 'below'))}><In t="n" s={54} col={C.muted} /> is below 2034</T>
        <Row x={960} y={480} s={80} c><P t="1999:" a={wf(6, 'from')} /><P t="1+9+9+9" a={wf(6, 'from') + 10} /><P t="=28" a={wf(6, 'from') + 20} /></Row>
        <T x={960} y={640} s={62} k="chip" col={DARK} c o={on(wf(6, 'twenty eight'))}><In t="d" s={58} /> is at most 28</T>
      </div>

      {/* 28 cases through the sieve */}
      <Sieve y={560} x1={420} x2={1500} d={9} o={tab} slots={[{ x: 960, r: 0, w: 150 }]} />
      {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => {
        const x = 193 + 118 * ((d - 1) % 14), y = d <= 14 ? 302 : 396;
        const k = [9, 18, 27].indexOf(d);
        if (f < L[7] - 4) return null;
        if (k < 0) return tab > 0 ? <NC key={d} x={x} y={y} w={100} h={84} n={d} s={48} st={f >= sw + d * 1.2 ? 'grey' : undefined} strike={ease(f, sw + d * 1.2, 6)} o={tab * on(L[7] - 4)} /> : null;
        const p = through(f, tn[k], x, y, 960, 482, 698, REST[k]);
        const landed = f > tn[k] + 26;
        const r = res[k];
        const done = f >= wf(r.i, r.done);
        return <NC key={d} x={p.x + (COLX[k] - REST[k]) * up} y={p.y + (330 - 698) * up} w={landed ? 130 : 100} h={landed ? 110 : 84} n={d} s={landed ? 68 : 48} st={done ? (r.ok ? 'ok' : 'no') : landed ? 'maybe' : undefined} />;
      })}
      <T x={1580} y={525} s={56} o={on(cnt) * tab}>28 <span style={{ opacity: on(wf(7, 'down')) }}><To /> </span><span style={{ opacity: on(cnt3) }}>3</span></T>
      <T x={720} y={768} s={52} col={C.muted} c o={on(wf(7, 'now')) * tab}>maybe: test them</T>

      {/* tests */}
      {res.map((r, k) => {
        return (
          <div key={k}>
            {k < 2 && <Svg><line x1={COLX[k] + 240} x2={COLX[k] + 240} y1={280} y2={730} stroke="#dfe3ec" strokeWidth={6} opacity={on(L[8])} /></Svg>}
            <T x={COLX[k] - 170} y={300} s={46} col={C.muted} o={on(L[8])}><In t="d=" s={46} col={C.muted} /></T>
            <Row x={COLX[k]} y={420} s={48} c><P t="2034" a={wf(r.i, 'subtract')} /><P t={`-\\,${r.m}`} a={wf(r.i, r.ms)} /><P t={`=${r.v}`} a={wf(r.i, r.vs)} /></Row>
            <T x={COLX[k]} y={535} s={56} c o={on(wf(r.i, 'digit sum'))}>digit sum <span style={{ opacity: on(wf(r.i, r.dsw, 1)) }}>{r.ds}</span></T>
            <Mk x={COLX[k] - 40} y={635} s={80} ok={r.ok} o={on(wf(r.i, r.done))} />
            {!r.ok && <T x={COLX[k] + 60} y={643} s={52} col={RED} o={on(wf(r.i, 'fails'))}>18 <Ne s={46} col={RED} /> 27</T>}
          </div>
        );
      })}
      <Chs x={440} y={755} items={CH2} s={62} gap={52} o={on(L[11])} right={tC} ri={1} />
      <Chime at={tC} v={0.4} /><Confetti x={960} y={640} start={tC} seed={3} />
    </>
  );
};

export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const y = (i: number) => 135 + i * 177;
  const pg = on(0, L[2] - 6), last = on(L[2]);
  const never = wf(2, 'never'), nine = wf(2, 'nine divides');
  const rows: [string, string, number, number, React.ReactNode][] = [
    ['A', '1', wf(0, 'choice'), wf(0, 'one'), <span key="a" style={{ opacity: on(wf(0, 'stops')) }}>stopped after 2007</span>],
    ['C', '3', wf(0, 'c three'), wf(0, 'c three', 1), <span key="c"><span style={{ opacity: on(wf(0, 'trusts')) }}>trusts 9, 18, 27</span><span style={{ opacity: on(wf(0, 'without')) }}> without a test</span></span>],
    ['D', '4', wf(1, 'd'), wf(1, 'four'), <span key="d"><span style={{ opacity: on(wf(1, 'thirty six')) }}>lets in <In t="d=36" s={52} />,</span><span style={{ opacity: on(wf(1, 'too big')) }}> but <In t="d" s={52} /> is at most 28</span></span>],
    ['E', '28', wf(1, 'e'), wf(1, 'twenty eight'), <span key="e" style={{ opacity: on(wf(1, 'never')) }}>no filter: every <In t="d" s={52} /> from 1 to 28</span>],
  ];
  return (
    <>
      {pg > 0 && <div style={{ opacity: pg }}>{rows.map(([l, v, a, av, t], i) => <Wrong key={l} y={y(i)} l={l} v={v} a={a} av={av}><T x={480} y={y(i) + 45} s={56}>{t}</T></Wrong>)}</div>}
      {last > 0 && (
        <div style={{ opacity: last }}>
          <DigitRow perms={['583947261', '729416385', '361958724', '895271436', '583947261', '729416385', '361958724', '895271436']} times={[0, 1, 2, 3, 4, 5, 6].map((k) => L[2] + 4 + k * 36)} y={280} />
          <Row x={960} y={430} s={70} c><P t="1+2+\cdots+9" a={wf(2, 'add')} /><P t="=45" a={wf(2, 'forty')} /><P t="=9\times 5" a={wf(2, 'multiple')} /></Row>
          <Dial x={620} y={625} d={9} s={70} o={on(wf(2, 'multiple'))} /><Bd r={0} x={760} y={625} s={90} a={nine} />
          <T x={830} y={590} s={56} o={on(wf(2, 'every'))}>for every shuffle</T>
          <T x={960} y={705} s={92} c o={on(wf(2, 'every'))}><span style={{ position: 'relative' }}>prime?<span style={{ position: 'absolute', left: -14, top: '54%', width: `calc(${100 * ease(f, never, 10)}% + ${f >= never ? 28 : 0}px)`, height: 10, borderRadius: 5, background: RED }} /></span><span style={{ color: RED, opacity: on(never) }}> never</span></T>
          <Chime at={never + 8} />
        </div>
      )}
    </>
  );
};
