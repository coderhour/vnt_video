import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Arrow, BLUE, Balance, Block, Card, Chime, GREY, Gate, Head, In, Mk, Num, OK, P, PUR, RED, Row, Svg, T, beat, useOn, wordsOf } from './kit';

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const [, L1, L2, L3] = scene.lines.map((l) => l.from);
  const tE = wf(0, 'expand'), tW = wf(0, 'worse'), tT = wf(1, 'new letter');
  const un = ease(f, tE, 26), gone = ease(f, L1, 14);
  const o = 1 - ease(f, L2 - 6, 6);
  const shake = f > tW && f < tW + 26 ? Math.sin((f - tW) * 1.9) * 9 * (1 - (f - tW) / 26) : 0;
  const words: [string, number][] = [['name it', wf(3, 'again')], ['solve it', wf(3, 'and again')], ['go back', wf(3, 'contest')]];
  return (
    <>
      <div style={{ transform: `translateY(${-12 * beat(f, wf(0, 'awful'), 1, 20)}px)` }}>
        <Row x={960} y={280} s={110} c o={o}><P t="x^4+(x-4)^4=136" /></Row>
      </div>
      {f < L1 + 14 && (
        <div style={{ position: 'absolute', left: 960, top: 540, transform: `translateX(-50%) translateX(${shake}px) scale(${1 - 0.75 * gone}) rotate(${-14 * gone}deg)`, opacity: 1 - gone, clipPath: `inset(-20px ${(1 - un) * 100}% -20px 0)`, background: f >= tW ? '#fde8e8' : '#fff', border: `5px solid ${f >= tW ? RED : GREY}`, borderRadius: 24, padding: '20px 40px', width: 'max-content' }}>
          <In t="2x^4-16x^3+96x^2-256x+120=0" s={58} />
        </div>
      )}
      {f >= tT && (
        <div style={{ position: 'absolute', left: 960, top: 520, opacity: o * ease(f, tT, 4), transform: `translateX(-50%) translateY(${-160 * (1 - pop(f, tT))}px) scale(${1 + 0.08 * beat(f, wf(1, 'easy'), 1, 16)})` }}>
          <div style={{ background: PUR, borderRadius: 36, width: 190, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 28px rgba(30,40,80,0.25)' }}><In t="t" s={120} col="#fff" /></div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: on(L2, L3 - 6), transform: `scale(${0.9 + 0.1 * pop(f, L2)})` }}>
        <div style={{ fontSize: 100, fontWeight: 900 }}>Hi, I'm Vantee!</div>
        <BrandMark size={110} />
      </div>
      <T x={960} y={135} s={56} col={C.primary} c o={on(L3 + 4)}>Today's strategy</T>
      <T x={960} y={205} s={136} c o={on(wf(3, 'clever'))}>Clever Substitution</T>
      <Row x={960} y={440} s={96} c><Block from="\text{messy piece}" to="t" w={5.2} w2={0.9} a={wf(3, 'the messy')} hl={wf(3, 'messy')} at={wf(3, 'short')} /></Row>
      <Chime at={wf(3, 'name')} v={0.2} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 630, display: 'flex', justifyContent: 'center', gap: 40, fontSize: 64, fontWeight: 900 }}>
        {words.map(([s, t], i) => <span key={s} style={{ opacity: on(t), color: [PUR, C.ink, BLUE][i] }}>{s}{i < 2 ? <span style={{ color: GREY }}>  →</span> : ''}</span>)}
      </div>
    </>
  );
};

export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const y = (i: number) => 130 + i * 240;
  const sw = ease(f, wf(1, 'trade'), 26);
  const piece = wf(0, 'x squared'), rest = wf(0, 'here') - 14;
  const h = Math.sin(Math.PI * sw) * 34, dx = 170 * sw;
  return (
    <>
      {[0, 1, 2].map((i) => <Card key={i} y={y(i)} h={222} o={on(L[i])} />)}
      <Head y={y(0) + 75} n={1} col={C.primary} o={on(L[0])}><span style={{ opacity: on(wf(0, 'same')) }}>same piece, twice</span></Head>
      <Row x={800} y={y(0) + 66} s={62}>
        <Block from="(x^2-4x)" to="t" w={4.1} a={piece} hl={wf(0, 'here')} /><P t="{}^2" sup a={rest} /><P t="-\:7" a={rest} />
        <Block from="(x^2-4x)" to="t" w={4.1} a={rest} hl={wf(0, 'here and here', 2)} />
      </Row>
      <Head y={y(1) + 75} n={2} col={C.primary} o={on(L[1])}><span style={{ opacity: on(wf(1, 'balance')) }}>balance</span></Head>
      {f >= L[1] && (
        <>
          <Svg><g opacity={on(wf(1, 'two pieces'))}><Balance x1={760} x2={1180} y={y(1) + 95} pl={pop(f, wf(1, 'two pieces'))} pr={pop(f, wf(1, 'two pieces') + 5)} pm={on(wf(1, 'middle'))} pb={on(wf(1, 'evenly'), undefined, 14)} /></g></Svg>
          <Row x={760} y={y(1) + 122} s={48} c><P t="x-4" a={wf(1, 'two pieces')} /></Row>
          <Row x={1180} y={y(1) + 122} s={48} c><P t="x" a={wf(1, 'two pieces')} /></Row>
          <T x={970} y={y(1) + 130} s={46} col={PUR} c o={on(wf(1, 'middle'))}>middle</T>
          <div style={{ opacity: on(wf(1, 'x and')) }}>
            <Row x={1455 + dx} y={y(1) + 72 - h} s={76} c><P t="x" /></Row>
            <Row x={1540} y={y(1) + 72} s={76} c><P t="+" /></Row>
            <Row x={1625 - dx} y={y(1) + 72 + h} s={76} c><P t="y" /></Row>
          </div>
        </>
      )}
      <Head y={y(2) + 75} n={3} col={C.primary} o={on(L[2])}><span><span style={{ opacity: on(wf(2, 'square root', 1)) }}>a root</span><span style={{ opacity: on(wf(2, 'floor')) }}> or a floor</span></span></Head>
      <Row x={800} y={y(2) + 62} s={68}><P t="\sqrt{x}" a={wf(2, 'square root')} /></Row>
      <Row x={1040} y={y(2) + 62} s={68}><P t="\lfloor x\rfloor" a={wf(2, 'floor')} /></Row>
      <T x={1190} y={y(2) + 74} s={52} o={on(wf(2, 'x rounded'))}>= <In t="x" s={50} /> rounded down</T>
    </>
  );
};

export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const t = [wf(0, 'step one'), wf(0, 'step two'), wf(1, 'step three'), wf(1, 'step four')];
  const w = [wf(0, 'name'), wf(0, 'write'), wf(1, 'rewrite'), wf(1, 'go back')];
  const tT = <In key="t" t="t" s={52} />;
  const text = [<>Name the messy piece</>, <>Write the values {tT} may have</>, <>Rewrite with {tT}, solve</>, <>Go back to <In t="x" s={52} />, check</>];
  const y = (i: number) => 130 + i * 178;
  const g = ease(f, wf(0, 'allowed'), 16);
  return (
    <>
      {text.map((s, i) => {
        const p = on(t[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: y(i), width: 1720, height: 158, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${p > 0.5 ? C.primary : 'transparent'}`, opacity: 0.3 + 0.7 * p, padding: '0 40px', display: 'flex', alignItems: 'center', gap: 32, fontSize: 60, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
            <Num n={i + 1} col={p > 0.5 ? C.primary : GREY} s={92} /><span style={{ opacity: on(w[i]) }}>{s}</span>
          </div>
        );
      })}
      <Row x={1560} y={y(0) + 38} s={58} c><Block from="\text{messy}" to="t" w={2.6} w2={0.9} a={wf(0, 'messy')} hl={wf(0, 'messy')} at={wf(0, 'piece t', 1)} /></Row>
      <Svg>
        <g opacity={on(wf(0, 'values'))}>
          <line x1={1370} x2={1750} y1={y(1) + 79} y2={y(1) + 79} stroke={GREY} strokeWidth={10} strokeLinecap="round" />
          <line x1={1370} x2={1520} y1={y(1) + 79} y2={y(1) + 79} stroke="#f4a3a3" strokeWidth={18} strokeLinecap="round" opacity={g} />
          <line x1={1520} x2={1520 + 230 * g} y1={y(1) + 79} y2={y(1) + 79} stroke={OK} strokeWidth={18} strokeLinecap="round" opacity={g} />
          <line x1={1520} x2={1520} y1={y(1) + 52} y2={y(1) + 106} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={g} />
        </g>
      </Svg>
      <Row x={1560} y={y(2) + 38} s={58} c>
        <Block from="x" to="t" w={0.6} a={wf(1, 'everything')} hl={wf(1, 'everything')} col={PUR} at={wf(1, 'with t', 1)} /><P t="\cdots" a={wf(1, 'everything')} />
        <Block from="x" to="t" w={0.6} a={wf(1, 'everything')} hl={wf(1, 'everything')} col={PUR} at={wf(1, 'with t', 1) + 6} /><P t="=\cdots" a={wf(1, 'everything')} />
      </Row>
      <Row x={1510} y={y(3) + 38} s={58} c><Block from="x\text{ again}" to="t" w={3.4} a={wf(1, 'go back')} hl={wf(1, 'go back')} at={-50} back={wf(1, 'to x', 1)} /></Row>
      <Mk x={1700} y={y(3) + 46} s={68} ok o={on(wf(1, 'check'))} />
    </>
  );
};

export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const st = [L[1], L[2], L[3], L[6]];
  const cur = st.filter((t) => f >= t).length;
  const names = ['name it', 'allowed values', 'rewrite, solve', 'go back, check'];
  const tT = wf(1, 'let t', 1), tX = wf(3, 't squared'), back = wf(6, 'back');
  const work = 1 - ease(f, L[6] - 6, 8);
  return (
    <>
      <T x={140} y={135} s={60} col={C.muted} o={on(0, L[1] - 6)}>A small one</T>
      {st.map((t, i) => <div key={i} style={{ position: 'absolute', left: 140 + i * 92, top: 135, opacity: on(L[1]) }}><Num n={i + 1} col={cur === i + 1 ? C.primary : f >= t ? '#9fe3c8' : '#dfe2ea'} s={76} /></div>)}
      {names.map((s, i) => <T key={s} x={530} y={140} s={52} col="#0a9a66" o={cur === i + 1 ? on(st[i]) : 0}>{s}</T>)}
      <Row x={140} y={245} s={88}>
        <Block from="x" to="t^2" w={0.6} w2={1.1} a={wf(0, 'x minus')} hl={wf(3, 'x is')} at={tX} back={back} off={back + 16} />
        <P t="-" a={wf(0, 'minus')} />
        <Block from="\sqrt{x}" to="t" w={1.5} a={wf(0, 'square root')} hl={wf(1, 'messy')} at={tT} back={back} off={back + 16} />
        <P t="=6" a={wf(0, 'is six', 1)} />
      </Row>
      <T x={940} y={275} s={56} k="chip" col={BLUE} o={on(wf(0, 'what is'), L[1] - 4)}><In t="x=\text{?}" s={52} /></T>
      <Row x={140} y={420} s={60} o={work}>
        <P t="t=" a={tT} /><Block from="\sqrt{x}" to="t" w={1.5} a={wf(1, 'the square')} hl={wf(1, 'the square')} />
        <P t="\qquad x=t^2" a={wf(3, 'x is')} />
      </Row>
      <Row x={140} y={550} s={62} o={work}><P t="t^2-t" a={wf(4, 'move')} /><P t="-\:6" a={wf(4, 'six over')} /><P t="=0" a={wf(4, 'over')} /></Row>
      <Row x={140} y={680} s={62} o={work}><P t="(t-3)" a={wf(4, 't minus three')} /><P t="(t+2)" a={wf(4, 't plus')} /><P t="=0" a={wf(4, 'equals')} /></Row>
      <Gate tex="t\ge 0" col={PUR} a={wf(2, 'values')} b={wf(2, 'is zero', 1)} lo={-3} hi={4} edge={0} vals={[{ v: 3, at: wf(5, 'three'), ok: wf(5, 'but') - 8 }, { v: -2, at: wf(5, 'two'), no: wf(5, 'cross') }]} />
      <T x={1595} y={605} s={48} col={RED} c o={on(wf(5, "isn't"), L[6] - 6)}><In t="-2" s={44} col={RED} /> not allowed</T>
      <T x={1595} y={605} s={48} col={OK} c o={on(wf(2, 'never'), L[3] - 6)}>roots: never negative</T>
      <Row x={140} y={420} s={66}><Block from="\sqrt{x}" to="t" w={1.5} a={L[6] + 2} hl={L[6]} at={-50} back={wf(6, 'root')} /><P t="=3" a={L[6] + 2} /></Row>
      <Row x={140} y={550} s={66}><P t="x" a={wf(6, 'so x', 1)} /><P t="=9" a={wf(6, 'nine')} /></Row>
      <Row x={140} y={680} s={66}><P t="9" col={OK} a={wf(6, 'check nine', 1)} /><P t="-\:3" col={OK} a={wf(6, 'minus')} /><P t="=6" col={OK} a={wf(6, 'is six', 1)} /></Row>
      <Mk x={640} y={692} s={68} ok o={on(wf(6, 'is six', 1) + 6)} />
      <Chime at={wf(6, 'is six', 1) + 6} />
    </>
  );
};

export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const same = wf(0, 'same'), tT = wf(1, 't then'), tX = wf(1, 'x that'), fake = wf(1, 'no fakes');
  const glow = (t: number) => 5 + 9 * beat(f, t, 2, 18);
  const panel = (x: number, col: string, g: number) => <rect x={x} y={170} width={680} height={600} rx={36} fill="#fff" stroke={col} strokeWidth={g} />;
  return (
    <>
      <Svg>
        {panel(100, BLUE, glow(tX))}<g opacity={on(wf(0, 't is'))}>{panel(1140, PUR, glow(wf(1, 'every')))}</g>
        <Arrow x1={810} y1={290} x2={1110} y2={290} p={ease(f, wf(0, 'new name'), 16)} col={PUR} />
        <Arrow x1={1110} y1={640} x2={810} y2={640} p={ease(f, wf(1, 'then'), 16)} col={BLUE} />
      </Svg>
      <T x={440} y={200} s={56} col={BLUE} c>with <In t="x" s={52} /></T>
      <T x={1480} y={200} s={56} col={PUR} c o={on(wf(0, 't is'))}>with <In t="t" s={52} /></T>
      <Row x={440} y={330} s={72} c><P t="x-\sqrt{x}=6" /></Row>
      <Row x={1480} y={330} s={72} c><P t="t^2-t=6" a={wf(0, 'new name')} /></Row>
      <T x={960} y={215} s={50} col={PUR} c o={on(wf(0, 'name'))}>rename</T>
      <T x={960} y={565} s={50} col={BLUE} c o={on(wf(1, 'then'))}>go back</T>
      <T x={960} y={390} s={48} k="solid" col={OK} c o={on(same)}>same thing</T>
      <Row x={1480} y={545} s={72} c><P t="t=3" a={tT} /></Row>
      <Row x={440} y={545} s={72} c><P t="x=9" a={tX} /></Row>
      <Mk x={600} y={562} s={64} ok o={on(wf(1, 'all the'))} /><Mk x={1640} y={562} s={64} ok o={on(tT + 6)} />
      <T x={440} y={670} s={52} col={OK} c o={on(wf(1, 'solutions'))}>all the solutions</T>
      <T x={1480} y={670} s={50} col={RED} c o={on(fake)}><span style={{ position: 'relative', marginRight: 34 }}><In t="t=-2" s={48} col={RED} /><span style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 6, borderRadius: 3, background: RED, transform: 'rotate(-16deg)' }} /></span>no fakes</T>
    </>
  );
};
