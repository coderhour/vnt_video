import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, Eq, ERR, GRN, Ladder, MarkIcon, OK, Say, SLUG, Tag, TargetTable, TICK, Tile, TileRow, VIO, Vis, type Pair, type TRow } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [144, 180, 216, 240, 288];
const VCH = [72, 81, 108, 144, 162];
const Q = (
  <>
    Exactly one positive whole number <i>n</i> is equal to 12 times the number of its positive factors. What is <i>n</i>?
  </>
);
const VQ = <>Exactly one positive whole number equals 9 times its number of factors. Which one?</>;
const SMALL = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15];
const BIG = [240, 120, 80, 60, 48, 40, 30, 24, 20, 16];

/** A "not 12" verdict: red cross + words. */
const Verdict: React.FC<{ x: number; y: number; start: number; text: string; ok?: boolean; size?: number }> = ({ x, y, start, text, ok, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color: ok ? OK : ERR, ...fadeUp(f, start, 10) }}>
      <MarkIcon ok={!!ok} size={size} start={start} />
      {text}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  const cx = 560;
  const cy = 455;
  return (
    <Bg>
      <Say x={cx} y={cy - 190} center start={-12} size={280} weight={900}>12</Say>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = ((-90 + 60 * k) * Math.PI) / 180;
        return <Dot key={k} x={cx + 270 * Math.cos(a)} y={cy + 270 * Math.sin(a)} start={t(0.14 + 0.045 * k)} />;
      })}
      <Tag x={1000} y={300} start={t(0.4)} color={GRN} size={64}>6 factors</Tag>
      <Eq x={1000} y={470} start={t(0.62)} tex={'12 = 2 \\times 6'} size={120} color={OK} />
    </Bg>
  );
};
const Dot: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  return <div style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, background: GRN, opacity: o, transform: `scale(${0.5 + 0.5 * o})` }} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={170} w={1680} start={0} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.32, padding: '24px 36px' }}>
      Exactly one positive whole number <i>n</i> is equal to <Mark on={at(scene, 1, 0.55)}>12 times the number of its positive factors</Mark>. What is <i>n</i>?
    </Card>
    <Tag x={0} y={0} start={1e9}>.</Tag>
    <ChoiceRow x={390} y={560} items={CH} size={56} start={() => 4} pulse={(i) => (i < 3 ? at(scene, 2, 0.3 + 0.25 * i) : at(scene, 3, 0.15 + 0.5 * (i - 3)))} />
    <ExactlyOne on={at(scene, 1, 0.25)} />
  </Bg>
);
/** Underline sweep under "Exactly one" is covered by the Mark on the whole phrase; this adds a small bump on the word. */
const ExactlyOne: React.FC<{ on: number }> = ({ on }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return <div style={{ position: 'absolute', left: 156, top: 250, width: 262 * p, height: 6, borderRadius: 4, background: GRN, opacity: 0.8 }} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e0 = at(scene, 1, 0);
  const swap = at(scene, 1, 0.2);
  return (
    <Bg>
      <Card x={120} y={130} w={1680} start={-10} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{Q}</Card>
      <ChoiceRow x={500} y={300} items={CH} size={44} start={() => -10} />
      <Say x={120} y={450} start={at(scene, 0, 0.1)} end={e0} size={58} color={VIO}>factor = divides <i>n</i> with no remainder</Say>
      {[['1', 220, 0.52], ['n', 410, 0.66]].map(([s, x, t]) => (
        <div key={s} style={{ position: 'absolute', left: (x as number) - 62, top: 580, width: 124, height: 124, borderRadius: 62, border: `8px solid ${GRN}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, fontStyle: s === 'n' ? 'italic' : 'normal', ...fadeUp(f, at(scene, 0, t as number), 10), opacity: ease(f, at(scene, 0, t as number), 10) * (1 - ease(f, e0, 10)) }}>{s}</div>
      ))}
      <Tag x={520} y={606} start={at(scene, 0, 0.8)} end={e0} color={GRN} size={56}>always</Tag>
      <Eq x={120} y={470} start={e0 + 4} end={swap} tex={'n = 12 \\times (\\text{number of factors})'} size={76} />
      <Eq x={120} y={470} start={swap} tex={'{\\color{#7b61ff}n \\div 12} = \\text{number of factors}'} size={76} />
      <div style={{ position: 'absolute', left: 124, top: 585, width: 250 * ease(f, at(scene, 1, 0.72), 12), height: 8, borderRadius: 4, background: VIO }} />
      <Tag x={124} y={620} start={at(scene, 1, 0.75)} size={52}>target</Tag>
    </Bg>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q}</Card>
    <ChoiceRow x={110} y={500} items={CH} size={44} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{VQ}</Card>
    <ChoiceRow x={110} y={520} items={VCH} letters={false} size={52} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-target ----------
const ROWS_Q: TRow[] = CH.map((c) => ({ c, need: c / 12 }));
const Sol1Target: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, at(scene, 2, 0.8), 24);
  const needs = [at(scene, 1, 0.25), at(scene, 1, 0.55), at(scene, 1, 0.85), at(scene, 2, 0.12), at(scene, 2, 0.32)];
  const rows = ROWS_Q.map((r, i) => ({ ...r, needAt: needs[i], mark: i === 3 }));
  return (
    <Bg>
      <TargetTable rows={rows} hdr="÷ 12" p={p} showAt={at(scene, 0, 0.5)} hdrSwapAt={at(scene, 1, 0.1)} markAt={at(scene, 2, 0.72)} />
    </Bg>
  );
};

// ---------- sol1-pairs ----------
const Sol1Pairs: SceneComponent = ({ scene }) => {
  const times: [number, number][] = [[0, 0.22], [0, 0.42], [0, 0.62], [0, 0.8], [1, 0.0], [1, 0.27], [1, 0.5], [1, 0.75], [2, 0.0], [2, 0.52]];
  const pairs: Pair[] = SMALL.map((a, k) => ({ col: k, a, b: BIG[k], at: at(scene, times[k][0], times[k][1]), flashAt: at(scene, 6, 0.02 + 0.045 * k) }));
  const gaps: [number, number, number][] = [[7, 760, 0.0], [9, 870, 0.12], [11, 980, 0.24], [13, 1090, 0.38], [14, 1200, 0.5]];
  const rows: TRow[] = CH.map((c, i) => ({ c, need: c / 12, needAt: -20, mark: i === 3, ...(i === 3 ? { has: 20, hasAt: at(scene, 6, 0.72), ok: true, okGlowAt: at(scene, 6, 0.72) } : {}) }));
  const bad = at(scene, 3, 0.9);
  return (
    <Bg>
      <TargetTable rows={rows} hdr="÷ 12" p={1} showAt={0} hdrSwapAt={-20} markAt={0} instant />
      <Ladder pairs={pairs} y0={340} dy={180} glowAt={at(scene, 5, 0.1)} glowEnd={at(scene, 6, 0)} />
      {gaps.map(([n, x, t]) => (
        <Gap key={n} n={n} x={x} start={at(scene, 3, t)} end={bad} />
      ))}
      <Say x={330} y={205} start={at(scene, 3, 0.6)} end={bad} size={48} color={ERR}>✗ remainder</Say>
      <Vis a={at(scene, 4, 0.1)}>
        <div style={{ position: 'absolute', left: 1292, top: 285, width: 14, height: 110, borderRadius: 7, background: ERR }} />
      </Vis>
      <Eq x={150} y={660} start={at(scene, 4, 0.35)} end={at(scene, 5, 0)} tex={'16 \\times 16 = {\\color{#ef4343}256 > 240}'} size={68} />
      <Tag x={150} y={668} start={at(scene, 5, 0.35)} end={at(scene, 6, 0)} size={52}>above 15: already paired</Tag>
      <Eq x={150} y={665} start={at(scene, 6, 0.45)} end={at(scene, 7, 0)} tex={'10 \\text{ pairs} \\times 2 = 20 \\text{ factors}'} size={64} color={OK} />
      <Eq x={150} y={650} start={at(scene, 7, 0.05)} tex={'12 \\times 20 = 240'} size={84} color={OK} />
      <Tag x={800} y={675} start={at(scene, 7, 0.4)} color={VIO} size={48}>exactly one works</Tag>
      <Confetti x={1630} y={680} start={at(scene, 7, 0.82)} seed={7} />
      <Badge x={1630} y={680} start={at(scene, 7, 0.82)} text="D: 240" />
      <Chime at={at(scene, 7, 0.82)} />
    </Bg>
  );
};
const Gap: React.FC<{ n: number; x: number; start: number; end: number }> = ({ n, x, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - 40, top: 180, width: 80, height: 80, borderRadius: 40, background: '#e9ecf3', color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: o, transform: `translateY(${(1 - o) * -14}px)` }}>
      {n}
      <svg width={80} height={80} viewBox="0 0 80 80" style={{ position: 'absolute', inset: 0 }}>
        <path d="M18 18 L62 62 M62 18 L18 62" stroke={ERR} strokeWidth={5} opacity={0.75} strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ---------- sol2 ----------
type RowSpec = { c: number; ps: number[]; line: number; tex: string; v: string; vx: number };
const SOL2_ROWS: RowSpec[] = [
  { c: 144, ps: [2, 2, 2, 2, 3, 3], line: 5, tex: '5 \\times 3 = 15', v: 'not 12', vx: 1100 },
  { c: 180, ps: [2, 2, 3, 3, 5], line: 6, tex: '3 \\times 3 \\times 2 = 18', v: 'not 15', vx: 1130 },
  { c: 216, ps: [2, 2, 2, 3, 3, 3], line: 7, tex: '4 \\times 4 = 16', v: 'not 18', vx: 1100 },
  { c: 288, ps: [2, 2, 2, 2, 2, 3, 3], line: 8, tex: '6 \\times 3 = 18', v: 'not 24', vx: 1180 },
];
const TX = 390;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const e4 = s(4, 0);
  const rows: TRow[] = [
    { c: 144, need: 12, needAt: -20, has: 15, hasAt: s(5, 0.78) },
    { c: 180, need: 15, needAt: -20, has: 18, hasAt: s(6, 0.78) },
    { c: 216, need: 18, needAt: -20, has: 16, hasAt: s(7, 0.78) },
    { c: 240, need: 20, needAt: -20, has: 20, hasAt: -20, ok: true, okGlowAt: s(9, 0.05) },
    { c: 288, need: 24, needAt: -20, has: 18, hasAt: s(8, 0.78) },
  ];
  const tilePs = [2, 2, 2, 2, 3, 5];
  const tileT = [0.5, 0.55, 0.6, 0.65, 0.78, 0.9];
  const cardP = ease(f, s(5, 0), 14);
  const lerp = (a: number, b: number) => a + (b - a) * cardP;
  const cardO = ease(f, s(4, 0.1), 12);
  return (
    <Bg>
      <TargetTable rows={rows} hdr="÷ 12" p={1} showAt={0} hdrSwapAt={-20} instant />
      <Vis b={e4}>
        <Tag x={120} y={160} start={s(0, 0.12)} size={46}>the factor recipe</Tag>
        <Eq x={120} y={250} start={s(0, 0.3)} tex={'240 ='} size={72} />
        {tilePs.map((p, k) => (
          <div key={k}>
            <Tile x={TX + k * 140} y={235} p={p} start={s(0, tileT[k])} size={96} />
            {k > 0 && <Say x={TX + k * 140 - 40} y={250} start={s(0, tileT[k])} size={48} color={C.muted}>×</Say>}
          </div>
        ))}
        <Tag x={TX + 258} y={345} center start={s(0, 0.68)} color={C.blue} size={38}>4 twos</Tag>
        {/* options for the twos */}
        <Tag x={100} y={440} start={s(1, 0.84)} size={38}>5 options</Tag>
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k}>
            <Say x={TX + 220 * k + 90} y={420} center start={s(1, 0.42 + 0.075 * k)} size={50}>{k}</Say>
            {k === 0 && <Tile x={TX + 220 * k + 68} y={490} p={2} start={s(1, 0.42)} size={44} dashed />}
            {Array.from({ length: k }, (_, j) => (
              <Tile key={j} x={TX + 220 * k + 90 - (k * 50) / 2 + j * 50 + 3} y={490} p={2} start={s(1, 0.42 + 0.075 * k)} size={44} />
            ))}
          </div>
        ))}
        {/* in or out: 3 and 5 */}
        <Tile x={330} y={570} p={3} start={s(2, 0.12)} size={64} dashed />
        <Tile x={410} y={570} p={3} start={s(2, 0.16)} size={64} />
        <Say x={362} y={638} center start={s(2, 0.12)} size={36} color={C.muted}>out</Say>
        <Say x={442} y={638} center start={s(2, 0.16)} size={36} color={C.muted}>in</Say>
        <Tag x={500} y={575} start={s(2, 0.45)} size={38}>2 options</Tag>
        <Tile x={820} y={570} p={5} start={s(2, 0.62)} size={64} dashed />
        <Tile x={900} y={570} p={5} start={s(2, 0.66)} size={64} />
        <Say x={852} y={638} center start={s(2, 0.62)} size={36} color={C.muted}>out</Say>
        <Say x={932} y={638} center start={s(2, 0.66)} size={36} color={C.muted}>in</Say>
        <Tag x={990} y={575} start={s(2, 0.85)} size={38}>2 options</Tag>
        <Eq x={TX} y={705} start={s(3, 0.1)} tex={'5 \\times 2 \\times 2 = 20'} size={70} color={OK} />
        <Tag x={970} y={720} start={s(3, 0.6)} color={VIO} size={40}>same as our pairs</Tag>
      </Vis>
      <div style={{ position: 'absolute', left: 120, top: lerp(190, 150), width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: `${lerp(26, 14)}px 30px`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `6px solid ${VIO}`, fontSize: lerp(56, 40), fontWeight: 700, lineHeight: 1.25, opacity: cardO, transform: `translateY(${(1 - cardO) * 24}px)` }}>
        add <b style={{ color: VIO }}>1</b> to how many times each prime appears, then multiply
      </div>
      {SOL2_ROWS.map((r, i) => {
        const y = 290 + i * 125;
        const tx = 280;
        const rx = tx + r.ps.length * 74 + 30;
        const L = r.line;
        return (
          <div key={r.c}>
            <Say x={120} y={y + 6} start={s(L, 0.02)} size={64} weight={900}>{r.c}</Say>
            <TileRow x={tx} y={y + 12} ps={r.ps} size={64} gap={10} at={(k) => s(L, 0.12 + 0.05 * k)} />
            <Eq x={rx} y={y + 14} start={s(L, 0.52)} tex={r.tex} size={52} />
            <Verdict x={r.vx} y={y + 14} start={s(L, 0.8)} text={r.v} />
          </div>
        );
      })}
      <Card x={1430} y={520} w={430} start={s(9, 0.4)} color={OK} style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.25, padding: '16px 24px' }}>
        recipe: big numbers, or many to test
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Arc: React.FC<{ x1: number; x2: number; y: number; start: number; h?: number }> = ({ x1, x2, y, start, h = 90 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <Stage>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - h * 2} ${x2} ${y}`} fill="none" stroke={ERR} strokeWidth={6} strokeDasharray="12 9" opacity={o} />
    </Stage>
  );
};
const TrapCard: React.FC<{ a: number; b?: number; color?: string; children: React.ReactNode }> = ({ a, b, color = ERR, children }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, height: 660, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${color}`, background: 'rgba(255,255,255,0.7)' }} />
    {children}
  </Vis>
);
const LX = 150;
const lad = (cols: number[], at0: (k: number) => number): Pair[] => cols.map((k) => ({ col: k, a: SMALL[k % 10], b: BIG[k % 10], at: at0(k), small: true }));
const Traps: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const bC = Array.from({ length: 9 }, (_, k) => k);
  const ladC: Pair[] = [
    ...lad(bC, (k) => s(3, 0.02 + 0.02 * k)).map((q, k) => ({ ...q, flashAt: s(4, 0.04 + 0.04 * k) })),
    { col: 9, a: 15, b: 16, at: s(3, 0.62), cross: s(3, 0.92) },
  ];
  const ladE: Pair[] = [
    ...lad([...bC, 9], (k) => s(5, 0.02 + 0.015 * k)),
    { col: 8, a: 12, b: 20, at: s(6, 0.42) },
    { col: 9, a: 15, b: 16, at: s(6, 0.5) },
  ];
  const lx = (col: number) => 150 + col * 105;
  const stopX = lx(9) + 62;
  return (
    <Bg>
      {/* A */}
      <TrapCard a={s(0, 0)} b={s(1, 0)}>
        <ChoiceChip x={LX} y={200} letter="A" value={144} start={s(0, 0.05)} />
        <Tag x={LX} y={380} start={s(0, 0.38)} color={ERR} size={54}>used 12 as the factor count</Tag>
        <Eq x={LX} y={510} start={s(0, 0.62)} tex={'12 \\times 12 = 144'} size={96} />
        <MarkIcon ok={false} size={72} x={1000} y={530} start={s(0, 0.9)} />
      </TrapCard>
      {/* B */}
      <TrapCard a={s(1, 0)} b={s(3, 0)}>
        <ChoiceChip x={LX} y={200} letter="B" value={180} start={s(1, 0.02)} />
        <Eq x={LX} y={330} start={s(1, 0.38)} tex={'144 \\to 15 \\text{ factors}'} size={76} />
        <Eq x={LX} y={440} start={s(1, 0.75)} tex={'12 \\times 15 = 180'} size={76} />
        <Eq x={LX} y={570} start={s(2, 0.5)} tex={'180 \\to 18 \\text{ factors}'} size={76} />
        <Verdict x={1000} y={585} start={s(2, 0.8)} text="not 15" size={60} />
        <Tag x={LX} y={700} start={s(2, 0.2)} color={C.muted} size={44}>new number, new check</Tag>
      </TrapCard>
      {/* C */}
      <TrapCard a={s(3, 0)} b={s(5, 0)}>
        <ChoiceChip x={LX} y={190} letter="C" value={216} start={s(3, 0.05)} />
        <Ladder pairs={ladC} x0={150} y0={400} dx={105} dy={130} r={44} rs={22} />
        <Tag x={1190} y={375} start={s(3, 0.92)} color={ERR} size={44}>missed</Tag>
        <Eq x={LX} y={585} start={s(4, 0.05)} tex={'9 \\text{ pairs} \\to 18 \\text{ factors}'} size={70} />
        <Eq x={LX} y={690} start={s(4, 0.5)} tex={'12 \\times 18 = 216'} size={70} />
        <MarkIcon ok={false} size={64} x={880} y={700} start={s(4, 0.82)} />
      </TrapCard>
      {/* E */}
      <TrapCard a={s(5, 0)} b={s(8, 0)}>
        <ChoiceChip x={LX} y={190} letter="E" value={288} start={s(5, 0.05)} />
        <Ladder pairs={ladE} x0={150} y0={400} dx={105} dy={130} r={44} rs={22} />
        <Vis a={s(5, 0.3)} b={s(6, 0)}>
          <div style={{ position: 'absolute', left: stopX, top: 345, width: 14, height: 110, borderRadius: 7, background: ERR, opacity: 0.5 }} />
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: ease(useCurrentFrame(), s(5, 0.5), 8) }}>
            <path d={`M${stopX - 30} 345 L${stopX + 44} 455 M${stopX + 44} 345 L${stopX - 30} 455`} stroke={ERR} strokeWidth={8} strokeLinecap="round" />
          </svg>
        </Vis>
        <Vis a={s(5, 0.8)} b={s(6, 0.1)}>
          <div style={{ position: 'absolute', left: lx(11) + 62, top: 345, width: 14, height: 110, borderRadius: 7, background: VIO }} />
          <Tag x={lx(11) + 69} y={270} center start={s(5, 0.8)} size={52}>20</Tag>
        </Vis>
        {/* new red circles 16 and 20 on the top row */}
        <NewCircle x={lx(10)} y={400} v={16} start={s(6, 0.1)} />
        <NewCircle x={lx(11)} y={400} v={20} start={s(6, 0.22)} />
        <Vis b={s(7, 0)}>
          <Arc x1={lx(10)} x2={lx(9)} y={356} start={s(6, 0.4)} h={50} />
          <Arc x1={lx(11)} x2={lx(8)} y={356} start={s(6, 0.5)} h={70} />
        </Vis>
        <Eq x={LX} y={600} start={s(6, 0.42)} end={s(7, 0)} tex={'16 \\times 15'} size={60} color={ERR} />
        <Eq x={LX} y={690} start={s(6, 0.52)} end={s(7, 0)} tex={'20 \\times 12'} size={60} color={ERR} />
        <Tag x={460} y={645} start={s(6, 0.58)} end={s(7, 0)} color={ERR} size={44}>already counted</Tag>
        <Eq x={950} y={640} start={s(6, 0.75)} end={s(7, 0)} tex={'10 + 2 = 12 \\text{ pairs}'} size={64} />
        <Eq x={LX} y={585} start={s(7, 0.05)} tex={'12 \\text{ pairs} \\to 24 \\text{ factors}'} size={70} />
        <Eq x={LX} y={690} start={s(7, 0.5)} tex={'12 \\times 24 = 288'} size={70} />
        <MarkIcon ok={false} size={64} x={880} y={700} start={s(7, 0.82)} />
      </TrapCard>
      {/* habit */}
      <TrapCard a={s(8, 0)} color={OK}>
        <Say x={960} y={260} center start={s(8, 0.1)} size={64}>count your answer's factors,</Say>
        <Say x={960} y={350} center start={s(8, 0.35)} size={64}>then multiply by 12</Say>
        <Loop x={960} y={600} start={s(8, 0.5)} />
      </TrapCard>
    </Bg>
  );
};
const NewCircle: React.FC<{ x: number; y: number; v: number; start: number }> = ({ x, y, v, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: 44, border: `6px solid ${ERR}`, background: '#fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: ERR, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>{v}</div>
  );
};
const Loop: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 40);
  const R = 130;
  const circ = 2 * Math.PI * R;
  return (
    <>
      <Stage>
        <circle cx={x} cy={y} r={R} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - p) * 0.9 + circ * 0.1} transform={`rotate(-90 ${x} ${y})`} />
        <path d={`M${x - 30} ${y - R - 28} L${x + 4} ${y - R} L${x - 30} ${y - R + 28}`} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={p} />
      </Stage>
      <MarkIcon ok size={140} x={x - 70} y={y - 70} start={start + 20} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={200} w={1680} start={0} style={{ fontSize: 62, fontWeight: 600, lineHeight: 1.3, padding: '28px 40px' }}>
      Exactly one positive whole number equals <Mark on={at(scene, 0, 0.75)}>9</Mark> times its number of factors. Which one?
    </Card>
    <ChoiceRow x={470} y={540} items={VCH} letters={false} size={64} start={(i) => at(scene, 1, [0.12, 0.27, 0.42, 0.62, 0.85][i])} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const p = ease(f, s(1, 0), 24);
  const rows: TRow[] = [
    { c: 72, need: 8, needAt: s(0, 0.5), has: 12, hasAt: s(1, 0.82) },
    { c: 81, need: 9, needAt: s(0, 0.62), has: 5, hasAt: s(2, 0.8) },
    { c: 108, need: 12, needAt: s(0, 0.73), has: 12, hasAt: s(5, 0.5), ok: true, okGlowAt: s(5, 0.5) },
    { c: 144, need: 16, needAt: s(0, 0.84), has: 15, hasAt: s(4, 0.3) },
    { c: 162, need: 18, needAt: s(0, 0.94), has: 10, hasAt: s(3, 0.8) },
  ];
  const Y = (i: number) => 165 + i * 125;
  const tiles = (ps: number[], x: number, y: number, l: number, t0: number, sz = 64, step = 74) => (
    <TileRow x={x} y={y + 12} ps={ps} size={sz} gap={step - sz} at={(k) => s(l, t0 + 0.05 * k)} />
  );
  return (
    <Bg>
      <TargetTable rows={rows} hdr="÷ 9" p={p} showAt={s(0, 0.1)} hdrSwapAt={s(1, 0.1)} />
      {/* 72 */}
      <Say x={120} y={Y(0) + 6} start={s(1, 0.2)} size={64} weight={900}>72</Say>
      {tiles([2, 2, 2, 3, 3], 280, Y(0), 1, 0.25)}
      <Eq x={680} y={Y(0) + 14} start={s(1, 0.58)} tex={'4 \\times 3 = 12'} size={52} />
      <Verdict x={1010} y={Y(0) + 14} start={s(1, 0.82)} text="not 8" />
      {/* 81 */}
      <Say x={120} y={Y(1) + 6} start={s(2, 0.02)} size={64} weight={900}>81</Say>
      {tiles([3, 3, 3, 3], 280, Y(1), 2, 0.1)}
      <Eq x={606} y={Y(1) + 14} start={s(2, 0.42)} tex={'4 + 1 = 5 \\text{ factors}'} size={48} />
      <Verdict x={1120} y={Y(1) + 14} start={s(2, 0.8)} text="not 9" />
      {/* 162 */}
      <Say x={120} y={Y(2) + 8} start={s(3, 0.02)} size={60} weight={900}>162</Say>
      <Eq x={250} y={Y(2) + 14} start={s(3, 0.12)} tex={'= 81 \\times 2'} size={50} />
      {tiles([3, 3, 3, 3], 535, Y(2) - 0, 3, 0.25, 56, 64)}
      <Tile x={535 + 4 * 64} y={Y(2) + 16} p={2} start={s(3, 0.45)} size={56} />
      <Eq x={880} y={Y(2) + 14} start={s(3, 0.55)} tex={'5 \\times 2 = 10'} size={50} />
      <Verdict x={1170} y={Y(2) + 14} start={s(3, 0.8)} text="not 18" size={44} />
      {/* 144 */}
      <Say x={120} y={Y(3) + 6} start={s(4, 0.02)} size={64} weight={900}>144</Say>
      <Eq x={290} y={Y(3) + 14} start={s(4, 0.1)} tex={'\\to\\ 15 \\text{ factors}'} size={52} />
      <Verdict x={830} y={Y(3) + 14} start={s(4, 0.3)} text="not 16" />
      {/* 108 */}
      <Say x={120} y={Y(4) + 6} start={s(4, 0.55)} size={64} weight={900}>108</Say>
      {tiles([2, 2, 3, 3, 3], 290, Y(4), 4, 0.62, 64, 74)}
      <Eq x={700} y={Y(4) + 14} start={s(5, 0.1)} tex={'3 \\times 4 = 12'} size={52} />
      <Verdict x={1010} y={Y(4) + 14} start={s(5, 0.5)} text="hits target" ok />
      <Confetti x={1630} y={700} start={s(5, 0.84)} seed={11} />
      <Badge x={1630} y={700} start={s(5, 0.84)} text="108" />
      <Chime at={s(5, 0.84)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Eq x={960} y={230} center start={at(scene, 0, 0.3)} tex={'{\\color{#7b61ff}n \\div 12} = \\text{number of factors}'} size={88} />
      <Tag x={780} y={380} center start={at(scene, 0, 0.75)} size={52}>target</Tag>
      <Card x={260} y={500} w={1400} start={at(scene, 1, 0.1)} color={VIO} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.3, textAlign: 'center', padding: '22px 30px' }}>
        add <b style={{ color: VIO }}>1</b> to how many times each prime appears, then multiply
      </Card>
      {[2, 3, 5].map((p, k) => <Tile key={p} x={825 + k * 110} y={720} p={p} start={at(scene, 1, 0.45 + 0.1 * k)} size={90} />)}
      <SignOff start={at(scene, 2, 0.1)} text="Count your age's factors!" />
      <div style={{ display: 'none' }}>{f}</div>
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-target': Sol1Target,
  'sol1-pairs': Sol1Pairs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: a big n over a ladder of blank "?" pairs ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a"><span style={{ color: VIO }}>12 ×</span></span>, <span key="b">Its Factor</span>, <span key="c" style={{ color: ERR }}>Count?</span>]}
  >
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <circle cx={340} cy={95} r={80} fill={VIO} />
      <text x={340} y={132} textAnchor="middle" fontSize={110} fontWeight={900} fontStyle="italic" fill="#fff">n</text>
      {[0, 1, 2, 3, 4].map((k) => {
        const x = 90 + k * 125;
        return (
          <g key={k}>
            <line x1={x} y1={290} x2={x} y2={400} stroke={GRN} strokeWidth={8} />
            {[250, 440].map((y) => (
              <g key={y}>
                <circle cx={x} cy={y} r={46} fill="#fff" stroke="#8a91a0" strokeWidth={6} />
                <text x={x} y={y + 19} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.muted}>?</text>
              </g>
            ))}
          </g>
        );
      })}
      <rect x={20} y={510} width={640} height={80} rx={40} fill={VIO} />
      <text x={340} y={565} textAnchor="middle" fontSize={44} fontWeight={800} fill="#fff">n = 12 × (number of factors)</text>
    </svg>
  </ThumbFrame>
);
