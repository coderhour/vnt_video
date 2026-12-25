import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer, Check } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bar, CA, CB, CC, Card, CHIME, Choices5, Chip, Lbl, Mk, NEVER, QCard, TICK, TexAt, win } from './parts';

const L = at;

/** A rectangle of unit cells: `len` cells per row, `rows` rows, top row purple (b), the rest amber (c). Drawn with its bottom-left at (x, yb). */
const Rect: React.FC<{ x: number; yb: number; len: number; rows: number; cell: number; o: number; red?: number; gap?: number }> = ({ x, yb, len, rows, cell, o, red = 0, gap = 2 }) => {
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: yb - rows * cell, width: len * cell, height: rows * cell, opacity: o }}>
      {range(rows).map((r) => range(len).map((k) => (
        <div key={`${r}-${k}`} style={{ position: 'absolute', left: k * cell, top: r * cell, width: cell - gap, height: cell - gap, borderRadius: Math.max(2, cell / 8), background: red > 0 && r === 0 ? C.red : r === 0 ? CB : CC }} />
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
  // line of 25 cells: x 410..1510 at y 300 until L2
  const line = 1 - ease(f, l2 + 6, 12);
  const r2 = win(f, l2 + 10, l3);
  const r6 = win(f, l3 + 6, l4);
  const gal = ease(f, l4 + 6, 12);
  const galX: number[] = [];
  let gx = 210;
  LENS.forEach((n) => { galX.push(gx); gx += 18 * n + 60; });
  const cx = (i: number) => galX[i] + 9 * LENS[i];
  return (
    <>
      {/* L0-L1: one block, then the line of 25 */}
      <Lbl x={480} y={300} w={400} size={48} color={CA} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)}>1 block = 4</Lbl>
      {range(24).map((k) => <Block key={k} x={410 + 44 * (k + 1)} y={300} cell={44} color="#c9cdd8" o={ease(f, L(scene, 1, 0.1) + k * 2, 8) * line} />)}
      <Block x={410} y={300} cell={44} o={ease(f, L(scene, 0, 0.3), 10) * line} />
      <TexAt x={960} y={420} w={800} size={64} start={L(scene, 1, 0.55)} end={l2} tex={'25 - 1 = 24'} />
      <Lbl x={960} y={230} w={900} align="center" size={44} color={C.muted} start={L(scene, 1, 0.1)} end={l2}>100 = 25 blocks</Lbl>
      {/* L2: rows of 2 */}
      <div style={{ opacity: r2 }}>
        <Block x={420} y={210} cell={44} o={1} />
        <Lbl x={442} y={262} w={80} align="center" size={44} color={CA} start={0}>a</Lbl>
      </div>
      <Rect x={700} yb={738} len={2} rows={12} cell={44} o={r2} />
      <Lbl x={820} y={212} w={200} size={44} color={CB} start={l2 + 14} end={l3}>b</Lbl>
      <Lbl x={820} y={400} w={200} size={44} color={CC} start={l2 + 20} end={l3}>c</Lbl>
      <TexAt x={1100} y={420} w={600} align="left" size={64} start={l2 + 24} end={l3} tex={'(4,\\, 8,\\, 88)'} />
      {/* L3: rows of 6 */}
      <div style={{ opacity: r6 }}>
        <Block x={420} y={210} cell={70} o={1} />
        <Lbl x={420} y={290} w={150} size={44} color={CA} start={0}>a</Lbl>
      </div>
      <Rect x={700} yb={560} len={6} rows={4} cell={70} o={r6} gap={3} />
      <TexAt x={1180} y={330} w={600} align="left" size={64} start={l3 + 10} end={l4} tex={'(4,\\, 24,\\, 72)'} />
      <Chip x={1180} y={440} color={C.red} size={44} start={L(scene, 3, 0.6)} end={l4}>at least 2 rows</Chip>
      {/* L4: gallery */}
      {LENS.map((n, i) => (
        <div key={n}>
          <Rect x={galX[i]} yb={730} len={n} rows={24 / n} cell={18} o={ease(f, l4 + 6 + i * 5, 10) * (f >= l4 ? 1 : 0)} red={n === 24 ? ease(f, L(scene, 4, 0.85), 10) : 0} gap={2} />
          <div style={{ position: 'absolute', left: cx(i) - 40, top: 752, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 900, color: n === 24 && f > L(scene, 4, 0.85) ? C.red : CB, opacity: ease(f, l4 + 10 + i * 5, 10) * (f >= l4 ? 1 : 0) }}>{n}</div>
        </div>
      ))}
      <Lbl x={960} y={150} w={1500} align="center" size={44} color={C.muted} start={l4 + 8} end={L(scene, 5, 0.1)}>every way to cut 24 blocks into equal rows</Lbl>
      <Chip x={1380} y={610} color={C.red} size={40} start={L(scene, 4, 0.88)}>c = 0 ✗</Chip>
      <TexAt x={960} y={180} w={800} size={72} start={L(scene, 5, 0.3)} tex={'8 - 1 = 7'} />
      <Mk x={1280} y={185} ok start={L(scene, 5, 0.55)} />
      <div style={{ display: 'none' }}>{gal}</div>
    </>
  );
};

// ============================================================ sol2-all
const AS = [1, 2, 4, 5, 10, 20, 25, 50];
const BL = [99, 49, 24, 19, 9, 4, 3, 1];
const FC = [6, 3, 8, 2, 3, 3, 2, 1];
const ColRow: React.FC<{ y: number; label: string; vals: (number | string)[]; t0: number; t1: number; color: string }> = ({ y, label, vals, t0, t1, color }) => (
  <>
    <Lbl x={100} y={y + 6} w={330} size={44} color={C.muted} start={t0}>{label}</Lbl>
    {vals.map((v, i) => (
      <Lbl key={i} x={480 + 170 * i} y={y} w={170} align="center" size={56} color={color} start={t0 + Math.round(((t1 - t0) * i) / 8)}>{v}</Lbl>
    ))}
  </>
);
export const Sol2All: SceneComponent = ({ scene }) => (
  <>
    <ColRow y={170} label="start a" vals={AS} t0={L(scene, 0, 0.1)} t1={L(scene, 0, 0.6)} color={CA} />
    <Lbl x={1300} y={232} w={600} size={44} color={C.muted} start={L(scene, 0, 0.7)}>a = 100: no blocks left</Lbl>
    <ColRow y={300} label="blocks left" vals={BL} t0={L(scene, 1, 0.1)} t1={L(scene, 1, 0.8)} color={C.ink} />
    <TexAt x={480} y={372} w={600} align="left" size={48} start={L(scene, 1, 0.1)} tex={'100 \\div a - 1'} color={C.muted} />
    <ColRow y={450} label="factors" vals={FC} t0={L(scene, 2, 0.1)} t1={L(scene, 2, 0.75)} color={CB} />
    <TexAt x={120} y={640} w={1000} align="left" size={56} start={L(scene, 2, 0.8)} tex={'6+3+8+2+3+3+2+1=28'} />
    <TexAt x={1250} y={585} w={800} align="left" size={48} start={L(scene, 2, 0.85)} tex={'99:\\; 1,\\,3,\\,9,\\,11,\\,33,\\,99'} color={C.muted} />
    <TexAt x={1250} y={650} w={800} align="left" size={48} start={L(scene, 2, 0.92)} tex={'49:\\; 1,\\,7,\\,49'} color={C.muted} />
    {AS.map((_, i) => (
      <Lbl key={i} x={480 + 170 * i} y={520} w={170} align="center" size={56} color={C.red} start={L(scene, 3, 0.1 + i * 0.04)}>{FC[i] - 1}</Lbl>
    ))}
    <Lbl x={100} y={526} w={330} size={44} color={C.red} start={L(scene, 3, 0.05)}>− 1</Lbl>
    <TexAt x={120} y={720} w={800} align="left" size={56} start={L(scene, 3, 0.55)} tex={'28 - 8 = 20'} />
    <Mk x={560} y={725} ok start={L(scene, 3, 0.8)} />
    <Card x={700} y={762} w={1100} start={L(scene, 4, 0.5)} border={C.primary} size={38}>Pick this when the total is big.</Card>
  </>
);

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
const DIVS = [1, 2, 3, 2, 4, 6, 3, 6, 9];
const BS = [1, 2, 4, 5, 10, 20, 25, 50, 100];
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      {/* D */}
      <Panel s={l(0)} e={l(1)}>
        <TrapHead letter="D" val="28" start={l(0)} />
        <TexAt x={120} y={270} w={1200} align="left" size={56} start={l(0, 0.2)} tex={'6+3+8+2+3+3+2+1=28'} />
        {range(8).map((k) => <div key={k} style={{ position: 'absolute', left: 170 + k * 56, top: 440, width: 50, height: 50, borderRadius: 8, background: CB }} />)}
        <Lbl x={640} y={448} w={500} size={48} color={C.red} start={l(0, 0.6)}>c = 0 ✗</Lbl>
        <Lbl x={170} y={520} w={700} size={44} color={C.muted} start={l(0, 0.55)}>8 single rows</Lbl>
      </Panel>
      {/* E */}
      <Panel s={l(1)} e={l(3)}>
        <TrapHead letter="E" val="36" start={l(1)} />
        <TexAt x={430} y={150} w={900} align="left" size={52} start={l(1, 0.1)} tex={'a \\mid b \\text{ and } b \\mid 100'} />
      </Panel>
      <Panel s={l(1)} e={l(2)}>
        <Lbl x={100} y={270} w={230} size={44} color={C.muted} start={l(1, 0.2)}>b</Lbl>
        <Lbl x={100} y={350} w={300} size={44} color={C.muted} start={l(1, 0.3)}>a choices</Lbl>
        {BS.map((b, i) => (
          <div key={b}>
            <Lbl x={440 + 150 * i} y={262} w={140} align="center" size={52} color={CB} start={l(1, 0.2 + i * 0.03)}>{b}</Lbl>
            <Lbl x={440 + 150 * i} y={342} w={140} align="center" size={52} color={CA} start={l(1, 0.45 + i * 0.04)}>{DIVS[i]}</Lbl>
          </div>
        ))}
        <TexAt x={120} y={450} w={1500} align="left" size={56} start={l(1, 0.85)} tex={'1+2+3+2+4+6+3+6+9=36'} />
      </Panel>
      <Panel s={l(2)} e={l(3)}>
        <TexAt x={120} y={270} w={1200} align="left" size={72} start={l(2, 0.1)} tex={'(1,\\, 2,\\, 97)'} />
        <TexAt x={120} y={400} w={500} align="left" size={64} start={l(2, 0.35)} tex={'2 \\mid 100'} />
        <Mk x={420} y={405} ok start={l(2, 0.45)} />
        <TexAt x={120} y={520} w={500} align="left" size={64} start={l(2, 0.65)} tex={'2 \\mid 97'} color={C.red} />
        <Mk x={420} y={525} ok={false} start={l(2, 0.75)} />
      </Panel>
      {/* B */}
      <Panel s={l(3)} e={l(4)}>
        <TrapHead letter="B" val="19" start={l(3)} />
        <TexAt x={120} y={270} w={1000} align="left" size={72} start={l(3, 0.2)} tex={'20 - 1 = 19'} />
        <div style={{ position: 'absolute', left: 135, top: 425, width: 730, height: 165, boxSizing: 'border-box', border: `6px dashed ${C.red}`, borderRadius: 18, opacity: ease(useCurrentFrame(), l(3, 0.45), 10) }} />
        <Bar x0={150} u={7} y={445} h={80} size={44} start={l(3, 0.45)} segs={[{ v: 25, color: CA, name: 'a' }, { v: 25, color: CB, name: 'b' }, { v: 50, color: CC, name: 'c' }]} />
        <TexAt x={120} y={630} w={900} align="left" size={56} start={l(3, 0.6)} tex={'(25,\\, 25,\\, 50)'} color={C.red} />
        <Lbl x={120} y={715} w={900} size={44} color={C.red} start={l(3, 0.7)}>missing</Lbl>
      </Panel>
      {/* A */}
      <Panel s={l(4)}>
        <TrapHead letter="A" val="12" start={l(4)} />
        <TexAt x={120} y={270} w={1000} align="left" size={72} start={l(4, 0.25)} tex={'5 + 7 = 12'} />
        <Chip x={120} y={420} color={CA} size={44} start={l(4, 0.35)}>a = 1: 5</Chip>
        <Chip x={470} y={420} color={CA} size={44} start={l(4, 0.45)}>a = 4: 7</Chip>
        {[2, 1, 2, 2, 1].map((v, i) => (
          <Lbl key={i} x={150 + i * 110} y={560} w={100} align="center" size={56} color={C.muted} start={l(4, 0.6 + i * 0.04)}>{v}</Lbl>
        ))}
        <Lbl x={120} y={650} w={900} size={40} color={C.muted} start={l(4, 0.8)}>the other groups, left out</Lbl>
      </Panel>
    </>
  );
};

// ============================================================ variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <QCard x={110} y={190} w={1700} total={45} t={[L(scene, 1, 0.1), L(scene, 0, 0.3), L(scene, 0, 0.45), L(scene, 0, 0.6), L(scene, 0, 0.7)]} />
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={190} w={1200} size={44} total={45} t={[0, 0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VR = [
  { a: 1, left: 44, bs: '1, 2, 4, 11, 22', n: 5 },
  { a: 3, left: 42, bs: '3, 6, 21', n: 3 },
  { a: 5, left: 40, bs: '5, 10, 20', n: 3 },
  { a: 9, left: 36, bs: '9, 18', n: 2 },
  { a: 15, left: 30, bs: '15', n: 1 },
  { a: 45, left: 0, bs: '', n: 0 },
];
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const T = [L(scene, 0, 0.1), L(scene, 1, 0.1), L(scene, 2, 0.1), L(scene, 3, 0.05), L(scene, 3, 0.55), L(scene, 4, 0.1)];
  const mk = L(scene, 5, 1);
  const sh = L(scene, 5, 0.1);
  return (
    <>
      <Chip x={120} y={120} color={CA} size={44} start={2}>a ∣ 45</Chip>
      {['start a', 'left', 'b values', 'count'].map((h, i) => (
        <Lbl key={h} x={[200, 400, 820, 1300][i]} y={196} w={[160, 200, 700, 200][i]} align="center" size={36} color={C.violet} start={2}>{h}</Lbl>
      ))}
      {VR.map((r, i) => {
        const y = 250 + 76 * i;
        return (
          <div key={r.a}>
            <Lbl x={200} y={y} w={160} align="center" size={52} color={CA} start={T[i]}>{r.a}</Lbl>
            <Lbl x={400} y={y} w={200} align="center" size={52} color={C.ink} start={T[i] + 6}>{r.left === 0 ? '0' : r.left}</Lbl>
            <Lbl x={820} y={y} w={700} align="center" size={52} color={CB} start={T[i] + 14}>{r.bs}</Lbl>
            <Lbl x={1300} y={y} w={200} align="center" size={56} color={C.green} start={T[i] + 24}>{r.n}</Lbl>
          </div>
        );
      })}
      <Lbl x={900} y={112} w={950} size={48} color={C.red} start={L(scene, 0, 0.5)}>b = everything left ✗ (c = 0)</Lbl>
      <TexAt x={140} y={730} w={900} align="left" size={64} start={L(scene, 4, 0.5)} tex={'5+3+3+2+1 ='} />
      <Lbl x={810} y={725} w={160} size={72} color={C.violet} start={L(scene, 4, 0.65)} end={sh}>?</Lbl>
      <Lbl x={810} y={725} w={200} size={72} color={C.green} start={sh}>14</Lbl>
      <Answer x={1700} y={780} value="14" start={mk} chime={CHIME} />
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
    <TexAt x={190} y={430} w={1300} align="left" size={64} start={L(scene, 0, 0.5)} tex={'a \\mid \\text{total}'} />
    <TexAt x={190} y={540} w={1500} align="left" size={64} start={L(scene, 1, 0.1)} tex={'a \\mid b \\text{ and } b \\mid (\\text{total} - a)'} />
    <TexAt x={190} y={650} w={900} align="left" size={64} start={L(scene, 1, 0.6)} color={C.red} tex={'c \\neq 0'} />
    <SignOff start={L(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);
void [Choices5, NEVER, Tex, Check, ease];
