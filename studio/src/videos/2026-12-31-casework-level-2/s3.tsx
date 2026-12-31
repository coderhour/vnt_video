import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import FIG from './figures.json';
import { Badge, CC, type Cell, Chart, Chs, DK, FR, Hi, LIVE, Lb, Mk, NAME, P, Pair, RED, Snd, Svg, T, TICK, Tok, at, beat, tw, useOn, wordsOf } from './kit';

const CH3 = ['12', '36', '72', '84', '90'];
const EX = { x: 80, cx: [440, 620, 800, 980], y: 320, rh: 108 };
const full = (days: string[], p: (d: number, k: number) => number, bad?: (d: number) => boolean): Cell[] => days.flatMap((v, d) => [...v].map((n, k) => ({ n, d, p: p(d, k), bad: bad?.(d) })));

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const nm = FR.map((n) => wf(0, NAME[n].toLowerCase()));
  const two = wf(1, 'two of'), each = wf(1, 'each friend'), no = wf(1, 'no pair');
  const cells = full(FIG.example, (d) => ease(f, two + d * 9, 12)).map((c) => ({ ...c, hot: beat(f, each + FR.indexOf(c.n) * 9, 1, 18) + beat(f, no + c.d * 8, 1, 16) }));
  const rule = (y: number, t: number, s: React.ReactNode) => <T x={1150} y={y} s={50} k="chip" col={LIVE} o={on(t)}><span style={{ color: C.ink }}>{s}</span></T>;
  return (
    <>
      <Svg>
        <Chart {...EX} cells={cells} fo={(i) => on(nm[i])} dO={(i) => on(wf(0, 'monday') - 24 + i * 8)} />
        {/* the class rabbit */}
        <g opacity={on(-9, two - 4)} transform="translate(1480 430)"><g fill="#fff" stroke="#8f97a8" strokeWidth={8}><ellipse cx={-42} cy={-150} rx={28} ry={85} transform="rotate(-8 -42 -150)" /><ellipse cx={42} cy={-150} rx={28} ry={85} transform="rotate(8 42 -150)" /><ellipse rx={105} ry={95} /></g><g fill="#3a4256"><circle cx={-38} cy={-14} r={11} /><circle cx={38} cy={-14} r={11} /></g><path d="M-12 14 H12 L0 28 Z" fill="#f29bab" /><path d="M0 28 Q-14 48 -28 36 M0 28 Q14 48 28 36" stroke="#3a4256" strokeWidth={6} fill="none" strokeLinecap="round" /></g>
      </Svg>
      {rule(215, two, '2 friends a day')}
      {rule(325, each, 'each friend: exactly 2 days')}
      {rule(435, no, 'no pair twice')}
      <T x={1150} y={580} s={66} col={C.violet} o={on(wf(2, 'how many'))}>How many schedules?</T>
      <Chs y={742} items={CH3} o={on(two + 60)} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Svg><Chart {...EX} rh={100} y={310} cells={[]} /></Svg>
    <T x={1130} y={150} s={48}>2 friends a day</T><T x={1130} y={225} s={48}>each friend: 2 days</T><T x={1130} y={300} s={48}>no pair twice</T>
    <T x={1130} y={520} s={54} w={320} col={C.violet}>How many schedules?</T>
    <Chs x={640} y={720} items={CH3} s={54} />
    <Countdown scene={scene} seconds={5} x={1625} y={640} tick={TICK} />
  </>
);

const SV = { x: 48, cx: [365, 510, 655, 800], y: 330, rh: 118 };

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const nob = wf(0, 'nobody'), stack = wf(1, 'six twins'), swap = wf(1, 'swap');
  const both = wf(3, 'both'), dead = wf(3, 'dead'), four = wf(4, 'four twins'), say = wf(4, 'nora and ruby');
  const omar = wf(5, 'omar'), ruby = wf(5, 'ruby'), flip = wf(6, 'either');
  const none = L[7], tu = [wf(7, 'ruby'), wf(7, 'theo')];
  const u1 = [0, 1, 2, 3].map((i) => wf(8, 'four unused') + i * 17), thu = wf(8, 'thursday') - 10, u2 = [0, 1, 2, 3].map((i) => thu + i * 19);
  const S = L[9], x6 = wf(9, 'times'), t72 = wf(9, 'seventy'), Cc = wf(9, 'c');
  const p = (t: number, out = 1e6) => ease(f, t, 12) * (1 - ease(f, out, 8));
  // the schedule on the left
  const cells: Cell[] = [{ n: 'N', d: 0, p: p(wf(2, 'nora')) }, { n: 'O', d: 0, p: p(wf(2, 'omar')) }];
  if (f < none + 8) {
    const sw = ease(f, flip, 14) - ease(f, wf(6, 'first') + 6, 14) + ease(f, wf(6, 'two ways'), 14);
    cells.push({ n: 'N', d: 1, p: p(say, none) }, { n: 'R', d: 1, p: p(wf(4, 'and ruby', 1), none) },
      { n: 'T', d: 2, p: p(wf(5, 'both'), none) }, { n: 'T', d: 3, p: p(wf(5, 'both') + 8, none) },
      { n: 'O', d: 2 + sw, p: p(omar, none) }, { n: 'R', d: 3 - sw, p: p(ruby, none) });
  } else {
    cells.push({ n: 'R', d: 1, p: p(tu[0]) }, { n: 'T', d: 1, p: p(tu[1]) });
    const i = f >= thu ? at(f, u2) : at(f, u1);
    if (i >= 0) {
      const t = f >= thu ? u2[i] : u1[i];
      [...FIG.unused[i][0]].forEach((n) => cells.push({ n, d: 2, p: ease(f, t, 7), fade: true }));
      if (f >= thu) [...FIG.unused[i][1]].forEach((n) => cells.push({ n, d: 3, p: ease(f, t, 7), fade: true }));
    }
  }
  const row = f < L[1] ? -1 : f < L[3] ? 0 : f < L[5] ? 1 : f < none ? (f < wf(5, 'theo') ? -1 : 2) : f < L[8] ? 1 : f < thu ? 2 : 3;
  // the Monday card: six cards slide into one stack, then park at the top right
  const j = ease(f, stack, 16);
  const [mx, my] = tw(f, [[0, 1400, 440], [L[3] - 4, 1600, 212]], 16);
  const left = 1 - on(S - 7, undefined, 7), CX = 990, CW = 820;
  const ONE = ['NR', 'NT', 'OR', 'OT'];
  const j4 = ease(f, four, 14);
  const oneT = [wf(4, 'nora'), wf(4, 'theo'), wf(4, 'or omar', 1), wf(4, 'theo') + 8];
  return (
    <>
      <Svg o={left}>
        <Chart {...SV} cells={cells} row={row} grey={on(nob, L[1] - 4)} hot={beat(f, wf(0, 'all four'), 4, 22)} done={{ N: on(wf(5, 'finished'), none) }} />
        <Lb x={SV.cx[0]} y={SV.y + 3 * SV.rh} s={44} col="#4b5263" o={on(wf(5, 'finished'), none)}>done</Lb>
        {SV.cx.map((x, i) => <g key={x} opacity={on(wf(7, 'everyone') + i * 6, L[8] + 20)}><rect x={x - 66} y={758} width={132} height={76} rx={16} fill="#fff4cf" stroke="#f5b301" strokeWidth={5} /><Lb x={x} y={798} s={36}>1 more</Lb></g>)}
      </Svg>
      <T x={1400} y={270} s={64} c k="chip" col={LIVE} o={on(wf(0, 'nobody'), L[1] - 4)}><span style={{ color: C.ink }}><Hi at={nob}>nobody is special</Hi></span></T>
      <T x={1400} y={420} s={64} c col={C.violet} o={on(wf(0, 'look for'), L[1] - 4)}>look for twins!</T>
      <Svg>
        {/* Monday */}
        <Lb x={1400} y={190} s={64} o={on(L[1], L[2] - 4)}>Monday: 6 pairs</Lb>
        {f < stack + 16 && FIG.pairs.map((v, i) => { const x = 1150 + (i % 3) * 250, y = 360 + Math.floor(i / 3) * 170; return <Pair key={v} v={v} r={38} x={x + (1400 - x) * j} y={y + (440 - y) * j} o={on(wf(1, 'six possible') + i * 5)} hot={beat(f, swap + i * 13, 1, 20)} />; })}
        {f >= stack + 16 && <g opacity={left}>{[2, 1].map((k) => <rect key={k} x={mx - 95 + k * 10} y={my - 55 - k * 10} width={190} height={110} rx={23} fill="#fff" stroke={C.violet} strokeWidth={5} />)}<Pair v="NO" r={38} x={mx} y={my} hot={beat(f, wf(2, 'one case'), 1, 24)} /></g>}
        <Lb x={mx - 130} y={my} s={48} a="end" o={on(L[3] + 12) * left}>Monday</Lb>
        <Lb x={1400} y={590} s={56} o={on(wf(2, "we'll count"), L[3] - 6)}>count this one case,</Lb>
        <Lb x={1400} y={665} s={56} col={C.violet} o={on(wf(2, 'multiply'), L[3] - 6)}>then × 6 at the end</Lb>
        {/* Tuesday: 2, 1 or 0 of Monday's pair come back */}
        <Lb x={CX} y={300} s={50} a="start" o={on(wf(3, 'how many')) * left}>Tuesday: who comes back?</Lb>
        <g opacity={on(wf(3, 'how many') + 14)}>
          <CC x={CX} y={345} w={CW} h={118} title="both back" tO={on(both)} o={left} dead={on(dead)} st={[640, 59, 0.95]}><Pair v="NO" x={390} y={60} r={28} o={on(wf(3, 'same'))} bad /></CC>
          <CC x={CX} y={483} w={CW} h={170} title="one back" tO={on(wf(4, 'one'))} o={left} n={4} tp={on(four)} hot={f >= L[4] && f < none ? 0.5 : 0}>
            {f < four + 14 ? ONE.map((v, i) => <Pair key={v} v={v} r={26} x={105 + i * 150 * (1 - j4)} y={116} o={on(oneT[i])} />).reverse() : <Pair v="NR" r={26} x={105} y={116} />}
            <P x={CW - 110} y={52} s={54} a="end" o={on(wf(4, 'two times'), wf(6, 'two ways') - 6)} ps={[['2 × 2', 1], [' = 4', on(four), DK]]} />
            <P x={CW - 60} y={112} s={62} a="end" ps={[['2 ways', on(wf(6, 'two ways'))], [' × 4', on(wf(6, 'times'))], [' = 8', on(wf(6, 'eight')), DK]]} />
          </CC>
          <CC x={CX} y={673} w={CW} h={160} title="none back" tO={on(wf(7, 'none'))} o={left} hot={f >= none && f < S ? 0.5 : 0}>
            {FIG.unused.map(([v], i) => <Pair key={v} v={v} r={24} x={95 + i * 132} y={108} o={on(u1[i])} hot={f >= thu && at(f, u2) === i ? 1 : 0} />)}
            <P x={CW - 40} y={100} s={56} a="end" ps={[['4 ways', on(u1[3]), DK]]} />
          </CC>
        </g>
      </Svg>
      <Svg o={on(S, undefined, 6)}>
        <CC x={330} y={270} w={560} h={190} title="one back" o={on(S)}><Lb x={490} y={110} s={90} col={DK}>8</Lb></CC>
        <CC x={1030} y={270} w={560} h={190} title="none back" o={on(S)}><Lb x={490} y={110} s={90} col={DK}>4</Lb></CC>
        <P x={960} y={555} s={92} ps={[['8', on(wf(9, 'eight'))], [' + 4', on(wf(9, 'plus'))], [' = 12', on(wf(9, 'twelve')), DK]]} />
        <P x={960} y={710} s={116} ps={[['12', on(wf(9, 'twelve') + 6)], [' × 6', on(x6 + 8), C.violet], [' = 72', on(t72), DK]]} />
        {(() => { const [x, y] = tw(f, [[0, 1725, 140], [x6 - 4, 990, 710]], 12); return <Badge x={x} y={y} n={6} p={f < x6 + 8 ? 1 : 0} s={1.1} />; })()}
      </Svg>
      <Svg><Badge x={mx + 125} y={my - 72} n={6} p={on(stack + 12) * (f < S ? 1 : 0)} s={1.1} /></Svg>
      <Chs y={140} items={CH3} o={on(x6 + 14)} right={[2, Cc]} />
      <Snd at={dead} src={TICK} v={0.25} /><Snd at={Cc} />
      <Confetti x={960} y={200} start={Cc} seed={9} />
    </>
  );
};

export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const o = (i: number) => on(i ? L[i] : -9, L[i + 1] ? L[i + 1] - 7 : undefined, 6);
  const why = (i: number, t: number, s: string) => <T x={960} y={245} s={60} c col={RED} o={on(t) * o(i)}>{s}</T>;
  const ch = { x: 110, cx: [430, 580, 730, 880], y: 500, rh: 86 };
  const old = wf(2, 'an old'), six = wf(2, 'six ways'), copy = wf(3, 'copy');
  return (
    <>
      <Chs y={132} items={CH3} s={54} red={{ 0: [0, L[1]], 1: [L[1], L[2]], 3: [L[2], L[3]], 4: [L[3], 1e6] }} />
      {why(0, wf(0, 'forgets'), "forgets Monday's twins")}
      <Svg o={o(0)}>
        {FIG.pairs.map((v, i) => <g key={v} opacity={i ? on(wf(0, 'six') + i * 3) : 1}><Pair v={v} r={42} x={610 + (i % 3) * 350} y={440 + Math.floor(i / 3) * 170} bad={i > 0} dash={i > 0} /></g>)}
        <Lb x={960} y={755} s={70} o={on(wf(0, 'twelve'))}>12 is for one Monday pair only</Lb>
      </Svg>
      {why(1, wf(1, 'forgets'), "forgets Tuesday's twins")}
      <Svg o={o(1)}>
        {['NR', 'NT', 'OR', 'OT'].map((v, i) => <Pair key={v} v={v} r={42} x={435 + i * 350} y={470} bad={i > 0} dash={i > 0} o={i ? on(wf(1, 'four twins') + i * 4) : 1} />)}
        <Lb x={960} y={605} s={54} col={RED} o={on(wf(1, 'twins') + 8)}>one back: 2 ways each, for 4 twins</Lb>
        <P x={960} y={745} s={84} ps={[['2 + 4', on(wf(1, 'two plus'))], [' = 6', on(wf(1, 'is six'))], [',   6 × 6 = 36', on(wf(1, 'times'))]]} />
      </Svg>
      {why(2, wf(2, 'lets'), 'an old pair comes back')}
      <Svg o={o(2)}>
        <Chart {...ch} cells={full(['NO', 'RT', 'NO', 'RT'], (d) => (d < 2 ? 1 : ease(f, d === 2 ? old : old + 24, 10)), (d) => d > 1)} />
        <Lb x={1420} y={400} s={54} o={on(six - 16)}>Wednesday:</Lb>
        {['NR', 'NT', 'OR', 'OT', 'NO', 'RT'].map((v, i) => <Pair key={v} v={v} r={32} x={1220 + (i % 2) * 220 + 90} y={485 + Math.floor(i / 2) * 105} o={on(six - 12 + i * 4)} bad={i > 3} />)}
        {[0, 1].map((i) => <Mk key={i} x={1310 + i * 220 + 80} y={655} o={on(wf(2, 'not four') + i * 4)} s={0.9} />)}
        <P x={1420} y={800} s={64} ps={[['6 × (8 + ', on(six)], ['6', on(six), RED], [') = 84', on(six + 6)]]} />
      </Svg>
      {why(3, wf(3, 'drops'), 'forgets “no pair twice”')}
      <Svg o={o(3)}>
        <Chart {...ch} cells={full(['NO', 'NO', 'RT', 'RT'], (d) => (d === 0 ? 1 : d === 1 ? ease(f, copy - 14, 12) : ease(f, copy + 14, 10)), () => f >= copy - 14)} row={-1} />
        <Tok n="N" x={1360} y={500} r={56} o={on(copy)} /><Tok n="O" x={1490} y={500} r={56} o={on(copy)} />
        <Lb x={1425} y={625} s={56} col={RED} o={on(copy)}>same pair twice!</Lb>
      </Svg>
    </>
  );
};
