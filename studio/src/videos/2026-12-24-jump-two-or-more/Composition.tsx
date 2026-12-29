import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Arc, COLS, Card, Cells, Chime, ChoiceRow, DT, ERR, Frog, Fx, GREY, GRN, MarkIcon, OK, ORG, Rw, SLUG, type St, TICK, Tag, Trio, VIO, Vis, X, apex, sx } from './parts';
import WORDS from './words.json';

export { SLUG };

const INF = 1e9;
const BLUE = '#3c83f6'; // any digit
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Cues words.json bunches or misplaces, re-timed from the audio: line -> word index (hyphens split) -> frame. */
const FIX: Record<string, Record<number, number>> = {
  'question:2': { 1: 18, 2: 45, 3: 68, 13: 212, 15: 250, 17: 288, 20: 321 },
  'asked:0': { 12: 134, 13: 151, 14: 164 },
  'asked:1': { 2: 20, 3: 31, 4: 46 },
  'sol1-count:1': { 3: 75 },
  'traps:0': { 14: 137, 15: 157, 16: 166 },
  'traps:2': { 2: 30, 3: 40 },
  'traps-zero:0': { 12: 144, 13: 153 },
  'variant:0': { 17: 184 },
  'variant-answer:0': { 18: 177, 20: 198 },
  'variant-answer:3': { 4: 87 },
};
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f])).map(([w, f], k) => [w, FIX[`${s.id}:${i}`]?.[k] ?? f]);
/** Scene-relative frame where a spoken phrase starts in line i (nth occurrence). */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;

/** Centred line of text with its top at y. */
const Say: React.FC<{ x?: number; y: number; start?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = 960, y, start, size = 56, color = C.ink, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)' }}>
    <Fx start={start} style={{ fontSize: size, fontWeight: 900, color }}>{children}</Fx>
  </div>
);
/** A three-digit number, left digit green, middle violet, right orange; centred at (x, y). */
const Num: React.FC<{ x: number; y: number; n: string; ts?: number[]; size?: number }> = ({ x, y, n, ts = [], size = 110 }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', fontSize: size, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap' }}>
    {n.split('').map((d, i) => <Fx key={i} start={ts[i]} style={{ color: COLS[i] }}>{d}</Fx>)}
  </div>
);
/** Tick or cross on top of a jump arc. */
const ArcMark: React.FC<{ st: St; a: number; b: number; ok: boolean; start: number }> = ({ st, a, b, ok, start }) => {
  const p = apex(st, a, b);
  return <MarkIcon ok={ok} x={p.x - 27} y={p.y - 27} start={start} />;
};

// ---------- question card ----------
const Prompt: React.FC<{ a?: number; b?: number }> = ({ a = INF, b = INF }) => (
  <>
    How many <Mark on={a}>three-digit</Mark> numbers have each digit <Mark on={b}>at least 2 larger</Mark> than the digit to its left, like 147?
  </>
);
const VPrompt: React.FC<{ b?: number }> = ({ b = INF }) => (
  <>
    How many three-digit numbers have each digit <Mark on={b}>at least 3 larger</Mark> than the digit to its left, like 148?
  </>
);
const QCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Card x={160} y={126} w={1600} start={-99} style={{ padding: '18px 40px', textAlign: 'center', fontSize: 54, fontWeight: 600, lineHeight: 1.3 }}>
    {children}
  </Card>
);
const QST: St = { cx: 960, y: 765, cw: 110, ch: 104, gap: 10 };
const NX = 1700; // the number itself, right of the strip
const TRYST: St = { cx: 690, y: 762, cw: 110, ch: 104, gap: 10 };
const BIG: St = { cx: 960, y: 500, cw: 116, ch: 110, gap: 10 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const ts = [-99, wf(scene, 0, 'four'), wf(scene, 0, 'seven')];
  return (
    <Bg>
      <Trio st={{ ...BIG, cw: 150, ch: 140, gap: 14, y: 520 }} ds={[1, 4, 7]} ts={ts} />
      <Num x={960} y={740} n="147" ts={ts} size={170} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const ts = [wf(scene, 2, 'one'), wf(scene, 2, 'four'), wf(scene, 2, 'seven')];
  return (
    <Bg>
      <QCard>
        <Prompt a={wf(scene, 1, 'three digit')} b={wf(scene, 1, 'at least')} />
      </QCard>
      <ChoiceRow cx={960} y={338} pulse={['twenty', 'thirty five', 'fifty six', 'eighty four', 'one hundred'].map((p) => wf(scene, 2, p))} />
      <Trio st={QST} ds={[1, 4, 7]} ts={ts} />
      <Num x={NX} y={QST.y} n="147" ts={ts} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const two = wf(scene, 0, 'two', 2);
  const ts = [two - 12, wf(scene, 0, 'four'), wf(scene, 0, 'nine')]; // 2 is there at the cut, no empty strip
  const drop = wf(scene, 1, 'three');
  const bad = wf(scene, 1, 'fails');
  const zero = wf(scene, 2, 'zero');
  const first = f < two; // until 249 starts, 147 stays on the strip
  const mid = lerp(4, 3, ease(f, drop - 6, 12));
  const digs = wf(scene, 2, 'from one');
  return (
    <Bg>
      <QCard>
        <Prompt b={0} />
      </QCard>
      <ChoiceRow cx={960} y={338} />
      {f < l2 ? (
        <>
          <Trio st={QST} ds={first ? [1, 4, 7] : [2, mid, 9]} ts={first ? undefined : ts} arcs={f >= bad ? [ERR] : []} />
          <Vis b={drop - 6}>
            <ArcMark st={QST} a={2} b={4} ok start={ts[1] + 8} />
            <ArcMark st={QST} a={4} b={9} ok start={ts[2] + 2} />
          </Vis>
          {f >= l1 && <ArcMark st={QST} a={2} b={3} ok={false} start={bad} />}
          {first ? <Num x={NX} y={QST.y} n="147" /> : <Num x={NX} y={QST.y} n={f < drop ? '249' : '239'} ts={ts} />}
        </>
      ) : (
        <>
          <Trio st={QST} ds={[2, 3, 9]} arcs={[ERR]} o={1 - ease(f, wf(scene, 2, "can't") - 8, 10)} tint={(d) => (f >= digs + (d - 1) * 2 ? BLUE : undefined)} />
          <DT x={sx(QST, 0) - 20} y={QST.y} w={QST.cw} h={QST.ch} size={57} t="0" color={GREY} bg="#eceef3" start={wf(scene, 2, "can't")} />
          <MarkIcon ok={false} x={sx(QST, 0) - 20 - 32} y={QST.y - 120} start={zero} size={64} />
        </>
      )}
    </Bg>
  );
};

// ---------- pauses ----------
const Pause: React.FC<{ scene: Scene; ds: number[]; children: React.ReactNode; choices?: boolean }> = ({ scene, ds, children, choices }) => (
  <Bg>
    <Card x={100} y={140} w={1180} start={-99} style={{ padding: '20px 36px', fontSize: 52, fontWeight: 600, lineHeight: 1.3 }}>
      {children}
    </Card>
    {choices && <ChoiceRow cx={690} y={405} size={48} />}
    <Trio st={TRYST} ds={ds} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </Bg>
);
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} ds={[1, 4, 7]} choices><Prompt /></Pause>;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} ds={[1, 4, 8]}><VPrompt /></Pause>;

// ---------- solution 1: where can the middle go ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const mid = wf(scene, 0, 'middle');
  const both = wf(scene, 0, 'both');
  const small = wf(scene, 1, 'at least', 0);
  const large = wf(scene, 1, 'at least', 1);
  const tint = (d: number) => (d <= 2 && f >= small ? GRN : d >= 6 && f >= large ? ORG : undefined);
  const stops: [number, number][] = [[1, l2], [2, wf(scene, 2, 'two')], [8, wf(scene, 2, 'eight')], [9, wf(scene, 2, 'nine')]];
  const m = [...stops].reverse().find(([, t]) => f >= t - 4)?.[0] ?? 1;
  const to = m < 5 ? m - 2 : m + 2;
  const three = wf(scene, 3, 'three');
  const seven = wf(scene, 3, 'seven');
  const red = (d: number) => stops.some(([s, t]) => s === d && f >= t - 4);
  return (
    <Bg>
      <Vis b={l2}>
        <Trio st={BIG} ds={[1, 4, 7]} arcs={f >= both ? [VIO, VIO] : []} glow={ease(f, mid, 12)} tint={tint} />
        <Tag x={sx(BIG, 4)} y={590} c start={mid} color={VIO} size={56}>middle</Tag>
        <Tag x={sx(BIG, 1.5)} y={700} c start={small} color={GRN} size={56}>at least 2 smaller</Tag>
        <Tag x={sx(BIG, 7.5)} y={700} c start={large} color={ORG} size={56}>at least 2 larger</Tag>
      </Vis>
      <Vis a={l2}>
        <Cells st={BIG} grey={(d) => red(d) && f >= l3} tint={(d) => (f < l3 ? (red(d) ? (d === m ? VIO : ERR) : undefined) : d >= 3 && d <= 7 && f >= lerp(three, seven, (d - 3) / 4) ? VIO : undefined)} />
        <Vis b={l3}>
          <Arc st={BIG} a={m} b={to} dashed color={ERR} />
          <Frog st={BIG} d={m} color={VIO} />
          <MarkIcon ok={false} size={80} x={sx(BIG, to) - 40} y={BIG.y - 40} start={l2} />
        </Vis>
        <Vis a={wf(scene, 2, 'leaves', 0)}><Say x={sx(BIG, 1.5)} y={610} size={56} color={ERR}>no left digit</Say></Vis>
        <Vis a={wf(scene, 2, 'leaves', 1)}><Say x={sx(BIG, 8.5)} y={610} size={56} color={ERR}>no right digit</Say></Vis>
        <Frog st={BIG} d={lerp(3, 7, ease(f, three, seven - three))} color={VIO} o={ease(f, l3 + 4, 8)} />
        <Tag x={960} y={705} c start={three} color={VIO} size={64}>middle: 3 to 7</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- the table (one row per middle digit) ----------
const TOP: St = { cx: 960, y: 220, cw: 80, ch: 74, gap: 10 };
type RowDef = { m: number; L: number[]; R: number[]; tm: number; tl: number; tr: number; prod: [string, number][] };
const TX = { l: 420, m: 760, r: 1100, n: 1520 };
const TH: React.FC<{ y: number }> = ({ y }) => (
  <>
    <Say x={TX.l} y={y} size={50} color={GRN}>left</Say>
    <Say x={TX.m} y={y} size={50} color={VIO}>middle</Say>
    <Say x={TX.r} y={y} size={50} color={ORG}>right</Say>
    <Say x={TX.n} y={y} size={50}>how many</Say>
  </>
);
const Tiles: React.FC<{ x: number; y: number; ds: number[]; start: number; color: string }> = ({ x, y, ds, start, color }) => (
  <>
    {ds.map((d, i) => <DT key={d} x={x + (i - (ds.length - 1) / 2) * 66} y={y} w={58} h={62} size={50} t={d} color={color} start={start + i * 4} />)}
  </>
);
const TRow: React.FC<{ r: RowDef; y: number }> = ({ r, y }) => (
  <>
    <DT x={TX.m} y={y} w={66} h={64} size={52} t={r.m} color="#fff" bg={VIO} start={r.tm} />
    <Tiles x={TX.l} y={y} ds={r.L} start={r.tl} color={GRN} />
    <Tiles x={TX.r} y={y} ds={r.R} start={r.tr} color={ORG} />
    <Rw x={TX.n} y={y} c gap={14}>
      {r.prod.map(([t, a]) => <X key={t} tex={t} size={60} start={a} />)}
    </Rw>
  </>
);
/** Small strip over the table: the middle frog of the row being read, with its left and right homes. */
const TopStrip: React.FC<{ rows: RowDef[] }> = ({ rows }) => {
  const f = useCurrentFrame();
  const r = [...rows].reverse().find((q) => f >= q.tm);
  return (
    <>
      <Cells st={TOP} tint={(d) => (!r ? undefined : d === r.m ? VIO : r.L.includes(d) && f >= r.tl + (d - r.L[0]) * 4 ? GRN : r.R.includes(d) && f >= r.tr + (d - r.R[0]) * 4 ? ORG : undefined)} />
      {r && <Frog st={TOP} d={r.m} color={VIO} />}
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const rows: RowDef[] = [
    { m: 3, L: [1], R: [5, 6, 7, 8, 9], tm: w(0, 'three'), tl: w(0, 'one'), tr: w(0, 'five'), prod: [['1 \\times 5', w(0, 'one times')], ['= 5', w(0, 'is five') + 4]] },
    { m: 4, L: [1, 2], R: [6, 7, 8, 9], tm: w(1, 'four'), tl: w(1, 'one'), tr: w(1, 'six'), prod: [['2 \\times 4', w(1, 'two times')], ['= 8', w(1, 'is eight') + 4]] },
    { m: 5, L: [1, 2, 3], R: [7, 8, 9], tm: w(2, 'five'), tl: w(2, 'one'), tr: w(2, 'seven'), prod: [['3 \\times 3', w(2, 'three times')], ['= 9', w(2, 'is nine') + 6]] },
    { m: 6, L: [1, 2, 3, 4], R: [8, 9], tm: w(3, 'six'), tl: w(3, 'one'), tr: w(3, 'eight'), prod: [['4 \\times 2', w(3, 'four times')], ['= 8', w(3, 'is eight') + 4]] },
    { m: 7, L: [1, 2, 3, 4, 5], R: [9], tm: w(4, 'seven'), tl: w(4, 'one'), tr: w(4, 'only'), prod: [['5 \\times 1', w(4, 'five times')], ['= 5', w(4, 'is five') + 8]] },
  ];
  const l5 = at(scene, 5);
  const ans = at(scene, 6);
  const sum: [string, number][] = [['5', w(5, 'five')], ['+\\;8', w(5, 'eight')], ['+\\;9', w(5, 'nine')], ['+\\;8', w(5, 'eight', 1)], ['+\\;5', w(5, 'five', 1)]];
  return (
    <Bg>
      {f >= ans && <Confetti x={960} y={500} start={ans} seed={4} />}
      <Vis b={l5}><TopStrip rows={rows} /></Vis>
      <Vis a={l5}><ChoiceRow cx={960} y={146} lit={1} litAt={ans} /></Vis>
      <TH y={272} />
      {rows.map((r, i) => <TRow key={r.m} r={r} y={382 + i * 76} />)}
      <Rw x={960} y={788} c gap={20}>
        {sum.map(([t, a], i) => <X key={i} tex={t} size={84} start={a} />)}
        <X tex={`= ${tc(OK, 35)}`} size={84} start={ans} />
      </Rw>
      <Chime at={lineEnd(scene, 6)} />
    </Bg>
  );
};

// ---------- solution 2: squeeze ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const l = (i: number) => at(scene, i);
  const second = w(2, 'and two');
  const pick = w(5, 'different'); // '+2' stays 2 s
  const s5 = l(5) + 22; // 'at most 7' stays 2 s
  const now = w(3, 'so now') - 4;
  const go = (t: number) => ease(f, t - 6, 14);
  const s4 = l(4) + 12; // 'just climb!' stays 2 s
  const seven4 = w(4, "it's") - 4;
  let ds = [1, 4, 7];
  if (f >= s5) ds = [1, lerp(3, 4, go(w(5, 'one'))), lerp(5, 7, go(w(5, 'two')))];
  else if (f >= s4) ds = [2, 3, lerp(9, 7, ease(f, seven4, 20))];
  else if (f >= l(3)) ds = [2, 3, 7];
  else if (f >= second) ds = [2, lerp(4, 3, go(w(2, 'three', 1))), lerp(9, 7, go(w(2, 'seven', 1)))];
  else if (f >= l(2)) ds = [1, lerp(4, 3, go(w(2, 'three'))), lerp(7, 5, go(w(2, 'five')))];
  const fold = ease(f, seven4, 20);
  const sq = f >= w(0, 'squeeze') && f < l(2);
  const g1 = apex(BIG, 2, 4);
  const g2 = apex(BIG, 4, 9);
  const shr = w(3, 'shrinks');
  const lone = f >= s4 && f < s5;
  const st: St = { ...BIG, cx: lerp(960, 960 + BIG.cw + BIG.gap, fold) }; // cells 1–7 end up centred
  const from = w(5, 'from one');
  return (
    <Bg>
      <Vis a={l(3)} b={s4}>
        <Arc st={BIG} a={2} b={4} dashed color="#b3bac5" />
        <Arc st={BIG} a={4} b={9} dashed color="#b3bac5" />
        <Say x={g1.x} y={g1.y - 78} start={shr} size={60} color={VIO}>−1</Say>
        <Say x={g2.x} y={g2.y - 78} start={shr + 8} size={60} color={VIO}>−1</Say>
      </Vis>
      {lone ? (
        <>
          <Cells st={st} o={(d) => (d > 7 ? 1 - fold : 1)} tint={(d) => (Math.abs(d - ds[2]) < 0.5 ? ORG : undefined)} />
          <Frog st={st} d={ds[2]} color={ORG} />
        </>
      ) : (
        <Trio st={st} ds={ds} arcs={sq ? [VIO, VIO] : []} o={1 - ease(f, pick, 10)} cellO={(d) => (d > 7 && f >= s5 ? 0 : 1)} tint={(d) => (d <= 7 && f >= from + d * 2 ? VIO : undefined)} />
      )}
      <Vis b={l(1)}>
        <Say y={650} start={w(0, 'squeeze')} size={72} color={VIO}>squeeze the jumps</Say>
      </Vis>
      <Vis a={l(1)} b={second}>
        <Tag x={sx(st, 1)} y={590} c start={w(1, 'keep')} color={GRN} size={64}>keep</Tag>
        <Tag x={sx(st, 4)} y={590} c start={w(1, 'one')} color={VIO} size={64}>−1</Tag>
        <Tag x={sx(st, 7)} y={590} c start={w(1, 'two')} color={ORG} size={64}>−2</Tag>
      </Vis>
      <Vis a={l(2)} b={now}>
        {([['147', '135', 540, l(2), [w(2, 'one', 1), w(2, 'three'), w(2, 'five')]], ['249', '237', 1380, second, [w(2, 'two', 1), w(2, 'three', 1), w(2, 'seven', 1)]]] as [string, string, number, number, number[]][]).map(([a, b, x, t, ts]) => (
          <div key={a}>
            <Vis a={t}><Num x={x - 180} y={765} n={a} /></Vis>
            <Say x={x} y={712} start={ts[0] - 8} size={80} color={GREY}>→</Say>
            <Num x={x + 180} y={765} n={b} ts={ts} />
          </div>
        ))}
      </Vis>
      <Vis a={now} b={s4}>
        <Say x={560} y={605} start={now} size={64} color={GREY}>jump of 2 or more</Say>
        <Say x={960} y={600} start={w(3, 'a jump')} size={72} color={GREY}>→</Say>
        <Say x={1360} y={605} start={w(3, 'a jump')} size={64} color={VIO}>jump of 1 or more</Say>
        <Tag x={960} y={712} c start={w(3, 'just')} color={VIO} size={64}>just climb!</Tag>
      </Vis>
      <Vis a={s4} b={s5}>
        <Vis b={seven4}><Tag x={sx(st, 9)} y={600} c start={w(4, 'at most')} color={ORG} size={64}>at most 9</Tag></Vis>
        <Tag x={sx(st, 7)} y={600} c start={w(4, 'at most', 1)} color={ORG} size={64}>at most 7</Tag>
      </Vis>
      <Vis a={s5}>
        <Vis b={pick}>
          <Tag x={sx(st, 4)} y={590} c start={w(5, 'one')} color={VIO} size={64}>+1</Tag>
          <Tag x={sx(st, 7)} y={590} c start={w(5, 'two')} color={ORG} size={64}>+2</Tag>
        </Vis>
        <Say x={sx(st, 4)} y={705} start={w(5, 'pick')} size={72} color={VIO}>pick 3 different digits</Say>
      </Vis>
    </Bg>
  );
};

const ORDERS = ['135', '153', '315', '351', '513', '531'];
const S7: St = { cx: 1070, y: 210, cw: 100, ch: 94, gap: 10 }; // cells 1–7 centred at x = 960
const FIVE = [0, 1, 2, 3, 4].map((i) => 3 + i); // five blank digits on cells 3–7
const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const swap = w(2, 'when', 1) - 6;
  const climbs = w(1, 'only one');
  const LST: St = { cx: 960, y: 480, cw: 170, ch: 180, gap: 30 };
  const mid = w(2, 'one middle');
  const no = w(2, "isn't");
  return (
    <Bg>
      <Vis b={swap}>
        <Cells st={S7} to={7} tint={() => VIO} />
        <Rw x={960} y={370} c gap={26}>
          <X tex="7" size={110} start={w(0, 'seven')} />
          <X tex="\times\;6" size={110} start={w(0, 'six')} />
          <X tex="\times\;5" size={110} start={w(0, 'five')} />
          <X tex="= 210" size={110} start={w(0, 'two hundred')} />
        </Rw>
        {ORDERS.map((o, k) => {
          const keep = k === 0 && f >= climbs;
          return <DT key={o} x={960 + (k - 2.5) * 240} y={530} w={210} h={110} size={76} t={o} start={w(1, 'six') + k * 5} color={keep ? '#fff' : f >= climbs ? GREY : C.ink} bg={keep ? VIO : f >= climbs ? '#eceef3' : '#fff'} />;
        })}
        <Rw x={960} y={715} c gap={26}>
          <X tex="\dfrac{210}{6}" size={76} start={w(1, 'two hundred')} />
          <X tex={`= ${tc(OK, 35)}`} size={96} start={w(1, 'thirty five')} />
        </Rw>
      </Vis>
      <Vis a={swap}>
        <Say y={150} start={w(2, 'numbers')} size={72}>longer numbers</Say>
        {FIVE.map((d) => (
          <DT key={d} x={sx(LST, d)} y={LST.y} w={LST.cw} h={LST.ch} t={d === 5 && f >= mid ? '?' : ''} color="#fff" bg={d === 5 && f >= mid ? VIO : '#fff'} dashed={!(d === 5 && f >= mid)} />
        ))}
        {[3, 4, 5, 6].map((d) => {
          const touch = d === 4 || d === 5;
          return <Arc key={d} st={{ ...LST, cw: LST.cw * 0.2, gap: LST.gap + LST.cw * 0.8 }} a={d} b={d + 1} color={touch && f >= mid ? VIO : !touch && f >= no ? ERR : undefined} w={10} />;
        })}
        <Tag x={960} y={605} c start={mid} color={VIO} size={56}>one middle digit</Tag>
        <Say y={720} start={no} size={56} color={ERR}>doesn't touch every jump</Say>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TST: St = { cx: 960, y: 600, cw: 116, ch: 110, gap: 10 };
/** The wrong idea in red over the strip: a, then b. */
const RedNote: React.FC<{ a: string; at?: number; sep: string; b: string; bt: number }> = ({ a, at: t, sep, b, bt }) => (
  <Rw x={960} y={335} c gap={30} style={{ fontSize: 60, fontWeight: 900, color: ERR }}>
    <Fx start={t}>{a}</Fx>
    <Fx start={bt}>{sep}</Fx>
    <Fx start={bt}>{b}</Fx>
  </Rw>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const l = (i: number) => at(scene, i);
  // chip and picture change together, on the choice's number
  const sC = w(1, 'fifty six') - 4;
  const sD = w(3, 'eighty four') - 4;
  const hot = f < sC ? { i: 0, at: 0 } : f < sD ? { i: 2, at: sC } : { i: 3, at: sD };
  const t149 = [w(0, 'one'), w(0, 'four'), w(0, 'nine', 1)];
  const never = w(0, 'never');
  const t145 = [w(2, 'one'), w(2, 'four'), w(2, 'five')];
  const t123 = [w(3, 'one'), w(3, 'two'), w(3, 'three')];
  const from = w(2, 'from');
  const second = w(1, 'let the');
  const a1 = apex(TST, 1, 4);
  const a2 = apex(TST, 4, 7);
  const NY = 750;
  return (
    <Bg>
      <ChoiceRow cx={960} y={136} hot={hot} />
      {f < sC && (
        <>
          <Trio st={TST} ds={[1, 4, 9]} ts={t149} grey={(d) => d === 9 && f >= never} />
          <Vis b={t149[2] - 12}><Say x={sx(TST, 9)} y={690} start={never} size={56} color={ERR}>never used</Say></Vis>
          <MarkIcon ok={false} size={70} x={sx(TST, 9) - 35} y={TST.y - 150} start={f < t149[2] - 10 ? never : INF} />
          <Num x={960} y={NY} n="149" ts={t149} />
          <MarkIcon ok size={80} x={1090} y={NY - 40} start={t149[2] + 14} />
        </>
      )}
      {f >= sC && f < sD && (
        <>
          <Trio st={TST} ds={[1, 4, lerp(7, 5, ease(f, t145[2] - 8, 14))]} arcs={[undefined, f >= second ? ERR : undefined]} />
          <Vis b={t145[2] - 8}>
            <Say x={a1.x} y={a1.y - 80} start={second} size={52}>2 or more</Say>
            <Say x={a2.x} y={a2.y - 80} start={w(1, 'as small')} size={52} color={ERR}>1 or more</Say>
          </Vis>
          <Vis a={l(2)}>
            <Num x={960} y={NY} n="145" ts={t145} />
            <MarkIcon ok={false} size={80} x={1090} y={NY - 40} start={from} />
            <Say x={sx(TST, 4.5)} y={apex(TST, 4, 5).y - 80} start={w(2, 'jump')} size={52} color={ERR}>only 1</Say>
          </Vis>
        </>
      )}
      {f >= sD && (
        <>
          {f < t123[0] - 2 ? <Trio st={TST} ds={[1, 4, 7]} arcO={1 - ease(f, w(3, 'forgets'), 14)} /> : <Trio st={TST} ds={[1, 2, 3]} ts={[-99, t123[1], t123[2]]} />}
          <RedNote a="no jump rule" at={w(3, 'forgets')} sep="→" b="any climb counts" bt={w(3, 'it counts')} />
          <Num x={960} y={NY} n="123" ts={t123} />
          <MarkIcon ok={false} size={80} x={1090} y={NY - 40} start={t123[2] + 8} />
        </>
      )}
    </Bg>
  );
};

/** Choice E, its own scene so 123 stays with choice D. */
const TrapZero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, n = 0) => wf(scene, 0, p, n);
  const ts = [w('zero', 1), w('one', 1), w('two')];
  return (
    <Bg>
      <ChoiceRow cx={960} y={136} hot={{ i: 4, at: 0 }} />
      <RedNote a="any climb counts" sep="+" b="0 allowed too" bt={w('lets')} />
      <Trio st={TST} from={0} cellO={(d) => (d === 0 ? ease(f, w('zero') - 6, 12) : 1)} ds={[0, 1, 2]} ts={ts} />
      <Num x={960} y={750} n="012" ts={ts} />
      <MarkIcon ok={false} size={80} x={1090} y={710} start={w('not')} />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const ts = [wf(scene, 0, 'one'), wf(scene, 0, 'four'), wf(scene, 0, 'eight')];
  return (
    <Bg>
      <QCard>
        <VPrompt b={wf(scene, 0, 'at least')} />
      </QCard>
      <Trio st={{ ...BIG, y: 590 }} ds={[1, 4, 8]} ts={ts} />
      <Num x={960} y={745} n="148" ts={ts} size={130} />
    </Bg>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const l1 = wf(scene, 1, 'left'); // 4, 5, 6 stay 2 s
  const ans = at(scene, 5);
  const needs = w(0, 'it needs');
  const three = w(0, 'jump');
  const ms = [w(0, 'four'), w(0, 'five'), w(0, 'six')];
  const rows: RowDef[] = [
    { m: 4, L: [1], R: [7, 8, 9], tm: w(1, 'four'), tl: w(1, 'one'), tr: w(1, 'seven'), prod: [['3', w(1, 'three')]] },
    { m: 5, L: [1, 2], R: [8, 9], tm: w(2, 'five'), tl: w(2, 'one'), tr: w(2, 'eight'), prod: [['2 \\times 2', w(2, 'two times')], ['= 4', w(2, 'four')]] },
    { m: 6, L: [1, 2, 3], R: [9], tm: w(3, 'six'), tl: w(3, 'one'), tr: w(3, 'only'), prod: [['3', w(3, 'three', 1)]] },
  ];
  return (
    <Bg>
      {f >= ans && <Confetti x={960} y={500} start={ans} seed={9} />}
      <Vis b={l1}>
        <Trio st={BIG} ds={[1, 4, 8]} glow={ease(f, w(0, 'middle'), 12)} o={1 - ease(f, needs, 10)} grey={(d) => f >= three && (d <= 3 || d >= 7)} tint={(d) => (d >= 4 && d <= 6 && f >= ms[d - 4] ? VIO : undefined)} />
        <Tag x={sx(BIG, 2)} y={600} c start={three} color={GRN} size={56}>room for 3</Tag>
        <Tag x={sx(BIG, 8)} y={600} c start={w(0, 'both')} color={ORG} size={56}>room for 3</Tag>
        <Tag x={sx(BIG, 5)} y={710} c start={ms[0]} color={VIO} size={56}>middle digit</Tag>
      </Vis>
      <Vis a={l1}>
        <TopStrip rows={rows} />
        <TH y={300} />
        {rows.map((r, i) => <TRow key={r.m} r={r} y={430 + i * 95} />)}
        <Rw x={960} y={765} c gap={22}>
          <X tex="3" size={96} start={w(4, 'three')} />
          <X tex="+\;4" size={96} start={w(4, 'four')} />
          <X tex="+\;3" size={96} start={w(4, 'three', 1)} />
          <X tex={`= ${tc(OK, 10)}`} size={96} start={ans} />
        </Rw>
      </Vis>
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = wf(scene, 1, 'fix');
  const p = ease(f, wf(scene, 0, 'squeeze'), 24);
  const sides = wf(scene, 1, 'choices');
  return (
    <Bg>
      <Vis b={l1}>
        <Trio st={BIG} ds={[1, lerp(4, 3, p), lerp(7, 5, p)]} arcs={[VIO, VIO]} />
        <Say x={600} y={660} start={wf(scene, 0, 'jumping')} size={72} color={GREY}>jumping rule</Say>
        <Say x={960} y={655} start={wf(scene, 0, 'turns')} size={80} color={GREY}>→</Say>
        <Say x={1320} y={660} start={wf(scene, 0, 'plain')} size={72} color={VIO}>climbing rule</Say>
      </Vis>
      <Vis a={l1}>
        <Cells st={BIG} tint={(d) => (d === 5 ? VIO : f >= sides ? (d <= 3 ? GRN : d >= 7 ? ORG : undefined) : undefined)} />
        <Frog st={BIG} d={5} color={VIO} glow={ease(f, wf(scene, 1, 'fix'), 12)} />
        <Rw x={960} y={700} c gap={30}>
          <Fx start={wf(scene, 1, 'multiply')} style={{ fontSize: 72, fontWeight: 900, color: GRN }}>left choices</Fx>
          <Fx start={wf(scene, 1, 'multiply')} style={{ fontSize: 80, fontWeight: 900 }}>×</Fx>
          <Fx start={wf(scene, 1, 'multiply')} style={{ fontSize: 72, fontWeight: 900, color: ORG }}>right choices</Fx>
        </Rw>
      </Vis>
      <SignOff start={at(scene, 2)} text="Keep on jumping!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  'sol2-count': Sol2Count,
  traps: Traps,
  'traps-zero': TrapZero,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Only</span>, <span key="b" style={{ color: VIO }}>Big Leaps</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Trio st={{ cx: 330, y: 400, cw: 66, ch: 100, gap: 7 }} ds={[1, 4, 7]} arcs={[C.ink, C.ink]} />
    </div>
  </ThumbFrame>
);
