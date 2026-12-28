import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, Eq, ERR, GRN, Ladder, MarkIcon, OK, Say, SLUG, Tag, TargetTable, TICK, Tile, TileRow, VIO, Vis, type Pair, type TRow } from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [144, 192, 216, 240, 288];
const VCH = [120, 160, 180, 200, 240];
const Q = (
  <>
    Exactly one positive integer <i>n</i> equals 12 times the number of its positive divisors. What is <i>n</i>?
  </>
);
const VQ = <>Exactly one positive integer equals 10 times its number of factors. Which one?</>;
const SMALL = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15];
const BIG = [240, 120, 80, 60, 48, 40, 30, 24, 20, 16];
const RED = '#ef4343';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!ws) throw new Error(`no words for ${s.id}:${i}`);
  return ws.flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i (`skip` = word of the phrase, `nth` = which occurrence). Throws when not found. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Just after the last spoken word of line i (answer chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const ls = (s: Scene, i: number) => s.lines[i].from;
/** Word timer bound to a scene. */
const mk = (scene: Scene) => (i: number, phrase: string, skip = 0, nth = 0) => wf(scene, i, phrase, skip, nth);

/** Several parts of one line, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
type Part = [string, number];
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; center?: boolean }> = ({ x, y, parts, size = 64, color = C.ink, end = 1e9, center }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: Math.max(56, size) * 0.25, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {/* a leading × or + has no space after it in KaTeX */}
          <Tex tex={t.replace(/^(\\times|\+) /, '$1\\: ')} size={Math.max(56, size)} color={color} />
        </span>
      ))}
    </div>
  );
};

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
  const w = mk(scene);
  const cx = 560;
  const cy = 455;
  return (
    <Bg>
      <Say x={cx} y={cy - 190} center start={-12} size={280} weight={900}>12</Say>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = ((-90 + 60 * k) * Math.PI) / 180;
        return <Dot key={k} x={cx + 270 * Math.cos(a)} y={cy + 270 * Math.sin(a)} start={w(0, 'six') + 3 * k} />;
      })}
      <Tag x={1000} y={300} start={w(0, 'factors') + 8} color={GRN} size={64}>6 factors</Tag>
      <Parts x={1000} y={470} size={120} color={OK} parts={[['12 =', w(0, 'exactly')], ['2 \\times', w(0, 'two')], ['6', w(0, 'count')]]} />
    </Bg>
  );
};
const Dot: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  return <div style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, background: GRN, opacity: o, transform: `scale(${0.5 + 0.5 * o})` }} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  return (
    <Bg>
      <Card x={120} y={170} w={1680} start={0} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.32, padding: '24px 36px' }}>
        Exactly one positive integer <i>n</i> equals <Mark on={w(1, 'twelve times')}>12 times the number of its positive divisors</Mark>. What is <i>n</i>?
      </Card>
      <ChoiceRow x={390} y={560} items={CH} size={56} start={() => 4} pulse={(i) => (i < 3 ? w(2, ['a', 'b', 'c'][i]) : w(3, ['d', 'e'][i - 3]))} />
      <ExactlyOne on={w(1, 'exactly one')} />
    </Bg>
  );
};
const ExactlyOne: React.FC<{ on: number }> = ({ on }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return <div style={{ position: 'absolute', left: 156, top: 256, width: 284 * p, height: 6, borderRadius: 4, background: GRN, opacity: 0.8 }} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const e0 = ls(scene, 1);
  const swap = w(1, 'dividing');
  return (
    <Bg>
      <Card x={120} y={130} w={1680} start={-10} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{Q}</Card>
      <ChoiceRow x={436} y={320} items={CH} size={48} start={() => -10} />
      <Say x={120} y={460} start={w(0, 'divisor')} end={e0} size={56} color={VIO}>divisor = factor: divides <i>n</i>, no remainder</Say>
      {([['1', 220, w(0, 'one')], ['n', 410, w(0, 'and n', 1)]] as [string, number, number][]).map(([s, x, t]) => (
        <div key={s} style={{ position: 'absolute', left: x - 62, top: 580, width: 124, height: 124, borderRadius: 62, border: `8px solid ${GRN}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, fontStyle: s === 'n' ? 'italic' : 'normal', ...fadeUp(f, t, 10), opacity: ease(f, t, 10) * (1 - ease(f, e0, 10)) }}>{s}</div>
      ))}
      <Tag x={520} y={606} start={w(0, 'always')} end={e0} color={GRN} size={56}>always</Tag>
      <Eq x={120} y={470} start={e0 + 4} end={swap} tex={'n = 12 \\times (\\text{number of factors})'} size={76} />
      <Eq x={120} y={470} start={swap} tex={'{\\color{#7b61ff}n \\div 12} = \\text{number of factors}'} size={76} />
      <div style={{ position: 'absolute', left: 124, top: 585, width: 250 * ease(f, w(1, 'target'), 12), height: 8, borderRadius: 4, background: VIO }} />
      <Tag x={124} y={620} start={w(1, 'target')} size={52}>target</Tag>
    </Bg>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1100} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q}</Card>
    <ChoiceRow x={110} y={540} items={CH} size={48} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1100} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{VQ}</Card>
    <ChoiceRow x={110} y={520} items={VCH} letters={false} size={52} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-target ----------
const Sol1Target: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const p = ease(f, w(3, 'solution'), 24);
  const needs = [w(1, 'twelve'), w(1, 'sixteen'), w(1, 'eighteen'), w(2, 'twenty'), w(2, 'twenty four')];
  const rows: TRow[] = CH.map((c, i) => ({ c, need: c / 12, needAt: needs[i], mark: i === 3 }));
  return (
    <Bg>
      <TargetTable rows={rows} hdr="÷ 12" p={p} showAt={w(0, 'choice')} hdrSwapAt={w(1, 'needs')} markAt={w(3, 'test')} />
    </Bg>
  );
};

// ---------- sol1-pairs ----------
const Sol1Pairs: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const times = [
    w(0, 'one times', 1), w(0, 'two times', 1), w(0, 'three times', 1), w(0, 'four times', 1),
    w(1, 'five times', 1), w(1, 'six times', 1), w(1, 'eight times', 1), w(1, 'ten times', 1),
    w(2, 'twelve times', 1), w(2, 'fifteen times', 1),
  ];
  const pairs: Pair[] = SMALL.map((a, k) => ({ col: k, a, b: BIG[k], at: times[k], flashAt: ls(scene, 6) + 4 * k }));
  const gaps: [number, number, number][] = [[7, 810, w(3, 'seven')], [9, 930, w(3, 'nine')], [11, 1040, w(3, 'eleven')], [13, 1128, w(3, 'thirteen')], [14, 1214, w(3, 'fourteen')]];
  const rows: TRow[] = CH.map((c, i) => ({ c, need: c / 12, needAt: -20, mark: i === 3, ...(i === 3 ? { has: 20, hasAt: w(6, 'twenty'), ok: true, okGlowAt: w(6, 'twenty') } : {}) }));
  const bad = ls(scene, 4);
  return (
    <Bg>
      <TargetTable rows={rows} hdr="÷ 12" p={1} showAt={0} hdrSwapAt={-20} markAt={0} instant />
      <Ladder pairs={pairs} y0={340} dy={180} glowAt={w(5, 'big')} glowEnd={ls(scene, 6)} />
      {gaps.map(([n, x, t]) => (
        <Gap key={n} n={n} x={x} start={t} end={bad} />
      ))}
      <Say x={330} y={205} start={w(3, 'remainder')} end={bad} size={48} color={ERR}>✗ remainder</Say>
      <Vis a={w(4, 'fifteen')}>
        <div style={{ position: 'absolute', left: 1292, top: 285, width: 14, height: 110, borderRadius: 7, background: ERR }} />
      </Vis>
      <Parts x={150} y={660} size={68} end={ls(scene, 5)} parts={[['16 \\times 16', w(4, 'sixteen times sixteen')], [`{\\color{${RED}}= 256}`, w(4, 'two hundred fifty')], [`{\\color{${RED}}> 240}`, w(4, 'two hundred forty')]]} />
      <Tag x={150} y={668} start={w(5, 'already')} end={ls(scene, 6)} size={52}>above 15: already paired</Tag>
      <Parts x={150} y={665} size={64} color={OK} end={ls(scene, 7)} parts={[['10 \\text{ pairs}', w(6, 'ten')], ['\\times 2', w(6, 'two')], ['= 20 \\text{ factors}', w(6, 'twenty')]]} />
      <Parts x={150} y={650} size={84} color={OK} parts={[['12', w(7, 'twelve')], ['\\times 20', w(7, 'twenty')], ['= 240', w(7, 'two hundred forty')]]} />
      <Tag x={800} y={675} start={w(7, 'only')} color={VIO} size={48}>exactly one works</Tag>
      <Confetti x={1630} y={700} start={w(7, 'choice')} seed={7} />
      <Badge x={1630} y={700} start={w(7, 'choice')} text="D: 240" />
      <Chime at={lineEnd(scene, 7)} />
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
        <path d="M62 18 L18 62" stroke={ERR} strokeWidth={5} opacity={0.75} strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const e5 = ls(scene, 5);
  const e6 = ls(scene, 6);
  const rows: TRow[] = [
    { c: 144, need: 12, needAt: -20, has: 15, hasAt: w(6, 'fifteen') },
    { c: 192, need: 16, needAt: -20, has: 14, hasAt: w(7, 'fourteen') },
    { c: 216, need: 18, needAt: -20, has: 16, hasAt: w(8, 'sixteen', 0, 1) },
    { c: 240, need: 20, needAt: -20, has: 20, hasAt: w(10, 'hits'), ok: true, okGlowAt: w(10, 'hits') },
    { c: 288, need: 24, needAt: -20, has: 18, hasAt: w(9, 'eighteen') },
  ];
  const tilePs = [2, 2, 2, 2, 3, 5];
  const into = w(0, 'into');
  const cardP = ease(f, e6, 14);
  const lerp = (a: number, b: number) => a + (b - a) * cardP;
  const cardO = ease(f, w(5, 'add'), 12);
  const cx = (k: number) => 200 + 270 * k;
  type R = { c: number; ps: number[]; tAt: number[]; numAt: number; parts: Part[]; l: number; v: string; hasAt: number };
  const rs: R[] = [
    { c: 144, ps: [2, 2, 2, 2, 3, 3], l: 6, numAt: w(6, 'one'), tAt: [0, 1, 2, 3].map((k) => w(6, 'four twos') + 5 * k).concat([0, 1].map((k) => w(6, 'two threes') + 5 * k)),
      parts: [['5', w(6, 'five times')], ['\\times 3', w(6, 'times three', 1)], ['= 15', w(6, 'fifteen')]], v: 'not 12', hasAt: w(6, 'not') },
    { c: 192, ps: [2, 2, 2, 2, 2, 2, 3], l: 7, numAt: w(7, 'one'), tAt: [0, 1, 2, 3, 4, 5].map((k) => w(7, 'six twos') + 5 * k).concat([w(7, 'a three', 1)]),
      parts: [['7', w(7, 'seven')], ['\\times 2', w(7, 'times two', 1)], ['= 14', w(7, 'fourteen')]], v: 'not 16', hasAt: w(7, 'not') },
    { c: 216, ps: [2, 2, 2, 3, 3, 3], l: 8, numAt: w(8, 'two hundred sixteen'), tAt: [0, 1, 2].map((k) => w(8, 'three twos') + 5 * k).concat([0, 1, 2].map((k) => w(8, 'three threes') + 5 * k)),
      parts: [['4', w(8, 'four times four')], ['\\times 4', w(8, 'four times four', 2)], ['= 16', w(8, 'sixteen', 0, 1)]], v: 'not 18', hasAt: w(8, 'not') },
    { c: 288, ps: [2, 2, 2, 2, 2, 3, 3], l: 9, numAt: w(9, 'two hundred eighty'), tAt: [0, 1, 2, 3, 4].map((k) => w(9, 'five twos') + 5 * k).concat([0, 1].map((k) => w(9, 'two threes') + 5 * k)),
      parts: [['6', w(9, 'six times')], ['\\times 3', w(9, 'times three', 1)], ['= 18', w(9, 'eighteen')]], v: 'not 24', hasAt: w(9, 'not') },
  ];
  return (
    <Bg>
      <TargetTable rows={rows} hdr="÷ 12" p={1} showAt={0} hdrSwapAt={-20} instant />
      <Vis b={e5}>
        <Tag x={120} y={130} start={w(0, 'recipe')} size={48}>the factor recipe</Tag>
        <Eq x={120} y={232} start={w(0, 'two hundred forty')} tex={'240 ='} size={72} />
        {tilePs.map((p, k) => (
          <div key={k}>
            <Tile x={390 + k * 140} y={235} p={p} start={into + 7 * k} size={96} />
            {k > 0 && <Say x={390 + k * 140 - 40} y={250} start={into + 7 * k} size={48} color={C.muted}>×</Say>}
          </div>
        ))}
        {/* L1: group the primes */}
        <div style={{ position: 'absolute', left: 390, top: 340, width: 516 * ease(f, w(1, 'four'), 12), height: 8, borderRadius: 4, background: C.blue }} />
        <Tag x={648} y={355} center start={w(1, 'four')} color={C.blue} size={48}>4 twos</Tag>
        <div style={{ position: 'absolute', left: 950, top: 340, width: 96 * ease(f, w(1, 'three', 0, 0), 12), height: 8, borderRadius: 4, background: C.amber }} />
        <Say x={998} y={355} center start={w(1, 'a three', 1)} color={C.amber} size={56}>a 3</Say>
        <div style={{ position: 'absolute', left: 1090, top: 340, width: 96 * ease(f, w(1, 'five'), 12), height: 8, borderRadius: 4, background: '#ec4899' }} />
        <Say x={1138} y={355} center start={w(1, 'a five', 1)} color="#ec4899" size={56}>a 5</Say>
        {/* L2: options for the twos */}
        <Tag x={1540} y={540} start={w(2, 'five')} size={48}>5 options</Tag>
        {[0, 1, 2, 3, 4].map((k) => {
          const t0 = [w(2, 'zero'), w(2, 'one'), w(2, 'two'), w(2, 'three'), w(2, 'four')][k];
          const x0 = cx(k) - (k * 64 + Math.max(0, k - 1) * 6) / 2;
          return (
            <div key={k}>
              <Say x={cx(k)} y={440} center start={t0} size={56}>{k}</Say>
              {k === 0 && <Tile x={cx(k) - 32} y={520} p={2} start={t0} size={64} dashed />}
              {Array.from({ length: k }, (_, j) => (
                <Tile key={j} x={x0 + j * 70} y={520} p={2} start={t0 + 3 * j} size={64} />
              ))}
            </div>
          );
        })}
        {/* L3: the 3 and the 5 are in or out */}
        <Tile x={250} y={620} p={3} start={w(3, 'out')} size={64} dashed />
        <Tile x={340} y={620} p={3} start={w(3, 'in')} size={64} />
        <Say x={282} y={690} center start={w(3, 'out')} size={48} color={C.muted}>out</Say>
        <Say x={372} y={690} center start={w(3, 'in')} size={48} color={C.muted}>in</Say>
        <Tag x={450} y={628} start={w(3, 'two options')} size={48}>2 options</Tag>
        <Tile x={800} y={620} p={5} start={w(3, 'five')} size={64} dashed />
        <Tile x={890} y={620} p={5} start={w(3, 'five') + 4} size={64} />
        <Say x={832} y={690} center start={w(3, 'five')} size={48} color={C.muted}>out</Say>
        <Say x={922} y={690} center start={w(3, 'five') + 4} size={48} color={C.muted}>in</Say>
        <Tag x={1000} y={628} start={w(3, 'two options', 0, 1)} size={48}>2 options</Tag>
        <Parts x={120} y={770} size={64} color={OK} parts={[['5', w(4, 'five')], ['\\times 2', w(4, 'two')], ['\\times 2', w(4, 'two', 0, 1)], ['= 20', w(4, 'twenty')]]} />
        <Tag x={800} y={785} start={w(4, 'same')} color={VIO} size={48}>same as before</Tag>
      </Vis>
      <div style={{ position: 'absolute', left: 120, top: lerp(190, 126), width: 1220, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: `${lerp(26, 14)}px 30px`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `6px solid ${VIO}`, fontSize: lerp(56, 48), fontWeight: 700, lineHeight: 1.25, textWrap: 'balance', opacity: cardO, transform: `translateY(${(1 - cardO) * 24}px)` }}>
        add <b style={{ color: VIO }}>1</b> to how many times each prime appears, then multiply
      </div>
      {rs.map((r, i) => {
        const y = 310 + i * 110;
        const rx = 280 + r.ps.length * 74 + 16;
        return (
          <div key={r.c}>
            <Say x={120} y={y} start={r.numAt} size={64} weight={900}>{r.c}</Say>
            <TileRow x={280} y={y + 6} ps={r.ps} size={64} gap={10} at={(k) => r.tAt[k]} />
            <Parts x={rx} y={y} size={56} parts={r.parts} />
            <Verdict x={rx + 330} y={y + 8} start={r.hasAt} text={r.v} />
          </div>
        );
      })}
      <Card x={120} y={738} w={960} start={w(10, 'use')} color={OK} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25, padding: '12px 24px' }}>
        recipe: big numbers, or many to test
      </Card>
    </Bg>
  );
};

// ---------- sol3: a ceiling ----------
const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const e = (i: number) => ls(scene, i);
  const cells = Array.from({ length: 48 }, (_, i) => i);
  const gStart = w(5, 'forty eight');
  const hit = w(5, 'two hundred forty');
  const grey = w(5, 'hits');
  const pitch = 74;
  const cell = (i: number) => ({ x: 150 + (i % 12) * pitch, y: 510 + Math.floor(i / 12) * pitch });
  const t576 = w(4, 'five hundred seventy six');
  const lab = ease(f, t576, 10);
  return (
    <Bg>
      {/* L0: the choices fade out, a size line with a ceiling */}
      <Vis b={w(0, 'choices')}>
        <ChoiceRow x={390} y={450} items={CH} size={48} start={() => -10} />
      </Vis>
      <Vis a={w(0, 'find')}>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <path d="M160 300 L1580 300 M1545 268 L1580 300 L1545 332" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Say x={160} y={205} start={w(0, 'find')} size={56} color={C.muted}>size of <i>n</i></Say>
      </Vis>
      <Vis a={w(0, 'ceiling')}>
        <div style={{ position: 'absolute', left: 1394, top: 235, width: 0, height: 130, borderLeft: `10px dashed ${ERR}` }} />
        <div style={{ position: 'absolute', left: 1400, top: 150, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 800, color: ERR, opacity: 1 - lab }}>ceiling: ?</div>
        <div style={{ position: 'absolute', left: 1400, top: 150, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color: ERR, opacity: lab }}>ceiling: 576</div>
      </Vis>
      {/* L1: pairs */}
      <Vis b={e(5)}>
        <Vis b={e(2)}>
          {[330, 650].map((x, k) => (
            <div key={k} style={{ position: 'absolute', left: x - 50, top: 400, width: 100, height: 100, borderRadius: 50, border: `7px solid ${GRN}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, fontStyle: 'italic', opacity: ease(f, w(1, 'pairs'), 10) }}>{k ? 'b' : 'a'}</div>
          ))}
          <div style={{ position: 'absolute', left: 380, top: 446, width: 220 * ease(f, w(1, 'pairs'), 14), height: 8, borderRadius: 4, background: GRN }} />
          <Eq x={790} y={415} start={w(1, 'pairs') + 12} tex={'a \\times b = n'} size={72} />
          <Tag x={250} y={520} start={w(1, 'above')} size={48}>both above √n</Tag>
          <Parts x={250} y={605} size={72} end={e(2)} parts={[['a \\times b', w(1, 'multiply')], [`{\\color{${RED}}> n}`, w(1, 'past')]]} />
          <Verdict x={620} y={622} start={w(1, 'past') + 6} text="too big" />
          <Parts x={250} y={715} size={64} color={OK} parts={[['\\text{smaller partner}', w(1, 'one')], ['\\le \\sqrt{n}', w(1, 'at most')]]} />
          <Say x={1000} y={525} start={w(1, 'root')} size={48} color={C.muted}>√n = square root of n</Say>
        </Vis>
      </Vis>
      {/* L2 */}
      <Vis b={e(3)}>
        <Parts x={250} y={440} size={88} end={e(3)} parts={[['\\text{pairs} \\le', w(2, 'most')], ['\\sqrt{n}', w(2, 'root')]]} />
        <Parts x={250} y={600} size={88} end={e(3)} parts={[['\\text{factors} \\le', w(2, 'at most', 0, 1)], ['2\\sqrt{n}', w(2, 'two root')]]} />
        <Say x={250} y={755} start={w(2, 'pairs')} size={48} color={C.muted}>one pair per smaller partner: 1, 2, 3, … up to √n</Say>
      </Vis>
      {/* L3 */}
      <Vis b={e(4)}>
        <Parts x={250} y={430} size={80} end={e(4)} parts={[['n =', w(3, 'n')], ['12 \\times \\text{factors}', w(3, 'twelve')]]} />
        <Parts x={330} y={540} size={80} end={e(4)} parts={[['\\le 12 \\times 2\\sqrt{n}', w(3, 'at most')]]} />
        <Parts x={330} y={650} size={80} end={e(4)} parts={[['= 24\\sqrt{n}', w(3, 'twenty four')]]} />
      </Vis>
      {/* L4 */}
      <Vis b={e(5)}>
        <Parts x={250} y={430} size={80} end={e(5)} parts={[['\\sqrt{n} \\times \\sqrt{n} = n', w(4, 'divide')], ['\\le 24\\sqrt{n}', w(4, 'sides')]]} />
        <Parts x={250} y={560} size={80} end={e(5)} parts={[['\\sqrt{n} \\le', w(4, 'root', 0, 1)], ['24', w(4, 'twenty four')]]} />
        <Parts x={250} y={690} size={80} color={OK} end={e(5)} parts={[['n \\le', w(4, 'so')], ['24 \\times 24', w(4, 'most', 0, 1)], ['= 576', t576]]} />
      </Vis>
      {/* L5: the 48 multiples of twelve */}
      <Vis a={e(5)}>
        <Parts x={150} y={400} size={72} parts={[['576 \\div 12 =', w(5, 'leaves')], ['48', gStart]]} />
        <Say x={1080} y={730} start={w(5, 'multiples')} size={48} color={C.muted}>1 box = 1 multiple of 12</Say>
        {cells.map((i) => {
          const { x, y } = cell(i);
          const o = ease(f, gStart + Math.floor(i / 2), 8);
          const isHit = i === 19;
          const g = ease(f, grey, 8);
          const hl = isHit ? ease(f, hit, 8) : 0;
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: y, width: 64, height: 64, borderRadius: 12, background: isHit ? (hl > 0.5 ? OK : '#cfe0ff') : g > 0.5 ? '#e3e5ea' : '#cfe0ff', opacity: o, transform: `scale(${isHit ? 1 + 0.15 * hl : 1})` }} />
          );
        })}
        <Vis a={hit}>
          <div style={{ position: 'absolute', left: cell(19).x + 70, top: cell(19).y + 28, width: 330 * ease(f, hit, 12), height: 8, borderRadius: 4, background: OK }} />
          <Tag x={cell(19).x + 420} y={cell(19).y - 8} start={hit} color={OK} size={56}>240</Tag>
        </Vis>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Arc: React.FC<{ x1: number; x2: number; y: number; start: number; h?: number }> = ({ x1, x2, y, start, h = 90 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - h * 2} ${x2} ${y}`} fill="none" stroke={ERR} strokeWidth={6} strokeDasharray="12 9" opacity={o} />
    </svg>
  );
};
const TrapCard: React.FC<{ a: number; b?: number; color?: string; children: React.ReactNode }> = ({ a, b, color = ERR, children }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, height: 660, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${color}`, background: 'rgba(255,255,255,0.7)' }} />
    {children}
  </Vis>
);
const LX = 150;
const lad = (cols: number[], at0: (k: number) => number): Pair[] => cols.map((k) => ({ col: k, a: SMALL[k % 10], b: BIG[k % 10], at: at0(k), small: k < 8 || cols.length < 10 }));
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const e = (i: number) => ls(scene, i);
  const bC = Array.from({ length: 9 }, (_, k) => k);
  const ladC: Pair[] = [
    ...lad(bC, (k) => w(4, 'c') + 3 * k).map((q, k) => ({ ...q, flashAt: e(5) + 4 * k })),
    { col: 9, a: 15, b: 16, at: w(4, 'fifteen'), cross: w(4, 'fifteen times sixteen', 2) },
  ];
  const ladE: Pair[] = lad([...bC, 9], (k) => w(6, 'e') + 3 * k);
  const lx = (col: number) => 150 + col * 105;
  const stopX = lx(9) + 72;
  const cs = [0, 1, 2, 3, 4];
  const tw = [w(1, 'b'), w(1, 'b'), w(1, 'b'), w(1, 'b'), w(1, 'b')].map((t, k) => t + 8 * k);
  const bx = (k: number) => 480 + 280 * k;
  const zero = w(1, 'zero');
  const x0 = (k: number) => bx(k) - (k * 64 + Math.max(0, k - 1) * 6) / 2;
  return (
    <Bg>
      {/* A */}
      <TrapCard a={w(0, 'choice')} b={e(1)}>
        <ChoiceChip x={LX} y={200} letter="A" value={144} start={w(0, 'a')} />
        <Tag x={LX} y={380} start={w(0, 'using')} color={ERR} size={54}>used 12 as the count</Tag>
        <Parts x={LX} y={510} size={96} parts={[['12', w(0, 'twelve times twelve')], ['\\times 12', w(0, 'twelve times twelve', 2)], ['= 144', w(0, 'twelve times twelve', 2) + 10]]} />
        <MarkIcon ok={false} size={72} x={1000} y={530} start={w(0, 'twelve times twelve', 2) + 14} />
      </TrapCard>
      {/* B */}
      <TrapCard a={e(1)} b={e(4)}>
        <ChoiceChip x={LX} y={190} letter="B" value={192} start={w(1, 'b')} />
        {cs.map((k) => (
          <div key={k}>
            <Say x={bx(k)} y={285} center start={tw[k]} size={56}>{k}</Say>
            {k === 0 && <Tile x={bx(0) - 32} y={365} p={2} start={tw[0]} size={64} dashed />}
            {Array.from({ length: k }, (_, j) => (
              <Tile key={j} x={x0(k) + j * 70} y={365} p={2} start={tw[k] + 3 * j} size={64} />
            ))}
          </div>
        ))}
        <Vis a={zero}>
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            <path d="M435 347 L525 447 M525 347 L435 447" stroke={ERR} strokeWidth={10} strokeLinecap="round" opacity={ease(f, zero, 10)} />
          </svg>
        </Vis>
        <Tag x={LX} y={470} start={zero} end={w(2, 'four')} color={ERR} size={48}>forgot zero twos</Tag>
        <Tag x={LX} y={470} start={w(2, 'four')} color={ERR} size={48}>4 options, not 5</Tag>
        <Parts x={LX} y={565} size={64} parts={[['4', w(2, 'four times')], ['\\times 2', w(2, 'times two', 1)], ['\\times 2', w(2, 'times two', 1, 1)], ['= 16 \\text{ factors}', w(2, 'sixteen')]]} />
        <Parts x={1000} y={470} size={72} parts={[['12', w(3, 'twelve')], ['\\times 16', w(3, 'sixteen')], ['= 192', w(3, 'one hundred ninety two')]]} />
        <Tile x={1000} y={580} p={3} start={w(3, 'fifteen')} size={72} />
        <Tile x={1090} y={580} p={5} start={w(3, 'fifteen')} size={72} />
        <Eq x={1190} y={578} start={w(3, 'fifteen')} tex={'= 15'} size={64} />
        <Tag x={1000} y={700} start={w(3, 'use')} color={VIO} size={48}>no twos, still a factor</Tag>
      </TrapCard>
      {/* C */}
      <TrapCard a={e(4)} b={e(6)}>
        <ChoiceChip x={LX} y={190} letter="C" value={216} start={w(4, 'c')} />
        <Ladder pairs={ladC} x0={150} y0={400} dx={105} dy={130} r={44} rs={22} />
        <Tag x={1190} y={375} start={w(4, 'fifteen times sixteen', 2)} color={ERR} size={48}>missed</Tag>
        <Parts x={LX} y={585} size={70} parts={[['9 \\text{ pairs}', w(5, 'nine')], ['\\to 18 \\text{ factors}', w(5, 'eighteen')]]} />
        <Parts x={LX} y={690} size={70} parts={[['12', w(5, 'twelve times')], ['\\times 18', w(5, 'eighteen', 0, 1)], ['= 216', w(5, 'two hundred sixteen')]]} />
        <MarkIcon ok={false} size={64} x={760} y={700} start={w(5, 'two hundred sixteen') + 8} />
      </TrapCard>
      {/* E */}
      <TrapCard a={e(6)}>
        <ChoiceChip x={LX} y={190} letter="E" value={288} start={w(6, 'e')} />
        <Ladder pairs={ladE} x0={150} y0={400} dx={105} dy={130} r={44} rs={22} />
        <Vis a={w(6, 'up')} b={w(7, 'sixteen') - 8}>
          <div style={{ position: 'absolute', left: stopX, top: 345, width: 14, height: 110, borderRadius: 7, background: ERR, opacity: 0.5 }} />
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: ease(f, w(6, 'to'), 8) }}>
            <path d={`M${stopX - 14} 345 L${stopX + 28} 455 M${stopX + 28} 345 L${stopX - 14} 455`} stroke={ERR} strokeWidth={8} strokeLinecap="round" />
          </svg>
        </Vis>
        <Vis a={w(6, 'twenty')}>
          <div style={{ position: 'absolute', left: lx(11) + 69, top: 345, width: 14, height: 110, borderRadius: 7, background: VIO }} />
          <Tag x={lx(11) + 76} y={270} center start={w(6, 'twenty')} size={52}>20</Tag>
        </Vis>
        <NewCircle x={lx(10)} y={400} v={16} start={w(7, 'sixteen')} />
        <NewCircle x={lx(11)} y={400} v={20} start={w(7, 'twenty')} />
        <Arc x1={lx(10)} x2={lx(9)} y={356} start={w(7, 'fifteen')} h={50} />
        <Arc x1={lx(11)} x2={lx(8)} y={356} start={w(7, 'twelve')} h={70} />
        <Tag x={LX} y={610} start={w(7, 'already')} end={e(8)} color={ERR} size={48}>already counted</Tag>
        <Parts x={LX} y={600} size={64} parts={[['10', w(8, 'ten')], ['+ 2', w(8, 'two')], ['= 12 \\text{ pairs}', w(8, 'twelve pairs')]]} />
        <Parts x={740} y={600} size={64} parts={[['\\to 24 \\text{ factors}', w(8, 'twenty four')]]} />
        <Parts x={LX} y={700} size={70} parts={[['12', w(8, 'twelve times')], ['\\times 24', w(8, 'twenty four', 0, 1)], ['= 288', w(8, 'two hundred eighty')]]} />
        <MarkIcon ok={false} size={64} x={760} y={710} start={w(8, 'two hundred eighty') + 8} />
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

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  return (
    <Bg>
      <Card x={120} y={200} w={1680} start={0} style={{ fontSize: 62, fontWeight: 600, lineHeight: 1.3, padding: '28px 40px' }}>
        Exactly one positive integer equals <Mark on={w(0, 'ten')}>10</Mark> times its number of factors. Which one?
      </Card>
      <ChoiceRow x={470} y={540} items={VCH} letters={false} size={64} start={(i) => [w(1, 'one hundred twenty'), w(1, 'one hundred sixty'), w(1, 'one hundred eighty'), w(1, 'two hundred'), w(1, 'two hundred forty')][i]} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const p = ease(f, ls(scene, 1), 24);
  const rows: TRow[] = [
    { c: 120, need: 12, needAt: w(0, 'twelve'), has: 16, hasAt: w(1, 'sixteen') },
    { c: 160, need: 16, needAt: w(0, 'sixteen'), has: 12, hasAt: w(2, 'twelve') },
    { c: 180, need: 18, needAt: w(0, 'eighteen'), has: 18, hasAt: w(5, 'eighteen'), ok: true, okGlowAt: w(5, 'eighteen') },
    { c: 200, need: 20, needAt: w(0, 'twenty'), has: 12, hasAt: w(3, 'twelve') },
    { c: 240, need: 24, needAt: w(0, 'twenty four'), has: 20, hasAt: w(4, 'twenty') },
  ];
  const Y = (i: number) => 300 + i * 110;
  const tiles = (ps: number[], x: number, y: number, ts: number[]) => <TileRow x={x} y={y + 6} ps={ps} size={64} gap={10} at={(k) => ts[k]} />;
  const run = (t: number, n: number, step = 5) => Array.from({ length: n }, (_, k) => t + step * k);
  return (
    <Bg>
      <TargetTable rows={rows} hdr="÷ 10" p={p} showAt={w(0, 'targets')} hdrSwapAt={ls(scene, 1)} />
      {/* 120 */}
      <Say x={120} y={Y(0)} start={w(1, 'one')} size={64} weight={900}>120</Say>
      {tiles([2, 2, 2, 3, 5], 280, Y(0), [...run(w(1, 'three twos'), 3), w(1, 'a three', 1), w(1, 'a five', 1)])}
      <Parts x={680} y={Y(0)} size={56} parts={[['4', w(1, 'four times')], ['\\times 2', w(1, 'times two', 1)], ['\\times 2', w(1, 'times two', 1, 1)], ['= 16', w(1, 'sixteen')]]} />
      <Verdict x={1130} y={Y(0) + 8} start={w(1, 'not')} text="not 12" />
      {/* 160 */}
      <Say x={120} y={Y(1)} start={w(2, 'one')} size={64} weight={900}>160</Say>
      {tiles([2, 2, 2, 2, 2, 5], 280, Y(1), [...run(w(2, 'five twos'), 5), w(2, 'a five', 1)])}
      <Parts x={754} y={Y(1)} size={56} parts={[['6', w(2, 'six times')], ['\\times 2', w(2, 'times two', 1)], ['= 12', w(2, 'twelve')]]} />
      <Verdict x={1090} y={Y(1) + 8} start={w(2, 'not')} text="not 16" />
      {/* 200 */}
      <Say x={120} y={Y(2)} start={w(3, 'two hundred')} size={64} weight={900}>200</Say>
      {tiles([2, 2, 2, 5, 5], 280, Y(2), [...run(w(3, 'three twos'), 3), ...run(w(3, 'two fives'), 2)])}
      <Parts x={680} y={Y(2)} size={56} parts={[['4', w(3, 'four times')], ['\\times 3', w(3, 'times three', 1)], ['= 12', w(3, 'twelve')]]} />
      <Verdict x={1030} y={Y(2) + 8} start={w(3, 'not')} text="not 20" />
      {/* 240 */}
      <Say x={120} y={Y(3)} start={w(4, 'two hundred forty')} size={64} weight={900}>240</Say>
      <Parts x={300} y={Y(3)} size={56} parts={[['\\to 20 \\text{ factors}', w(4, 'twenty')]]} />
      <Verdict x={730} y={Y(3) + 8} start={w(4, 'not')} text="not 24" />
      {/* 180 */}
      <Say x={120} y={Y(4)} start={w(4, 'one hundred eighty')} size={64} weight={900}>180</Say>
      {tiles([2, 2, 3, 3, 5], 280, Y(4), [...run(w(4, 'two twos'), 2), ...run(w(4, 'two threes'), 2), w(4, 'a five', 1)])}
      <Parts x={680} y={Y(4)} size={56} parts={[['3', w(5, 'three times')], ['\\times 3', w(5, 'times three', 1)], ['\\times 2', w(5, 'times two', 1)], ['= 18', w(5, 'eighteen')]]} />
      <Verdict x={1130} y={Y(4) + 8} start={w(5, 'target')} text="hits 18" ok />
      <Confetti x={1630} y={620} start={w(5, 'one hundred eighty')} seed={11} />
      <Badge x={1630} y={620} start={w(5, 'one hundred eighty')} text="180" />
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  return (
    <Bg>
      <Eq x={960} y={230} center start={4} tex={'{\\color{#7b61ff}n \\div 12} = \\text{number of factors}'} size={88} />
      <Tag x={485} y={380} center start={w(0, 'target')} size={52}>target</Tag>
      <Card x={260} y={500} w={1400} start={w(1, 'add')} color={VIO} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.3, textAlign: 'center', textWrap: 'balance', padding: '22px 30px' }}>
        add <b style={{ color: VIO }}>1</b> to how many times each prime appears, then multiply
      </Card>
      {[2, 3, 5].map((p, k) => <Tile key={p} x={825 + k * 110} y={720} p={p} start={w(1, 'prime') + 8 * k} size={90} />)}
      <SignOff start={w(2, 'keep')} text="Keep exploring!" />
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
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: a big n over a ladder of blank "?" pairs ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[<span key="a">Find the</span>, <span key="b" style={{ color: ERR }}>Match</span>]}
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
      <text x={340} y={565} textAnchor="middle" fontSize={44} fontWeight={800} fill="#fff">n = 12 × how many?</text>
    </svg>
  </ThumbFrame>
);
