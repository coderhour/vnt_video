import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Arrow, Bd, Card, Chime, Choice, Chs, DARK, Dial, GREY, Mk, NC, OK, P, RED, Row, Svg, T, TICK, To, beat, useOn, wordsOf } from './kit';

const CX = [430, 730, 1030, 1330];
const CH3 = ['10', '20', '40', '80', '160'];
/** Four unknown squares with plus signs. `ghosts` = the sides they had before. */
const Tiles: React.FC<{ y: number; side: number; o?: number; n?: (i: number) => number; cx?: number[]; ghosts?: number[] }> = ({ y, side, o = 1, n = () => 1, cx = CX, ghosts = [] }) => (
  <Svg>
    <g opacity={o}>
      {cx.map((x, i) => (
        <g key={x} opacity={n(i)}>
          {ghosts.map((g) => <rect key={g} x={x - ghosts[0] / 2} y={y + ghosts[0] / 2 - g} width={g} height={g} rx={8} fill="none" stroke={GREY} strokeWidth={4} strokeDasharray="10 9" />)}
          <rect x={x - (ghosts[0] ?? side) / 2} y={y + (ghosts[0] ?? side) / 2 - side} width={side} height={side} rx={Math.min(12, side / 6)} fill="#d5dbe9" stroke={DARK} strokeWidth={6} />
          {i < 3 && <path d={`M ${(x + cx[i + 1]) / 2 - 20} ${y} h 40 m -20 -20 v 40`} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />}
        </g>
      ))}
    </g>
  </Svg>
);

export const Ex3: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const what = wf(1, 'themselves');
  return (
    <>
      <Card y={135} h={545} o={on(0)} />
      <T x={150} y={160} s={56} o={on(wf(0, 'the squares'))}>The squares of 4 positive whole numbers <span style={{ opacity: on(wf(0, 'add')) }}>add up to 1920.</span></T>
      <Tiles y={385} side={170} n={(i) => on(wf(0, 'the squares') + i * 5)} />
      <Row x={1455} y={325} s={76}><P t="=1920" a={wf(0, 'to one', 1)} /></Row>
      {CX.map((x, i) => <T key={x} x={x} y={485} s={64} c o={on(what + i * 5)}>?</T>)}
      {[580, 880, 1180].map((x, i) => <T key={x} x={x} y={485} s={64} c o={on(what + 3 + i * 5)}>+</T>)}
      <T x={1455} y={485} s={64} o={on(wf(1, 'add'))}>= ?</T>
      <T x={960} y={585} s={56} c o={on(wf(1, 'what'))}>What do the 4 <span style={{ opacity: on(wf(1, 'numbers')) }}>numbers add up to?</span></T>
      <Chs x={270} y={725} items={CH3} gap={48} s={66} o={on(wf(1, 'what'))} />
    </>
  );
};
export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Card y={135} h={500} w={1240} />
    <T x={140} y={160} s={52}>The squares of 4 positive<br />whole numbers add up to 1920.</T>
    <Tiles y={385} side={120} cx={[240, 450, 660, 870]} />
    <Row x={970} y={330} s={66}><P t="=1920" /></Row>
    <T x={720} y={505} s={52} c>What do the 4 numbers add up to?</T>
    <Chs x={105} y={700} items={CH3} gap={22} s={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

const ODD = [1, 9, 25, 49];
const OX = [500, 810, 1120, 1430];
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const strong = wf(2, 'stronger'), eight = wf(2, 'eight');
  // the tiles: small on top, big while they are halved, gone afterwards
  const grow = ease(f, L[5] - 8, 16), leave = 1 - ease(f, L[7] - 7, 8);
  const h = [wf(5, 'halve'), wf(6, 'halve again'), wf(6, 'halve once')];
  const side = (130 + 70 * grow) * h.reduce((s, t) => s * (1 - 0.5 * ease(f, t, 30)), 1);
  const y = 215 + 45 * grow;
  const ghosts = f >= h[0] ? [200, 100, 50].filter((_, i) => f >= h[i]) : [];
  const totals: [string, number][] = [['1920', 0], ['480', wf(5, 'four hundred')], ['120', wf(6, 'one hundred')], ['30', wf(6, 'thirty')]];
  const now = totals.filter(([, t]) => f >= t).length - 1;
  const l0 = on(0, eight - 6), l2 = on(eight, L[4] - 7), l4 = on(L[4], L[5] - 7), l5 = on(L[5], L[7] - 7), l7 = on(L[7], L[9] - 7), l9 = on(L[9]);
  const halved = h.filter((t) => f >= t + 10).length;
  const no = wf(4, 'leaves zero');
  const small = [{ v: 1, r: 1, t: wf(9, 'one and'), q: 0 }, { v: 4, r: 4, t: wf(9, 'only four', 1), q: 1 }, { v: 9, r: 1, t: wf(9, 'nine'), q: 2 }, { v: 16, r: 0, t: wf(9, 'sixteen'), q: 3 }, { v: 25, r: 1, t: 1e6, q: 4 }];
  const root = [wf(10, 'one'), wf(10, 'two'), wf(10, 'three'), wf(10, 'four they')];
  const beads: [number, number][] = [[1, wf(8, 'one')], [1, wf(8, 'one one', 1)], [4, wf(8, 'four')], [0, wf(8, 'zero')]];
  const chain: [string, number][] = [['10', L[11]], ['20', wf(11, 'twenty')], ['40', wf(11, 'forty')], ['80', wf(11, 'eighty')]];
  const tD = wf(11, 'd');
  const sum = (rs: number[], a: number, b: number, yy: number) => rs.map((r, i) => (
    <span key={i}><Bd r={r} x={700 + i * 140} y={yy} s={84} a={a + i * b} />{i < 3 && <T x={770 + i * 140} y={yy - 38} s={60} c o={on(a + i * b)}>+</T>}</span>
  ));
  return (
    <>
      <Tiles y={y} side={side} o={leave} ghosts={ghosts} />
      <div style={{ opacity: leave }}>
        <T x={1460} y={y - 45} s={72}>= <span style={{ display: 'inline-block', transform: `scale(${1 + 0.12 * beat(f, totals[now][1], 1, 16)})` }}>{halved > now ? '?' : totals[now][0]}</span></T>
      </div>
      <Dial x={200} y={215} d={f >= eight ? 8 : 4} s={78} o={on(wf(0, 'divide'), L[9] - 7) * (f < strong ? 1 : f < eight ? 1 - ease(f, strong, 8) : on(eight))} k={1 + 0.08 * beat(f, eight, 1, 16)} />

      {/* ÷ 4 can't decide */}
      {l0 > 0 && (
        <div style={{ opacity: l0 }}>
          <div style={{ opacity: on(0, L[1] - 7) }}>
            <T x={500} y={395} s={62} o={on(wf(0, 'the total'))}>total 1920 leaves</T><Bd r={0} x={1290} y={435} s={90} a={wf(0, 'zero')} />
            <T x={500} y={555} s={62} o={on(wf(0, 'each'))}>each square leaves</T><Bd r={0} x={1290} y={595} s={90} a={wf(0, 'zero or')} /><T x={1385} y={558} s={56} c o={on(wf(0, 'or one'))}>or</T><Bd r={1} x={1480} y={595} s={90} a={wf(0, 'or one', 1)} />
          </div>
          {f >= L[1] - 2 && (
            <>
              <T x={330} y={362} s={60} o={on(L[1])}>all even:</T>{sum([0, 0, 0, 0], L[1] + 4, 3, 400)}
              <Bd r={0} x={1330} y={400} s={84} a={wf(1, 'fits')} /><T x={1240} y={362} s={60} c o={on(wf(1, 'fits'))}>=</T><T x={1420} y={366} s={54} col={C.muted} o={on(wf(1, 'fits'))}>fits</T>
              <T x={330} y={512} s={60} o={on(wf(1, 'all odd'))}>all odd:</T>{sum([1, 1, 1, 1], wf(1, 'one plus'), 16, 550)}
              <T x={1240} y={512} s={60} c o={on(wf(1, 'is four'))}>= <span style={{ opacity: on(wf(1, 'four')) }}>4</span></T><T x={1335} y={512} s={60} c o={on(wf(1, 'leaves'))}><To /></T><Bd r={0} x={1430} y={550} s={84} a={wf(1, 'zero')} /><T x={1500} y={516} s={54} col={C.muted} o={on(wf(1, 'zero') + 6)}>fits too</T>
              <T x={330} y={660} s={52} col={C.muted} o={on(wf(1, 'which'))}>a mix leaves 1, 2 or 3: no</T>
              <T x={960} y={738} s={58} k="chip" col={RED} c o={on(wf(2, "can't"))}>÷ 4 can't decide</T>
            </>
          )}
        </div>
      )}

      {/* odd squares ÷ 8 */}
      {l2 > 0 && (
        <div style={{ opacity: l2 }}>
          <T x={960} y={308} s={60} c o={on(wf(2, 'odd squares'))}>odd squares</T>
          {ODD.map((v, i) => <NC key={v} x={OX[i]} y={625} w={190} h={180} n={v} s={78} r={1} ra={wf(3, 'leaves one') + i * 4} o={on(wf(2, ['squares one', 'nine', 'twenty five', 'forty nine'][i], i ? 0 : 1))} />)}
          {[8, 16, 24].map((v, i) => {
            const t = wf(3, ['eight', 'sixteen', 'twenty four'][i]);
            const a = OX[i] + 50, b = OX[i + 1] - 50;
            return <span key={v}><Svg><path d={`M ${a} 520 Q ${(a + b) / 2} 465 ${b} 520`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, t, 12)} opacity={on(t)} fill="none" stroke={DARK} strokeWidth={8} strokeLinecap="round" /></Svg><T x={(a + b) / 2} y={412} s={58} c o={on(t)}>+{v}</T></span>;
          })}
          <T x={965} y={745} s={56} c o={on(wf(3, 'always'))}>steps: multiples of 8<span style={{ opacity: on(wf(3, 'so every')) }}> <To /> every odd square leaves <span style={{ opacity: on(wf(3, 'leaves one', 1)) }}>1</span></span></T>
        </div>
      )}

      {/* four odd squares are out */}
      {l4 > 0 && (
        <div style={{ opacity: l4 }}>
          <T x={330} y={382} s={60} o={on(L[4])}>all odd:</T>{sum([1, 1, 1, 1], wf(4, 'odd'), 5, 420)}
          <T x={1240} y={382} s={60} c o={on(wf(4, 'leave'))}>=</T><Bd r={4} x={1340} y={420} s={96} a={wf(4, 'leave four', 1)} />
          <Row x={330} y={530} s={68}><P t="1920" a={wf(4, 'one thousand')} /><P t="=8\times 240" a={wf(4, 'eight')} /></Row>
          <T x={1240} y={546} s={60} c o={on(wf(4, 'it leaves'))}><To /></T><Bd r={0} x={1340} y={586} s={96} a={wf(4, 'zero')} />
          <Svg><line x1={310} x2={310 + 1100 * ease(f, no + 10, 14)} y1={420} y2={420} stroke={RED} strokeWidth={11} strokeLinecap="round" opacity={f >= no + 10 ? 0.85 : 0} /></Svg>
          <T x={1480} y={388} s={56} col={RED} o={on(no + 10)}>not 0: out</T>
        </div>
      )}

      {/* halve, halve, halve */}
      {l5 > 0 && (
        <div style={{ opacity: l5 }}>
          <T x={68} y={288} s={50} o={on(wf(5, 'even'))}>all even</T>
          <T x={70} y={375} s={54} k="solid" col={DARK} o={on(h[0] + 10)}>halved ×{Math.max(1, halved)}</T>
          <T x={1090} y={382} s={54} c o={on(wf(5, 'every'))}>half the side <To /> a quarter of the area<span style={{ opacity: on(wf(5, 'divided')) }}>: ÷ 4</span></T>
          {([['1920', '480', wf(5, 'the new'), wf(5, 'four hundred'), 1], ['480', '120', h[1], wf(6, 'one hundred'), 2], ['120', '30', h[2], wf(6, 'thirty'), 3]] as const).map(([a, b, t, u, i]) => (
            <Row key={a} x={330} y={385 + i * 105} s={62}><P t={`${a}\\div 4`} a={t} /><P t={`=${b}`} a={u} /></Row>
          ))}
          {([['480=8\\times 60', wf(6, 'multiple'), 1], ['120=8\\times 15', wf(6, 'eight divides'), 2]] as const).map(([t, a, i]) => (
            <span key={t}><Row x={1070} y={385 + i * 105} s={62}><P t={t} a={a} /></Row><Bd r={0} x={1640} y={436 + i * 105} s={78} a={a + 6} /></span>
          ))}
        </div>
      )}

      {/* 30 leaves 6 */}
      {l7 > 0 && (
        <div style={{ opacity: l7 }}>
          <Row x={330} y={165} s={76}><P t="30" a={wf(7, 'thirty')} /><P t="=8\times 3+6" a={wf(7, 'leaves')} /></Row><Bd r={6} x={1240} y={225} s={104} a={wf(7, 'six')} />
          <T x={330} y={330} s={62} o={on(wf(7, 'even'))}>even squares leave</T><Bd r={0} x={1050} y={370} s={84} a={wf(7, 'zero')} /><T x={1140} y={334} s={54} c o={on(wf(7, 'or four'))}>or</T><Bd r={4} x={1230} y={370} s={84} a={wf(7, 'or four', 1)} />
          <T x={330} y={455} s={62} o={on(wf(7, 'four squares') - 14)}>odd squares leave</T><Bd r={1} x={1050} y={495} s={84} a={wf(7, 'four squares') - 14} />
          {[0, 1, 2, 3].map((i) => (
            <span key={i}>
              <div style={{ position: 'absolute', left: 480 + i * 200, top: 640, width: 120, height: 120, boxSizing: 'border-box', borderRadius: '50%', border: `6px dashed ${GREY}`, opacity: on(wf(7, 'four squares') + i * 5) }} />
              <Bd r={beads[i][0]} x={540 + i * 200} y={700} s={120} a={beads[i][1]} />
              {i < 3 && <T x={640 + i * 200} y={655} s={70} c o={on(wf(7, 'four squares') + i * 5)}>+</T>}
            </span>
          ))}
          <T x={1250} y={655} s={70} c o={on(wf(7, 'make'))}>=</T><Bd r={6} x={1360} y={700} s={120} a={wf(7, 'a six', 1)} />
          <Mk x={1470} y={665} s={72} ok o={on(wf(8, 'zero') + 12)} />
        </div>
      )}

      {/* the squares below 30 */}
      {l9 > 0 && (
        <div style={{ opacity: l9 }}>
          <T x={960} y={135} s={56} c o={on(L[9], L[10])}>squares below 30</T>
          <T x={960} y={135} s={56} c o={on(L[10])}>the small numbers</T>
          {small.map(({ v, r, t, q }, i) => {
            const pick = f >= t, off = v === 25 && f >= wf(9, 'ten') - 20;
            return <NC key={v} x={480 + i * 240} y={305} w={190} h={180} n={f >= (root[q] ?? 1e6) ? <>{q + 1}<sup style={{ fontSize: 46, lineHeight: 0 }}>2</sup></> : v} s={80} r={r} ra={wf(9, 'below') + i * 4} o={on(wf(9, 'squares') + i * 4)} st={off ? 'grey' : pick ? 'ok' : undefined} k={1 + 0.07 * beat(f, t, 1, 16)} />;
          })}
          <Row x={960} y={430} s={66} c o={1 - 0.55 * ease(f, L[10], 10)}><P t="30-16-4" a={wf(9, 'four one')} /><P t="=1+9" a={wf(9, 'one and')} /><P t="=10" a={wf(9, 'ten')} /></Row>
          <Row x={960} y={545} s={72} c o={1 - ease(f, L[11] - 7, 8)}>{['1', '+\\;2', '+\\;3', '+\\;4'].map((t, i) => <P key={t} t={t} a={root[i]} />)}<P t="=10" a={wf(10, 'ten')} /></Row>
          <T x={150} y={560} s={58} k="solid" col={DARK} o={on(L[11])}>halved ×3</T>
          {chain.map(([v, a], i) => (
            <span key={v}>
              <T x={680 + i * 300} y={555} s={84} c o={on(a)}>{v}</T>
              {i < 3 && <><Svg><Arrow x1={755 + i * 300} x2={905 + i * 300} y1={612} y2={612} p={ease(f, chain[i + 1][1] - 10, 10)} /></Svg><T x={830 + i * 300} y={535} s={48} col={C.muted} c o={on(chain[i + 1][1] - 10)}>× 2</T></>}
            </span>
          ))}
          <Chs x={270} y={722} items={CH3} gap={48} s={62} o={on(L[11] + 6)} right={tD} ri={3} />
          <Chime at={tD} v={0.4} /><Confetti x={1200} y={660} start={tD} seed={7} />
        </div>
      )}
    </>
  );
};

export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const N = [8, 16, 24, 32];
  const nt = [wf(1, 'eight'), wf(1, 'sixteen'), wf(1, 'twenty four'), wf(1, 'thirty two')];
  const add = wf(1, 'add'), end = wf(1, 'one thousand');
  const SX = [420, 720, 1050, 1420];
  const base = 640;
  return (
    <>
      <Card x={100} y={130} w={1000} h={230} o={on(0)} bar={RED} />
      <div style={{ position: 'absolute', left: 160, top: 155, display: 'flex', gap: 34 }}>
        {[['A', '10', 'ten'], ['B', '20', 'twenty'], ['C', '40', 'forty']].map(([l, v, w]) => <span key={l} style={{ opacity: on(wf(0, w)) }}><Choice l={l} v={v} state="red" s={60} /></span>)}
      </div>
      <T x={160} y={270} s={54} col={RED} o={on(wf(0, 'too few'))}>too few doublings</T>
      <Card x={1140} y={130} w={680} h={230} o={on(wf(0, 'one'))} bar={RED} />
      <div style={{ position: 'absolute', left: 1200, top: 155, opacity: on(wf(0, 'one')) }}><Choice l="E" v="160" state="red" s={60} /></div>
      <T x={1200} y={272} s={50} col={RED} o={on(wf(0, 'once'))}>one doubling too many</T>
      <T x={150} y={470} s={60} o={on(L[1])}>Test it!</T>
      {/* four squares, sides to scale */}
      <Svg>{N.map((n, i) => { const s = n * 6.4 * Math.min(1, pop(f, nt[i])); return f >= nt[i] ? <rect key={n} x={SX[i] - s / 2} y={base - s} width={s} height={s} rx={8} fill="#d5dbe9" stroke={DARK} strokeWidth={6} /> : null; })}</Svg>
      {N.map((n, i) => <T key={n} x={SX[i]} y={base + 10} s={58} c o={on(nt[i])}>{n}</T>)}
      <Row x={920} y={730} s={62} c><P t="64" a={add} /><P t="+\,256" a={add + 9} /><P t="+\,576" a={add + 18} /><P t="+\,1024" a={add + 27} /><P t="=1920" a={end} col={OK} /></Row>
      <Mk x={1470} y={747} s={72} ok o={on(end + 24)} /><Chime at={end + 30} v={0.2} />
    </>
  );
};
