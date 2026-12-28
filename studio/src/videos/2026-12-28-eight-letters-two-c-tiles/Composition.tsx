import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, Badge, Bin, Card, Chime, ERR, Eq, Eqn, GREY, GRN, Ok, Row, SLUG, Say, SlotRow, TICK, Tag, Tile, VALS, VIO, Vis, groupOf, lineEnd, rowsOf, sq, wf } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const INF = 1e9;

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
            <span style={{ opacity: 0.6, fontSize: size * 0.86, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Prompt: React.FC = () => <>How many ways can the eight letters <span style={{ whiteSpace: 'nowrap' }}>A, A, A, B, B, B, C, C</span> be arranged in a row so that no two equal letters are next to each other?</>;
const Prompt2: React.FC = () => <>How many ways can the letters <span style={{ whiteSpace: 'nowrap' }}>A, A, A, B, B, C, C</span> be arranged in a row so that no two equal letters are next to each other?</>;

// ---------- shared layout for the sorting shelf (expanded; Shelf can shrink it to a strip at the bottom) ----------
type P = { x: number; y: number; k: number };
const mix = (a: P, b: P, p: number): P => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, k: a.k + (b.k - a.k) * p });
const BY = 230;
const BH = 300;
const BINS = [
  { x: 30, w: 310, c: GRN, label: '0 pairs' },
  { x: 355, w: 310, c: AMB, label: '1 pair' },
  { x: 680, w: 612, c: VIO, label: '2 pairs' },
  { x: 1310, w: 552, c: GREY, label: '3 or more' },
];
const binPos = (g: number, gi: number): P => {
  if (g <= 1) return { x: BINS[g].x + 14, y: BY + 72 + gi * 54, k: 0.8 };
  if (g === 2) return { x: BINS[2].x + 14 + Math.floor(gi / 4) * 302, y: BY + 72 + (gi % 4) * 54, k: 0.8 };
  return { x: BINS[3].x + 14 + Math.floor(gi / 3) * 270, y: BY + 72 + (gi % 3) * 54, k: 0.7 };
};
const poolPos = (i: number): P => ({ x: 285 + (i % 4) * 330, y: 552 + Math.floor(i / 4) * 56, k: 0.8 });
const boardPos = (i: number): P => ({ x: 124 + (i % 4) * 440, y: 274 + Math.floor(i / 4) * 100, k: 1 });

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
        return <Row key={l} x={r.p.x} y={r.p.y} s={52} gap={8} l={l} k={r.p.k} o={r.o} bars={r.bars} />;
      })}
    </>
  );
};

/** Sorted rows: groups in `done` already sit in their bin, a group in `mv` travels there from `mv[g]`, the rest wait in the pool. */
const sortFn = (rows: string[], idx: number[], done: number[], mv: Record<number, number>, sh: number, stag = 8) => (i: number, f: number): RowState => {
  const g = groupOf(rows[i]);
  const bin = binPos(g, idx[i]);
  const inBin = (q: number) => 1 - (g === 3 ? 0.5 * q : 0);
  if (done.includes(g)) return { p: bin, o: inBin(1), bars: 1 };
  if (mv[g] !== undefined) {
    const q = ease(f, mv[g] + idx[i] * stag, 22);
    return { p: mix(poolPos(i), bin, q), o: q > 0 ? inBin(q) : 1 - sh, bars: 1 };
  }
  return { p: poolPos(i), o: 1 - sh, bars: 1 };
};

/** Four bins, shrunk by `sh` (0..1) to a strip at the bottom; its children share the transform. */
const Shelf: React.FC<{ sh?: number; start?: number[]; ls?: number[]; hot?: number[]; children?: React.ReactNode }> = ({ sh = 0, start = [-20, -20, -20, -20], ls = [-20, -20, -20, -20], hot = [0, 0, 0, 0], children }) => (
  <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${485 * sh}px, ${565 * sh}px) scale(${1 - 0.5 * sh})` }}>
    {BINS.map((b, g) => (
      <Bin key={g} x={b.x} y={BY} w={b.w} h={BH} color={b.c} start={start[g]} label={b.label} ls={ls[g]} lo={1 - sh} hot={hot[g]} />
    ))}
    {children}
  </div>
);

const ParkedC: React.FC<{ a?: number; b?: number }> = ({ a = -20, b = INF }) => (
  <Vis a={a} b={b}>
    <Tile x={1660} y={125} s={90} l="C" />
    <Tile x={1770} y={125} s={90} l="C" />
  </Vis>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wf(scene, 0, 'guess');
  const pulse = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - g) / 20))));
  const c1 = ease(f, wf(scene, 0, 'hundred'), 10);
  const c2 = ease(f, wf(scene, 0, 'fewer'), 10);
  const chip = (o: number, bad: boolean, txt: string) => (
    <div style={{ opacity: o, transform: `scale(${(0.85 + 0.15 * o) * (1 + 0.1 * pulse)})`, border: `6px solid ${bad ? ERR : VIO}`, background: bad ? 'rgba(239,67,67,0.1)' : 'rgba(123,97,255,0.1)', borderRadius: 28, padding: '10px 50px', fontSize: 110, fontWeight: 900, color: bad ? ERR : VIO, lineHeight: 1.2 }}>{txt}</div>
  );
  return (
    <Bg>
      {'AAABBBCC'.split('').map((ch, j) => (
        <Tile key={j} x={464 + j * 126 + 6 * Math.sin(f / 6 + j * 2.1)} y={400 + 16 * Math.sin(f / 5 + j * 1.7)} s={110} l={ch} />
      ))}
      <div style={{ position: 'absolute', left: 0, top: 600, width: 1920, display: 'flex', justifyContent: 'center', gap: 140 }}>
        {chip(c1, false, '100+?')}
        {chip(c2, true, 'fewer?')}
      </div>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [tA, tB, tC] = sq(scene, 0, 'a b c');
  const jit = 1 - ease(f, 0, 40);
  const ring = (j: number) => {
    const t = j < 3 ? tA : j < 6 ? tB : tC;
    return f >= t - 4 && f < t + 40 ? VIO : undefined;
  };
  return (
    <Bg>
      <Card x={120} y={130} w={1680} start={-6} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
        How many ways can the eight letters <Mark on={wf(scene, 0, 'we')}><span style={{ whiteSpace: 'nowrap' }}>A, A, A, B, B, B, C, C</span></Mark> be arranged in a row so that <Mark on={wf(scene, 1, 'no two')}>no two equal letters are next to each other</Mark>?
      </Card>
      {'AAABBBCC'.split('').map((ch, j) => (
        <Tile key={j} x={464 + j * 126 + 6 * jit * Math.sin(f / 6 + j * 2.1)} y={440 + 16 * jit * Math.sin(f / 5 + j * 1.7)} s={110} l={ch} ring={ring(j)} />
      ))}
      <ChRow y={680} start={() => -4} pulse={(i) => [wf(scene, 2, 'forty'), wf(scene, 2, 'sixty'), wf(scene, 2, 'seventy'), wf(scene, 2, 'seventy four'), wf(scene, 2, 'hundred')][i]} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a1, a2, b1, b2, c1, c2] = sq(scene, 1, 'a a b b c c');
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Card x={120} y={130} w={1680} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '18px 34px' }}>
        <Prompt />
      </Card>
      <Vis b={T(1, 0)}>
        <Row x={464} y={440} s={110} gap={16} l="AAABBBCC" />
      </Vis>
      <Vis b={T(2, 0)}>
        <Row x={300} y={420} s={120} gap={16} l="AA" start={a1 - 8} stag={a2 - a1} bars={ease(f, a2 - 2, 12)} />
        <Row x={832} y={420} s={120} gap={16} l="BB" start={b1 - 8} stag={b2 - b1} bars={ease(f, b2 - 2, 12)} />
        <Row x={1364} y={420} s={120} gap={16} l="CC" start={c1 - 8} stag={c2 - c1} bars={ease(f, c2 - 2, 12)} />
        <Tag x={960} y={640} center start={b2 + 10} color={ERR}>not allowed</Tag>
      </Vis>
      <Row x={511} y={420} s={100} gap={14} l="ACBABCAB" start={T(2, 0.2)} stag={6} />
      <Ok x={511} y={600} start={wf(scene, 2, 'fine')}>a row we count</Ok>
      <ChRow y={750} size={52} start={() => -20} />
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      <Prompt />
    </Card>
    <Row x={130} y={400} s={90} gap={12} l="AAABBBCC" />
    <ChRow x={130} y={600} centre={false} size={52} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      <Prompt2 />
    </Card>
    <Row x={130} y={400} s={90} gap={12} l="AAABBCC" />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </Bg>
);

// ---------- aside: Solution 1 ----------
const Aside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const lift = ease(f, W(0, 'set'), 24);
  const row1Out = 1 - ease(f, W(1, 'here'), 10);
  const sortAt = W(3, 'by');
  const fn = (i: number): RowState => {
    const appear = ease(f, W(1, 'here') + i * 2, 10);
    const hide = ease(f, T(2, 0), 10);
    const back = ease(f, T(3, 0), 10);
    const o = appear * (1 - hide * (1 - back));
    const p = ease(f, sortAt, 28);
    return { p: mix(boardPos(i), poolPos(i), p), o, bars: ease(f, W(3, 'sort'), 14) };
  };
  const sp = (x0: number, x1: number) => x0 + (x1 - x0) * lift;
  return (
    <Bg>
      {/* L0: eight tiles, both C tiles lift off and park top right */}
      {'AAABBB'.split('').map((ch, j) => (
        <Tile key={j} x={464 + j * 126} y={400} s={110} l={ch} o={row1Out} />
      ))}
      <Tile x={sp(464 + 6 * 126, 1660)} y={400 + (125 - 400) * lift} s={sp(110, 90)} l="C" />
      <Tile x={sp(464 + 7 * 126, 1770)} y={400 + (125 - 400) * lift} s={sp(110, 90)} l="C" />
      <Vis b={T(1, 0)}>
        <Tag x={380} y={620} center start={W(0, 'set')} color={AMB}>C tiles aside</Tag>
        <Say x={650} y={606} center start={W(0, 'set', 8)} size={60} color={GREY}>→</Say>
        <Tag x={960} y={620} center start={W(0, 'line')} color={GRN}>line up the rest</Tag>
        <Say x={1270} y={606} center start={W(0, 'line', 8)} size={60} color={GREY}>→</Say>
        <Tag x={1550} y={620} center start={W(0, 'put')} color={VIO}>C tiles back</Tag>
      </Vis>
      <Vis a={T(1, 0)}>
        <Tile x={1660} y={125} s={90} l="C" o={1 - ease(f, T(4, 0), 10)} />
        <Tile x={1770} y={125} s={90} l="C" o={1 - ease(f, T(4, 0), 10)} />
      </Vis>
      {/* L1 + L3: the board of all the rows */}
      <Mini rows={SIX} fn={fn} />
      <Say x={960} y={150} center start={W(1, 'twenty')} end={T(2, 0)} size={64} color={VIO}>20 rows</Say>
      <Say x={960} y={120} center start={W(3, 'twenty')} end={W(3, 'touching')} size={64} color={VIO}>20 rows</Say>
      {/* L2: one C splits a pair; two C tiles in one spot touch */}
      <Vis a={T(2, 0.02)} b={W(2, 'but')}>
        <Row x={595} y={330} s={110} gap={14} l="ABBABA" bars={ease(f, T(2, 0.12), 12)} drop={{ idx: 2, at: W(2, 'split') }} />
        <Say x={960} y={640} center start={W(2, 'one')} size={52} color={VIO}>one C fixes one pair</Say>
      </Vis>
      <Vis a={W(2, 'but')} b={T(3, 0)}>
        <Row x={470} y={330} s={110} gap={14} l="ABABAB" drop={[{ idx: 3, at: W(2, 'share') }, { idx: 3, at: W(2, 'share', 6) }]} ccBars={ease(f, W(2, 'touch'), 12)} />
        <Say x={960} y={640} center start={W(2, 'share')} size={52} color={ERR}>two C tiles in one spot touch</Say>
      </Vis>
      {/* L3: the bins */}
      <Shelf start={[W(3, 'touching'), W(3, 'touching'), W(3, 'touching'), W(3, 'touching')]} ls={[W(3, 'touching', 6), W(3, 'touching', 12), W(3, 'touching', 18), W(3, 'touching', 24)]} />
    </Bg>
  );
};

// ---------- zero ----------
const stepPos = (f: number, steps: [number, number][], k0: number) => {
  let cur = k0;
  let x = k0;
  for (const [fr, k] of steps) {
    if (f >= fr) {
      x = cur + (k - cur) * ease(f, fr, 8);
      if (f >= fr + 8) cur = k;
    }
  }
  return x;
};
const slotCx = (k: number) => 390 + k * 180 + 30;
const Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const sh = ease(f, W(1, 'these'), 16);
  const fn = sortFn(SIX, SIXI, [], { 0: W(0, 'two rows') }, sh, 20);
  const inner = [0, 1, 2, 3, 4, 5, 6].map((k) => W(2, 'five', 6 * k));
  const endsAt = W(2, 'ends');
  const sevenAt = W(2, 'seven');
  const nums = (k: number): string | null => {
    if (f >= sevenAt) return String(k + 1);
    if (k >= 1 && k <= 5) return f >= inner[k] ? String(k) : null;
    return f >= endsAt ? 'end' : null;
  };
  // left C tile steps over the spots in L3
  const steps: [number, number][] = [[W(3, 'left'), 0], [W(3, 'spot two'), 1], ...[2, 3, 4, 5].map((k, j): [number, number] => [W(3, 'so') + 10 * j, k])];
  const leftK = stepPos(f, steps, 1);
  const cur = steps.filter(([fr]) => f >= fr + 6).map(([, k]) => k).pop();
  const lit = (k: number) => (f >= W(3, 'other') && cur !== undefined && k > cur && f < T(4, 0) ? 1 : 0);
  const park = ease(f, W(1, 'c'), 22);
  const c1x = 1660 + (slotCx(1) - 45 - 1660) * park;
  const c2x = 1770 + (slotCx(4) - 45 - 1770) * park;
  const cy = 125 + 45 * park;
  const c2o = 1 - ease(f, W(3, 'left', -6), 10);
  const t4 = sq(scene, 4, 'six five four three two one');
  return (
    <Bg>
      <Shelf sh={sh} hot={[ease(f, W(0, 'two rows'), 10), 0, 0, 0]}>
        <Mini rows={SIX} fn={fn} />
      </Shelf>
      <ParkedC b={W(1, 'c')} />
      <Tag x={70} y={135} start={W(1, 'these')} color={GRN}>0 pairs</Tag>
      <Vis a={W(1, 'these')}>
        <SlotRow x={390} y={290} s={120} slotW={60} l="ABABAB" slots={ease(f, W(1, 'any'), 12)} nums={nums} lit={lit} />
      </Vis>
      <Vis a={W(1, 'c')}>
        <Tile x={f < W(3, 'left') ? c1x : slotCx(leftK) - 45} y={cy} s={90} l="C" />
        <Tile x={c2x} y={cy} s={90} l="C" o={c2o} />
      </Vis>
      <Say x={960} y={500} center start={W(3, 'six')} end={W(3, 'spot two')} size={64} color={GRN}>6 spots</Say>
      <Say x={960} y={500} center start={W(3, 'five')} end={T(4, 0)} size={64} color={GRN}>{cur === 5 ? '1 spot' : `${6 - (cur ?? 1)} spots`}</Say>
      <Eq x={960} y={500} center start={sevenAt} end={W(3, 'six', -10)} tex="5 + 2 = 7 \text{ spots}" size={72} />
      <Vis a={T(4, 0)} b={T(5, 0)}>
        <Eqn x={960} y={500} center parts={[['6', t4[0]], ['+ 5', t4[1]], ['+ 4', t4[2]], ['+ 3', t4[3]], ['+ 2', t4[4]], ['+ 1', t4[5]], ['= 21', W(4, 'twenty one')]]} />
      </Vis>
      <Eqn x={960} y={492} center parts={[['2', W(5, 'two')], ['\\times 21', W(5, 'times')], ['= 42', W(5, 'forty two')]]} />
      <Tag x={780} y={588} center start={W(5, 'done')} color={VIO}>Done?</Tag>
      <Tag x={1100} y={588} center start={W(5, 'not')} color={ERR}>not yet</Tag>
    </Bg>
  );
};

// ---------- onepair ----------
const OneP: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const sh = f < T(1, 0) ? 1 - ease(f, 0, 14) : ease(f, T(1, 0), 14);
  const fn = sortFn(SIX, SIXI, [0], { 1: W(0, 'look') }, sh, 10);
  const hopStart = W(2, 'any');
  const dur = Math.max(8, Math.floor((lineEnd(scene, 2) - hopStart) / 6));
  const order = [0, 1, 3, 4, 5, 6];
  const hop = Math.min(5, Math.max(0, Math.floor((f - hopStart) / dur)));
  const hopping = f >= hopStart;
  const hk = order[hop];
  const litK = (k: number) => (hopping && order.slice(0, hop + 1).includes(k) ? (k === hk ? 1 : 0.5) : 0);
  const cx = slotCx(hk) - 45;
  return (
    <Bg>
      <Shelf sh={sh} hot={[0, ease(f, W(0, 'look'), 10), 0, 0]}>
        <Mini rows={SIX} fn={fn} />
      </Shelf>
      <Tag x={510} y={138} center start={W(0, 'four')} end={T(1, 0)} color={AMB}>4 rows</Tag>
      <Tag x={70} y={135} start={T(1, 0)} color={AMB}>1 pair</Tag>
      <Vis a={T(1, 0.02)} b={T(2, 0)}>
        <Row x={595} y={300} s={110} gap={14} l="ABBABA" start={T(1, 0.05)} stag={3} bars={ease(f, W(1, 'touch'), 12)} drop={{ idx: 2, at: W(1, 'right') }} />
        <Ok x={700} y={560} start={W(1, 'between')}>one C fixes the pair</Ok>
      </Vis>
      <Vis a={T(2, 0.02)} b={T(3, 0)}>
        <SlotRow x={390} y={300} s={120} slotW={60} l="ABBABA" slots={1} lit={litK} used={[2]} />
        <Tile x={slotCx(2) - 45} y={180} s={90} l="C" />
        <Tile x={cx} y={hopping ? 180 : -200} s={90} l="C" ring={VIO} />
        <Say x={960} y={560} center start={W(2, 'six')} size={60} color={GRN}>6 spots left</Say>
      </Vis>
      <Eqn x={960} y={440} center parts={[['4', W(3, 'four')], ['\\times 6', W(3, 'times')], ['= 24', W(3, 'twenty four')]]} />
      <Eqn x={960} y={580} center parts={[['42', W(3, 'brings')], ['+ 24', W(3, 'brings', 8)], ['= 66', W(3, 'sixty six')]]} />
    </Bg>
  );
};

// ---------- twopair ----------
const TwoP: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const x3 = W(3, 'three', -14); // 8 x 1 = 8 stays until here
  const sh = f < T(1, 0) ? 1 - ease(f, 0, 14) : f < x3 ? ease(f, T(1, 0), 14) : 1 - ease(f, x3, 14);
  const fn = sortFn(SIX, SIXI, [0, 1], { 2: W(0, 'four'), 3: W(3, 'more') }, sh, 6);
  const hot = [0, 0, ease(f, W(0, 'four'), 10) * (1 - ease(f, x3, 10)), ease(f, W(3, 'three'), 10)];
  return (
    <Bg>
      <Shelf sh={sh} hot={hot}>
        <Mini rows={SIX} fn={fn} />
      </Shelf>
      <Tag x={990} y={138} center start={W(0, 'eight')} end={T(1, 0)} color={VIO}>8 rows</Tag>
      <Tag x={70} y={135} start={T(1, 0)} end={x3} color={VIO}>2 pairs</Tag>
      <Vis a={T(1, 0.02)} b={T(2, 0)}>
        <Row x={471} y={300} s={110} gap={14} l="AABBAB" start={T(1, 0.05)} stag={3} bars={ease(f, W(1, 'take'), 12)} drop={[{ idx: 1, at: W(1, 'a pair') }, { idx: 3, at: W(1, 'b pair') }]} />
      </Vis>
      <Vis a={T(2, 0.02)} b={x3}>
        <Row x={511} y={300} s={100} gap={14} l="ACABCBAB" start={W(2, 'gives')} stag={7} />
        <Ok x={511} y={450} start={W(2, 'one way')}>each row works one way</Ok>
        <Eqn x={960} y={556} center parts={[['8', W(2, 'eight')], ['\\times 1', W(2, 'works')], ['= 8', W(2, 'one way')]]} />
      </Vis>
      <Vis a={W(3, 'even')} b={T(4, 0)}>
        <Row x={511} y={580} s={100} gap={14} l="AAABBB" bars={1} drop={[{ idx: 1, at: W(3, 'even', 4) }, { idx: 2, at: W(3, 'even', 10) }]} />
        <Say x={1440} y={610} start={W(3, 'save')} size={52} color={ERR}>pairs left over</Say>
      </Vis>
      <Eqn x={960} y={570} center parts={[['66', W(4, 'sixty six')], ['+ 8', W(4, 'plus')], ['= 74', W(4, 'seventy four')]]} />
      <Confetti x={960} y={760} start={lineEnd(scene, 4)} seed={7} />
      <Badge x={960} y={760} text="D · 74" start={lineEnd(scene, 4)} />
    </Bg>
  );
};

// ---------- wall: Solution 2 ----------
const WALLROW = 'ABCBABCA';
const Wall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const grow = ease(f, W(0, 'wall'), 16);
  const boxes = ease(f, W(0, 'pieces'), 14);
  const PIECES: [number, number][] = [[0, 2], [3, 3], [7, 1]];
  const fill = ease(f, W(1, 'whole'), 12);
  const x0 = 511;
  const pr = (a: string, b: string, y: number, x: number, s = 100) => (
    <>
      <Row x={x} y={y} s={s} gap={14} l={a} />
      <Row x={x + (a.length * (s + 14)) + 60} y={y} s={s} gap={14} l={b} />
    </>
  );
  return (
    <Bg>
      <Vis b={T(2, 0)}>
        {WALLROW.split('').map((ch, j) => (
          ch === 'C' ? <Tile key={j} x={x0 + j * 114} y={330 - 40 * grow} s={100} h={100 + 80 * grow} l="C" /> : <Tile key={j} x={x0 + j * 114} y={330} s={100} l={ch} />
        ))}
        {PIECES.map(([j0, n], q) => (
          <div key={q} style={{ position: 'absolute', left: x0 + j0 * 114 - 10, top: 308, width: n * 114 - 14 + 20, height: 144, boxSizing: 'border-box', borderRadius: 24, border: `5px dashed ${VIO}`, opacity: boxes }} />
        ))}
        <Tag x={960} y={150} center start={W(0, 'wall')} color={AMB}>C is a wall</Tag>
        <Tag x={1000} y={500} center start={W(0, 'pieces')} end={T(1, 0)} color={VIO}>pieces</Tag>
        <Tile x={796} y={520} s={100} l="B" ring={f > W(1, 'first') ? VIO : undefined} o={ease(f, W(1, 'first') - 10, 10)} />
        <Tile x={910} y={520} s={100} l={fill > 0.5 ? 'A' : '?'} o={ease(f, W(1, 'inside'), 10)} />
        <Tile x={1024} y={520} s={100} l={fill > 0.5 ? 'B' : '?'} o={ease(f, W(1, 'inside'), 10)} />
        <Say x={960} y={640} center start={W(1, 'take')} size={56} color={VIO}>they take turns</Say>
        <Say x={960} y={720} center start={W(1, 'first', 4)} size={52} color={GREY}>the first letter decides</Say>
      </Vis>
      <Vis a={T(2, 0.02)} b={T(3, 0)}>
        <Say x={200} y={290} start={T(2, 0.05)} size={56} color={VIO}>even piece</Say>
        <Row x={739} y={250} s={100} gap={14} l="ABAB" start={W(2, 'even')} stag={5} />
        <Row x={739} y={420} s={100} gap={14} l="BABA" start={W(2, 'either')} stag={5} />
        <Say x={1380} y={300} center start={W(2, 'half')} size={64} color={GRN}>2 A + 2 B</Say>
        <Tag x={1380} y={470} center start={W(2, 'two ways')} color={GRN} size={56}>2 ways</Tag>
      </Vis>
      <Vis a={T(3, 0.02)} b={T(4, 0)}>
        <Row x={300} y={300} s={100} gap={14} l="ABA" start={W(3, 'odd')} stag={5} />
        <Row x={1100} y={300} s={100} gap={14} l="BAB" start={W(3, 'extra', 20)} stag={5} />
        <Say x={464} y={440} center start={W(3, 'extra')} size={52} color={VIO}>one extra A</Say>
        <Say x={1264} y={440} center start={W(3, 'extra', 28)} size={52} color={VIO}>one extra B</Say>
        <Tag x={960} y={620} center start={W(3, 'even')} color={GRN} size={52}>together: 3 A + 3 B</Tag>
      </Vis>
      <Vis a={T(4, 0.02)}>
        {pr('ABA', 'BAB', 260, 520)}
        {pr('BAB', 'ABA', 440, 520)}
        <Tag x={960} y={620} center start={W(4, 'two ways')} color={GRN} size={56}>2 ways</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- cases ----------
const Seg: React.FC<{ x: number; y: number; parts: (string | number)[]; start: number; o?: number }> = ({ x, y, parts, start, o = 1 }) => {
  const f = useCurrentFrame();
  let cx = 0;
  const a = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: a * o, transform: `translateY(${(1 - a) * 14}px)` }}>
      {parts.map((p, i) => {
        const w = p === 'C' ? 76 : typeof p === 'number' ? p * 50 + 14 : 64;
        const left = cx;
        cx += w + 10;
        if (p === 'C') return <Tile key={i} x={left} y={0} s={76} l="C" />;
        const odd = typeof p === 'number' && p % 2 === 1;
        const col = typeof p !== 'number' ? GREY : odd ? VIO : GRN;
        return (
          <div key={i} style={{ position: 'absolute', left, top: 0, width: w, height: 76, boxSizing: 'border-box', borderRadius: 18, border: `5px ${typeof p === 'number' ? 'solid' : 'dashed'} ${col}`, background: typeof p === 'number' ? `${col}22` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: col }}>{p}</div>
        );
      })}
    </div>
  );
};
const LEDGER: [string, string][] = [['both ends', '2'], ['one end', '28'], ['no end: 2, 2, 2', '8'], ['no end: 4, 1, 1', '12'], ['no end: 3, 2, 1', '24']];
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const t5 = sq(scene, 5, 'two two two two times two times two eight');
  const led = [W(0, 'two rows'), W(4, 'twenty eight'), t5[8], W(6, 'twelve'), W(7, 'twenty four')];
  const orders = ['3 2 1', '3 1 2', '2 3 1', '2 1 3', '1 3 2', '1 2 3'];
  const w8 = W(8, 'seventy four');
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 1260, top: 160, width: 600 }}>
        {LEDGER.map(([lab, val], i) => {
          const a = ease(f, led[i], 12);
          return (
            <div key={lab} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', height: 92, fontSize: 48, fontWeight: 800, opacity: a, transform: `translateX(${(a - 1) * 24}px)`, borderBottom: '3px solid rgba(30,40,80,0.1)' }}>
              <span>{lab}</span>
              <span style={{ fontSize: 64, fontWeight: 900, color: GRN }}>{val}</span>
            </div>
          );
        })}
      </div>
      <Vis a={T(0, 0.02)} b={T(1, 0)}>
        <Seg x={80} y={260} parts={['C', 6, 'C']} start={W(0, 'both')} />
        <Tag x={620} y={268} start={W(0, 'even')} color={GRN} size={52}>×2</Tag>
      </Vis>
      <Vis a={T(1, 0.02)} b={T(2, 0)}>
        <Seg x={80} y={260} parts={['C', '?', 'C', '?']} start={W(1, 'one')} />
        <Eqn x={80} y={400} parts={[['?\\,+\\,? = 6', W(1, 'add')]]} size={72} />
      </Vis>
      <Vis a={T(2, 0.02)} b={T(3, 0)}>
        <Seg x={80} y={190} parts={['C', 1, 'C', 5]} start={W(2, 'one')} />
        <Seg x={80} y={310} parts={['C', 3, 'C', 3]} start={W(2, 'three')} />
        <Seg x={80} y={430} parts={['C', 5, 'C', 1]} start={W(2, 'five', 0, 1)} />
        <Tag x={700} y={310} start={W(2, 'odd')} color={VIO} size={52}>odd pair ×2</Tag>
        <Tag x={700} y={560} start={W(2, 'six rows')} color={GRN} size={56}>6 rows</Tag>
      </Vis>
      <Vis a={T(3, 0.02)} b={T(4, 0)}>
        <Seg x={80} y={230} parts={['C', 2, 'C', 4]} start={W(3, 'two')} />
        <Seg x={80} y={370} parts={['C', 4, 'C', 2]} start={W(3, 'four')} />
        <Eq x={620} y={238} start={W(3, 'both')} tex="2 \times 2 = 4" size={64} />
        <Eq x={620} y={378} start={W(3, 'both', 20)} tex="2 \times 2 = 4" size={64} />
        <Tag x={700} y={540} start={W(3, 'eight')} color={GRN} size={56}>8 rows</Tag>
      </Vis>
      <Vis a={T(4, 0.02)} b={T(5, 0)}>
        <Eqn x={80} y={170} parts={[['6', W(4, 'six')], ['+ 8', W(4, 'plus')], ['= 14', W(4, 'fourteen')]]} size={72} />
        <Seg x={80} y={340} parts={['C', 1, 'C', 5]} start={W(4, 'left')} />
        <Seg x={80} y={440} parts={[5, 'C', 1, 'C']} start={W(4, 'right')} />
        <Eqn x={80} y={560} parts={[['14', W(4, 'left')], ['\\times 2', W(4, 'right')], ['= 28', W(4, 'twenty eight')]]} size={72} />
      </Vis>
      <Vis a={T(5, 0.02)} b={T(6, 0)}>
        <Seg x={80} y={260} parts={[2, 'C', 2, 'C', 2]} start={W(5, 'three')} />
        <Eqn x={80} y={420} parts={[['2', t5[3]], ['\\times 2', t5[4]], ['\\times 2', t5[6]], ['= 8', t5[8]]]} size={72} />
      </Vis>
      <Vis a={T(6, 0.02)} b={T(7, 0)}>
        <Seg x={80} y={190} parts={[4, 'C', 1, 'C', 1]} start={W(6, 'four')} />
        <Seg x={80} y={290} parts={[1, 'C', 4, 'C', 1]} start={W(6, 'four', 6)} />
        <Seg x={80} y={390} parts={[1, 'C', 1, 'C', 4]} start={W(6, 'four', 12)} />
        <Eqn x={80} y={500} parts={[['2', W(6, 'two')], ['\\times 2', W(6, 'times')], ['= 4', W(6, 'four rows')]]} size={64} />
        <Eqn x={80} y={620} parts={[['3', W(6, 'three')], ['\\times 4', W(6, 'orders')], ['= 12', W(6, 'twelve')]]} size={64} />
      </Vis>
      <Vis a={T(7, 0.02)} b={W(7, 'six', -8)}>
        <Seg x={80} y={260} parts={[3, 'C', 2, 'C', 1]} start={W(7, 'three')} />
        <Eqn x={80} y={420} parts={[['2', W(7, 'gives')], ['\\times 2', W(7, 'gives', 6)], ['= 4', W(7, 'four')]]} size={72} />
      </Vis>
      <Vis a={W(7, 'six', -4)} b={T(8, 0)}>
        {orders.map((o, i) => (
          <div key={o} style={{ position: 'absolute', left: 80 + (i % 2) * 360, top: 180 + Math.floor(i / 2) * 100, width: 330, height: 84, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${VIO}`, background: 'rgba(123,97,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, W(7, 'six') + i * 4, 10) }}>{o}</div>
        ))}
        <Eqn x={80} y={540} parts={[['6', W(7, 'six')], ['\\times 4', W(7, 'six', 8)], ['= 24', W(7, 'twenty four')]]} size={72} />
      </Vis>
      <Vis a={T(8, 0.02)}>
        <Eqn x={80} y={330} parts={[['2', W(8, 'two')], ['+ 28', W(8, 'twenty eight')], ['+ 8', W(8, 'eight', 0, 1)], ['+ 12', W(8, 'twelve')], ['+ 24', W(8, 'twenty four')], ['= 74', w8]]} size={64} />
        <Ok x={80} y={500} start={W(8, 'again')}>74 again</Ok>
        <Chime at={lineEnd(scene, 8)} />
      </Vis>
      <Card x={120} y={720} w={1680} start={T(9, 0.2)} color={VIO} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', padding: '14px 30px' }}>
        A few special letters split the row into easy pieces
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const CHIPS = ['0 pairs', '1 pair', '2 pairs', '3 or more'];
type St = 'yes' | 'no' | 'half' | 'skip';
const Chips: React.FC<{ y: number; st: St[]; at: number; missAt: number }> = ({ y, st, at: a, missAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHIPS.map((c, i) => {
        const s = st[i];
        const p = ease(f, a + i * 5, 10);
        const m = s === 'no' || s === 'half' ? ease(f, missAt, 10) : 0;
        const col = s === 'yes' ? GRN : s === 'skip' ? GREY : m > 0.4 ? ERR : s === 'half' ? AMB : GREY;
        return (
          <div key={c}>
            <div style={{ position: 'absolute', left: 20 + i * 380, top: y, width: 350, height: 100, boxSizing: 'border-box', borderRadius: 24, border: `6px ${s === 'yes' ? 'solid' : 'dashed'} ${col}`, background: s === 'yes' ? 'rgba(12,194,129,0.14)' : m > 0.4 ? 'rgba(239,67,67,0.12)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: p }}>{c}</div>
            {(s === 'no' || s === 'half') && <div style={{ position: 'absolute', left: 20 + i * 380, top: y + 108, width: 350, textAlign: 'center', fontSize: 52, fontWeight: 900, color: ERR, opacity: m }}>{s === 'half' ? 'half missed' : 'missed'}</div>}
          </div>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const head = (t: string, a: number) => <Say x={20} y={4} start={a} size={60} color={ERR} weight={900}>{t}</Say>;
  const cardStyle = { height: 640, padding: 0 };
  const E = ['ACBABCAB'.split(''), 'ACBABCAB'.split('')];
  const fade = 1 - ease(f, W(4, 'look'), 14);
  const rg = (col: [number, number, number]) => `rgba(${col[0]},${col[1]},${col[2]},${fade})`;
  const V_: [number, number, number] = [123, 97, 255];
  const G_: [number, number, number] = [12, 194, 129];
  const eRow = (y: number, a: [number, number, number], b: [number, number, number], st: number) =>
    E[0].map((ch, j) => <Tile key={`${y}-${j}`} x={170 + j * 114} y={y} s={100} l={ch} o={ease(f, st + j * 3, 8)} ring={j === 1 ? rg(a) : j === 5 ? rg(b) : undefined} />);
  return (
    <Bg>
      <Vis a={T(0, 0)} b={T(1, 0)}>
        <Card x={170} y={140} w={1580} start={T(0, 0.02)} color={ERR} style={cardStyle}>
          {head('Choice A', T(0, 0.02))}
          <Chips y={110} st={['yes', 'no', 'no', 'skip']} at={W(0, 'counts')} missAt={W(0, 'misses')} />
          <Eqn x={30} y={320} parts={[['2', W(0, 'two', 0, 0)], ['\\times 21', W(0, 'two', 0, 0)], ['= 42', W(0, 'forty two')]]} size={80} />
          <Say x={30} y={500} start={W(0, 'misses')} size={52} color={ERR}>it misses the rows the C tiles fix</Say>
        </Card>
      </Vis>
      <Vis a={T(1, 0)} b={T(2, 0)}>
        <Card x={170} y={140} w={1580} start={T(1, 0.02)} color={ERR} style={cardStyle}>
          {head('Choice B', T(1, 0.02))}
          <Chips y={110} st={['yes', 'yes', 'no', 'skip']} at={W(1, 'stops')} missAt={W(1, 'misses')} />
          <Eqn x={30} y={320} parts={[['42', W(1, 'sixty six', -12)], ['+ 24', W(1, 'sixty six', -6)], ['= 66', W(1, 'sixty six')]]} size={80} />
          <Say x={30} y={500} start={W(1, 'eight')} size={52} color={ERR}>it misses the eight two-pair rows</Say>
        </Card>
      </Vis>
      <Vis a={T(2, 0)} b={T(3, 0)}>
        <Card x={170} y={140} w={1580} start={T(2, 0.02)} color={ERR} style={cardStyle}>
          {head('Choice C', T(2, 0.02))}
          <Chips y={110} st={['yes', 'yes', 'half', 'skip']} at={W(2, 'seventy', -20)} missAt={W(2, 'eight')} />
          {['AABABB', 'AABBAB', 'ABAABB', 'ABBAAB'].map((l, j) => (
            <Row key={l} x={30} y={290 + j * 80} s={52} gap={8} l={l} start={W(2, 'get') + j * 8} bars={1} />
          ))}
          {['BAABBA', 'BABBAA', 'BBAABA', 'BBABAA'].map((l, j) => (
            <Row key={l} x={430} y={290 + j * 80} s={52} gap={8} l={l} bars={1} o={0.4 * ease(f, W(2, 'eight'), 10)} />
          ))}
          <Say x={850} y={430} start={W(2, 'say')} size={52} color={GRN}>A starters: kept</Say>
          <Eqn x={850} y={320} parts={[['66', W(2, 'seventy')], ['+ 4', W(2, 'four')], ['= 70', W(2, 'four', 12)]]} size={80} />
          <Say x={850} y={500} start={W(2, 'eight')} size={52} color={ERR}>B starters: missed</Say>
        </Card>
      </Vis>
      <Vis a={T(3, 0)}>
        <Card x={170} y={140} w={1580} start={T(3, 0.02)} color={ERR} style={cardStyle}>
          {head('Choice E', T(3, 0.02))}
        </Card>
        <div style={{ position: 'absolute', left: 170 + 6, top: 140 + 6, width: 1568, height: 628 }}>
          {eRow(150, V_, G_, W(3, 'one'))}
          <Say x={1130} y={155} start={W(3, 'swapping')} size={60} color={AMB}>⇄ swap</Say>
          {eRow(300, G_, V_, W(3, 'new'))}
          <Say x={1130} y={310} start={W(3, 'new')} size={52} color={GREY}>a new row?</Say>
          <Eqn x={170} y={430} parts={[['2', W(4, 'swap')], ['\\times 74', W(4, 'swap', 6)], ['= 148', W(4, 'swap', 14)]]} size={80} />
          <Say x={170} y={545} start={W(4, 'look')} size={52} color={ERR}>the same row, counted twice</Say>
        </div>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const ghost = 1 - ease(f, T(1, 0.05), 12);
  const close = ease(f, T(1, 0.05), 16);
  const j6 = (j: number) => 460 + j * 126 + 67 * close - (j >= 5 ? 126 * close : 0);
  return (
    <Bg>
      {'AAABB'.split('').map((ch, j) => <Tile key={j} x={460 + j * 126 + 67 * close} y={300} s={110} l={ch} o={ease(f, T(0, 0.1) + j * 5, 8)} />)}
      <Tile x={460 + 5 * 126} y={300} s={110} l="B" o={0.3 * ease(f, wf(scene, 0, 'twice') - 20, 10) * ghost} dashed />
      <div style={{ position: 'absolute', left: 460 + 5 * 126 - 8, top: 346, width: 130, height: 8, background: ERR, borderRadius: 4, transform: 'rotate(-35deg)', opacity: ease(f, wf(scene, 0, 'twice') - 14, 10) * ghost }} />
      {[6, 7].map((j) => <Tile key={j} x={j6(j)} y={300} s={110} l="C" o={ease(f, T(0, 0.75), 10)} />)}
      <Card x={210} y={520} w={1500} start={T(1, 0.25)} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
        <Prompt2 />
      </Card>
    </Bg>
  );
};

// ---------- variant-answer ----------
const FIVEG = FIVE.map(groupOf);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const sh = ease(f, T(1, 0), 14);
  const appear = (i: number) => ease(f, W(0, 'line') + i * 4, 10);
  const move = W(0, 'sort');
  const fn = (i: number, fr: number): RowState => {
    const g = FIVEG[i];
    const bin = binPos(g, FIVEI[i]);
    const q = ease(fr, move + FIVEI[i] * 6 + g * 8, 22);
    const o = q > 0 ? (g === 3 ? 1 - 0.5 * q : 1) : appear(i) * (1 - sh);
    return { p: mix(poolPos(i), bin, q), o, bars: 1 };
  };
  const t1 = [0, 1, 2, 3, 4].map((k) => W(1, 'six', 14 + 7 * k));
  const FOUR = [
    { l: 'AABAB', idx: 1 },
    { l: 'ABAAB', idx: 3 },
    { l: 'BAABA', idx: 2 },
    { l: 'BABAA', idx: 4 },
  ];
  const THREE = [
    { l: 'BAAAB', d: [2, 3] },
    { l: 'AABBA', d: [1, 3] },
    { l: 'ABBAA', d: [2, 4] },
  ];
  return (
    <Bg>
      <Vis b={T(2, 0)}>
        <Shelf sh={sh}>
          <Mini rows={FIVE} fn={fn} />
        </Shelf>
      </Vis>
      <Vis a={W(0, 'set')} b={T(1, 0)}>
        <Tile x={1660} y={125} s={90} l="C" />
        <Tile x={1770} y={125} s={90} l="C" />
      </Vis>
      <Vis a={T(1, 0.05)} b={T(2, 0)}>
        <SlotRow x={480} y={290} s={120} slotW={60} l="ABABA" slots={ease(f, W(1, 'six'), 12)} nums={(k) => (f >= W(1, 'six') + k * 4 ? String(k + 1) : null)} />
        <Eqn x={960} y={560} center parts={[['5', t1[0]], ['+ 4', t1[1]], ['+ 3', t1[2]], ['+ 2', t1[3]], ['+ 1', t1[4]], ['= 15', W(1, 'fifteen')]]} size={72} />
      </Vis>
      <Vis a={T(2, 0.02)} b={T(3, 0)}>
        {FOUR.map((r, j) => (
          <Row key={r.l} x={600} y={170 + j * 100} s={64} gap={8} l={r.l} start={W(2, 'four') + j * 6} stag={2} bars={1} drop={{ idx: r.idx, at: W(2, 'one c') + j * 6 }} />
        ))}
        <Eqn x={960} y={620} center parts={[['4', W(2, 'five spots')], ['\\times 5', W(2, 'five spots', 6)], ['= 20', W(2, 'twenty')]]} size={72} />
      </Vis>
      <Vis a={T(3, 0.02)} b={T(4, 0)}>
        {THREE.map((r, j) => (
          <Row key={r.l} x={420} y={170 + j * 100} s={64} gap={8} l={r.l} start={W(3, 'three rows') + j * 8} stag={2} bars={1} drop={r.d.map((d, q) => ({ idx: d, at: W(3, 'one way') + j * 14 + q * 4 }))} />
        ))}
        <Tag x={1000} y={170} start={W(3, 'three rows')} color={GRN} size={56}>3 rows</Tag>
        <Ok x={1000} y={290} start={W(3, 'one way')}>one way each</Ok>
        <Row x={420} y={500} s={64} gap={8} l="AAABB" bars={1} o={0.5 * ease(f, W(3, 'last'), 10)} />
        <Row x={940} y={500} s={64} gap={8} l="BBAAA" bars={1} o={0.5 * ease(f, W(3, 'last'), 10)} />
        <Say x={420} y={590} start={W(3, 'saved')} size={52} color={ERR}>3 pairs each: no way</Say>
      </Vis>
      <Vis a={T(2, 0.02)}>
        <Say x={440} y={740} center start={T(2, 0.02)} size={52} color={GRN}>0 pairs: 15</Say>
        <Say x={960} y={740} center start={W(2, 'twenty')} size={52} color={AMB}>1 pair: 20</Say>
        <Say x={1480} y={740} center start={W(3, 'each')} size={52} color={VIO}>2 pairs: 3</Say>
      </Vis>
      <Eqn x={960} y={300} center parts={[['15', W(4, 'fifteen')], ['+ 20', W(4, 'twenty')], ['+ 3', W(4, 'three')], ['= 38', W(4, 'thirty eight')]]} size={96} />
      <Confetti x={960} y={570} start={lineEnd(scene, 4)} seed={11} />
      <Badge x={960} y={570} text="38" start={lineEnd(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const rec = ease(f, T(1, 0), 10);
  const roam = [0, 1, 3, 4, 5, 6];
  const hs = W(1, 'left');
  const hk = roam[Math.min(5, Math.max(0, Math.floor((f - hs) / 12)))];
  return (
    <Bg>
      <Vis b={T(1, 0)}>
        <Tile x={150} y={200} s={110} l="C" />
        <Tile x={280} y={200} s={110} l="C" />
        <Say x={280} y={340} center start={W(0, 'set')} size={52} color={AMB}>set aside</Say>
        <Say x={450} y={210} start={W(0, 'line')} size={90} color={GREY}>→</Say>
        <Row x={600} y={200} s={110} gap={14} l="AABBAB" start={W(0, 'line')} stag={5} bars={ease(f, W(0, 'sort'), 12)} />
        <Say x={960} y={400} center start={W(0, 'sort')} size={52} color={VIO}>sort by touching pairs</Say>
        {BINS.map((b, g) => (
          <div key={g} style={{ position: 'absolute', left: 90 + g * 440, top: 520, width: 400, height: 150, boxSizing: 'border-box', borderRadius: 26, border: `5px dashed ${b.c}`, background: `${b.c}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: b.c, opacity: ease(f, W(0, 'sort', 6 + g * 6), 10) }}>{b.label}</div>
        ))}
      </Vis>
      <Vis a={T(1, 0)} b={T(2, 0)}>
        <Row x={470} y={160} s={100} gap={14} l="AABBAB" bars={ease(f, T(1, 0.02), 10)} green drop={[{ idx: 1, at: W(1, 'split') }, { idx: 3, at: W(1, 'split', 14) }]} />
        <Say x={960} y={318} center start={W(1, 'split')} size={52} color={GRN}>split every touching pair</Say>
        <SlotRow x={390} y={520} s={120} slotW={60} l="ABBABA" slots={rec} used={[2]} lit={(k) => (f >= hs && k === hk ? 1 : 0)} />
        <Tile x={slotCx(2) - 45} y={410} s={90} l="C" o={ease(f, W(1, 'split', 10), 10)} />
        <Tile x={slotCx(hk) - 45} y={f >= hs ? 410 : -200} s={90} l="C" ring={VIO} />
        <Say x={960} y={690} center start={hs} size={52} color={VIO}>the spare C roams</Say>
      </Vis>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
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
  twopair: TwoP,
  wall: Wall,
  cases: Cases,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: eight loose tiles, one touching pair ----------
export const Thumb: React.FC = () => {
  const s = 140;
  const pitch = 150;
  const x0 = 40;
  const TCOL: Record<string, [string, string, string]> = { A: ['rgba(12,194,129,0.22)', '#0cc281', '#087a54'], B: ['rgba(123,97,255,0.2)', '#7b61ff', '#5238e0'], C: ['rgba(245,159,10,0.3)', '#f59f0a', '#a35f00'] };
  const rows = ['ABAC', 'BBCA'];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Keep Them</span>, <span key="b" style={{ color: ERR }}>Apart!</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {rows.map((r, q) =>
          r.split('').map((ch, j) => {
            const [bg, bd, fg] = TCOL[ch];
            const y = 120 + q * 190;
            return (
              <g key={`${q}${j}`}>
                <rect x={x0 + j * pitch} y={y} width={s} height={s} rx={30} fill={bg} stroke={bd} strokeWidth={6} />
                <text x={x0 + j * pitch + s / 2} y={y + s / 2 + 3} textAnchor="middle" dominantBaseline="central" fontSize={90} fontWeight={900} fill={fg}>{ch}</text>
              </g>
            );
          }),
        )}
        <rect x={x0 + s / 2 + 10} y={120 + 190 + s + 12} width={pitch - 20} height={16} rx={8} fill={ERR} />
        <text x={340} y={560} textAnchor="middle" fontSize={120} fontWeight={900} fill={C.violet}>?</text>
      </svg>
    </ThumbFrame>
  );
};
