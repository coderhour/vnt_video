import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ChipAt, ChipBox } from './choices';
import { A, B, CC, D, FAR, M, NEAR, onQ } from './graphs';
import { AMB, Axes, BLU, BLU_T, Corner, Dot, Draw, GRN, lerp, map, mid, Ov, type P, poly, pulse, PUR, range, span, T, Win } from './kit';
import { Chime, Hi, QCard, Row, Say, TICK, wf } from './parts';

const DKG = '#0a9f6a';
const RED = C.red;
const CH3 = ['8-4\\sqrt2', '4\\sqrt2', '8', '8+4\\sqrt2', '40'];

// ================================================================= EXAMPLE 3: the question
const qm = map(210, 600, 96);
const Ex3Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0) => (pause ? -20 : wf(scene, i, p, skip));
  const on = (t: number) => (pause ? 1 : ease(f, t, 10));
  // before the rule P roams freely; from the rule on it stays where PA² + PB² = PC² is true
  const free: P = [4.6 + 1.6 * Math.sin(f / 31), 2.2 + 1.2 * Math.cos(f / 23)];
  const path = onQ(72 - 13 * Math.cos((f + (pause ? 500 : 0)) / 42));
  const p = lerp(free, path, pause ? 1 : ease(f, at(scene, 1) - 14, 26));
  const [a, b, c, d, q] = [A, B, CC, D, p].map(qm);
  const three = [w(1, 'p a'), w(1, 'plus'), w(1, 'equals')];
  const tD = w(1, 'greatest');
  return (
    <>
      <QCard x={920} y={124} w={940} size={48} pad="18px 34px">
        <div style={{ opacity: on(w(0, 'square')) }}>Square <i>ABCD</i> has <Hi on={w(0, 'side four')}>side 4</Hi>. <span style={{ opacity: on(w(0, 'and point')) }}>Point <i>P</i> can move anywhere in the plane.</span></div>
        <div style={{ height: 74 }} />
        <div style={{ opacity: on(w(1, "what's")), color: BLU }}>Greatest possible <i>PD</i> = ?</div>
      </QCard>
      <Row x={954} y={268} size={54} ps={[{ t: 'PA^2', at: three[0] }, { t: '{}+PB^2', at: three[1] }, { t: '{}=PC^2', at: three[2] }]} />
      <Ov>
        <path d={poly([a, b, c, d])} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <T x={400} y={184} s={48} o={on(w(0, 'side four'))}>4</T>
        <g opacity={on(w(0, 'point'))}>
          {[a, b, c].map((v, i) => <Draw key={i} pts={[q, v]} p={1} dash c={BLU} w={5 + 5 * (pause ? 0 : pulse(f, three[i], 26))} o={on(three[i])} />)}
          <Draw pts={[q, d]} p={1} c={GRN} w={7} o={on(tD)} />
          <Dot at={q} c={BLU} r={17} />
          <T x={q[0] + 56} y={q[1] - 4} s={48} c={BLU}><tspan fontStyle="italic">P</tspan></T>
        </g>
        {([['A', a, -34, 30], ['B', b, 34, 30], ['C', c, 34, -26], ['D', d, -34, -26]] as [string, P, number, number][]).map(([n, v, dx, dy], i) => <T key={n} x={v[0] + dx} y={v[1] + dy} s={50} o={on(w(0, 'square') + 6 * i)}>{n}</T>)}
      </Ov>
      {CH3.map((x, i) => <div key={i} style={{ position: 'absolute', left: 930, top: 440 + 79 * i }}><ChipBox i={i} size={42} c={{ label: <Tex tex={x} size={42} />, start: pause ? -20 : 120 + 5 * i }} /></div>)}
      {pause && <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.76)', transformOrigin: '1620px 645px' }}><Countdown scene={scene} seconds={5} x={1620} y={645} tick={TICK} /></div>}
    </>
  );
};
export const Ex3: SceneComponent = ({ scene }) => <Ex3Layout scene={scene} />;
export const Try3: SceneComponent = ({ scene }) => <Ex3Layout scene={scene} pause />;

// ----------------------------------------------------------------- ex3-solve
/** Arc of the circle from `from` degrees, `sweep` degrees long. */
const arc = (m: (p: P) => P, from: number, sweep: number) => range(181).map((i) => m(onQ(from + (sweep * i) / 180)));
const co = (a: string, b: string) => <>(<tspan fill={PUR}>{a}</tspan>, <tspan fill={AMB}>{b}</tspan>)</>;
const RX = 890;
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  // close up on the square first; pull back when the point (0, −4) is needed
  const z = ease(f, w(6, "that's"), 34);
  const [ox, oy, u] = [230 + 250 * z, 720 - 388 * z, 130 - 80 * z];
  const m = map(ox, oy, u);
  const tRay = w(8, 'straight');
  const deg = 75 - 165 * ease(f, w(8, 'the farthest'), 44);
  const p = onQ(deg);
  const [a, b, c, d, q, o, far] = [A, B, CC, D, p, M, FAR].map(m);
  const tP = w(1, 'and p');
  const tTri = w(2, 'pythagorean');
  const tri = span(f, tTri, L(5));
  const tX = w(3, 'cancels');
  const tY = w(4, 'cancels');
  const tCirc = w(7, 'a circle');
  const tCen = w(6, 'to zero', 1);
  const off = (i: P, j: P): P => lerp(i, j, z);
  const names: [string, P, P, React.ReactNode, number][] = [
    ['A', a, off([-92 + 120 * (1 - ease(f, w(1, 'zero zero'), 8)), 42], [-92, 34]), co('0', '0'), w(1, 'zero zero')],
    ['B', b, off([10, 42], [96, -36]), co('4', '0'), w(1, 'four zero')],
    ['C', c, off([40, -40], [96, 4]), co('4', '4'), w(1, 'four four')],
    ['D', d, off([98, -40], [-96, 26]), co('0', '4'), w(1, 'zero four')],
  ];
  const s = 42 - 6 * z;
  const t8 = w(9, 'eight');
  const tR = w(9, 'four root');
  const tAns = w(9, 'choice d', 1);
  const pd = ease(f, w(8, 'read'), 10);
  return (
    <>
      <Ov>
        <Win id="q3" x={50} y={112} w={800} h={738}>
          <Axes ox={ox} oy={oy} u={u} x={[-1.6 - 6 * z, 4.75 + 2.2 * z]} y={[-0.9 - 9 * z, 4.6 - 0.3 * z]} lab={0} o={ease(f, w(0, 'put'), 20)} names={false} />
          <Draw pts={arc(m, 75, -360)} p={ease(f, tCirc, 46)} c={BLU} w={6} />
          <path d={poly([a, b, c, d])} fill={BLU_T} fillOpacity={0.35} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          {tri > 0 && <g opacity={tri}>
            <path d={poly([a, [q[0], a[1]], q])} fill="#ffe08a" fillOpacity={0.5} />
            <Draw pts={[a, [q[0], a[1]]]} p={ease(f, w(2, 'x squared'), 12)} c={PUR} w={9} />
            <Draw pts={[[q[0], a[1]], q]} p={ease(f, w(2, 'y squared'), 12)} c={AMB} w={9} />
            <Draw pts={[a, q]} p={ease(f, w(2, 'p a'), 14)} c={BLU} w={7} />
            <Corner v={[q[0], a[1]]} a={a} b={q} s={24} />
          </g>}
          {[b, c].map((v, i) => <Draw key={i} pts={[q, v]} p={ease(f, w(2, 'other two') + 10 * i, 16)} dash c={BLU} w={5} o={1 - ease(f, L(5), 10)} />)}
          {/* center to P */}
          <Draw pts={[q, o]} p={ease(f, w(6, 'distance'), 20)} c={BLU} w={6} o={1 - ease(f, L(8), 12)} />
          <Dot at={b} c={BLU} r={11} o={ease(f, tCirc + 40, 8)} />
          <Draw pts={[d, q]} p={1} c={GRN} w={6} o={pd * (1 - ease(f, tRay, 8))} />
          <Draw pts={[d, far]} p={ease(f, tRay, 42)} c={GRN} w={8} />
          <Dot at={o} c={C.ink} r={13} p={pop(f, tCen)} />
          <Dot at={q} c={BLU} r={16} p={pop(f, tP)} />
          <Dot at={far} r={14} p={pop(f, w(8, 'far side'))} />
        </Win>
        {names.map(([n, v, dl, k, t]) => (
          <T key={n} x={v[0] + dl[0]} y={v[1] + dl[1]} s={s}>{n}<tspan opacity={ease(f, t, 8)}> {k}</tspan></T>
        ))}
        <T x={q[0] - 96 + 124 * z} y={q[1] - 34 - 6 * z} s={s} c={BLU} o={span(f, tP, L(8))}>P<tspan fill={C.ink} opacity={ease(f, w(1, 'x y'), 8)}> (<tspan fill={PUR} fontStyle="italic">x</tspan>, <tspan fill={AMB} fontStyle="italic">y</tspan>)</tspan></T>
        <T x={(a[0] + q[0]) / 2} y={a[1] + 34} s={44} c={PUR} o={tri * ease(f, w(2, 'x squared'), 8)}><tspan fontStyle="italic">x</tspan></T>
        <T x={q[0] + 30} y={mid(a, q)[1]} s={44} c={AMB} o={tri * ease(f, w(2, 'y squared'), 8)}><tspan fontStyle="italic">y</tspan></T>
        <T x={o[0] - 84} y={o[1] + 2} s={38} o={ease(f, tCen, 8)}>{co('0', '−4')}</T>
        <T x={o[0] - 84} y={o[1] + 48} s={38} o={ease(f, w(7, 'the center'), 8)}>center</T>
        <T x={o[0] + 40} y={(d[1] + o[1]) / 2 + 60} s={48} c={DKG} o={ease(f, t8, 8)}>8</T>
        <T x={o[0] + 62} y={(far[1] + o[1]) / 2 + 20} s={48} c={DKG} o={ease(f, tR, 8)}>4√2</T>
      </Ov>
      {/* algebra: one row per step, all rows stay */}
      <Row x={RX} y={122} size={52} ps={[{ t: 'PA^2', at: L(0) + 6, hi: w(2, 'p a') }, { t: '{}+PB^2', at: L(0) + 6, hi: w(2, 'other two') }, { t: '{}=PC^2', at: L(0) + 6, hi: w(2, 'two the', 1) }]} />
      <Row x={RX} y={196} size={47} ps={[
        { t: 'x^2', at: w(2, 'x squared') }, { t: '{}+y^2', at: w(2, 'y squared') },
        { t: '{}+{}', at: w(2, 'the other') }, { t: '(x-4)^2', at: w(2, 'the other'), strike: tX, hi: w(3, 'x minus') }, { t: '{}+y^2', at: w(2, 'the other') },
        { t: '{}={}', at: w(2, 'two the') }, { t: '(x-4)^2', at: w(2, 'two the'), strike: tX, hi: w(3, 'both') }, { t: '{}+(y-4)^2', at: w(2, 'two the') },
      ]} />
      <Row x={RX} y={272} size={54} ps={[
        { t: 'x^2+2y^2', at: w(4, 'expand') }, { t: '{}={}', at: w(4, 'expand') }, { t: 'y^2', at: w(4, 'y squared'), strike: tY, hi: w(4, 'one') }, { t: '{}-8y', at: w(4, 'minus eight') }, { t: '{}+16', at: w(4, 'plus sixteen') },
      ]} />
      <Row x={RX} y={350} size={54} ps={[{ t: 'x^2+y^2=-8y+16', at: tY + 6 }]} />
      <Row x={RX} y={428} size={54} ps={[
        { t: 'x^2+y^2', at: w(5, 'bring') }, { t: '{}+8y', at: w(5, 'eight y'), hi: w(5, 'eight y') }, { t: '{}+16', at: w(5, 'add'), hi: w(5, 'sixteen') }, { t: '{}=16', at: w(5, 'eight y') }, { t: '{}+16', at: w(5, 'add'), hi: w(5, 'both sides') },
      ]} />
      <Row x={RX} y={502} size={62} ps={[{ t: 'x^2', at: w(6, 'x squared') }, { t: '{}+(y+4)^2', at: w(6, 'plus y') }, { t: '{}=32', at: w(6, 'thirty') }]} />
      <Row x={RX} y={584} size={56} ps={[{ t: '\\text{radius}=\\sqrt{32}', at: w(7, 'root thirty') }, { t: '{}=\\sqrt{16\\cdot2}', at: w(7, 'root thirty') + 16 }, { t: '{}=4\\sqrt2', at: w(7, 'four root'), hi: w(7, 'four root') }]} />
      <Say x={RX} y={664} w={960} start={w(8, 'straight')} size={40} color={C.muted}>Any other route: <i>PD</i> ≤ (D to center) + radius</Say>
      <Row x={RX} y={722} size={66} ps={[{ t: 'PD', at: w(9, 'from') }, { t: '{}=8', at: t8 }, { t: '{}+4\\sqrt2', at: tR }]} />
      <ChipAt cx={1590} y={718} i={3} size={56} c={{ label: <Tex tex={CH3[3]} size={56} />, start: w(9, "that's"), right: tAns }} />
      <Chime at={tAns} />
      <Confetti x={1590} y={756} start={tAns} seed={11} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const m = map(480, 332, 50);
  const [a, b, c, d, o, n] = [A, B, CC, D, M, NEAR].map(m);
  const rad = m(onQ(-30));
  const tA = w(0, 'closest');
  const [tB, tC2] = [w(1, 'only'), w(1, 'stops')];
  const row = (y: number, i: number, start: number, red: number, t: number, txt: React.ReactNode) => (
    <>
      <div style={{ position: 'absolute', left: 930, top: y }}><ChipAt cx={150} y={0} i={i} size={60} c={{ label: <Tex tex={CH3[i]} size={60} />, start, red }} /></div>
      <Say x={1310} y={y + 8} w={590} start={t} size={56} weight={900}>{txt}</Say>
    </>
  );
  return (
    <>
      <Ov>
        <Win id="q4" x={50} y={112} w={800} h={738}>
          <Axes ox={480} oy={332} u={50} x={[-7.6, 6.95]} y={[-9.9, 4.3]} lab={0} names={false} />
          <Draw pts={arc(m, 90, 360)} p={1} c={BLU} w={6} />
          <path d={poly([a, b, c, d])} fill={BLU_T} fillOpacity={0.35} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <Draw pts={[d, n]} p={ease(f, w(0, 'eight'), 18)} c={RED} w={11} />
          <Dot at={n} c={RED} r={14 + 7 * pulse(f, tA, 30)} p={pop(f, w(0, 'eight') + 14)} />
          <Draw pts={[o, rad]} p={ease(f, w(1, 'four'), 18)} c={RED} w={9} />
          <Draw pts={[d, o]} p={ease(f, w(1, 'eight'), 26)} c={RED} w={9} o={0.75} />
          <Dot at={o} c={C.ink} r={13} />
        </Win>
        <T x={d[0] - 34} y={d[1] + 26} s={42}>D</T>
        <T x={a[0] - 34} y={a[1] + 32} s={42}>A</T>
        <T x={b[0] + 34} y={b[1] - 26} s={42}>B</T>
        <T x={c[0] + 34} y={c[1]} s={42}>C</T>
        <T x={o[0] - 78} y={o[1] + 6} s={38}>center</T>
        <T x={mid(o, rad)[0] + 34} y={mid(o, rad)[1] - 38} s={44} c={RED} o={ease(f, w(1, 'four'), 8)}>4√2</T>
        <T x={o[0] + 36} y={(d[1] + o[1]) / 2 + 60} s={48} c={RED} o={ease(f, w(1, 'eight'), 8)}>8</T>
      </Ov>
      {row(150, 0, 0, tA, tA, 'the closest point')}
      {row(290, 1, L(1), tB, tB, 'only the radius')}
      {row(430, 2, w(1, 'c eight'), tC2, tC2, 'stops at the center')}
      {row(570, 4, L(2), w(2, 'but'), w(2, 'adds'), <></>)}
      <Row x={1310} y={574} size={62} ps={[{ t: '8', at: w(2, 'to eight', 1), c: RED }, { t: '{}+32', at: w(2, 'adds thirty', 1), c: RED }, { t: '{}=40', at: w(2, 'to eight', 1), c: RED }]} />
      <Row x={1310} y={690} size={62} ps={[{ t: 'r^2=32', at: w(2, 'but thirty', 1) }, { t: ',\\quad r\\ne 32', at: w(2, 'squared') }]} />
    </>
  );
};
