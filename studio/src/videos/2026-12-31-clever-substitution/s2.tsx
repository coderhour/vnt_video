import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { BLUE, Balance, Block, Card, Chime, Chs, Gate, GREY, In, Mk, OK, P, PUR, RED, Row, Svg, T, TEAL, TICK, Wrong, beat, useOn, wordsOf } from './kit';

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const big = 1 - ease(f, L[2] - 8, 16); // the question fills the screen, then moves up
  const shrink = wf(2, 'let t', 1), back = wf(8, 'back');
  const p1 = 1 - ease(f, L[5] - 6, 8); // complete the square
  const p2 = on(L[5]) * (1 - ease(f, L[8] - 6, 8)); // solve for t
  const blk = { from: '(x^2-4x)', to: 't', w: 4.1, at: shrink, back, off: back + 18 };
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '100px 135px', transform: `translateY(${big * 170}px) scale(${1 + 0.44 * big})` }}>
      <Card x={100} y={135} w={1180} h={130} o={on(0)} />
      <Row x={135} y={148} s={62}>
        <Block {...blk} a={wf(0, 'x squared')} hl={wf(2, 'same')} /><P t="{}^2" sup a={wf(0, 'all squared', 1)} />
        <P t="-\:7" a={wf(0, 'minus seven')} /><Block {...blk} a={wf(0, 'times x', 1)} hl={wf(2, 'twice') - 14} /><P t="=60" a={wf(0, 'sixty')} />
      </Row>
      <T x={140} y={283} s={48} col={C.muted} o={on(wf(1, 'all the'))}>sum of all real solutions <span style={{ opacity: on(wf(1, 'add')) }}>= ?</span></T>
      </div>

      <Row x={140} y={380} s={60} o={1 - ease(f, L[8] - 6, 8)}><P t="t=" a={wf(2, 'let t', 1)} /><Block from="x^2-4x" to="t" w={3.35} a={wf(2, 'x squared')} hl={wf(2, 'x squared')} /></Row>
      <T x={140} y={490} s={48} col="#0a9a66" o={on(wf(3, 'complete')) * p1}>complete the square:</T>
      <Row x={140} y={575} s={66} o={p1}><P t="t=" a={wf(3, 't is')} /><P t="(x-2)^2" a={wf(3, 'x minus two')} /><P t="-\:4" a={wf(3, 'minus four')} /></Row>
      <Svg><path d="M 275 682 V 702 H 540 V 682" fill="none" stroke={OK} strokeWidth={7} strokeLinejoin="round" opacity={on(wf(4, 'never')) * p1} /></Svg>
      <T x={407} y={712} s={48} col={OK} c o={on(wf(4, 'never')) * p1}>never negative</T>

      <Row x={140} y={510} s={62} o={p2}><P t="t^2" a={wf(5, 't squared')} /><P t="-\:7t" a={wf(5, 'minus seven')} /><P t="-\:60" a={wf(5, 'minus sixty')} /><P t="=0" a={wf(5, 'zero')} /></Row>
      <Row x={140} y={640} s={62} o={p2}><P t="(t-12)" a={wf(6, 't minus')} /><P t="(t+5)" a={wf(6, 't plus')} /><P t="=0" a={wf(6, 'five')} /></Row>

      <Gate y={225} tex="t\ge -4" col={PUR} a={wf(3, 'values')} b={wf(4, 'never below')} lo={-6} hi={13} edge={-4} vals={[{ v: 12, at: wf(6, 'is twelve', 1), ok: wf(8, 'twelve') }, { v: -5, at: wf(6, 'or minus', 1), no: wf(7, 'cross') }]} />
      <T x={1595} y={575} s={48} col={RED} c o={on(wf(7, 'no real'), L[8] - 6)}>no real <In t="x" s={46} /> makes <In t="-5" s={44} col={RED} /></T>

      <Row x={140} y={380} s={60}><Block from="x^2-4x" to="t" w={3.35} a={L[8] + 2} hl={L[8]} at={-50} back={wf(8, 'twelve') + 10} /><P t="=12" a={L[8] + 2} /></Row>
      <Row x={140} y={500} s={62}><P t="x^2" a={wf(8, 'x squared')} /><P t="-\:4x" a={wf(8, 'minus four')} /><P t="-\:12" a={wf(8, 'minus twelve')} /><P t="=0" a={wf(8, 'zero')} /></Row>
      <Row x={140} y={615} s={62}><P t="(x-6)(x+2)=0" a={wf(8, 'zero') + 12} /></Row>
      <Row x={140} y={730} s={66}><P t="x" a={wf(8, 'so x', 1)} /><P t="=6" a={wf(8, 'six')} /><P t="\text{or}" a={wf(8, 'or')} /><P t="-2" a={wf(8, 'or minus', 1)} /></Row>
      <Row x={1565} y={585} s={60} c><P t="6+(-2)" a={wf(9, 'add')} /><P t="=4" col={OK} a={wf(9, 'four')} /></Row>
      <Mk x={1800} y={597} s={56} ok o={on(wf(9, 'four') + 6)} /><Chime at={wf(9, 'four')} />
      <T x={1595} y={690} s={46} k="chip" col={RED} c o={on(wf(9, 'keep'))}>keep <In t="-5" s={42} col={RED} />: <In t="4" s={42} col={RED} /> more<div style={{ textAlign: 'center', opacity: on(wf(9, 'get')) }}><In t="4+4=8" s={42} col={RED} /></div></T>
    </>
  );
};

const CH2 = ['−52', '−2', '2', '4', '60'];
export const Ex2: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  return (
    <>
      <Card y={150} h={420} o={on(0)} />
      <T x={150} y={185} s={50} k="solid" col={PUR} o={on(wf(0, 'contest'))}>contest-style</T>
      <Row x={960} y={280} s={96} c><P t="x^4" a={wf(0, 'x to')} /><P t="+\:(x-4)^4" a={wf(0, 'plus')} /><P t="=136" a={wf(0, 'equals')} /></Row>
      <T x={960} y={455} s={62} c o={on(wf(1, 'what'))}><span style={{ color: PUR, opacity: on(wf(1, 'product')) }}>product</span> of all real solutions = ?</T>
      <Chs x={330} y={660} items={CH2} gap={36} s={64} o={on(wf(1, 'solutions'))} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card y={150} h={420} w={1240} />
    <Row x={720} y={225} s={88} c><P t="x^4+(x-4)^4=136" /></Row>
    <T x={720} y={425} s={58} c><span style={{ color: PUR }}>product</span> of all real solutions = ?</T>
    <Chs x={100} y={660} items={CH2} gap={24} />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

const COL = [460, 710, 960, 1210, 1460];
const A = ['t^4', '+\\:8t^3', '+\\:24t^2', '+\\:32t', '+\\:16'];
const B = ['t^4', '-\\:8t^3', '+\\:24t^2', '-\\:32t', '+\\:16'];
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const tR = wf(1, 't plus two'), tL = wf(1, 't minus two'), tM = wf(1, 't be');
  const back = wf(10, 'back'), cancel = wf(4, 'cancel');
  const line = on(wf(0, 'balance'), wf(2, 'to expand') - 4);
  const tab = 1 - ease(f, L[6] - 6, 8);
  const pat = [wf(2, 'one'), wf(2, 'four'), wf(2, 'six'), wf(2, 'six four', 1), wf(2, 'four one', 1)];
  const aAt = [wf(3, 't to'), wf(3, 'eight'), wf(3, 'twenty'), wf(3, 'thirty'), wf(3, 'sixteen')];
  const same = wf(4, 'same');
  const bAt = [same, wf(4, 't cubed'), same + 5, wf(4, 'and t', 1), same + 10];
  const hit = ease(f, cancel - 6, 14), gone = ease(f, cancel + 22, 12);
  const up = ease(f, L[8] - 8, 14); // the u-row climbs to the top
  const up2 = ease(f, L[10] - 8, 14);
  const old = (1 - 0.65 * ease(f, L[7], 10)) * (1 - ease(f, L[8] - 10, 6));
  const solve = 1 - ease(f, L[10] - 8, 8);
  const tC = wf(11, 'answer', 2);
  return (
    <>
      <Card x={100} y={135} w={960} h={130} />
      <Row x={135} y={148} s={62}>
        <Block from="x" to="(t+2)" w={0.6} w2={2.9} hl={tR - 10} at={tR} back={back} off={back + 18} /><P t="{}^4" sup />
        <P t="+" /><Block from="(x-4)" to="(t-2)" w={3} w2={2.9} hl={tL - 10} at={tL} back={back} off={back + 18} /><P t="{}^4" sup /><P t="=136" />
      </Row>
      <T x={1110} y={170} s={48} col={C.muted}>product of real solutions = ?</T>

      {/* balance around the middle */}
      {line > 0 && (
        <div style={{ opacity: line }}>
          <Svg><Balance two x1={560} x2={1360} y={480} pr={on(wf(0, 'x and'))} pl={on(wf(0, 'x minus four'))} pb={on(wf(0, 'evenly'), undefined, 16)} pm={on(wf(0, 'middle'))} /></Svg>
          <Row x={1360} y={530} s={66} c><Block from="x" to="t+2" w={0.6} w2={2.2} a={wf(0, 'x and')} hl={tR - 10} at={tR} /></Row>
          <Row x={560} y={530} s={66} c><Block from="x-4" to="t-2" w={2.3} w2={2.2} a={wf(0, 'x minus four')} hl={tL - 10} at={tL} /></Row>
          <Row x={960} y={530} s={66} c><Block from="x-2" to="t" w={2.3} w2={0.7} a={wf(0, 'middle x', 1)} hl={tM - 8} at={wf(1, 'be x minus two', 3)} /></Row>
          <T x={960} y={680} s={48} col={C.muted} c o={on(wf(0, 'middle'), wf(1, 'let'))}>the middle</T>
          <Row x={960} y={690} s={58} c><P t="t=x-2" a={wf(1, 'be x minus two', 3)} /></Row>
        </div>
      )}
      <T x={960} y={500} s={60} k="chip" col={PUR} c o={on(wf(2, 'any'), L[3] - 6)}>allowed: any real <In t="t" s={56} /></T>

      {/* fourth powers, added column by column */}
      <div style={{ opacity: tab }}>
        <T x={110} y={298} s={48} col={C.muted} o={on(wf(2, 'pattern'))}>pattern</T>
        {[1, 4, 6, 4, 1].map((n, i) => (
          <div key={i} style={{ position: 'absolute', left: COL[i] - 45, top: 285, width: 90, height: 90, borderRadius: 20, background: '#e6e1ff', color: '#4f3bc4', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on(pat[i]) }}>{n}</div>
        ))}
        <Row x={110} y={420} s={48}><P t="(t+2)^4" a={L[3]} /></Row>
        <Row x={110} y={550} s={48}><P t="(t-2)^4" a={L[4]} /></Row>
        {[A, B].map((r, k) => r.map((t, i) => {
          const odd = i % 2 === 1;
          return (
            <div key={`${k}${i}`} style={{ transform: odd ? `translateY(${(k ? -1 : 1) * 12 * hit}px) scale(1)` : undefined, opacity: odd ? 1 - gone : 1 }}>
              <Row x={COL[i]} y={(k ? 540 : 410) - 4 * (k && odd ? beat(f, wf(4, 'negative'), 1, 18) : 0)} s={56} c><P t={t} a={k ? bAt[i] : aAt[i]} col={odd && hit > 0.6 ? RED : undefined} /></Row>
            </div>
          );
        }))}
        <Svg>
          <line x1={110} x2={110 + 1450 * on(wf(4, 'add'), undefined, 16)} y1={655} y2={655} stroke={C.ink} strokeWidth={7} strokeLinecap="round" opacity={on(wf(4, 'add'))} />
          {[1, 3].map((i) => <path key={i} d={[475, 580].map((yy) => `M ${COL[i] - 85} ${yy + 26} l ${170 * hit} ${-52 * hit}`).join(' ')} stroke={RED} strokeWidth={6} strokeLinecap="round" fill="none" opacity={hit > 0 ? 0.7 * (1 - gone) : 0} />)}
        </Svg>
        {[1, 3].map((i) => <T key={i} x={COL[i]} y={490} s={56} col={GREY} c o={gone}>0</T>)}
        <Row x={COL[0]} y={680} s={60} c><P t="2t^4" a={wf(5, 'two t')} /></Row>
        <Row x={COL[2]} y={680} s={60} c><P t="+\:48t^2" a={wf(5, 'forty')} /></Row>
        <Row x={COL[4]} y={680} s={60} c><P t="+\:32" a={wf(5, 'plus thirty', 1)} /></Row>
        <Row x={1690} y={680} s={60} c><P t="=136" a={wf(5, 'equals')} /></Row>
      </div>

      {/* tidy up, second name u */}
      <Row x={140} y={300} s={62} o={on(L[6]) * old}><P t="2t^4+48t^2" /><P t="+\:32" col={f >= wf(6, 'subtract') ? RED : undefined} /><P t="=136" /></Row>
      <Row x={140} y={430} s={62} o={old}><P t="2t^4+48t^2=104" a={wf(6, 'thirty') + 10} /></Row>
      <Row x={140} y={560 - 260 * up} s={62} o={solve}>
        <Block from="t^4" to="u^2" w={0.9} w2={1.1} col={TEAL} a={wf(6, 't to')} hl={wf(7, 't squared')} at={wf(7, 'it u', 1)} />
        <P t="+\:24" a={wf(6, 'plus')} /><Block from="t^2" to="u" w={0.9} col={TEAL} a={wf(6, 't squared')} hl={wf(7, 't squared')} at={wf(7, 'it u', 1)} /><P t="=52" a={wf(6, 'fifty')} />
      </Row>
      <Row x={920} y={560 - 260 * up} s={60} o={solve}><P t="u=t^2" a={wf(7, 'it u', 1)} /></Row>
      <Gate y={270} tex="u\ge 0" col={TEAL} a={wf(7, 'square so')} b={wf(7, 'negative')} lo={-30} hi={8} edge={0} o={solve} vals={[{ v: 2, at: wf(9, 'two'), ok: wf(9, 'two') + 14 }, { v: -26, at: wf(9, 'not'), no: wf(9, 'minus twenty', 1) + 6 }]} />
      <Row x={140} y={430} s={62} o={solve}><P t="u^2" a={wf(8, 'u squared')} /><P t="+\:24u" a={wf(8, 'plus')} /><P t="-\:52" a={wf(8, 'minus fifty')} /><P t="=0" a={wf(8, 'fifty') + 6} /></Row>
      <Row x={140} y={560} s={62} o={solve}><P t="(u-2)" a={wf(8, 'u minus')} /><P t="(u+26)" a={wf(8, 'times u', 1)} /><P t="=0" a={wf(8, 'plus twenty six', 1) + 8} /></Row>
      <Row x={140} y={690 - 390 * up2} s={62}>
        <Block from="t^2" to="u" w={0.95} col={TEAL} a={wf(9, 'u is')} hl={wf(9, 'u is')} at={-50} back={wf(9, 'and')} /><P t="=2" a={wf(9, 'two')} />
        <P t="\quad t" a={wf(9, 't is')} /><P t="=\sqrt2" a={wf(9, 'root')} /><P t="\text{or}" a={wf(9, 'or')} /><P t="-\sqrt2" a={wf(9, 'or minus', 1)} />
      </Row>

      {/* home to x */}
      <Row x={140} y={425} s={62}><P t="x" a={wf(10, 'x is')} /><P t="=t" a={wf(10, 't plus')} /><P t="+\:2" a={wf(10, 'plus two', 1)} /></Row>
      <Row x={140} y={540} s={62}><P t="x" a={wf(10, 'so x', 1)} /><P t="=2" a={wf(10, 'is two', 1)} /><P t="+\:\sqrt2" a={wf(10, 'two plus root', 1)} /><P t="\text{or}" a={wf(10, 'or')} /><P t="2" a={wf(10, 'or two', 1)} /><P t="-\:\sqrt2" a={wf(10, 'minus')} /></Row>
      <Svg><g opacity={on(back)}><Balance x1={1290} x2={1690} y={380} pl={on(wf(10, 'minus root'))} pr={on(wf(10, 'two plus root'))} pm={1} pb={0} /></g></Svg>
      <Row x={1490} y={420} s={54} c><P t="2" a={back} /></Row>
      <Row x={1690} y={420} s={54} c><P t="2+\sqrt2" col={BLUE} a={wf(10, 'two plus root', 2)} /></Row>
      <Row x={1290} y={420} s={54} c><P t="2-\sqrt2" col={BLUE} a={wf(10, 'minus root', 1)} /></Row>
      <Row x={140} y={655} s={62}><P t="(2+\sqrt2)(2-\sqrt2)" a={wf(11, 'multiply')} /><P t="=4" a={wf(11, 'four')} /><P t="-\:2" a={wf(11, 'minus two', 1)} /><P t="=2" col={OK} a={wf(11, 'is two', 1)} /></Row>
      <Chs x={140} y={765} items={CH2} s={54} o={on(L[11])} right={tC} ri={2} />
      <Chime at={tC} v={0.4} /><Confetti x={1500} y={650} start={tC} seed={3} />
    </>
  );
};

export const Ex2Check: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const y = (i: number) => 135 + i * 177;
  const tA = wf(0, 'multiplies'), tB = wf(0, 'multiplies the two t'), tD = wf(1, 'adds'), tE = wf(2, 'keeps'), no = wf(2, 'no real');
  return (
    <>
      <Wrong y={y(0)} l="A" v="−52" a={wf(0, 'a')} av={wf(0, 'fifty')}>
        <Row x={520} y={y(0) + 37} s={56}><P t="2\times(-26)=-52" a={tA} /></Row>
        <T x={1240} y={y(0) + 47} o={on(wf(0, 'u values'))}>the <In t="u" s={48} /> values</T>
      </Wrong>
      <Wrong y={y(1)} l="B" v="−2" a={wf(0, 'b')} av={wf(0, 'b minus two', 2)}>
        <Row x={520} y={y(1) + 37} s={56}><P t="\sqrt2\times(-\sqrt2)=-2" a={tB} /></Row>
        <T x={1240} y={y(1) + 47} o={on(wf(0, 't values'))}>the <In t="t" s={48} /> values</T>
      </Wrong>
      <Wrong y={y(2)} l="D" v="4" a={wf(1, 'd')} av={wf(1, 'four')}>
        <Row x={440} y={y(2) + 37} s={56}><P t="(2+\sqrt2)+(2-\sqrt2)=4" a={tD} /></Row>
        <T x={1330} y={y(2) + 47} o={on(wf(1, 'instead'))}>sum, not product</T>
      </Wrong>
      <Wrong y={y(3)} l="E" v="60" a={wf(2, 'e')} av={wf(2, 'sixty')}>
        <Row x={375} y={y(3) + 40} s={50}><P t="(4-2)(4+26)=60" a={tE} /></Row>
        <Row x={1010} y={y(3) + 37} s={56}><P t="t^2=-26" a={wf(2, 'u as')} /></Row>
        <Mk x={1320} y={y(3) + 50} o={on(no)} />
        <T x={1410} y={y(3) + 47} col={RED} o={on(no)}>no real <In t="t" s={48} /></T>
      </Wrong>
    </>
  );
};
