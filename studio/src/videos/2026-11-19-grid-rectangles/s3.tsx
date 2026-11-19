import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { Counter, Frm, Grid, Rc, SlideBox, X, Y, slideIdx, spotsOf, type G, BL, VI, AM, GR } from './g';
import { CHIME, Chime, Chips, Eq, Say, Tag, TICK, Mk, ta, tb, tg, tr, tv, type ChipState } from './parts';

const E1: G = { cols: 4, rows: 2, cell: 150, x: 160, y: 330 };
const E2: G = { cols: 4, rows: 3, cell: 130, x: 160, y: 300 };
const E3: G = { cols: 6, rows: 6, cell: 90, x: 180, y: 200 };
const OKC = C.green;

const Card: React.FC<{ x?: number; y?: number; w?: number; size?: number; o?: number; children: React.ReactNode }> = ({ x = 900, y = 150, w = 960, size = 44, o = 1, children }) => {
  const f = useCurrentFrame();
  const p = Math.min(1, ease(f, 0, 14)) * o;
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 24, padding: '18px 28px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: p }}>
      {children}
    </div>
  );
};

const lab = (f: number, start: number, step = 6) => (i: number) => ease(f, start + i * step, 8);

// ------------------------------------------------------------------ ex1
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = E1;
  return (
    <>
      <Stage>
        <Grid g={g} draw={ease(f, 0, 16)} labV={lab(f, L(1, 0.5))} labH={lab(f, L(1, 0.75))} />
      </Stage>
      <Card>How many rectangles of any size are in this 4 by 2 grid? (Squares count as rectangles.)</Card>
      <Frm x={230} y={700} color={BL} start={L(0, 0.55)} size={50}>4 across</Frm>
      <Frm x={520} y={700} color={VI} start={L(0, 0.75)} size={50}>2 down</Frm>
      <Tag x={900} y={330} start={L(1, 0.1)} color={GR} size={50}>two lines each way</Tag>
      <Eq x={900} y={470} start={L(2, 0.1)} tex={`\\dfrac{5\\times4}{2} = ${tb('10')}`} size={68} />
      <Eq x={1380} y={470} start={L(2, 0.55)} tex={`\\dfrac{3\\times2}{2} = ${tv('3')}`} size={68} />
      <Eq x={900} y={670} start={L(3, 0.2)} tex={`${tb('10')} \\times ${tv('3')} = ${tg('30')}`} size={100} />
      <Chime at={L(3, 0.95)} />
    </>
  );
};

// ------------------------------------------------------------------ ex2 + try2
const CH2 = ['20', '30', '40', '60', '80'];
const Ex2Card: React.FC<{ mark?: number; o?: number }> = ({ mark, o }) => (
  <Card o={o}>
    A 4 by 3 rectangle is divided into 12 unit squares by grid lines. How many rectangles with sides on the grid lines are{' '}
    {mark === undefined ? <b style={{ color: C.red }}>NOT</b> : <Mark on={mark}><b style={{ color: C.red }}>NOT</b></Mark>} squares?
  </Card>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Grid g={E2} draw={ease(f, 0, 16)} />
      </Stage>
      <Ex2Card mark={L(1, 0.5)} />
      <Chips x={900} y={450} items={CH2.map((c, i) => ({ label: c, start: L(2, 0.28 + 0.14 * i) }))} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Grid g={E2} />
    </Stage>
    <Ex2Card mark={0} />
    <Chips x={900} y={450} items={CH2.map((c) => ({ label: c, start: 0 }))} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1400px 700px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={700} tick={TICK} />
    </div>
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = E2;
  const out3 = L(2, 0);
  const rowsOut = L(5, 0);
  const per = 6;
  const sp1 = spotsOf(4, 3, 1);
  const sp2 = spotsOf(4, 3, 2);
  const sp3 = spotsOf(4, 3, 3);
  const i1 = slideIdx(f, L(2, 0.4), per, 12);
  const i2 = slideIdx(f, L(3, 0.35), 12, 6);
  const i3 = slideIdx(f, L(4, 0.1), 14, 2);
  const over = ease(f, L(4, 0.62), 12);
  const overO = over * (1 - ease(f, L(5, 0.3), 10));
  const items: ChipState[] = CH2.map((c, i) => ({
    label: c,
    start: 0,
    right: i === 2 ? L(5, 0.9) : undefined,
    wrong: i === 0 ? L(6, 0.1) : i === 3 ? L(6, 0.35) : i === 4 ? L(6, 0.6) : i === 1 ? L(7, 0.15) : undefined,
  }));
  return (
    <>
      <Stage>
        <Grid g={g} labV={lab(f, L(1, 0.3))} labH={lab(f, L(1, 0.55))} />
        <SlideBox g={g} w={1} spots={sp1} start={L(2, 0.4)} per={per} out={L(3, 0.2)} />
        <SlideBox g={g} w={2} spots={sp2} start={L(3, 0.35)} per={12} out={L(4, 0.05)} />
        <SlideBox g={g} w={3} spots={sp3} start={L(4, 0.1)} per={14} out={L(5, 0.3)} />
        <g opacity={overO}>
          <rect x={X(g, 0)} y={Y(g, 0)} width={4 * g.cell} height={4 * g.cell} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="22 14" />
          <path d="M 350 760 L 410 820 M 410 760 L 350 820" stroke={C.red} strokeWidth={14} strokeLinecap="round" />
        </g>
      </Stage>
      <Chips x={900} y={150} items={items} tagTop={80}
        tags={{
          0: { text: 'the squares', start: L(6, 0.15) },
          3: { text: 'all rectangles', start: L(6, 0.4) },
          4: { text: '60 + 20', start: L(6, 0.65), dy: 56 },
          1: { text: '10 × 3', start: L(7, 0.2), dy: 56 },
        }}
      />
      <Tag x={900} y={330} start={L(0, 0.2)} color={C.violet} size={46} out={L(1, 0.1)}>all rectangles − squares</Tag>
      <Say x={900} y={330} start={L(1, 0.5)} size={48} out={out3} color={BL}>5 lines → 10 pairs</Say>
      <Say x={900} y={400} start={L(1, 0.65)} size={48} out={out3} color={VI}>4 lines → 6 pairs</Say>
      <Eq x={900} y={470} start={L(1, 0.85)} tex={`10 \\times 6 = ${tg('60')}\\ \\text{rectangles}`} size={60} />
      <Eq x={900} y={560} start={L(2, 0.5)} out={rowsOut} tex={`${ta('1\\times1\\text{:}')}\\ ${tb('4')}\\times${tv('3')} = 12`} size={56} />
      <Counter x={1560} y={548} n={f >= rowsOut ? 0 : i1 + 1} size={56} />
      <Eq x={900} y={640} start={L(3, 0.55)} out={rowsOut} tex={`${ta('2\\times2\\text{:}')}\\ ${tb('3')}\\times${tv('2')} = 6`} size={56} />
      <Counter x={1560} y={628} n={f >= rowsOut ? 0 : i2 >= 0 ? i2 + 1 : 0} size={56} />
      <Eq x={900} y={720} start={L(4, 0.3)} out={rowsOut} tex={`${ta('3\\times3\\text{:}')}\\ ${tb('2')}\\times${tv('1')} = 2`} size={56} />
      <Counter x={1560} y={708} n={f >= rowsOut ? 0 : i3 >= 0 ? i3 + 1 : 0} size={56} />
      <Tag x={430} y={745} start={L(4, 0.66)} out={L(5, 0.3)} color={C.red} size={44}>too tall</Tag>
      <Eq x={900} y={570} start={L(5, 0.1)} tex={`12 + 6 + 2 = ${ta('20')}\\ \\text{squares}`} size={64} />
      <Eq x={900} y={670} start={L(5, 0.6)} tex={`60 - 20 = ${tg('40')}`} size={96} />
      <Chime at={L(5, 0.95)} />
      <div style={{ position: 'absolute', left: 900, top: 385, opacity: ease(f, L(7, 0.3), 10) }}>
        <div style={{ fontSize: 46, fontWeight: 800, color: C.muted }}><span style={{ color: C.red }}>3</span> horizontal lines instead of <span style={{ color: C.green }}>4</span></div>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ ex3
const frac = (a: string, b: string) => <Tex tex={`\\dfrac{${a}}{${b}}`} size={50} />;
const CH3: React.ReactNode[] = [frac('4', '49'), frac('1', '6'), frac('13', '63'), frac('11', '45'), frac('91', '225')];

const Ex3Card: React.FC<{ mark?: number; o?: number }> = ({ mark, o }) => (
  <Card o={o} size={42}>
    A 6 by 6 grid of small squares is drawn. One rectangle with sides on the grid lines is picked at random, every such rectangle equally likely. What is the probability that it is{' '}
    {mark === undefined ? <b>a square</b> : <Mark on={mark}>a square</Mark>}?
  </Card>
);
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Grid g={E3} draw={ease(f, 0, 20)} />
      </Stage>
      <Ex3Card mark={L(1, 0.7)} />
      <Chips x={900} y={430} items={CH3.map((c, i) => ({ label: c, start: L(2, 0.22 + 0.14 * i) }))} />
    </>
  );
};
export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Grid g={E3} />
    </Stage>
    <Ex3Card mark={0} />
    <Chips x={900} y={430} items={CH3.map((c) => ({ label: c, start: 0 }))} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1400px 745px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={745} tick={TICK} />
    </div>
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = E3;
  const topRow = spotsOf(6, 6, 1).slice(0, 6);
  const leftCol: [number, number][] = [0, 1, 2, 3, 4, 5].map((r) => [0, r]);
  const iA = slideIdx(f, L(2, 0.55), 10, 6);
  const iB = slideIdx(f, L(2, 0.55) + 70, 10, 5);
  const sizes = [
    { k: 1, v: 36, t: L(2, 0.7) },
    { k: 2, v: 25, t: L(3, 0.25) },
    { k: 3, v: 16, t: L(3, 0.4) },
    { k: 4, v: 9, t: L(3, 0.52) },
    { k: 5, v: 4, t: L(3, 0.64) },
    { k: 6, v: 1, t: L(3, 0.78) },
  ];
  const whole = ease(f, L(3, 0.78), 12) * (1 - ease(f, L(4, 0), 10));
  const tblOut = L(4, 0);
  const items: ChipState[] = CH3.map((c, i) => ({ label: c, start: 0, right: i === 2 ? L(4, 0.93) : undefined }));
    return (
    <>
      <Stage>
        <Grid g={g} labV={lab(f, L(1, 0.15))} labH={lab(f, L(1, 0.15))} />
        <SlideBox g={g} w={1} spots={topRow} start={L(2, 0.55)} per={10} out={L(2, 0.7) + 140} ghostO={1.5} />
        <g opacity={f > L(2, 0.55) + 70 ? 1 : 0}>
          <SlideBox g={g} w={1} spots={leftCol.slice(1)} start={L(2, 0.55) + 70} per={10} out={L(2, 0.7) + 140} ghostO={1.5} />
        </g>
        <Rc g={g} c0={0} r0={0} c1={6} r1={6} color={AM} fill={AM} fo={0.12} w={9} o={whole} />
      </Stage>
      <Chips x={900} y={150} items={items} tagTop={0} />
      <Eq x={900} y={350} start={L(0, 0.3)} out={L(1, 0)} tex={`P = \\dfrac{${ta('\\text{squares}')}}{${tg('\\text{rectangles}')}}`} size={64} />
      <Say x={900} y={320} start={L(1, 0.2)} size={44} color={C.ink} w={960}><span style={{ color: BL }}>7 lines</span> → <span style={{ color: BL }}>21</span> pairs <span style={{ color: C.muted }}>(each way)</span></Say>
      <Eq x={900} y={372} start={L(1, 0.65)} tex={`${tb('21')} \\times ${tv('21')} = ${tg('441')}`} size={56} />
      {sizes.map((s, i) => (
        <Eq key={i} x={900} y={440 + 54 * i} start={s.t} out={tblOut} tex={`${ta(`${s.k}\\times${s.k}\\text{:}`)}\\ ${tb(String(7 - s.k))}\\times${tv(String(7 - s.k))} = ${s.v}`} size={48} />
      ))}
      <Counter x={1640} y={450} n={f >= tblOut ? 0 : iA >= 0 ? iA + 1 : 0} color={BL} size={44} label="across" />
      <Counter x={1640} y={510} n={f >= tblOut ? 0 : f > L(2, 0.55) + 70 && iB >= 0 ? iB + 2 : 0} color={VI} size={44} label="down" />
      <Eq x={900} y={772} start={L(3, 0.88)} out={tblOut} tex={`36 + 25 + 16 + 9 + 4 + 1 = ${ta('91')}`} size={52} />
      <Eq x={900} y={500} start={L(4, 0.3)} out={L(4, 0.6)} tex={`\\dfrac{91}{441} = \\dfrac{7 \\times 13}{7 \\times 63}`} size={68} />
      <Eq x={900} y={500} start={L(4, 0.6)} tex={`\\dfrac{91}{441} = \\dfrac{{\\color{#ef4343}\\cancel{7}} \\times 13}{{\\color{#ef4343}\\cancel{7}} \\times 63} = \\dfrac{13}{63}`} size={68} />
      <Chime at={L(4, 0.97)} />
    </>
  );
};

export const Ex3Wrong: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const items: ChipState[] = CH3.map((c, i) => ({ label: c, start: 0, right: i === 2 ? 0 : undefined, wrong: i === 0 ? L(0, 0.5) : i === 4 ? L(1, 0.5) : i === 3 ? L(2, 0.5) : i === 1 ? L(3, 0.3) : undefined }));
  const rows = [
    { t: `\\text{A: }\\dfrac{36}{441} = \\dfrac{4}{49}`, tag: 'only 1×1 squares' },
    { t: `\\text{E: }\\dfrac{91}{225}`, tag: '6 lines, not 7 → 225' },
    { t: `\\text{D: }\\dfrac{55}{225} = \\dfrac{11}{45}`, tag: 'a 5 by 5 grid' },
    { t: `\\text{B: }\\dfrac{1}{6}`, tag: 'not equally likely' },
  ];
  const mini = ease(f, L(4, 0.2), 12);
  const m = (w: number, n: number, y: number) => (
    <g>
      <rect x={900} y={y} width={6 * 50} height={6} fill="#cfd5e3" />
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={900 + i * 50} y={y - 5} width={w * 50} height={16} rx={8} fill={BL} fillOpacity={n === 1 ? 1 : 0.28} stroke={BL} strokeWidth={2} />
      ))}
    </g>
  );
  return (
    <>
      <Stage>
        <Grid g={E3} />
        <g opacity={mini}>
          {m(1, 6, 440)}
          {m(6, 1, 640)}
        </g>
      </Stage>
      <Chips x={900} y={150} items={items} tagTop={0} />
      {rows.map((r, i) => {
        const cx = i % 2 === 0 ? 900 : 1380;
        const ry = Math.floor(i / 2);
        const out = i < 3 ? L(4, 0) : undefined;
        return (
          <div key={i}>
            <Eq x={cx} y={310 + 250 * ry} start={L(i, 0.45)} out={out} tex={r.t} size={56} />
            <Tag x={cx} y={468 + 250 * ry} start={L(i, 0.62)} out={out} color={C.red} size={46}>{r.tag}</Tag>
          </div>
        );
      })}
      <Say x={900} y={365} start={L(4, 0.4)} size={48} color={BL} w={460}>width 1: ×6</Say>
      <Say x={900} y={565} start={L(4, 0.55)} size={48} color={BL} w={460}>width 6: ×1</Say>
    </>
  );
};
