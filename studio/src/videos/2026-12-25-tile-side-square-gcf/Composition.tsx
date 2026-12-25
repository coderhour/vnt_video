import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  Arrow, Badge, Box, Card, Choices, Chime, Chip, Grp, GRN, L, Lbl, MiniFloor, NEVER, OK, Ov, PC, PTile, pt, QCard, RED, Row, RowC, SLUG, SplitTable, T, TA, TB, TICK, VIO, win, INK, type Pt,
} from './parts';

export { SLUG };

const MUT = '#8a91a0';
const BAD = 'rgba(239,67,67,0.10)';

/** A split chip. kind: plain | ok | bad (red, crossed) | miss (dashed red) | lit (solid green). */
const SC: React.FC<{ x: number; y: number; w?: number; label: string; kind?: 'plain' | 'ok' | 'bad' | 'miss' | 'lit'; start?: number; end?: number; size?: number }> = ({ x, y, w = 150, label, kind = 'plain', start = -99, end, size = 46 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const col = kind === 'bad' || kind === 'miss' ? RED : kind === 'plain' ? INK : GRN;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: o, borderRadius: 18, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', background: kind === 'lit' ? GRN : kind === 'bad' ? BAD : '#fff', color: kind === 'lit' ? '#fff' : col, border: `5px ${kind === 'miss' ? 'dashed' : 'solid'} ${kind === 'plain' ? C.line : col}` }}>
      {label}
      {kind === 'bad' && <span>✗</span>}
    </div>
  );
};

const GRAY = '#e8ecf7';
/** Floor rectangle (units of u px) with a grid of square tiles of `side` units. */
const Tiles: React.FC<{ x: number; y: number; u: number; cols: number; rows: number; side: number; fill: string; edge: string }> = ({ x, y, u, cols, rows, side, fill, edge }) => (
  <>
    {Array.from({ length: cols * rows }, (_, i) => (
      <div key={i} style={{ position: 'absolute', left: x + (i % cols) * side * u, top: y + Math.floor(i / cols) * side * u, width: side * u, height: side * u, boxSizing: 'border-box', background: fill, border: `4px solid ${edge}`, borderRadius: 6 }} />
    ))}
  </>
);
const FloorFrame: React.FC<{ x: number; y: number; u: number }> = ({ x, y, u }) => (
  <div style={{ position: 'absolute', left: x - 4, top: y - 4, width: 18 * u + 8, height: 12 * u + 8, border: `6px solid ${INK}`, borderRadius: 8, boxSizing: 'border-box' }} />
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const t = L(scene, 0, 0.6);
  return (
    <>
      <FloorFrame x={600} y={200} u={40} />
      <Grp to={t}>
        <Tiles x={600} y={200} u={40} cols={4} rows={3} side={4} fill="#dbe7ff" edge="#3c83f6" />
        <div style={{ position: 'absolute', left: 1240, top: 200, width: 80, height: 480, background: 'rgba(239,67,67,0.45)', border: `4px solid ${RED}`, boxSizing: 'border-box' }} />
      </Grp>
      <Grp from={t}>
        <Tiles x={600} y={200} u={40} cols={3} rows={2} side={6} fill={C.primarySoft} edge={GRN} />
      </Grp>
      <Lbl x={960} y={110} start={-99} center w={300} size={64}>18</Lbl>
      <Lbl x={520} y={405} start={-99} center w={140} size={64}>12</Lbl>
      <Lbl x={960} y={730} start={-99} center w={900} size={48} color={MUT}>example floor: 18 × 12</Lbl>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <MiniFloor x={190} y={340} w={520} h={340} />
    <Lbl x={450} y={730} start={-99} center w={700} size={44} color={MUT}>a by b floor</Lbl>
    <QCard scene={scene} />
    <Choices x={900} y={470} w={300} start={(i) => L(scene, 2, 0.08 + 0.17 * i)} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0);
  const f = useCurrentFrame();
  return (
    <>
      <Row x={330} y={118} tex={String.raw`ab = 30^4,\ \gcd(a, b)\ \text{is a perfect square}`} size={48} start={-99} box={C.line} />
      <Grp to={t1}>
        <Tiles x={160} y={280} u={30} cols={3} rows={2} side={6} fill={C.primarySoft} edge={GRN} />
        <div style={{ position: 'absolute', left: 156, top: 276, width: 548, height: 368, border: `6px solid ${INK}`, borderRadius: 8, boxSizing: 'border-box' }} />
        <Lbl x={160} y={665} start={-99} size={44} color={MUT}>example floor: 18 × 12</Lbl>
        <Row x={880} y={280} tex={String.raw`18 = 6 \times 3`} size={64} start={L(scene, 0, 0.25)} />
        <Row x={880} y={390} tex={String.raw`12 = 6 \times 2`} size={64} start={L(scene, 0, 0.5)} />
        <Row x={880} y={500} tex={String.raw`\gcd(18, 12) = 6`} size={64} start={L(scene, 0, 0.75)} color={GRN} />
        <Lbl x={880} y={600} start={L(scene, 0, 0.8)} size={44} color={MUT}>greatest common factor = biggest tile side</Lbl>
      </Grp>
      <Grp from={t1} to={t2}>
        {[[420, 90, 4, 2], [960, 130, 9, 3], [1500, 220, 25, 5]].map(([cx, s, n, r], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx - s / 2, top: 540 - s, width: s, height: s, background: C.violetSoft, border: `6px solid ${VIO}`, borderRadius: 8, boxSizing: 'border-box', opacity: ease(f, t1 + 6 + i * 10, 10) }} />
            <Lbl x={cx} y={540 - s - 66} start={t1 + 6 + i * 10} center w={300} size={48} color={VIO}>side {n}</Lbl>
            <RowC x={cx} y={570} tex={`${n} = ${r}^2`} size={64} start={t1 + 10 + i * 10} w={400} />
          </div>
        ))}
        <Lbl x={960} y={700} start={t1 + 40} center w={1500} size={48} color={VIO}>the tile’s SIDE is one of these kinds of numbers</Lbl>
      </Grp>
      <Grp from={t2}>
        <Row x={560} y={330} tex={String.raw`(${TA}, ${TB})`} size={80} start={t2 + 6} box={GRN} />
        <Row x={1130} y={330} tex={String.raw`(${TB}, ${TA})`} size={80} start={t2 + 26} box={VIO} />
        <RowC x={960} y={325} tex={String.raw`\rightleftarrows`} size={100} start={t2 + 16} w={200} color={MUT} />
        <Lbl x={960} y={520} start={t2 + 44} center w={1200} size={60} color={VIO}>a ≠ b: two pairs</Lbl>
      </Grp>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} x={80} y={135} w={1250} size={42} />
    <Choices x={80} y={420} w={260} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ============================================================ sol1-share
const T12 = [2, 3, 5].flatMap((p, r) => [0, 1, 2, 3].map((k) => ({ p, k, r })));
const BX = { a: 120, b: 1400 };
const slot = (side: 'a' | 'b', s: number): Pt => [BX[side] + 44 + 110 * (s % 3), 380 + 110 * Math.floor(s / 3)];
/** Where tile (p,k) lives when shared: a gets all 2s and the first two 5s, b the 3s and the other 5s. */
const dest = (p: number, k: number): { side: 'a' | 'b'; to: Pt } => {
  if (p === 2) return { side: 'a', to: slot('a', k) };
  if (p === 3) return { side: 'b', to: slot('b', k) };
  return k < 2 ? { side: 'a', to: slot('a', 4 + k) } : { side: 'b', to: slot('b', 2 + k) };
};
const home = (p: number, k: number): Pt => [760 + 104 * k, 360 + 110 * [2, 3, 5].indexOf(p)];

const Share: SceneComponent = ({ scene }) => {
  const tShow = L(scene, 0, 0.62), tA = L(scene, 1, 0.25), tB = L(scene, 2, 0.1);
  return (
    <>
      <RowC x={960} y={110} tex={`30 = ${pt(2, '2')} \\times ${pt(3, '3')} \\times ${pt(5, '5')}`} size={64} start={L(scene, 0, 0.08)} />
      <RowC x={960} y={215} tex={`30^4 = ${pt(2, '2^4')} \\times ${pt(3, '3^4')} \\times ${pt(5, '5^4')}`} size={64} start={L(scene, 0, 0.4)} />
      <Box x={BX.a} y={340} w={400} h={270} letter="a" start={L(scene, 1, 0.05)} />
      <Box x={BX.b} y={340} w={400} h={270} letter="b" start={L(scene, 1, 0.1)} />
      {T12.map(({ p, k, r }, i) => {
        const d = dest(p, k);
        const [x, y] = home(p, k);
        const j = d.side === 'a' ? (p === 2 ? k : 4 + k) : p === 3 ? k : 2 + k;
        const st = (d.side === 'a' ? tA : tB) + j * 5;
        void r;
        return <PTile key={i} p={p} x={x} y={y} to={d.to} start={st} show={tShow + i * 3} />;
      })}
    </>
  );
};

// ============================================================ sol1-rules
const Rules: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.1), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0);
  const tiles = [2, 2, 2, 2, 5, 5];
  const g1 = [0, 1, 4], g2 = [2, 3, 5];
  const tgt = (i: number): Pt => {
    const gi = g1.indexOf(i);
    return gi >= 0 ? [330 + 120 * gi, 300] : [1000 + 120 * g2.indexOf(i), 300];
  };
  return (
    <>
      <Grp to={t3}>
        <RowC x={960} y={140} tex={`400 = ${pt(2, '2^4')} \\times ${pt(5, '5^2')}`} size={72} start={L(scene, 0, 0.3)} />
        {tiles.map((p, i) => <PTile key={i} p={p} x={560 + 120 * i} y={300} to={tgt(i)} start={t1} show={L(scene, 0, 0.45 + 0.06 * i)} size={100} />)}
        <RowC x={500} y={430} tex={String.raw`2 \times 2 \times 5 = 20`} size={56} start={t1 + 20} w={600} />
        <RowC x={1180} y={430} tex={String.raw`2 \times 2 \times 5 = 20`} size={56} start={t1 + 26} w={600} />
        <RowC x={960} y={540} tex={String.raw`20 \times 20 = 400`} size={72} start={L(scene, 1, 0.65)} color={GRN} />
        <Card x={280} y={690} w={1360} start={t2 + 6} color={GRN} size={50}>perfect square: every exponent is even (0 counts)</Card>
      </Grp>
      <Grp from={t3}>
        <RowC x={960} y={140} tex={String.raw`\gcd(a, b)`} size={96} start={t3 + 4} />
        <Lbl x={960} y={290} start={t3 + 14} center w={1200} size={52} color={MUT}>only what BOTH have</Lbl>
        <Box x={330} y={470} w={440} h={200} letter="a" start={t4} />
        <Box x={1150} y={470} w={440} h={200} letter="b" start={t4} />
        <PTile p={2} x={380} y={520} size={100} start={t4 + 6} ring={L(scene, 4, 0.5)} />
        {[0, 1, 2].map((i) => <PTile key={i} p={2} x={1180 + 130 * i} y={520} size={100} start={t4 + 10 + 4 * i} ring={i === 0 ? L(scene, 4, 0.5) : undefined} />)}
        <Ov><Arrow a={[500, 570]} b={[1170, 570]} start={L(scene, 4, 0.55)} color={PC[2]} /></Ov>
        <Lbl x={960} y={740} start={L(scene, 4, 0.7)} center w={1400} size={52} color={PC[2]}>one 2 = the smaller share</Lbl>
      </Grp>
    </>
  );
};

// ============================================================ sol1-splits
const SX = 220, SY = 325, CX = [0, 260, 540, 880];
const Splits: SceneComponent = ({ scene }) => (
  <>
    <Card x={330} y={125} w={1000} start={L(scene, 0, 0.1)} color={VIO} size={52}>smaller share must be even</Card>
    <SplitTable x={SX} y={SY} cx={CX} rowT={[L(scene, 1, 0.25), L(scene, 2, 0.25), L(scene, 3, 0.25), L(scene, 4, 0.1), L(scene, 4, 0.55)]} hdrT={L(scene, 0, 0.3)} hdr2T={L(scene, 1, 0.1)} dimT={L(scene, 5, 0.05)} />
    <Card x={1330} y={455} w={540} start={L(scene, 5, 0.25)} color={GRN} size={50}>3 good splits: a takes 0, 2 or 4</Card>
  </>
);

// ============================================================ sol1-test
const Test: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 2, 0);
  // same \colorbox before and after t2, so the rows never change height
  const box = (bg: string) => `\\kern-0.15em\\colorbox{${bg}}{$${pt(5, '5^2')}$}\\kern-0.15em`;
  const plain = box('#ffffff'), hi = box('#fbd5e6');
  const a = (five: string) => `${pt(2, '2^4')} \\times ${pt(3, '3^0')} \\times ${five} = 400`;
  const b = (five: string) => `${pt(2, '2^0')} \\times ${pt(3, '3^4')} \\times ${five} = 2025`;
  return (
    <>
      <Lbl x={110} y={184} start={L(scene, 0, 0.05)} size={80} color={GRN}>a</Lbl>
      <Lbl x={110} y={344} start={L(scene, 1, 0.05)} size={80} color={VIO}>b</Lbl>
      <Row x={230} y={170} tex={a(plain)} size={64} start={L(scene, 0, 0.1)} end={t2} box={GRN} />
      <Row x={230} y={330} tex={b(plain)} size={64} start={L(scene, 1, 0.1)} end={t2} box={VIO} />
      <Row x={230} y={170} tex={a(hi)} size={64} start={t2} box={GRN} />
      <Row x={230} y={330} tex={b(hi)} size={64} start={t2} box={VIO} />
      <RowC x={960} y={500} tex={String.raw`\gcd(400, 2025) = 5^2 = 25`} size={72} start={L(scene, 2, 0.3)} color={GRN} />
      <Lbl x={960} y={610} start={L(scene, 2, 0.55)} center w={1400} size={52} color={OK}>25 = 5 × 5 ✓ a perfect square</Lbl>
      <RowC x={960} y={705} tex={String.raw`400 \times 2025 = 810{,}000 = 30^4`} size={56} start={L(scene, 2, 0.8)} color={MUT} />
    </>
  );
};

// ============================================================ sol1-count
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = L(scene, 1, 0);
  const idx = (c: number) => {
    if (f < t) return -1;
    const s = f - t - [0, 80, 150][c];
    return Math.max(0, Math.min(2, Math.floor(s / 22)));
  };
  const labels = ['0 – 4', '2 – 2', '4 – 0'];
  return (
    <>
      {[2, 3, 5].map((p, c) => (
        <div key={p}>
          <PTile p={p} x={420 + c * 450} y={140} start={L(scene, 0, 0.05 + 0.1 * c)} size={100} />
          {labels.map((lb, j) => (
            <SC key={j} x={380 + c * 450} y={290 + 100 * j} w={180} label={lb} kind={idx(c) === j ? 'lit' : 'ok'} start={L(scene, 0, 0.15 + 0.1 * c + 0.05 * j)} />
          ))}
        </div>
      ))}
      <RowC x={960} y={650} tex={String.raw`3 \times 3 \times 3 = ?`} size={84} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} />
      <RowC x={880} y={650} tex={String.raw`3 \times 3 \times 3 =`} size={84} start={L(scene, 3, 0.02)} w={800} />
      <Badge x={1360} y={705} value="27" start={L(scene, 3, 0.12)} />
      <Chip x={1520} y={670} start={L(scene, 3, 0.3)} color={OK} solid size={52}>B</Chip>
      <Chime start={at(scene, 3, 1)} />
    </>
  );
};

// ============================================================ sol2-notice
const Notice: SceneComponent = ({ scene }) => {
  return (
    <>
      <SplitTable x={100} y={230} cx={[0, 200, 380, 700]} rowT={[0, 1, 2, 3, 4].map((i) => L(scene, 0, 0.05 + 0.08 * i))} hdrT={L(scene, 0, 0.05)} hdr2T={L(scene, 0, 0.1)} dimT={L(scene, 0, 0.5)} evenT={L(scene, 1, 0.1)} oddT={L(scene, 2, 0.55)} />
      <Row x={1100} y={215} tex={String.raw`\text{even} + \text{even} = 4`} size={56} start={L(scene, 2, 0.15)} color={OK} />
      <Row x={1100} y={305} tex={String.raw`\text{odd} + \text{odd} = 4`} size={56} start={L(scene, 2, 0.4)} color={RED} />
      <Card x={1100} y={440} w={760} start={L(scene, 3, 0.08)} size={46} color={GRN}>smaller share even</Card>
      <Card x={1100} y={570} w={760} start={L(scene, 3, 0.28)} size={46} color={GRN}>both shares even</Card>
      <Card x={1100} y={700} w={760} start={L(scene, 3, 0.5)} size={46} color={GRN}>a and b are perfect squares</Card>
      <Ov>
        <Arrow a={[1480, 535]} b={[1480, 568]} start={L(scene, 3, 0.2)} color={INK} w={7} />
        <Arrow a={[1480, 665]} b={[1480, 698]} start={L(scene, 3, 0.42)} color={INK} w={7} />
        <Arrow a={[1070, 745]} b={[1070, 625]} start={L(scene, 4, 0.2)} color={OK} w={8} />
        <Arrow a={[1070, 615]} b={[1070, 490]} start={L(scene, 4, 0.4)} color={OK} w={8} />
      </Ov>
    </>
  );
};

// ============================================================ sol2-count
const Count2: SceneComponent = ({ scene }) => {
  const e5 = L(scene, 5, 0);
  const e3 = L(scene, 3, 0);
  const chips = ['1', '2', '3', '4', '5', '6', '…', '20', '…', '900'];
  return (
    <>
      <Grp to={e5}>
        <RowC x={960} y={130} tex={`${TA} = k^2 \\qquad ${TB} = m^2`} size={72} start={L(scene, 0, 0.1)} />
        <RowC x={960} y={240} tex={String.raw`k^2 \times m^2 = 30^4`} size={72} start={L(scene, 0, 0.55)} />
        <RowC x={960} y={350} tex={String.raw`k \times m = 30^2 = 900`} size={72} start={L(scene, 1, 0.3)} color={GRN} />
        <Lbl x={1340} y={375} start={L(scene, 1, 0.1)} size={40} color={MUT}>square root of both sides</Lbl>
        <Grp from={L(scene, 2, 0)} to={e3}>
          <div style={{ position: 'absolute', left: 230, top: 520, display: 'flex', gap: 16 }}>
            {chips.map((c, i) => (
              <div key={i} style={{ fontSize: 52, fontWeight: 900, padding: '0 22px', lineHeight: '66px', borderRadius: 999, border: `5px solid ${c === '20' ? GRN : C.line}`, background: c === '20' ? GRN : '#fff', color: c === '20' ? '#fff' : INK }}>{c}</div>
            ))}
          </div>
          <Lbl x={230} y={450} start={L(scene, 2, 0.1)} size={44} color={MUT}>divisors of 900</Lbl>
          <RowC x={960} y={625} tex={`k = 20,\\ m = 45`} size={64} start={L(scene, 2, 0.5)} />
          <RowC x={960} y={725} tex={`${TA} = 400,\\ ${TB} = 2025`} size={64} start={L(scene, 2, 0.7)} />
        </Grp>
        <Grp from={e3}>
          <RowC x={380} y={500} tex={String.raw`900 =`} size={72} start={e3 + 6} w={400} />
          <RowC x={600} y={500} tex={pt(2, '2^2')} size={72} start={e3 + 10} w={200} />
          <RowC x={760} y={500} tex={String.raw`\times`} size={72} start={e3 + 10} w={100} />
          <RowC x={920} y={500} tex={pt(3, '3^2')} size={72} start={e3 + 14} w={200} />
          <RowC x={1080} y={500} tex={String.raw`\times`} size={72} start={e3 + 14} w={100} />
          <RowC x={1240} y={500} tex={pt(5, '5^2')} size={72} start={e3 + 18} w={200} />
          {[2, 3, 5].map((p, i) => <Lbl key={p} x={600 + 320 * i} y={610} start={L(scene, 3, 0.55 + 0.1 * i)} center w={300} size={46} color={PC[p]}>0, 1 or 2</Lbl>)}
          <Row x={600} y={725} tex={String.raw`3 \times 3 \times 3 = 27`} size={64} start={L(scene, 4, 0.1)} box={GRN} />
        </Grp>
      </Grp>
      <Card x={380} y={290} w={1160} start={L(scene, 5, 0.1)} size={56} color={GRN}>Spot the squares: ab is a perfect square</Card>
      <Card x={380} y={470} w={1160} start={L(scene, 5, 0.5)} size={56} color={VIO}>Share the primes: any product</Card>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ x: number; y: number; t0: number; t1: number; head: string; children: React.ReactNode }> = ({ x, y, t0, t1, head, children }) => {
  const f = useCurrentFrame();
  const o = win(f, t0) * (1 - 0.6 * ease(f, t1, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <Lbl x={30} y={14} start={-99} size={56} color={RED} weight={900}>{head}</Lbl>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const pair = (a: number, b: number) => `${a} – ${b}`;
  return (
    <>
      <TrapCard x={60} y={115} t0={l(0)} t1={l(1)} head="A · 8">
        <SC x={30} y={110} w={170} label={pair(0, 4)} kind="ok" start={l(0, 0.2)} />
        <SC x={230} y={110} w={170} label={pair(2, 2)} kind="miss" start={l(0, 0.55)} />
        <SC x={430} y={110} w={170} label={pair(4, 0)} kind="ok" start={l(0, 0.3)} />
        <Row x={30} y={220} tex={String.raw`2 \times 2 \times 2 = 8`} size={64} start={l(0, 0.4)} />
      </TrapCard>
      <TrapCard x={970} y={115} t0={l(1)} t1={l(2)} head="E · 125">
        {[[0, 4], [1, 3], [2, 2], [3, 1], [4, 0]].map(([a, b], i) => (
          <SC key={i} x={20 + i * 168} y={110} w={158} size={42} label={pair(a, b)} kind={i % 2 === 1 && f >= l(1, 0.6) ? 'bad' : 'ok'} start={l(1, 0.1 + 0.06 * i)} />
        ))}
        <Row x={30} y={220} tex={String.raw`5 \times 5 \times 5 = 125`} size={64} start={l(1, 0.4)} />
      </TrapCard>
      <TrapCard x={60} y={480} t0={l(2)} t1={l(4)} head="C · 64">
        <Lbl x={30} y={110} start={l(2, 0.1)} size={44} color={MUT}>a takes</Lbl>
        <SC x={190} y={104} w={110} label="0" kind="miss" start={l(3, 0.15)} />
        {[1, 2, 3, 4].map((n, i) => (
          <SC key={n} x={320 + i * 130} y={104} w={110} label={`${n}`} kind={f >= l(3, 0.45) && n % 2 === 1 ? 'bad' : 'plain'} start={l(2, 0.15 + 0.08 * i)} />
        ))}
        <Row x={30} y={180} tex={String.raw`4 \times 4 \times 4 = 64`} size={64} start={l(2, 0.55)} />
        <Lbl x={30} y={262} start={l(3, 0.5)} size={44} color={RED}>1 and 3 are odd</Lbl>
      </TrapCard>
      <TrapCard x={970} y={480} t0={l(4)} t1={NEVER} head="D · 81">
        <Row x={30} y={95} tex={String.raw`3^4 = 81`} size={72} start={l(4, 0.2)} />
        <Lbl x={30} y={205} start={l(4, 0.55)} size={44} color={RED}>4 = copies of each prime</Lbl>
        <Row x={520} y={95} tex={String.raw`3^3`} size={72} start={l(5, 0.15)} />
        <Lbl x={30} y={260} start={l(5, 0.4)} size={44} color={GRN}>3 primes: 2, 3, 5</Lbl>
      </TrapCard>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} size={size}>
    <Tex tex={String.raw`ab = 6^5`} size={size} />, <Tex tex={String.raw`\gcd(a, b)`} size={size} /> is a perfect square. How many ordered pairs <Tex tex="(a, b)" size={size} />?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.25);
  return (
    <>
      <VCard x={260} y={170} w={1400} size={56} start={-99} />
      <RowC x={960} y={430} tex={String.raw`ab = 6^5`} size={130} start={L(scene, 0, 0.5)} end={t1} />
      <RowC x={960} y={430} tex={String.raw`ab = 6^{\textcolor{#ef4343}{5}}`} size={130} start={t1} />
      <Lbl x={960} y={610} start={t1 + 10} center w={800} size={72} color={RED}>odd exponent</Lbl>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={200} w={1150} size={52} start={-99} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VX = (i: number) => 360 + 240 * i;
const VS = [0, 1, 2, 2, 1, 0];
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <RowC x={960} y={105} tex={`6^5 = ${pt(2, '2^5')} \\times ${pt(3, '3^5')}`} size={72} start={l(0, 0.3)} />
      <Lbl x={40} y={325} start={l(2, 0.05)} size={48} color={MUT}>smaller<br />share</Lbl>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i}>
          <SC x={VX(i) - 90} y={240} w={180} label={`${i} – ${5 - i}`} kind={f < l(2, 0.6) ? 'plain' : i === 1 || i === 4 ? 'bad' : i === 2 && f >= l(4, 0) ? 'lit' : 'ok'} start={l(1, 0.05 + 0.12 * i)} />
          <RowC x={VX(i)} y={335} tex={`${VS[i]}`} size={72} start={l(2, 0.1 + 0.08 * i)} color={i === 1 || i === 4 ? RED : INK} w={200} />
        </div>
      ))}
      <Lbl x={960} y={450} start={l(3, 0.1)} center w={900} size={56} color={OK}>4 good splits</Lbl>
      <RowC x={960} y={525} tex={String.raw`4 \times 4 = 16`} size={96} start={l(3, 0.5)} color={OK} />
      <Card x={240} y={700} w={1440} start={l(4, 0.1)} size={46} color={RED}>Split 2 – 3: smaller share 2 is even ✓, other share 3 is odd</Card>
      <Chime start={at(scene, 3, 0.95)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Box x={BX.a} y={340} w={400} h={270} letter="a" start={-99} />
    <Box x={BX.b} y={340} w={400} h={270} letter="b" start={-99} />
    {T12.map(({ p, k }, i) => {
      const d = dest(p, k);
      return <PTile key={i} p={p} x={d.to[0]} y={d.to[1]} start={L(scene, 0, 0.05) + i * 4} />;
    })}
    <RowC x={960} y={120} tex={String.raw`\gcd(a, b)\text{: the smaller share of each prime}`} size={64} start={L(scene, 1, 0.1)} w={1700} />
    <RowC x={960} y={430} tex={String.raw`3 \times 3 \times 3`} size={84} start={L(scene, 1, 0.55)} color={GRN} />
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-share': Share,
  'sol1-rules': Rules,
  'sol1-splits': Splits,
  'sol1-test': Test,
  'sol1-count': Count,
  'sol2-notice': Notice,
  'sol2-count': Count2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: a big a × b floor with one square corner tile "?". No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How Many</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Floors?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 560 }}>
      <MiniFloor x={110} y={120} w={480} h={380} q={-99} ls={96} />
      <div style={{ position: 'absolute', left: 110, top: 280, width: 480, textAlign: 'center' }}>
        <Tex tex={String.raw`a \times b = 30^4`} size={58} />
      </div>
    </div>
  </ThumbFrame>
);
void [GRAY, SC];
