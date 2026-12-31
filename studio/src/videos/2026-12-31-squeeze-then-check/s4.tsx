import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { AMB, BLUE, Card, Chime, Frac, Head, In, Mk, OK, P, RED, Rail, Row, T, Trap, beat, useOn, wordsOf } from './kit';

const G = '#0a9a66';

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const y = (i: number) => 130 + i * 240;
  const o1 = 1 - ease(f, L[4] - 8, 8);
  const vis = [wf(0, 'trap one'), L[1], L[2]];
  const head = ['stopping at the wall', 'throwing out a tie', 'missing the word "positive"'];
  const hAt = [wf(0, 'stopping'), wf(1, 'throwing'), wf(2, 'missing')];
  const gone = wf(2, 'one wall'), factor = wf(6, 'x plus');
  return (
    <Trap.Provider value="x">
      <T x={960} y={420} s={90} col={RED} c o={on(4, wf(0, 'trap one') - 4)}>3 traps</T>
      {o1 > 0 && (
        <div style={{ opacity: o1 }}>
          {[0, 1, 2].map((i) => <Card key={i} y={y(i)} h={222} o={on(vis[i])} bar={RED} />)}
          {[0, 1, 2].map((i) => <Head key={i} x={150} y={y(i) + 18} n={i + 1} col={RED} o={on(vis[i])}><span style={{ opacity: on(hAt[i]) }}>{head[i]}</span></Head>)}
          <Row x={250} y={y(0) + 110} s={58}><P t="\text{LCM}\ge 55" a={wf(0, 'fifty')} /></Row>
          <T x={650} y={y(0) + 122} s={52} o={on(wf(0, 'only'))}>only a limit</T>
          <Row x={1060} y={y(0) + 110} s={58}><P t="55+11+5=71" col={RED} a={wf(0, 'nothing')} /></Row>
          <Mk x={1610} y={y(0) + 122} s={58} o={on(wf(0, 'reached'))} />
          <T x={250} y={y(1) + 122} s={52} o={on(wf(1, 'in example'))}>example 1: <span style={{ opacity: on(wf(1, 'five')) }}><In t="n=5" s={50} col={BLUE} /></span></T>
          <Row x={860} y={y(1) + 42} s={52} mid><Frac t="27" b="27" a={wf(1, 'top')} ab={wf(1, 'bottom')} /><P t="\;=1" a={wf(1, 'bottom') + 6} /></Row>
          <T x={1150} y={y(1) + 82} s={52} col={OK} o={on(wf(1, 'five worked'))}>it works! <In t="\ge" s={50} col={OK} />, not <In t=">" s={50} col={OK} /></T>
          <Row x={250} y={y(2) + 110} s={58}><P t="x^3+y^2=100" a={wf(2, 'small')} o={1 - ease(f, L[3] - 6, 8)} /></Row>
          <Rail y={y(2) + 150} x1={840} x2={1780} w={62} h={62} s={40} half={42} wh={120} o={on(wf(2, 'let'), L[3] - 6)} walls={[{ side: 'l', x: 840 + 84 * 5, s: 840, at: wf(2, 'let'), out: gone }, { side: 'r', x: 840 + 84 * 9, s: 1780, at: wf(2, 'let') }]} tiles={range(11).map((i) => ({ x: 882 + 84 * i, wait: i < 5 ? gone + 24 - i * 4 : undefined }))} />
          <Row x={250} y={y(2) + 110} s={60} o={1 - ease(f, wf(3, 'add') - 8, 6)}><P t="(-5)^3" a={wf(3, 'cube')} /><P t="=-125" a={wf(3, 'is minus', 1)} /></Row>
          <Row x={250} y={y(2) + 110} s={60}><P t="(-5)^3+15^2" a={wf(3, 'add')} /><P t="=-125+225" a={wf(3, 'squared')} /><P t="=100" col={RED} a={wf(3, 'one hundred again')} /></Row>
          <T x={1310} y={y(2) + 122} s={54} col={RED} o={on(wf(3, 'again'))}>again!</T>
        </div>
      )}
      {f >= L[4] - 2 && (
        <>
          <Card y={135} h={690} o={on(L[4])} bar={C.primary} />
          <T x={170} y={160} s={60} col={G} o={on(wf(4, 'when'))}>When NOT to squeeze</T>
          <Row x={960} y={255} s={84} c><P t="xy" a={wf(4, 'x y')} /><P t="+\:2x" a={wf(4, 'plus two')} /><P t="+\:3y" a={wf(4, 'plus three')} /><P t="=94" a={wf(4, 'is ninety')} /></Row>
          <T x={960} y={385} s={52} col={C.muted} c o={on(wf(4, 'positive'))}>positive whole numbers</T>
          {f < L[6] + 8 && range(30).map((i) => {
            const t = wf(5, 'thirty') + i * 1.1;
            return f >= t && <div key={i} style={{ position: 'absolute', left: 190 + (i % 15) * 104, top: 485 + Math.floor(i / 15) * 108, width: 88, height: 88, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${AMB}`, background: '#fff3dc', color: AMB, fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, t)})`, opacity: 1 - ease(f, L[6], 8) }}>{i + 1}</div>;
          })}
          <T x={960} y={715} s={56} col={RED} c o={on(wf(5, 'thirty'), L[6])}>30 values for <In t="x" s={54} /><span style={{ opacity: on(wf(5, 'lot')) }}>: a lot of tests!</span></T>
          <T x={170} y={490} s={56} o={on(L[6] + 8)}>factor instead:</T>
          <Row x={960} y={550} s={88} c><P t="(x+3)" a={factor} /><P t="(y+2)" a={wf(6, 'times y', 1)} /><P t="=100" a={wf(6, 'is one', 1)} /></Row>
          <T x={960} y={705} s={54} k="solid" col={C.primary} c o={on(wf(6, "simon's"))}>Core Formula: Simon's Factoring Trick</T>
          <Chime at={wf(6, 'is one', 1)} v={0.2} />
        </>
      )}
    </Trap.Provider>
  );
};

const minis = (n: number, x: number, y: number, t: number, f: number) => range(n).map((i) => <div key={i} style={{ position: 'absolute', left: x + i * 66, top: y, width: 58, height: 64, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${AMB}`, background: '#fff3dc', color: AMB, fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, t + i * 2)})` }}>{i + 1}</div>);

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const Y = [130, 342, 632], H = [196, 274, 196];
  const vis = [wf(0, 'trap'), L[1], L[3]];
  const w = [240, 120, 120], sum = [wf(1, 'one over a'), wf(1, 'one over b'), wf(1, 'one over c')];
  const big = wf(2, 'biggest');
  return (
    <Trap.Provider value="a">
      <T x={960} y={420} s={90} col={G} c o={on(4, wf(0, 'trap') - 4)}>3 quick tips</T>
      {[0, 1, 2].map((i) => <Card key={i} y={Y[i]} h={H[i]} o={on(vis[i])} bar={C.primary} />)}
      <Head x={150} y={Y[0] + 14} n={1} col={C.primary} o={on(vis[0])}>trap what grows fastest</Head>
      <Row x={250} y={Y[0] + 98} s={56}><P t="x^3{:}" a={wf(0, 'x cubed')} /></Row>{minis(4, 370, Y[0] + 107, wf(0, 'left'), f)}
      <T x={650} y={Y[0] + 104} s={52} col={OK} o={on(wf(0, 'four tests'))}>4 tests</T>
      <Row x={900} y={Y[0] + 98} s={56}><P t="y^2{:}" a={wf(0, 'y squared')} /></Row>{minis(9, 1010, Y[0] + 107, wf(0, 'would'), f)}
      <T x={1620} y={Y[0] + 104} s={52} col={RED} o={on(wf(0, 'nine'))}>9 tests</T>

      <Head x={150} y={Y[1] + 16} n={2} col={C.primary} o={on(vis[1])}><span style={{ opacity: on(wf(1, 'put')) }}>put the unknowns in order: <span style={{ opacity: on(wf(1, 'order')) }}><In t="a\le b\le c" s={52} /></span></span></Head>
      <Row x={180} y={Y[1] + 106} s={48} mid><Frac t="1" b="a" a={sum[0]} /><P t="\;+\;" a={sum[1] - 20} /><Frac t="1" b="b" a={sum[1]} /><P t="\;+\;" a={sum[2] - 14} /><Frac t="1" b="c" a={sum[2]} /><P t="\;=1" a={wf(1, 'is one', 1)} /></Row>
      {w.map((q, i) => { const s = 1 + (i ? 0 : 0.1 * beat(f, big, 2, 18)); return <div key={i} style={{ position: 'absolute', left: 680 + [0, 240, 360][i], top: Y[1] + 142, width: q, height: 92, boxSizing: 'border-box', borderRadius: 16, border: '4px solid #fff', background: i ? '#d5d9e3' : BLUE, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on(sum[i]), transform: `scale(${s})` }}><In t={['1/a', '1/b', '1/c'][i]} s={42} col={i ? C.ink : '#fff'} /></div>; })}
      <Row x={1250} y={Y[1] + 106} s={48} mid><Frac t="1" b="a" a={wf(2, 'one over')} /><P t="\;\ge\;" a={wf(2, 'at least')} /><Frac t="1" b="3" a={wf(2, 'one third')} /></Row>
      <Row x={1540} y={Y[1] + 146} s={62}><P t="a" a={wf(2, 'so a', 1)} /><P t="\le 3" a={wf(2, 'at most')} /></Row>

      <Head x={150} y={Y[2] + 14} n={3} col={C.primary} o={on(vis[2])}><span style={{ opacity: on(wf(3, 'round')) }}>round the right way</span></Head>
      <T x={250} y={Y[2] + 104} s={54} o={on(wf(3, 'at least'))}>at least 54.5 <span style={{ color: BLUE, opacity: on(wf(3, 'fifty five')) }}><In t="\to" s={48} col={BLUE} /> 55</span></T>
      <T x={1000} y={Y[2] + 104} s={54} o={on(wf(3, 'at most'))}>at most 54.5 <span style={{ color: BLUE, opacity: on(wf(3, 'means fifty four', 1)) }}><In t="\to" s={48} col={BLUE} /> 54</span></T>
    </Trap.Provider>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const sig: [string, number][] = [['whole numbers only', wf(0, 'whole')], ['must come out whole', wf(0, 'something')], ['least or greatest', wf(0, 'least')]];
  const stp: [string, number][] = [['pick a number to trap', wf(1, 'pick')], ['find its walls', wf(1, 'find')], ['test all between', wf(1, 'test')], ['least or greatest: example', wf(2, 'for')]];
  const list = (x: number, head: string, col: string, items: [string, number][], num: boolean, t: number) => (
    <div style={{ position: 'absolute', left: x, top: 260, opacity: on(t) }}>
      <div style={{ fontSize: 48, fontWeight: 900, letterSpacing: 3, color: col }}>{head}</div>
      {items.map(([s, a], i) => <div key={s} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.4, whiteSpace: 'nowrap', opacity: on(a) }}><span style={{ color: col, fontWeight: 900 }}>{num ? `${i + 1}. ` : '● '}</span>{s}</div>)}
    </div>
  );
  return (
    <>
      <Card x={80} y={125} w={1760} h={712} o={on(0)} />
      <T x={130} y={145} s={76} col={BLUE} o={on(4)}>Squeeze, Then Check</T>
      {list(130, 'SIGNALS', G, sig, false, wf(0, 'signals'))}
      {list(1020, 'STEPS', BLUE, stp, true, wf(1, 'steps'))}
      <T x={960} y={690} s={72} c o={on(wf(3, 'squeeze'))}>Squeeze first. <span style={{ color: OK, opacity: on(wf(3, 'then')) }}>Then check.</span></T>
      <SignOff start={wf(3, 'and see')} text="Have fun squeezing!" />
    </>
  );
};
