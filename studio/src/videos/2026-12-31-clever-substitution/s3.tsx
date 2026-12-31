import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLUE, Block, Card, Chime, Chs, GREY, Gate, Head, In, Mk, OK, P, PUR, RED, Row, Svg, T, TEAL, TICK, Wrong, beat, useOn, wordsOf } from './kit';

const CH3 = ['104', '268', '348', '468', '536'];
const FloorNote: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o }) => <T x={x} y={y} s={48} col={AMB} c o={o}><In t="\lfloor x\rfloor" s={46} /> = <In t="x" s={46} /> rounded down to a whole number</T>;

export const Ex3: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  return (
    <>
      <Card y={140} h={470} o={on(0)} />
      <T x={150} y={170} s={50} k="solid" col={PUR} o={on(wf(0, 'challenge'))}>challenge</T>
      <Row x={960} y={245} s={92} c><P t="x^2" a={wf(0, 'x squared')} /><P t="-\:12" a={wf(0, 'minus')} /><P t="\lfloor x\rfloor" a={wf(0, 'floor')} /><P t="+\:20" a={wf(0, 'plus')} /><P t="=0" a={wf(0, 'equals')} /></Row>
      <FloorNote x={960} y={405} o={on(wf(0, 'floor of', 1))} />
      <T x={960} y={500} s={60} c o={on(wf(1, 'square each'))}>sum of <In t="x^2" s={56} /> <span style={{ opacity: on(wf(1, 'each')) }}>over all real solutions</span> <span style={{ opacity: on(wf(1, 'what')) }}>= ?</span></T>
      <Chs x={280} y={685} items={CH3} gap={30} s={62} o={on(wf(1, 'squares'))} />
    </>
  );
};
export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Card y={140} h={470} w={1240} />
    <Row x={720} y={200} s={86} c><P t="x^2-12\lfloor x\rfloor+20=0" /></Row>
    <FloorNote x={720} y={380} />
    <T x={720} y={490} s={56} c>sum of <In t="x^2" s={52} /> over all real solutions = ?</T>
    <Chs x={100} y={685} items={CH3} gap={18} s={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

const NS = range(9).map((i) => i + 2);
const CX = (i: number) => 530 + i * 150;
const TY = [385, 495, 605, 715];

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const tN = wf(0, 'let n', 1), swap = wf(4, 'twelve');
  const page = 1 - ease(f, L[7] - 6, 8); // inequalities, then the table
  const up = ease(f, L[4] - 6, 14); // the sandwich climbs up when part 1 starts
  const slide = 0.5 + 0.38 * Math.sin((f - wf(2, 'x is')) / 14);
  const roots = f >= wf(6, 'from');
  const tableO = on(L[7]) * (1 - ease(f, L[11] - 6, 8));
  // per column: value shown, next square shown, verdict
  const at: Record<number, [number, number, number]> = {
    2: [wf(7, 'four is'), wf(7, 'nine'), wf(7, 'nine') + 8],
    3: [wf(8, 'sixteen'), wf(8, 'is sixteen', 1), wf(8, 'not')],
    4: [wf(8, 'four'), wf(8, 'four'), wf(8, 'four') + 8], 5: [wf(8, 'five'), wf(8, 'five'), wf(8, 'five') + 8],
    6: [wf(8, 'six and'), wf(8, 'six and'), wf(8, 'six and') + 5], 7: [wf(8, 'and seven', 1), wf(8, 'and seven', 1), wf(8, 'fail')],
    8: [wf(9, 'seventy'), wf(9, 'next'), wf(9, 'squares')], 9: [wf(9, 'eighty'), wf(9, 'next') + 3, wf(9, 'squares') + 3], 10: [wf(9, 'one hundred'), wf(9, 'next') + 6, wf(9, 'squares') + 6],
  };
  const focus: Record<number, number> = { 2: wf(7, 'two works'), 3: L[8], 4: at[4][0], 5: at[5][0], 6: at[6][0], 7: at[7][0], 8: L[9], 9: wf(9, 'nine'), 10: wf(9, 'ten') };
  const t10 = [wf(10, 'four'), wf(10, 'four') + 14, wf(10, 'eighty'), wf(10, 'or one', 1)];
  const tB = wf(11, 'answer', 2);
  const t268 = wf(11, 'two hundred');
  return (
    <>
      <Card x={100} y={135} w={960} h={130} />
      <Row x={135} y={148} s={62}>
        <P t="x^2" /><P t="-\:12" /><Block from="\lfloor x\rfloor" to="n" w={1.5} w2={0.7} col={AMB} hl={wf(0, 'floor')} at={tN} /><P t="+\:20" /><P t="=0" />
      </Row>
      <T x={1130} y={170} s={48} col={C.muted}>sum of <In t="x^2" s={46} /> = ?</T>

      <Row x={140} y={430} s={76} o={on(tN, L[1] - 6)}><P t="n=" /><Block from="\lfloor x\rfloor" to="n" w={1.5} col={AMB} a={wf(0, 'the floor')} hl={wf(0, 'the floor')} /></Row>
      <T x={560} y={450} s={56} k="chip" col={AMB} o={on(wf(0, 'whole'), L[1] - 6)}>a whole number</T>

      <Row x={140} y={300} s={62} o={1 - ease(f, L[4] - 8, 8)}><P t="x^2" a={wf(1, 'x squared')} /><P t="=" a={wf(1, 'is twelve')} /><P t="12n" a={wf(1, 'twelve')} /><P t="-\:20" a={wf(1, 'minus')} /></Row>
      <T x={740} y={312} s={48} col={OK} o={on(wf(1, "can't"), L[4] - 8)}>never negative</T>
      <Gate y={270} tex={roots ? '2\\le n\\le 10' : 'n\\ge 2'} col={AMB} a={wf(1, 'n is')} b={roots ? wf(6, 'from') : wf(1, 'least')} lo={0} hi={12} edge={2} edge2={roots ? 10 : undefined} o={page} />
      {roots && <T x={1595} y={610} s={46} col={AMB} c o={on(wf(6, 'so n')) * page}><In t="n=2,3,\dots,10" s={46} /></T>}

      {/* x lives between n and n + 1 */}
      {f < L[4] && (
        <div style={{ opacity: on(L[2], L[4] - 8) }}>
          <Svg>
            <line x1={200} x2={1100} y1={490} y2={490} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
            <line x1={330} x2={970} y1={490} y2={490} stroke={BLUE} strokeWidth={14} opacity={0.4 * on(wf(2, 'less'))} />
            <circle cx={330} cy={490} r={20} fill={AMB} opacity={on(wf(2, 'is n', 1))} />
            <circle cx={970} cy={490} r={18} fill="#fff" stroke={AMB} strokeWidth={8} opacity={on(wf(2, 'n plus'))} />
            <circle cx={330 + 640 * slide} cy={490} r={20} fill={BLUE} opacity={on(wf(2, 'x is'))} />
          </Svg>
          <Row x={330} y={515} s={52} c><P t="n" a={wf(2, 'is n', 1)} /></Row><Row x={970} y={515} s={52} c><P t="n+1" a={wf(2, 'n plus')} /></Row>
          <Row x={330 + 640 * slide} y={395} s={52} c><P t="x" a={wf(2, 'x is')} /></Row>
          <Row x={650} y={605} s={62} c><P t="n \le" a={wf(2, 'least')} /><P t="x" a={wf(2, 'x is')} /><P t="<n+1" a={wf(2, 'less')} /></Row>
        </div>
      )}
      <Row x={650 - 510 * up} y={730 - 430 * up} s={62} c={up < 0.01} o={page}>
        <P t="n^2 \le" a={wf(3, 'least')} /><Block from="x^2" to="12n-20" w={1.1} w2={4} col={BLUE} a={wf(3, 'x squared')} hl={swap - 12} at={swap} /><P t="<(n+1)^2" a={wf(3, 'less')} o={1 - 0.7 * ease(f, wf(4, 'must'), 12)} />
      </Row>
      <div style={{ opacity: page }}>
        <Row x={140} y={430} s={62}><P t="n^2 \le 12n-20" a={wf(4, 'n squared')} /></Row>
        <Row x={140} y={560} s={62}><P t="n^2-12n+20 \le 0" a={wf(5, 'one side', 1)} /></Row>
        <Row x={140} y={690} s={62}><P t="(n-2)" a={wf(5, 'n minus two')} /><P t="(n-10)" a={wf(5, 'n minus ten')} /><P t="\le 0" a={wf(5, 'at most')} /></Row>
      </div>

      {/* second half: the table */}
      <Row x={140} y={275} s={56} o={on(L[7], L[10] - 6)}><P t="12n-20" a={wf(7, 'twelve')} /><P t="<" a={wf(7, 'below')} /><P t="(n+1)^2" a={wf(7, 'next')} /><P t="\text{?}" a={wf(7, 'next')} /></Row>
      {tableO > 0 && (
        <div style={{ opacity: tableO }}>
          {['n', '12n-20', '(n+1)^2'].map((t, r) => <Row key={t} x={110} y={TY[r] + 4} s={50}><P t={t} a={[L[7], wf(7, 'twelve'), wf(7, 'next')][r]} /></Row>)}
          {NS.map((n, i) => {
            const [v, q, d] = at[n];
            const good = n === 2 || n >= 8;
            const done = f >= d;
            const a = 12 * n - 20, b = (n + 1) ** 2;
            const cell = (r: number, s: React.ReactNode, o: number, col: string = C.ink) => <div style={{ position: 'absolute', left: 0, width: 136, top: TY[r] - 385 + 14, textAlign: 'center', fontSize: 54, fontWeight: 900, opacity: o, color: col }}>{s}</div>;
            const pick = f >= L[10] && good;
            return (
              <div key={n} style={{ position: 'absolute', left: CX(i) - 68, top: 375, width: 136, height: 430, borderRadius: 22, boxSizing: 'border-box', background: done ? (good ? '#dcf7e6' : '#fde8e8') : '#fff', boxShadow: f >= focus[n] && !done ? `0 0 0 6px ${AMB}` : pick ? `0 0 0 ${6 * on(t10[[2, 8, 9, 10].indexOf(n)])}px ${OK}` : '0 4px 12px rgba(30,40,80,0.07)', opacity: on(L[7] + i * 2) }}>
                {cell(0, n, 1, AMB)}{cell(1, a, on(v))}{cell(2, b, on(q))}
                {cell(3, a < b ? '<' : a === b ? '=' : '>', on(d), good ? OK : RED)}
              </div>
            );
          })}
        </div>
      )}
      <Row x={140} y={274} s={60}><P t="x^2" a={wf(10, 'x squared')} /><P t="=" a={wf(10, 'is')} />{['4,', '76,', '88,', '\\text{or }100'].map((t, i) => <P key={t} t={t} a={t10[i]} />)}</Row>
      {f >= L[11] && (
        <>
          <Row x={960} y={445} s={92} c><P t="4+76+88+100" a={L[11]} /><P t="=268" col={OK} a={t268} /></Row>
          <Chs x={330} y={680} items={CH3} s={60} o={on(wf(11, 'up'))} right={tB} ri={1} />
          <Chime at={tB} v={0.45} /><Confetti x={960} y={760} start={tB} seed={7} />
        </>
      )}
    </>
  );
};

export const Ex3Check: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const y = (i: number) => 135 + i * 177;
  const X = 460;
  return (
    <>
      <Wrong y={y(0)} l="A" v="104" a={wf(0, 'a')} av={wf(0, 'one hundred')}>
        <T x={X} y={y(0) + 47} o={on(wf(0, 'only'))}>only whole-number <In t="x" s={48} /></T>
        <Row x={1130} y={y(0) + 37} s={56}><P t="2^2" a={wf(0, 'two')} /><P t="+\:10^2" a={wf(0, 'ten')} /><P t="=104" a={wf(0, 'ten') + 8} /></Row>
      </Wrong>
      <Wrong y={y(1)} l="C" v="348" a={wf(1, 'c')} av={wf(1, 'three hundred')}>
        <T x={X} y={y(1) + 47} o={on(wf(1, 'lets'))}>lets in <In t="n=3" s={48} /><span style={{ opacity: on(wf(1, 'seven')) }}>, <In t="7" s={48} /></span></T>
        <Row x={880} y={y(1) + 37} s={54}><P t="\lfloor 4\rfloor=4\ne 3" a={wf(1, 'four or')} /></Row>
        <Row x={1300} y={y(1) + 37} s={54}><P t="\lfloor 8\rfloor=8\ne 7" a={wf(1, 'eight with')} /></Row>
        <Mk x={1725} y={y(1) + 50} o={on(wf(1, 'wrong'))} />
      </Wrong>
      <Wrong y={y(2)} l="D" v="468" a={wf(2, 'd')} av={wf(2, 'four hundred')}>
        <T x={X} y={y(2) + 47} o={on(wf(2, 'keeps'))}>all 9 values of <In t="n" s={48} /></T>
        <T x={1000} y={y(2) + 47} col={RED} o={on(wf(2, 'never'))}>next square not checked</T>
      </Wrong>
      <Wrong y={y(3)} l="E" v="536" a={wf(3, 'e')} av={wf(3, 'five hundred')}>
        <Row x={X} y={y(3) + 37} s={56}><P t="2\times 268=536" a={wf(3, 'counts')} /></Row>
        <Row x={950} y={y(3) + 37} s={56}><P t="x<0" a={wf(3, 'a negative x')} /><P t="\to \lfloor x\rfloor<0" a={wf(3, 'has')} /></Row>
        <T x={1530} y={y(3) + 47} col={RED} o={on(wf(3, 'negative floor'))}>but <In t="n\ge 2" s={48} /></T>
      </Wrong>
    </>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const y = (i: number) => 130 + i * 240;
  const o1 = 1 - ease(f, L[4] - 8, 8);
  const vis = [wf(0, 'trap one'), L[1], L[3]];
  const head = ['stopping too early', "keeping a value that isn't allowed", 'losing a solution on the way back'];
  const hAt = [wf(0, 'stopping'), wf(1, 'keeping'), wf(3, 'losing')];
  return (
    <>
      <T x={960} y={420} s={90} col={RED} c o={on(4, wf(0, 'trap one') - 4)}>3 traps</T>
      {o1 > 0 && (
        <div style={{ opacity: o1 }}>
          {[0, 1, 2].map((i) => <Card key={i} y={y(i)} h={222} o={on(vis[i])} bar={RED} />)}
          {[0, 1, 2].map((i) => <Head key={i} x={150} y={y(i) + 18} n={i + 1} col={RED} o={on(vis[i])}><span style={{ opacity: on(hAt[i]) }}>{head[i]}</span></Head>)}
          <Row x={250} y={y(0) + 110} s={58}><P t="t" a={wf(0, 't was')} /><P t="=3" a={wf(0, 'was three', 1)} /></Row>
          <T x={530} y={y(0) + 122} s={48} col={RED} o={on(wf(0, 'but'))}>not done →</T>
          <Row x={830} y={y(0) + 110} s={58}><P t="x" col={OK} a={wf(0, 'x was')} /><P t="=9" col={OK} a={wf(0, 'nine')} /></Row><Mk x={1070} y={y(0) + 122} s={58} ok o={on(wf(0, 'nine'))} />
          <Row x={250} y={y(1) + 110} s={58}><P t="t=-2" a={wf(1, 't were')} /><P t="\to x=4" a={wf(1, 'x would')} /></Row>
          <Row x={890} y={y(1) + 110} s={58}><P t="4-\sqrt4" a={L[2]} /><P t="=4-2" a={wf(2, 'two')} /><P t="=2" a={wf(2, 'is two', 1)} /><P t="\ne 6" col={RED} a={wf(2, 'not')} /></Row>
          <Row x={250} y={y(2) + 110} s={58}><P t="x^2=9" a={wf(3, 'x squared')} /><P t="\to x=3" a={wf(3, 'x is')} /><P t="\text{or}" a={wf(3, 'or')} /><P t="-3" col={OK} a={wf(3, 'or')} /></Row>
        </div>
      )}
      {f >= L[4] - 2 && (
        <>
          <Card y={150} h={650} o={on(L[4])} bar={C.primary} />
          <T x={170} y={185} s={60} col="#0a9a66" o={on(wf(4, 'when'))}>When NOT to substitute</T>
          <Row x={960} y={300} s={84} c><P t="x^2" a={wf(4, 'x squared')} /><P t="-\:7x" a={wf(4, 'minus seven')} /><P t="+\:5" a={wf(4, 'plus')} /><P t="=0" a={wf(4, 'five')} /></Row>
          <T x={960} y={450} s={58} c o={on(wf(4, 'add'))}>sum of the roots = <span style={{ color: f >= wf(5, 'seven') ? OK : C.ink }}>{f >= wf(5, 'seven') ? '7' : '?'}</span></T>
          <div style={{ position: 'absolute', left: 560, top: 590, width: 110, height: 110, borderRadius: 24, background: PUR, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on(wf(5, 'new')) * (1 - 0.45 * on(wf(5, 'needed'))) }}><In t="t" s={70} col="#fff" /></div>
          <Svg><path d={`M 545 715 L ${545 + 140 * on(wf(5, 'needed'), undefined, 12)} ${715 - 140 * on(wf(5, 'needed'), undefined, 12)}`} stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={on(wf(5, 'needed'))} /></Svg>
          <T x={750} y={605} s={54} k="solid" col={C.primary} o={on(wf(5, "vieta's"))}>Core Formula: Vieta's formulas</T>
          <Chime at={wf(5, 'seven')} v={0.2} />
        </>
      )}
    </>
  );
};

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const y = (i: number) => 130 + i * 240;
  const vis = [wf(0, 'after'), L[1], L[3]];
  const G = '#0a9a66';
  const blink = f >= wf(0, 'old x', 1);
  return (
    <>
      <T x={960} y={420} s={90} col={G} c o={on(4, wf(0, 'after') - 4)}>3 quick tips</T>
      {[0, 1, 2].map((i) => <Card key={i} y={y(i)} h={222} o={on(vis[i])} bar={C.primary} />)}
      <Head x={150} y={y(0) + 18} n={1} col={C.primary} o={on(vis[0])}><span>after renaming, <span style={{ opacity: on(wf(0, 'no old')) }}>no old <In t="x" s={48} /> left</span></span></Head>
      <Row x={250} y={y(0) + 110} s={58}><P t="t^2" a={wf(0, 'rename')} /><P t="-\:4" a={wf(0, 'rename')} /><span style={{ transform: `scale(${1 + 0.2 * beat(f, wf(0, 'old x', 1), 3, 18)})` }}><P t="x" col={blink ? RED : undefined} a={wf(0, 'rename')} /></span><P t="=0" a={wf(0, 'rename')} /></Row>
      <T x={740} y={y(0) + 122} s={48} col={RED} o={on(wf(0, 'if one'))}><In t="x" s={46} col={RED} /> left over</T>
      <T x={1080} y={y(0) + 122} s={48} col={G} o={on(wf(0, 'try'))}>→ try another piece</T>
      <Head x={150} y={y(1) + 18} n={2} col={C.primary} o={on(vis[1])}><span style={{ opacity: on(wf(1, 'x and')) }}><In t="x" s={48} /> and <In t="y" s={48} /> <span style={{ opacity: on(wf(1, 'trade')) }}>can trade places</span></span></Head>
      <Row x={250} y={y(1) + 110} s={58}><Block from="x+y" to="s" w={2.4} a={wf(1, 'their')} hl={wf(1, 'sum')} at={wf(1, 'sum s', 1) + 6} /><P t="=x+y" a={wf(1, 'sum s', 1) + 22} /></Row>
      <Row x={660} y={y(1) + 110} s={58}><Block from="xy" to="p" w={1.15} col={TEAL} a={wf(1, 'and their')} hl={wf(1, 'product')} at={wf(1, 'product p', 1) - 6} /><P t="=xy" a={wf(1, 'product p', 1) + 8} /></Row>
      <Row x={1050} y={y(1) + 110} s={58}><P t="x^2" a={wf(2, 'x squared')} /><P t="+\:y^2" a={wf(2, 'plus')} /><P t="=s^2" a={wf(2, 's squared')} /><P t="-\:2p" a={wf(2, 'minus')} /></Row>
      <Head x={150} y={y(2) + 18} n={3} col={C.primary} o={on(vis[2])}><span style={{ opacity: on(wf(3, 'real')) }}>real <In t="x" s={48} /> and <In t="y" s={48} />: <span style={{ opacity: on(wf(3, 'allowed')) }}>allowed values</span></span></Head>
      <Row x={250} y={y(2) + 110} s={58}><P t="s^2" a={wf(3, 's squared')} /><P t="\ge 4p" a={wf(3, 'never')} /></Row>
      <Row x={740} y={y(2) + 110} s={58}><P t="s^2-4p=(x-y)^2\ge 0" a={wf(3, "that's")} /></Row>
    </>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const sig: [string, number][] = [['a piece that repeats', wf(0, 'a piece')], ['balance: a middle, or x ↔ y', wf(0, 'balance')], ['a root or a floor', wf(0, 'root')]];
  const stp: [string, number][] = [['name it', wf(1, 'name')], ['allowed values', wf(1, 'write')], ['solve', wf(1, 'solve')], ['back to x, check', wf(1, 'go back')]];
  const list = (x: number, head: string, col: string, items: [string, number][], num: boolean, t: number) => (
    <div style={{ position: 'absolute', left: x, top: 260, opacity: on(t) }}>
      <div style={{ fontSize: 48, fontWeight: 900, letterSpacing: 3, color: col }}>{head}</div>
      {items.map(([s, a], i) => <div key={s} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.4, whiteSpace: 'nowrap', opacity: on(a) }}><span style={{ color: col, fontWeight: 900 }}>{num ? `${i + 1}. ` : '● '}</span>{s}</div>)}
    </div>
  );
  return (
    <>
      <Card x={80} y={125} w={1760} h={712} o={on(0)} />
      <T x={130} y={145} s={76} col={PUR} o={on(4)}>Clever Substitution</T>
      {list(130, 'SIGNALS', '#0a9a66', sig, false, wf(0, 'signals'))}
      {list(1020, 'STEPS', PUR, stp, true, wf(1, 'steps'))}
      <Row x={130} y={680} s={66}><Block from="\text{messy piece}" to="t" w={5.2} w2={0.9} a={wf(2, 'messy')} hl={wf(2, 'messy')} at={wf(2, 'name')} /></Row>
      <T x={270} y={688} s={58} o={on(wf(2, 'name') + 14)}>name it, solve it, <span style={{ color: BLUE, opacity: on(wf(2, 'come')) }}>come home to</span> <span style={{ opacity: on(wf(2, 'x')), display: 'inline-block', transform: `scale(${0.6 + 0.4 * pop(f, wf(2, 'x'))})` }}><In t="x" s={62} /></span></T>
      <SignOff start={wf(2, 'and see')} text="Happy solving!" />
    </>
  );
};
