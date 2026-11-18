import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Chime, Chips, Eq, F, FormulaCard, GRN, K_LEVEL, Mk, Say, Slot, Tag, Terms, TICK, Tile, VIO, WordRow, mk, tA, tB, tG, tN, tR, type Kind } from './parts';

const LEVEL = mk('LEVEL', K_LEVEL);

// ---------- Example 1 ----------
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <WordRow x={960 - 295} y={260} s={110} gap={10} letters={LEVEL} />
      <div style={{ position: 'absolute', left: 960 + 320, top: 260, width: 100, height: 110, borderRadius: 999, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: C.muted, opacity: F(f, at(scene, 0, 0.6), 10) }}>?</div>
      <Say x={960} y={450} w={1400} align="center" size={72} weight={900} start={at(scene, 0, 0.45)}>How many arrangements?</Say>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const RX = 900;
  const glow = (k: Kind) => {
    const n = F(f, at(scene, 1, 0.12), 10) * (1 - F(f, at(scene, 1, 0.34), 8));
    const a = F(f, at(scene, 1, 0.38), 10);
    const b = F(f, at(scene, 1, 0.55), 10);
    return k === 'a' ? Math.max(n, a) : k === 'b' ? Math.max(n, b) : n;
  };
  const gc = (k: Kind) => (f >= at(scene, 1, 0.34) ? (k === 'a' ? AMB : k === 'b' ? VIO : '#64748b') : BLU);
  return (
    <>
      {LEVEL.map((l, i) => (
        <Tile key={i} x={140 + i * 120} y={190} s={110} ch={l.ch} k={l.k} glow={f >= at(scene, 1, 0.34) && l.k === 'x' ? F(f, at(scene, 1, 0.72), 10) : glow(l.k)} glowColor={gc(l.k)} />
      ))}
      <Tag x={RX} y={140} start={at(scene, 0, 0.3)} color={C.ink} size={44}>all the letters ✓</Tag>
      <Tag x={RX} y={225} start={at(scene, 0, 0.5)} color={C.ink} size={44}>some repeat ✓</Tag>
      <FormulaCard x={1330} y={115} size={80} start={at(scene, 0, 0.72)} step={10} />
      <Tag x={RX} y={345} start={at(scene, 1, 0.14)} color={BLU} size={46}>n = 5</Tag>
      <Tag x={RX + 200} y={345} start={at(scene, 1, 0.4)} color={AMB} size={46}>a = 2</Tag>
      <Tag x={RX + 400} y={345} start={at(scene, 1, 0.57)} color={VIO} size={46}>b = 2</Tag>
      <Tag x={RX + 600} y={345} start={at(scene, 1, 0.74)} color="#64748b" size={46}>V: once</Tag>
      <Terms x={RX} y={470} size={68} gap={70} items={[
        { tex: `${tN('5!')} = ${tN('120')}`, start: at(scene, 2, 0.1) },
        { tex: `${tA('2!')} \\times ${tB('2!')} = 4`, start: at(scene, 2, 0.52) },
      ]} />
      <Terms x={RX} y={575} size={92} items={[
        { tex: `\\dfrac{${tN('120')}}{4}`, start: at(scene, 3, 0.04) },
        { tex: `= ${tG('30')}`, start: at(scene, 3, 0.5) },
      ]} />
      <Chime at={at(scene, 3, 0.9)} />
      {/* trap: forgetting the repeats counts every word 4 times */}
      <Terms x={140} y={350} size={100} items={[{ tex: tR('120'), start: at(scene, 4, 0.3) }]} />
      <Mk x={390} y={385} ok={false} start={at(scene, 4, 0.42)} s={60} />
      <Tag x={140} y={490} start={at(scene, 4, 0.62)} color={C.red} size={44}>counts every word 4 times</Tag>
      {[[1, 2, 1, 2], [2, 1, 1, 2], [1, 2, 2, 1], [2, 1, 2, 1]].map(([l1, l2, e1, e2], i) => {
        const tg = [l1, e1, undefined, e2, l2];
        return (
          <div key={i} style={{ opacity: 0.55 * F(f, at(scene, 4, 0.74 + i * 0.06), 10) }}>
            <WordRow x={140 + (i % 2) * 380} y={590 + Math.floor(i / 2) * 84} s={60} gap={6} letters={LEVEL.map((l, n) => ({ ...l, tag: tg[n] }))} />
          </div>
        );
      })}
    </>
  );
};

// ---------- Example 2 ----------
const QText: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: 140, top: 140, width: 1640, fontSize: 56, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      How many <span style={{ color: GRN }}>four-digit numbers</span> have digits whose product is <span style={{ color: VIO }}>24</span>?
    </div>
  );
};
const Slots: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <Slot key={i} x={140 + i * 124} y={390} s={110} o={o} />
      ))}
      <div style={{ position: 'absolute', left: 700, top: 410, opacity: o, fontSize: 64, fontWeight: 900, color: C.ink, background: C.card, borderRadius: 999, padding: '4px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>
        product = <span style={{ color: VIO }}>24</span>
      </div>
    </>
  );
};
const CH2 = ['52', '60', '64', '72', '76'];

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <QText start={at(scene, 0, 0.0)} />
    <Slots start={at(scene, 0, 0.4)} />
    <Chips x={140} y={620} items={CH2.map((c, i) => ({ label: c, start: at(scene, 1, [0.14, 0.3, 0.45, 0.6, 0.78][i]) }))} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QText start={-30} />
    <Slots start={-30} />
    <Chips x={140} y={620} items={CH2.map((c) => ({ label: c, start: -30 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const RY = [190, 296, 400, 520, 624, 744];
const TS = 64;
const TX0 = 380;
type Row = { y: number; digits: string[] };
const ROWS: Row[] = [
  { y: RY[0], digits: ['1', '1', '1', '24'] },
  { y: RY[1], digits: ['1', '1', '3', '8'] },
  { y: RY[2], digits: ['1', '1', '4', '6'] },
  { y: RY[3], digits: ['1', '2', '2', '6'] },
  { y: RY[4], digits: ['1', '2', '3', '4'] },
  { y: RY[5], digits: ['2', '2', '2', '3'] },
];
const dk = (d: string, row: number): Kind => {
  if (row === 0) return d === '1' ? 'a' : 'x';
  if (row <= 2) return d === '1' ? 'a' : 'x';
  if (row === 3) return d === '2' ? 'a' : 'x';
  if (row === 4) return 'x';
  return d === '2' ? 'a' : 'x';
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tileAt = [
    [at(scene, 2, 0.12), at(scene, 2, 0.22), at(scene, 2, 0.32), at(scene, 2, 0.58)],
    [at(scene, 3, 0.4), at(scene, 3, 0.45), at(scene, 3, 0.5), at(scene, 3, 0.55)],
    [at(scene, 3, 0.72), at(scene, 3, 0.77), at(scene, 3, 0.82), at(scene, 3, 0.87)],
    [at(scene, 4, 0.5), at(scene, 4, 0.57), at(scene, 4, 0.64), at(scene, 4, 0.71)],
    [at(scene, 4, 0.78), at(scene, 4, 0.82), at(scene, 4, 0.86), at(scene, 4, 0.9)],
    [at(scene, 5, 0.2), at(scene, 5, 0.3), at(scene, 5, 0.4), at(scene, 5, 0.5)],
  ];
  const labels: [string, number, number][] = [['three 1s', 0, at(scene, 2, 0.05)], ['two 1s', 1, at(scene, 3, 0.05)], ['one 1', 3, at(scene, 4, 0.05)], ['no 1s', 5, at(scene, 5, 0.05)]];
  // dimmed rows while the wrong choices are explained
  const dim2223 = F(f, at(scene, 10, 0.12), 8) * (1 - F(f, at(scene, 10, 0.5), 8));
  const dim12 = F(f, at(scene, 10, 0.55), 8) * (1 - F(f, at(scene, 11, 0.0), 8));
  const rowDim = (r: number) => (r === 5 ? dim2223 : r === 1 ? dim12 : 0);
  const cnt = (r: number, tex: string, start: number, extra?: { out?: number }) => (
    <div key={`c${r}-${start}`} style={{ position: 'absolute', left: 740, top: RY[r], height: TS, display: 'flex', alignItems: 'center', opacity: F(f, start, 10) * (extra?.out === undefined ? 1 : 1 - F(f, extra.out, 8)) }}>
      <Tex tex={tex} size={50} />
    </div>
  );
  const bad12 = F(f, at(scene, 11, 0.3), 10) * (1 - F(f, at(scene, 12, 0.0), 8));
  const gate = at(scene, 9, 0);
  const ghost = F(f, at(scene, 12, 0.55), 10);
  return (
    <>
      <Tag x={1100} y={135} start={at(scene, 0, 0.35)} color={C.ink} size={44}>find the digits, then arrange</Tag>
      <Eq x={1100} y={225} size={60} start={at(scene, 1, 0.1)} tex={`24 = ${tA('2')} \\times ${tA('2')} \\times ${tA('2')} \\times 3`} />
      <Tag x={1100} y={335} start={at(scene, 1, 0.6)} color={C.red} size={44}>0 ✗ product 0</Tag>
      {labels.map(([t, r, s]) => (
        <Say key={t} x={100} y={RY[r] + 6} w={270} size={46} weight={800} color={C.muted} start={s}>{t}</Say>
      ))}
      {ROWS.map((row, r) => (
        <div key={r} style={{ opacity: 1 - 0.7 * rowDim(r) }}>
          {row.digits.map((d, i) => (
            <Tile key={i} x={TX0 + i * 76} y={row.y} s={TS} ch={d} k={dk(d, r)} bad={r === 0 && i === 3} o={F(f, tileAt[r][i], 8)} sc={0.8 + 0.2 * F(f, tileAt[r][i], 8)} />
          ))}
        </div>
      ))}
      <Say x={740} y={RY[0] + 8} w={320} size={42} color={C.red} start={at(scene, 2, 0.64)}>not a digit ✗</Say>
      <Tag x={1500} y={335} start={at(scene, 5, 0.68)} color={BLU} size={44}>5 sets</Tag>
      {cnt(1, `\\dfrac{${tN('4')}!}{${tA('2')}!} = ${tG('12')}`, at(scene, 6, 0.3))}
      {cnt(2, tG('12'), at(scene, 7, 0.55))}
      {cnt(3, tG('12'), at(scene, 7, 0.82))}
      {cnt(4, `${tN('4!')} = ${tG('24')}`, at(scene, 8, 0.2))}
      {cnt(5, `\\dfrac{${tN('4')}!}{3!} = ${tG('4')}`, at(scene, 8, 0.62), { out: at(scene, 11, 0.28) })}
      <div style={{ position: 'absolute', left: 740, top: RY[5], height: TS, display: 'flex', alignItems: 'center', opacity: bad12 }}>
        <Tex tex={`${tR('\\dfrac{4!}{2!} = 12')}`} size={50} />
        <div style={{ marginLeft: 20, position: 'relative', width: 46, height: 46 }}>
          <Mk x={0} y={0} ok={false} start={at(scene, 11, 0.4)} s={46} />
        </div>
      </div>
      <Terms x={1100} y={415} size={64} items={[{ tex: `${tG('12')} \\times 3 = 36`, start: at(scene, 9, 0.12) }]} />
      <Terms x={1100} y={520} size={70} items={[
        { tex: `36 + 24 + 4`, start: at(scene, 9, 0.38) },
        { tex: `= ${tG('64')}`, start: at(scene, 9, 0.8) },
      ]} />
      <Chime at={at(scene, 9, 0.93)} />
      <Chips x={980} y={715} items={CH2.map((c, i) => ({ label: c, start: gate - 6 + i * 3, right: i === 2 ? at(scene, 9, 0.82) : undefined, dim: i === 2 ? undefined : i === 1 ? at(scene, 10, 0.12) : i === 0 ? at(scene, 10, 0.55) : i === 3 ? at(scene, 11, 0.3) : at(scene, 12, 0.1) }))}
        tags={{
          0: { text: '64 − 12', start: at(scene, 10, 0.62) },
          1: { text: '64 − 4', start: at(scene, 10, 0.2) },
          3: { text: '36 + 24 + 12', start: at(scene, 11, 0.5), color: C.red, out: at(scene, 12, 0.0) },
        }} />
      <Say x={1420} y={632} w={420} size={40} color={C.red} start={at(scene, 12, 0.6)}>12 isn't a digit ✗</Say>
      <div style={{ position: 'absolute', left: 1100, top: 620, opacity: ghost, display: 'flex', gap: 8 }}>
        {['1', '1', '2', '12'].map((d, i) => (
          <Tile key={i} x={i * 76} y={0} s={TS} ch={d} k={i < 2 ? 'a' : 'x'} bad={i === 3} o={0.9} />
        ))}
      </div>
    </>
  );
};

void [FormulaCard, tB];
