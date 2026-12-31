import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Arrow, Bd, Card, DARK, Dial, In, Mk, NC, OK, P, RED, Row, Sieve, Svg, T, To, beat, through, useOn, wordsOf } from './kit';

const S6: [number, number][] = [[5, 5], [7, 1], [11, 5], [13, 1]];
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const pg = [on(wf(0, 'trap one') - 8, L[2] - 7), on(L[2], L[3] - 7), on(L[3], L[4] - 7), on(L[4])];
  const t35 = wf(1, 'leaves') + 4, p35 = through(f, t35 + 6, 1610, 370, 1290, 448, 745);
  const no35 = wf(1, 'times');
  const out = wf(2, 'above'), ans = wf(2, 'three was');
  const weak = wf(3, 'a weak'), sw = wf(3, 'switch');
  const head = (n: number, t: number, s: string) => (
    <div style={{ position: 'absolute', left: 150, top: 148, fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', gap: 26 }}><span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 24px' }}>Trap {n}</span><span style={{ opacity: on(t) }}>{s}</span></div>
  );
  return (
    <>
      <T x={960} y={400} s={90} c o={on(0, wf(0, 'trap one') - 10)}>3 traps</T>
      {pg[0] > 0 && (
        <div style={{ opacity: pg[0] }}>
          <Card y={130} h={715} bar={RED} />
          {head(1, wf(0, 'trusting'), 'trusting a survivor')}
          <Sieve y={565} x1={200} x2={1720} d={6} o={on(wf(0, 'divide'))} slots={[{ x: 750, r: 1, w: 190, a: wf(0, 'leaves one') }, { x: 1290, r: 5, w: 190, a: wf(0, 'or five') }]} />
          {S6.map(([p, r], i) => <NC key={p} x={330 + i * 230} y={370} w={170} h={160} s={64} n={p} r={r} ra={wf(0, r === 1 ? 'leaves one' : 'or five', 1) + i * 2} o={on(wf(0, 'prime above') + i * 5)} />)}
          <T x={1125} y={340} s={46} col={C.muted} o={on(wf(0, 'prime above'))}>primes above 3</T>
          <NC x={p35.x} y={p35.y} w={170} h={160} s={64} n="35" r={5} ra={wf(1, 'leaves')} o={on(L[1])} st={f >= no35 ? 'no' : f > t35 + 32 ? 'maybe' : undefined} />
          <Row x={640} y={690} s={76}><P t="35" a={wf(1, 'five times') - 4} /><P t="=5\times 7" a={wf(1, 'five times')} /></Row>
          <Mk x={1420} y={708} s={76} o={on(wf(1, 'seven'))} />
        </div>
      )}
      {pg[1] > 0 && (
        <div style={{ opacity: pg[1] }}>
          <Card y={130} h={715} bar={RED} />
          {head(2, wf(2, 'forgetting'), 'forgetting the small primes')}
          <T x={150} y={262} s={52} col={C.muted} o={on(wf(2, 'example'))}>Example 1</T>
          {[2, 3, 5, 7, 11, 13, 17, 19].map((p, i) => {
            const small = i < 2;
            const hit = p === 3 && f >= ans;
            return <NC key={p} x={small ? 250 + i * 190 : 670 + (i - 2) * 200} y={455} w={160} h={170} s={76} n={p} o={on(small ? wf(2, 'small') + i * 5 : wf(2, 'example') + i * 3)} st={hit ? 'ok' : !small && f >= out ? 'grey' : undefined} strike={small ? 0 : ease(f, out + i * 3, 10)} k={hit ? 1 + 0.16 * beat(f, ans, 2, 18) : 1} />;
          })}
          <T x={1170} y={580} s={56} c o={on(wf(2, 'covered'))}>the filter covered only <In t="p>3" s={52} /></T>
          <T x={345} y={580} s={56} col={C.muted} c o={on(wf(2, 'small'))}>small primes</T>
          <T x={960} y={690} s={64} k="chip" col={OK} c o={on(ans)}>3 was the answer!</T>
        </div>
      )}
      {pg[2] > 0 && (
        <div style={{ opacity: pg[2] }}>
          <Card y={130} h={715} bar={RED} />
          {head(3, wf(3, 'keeping'), 'keeping a weak divisor')}
          <Sieve y={555} x1={200} x2={1720} d={<span style={{ display: 'inline-block', width: '0.6em', textAlign: 'center' }}>{f >= sw + 8 ? '?' : 2}</span>} col={f >= wf(3, 'nothing') && f < sw + 8 ? RED : DARK} dk={1 + 0.16 * beat(f, sw, 2, 18)} slots={[{ x: 750, r: 0, a: wf(3, 'a weak') }, { x: 1290, r: 1, a: wf(3, 'a weak') + 4 }].map((s) => ({ ...s, w: 390 }))} />
          {[0, 0, 1, 1].map((r, i) => {
            const t = weak + 2 + [0, 8, 14, 20][i];
            const p = through(f, t, 520 + i * 300, 370, [655, 845, 1195, 1385][i], 460, 720);
            return <NC key={i} x={p.x} y={p.y} w={150} h={150} s={56} n="?" r={r} o={on(wf(3, 'keeping') + i * 3)} st={f > t + 28 ? 'maybe' : undefined} />;
          })}
          <T x={960} y={330} s={60} col={RED} c o={on(wf(3, 'nothing'), sw)}>nothing crossed out</T>
          <T x={960} y={330} s={60} c o={on(sw + 8)}>switch the divisor</T>
        </div>
      )}
      {pg[3] > 0 && (
        <div style={{ opacity: pg[3] }}>
          <Card y={130} h={715} bar={DARK} />
          <T x={960} y={165} s={64} c o={on(wf(4, 'when not'))}>When NOT to filter</T>
          <Row x={960} y={320} s={100} c><span style={{ opacity: on(wf(4, 'remainder')), fontSize: 84, fontWeight: 900 }}>remainder of</span><P t="2^{100}" a={wf(4, 'two')} /><P t="\div\,7" a={wf(4, 'divided')} /><span style={{ opacity: on(wf(4, 'divided')), fontSize: 84, fontWeight: 900 }}>?</span></Row>
          <T x={960} y={535} s={64} c o={on(wf(5, 'no cases'))}>no cases<span style={{ opacity: on(wf(5, 'cross')) }}> <To /> no filter</span></T>
          <T x={960} y={690} s={58} k="solid" col={DARK} c o={on(wf(5, 'modular'))}>Core Formula: Modular arithmetic</T>
        </div>
      )}
    </>
  );
};

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const a = on(wf(0, 'know') - 8, L[2] - 7), b = on(L[2], L[4] - 7), c = on(L[4]);
  const rows: [string, number, [number, number][]][] = [
    ['squares', wf(0, 'squares'), [[3, wf(0, 'try three', 1)], [4, wf(0, 'four')], [8, wf(0, 'eight')]]],
    ['cubes', wf(0, 'cubes'), [[7, wf(0, 'seven')], [9, wf(0, 'nine')]]],
    ['digits', wf(1, 'digits'), [[9, wf(1, 'nine')]]],
    ['primes above 3', wf(1, 'primes'), [[6, wf(1, 'six')]]],
  ];
  // p leaves 0, 1 or 2 when divided by 3; the three numbers p, p + 2, p + 4 in each case
  const cy = [wf(4, 'four'), wf(4, 'always') - 2, wf(4, 'of three') + 14];
  const k = cy.filter((t) => f >= t).length - 1;
  const dead = wf(3, 'no square');
  return (
    <>
      <T x={960} y={400} s={90} c o={on(0, wf(0, 'know') - 10)}>3 quick tips</T>
      {a > 0 && (
        <div style={{ opacity: a }}>
          <T x={140} y={135} s={60}>1. Know your divisors</T>
          {rows.map(([s, t, ds], i) => (
            <div key={s}>
              <Card x={100} y={235 + i * 152} w={1720} h={134} o={on(t)} />
              <T x={160} y={265 + i * 152} s={60} o={on(t)}>{s}</T>
              {ds.map(([d, u], j) => f >= u && <Dial key={d} x={950 + j * 290} y={302 + i * 152} d={d} s={66} k={pop(f, u)} />)}
            </div>
          ))}
        </div>
      )}
      {b > 0 && (
        <div style={{ opacity: b }}>
          <T x={140} y={135} s={60}>2. <span style={{ opacity: on(wf(2, 'stack')) }}>Stack your filters</span></T>
          <NC x={360} y={400} w={360} h={210} n="1176" s={110} o={on(wf(2, 'one thousand'))} st={f >= dead ? 'no' : f >= wf(2, 'got') ? 'maybe' : undefined} strike={ease(f, dead, 12)} />
          <Dial x={760} y={340} d={4} s={66} o={on(wf(2, 'got'))} /><T x={870} y={305} s={56} o={on(wf(2, 'past'))}>passed</T><Mk x={1080} y={308} s={66} ok o={on(wf(2, 'four'))} />
          <Row x={690} y={415} s={66}><P t="1+1+7+6" a={wf(2, 'digit')} /><P t="=15" a={wf(2, 'fifteen')} /></Row>
          <T x={690} y={560} s={58} o={on(wf(3, 'multiple'))}>multiple of 3</T><Mk x={1120} y={563} s={66} ok o={on(wf(3, 'three'))} />
          <T x={1240} y={560} s={58} o={on(wf(3, 'but'))}>multiple of 9</T><Mk x={1670} y={563} s={66} o={on(wf(3, 'nine'))} />
          <T x={960} y={715} s={56} c o={on(wf(3, 'no square'))}>A square with a factor 3 has two of them.</T>
        </div>
      )}
      {c > 0 && (
        <div style={{ opacity: c }}>
          <T x={140} y={135} s={60}>3. <span style={{ opacity: on(wf(4, 'watch')) }}>Watch for equal steps</span></T>
          <Dial x={1720} y={172} d={3} s={66} o={on(cy[0])} />
          {['p', 'p+2', 'p+4'].map((s, i) => {
            const x = 420 + i * 540, r = (Math.max(0, k) + 2 * i) % 3;
            const hit = r === 0 && k >= 0 && f >= wf(4, 'one is');
            return (
              <div key={s}>
                <Card x={x - 170} y={330} w={340} h={350} o={on(wf(4, ['p p', 'plus two', 'plus four'][i]))} />
                <div style={{ position: 'absolute', left: x - 170, top: 330, width: 340, height: 350, boxSizing: 'border-box', borderRadius: 26, border: '9px solid #3b82f6', opacity: hit ? 1 : 0 }} />
                <Row x={x} y={360} s={84} c><P t={s} a={wf(4, ['p p', 'plus two', 'plus four'][i])} /></Row>
                {k >= 0 && <Bd r={r} x={x} y={580} s={130} a={cy[k]} />}
              </div>
            );
          })}
          {[0, 1].map((i) => {
            const t = wf(4, i ? 'plus four' : 'plus two');
            return <span key={i}><Svg><Arrow x1={605 + i * 540} x2={775 + i * 540} y1={440} y2={440} p={ease(f, t, 12)} /></Svg><T x={690 + i * 540} y={355} s={54} col={C.muted} c o={on(t)}>+2</T></span>;
          })}
          <T x={960} y={740} s={60} c o={on(wf(4, 'one is'))}>one of them <span style={{ opacity: on(wf(4, 'always')) }}>is always</span> <span style={{ opacity: on(wf(4, 'multiple')) }}>a multiple of 3</span></T>
        </div>
      )}
    </>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const sig: [string, number][] = [['squares, cubes, primes', wf(0, 'squares')], ['digits', wf(0, 'digits')], ['too many cases', wf(0, 'too many')]];
  const stp: [string, number][] = [['pick a divisor: few remainders', wf(1, 'pick')], ['cross out', wf(1, 'cross')], ['test the survivors', wf(1, 'test')]];
  const list = (x: number, head: string, items: [string, number][], num: boolean, t: number) => (
    <div style={{ position: 'absolute', left: x, top: 255, opacity: on(t) }}>
      <div style={{ fontSize: 46, fontWeight: 900, letterSpacing: 3, color: C.muted }}>{head}</div>
      {items.map(([s, a], i) => <div key={s} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.4, whiteSpace: 'nowrap', opacity: on(a) }}><span style={{ color: DARK, fontWeight: 900 }}>{num ? `${i + 1}. ` : '● '}</span>{s}</div>)}
    </div>
  );
  const div: [string, string][] = [['squares', '3, 4, 8'], ['cubes', '7, 9'], ['digits', '9'], ['primes above 3', '6']];
  return (
    <>
      <Card x={80} y={125} w={1760} h={722} o={on(0)} />
      <T x={130} y={145} s={76} o={on(4)}>Parity and Remainders</T>
      {list(130, 'SIGNALS', sig, false, wf(0, 'signals'))}
      {list(930, 'STEPS', stp, true, wf(1, 'steps'))}
      <div style={{ position: 'absolute', left: 130, top: 575, opacity: on(wf(1, 'divisor')) }}>
        <div style={{ fontSize: 46, fontWeight: 900, letterSpacing: 3, color: C.muted }}>DIVISORS</div>
        <div style={{ display: 'flex', gap: 24, marginTop: 6 }}>{div.map(([a, b]) => <span key={a} style={{ background: C.bg, borderRadius: 16, padding: '6px 22px', fontSize: 46, fontWeight: 800, whiteSpace: 'nowrap' }}>{a}: <b style={{ fontWeight: 900 }}>{b}</b></span>)}</div>
      </div>
      <T x={960} y={755} s={60} c o={on(wf(2, 'a filter'))}>A filter says <span style={{ color: RED, opacity: on(wf(2, 'no')) }}>no.</span> <span style={{ opacity: on(wf(2, 'only')) }}>Only a test says</span> <span style={{ color: OK, opacity: on(wf(2, 'yes')) }}>yes.</span></T>
      <SignOff start={wf(2, 'see you') - 4} text="Happy hunting!" />
    </>
  );
};
