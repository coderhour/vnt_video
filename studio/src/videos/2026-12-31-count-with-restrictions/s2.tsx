import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import FIG from './figures.json';
import { Card, Chs, DK, Eq, Float, GLUE, GREY, Glue, Hi, Lb, Mk, RED, Slots, Snd, Star, Svg, T, TICK, Trio, beat, mv, useOn, wordsOf } from './kit';

// ---------- example 1: the car, from above, driving left ----------
const SEAT: Record<string, [number, number]> = { driver: [420, 700], pass: [420, 300], b1: [790, 300], b2: [790, 500], b3: [790, 700] };
const PC: Record<string, string> = { Mom: '#d6457f', Dad: '#2f6fd0', Mia: '#e07b1a', Leo: '#148f77', Zoe: '#7b61ff' };
const WAIT = (i: number): [number, number] => [1100 + i * 160, 215];
const Person: React.FC<{ n: string; x: number; y: number; o?: number; hot?: number; star?: number }> = ({ n, x, y, o = 1, hot = 0, star = 0 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${1 + 0.14 * hot})`} opacity={o}>
      <ellipse rx={76} ry={48} fill={PC[n]} opacity={0.35} />
      <circle r={60} fill={PC[n]} stroke="#fff" strokeWidth={5} />
      <Lb x={0} y={2} s={45} col="#fff">{n}</Lb>
      <Star x={52} y={-46} s={0.95} o={star} />
    </g>
  );

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const tM = wf(3, 'mom'), tD = wf(3, 'dad');
  const leo = [wf(4, 'leo'), wf(4, 'he has'), wf(4, 'back seats')];
  const go = [wf(5, 'three times'), wf(5, 'two times'), wf(5, 'one')];
  const tR = wf(7, 'mia sat'), tB = wf(7, 'in the back'), tF = wf(7, 'in front'), tS = wf(8, 'seat leo');
  const W = range(5).map(WAIT);
  const k = (t: number, [x, y]: [number, number]): [number, number, number] => [t, x, y];
  const end = (n: string) => Object.values(SEAT)[FIG.seats.indexOf(n)]; // final seating
  const pos: Record<string, [number, number]> = {
    Mom: mv(f, [k(0, W[0]), k(tM, SEAT.driver), k(tD - 4, W[0]), k(go[2], end('Mom')), k(tR, W[0])], 14),
    Dad: mv(f, [k(0, W[1]), k(tD, end('Dad'))], 14),
    Mia: mv(f, [k(0, W[2]), k(go[0], end('Mia')), k(tR, W[2]), k(tB, SEAT.b2), k(tF, SEAT.pass), k(tS, W[2])], 14),
    Leo: mv(f, [k(0, W[3]), k(leo[0], SEAT.b1), k(leo[1], SEAT.b2), k(leo[2], SEAT.b3), k(wf(4, 'three choices'), end('Leo')), k(tR, W[3]), k(wf(8, 'always'), SEAT.b1)], 14),
    Zoe: mv(f, [k(0, W[4]), k(go[1], end('Zoe')), k(tR, W[4])], 14),
  };
  const two = wf(7, 'two seats'), three = wf(7, 'three');
  const lit = (s: string) => {
    if (s === 'driver') return on(wf(2, 'fussiest'), L[4]);
    if (s[0] !== 'b') return on(wf(5, 'three seats'), go[0]);
    const five = s !== 'b1' ? on(wf(5, 'three seats'), s === 'b2' ? go[1] : go[2]) : 0;
    return Math.max(on(wf(4, 'three back'), L[5]), five, s !== 'b2' ? on(two, tF) : 0, on(three));
  };
  const slotO = 1 - on(tR);
  const names = ['mom', 'dad', 'mia', 'leo', 'zoe'];
  return (
    <>
      <Svg>
        <rect x={130} y={195} width={850} height={620} rx={150} fill="#e4ebf7" stroke="#93a1bd" strokeWidth={10} />
        <path d="M 226 300 Q 180 505 226 710 L 276 680 Q 244 505 276 330 Z" fill="#b9d4f5" stroke="#93a1bd" strokeWidth={6} />
        <g fill="#ffe08a" stroke="#93a1bd" strokeWidth={5}><rect x={146} y={290} width={26} height={76} rx={12} /><rect x={146} y={644} width={26} height={76} rx={12} /></g>
        <g fill="none" stroke="#3a4256" strokeWidth={10}><ellipse cx={304} cy={700} rx={18} ry={52} /><path d="M304 648 V752" strokeWidth={6} /></g>
        {Object.entries(SEAT).map(([s, [x, y]]) => {
          const p = lit(s);
          return <rect key={s} x={x - 82} y={y - 78} width={164} height={156} rx={30} fill={p > 0.5 ? '#dcf7ec' : '#fff'} stroke={p > 0.5 ? GLUE : GREY} strokeWidth={p > 0.5 ? 11 : 6} />;
        })}
        <Star x={492} y={632} s={1.1} o={on(wf(2, 'so fussiest'), tR)} />
        <Lb x={420} y={500} s={46} o={on(wf(0, 'two seats'))}>2 in front</Lb>
        <Lb x={790} y={160} s={46} o={on(wf(0, 'three'))}>3 in back</Lb>
        {names.map((n, i) => { const N = n[0].toUpperCase() + n.slice(1); return (
          <Person key={n} n={N} x={pos[N][0]} y={pos[N][1]} o={on(wf(0, n))} star={n === 'leo' ? on(wf(2, 'so fussiest'), tR) : 0}
            hot={(n === 'mom' || n === 'dad' ? beat(f, wf(1, 'mom'), 2) : 0) + (n === 'leo' ? beat(f, wf(1, 'leo'), 2) : 0) + (n === 'mom' || n === 'mia' || n === 'zoe' ? beat(f, wf(5, 'three people'), 2, 12) : 0)} />
        ); })}
        <Slots x={1115} y={645} step={215} w={140} o={on(L[2]) * slotO} items={[{ l: 'driver', v: '2', at: wf(3, 'two choices') }, { l: 'Leo', v: '3', at: wf(4, 'three choices') }, { l: 'the rest', v: '6', at: wf(5, 'six') }]} total="36" tAt={wf(6, 'thirty')} hot={[wf(6, 'two'), wf(6, 'three'), wf(6, 'six')]} />
      </Svg>
      <T x={1030} y={315} s={52} k="chip" col={C.ink} o={on(wf(1, 'only'))}><Hi at={wf(2, 'only')}>only</Hi> Mom or Dad can drive</T>
      <T x={1030} y={415} s={52} k="chip" col={C.ink} o={on(wf(1, 'leo'))}>Leo <Hi at={wf(2, 'must')}>must</Hi> sit in the back</T>
      <T x={1030} y={560} s={64} o={on(wf(1, 'how many'), L[2] - 4)}>How many ways to sit?</T>
      <Eq x={1375} y={735} s={62} c o={slotO} ps={[['3', on(go[0])], ['\\times\\,2', on(go[1])], ['\\times\\,1', on(go[2])], ['=6', on(wf(5, 'six'))]]} />
      <T x={1030} y={530} s={54} o={on(tB)}>Mia in the back → <span style={{ opacity: on(two) }}>Leo: 2 seats</span></T>
      <T x={1030} y={620} s={54} o={on(tF)}>Mia in front → <span style={{ opacity: on(three) }}>Leo: 3 seats</span></T>
      <T x={1030} y={725} s={60} k="solid" col={RED} o={on(wf(8, 'the count'), tS - 4)}>2 or 3? The count changes!</T>
      <T x={1030} y={725} s={60} k="solid" col={DK} o={on(tS + 6)}>Leo first →{f >= wf(8, 'always') && ' always 3'}</T>
      <Snd at={wf(6, 'thirty') + 10} v={0.2} />
    </>
  );
};

// ---------- example 2: the parade, driving left ----------
const PX = range(7).map((i) => 300 + i * 220);
const CH2 = ['72', '144', '240', '288', '432'];
const Q2: React.FC<{ a?: number; b?: number; c?: number; d?: number }> = ({ a = -9, b = -9, c = -9, d = -9 }) => {
  const on = useOn();
  const s = (t: number, x: React.ReactNode) => <span style={{ opacity: on(t) }}>{x}</span>;
  return <>{s(-9, '7 different floats drive in a line.')} {s(a, 'The band is right next to the dragon')} {s(b, 'and right next to the ship.')} {s(c, "The clown can't be first or last.")} {s(d, <span style={{ color: C.violet }}>How many orders?</span>)}</>;
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const road = 625;
  return (
    <>
      <Card o={on(-9)} s={52}><Q2 a={wf(1, 'the band')} b={wf(1, 'and also')} c={wf(2, 'the clown')} d={wf(2, 'how many')} /></Card>
      <Svg>
        <line x1={150} x2={1770} y1={road} y2={road} stroke="#c9cedb" strokeWidth={10} strokeLinecap="round" />
        {FIG.parade.map((k, i) => {
          const hot = (k === 'band' ? beat(f, wf(1, 'band'), 1, 24) : k === 'dragon' ? beat(f, wf(1, 'dragon'), 1, 24) : k === 'ship' ? beat(f, wf(1, 'ship'), 1, 24) : k === 'clown' ? beat(f, wf(2, 'clown'), 1, 24) : 0) + (f < scene.lines[1].from ? beat(f, wf(0, 'different') + i * 4, 1, 14) : 0);
          return <Float key={k} k={k} x={PX[i] + 1500 * (1 - ease(f, 14 + i * 7, 34))} y={road - 72} hot={hot} />;
        })}
        <Lb x={PX[0]} y={400} s={54} col={C.muted} o={on(wf(2, 'first'))}>first</Lb>
        <Lb x={PX[6]} y={400} s={54} col={C.muted} o={on(wf(2, 'last'))}>last</Lb>
        <Arrow3 o={on(wf(0, 'in a line'))} />
      </Svg>
      <Chs y={738} items={CH2} o={on(170)} />
    </>
  );
};
const Arrow3: React.FC<{ o: number }> = ({ o }) => <g opacity={o}><path d="M1080 400 H840 M868 376 L840 400 L868 424" stroke={C.muted} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card w={1240} s={46}><Q2 /></Card>
    <Svg>
      <line x1={90} x2={1340} y1={620} y2={620} stroke="#c9cedb" strokeWidth={8} strokeLinecap="round" />
      {FIG.parade.map((k, i) => <Float key={k} k={k} x={180 + i * 178} y={562} s={0.8} />)}
      <Lb x={180} y={440} s={46} col={C.muted}>first</Lb><Lb x={180 + 6 * 178} y={440} s={46} col={C.muted}>last</Lb>
    </Svg>
    <Chs x={715} y={728} items={CH2} s={52} gap={18} />
    <Countdown scene={scene} seconds={5} x={1620} y={440} tick={TICK} />
  </>
);

/** The glued block, small enough for one spot. */
const Block: React.FC<{ x: number; y: number; s: number; step: number; o?: number; v?: number; label?: boolean }> = ({ x, y, s, step, o = 1, v = 0, label }) => (
  <g opacity={o}><Glue x={x - step * 1.5 - 4} y={y - 100 * s} w={step * 3 + 8} h={186 * s} o={1} /><Trio v={FIG.trio[v]} x={x} y={y} s={s} step={step} name={false} />{label && <Lb x={x} y={y + 100} s={46} col={DK}>block</Lb>}</g>
);
const SX = range(5).map((i) => 320 + i * 320);
const SY = 455;

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const w1 = [wf(1, 'dragon band'), wf(1, 'band ship'), wf(1, 'ship or')];
  const w2 = [wf(1, 'or ship', 1), wf(1, 'band dragon'), wf(1, 'band dragon', 1)];
  const park = (i: number): [number, number] => [1330 + (i % 2) * 260, 265 + Math.floor(i / 2) * 235];
  const singles = ['clown', 'rocket', 'castle', 'robot'];
  const tG = wf(2, 'glue'), tL = wf(2, 'we line');
  const tC = wf(3, 'the clown'), nf = wf(3, 'not first'), nl = wf(3, 'not last'), t3 = wf(3, 'three');
  const s = [wf(4, 'four times'), wf(4, 'three times'), wf(4, 'two'), wf(4, 'one')];
  const t24 = wf(4, 'twenty'), tB = wf(5, 'b');
  const o01 = on(-9, L[3] - 6), o3 = on(L[3]);
  // line 2: block and singles in one row
  const rowX = [480, 880, 1120, 1360, 1600];
  const start = (k: string) => PX[FIG.parade.indexOf(k)];
  return (
    <>
      <T x={960} y={140} s={62} c k="chip" col={C.ink} o={on(-9, L[1] - 4)}>band <Hi at={wf(0, 'right next')}>right next to</Hi> dragon, <Hi at={wf(0, 'right next') + 10}>right next to</Hi> ship</T>
      <T x={960} y={640} s={90} c col={DK} o={on(wf(0, 'glue'), L[1] - 4)}>glue!</T>
      <Svg o={o01}>
        {/* the seven floats; the four singles park, the trio is built word by word */}
        {singles.map((k, i) => { const [x, y] = mv(f, [[0, start(k), 460], [L[1], ...park(i)], [tL, rowX[i + 1], 460]], 18); return <Float key={k} k={k} x={x} y={y} o={f >= L[1] && f < tL ? 0.55 : 1} />; })}
        {['dragon', 'band', 'ship'].map((k, i) => {
          const x0 = 300 + i * 200;
          const [x, y] = mv(f, [[0, start(k), 460], [L[1], 330 + i * 240, 265], [tG, x0 + 100, 265], [tL, 480 + (i - 1) * 150, 460]], 18);
          const lit = f < L[1] ? (k === 'band' ? beat(f, wf(0, 'right next'), 2) : beat(f, wf(0, 'right next') + 8 * i, 2)) : beat(f, w1[i], 1, 22) + (k === 'band' ? beat(f, wf(1, 'band touches'), 1, 24) + beat(f, wf(1, 'middle'), 1, 20) : 0);
          return <Float key={k} k={k} x={x} y={y} s={1 - 0.1 * ease(f, tL, 18)} hot={lit} />;
        })}
        {FIG.trio[1].map((k, i) => <Float key={k} k={k} x={330 + i * 240} y={500} o={on(w2[i], L[2])} hot={beat(f, w2[i], 1, 22)} />)}
        <Lb x={170} y={265} s={56} col={C.muted} o={on(w1[0], L[2])}>①</Lb><Lb x={170} y={500} s={56} col={C.muted} o={on(w2[0], L[2])}>②</Lb>
        <Glue x={480 - 240} y={340} w={480} h={250} o={on(tL + 16)} />
        {f < tL + 16 && <Glue x={285} y={150} w={630} h={250} o={on(wf(2, 'into one'), tL)} />}
        {rowX.map((x, i) => { const p = on(i === 0 ? wf(2, 'the block') : wf(2, 'four') + (i - 1) * 6); return <g key={i} opacity={p}><circle cx={x} cy={270} r={40} fill={C.violet} /><Lb x={x} y={272} s={52} col="#fff">{i + 1}</Lb></g>; })}
        <Lb x={960} y={180} s={64} col={C.violet} o={on(wf(2, 'five things'))}>5 things</Lb>
      </Svg>
      <Svg o={o3}>
        {SX.map((x, i) => {
          const p = i > 0 && i < 4 ? on(t3 + (i - 1) * 6, L[4]) : 0;
          return <g key={i}><rect x={x - 150} y={SY - 115} width={300} height={260} rx={26} fill={p > 0.5 ? '#dcf7ec' : '#fff'} stroke={p > 0.5 ? GLUE : GREY} strokeWidth={p > 0.5 ? 10 : 6} /></g>;
        })}
        <Lb x={SX[0]} y={SY - 150} s={48} col={C.muted} o={on(nf, L[4])}>first</Lb><Lb x={SX[4]} y={SY - 150} s={48} col={C.muted} o={on(nl, L[4])}>last</Lb>
        <Mk x={SX[0]} y={SY + 10} s={1.8} o={on(nf + 4, L[4])} /><Mk x={SX[4]} y={SY + 10} s={1.8} o={on(nl + 4, L[4])} />
        {(() => {
          const [x, y] = mv(f, [[0, SX[2], 195], [t3, SX[3], SY], [t3 + 16, SX[2], SY], [t3 + 32, SX[FIG.five.indexOf('clown')], SY]], 12, 30);
          return <><Float k="clown" x={x} y={y} hot={beat(f, tC, 1, 24)} /><Star x={x + 62} y={y - 60} o={on(wf(3, 'fussiest'), L[4])} /></>;
        })()}
        {/* the other four things wait on top, then take the four spots left */}
        {['block', 'rocket', 'castle', 'robot'].map((k, i) => {
          const w = [SX[0], SX[1], SX[3], SX[4]][i], tx = SX[FIG.five.indexOf(k)];
          const [x, y] = mv(f, [[0, w, 215], [s[i], tx, SY]], 14);
          const near = f >= wf(4, 'the other');
          return k === 'block' ? <Block key={k} x={x} y={y} s={0.56} step={90} o={near ? 1 : 0.45} label={f > s[0]} /> : <Float key={k} k={k} x={x} y={y} s={0.85 + 0.15 * ease(f, s[i], 14)} name={f > s[i]} o={near ? 1 : 0.45} />;
        })}
        {[0, 2, 3, 4].map((c, i) => <Lb key={c} x={SX[c]} y={SY - 152} s={64} o={on(s[i] + 4, L[5])}>{['4', '3', '2', '1'][i]}</Lb>)}
        {[SX[1], (SX[2] + SX[3]) / 2, (SX[3] + SX[4]) / 2].map((x, i) => <Lb key={x} x={x} y={SY - 152} s={56} col={C.muted} o={on(s[i + 1], L[5])}>×</Lb>)}
      </Svg>
      <Svg o={on(w1[0])}>
        <Slots x={700} y={755} step={260} w={150} items={[{ l: 'flip', v: '2', at: wf(1, 'two') }, { l: 'clown', v: '3', at: t3 + 6 }, { l: 'the rest', v: '24', at: t24 }]} total="144" tAt={wf(5, 'one hundred')} hot={[wf(5, 'two'), wf(5, 'three'), wf(5, 'twenty')]} />
      </Svg>
      <Chs y={150} items={CH2} o={on(L[5] + 4)} right={[1, tB]} />
      <Snd at={tG + 34} src={TICK} v={0.25} />
      <Snd at={tB + 8} />
      <Confetti x={820} y={200} start={tB} seed={4} />
    </>
  );
};

export const Ex2Check: SceneComponent = ({ scene }) => {
  const on = useOn();
  const f = useCurrentFrame();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const o = (i: number) => on(i ? L[i] : -9, L[i + 1] ? L[i + 1] - 7 : undefined, 6);
  const why = (i: number, t: number, s: string) => <T x={960} y={255} s={60} c col={RED} o={on(t) * o(i)}>{s}</T>;
  const eq = (i: number, ps: [string, number, string?][]) => <Eq x={960} y={725} s={76} c o={o(i)} ps={ps} />;
  const six = wf(3, 'allows'), mid = wf(3, 'then');
  const cl = wf(1, 'the clown');
  return (
    <>
      <Chs y={132} items={CH2} s={52} red={{ 0: [0, L[1]], 2: [L[1], L[2]], 3: [L[2], L[3]], 4: [L[3], 1e6] }} />
      {why(0, wf(0, 'forgets'), 'forgets the flip')}
      <Svg o={o(0)}>
        <Trio v={FIG.trio[0]} x={480} y={460} s={1} step={200} /><Glue x={160} y={345} w={640} h={250} o={1} />
        <Trio v={FIG.trio[1]} x={1440} y={460} s={1} step={200} o={on(wf(0, 'flip')) * 0.55} />
        <rect x={1120} y={345} width={640} height={250} rx={26} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="20 14" opacity={on(wf(0, 'flip'))} />
        <Lb x={1440} y={640} s={50} col={RED} o={on(wf(0, 'around'))}>missing</Lb>
      </Svg>
      {eq(0, [['3\\times24', on(wf(0, 'seventy') - 4)], ['=72', on(wf(0, 'seventy')), RED]])}
      {why(1, wf(1, 'forgets'), 'forgets the clown')}
      <Svg o={o(1)}>
        {SX.map((x, i) => <rect key={x} x={x - 150} y={SY - 95} width={300} height={260} rx={26} fill="#fff" stroke={i === 0 ? RED : GREY} strokeWidth={i === 0 ? 10 : 6} />)}
        {['clown', 'block', 'rocket', 'castle', 'robot'].map((k, i) => (k === 'block' ? <Block key={k} x={SX[i]} y={SY + 15} s={0.56} step={90} label /> : <Float key={k} k={k} x={SX[i]} y={SY + 15} hot={k === 'clown' ? beat(f, cl, 1, 20) : 0} />))}
        <Mk x={SX[0] + 145} y={SY - 90} s={1.3} o={on(cl)} />
      </Svg>
      {eq(1, [['2\\times120', on(wf(1, 'two times'))], ['=240', on(wf(1, 'one hundred')), RED]])}
      {why(2, wf(2, 'flips'), 'flips them separately')}
      <Svg o={o(2)}>
        <Lb x={520} y={485} s={54} col={C.muted} o={on(wf(2, 'front'))}>← front</Lb>
        <rect x={700} y={375} width={230} height={215} rx={26} fill="#fff" stroke={RED} strokeWidth={9} strokeDasharray="20 14" opacity={on(wf(2, 'they'))} />
        <Float k="band" x={1060} y={485} />
        <Float k="dragon" x={mv(f, [[0, 1290, 0], [wf(2, 'dragon'), 780, 0]], 16, 0)[0]} y={485 - 40 * ease(f, wf(2, 'dragon'), 16)} s={0.9} name={f < wf(2, 'dragon')} />
        <Float k="ship" x={mv(f, [[0, 1530, 0], [wf(2, 'ship'), 850, 0]], 16, 0)[0]} y={485 + 25 * ease(f, wf(2, 'ship'), 16)} s={0.9} name={f < wf(2, 'ship')} />
        <Mk x={815} y={375} s={1.4} o={on(wf(2, "can't"))} />
        <Lb x={1330} y={440} s={52} a="start" col={RED} o={on(wf(2, 'both'))}>two floats,</Lb><Lb x={1330} y={505} s={52} a="start" col={RED} o={on(wf(2, 'both'))}>one spot</Lb>
      </Svg>
      {eq(2, [['2\\times2\\times3\\times24', on(wf(2, 'two hundred') - 4)], ['=288', on(wf(2, 'two hundred')), RED]])}
      {why(3, wf(3, 'allows'), 'any order inside the block')}
      <Svg o={o(3)}>
        {FIG.trio.map((v, i) => {
          const x = 420 + (i % 3) * 540, y = 430 + Math.floor(i / 3) * 185, bad = v[1] !== 'band';
          return <g key={i} opacity={on(six + i * 3)}><Trio v={v} x={x} y={y} s={0.75} step={140} name={false} /><Glue x={x - 218} y={y - 78} w={436} h={142} o={1} col={bad && f >= mid + i * 3 ? RED : GLUE} />{bad && <Mk x={x + 214} y={y - 72} o={on(mid + i * 3)} s={1.1} />}{!bad && <Mk x={x + 214} y={y - 72} ok o={on(mid + i * 3)} s={1.1} />}</g>;
        })}
      </Svg>
      {eq(3, [['6\\times3\\times24', on(wf(3, 'four hundred') - 4)], ['=432', on(wf(3, 'four hundred')), RED]])}
    </>
  );
};
