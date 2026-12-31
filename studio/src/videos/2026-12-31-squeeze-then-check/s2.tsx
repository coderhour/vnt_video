import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, BLUE, Card, Chime, Chs, Frac, In, OK, P, RED, Rail, Row, T, TICK, Trap, Wrong, beat, useOn, wordsOf } from './kit';

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const X = (n: number) => 260 + 200 * n, Y = 440;
  // per column: top spoken, bottom spoken, verdict
  const at: [number, number, number][] = [
    [wf(6, 'twenty three'), wf(6, 'thirds'), wf(6, 'no')], [wf(6, 'twenty four'), wf(6, 'over six', 1), wf(6, 'yes')],
    [wf(7, 'twenty five'), wf(7, 'eleven'), wf(7, 'no and')], [wf(7, 'twenty six'), wf(7, 'eighteen'), wf(7, 'and no', 1)],
    [wf(4, 'twenty seven'), wf(4, 'over twenty seven', 1), wf(8, 'yes')], [wf(4, 'twenty eight'), wf(4, 'thirty eight'), wf(4, 'too small')],
  ];
  const good = (n: number) => (n + 22) % (n * n + 2) === 0;
  const big = 1 - ease(f, L[2] - 10, 16); // the question fills the screen, then moves up
  const early = 1 - ease(f, L[3] - 6, 8), table = on(L[4]);
  const lens: [number, number][] = [[wf(4, 'five'), X(5)], [wf(4, 'at six', 1), X(6)], [wf(6, 'one'), X(1)], [wf(6, 'two'), X(2)], [L[7], X(3)], [wf(7, 'four'), X(4)], [wf(8, 'five'), X(5)]];
  return (
    <Trap.Provider value="n">
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '140px 140px', transform: `translate(${250 * big}px, ${130 * big}px) scale(${1 + 0.45 * big})` }}>
        <Row x={140} y={128} s={62} mid>
          <Frac t="n+22" b="n^2+2" a={wf(0, 'n plus')} ab={wf(0, 'by n', 1)} />
          <P t="\;\ge 1" a={wf(2, 'at least')} />
        </Row>
      </div>
      <T x={960} y={400} s={100} col={C.muted} c o={on(0, wf(0, 'n plus') - 10)}>Example 1</T>
      <T x={920} y={300} s={68} o={on(wf(1, 'which')) * big}>a <span style={{ color: BLUE }}>whole number</span>?</T>
      <T x={920} y={410} s={68} o={on(wf(1, 'positive')) * big}>positive whole <In t="n=\text{?}" s={64} /></T>
      <T x={720} y={170} s={56} o={on(wf(2, 'fraction'), L[3] - 6)}>the fraction <Mark on={wf(2, 'must')}>must be whole</Mark></T>
      <T x={720} y={400} s={60} k="chip" col={BLUE} o={on(wf(2, 'positive')) * early}>positive and whole: at least 1</T>
      <Row x={960} y={400} s={100} c o={on(L[3], L[4] - 8)}><P t="n+22" a={wf(3, 'top')} /><P t="\ge" a={wf(3, 'at least')} /><P t="n^2" a={wf(3, 'bottom')} k={1 + 0.16 * beat(f, wf(3, 'square'), 2, 18)} /><P t="+\:2" a={wf(3, 'bottom')} /></Row>
      <T x={630} y={320} s={52} col={C.muted} c o={on(wf(3, 'top'), L[4] - 8)}>top</T>
      <T x={1290} y={320} s={52} col={C.muted} c o={on(wf(3, 'bottom'), L[4] - 8)}>bottom</T>
      <T x={1290} y={570} s={56} k="chip" col={AMB} c o={on(wf(3, 'so it'), L[4] - 8)}>the square grows faster</T>

      {table > 0 && (
        <>
          <Rail y={Y} o={table} half={100} wh={160} s={54} tiles={range(6).map((i) => ({ x: X(i + 1), t: String(i + 1), a: L[4] - 6 + i * 2, wait: i < 5 ? wf(5, 'five') + i * 3 : undefined, ...(good(i + 1) ? { ok: at[i][2] } : i < 5 ? { no: at[i][2] } : {}) }))}
            walls={[{ side: 'l', x: X(0.5), s: 200, at: wf(5, 'so') - 6 }, { side: 'r', x: X(5.5), at: wf(5, 'so') + 4 }]} lens={lens} lensGap={[wf(5, 'so') - 6, wf(6, 'one') + 4]} lensOut={wf(8, 'yes') + 20} />
          <T x={130} y={Y - 34} s={54} o={table}><In t="n" s={54} /></T>
          {at.map(([a, b, v], i) => {
            const n = i + 1, done = f >= v;
            return (
              <div key={n}>
                <Row x={X(n)} y={555} s={50} c mid><Frac t={String(n + 22)} b={String(n * n + 2)} a={a} ab={b} col={done ? (good(n) ? OK : RED) : C.ink} /></Row>
                <T x={X(n)} y={720} s={50} c col={good(n) ? OK : RED} o={n === 2 ? on(wf(6, 'four yes')) : n === 5 ? on(wf(8, 'exactly')) : n === 6 ? on(v) : 0}>{n === 6 ? 'too small' : `= ${(n + 22) / (n * n + 2)}`}</T>
              </div>
            );
          })}
          <T x={130} y={560} s={50} col={C.muted} o={table}>top</T><T x={130} y={640} s={50} col={C.muted} o={table}>bottom</T>
          <T x={860} y={140} s={56} o={on(wf(5, 'each'), L[6] - 6)}>each step:</T>
          <T x={1200} y={140} s={56} o={on(wf(5, 'adds'), L[6] - 6)}>top <In t="+1" s={52} /></T>
          <T x={1200} y={225} s={56} o={on(wf(5, 'much'), L[6] - 6)}>bottom <In t="+(2n+1)" s={52} /></T>
          <T x={860} y={175} s={60} k="chip" col={AMB} o={on(wf(6, 'test'), L[8] - 6)}>test: is it whole?</T>
          <Row x={860} y={165} s={84}><P t="n" a={wf(8, 'so n', 1)} /><P t="=2" col={OK} a={wf(8, 'two')} /><P t="\text{or}" a={wf(8, 'or')} /><P t="5" col={OK} a={wf(8, 'or five', 1)} /></Row>
          <Chime at={wf(6, 'yes')} v={0.2} /><Chime at={wf(8, 'yes')} />
        </>
      )}
    </Trap.Provider>
  );
};

const CH2 = ['2', '7', '13', '15', '22'];
export const Ex2: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  return (
    <>
      <Card y={150} h={420} o={on(0)} />
      <T x={150} y={185} s={50} k="solid" col={C.violet} o={on(wf(0, 'contest'))}>contest-style</T>
      <Row x={960} y={280} s={92} c><P t="n^2" a={wf(0, 'n squared')} /><P t="+\:9n" a={wf(0, 'plus nine')} /><P t="+\:3" a={wf(0, 'plus three')} /><P t="=\text{a perfect square}" a={wf(0, 'is a')} /></Row>
      <T x={960} y={455} s={58} c o={on(wf(1, 'what'))}><Mark on={wf(1, 'sum')}>sum</Mark> of all <span style={{ opacity: on(wf(1, 'positive')) }}>positive whole numbers <In t="n" s={56} /> = ?</span></T>
      <Chs x={370} y={660} items={CH2} gap={36} s={64} o={on(wf(1, 'sum'))} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card y={150} h={420} w={1240} />
    <Row x={720} y={225} s={66} c><P t="n^2+9n+3=\text{a perfect square}" /></Row>
    <T x={720} y={425} s={54} c>sum of all positive whole numbers <In t="n" s={52} /> = ?</T>
    <Chs x={150} y={660} items={CH2} gap={28} s={58} />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

const EX = 'n^2+9n+3';
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const X = (k: number) => 180 + 260 * k, Y = 405;
  const show = [wf(1, 'n plus'), wf(3, 'n plus two'), wf(3, 'n plus three'), wf(3, 'n plus four'), wf(2, 'n plus')];
  const page = (i: number, end = L[i + 1]) => on(L[i], end - 8);
  const ours = (i: number, w: string): [number, number] => [wf(i, w), L[i + 1] - 8];
  const A = 530, B = 630, D = 730;
  const n2 = 0.35;
  /** (n + k)² written out as it is spoken, then set equal to ours, n² greyed on both sides. */
  const test = (i: number, k: number, m: string, eq: number, end: number, last: React.ReactNode) => (
    <div style={{ opacity: on(L[i], end - 8) }}>
      <Row x={960} y={A} s={60} c><P t={`(n+${k})^2=`} col={BLUE} a={wf(i, 'n plus')} /><P t="n^2" a={wf(i, 'n squared')} /><P t={`+\\:${2 * k}n`} a={wf(i, `squared plus ${m}`, 2)} /><P t={`+\\:${k * k}`} a={wf(i, `n plus ${['four', 'nine', 'sixteen'][k - 2]}`, 2)} /></Row>
      <Row x={960} y={B} s={60} c><P t="n^2" a={eq} o={1 - (1 - n2) * ease(f, eq + 14, 10)} /><P t={`+\\:${2 * k}n+${k * k}=`} a={eq} /><P t="n^2" a={eq} o={1 - (1 - n2) * ease(f, eq + 14, 10)} /><P t="+\:9n+3" a={eq} /></Row>
      {last}
    </div>
  );
  const tD = wf(10, 'is d', 1);
  const res = (k: number, t: number, s: React.ReactNode, col: string) => <T x={X(k)} y={Y + 58} s={46} col={col} c o={on(t)}>{s}</T>;
  return (
    <>
      <Card x={100} y={135} w={930} h={116} />
      <Row x={135} y={143} s={60}><P t="n^2" /><P t="+\:9n+3" hl={f < L[2] ? ours(1, "that's") : ours(2, "that's")} /><P t="=\text{(whole)}^2" hl={[wf(0, 'perfect'), wf(0, 'so')]} /></Row>
      <T x={1090} y={163} s={50} col={C.muted}>sum of all <In t="n" s={48} /> = ?</T>

      <Row x={960} y={575} s={84} c o={page(0)}><P t={`\\sqrt{${EX}}`} a={wf(0, 'so its')} /><P t="=\text{whole}" col={BLUE} a={wf(0, 'whole')} /></Row>
      <T x={100} y={272} s={50} col={BLUE} o={on(wf(0, 'trap'))}>the root</T>
      <Rail y={Y} w={200} h={90} half={130} wh={150} s={52} o={on(wf(0, "let's"))} walls={[{ side: 'l', x: X(1.5), at: wf(1, 'smaller') - 6 }, { side: 'r', x: X(4.5), at: wf(2, 'bigger') - 6 }]}
        tiles={range(5).map((i) => ({ x: X(i + 1), t: `n+${i + 1}`, a: wf(0, "let's") + i * 4, la: show[i], ...(i > 0 && i < 4 && { wait: show[i] }), ...(i === 1 && { no: wf(6, 'cross') }), ...(i === 2 && { ok: wf(7, 'is two', 1) }), ...(i === 3 && { ok: wf(8, 'thirteen') }) }))}
        lens={[[L[1], X(1)], [L[2], X(5)], [L[5], X(2)], [L[7], X(3)], [L[8], X(4)]]} lensGap={[L[3], L[5] + 4]} lensOut={L[9] - 6} />

      <div style={{ opacity: page(1) }}>
        <Row x={960} y={A} s={64} c><P t="(n+1)^2=" col={BLUE} a={wf(1, 'its')} /><P t="n^2" a={wf(1, 'n squared')} /><P t="+\:2n" a={wf(1, 'squared plus', 1)} hl={ours(1, "that's")} /><P t="+\:1" a={wf(1, "n plus one that's", 1)} hl={ours(1, "that's")} /></Row>
        <Row x={960} y={B + 20} s={76} c><P t="2n+1" a={wf(1, "that's")} /><P t="<" col={RED} a={wf(1, 'smaller')} /><P t="9n+3" a={wf(1, "that's")} /></Row>
      </div>
      <div style={{ opacity: page(2) }}>
        <Row x={960} y={A} s={64} c><P t="(n+5)^2=" col={BLUE} a={wf(2, 'its')} /><P t="n^2" a={wf(2, 'n squared')} /><P t="+\:10n" a={wf(2, 'squared plus', 1)} hl={ours(2, "that's")} /><P t="+\:25" a={wf(2, 'plus twenty')} hl={ours(2, "that's")} /></Row>
        <Row x={960} y={B + 20} s={76} c><P t="10n+25" a={wf(2, "that's")} /><P t=">" col={RED} a={wf(2, 'bigger')} /><P t="9n+3" a={wf(2, "that's")} /></Row>
      </div>
      <div style={{ opacity: page(3) }}>
        <Row x={960} y={A + 20} s={70} c><P t="(n+1)^2" a={wf(3, 'between')} /><P t={`<\\,${EX}\\,<`} a={wf(3, 'root')} /><P t="(n+5)^2" a={wf(3, 'them')} /></Row>
        <T x={960} y={680} s={58} col={AMB} c o={on(wf(3, "it's"))}>three roots left</T>
      </div>
      <div style={{ opacity: page(4) }}>
        <T x={620} y={590} s={72} c o={on(wf(4, 'endless'))}>values of <In t="n" s={70} />: endless</T>
        <T x={1360} y={583} s={72} k="chip" col={AMB} c o={on(wf(4, 'only'))}>only 3 tests</T>
      </div>
      {test(5, 2, 'four', wf(6, 'equal'), L[7], <><Row x={820} y={D} s={62} c><P t="5n" a={wf(6, 'five')} /><P t="=1" a={wf(6, 'one')} /></Row><T x={960} y={D + 10} s={54} col={RED} o={on(wf(6, "isn't"))}><In t="n" s={52} col={RED} /> is not whole</T></>)}
      {test(7, 3, 'six', wf(7, 'nine') + 8, L[8], <Row x={960} y={D} s={62} c><P t="3n" a={wf(7, 'so three n', 1)} /><P t="=6" a={wf(7, 'is six', 1)} /><P t="\Rightarrow n" a={wf(7, 'and n', 1)} /><P t="=2" col={OK} a={wf(7, 'is two', 1)} /></Row>)}
      {test(8, 4, 'eight', wf(8, 'sixteen') + 8, L[9], <Row x={960} y={D} s={62} c><P t="n" a={wf(8, 'so n', 1)} /><P t="=13" col={OK} a={wf(8, 'thirteen')} /></Row>)}
      {res(2, wf(6, 'cross'), 'not whole', RED)}{res(3, wf(7, 'is two', 1), 'n = 2', OK)}{res(4, wf(8, 'thirteen'), 'n = 13', OK)}

      <div style={{ opacity: page(9) }}>
        <Row x={600} y={A + 20} s={70}><P t="n=2{:}\;\;" a={wf(9, 'two')} /><P t="25" a={wf(9, 'twenty')} /><P t="=5^2" col={OK} a={wf(9, 'five squared')} /></Row>
        <Row x={600} y={B + 40} s={70}><P t="n=13{:}\;\;" a={wf(9, 'thirteen')} /><P t="289" a={wf(9, 'two hundred')} /><P t="=17^2" col={OK} a={wf(9, 'seventeen')} /></Row>
      </div>
      <Row x={960} y={A + 10} s={96} c><P t="2" a={wf(10, 'two')} /><P t="+\:13" a={wf(10, 'plus')} /><P t="=15" col={OK} a={wf(10, 'fifteen')} /></Row>
      <Chs x={410} y={705} items={CH2} s={60} o={on(L[10])} right={tD} ri={3} />
      <Chime at={wf(7, 'is two', 1)} v={0.15} /><Chime at={wf(8, 'thirteen')} v={0.15} />
      <Chime at={tD} v={0.4} /><Confetti x={1200} y={650} start={tD} seed={3} />
    </>
  );
};

export const Ex2Check: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const y = (i: number) => 135 + i * 177;
  return (
    <>
      <Wrong y={y(0)} l="A" v="2" a={wf(0, 'a')} av={wf(0, 'two')}>
        <T x={520} y={y(0) + 45} s={54} o={on(wf(0, 'stops'))}>only the first <In t="n" s={52} /></T>
      </Wrong>
      <Wrong y={y(1)} l="B" v="7" a={wf(1, 'b')} av={wf(1, 'seven')}>
        <Row x={520} y={y(1) + 37} s={58}><P t="3" a={wf(1, 'three')} /><P t="+\:4" a={wf(1, 'four')} /><P t="=7" a={wf(1, 'four') + 8} /></Row>
        <T x={900} y={y(1) + 45} s={54} o={on(wf(1, 'roots'))}>from <In t="n+3" s={52} /> and <In t="n+4" s={52} />, <span style={{ color: RED, opacity: on(wf(1, "aren't")) }}>not <In t="n" s={52} col={RED} /></span></T>
      </Wrong>
      <Wrong y={y(2)} l="C" v="13" a={wf(0, 'c')} av={wf(0, 'thirteen')}>
        <T x={520} y={y(2) + 45} s={54} o={on(wf(0, 'tests'))}>only the test <In t="n+4" s={52} /></T>
      </Wrong>
      <Wrong y={y(3)} l="E" v="22" a={wf(2, 'e')} av={wf(2, 'twenty')}>
        <Row x={520} y={y(3) + 37} s={58}><P t="5" a={wf(2, 'five')} /><P t="+\:17" a={wf(2, 'seventeen')} /><P t="=22" a={wf(2, 'seventeen') + 10} /></Row>
        <T x={940} y={y(3) + 45} s={54} o={on(wf(2, 'roots'))}>the roots, <span style={{ color: RED, opacity: on(wf(2, 'wants')) }}>not <In t="n" s={52} col={RED} /></span></T>
      </Wrong>
    </>
  );
};
