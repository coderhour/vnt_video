import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bar, CA, CB, CC, Card, CHIME, Chip, Lbl, Mk, NEVER, Pieces, QCard, StrikeTex, TICK, TexAt, lineEnd, sq, wf, win } from './parts';

const L = at;

/** A rectangle of unit cells: `len` cells per row, `rows` rows, top row purple (b), the rest amber (c; opacity `ao`). `red` / `green` recolour every cell. Bottom-left at (x, yb). */
const Rect: React.FC<{ x: number; yb: number; len: number; rows: number; cell: number; o: number; ao?: number; red?: number; green?: number; gap?: number }> = ({ x, yb, len, rows, cell, o, ao = 1, red = 0, green = 0, gap = 2 }) => {
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: yb - rows * cell, width: len * cell, height: rows * cell, opacity: o }}>
      {range(rows).map((r) => range(len).map((k) => (
        <div key={`${r}-${k}`} style={{ position: 'absolute', left: k * cell, top: r * cell, width: cell - gap, height: cell - gap, borderRadius: Math.max(2, cell / 8), opacity: r === 0 ? 1 : ao, background: red > 0 ? C.red : green > 0 ? C.green : r === 0 ? CB : CC }} />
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
  const line = 1 - ease(f, l2 + 6, 12);
  const oneRow = wf(scene, 2, 'one row');
  const moreRows = wf(scene, 2, 'more rows');
  const swap = wf(scene, 3, 'two');
  const r2 = win(f, l2 + 4, swap);
  const r12 = win(f, swap + 4, l4);
  const galX: number[] = [];
  let gx = 210;
  LENS.forEach((n) => { galX.push(gx); gx += 18 * n + 60; });
  const cx = (i: number) => galX[i] + 9 * LENS[i];
  const tooFew = wf(scene, 4, 'three');
  const tooShort = wf(scene, 4, 'blocks');
  const green = [wf(scene, 5, 'two'), wf(scene, 5, 'three'), wf(scene, 5, 'four'), wf(scene, 5, 'six'), wf(scene, 5, 'eight')];
  const gIdx = [1, 2, 3, 4, 5];
  const five = wf(scene, 5, 'five');
  return (
    <>
      {/* L0-L1: one block, then the line of 25 */}
      <Lbl x={410} y={375} w={500} size={48} color={CA} start={wf(scene, 0, 'every four')} end={L(scene, 1, 0)}>1 block = 4</Lbl>
      {range(24).map((k) => <Block key={k} x={410 + 44 * (k + 1)} y={300} cell={44} color="#c9cdd8" o={ease(f, wf(scene, 1, 'twenty five') + k * 2, 8) * line} />)}
      <Block x={410} y={300} cell={44} o={ease(f, wf(scene, 0, 'blocks'), 10) * line} />
      <TexAt x={960} y={440} w={800} size={64} start={wf(scene, 1, 'twenty four')} end={l2} tex={'25 - 1 = 24'} />
      <Lbl x={960} y={200} w={900} align="center" size={48} color={C.muted} start={wf(scene, 1, 'hundred')} end={l2}>100 = 25 blocks</Lbl>
      {/* L2: rows of 2 */}
      <div style={{ opacity: r2 }}>
        <Block x={420} y={210} cell={44} o={1} />
        <Lbl x={442} y={262} w={80} align="center" size={48} color={CA} start={0}>a</Lbl>
      </div>
      <Rect x={700} yb={738} len={2} rows={12} cell={44} o={r2 * ease(f, oneRow - 6, 8)} ao={ease(f, moreRows - 4, 10)} />
      <Lbl x={820} y={212} w={200} size={48} color={CB} start={oneRow} end={swap}>b</Lbl>
      <Lbl x={820} y={400} w={200} size={48} color={CC} start={moreRows} end={swap}>c</Lbl>
      <TexAt x={1100} y={420} w={600} align="left" size={64} start={wf(scene, 2, 'exactly')} end={swap} tex={'(4,\\, 8,\\, 88)'} />
      {/* L3: rows of 12 */}
      <div style={{ opacity: r12 }}>
        <Block x={420} y={330} cell={70} o={1} />
        <Lbl x={455} y={410} w={80} align="center" size={48} color={CA} start={0}>a</Lbl>
      </div>
      <Rect x={700} yb={470} len={12} rows={2} cell={70} o={r12} gap={3} />
      <Lbl x={1565} y={335} w={100} size={48} color={CB} start={swap + 4} end={l4}>b</Lbl>
      <Lbl x={1565} y={405} w={100} size={48} color={CC} start={swap + 4} end={l4}>c</Lbl>
      <TexAt x={700} y={520} w={600} align="left" size={64} start={wf(scene, 3, 'equal')} end={l4} color={C.red} tex={'b = c = 48'} />
      {/* L4: gallery */}
      {LENS.map((n, i) => {
        const isRed = n === 12 || n === 24 ? ease(f, tooFew, 10) : n === 1 ? ease(f, tooShort, 10) : 0;
        const gi = gIdx.indexOf(i);
        const gr = gi >= 0 ? ease(f, green[gi], 10) : 0;
        const show = ease(f, l4 + 6 + i * 5, 10) * (f >= l4 ? 1 : 0);
        return (
          <div key={n}>
            <Rect x={galX[i]} yb={730} len={n} rows={24 / n} cell={18} o={show} red={isRed} green={gr} gap={2} />
            <div style={{ position: 'absolute', left: cx(i) - 40, top: 740, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 900, color: isRed > 0 ? C.red : gr > 0 ? C.green : CB, opacity: show }}>{n}</div>
          </div>
        );
      })}
      <Lbl x={960} y={150} w={1500} align="center" size={48} color={C.muted} start={l4 + 8} end={wf(scene, 5, 'rows')}>every way to cut 24 blocks into equal rows</Lbl>
      <Chip x={1180} y={560} color={C.red} size={48} start={tooFew + 6}>too few rows</Chip>
      <Chip x={260} y={390} color={C.red} size={48} start={tooShort + 6}>b = a</Chip>
      <Lbl x={820} y={165} w={200} size={96} color={C.green} start={five}>5</Lbl>
      <Mk x={900} y={175} ok start={five + 10} />
    </>
  );
};

// ============================================================ sol2-all
const AS = [1, 2, 4, 5, 10, 20, 25, 50];
const BL = [99, 49, 24, 19, 9, 4, 3, 1];
const ColRow: React.FC<{ y: number; label: string; vals: (number | string)[]; ts: number[]; color: string }> = ({ y, label, vals, ts, color }) => (
  <>
    <Lbl x={100} y={y + 6} w={330} size={48} color={C.muted} start={ts[0]}>{label}</Lbl>
    {vals.map((v, i) => (
      <Lbl key={i} x={480 + 170 * i} y={y} w={170} align="center" size={56} color={color} start={ts[i]}>{v}</Lbl>
    ))}
  </>
);
export const Sol2All: SceneComponent = ({ scene }) => {
  const l5 = L(scene, 5, 0);
  const a0 = wf(scene, 0, 'every');
  const a1 = wf(scene, 0, 'one');
  const tA = AS.map((_, i) => a0 + Math.round(((a1 - a0) * i) / 7));
  const tB = [wf(scene, 1, 'ninety nine'), wf(scene, 1, 'forty nine'), wf(scene, 1, 'twenty four'), ...sq(scene, 1, 'nineteen nine four three one')];
  const w = sq(scene, 2, 'three nine eleven thirty');
  const one1 = wf(scene, 3, 'one');
  const five = wf(scene, 3, 'five');
  const one2 = wf(scene, 3, 'one', 1);
  const none = wf(scene, 3, 'none');
  const cnt: [number, number, number][] = [[0, 4, wf(scene, 2, 'four')], [1, 1, one1], [2, 5, five], [4, 1, one2], [3, 0, none], [5, 0, none], [6, 0, none], [7, 0, none]];
  const sum = sq(scene, 4, 'four one five one eleven');
  return (
    <>
      <ColRow y={170} label="start a" vals={AS} ts={tA} color={CA} />
      <Lbl x={1250} y={238} w={600} size={48} color={C.muted} start={wf(scene, 0, 'no')}>a = 100: no blocks left</Lbl>
      <ColRow y={300} label="blocks left" vals={BL} ts={tB} color={C.ink} />
      <TexAt x={480} y={372} w={600} align="left" size={56} start={tB[0]} tex={'100 \\div a - 1'} color={C.muted} />
      <Lbl x={100} y={456} w={330} size={48} color={C.muted} start={cnt[0][2]}>rectangles</Lbl>
      {cnt.map(([i, n, t]) => (
        <Lbl key={i} x={480 + 170 * i} y={450} w={170} align="center" size={56} color={n ? CB : C.red} start={t}>{n}</Lbl>
      ))}
      <Chip x={120} y={618} color={C.violet} size={48} start={wf(scene, 2, 'rectangles')} end={l5}>rows ≥ 2 long, at least 3 rows</Chip>
      <Lbl x={120} y={700} w={600} size={48} color={C.muted} start={w[0]} end={l5}>row length × rows</Lbl>
      <Pieces x={120} y={758} size={56} end={l5} parts={[['3 \\times 33,', w[0]], ['9 \\times 11,', w[1]], ['11 \\times 9,', w[2]], ['33 \\times 3', w[3]]]} />
      <TexAt x={650} y={520} w={300} size={56} start={one1} tex={'7 \\times 7'} />
      <TexAt x={1160} y={520} w={300} size={56} start={one2} tex={'3 \\times 3'} />
      <Lbl x={1270} y={525} w={600} size={48} color={C.muted} start={none}>2 × 2: only 2 rows</Lbl>
      <Pieces x={1020} y={610} size={64} parts={[['4', sum[0]], ['+ \\;1', sum[1]], ['+ \\;5', sum[2]], ['+ \\;1', sum[3]], ['= \\;11', sum[4]]]} />
      <Mk x={1700} y={625} ok start={wf(scene, 4, 'again')} />
      <Card x={120} y={700} w={1000} start={wf(scene, 5, 'big')} border={C.primary} size={48}>Pick this when the total is big.</Card>
    </>
  );
};

// ============================================================ traps
const TrapHead: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end }) => (
  <Chip x={110} y={150} color={C.red} size={52} solid start={start} end={end}>{letter} · {val}</Chip>
);
const EXTRA = ['(2,\\, 7,\\, 91)', '(4,\\, 6,\\, 90)', '(5,\\, 19,\\, 76)', '(10,\\, 15,\\, 75)', '(10,\\, 18,\\, 72)'];
const Panel: React.FC<{ s: number; e?: number; children: React.ReactNode }> = ({ s, e, children }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i, 0);
  const st = wf(scene, 0, 'starts');
  const x0 = wf(scene, 1, 'seventy six', 0, 14);
  const t10 = wf(scene, 3, 'ten', 1);
  const t30 = wf(scene, 3, 'thirty');
  const t60 = wf(scene, 3, 'sixty');
  const sm = wf(scene, 4, 'four');
  const sp = wf(scene, 4, 'five');
  const c1 = wf(scene, 4, 'biggest');
  const only = wf(scene, 4, 'groups', 0, 10);
  return (
    <>
      {/* E: first the missing rule, then the example */}
      <TrapHead letter="E" val="16" start={l(0)} end={l(2)} />
      <Panel s={l(0)} e={l(1)}>
        <TexAt x={120} y={270} w={700} align="left" size={64} start={st} tex={'b \\mid (100 - a)'} />
        <Mk x={640} y={275} ok start={st + 10} />
        <TexAt x={120} y={400} w={300} align="left" size={64} start={wf(scene, 0, 'forget')} tex={'a \\mid b'} color={C.red} />
        <Lbl x={400} y={405} w={400} size={52} color={C.red} start={wf(scene, 0, 'forget')}>missing</Lbl>
        <TexAt x={120} y={540} w={900} align="left" size={72} start={wf(scene, 0, 'sixteen')} tex={'11 + 5 = 16'} />
      </Panel>
      <Panel s={l(1)} e={l(2)}>
        <TexAt x={120} y={270} w={700} align="left" size={72} start={wf(scene, 1, 'five')} tex={'(5,\\, 19,\\, 76)'} />
        <TexAt x={120} y={400} w={400} align="left" size={64} start={wf(scene, 1, 'seventy six', 0, 10)} tex={'19 \\mid 76'} />
        <Mk x={420} y={405} ok start={wf(scene, 1, 'seventy six', 0, 20)} />
        <TexAt x={700} y={400} w={400} align="left" size={64} start={wf(scene, 1, 'five', 1)} tex={'5 \\mid 19'} color={C.red} />
        <Mk x={960} y={405} ok={false} start={wf(scene, 1, 'divide')} />
        <Lbl x={120} y={520} w={900} size={48} color={C.muted} start={x0}>the 5 extra triples</Lbl>
        {EXTRA.map((t, i) => (
          <TexAt key={t} x={120 + (i % 3) * 400} y={595 + Math.floor(i / 3) * 85} w={380} align="left" size={56} start={x0 + i * 4} tex={t} color={C.muted} />
        ))}
      </Panel>
      {/* D */}
      <TrapHead letter="D" val="13" start={l(2)} end={l(3)} />
      <Panel s={l(2)} e={l(3)}>
        <TexAt x={120} y={270} w={900} align="left" size={72} start={wf(scene, 2, 'thirteen')} tex={'11 + 2 = 13'} />
        <StrikeTex x={120} y={400} w={190} size={72} start={wf(scene, 2, 'equal')} strike={wf(scene, 2, 'equal', 0, 14)} tex={'b \\le c'} />
        <TexAt x={120} y={520} w={900} align="left" size={72} start={wf(scene, 2, 'twenty')} tex={'(20,\\, 40,\\, 40)'} color={C.red} />
        <TexAt x={120} y={620} w={900} align="left" size={72} start={wf(scene, 2, 'forty', 1, 10)} tex={'(4,\\, 48,\\, 48)'} color={C.red} />
      </Panel>
      {/* B */}
      <TrapHead letter="B" val="10" start={l(3)} end={l(4)} />
      <Panel s={l(3)} e={l(4)}>
        <TexAt x={120} y={270} w={1000} align="left" size={72} start={wf(scene, 3, 'ten')} tex={'11 - 1 = 10'} />
        <div style={{ position: 'absolute', left: 105, top: 410, width: 520, height: 146, boxSizing: 'border-box', border: `6px dashed ${C.red}`, borderRadius: 18, opacity: ease(f, t10, 10) }} />
        <Pieces x={140} y={430} size={72} parts={[['(10,', t10], ['30,', t30], ['60)', t60]]} />
        <Lbl x={120} y={570} w={900} size={48} color={C.red} start={t60 + 14}>the missing triple</Lbl>
      </Panel>
      {/* A */}
      <TrapHead letter="A" val="9" start={l(4)} />
      <Panel s={l(4)}>
        <Chip x={120} y={270} color={CA} size={48} start={c1}>a = 1: 4</Chip>
        <Chip x={470} y={270} color={CA} size={48} start={c1 + 14}>a = 4: 5</Chip>
        <Pieces x={120} y={400} size={72} parts={[['4', sm], ['+ \\;5', sp], ['= \\;9', sp + 12]]} />
        {[1, 1].map((v, i) => (
          <Lbl key={i} x={120 + i * 80} y={560} w={60} size={56} color={C.muted} start={only + i * 6}>{v}</Lbl>
        ))}
        <Lbl x={120} y={650} w={1000} size={48} color={C.muted} start={only + 14}>the other two groups: left out</Lbl>
      </Panel>
    </>
  );
};

// ============================================================ variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <QCard x={110} y={190} w={1700} total={63} t={[wf(scene, 0, 'how many'), NEVER, NEVER, wf(scene, 0, 'sixty three'), NEVER, NEVER]} />
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1200} size={48} total={63} t={[0, 0, 0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-answer
type VRow = { a: number; left: number; bs: [string, number][]; n: number; tA: number; tL: number; tN: number; note?: [string, number] };
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const s = scene;
  const six = sq(s, 1, 'six twelve fifteen');
  const rows: VRow[] = [
    { a: 1, left: 62, bs: [['2', wf(s, 0, 'only')]], n: 1, tA: wf(s, 0, 'one'), tL: wf(s, 0, 'sixty two'), tN: wf(s, 0, 'one', 1), note: ['31 = half: c = b', wf(s, 0, 'half')] },
    { a: 3, left: 60, bs: [['6,', six[0]], ['12,', six[1]], ['15', six[2]]], n: 3, tA: wf(s, 1, 'three'), tL: wf(s, 1, 'sixty'), tN: wf(s, 1, 'three', 1) },
    { a: 7, left: 56, bs: [['14', wf(s, 2, 'fourteen')]], n: 1, tA: wf(s, 2, 'seven'), tL: wf(s, 2, 'fifty six'), tN: wf(s, 2, 'fourteen', 0, 25) },
    { a: 9, left: 54, bs: [['18', wf(s, 2, 'eighteen')]], n: 1, tA: wf(s, 2, 'nine'), tL: wf(s, 2, 'fifty four'), tN: wf(s, 2, 'one') },
    { a: 21, left: 42, bs: [['\\text{none}', wf(s, 3, 'all')]], n: 0, tA: wf(s, 3, 'twenty one'), tL: wf(s, 3, 'forty two'), tN: wf(s, 3, 'all', 0, 10) },
    { a: 63, left: 0, bs: [['\\text{none}', wf(s, 3, 'nothing')]], n: 0, tA: wf(s, 3, 'sixty three'), tL: wf(s, 3, 'nothing'), tN: wf(s, 3, 'nothing', 0, 10) },
  ];
  const sum = sq(s, 4, 'one three one one');
  const q = wf(s, 4, 'is');
  const six5 = wf(s, 5, 'six');
  const mk = lineEnd(s, 5);
  return (
    <>
      <Chip x={720} y={100} color={CA} size={48} start={2}>a ∣ 63</Chip>
      {['start a', 'left', 'b values', 'count'].map((h, i) => (
        <Lbl key={h} x={[200, 400, 820, 1300][i]} y={206} w={[200, 200, 400, 200][i]} align="center" size={48} color={C.violet} start={2}>{h}</Lbl>
      ))}
      {rows.map((r, i) => {
        const y = 280 + 76 * i;
        return (
          <div key={r.a}>
            <Lbl x={200} y={y} w={200} align="center" size={52} color={CA} start={r.tA}>{r.a}</Lbl>
            <Lbl x={400} y={y} w={200} align="center" size={52} color={C.ink} start={r.tL}>{r.left}</Lbl>
            <Pieces x={720} y={y - 2} size={56} color={CB} gap={14} parts={r.bs} />
            <Lbl x={1300} y={y} w={200} align="center" size={56} color={r.n ? C.green : C.red} start={r.tN}>{r.n}</Lbl>
            {r.note && <Lbl x={1480} y={y + 2} w={400} size={48} color={C.red} start={r.note[1]}>{r.note[0]}</Lbl>}
          </div>
        );
      })}
      <Pieces x={140} y={740} size={64} parts={[['1', sum[0]], ['+ \\;3', sum[1]], ['+ \\;1', sum[2]], ['+ \\;1', sum[3]], ['=', q]]} />
      <Lbl x={700} y={732} w={160} size={72} color={C.violet} start={q} end={six5}>?</Lbl>
      <Lbl x={700} y={732} w={200} size={72} color={C.green} start={six5}>6</Lbl>
      <Answer x={1600} y={740} value="6" start={mk} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 190, top: 130, display: 'flex', alignItems: 'center', gap: 40 }}>
      {[['a', CA], ['b', CB], ['c', CC]].map(([t, col], i) => (
        <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          {i > 0 && <span style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>→</span>}
          <div style={{ width: 150, height: 150, borderRadius: 28, background: '#fff', border: `8px solid ${col}`, color: col, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
        </div>
      ))}
    </div>
    <TexAt x={190} y={300} w={1300} align="left" size={64} start={wf(scene, 0, 'divides')} tex={'a \\mid \\text{total}'} />
    <TexAt x={190} y={390} w={1500} align="left" size={64} start={wf(scene, 1, 'multiple')} tex={'a \\mid b'} />
    <TexAt x={190} y={480} w={1500} align="left" size={64} start={wf(scene, 1, 'divides')} tex={'b \\mid (\\text{total} - a)'} />
    <TexAt x={190} y={605} w={1500} align="left" size={64} start={wf(scene, 1, 'less')} tex={'a < b < \\dfrac{\\text{total} - a}{2}'} />
    <SignOff start={wf(scene, 2, 'you', 0, 2)} text="You have got this!" />
  </>
);
void [Bar, CC, Tex, at];
