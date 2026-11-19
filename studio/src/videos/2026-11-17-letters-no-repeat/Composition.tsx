import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32 } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Mark } from '../../lib/ui';
import { AMB, Bin, CHIME, Card, Chime, ERR, Eq, GRN, MarkIcon, OK, Row, SLUG, Say, SlotRow, TICK, Tag, Tile, VALS, VIO, Vis, groupOf, pairsOf, rowsOf } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const GREY = '#8a91a0';

// ---------- answer-choice row (A-E), centred ----------
const ChRow: React.FC<{ x?: number; y: number; start: (i: number) => number; size?: number; centre?: boolean; pulse?: (i: number) => number }> = ({ x = 0, y, start, size = 56, centre = true, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: centre ? 1920 : undefined, display: 'flex', justifyContent: centre ? 'center' : 'flex-start', gap: 22 }}>
      {VALS.map((v, i) => {
        const p = ease(f, start(i), 10);
        const q = pulse ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 16)))) : 0;
        return (
          <div key={v} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${1 + 0.12 * q})`, background: C.card, outline: q > 0.05 ? `4px solid rgba(124,92,255,${q})` : undefined, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Prompt: React.FC<{ size: number }> = () => <>How many arrangements of the letters <span style={{ whiteSpace: 'nowrap' }}>A, A, A, B, B, B, C</span> have no two identical letters next to each other?</>;

// ---------- shared layout for the sorting shelf ----------
type P = { x: number; y: number; k: number };
const mix = (a: P, b: P, p: number): P => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, k: a.k + (b.k - a.k) * p });
const BIN0 = { x: 70, y: 150, w: 278, h: 200 };
const BIN1 = { x: 370, y: 150, w: 278, h: 310 };
const BIN2 = { x: 1400, y: 150, w: 450, h: 380 };
const binPos = (g: number, gi: number): P => {
  if (g === 0) return { x: BIN0.x + 14, y: BIN0.y + 66 + gi * 58, k: 0.7 };
  if (g === 1) return { x: BIN1.x + 14, y: BIN1.y + 66 + gi * 58, k: 0.7 };
  const col = Math.floor(gi / 7);
  return { x: BIN2.x + 18 + col * 226, y: BIN2.y + 66 + (gi % 7) * 43, k: 0.55 };
};
const boardPos = (i: number): P => ({ x: 126 + (i % 4) * 432, y: 240 + Math.floor(i / 4) * 124, k: 1 });
const poolPos = (i: number): P => ({ x: 760 + (i % 4) * 240, y: 570 + Math.floor(i / 4) * 52, k: 0.58 });
const pool5 = (i: number): P => ({ x: 700 + (i % 5) * 200, y: 590 + Math.floor(i / 5) * 52, k: 0.58 });

const SIX = rowsOf('AAABBB');
const FIVE = rowsOf('AAABB');
const gIdx = (rows: string[]) => rows.map((r, i) => rows.slice(0, i).filter((q) => groupOf(q) === groupOf(r)).length);
const SIXI = gIdx(SIX);
const FIVEI = gIdx(FIVE);

type RowState = { p: P; o: number; bars: number };
const Mini: React.FC<{ rows: string[]; fn: (i: number, f: number) => RowState }> = ({ rows, fn }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((l, i) => {
        const r = fn(i, f);
        if (r.o < 0.01) return null;
        return <Row key={l} x={r.p.x} y={r.p.y} s={56} gap={6} l={l} k={r.p.k} o={r.o} bars={r.bars} />;
      })}
    </>
  );
};

const Shelf: React.FC<{ s: Scene; b0?: number; b1?: number; b2?: number; l0?: string; l1?: string; l2?: string; l0s?: number; l1s?: number; l2s?: number; gone?: number }> = ({ b0 = -20, b1 = -20, b2 = -20, l0, l1, l2, l0s = 0, l1s = 0, l2s = 0, gone }) => {
  const f = useCurrentFrame();
  const o = gone === undefined ? 1 : 1 - ease(f, gone, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Bin {...BIN0} color={GRN} start={b0} label={l0} ls={l0s} />
      <Bin {...BIN1} color={AMB} start={b1} label={l1} ls={l1s} />
      <Bin {...BIN2} color={GREY} start={b2} label={l2} ls={l2s} fs={34} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const f = useCurrentFrame();
  const glow = ease(f, Math.round(L * 0.6), 10) * (1 - ease(f, Math.round(L * 0.95), 12));
  const bounce = Math.abs(Math.sin(Math.max(0, f - L * 0.6) / 5)) * 18 * glow;
  const chip = ease(f, 4, 10);
  return (
    <Bg>
      {'AAABBBC'.split('').map((ch, j) => (
        <Tile key={j} x={527 + j * 126} y={290 - (ch === 'C' ? bounce : 0)} s={110} l={ch} glow={ch === 'C' ? glow : 0} />
      ))}
      <div style={{ position: 'absolute', left: 760, top: 500, width: 400, textAlign: 'center', opacity: chip, transform: `rotate(-3deg) scale(${0.85 + 0.15 * chip})`, border: `6px solid ${ERR}`, background: 'rgba(239,67,67,0.1)', borderRadius: 28, fontSize: 130, fontWeight: 900, color: ERR, lineHeight: 1.2 }}>
        14
      </div>
      <MarkIcon ok={false} size={90} x={1190} y={520} start={Math.round(L * 0.35)} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
      How many arrangements of the letters <Mark on={at(scene, 0, 0.45)}><span style={{ whiteSpace: 'nowrap' }}>A, A, A, B, B, B, C</span></Mark> have <Mark on={at(scene, 1, 0.5)}>no two identical letters next to each other</Mark>?
    </Card>
    <Row x={562} y={400} s={100} gap={16} l="AAABBBC" start={at(scene, 0, 0.2)} stag={9} />
    <ChRow y={620} start={(i) => 15 + 5 * i} pulse={(i) => at(scene, 2, 0.3 + 0.12 * i)} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
  <Bg>
    <Card x={120} y={140} w={1680} start={0} style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>
      <Prompt size={36} />
    </Card>
    <Vis b={at(scene, 2, 0)}>
      <Row x={380} y={380} s={120} gap={16} l="AA" start={at(scene, 1, 0.2)} stag={6} bars={ease(f, at(scene, 1, 0.5), 12)} />
      <Row x={1000} y={380} s={120} gap={16} l="BB" start={at(scene, 1, 0.55)} stag={6} bars={ease(f, at(scene, 1, 0.82), 12)} />
      <Tag x={960} y={650} center start={at(scene, 1, 0.88)} color={ERR}>not allowed</Tag>
    </Vis>
    <Row x={568} y={390} s={100} gap={14} l="ABACBAB" start={at(scene, 2, 0.08)} stag={8} />
    <Check x={568} y={600} start={at(scene, 2, 0.55)}>count every row like this</Check>
  </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '22px 34px' }}>
      <Prompt size={40} />
    </Card>
    <Row x={130} y={410} s={84} gap={12} l="AAABBBC" />
    <ChRow x={130} y={620} centre={false} size={50} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      How many arrangements of A, A, A, B, B, C have no two identical letters next to each other?
    </Card>
    <Row x={130} y={520} s={90} gap={12} l="AAABBC" />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- aside: Solution 1 ----------
const Aside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const lift = ease(f, T(0, 0.42), 24);
  const cx = 568 + 6 * 114 + (1700 - (568 + 6 * 114)) * lift;
  const cy = 330 + (110 - 330) * lift;
  const row1Out = 1 - ease(f, T(1, 0.08), 10);
  const fn = (i: number): RowState => {
    const appear = ease(f, T(1, 0.12) + i * 5, 10);
    const hide = ease(f, T(2, 0), 10);
    const back = ease(f, T(4, 0), 10);
    const o = appear * (1 - hide * (1 - back));
    const p = ease(f, T(4, 0.42) + i, 28);
    return { p: mix(boardPos(i), poolPos(i), p), o, bars: ease(f, T(4, 0.04), 14) };
  };
  return (
    <Bg>
      {/* L0: seven tiles, C lifts off and parks top-right */}
      {'AAABBB'.split('').map((ch, j) => (
        <Tile key={j} x={568 + j * 114} y={330} s={100} l={ch} o={row1Out} />
      ))}
      <Tile x={cx} y={cy} s={100} l="C" o={1 - ease(f, T(4, 0.3), 10)} />
      <Say x={1520} y={125} start={T(0, 0.55)} end={T(4, 0.3)} size={38} color={AMB}>C, parked</Say>
      <Vis b={T(1, 0)}>
        <Tag x={480} y={560} center start={T(0, 0.4)} color={AMB}>set C aside</Tag>
        <Say x={720} y={548} center start={T(0, 0.52)} size={56} color={GREY}>→</Say>
        <Tag x={960} y={560} center start={T(0, 0.62)} color={GRN}>line up the rest</Tag>
        <Say x={1200} y={548} center start={T(0, 0.72)} size={56} color={GREY}>→</Say>
        <Tag x={1440} y={560} center start={T(0, 0.82)} color={VIO}>put C back</Tag>
      </Vis>
      {/* L1 + L4: the board of all the rows */}
      <Mini rows={SIX} fn={fn} />
      <Say x={960} y={135} center start={T(1, 0.72)} end={T(2, 0)} size={50} color={VIO}>20 rows</Say>
      {/* L2: one sample row, C fills one gap */}
      <Vis a={T(2, 0.02)} b={T(3, 0)}>
        <Row x={530} y={340} s={110} gap={14} l="ABBABA" bars={ease(f, T(2, 0.2), 12)} drop={{ idx: 2, at: T(2, 0.5) }} />
        <Say x={960} y={620} center start={T(2, 0.68)} size={46} color={VIO}>C fills ONE gap, so it fixes at most one pair</Say>
      </Vis>
      {/* L3: three in a row */}
      <Vis a={T(3, 0.02)} b={T(4, 0)}>
        <Row x={680} y={330} s={120} gap={16} l="AAA" bars={ease(f, T(3, 0.25), 12)} drop={{ idx: 1, at: T(3, 0.6) }} />
        <Say x={960} y={600} center start={T(3, 0.3)} end={T(3, 0.58)} size={50} color={ERR}>A A A: two touching pairs</Say>
        <Tag x={960} y={650} center start={T(3, 0.78)} color={ERR}>one pair still left</Tag>
      </Vis>
      {/* L4: three empty bins appear */}
      <Shelf s={scene} b0={T(4, 0.55)} b1={T(4, 0.55)} b2={T(4, 0.55)} />
    </Bg>
  );
};

// ---------- zero ----------
const SIXG = SIX.map(groupOf);
const Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const fn = (i: number): RowState => {
    const g = SIXG[i];
    if (g === 0) {
      const p = ease(f, T(0, 0.3) + SIXI[i] * 10, 22);
      return { p: mix(poolPos(i), binPos(0, SIXI[i]), p), o: 1, bars: 1 };
    }
    return { p: poolPos(i), o: 1, bars: 1 };
  };
  const slotW = 12 + 18 * ease(f, T(1, 0), 18);
  const row2 = 1 - ease(f, T(1, 0), 10);
  return (
    <Bg>
      <Shelf s={scene} l0="0 pairs" l0s={T(0, 0.05)} />
      <Mini rows={SIX} fn={fn} />
      <SlotRow x={700} y={200} s={72} slotW={slotW} l="ABABAB" start={T(0, 0.5)} slots={ease(f, T(1, 0.35), 12)} nums={(k) => (k >= 1 && k <= 5 ? ease(f, T(2, 0.1 + 0.07 * k), 8) : ease(f, T(2, 0.5 + 0.06 * (k > 0 ? 1 : 0)), 8))} />
      <SlotRow x={700} y={300} s={72} slotW={12} l="BABABA" start={T(0, 0.8)} o={row2} />
      <Eq x={1021} y={380} center start={T(2, 0.78)} end={T(3, 0)} tex="5 + 2 = 7 \text{ spots}" size={64} />
      <div style={{ position: 'absolute', left: 0, top: 380, width: 2042, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 22 }}>
        <div style={{ opacity: ease(f, T(3, 0.02), 12) }}><Tex tex="2 \times 7 =" size={72} /></div>
        <div style={{ opacity: ease(f, T(3, 0.5), 10) }}><Tex tex="14" size={72} color={GRN} /></div>
      </div>
      <Tag x={890} y={490} center start={T(3, 0.62)} color={VIO}>Done?</Tag>
      <Tag x={1150} y={490} center start={T(3, 0.82)} color={ERR}>not yet</Tag>
    </Bg>
  );
};

// ---------- onepair ----------
const OneP: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const fn = (i: number): RowState => {
    const g = SIXG[i];
    const gi = SIXI[i];
    if (g === 0) return { p: binPos(0, gi), o: 1, bars: 1 };
    if (g === 1) {
      const p = ease(f, T(0, 0.35) + gi * 8, 22);
      return { p: mix(poolPos(i), binPos(1, gi), p), o: 1, bars: 1 };
    }
    const p = ease(f, T(3, 0.2) + gi * 3, 22);
    return { p: mix(poolPos(i), binPos(2, gi), p), o: 1 - 0.5 * p, bars: 1 };
  };
  const OTHERS = [
    { l: 'ABABBA', idx: 4 },
    { l: 'BAABAB', idx: 2 },
    { l: 'BABAAB', idx: 4 },
  ];
  return (
    <Bg>
      <Shelf s={scene} l0="0 pairs" l1="1 pair" l1s={T(0, 0.08)} l2="2 or more pairs" l2s={T(3, 0.08)} />
      <Mini rows={SIX} fn={fn} />
      <Vis a={T(0, 0.6)} b={T(1, 0.02)}>
        <Tag x={1035} y={260} center start={T(0, 0.65)} color={AMB} size={50}>4 rows</Tag>
      </Vis>
      <Vis a={T(1, 0.02)} b={T(4, 0)}>
        <Row x={700} y={190} s={76} gap={10} l="ABBABA" start={T(1, 0.08)} stag={3} bars={ease(f, T(1, 0.3), 12)} drop={{ idx: 2, at: T(1, 0.62) }} />
        <MarkIcon ok x={1312} y={205} size={56} start={T(2, 0.08)} />
      </Vis>
      <Vis a={T(2, 0.3)} b={T(4, 0)}>
        {OTHERS.map((r, j) => (
          <Row key={r.l} x={700} y={360 + j * 68} s={52} gap={8} l={r.l} start={T(2, 0.4 + 0.1 * j)} stag={2} bars={1} drop={{ idx: r.idx, at: T(2, 0.5 + 0.1 * j) + 14 }} />
        ))}
        <Tag x={1230} y={440} center start={T(2, 0.88)} color={AMB} size={50}>+4</Tag>
      </Vis>
      <Tag x={1625} y={535} center start={T(3, 0.72)} color={ERR} size={36}>one C can&apos;t save these</Tag>
      <div style={{ position: 'absolute', left: 700, top: 190, display: 'flex', alignItems: 'baseline', gap: 24 }}>
        <div style={{ opacity: ease(f, T(4, 0.02), 12) }}><Tex tex="14 + 4 =" size={96} /></div>
        <div style={{ opacity: ease(f, T(4, 0.55), 10) }}><Tex tex="18" size={96} color={C.green} /></div>
      </div>
      <Tag x={1480} y={640} start={T(4, 0.75)} color={OK} size={50}>Choice D</Tag>
      <Confetti x={1230} y={670} start={T(4, 0.93)} seed={7} />
      <Answer x={1230} y={670} value="18" start={T(4, 0.93)} chime={CHIME} />
    </Bg>
  );
};

// ---------- wall: Solution 2 ----------
const SX0 = 597;
const slotX = (i: number) => SX0 + i * 106;
const Wall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const steps = [
    [0, 0],
    [T(0, 0.3), 3],
    [T(0, 0.52), 6],
    [T(0, 0.72), 4],
    [T(1, 0), 2],
  ];
  let wi = 0;
  for (const [fr, idx] of steps) if (f >= fr) wi = idx;
  const EX = 'AB.ABAB';
  return (
    <Bg>
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: slotX(i), top: 230, width: 90, height: 90, boxSizing: 'border-box', borderRadius: 20, border: '4px dashed #b8bfcc', background: 'rgba(255,255,255,0.7)' }} />
      ))}
      <Tile x={slotX(wi)} y={205} s={90} h={140} l="C" />
      <Tag x={960} y={128} center start={T(0, 0.05)} color={AMB} size={46}>C is a wall</Tag>
      <Say x={slotX(wi) + 45} y={350} center start={T(0, 0.75)} end={T(1, 0)} size={64} color={VIO}>?</Say>
      {EX.split('').map((ch, j) => (ch === '.' ? null : <Tile key={j} x={slotX(j)} y={230 + (1 - ease(f, T(1, 0.3 + 0.06 * j), 8)) * 14} s={90} l={ch} o={ease(f, T(1, 0.3 + 0.06 * j), 8)} ring={f > T(2, 0.1) && f < T(2, 0.45) && (j === 0 || j === 3) ? VIO : undefined} />))}
      <Vis a={T(1, 0.55)}>
        <div style={{ position: 'absolute', left: slotX(0), top: 345, width: 196, height: 14, borderBottom: `6px solid ${VIO}`, borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderRadius: '0 0 12px 12px', boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: slotX(3), top: 345, width: 410, height: 14, borderBottom: `6px solid ${VIO}`, borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderRadius: '0 0 12px 12px', boxSizing: 'border-box' }} />
        <Say x={slotX(0) + 98} y={368} center start={T(1, 0.6)} size={40} color={VIO}>take turns</Say>
        <Say x={slotX(3) + 205} y={368} center start={T(1, 0.78)} size={40} color={VIO}>take turns</Say>
      </Vis>
      <Say x={960} y={425} center start={T(2, 0.08)} end={T(2, 0.5)} size={40} color={VIO}>the first letter decides</Say>
      <Card x={280} y={480} w={640} start={T(2, 0.6)} color={VIO} style={{ height: 210 }}>
        <div style={{ fontSize: 40, fontWeight: 800 }}>even side: half A, half B</div>
        <Row x={30} y={100} s={64} gap={8} l="AB" />
        <Row x={240} y={100} s={64} gap={8} l="ABAB" />
      </Card>
      <Card x={1000} y={480} w={640} start={T(3, 0.15)} color={VIO} style={{ height: 230 }}>
        <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.2 }}>odd side: one extra of its first letter</div>
        <Row x={30} y={128} s={64} gap={8} l="ABA" />
      </Card>
      <Tag x={960} y={750} center start={T(3, 0.7)} color={GRN} size={46}>together: three of each letter</Tag>
    </Bg>
  );
};

// ---------- cases ----------
const CX0 = 645;
const cSlot = (i: number) => CX0 + i * 92;
const CNT = [2, 2, 4, 2, 4, 2, 2];
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const cnt = [T(0, 0.88), T(2, 0.88), T(3, 0.93), T(4, 0.9), T(5, 0.5), T(5, 0.68), T(5, 0.86)];
  let cur = 0;
  for (let i = 0; i < 8; i++) if (f >= T(i, 0)) cur = i;
  const act = [0, 1, 1, 2, 3, -1, -1, -1][cur];
  const arc = (a: number, b: number, h: number, start: number) => {
    const p = ease(f, start, 14);
    const x1 = cSlot(a) + 39;
    const x2 = cSlot(b) + 39;
    return <path d={`M ${x1} 335 Q ${(x1 + x2) / 2} ${335 + h} ${x2} 335`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeDasharray={1} pathLength={1} strokeDashoffset={1 - p} opacity={p} />;
  };
  const R = (l: string, y: number, start: number, s = 76, gap = 10, x = 664) => <Row key={l + y} x={x} y={y} s={s} gap={gap} l={l} start={start} stag={4} />;
  return (
    <Bg>
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i}>
          {act === i ? (
            <Tile x={cSlot(i)} y={165} s={78} l="C" />
          ) : (
            <div style={{ position: 'absolute', left: cSlot(i), top: 165, width: 78, height: 78, boxSizing: 'border-box', borderRadius: 18, border: '4px dashed #b8bfcc', background: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: GREY }}>{i + 1}</div>
          )}
          <div style={{ position: 'absolute', left: cSlot(i), top: 250, width: 78, textAlign: 'center', fontSize: 60, fontWeight: 900, color: GRN, ...fadeUp(f, cnt[i], 10) }}>{CNT[i]}</div>
        </div>
      ))}
      <Vis a={T(0, 0.3)} b={T(1, 0)}>{R('CABABAB', 420, T(0, 0.35))}{R('CBABABA', 520, T(0, 0.6))}</Vis>
      <Vis a={T(1, 0.02)} b={T(2, 0)}>
        {R('?CABABA', 420, T(1, 0.08))}
        <div style={{ position: 'absolute', left: 664 + 2 * 86, top: 510, width: 420, height: 14, borderBottom: `6px solid ${VIO}`, borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderRadius: '0 0 12px 12px', boxSizing: 'border-box', opacity: ease(f, T(1, 0.5), 12) }} />
        <Say x={664 + 2 * 86 + 210} y={530} center start={T(1, 0.6)} size={42} color={VIO}>three of its first letter</Say>
      </Vis>
      <Vis a={T(2, 0.02)} b={T(3, 0)}>{R('BCABABA', 420, T(2, 0.25))}{R('ACBABAB', 520, T(2, 0.55))}</Vis>
      <Vis a={T(3, 0.02)} b={T(4, 0)}>
        {R('ABCABAB', 350, T(3, 0.4), 66, 8, 705)}
        {R('ABCBABA', 430, T(3, 0.5), 66, 8, 705)}
        {R('BACABAB', 510, T(3, 0.6), 66, 8, 705)}
        {R('BACBABA', 590, T(3, 0.7), 66, 8, 705)}
        <Eq x={1290} y={440} start={T(3, 0.55)} tex="2 \times 2 = 4" size={72} />
      </Vis>
      <Vis a={T(4, 0.02)} b={T(5, 0)}>{R('ABACBAB', 420, T(4, 0.45))}{R('BABCABA', 520, T(4, 0.65))}</Vis>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {arc(2, 4, 70, T(5, 0.15))}
        {arc(1, 5, 125, T(5, 0.3))}
        {arc(0, 6, 180, T(5, 0.45))}
      </svg>
      <Say x={960} y={560} center start={T(5, 0.3)} end={T(6, 0)} size={48} color={VIO}>read backwards</Say>
      <div style={{ position: 'absolute', left: 0, top: 470, width: 1920, display: 'flex', justifyContent: 'center', gap: 24, alignItems: 'baseline' }}>
        <div style={{ opacity: ease(f, T(6, 0.02), 12) }}><Tex tex="2 + 2 + 4 + 2 + 4 + 2 + 2 =" size={76} /></div>
        <div style={{ opacity: ease(f, T(6, 0.62), 10) }}><Tex tex="18" size={92} color={GRN} /></div>
      </div>
      <Check x={760} y={620} start={T(6, 0.85)}>18 again</Check>
      <Chime at={T(6, 0.96)} volume={0.25} />
      <Card x={340} y={720} w={1240} start={T(7, 0.45)} color={VIO} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center', padding: '14px 30px' }}>
        use it when one special letter splits the row
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const MiniRow: React.FC<{ x: number; y: number; l: string; s?: number; o?: number; bars?: number }> = ({ x, y, l, s = 44, o = 1, bars = 0 }) => <Row x={x} y={y} s={s} gap={6} l={l} o={o} bars={bars} />;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const gone = 1 - ease(f, T(4, 0), 10);
  const head = (txt: string, _x: string) => (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, fontSize: 44, fontWeight: 900, color: ERR }}>
      <span>{txt}</span>
    </div>
  );
  const W = 840;
  const H = 330;
  const X0 = 100;
  const X1 = 980;
  const Y0 = 150;
  const Y1 = 500;
  const strike = (y: number, start: number) => <div style={{ position: 'absolute', left: 24, top: y + 20, width: 302, height: 6, background: ERR, borderRadius: 3, opacity: ease(f, start, 10) }} />;
  const E20 = SIX;
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: gone }}>
        {/* B 14 */}
        <Card x={X0} y={Y0} w={W} start={T(0, 0.02)} color={ERR} style={{ height: H }}>
          {head('Choice B', '')}
          <MiniRow x={30} y={88} l="ABABAB" />
          <MiniRow x={30} y={158} l="BABABA" />
          <div style={{ position: 'absolute', left: 400, top: 90, opacity: ease(f, T(0, 0.4), 12) }}><Tex tex="2 \times 7 = 14" size={64} /></div>
          <Say x={30} y={240} start={T(0, 0.75)} size={38} color={ERR}>missed: the one-pair rows</Say>
        </Card>
        {/* A 12 */}
        <Card x={X1} y={Y0} w={W} start={T(1, 0.02)} color={ERR} style={{ height: H }}>
          {head('Choice A', '')}
          <SlotRow x={20} y={96} s={44} slotW={22} l="ABABAB" slots={ease(f, T(1, 0.25), 12)} bad={[6]} badAt={T(1, 0.45)} />
          <div style={{ position: 'absolute', left: 480, top: 96, opacity: ease(f, T(1, 0.6), 12) }}><Tex tex="2 \times 6 = 12" size={56} /></div>
          <Say x={30} y={240} start={T(1, 0.5)} size={38} color={ERR}>forgot an end</Say>
        </Card>
        {/* C 16 */}
        <Card x={X0} y={Y1} w={W} start={T(2, 0.02)} color={ERR} style={{ height: H }}>
          {head('Choice C', '')}
          <MiniRow x={30} y={80} l="ABBABA" />
          <MiniRow x={30} y={135} l="ABABBA" />
          <MiniRow x={30} y={200} l="BAABAB" o={0.45} />
          <MiniRow x={30} y={255} l="BABAAB" o={0.45} />
          <div style={{ opacity: ease(f, T(2, 0.4), 10) }}>
            <MarkIcon ok x={350} y={86} size={44} start={T(2, 0.4)} />
            <MarkIcon ok x={350} y={141} size={44} start={T(2, 0.45)} />
          </div>
          <Say x={410} y={218} start={T(2, 0.75)} size={34} color={AMB}>missed: the A A rows</Say>
          <div style={{ position: 'absolute', left: 440, top: 110, opacity: ease(f, T(2, 0.55), 12) }}><Tex tex="14 + 2 = 16" size={56} /></div>
        </Card>
        {/* E 20 */}
        <Card x={X1} y={Y1} w={W} start={T(3, 0.02)} color={ERR} style={{ height: H }}>
          {head('Choice E', '')}
          {E20.map((l, i) => {
            const bad = groupOf(l) === 2 && f > T(3, 0.55);
            return (
              <div key={l} style={{ position: 'absolute', left: 30 + (i % 4) * 190, top: 74 + Math.floor(i / 4) * 40, width: 172, height: 34, borderRadius: 8, background: bad ? 'rgba(239,67,67,0.22)' : 'transparent', border: bad ? `3px solid ${ERR}` : '3px solid transparent', boxSizing: 'border-box' }}>
                <MiniRow x={4} y={2} l={l} s={22} o={ease(f, T(3, 0.1) + i * 2, 8)} />
              </div>
            );
          })}
          <Say x={30} y={262} start={T(3, 0.6)} size={32} color={ERR}>C can&apos;t fix the red rows</Say>
          <MarkIcon ok={false} x={770} y={14} size={44} start={T(3, 0.62)} />
        </Card>
      </div>
      <Vis a={T(4, 0.08)}>
        <Card x={150} y={230} w={1620} start={T(4, 0.1)} color={VIO} style={{ height: 380 }}>
          <div style={{ position: 'absolute', left: 30, top: 22, fontSize: 46, fontWeight: 900, color: VIO }}>The habit</div>
          <Tile x={150} y={130} s={100} l="C" />
          <Say x={30} y={275} start={T(4, 0.2)} size={40}>set the odd letter aside</Say>
          <Say x={440} y={150} start={T(4, 0.3)} size={70} color={GREY}>→</Say>
          <Row x={530} y={140} s={64} gap={8} l="ABABBA" start={T(4, 0.35)} stag={3} />
          <Say x={530} y={275} start={T(4, 0.4)} size={40}>line up the rest</Say>
          <Say x={960} y={150} start={T(4, 0.5)} size={70} color={GREY}>→</Say>
          <Row x={1050} y={140} s={64} gap={8} l="ABABBA" bars={ease(f, T(4, 0.6), 10)} drop={{ idx: 4, at: T(4, 0.68) }} />
          <Say x={1050} y={275} start={T(4, 0.65)} size={40}>break one touching pair</Say>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const ghost = 1 - ease(f, T(1, 0.05), 12);
  const gx = 533 + 5 * 126;
  return (
    <Bg>
      <Row x={533} y={290} s={110} gap={16} l="AAABB" start={T(0, 0.35)} stag={8} />
      <Tile x={gx} y={290} s={110} l="B" o={0.3 * ease(f, T(0, 0.55), 10) * ghost} dashed />
      <div style={{ position: 'absolute', left: gx - 10, top: 336, width: 130, height: 8, background: ERR, borderRadius: 4, transform: 'rotate(-35deg)', opacity: ease(f, T(0, 0.6), 10) * ghost }} />
      <Tile x={533 + 6 * 126} y={290} s={110} l="C" o={ease(f, T(0, 0.75), 10)} />
      <Card x={210} y={520} w={1500} start={T(1, 0.25)} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
        How many arrangements of A, A, A, B, B, C have no two identical letters next to each other?
      </Card>
    </Bg>
  );
};

// ---------- variant-answer ----------
const FIVEG = FIVE.map(groupOf);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const fn = (i: number): RowState => {
    const g = FIVEG[i];
    const gi = FIVEI[i];
    const appear = ease(f, T(0, 0.08) + i * 4, 10);
    const p = ease(f, T(0, 0.55) + gi * 6 + g * 8, 22);
    return { p: mix(pool5(i), binPos(g, gi), p), o: appear * (1 - ease(f, T(3, 0), 10)) * (g === 2 ? 1 - 0.5 * p : 1), bars: 1 };
  };
  const cPark = ease(f, T(0, 0.12), 20);
  const FOUR = [
    { l: 'AABAB', idx: 1 },
    { l: 'ABAAB', idx: 3 },
    { l: 'BAABA', idx: 2 },
    { l: 'BABAA', idx: 4 },
  ];
  const stripX = (i: number) => 655 + i * 104;
  const cts = [T(3, 0.2), T(3, 0.55), T(3, 0.6), T(3, 0.65), T(3, 0.7), T(3, 0.25)];
  const CT = [1, 2, 2, 2, 2, 1];
  return (
    <Bg>
      <Vis b={T(3, 0)}>
        <Shelf s={scene} b0={-20} l0="0 pairs" l0s={T(1, 0.02)} l1="1 pair" l1s={T(2, 0.02)} l2="2 or more pairs" l2s={T(0, 0.6)} />
        <Tile x={1700 - 20 * (1 - cPark)} y={560} s={80} l="C" o={cPark} />
      </Vis>
      <Mini rows={FIVE} fn={fn} />
      <Vis a={T(1, 0.05)} b={T(2, 0)}>
        <SlotRow x={700} y={200} s={72} slotW={34} l="ABABA" slots={ease(f, T(1, 0.35), 12)} />
        <Eq x={982} y={330} center start={T(1, 0.6)} tex="4 + 2 = 6 \text{ spots}" size={64} />
        <Tag x={982} y={440} center start={T(1, 0.82)} color={GRN} size={50}>6 rows</Tag>
      </Vis>
      <Vis a={T(2, 0.1)} b={T(3, 0)}>
        {FOUR.map((r, j) => (
          <Row key={r.l} x={700} y={190 + j * 68} s={52} gap={8} l={r.l} start={T(2, 0.1 + 0.07 * j)} stag={2} bars={1} drop={{ idx: r.idx, at: T(2, 0.25 + 0.07 * j) + 14 }} />
        ))}
        <Tag x={1260} y={280} center start={T(2, 0.1)} color={AMB} size={46}>4 rows</Tag>
        <div style={{ position: 'absolute', left: 700, top: 520, display: 'flex', alignItems: 'baseline', gap: 24 }}>
          <div style={{ opacity: ease(f, T(2, 0.55), 12) }}><Tex tex="6 + 4 =" size={90} /></div>
          <div style={{ opacity: ease(f, T(2, 0.88), 10) }}><Tex tex="10" size={90} color={GRN} /></div>
        </div>
      </Vis>
      <Vis b={T(3, 0)}>
        <Confetti x={1450} y={690} start={T(2, 0.96)} seed={11} />
        <Answer x={1450} y={690} value="10" start={T(2, 0.96)} chime={CHIME} />
      </Vis>
      {/* L3: the wall check */}
      <Vis a={T(3, 0.02)}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: stripX(i), top: 200, width: 90, height: 90, boxSizing: 'border-box', borderRadius: 20, border: '4px dashed #b8bfcc', background: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, color: GREY }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: stripX(i), top: 305, width: 90, textAlign: 'center', fontSize: 64, fontWeight: 900, color: i === 0 || i === 5 ? AMB : GRN, ...fadeUp(f, cts[i], 10) }}>{CT[i]}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 0, top: 470, width: 1920, display: 'flex', justifyContent: 'center', gap: 24, alignItems: 'baseline' }}>
          <div style={{ opacity: ease(f, T(3, 0.5), 12) }}><Tex tex="1 + 2 + 2 + 2 + 2 + 1 =" size={76} /></div>
          <div style={{ opacity: ease(f, T(3, 0.8), 10) }}><Tex tex="10" size={92} color={GRN} /></div>
        </div>
        <Check x={760} y={620} start={T(3, 0.88)}>10 again</Check>
        <Say x={stripX(0) + 45} y={395} center start={T(3, 0.3)} size={30} color={AMB}>end spot</Say>
        <Say x={stripX(2) + 45} y={395} center start={T(3, 0.6)} size={30} color={GRN}>inside spot</Say>
        <Row x={470} y={745} s={36} gap={5} l="CABABA" start={T(3, 0.3)} stag={2} />
        <Row x={800} y={745} s={36} gap={5} l="ACBABA" start={T(3, 0.6)} stag={2} />
        <Row x={1130} y={745} s={36} gap={5} l="ACABAB" start={T(3, 0.65)} stag={2} />
        <Say x={593} y={795} center start={T(3, 0.3)} size={28} color={AMB}>end spot</Say>
        <Say x={923} y={795} center start={T(3, 0.6)} size={28} color={GRN}>inside spot</Say>
        <Say x={1253} y={795} center start={T(3, 0.65)} size={28} color={GRN}>inside spot</Say>
      </Vis>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const park = ease(f, T(0, 0.2), 20);
  return (
    <Bg>
      <Tile x={330 + 40 * park} y={330} s={120} l="C" />
      <Say x={390} y={480} center start={T(0, 0.25)} size={44} color={AMB}>set aside</Say>
      <Say x={650} y={345} start={T(0, 0.45)} size={80} color={GREY}>→</Say>
      <Row x={780} y={330} s={96} gap={12} l="ABBABA" start={T(0, 0.55)} stag={5} bars={ease(f, T(1, 0.2), 12)} drop={{ idx: 2, at: T(1, 0.5) }} />
      <Say x={960} y={600} center start={T(1, 0.6)} size={52} color={VIO}>one letter breaks at most ONE pair</Say>
      <MarkIcon ok x={1565} y={345} size={64} start={T(1, 0.66)} />
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  aside: Aside,
  zero: Zero,
  onepair: OneP,
  wall: Wall,
  cases: Cases,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: a row with one touching pair, the C hovering over the gap ----------
export const Thumb: React.FC = () => {
  const s = 96;
  const pitch = 106;
  const x0 = 27;
  const gapX = x0 + 2 * pitch - 5;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Think</span>, <span key="b">it&apos;s <span style={{ color: ERR }}>14</span>?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {'ABBABA'.split('').map((ch, j) => {
          const colors: Record<string, [string, string, string]> = { A: ['rgba(12,194,129,0.22)', '#0cc281', '#087a54'], B: ['rgba(123,97,255,0.2)', '#7b61ff', '#5238e0'] };
          const [bg, bd, fg] = colors[ch];
          return (
            <g key={j}>
              <rect x={x0 + j * pitch} y={300} width={s} height={s} rx={22} fill={bg} stroke={bd} strokeWidth={5} />
              <text x={x0 + j * pitch + s / 2} y={300 + s / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={62} fontWeight={900} fill={fg}>{ch}</text>
            </g>
          );
        })}
        <rect x={x0 + 1 * pitch + s / 2 + 6} y={415} width={pitch - 12} height={14} rx={7} fill={ERR} />
        <rect x={gapX - 38} y={90} width={s} height={s} rx={22} fill="rgba(245,159,10,0.3)" stroke="#f59f0a" strokeWidth={5} />
        <text x={gapX - 38 + s / 2} y={90 + s / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={62} fontWeight={900} fill="#a35f00">C</text>
        <path d={`M ${gapX + 10} 205 V 278`} stroke="#f59f0a" strokeWidth={12} strokeLinecap="round" />
        <path d={`M ${gapX - 20} 258 L ${gapX + 10} 292 L ${gapX + 40} 258`} stroke="#f59f0a" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <text x={340} y={560} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.violet}>?</text>
      </svg>
    </ThumbFrame>
  );
};
void mulberry32;
void pairsOf;
