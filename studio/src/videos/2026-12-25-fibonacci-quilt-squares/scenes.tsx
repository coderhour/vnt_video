import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chip, Hl, Item, L, Lbl, Opaque, Row, Strip, SvgFull, T, TICK, tv, VIO, OK, cxOf, GREY, HOP, RED } from './parts';
import { Arrow, Choices5, lerpV, Outline, PatchRow, PCOL, Quilt, Rect, Ring, Sq, V30, V60, VBracket, VT, type PSpec } from './quilt';

export const FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610];
export const fib = (n: number, t0: number, dt = 4, extra: Partial<Item> = {}): Item[] => range(n).map((i) => ({ p: i + 1, v: String(FIB[i]), start: t0 + i * dt, ...extra }));
export const Fs = (p: string | number) => T`F_{${tv(p)}}^2`;
const SUM = (n: string) => T`${Fs(1)}+${Fs(2)}+\cdots+${Fs(n)}`;
const MUTED = C.muted;

// ---------------------------------------------------------------- question card
export const QCard: React.FC<{ scene: Scene; rule?: boolean; hl?: number; x?: number; y?: number; w?: number; size?: number }> = ({ scene, rule = true, hl, x = 120, y = 130, w = 1680, size = 46 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {rule && <><div>The Fibonacci numbers are</div><div><Tex tex={T`F_1=F_2=1,\ F_{n+2}=F_{n+1}+F_n\ (n\ge1)`} size={size + 4} /></div></>}
    <div>
      What is the units digit of <Hl on={hl ?? L(scene, 2, 0.35)}><Tex tex={SUM('{100}')} size={size + 6} /></Hl>?
    </div>
  </div>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  const labs = [0.3, 0.42, 0.54, 0.66, 0.8].map((t) => L(scene, 0, t));
  return (
    <>
      <PatchRow n={5} starts={[-20, -20, -20, -20, -20]} labs={labs} />
      <Chip x={1250} y={560} start={L(scene, 1, 0.05)} color={VIO} solid size={64}>100 patches</Chip>
      <Opaque start={l1}><QCard scene={scene} hl={99999} /></Opaque>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const s1 = L(scene, 1, 0.55);
  const x0 = 250;
  return (
    <>
      <QCard scene={scene} />
      <Choices5 x={120} y={450} start={(i) => 4 + i * 4} w={250} />
      <Strip x={x0} y={580} items={[1, 1, 2, 3, 5, 8].map((v, i) => ({ p: i + 1, v: String(v), start: s1 + i * 12 }))} />
      <SvgFull>
        {[2, 3, 4, 5].map((i) => [i - 2, i - 1].map((j) => {
          const x1 = cxOf(x0, j), x2 = cxOf(x0, i), dep = j === i - 1 ? 30 : 60;
          return <Arrow key={`${i}-${j}`} d={`M${x1} 760 Q${(x1 + x2) / 2} ${760 + dep * 2} ${x2} 764`} color={GREY} start={s1 + i * 12 - 6} head={[x2, 764, 0]} />;
        }))}
      </SvgFull>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 150;
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const items: Item[] = [...fib(6, 8, 6), { p: '…', v: '…', start: L(scene, 0, 0.4) }, { p: 100, v: '?', start: L(scene, 0, 0.5), color: RED }];
  return (
    <>
      <Strip x={x0} y={130} items={items} />
      <Row x={150} y={330} tex={T`1^2+1^2+2^2+3^2+\cdots`} size={64} start={L(scene, 0, 0.75)} end={l2} />
      <Opaque start={l1} end={l2}>
        <Lbl x={150} y={470} start={l1 + 2} size={60}>total =</Lbl>
        {range(3).map((i) => <div key={i} style={{ position: 'absolute', left: 420 + i * 120, top: 450, width: 100, height: 100, boxSizing: 'border-box', border: `5px solid ${C.line}`, borderRadius: 16, background: '#fff', opacity: ease(f, L(scene, 1, 0.1 + i * 0.05), 8) }} />)}
        <Lbl x={790} y={460} start={L(scene, 1, 0.3)} size={72} color={MUTED}>…</Lbl>
        <div style={{ position: 'absolute', left: 900, top: 450, width: 100, height: 100, boxSizing: 'border-box', border: `5px solid ${VIO}`, borderRadius: 16, background: '#fff', opacity: ease(f, L(scene, 1, 0.45), 8) }} />
        <Chip x={780} y={590} start={L(scene, 1, 0.65)} color={VIO} size={50}>units digit</Chip>
      </Opaque>
      <Opaque start={l2}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <Sq l={200} t={536} w={16} color={PCOL[0]} />
          <rect x={700} y={420} width={1400} height={420} fill={PCOL[2]} fillOpacity={0.3} stroke={PCOL[2]} strokeWidth={6} opacity={ease(f, L(scene, 2, 0.55), 12)} />
        </svg>
        <Lbl x={160} y={440} start={l2 + 8} size={48}>1 cm</Lbl>
        <Lbl x={720} y={580} start={L(scene, 2, 0.6)} size={60}>&gt; 300 light years</Lbl>
        <Chip x={720} y={720} start={L(scene, 2, 0.75)} color={RED} size={46}>not to scale</Chip>
      </Opaque>
      <Ring x={cxOf(x0, 7)} y={130 + 70 + 50} r={50} start={L(scene, 0, 0.62)} color={VIO} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} x={90} w={1180} size={40} hl={-99} />
    <Choices5 x={90} y={500} w={230} size={46} cols={3} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-sew
const SIDES6 = [1, 1, 2, 3, 5, 8];
export const Sew: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const land = [l(1, 0.08), l(1, 0.28), l(1, 0.78), l(2, 0.45), l(2, 0.7), l(2, 0.92)];
  const ptime = [0.1, 0.22, 0.32, 0.42, 0.56, 0.74];
  const patches: PSpec[] = land.map((s, i) => ({ i, start: s, lab: String(SIDES6[i] ** 2), labAt: l(4, ptime[i]), pulse: [l(4, ptime[i])] }));
  const edges = [
    { i: 1, start: l(1, 0.12), end: land[1] },
    { i: 2, start: l(1, 0.58), end: land[2] },
    { i: 3, start: l(2, 0.3), end: land[3] },
    { i: 4, start: l(2, 0.55), end: land[4] },
    { i: 5, start: l(2, 0.8), end: land[5] },
  ];
  const dims: [string, number, number][] = [['1 × 2', l(1, 0.42), l(2, 0)], ['2 × 3', l(2, 0), l(2, 0.58)], ['3 × 5', l(2, 0.58), l(2, 0.8)], ['5 × 8', l(2, 0.8), l(3, 0)], ['8 × 13', l(3, 0), l(4, 0)]];
  const terms = ['1', '1', '4', '9', '25', '64'];
  const f = useCurrentFrame();
  const shown = ptime.filter((t) => f >= l(4, t)).length;
  const sum = terms.map((t, i) => (i < shown ? (i ? '+' : '') + t : T`\phantom{${i ? '+' : ''}${t}}`)).join('');
  const done = f >= l(5, 0.9);
  return (
    <>
      <PatchRow n={6} starts={[0, 4, 8, 12, 16, 20]} areas={l(0, 0.2)} labs={undefined} end={l(1, 0.05)} />
      <Quilt view={V60} patches={patches} edges={edges}>
        <Outline view={V60} x1={-3} y1={-5} x2={10} y2={3} start={l(3, 0.3)} />
        <VT view={V60} x={-3} y={-1} dx={-52} t="8" start={l(3, 0.4)} />
        <VT view={V60} x={3.5} y={3} dy={-44} t="13" start={l(3, 0.5)} />
      </Quilt>
      {dims.map(([t, a, b], i) => <Lbl key={i} x={1470} y={210} start={a} end={b} size={84} color={VIO}>{t}</Lbl>)}
      <Row x={980} y={400} tex={T`${sum}${shown >= 6 ? T`=` : T`\phantom{=}`}${shown >= 6 && f >= l(4, 0.9) ? (done ? T`{\color{#21c45d}104}` : '104') : T`\phantom{104}`}`} size={50} start={l(4, 0)} />
      <Row x={1000} y={520} tex={T`8\times13=${done ? T`{\color{#21c45d}104}` : '104'}`} size={72} start={l(5, 0.05)} />
      {done && <div style={{ position: 'absolute', left: 1000, top: 640, fontSize: 56, fontWeight: 900, color: OK }}>✔ same area</div>}
    </>
  );
};

// ============================================================ sol1-why
export const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const v = lerpV(V60, V30, ease(f, l(0, 0.05), 24));
  const six: PSpec[] = range(6).map((i) => ({ i, start: -30 }));
  const patches: PSpec[] = [...six, { i: 6, start: l(0, 0.68), lab: '13', labAt: l(0, 0.8) }];
  const mid = l(3, 0);
  return (
    <>
      <Opaque start={-30} end={mid}>
        <Quilt view={v} patches={patches} edges={[{ i: 6, start: l(0, 0.4), end: l(0, 0.68) }]}>
          <VT view={v} x={3.5} y={3} dy={-34} t="13" start={l(0, 0.45)} end={l(0, 0.7)} size={52} />
          <VBracket view={v} x={10} y1={-5} y2={3} color={VIO} start={l(1, 0.1)} />
          <VBracket view={v} x={10} y1={3} y2={16} color={HOP} start={l(1, 0.2)} />
          <VT view={v} x={10} y={-1} dx={72} t="8" start={l(1, 0.15)} color={VIO} />
          <VT view={v} x={10} y={9.5} dx={72} t="13" start={l(1, 0.25)} color={HOP} />
        </Quilt>
        <Row x={1000} y={260} tex={T`8+13=21`} size={84} start={l(1, 0.55)} />
        <Row x={1000} y={450} tex={T`\text{new long side}`} size={56} start={l(2, 0.05)} />
        <Row x={1000} y={540} tex={T`=F_n+F_{n+1}=F_{n+2}`} size={60} start={l(2, 0.35)} />
        <Chip x={1000} y={670} start={l(2, 0.65)} color={VIO} size={46}>same rule as the list</Chip>
      </Opaque>
      <Opaque start={mid}>
        <Rect x={240} y={215} w={640} h={380} start={mid + 4} color={VIO}>100 patches</Rect>
        <Row x={470} y={120} tex={T`F_{${tv(101)}}`} size={64} start={l(3, 0.5)} />
        <Row x={100} y={350} tex={T`F_{${tv(100)}}`} size={64} start={l(3, 0.35)} />
        <Chip x={1000} y={250} start={l(3, 0.55)} color={RED} size={46}>not to scale</Chip>
        <Row x={240} y={630} tex={T`${Fs(1)}+\cdots+${Fs(100)}=F_{${tv(100)}}\times F_{${tv(101)}}`} size={64} start={l(3, 0.72)} box={OK} />
        <Row x={240} y={750} tex={T`\text{last digit of }F_{${tv(100)}}\times F_{${tv(101)}}=\ ?`} size={56} start={l(4, 0.2)} />
      </Opaque>
    </>
  );
};
