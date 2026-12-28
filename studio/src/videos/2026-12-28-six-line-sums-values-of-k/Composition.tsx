import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Board, EVN_D, ODD, ODD_D, ODD_T, type Entry, Placed, type Move, Q, Sums, Tile, Tiles } from './board';
import { Badge, Card, ChoiceRow, Chime, ERR, MarkIcon, OK, SLUG, Say, TICK, Tag, VIO } from './parts';
import WORDS from './words.json';

export { SLUG };

const INF = 1e9;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- spoken-word cues (words.json: whisper word times per line) ----------
const tokens = (s: string) => s.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
const wordsOf = (s: Scene, i: number): [string, number][] => {
  const v: unknown = Reflect.get(WORDS, `${s.id}:${i}`);
  if (!Array.isArray(v)) throw new Error(`no words for ${s.id}:${i}`);
  return v.flatMap(([w, fr]) => tokens(String(w)).map((p): [string, number] => [p, Number(fr)]));
};
/** Scene-relative frame where `phrase` (nth occurrence) starts in line i; throws when it is not spoken. */
const t = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = wordsOf(s, i);
  const tk = tokens(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (after the anchor phrase when given). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = wordsOf(s, i);
  let cur = 0;
  if (after) {
    const tk = tokens(after);
    const k = ws.findIndex((_, a) => a + tk.length <= ws.length && tk.every((w, j) => ws[a + j][0] === w));
    if (k < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
    cur = k + tk.length;
  }
  return tokens(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after line i's last spoken word (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = wordsOf(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small pieces ----------
const GA = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const GB = [1, 3, 5, 7, 2, 4, 6, 9, 8];
const GC = [1, 3, 5, 7, 2, 4, 9, 6, 8];
const CH = [1, 2, 3, 4, 7];
const CHY = 515;
const QS = range(3).map(() => [Q]);

const sm = (v: number, a: number, size = 50): Entry => ({ at: a, kind: v % 2 ? 'odd' : 'even', t: String(v), size });
const qr = (a: number): Entry => ({ at: a, kind: 'q', t: '?' });

const Fade2: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Several parts on one baseline, each fading in when spoken. */
const Parts: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; end?: number }> = ({ x, y, parts, size = 72, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: C.ink, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([s, a, col], i) => (
        <span key={i} style={{ opacity: ease(f, a, 8), transform: `translateY(${(1 - ease(f, a, 10)) * 14}px)`, color: col ?? (/^[+=…]$/.test(s) ? C.muted : C.ink) }}>{s}</span>
      ))}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0 || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 9, borderRadius: 5, background: ERR, transform: 'rotate(-2deg)', transformOrigin: 'left center' }} />;
};

/** `k = 2` chip, ticked when the grid for it is built. */
const KChip: React.FC<{ x: number; y: number; k: number | '?'; start: number; tick?: number; pulse?: number; dashed?: boolean; end?: number }> = ({ x, y, k, start, tick, pulse, dashed, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pu = pulse === undefined ? 0 : ease(f, pulse, 6) * (1 - ease(f, pulse + 8, 16));
  const ok = tick !== undefined && f >= tick;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', boxSizing: 'border-box', background: dashed ? 'transparent' : ok ? 'rgba(33,196,93,0.12)' : '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${dashed ? '#c4cad6' : ok ? OK : VIO}`, borderRadius: 999, padding: '8px 30px', fontSize: 56, fontWeight: 900, color: dashed ? C.muted : C.ink, transform: `scale(${Math.min(1.1, pop(f, start)) * (1 + 0.1 * pu)})`, transformOrigin: '0 50%', minWidth: 250, height: 88 }}>
      <span>k = {k}</span>
      {ok && <MarkIcon ok size={50} start={tick} />}
    </div>
  );
};

/** A number chip on a 0..6 line. */
const NChip: React.FC<{ x: number; y: number; n: string | number; start: number; grey?: number; dashed?: boolean; end?: number }> = ({ x, y, n, start, grey, dashed, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = grey === undefined ? 0 : ease(f, grey, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 22, background: dashed ? 'transparent' : '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${dashed ? ERR : g > 0.5 ? '#c4cad6' : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: dashed ? ERR : C.ink, opacity: ease(f, start, 8) * (1 - 0.65 * g) * (1 - ease(f, end - 8, 8)), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>
      {n}
      {dashed && <span style={{ position: 'absolute', right: -14, top: -22, fontSize: 52, color: ERR }}>✗</span>}
    </div>
  );
};
const NX = (n: number) => 920 + n * 118;

/** Small board with its numbers (cell 100). */
const MiniGrid: React.FC<{ x: number; y: number; g: number[]; start: number; end?: number; hl?: (i: number) => number | undefined }> = ({ x, y, g, start, end, hl }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 14, width: 292, height: 292, opacity: o }}>
      {g.map((n, i) => {
        const h = hl?.(i);
        return (
          <div key={i} style={{ position: 'absolute', left: (i % 3) * 100, top: Math.floor(i / 3) * 100, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 18, border: `4px solid ${n % 2 ? ODD : '#d5dae6'}`, background: n % 2 ? ODD_T : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink, outline: h !== undefined && f >= h ? `5px solid ${VIO}` : 'none' }}>{n}</div>
        );
      })}
    </div>
  );
};

const Job: React.FC<{ x: number; y: number; start: number; tick?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, tick, end, children }) => (
  <Card x={x} y={y} w={800} start={start} end={end} color={tick !== undefined ? OK : VIO} style={{ fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 20, padding: '14px 30px' }}>
    <span>{children}</span>
    {tick !== undefined && <MarkIcon ok size={54} start={tick} />}
  </Card>
);

// ---------- the question card ----------
const QText: React.FC<{ m1?: number; m2?: number; m3?: number }> = ({ m1, m2, m3 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <>
      <M on={m1}>The numbers 1 to 9 are placed in a 3 × 3 grid, one in each square.</M> <M on={m2}>Let k be the number of rows and columns, out of all 6, whose sum is odd.</M> <M on={m3}>How many different values can k take?</M>
    </>
  );
};
const QCard: React.FC<{ y?: number; m1?: number; m2?: number; m3?: number }> = ({ y = 140, m1, m2, m3 }) => (
  <Card x={920} y={y} w={940} start={-10} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '18px 30px' }}>
    <QText m1={m1} m2={m2} m3={m3} />
  </Card>
);
const PauseRing: React.FC<{ scene: Scene; x: number; y: number }> = ({ scene, x, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.56)', transformOrigin: `${x}px ${y - 30}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} label={<span />} />
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <Board />
    <Sums rows={QS} cols={QS} />
    <Tiles show={-1} />
    <Card x={930} y={200} w={930} start={-20} color={ODD} style={{ textAlign: 'center', fontSize: 104, fontWeight: 900, lineHeight: 1.15, padding: '30px 30px' }}>
      <Mark on={t(scene, 0, 'exactly five')}>Exactly 5</Mark> odd sums?
    </Card>
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const rowsHi = t(scene, 1, 'rows'), colsHi = t(scene, 1, 'columns');
  return (
    <Bg>
      <Board />
      <Sums rows={range(3).map((i) => [Q, { at: rowsHi + i * 6, kind: 'hi', t: '?' }])} cols={range(3).map((i) => [Q, { at: colsHi + i * 6, kind: 'hi', t: '?' }])} />
      <QCard m1={at(scene, 0, 0.05)} m2={t(scene, 1, 'let')} m3={t(scene, 2, 'how many')} />
      <ChoiceRow x={920} y={CHY} items={CH} size={56} start={() => -10} />
      <Tiles show={-1} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const r0 = t(scene, 0, 'each row'), c0 = t(scene, 0, 'each column');
  const bx = t(scene, 2, 'biggest');
  return (
    <Bg>
      <Board />
      <Sums rows={range(3).map((i) => [Q, { at: r0 + i * 6, kind: 'hi', t: '?' }])} cols={range(3).map((i) => [Q, { at: c0 + i * 6, kind: 'hi', t: '?' }])} />
      <QCard m2={t(scene, 1, 'number of odd')} m3={t(scene, 2, 'how many values')} />
      <ChoiceRow x={920} y={CHY} items={CH} size={56} start={() => -10} />
      <Tag x={920} y={670} start={t(scene, 0, 'six sums')} end={L(1)} size={56} color={VIO}>6 sums</Tag>
      <Tag x={920} y={670} start={t(scene, 1, 'number of odd')} end={L(2)} size={56} color={ODD}>k = number of odd sums</Tag>
      <Say x={920} y={660} start={bx - 8} size={60} color={C.muted}>biggest k</Say>
      <Cross x={920} y={704} w={290} start={bx + 6} />
      <Tag x={920} y={745} start={t(scene, 2, 'how many values')} size={52} color={VIO}>how many values of k?</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Board />
    <Sums rows={QS} cols={QS} />
    <QCard />
    <ChoiceRow x={920} y={CHY} items={CH} size={56} start={() => -5} />
    <Say x={920} y={700} start={-5} size={64} weight={900}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></Say>
    <PauseRing scene={scene} x={1640} y={770} />
  </Bg>
);

// ---------- sol1-rule ----------
const BoxQ: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => (
  <Card x={x} y={y} w={150} start={start} end={end} style={{ height: 150, padding: 0, border: '5px dashed #c4cad6', boxShadow: 'none', borderRadius: 26, background: 'transparent' }} />
);
const S1R: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const sx = 490;
  const o3 = (a: number) => ease(f, a, 10) * (1 - ease(f, l4, 10));
  const q = t(scene, 0, 'sum of three');
  const odds = sq(scene, 4, 'one three five seven nine', 'odds are');
  const odd = t(scene, 0, 'odd');
  return (
    <Bg>
      <Say x={960} y={150} center start={at(scene, 0, 0.05)} end={l1} size={56}>When is a sum of three numbers odd?</Say>
      <BoxQ x={300} y={330} start={q} end={l1} />
      <Say x={500} y={350} start={q} end={l1} size={86} color={C.muted}>+</Say>
      <BoxQ x={580} y={330} start={q + 6} end={l1} />
      <Say x={780} y={350} start={q + 6} end={l1} size={86} color={C.muted}>+</Say>
      <BoxQ x={860} y={330} start={q + 12} end={l1} />
      <Say x={1050} y={350} start={odd} end={l1} size={86} color={C.muted}>=</Say>
      <Tag x={1130} y={370} start={odd} end={l1} color={ODD} size={64}>odd?</Tag>
      <Card x={300} y={320} w={1320} start={l1 + 4} end={l2} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 60, fontWeight: 900 }}>
          <span style={{ color: EVN_D }}>even</span> numbers change nothing
        </div>
        <div style={{ fontSize: 52, fontWeight: 800, color: C.muted, marginTop: 10, opacity: ease(f, t(scene, 1, 'only the odd'), 10) }}>
          Only the <span style={{ color: ODD_D }}>odd</span> numbers matter
        </div>
      </Card>
      <Say x={960} y={190} center start={l2 + 6} end={l3} size={62}>
        <span style={{ color: ODD_D }}>odd</span> + <span style={{ color: ODD_D }}>odd</span> = <span style={{ color: EVN_D }}>even</span>
      </Say>
      <Card x={420} y={340} w={1080} start={t(scene, 2, 'a line is odd')} end={l3} style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.5, padding: '26px 40px' }}>
        <div style={{ opacity: ease(f, t(scene, 2, 'one odd number'), 10) }}>
          <span style={{ color: ODD_D }}>1 odd</span> → odd sum <span style={{ color: OK }}>✓</span>
        </div>
        <div style={{ opacity: ease(f, t(scene, 2, 'or three'), 10) }}>
          <span style={{ color: ODD_D }}>3 odds</span> → odd sum <span style={{ color: OK }}>✓</span>
        </div>
      </Card>
      <Tile n={1} x={sx + 20} y={330} size={130} o={ease(f, t(scene, 3, 'like one'), 10) * (1 - ease(f, l4, 10))} oddAt={t(scene, 3, 'just one odd')} />
      <Say x={sx + 190} y={345} start={t(scene, 3, 'plus two')} end={l4} size={80} color={C.muted}>+</Say>
      <Tile n={2} x={sx + 290} y={330} size={130} o={o3(t(scene, 3, 'two plus'))} />
      <Say x={sx + 460} y={345} start={t(scene, 3, 'plus four')} end={l4} size={80} color={C.muted}>+</Say>
      <Tile n={4} x={sx + 560} y={330} size={130} o={o3(t(scene, 3, 'four'))} />
      <Say x={sx + 730} y={345} start={t(scene, 3, 'which is')} end={l4} size={80} color={C.muted}>=</Say>
      <Say x={sx + 830} y={322} start={t(scene, 3, 'seven')} end={l4} size={140} color={ODD_D} weight={900}>7</Say>
      <Tag x={sx + 20} y={540} start={t(scene, 3, 'just one odd')} end={l4} size={52} color={ODD}>1 odd → odd sum</Tag>
      {range(9).map((i) => {
        const n = i + 1;
        const isOdd = n % 2 === 1;
        return <Tile key={n} n={n} x={160 + i * 180} y={340} size={140} o={ease(f, t(scene, 4, 'one to nine'), 10)} oddAt={isOdd ? odds[(n - 1) / 2] + 6 : undefined} greyAt={isOdd ? undefined : t(scene, 4, 'odds are')} />;
      })}
      <Tag x={950} y={560} center start={t(scene, 4, 'five odds')} size={64} color={ODD}>5 odds</Tag>
    </Bg>
  );
};

// ---------- sol1-limit ----------
const S1L: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const T = (i: number, p: string, n = 0) => t(scene, i, p, n);
  const [two, four, six] = sq(scene, 4, 'two four six', 'can only make');
  const z = T(0, 'zeros and twos');
  const k5 = T(5, 'exactly five');
  return (
    <Bg>
      <Board />
      <Sums rows={QS} cols={QS} />
      {/* line 0 */}
      <Say x={920} y={160} start={T(0, 'an even line')} end={L(1)} size={56}>even line: <span style={{ color: EVN_D }}>0</span> or <span style={{ color: EVN_D }}>2</span> odds</Say>
      <Say x={920} y={250} start={z} end={L(1)} size={52}>0s and 2s add up to:</Say>
      {[0, 2, 4, 6].map((n, i) => <NChip key={n} x={NX(n)} y={340} n={n} start={z + 14 + i * 8} end={L(1)} />)}
      <NChip x={NX(5)} y={340} n={5} dashed start={T(0, 'five')} end={L(1)} />
      <Tag x={920} y={490} start={T(0, 'some row')} end={L(1)} color={ODD} size={52}>some row is odd</Tag>
      {/* line 1 */}
      <Say x={920} y={160} start={T(1, 'exactly two')} end={L(2)} size={60} weight={900}>exactly 2 odd rows?</Say>
      <Say x={920} y={260} start={T(1, 'two odd counts')} end={L(2)} size={60}><span style={{ color: ODD_D }}>odd</span> + <span style={{ color: ODD_D }}>odd</span> + <span style={{ color: EVN_D }}>even</span> = <span style={{ color: EVN_D, opacity: ease(f, T(1, 'even total'), 8) }}>even</span></Say>
      <Say x={920} y={345} start={T(1, 'two odd counts')} end={L(2)} size={50} color={C.muted}>counts of odds in the 3 rows</Say>
      <Tag x={920} y={440} start={T(1, 'not five')} end={T(2, 'the columns')} color={ERR} size={56}>total ≠ 5</Tag>
      {/* lines 2-3 */}
      <Say x={920} y={170} start={T(2, 'one or three')} end={L(4)} size={64} weight={900}>odd rows: <span style={{ color: ODD_D }}>1 or 3</span></Say>
      <Say x={920} y={260} start={T(2, 'the columns')} end={L(4)} size={52} color={C.muted}>columns share the same 5 odds</Say>
      <Say x={920} y={370} start={T(3, 'one or three')} end={L(4)} size={64} weight={900}>odd columns: <span style={{ color: ODD_D }}>1 or 3</span></Say>
      {/* line 4 */}
      <Say x={920} y={150} start={T(4, 'one or three')} end={L(6)} size={56}>(1 or 3) + (1 or 3)</Say>
      <Say x={920} y={250} start={two} end={L(6)} size={72} weight={900}>1 + 1 = <span style={{ color: VIO }}>2</span></Say>
      <Say x={1400} y={250} start={four} end={L(6)} size={72} weight={900}>1 + 3 = <span style={{ color: VIO }}>4</span></Say>
      <Say x={920} y={360} start={four + 8} end={L(6)} size={72} weight={900}>3 + 1 = <span style={{ color: VIO }}>4</span></Say>
      <Say x={1400} y={360} start={six} end={L(6)} size={72} weight={900}>3 + 3 = <span style={{ color: VIO }}>6</span></Say>
      {/* line 5: the number line */}
      {range(7).map((n) => <NChip key={n} x={NX(n)} y={470} n={n} start={L(5) + 4 + n * 3} grey={n === 0 ? -20 : n % 2 ? T(5, 'always even') : undefined} />)}
      <Card x={920} y={610} w={900} start={T(5, 'always even')} end={L(6)} style={{ textAlign: 'center', fontSize: 64, fontWeight: 900, padding: '20px 30px' }}>
        Exactly 5 odd sums?
      </Card>
      <Cross x={940} y={680} w={860} start={k5 + 20} end={L(6)} />
      <Fade2 a={k5 + 20} b={L(6)}><MarkIcon ok={false} size={70} x={1770} y={590} start={k5 + 20} /></Fade2>
      {/* line 6 */}
      {[2, 4, 6].map((n, i) => <Tag key={n} x={NX(n) + 50} y={590} center start={T(6, 'still need') + i * 6} size={52} color={VIO}>?</Tag>)}
      <Job x={920} y={160} start={T(6, 'ruled values')} tick={T(6, 'ruled values') + 10}>1. Rule out</Job>
      <Job x={920} y={300} start={T(6, 'a real grid')}>2. Build a grid</Job>
    </Bg>
  );
};

// ---------- sol1-build ----------
const mv = (n: number, t0: number, cell: number, lift = 24, dur = 24): Move[] => [{ t0, t1: t0 + dur, cell, lift }];
const S1B: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const T = (i: number, p: string, n = 0) => t(scene, i, p, n);
  const w0 = T(0, 'write');
  const cut = L(2) - 4;
  const mvA: Record<number, Move[]> = {};
  GA.forEach((n, i) => { mvA[n] = mv(n, w0 + i * 6, i, 24, 20); });
  const mvB: Record<number, Move[]> = {
    1: mv(1, T(2, 'put one'), 0), 3: mv(3, T(2, 'three'), 1), 5: mv(5, T(2, 'five'), 2), 7: mv(7, T(2, 'seven'), 3), 9: mv(9, T(2, 'nine'), 7),
    2: mv(2, T(3, 'two'), 4), 4: mv(4, T(3, 'four'), 5), 6: mv(6, T(3, 'six'), 6), 8: mv(8, T(3, 'eight'), 8),
  };
  const sw = T(5, 'swap');
  mvB[6] = [...mvB[6], { t0: sw, t1: sw + 30, cell: 7, lift: 44 }];
  mvB[9] = [...mvB[9], { t0: sw, t1: sw + 30, cell: 6, lift: -44 }];
  const onlyA = T(1, 'only');
  const clr = T(5, 'bottom');
  const rows: Entry[][] = [
    [Q, sm(6, onlyA, 48), qr(cut), sm(9, T(4, 'nine')), ],
    [Q, sm(15, T(1, 'middle row')), qr(cut), sm(13, T(4, 'thirteen'))],
    [Q, sm(24, onlyA, 48), qr(cut), sm(23, T(4, 'twenty three'))],
  ];
  const cols: Entry[][] = [
    [Q, sm(12, onlyA, 48), qr(cut), sm(14, T(4, 'fourteen')), qr(clr), sm(17, T(6, 'seventeen'))],
    [Q, sm(15, T(1, 'column')), qr(cut), sm(14, T(4, 'fourteen', 1)), qr(clr), sm(11, T(6, 'eleven'))],
    [Q, sm(18, onlyA, 48), qr(cut), sm(17, T(4, 'seventeen')), qr(clr), sm(17, T(6, 'seventeen', 1))],
  ];
  const [c2, c4, c6] = sq(scene, 7, 'two four six', 'can be');
  const three = T(7, 'three');
  return (
    <Bg>
      <Board />
      <Sums rows={rows} cols={cols} />
      <Placed moves={mvA} b={cut} />
      <Placed moves={mvB} a={cut} />
      <KChip x={930} y={180} k={2} start={T(0, 'k equals two')} tick={T(1, 'are odd')} pulse={c2} />
      <KChip x={1240} y={180} k={4} start={T(2, 'k equals four')} tick={T(4, 'four odd')} pulse={c4} />
      <KChip x={1550} y={180} k={6} start={T(5, 'k equals six')} tick={T(6, 'all six')} pulse={c6} />
      <ChoiceRow x={920} y={330} items={CH} size={56} start={() => L(7)} good={(i) => (i === 2 ? T(7, 'choice c') : undefined)} />
      <Confetti x={1400} y={560} start={three + 4} seed={7} />
      <Badge x={1400} y={560} start={three + 4} text="3 values" />
      <Chime at={lineEnd(scene, 7)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const S2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const T = (i: number, p: string, n = 0) => t(scene, i, p, n);
  const rs = T(1, 'three row sums'), cs = T(3, 'three column sums');
  const f45a = T(1, 'forty five'), f45b = T(3, 'forty five');
  const [n2, n4, n6] = sq(scene, 4, 'two four six', 'is always even');
  const tint = () => ({ at: T(0, 'whole grid'), kind: 'ring' as const });
  const [o1, o2] = [T(4, 'one or three'), T(4, 'one or three', 1)];
  return (
    <Bg>
      <Board vals={GC} tint={tint} />
      <Sums
        rows={[[Q, sm(9, rs)], [Q, sm(13, rs + 8)], [Q, sm(23, rs + 16)]]}
        cols={[[Q, sm(17, cs)], [Q, sm(11, cs + 8)], [Q, sm(17, cs + 16)]]}
      />
      <Parts x={920} y={150} size={72} end={L(5)} parts={[['9', rs, ODD_D], ['+', rs + 4], ['13', rs + 8, ODD_D], ['+', rs + 12], ['23', rs + 16, ODD_D], ['=', T(1, 'every number')], ['45', f45a, VIO]]} />
      <Parts x={920} y={260} size={72} end={L(5)} parts={[['17', cs, ODD_D], ['+', cs + 4], ['11', cs + 8, ODD_D], ['+', cs + 12], ['17', cs + 16, ODD_D], ['=', cs + 30], ['45', f45b, VIO]]} />
      <Say x={920} y={390} start={T(2, 'forty five')} end={L(4)} size={64} weight={900} color={ODD_D}>45 is odd</Say>
      <Say x={920} y={475} start={T(2, 'an odd total')} end={L(4)} size={48}>odd total → odd count of odd parts</Say>
      <Tag x={920} y={565} start={T(2, 'one or three')} end={L(4)} color={ODD} size={54}>1 or 3 rows are odd</Tag>
      <Tag x={920} y={390} start={T(4, 'same for the columns')} end={L(5)} color={ODD} size={54}>1 or 3 columns are odd</Tag>
      <Parts x={920} y={490} size={64} end={L(5)} parts={[['(1 or 3)', o1], ['+', T(4, 'plus')], ['(1 or 3)', o2], ['= even', T(4, 'always even')]]} />
      {[[2, n2], [4, n4], [6, n6]].map(([n, a]) => <NChip key={n} x={NX(n) - 60} y={600} n={n} start={a} end={L(5)} />)}
      {/* line 5: the three grids */}
      {[[GA, '2'], [GB, '4'], [GC, '6']].map(([g, k], i) => (
        <MiniGrid key={k as string} x={920 + i * 320} y={200} g={g as number[]} start={T(5, 'three grids') + i * 8} end={T(6, 'when you know') - 8} />
      ))}
      {[2, 4, 6].map((k, i) => <KChip key={k} x={920 + i * 320} y={540} k={k} start={T(5, 'those values') + i * 8} end={T(6, 'when you know') - 8} />)}
      <Tag x={920} y={650} start={T(5, 'three values')} end={T(6, 'when you know') - 8} color={OK} size={56}>3 values</Tag>
      <Card x={920} y={300} w={940} start={T(6, 'when you know')} color={VIO} style={{ fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: 1.3, padding: '30px 20px' }}>
        Know the grand total? <span style={{ color: VIO }}>Use it.</span>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ cur: [number, number][]; struck: [number, number][] }> = ({ cur, struck }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((v, i) => {
        const sk = struck.find(([k]) => k === i);
        const sp = sk ? ease(f, sk[1], 10) : 0;
        const cu = cur.some(([k, a]) => k === i && f >= a) && !(sk && f > sk[1] + 40) ? 1 : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 920 + i * 172, top: 150, width: 152, boxSizing: 'border-box', background: C.card, borderRadius: 18, padding: '10px 0', fontSize: 56, fontWeight: 800, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${sp > 0.5 ? ERR : cu ? VIO : 'transparent'}`, opacity: 1 - 0.45 * sp }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
            {sp > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: ERR, transform: `scaleX(${sp}) rotate(-8deg)` }} />}
          </div>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const T = (i: number, p: string, n = 0) => t(scene, i, p, n);
  const ev = T(0, 'every number');
  const [g1, g3, g5] = sq(scene, 1, 'one three five', 'but');
  const sk = (i: number) => L(i) - 8;
  return (
    <Bg>
      <TrapRow cur={[[4, L(0)], [3, L(2)], [0, L(4)], [1, L(5)]]} struck={[[4, sk(2)], [3, sk(4)], [0, sk(5)], [1, sk(6)]]} />
      <Fade2 a={-1} b={L(4)}><Board /><Sums rows={QS} cols={QS} /></Fade2>
      <Fade2 a={L(5)}><Board /><Sums rows={QS} cols={QS} /></Fade2>
      <Fade2 a={L(4)} b={L(5)}>
        <Board vals={GA} valAt={() => L(4)} tint={(r, c) => (GA[r * 3 + c] % 2 ? { at: L(4) } : undefined)} />
        <Sums rows={[[Q, sm(6, L(4) + 4)], [Q, sm(15, L(4) + 8)], [Q, sm(24, L(4) + 12)]]} cols={[[Q, sm(12, L(4) + 4)], [Q, sm(15, L(4) + 8)], [Q, sm(18, L(4) + 12)]]} />
      </Fade2>
      {/* line 0-1: E */}
      {range(7).map((n) => <NChip key={`e${n}`} x={NX(n)} y={300} n={n} start={ev + n * 5} grey={n === 0 ? T(1, 'zero') : n % 2 ? [g1, g3, g5][(n - 1) / 2] : undefined} end={L(2)} />)}
      <Say x={920} y={430} start={ev + 40} end={L(2)} size={64} weight={900} color={ERR}>7 numbers</Say>
      {/* line 2-3: D */}
      {[0, 2, 4, 6].map((n, i) => <NChip key={`d${n}`} x={NX(n)} y={300} n={n} start={[T(2, 'zero'), T(2, 'two'), T(2, 'four', 1), T(2, 'six')][i]} grey={n === 0 ? T(3, 'never zero') : undefined} end={L(4)} />)}
      <Say x={920} y={430} start={T(2, 'six') + 14} end={L(3)} size={64} weight={900} color={ERR}>4 numbers</Say>
      <Say x={920} y={430} start={T(3, 'five odds')} end={L(4)} size={52} weight={900} color={ODD_D}>5 odds → at least 1 odd row</Say>
      {/* line 4: A */}
      <Say x={920} y={300} start={T(4, 'stopped')} end={L(5)} size={64} weight={900} color={ERR}>stopped at one value</Say>
      <KChip x={920} y={410} k={2} start={T(4, 'two odd sums')} tick={T(4, 'two odd sums') + 6} end={L(5)} />
      {/* line 5: B */}
      <KChip x={920} y={300} k={2} start={T(5, 'two')} tick={T(5, 'two') + 6} end={L(6)} />
      <KChip x={1230} y={300} k={4} start={T(5, 'four')} tick={T(5, 'four') + 6} end={L(6)} />
      <KChip x={1540} y={300} k={6} start={T(5, 'never tried')} dashed end={L(6)} />
      {/* line 6 */}
      <Job x={920} y={300} start={T(6, 'rule out')} tick={T(6, 'rule out') + 12}>1. Rule out</Job>
      <Job x={920} y={440} start={T(6, 'build a grid')} tick={T(6, 'build a grid') + 12}>2. Build a grid</Job>
    </Bg>
  );
};

// ---------- variant ----------
const SIX_TILES = [1, 2, 3, 4, 5, 6];
const VQ = 'Put 1 to 6 in a grid with 2 rows and 3 columns.';
const Variant: SceneComponent = ({ scene }) => {
  const s5 = t(scene, 1, 'five');
  return (
    <Bg>
      <Board rows={2} />
      <Sums nr={2} rows={[[qr(s5)], [qr(s5)]]} cols={range(3).map(() => [qr(s5)])} />
      <Card x={920} y={160} w={940} start={at(scene, 0, 0.05)} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3, padding: '22px 30px' }}>
        {VQ}
      </Card>
      <Card x={920} y={400} w={940} start={at(scene, 1, 0.1)} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3, padding: '22px 30px' }}>
        k = odd sums out of <span style={{ color: ODD_D }}>5</span>. How many different values?
      </Card>
      <Tiles show={-1} only={SIX_TILES} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Board rows={2} />
    <Sums nr={2} rows={[[qr(0)], [qr(0)]]} cols={range(3).map(() => [qr(0)])} />
    <Card x={920} y={150} w={940} start={-5} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, padding: '22px 30px' }}>
      {VQ} k = odd sums out of <span style={{ color: ODD_D }}>5</span>. How many different values can k take?
    </Card>
    <Say x={920} y={700} start={-5} size={64} weight={900}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></Say>
    <PauseRing scene={scene} x={1640} y={770} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const T = (i: number, p: string, n = 0) => t(scene, i, p, n);
  const g1 = sq(scene, 3, 'one two three four five six', 'put');
  const [g5, g2] = sq(scene, 5, 'five two', 'put'); // 2, 3 and 4 shift together, so no tile hides another
  const moves: Record<number, Move[]> = {};
  SIX_TILES.forEach((n, i) => { moves[n] = mv(n, g1[i], i); });
  [[5, 1, g5], [2, 2, g2], [3, 3, g2], [4, 4, g2]].forEach(([n, cell, t0]) => { moves[n] = [...moves[n], { t0, t1: t0 + 26, cell, lift: n === 5 ? 70 : 24 }]; });
  const r1 = T(5, 'next');
  const a = [T(4, 'six'), T(4, 'fifteen'), T(4, 'five'), T(4, 'seven'), T(4, 'nine')];
  const b = [T(6, 'eight'), T(6, 'thirteen'), T(6, 'four'), T(6, 'nine'), T(6, 'eight', 1)];
  const [twoA, fourA] = sq(scene, 2, 'two four');
  return (
    <Bg>
      <Board rows={2} />
      <Sums
        nr={2}
        rows={[[Q, sm(6, a[0]), qr(r1), sm(8, b[0])], [Q, sm(15, a[1]), qr(r1), sm(13, b[1])]]}
        cols={[[Q, sm(5, a[2]), qr(r1), sm(4, b[2])], [Q, sm(7, a[3]), qr(r1), sm(9, b[3])], [Q, sm(9, a[4]), qr(r1), sm(8, b[4])]]}
      />
      <Placed moves={moves} only={SIX_TILES} />
      <Parts x={920} y={150} size={68} end={L(2)} parts={[['1 + 2 + … + 6', T(0, 'one to six')], ['= 21', T(0, 'twenty one'), VIO]]} />
      <Tag x={920} y={250} start={T(0, 'exactly one')} end={L(2)} color={ODD} size={56}>1 odd row</Tag>
      <Say x={920} y={360} start={T(1, 'column sums')} end={L(2)} size={60} weight={900}>columns total <span style={{ color: VIO }}>21</span></Say>
      <Tag x={920} y={450} start={T(1, 'one or three')} end={L(2)} color={ODD} size={56}>1 or 3 odd columns</Tag>
      <Parts x={920} y={160} size={72} end={T(3, 'put')} parts={[['1 + 1 =', T(2, 'one plus one')], ['2', twoA, VIO]]} />
      <Parts x={920} y={270} size={72} end={T(3, 'put')} parts={[['1 + 3 =', T(2, 'one plus three')], ['4', fourA, VIO]]} />
      <Tag x={920} y={400} start={T(2, 'so k')} end={T(3, 'put')} color={VIO} size={56}>k = 2 or 4 ?</Tag>
      <KChip x={920} y={200} k={4} start={T(4, 'four odd')} tick={T(4, 'four odd') + 6} />
      <KChip x={1260} y={200} k={2} start={T(6, 'two odd')} tick={T(6, 'two odd') + 6} />
      <Confetti x={1400} y={500} start={T(7, 'two different') + 4} seed={11} />
      <Badge x={1400} y={500} start={T(7, 'two different') + 4} text="2 values" />
      <Chime at={lineEnd(scene, 7)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, n = 0) => t(scene, i, p, n);
  return (
    <Bg>
      <Card x={240} y={170} w={1440} start={at(scene, 0, 0.05)} color={VIO} style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '34px 44px' }}>
        A line's sum is <span style={{ color: ODD_D }}>odd</span> exactly when it holds an <span style={{ color: ODD_D }}>odd number</span> of odd numbers
      </Card>
      <Tag x={960} y={500} center start={T(1, 'rule out')} size={56} color={ERR}>Rule out</Tag>
      <Tag x={960} y={610} center start={T(1, 'show that')} size={56} color={OK}>Build the rest</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': S1R,
  'sol1-limit': S1L,
  'sol1-build': S1B,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: empty 3x3 grid, six "?" sum slots, a few loose tiles ----------
export const Thumb: React.FC = () => {
  const s = 128, gp = 10, x0 = 30, y0 = 40;
  const loose: [number, number, number, number][] = [[7, 40, 566, -6], [2, 190, 556, 5], [9, 340, 570, -4], [4, 490, 560, 7]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Every', 'Possible', <span key="c" style={{ color: ERR }}>Count?</span>]}>
      <svg viewBox="0 0 700 660" style={{ width: '100%', height: '100%' }}>
        {range(3).flatMap((r) =>
          range(3).map((c) => <rect key={`${r}${c}`} x={x0 + c * (s + gp)} y={y0 + r * (s + gp)} width={s} height={s} rx={20} fill="#fff" stroke="#c4cad6" strokeWidth={6} />),
        )}
        {range(3).map((r) => (
          <g key={`r${r}`}>
            <rect x={x0 + 3 * s + 2 * gp + 22} y={y0 + r * (s + gp) + 24} width={110} height={80} rx={20} fill="none" stroke={ODD} strokeWidth={6} strokeDasharray="12 10" />
            <text x={x0 + 3 * s + 2 * gp + 77} y={y0 + r * (s + gp) + 82} fontSize={56} fontWeight={900} textAnchor="middle" fill={ODD_D}>?</text>
          </g>
        ))}
        {range(3).map((c) => (
          <g key={`c${c}`}>
            <rect x={x0 + c * (s + gp) + 14} y={y0 + 3 * s + 2 * gp + 20} width={100} height={76} rx={20} fill="none" stroke={ODD} strokeWidth={6} strokeDasharray="12 10" />
            <text x={x0 + c * (s + gp) + 64} y={y0 + 3 * s + 2 * gp + 76} fontSize={54} fontWeight={900} textAnchor="middle" fill={ODD_D}>?</text>
          </g>
        ))}
        {loose.map(([n, x, y, rot]) => (
          <g key={n} transform={`rotate(${rot} ${x + 50} ${y + 50})`}>
            <rect x={x} y={y} width={100} height={100} rx={20} fill={n % 2 ? ODD_T : '#fff'} stroke={n % 2 ? ODD : '#c4cad6'} strokeWidth={6} />
            <text x={x + 50} y={y + 72} fontSize={64} fontWeight={900} textAnchor="middle" fill={C.ink}>{n}</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

