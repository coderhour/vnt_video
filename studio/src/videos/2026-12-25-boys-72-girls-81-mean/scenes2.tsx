import { useCurrentFrame } from 'remotion';
import { type Scene, type SceneComponent, at as L } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { Ab, Bal, CHIME, CMP, Card, Ch, Chip, Dot, GRN, GREY, Lbl, Mk, NEVER, ON, PUR, RD, TICK, TexAt, VAR, ds, win } from './parts';
import { range } from '../../lib/anim';

const AMB = '#f59f0a';

// ============================================================ sol2-share (bars)
const BX = (i: number) => 150 + i * 125;
const BAR = (v: number) => (v - 40) * 8;
const BASE = 620;
export const Share: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const girl = (i: number) => i >= 2;
  const melt = ease(f, L(s, 1, 0.6), 30);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={110} y1={BASE - BAR(72)} x2={930} y2={BASE - BAR(72)} stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={win(f, L(s, 0, 0.3))} />
        {range(6).map((i) => {
          const o = win(f, L(s, 0, 0.15 + i * 0.07));
          const cap = girl(i) ? 72 + (48 - 72) * melt : 48 * melt;
          const capOn = girl(i) ? win(f, L(s, 1, 0.1 + (i - 2) * 0.06)) : ease(f, L(s, 1, 0.6), 10);
          return (
            <g key={i} opacity={o}>
              <rect x={BX(i)} y={BASE - BAR(72)} width={100} height={BAR(72)} rx={10} fill={girl(i) ? GRN : PUR} />
              <rect x={BX(i)} y={BASE - BAR(72) - cap} width={100} height={cap} rx={8} fill={AMB} opacity={capOn} />
              <text x={BX(i) + 50} y={BASE + 52} fontSize={48} fontWeight={900} fill={girl(i) ? GRN : PUR} textAnchor="middle">{girl(i) ? 'G' : 'B'}</text>
              {girl(i) && f < L(s, 1, 0.6) && <text x={BX(i) + 50} y={BASE - BAR(72) - 24} fontSize={44} fontWeight={900} fill="#fff" textAnchor="middle" opacity={capOn}>+9</text>}
            </g>
          );
        })}
        <line x1={110} y1={BASE - BAR(78)} x2={930} y2={BASE - BAR(78)} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" opacity={win(f, L(s, 1, 0.9))} />
      </svg>
      <Lbl x={30} y={BASE - BAR(72) - 24} start={L(s, 0, 0.3)} size={52} color={C.muted}>72</Lbl>
      <Lbl x={30} y={BASE - BAR(78) - 50} start={L(s, 1, 0.9)} size={52}>78</Lbl>
      <TexAt x={440} y={150} start={L(s, 1, 0.45)} tex="4 \times 9 = 36" size={60} align="center" color={AMB} />
      <Lbl x={440} y={BASE + 110} start={L(s, 1, 0.85)} align="center" size={48} color={AMB}>+6 each</Lbl>
      <TexAt x={960} y={190} start={L(s, 2, 0.2)} tex="\text{class mean} = 72 + \dfrac{9g}{N}" size={58} />
      <Lbl x={960} y={360} start={L(s, 2, 0.45)} size={44} color={C.muted}>g = girls, N = class size</Lbl>
      <Chip x={960} y={480} start={L(s, 2, 0.7)} color={AMB} size={46}>the fraction must be whole</Chip>
    </>
  );
};

// ============================================================ sol2-sizes
const TX = [1010, 1330, 1740];
const TY = [190, 340, 500];
const GAP = 24; // between groups of four
const Seats: React.FC<{ grp?: number; n: number; x: number; y: number; start: number; end?: number; fill?: (i: number) => number; pitch?: number; d?: number }> = ({ grp, n, x, y, start, end, fill, pitch = 58, d = 44 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {range(n).map((i) => {
        const p = fill ? win(f, fill(i)) : 0;
        return <circle key={i} cx={x + i * pitch + d / 2 + (grp ? Math.floor(i / grp) * GAP : 0)} cy={y} r={d / 2} fill={p > 0 ? GRN : '#fff'} fillOpacity={p > 0 ? 0.35 + 0.65 * p : 1} stroke={p > 0 ? GRN : GREY} strokeWidth={4} />;
      })}
    </svg>
  );
};
export const Sizes: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const SX = (i: number) => 80 + i * 58 + 22 + Math.floor(i / 4) * GAP; // seat centre, N = 12
  const BLX = (b: number) => 70 + b * 100; // nine blocks of 2 seats
  return (
    <>
      <Card x={990} y={100} w={890} h={560} start={ON} style={{ padding: 0 }} />
      <Lbl x={TX[0]} y={120} start={ON} size={36} color={C.muted}>class size N</Lbl>
      <Lbl x={TX[1]} y={120} start={ON} size={36} color={C.muted}>girls g</Lbl>
      <Lbl x={TX[2]} y={120} start={ON} size={36} color={C.muted}>ways</Lbl>
      {[
        ['not a multiple of 3', L(s, 0, 0.1), 'none', L(s, 1, 0.85), '0', L(s, 1, 0.9)],
        ['multiple of 3, not 9', L(s, 4, 0.1), '', L(s, 4, 0.4), '1', L(s, 4, 0.7)],
        ['multiple of 9', L(s, 5, 0.1), '', L(s, 6, 0.2), '4', L(s, 6, 0.85)],
      ].map((r, i) => (
        <div key={i}>
          <Ab x={TX[0]} y={TY[i]} start={r[1] as number} style={{ fontSize: 38, fontWeight: 800, whiteSpace: 'normal', width: 290 }}>{r[0]}</Ab>
          {i === 0 && <Lbl x={TX[1]} y={TY[i]} start={r[3] as number} size={44} color={RD}>{r[2]}</Lbl>}
          {i === 1 && <TexAt x={TX[1]} y={TY[i]} start={r[3] as number} tex="g = \dfrac{2}{3}N" size={56} />}
          {i === 2 && <Ab x={TX[1]} y={TY[i]} start={r[3] as number} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>5, 6, 7 or 8<br />ninths of N</Ab>}
          <Lbl x={TX[2]} y={TY[i]} start={r[5] as number} size={64} color={C.green} weight={900}>{r[4]}</Lbl>
        </div>
      ))}
      {/* N = 10 */}
      <TexAt x={80} y={150} start={L(s, 0, 0.5)} end={L(s, 2, 0)} tex="N = 10:\;\; \dfrac{9g}{10}" size={72} />
      <Lbl x={80} y={330} start={L(s, 1, 0.2)} end={L(s, 2, 0)} size={52}>10 must divide g</Lbl>
      <Lbl x={80} y={410} start={L(s, 1, 0.55)} end={L(s, 2, 0)} size={52} color={RD}>but g &lt; 10, so no way</Lbl>
      {/* N = 12 */}
      <TexAt x={80} y={150} start={L(s, 2, 0.1)} end={L(s, 4, 0)} tex="N = 12:\;\; \dfrac{9g}{12} = \dfrac{3g}{4}" size={64} />
      <Lbl x={80} y={290} start={L(s, 2, 0.7)} end={L(s, 4, 0)} size={52}>g = 4, 8, 12</Lbl>
      <Seats grp={4} n={12} x={80} y={440} start={L(s, 3, 0)} end={L(s, 4, 0)} fill={(i) => (i < 4 ? L(s, 3, 0.1) : i < 8 ? L(s, 3, 0.45) : L(s, 3, 0.7))} />
      {[0, 1, 2].map((b) => (
        <Lbl key={b} x={SX(b * 4 + 3)} y={480} start={L(s, 3, 0.1 + 0.3 * b)} end={L(s, 4, 0)} align="center" size={52} color={b === 1 ? C.green : RD}>{4 * (b + 1)}</Lbl>
      ))}
      <Mk x={SX(3) - 26} y={550} start={L(s, 3, 0.2)} end={L(s, 4, 0)} ok={false} size={52} />
      <Mk x={SX(7) - 26} y={550} start={L(s, 3, 0.5)} end={L(s, 4, 0)} ok size={52} />
      <Mk x={SX(11) - 26} y={550} start={L(s, 3, 0.78)} end={L(s, 4, 0)} ok={false} size={52} />
      <Lbl x={80} y={630} start={L(s, 3, 0.2)} end={L(s, 4, 0)} size={42} color={RD}>4: not more than half</Lbl>
      <Lbl x={80} y={690} start={L(s, 3, 0.78)} end={L(s, 4, 0)} size={42} color={RD}>12: no boys</Lbl>
      <Lbl x={580} y={630} start={L(s, 3, 0.5)} end={L(s, 4, 0)} size={42} color={C.green}>8: just one way</Lbl>
      {/* N = 18 */}
      <TexAt x={80} y={150} start={L(s, 5, 0.1)} tex="N = 18:\;\; \dfrac{9g}{18} = \dfrac{g}{2}" size={64} />
      <Lbl x={80} y={290} start={L(s, 5, 0.2)} size={46} color={C.muted}>g goes in twos</Lbl>
      {range(9).map((b) => (
        <div key={b}>
          <Seats n={2} x={BLX(b)} y={440} start={L(s, 5, 0.3 + b * 0.05)} pitch={46} d={38} fill={b >= 4 && b <= 7 ? (() => L(s, 6, 0.2 + (b - 4) * 0.12)) : undefined} />
          <Lbl x={BLX(b) + 42} y={470} start={L(s, 5, 0.3 + b * 0.05)} align="center" size={48} color={b === 8 ? RD : C.muted}>{b + 1}</Lbl>
        </div>
      ))}
      <Ab x={BLX(0) + 4.5 * 100 - 6} y={345} start={L(s, 6, 0.05)} align="center" style={{ fontSize: 40, fontWeight: 900, color: AMB }}>half</Ab>
      <Ab x={BLX(0) + 4.5 * 100 - 6} y={390} start={L(s, 6, 0.05)} align="center" style={{ width: 6, height: 30, background: AMB, borderRadius: 3 }} />
      <Mk x={BLX(8) + 20} y={560} start={L(s, 6, 0.65)} ok={false} size={52} />
      <Lbl x={BLX(8) - 50} y={620} start={L(s, 6, 0.65)} size={42} color={RD}>no boys</Lbl>
      <TexAt x={80} y={600} start={L(s, 6, 0.5)} tex="g = 10, 12, 14, 16" size={60} color={C.green} />
      {/* N = 3k */}
      <TexAt x={80} y={150} start={L(s, 4, 0.1)} end={L(s, 5, 0)} tex="N = 3k:\;\; \dfrac{9g}{3k} = \dfrac{3g}{k}" size={64} />
      <Lbl x={80} y={335} start={L(s, 4, 0.35)} end={L(s, 5, 0)} size={48} color={C.muted}>3 and k share no factor</Lbl>
      <Lbl x={80} y={410} start={L(s, 4, 0.5)} end={L(s, 5, 0)} size={48}>so k must divide g</Lbl>
      {[['k', 'too few', false], ['2k', 'just right', true], ['3k', 'no boys', false]].map(([t, w, ok], i) => (
        <div key={t as string}>
          <Chip x={170 + i * 270} y={490} start={L(s, 4, 0.6 + i * 0.12)} end={L(s, 5, 0)} color={ok ? C.green : RD} size={56} align="center">g = {t}</Chip>
          <Mk x={170 + i * 270 - 26} y={590} start={L(s, 4, 0.66 + i * 0.12)} end={L(s, 5, 0)} ok={ok as boolean} size={52} />
          <Lbl x={170 + i * 270} y={660} start={L(s, 4, 0.66 + i * 0.12)} end={L(s, 5, 0)} align="center" size={42} color={ok ? C.green : RD}>{w as string}</Lbl>
        </div>
      ))}
    </>
  );
};

// ============================================================ sol2-count
export const Count2: SceneComponent = ({ scene: s }) => (
  <>
    {range(16).map((i) => {
      const n = 3 * (i + 1);
      const nine = n % 9 === 0;
      return (
        <Chip key={i} x={200 + (i % 8) * 210} y={i < 8 ? 130 : 240} start={L(s, 0, 0.05 + i * 0.015)} color={C.violet} size={56} solid align="center">
          {nine ? <GreenOn at={L(s, 0, 0.55)}>{n}</GreenOn> : n}
        </Chip>
      );
    })}
    <Lbl x={500} y={400} start={L(s, 0, 0.7)} align="center" size={56} color={C.violet}>11 not multiples of 9</Lbl>
    <Lbl x={1350} y={400} start={L(s, 0, 0.8)} align="center" size={56} color={C.green}>5 multiples of 9</Lbl>
    <TexAt x={960} y={520} start={L(s, 1, 0.2)} tex="11 \times 1 + 5 \times 4 = 11 + 20 = 31" size={78} align="center" />
    <Chip x={500} y={690} start={L(s, 2, 0.35)} color={C.blue} size={46} align="center">few means → balance</Chip>
    <Chip x={1400} y={690} start={L(s, 2, 0.7)} color={C.primary} size={46} align="center">sort by size → share</Chip>
  </>
);
const GreenOn: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 10);
  return <span style={{ position: 'relative', zIndex: 1 }}>{p > 0 && <span style={{ position: 'absolute', inset: '-4px -22px', borderRadius: 999, background: C.green, opacity: p, zIndex: -1 }} />}{children}</span>;
};

// ============================================================ traps
const TCard: React.FC<{ start: number; end?: number; children?: React.ReactNode }> = ({ start, end, children }) => (
  <Card x={110} y={190} w={1700} h={600} start={start} end={end} border={RD} bg="#fff6f6" style={{ padding: 0 }}>{children}</Card>
);
export const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const b = [L(s, 0, 0), L(s, 1, 0), L(s, 2, 0), L(s, 3, 0), L(s, 4, 0), s.frames];
  const cur = f < b[2] ? 1 : f < b[3] ? 0 : f < b[4] ? 4 : 3;
  const a = (k: number, t: number) => L(s, k, t);
  const strip = (kept: boolean) => range(16).map((i) => {
    const n = 3 * (i + 1);
    const nine = n % 9 === 0;
    return (
      <Chip key={i} x={250 + (i % 8) * 190} y={i < 8 ? 250 : 340} start={a(2, 0.05 + i * 0.01)} end={b[3]} color={nine ? (kept ? C.muted : GRN) : PUR} solid={!(nine && kept)} size={50} align="center">{n}</Chip>
    );
  });
  return (
    <>
      <Ch x={420} y={50} start={ON} size={48} hi={{ [cur]: { t: ON, ok: false } }} />
      {/* B: 20 */}
      <TCard start={a(0, 0.05)} end={b[1] + 0} />
      <TexAt x={960} y={230} start={a(0, 0.3)} end={b[2]} tex="4 \text{ cases} \times 5 = 20" size={76} align="center" color={RD} />
      {['4 + 5', '3 + 6', '2 + 7', '1 + 8'].map((t, i) => (
        <Chip key={t} x={330 + i * 420} y={420} start={a(0, 0.4 + i * 0.1)} end={b[1]} color={RD} size={54} align="center">{t} = 9</Chip>
      ))}
      <Lbl x={960} y={540} start={a(0, 0.85)} end={b[1]} align="center" size={50} color={C.muted}>all four packs of nine</Lbl>
      {/* B again: shrink */}
      <TCard start={a(1, 0.0)} end={b[2]} />
      <TexAt x={560} y={260} start={a(1, 0.1)} end={b[2]} tex="3 : 6 = 1 : 2" size={80} align="center" />
      <Lbl x={560} y={360} start={a(1, 0.2)} end={b[2]} align="center" size={50} color={RD}>shrink it!</Lbl>
      <Chip x={1330} y={260} start={a(1, 0.45)} end={b[2]} color={C.green} size={54} align="center">(1, 2): mean 78</Chip>
      <Mk x={1580} y={255} start={a(1, 0.6)} end={b[2]} ok size={60} />
      <TexAt x={960} y={500} start={a(1, 0.78)} end={b[2]} tex="5 \text{ pairs} \to 16 \text{ pairs}" size={76} align="center" color={C.green} />
      {/* A: 11 */}
      <TCard start={a(2, 0.0)} end={b[3]} />
      {strip(true)}
      <Lbl x={960} y={500} start={a(2, 0.6)} end={b[3]} align="center" size={60} color={PUR}>only the 11 purple ones</Lbl>
      <Lbl x={960} y={600} start={a(2, 0.78)} end={b[3]} align="center" size={64} color={RD}>+20 missing</Lbl>
      {/* E: 62 */}
      <TCard start={a(3, 0.0)} end={b[4]} />
      <TexAt x={960} y={230} start={a(3, 0.1)} end={b[4]} tex="31 \times 2 = 62" size={80} align="center" color={RD} />
      <Chip x={560} y={430} start={a(3, 0.4)} end={b[4]} color={C.green} size={54} align="center">(4, 5): mean 77</Chip>
      <Chip x={1340} y={430} start={a(3, 0.55)} end={b[4]} color={RD} size={54} align="center">(5, 4): mean 76</Chip>
      <Mk x={1580} y={425} start={a(3, 0.75)} end={b[4]} ok={false} size={60} />
      <Lbl x={1340} y={530} start={a(3, 0.75)} end={b[4]} align="center" size={50} color={RD}>more boys: not allowed</Lbl>
      {/* D: 40 */}
      <TCard start={a(4, 0.0)} />
      <TexAt x={960} y={240} start={a(4, 0.1)} tex="\text{means } 73 \text{ to } 80: 8 \text{ means}" size={70} align="center" />
      <TexAt x={960} y={370} start={a(4, 0.35)} tex="8 \times 5 = 40" size={80} align="center" color={RD} />
      <Chip x={600} y={560} start={a(4, 0.6)} color={RD} size={48} align="center">forgot the girls rule</Chip>
      <Chip x={1340} y={560} start={a(4, 0.75)} color={RD} size={48} align="center">all packs of nine</Chip>
    </>
  );
};

// ============================================================ variant
export const VariantQ: SceneComponent = ({ scene: s }) => (
  <>
    <Bal {...CMP} cfg={VAR} />
    <Card x={940} y={130} w={920} start={2} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.4, padding: '20px 32px' }}>
      <Mark on={L(s, 0, 0.35)}>Fewer than 30 students</Mark>, <Mark on={L(s, 0, 0.6)}>at least one boy</Mark>, <Mark on={L(s, 0, 0.8)}>more girls than boys</Mark>. Boys' mean <Mark on={L(s, 1, 0.1)}>70</Mark>, girls' mean <Mark on={L(s, 1, 0.4)}>76</Mark>, <Mark on={L(s, 1, 0.7)}>class mean a whole number</Mark>. <Mark on={L(s, 2, 0.1)}>How many pairs (boys, girls)?</Mark>
    </Card>
  </>
);
export const Try2: SceneComponent = ({ scene: s }) => (
  <>
    <Bal {...CMP} cfg={VAR} />
    <Card x={940} y={110} w={440} start={2} style={{ fontSize: 32, fontWeight: 600, lineHeight: 1.35, padding: '14px 24px' }}>
      Fewer than 30 students, at least one boy, more girls than boys. Boys' mean 70, girls' mean 76, whole-number class mean. How many pairs (boys, girls)?
    </Card>
    <Countdown scene={s} seconds={5} x={1660} y={430} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene: s }) => {
  const e1 = L(s, 1, 0), e2 = L(s, 2, 0);
  return (
    <>
      <Bal
        cfg={VAR}
        fx={[{ v: 73, t: L(s, 0, 0.05), chip: '73' }, { v: 74, t: e1 + 3, chip: '74' }, { v: 75, t: e2 + 3, chip: '75' }]}
        ticks={[{ v: 74, t: L(s, 0, 0.8) }, { v: 75, t: L(s, 0, 0.9) }]}
        brk={[
          { a: 70, b: 73, t: '3 below', color: PUR, start: L(s, 0, 0.2), end: e1 },
          { a: 73, b: 76, t: '3 above', color: GRN, start: L(s, 0, 0.35), end: e1 },
          { a: 70, b: 74, t: '4 below', color: PUR, start: L(s, 1, 0.12), end: e2 },
          { a: 74, b: 76, t: '2 above', color: GRN, start: L(s, 1, 0.22), end: e2 },
          { a: 70, b: 75, t: '5 below', color: PUR, start: L(s, 2, 0.1) },
          { a: 75, b: 76, t: '1 above', color: GRN, start: L(s, 2, 0.2) },
        ]}
        B={[...ds(1, L(s, 1, 0.45), 0, e2), ...ds(1, L(s, 2, 0.4))]}
        G={[...ds(2, L(s, 1, 0.5), 12, e2), ...ds(5, L(s, 2, 0.45), 8)]}
      />
      <TexAt x={800} y={722} start={L(s, 0, 0.45)} end={e1} tex="3b = 3g \;\Rightarrow\; b = g" size={64} align="center" />
      <Mk x={1180} y={722} start={L(s, 0, 0.7)} end={e1} ok={false} size={60} />
      <TexAt x={560} y={722} start={L(s, 1, 0.3)} end={e2} tex="4b = 2g" size={68} align="center" />
      <TexAt x={1360} y={722} start={L(s, 1, 0.8)} end={e2} tex="3, 6, \ldots, 27: 9" size={60} align="center" color={C.green} />
      <Lbl x={960} y={300} start={L(s, 1, 0.6)} end={e2} align="center" size={44} color={C.muted}>pack: 1 boy + 2 girls = 3</Lbl>
      <TexAt x={560} y={722} start={L(s, 2, 0.25)} end={L(s, 3, 0)} tex="5b = 1g" size={68} align="center" />
      <TexAt x={1360} y={722} start={L(s, 2, 0.8)} end={L(s, 3, 0)} tex="6, 12, 18, 24: 4" size={60} align="center" color={C.green} />
      <Lbl x={960} y={300} start={L(s, 2, 0.6)} end={L(s, 3, 0)} align="center" size={44} color={C.muted}>pack: 1 boy + 5 girls = 6</Lbl>
      <TexAt x={960} y={722} start={L(s, 3, 0.1)} tex="9 + 4\;\phantom{=\ 13}" size={84} align="center" color={C.green} />
      <TexAt x={960} y={722} start={L(s, 3, 0.65)} tex="\phantom{9 + 4\;}=\ 13" size={84} align="center" color={C.green} />
      <Answer x={800} y={250} value="13" start={L(s, 3, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <Bal fx={[{ v: 78, t: ON, chip: '78' }]} B={ds(1, ON)} G={ds(2, ON)} glow={L(s, 0, 0.2)} />
    <Chip x={400} y={720} start={L(s, 1, 0.1)} color={C.blue} size={50} align="center">find the means</Chip>
    <Lbl x={680} y={718} start={L(s, 1, 0.3)} align="center" size={56} color={C.muted}>→</Lbl>
    <Chip x={960} y={720} start={L(s, 1, 0.4)} color={C.violet} size={50} align="center">shrink the packs</Chip>
    <Lbl x={1245} y={718} start={L(s, 1, 0.6)} align="center" size={56} color={C.muted}>→</Lbl>
    <Chip x={1520} y={720} start={L(s, 1, 0.7)} color={C.primary} size={50} align="center">count what fits</Chip>
    <SignOff start={L(s, 2, 0.1)} text="Happy solving!" />
  </>
);
void [Dot, NEVER, PUR];
export type { Scene };
