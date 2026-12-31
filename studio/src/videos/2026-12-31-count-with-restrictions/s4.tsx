import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import FIG from './figures.json';
import { CX, Card, Cat, Col, DK, Dog, Eq, GLUE, GREY, GX, Gap, Glue, Lb, Mk, RED, Snd, Star, Svg, T, TICK, Trio, beat, mv, useOn, wordsOf } from './kit';

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const Y = 430;
  const oA = on(wf(0, 'trap one'), L[1] - 6), oB = on(L[1], L[4] - 6), oC = on(L[4], L[5] - 6), oD = on(L[5], L[6] - 6), oE = on(L[6]);
  const head = (n: number, t: number, s: string) => <T x={135} y={140} s={56} k="solid" col={RED}>{`Trap ${n}`}{f >= t && `: ${s}`}</T>;
  const ends = wf(0, 'forgetting'), ok = wf(0, 'seventy');
  // trap 2: last box first
  const BX = [760, 960, 1160], by = 470;
  const p2 = wf(3, 'two'), p4 = wf(3, 'four'), c4 = wf(3, 'four choices'), c3 = wf(3, 'three'), t24 = wf(3, 'twenty');
  const o3 = on(L[3] + 2);
  const tch = wf(4, 'still'), some = wf(5, 'at least'), opp = wf(5, 'count the');
  const same = wf(6, 'look'), drop = wf(6, 'choose'), sw = ease(f, wf(6, 'order'), 24);
  return (
    <>
      <Card y={122} h={718} bar={L[5] <= f ? GLUE : RED} o={on(-9)} />
      <T x={960} y={400} s={96} c col={RED} o={on(-9, wf(0, 'trap one') - 6)}>3 traps</T>
      <div style={{ opacity: oA }}>
        {head(1, ends, 'forgetting the end gaps')}
        <Svg>
          {GX.map((x, i) => { const end = i === 0 || i === 3; return <Gap key={i} x={x} y={Y} n={i + 1} o={end ? on(ends) : on(wf(0, 'only') - 6)} lit={end ? on(ok) : on(wf(0, 'two inside'))} bad={end ? on(wf(0, 'ends'), ok) : 0} hot={end ? beat(f, wf(0, 'ends'), 2, 14) + beat(f, ok, 1) : 0} />; })}
          {CX.map((x, i) => <Cat key={x} x={x} y={Y} l={'ABC'[i]} />)}
        </Svg>
        <Eq x={300} y={620} s={72} ps={[['6\\times2\\times1', on(wf(0, 'gaps you\'d'))], ['=12', on(wf(0, 'twelve')), RED]]} />
        <Eq x={1080} y={620} s={72} ps={[['6\\times4\\times3', on(wf(0, 'not'))], ['=72', on(ok), DK]]} />
        <Svg><Mk x={935} y={668} o={on(wf(0, 'twelve') + 6)} /><Mk x={1715} y={668} ok o={on(ok + 6)} /></Svg>
      </div>
      <div style={{ opacity: oB }}>
        {head(2, wf(1, 'starting'), 'starting with the easy slot')}
        <T x={960} y={255} s={56} c o={on(wf(1, 'make'), L[2] - 4)}>an even 3-digit number, all digits different</T>
        <Svg>
          {/* digit cards 1-5; the two even ones light up when they matter */}
          {range(5).map((i) => { const hot = i === 1 || i === 3 ? Math.max(on(i === 1 ? p2 : p4), beat(f, wf(1, 'even'), 2)) : 0; return (
            <g key={i} transform={`translate(${680 + i * 140} ${700})`} opacity={on(wf(1, 'the digits') + i * 7)}><rect x={-52} y={-60} width={104} height={120} rx={18} fill={hot > 0.5 ? '#fff4cf' : '#fff'} stroke={hot > 0.5 ? '#f5b301' : '#9aa3b8'} strokeWidth={7} /><Lb x={0} y={3} s={72}>{i + 1}</Lb></g>
          ); })}
          <g opacity={on(wf(1, 'starting') + 6, L[2] - 4) + o3}>
            {BX.map((x, i) => {
              const t = [c4, c3, p2][i], p = on(t);
              return <g key={x} transform={`translate(0 ${i === 0 ? -26 * beat(f, wf(1, 'easy'), 2) : 0})`}><rect x={x - 68} y={by - 80} width={136} height={160} rx={22} fill={p > 0.5 ? '#dcf7ec' : '#fff'} stroke={i === 2 && p <= 0.5 && f >= wf(1, 'even') ? '#f5b301' : p > 0.5 ? GLUE : GREY} strokeWidth={8} />{i < 2 && <Lb x={x} y={by + 3} s={84} o={p}>{['4', '3'][i]}</Lb>}</g>;
            })}
            <Lb x={BX[2]} y={by + 3} s={i24(f, c4) ? 84 : f >= p4 ? 42 : 64} o={on(p2)}>{f < p4 ? '2' : f < c4 - 12 ? '2 or 4' : '2'}</Lb>
            <Lb x={BX[0] - 100} y={by} s={52} a="end" col="#6b7280" o={on(c4 - 12)}>choices:</Lb><Star x={BX[2] + 68} y={by - 80} o={on(wf(1, 'even'))} /><Lb x={BX[2] + 110} y={by} s={52} a="start" col="#9a6b00" o={on(wf(1, 'even'))}>even</Lb>
            {[860, 1060].map((x, i) => <Lb key={x} x={x} y={by} s={56} col={C.muted} o={on([c4, c3][i])}>×</Lb>)}
          </g>
          {/* front first: how many digits are left for the last box */}
          <g opacity={on(L[2], L[3] - 6)}>
            {FIG.fronts.map(([a, b, n], r) => { const y = 306 + r * 120, t = [wf(2, 'two'), wf(2, 'one'), wf(2, 'none')][r]; return (
              <g key={r} opacity={on(wf(2, 'at the') + r * 10)}>
                {[a, b, ''].map((d, i) => <g key={i}><rect x={640 + i * 125} y={y - 50} width={104} height={100} rx={16} fill="#fff" stroke={i === 2 ? '#f5b301' : GREY} strokeWidth={6} /><Lb x={692 + i * 125} y={y + 3} s={66}>{d}</Lb></g>)}
                <Lb x={692 + 250} y={y + 3} s={60} col="#9a6b00" o={on(wf(2, 'last'))}>?</Lb>
                <Lb x={1040} y={y + 3} s={58} a="start" col={RED} o={on(t)}>{n}</Lb>
              </g>
            ); })}
          </g>
        </Svg>
        <T x={960} y={250} s={60} c o={o3}>last digit first: <span style={{ opacity: on(c4 - 12) }}>2</span> <span style={{ opacity: on(c4) }}>× 4</span> <span style={{ opacity: on(c3) }}>× 3</span> <span style={{ color: DK, opacity: on(t24) }}>= 24</span></T>
      </div>
      <div style={{ opacity: oC }}>
        {head(3, wf(4, 'not all'), '“not all together” ≠ “all apart”')}
        <Svg>
          {[...FIG.apart].map((c, i) => (c === 'D' ? <Dog key={i} x={410 + i * 220} y={400} s={1.2} o={on(L[4] + 6 + i * 5)} hot={beat(f, wf(4, 'three dogs'), 2, 14)} /> : <Cat key={i} x={410 + i * 220} y={400} s={1.2} o={on(L[4] + 6 + i * 5)} />))}
          <rect x={300} y={300} width={440} height={200} rx={90} fill="none" stroke={RED} strokeWidth={12} opacity={on(tch)} />
          <Lb x={520} y={545} s={52} col={RED} o={on(wf(4, 'touch'))}>still touch</Lb>
          <Mk x={510} y={650} ok o={on(wf(4, "aren't"))} /><Mk x={510} y={755} o={on(tch + 4)} />
        </Svg>
        <T x={565} y={612} s={60} o={on(wf(4, "aren't"))}>not all together</T>
        <T x={565} y={717} s={60} o={on(tch)}>all apart</T>
      </div>
      <div style={{ opacity: oD }}>
        <T x={135} y={140} s={56} k="solid" col={C.violet}>When NOT to use it</T>
        <T x={960} y={280} s={76} c o={on(some)}>“at least one …”</T>
        <Svg>
          {/* the slots of this strategy, crossed out */}
          <g opacity={on(wf(5, 'learn'), some - 4)}>{[760, 960, 1160].map((x, i) => <g key={x}><rect x={x - 65} y={380} width={130} height={110} rx={18} fill="#dcf7ec" stroke={GLUE} strokeWidth={7} />{i > 0 && <Lb x={x - 100} y={435} s={60} col={C.muted}>×</Lb>}</g>)}<Mk x={1225} y={380} s={1.4} o={on(wf(5, 'not'))} /></g>
          {/* everything = the lines we want + the opposite */}
          <g opacity={on(wf(5, "it's often"))}><rect x={360} y={440} width={960} height={130} rx={20} fill="#dcf7ec" stroke={GLUE} strokeWidth={8} /><Lb x={360 + 480} y={507} s={56} col={DK}>at least one</Lb></g>
          <g opacity={on(opp)}><rect x={1320} y={440} width={240} height={130} rx={20} fill="#fff" stroke={C.violet} strokeWidth={8 + 5 * beat(f, wf(5, 'opposite'), 2)} /><Lb x={1440} y={507} s={56} col={C.violet}>none</Lb></g>
          <Lb x={960} y={625} s={56} o={on(wf(5, 'opposite'))}>at least one = all − none</Lb>
        </Svg>
        <T x={960} y={715} s={56} c k="chip" col={C.primary} o={on(wf(5, 'complementary') - 4)}>Core Formula: Complementary Counting</T>
      </div>
      <div style={{ opacity: oE }}>
        <T x={135} y={140} s={56} k="solid" col={C.violet}>When NOT to use it</T>
        <Svg>
          {GX.map((x, i) => <Gap key={x} x={x} y={500} n={i + 1} o={on(wf(6, 'of the'))} lit={i === 1 || i === 3 ? on(drop + i * 3 + 10) : 0} />)}
          {CX.map((x, i) => <Cat key={x} x={x} y={500} o={on(wf(6, 'their'))} l={'ABC'[i]} />)}
          {/* the two dogs trade places and nothing changes */}
          {[0, 1].map((i) => {
            const a = Math.PI * sw, sx = 960 + (i ? 1 : -1) * 110 * Math.cos(a), sy = 285 + (i ? 1 : -1) * 45 * Math.sin(a);
            const q = ease(f, wf(6, 'two of') + i * 9, 14), gx = GX[i ? 1 : 3];
            return <Dog key={i} x={sx + (gx - sx) * q} y={sy + (500 - sy) * q ** 3} s={0.95} o={on(wf(6, 'the two'))} />;
          })}
          <Lb x={1240} y={285} s={56} a="start" o={on(same, wf(6, 'two of') - 4)}>look the same</Lb>
          <Lb x={660} y={285} s={56} a="end" o={on(wf(6, "doesn't"), wf(6, 'two of') - 4)}>swap: no change</Lb>
          <Lb x={960} y={290} s={64} col={DK} o={on(wf(6, 'of the') + 6)}>choose 2 of 4 gaps</Lb>
        </Svg>
        <T x={960} y={700} s={56} c k="chip" col={C.primary} o={on(wf(6, 'combinations') - 6)}>Core Formula: Combinations</T>
      </div>
      <Snd at={t24 + 14} src={TICK} v={0.25} />
    </>
  );
};
/** The last box is big again once it shows one digit. */
const i24 = (f: number, c4: number) => f >= c4 - 12;

const Mini: React.FC<{ v: string; x: number; y: number; glued?: number }> = ({ v, x, y, glued = 0 }) => (
  <g>{[...v].map((c, i) => (c < '3' ? <Dog key={i} x={x + i * 112} y={y} s={0.8} /> : <Cat key={i} x={x + i * 112} y={y} s={0.8} />))}{glued > 0 && <Glue x={x + v.indexOf('1') * 112 - 58} y={y - 62} w={228} h={118} o={glued} />}</g>
);
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const o0 = on(wf(0, 'for two') - 4, L[2] - 6), o1 = on(L[2], L[3] - 6), o2 = on(L[3]);
  const [g, a] = FIG.bars, u = 10; // px per line of animals
  const j = ease(f, wf(1, 'together'), 18);
  const band = wf(2, 'our band');
  const X0 = 360;
  const bar = (x: number, y: number, n: number, col: string, bg: string, t: number, tn: number) => (
    <g opacity={on(t)}><rect x={x} y={y} width={n * u * ease(f, t, 16)} height={110} rx={14} fill={bg} stroke={col} strokeWidth={8} /><Lb x={x + (n * u) / 2} y={y + 58} s={72} col={col} o={on(tn)}>{n}</Lb></g>
  );
  const steps: [string, number][] = [['another order', wf(3, 'another')], ['a bigger slot', wf(3, 'a bigger')], ['split into cases', wf(3, 'split')]];
  return (
    <>
      <T x={960} y={400} s={96} c col={C.primary} o={on(-9, wf(0, 'glue') - 10)}>3 quick tips</T>
      <T x={960} y={400} s={96} c col={C.primary} o={on(L[2], wf(2, 'count the') - 8)}>Tip 2</T>
      <T x={960} y={400} s={96} c col={C.primary} o={on(L[3], wf(3, 'the count') - 8)}>Tip 3</T>
      <Svg o={o0}>
        <Lb x={960} y={165} s={56} o={on(wf(0, 'glue'))}>glue checks gaps</Lb>
        <g opacity={on(wf(0, 'two dogs glued') - 4) * (1 - j)}><Mini v="A12BC" x={X0 + 60} y={280} glued={on(wf(0, 'glued'))} /></g>
        <g opacity={on(wf(0, 'glued')) * (1 - j)}><Lb x={1000} y={280} s={56} a="start" col={DK}>dogs together</Lb></g>
        <g opacity={on(wf(0, 'apart')) * (1 - j)}><Mini v="A1BC2" x={X0 + 60} y={575} /><Lb x={1000} y={575} s={56} a="start" col={C.violet}>dogs apart</Lb></g>
        {bar(X0, 360 + 60 * j, g, DK, '#dcf7ec', wf(0, 'forty'), wf(0, 'forty'))}
        {bar(X0 + g * u * j, 650 - 230 * j, a, C.violet, '#e9e4ff', wf(0, 'seventy'), wf(0, 'seventy'))}
        <path d={`M ${X0} 560 V 590 H ${X0 + (g + a) * u} V 560`} fill="none" stroke={C.muted} strokeWidth={8} opacity={on(wf(1, "that's"))} />
        <g opacity={on(wf(1, 'five'))}><Mini v="ABC12" x={960 - 224} y={300} /></g>
      </Svg>
      <Eq x={960} y={615} s={84} c o={o0} ps={[['48+72', on(wf(1, 'together') + 14)], ['=120', on(wf(1, 'one hundred')), DK], ['=5!', on(wf(1, 'every'))]]} />
      <Svg o={o1}>
        <Lb x={960} y={170} s={60} o={on(wf(2, 'count the'))}>Orders inside the block?</Lb>
        {FIG.trio.map((v, i) => {
          const x = 420 + (i % 3) * 540, y = 320 + Math.floor(i / 3) * 200, mid = v[1] === 'band';
          return <g key={i} opacity={on(wf(2, 'orders') + i * 10) * (mid ? 1 : 1 - 0.75 * on(band))}><Trio v={v} x={x} y={y} s={0.75} step={140} name={false} /><Glue x={x - 218} y={y - 78} w={436} h={142} o={mid ? on(wf(2, 'block had')) : 0} /></g>;
        })}
        <Lb x={960} y={680} s={64} o={on(wf(2, 'with no'))}>no rule:<tspan opacity={on(wf(2, 'six'))}> 6 orders</tspan></Lb>
        <Lb x={960} y={775} s={64} col={DK} o={on(band)}>band in the middle:<tspan opacity={on(wf(2, 'two'))}> 2 orders</tspan></Lb>
      </Svg>
      <T x={960} y={170} s={64} c k="solid" col={RED} o={on(wf(3, 'the count')) * o2}>the count keeps changing?</T>
      <Svg o={o2}>
        {steps.map(([s, t], i) => {
          const x = [600, 1320, 960][i], y = [440, 440, 720][i], p = on(t);
          return (
            <g key={s} opacity={p}>
              <rect x={x - 290} y={y - 100} width={580} height={200} rx={28} fill="#fff" stroke={i === 2 ? C.violet : GLUE} strokeWidth={8} />
              <Lb x={x} y={y - 50} s={56}>{s}</Lb>
              {i === 0 && <><rect x={x - 130} y={y + 0} width={74} height={74} rx={14} fill="#fff" stroke={GREY} strokeWidth={6} /><rect x={x + 56} y={y + 0} width={74} height={74} rx={14} fill="#fff4cf" stroke="#f5b301" strokeWidth={6} /><Star x={x + 130} y={y + 4} s={0.7} /><path d={`M ${x + 40} ${y + 37} H ${x - 38} M ${x - 18} ${y + 20} L ${x - 38} ${y + 37} L ${x - 18} ${y + 54}`} stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>}
              {i === 1 && <><Col x={x} y={y + 37} s={42} gap={5} v="BO" /><Glue x={x - 32} y={y - 16} w={64} h={106} o={on(t + 12)} /></>}
              {i === 2 && [0, 1, 2].map((k) => <rect key={k} x={x - 150 + k * 110} y={y + 5} width={80} height={64} rx={14} fill="#e9e4ff" stroke={C.violet} strokeWidth={6} opacity={on(wf(3, 'cases') + k * 4)} />)}
            </g>
          );
        })}
        <Lb x={960} y={440} s={52} col={C.muted} o={on(wf(3, 'or'))}>or</Lb>
        <Lb x={960} y={580} s={52} col={RED} o={on(wf(3, 'still'))}>still changing?</Lb>
      </Svg>
    </>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const sig: [string, number][] = [['next to each other (or not)', wf(0, 'next to')], ['a fussy person or seat', wf(0, 'a fussy')], ['a rule that repeats', wf(0, 'a rule')]];
  const stp: [string, number][] = [['Fussiest first', wf(1, 'fussiest')], ['Together: glue. Apart: gaps', wf(1, 'glue')], ['Slot by slot, multiply', wf(1, 'go slot')], ['Same count every time?', wf(2, 'check')]];
  const list = (x: number, head: string, col: string, items: [string, number][], num: boolean, t: number) => (
    <div style={{ position: 'absolute', left: x, top: 260, opacity: on(t) }}>
      <div style={{ fontSize: 50, fontWeight: 900, letterSpacing: 3, color: col }}>{head}</div>
      {items.map(([s, tt], i) => <div key={s} style={{ fontSize: 52 + (num && i === 3 ? 5 * beat(f, wf(2, 'stays'), 2, 20) : 0), fontWeight: 800, lineHeight: 1.4, whiteSpace: 'nowrap', opacity: on(tt) }}><span style={{ color: col, fontWeight: 900 }}>{num ? `${i + 1}. ` : '● '}</span>{s}</div>)}
    </div>
  );
  const hb = beat(f, wf(1, 'glue'), 1, 20), gb = beat(f, wf(1, 'gaps'), 1, 20);
  return (
    <>
      <Card x={80} y={125} w={1760} h={712} o={on(-9)} />
      <T x={130} y={150} s={76} col={C.primary} o={on(-9)}>Count with Restrictions</T>
      {list(130, 'SIGNALS', C.primary, sig, false, wf(0, 'the signals'))}
      {list(985, 'STEPS', C.violet, stp, true, wf(1, 'the steps'))}
      <Svg>
        <g opacity={on(wf(1, 'fussiest'))}><Cat x={210} y={645} s={0.85} /><Star x={262} y={595} s={1 + 0.4 * beat(f, wf(1, 'fussiest'), 1, 20)} /></g>
        <g opacity={on(wf(1, 'glue'))}><Dog x={440} y={645} s={0.85} hot={hb} /><Dog x={550} y={645} s={0.85} hot={hb} /><Glue x={372} y={575} w={246} h={130} o={on(wf(1, 'together'))} /></g>
        <g opacity={on(wf(1, 'use gaps'))}><Dog x={720} y={645} s={0.7} /><Gap x={810} y={650} s={0.55} lit={on(wf(1, 'gaps'))} hot={gb} /><Dog x={900} y={645} s={0.7} /></g>
      </Svg>
      <T x={130} y={732} s={64 + 7 * beat(f, wf(3, "don't list"), 2, 20)} o={on(L[2])}>Don't list them. <span style={{ color: DK }}>Build them!</span></T>
      <SignOff start={wf(3, 'keep counting')} text="Keep counting!" />
    </>
  );
};
