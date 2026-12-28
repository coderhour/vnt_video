import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { CA, CB, CC, Card, CHIME, Chip, Item, Items, Lbl, Mk, NEVER, QCard, Seq, TICK, TexAt, lineEnd, seq, wf, win } from './parts';

const L = at;

/** Rows of unit cells, `len` per row: the top row purple (b), the rest amber (c). Bottom-left at (x, yb). `oc` = opacity of the amber rows. */
const Rect: React.FC<{ x: number; yb: number; len: number; rows: number; cell: number; o: number; oc?: number; red?: number; gap?: number }> = ({ x, yb, len, rows, cell, o, oc = o, red = 0, gap = 2 }) => {
  if (o <= 0 && oc <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: yb - rows * cell, width: len * cell, height: rows * cell }}>
      {range(rows).map((r) => range(len).map((k) => (
        <div key={`${r}-${k}`} style={{ position: 'absolute', left: k * cell, top: r * cell, width: cell - gap, height: cell - gap, borderRadius: Math.max(2, cell / 8), opacity: r === 0 ? o : oc, background: red > 0 ? C.red : r === 0 ? CB : CC }} />
      )))}
    </div>
  );
};
const Block: React.FC<{ x: number; y: number; cell: number; o: number; color?: string }> = ({ x, y, cell, o, color = CA }) => (
  o > 0 ? <div style={{ position: 'absolute', left: x, top: y, width: cell - 2, height: cell - 2, borderRadius: 6, background: color, opacity: o }} /> : null
);

// ============================================================ sol2-blocks
const LENS = [1, 2, 3, 4, 6, 8, 12, 24];
export const Sol2Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const l3 = L(scene, 3, 0);
  const l4 = L(scene, 4, 0);
  const l5 = L(scene, 5, 0);
  const tRect = wf(scene, 3, 'rectangle');
  const tSingle = wf(scene, 3, 'one block per row');
  const tTwo = wf(scene, 3, 'two or more');
  const tOne = wf(scene, 4, 'only one row');
  const tThree = wf(scene, 4, 'three rows');
  const tG = wf(scene, 5, 'twenty four');
  const line = 1 - ease(f, wf(scene, 2, 'lay out'), 12);
  const rowB = ease(f, wf(scene, 2, 'one row'), 10);
  const rowC = ease(f, wf(scene, 2, 'more rows'), 12);
  const r2 = win(f, 0, tRect);
  const r6 = win(f, tRect, l5);
  const gal = win(f, tG - 6, undefined);
  const galX: number[] = [];
  let gx = 210;
  LENS.forEach((n) => { galX.push(gx); gx += 18 * n + 60; });
  const cx = (i: number) => galX[i] + 9 * LENS[i];
  const good = [wf(scene, 5, 'two'), wf(scene, 5, 'three'), wf(scene, 5, 'four', 0, 0, 1), wf(scene, 5, 'six'), wf(scene, 5, 'eight')];
  const green = (n: number) => { const k = [2, 3, 4, 6, 8].indexOf(n); return k < 0 ? 0 : ease(f, good[k], 8); };
  const bad = (n: number) => (n === 1 || n === 12 || n === 24 ? ease(f, tG + 30, 10) : 0);
  void l3; void l4;
  return (
    <>
      {/* L0-L1: one block, then the line of 25 */}
      <Lbl x={480} y={300} w={400} size={48} color={CA} start={wf(scene, 0, 'one block')} end={L(scene, 1, 0)}>1 block = 4</Lbl>
      {range(24).map((k) => <Block key={k} x={410 + 44 * (k + 1)} y={300} cell={44} color="#c9cdd8" o={ease(f, wf(scene, 1, 'twenty five') + k * 2, 8) * line} />)}
      <Block x={410} y={300} cell={44} o={ease(f, wf(scene, 0, 'one block'), 10) * line} />
      <TexAt x={960} y={420} w={800} size={64} start={wf(scene, 1, 'twenty four')} end={wf(scene, 2, 'lay out')} tex={'25 - 1 = 24'} />
      <Lbl x={960} y={230} w={900} align="center" size={48} color={C.muted} start={wf(scene, 1, 'twenty five')} end={wf(scene, 2, 'lay out')}>100 = 25 blocks</Lbl>
      {/* L2: rows of 2 */}
      <div style={{ opacity: r2 * (f >= l2 ? 1 : 0) }}>
        <Block x={420} y={210} cell={44} o={1} />
        <Lbl x={442} y={262} w={80} align="center" size={48} color={CA} start={0}>a</Lbl>
      </div>
      <div style={{ opacity: f >= l2 ? 1 : 0 }}>
        <Rect x={700} yb={738} len={2} rows={12} cell={44} o={rowB * r2} oc={rowC * r2} />
      </div>
      <Lbl x={820} y={212} w={200} size={48} color={CB} start={wf(scene, 2, 'one row')} end={tRect}>b</Lbl>
      <Lbl x={820} y={400} w={200} size={48} color={CC} start={wf(scene, 2, 'more rows')} end={tRect}>c</Lbl>
      <TexAt x={1100} y={420} w={600} align="left" size={64} start={wf(scene, 2, 'exactly')} end={tRect} tex={'(4,\\, 8,\\, 88)'} />
      {/* L3: rows of 6 */}
      <div style={{ opacity: r6 * (f >= tRect ? 1 : 0) }}>
        <Block x={420} y={210} cell={70} o={1} />
        <Lbl x={420} y={290} w={150} size={48} color={CA} start={0}>a</Lbl>
      </div>
      <div style={{ opacity: f >= tRect ? 1 : 0 }}><Rect x={700} yb={560} len={6} rows={4} cell={70} o={r6} gap={3} /></div>
      <TexAt x={1180} y={330} w={600} align="left" size={64} start={tRect + 14} end={l5} tex={'(4,\\, 24,\\, 72)'} />
      <Chip x={1180} y={440} color={C.green} size={48} start={tTwo} end={l5}>2 or more in a row</Chip>
      <div style={{ opacity: win(f, tSingle, l5) }}>
        <Rect x={1700} yb={790} len={1} rows={24} cell={18} o={1} red={1} gap={2} />
        <Lbl x={1700} y={280} w={300} align="center" size={48} color={C.red} start={tSingle + 4}>b = a ✗</Lbl>
      </div>
      <div style={{ opacity: win(f, tOne, l5) }}>
        <Chip x={1180} y={540} color={C.green} size={48} start={tThree}>3 rows or more</Chip>
        <Rect x={1180} yb={720} len={12} rows={2} cell={18} o={1} red={1} gap={2} />
        <Lbl x={1180} y={730} w={400} size={48} color={C.red} start={tOne + 6}>b = c ✗</Lbl>
        <TexAt x={1365} y={720} w={320} align="left" size={56} color={C.red} start={tOne + 6} tex={'(4,\\, 48,\\, 48)'} />
      </div>
      {/* L5: gallery */}
      {LENS.map((n, i) => {
        const o = ease(f, tG + i * 4, 10) * (f >= tG ? 1 : 0);
        const red = bad(n);
        const g = green(n);
        return (
          <div key={n}>
            <Rect x={galX[i]} yb={730} len={n} rows={24 / n} cell={18} o={o} red={red} gap={2} />
            {g > 0 && <div style={{ position: 'absolute', left: galX[i] - 8, top: 730 - (24 / n) * 18 - 8, width: n * 18 + 12, height: (24 / n) * 18 + 12, border: `5px solid ${C.green}`, borderRadius: 10, opacity: g }} />}
            <div style={{ position: 'absolute', left: cx(i) - 45, top: 778, width: 90, textAlign: 'center', fontSize: 48, fontWeight: 900, color: red > 0 ? C.red : g > 0 ? C.green : CB, opacity: o, textDecoration: red > 0 ? 'line-through' : undefined }}>{n}</div>
          </div>
        );
      })}
      <Lbl x={cx(0)} y={232} w={200} align="center" size={48} color={C.red} start={tG + 30}>b = a</Lbl>
      <Lbl x={cx(6)} y={622} w={200} align="center" size={48} color={C.red} start={tG + 30}>b = c</Lbl>
      <Lbl x={cx(7)} y={640} w={200} align="center" size={48} color={C.red} start={tG + 30}>c = 0</Lbl>
      <Lbl x={960} y={150} w={1500} align="center" size={48} color={C.muted} start={tG} end={wf(scene, 5, 'same five')}>every way to cut 24 blocks into equal rows</Lbl>
      <Lbl x={1300} y={440} w={600} align="center" size={64} color={C.green} start={wf(scene, 5, 'same five')}>5 rectangles</Lbl>
      <Mk x={1640} y={442} ok start={wf(scene, 5, 'five')} />
      <div style={{ display: 'none' }}>{gal}{l4}</div>
    </>
  );
};

// ============================================================ sol2-all
const AS = [1, 2, 4, 5, 10, 20, 25, 50];
const BL = [99, 49, 24, 19, 9, 4, 3, 1];
const Cell: React.FC<{ i: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ i, y, start, color, children }) => (
  <Lbl x={480 + 170 * i} y={y} w={170} align="center" size={56} color={color} start={start}>{children}</Lbl>
);
export const Sol2All: SceneComponent = ({ scene }) => {
  const sT = [wf(scene, 0, 'every start'), 0, 0, 0, 0, 0, 0, wf(scene, 0, 'eight starts')];
  for (let i = 1; i < 7; i++) sT[i] = Math.round(sT[0] + ((sT[7] - sT[0]) * i) / 7);
  const bT = seq(scene, 1, 'ninety nine forty nine twenty four nineteen nine four three one');
  const bIdx = [0, 2, 4, 6, 7, 8, 9, 10];
  const rect = [wf(scene, 2, 'four'), wf(scene, 2, 'makes one', 1), wf(scene, 2, 'five'), 0, wf(scene, 2, 'makes one', 1, 0, 1)];
  const rv = ['4', '1', '5', '', '1'];
  const zeroT = [wf(scene, 3, 'nineteen'), wf(scene, 3, 'four'), wf(scene, 3, 'three'), wf(scene, 3, 'one')];
  return (
    <>
      <Lbl x={100} y={176} w={330} size={48} color={C.muted} start={sT[0]}>start a</Lbl>
      {AS.map((a, i) => <Cell key={a} i={i} y={170} start={sT[i]} color={CA}>{a}</Cell>)}
      <Lbl x={1300} y={106} w={600} size={48} color={C.muted} start={wf(scene, 0, 'one hundred')}>a = 100: no blocks left</Lbl>
      <Lbl x={100} y={306} w={330} size={48} color={C.muted} start={wf(scene, 1, 'blocks left')}>blocks left</Lbl>
      {BL.map((v, i) => <Cell key={i} i={i} y={300} start={bT[bIdx[i]]} color={C.ink}>{v}</Cell>)}
      <TexAt x={480} y={372} w={600} align="left" size={56} start={wf(scene, 1, 'blocks left')} tex={'100 \\div a - 1'} color={C.muted} />
      <Lbl x={100} y={456} w={330} size={48} color={C.muted} start={wf(scene, 2, 'rectangles')}>rectangles</Lbl>
      {rv.map((v, i) => (v ? <Cell key={i} i={i} y={450} start={rect[i]} color={CB}>{v}</Cell> : null))}
      <TexAt x={120} y={580} w={900} align="left" size={56} end={L(scene, 3, 0)} start={wf(scene, 2, 'ninety nine makes')} tex={'99:\\; \\text{rows of } 3,\\,9,\\,11,\\,33'} color={C.muted} />
      <TexAt x={120} y={655} w={900} align="left" size={56} end={L(scene, 3, 0)} start={wf(scene, 2, 'forty nine makes')} tex={'49:\\; \\text{rows of } 7'} color={C.muted} />
      <TexAt x={120} y={730} w={900} align="left" size={56} end={L(scene, 3, 0)} start={wf(scene, 2, 'and nine makes')} tex={'9:\\; \\text{rows of } 3'} color={C.muted} />
      {[3, 5, 6, 7].map((c, k) => <Cell key={c} i={c} y={450} start={zeroT[k]} color={C.red}>0</Cell>)}
      <div style={{ position: 'absolute', left: 1345, top: 600, display: 'grid', gridTemplateColumns: '44px 44px', gap: 4, opacity: win(useCurrentFrame(), zeroT[1] + 10) }}>
        {range(4).map((k) => <div key={k} style={{ width: 44, height: 44, borderRadius: 8, background: k < 2 ? CB : CC }} />)}
      </div>
      <Lbl x={1250} y={705} w={500} size={48} color={C.red} start={zeroT[1] + 14}>only 2 rows ✗</Lbl>
      <Lbl x={100} y={530} w={1100} size={48} color={C.red} start={zeroT[2]}>19, 3 and 1: only 1 row or 1 per row ✗</Lbl>
      <TexAt x={120} y={620} w={600} align="left" size={56} start={wf(scene, 3, 'four plus')} tex={'4 + 1 + 5 + 1 = 11'} />
      <Mk x={700} y={628} ok start={wf(scene, 3, 'eleven')} size={48} />
      <Card x={120} y={730} w={1000} start={wf(scene, 4, 'when the total')} border={C.primary} size={48}>Pick this when the total is big.</Card>
    </>
  );
};

// ============================================================ traps
const TrapHead: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end }) => (
  <Chip x={110} y={150} color={C.red} size={52} solid start={start} end={end}>{letter} · {val}</Chip>
);
const Panel: React.FC<{ s: number; e?: number; children: React.ReactNode }> = ({ s, e, children }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};
/** A triple, optionally struck through in red with a tag. */
const Triple: React.FC<{ y: number; tex: string; start: number; strike?: number; tag?: string; grey?: boolean; sw?: number }> = ({ y, tex, start, strike, tag, grey, sw = 0 }) => {
  const f = useCurrentFrame();
  const s = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <>
      <TexAt x={120} y={y} w={460} align="left" size={64} start={start} tex={tex} color={s > 0 ? C.red : grey ? C.muted : C.ink} />
      {s > 0 && <div style={{ position: 'absolute', left: 110, top: y + 40, width: sw * s, height: 6, borderRadius: 3, background: C.red }} />}
      {tag && <Lbl x={620} y={y + 6} w={400} size={48} color={C.red} start={strike ?? start}>{tag}</Lbl>}
    </>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      {/* E */}
      <Panel s={l(0)} e={l(1)}>
        <TrapHead letter="E" val="13" start={l(0)} />
        <TexAt x={120} y={270} w={1200} align="left" size={72} start={wf(scene, 0, 'two triples')} tex={'11 + 2 = 13'} />
        <Triple y={400} tex={'(4,\\, 48,\\, 48)'} start={wf(scene, 0, 'repeat the last')} sw={365} strike={wf(scene, 0, 'repeat the last', 0, 24)} tag="b = c ✗" />
        <Triple y={520} tex={'(20,\\, 40,\\, 40)'} start={wf(scene, 0, 'twenty')} sw={405} strike={wf(scene, 0, 'forty forty', 1, 4)} tag="b = c ✗" />
      </Panel>
      {/* C */}
      <Panel s={l(1)} e={l(2)}>
        <TrapHead letter="C" val="10" start={l(1)} />
        <TexAt x={120} y={270} w={1200} align="left" size={72} start={wf(scene, 1, 'miss')} tex={'11 - 1 = 10'} />
        <div style={{ position: 'absolute', left: 110, top: 385, width: 440, height: 125, boxSizing: 'border-box', border: `6px dashed ${C.red}`, borderRadius: 18, opacity: ease(f, wf(scene, 1, 'ten', 0, 0, 1), 10) }} />
        <TexAt x={135} y={402} w={440} align="left" size={64} start={wf(scene, 1, 'ten', 0, 0, 1)} tex={'(10,\\, 30,\\, 60)'} />
        <Lbl x={120} y={540} w={900} size={48} color={C.red} start={wf(scene, 1, 'sixty')}>the one that gets missed</Lbl>
      </Panel>
      {/* B */}
      <Panel s={l(2)} e={l(3)}>
        <TrapHead letter="B" val="9" start={l(2)} />
        <TexAt x={120} y={270} w={1000} align="left" size={72} start={wf(scene, 2, 'four plus')} tex={'4 + 5 = 9'} />
        <Chip x={120} y={400} color={CA} size={48} start={wf(scene, 2, 'two biggest')}>a = 1: 4</Chip>
        <Chip x={470} y={400} color={CA} size={48} start={wf(scene, 2, 'four plus', 1)}>a = 4: 5</Chip>
        <Triple y={540} tex={'(2,\\, 14,\\, 84)'} start={wf(scene, 2, 'biggest')} grey />
        <Triple y={650} tex={'(10,\\, 30,\\, 60)'} start={wf(scene, 2, 'biggest', 0, 8)} grey />
        <Lbl x={620} y={546} w={600} size={48} color={C.muted} start={wf(scene, 2, 'groups')}>left out</Lbl>
        <Lbl x={620} y={656} w={600} size={48} color={C.muted} start={wf(scene, 2, 'groups', 0, 8)}>left out</Lbl>
      </Panel>
      {/* A */}
      <Panel s={l(3)}>
        <TrapHead letter="A" val="7" start={l(3)} />
        <TexAt x={120} y={270} w={1000} align="left" size={72} start={wf(scene, 3, 'drops four')} tex={'11 - 4 = 7'} />
        <div style={{ position: 'absolute', left: 125, top: 430, width: 530, height: 110, boxSizing: 'border-box', border: `6px dashed ${C.red}`, borderRadius: 18, opacity: ease(f, wf(scene, 3, 'forget'), 10) }} />
        <Chip x={680} y={448} color={CA} size={48} start={wf(scene, 3, 'forget')}>the b values for a = 1</Chip>
        <Items x={150} y={448} pitch={125} size={46} items={['3', '9', '11', '33'].map((v, i): Item => ({ v, t: wf(scene, 3, 'forget', 0, 8 + 6 * i) }))} />
        <Lbl x={120} y={570} w={1000} size={48} color={C.red} start={wf(scene, 3, 'drops four')}>four triples left out</Lbl>
      </Panel>
    </>
  );
};

// ============================================================ variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <QCard x={110} y={190} w={1700} total={52} t={[wf(scene, 0, 'how many'), NEVER, NEVER, wf(scene, 0, 'fifty two'), NEVER, NEVER]} />
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1300} size={48} total={52} t={[NEVER, NEVER, NEVER, NEVER, NEVER, NEVER]} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-answer
type VRow = { li: number; items: { v: string; t: string; nth?: number; bad?: 'now' | 'repeat' }[] };
const VR: VRow[] = [
  { li: 0, items: [{ v: '1', t: 'the middle', bad: 'now' }, { v: '3', t: 'three' }, { v: '17', t: 'seventeen' }, { v: '51', t: 'the middle', bad: 'now' }] },
  { li: 1, items: [{ v: '2', t: 'the middle', bad: 'now' }, { v: '10', t: 'ten' }, { v: '50', t: 'the middle', bad: 'now' }] },
  { li: 2, items: [{ v: '4', t: 'forty eight', bad: 'now' }, { v: '8', t: 'eight', nth: 1 }, { v: '12', t: 'twelve' }, { v: '16', t: 'sixteen' }, { v: '24', t: 'twenty four', bad: 'repeat' }, { v: '48', t: 'forty eight', bad: 'now' }] },
];
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const rowA = [wf(scene, 0, 'one'), wf(scene, 1, 'two'), wf(scene, 2, 'four'), wf(scene, 3, 'thirteen'), wf(scene, 3, 'twenty six'), wf(scene, 3, 'fifty two', 0, 0, 0)];
  const leftT = [wf(scene, 0, 'fifty one'), wf(scene, 1, 'fifty'), wf(scene, 2, 'forty eight'), wf(scene, 3, 'thirteen', 0, 8), wf(scene, 3, 'twenty six', 0, 8), wf(scene, 3, 'fifty two', 0, 8)];
  const cntT = [wf(scene, 0, 'two triples'), wf(scene, 1, 'one triple'), wf(scene, 2, 'three triples'), wf(scene, 3, 'none'), wf(scene, 3, 'none', 0, 6), wf(scene, 3, 'none', 0, 12)];
  const lefts = [51, 50, 48, 39, 26, 0];
  const cnts = [2, 1, 3, 0, 0, 0];
  const as = [1, 2, 4, 13, 26, 52];
  const rest: { v: string; t: string; strike: boolean }[][] = [[], [], [], [{ v: '13', t: 'thirteen', strike: true }, { v: '39', t: 'thirteen', strike: true }], [{ v: '26', t: 'twenty six', strike: true }], []];
  const sh = wf(scene, 3, 'is');
  const six = wf(scene, 4, 'six');
  const mk = lineEnd(scene, 4);
  const [t2, t1, t3] = [wf(scene, 3, 'so two'), wf(scene, 3, 'plus one'), wf(scene, 3, 'plus three')];
  return (
    <>
      <Lbl x={65} y={122} w={1400} size={48} color={CA} start={2}>a ∣ 52, so a = 1, 2, 4, 13, 26 or 52</Lbl>
      {['start a', 'left', 'b values', 'count'].map((h, i) => (
        <Lbl key={h} x={[140, 380, 640, 1500][i]} y={186} w={[200, 200, 400, 200][i]} align={i === 2 ? 'left' : 'center'} size={48} color={C.violet} start={2}>{h}</Lbl>
      ))}
      {as.map((a, i) => {
        const y = 250 + 76 * i;
        const r = VR[i];
        const items: Item[] = r
          ? r.items.map((q): Item => {
              const t = wf(scene, r.li, q.t, 0, 0, q.nth ?? 0);
              const bad = q.bad === 'repeat' ? wf(scene, r.li, 'repeat') : q.bad ? t + 10 : undefined;
              return { v: q.v, t, strike: bad, green: q.bad ? undefined : t + 6 };
            })
          : rest[i].map((q): Item => ({ v: q.v, t: wf(scene, 3, q.t), strike: wf(scene, 3, q.t) + 12 }));
        return (
          <div key={a}>
            <Lbl x={140} y={y + 6} w={200} align="center" size={52} color={CA} start={rowA[i]}>{a}</Lbl>
            <Lbl x={380} y={y + 6} w={200} align="center" size={52} color={C.ink} start={leftT[i]}>{lefts[i]}</Lbl>
            <Items x={640} y={y} pitch={112} size={46} items={items} />
            <Lbl x={1500} y={y + 4} w={200} align="center" size={56} color={cnts[i] ? C.green : C.red} start={cntT[i]}>{cnts[i]}</Lbl>
          </div>
        );
      })}
      <Lbl x={1130} y={484} w={200} size={48} color={C.red} start={wf(scene, 2, 'repeat')}>b = c</Lbl>
      <Seq x={140} y={730} size={64} parts={[['2', t2], ['+\\,1', t1 + 4], ['+\\,3', t3 + 4], ['=', sh]]} />
      <Lbl x={540} y={725} w={160} size={72} color={C.violet} start={sh} end={six}>?</Lbl>
      <Lbl x={540} y={725} w={200} size={72} color={C.green} start={six}>6</Lbl>
      <Answer x={1700} y={780} value="6" start={mk} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 190, top: 220, display: 'flex', alignItems: 'center', gap: 40 }}>
      {[['a', CA], ['b', CB], ['c', CC]].map(([t, col], i) => (
        <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          {i > 0 && <span style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>→</span>}
          <div style={{ width: 150, height: 150, borderRadius: 28, background: '#fff', border: `8px solid ${col}`, color: col, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
        </div>
      ))}
    </div>
    <TexAt x={190} y={430} w={1300} align="left" size={64} start={wf(scene, 0, 'first number')} tex={'a \\mid \\text{total}'} />
    <TexAt x={190} y={530} w={1500} align="left" size={64} start={wf(scene, 1, 'multiple')} tex={'a \\mid b'} />
    <TexAt x={190} y={630} w={1500} align="left" size={64} start={wf(scene, 1, 'divides')} tex={'b \\mid (\\text{total} - a)'} />
    <TexAt x={190} y={730} w={1500} align="left" size={64} start={wf(scene, 1, 'must grow')} color={C.green} tex={'a < b < c'} />
    <SignOff start={L(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);
void NEVER;
