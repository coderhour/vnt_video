import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ChipAt, Chs } from './choices';
import { CUTS, g1, g2, HALF, half, LOW, low, OCT, plot, SOL, SQ, zig, ZB, ZIG } from './graphs';
import { AMB, Arrow, Axes, BLU, BLU_T, Dot, Draw, GRN, GRN_T, line, map, mix, Ov, type P, Pill, poly, pulse, PUR, span, T, Win } from './kit';
import { Chime, EqZ, Mk, Row, Say, Snap, TICK, wf } from './parts';

const DKG = '#0a9f6a';
const RED = C.red;

// ================================================================= EXAMPLE 1
const s = map(520, 490, 75);
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const CX = 1090;
  const tSame = w(3, 'the same');
  const tSq = w(4, 'a square');
  const sq = ease(f, tSq, 14);
  const vx = ease(f, w(3, 'to four'), 18);
  const hy = ease(f, tSame + 16, 18);
  const strips = 1 - ease(f, tSq + 12, 12);
  const tQ = w(5, 'top right');
  const qg = span(f, tQ, L(6) + 8);
  const tL = w(6, 'the line');
  const tCut = w(7, 'cuts');
  const mir = w(8, 'mirror');
  const tDrop = w(9, 'minus');
  const drop = ease(f, tDrop, 30);
  const tAns = w(9, 'fifty six');
  const g = ease(f, tAns, 12);
  const card = (y: number, on: number, lit: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: CX, top: y, width: 770, height: 88, background: mix(lit, C.card, '#fff3c4'), borderRadius: 22, opacity: ease(f, on, 10), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{children}</div>
  );
  const lit = (i: number) => (i < 2 ? span(f, i ? tSame : L(3), i ? L(4) : tSame) : span(f, L(5), L(7))) + 0.9 * pulse(f, w(2, 'absolute') + 8 * i, 30);
  return (
    <>
      {card(126, w(0, 'absolute'), Math.min(1, lit(0)), <>
        <Row x={26} y={2} size={56} ps={[{ t: '|x|', at: w(0, 'absolute') }, { t: '{}\\le 4', at: w(0, 'at most') }]} />
        <Row x={330} y={2} size={56} ps={[{ t: '-4', at: w(3, 'minus') }, { t: '{}\\le x\\le{}', at: w(3, 'minus') }, { t: '4', at: w(3, 'to four', 1) }]} />
      </>)}
      {card(226, w(0, 'and absolute'), Math.min(1, lit(1)), <>
        <Row x={26} y={2} size={56} ps={[{ t: '|y|', at: w(0, 'and absolute') }, { t: '{}\\le 4', at: wf(scene, 0, 'at most', 0, 0, 1) }]} />
        <Row x={330} y={2} size={56} ps={[{ t: '-4\\le y\\le 4', at: tSame }]} />
      </>)}
      {card(326, w(1, 'absolute'), Math.min(1, lit(2)), <>
        <Row x={26} y={2} size={56} ps={[{ t: '|x|', at: w(1, 'absolute') }, { t: '{}+|y|', at: w(1, 'plus') }, { t: '{}\\le 6', at: w(1, 'at most') }]} />
        <Row x={400} y={2} size={56} ps={[{ t: 'x+y\\le 6', at: w(5, 'x plus') }]} />
      </>)}
      <Say x={CX + 26} y={420} w={740} start={w(1, "what's")} size={60} weight={900} color={g > 0.5 ? DKG : BLU}>Area = {g > 0.5 ? '56' : '?'}</Say>
      <Ov>
        <g opacity={strips}>
          <rect x={s([-4, 0])[0]} y={150} width={600 * vx} height={680} fill={BLU} opacity={0.2} />
          <rect x={150} y={s([0, 4])[1]} width={740 * hy} height={600} fill={BLU} opacity={0.2} />
          {[-4, 4].map((v) => <Draw key={v} pts={[[s([v, 0])[0], 830], [s([v, 0])[0], 150]]} p={ease(f, v < 0 ? w(3, 'minus') : w(3, 'to four'), 14)} c={BLU} w={5} />)}
          {[-4, 4].map((v) => <Draw key={v} pts={[[150, s([0, v])[1]], [890, s([0, v])[1]]]} p={ease(f, tSame + (v > 0 ? 8 : 0), 14)} c={BLU} w={5} />)}
        </g>
        <path d={poly(OCT.map(s))} fill={mix(g, '#dbe7fd', GRN_T)} opacity={sq} />
        {CUTS.map((c, i) => {
          const red = ease(f, i ? mir + 9 * (i - 1) : tCut, 12);
          const [dx, dy] = [[1, -1], [-1, -1], [-1, 1], [1, 1]][i];
          return (
            <g key={i} opacity={sq * (1 - drop)} transform={`translate(${dx * 50 * drop} ${dy * 50 * drop})`}>
              <path d={poly(c.map(s))} fill={BLU_T} />
              <path d={poly(c.map(s))} fill="#fbd0d0" stroke={RED} strokeWidth={5} strokeLinejoin="round" opacity={red} />
            </g>
          );
        })}
        <rect x={s([0, 4])[0]} y={s([0, 4])[1]} width={300} height={300} fill="#ffe08a" opacity={0.5 * qg} />
        <Axes ox={520} oy={490} u={75} x={[-5, 5]} y={[-4.6, 4.6]} lab={2} size={32} skip={[-4, 4]} />
        <Draw pts={[...SQ, SQ[0]].map(s)} p={sq} c={BLU} w={6} o={1 - drop} />
        <Draw pts={[...OCT, OCT[0]].map(s)} p={ease(f, tDrop + 4, 24)} c={mix(g, BLU, GRN)} w={8} />
        <Draw pts={[[1.2, 4.8], [4.8, 1.2]].map((p) => s(p as P))} p={ease(f, tL, 24)} c={C.ink} w={5} o={1 - ease(f, mir, 10)} />
        {([[4, 2], [2, 4]] as P[]).map((p, i) => <Dot key={i} at={s(p)} p={pop(f, w(6, i ? 'two four' : 'four two'))} o={1 - ease(f, mir, 10)} />)}
        <T x={912} y={322} s={42} o={span(f, w(6, 'four two'), L(7))}>(4, 2)</T>
        <T x={742} y={158} s={42} o={span(f, w(6, 'two four'), L(7))}>(2, 4)</T>
        {[-4, 4].map((v) => <T key={v} x={s([v, 0])[0]} y={818} s={34} c={PUR} o={v < 0 ? ease(f, w(3, 'minus'), 8) : ease(f, w(3, 'to four', 1), 8)}>{v < 0 ? '−4' : '4'}</T>)}
        {[-4, 4].map((v) => <T key={v} x={182} y={s([0, v])[1]} s={34} c={AMB} o={ease(f, tSame + 8, 8)}>{v < 0 ? '−4' : '4'}</T>)}
        <T x={410} y={162} s={46} o={span(f, w(4, 'eight by'), L(5) + 10)}>8</T>
        <T x={186} y={400} s={46} o={span(f, w(4, 'by eight', 1), L(5) + 10)}>8</T>
        <T x={745} y={158} s={46} c={RED} o={span(f, w(7, 'two and'), tDrop)}>2</T>
        <T x={852} y={265} s={46} c={RED} o={span(f, w(7, 'and two', 1), tDrop)}>2</T>
        <T x={520} y={560} s={110} c={DKG} o={g}>56</T>
      </Ov>
      <Row x={905} y={412} size={42} o={1 - ease(f, L(7), 10)} ps={[{ t: 'x+y=6', at: w(6, 'x plus') }]} />
      <Row x={CX + 26} y={498} size={56} ps={[{ t: '8\\times 8', at: w(4, 'eight by') }, { t: '{}=64', at: w(4, 'sixty') }]} />
      <Row x={CX + 26} y={588} size={50} ps={[{ t: '\\dfrac12\\cdot 2\\cdot 2', at: w(7, 'its area') }, { t: '{}=2', at: w(7, 'is two', 1) }]} />
      <Say x={CX + 370} y={616} w={420} start={w(7, 'its area')} size={40} color={RED}>1 corner</Say>
      <Row x={CX + 26} y={698} size={56} ps={[{ t: '4\\cdot 2', at: w(8, 'four corners') }, { t: '{}=8', at: w(8, 'eight') }]} />
      <Say x={CX + 370} y={706} w={420} start={w(8, 'four corners')} size={40} color={RED}>4 corners</Say>
      <Row x={CX + 26} y={766} size={68} ps={[{ t: '64', at: w(9, 'sixty') }, { t: '{}-8', at: tDrop }, { t: '{}=56', at: tAns, c: DKG }]} />
      <Say x={CX + 26} y={530} w={740} start={w(2, "let's")} out={L(3) + 6} size={52} color={BLU}>one condition at a time</Say>
      <Say x={CX + 26} y={600} w={740} start={w(5, 'nothing')} out={L(6)} size={48} color={PUR}>here x and y are not negative</Say>
      <Snap at={tDrop + 20} />
      <Chime at={tAns} />
      <Confetti x={520} y={490} start={tAns} seed={3} />
    </>
  );
};

// ================================================================= EXAMPLE 2
const CH2 = ['2', '3', '4', '6', '8'];
const Ex2Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => (pause ? -20 : wf(scene, i, p, skip, 0, nth));
  const t = { abs: w(0, 'absolute x'), m2: w(0, 'subtract'), b1: w(0, 'the absolute'), m1: w(1, 'subtract'), b2: w(1, 'absolute'), half: w(1, 'equals') };
  const steps: [string, number][] = [['take |x|', t.abs], ['subtract 2', t.m2], ['absolute value', t.b1], ['subtract 1', t.m1], ['absolute value again', t.b2]];
  return (
    <>
      <EqZ x={90} y={170} size={132} t={t} ghost={pause ? 1 : 0.16 * ease(f, 0, 14)} hi={pause ? {} : t} />
      <Say x={100} y={452} w={1150} start={w(1, 'how many')} size={68} weight={900}>How many real numbers <i style={{ color: PUR }}>x</i> work?</Say>
      <Chs x={100} y={600} size={72} gap={26} items={CH2.map((c, i) => ({ label: c, start: pause ? -20 : 200 + 5 * i }))} />
      {!pause && <Pill x={90} y={452} t="contest-style" size={54} color={PUR} o={span(f, wf(scene, 0, 'contest'), at(scene, 1))} />}
      {!pause && steps.map(([l, a], i) => (
        <div key={i} style={{ position: 'absolute', left: 1290, top: 150 + 104 * i, width: 570, height: 86, boxSizing: 'border-box', padding: '8px 26px', borderRadius: 20, background: C.card, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, a, 10), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><span style={{ color: BLU }}>{i + 1}. </span>{l}</div>
      ))}
      {pause && <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />}
    </>
  );
};
export const Ex2: SceneComponent = ({ scene }) => <Ex2Layout scene={scene} />;
export const Try2: SceneComponent = ({ scene }) => <Ex2Layout scene={scene} pause />;

// ----------------------------------------------------------------- ex2-solve
const below = (pts: P[]) => pts.filter((p) => p[1] <= 1e-9);
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  // the zoom keeps (2, 1) where it goes: maps stay exact, line widths don't grow
  const tZ = w(7, 'close call') - 10;
  const z = ease(f, tZ, 26) * (1 - ease(f, L(9) - 26, 26));
  const u = 100 * 4 ** z;
  const c: P = [760 - 50 * z, 540 - 50 * z];
  const [ox, oy] = [c[0] - 2 * u, c[1] + u];
  const m = map(ox, oy, u);
  // the build
  const tV = w(1, 'absolute');
  const [s2, f2] = [w(2, 'slides'), w(2, 'flip')];
  const [s1, f1] = [w(3, 'slide'), w(3, 'flip')];
  const [d2, k2, d1, k1] = [2 * ease(f, s2, 26), ease(f, f2, 26), ease(f, s1, 24), ease(f, f1, 26)];
  const G = f < s1 ? g1(d2, k2) : g2(d1, k1);
  const vee = ease(f, tV, 30);
  const tick = (t: number) => ease(f, t, 10);
  const corners: [P, number, P, string][] = [
    [[0, 1], w(4, 'zero one'), [74, -48], '(0, 1)'],
    [[1, 0], w(4, 'one zero'), [0, 84], '(1, 0)'],
    [[2, 1], w(4, 'two one'), [0, -48], '(2, 1)'],
    [[3, 0], w(4, 'three zero'), [0, 84], '(3, 0)'],
  ];
  const tClimb = w(4, 'climbs');
  const tLine = w(5, 'a straight');
  const tNeg = w(5, 'left');
  const [t1, t2, t3] = [w(6, 'one crossing', 0), w(7, 'touch'), w(9, 'at six', 1)];
  const tEnd = [w(10, 'crossing'), w(10, 'touch'), w(10, 'touch crossing', 1)];
  const n = f >= t3 ? 3 : f >= t2 ? 2 : 1;
  const tB = w(10, 'is b', 1);
  const RX = 1310;
  const band = span(f, w(6, 'from'), L(7));
  const gap = span(f, w(8, 'drops'), L(9) - 20);
  const gapPoly = (a: number, b: number) => poly([...plot(zig, a, b, ZB), ...plot(half, a, b).reverse()].map(m));
  const ghosts: [P[], number, number][] = [[below(g1(2, 0)), f2, L(3)], [below(g2(1, 0)).filter((p) => p[0] < 0), f1, L(4)], [below(g2(1, 0)).filter((p) => p[0] > 0), f1, L(4)]];
  const st = w(9, 'is steeper', 1);
  const stO = span(f, st, L(10));
  return (
    <>
      <Ov>
        <Win id="z2" x={130} y={226} w={1140} h={616}>
          <Axes ox={ox} oy={oy} u={u} skip={f > tLine ? [-1] : []} skipY={[]} x={[-4.2, 6.7]} y={[-1.95, 4.1]} />
          {/* left of 0 the line is negative */}
          <path d={poly([[-4, 0], [0, 0], [-4, -2]].map((p) => m(p as P)))} fill={RED} opacity={0.22 * span(f, w(5, 'negative'), L(6))} />
          <rect x={m([0, 0])[0]} y={226} width={u} height={616} fill="#ffe08a" opacity={0.35 * band} />
          <path d={gapPoly(1, 2)} fill={RED} opacity={0.25 * gap} />
          <path d={gapPoly(2, 3)} fill={RED} opacity={0.25 * gap} />
          {ghosts.map(([p, a, b], i) => <Draw key={i} pts={p.map(m)} p={1} dash c={C.muted} w={4} o={span(f, a, b)} />)}
          {vee > 0 && vee < 1 && [-1, 1].map((e) => <Draw key={e} pts={[m([0, 0]), m([4 * e, 4])]} p={vee} c={BLU} w={6} />)}
          {vee >= 1 && <Draw pts={G.map(m)} p={1} c={BLU} w={6} />}
          <Draw pts={[[3, 0], [6.9, 3.9]].map((p) => m(p as P))} p={ease(f, tClimb, 34)} c={BLU} w={11} o={span(f, tClimb, L(5) - 4)} />
          <Draw pts={HALF.map(m)} p={ease(f, tLine, 40)} c={C.ink} w={5} />
          {/* slopes after x = 3 */}
          <g opacity={stO}>
            <path d={line([[4, 1], [5, 1], [5, 2]].map((p) => m(p as P)))} fill="none" stroke={BLU} strokeWidth={5} strokeDasharray="11 8" />
            <path d={line([[4, 2], [4, 2.5], [5, 2.5]].map((p) => m(p as P)))} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="11 8" />
          </g>
          <path d={line([m([6, 0]), m([6, 3])])} stroke={GRN} strokeWidth={5} strokeDasharray="11 9" opacity={ease(f, t3, 8)} />
          {corners.map(([p, t], i) => <Dot key={i} at={m(p)} c={BLU} r={13} p={pop(f, t)} o={1 - ease(f, L(5), 10)} />)}
          <Dot at={m([0, 0])} c={BLU} r={13} p={pop(f, w(1, 'zero zero'))} o={1 - ease(f, L(2), 8)} />
          <Dot at={m([0, 0])} c={C.ink} r={12} p={pop(f, w(5, 'zero zero'))} o={1 - ease(f, L(6), 8)} />
          {SOL.map((p, i) => <Dot key={i} at={m(p)} p={pop(f, [t1, t2, t3][i])} r={16 + 9 * pulse(f, tEnd[i], 24)} />)}
        </Win>
        <T x={m([0, 0])[0] + 118} y={m([0, 0])[1] - 32} s={44} o={span(f, w(1, 'zero zero'), L(2) - 4)}>(0, 0)</T>
        {corners.map(([p, t, d, l]) => <T key={l} x={m(p)[0] + d[0]} y={m(p)[1] + d[1]} s={44} o={span(f, t, L(5))}>{l}</T>)}
        <T x={m([2, 1])[0] - 56} y={m([2, 1])[1] - 42} s={44} o={span(f, tZ + 26, L(9) - 30)}>(2, 1)</T>
        <T x={m([5, 1.5])[0] + 26} y={m([5, 1.5])[1]} s={44} c={BLU} o={stO}>1</T>
        <T x={m([4, 2.3])[0] - 34} y={m([4, 2.3])[1] - 6} s={44} o={span(f, wf(scene, 9, 'is steeper', 1, 12), L(10))}>½</T>
        <Arrow a={m([6.6, 3.6])} b={m([6.95, 3.95])} c={BLU} w={9} h={26} o={span(f, tClimb + 26, L(5) - 4)} />
      </Ov>

      {/* right column */}
      <EqZ x={RX} y={118} size={66} left={BLU} ghost={0.16} t={{ abs: tV, m2: w(2, 'subtract'), b1: w(2, 'the next'), m1: w(3, 'down one'), b2: f1 - 2, half: w(5, 'half') }} />
      <Say x={RX} y={280} w={580} start={w(0, 'how many')} out={w(0, 'graph') - 10} size={52} weight={900} color={BLU}>How many solutions?</Say>
      <Row x={RX} y={280} size={56} out={L(1)} ps={[{ t: 'y=\\text{left side}', at: w(0, 'graph'), c: BLU }]} />
      <Row x={RX} y={370} size={56} out={L(1)} ps={[{ t: 'y=\\text{right side}', at: w(0, 'side'), c: C.ink }]} />
      <Say x={RX} y={470} w={560} start={w(0, 'count')} out={L(1)} size={52} weight={900} color={DKG}>Count the meetings!</Say>
      <Say x={RX} y={280} w={560} start={tV} out={L(2)} size={56} weight={900} color={BLU}>a V</Say>
      <Say x={RX} y={280} w={560} start={s2} out={L(3)} size={56} weight={900} color={BLU}>down 2</Say>
      <Say x={RX} y={360} w={560} start={f2} out={L(3)} size={56} weight={900} color={BLU}>flip up</Say>
      <Say x={RX} y={280} w={560} start={s1} out={L(4)} size={56} weight={900} color={BLU}>down 1</Say>
      <Say x={RX} y={360} w={560} start={f1} out={L(4)} size={56} weight={900} color={BLU}>flip up</Say>
      <Say x={RX} y={460} w={560} start={w(3, 'zigzag')} out={L(4)} size={72} weight={900} color={BLU}>zigzag!</Say>
      <Say x={RX} y={280} w={560} start={L(4) + 10} out={L(5)} size={56} weight={900} color={BLU}>the corners</Say>
      <Say x={RX} y={280} w={560} start={tNeg} out={L(6)} size={56} weight={900}>left of 0:</Say>
      <Say x={RX} y={360} w={580} start={w(5, 'negative')} out={L(6)} size={56} weight={900}><span style={{ color: RED }}>line &lt; 0</span><span style={{ opacity: tick(w(5, 'never')) }}> ≤ <span style={{ color: BLU }}>zigzag</span></span></Say>
      <Say x={RX} y={250} w={560} start={w(6, 'from')} out={L(7)} size={48}><span style={{ color: BLU }}>zigzag</span> vs line</Say>
      <Row x={RX} y={325} size={58} out={L(7)} ps={[{ t: 'x=0:\\ \\ ', at: w(6, 'starts') }, { t: '1', at: w(6, 'starts'), c: BLU }, { t: '{}>0', at: w(6, 'above') }]} />
      <Row x={RX} y={424} size={58} out={L(7)} ps={[{ t: 'x=1:\\ \\ ', at: w(6, 'ends') }, { t: '0', at: w(6, 'ends'), c: BLU }, { t: '{}<\\dfrac12', at: w(6, 'below') }]} />
      <Row x={RX} y={250} size={58} out={L(9)} ps={[{ t: 'x=2:', at: w(7, 'at two') }]} />
      <Row x={RX} y={338} size={54} out={L(9)} ps={[{ t: '\\text{line }\\dfrac22', at: w(7, 'half') }, { t: '{}=1', at: w(7, 'is one', 1) }]} />
      <Row x={RX} y={454} size={54} out={L(9)} ps={[{ t: '\\text{corner }', at: w(7, "the corner's"), c: BLU }, { t: '1', at: wf(scene, 7, 'is one', 1, 0, 1), c: BLU }]} />
      <Pill x={RX} y={536} t="touch = 1 solution" size={48} color={GRN} o={span(f, w(8, 'one touch'), L(9) + 100)} />
      <Row x={RX} y={262} size={56} out={L(10)} ps={[{ t: '\\text{slopes: }', at: st }, { t: '1', at: st, c: BLU }, { t: '\\text{ vs }\\dfrac12', at: wf(scene, 9, 'is steeper', 1, 12) }]} />
      <Row x={RX} y={400} size={56} out={L(10)} ps={[{ t: '6-3=3', at: w(9, 'both'), c: BLU }]} />
      <Row x={RX} y={488} size={56} out={L(10)} ps={[{ t: '\\dfrac62=3', at: w(9, 'heights') }]} />
      <div style={{ position: 'absolute', left: RX, top: 630, display: 'flex', alignItems: 'center', gap: 24, fontSize: 56, fontWeight: 900, opacity: ease(f, w(6, 'one crossing'), 8) }}>
        <div style={{ width: 110, height: 110, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.16 * (pulse(f, t2, 18) + pulse(f, t3, 18) + pulse(f, w(10, 'three'), 30))})` }}>{n}</div>
        {n === 1 ? 'solution' : 'solutions'}
      </div>
      <Say x={RX} y={756} w={570} start={w(9, 'so it')} size={36} color={C.muted}>Straight pieces, compared at their ends: not the sketch.</Say>
      <Say x={RX} y={300} w={570} start={tEnd[0]} size={56} weight={900} color={BLU}>crossing</Say>
      <Say x={RX} y={376} w={570} start={tEnd[1]} size={56} weight={900} color={BLU}>touch</Say>
      <Say x={RX} y={452} w={570} start={tEnd[2]} size={56} weight={900} color={BLU}>crossing</Say>
      <Chs x={330} y={126} size={56} items={CH2.map((l, i) => ({ label: l, start: L(10) + 3 * i, right: i === 1 ? tB : undefined, dim: i === 1 ? undefined : tB + 6 }))} />
      <Snap at={f2 + 24} />
      <Snap at={f1 + 24} />
      <Chime at={tB} />
      <Confetti x={545} y={160} start={tB} seed={7} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
const zc = map(1390 - 2 * 620, 560 + 620, 620); // (2, 1) at (1390, 560)
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const m = map(170, 760, 100);
  const o0 = 1 - ease(f, L(1) - 6, 8);
  const o1 = ease(f, L(1), 8);
  const c = map(560, 640, 100);
  const tC = w(0, 'choice c');
  const tX = w(1, 'no mirror');
  return (
    <>
      <div style={{ opacity: o0 }}>
        <ChipAt cx={170} y={136} i={0} size={64} c={{ label: '2', start: 0, red: w(0, 'misses') }} />
        <Say x={270} y={146} w={620} start={w(0, 'misses')} size={56} weight={900} color={RED}>the touch is missed</Say>
        <ChipAt cx={1100} y={136} i={2} size={64} c={{ label: '4', start: tC, red: w(0, 'draws') }} />
        <Say x={1200} y={146} w={680} start={w(0, 'under')} size={56} weight={900} color={RED}>line a bit too low</Say>
        <Ov>
          <Win id="ca" x={70} y={260} w={830} h={575} card>
            <Axes ox={170} oy={760} u={100} x={[-0.7, 6.8]} y={[-0.5, 4.5]} />
            <Draw pts={plot(zig, -0.9, 7.2, ZB).map(m)} p={ease(f, 2, 24)} c={BLU} w={6} />
            <Draw pts={plot(half, -0.9, 7.2).map(m)} p={ease(f, 8, 24)} c={C.ink} w={5} />
            {[0, 2].map((i) => <Dot key={i} at={m(SOL[i])} r={15} p={pop(f, w(0, 'two') + 6 * i)} />)}
            <circle cx={m([2, 1])[0]} cy={m([2, 1])[1]} r={34 + 8 * pulse(f, w(0, 'touch'), 30)} fill="none" stroke={RED} strokeWidth={8} opacity={ease(f, w(0, 'misses'), 8)} />
          </Win>
          <Win id="cc" x={980} y={260} w={860} h={575} card o={ease(f, tC, 10)}>
            <Draw pts={plot(zig, 1.2, 2.8, ZB).map(zc)} p={1} c={BLU} w={8} />
            <Draw pts={plot(half, 1.2, 2.8).map(zc)} p={1} dash c={C.muted} w={5} />
            <Draw pts={plot(low, 1.2, 2.8).map(zc)} p={ease(f, w(0, 'draws'), 22)} c={RED} w={7} />
            {LOW.map((p, i) => <Dot key={i} at={zc(p)} c={RED} r={18} p={pop(f, w(0, 'two crossings') + 7 * i)} />)}
          </Win>
          <T x={1390} y={318} s={44} halo="#fff" o={ease(f, tC, 10)}>zoom at (2, 1)</T>
        </Ov>
      </div>
      <div style={{ opacity: o1 }}>
        <Ov>
          <Win id="cd" x={130} y={226} w={1140} h={616}>
            <Axes ox={560} oy={640} u={100} skip={[-1]} skipY={[]} x={[-4.2, 6.7]} y={[-1.95, 4.1]} />
            <Draw pts={ZIG.map(c)} p={1} c={BLU} w={6} />
            <Draw pts={HALF.map(c)} p={1} c={C.ink} w={5} />
            <Draw pts={[c([0, 0]), c([-4, 2])]} p={ease(f, w(1, 'mirror'), 26)} dash c={RED} w={6} />
          </Win>
          <g opacity={ease(f, tX, 8)} stroke={RED} strokeWidth={16} strokeLinecap="round"><path d="M 290 480 L 370 560 M 370 480 L 290 560" /></g>
        </Ov>
        <ChipAt cx={1400} y={250} i={3} size={64} c={{ label: '6', start: L(1), red: w(1, 'twice three') }} />
        <Row x={1510} y={258} size={62} ps={[{ t: '2\\times 3=6', at: w(1, 'twice three'), c: RED }]} />
        <ChipAt cx={1400} y={400} i={4} size={64} c={{ label: '8', start: w(1, 'and e'), red: w(1, 'twice four') }} />
        <Row x={1510} y={408} size={62} ps={[{ t: '2\\times 4=8', at: w(1, 'twice four'), c: RED }]} />
        <Mk x={1310} y={594} ok={false} start={tX} size={64} />
        <Say x={1396} y={560} w={480} start={w(1, 'the line')} size={56} weight={900}>The line has no mirror image.</Say>
      </div>
    </>
  );
};
