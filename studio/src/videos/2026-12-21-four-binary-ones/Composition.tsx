import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMB, BLU, CHIME, Card, Chime, Fx, LTable, NEVER, Pl, RED, Row, SLATE, SLUG, Say, TICK, tG, tP, tR, type TRow } from './parts';
import { Block, Friend, Ghost, Grid10, GREENS, PC, ScoreTile, U, VALS, Weights, isGreen, kOf, cxOf } from './weights';

export { SLUG };

const G = C.primary;
const V = C.violet;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const gs = (s: React.ReactNode) => <span style={{ color: G }}>{s}</span>;
const ps = (s: React.ReactNode) => <span style={{ color: V }}>{s}</span>;
const colAt = (a: (k: number) => number, b: (k: number) => number) => (v: number) => {
  const gi = GREENS.indexOf(v);
  if (gi >= 0) return a(gi);
  return b([512, 128, 32, 8, 2].indexOf(v) >= 0 ? [2, 8, 32, 128, 512].indexOf(v) : 0);
};

// ---------- question text + choices ----------
const hlStyle = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const QP: React.FC<{ size?: number; m1?: number; m2?: number }> = ({ size = 54, m1 = NEVER, m2 = NEVER }) => {
  const f = useCurrentFrame();
  const a = ease(f, m1, 18);
  const b = ease(f, m2, 18);
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      How many positive integers <span style={hlStyle(a)}>up to 1000</span> are <span style={hlStyle(a)}>multiples of 3</span> and have <span style={hlStyle(b)}>exactly four 1s</span> when written in <span style={hlStyle(b)}>base 2</span>?
    </div>
  );
};
const CH = ['70', '90', '100', '105', '210'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: (i: number) => [number, number]; size?: number; w?: number; gap?: number }> = ({ x, y, start, lit, size = 60, w = 290, gap = 28 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const [a, b] = lit ? lit(i) : [NEVER, NEVER];
        const on = f >= a && f < b;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: on ? C.primarySoft : C.card, border: `5px solid ${on ? G : 'transparent'}`, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const lifts = [2, 4, 16, 128];
  const lift: Record<number, [number]> = {};
  lifts.forEach((v, i) => (lift[v] = [t(0, 0.52 + i * 0.09)]));
  const f = useCurrentFrame();
  const s = pop(f, t(0, 0.9));
  return (
    <>
      <Weights y={400} lift={lift} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: 560, width: 800, top: 170, textAlign: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, color: C.ink }}>= 150</div>
      )}
      <Friend x={780} y={640} start={t(1, 0.1)} color="#8a91a0" />
      <Friend x={960} y={640} start={t(1, 0.2)} color="#8a91a0" />
      <Friend x={1140} y={640} start={t(1, 0.3)} color="#8a91a0" />
      <Pl cx={960} y={540} start={t(1, 0.4)} color={BLU} size={64}>÷ 3 ?</Pl>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const fr = [0.04, 0.24, 0.42, 0.6, 0.8, 1.2];
  return (
    <>
      <Card x={100} y={110} w={1720} start={6}>
        <div style={{ padding: '18px 40px' }}>
          <QP size={56} m1={t(1, 0.5)} m2={t(2, 0.4)} />
        </div>
      </Card>
      <Chips x={150} y={520} start={(i) => t(3, Math.max(0, fr[i] - 0.06))} lit={(i) => [t(3, fr[i]), t(3, Math.min(fr[i + 1], 0.98))]} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const ones = [128, 16, 4, 2];
  const lift: Record<number, [number]> = {};
  [2, 4, 16, 128].forEach((v, i) => (lift[v] = [t(2, 0.3 + i * 0.13)]));
  const o2 = t(2, 0);
  return (
    <>
      <Say x={960} y={150} w={1400} start={t(0, 0.05)} size={56} weight={900} color={SLATE} align="center">base 2 place values</Say>
      <Weights y={330} popAt={(v) => t(0, 0.1 + kOf(v) * 0.075)} lift={lift} />
      {VALS.map((v) => (
        <U key={v} v={v} y={450} start={t(1, 0.05 + kOf(v) * 0.03)} size={72} color={ones.includes(v) ? C.ink : '#b0b6c3'}>{ones.includes(v) ? '1' : '0'}</U>
      ))}
      <Pl cx={960} y={580} start={t(1, 0.45)} out={o2} color={G} size={56}>1 = use this weight</Pl>
      <Row x={380} y={560} tex="150 = 10010110_{2}" size={76} start={t(2, 0.08)} />
      <Pl cx={1480} y={575} start={t(2, 0.5)} color={G} size={52}>four 1s</Pl>
      <Row x={380} y={665} tex="128 + 16 + 4 + 2 = 150" size={68} start={t(2, 0.6)} />
      <Pl cx={960} y={770} start={t(3, 0.15)} color={BLU} size={52}>total = multiple of 3</Pl>
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130}>
      <div style={{ padding: '14px 28px' }}>
        <QP size={50} />
      </div>
    </Card>
    <Chips x={80} y={520} start={() => -100} size={48} w={212} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-rem ==============================
const Rem: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const colorAt = (v: number) => {
    const g = GREENS.indexOf(v);
    if (g >= 0) return t(4, 0.1 + g * 0.15);
    return t(5, 0.1 + [2, 8, 32, 128, 512].indexOf(v) * 0.15);
  };
  const o5 = t(4, 0);
  const tags: [number, string, number][] = [[1, 'r 1', 0.05], [2, 'r 2', 0.3], [4, 'r 1', 0.52], [8, 'r 2', 0.75]];
  return (
    <>
      <Pl cx={1100} y={140} start={t(0, 0.2)} out={o5} color={BLU} size={56}>÷ 3 → remainder</Pl>
      <Weights y={330} colorAt={colorAt} />
      {tags.map(([v, s, p]) => (
        <U key={v} v={v} y={455} start={t(1, p)} out={o5} color={v === 1 || v === 4 ? G : V} size={60}>{s}</U>
      ))}
      <Fx start={t(2, 0)} out={t(3, 0)}>
        <Row x={960} y={600} center tex="\mathrm{r}\,1 \xrightarrow{\;\times 2\;} \mathrm{r}\,2" size={84} start={t(2, 0.1)} />
      </Fx>
      <Fx start={t(3, 0)} out={o5}>
        <Row x={960} y={600} center tex="\mathrm{r}\,2 \xrightarrow{\;\times 2\;} 2 \times 2 = 4 \to \mathrm{r}\,1" size={76} start={t(3, 0.1)} />
      </Fx>
      <Pl cx={700} y={620} start={t(4, 0.45)} color={G} size={60}>remainder 1</Pl>
      <Pl cx={1250} y={620} start={t(5, 0.45)} color={V} size={60}>remainder 2</Pl>
    </>
  );
};

// ============================== sol1-split ==============================
const Split: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X = <span style={{ color: RED }}>✗</span>;
  const OKm = <span style={{ color: C.green }}>✓</span>;
  const rows: TRow[] = [
    { cells: [gs('4'), ps('0'), '4 → r 1', X], start: t(2, 0.08), cellAt: t(2, 0.3) },
    { cells: [gs('3'), ps('1'), '3 + 2 = 5 → r 2', X], start: t(2, 0.42), cellAt: t(2, 0.8) },
    { cells: [gs('2'), ps('2'), '2 + 4 = 6', OKm], start: t(3, 0.1), cellAt: t(3, 0.6), hl: 'rgba(33,196,93,0.18)' },
    { cells: [gs('1'), ps('3'), '1 + 6 = 7 → r 1', X], start: t(4, 0.1), cellAt: t(4, 0.3) },
    { cells: [gs('0'), ps('4'), '8 → r 2', X], start: t(4, 0.5), cellAt: t(4, 0.8) },
  ];
  const lift: Record<number, [number]> = {};
  [1, 4, 2, 8].forEach((v, i) => (lift[v] = [t(5, 0.1 + i * 0.13)]));
  const colored = () => -100;
  return (
    <>
      <Weights y={715} h={100} colorAt={colored} lift={lift} />
      <LTable x={60} y={130} widths={[190, 210, 520, 150]} heads={['greens', 'purples', 'remainder sum', '÷3?']} rows={rows} rowH={84} size={50} headStart={t(0, 0.2)} />
      <Pl cx={1560} y={170} start={t(1, 0.3)} color={G} size={52}>green +1</Pl>
      <Pl cx={1560} y={260} start={t(1, 0.6)} color={V} size={52}>purple +2</Pl>
      <Row x={1150} y={400} tex={`${tG('1')} + ${tG('4')} + ${tP('2')} + ${tP('8')} = 15 = 3 \\times 5`} size={48} start={t(5, 0.62)} />
      <Pl cx={1540} y={520} start={t(6, 0.2)} color={BLU} size={52}>2 greens + 2 purples</Pl>
    </>
  );
};

// ============================== sol1-count ==============================
const GP: [string, number][][] = [
  [['1–4', 0], ['1–16', 0], ['1–64', 0], ['1–256', 0]],
  [['4–16', 0], ['4–64', 0], ['4–256', 0]],
  [['16–64', 0], ['16–256', 0]],
  [['64–256', 1]],
];
const Count: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const lift: Record<number, [number, number?][]> = {};
  const add = (v: number, a: number, b?: number) => ((lift[v] ??= []).push([a, b]));
  GREENS.forEach((v, i) => add(v, t(0, 0.5 + i * 0.07), t(3, 0)));
  [2, 8, 32, 128, 512].forEach((v, i) => add(v, t(2, 0.25 + i * 0.07), t(3, 0)));
  [512, 256, 128, 64].forEach((v, i) => add(v, t(4, 0.1 + i * 0.1), t(5, 0)));
  const leftOut = t(3, 0);
  const gridOut = t(4, 0);
  return (
    <>
      <Weights y={715} h={100} colorAt={() => -100} lift={lift} />
      <Ghost y={715} h={100} start={t(5, 0.1)} out={t(6, 0)} />
      <Fx start={t(0, 0.3)} out={leftOut}>
        <Say x={100} y={112} start={t(0, 0.4)} size={56} weight={900} color={G} w={700}>green pairs</Say>
        {GP.map((row, k) =>
          row.map(([txt, hot], j) => <PC key={txt} x={100 + j * 206} y={185 + k * 82} text={txt} start={t(1, 0.03 + k * 0.17 + j * 0.03)} hot={!!hot} />),
        )}
        {[4, 3, 2, 1].map((n, k) => (
          <Say key={k} x={100 + GP[k].length * 206 + 6} y={188 + k * 82} start={t(1, 0.1 + k * 0.17)} size={56} weight={900} color={SLATE} w={160}>{`← ${n}`}</Say>
        ))}
        <Row x={100} y={525} tex="4 + 3 + 2 + 1 = 10" size={72} start={t(1, 0.82)} />
      </Fx>
      <Pl cx={1520} y={200} start={t(2, 0.1)} out={leftOut} color={V} size={56}>purple: 10 pairs</Pl>
      <Say x={1180} y={300} w={640} start={t(2, 0.35)} size={50} weight={900} color={V} out={leftOut} align="center">2–8 · 2–32 · … · 128–512</Say>
      <Say x={450} y={355} w={330} start={t(3, 0.02)} out={gridOut} size={48} weight={900} color={G} align="center">green pairs ↓</Say>
      <Say x={885} y={92} w={400} start={t(3, 0.02)} out={gridOut} size={48} weight={900} color={V} align="center">purple pairs →</Say>
      <Grid10 x={800} y={150} rowAt={(r) => t(3, 0.08 + r * 0.04)} color={() => BLU} out={gridOut} />
      <Fx start={t(3, 0.66)} out={gridOut}>
        <Row x={1370} y={290} tex="10 \times 10" size={92} />
        <Row x={1370} y={410} tex="= 100" size={104} />
      </Fx>
      <Row x={330} y={540} tex={`512 + 256 + 128 + 64 = 960 \\le 1000 \\;\\checkmark`} size={72} start={t(4, 0.38)} out={t(5, 0)} />
      <Pl cx={1000} y={560} start={t(5, 0.25)} out={t(6, 0)} color={RED} size={64}>1024 &gt; 1000 ✗</Pl>
      <ChoiceBadge start={t(6, 0.75)} chimeAt={t(6, 0.98)} />
    </>
  );
};

const ChoiceBadge: React.FC<{ start: number; chimeAt: number }> = ({ start, chimeAt }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime at={chimeAt} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: 560, width: 800, top: 300, display: 'flex', justifyContent: 'center', transform: `scale(${s})` }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 60, padding: '10px 70px', fontSize: 150, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>C · 100</div>
        </div>
      )}
    </>
  );
};

// ============================== sol2-sign ==============================
const Sign: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const lift: Record<number, [number, number?]> = {};
  [2, 4, 16, 128].forEach((v, i) => (lift[v] = [t(5, 0.4 + i * 0.1), t(6, 0)]));
  const tagOut = t(3, 0);
  const o6 = t(5, 0);
  const o7 = t(6, 0);
  const ones = [128, 16, 4, 2];
  const tiles: [string, string][] = [['4', '4 green'], ['2', '3G + 1P'], ['0', '2G + 2P'], ['−2', '1G + 3P'], ['−4', '4 purple']];
  return (
    <>
      <Weights y={330} colorAt={() => -100} lift={lift} />
      <Fx start={t(0, 0.3)} out={t(2, 0.9)}>
        <Row x={250} y={170} tex="2 = 3 - 1" size={84} start={t(0, 0.35)} />
        <Row x={720} y={170} tex="8 = 9 - 1" size={84} start={t(1, 0.1)} />
        <Row x={1190} y={170} tex="32 = 33 - 1" size={84} start={t(1, 0.55)} />
      </Fx>
      {[8, 2, 32, 128, 512].map((v, i) => (
        <U key={v} v={v} y={450} start={t(2, 0.25 + i * 0.06)} out={tagOut} color={V} size={60}>−1</U>
      ))}
      {GREENS.map((v, i) => (
        <U key={v} v={v} y={450} start={t(2, 0.6 + i * 0.06)} out={tagOut} color={G} size={60}>+1</U>
      ))}
      <Say x={960} y={705} w={1700} size={44} weight={800} color={SLATE} align="center" start={t(3, 0.3)} out={t(4, 0.5)}>score = (+1s) + (−1s) · G = greens, P = purples</Say>
      {tiles.map(([v, lab], k) => (
        <ScoreTile key={k} x={275 + k * 280} y={490} v={v} label={lab} start={t(3, 0.05 + k * 0.15)} circle={k === 2 ? t(4, 0.15) : undefined} dimAt={k === 2 ? undefined : t(4, 0.15)} out={o6} color={k === 2 ? G : BLU} />
      ))}
      <Row x={960} y={690} center tex="10 \times 10 = 100" size={84} start={t(4, 0.6)} out={o6} />
      {VALS.map((v) => (
        <U key={v} v={v} y={450} start={t(5, 0.05 + kOf(v) * 0.02)} out={o7} size={72} color={ones.includes(v) ? C.ink : '#b0b6c3'}>{ones.includes(v) ? '1' : '0'}</U>
      ))}
      {VALS.filter((v) => v <= 128).map((v) => (
        <U key={v} v={v} y={545} start={t(5, 0.2 + kOf(v) * 0.04)} out={o7} size={72} color={kOf(v) % 2 === 0 ? G : V}>{kOf(v) % 2 === 0 ? '+' : '−'}</U>
      ))}
      <Row x={960} y={650} center tex={`(-1) + (+1) + (+1) + (-1) = 0 \\;\\checkmark`} size={68} start={t(5, 0.68)} out={o7} />
      <Fx start={t(6, 0)} out={t(7, 0)}>
        <Say x={960} y={500} w={1600} size={58} weight={900} align="center" start={t(6, 0.12)} color={BLU}>Base 10: 10 = 11 − 1 → the 11 test</Say>
        <Row x={960} y={610} center tex="121:\; 1 - 2 + 1 = 0 \;\to\; 121 = 11 \times 11" size={64} start={t(6, 0.5)} />
      </Fx>
      <Fx start={t(7, 0)}>
        <Card x={240} y={490} w={1440} h={250} start={t(7, 0.05)} color={BLU} />
        <Say x={960} y={515} w={1400} size={68} weight={900} align="center" start={t(7, 0.1)}>base = divisor − 1</Say>
        <Say x={960} y={620} w={1400} size={56} weight={900} align="center" color={BLU} start={t(7, 0.35)}>→ add and subtract every other digit</Say>
      </Fx>
    </>
  );
};

// ============================== traps ==============================
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const lift: Record<number, [number, number?][]> = {};
  const add = (v: number, a: number, b?: number) => ((lift[v] ??= []).push([a, b]));
  [128, 16, 4, 2].forEach((v, i) => add(v, t(0, 0.4 + i * 0.1), t(2, 0)));
  [1, 4, 2, 8].forEach((v, i) => add(v, t(3, 0.3 + i * 0.08), t(4, 0)));
  const oB = t(5, 0);
  const chip = (txt: string, a: number, b?: number) => (
    <Pl cx={1580} y={110} start={a} out={b} color={RED} size={52}>{txt}</Pl>
  );
  const bg = (r: number) => (r === 9 ? RED : BLU);
  return (
    <>
      <Weights y={280} h={100} colorAt={() => -100} lift={lift} out={oB} />
      {/* E */}
      <Fx start={t(0, 0)} out={t(2, 0)}>
        {chip('E · 210 ✗', t(0, 0.05))}
        <Say x={960} y={405} w={1200} size={56} weight={900} color={SLATE} align="center" start={t(0, 0.25)}>pick any 4 of 10 weights</Say>
        <Row x={960} y={490} center tex="\dfrac{10 \cdot 9 \cdot 8 \cdot 7}{4 \cdot 3 \cdot 2 \cdot 1} = 210" size={84} start={t(0, 0.4)} />
        <Pl cx={960} y={730} start={t(1, 0.2)} color={RED} size={60}>forgot ÷ 3</Pl>
      </Fx>
      {/* A */}
      <Fx start={t(2, 0)} out={t(4, 0)}>
        {chip('A · 70 ✗', t(2, 0.05))}
        <Row x={960} y={430} center tex="210 \div 3 = 70" size={100} start={t(2, 0.3)} />
        <Pl cx={960} y={580} start={t(2, 0.55)} color={AMB} size={60}>guess: one in three</Pl>
        <Pl cx={960} y={690} start={t(3, 0.6)} color={C.green} size={60}>real count: 100</Pl>
      </Fx>
      {/* D */}
      <Fx start={t(4, 0)} out={t(5, 0)}>
        {chip('D · 105 ✗', t(4, 0.05))}
        <Row x={960} y={430} center tex="210 \div 2 = 105" size={100} start={t(4, 0.3)} />
        <Pl cx={960} y={580} start={t(4, 0.55)} color={AMB} size={60}>guess: half</Pl>
      </Fx>
      {/* B */}
      <Fx start={t(5, 0)}>
        {chip('B · 90 ✗', t(5, 0.05))}
        <Say x={80} y={130} w={600} size={52} weight={900} color={G} start={t(5, 0.1)}>green pairs</Say>
        {GP.map((row, k) =>
          row.map(([txt, hot], j) => (
            <PC key={txt} x={80 + j * 206} y={200 + k * 90} text={txt} start={k < 3 ? t(5, 0.15 + k * 0.12 + j * 0.03) : t(6, 0.1)} hot={!!hot && false} cross={k === 3 ? t(6, 0.25) : undefined} color={k === 3 ? RED : G} />
          )),
        )}
        <Row x={80} y={570} tex="4 + 3 + 2 = 9" size={72} start={t(5, 0.62)} />
        <Row x={80} y={680} tex="9 \times 10 = 90" size={84} start={t(5, 0.78)} />
        <Say x={1180} y={170} w={500} size={48} weight={900} color={V} align="center" start={t(5, 0.3)}>purple pairs →</Say>
        <Grid10 x={1180} y={240} cell={44} gap={6} rows={10} rowAt={(r) => (r < 9 ? t(5, 0.3 + r * 0.045) : t(6, 0.35))} color={bg} rowOut={(r) => (r === 9 ? t(6, 0.7) : undefined)} />
      </Fx>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const lift: Record<number, [number]> = {};
  [1, 8, 64].forEach((v, i) => (lift[v] = [t(0, 0.6 + i * 0.12)]));
  return (
    <>
      <Weights y={300} colorAt={() => -100} lift={lift} />
      <Card x={210} y={500} w={1500} start={t(1, 0.1)} color={BLU}>
        <div style={{ padding: '20px 40px', fontSize: 56, fontWeight: 700, lineHeight: 1.4, textAlign: 'center' }}>
          How many multiples of 3 up to 1000 have <span style={{ color: BLU, fontWeight: 900 }}>exactly three 1s</span> in base 2?
        </div>
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130} color={BLU}>
      <div style={{ padding: '20px 36px', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
        How many multiples of 3 up to 1000 have <span style={{ color: BLU, fontWeight: 900 }}>exactly three 1s</span> in base 2?
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const lift: Record<number, [number, number?]> = {};
  [1, 4, 16].forEach((v, i) => (lift[v] = [t(2, 0.1 + i * 0.1), t(4, 0)]));
  [2, 8, 32].forEach((v, i) => (lift[v] = [t(2, 0.5 + i * 0.1), t(3, 0)]));
  const lift3: Record<number, [number, number?]> = {};
  [512, 256, 128].forEach((v, i) => (lift3[v] = [t(4, 0.1 + i * 0.08)]));
  const dim: Record<number, [number, number?]> = { 64: [t(3, 0.2), t(4, 0)], 256: [t(3, 0.2), t(4, 0)] };
  const o4 = t(3, 0);
  const slots = [0, 1, 3, 4];
  const vals = ['3', '1', '−1', '−3'];
  const labs = ['3 green', '2G + 1P', '1G + 2P', '3 purple'];
  return (
    <>
      <Weights y={200} h={100} colorAt={() => -100} lift={{ ...lift, ...lift3 }} dim={dim} />
      <Say x={960} y={318} w={1700} size={44} weight={800} color={SLATE} align="center" start={t(0, 0.1)} out={o4}>score = (+1s) + (−1s) · G = greens, P = purples</Say>
      {slots.map((s, k) => (
        <ScoreTile key={k} x={275 + s * 280} y={380} v={vals[k]} label={labs[k]} start={t(0, 0.2 + k * 0.17)} out={o4} circle={k === 0 || k === 3 ? t(1, 0.55) : undefined} color={BLU} />
      ))}
      <ScoreTile x={275 + 2 * 280} y={380} v="0" label="not possible" start={t(1, 0.05)} strike={t(1, 0.3)} dashed out={o4} lw={300} />
      <Fx start={t(2, 0)} out={o4}>
        <Say x={90} y={598} w={250} size={48} weight={900} color={G} start={t(2, 0.15)}>3 greens</Say>
        <Row x={360} y={590} tex={`${tG('1')} + ${tG('4')} + ${tG('16')} = 21 = 3 \\times 7`} size={60} start={t(2, 0.25)} />
        <Say x={90} y={698} w={250} size={48} weight={900} color={V} start={t(2, 0.55)}>3 purples</Say>
        <Row x={360} y={690} tex={`${tP('2')} + ${tP('8')} + ${tP('32')} = 42 = 3 \\times 14`} size={60} start={t(2, 0.62)} />
      </Fx>
      <Fx start={t(3, 0)} out={t(4, 0)}>
        <Row x={960} y={400} center tex="\binom{5}{3} = \binom{5}{2} = 10" size={104} start={t(3, 0.15)} />
        <Pl cx={960} y={580} start={t(3, 0.5)} color={BLU} size={60}>pick 3 = leave out 2</Pl>
      </Fx>
      <Row x={330} y={430} tex="512 + 256 + 128 = 896 \le 1000 \;\checkmark" size={72} start={t(4, 0.12)} />
      <Row x={960} y={560} center tex="10 + 10 = 20" size={104} start={t(4, 0.72)} />
      <Answer x={1650} y={640} value="20" start={t(4, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Weights y={300} colorAt={() => -100} />
      {VALS.map((v) => (
        <U key={v} v={v} y={425} start={t(0, 0.1 + kOf(v) * 0.07)} size={76} color={isGreen(v) ? G : V}>{isGreen(v) ? '1' : '2'}</U>
      ))}
      <Say x={1096} y={525} w={1500} start={t(0, 0.8)} size={48} weight={800} color={SLATE} align="center">remainder when divided by 3</Say>
      <Card x={210} y={595} w={1500} h={200} start={t(1, 0.15)} color={BLU} />
      <Say x={960} y={615} w={1400} start={t(1, 0.2)} size={56} weight={900} align="center">Repeating remainders turn a divisibility test into a counting problem.</Say>
      <SignOff start={t(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
void tR;
void cxOf;
void colAt;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rem': Rem,
  'sol1-split': Split,
  'sol1-count': Count,
  'sol2-sign': Sign,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
const TB = 120;
const TG = 12;
export const Thumb: React.FC = () => {
  const picked = [2, 4, 16, 128];
  const rows = [[512, 256, 128, 64, 32], [16, 8, 4, 2, 1]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="h" style={{ color: RED }}>70?</span>]}>
      <div style={{ position: 'relative', width: 670, height: 560 }}>
        {rows.map((r, ri) =>
          r.map((v, ci) => {
            const p = picked.includes(v);
            return (
              <div key={v} style={{ position: 'absolute', left: 10 + ci * (TB + TG), top: 90 + ri * 210 }}>
                <Block label={String(v)} w={TB} h={TB} fill="#e6e8ee" border={p ? G : '#b9bfcc'} borderW={p ? 9 : 4} lift={p ? 36 : 0} size={50} />
              </div>
            );
          }),
        )}
        <div style={{ position: 'absolute', left: 0, width: 670, top: 440, textAlign: 'center', fontSize: 100, fontWeight: 900 }}>= 150</div>
      </div>
    </ThumbFrame>
  );
};
