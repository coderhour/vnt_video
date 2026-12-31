import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { AMB, BLUE, Boxes, Card, Chime, Frac, GREY, Head, In, Mk, Num, OK, P, RED, Rail, Row, Svg, T, Trap, beat, useOn, wordsOf } from './kit';

// Wrong triples on purpose: never one that contains 60, 30 or 10 (the answer of example 3).
const TRIES = [[12, 38, 50], [7, 20, 73], [25, 35, 40]];

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const [, L1, L2, L3] = scene.lines.map((l) => l.from);
  const sq = wf(1, 'squeeze'), o = 1 - ease(f, L2 - 6, 6);
  const t = f >= L1 && f < sq ? TRIES[Math.min(2, Math.floor((f - L1) / 14))] : undefined;
  const chip = wf(0, 'how'), wall = 640 * (1 - ease(f, sq - 8, 16));
  const test = wf(3, 'test'), R0 = 480;
  return (
    <>
      {o > 0 && (
        <div style={{ opacity: o }}>
          <div style={{ position: 'absolute', left: 960, top: 250, transform: `translateX(-50%) scale(${1 + 0.04 * beat(f, wf(0, 'add'), 1, 20)})` }}><Boxes v={t} s={120} col={t ? AMB : C.ink} /></div>
          <T x={960} y={450} s={62} c><span style={{ color: f >= wf(0, 'different') ? BLUE : C.ink }}>three different</span> <span style={{ color: f >= wf(0, 'positive') ? BLUE : C.ink }}>positive whole numbers</span></T>
          {f >= chip && <div style={{ position: 'absolute', left: 960, top: 610, transform: `translateX(-50%) scale(${pop(f, chip)})`, background: '#fff', border: `6px solid ${C.primary}`, borderRadius: 28, padding: '10px 44px', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap' }}>smallest <span style={{ color: f >= wf(0, 'lcm') ? BLUE : C.ink }}>LCM = ?</span></div>}
          {f >= sq - 8 && [-1, 1].map((k) => <div key={k} style={{ position: 'absolute', left: 960 + k * (372 + wall) - 10, top: 580, width: 20, height: 180, borderRadius: 10, background: C.ink }} />)}
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: on(L2, L3 - 6), transform: `scale(${0.9 + 0.1 * pop(f, L2)})` }}>
        <div style={{ fontSize: 100, fontWeight: 900 }}>Hi, I'm Vantee!</div>
        <BrandMark size={110} />
      </div>
      <T x={960} y={135} s={56} col={C.primary} c o={on(L3 + 4)}>Today's strategy</T>
      <T x={960} y={205} s={136} c o={on(wf(3, 'squeeze'))}>Squeeze, <span style={{ opacity: on(wf(3, 'then')) }}>Then Check</span></T>
      <T x={960} y={385} s={64} col={C.muted} c o={on(wf(3, 'two walls'))}>two walls<span style={{ opacity: on(test) }}>, a few tests</span></T>
      {f >= L3 && (
        <Rail y={620} w={96} h={96} o={on(wf(3, 'squeeze'))} walls={[{ side: 'l', x: R0 + 300, at: wf(3, 'between') - 4 }, { side: 'r', x: R0 + 660, at: wf(3, 'two walls') }]} lens={[[test, R0 + 360], [test + 9, R0 + 480], [test + 18, R0 + 600]]}
          tiles={range(9).map((i) => ({ x: R0 + i * 120, a: wf(3, 'squeeze') + i * 2, ...(i > 2 && i < 6 && { wait: wf(3, 'walls') + 4, no: i !== 4 ? test + (i - 3) * 9 : undefined, ok: i === 4 ? test + 9 : undefined }) }))} />
      )}
    </>
  );
};

export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const y = (i: number) => 130 + i * 240;
  return (
    <Trap.Provider value="">
      {[0, 1, 2].map((i) => <Card key={i} y={y(i)} h={222} o={on(L[i])} />)}
      <Head y={y(0) + 75} n={1} col={C.primary} o={on(L[0])}><span style={{ opacity: on(wf(0, 'too few')) }}>too few equations</span></Head>
      <Row x={740} y={y(0) + 24} s={64}><P t="x^3+y^2=100" a={wf(0, 'too few')} /></Row>
      <T x={1235} y={y(0) + 40} s={48} col={C.muted} o={on(wf(0, 'equations'))}>1 equation, 2 unknowns</T>
      <T x={740} y={y(0) + 126} s={54} o={on(wf(0, 'but'))}><In t="x,\,y" s={52} />: <Mark on={wf(0, 'whole')}>positive whole numbers</Mark></T>
      <Head y={y(1) + 75} n={2} col={C.primary} o={on(L[1])}><span style={{ opacity: on(wf(1, 'something')) }}><Mark on={wf(1, 'come')}>must come out whole</Mark></span></Head>
      <Row x={940} y={y(1) + 22} s={56} mid o={on(wf(1, 'like'))}><Frac t="n+22" b="n^2+2" /></Row>
      <Row x={1280} y={y(1) + 62} s={62}><P t="\sqrt{n^2+9n+3}" a={wf(1, 'or this')} /></Row>
      <Head y={y(2) + 75} n={3} col={C.primary} o={on(L[2])}><span><span style={{ opacity: on(wf(2, 'least')) }}>least</span> <span style={{ opacity: on(wf(2, 'or')) }}>or greatest</span></span></Head>
      <T x={880} y={y(2) + 28} s={58} o={on(wf(2, 'asks'))}>the <Mark on={wf(2, 'least')}>least</Mark> <span style={{ opacity: on(wf(2, 'possible')) }}>possible value = ?</span></T>
      <T x={880} y={y(2) + 118} s={58} o={on(wf(2, 'greatest') - 6)}>the <Mark on={wf(2, 'greatest')}>greatest</Mark> <span style={{ opacity: on(wf(2, 'possible')) }}>possible value = ?</span></T>
    </Trap.Provider>
  );
};

export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const t = [wf(0, 'step one'), wf(0, 'step two'), wf(1, 'step three'), wf(2, 'step four')];
  const w = [wf(0, 'pick'), wf(0, 'find'), wf(1, 'list'), wf(2, 'for')];
  const text = [<>Pick one number to trap</>, <>Find its walls: <span style={{ opacity: on(wf(0, 'too small')) }}>too small, </span><span style={{ opacity: on(wf(0, 'too big')) }}>too big</span></>, <>List what's between, <span style={{ opacity: on(wf(1, 'test')) }}>test each</span></>, <>Least or greatest? <span style={{ opacity: on(wf(2, 'show')) }}>Show an example</span></>];
  const y = (i: number) => 130 + i * 178;
  const X = (i: number) => 1390 + i * 80;
  const mini = { x1: 1340, x2: 1760, w: 62, h: 62, s: 40, half: 40, wh: 116 };
  const wl = { side: 'l' as const, x: X(0) + 40, s: 1340 }, wr = { side: 'r' as const, x: X(3) + 40, s: 1760 };
  const chk = [wf(1, 'test'), wf(1, 'each one'), wf(1, 'one')];
  return (
    <>
      {text.map((s, i) => {
        const p = on(t[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: y(i), width: 1720, height: 158, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${p > 0.5 ? C.primary : 'transparent'}`, opacity: 0.3 + 0.7 * p, padding: '0 40px', display: 'flex', alignItems: 'center', gap: 32, fontSize: 56, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
            <Num n={i + 1} col={p > 0.5 ? C.primary : GREY} s={92} /><span style={{ opacity: on(w[i]) }}>{s}</span>
          </div>
        );
      })}
      {f >= wf(0, 'number') && <div style={{ position: 'absolute', left: X(2) - 48, top: y(0) + 31, width: 96, height: 96, borderRadius: 22, border: `6px solid ${BLUE}`, background: '#fff', boxSizing: 'border-box', transform: `scale(${pop(f, wf(0, 'number'))})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><In t="x" s={54} col={BLUE} /></div>}
      <Svg>{[-1, 1].map((k) => <path key={k} d={`M ${X(2) + k * 66} ${y(0) + 26} v 106`} fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" opacity={on(wf(0, 'trap'))} transform={`translate(${k * 50 * (1 - on(wf(0, 'trap'), undefined, 12))} 0)`} />)}</Svg>
      <Rail {...mini} y={y(1) + 79} o={on(w[1])} tiles={range(5).map((i) => ({ x: X(i) }))} walls={[{ ...wl, at: wf(0, 'too small') }, { ...wr, at: wf(0, 'too big') }]} />
      <Rail {...mini} y={y(2) + 79} o={on(w[2])} tiles={range(5).map((i) => ({ x: X(i), wait: i % 4 ? wf(1, 'whole') + i * 5 : undefined, no: i === 1 || i === 2 ? chk[i - 1] : undefined, ok: i === 3 ? chk[2] : undefined }))} walls={[{ ...wl, at: w[2] - 30 }, { ...wr, at: w[2] - 30 }]} />
      <Rail {...mini} y={y(3) + 79} o={on(wf(2, 'least'))} tiles={range(5).map((i) => ({ x: X(i), ok: i === 1 ? wf(2, 'example') : undefined }))} walls={[{ ...wl, at: wf(2, 'least') + 6 }]} />
    </>
  );
};

export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const st = [wf(1, 'trap'), L[2], L[3]];
  const cur = st.filter((t) => f >= t).length;
  const X = (k: number) => 540 + 120 * k;
  const left = [wf(3, 'ninety nine'), wf(3, 'ninety two'), wf(3, 'seventy three'), wf(3, 'thirty six')];
  const waits = ['one two', 'two three', 'three or', 'four'].map((p) => wf(2, p));
  const sq = wf(4, 'square'), only = sq + 10; // the 36 first, then the others fail
  const Y = 510;
  return (
    <Trap.Provider value="x">
      <T x={960} y={400} s={90} col={C.muted} c o={on(0, wf(0, 'x cubed') - 10)}>Let's try a small one</T>
      {st.map((t, i) => <div key={i} style={{ position: 'absolute', left: 140, top: 270, opacity: cur === i + 1 ? on(t) : 0, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}><Num n={i + 1} col={C.primary} />{[<>trap <In t="x" s={50} /></>, 'two walls', 'test each one'][i]}</div>)}
      <Row x={760} y={130} s={84} c><P t="x^3" a={wf(0, 'x cubed')} hl={[L[1], wf(1, 'so')]} /><P t="+\:y^2" a={wf(0, 'plus')} /><P t="=100" a={wf(0, 'is one', 1)} /></Row>
      <T x={1130} y={165} s={50} col={C.muted} o={on(wf(0, 'both'))}><In t="x" s={46} />, <In t="y" s={46} col={C.muted} />: <span style={{ opacity: on(wf(0, 'positive')) }}>positive whole numbers</span></T>
      <Row x={760} y={268} s={62} o={1 - ease(f, L[3] - 6, 8)}><P t="y^2" a={wf(1, 'y squared')} /><P t="\ge 1" a={wf(1, 'at least')} /><P t="\;\Rightarrow\;" a={wf(1, 'so x', 1)} /><P t="x^3" a={wf(1, 'so x', 1)} /><P t="\le 99" a={wf(1, 'at most')} /></Row>
      <Row x={760} y={268} s={62}><P t="y^2" a={wf(3, "what's")} /><P t="=100-x^3" a={wf(3, 'left')} /></Row>
      <Rail y={Y} o={on(st[0])} tiles={range(8).map((k) => ({ x: X(k), t: String(k), a: st[0] + k * 3, wait: k > 0 && k < 5 ? waits[k - 1] : undefined, no: k > 0 && k < 4 ? only + (k - 1) * 4 : undefined, ok: k === 4 ? sq : undefined }))}
        walls={[{ side: 'l', x: X(0.5), at: wf(2, 'so') - 8 }, { side: 'r', x: X(4.5), at: wf(2, 'too big') }]} lens={left.map((t, i) => [t, X(i + 1)])} lensOut={L[4] - 4} />
      <Row x={X(5) + 70} y={372} s={52} c><P t="5^3" col={RED} a={wf(2, 'five cubed')} /><P t="=125" col={RED} a={wf(2, 'is one', 1)} /></Row>
      {left.map((t, i) => <T key={i} x={X(i + 1)} y={600} s={56} c o={on(t)} col={f >= (i === 3 ? sq : only + i * 4) ? (i === 3 ? OK : RED) : AMB}>{100 - (i + 1) ** 3}</T>)}
      <T x={X(0) - 20} y={600} s={56} c o={on(left[0])}><In t="y^2" s={50} /></T>
      <T x={1120} y={603} s={50} col={OK} o={on(sq)}><In t="=6^2" s={48} col={OK} /></T>
      <T x={1270} y={606} s={48} col={RED} o={on(only)}>the others: not squares</T>
      <Row x={330} y={735} s={66}><P t="x" a={wf(4, 'x is')} /><P t="=4," a={wf(4, 'four')} /><P t="y" a={wf(4, 'y is')} /><P t="=6" a={wf(4, 'is six', 1)} /></Row>
      <Row x={1000} y={735} s={66}><P t="64" a={wf(5, 'sixty')} /><P t="+\:36" a={wf(5, 'plus')} /><P t="=100" col={OK} a={wf(5, 'one hundred')} /></Row>
      <Mk x={1530} y={748} s={68} ok o={on(wf(5, 'one hundred') + 6)} />
      <Chime at={wf(5, 'one hundred') + 4} />
    </Trap.Provider>
  );
};

export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const [, L1, L2] = scene.lines.map((l) => l.from);
  const X = (i: number) => 360 + i * 120, Y = 460;
  const out = on(wf(0, 'outside')), tst = wf(1, 'gets');
  const first = 1 - ease(f, L2 - 6, 8);
  const zone = (x: number, w: number, col: string, o: number) => <rect x={x} y={345} width={w} height={230} rx={24} fill={col} opacity={o} />;
  return (
    <>
      <T x={960} y={165} s={76} c o={on(2, L2 - 6)}>Why can we trust this?</T>
      <Svg>
        <defs><pattern id="hatch" width={26} height={26} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={26} height={26} fill="#fde8e8" /><rect width={9} height={26} fill="#f7b9b9" /></pattern></defs>
        {zone(290, 470, 'url(#hatch)', out)}{zone(1160, 470, 'url(#hatch)', out * first)}
        {zone(796, 328, 'rgba(12,194,129,0.18)', on(L1 + 8, L2 - 6))}
      </Svg>
      <Rail y={Y} o={first} tiles={range(11).map((i) => ({ x: X(i), a: i, wait: i > 3 && i < 7 ? wf(1, 'everything') + (i - 4) * 8 : undefined, no: i === 4 ? tst : i === 6 ? tst + 14 : undefined, ok: i === 5 ? tst + 7 : undefined }))} walls={[{ side: 'l', x: X(3.5), at: 14 }, { side: 'r', x: X(6.5), at: 22 }]} />
      <Rail y={Y} o={on(L2 - 6)} tiles={range(11).map((i) => ({ x: X(i), ok: i === 4 ? wf(2, 'gets') : undefined }))} walls={[{ side: 'l', x: X(3.5), at: -30 }]} />
      {[520, 1400].map((x, i) => <T key={x} x={x} y={605} s={52} col={RED} c o={on(wf(0, 'proved')) * first}>{'proved impossible'}</T>)}
      <T x={960} y={605} s={52} col="#0a9a66" c o={on(wf(1, 'tested'), L2 - 6)}>all tested</T>
      <T x={620} y={725} s={56} k="chip" col="#0a9a66" c o={on(wf(1, 'no answer'), L2 - 6)}>no answer missed</T>
      <T x={1300} y={725} s={56} k="chip" col="#0a9a66" c o={on(wf(1, 'no fakes'), L2 - 6)}>no fakes</T>
      <T x={960} y={165} s={76} c o={on(wf(2, 'least') - 6)}>For a least value</T>
      <T x={525} y={605} s={56} col={RED} c o={on(wf(2, "can't"))}>can't go lower</T>
      <T x={525} y={260} s={52} c o={on(wf(2, 'wall'))}>the wall</T>
      <T x={1060} y={260} s={52} c o={on(wf(2, 'example'))}>an example</T>
      <T x={840} y={605} s={56} col={OK} o={on(wf(2, 'gets'))}>it gets there</T>
      <Chime at={wf(2, 'gets')} v={0.2} />
    </>
  );
};
