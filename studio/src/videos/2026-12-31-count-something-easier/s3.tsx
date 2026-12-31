import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { type P2, SPOT } from './geo';
import { Big, BLU, bump, Card, type Ch, Chime, Chs, DKG, Eq, GREY, Kid, Lb, lerp, Ln, Match, PUR, RED, Stamp, Svg, T, Team, TICK, To, vis, wordsOf, X } from './kit';

const CH3 = ['31', '62', '301', '365', '602'];
const COL = [GREY, RED, BLU];
const at = (s: number) => range(6).filter((i) => SPOT[i] === s); // kids on the bench / red / blue
const [BENCH, REDS, BLUES] = [at(0), at(1), at(2)];

// ================================================================= the question
const Ex3Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const w = pause ? () => -99 : wordsOf(scene); // paused: everything is already there
  const o = (i: number, s: string) => (pause ? 1 : vis(f, w(i, s)));
  const kx = (i: number) => 200 + 175 * i;
  const t2 = pause ? 0 : w(1, 'different');
  const Y = 505;
  // example teams (no colours, no names): 2 against 3, then 1 against 4
  const box = (a: number, b: number, op: number, k: string) => <rect key={k} x={kx(a) - 78} y={Y - 82} width={kx(b) - kx(a) + 156} height={164} rx={40} fill={PUR} fillOpacity={0.12} stroke={PUR} strokeWidth={6} opacity={op} />;
  const e1 = pause ? 0 : vis(f, w(0, 'form'), t2 - 4), e2 = pause ? 0 : vis(f, t2, w(2, 'how') + 20);
  const sit = pause ? 0 : vis(f, w(0, 'may sit'), w(2, 'how') + 20);
  return (
    <>
      <Card x={80} y={124} w={1760} s={48} pad="16px 36px" o={o(0, 'from six')}>
        <span style={{ opacity: o(0, 'from six') }}>From 6 kids, we form 2 teams to play each other. </span>
        <span style={{ opacity: o(0, 'some kids') }}>Some kids may sit out. </span>
        <span style={{ opacity: o(1, 'each team') }}>Each team has at least 1 kid, and the sizes can differ. </span>
        <span style={{ opacity: o(1, 'the teams') }}>The teams have no names. </span>
        <span style={{ opacity: o(2, 'how'), color: PUR }}>How many different pairs of teams are possible?</span>
      </Card>
      <Svg>
        {box(0, 1, e1, 'a')}{box(2, 4, e1, 'b')}{box(0, 0, e2, 'c')}{box(1, 4, e2, 'd')}
        {range(6).map((i) => <Kid key={i} i={i} p={[kx(i), Y - 14 * bump(f, pause ? 1e6 : w(0, 'six') + 4 * i, 18)]} r={62} o={vis(f, pause ? -9 : 2 + 3 * i) * (i === 5 ? 1 - 0.55 * sit : 1)} bench={i === 5 && sit > 0.5} />)}
      </Svg>
      <T x={kx(5)} y={595} s={48} c col={C.muted} o={sit}>sits out</T>
      <Chs x={125} y={700} s={56} items={CH3.map((n, i) => ({ n, start: pause ? -20 : 130 + 5 * i }))} />
      {pause ? <Countdown scene={scene} seconds={5} x={1560} y={640} tick={TICK} /> : <T x={1540} y={470} s={64} c o={o(2, 'how many')}>pairs of teams = <span style={{ color: PUR }}>?</span></T>}
    </>
  );
};
export const Ex3: SceneComponent = ({ scene }) => <Ex3Layout scene={scene} />;
export const Try3: SceneComponent = ({ scene }) => <Ex3Layout scene={scene} pause />;

// ================================================================= the solution
const KX = (i: number): P2 => [150 + 152 * i, 210];
const Jersey: React.FC<{ x: number; y: number; col: string; o: number }> = ({ x, y, col, o }) => (
  <path transform={`translate(${x} ${y})`} d="M-60 -90 L-28 -100 Q0 -72 28 -100 L60 -90 L112 -40 L78 -2 L58 -20 V100 H-58 V-20 L-78 -2 L-112 -40 Z" fill={col} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={o} />
);
const chs3 = (right: number): Ch[] => CH3.map((n, i) => ({ n, ...(i === 2 ? { right } : { dim: right }) }));
/** A pair of teams with names: first group in colour a, second in colour b. */
const Pair: React.FC<{ x: number; y: number; a?: string; b?: string; g1?: number[]; g2?: number[]; o?: number; w?: number; h?: number; r?: number; names?: boolean }> = ({ x, y, a = RED, b = BLU, g1 = REDS, g2 = BLUES, o = 1, w = 340, h = 150, r = 50, names }) => (
  <g opacity={o}>
    <Team x={x} y={y} w={w} h={h} r={r} kids={g1} col={a} name={names ? (a === RED ? 'red' : 'blue') : undefined} />
    <Team x={x + w + 60} y={y} w={w} h={h} r={r} kids={g2} col={b} name={names ? (b === RED ? 'red' : 'blue') : undefined} />
  </g>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const [, L1, L2, L3, L4, L5, L6, L7, L8] = scene.lines.map((l) => l.from);
  const tOf = [w(1, 'the bench'), w(1, 'red'), w(1, 'blue')];
  const noRed = w(3, 'nobody'), noBlue = w(4, 'nobody');
  const tb = w(4, 'everyone');
  const swap = w(6, 'swap');
  const R = w(8, 'is three', 1);
  const RA = w(8, 'answer is c', 2);
  const row = vis(f, 0, L6 - 4);
  const spots = vis(f, L1, L2 - 4);
  const opts = vis(f, w(2, 'three options') - 8, tb - 6);
  const venn = vis(f, tb - 2, L6 - 4);
  const eq = (i: number) => 130 + 98 * i;
  const wh = vis(f, w(6, 'now'), L8 - 4);
  const TX = 1035;
  const cards = L8 + 2;
  // three sample pairs, each written both ways
  const S: [number[], number[]][] = [[[0, 4], [1, 3]], [[2], [0, 5]], [[1, 3, 5], [4]]];
  return (
    <>
      <Svg>
        {/* names: two blank jerseys get a colour */}
        <g opacity={vis(f, -9, L1 - 4)}>
          <Jersey x={330} y={530} col={f >= w(0, 'a red') ? RED : '#fff'} o={1} /><Jersey x={730} y={530} col={f >= w(0, 'a blue') ? BLU : '#fff'} o={1} />
          <Lb x={330} y={700} s={54} col={RED} o={vis(f, w(0, 'red team'))}>red team</Lb><Lb x={730} y={700} s={54} col={BLU} o={vis(f, w(0, 'blue team'))}>blue team</Lb>
        </g>
        {range(6).map((i) => {
          const s = SPOT[i];
          const lit = f >= tOf[s] && f < L2;
          return <Kid key={i} i={i} p={[KX(i)[0], KX(i)[1] - 14 * bump(f, w(1, 'each') + 4 * i, 18) - 12 * bump(f, w(2, 'six kids') + 4 * i, 18)]} r={58} ring={lit ? COL[s] : GREY} bench={lit && s === 0} o={row} />;
        })}
        {/* the drawn assignment lands in the two teams and on the bench */}
        <g opacity={spots}>
          <Team x={100} y={560} w={300} kids={[]} col={RED} name="red" o={vis(f, tOf[1])} />
          <Team x={420} y={560} w={300} kids={[]} col={BLU} name="blue" o={vis(f, tOf[2])} />
          <Team x={740} y={560} w={250} kids={[]} col={GREY} name="bench" dash o={vis(f, tOf[0])} />
          {range(6).map((i) => {
            const s = SPOT[i], g = [BENCH, REDS, BLUES][s], j = g.indexOf(i);
            const to: P2 = [[865, 250, 570][s] + (j - 0.5) * (s ? 125 : 112), 635];
            return <Kid key={i} i={i} r={48} ring={COL[s]} p={lerp(KX(i), to, ease(f, tOf[s] + 3 * j, 20))} o={vis(f, tOf[s])} />;
          })}
          <Match a={[250, 325]} b={[250, 485]} go={w(1, "that's")} back={w(1, 'a perfect')} />
          <Match a={[570, 325]} b={[570, 485]} go={w(1, "that's")} back={w(1, 'a perfect')} badge={w(1, 'match')} />
          <Match a={[865, 325]} b={[865, 485]} go={w(1, "that's")} back={w(1, 'a perfect')} />
        </g>
        {/* three options for each kid; then without red, then without blue */}
        <g opacity={opts}>
          {range(6).map((i) => [1, 2, 0].map((s, j) => {
            const t = w(2, 'three options') + 5 * i + 3 * j;
            const cut = s === 1 ? vis(f, noRed + 3 * i, L4) : s === 2 ? vis(f, noBlue + 6 + 3 * i) : 0;
            const [x, y] = [KX(i)[0], 350 + 105 * j];
            return (
              <g key={`${i}${s}`} opacity={vis(f, t)}>
                <circle cx={x} cy={y} r={38} fill={s ? COL[s] : '#fff'} stroke={s ? '#fff' : GREY} strokeWidth={7} strokeDasharray={s ? undefined : '13 10'} opacity={1 - 0.75 * cut} />
                <Ln a={[x - 32, y - 32]} b={[x + 32, y + 32]} col={C.ink} w={9} p={cut} /><Ln a={[x + 32, y - 32]} b={[x - 32, y + 32]} col={C.ink} w={9} p={cut} />
              </g>
            );
          }))}
        </g>
        {/* the two bad lists overlap in one way: everyone on the bench */}
        <g opacity={venn}>
          <ellipse cx={375} cy={545} rx={300} ry={165} fill={BLU} fillOpacity={0.12} stroke={BLU} strokeWidth={7} />
          <ellipse cx={685} cy={545} rx={300} ry={165} fill={RED} fillOpacity={0.12} stroke={RED} strokeWidth={7} />
          <Lb x={270} y={340} s={52} col={BLU}>no red: 64</Lb>
          <Lb x={790} y={340} s={52} col={RED}>no blue: 64</Lb>
          <g opacity={vis(f, w(4, 'the bench'))}>
            {range(6).map((i) => <Kid key={i} i={i} r={27 + 5 * bump(f, w(4, 'both') + 2 * i, 18)} bench p={[530 + 68 * ((i % 3) - 1), 510 + 72 * Math.floor(i / 3)]} />)}
          </g>
        </g>
        {/* names away: the same two groups, written both ways */}
        <g opacity={wh}>
          <Pair x={90} y={215} names o={1} />
          <Pair x={90} y={465} a={BLU} b={RED} names o={vis(f, swap)} />
          <path d="M 850 230 Q 890 230 890 290 V 380 Q 890 415 920 415 Q 890 415 890 450 V 540 Q 890 600 850 600" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={vis(f, w(6, 'the same'))} />
          {[290, 540].map((y, i) => <Lb key={y} x={460} y={y} s={60} o={vis(f, w(7, 'always') + 5 * i)}>≠</Lb>)}
          {[0, 1].map((i) => <X key={i} ok p={[425 + 395 * i, 215]} r={28} o={vis(f, w(7, ['neither', 'is empty'][i]), w(7, 'they share') + 60)} />)}
        </g>
        {f >= cards && S.map(([a, b], i) => {
          const y = 150 + 215 * i;
          const p = vis(f, cards + 5 * i);
          return (
            <g key={i} opacity={p}>
              <Pair x={80} y={y} w={180} h={76} r={22} g1={a} g2={b} o={0.35 + 0.65 * (f < w(8, 'was') || f > w(8, 'exactly') ? 1 : 0.4)} />
              <Pair x={80} y={y + 96} w={180} h={76} r={22} g1={a} g2={b} a={BLU} b={RED} o={0.35 + 0.65 * vis(f, w(8, 'counted'))} />
              <path d={`M 525 ${y + 10} Q 555 ${y + 10} 555 ${y + 45} V ${y + 127} Q 555 ${y + 162} 525 ${y + 162}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
              <Lb x={715} y={y + 86} s={48}>1 pair</Lb>
              <Stamp p={[880, y + 86]} n={2} t={w(8, 'twice') + 4 * i} r={42} />
            </g>
          );
        })}
      </Svg>
      <T x={TX} y={150} s={55} o={vis(f, w(0, 'no names'), L2 - 4)}>no names <To /> <span style={{ color: DKG, opacity: vis(f, w(0, 'add')) }}>add names first</span></T>
      <T x={TX} y={270} s={60} o={vis(f, w(1, 'each'), L2 - 4)}>each kid picks a spot</T>
      <T x={TX} y={360} s={56} o={vis(f, w(1, 'red'), L2 - 4)}><span style={{ color: RED }}>red</span><span style={{ color: BLU, opacity: vis(f, w(1, 'blue')) }}>, blue</span><span style={{ color: C.muted, opacity: vis(f, w(1, 'or the')) }}> or bench</span></T>
      <Eq x={TX} y={eq(0)} s={58} ps={[['3\\times3\\times3\\times3\\times3\\times3', w(2, 'each')]]} out={w(2, 'three to') - 2} />
      <Eq x={TX} y={eq(0)} s={58} ps={[[<L key="l">named:</L>, w(2, 'three to')], ['3^6', w(2, 'three to')], ['=729', w(2, 'seven')]]} />
      <Eq x={TX} y={eq(1)} s={58} ps={[[<L key="l">no red:</L>, noRed], ['2^6', w(3, 'two options')], ['=64', w(3, 'sixty four')]]} />
      <Eq x={TX} y={eq(2)} s={58} ps={[[<L key="l">no blue:</L>, noBlue], ['2^6', w(4, 'blue')], ['=64', w(4, 'sixty four')]]} />
      <Eq x={TX} y={eq(3)} s={58} ps={[[<L key="l" col={RED}>bad:</L>, w(4, 'both')], ['64+64', w(4, 'both')], ['-1', w(4, 'subtract')], ['=127', w(4, "that's one", 1), RED]]} />
      <Eq x={TX} y={eq(4)} s={58} ps={[[<L key="l">good:</L>, L5], ['729', L5], ['-127', w(5, 'minus')], ['=602', w(5, 'six')]]} />
      <Eq x={TX} y={eq(5)} s={64} ps={[[<L key="l" col={PUR}>pairs:</L>, w(8, 'six')], ['602', w(8, 'six')], ['\\div 2', w(8, 'over')], ['=301', R, DKG]]} />
      <T x={480} y={680} s={56} c o={vis(f, w(6, 'still'), L7 - 4)}>still the same pair of teams</T>
      <T x={480} y={680} s={56} c o={vis(f, w(7, 'swap'), w(7, 'neither') - 4)}>same after a swap? <span style={{ color: RED, opacity: vis(f, w(7, 'no')) }}>No!</span></T>
      <T x={480} y={680} s={56} c o={vis(f, w(7, 'neither'), L8 - 4)}>not empty<span style={{ opacity: vis(f, w(7, 'share')) }}>, no shared kids</span></T>
      <Chs x={1010} y={762} s={46} gap={10} o={vis(f, L2)} items={chs3(RA)} />
      <Chime at={RA + 10} />
      <Confetti x={1420} y={760} start={RA + 2} seed={11} />
    </>
  );
};
const L: React.FC<{ col?: string; children: React.ReactNode }> = ({ col = C.muted, children }) => <span style={{ display: 'inline-block', width: 215, fontSize: 50, color: col }}>{children}</span>;

// ================================================================= the wrong choices
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const [, L1, L2] = scene.lines.map((l) => l.from);
  const tA = w(2, 'a thirty') - 2, tSit = w(2, 'but');
  const e = vis(f, 0, L1 - 4), d = vis(f, L1, L2 - 4), b = vis(f, L2);
  const hop = ease(f, w(2, 'sit out'), 18);
  return (
    <>
      <Svg>
        <g opacity={e}><Pair x={90} y={215} names /><Pair x={90} y={465} a={BLU} b={RED} names o={vis(f, w(0, 'forgets'))} /></g>
        <g opacity={d}>
          <Team x={90} y={330} w={400} h={170} r={52} kids={[0, 1, 4]} col={RED} name="red" />
          <Team x={550} y={330} w={340} h={170} kids={[]} col={BLU} name="blue" dash={f >= w(1, 'empty')} />
          <X p={[720, 415]} r={48} o={vis(f, w(1, 'empty'))} />
        </g>
        <g opacity={b}>
          <Team x={90} y={215} w={400} h={170} r={48} kids={[0, 1, 4]} col={RED} name="red" />
          <Team x={530} y={215} w={400} h={170} kids={[]} col={BLU} name="blue" />
          <Kid i={2} r={48} ring={BLU} p={[610, 300]} /><Kid i={3} r={48} ring={BLU} p={[730, 300]} />
          <Team x={310} y={560} w={400} h={170} kids={[]} col={GREY} name="bench" dash />
          <X p={[510, 645]} r={44} o={vis(f, w(2, 'every'), tSit)} />
          <Kid i={5} r={48} ring={hop > 0.5 ? GREY : BLU} bench={hop > 0.5} p={lerp([850, 300], [510, 645], hop)} />
        </g>
      </Svg>
      <Big x={1040} y={150} i={4} n="602" o={e} />
      <T x={1040} y={310} s={60} col={RED} o={vis(f, w(0, 'forgets'), L1 - 4)}>names still on</T>
      <T x={1040} y={410} s={56} o={vis(f, w(0, 'names'), L1 - 4)}>every pair is in there twice</T>
      <Big x={1040} y={150} i={3} n="365" o={d} />
      <T x={1040} y={310} s={60} col={RED} o={vis(f, w(1, 'lets'), L2 - 4)}>a team with no kids</T>
      <Eq x={1040} y={420} s={60} out={L2 - 4} ps={[['(729-1)\\div 2+1=365', w(1, 'team')]]} />
      <Big x={1040} y={150} i={1} n="62" o={b} />
      <T x={1290} y={168} s={56} col={RED} o={vis(f, w(2, 'every'))}>nobody sits out</T>
      <Eq x={1040} y={290} s={60} ps={[['2^6-2=62', w(2, 'every')]]} />
      <Big x={1040} y={440} i={0} n="31" o={vis(f, tA)} />
      <Eq x={1040} y={580} s={60} ps={[['62\\div 2=31', w(2, 'half')]]} />
      <T x={1040} y={710} s={60} col={DKG} o={vis(f, tSit)}>but kids may sit out!</T>
    </>
  );
};
