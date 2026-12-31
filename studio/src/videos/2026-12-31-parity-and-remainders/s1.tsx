import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { Arrow, Bd, Card, Chime, DARK, Dial, DigitRow, GREY, Head, In, Lb, Mk, NC, Ne, Num, OK, P, RED, Row, Sieve, Svg, T, To, W, beat, bounce, through, useOn, wordsOf } from './kit';

// what falls in the title sieve: x of each card; only the two above a hole pass
const RAIN = [430, 540, 650, 760, 870, 980, 1090, 1200, 1310, 1420, 1530];
const HOLES = [760, 1310];

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const [, L1, L2, L3] = scene.lines.map((l) => l.from);
  const o = 1 - ease(f, L2 - 6, 6);
  const tP = wf(0, 'can it'), tD = wf(1, 'division');
  const frame = ease(f, wf(0, 'one big'), 12) * o;
  return (
    <>
      <DigitRow perms={['729416385', '361958724', '895271436', '583947261']} times={[3, 34, 65]} y={360} o={o} />
      <div style={{ position: 'absolute', left: 310, top: 255, width: 1300, height: 210, borderRadius: 34, border: `8px solid ${DARK}`, boxSizing: 'border-box', opacity: frame, transform: `scale(${1.05 - 0.05 * frame})` }} />
      <div style={{ transform: `scale(${1 + 0.07 * beat(f, wf(0, 'prime'), 1, 18)})`, transformOrigin: '960px 580px' }}><T x={960} y={505} s={120} c o={on(tP) * o}>prime?</T></div>
      {f >= tD && <Dial x={960} y={770} d="?" s={104} o={o * ease(f, tD, 4)} k={0.6 + 0.4 * pop(f, tD) + 0.07 * beat(f, wf(1, 'settles'), 1, 18)} />}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: on(L2, L3 - 6), transform: `scale(${0.9 + 0.1 * pop(f, L2)})` }}>
        <div style={{ fontSize: 100, fontWeight: 900 }}>Hi, I'm Vantee!</div>
        <BrandMark size={110} />
      </div>
      <T x={960} y={135} s={54} col={C.primary} c o={on(L3 + 4)}>Today's strategy</T>
      <T x={960} y={195} s={122} c o={on(wf(3, 'parity'))}>Parity and Remainders</T>
      <T x={960} y={355} s={60} col={C.muted} c o={on(wf(3, 'used'))}>used as a filter</T>
      <Sieve y={650} d="?" slots={HOLES.map((x) => ({ x, w: 104, a: wf(3, 'right divisor') }))} o={on(wf(3, 'filter'))} />
      {RAIN.map((x, i) => {
        const t = wf(3, 'can wipe') + ((i * 5) % 11) * 4;
        const pass = HOLES.includes(x);
        const a = pass ? through(f, t, x, 490, x, 565, 768) : bounce(f, t, x, 490, x, 566);
        return <NC key={x} x={a.x} y={a.y} w={84} h={96} st={pass ? (f > t + 26 ? 'maybe' : undefined) : f > t + 15 ? 'grey' : undefined} strike={pass ? 0 : ease(f, t + 15, 8)} o={on(wf(3, 'filter') + i)} />;
      })}
    </>
  );
};

export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const y = (i: number) => 130 + i * 240;
  const snip = (t: number, c: React.ReactNode) => <span style={{ opacity: on(t), background: C.bg, borderRadius: 18, padding: '10px 24px' }}>{c}</span>;
  const line = (i: number, c: React.ReactNode, top = 70) => <div style={{ position: 'absolute', left: 740, top: y(i) + top, display: 'flex', gap: 22, fontSize: 46, fontWeight: 700, whiteSpace: 'nowrap' }}>{c}</div>;
  const M = ({ t, children }: { t: number; children: React.ReactNode }) => <Mark on={t + 4}>{children}</Mark>;
  const tq = wf(0, 'squares'), tc = wf(0, 'cubes'), tp = wf(0, 'primes'), ta = wf(1, 'added'), ts = wf(1, 'shuffled'), tw = wf(2, 'whole'), tm = wf(2, 'far too');
  return (
    <>
      {[0, 1, 2].map((i) => <Card key={i} y={y(i)} h={222} o={on(L[i])} />)}
      <Head y={y(0) + 75} n={1} col={DARK} o={on(L[0])}><span style={{ opacity: on(wf(0, 'special')) }}>special numbers</span></Head>
      {line(0, <>{snip(tq, <>a <M t={tq}>perfect square</M></>)}{snip(tc, <>a <M t={tc}>cube</M></>)}{snip(tp, <>is also <M t={tp}>prime</M></>)}</>)}
      <Head y={y(1) + 75} n={2} col={DARK} o={on(L[1])}><span style={{ opacity: on(wf(1, 'digits')) }}>digits</span></Head>
      {line(1, <>{snip(ta, <>the <M t={ta}>sum of its digits</M></>)}{snip(ts, <M t={ts}>rearrange the digits</M>)}</>)}
      <Head y={y(2) + 75} n={3} col={DARK} o={on(L[2])}><span style={{ opacity: on(tw) }}>whole numbers</span></Head>
      {line(2, snip(tw, <>How many <M t={wf(2, 'numbers')}>positive whole numbers</M> …?</>), 22)}
      <div style={{ position: 'absolute', left: 764, top: y(2) + 122, width: 1056, height: 84, overflow: 'hidden', opacity: on(tm) }}>
        <div style={{ display: 'flex', gap: 14, transform: `translateX(${-3.4 * Math.max(0, f - tm)}px)` }}>
          {Array.from({ length: 40 }, (_, i) => <span key={i} style={{ flex: 'none', width: 92, height: 72, borderRadius: 16, background: '#e3e6ec', color: '#7d8493', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>)}
        </div>
      </div>
    </>
  );
};

export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const [, L1] = scene.lines.map((l) => l.from);
  const a = 1 - ease(f, L1 - 8, 8);
  const tq = wf(0, 'choose'), t2 = wf(0, 'by two', 1);
  const rows: [React.ReactNode, number, number][] = [
    [<>Pick a divisor with<br />few remainders</>, wf(1, 'step one'), wf(1, 'pick')],
    [<>Cross out wrong<br />remainders</>, wf(2, 'step two'), wf(2, 'cross')],
    [<>Test the survivors</>, wf(3, 'step three'), wf(3, 'test')],
  ];
  const few = wf(1, 'only a few');
  const cross = wf(2, 'cross'), t3 = wf(3, 'test');
  // four cases with remainders 0, 2, 1, 3: two pass, two don't
  const cases = [{ x: 1270, r: 0, h: 1400 }, { x: 1420, r: 2, b: 1530 }, { x: 1570, r: 1, h: 1660 }, { x: 1720, r: 3, b: 1790 }];
  return (
    <>
      {a > 0 && (
        <div style={{ opacity: a }}>
          <Dial x={960} y={280} d={<span style={{ display: 'inline-block', width: '0.7em', textAlign: 'center', transform: `scaleX(${f < tq ? 1 : Math.abs(Math.cos(Math.PI * ease(f, tq, 16)))})` }}>{f >= tq + 8 ? '?' : 2}</span>} s={130} o={on(t2)} />
          {[['even', 0, 640, wf(0, 'even')], ['odd', 1, 1280, wf(0, 'odd')]].map(([w, r, x, t]) => (
            <div key={w as string} style={{ opacity: on(t as number, tq) }}>
              <NC x={x as number} y={580} w={330} h={270} n={w} s={92} r={r as number} ra={wf(0, 'remainder')} />
            </div>
          ))}
          <T x={960} y={545} s={76} c o={on(tq + 8)}>You choose the divisor!</T>
        </div>
      )}
      {f >= L1 && rows.map(([s, t, tw], i) => {
        const p = on(t);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: 140 + i * 236, width: 960, height: 212, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${p > 0.5 ? DARK : 'transparent'}`, opacity: 0.3 + 0.7 * p, padding: '0 40px', display: 'flex', alignItems: 'center', gap: 34, fontSize: 60, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
            <Num n={i + 1} col={p > 0.5 ? DARK : GREY} s={92} /><span style={{ opacity: on(tw), whiteSpace: 'nowrap' }}>{s}</span>
          </div>
        );
      })}
      {f >= L1 && (
        <>
          <Sieve y={470} x1={1100} x2={1852} d="?" o={on(wf(1, 'divisor'))} slots={[{ x: 1400, r: 0, w: 136, a: few }, { x: 1660, r: 1, w: 136, a: few + 8 }]} />
          <T x={1530} y={535} s={48} col={C.muted} c o={on(few, wf(2, 'step two'))}>few holes</T>
          {cases.map(({ x, r, h, b }, i) => {
            const t = cross + [0, 20, 42, 62][i]; // each waits until the bar is free
            const p = h ? through(f, t, x, 230, h, 355, 640) : bounce(f, t, x, 230, b ?? x, 366);
            const good = r === 0;
            return <NC key={x} x={p.x} y={p.y} w={116} h={136} n="?" s={48} r={r} ra={wf(2, 'step two') + i * 5} o={on(wf(2, 'step two') + i * 5 - 4)} st={h ? (f >= t3 + 24 + i * 6 ? (good ? 'ok' : 'no') : f > t + 26 ? 'maybe' : undefined) : f > t + 15 ? 'grey' : undefined} strike={h ? 0 : ease(f, t + 15, 8)} />;
          })}
          <T x={1530} y={730} s={48} col={C.muted} c o={on(cross + 72, t3 + 20)}>maybe</T>
          <Mk x={1480} y={608} s={64} ok o={on(t3 + 24)} /><Mk x={1740} y={608} s={64} o={on(t3 + 36)} />
          <T x={1530} y={730} s={48} col={RED} c o={on(wf(3, 'passing'))}>passed <span style={{ opacity: on(wf(3, 'proves')) }}><Ne s={44} col={RED} /> proved</span></T>
        </>
      )}
    </>
  );
};

const FOUR = [{ n: '1126', x: 420, r: 2 }, { n: '1146', x: 780, r: 2 }, { n: '1156', x: 1140, r: 0, l: 400 }, { n: '1176', x: 1500, r: 0, l: 1360 }];
const HX = [640, 950, 1260, 1550];
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const six = wf(0, 'in six', 1);
  const dig = [wf(4, 'twenty six'), wf(4, 'forty six'), wf(5, 'fifty six'), wf(5, 'seventy six')];
  const bead = [wf(4, 'leave two', 1), wf(4, 'leave two', 1) + 5, wf(5, 'leave zero', 1), wf(5, 'leave zero', 1) + 5];
  const go = [wf(4, 'cross'), wf(4, 'cross') + 20, wf(5, 'zero') + 14, wf(5, 'zero') + 30];
  const alg = on(L[1], L[3] - 6);
  const isSq = wf(6, 'our square'), notSq = wf(7, 'not a square');
  const X = (v: number) => 460 + ((v - 1156) / (1225 - 1156)) * 1000; // number line to scale
  return (
    <>
      <T x={960} y={420} s={76} c o={on(wf(0, 'one of'), L[1] - 6)}>Which one is a <span style={{ opacity: on(wf(0, 'perfect')) }}>perfect square?</span></T>
      <T x={960} y={560} s={56} col={C.muted} c o={on(wf(0, 'last digit'), L[1] - 6)}>last digit 6: no help</T>

      <Dial x={1740} y={235} d={4} s={70} o={on(wf(1, 'four'), L[3] - 6)} />
      <div style={{ opacity: alg }}>
        <Row x={200} y={428} s={68}><W a={wf(1, 'an even')}>even:</W><P t={f < wf(1, 'its square') ? '(2k)^{\\phantom{2}}' : '(2k)^2'} a={wf(1, 'two k')} /><P t="=4k^2" a={wf(1, 'four k')} /></Row>
        <Bd r={0} x={1640} y={483} s={84} a={wf(1, 'zero')} /><T x={1290} y={453} s={48} col={C.muted} o={on(wf(1, 'remainder'))}>remainder</T>
        <Row x={200} y={575} s={68} o={on(L[2])}><W>odd:</W><P t={f < wf(2, 'its square') ? '(2k+1)^{\\phantom{2}}' : '(2k+1)^2'} a={wf(2, 'two k')} /><P t="=4k^2" a={wf(2, 'four k')} /><P t="+\,4k" a={wf(2, 'plus four', 1)} /><P t="+\,1" a={wf(2, 'plus four', 4)} /></Row>
        <Svg><g opacity={on(wf(2, 'remainder'))}><path d="M 795 687 V 707 H 1090 V 687" fill="none" stroke={DARK} strokeWidth={7} strokeLinejoin="round" /></g></Svg>
        <T x={942} y={716} s={50} col={DARK} c o={on(wf(2, 'remainder'))}>multiple of 4</T>
        <T x={1290} y={600} s={48} col={C.muted} o={on(wf(2, 'remainder'))}>remainder</T><Bd r={1} x={1640} y={630} s={84} a={wf(2, 'remainder one', 1)} />
      </div>

      <Sieve d={4} o={on(L[3], L[7] - 6)} slots={[{ x: HX[0], r: 0, a: wf(3, 'zero') }, { x: HX[1], r: 1, a: wf(3, 'or one', 1) }, { x: HX[2], r: 2, a: wf(3, 'never') + 4, shut: wf(3, 'two or') + 8 }, { x: HX[3], r: 3, a: wf(3, 'or three', 1), shut: wf(3, 'or three', 1) + 8 }]} />
      <T x={795} y={620} s={50} c o={on(wf(3, 'square'), wf(5, 'zero'))}>squares pass here</T>
      <T x={1405} y={620} s={50} col={RED} c o={on(wf(3, 'never'), wf(5, 'zero'))}>never a square</T>
      <Row x={960} y={385} s={60} c o={1 - ease(f, go[0] - 4, 8)}><P t="100" a={wf(4, 'hundred')} /><P t="=4\times 25" a={wf(4, 'multiple')} /></Row>

      {FOUR.map(({ n, x, r, l }, i) => {
        const t = go[i];
        const p = l ? through(f, t, x, 235, HX[0], 440, 725, l) : bounce(f, t, x, 235, HX[2], 446);
        const lit = on(dig[i]);
        const u = ease(f, six + i * 4, 10) * (1 - ease(f, L[1], 10));
        const st = i === 2 && f >= isSq ? 'ok' : i === 3 && f >= notSq ? 'no' : l ? (f > t + 26 ? 'maybe' : undefined) : f > t + 15 ? 'grey' : undefined;
        const num = <><span style={{ opacity: 1 - 0.55 * lit }}>{n.slice(0, 2)}</span><span style={{ ...(lit > 0 && { textDecoration: `underline 6px rgba(57,65,90,${lit})`, textUnderlineOffset: 5 }) }}>{n[2]}<span style={{ ...(u > 0 && { textDecoration: `underline 6px rgba(57,65,90,${u})`, textUnderlineOffset: 5 }) }}>6</span></span></>;
        return <NC key={n} x={p.x} y={p.y} w={226} h={156} n={num} s={68} r={r} ra={bead[i]} st={st} strike={l ? 0 : ease(f, t + 15, 8)} o={on(wf(0, 'four') - 12 + i * 5)} />;
      })}
      {[545, 1500].map((x, i) => <T key={x} x={x} y={690} s={54} col={C.muted} o={on(go[3] + 40, i ? wf(7, 'last number') : L[6] - 2)}>maybe</T>)}
      <Row x={545} y={680} s={60}><P t="=" a={wf(6, 'thirty')} /><P t="34^2" a={wf(6, 'thirty')} /></Row>
      <Mk x={750} y={690} s={70} ok o={on(isSq)} /><Chime at={isSq + 8} />

      <Svg>
        <g opacity={on(L[7])}>
          <line x1={420} x2={420 + 1080 * ease(f, L[7], 14)} y1={470} y2={470} stroke={GREY} strokeWidth={9} strokeLinecap="round" />
          <circle cx={X(1156)} cy={470} r={17} fill={OK} /><Lb x={X(1156)} y={515} s={50}>1156</Lb>
          <g opacity={on(wf(7, 'square'))}><circle cx={X(1225)} cy={470} r={17} fill={DARK} /></g>
          <Lb x={X(1225)} y={515} s={50} o={on(wf(7, 'one'))}>1225</Lb>
          <g opacity={on(wf(7, 'last number'))}><circle cx={X(1176)} cy={470} r={17} fill={RED} /><Lb x={X(1176)} y={425} s={50} col={RED}>1176</Lb></g>
        </g>
      </Svg>
      <Row x={X(1156)} y={370} s={50} c><P t="34^2" a={L[7] + 4} /></Row>
      <Row x={X(1225)} y={370} s={50} c><P t="35^2" a={wf(7, 'square')} /></Row>
      <T x={1360} y={565} s={50} c o={on(wf(7, 'passed'))}>passed the filter<span style={{ color: RED, opacity: on(notSq - 8) }}>, not a square</span></T>
      <Mk x={1500} y={690} s={70} o={on(notSq)} />
    </>
  );
};

export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const [, L1, L2] = scene.lines.map((l) => l.from);
  const p0 = on(0, L1 - 8), p1 = on(L1, L2 - 8), p2 = on(L2);
  const one = wf(0, 'only one'), ne = wf(0, "can't be"), sh = wf(1, 'share'), mb = wf(1, 'maybe');
  const flip = wf(2, 'swap'), flipB = wf(2, 'part');
  // a letter that turns into its remainder bead
  const Ltr = ({ c, r, t }: { c: string; r: number; t: number }) => {
    const p = ease(f, t, 14);
    return <span style={{ display: 'inline-flex', width: 96, height: 96, alignItems: 'center', justifyContent: 'center', transform: `scaleX(${Math.max(0.04, Math.abs(Math.cos(Math.PI * p)))})` }}>{p < 0.5 ? <In t={c} s={88} /> : <Bd r={r} s={92} />}</span>;
  };
  const box = (y: number, w: string, op: string, t: number, r: number) => (
    <div style={{ opacity: on(t) }}>
      <Card x={300} y={y} w={1320} h={200} />
      <T x={350} y={y + 65} s={56} col={C.muted}>{w}</T>
      <div style={{ position: 'absolute', left: 740, top: y + 44, display: 'flex', alignItems: 'center', gap: 26, fontSize: 84, fontWeight: 900 }}><Ltr c="a" r={1} t={flip} /><In t={op} s={76} /><Ltr c="b" r={2} t={flipB} /></div>
      <Svg><Arrow x1={1100} x2={1280} y1={y + 100} y2={y + 100} p={ease(f, wf(2, 'final'), 14)} /></Svg>
      <Bd r={r} x={1410} y={y + 100} s={92} a={wf(2, 'final remainder', 1)} />
    </div>
  );
  return (
    <>
      <Dial x={960} y={190} d={4} s={72} o={on(0, L2 - 8)} />
      {p0 > 0 && (
        <div style={{ opacity: p0 }}>
          <NC x={580} y={440} w={380} h={290} n="1126" s={110} r={2} ra={one} k={1 + 0.04 * beat(f, wf(0, 'a number'), 1, 16)} />
          <NC x={1340} y={440} w={380} h={290} n="1156" s={110} r={0} ra={one + 10} />
          <T x={960} y={375} s={120} col={RED} c o={on(ne)}><Ne s={110} col={RED} /></T>
          <T x={960} y={650} s={60} c o={on(wf(0, 'if the'))}>different remainders<span style={{ opacity: on(wf(0, "numbers can't")) }}> <To /> different numbers</span></T>
        </div>
      )}
      {p1 > 0 && (
        <div style={{ opacity: p1 }}>
          <NC x={580} y={440} w={380} h={290} n="1156" s={110} r={0} ra={sh} st={f >= mb ? 'maybe' : undefined} />
          <NC x={1340} y={440} w={380} h={290} n="1176" s={110} r={0} ra={sh + 5} st={f >= mb ? 'maybe' : undefined} />
          <T x={960} y={375} s={120} col={RED} c o={on(wf(1, 'different'))}><Ne s={110} col={RED} /></T>
          <T x={960} y={650} s={60} c o={on(wf(1, 'so a'))}>same remainder <To /> <span style={{ opacity: on(mb) }}>only “maybe”</span></T>
        </div>
      )}
      {p2 > 0 && (
        <div style={{ opacity: p2 }}>
          <T x={960} y={140} s={58} c o={on(wf(2, 'one more'))}>One more tool: <span style={{ opacity: on(wf(2, 'swap')) }}>swap for remainders</span></T>
          {box(245, 'sum', '+', wf(2, 'sum'), 3)}
          {box(480, 'product', '\\times', wf(2, 'product'), 2)}
          <T x={960} y={715} s={60} c o={on(wf(2, 'stays'))}>same final remainder</T>
        </div>
      )}
    </>
  );
};
