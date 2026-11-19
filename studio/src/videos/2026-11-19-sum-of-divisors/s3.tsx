import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLU, Card, Chime, Chips, F, GRN, Mk, NEVER, Pl, QCard, RED, Row, Say, SLATE, TEAL, TICK, Tile, VIO, lerp, tA, tB, tG, tR, tT, tV, type ChipState } from './parts';

const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    {children}
    <Countdown scene={scene} seconds={5} x={1570} y={690} tick={TICK} />
  </>
);

const SLATE_ = (s: string) => `{\\color{${SLATE}}${s}}`;

// ======================= Example 1 =======================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const out = 1e9;
  const chip = pop(f, t(3, 0.62));
  return (
    <>
      <Chime at={t(3, 0.97)} />
      <QCard start={t(0, 0.1)} size={60}>What is the sum of all positive divisors of <b>45</b>?</QCard>
      <Pl cx={380} y={330} start={t(1, 0.15)} out={out} size={44} color={VIO}>divisor sum → primes first</Pl>
      <Row x={760} y={290} tex={`45 = 9 \\times ${tT('5')}`} start={t(1, 0.5)} out={out} size={68} />
      <Row x={760} y={385} tex={`= ${tV('3^2')} \\times ${tT('5')}`} start={t(1, 0.8)} out={out} size={68} />
      <Row x={760} y={500} tex={`${tV('\\text{3s: }')}${tA('1')} + ${tV('3 + 9')} = ${tV('13')}`} start={t(2, 0.12)} out={out} size={68} />
      <Row x={760} y={595} tex={`${tT('\\text{5s: }')}${tA('1')} + ${tT('5')} = ${tT('6')}`} start={t(2, 0.58)} out={out} size={68} />
      <Row x={760} y={700} tex={`${tV('13')} \\times ${tT('6')} =`} start={t(3, 0.08)} out={out} size={76} />
      {chip > 0.01 && (
        <div style={{ position: 'absolute', left: 1330, top: 640, width: 250, height: 150, borderRadius: 36, background: C.green, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${chip})`, boxShadow: '0 14px 36px rgba(33,196,93,0.35)', }}>78</div>
      )}
    </>
  );
};

// ======================= Example 2 =======================
const CH2 = ['8', '15', '16', '31', '32'];
const chips2 = (starts: (i: number) => number): ChipState[] => CH2.map((label, i) => ({ label, start: starts(i) }));
const Q2: React.FC<{ s0: number; s1: number }> = ({ s0, s1 }) => (
  <>
    <QCard start={s0} size={54}>The sum of all positive divisors of a positive integer <b>n</b> is 31 times the sum of its odd positive divisors.</QCard>
    <Say x={100} y={330} start={s1} w={1700} size={58} weight={800}>What is the largest power of 2 that divides <b>n</b>?</Say>
  </>
);
export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <Q2 s0={at(scene, 0, 0.05)} s1={at(scene, 1, 0.05)} />
    <Chips x={100} y={560} items={chips2((i) => at(scene, 2, 0.3 + i * 0.12))} size={64} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <Q2 s0={-100} s1={-100} />
    <Chips x={100} y={560} items={chips2(() => -100)} size={64} />
  </Pause>
);

// Figure E: an abstract grid (5 rows x 4 columns, no numbers).
const EX = 300;
const EY = 300;
const EW = 150;
const EH = 86;
const rowY = (i: number) => EY + EH * (i + 0.5);

const ChipCol: React.FC<{ items: { label: string; dim?: number; right?: number }[]; pulse?: number }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((c, i) => {
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const k = c.right === undefined ? 0 : pop(f, c.right);
        const scale = right > 0 ? 1 + 0.25 * Math.sin(Math.min(1, (f - c.right!) / 22) * Math.PI) * 1 + 0.0 * k : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: 1690, top: 250 + 110 * i, width: 190, boxSizing: 'border-box', background: right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card, color: right > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: 52, fontWeight: 800, boxShadow: right > 0 ? `0 0 ${36 * right}px rgba(33,196,93,0.7)` : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${scale})` }}>
            <span style={{ opacity: 0.6, fontSize: 38, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </>
  );
};
const Note: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: 1180, width: 480, top: y, textAlign: 'right', fontSize: 44, fontWeight: 800, ...s }}>
      {children}
    </div>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const lines = ease(f, t(1, 0.1), 20);
  const bar = F(f, t(2, 0.25), 12);
  const sl = (n: number, a: number) => ease(f, a, 30) * (n === 0 ? 1 : 1);
  const slides: [number, number][] = [[1, t(3, 0.05)], [2, t(3, 0.25)], [4, t(3, 0.45)]];
  const labels = ['×2', '×4', '×2^k'];
  const hdr = ['1', '2', '4', '⋮', '2^k'];
  const h8 = F(f, t(5, 0.6), 8);
  const h16 = F(f, t(5, 0.82), 8);
  const runOut = t(6, 0);
  const run = [
    { tex: '1', at: t(5, 0.05) },
    { tex: `1 + ${tB('2')} = 3`, at: t(5, 0.25) },
    { tex: `3 + ${tB('4')} = 7`, at: t(5, 0.45) },
    { tex: `7 + ${tB('8')} = 15`, at: t(5, 0.66) },
    { tex: `15 + ${tB('16')} = ${tG('31')}`, at: t(5, 0.9) },
  ];
  const rowTop = t(5, 0);
  const fadeEq = 1 - F(f, rowTop, 10);
  return (
    <>
      <Chime at={t(6, 0.97)} />
      <Card x={100} y={116} w={1560} start={-100} size={34}>The sum of all positive divisors of n is 31 times the sum of its odd positive divisors.</Card>
      <ChipCol
        items={[
          { label: '8', dim: t(8, 0.1) },
          { label: '15', dim: t(8, 0.5) },
          { label: '16', right: t(6, 0.55) },
          { label: '31', dim: t(7, 0.15) },
          { label: '32', dim: t(7, 0.65) },
        ]}
      />
      <Row x={940} y={270} tex={`n = ${tB('2^k')} \\times m`} start={t(0, 0.4)} out={rowTop} size={64} />
      <Pl cx={1470} y={282} start={t(0, 0.7)} out={rowTop} size={40} color={VIO}>m is odd</Pl>
      {/* Figure E */}
      <Stage>
        {lines > 0 &&
          [0, 1, 2, 3, 4, 5].map((k) => (
            <g key={k} stroke={SLATE} strokeWidth={3} strokeLinecap="round" opacity={k === 3 || k === 4 ? 0.45 : 1}>
              <line x1={EX} y1={EY + EH * k} x2={EX + EW * 4 * lines} y2={EY + EH * k} />
            </g>
          ))}
        {lines > 0 &&
          [0, 1, 2, 3, 4].map((k) => <line key={k} x1={EX + EW * k} y1={EY} x2={EX + EW * k} y2={EY + EH * 5 * lines} stroke={SLATE} strokeWidth={3} strokeLinecap="round" />)}
        {/* brace over the columns */}
        <g opacity={ease(f, t(1, 0.5), 10)} stroke={VIO} strokeWidth={5} fill="none" strokeLinecap="round">
          <path d={`M ${EX + 4} 296 L ${EX + 4} 282 L ${EX + EW * 4 - 4} 282 L ${EX + EW * 4 - 4} 296 M ${EX + EW * 2} 282 L ${EX + EW * 2} 268`} />
        </g>
        <text x={EX + EW * 2} y={238} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={800} fill={VIO} opacity={ease(f, t(1, 0.5), 10)}>odd divisors of m</text>
        {/* the odd-sum bar and ghost copies */}
        <rect x={EX + EW - 3} y={EY + 3} width={EW * 2 + 6} height={EH - 6} fill={C.bg} opacity={bar} />
        <rect x={EX} y={EY} width={EW * 4} height={EH} fill={GRN} opacity={0.3 * bar} />
        <text x={EX + EW * 2} y={rowY(0)} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={GRN} opacity={bar}>odd sum</text>
        {slides.map(([r, s], n) => {
          const k = sl(n, s);
          const row = r === 4 ? 4 : r === 2 ? 2 : 1;
          const y = lerp(0, EH * row, k);
          const a = ease(f, s, 4);
          const landed = ease(f, s + 28, 6);
          if (a <= 0) return null;
          return (
            <g key={r}>
              <rect x={EX + EW - 3} y={EY + y + 3} width={EW * 2 + 6} height={EH - 6} fill={C.bg} opacity={landed} />
              <rect x={EX} y={EY + y} width={EW * 4} height={EH} fill={GRN} opacity={0.3 * a * (1 - landed) + 0.14 * landed} />
              <text x={EX + EW * 2} y={rowY(0) + y} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={GRN} opacity={a}>odd sum</text>
              <text x={EX + 46} y={rowY(0) + y} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill={BLU} opacity={a * (r === 4 ? 1 - h16 : 1)}>{labels[n] === '×2^k' ? <>×2<tspan dy={-14} fontSize={30}>k</tspan></> : labels[n]}</text>
            </g>
          );
        })}
        {/* row 3 (the 8) joins the tinted rows when its header appears; the last row relabels to x16 */}
        {h8 > 0 && (
          <g>
            <rect x={EX + EW - 3} y={EY + EH * 3 + 3} width={EW * 2 + 6} height={EH - 6} fill={C.bg} opacity={h8} />
            <rect x={EX} y={EY + EH * 3} width={EW * 4} height={EH} fill={GRN} opacity={0.14 * h8} />
            <text x={EX + EW * 2} y={rowY(3)} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={GRN} opacity={h8}>odd sum</text>
            <text x={EX + 46} y={rowY(3)} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill={BLU} opacity={h8}>×8</text>
          </g>
        )}
        {h16 > 0 && <text x={EX + 46} y={rowY(4)} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill={BLU} opacity={h16}>×16</text>}
      </Stage>
      {hdr.map((h, i) => (
        <div key={i} style={{ position: 'absolute', left: 130, width: 150, top: rowY(i) - 34, textAlign: 'right', fontSize: 52, fontWeight: 900, color: BLU, opacity: ease(f, t(1, 0.2), 10) * (i === 3 ? 1 - h8 : i === 4 ? 1 - h16 : 1) }}>
          {h === '2^k' ? <Tex tex="2^k" size={52} /> : h}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 130, width: 150, top: rowY(3) - 34, textAlign: 'right', fontSize: 52, fontWeight: 900, color: BLU, opacity: h8 }}>8</div>
      <div style={{ position: 'absolute', left: 130, width: 150, top: rowY(4) - 34, textAlign: 'right', fontSize: 52, fontWeight: 900, color: BLU, opacity: h16 }}>16</div>
      <Pl cx={1250} y={360} start={t(2, 0.5)} out={rowTop} size={38} color={GRN}>no 2s = odd</Pl>
      {/* L5 / L6 equations */}
      <Row x={940} y={450} tex={`\\text{all} = (${tA('1')} + ${tB('2 + 4 + \\cdots + 2^k')})`} start={t(3, 0.75)} out={rowTop} size={48} />
      <Row x={1000} y={520} tex={`\\times\\ \\text{odd sum}`} start={t(3, 0.88)} out={rowTop} size={52} />
      <Row x={940} y={600} tex={`\\text{all} = ${tV('31')} \\times \\text{odd sum}`} start={t(4, 0.3)} out={rowTop} size={52} />
      <Row x={940} y={680} tex={`(${tA('1')} + ${tB('2 + \\cdots + 2^k')}) = ${tV('31')}`} start={t(4, 0.72)} out={rowTop} size={52} />
      {/* L7 running total */}
      {run.map((r, i) => (
        <Row key={i} x={940} y={330 + 84 * i} tex={r.tex} start={r.at} out={runOut} size={56} />
      ))}
      {/* L8 */}
      <Row x={940} y={340} tex={`${tB('2^k')} = ${tG('16')}`} start={t(6, 0.3)} size={64} />
      <Row x={940} y={430} tex={`k = 4`} start={t(6, 0.45)} size={64} />
      <Note y={578} start={t(7, 0.2)}><span style={{ fontSize: 40, fontWeight: 800 }}>the bracket's total</span></Note>
      <Note y={680} start={t(7, 0.7)}>
        <div><Tex tex={`32 = 2^5`} size={48} /></div>
        <div style={{ fontSize: 38, color: C.muted }}>one 2 too many</div>
      </Note>
      <Note y={246} start={t(8, 0.15)}><Tex tex={`1 + 2 + 4 + 8 = 15`} size={48} /></Note>
      <Note y={360} start={t(8, 0.55)}><span style={{ fontSize: 40, fontWeight: 800 }}>not a power of 2</span></Note>
    </>
  );
};

// ======================= Example 3 =======================
const CH3 = ['3', '4', '5', '6', '7'];
const Q3: React.FC<{ s0: number }> = ({ s0 }) => (
  <QCard start={s0} size={56}>For how many positive integers <b>n</b> is the sum of the positive divisors of <b>n</b> equal to 72?</QCard>
);
export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <Q3 s0={at(scene, 0, 0.05)} />
    <Chips x={100} y={480} items={CH3.map((label, i) => ({ label, start: at(scene, 1, 0.3 + i * 0.12) }))} size={64} />
  </>
);
export const Try3: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <Q3 s0={-100} />
    <Chips x={100} y={480} items={CH3.map((label) => ({ label, start: -100 }))} size={64} />
  </Pause>
);

const BankChip: React.FC<{ x: number; y: number; w: number; tex: string; start: number; out?: number; color?: string; strike?: number; nmid?: boolean }> = ({ x, y, w, tex, start, out, color, strike = NEVER, nmid }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const st = ease(f, strike, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 62, boxSizing: 'border-box', background: C.card, borderRadius: 16, border: `4px solid ${color ?? '#d5d9e4'}`, display: 'flex', alignItems: 'center', paddingLeft: 18, whiteSpace: 'nowrap', transform: s.transform, opacity: o * (1 - 0.35 * st) }}>
      <Tex tex={tex} size={48} />
      {nmid && st > 0 && (
        <>
          <div style={{ position: 'absolute', left: 10, top: 28, height: 6, width: (w - 200) * st, background: RED, borderRadius: 3 }} />
          <div style={{ position: 'absolute', right: 16, top: 0, height: 54, display: 'flex', alignItems: 'center', opacity: st }}>
            <Tex tex={`${tR('\\nmid 72')}`} size={48} />
          </div>
        </>
      )}
    </div>
  );
};

const RES_X = 1540;
const TR = (i: number) => 280 + 68 * i;
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const up = [
    { tex: `1 + 2 + 4 = 7`, s: 0.4 },
    { tex: `1 + 3 + 9 = 13`, s: 0.47 },
    { tex: `1 + 2 + 4 + 8 = 15`, s: 0.54 },
    { tex: `1 + \\cdots + 16 = 31`, s: 0.62 },
    { tex: `1 + 5 + 25 = 31`, s: 0.68 },
    { tex: `1 + 3 + 9 + 27 = 40`, s: 0.76 },
    { tex: `1 + 7 + 49 = 57`, s: 0.85 },
    { tex: `1 + \\cdots + 32 = 63`, s: 0.94 },
  ];
  const lo = [
    { tex: `3 = 1 + ${tB('2')}`, c: 0, r: 0 },
    { tex: `4 = 1 + ${tV('3')}`, c: 0, r: 1 },
    { tex: `6 = 1 + ${tT('5')}`, c: 0, r: 2 },
    { tex: `8 = 1 + ${SLATE_('7')}`, c: 0, r: 3 },
    { tex: `12 = 1 + 11`, c: 1, r: 0 },
    { tex: `18 = 1 + 17`, c: 1, r: 1 },
    { tex: `24 = 1 + 23`, c: 1, r: 2 },
    { tex: `72 = 1 + 71`, c: 1, r: 3 },
  ];
  const l12 = t(11, 0);
  const gather = ease(f, t(11, 0.1), 26);
  const green = 1 - F(f, t(11, 0.05), 10);
  const redDim = 1 - 0.65 * F(f, l12, 12);
  const flash = (a: number) => ease(f, a, 6) * (1 - ease(f, a + 22, 12));
  const fl = flash(t(13, 0.5));
  const chipsOut = (i: number) => 0 * i;
  const results: { x: number; y: number; tx: number; v: string }[] = [
    { x: 1240, y: TR(0), tx: 1040, v: '71' },
    { x: RES_X + 50, y: TR(1), tx: 1210, v: '46' },
    { x: RES_X + 50, y: TR(2), tx: 1380, v: '51' },
    { x: RES_X + 50, y: TR(3), tx: 1550, v: '55' },
    { x: 1700, y: TR(5), tx: 1720, v: '30' },
  ];
  return (
    <>
      <Chime at={t(11, 0.97)} />
      <Confetti x={1400} y={420} start={t(11, 0.8)} seed={7} />
      <QCard y={116} start={-100} size={40}>For how many positive integers n is the sum of the positive divisors of n equal to 72?</QCard>
      {/* L1 / L2 */}
      <Row x={960} y={290} center w={1500} tex={`72 = (\\text{bracket})(\\text{bracket})\\cdots`} start={t(0, 0.5)} out={t(2, 0)} size={76} />
      <Pl cx={960} y={420} start={t(0, 0.12)} out={t(2, 0)} size={48} color={VIO}>run it backwards</Pl>
      <Pl cx={960} y={530} start={t(1, 0.3)} out={t(2, 0)} size={48} color={C.ink}>each bracket: a <span style={{ color: '#ff8a8a' }}>DIFFERENT</span> prime</Pl>
      {/* L3-L4: the bank */}
      {up.map((u, i) => (
        <BankChip key={i} x={80} y={240 + 68 * i} w={780} tex={u.tex} start={t(2, u.s)} out={t(4, 0)} strike={t(3, 0.02 + 0.06 * i)} nmid />
      ))}
      <Pl cx={1400} y={206} start={t(3, 0.62)} out={t(5, 0.45)} size={46} color={GRN}>bracket = 1 + <span style={{ color: '#fff' }}>p</span></Pl>
      {/* L5: lower block */}
      {lo.map((u, i) => (
        <BankChip key={i} x={80 + 400 * u.c} y={250 + 76 * u.r} w={380} tex={u.tex} start={t(4, 0.38 + 0.075 * i)} out={l12} color={i === 7 ? GRN : GRN} />
      ))}
      {/* L6: table */}
      <Row x={920} y={TR(0)} tex={`72 \\to ${tG('71')}`} start={t(5, 0.5)} out={l12 + 8} size={52} />
      <Mk x={1250} y={TR(0) + 2} ok start={t(5, 0.58)} out={l12 + 8} size={48} />
      <div style={{ opacity: green }}>
        <Row x={920} y={TR(1)} tex={`3 \\times 24 \\to ${tB('2')} \\times 23`} start={t(6, 0.18)} size={52} />
        <Row x={920} y={TR(2)} tex={`4 \\times 18 \\to ${tV('3')} \\times 17`} start={t(6, 0.32)} size={52} />
        <Row x={920} y={TR(3)} tex={`6 \\times 12 \\to ${tT('5')} \\times 11`} start={t(6, 0.46)} size={52} />
        <Row x={RES_X} y={TR(1)} tex={`= ${tG('46')}`} start={t(6, 0.7)} size={52} />
        <Row x={RES_X} y={TR(2)} tex={`= ${tG('51')}`} start={t(6, 0.82)} size={52} />
        <Row x={RES_X} y={TR(3)} tex={`= ${tG('55')}`} start={t(6, 0.94)} size={52} />
        <Row x={920} y={TR(5)} tex={`3 \\times 4 \\times 6 \\to ${tB('2')} \\times ${tV('3')} \\times ${tT('5')}`} start={t(8, 0.14)} size={52} />
        <Row x={1650} y={TR(5)} tex={`= ${tG('30')}`} start={t(8, 0.78)} size={52} />
      </div>
      {/* red rows */}
      <div style={{ opacity: redDim }}>
        <div style={{ position: 'absolute', inset: 0, background: `rgba(239,67,67,${0.16 * fl})`, left: 900, top: TR(4) - 8, width: 980, height: 70, borderRadius: 18, right: 'auto', bottom: 'auto' }} />
        <Row x={920} y={TR(4)} tex={`8 \\times 9`} start={t(7, 0.12)} size={52} color={RED} />
        <Mk x={1130} y={TR(4) + 2} ok={false} start={t(7, 0.3)} size={48} />
        <Row x={1210} y={TR(4)} tex={`9 = 1 + 8,\\; 8 \\text{ not prime}`} start={t(7, 0.45)} size={48} />
        <div style={{ position: 'absolute', inset: 0, background: `rgba(239,67,67,${0.16 * fl})`, left: 900, top: TR(6) - 8, width: 980, height: 70, borderRadius: 18, right: 'auto', bottom: 'auto' }} />
        <Row x={920} y={TR(6)} tex={`3 \\times 3 \\times 8`} start={t(9, 0.15)} size={52} color={RED} />
        <Mk x={1230} y={TR(6) + 2} ok={false} start={t(9, 0.35)} size={48} />
        <Row x={1310} y={TR(6)} tex={`3 = 1 + 2 \\text{ twice}`} start={t(9, 0.45)} size={48} />
        <Row x={920} y={TR(7)} tex={`3 \\times 4 \\times 6 \\times 8 > 72`} start={t(10, 0.5)} size={52} color={RED} />
        <Mk x={1450} y={TR(7) + 2} ok={false} start={t(10, 0.8)} size={48} />
      </div>
      {/* L12: gather */}
      {results.map((r, i) => {
        const o = ease(f, l12, 4);
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: lerp(r.x, r.tx, gather), top: lerp(r.y, 290, gather) - 6, fontSize: lerp(52, 76, gather), fontWeight: 900, color: GRN, whiteSpace: 'nowrap', opacity: o }}>{r.v}</div>
        );
      })}
      <Row x={1040} y={390} tex={`${tG('= 5')}`} start={t(11, 0.6)} size={96} />
      {/* answer chips */}
      <ChipsLeft items={[{ label: '3', dim: t(12, 0.55) }, { label: '4', dim: t(12, 0.15) }, { label: '5', right: t(11, 0.75) }, { label: '6', dim: t(13, 0.1) }, { label: '7', dim: t(13, 0.25) }]} show={l12} />
      <NoteL y={280} start={t(12, 0.55)}>two brackets only</NoteL>
      <NoteL y={380} start={t(12, 0.15)}>forgot 71</NoteL>
      <NoteL y={640} start={t(13, 0.5)}>counted the fake splits</NoteL>
    </>
  );
};

const ChipsLeft: React.FC<{ items: { label: string; dim?: number; right?: number }[]; show: number }> = ({ items, show }) => {
  const f = useCurrentFrame();
  const sh = ease(f, show + 6, 10);
  return (
    <>
      {items.map((c, i) => {
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const scale = right > 0 ? 1 + 0.22 * Math.sin(Math.min(1, (f - c.right!) / 22) * Math.PI) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: 80, top: 280 + 100 * i, width: 150, boxSizing: 'border-box', background: right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card, color: right > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink, borderRadius: 18, padding: '8px 20px', fontSize: 54, fontWeight: 800, boxShadow: right > 0 ? `0 0 ${34 * right}px rgba(33,196,93,0.7)` : '0 4px 14px rgba(30,40,80,0.07)', opacity: sh, transform: `scale(${scale})`, whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: 38, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </>
  );
};
const NoteL: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 270, top: y + 8, fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>{children}</div>
  );
};
