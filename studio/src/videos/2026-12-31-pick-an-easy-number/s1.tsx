import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Bars, Card, Chime, Coin, Eq, Fr, GREY, Hi, OK, PUR, Pick, Pizza, RED, Svg, T, useOn, wordsOf } from './kit';

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L2 = scene.lines[2].from, L3 = scene.lines[3].from;
  const b = 1 - ease(f, L2 - 6, 8);
  const tNo = wf(1, 'no amounts');
  return (
    <>
      <Svg><Bars o={b} sS={on(wf(0, 'dance'))} sD={on(wf(0, 'sing'))} /></Svg>
      <T x={450} y={225} s={56} col="#0c8f81" o={b}>singers<span style={{ opacity: on(wf(0, 'two fifths')) }}>: <Fr n={2} d={5} /></span><span style={{ opacity: on(wf(0, 'dance')) }}> dance</span></T>
      <T x={990} y={447} s={56} col={PUR} o={b}>dancers<span style={{ opacity: on(wf(0, 'three quarters')) }}>: <Fr n={3} d={4} /></span><span style={{ opacity: on(wf(0, 'sing')) }}> sing</span></T>
      <T x={330} y={730} s={64} o={on(wf(1, 'both')) * b}>both = <span style={{ color: RED }}>?</span> of the club</T>
      <T x={1010} y={725} s={56} k="dash" col={C.muted} o={on(tNo) * b}>how many kids? not given</T>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 350, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: on(L2, L3 - 6), transform: `scale(${0.9 + 0.1 * pop(f, L2)})` }}>
        <div style={{ fontSize: 100, fontWeight: 900 }}>Hi, I'm Vantee!</div>
        <BrandMark size={110} />
      </div>
      <T x={960} y={210} s={64} col={C.primary} c o={on(L3 + 4)}>Today's strategy</T>
      <T x={960} y={310} s={140} c o={on(wf(3, 'pick'))}>Pick an easy number</T>
      <Pick x={960} y={640} s={150} n="#" pre={<span style={{ fontSize: 64 }}>the amount:</span>} unit={<span style={{ fontSize: 64, color: '#b45309', opacity: on(wf(3, 'choose')) }}>you choose!</span>} show={wf(3, 'hides')} t={wf(3, 'you get')} />
      <Chime at={wf(3, 'you get') + 6} v={0.2} />
    </>
  );
};

const Head: React.FC<{ n: number; col: string; children: React.ReactNode }> = ({ n, col, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 54, fontWeight: 900 }}>
    <span style={{ width: 72, height: 72, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50 }}>{n}</span>{children}
  </div>
);

export const Signals: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const row = (i: number) => 130 + i * 238;
  const t = [0, scene.lines[1].from, scene.lines[2].from];
  const snip = { display: 'flex', gap: 70, marginTop: 18, paddingLeft: 94, fontSize: 54, height: 100, alignItems: 'center' } as const;
  return (
    <>
      <Card y={row(0)} h={222} o={on(t[0])}>
        <Head n={1} col={C.primary}>only fractions, percents or ratios</Head>
        <div style={snip}>
          <span style={{ opacity: on(wf(0, 'fractions') - 10) }}><Hi tall at={wf(0, 'fractions')}><Fr n={1} d={3} /></Hi> of the pizza</span>
          <span style={{ opacity: on(wf(0, 'percents') - 10) }}><Hi at={wf(0, 'percents')}>60%</Hi> of the kids</span>
          <span style={{ opacity: on(wf(0, 'ratios') - 10) }}>in the ratio <Hi at={wf(0, 'ratios')}>5 : 7</Hi></span>
        </div>
      </Card>
      <Card y={row(1)} h={222} o={on(t[1])}>
        <Head n={2} col={C.primary}>it asks for one of them too</Head>
        <div style={snip}>
          <span style={{ opacity: on(wf(1, 'fraction') - 10) }}><Hi at={wf(1, 'fraction')}>What fraction</Hi> of…?</span>
          <span style={{ opacity: on(wf(1, 'percent') - 10) }}><Hi at={wf(1, 'percent')}>What percent</Hi> of…?</span>
          <span style={{ opacity: on(wf(1, 'ratio') - 10) }}><Hi at={wf(1, 'ratio')}>In what ratio</Hi>…?</span>
        </div>
      </Card>
      <Card y={row(2)} h={222} o={on(t[2])}>
        <Head n={3} col={C.primary}>no real amount anywhere</Head>
        <div style={snip}>
          {([['number of kids', 'kids'], ['$', 'dollars'], ['inches', 'inches']] as const).map(([l, w]) => {
            const p = on(wf(2, w));
            return (
              <span key={w} style={{ position: 'relative', border: `5px solid ${GREY}`, borderRadius: 18, padding: '2px 34px', color: C.muted, opacity: on(wf(2, 'anywhere')) }}>
                {l}
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}><path d={`M4 90 L${4 + 92 * p} ${90 - 80 * p}`} stroke={RED} strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={p > 0 ? 1 : 0} /></svg>
              </span>
            );
          })}
        </div>
      </Card>
    </>
  );
};

export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const t = [wf(0, 'step one'), wf(0, 'step two'), wf(1, 'step three'), wf(1, 'step four')];
  const text = ['No real amount?', 'Pick one number that divides well', 'Work it through', 'Back to a fraction, percent or ratio'];
  const extra = [
    <span key="a" style={{ color: C.muted, opacity: on(wf(0, 'real amount')) }}>kids? $? inches?</span>,
    f >= wf(0, 'pick one number') ? <div key="b" style={{ transform: `translateY(${-90 * (1 - pop(f, wf(0, 'pick one number')))}px)` }}><Coin n="#" s={100} /></div> : null,
    <span key="c" style={{ color: C.muted, letterSpacing: 14, opacity: on(wf(1, 'work')) }}>+ − × ÷</span>,
    <span key="d" style={{ color: C.muted, display: 'flex', gap: 34, alignItems: 'center' }}><span style={{ opacity: on(wf(1, 'fraction')) }}><Fr n={1} d={2} /></span><span style={{ opacity: on(wf(1, 'percent')) }}>%</span><span style={{ opacity: on(wf(1, 'ratio')) }}>5 : 7</span></span>,
  ];
  return (
    <>
      {text.map((s, i) => {
        const p = on(t[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: 130 + i * 178, width: 1720, height: 158, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${p > 0.5 ? PUR : 'transparent'}`, opacity: 0.3 + 0.7 * p, padding: '0 40px', display: 'flex', alignItems: 'center', gap: 32, fontSize: 60, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
            <span style={{ width: 92, height: 92, borderRadius: '50%', background: p > 0.5 ? PUR : GREY, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{i + 1}</span>
            <span style={{ flex: 1 }}>{p > 0 ? s : ''}</span>
            {extra[i]}
          </div>
        );
      })}
    </>
  );
};

export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const tPick = wf(2, 'twelve slices');
  const tA = wf(3, 'four slices'), tB = wf(4, 'two slices');
  const st = [wf(2, "it doesn't say"), wf(2, "let's pick"), scene.lines[3].from, scene.lines[5].from];
  const cur = st.filter((t) => f >= t).length;
  const half = wf(5, 'half');
  return (
    <>
      <Svg><Pizza cx={560} cy={500} r={270} n={12} cut={on(tPick + 10)} ana={on(tA, undefined, 14)} ben={on(tB, undefined, 14)} end={on(wf(5, 'six slices'))} /></Svg>
      <Pick x={300} y={180} n={12} unit="slices" show={wf(2, 'slices')} t={tPick} />
      <T x={775} y={160} s={56} col="#0c8f81" c o={on(tA)}>Ana</T>
      <T x={925} y={690} s={56} col={PUR} c o={on(tB)}>Ben</T>
      {st.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 1000 + i * 92, top: 118, width: 76, height: 76, borderRadius: '50%', background: cur === i + 1 ? PUR : f >= t ? '#b9adff' : '#dfe2ea', color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on(scene.lines[2].from) }}>{i + 1}</div>
      ))}
      {['no amount', 'pick a number', 'work it through', 'back to a fraction'].map((s, i) => <T key={s} x={1385} y={125} s={50} col={PUR} o={cur === i + 1 ? on(st[i]) : 0}>{s}</T>)}
      <T x={1000} y={206} s={56} o={on(wf(0, 'ana'))}><span style={{ color: '#0c8f81' }}>Ana</span> eats <span style={{ opacity: on(wf(0, 'one third')) }}><Fr n={1} d={3} /> of the pizza</span></T>
      <T x={1000} y={313} s={56} o={on(wf(0, 'ben'))}><span style={{ color: PUR }}>Ben</span> eats <span style={{ opacity: on(wf(0, 'one quarter')) }}><Fr n={1} d={4} /> of what's left</span></T>
      <T x={1000} y={421} s={56} o={on(wf(1, 'what'))}>What fraction is left?</T>
      <Eq x={1610} y={400} s={58} ps={[['\\dfrac{6}{12}', on(wf(5, 'twelve'))], ['=\\dfrac12', on(half), OK]]} />
      <Chime at={half} />
      <Eq x={1000} y={522} s={58} col="#0c8f81" ps={[['\\dfrac13\\times12', on(wf(3, 'one third'))], ['=4', on(tA)]]} />
      <Eq x={1460} y={545} s={58} ps={[['12-4', on(wf(3, 'that leaves'))], ['=8', on(wf(3, 'eight'))]]} />
      <Eq x={1000} y={690} s={58} col={PUR} ps={[['\\dfrac14\\times8', on(wf(4, 'one quarter'))], ['=2', on(tB)]]} />
      <Eq x={1460} y={713} s={58} ps={[['8-2', on(wf(4, 'that leaves'))], ['=6', on(wf(4, 'six'))]]} />
    </>
  );
};

export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const t24 = wf(0, 'twenty four'), tA = wf(1, 'eight'), tB = wf(1, 'four'), tL = wf(1, 'twelve');
  const L4 = scene.lines[4].from;
  const rows: [string, number, number, number, string][] = [['total', 12, 24, t24, C.ink], ['Ana', 4, 8, tA, '#0c8f81'], ['Ben', 2, 4, tB, PUR], ['left', 6, 12, tL, C.ink]];
  return (
    <>
      <Svg>
        <Pizza cx={330} cy={410} r={210} n={12} ana={1} ben={1} />
        <Pizza cx={1550} cy={410} r={210} n={24} cut={on(t24 + 10)} o={on(wf(0, "let's try"))} ana={on(tA, undefined, 14)} ben={on(tB, undefined, 14)} />
      </Svg>
      {rows.map(([l, a, b, t, col], i) => {
        const y = 180 + i * 108;
        return (
          <div key={l} style={{ position: 'absolute', left: 620, top: y, width: 640, height: 96, background: C.card, borderRadius: 20, fontSize: 58, fontWeight: 900, color: col, lineHeight: '96px' }}>
            <span style={{ position: 'absolute', left: 30 }}>{l}</span>
            <span style={{ position: 'absolute', left: 190, width: 100, textAlign: 'center' }}>{a}</span>
            <span style={{ position: 'absolute', left: 310, width: 180, textAlign: 'center', color: C.blue, fontSize: 52, opacity: on(i === 0 ? t + 12 : wf(1, 'doubled')) }}>×2 →</span>
            <span style={{ position: 'absolute', left: 510, width: 100, textAlign: 'center', opacity: on(t) }}>{b}</span>
          </div>
        );
      })}
      <T x={960} y={670} s={64} k="dash" col={PUR} c o={on(wf(0, 'why'), wf(0, "let's try") - 6)}>Is a made-up number safe?</T>
      <Pick x={960} y={715} n={24} unit="slices" show={wf(0, "let's try")} t={t24} out={scene.lines[2].from - 8} />
      <Eq x={960} y={660} s={68} c o={on(scene.lines[2].from, wf(3, 'one pick') - 8)} ps={[['\\dfrac{6}{12}', 1], ['=\\dfrac{12}{24}', on(wf(2, 'twenty four'))], ['=\\dfrac12', on(wf(2, 'half'))]]} />
      <T x={262} y={640} s={52} k="chip" col={C.primary} o={on(wf(3, 'no real'), L4 - 6)}>no real amount</T>
      <T x={860} y={640} s={52} k="chip" col={C.primary} o={on(wf(3, 'one pick'), L4 - 6)}>one pick decides all the others</T>
      <T x={960} y={737} s={58} k="solid" col={PUR} c o={on(wf(3, 'multiplies'), L4 - 6)}>every amount × the same number</T>
      {f >= L4 - 2 && (
        <Eq x={960} y={660} s={68} c o={on(L4)} ps={[[f >= wf(4, "can't") ? '\\dfrac{6\\times\\cancel{2}}{12\\times\\cancel{2}}' : '\\dfrac{6\\times2}{12\\times2}', 1], ['=\\dfrac{6}{12}', on(wf(4, 'change'))]]} />
      )}
    </>
  );
};
