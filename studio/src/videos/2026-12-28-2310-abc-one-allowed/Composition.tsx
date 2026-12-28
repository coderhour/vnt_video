import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';
import {
  ACC, Arrow, Badge, BX, Box, Capsule, Card, CaseCard, ChoiceRow, Chime, Dot, ERR, FigP, Fx, MarkIcon, MiniBoxes, OK, P4, PC, PRIMES, PX, Rw, SLUG, ShapeCard, ShapeRow, Stg, Strike, Tag,
  TICK, CHIME, Vis, W, X,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const NOW = [-99, -99, -99, -99, -99];
const INF = 1e9;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase, `off` = frames, `nth` = which occurrence. A phrase that isn't there throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const P = (s: Scene) => (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(s, i, phrase, skip, off, nth);

const rc = (p: number) => `\\textcolor{${PC[p]}}{${p}}`;

// ---------- the question card ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; m?: { a?: number; b?: number; c?: number } }> = ({ x = 120, y = 130, w = 1680, size = 46, m = {} }) => (
  <Card x={x} y={y} w={w} start={-99} style={{ padding: '22px 36px' }}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      In how many ways can <Mark on={m.a ?? INF}>2310 be written as a product a · b · c</Mark> of <Mark on={m.b ?? INF}>positive integers</Mark> with <Mark on={m.c ?? INF}>a &lt; b &lt; c</Mark>?
    </div>
  </Card>
);
const VCard: React.FC<{ x?: number; w?: number; y?: number; start: number; size?: number }> = ({ x = 120, w = 1680, y = 520, start, size = 48 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: '22px 36px' }}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>In how many ways can 210 be written as a product a · b · c of positive integers with a &lt; b &lt; c?</div>
  </Card>
);

const CASE_W = { tex: '1 \\times {?} \\times {?}', tex0: '{?} \\times {?} \\times {?}' };

/** Equation made of parts that each appear when spoken (left-middle at x, y). */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; c?: boolean; end?: number }> = ({ x, y, parts, size = 56, color, c, end }) => (
  <Rw x={x} y={y} c={c} gap={14}>
    {parts.map(([t, s], i) => (
      <X key={i} tex={t} size={size} start={s} end={end} color={color} />
    ))}
  </Rw>
);

/** Number tiles in a row: `2 × 3 × 385`. */
const Tile: React.FC<{ n: string; size?: number; o?: number; color?: string }> = ({ n, size = 56, o = 1, color = ACC }) => (
  <span style={{ display: 'inline-block', background: '#fff', border: `5px solid ${color}`, borderRadius: 18, padding: '2px 22px', fontSize: Math.max(48, size), fontWeight: 900, opacity: o, minWidth: 40, textAlign: 'center' }}>{n}</span>
);
const TileRow: React.FC<{ nums: string[]; x: number; y: number; start: number; size?: number; times?: boolean; color?: string; o?: number; end?: number }> = ({ nums, x, y, start, size = 48, times, color, o = 1, end }) => (
  <Rw x={x} y={y} gap={14} style={{ opacity: o }}>
    {nums.map((n, i) => (
      <Fx key={i} start={start} end={end} style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
        {times && i > 0 && <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>×</span>}
        <Tile n={n} size={size} color={color} />
      </Fx>
    ))}
  </Rw>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = P(scene);
  return (
    <Bg>
      <QCard />
      <ChoiceRow x={190} y={320} size={46} starts={NOW} />
      <CaseCard x={120} y={500} title="with a 1" tex={CASE_W.tex} pulse={w(0, 'with a one', 0, -8)} />
      <CaseCard x={1000} y={500} title="without a 1" tex={CASE_W.tex0} pulse={w(0, 'without', 0, -8)} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = P(scene);
  return (
    <Bg>
      <QCard m={{ a: w(1, 'two thousand'), b: w(1, 'positive'), c: w(2, 'a is less') }} />
      <ChoiceRow x={190} y={320} size={46} starts={NOW} pulse={[w(3, 'forty'), w(3, 'forty', 0, 0, 1), w(3, 'eighty'), w(3, 'one hundred'), w(3, 'two hundred')]} />
      <CaseCard x={120} y={500} title="with a 1" tex={CASE_W.tex} />
      <CaseCard x={1000} y={500} title="without a 1" tex={CASE_W.tex0} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = P(scene);
  const ord = [[0, 1, 2], [2, 0, 1], [1, 2, 0]];
  const nums = ['2', '3', '385'];
  const slotX = [580, 780, 1010];
  const s1 = ease(f, w(2, 'shuffling'), 18);
  const s2 = ease(f, w(2, 'numbers'), 18);
  const s3 = ease(f, w(2, 'count'), 18);
  const posOf = (i: number) => {
    const a = slotX[ord[0].indexOf(i)];
    const b = slotX[ord[1].indexOf(i)];
    const c = slotX[ord[2].indexOf(i)];
    return lerp(lerp(lerp(a, b, s1), c, s2), a, s3);
  };
  const t0 = w(0, 'positive');
  const slots = [{ x: 420, w: 140, l: 'a', at: w(1, 'three') }, { x: 700, w: 230, l: 'b', at: w(1, 'lined') }, { x: 1080, w: 340, l: 'c', at: w(1, 'smallest') }];
  return (
    <Bg>
      <QCard size={44} />
      <ChoiceRow x={190} y={320} size={46} starts={NOW} />
      <Vis b={scene.lines[1].from}>
        <Rw x={300} y={560} gap={20}>
          {range(7).map((k) => (
            <Fx key={k} start={t0 + k * 5}>
              <Tile n={String(k + 1)} size={56} color={k === 0 && f >= w(0, 'start at one', 2) ? OK : '#b9c0cf'} />
            </Fx>
          ))}
          <Fx start={t0 + 40} style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>…</Fx>
        </Rw>
        <Tag x={450} y={640} c start={w(0, 'allowed')} color={OK} size={48}>1 is allowed</Tag>
      </Vis>
      <Vis a={scene.lines[1].from} b={scene.lines[2].from}>
        {slots.map((s, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: s.x - s.w / 2, top: 510, width: s.w, height: 100, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${ACC}`, background: 'rgba(123,97,255,0.08)', opacity: ease(f, s.at, 10), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Tex tex={s.l} size={64} />
            </div>
            {i < 2 && <div style={{ position: 'absolute', left: s.x + s.w / 2, width: 95, textAlign: 'center', top: 510, fontSize: 72, fontWeight: 900, color: C.muted, opacity: ease(f, slots[i + 1].at, 10) }}>&lt;</div>}
          </div>
        ))}
        <Tag x={760} y={650} c start={w(1, 'smallest')} color={ACC} size={48}>smallest → biggest</Tag>
      </Vis>
      <Vis a={scene.lines[2].from}>
        <div style={{ position: 'absolute', left: 430, top: 470, width: 760, height: 190, borderRadius: 36, border: `6px solid ${OK}`, background: 'rgba(33,196,93,0.08)' }} />
        {nums.map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: posOf(i) - 80, top: 535, width: 160, textAlign: 'center' }}>
            <Tile n={n} size={56} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 640, width: 80, textAlign: 'center', top: 530, fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, w(2, 'count') + 20, 8) }}>&lt;</div>
        <div style={{ position: 'absolute', left: 839, width: 80, textAlign: 'center', top: 530, fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, w(2, 'count') + 20, 8) }}>&lt;</div>
        <Tag x={810} y={690} c start={w(2, 'sets')} color={OK} size={48}>1 set = 1 way</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={80} w={1240} y={150} size={44} />
    <ChoiceRow x={110} y={470} size={46} starts={NOW} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1-primes ----------
const Node: React.FC<{ x: number; y: number; t: string; start: number; end?: number; size?: number }> = ({ x, y, t, start, end, size = 56 }) => (
  <Rw x={x} y={y} c>
    <Fx start={start} end={end} style={{ background: '#fff', borderRadius: 20, padding: '2px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{t}</Fx>
  </Rw>
);
const TLine: React.FC<{ a: [number, number]; b: [number, number]; start: number }> = ({ a, b, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <Stg>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#b9c0cf" strokeWidth={5} strokeLinecap="round" opacity={o} />
    </Stg>
  );
};
const TREE: Record<number, [number, number]> = { 2: [560, 560], 5: [840, 560], 3: [1060, 560], 7: [1250, 720], 11: [1510, 720] };
const Sol1Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = P(scene);
  const t0 = w(3, 'so');
  const fly = ease(f, t0, 26);
  const arrived = f >= t0 + 26;
  const when: Record<number, number> = { 2: w(1, 'two times five'), 5: w(1, 'two times five', 2), 3: w(2, 'three times'), 7: w(2, 'seven times'), 11: w(2, 'seven times', 2) };
  const hundred = w(1, 'two hundred');
  const tenAt = w(1, 'by ten', 1);
  const seven = w(2, 'seventy', 0);
  return (
    <Bg>
      <Vis b={t0}>
        <Node x={960} y={230} t="2310" start={w(0, 'two thousand')} size={64} />
        <Tag x={1100} y={190} start={w(0, 'building')} end={w(1, 'it')} color={C.primary} size={48}>primes = building blocks</Tag>
        <Tag x={1100} y={190} start={w(1, 'ends')} end={t0} color={C.amber} size={48}>ends in 0 → ÷ 10</Tag>
        <TLine a={[930, 270]} b={[700, 350]} start={tenAt} />
        <TLine a={[990, 270]} b={[1220, 350]} start={hundred} />
        <Node x={700} y={390} t="10" start={tenAt} />
        <Node x={1220} y={390} t="231" start={hundred + 8} />
        <TLine a={[670, 430]} b={[570, 520]} start={when[2]} />
        <TLine a={[730, 430]} b={[830, 520]} start={when[5]} />
        <TLine a={[1190, 430]} b={[1075, 520]} start={when[3]} />
        <TLine a={[1250, 430]} b={[1370, 520]} start={seven} />
        <Node x={1390} y={560} t="77" start={seven} />
        <TLine a={[1360, 600]} b={[1270, 690]} start={when[7]} />
        <TLine a={[1420, 600]} b={[1500, 690]} start={when[11]} />
      </Vis>
      {!arrived &&
        PRIMES.map((p) => {
          const [tx, ty] = TREE[p];
          return <Dot key={p} x={lerp(tx, PX[p], fly)} y={lerp(ty, 300, fly)} p={p} o={ease(f, when[p], 10)} />;
        })}
      <FigP start={t0 + 22} />
      <Tag x={1260} y={368} start={w(3, 'five different')} color={ACC} size={48}>5 different primes</Tag>
    </Bg>
  );
};

// ---------- sol1-groups ----------
const CAP = [
  { x: 560, w: 190 },
  { x: 900, w: 190 },
  { x: 1300, w: 400 },
];
const GTARGET: Record<number, [number, number]> = { 2: [560, 560], 3: [900, 560], 5: [1180, 560], 7: [1300, 560], 11: [1420, 560] };
const Sol1Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = P(scene);
  const cut = w(3, 'exactly one', 0, -8);
  const go: Record<number, number> = {
    2: w(1, 'two times three', 0, -6), 3: w(1, 'two times three', 2, -6),
    5: w(1, 'five seven and eleven', 0, -6), 7: w(1, 'five seven and eleven', 1, -6), 11: w(1, 'five seven and eleven', 3, -6),
  };
  const liftA = w(2, 'no primes');
  const liftB = w(2, 'since');
  const lift = ease(f, liftA, 10) * (1 - ease(f, liftB, 10));
  const pos: Record<number, [number, number]> = {};
  for (const p of PRIMES) {
    const k = ease(f, go[p], 18);
    pos[p] = [lerp(PX[p], GTARGET[p][0], k), lerp(300, GTARGET[p][1], k)];
  }
  pos[2] = [pos[2][0], pos[2][1] - lift * 130];
  const arrowAt = w(0, 'each prime', 1);
  return (
    <Bg>
      <Vis b={cut}>
        <FigP pos={pos} xo={1 - ease(f, go[2] - 4, 10)} />
        {CAP.map((c, i) => (
          <Capsule key={i} x={c.x} y={560} w={c.w} h={110} o={ease(f, w(0, 'exactly', 0, i * 5), 12)} color={i === 0 && lift > 0.5 ? OK : 'rgba(51,51,51,0.4)'} dashed={i === 0 && lift > 0.5} />
        ))}
        <Tag x={930} y={414} c start={w(0, 'three factors', 1)} end={w(1, 'take')} color={ACC} size={48}>3 factors</Tag>
        {PRIMES.map((p) => (
          <Fx key={p} start={arrowAt} end={go[p] - 6} style={{ position: 'absolute', left: PX[p] - 20, top: 345 }}>
            <svg width={40} height={64} viewBox="0 0 40 64"><path d="M20 4 L20 52 M6 38 L20 54 L34 38" stroke="#9aa3b5" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Fx>
        ))}
        <Rw x={560} y={690} c><W size={64} color={PC[2]} start={w(1, 'two times three', 0)} end={liftA}>2</W></Rw>
        <Rw x={560} y={690} c><W size={64} color={PC[2]} start={liftB + 6}>2</W></Rw>
        <Rw x={900} y={690} c><W size={64} color={PC[3]} start={w(1, 'two times three', 2)}>3</W></Rw>
        <Rw x={1300} y={690} c><X tex="5 \times 7 \times 11 = 385" size={56} start={w(1, 'three hundred')} /></Rw>
        <Tag x={1300} y={420} c start={w(1, 'team')} color={C.primary} size={48}>team up</Tag>
        <Vis a={liftA + 6} b={liftB}>
          <Rw x={560} y={690} c><Tex tex="= 1" size={64} color={OK} /></Rw>
          <Tag x={560} y={770} c start={w(2, 'only once')} color={OK} size={48}>OK, once</Tag>
        </Vis>
      </Vis>
      <CaseCard x={120} y={400} title="exactly one 1" tex={CASE_W.tex} start={w(3, 'exactly one')} />
      <CaseCard x={1000} y={400} title="no 1" tex={CASE_W.tex0} start={w(3, 'no factor')} />
    </Bg>
  );
};

// ---------- sol1-with-one (Figure G) ----------
const PILL = '#8a93a6';
const GY = 560;
const GL = { x: 620, w: 440 };
const GR = { x: 1300, w: 440 };
const slotL = (k: number) => GL.x - 160 + k * 80;
const GFig: React.FC<{ o?: number; leftOn?: boolean }> = ({ o = 1 }) => (
  <>
    <Capsule x={200} y={GY} w={160} h={160} o={o} />
    <Dot x={200} y={GY} p={1} grey o={o} />
    <Capsule x={GL.x} y={GY} w={GL.w} h={160} o={o} />
    <Capsule x={GR.x} y={GY} w={GR.w} h={160} o={o} />
  </>
);
/** Two little arrows under a dot (to the left group, to the right group). */
const DArrow: React.FC<{ x: number; start: number; end?: number }> = ({ x, start, end }) => (
  <Fx start={start} end={end} style={{ position: 'absolute', left: 0, top: 0 }}>
    <Stg>
      {[-1, 1].map((d) => (
        <g key={d} stroke="#9aa3b5" strokeWidth={6} strokeLinecap="round" fill="none">
          <line x1={x} y1={348} x2={x + d * 36} y2={414} />
          <polyline points={`${x + d * 36 - d * 4},${414 - 22} ${x + d * 36},414 ${x + d * 36 - d * 24},${414 - 8}`} />
        </g>
      ))}
    </Stg>
  </Fx>
);
const Sol1WithOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = P(scene);
  const move2 = w(1, 'prime two', 0, -4);
  const allIn = w(3, 'all four', 0, -4);
  const pos: Record<number, [number, number]> = {};
  pos[2] = [lerp(PX[2], slotL(0), ease(f, move2, 20)), lerp(300, GY, ease(f, move2, 20))];
  [3, 5, 7, 11].forEach((p, i) => {
    const k = ease(f, allIn + i * 6, 20);
    pos[p] = [lerp(PX[p], slotL(i + 1), k), lerp(300, GY, k)];
  });
  const twoAt = [0, 1, 2, 3].map((k) => w(2, 'two', 0, 0, k + 1));
  const second = w(3, 'a second one', 2);
  return (
    <Bg>
      <FigP pos={pos} xo={1 - ease(f, move2 - 4, 10)} />
      <GFig o={ease(f, w(0, 'start'), 12)} />
      <Rw x={200} y={420} c><X tex="a = 1" size={56} start={w(0, 'a one', 1)} /></Rw>
      <Rw x={GL.x} y={452} c><W size={48} color={C.muted} start={w(1, 'prime two')} >2's group</W></Rw>
      <Rw x={GR.x} y={452} c><W size={48} color={C.muted} start={w(1, 'other group', 0, 0, 0)} end={second}>other group</W></Rw>
      <Tag x={GR.x} y={390} c start={second} color={ERR} size={48}>second 1</Tag>
      {[3, 5, 7, 11].map((p) => (
        <DArrow key={p} x={PX[p]} start={w(1, 'each of')} end={twoAt[0] - 4} />
      ))}
      {[3, 5, 7, 11].map((p, i) => (
        <Badge key={p} x={PX[p]} y={386} start={twoAt[i]} end={allIn} color={PILL}>2</Badge>
      ))}
      <Tag x={1240} y={345} start={w(2, 'two choices')} end={allIn} color={PILL} size={48}>2 choices each</Tag>
      <Vis a={second} >
        <Rw x={GR.x} y={GY} c><Tex tex="1" size={72} color={ERR} /></Rw>
      </Vis>
      <Eq x={120} y={700} parts={[['b \\times c = 2310', w(0, 'split up')]]} end={INF} />
      <Tag x={120} y={760} start={w(0, 'smaller')} end={move2} color={ACC} size={48}>smaller = b, bigger = c</Tag>
      <Eq x={800} y={700} parts={[['2 \\times 2 \\times 2 \\times 2', twoAt[0]], ['= 16', w(2, 'sixteen')]]} />
      <Eq x={800} y={795} parts={[['16 - 1', w(3, 'sixteen')], ['= 15', w(3, 'fifteen')]]} />
      <CaseCard x={1000} y={130} title="with a 1" tex={CASE_W.tex} val="15" start={w(3, 'fifteen')} w={800} />
    </Bg>
  );
};

// ---------- sol1-shapes ----------
const Sol1Shapes: SceneComponent = ({ scene }) => {
  const w = P(scene);
  return (
    <Bg>
      <Tag x={960} y={178} c start={w(0, 'without')} color={ACC} size={48}>without a 1 · 5 primes · 3 groups · ≥ 1 each</Tag>
      <ShapeCard x={140} y={270} w={760} h={250} groups={[3, 1, 1]} title="3 + 1 + 1" start={w(1, 'three one one')} />
      <ShapeCard x={1020} y={270} w={760} h={250} groups={[2, 2, 1]} title="2 + 2 + 1" start={w(1, 'two two one')} />
      <ShapeCard x={140} y={570} w={760} h={250} groups={[4, 1, 0]} title="4 + 1 + ?" tleft start={w(2, 'four')} strike={w(2, 'too few')} sub={<div style={{ position: 'absolute', right: 26, top: 10, fontSize: 48, fontWeight: 800, color: ERR }}>too few left</div>} />
      <ShapeCard x={1020} y={570} w={760} h={250} groups={[5, 0, 0]} title="5 + ? + ?" start={w(2, 'or five')} strike={w(2, 'too few', 0, 6)} />
    </Bg>
  );
};

// ---------- sol1-count ----------
const colX = (k: number) => 270 + k * 72;
const rowY = (k: number) => 520 + k * 72;
const TX = (a: number[]) => a.map(rc).join('{\\cdot}');
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = P(scene);
  const fin = w(5, 'ten plus');
  const cells: { r: number; c: number }[] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) cells.push({ r, c });
  const mirror = ease(f, w(1, 'divide'), 14);
  const ring = (i: number) => {
    const a = w(2, 'the loner', 0, i * 9);
    return f >= a && f < a + 24;
  };
  const gridAt = w(1, 'pick');
  const pairs: [number[], number[]][] = [[[3, 5], [7, 11]], [[3, 7], [5, 11]], [[3, 11], [5, 7]]];
  const pairAt = [w(3, 'three choices', 0, -40), w(3, 'three choices', 0, -22), w(3, 'three choices', 0, -4)];
  const forty = w(6, 'forty');
  return (
    <Bg>
      <Vis b={fin}>
        {/* left: 3 + 1 + 1 */}
        <Rw x={500} y={175} c><W size={58} start={w(0, 'shape')} color={ACC}>3 + 1 + 1</W></Rw>
        <div style={{ opacity: ease(f, w(0, 'shape'), 12) }}>
          <ShapeRow cx={500} y={290} groups={[3, 1, 1]} glow={f >= w(0, 'two primes') ? [1, 2] : []} />
        </div>
        <Tag x={388} y={338} c start={w(0, 'other three')} end={gridAt} color={C.muted} size={48}>team</Tag>
        <Tag x={640} y={338} c start={w(0, 'two primes')} end={gridAt} color={ACC} size={48}>loners</Tag>
        <Vis a={gridAt}>
          <Rw x={60} y={390}><W size={48} color={C.muted}>1st loner ↓</W></Rw>
          <Rw x={470} y={390}><W size={48} color={C.muted}>2nd loner →</W></Rw>
          {PRIMES.map((p, k) => (
            <div key={p}>
              <Dot x={colX(k)} y={450} p={p} size={68} />
              <Dot x={170} y={rowY(k)} p={p} size={68} />
            </div>
          ))}
          {cells.map(({ r, c }) => {
            const diag = r === c;
            const low = r > c;
            const idx = r * 5 + c;
            const a = ease(f, w(1, 'five times', 0, Math.round(idx * 0.9)), 8);
            return (
              <div key={idx} style={{ position: 'absolute', left: colX(c) - 30, top: rowY(r) - 30, width: 60, height: 60, borderRadius: 12, boxSizing: 'border-box', background: diag ? '#eceff5' : low ? `rgba(123,97,255,${0.55 - 0.43 * mirror})` : 'rgba(123,97,255,0.55)', border: diag ? '3px dashed #c4cad6' : 'none', opacity: diag ? 1 : a }} />
            );
          })}
        </Vis>
        <Eq x={680} y={540} parts={[['5 \\times 4', w(1, 'five times')], ['= 20', w(1, 'twenty')]]} />
        <Eq x={680} y={640} parts={[['20 \\div 2', w(1, 'divide')], ['= 10', w(1, 'ten ways')]]} />
        <Badge x={830} y={750} start={w(1, 'ten ways')} color={C.primary}>10 ways</Badge>

        {/* right: 2 + 2 + 1 */}
        <Rw x={1430} y={175} c><W size={58} start={w(2, 'shape')} color={ACC}>2 + 2 + 1</W></Rw>
        <div style={{ opacity: ease(f, w(2, 'shape'), 12) }}>
          <ShapeRow cx={1430} y={290} groups={[2, 2, 1]} glow={[2]} />
        </div>
        <Vis a={w(2, 'first pick')}>
          {PRIMES.map((p, i) => (
            <Dot key={p} x={1170 + i * 100} y={410} p={p} size={76} ring={ring(i)} />
          ))}
        </Vis>
        <Tag x={1430} y={452} c start={w(2, 'five choices')} end={w(3, 'four primes')} color={C.primary} size={48}>5 choices</Tag>
        <Vis a={w(3, 'four primes')}>
          <Rw x={1170} y={480} c><W size={48} color={ACC}>loner</W></Rw>
          {pairs.map(([a, b], i) => (
            <Rw key={i} x={1130} y={570 + i * 75}><X tex={`${rc(2)} \\mid ${TX(a)} \\mid ${TX(b)}`} size={56} start={pairAt[i]} /></Rw>
          ))}
          <Tag x={1700} y={600} c start={w(3, 'three choices')} color={C.primary} size={48}>3 choices</Tag>
        </Vis>
        <Eq x={1130} y={800} parts={[['5 \\times 3', w(4, 'five times')], ['= 15', w(4, 'fifteen')]]} />
        <Badge x={1730} y={800} start={w(4, 'fifteen ways')} color={C.primary}>15 ways</Badge>
      </Vis>
      <Vis a={fin}>
        <Confetti x={800} y={300} start={lineEnd(scene, 6)} seed={7} />
        <Vis b={w(6, 'now')}>
          <Eq x={160} y={300} size={72} parts={[['10 + 15', w(5, 'ten plus')], ['= 25', w(5, 'twenty five')]]} />
        </Vis>
        <Eq x={160} y={300} size={72} parts={[['25 + 15', w(6, 'fifteen')], ['= 40', forty]]} />
        <CaseCard x={120} y={500} title="with a 1" tex={CASE_W.tex} val="15" start={fin} pulse={w(6, 'with a one', 0, -8)} />
        <CaseCard x={1000} y={500} title="without a 1" tex={CASE_W.tex0} val={f >= w(5, 'twenty five') ? '25' : '?'} start={fin} win={f >= w(5, 'wins')} pulse={w(5, 'without', 0, -8)} />
      </Vis>
      <Answer x={1560} y={300} value="A" start={lineEnd(scene, 6)} chime={CHIME} />
    </Bg>
  );
};

// ---------- sol2 ----------
const BoxLabel: React.FC<{ x: number; t: string; start: number; end?: number; size?: number; color?: string }> = ({ x, t, start, end, size = 48, color = C.muted }) => (
  <Rw x={x} y={522} c><W size={size} color={color} start={start} end={end}>{t}</W></Rw>
);
const SOL2_FINAL: Record<number, [number, number]> = { 2: [BX[0] + 150, 420], 3: [BX[1] + 150, 420], 5: [BX[2] + 150 - 78, 420], 7: [BX[2] + 150, 420], 11: [BX[2] + 150 + 78, 420] };
const ORDERS = [['2', '3', '385'], ['2', '385', '3'], ['3', '2', '385'], ['3', '385', '2'], ['385', '2', '3'], ['385', '3', '2']];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = P(scene);
  const dropAt = w(4, 'in each');
  const drop = (p: number) => ease(f, dropAt + 4 * PRIMES.indexOf(p), 20);
  const sweep0 = w(1, 'each prime');
  const sweep = (i: number) => f >= sweep0 + i * 10 && f < sweep0 + (i + 1) * 10;
  const fade5 = w(5, 'so');
  const only = w(5, 'only one');
  return (
    <Bg>
      {BX.map((x, i) => (
        <Box key={i} x={x} y={260} o={ease(f, w(0, 'three boxes', 0, i * 6), 12)} color={i === 2 && f >= dropAt ? ACC : '#9aa3b5'} />
      ))}
      <BoxLabel x={BX[0] + 150} t="1st" start={w(0, 'the first')} end={dropAt} />
      <BoxLabel x={BX[1] + 150} t="2nd" start={w(0, 'second')} end={dropAt} />
      <BoxLabel x={BX[2] + 150} t="3rd" start={w(0, 'third')} end={dropAt} />
      {PRIMES.map((p, i) => {
        const [fx, fy] = SOL2_FINAL[p];
        const d = drop(p);
        return <Dot key={p} x={lerp(PX[p] - 200 + 40 * i, fx, d)} y={lerp(192, fy, d)} p={p} o={ease(f, w(1, 'each prime', 0, 2 * i), 10)} ring={sweep(i)} />;
      })}
      {/* right panel */}
      <Vis b={fade5}>
        <Tag x={1300} y={140} start={w(1, 'three choices')} end={w(2, 'an')} color={ACC} size={48}>3 choices each</Tag>
        <Eq x={1280} y={270} parts={[['3 \\times 3 \\times 3 \\times 3 \\times 3', w(1, 'five times')]]} />
        <Eq x={1280} y={345} parts={[['= 243', w(1, 'two hundred')]]} />
        <Eq x={1280} y={445} parts={[['243 - 3', w(3, 'throw')], ['= 240', w(3, 'two hundred')]]} />
      </Vis>
      {/* L2: one empty box is fine, two are not */}
      <Vis a={w(2, 'one empty')} b={w(3, 'that happens')}>
        <MiniBoxes x={200} y={570} w={320} assign={[0, 0, 1, 1, 1]} empty={[2]} o={1} />
        <MiniBoxes x={700} y={570} w={320} assign={[0, 0, 0, 0, 0]} empty={[1, 2]} o={1} />
        <Eq x={200} y={706} parts={[['6,\\ 385,\\ 1', w(2, 'one empty')]]} />
        <Eq x={700} y={706} parts={[['2310,\\ 1,\\ 1', w(2, 'two would')]]} />
        <MarkIcon ok size={64} x={545} y={595} start={w(2, 'is fine')} />
        <MarkIcon ok={false} size={64} x={1045} y={595} start={w(2, 'equal')} />
        <Tag x={860} y={758} c start={w(2, 'two equal')} color={ERR} size={48}>two equal 1s</Tag>
      </Vis>
      {/* L3: all five in one box */}
      <Vis a={w(3, 'that happens')} b={w(4, 'in each')}>
        {range(3).map((i) => (
          <MiniBoxes key={i} x={BX[i] - 10} y={590} w={320} assign={[i, i, i, i, i]} empty={[0, 1, 2].filter((b) => b !== i)} o={ease(f, w(3, 'three ways', 0, -30 + i * 14), 10)} />
        ))}
        <Rw x={710} y={740} c><W size={48} color={C.muted} start={w(3, 'same box')}>all 5 primes in one box</W></Rw>
      </Vis>
      {/* L4: 2 | 3 | 385 */}
      <BoxLabel x={BX[0] + 150} t="2" start={dropAt + 20} size={62} color={C.ink} />
      <BoxLabel x={BX[1] + 150} t="3" start={dropAt + 24} size={62} color={C.ink} />
      <BoxLabel x={BX[2] + 150} t="385" start={dropAt + 28} size={62} color={C.ink} />
      <Vis a={w(4, 'two factors')} b={fade5}>
        <div style={{ position: 'absolute', left: 1280, top: 540, width: 580, fontSize: 48, fontWeight: 800, color: ACC, lineHeight: 1.3 }}>never equal: they share no prime</div>
      </Vis>
      {/* L5: six orders */}
      <Vis a={fade5}>
        {ORDERS.map((o, i) => (
          <TileRow key={i} nums={o} x={1300} y={200 + i * 84} start={w(5, 'six orders', 0, -60 + i * 9)} size={48} color={i === 0 && f >= only ? OK : ACC} o={i === 0 ? 1 : 1 - 0.75 * ease(f, only, 10)} />
        ))}
        <Eq x={1300} y={715} parts={[['3 \\times 2 \\times 1', w(5, 'three times')], ['= 6', w(5, 'six orders')]]} />
        <Eq x={1300} y={800} parts={[['240 \\div 6', w(6, 'divided')], ['= 40', w(6, 'forty', 0, 0, 1)]]} color={OK} />
      </Vis>
      <Chime at={lineEnd(scene, 6)} />
      <Tag x={180} y={640} start={w(6, 'again')} end={w(7, 'boxes', 0, -10)} color={OK} size={48}>same as Solution 1</Tag>
      <Vis a={w(7, 'boxes')}>
        <Card x={180} y={640} w={1000} start={w(7, 'boxes')} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', textWrap: 'balance' }}>
          Lots of shapes? <span style={{ color: ACC }}>Boxes count them all at once.</span>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TC: React.FC<{ y: number; start: number; chip: string; val: string; children: React.ReactNode }> = ({ y, start, chip, val, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={y} w={1680} start={start} style={{ height: 112, padding: 0, borderRadius: 26, border: `4px solid ${ERR}55` }}>{null}</Card>
      <div style={{ position: 'absolute', left: 150, top: y + 20, display: 'flex', alignItems: 'center', gap: 12, opacity: ease(f, start, 12), background: 'rgba(239,67,67,0.10)', borderRadius: 20, padding: '2px 22px', fontSize: 52, fontWeight: 900, color: ERR }}>
        <span style={{ color: C.muted, fontSize: 48 }}>{chip}</span>
        {val}
      </div>
      <div style={{ opacity: ease(f, start + 6, 12) }}>{children}</div>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = P(scene);
  const Y = [150, 272, 394, 516, 638];
  return (
    <Bg>
      <TC y={Y[0]} start={w(0, 'choice b')} chip="B" val="41">
        <Eq x={400} y={Y[0] + 56} parts={[['40 + 1', w(0, 'also counted')], ['= 41', w(0, 'one one')]]} />
        <Eq x={800} y={Y[0] + 56} parts={[['1 \\times 1 \\times 2310', w(0, 'one one', 0, -2)]]} />
        <Fx start={w(1, 'but')} style={{ position: 'absolute', left: 1330, top: Y[0] + 20 }}>
          <Strike at={w(1, 'not less')}><Tex tex="1 < 1" size={56} /></Strike>
        </Fx>
        <MarkIcon ok={false} size={64} x={1710} y={Y[0] + 24} start={w(1, 'that way')} />
      </TC>
      <TC y={Y[1]} start={w(2, 'choice c')} chip="C" val="81">
        <Eq x={400} y={Y[1] + 56} parts={[['243 \\div 3', w(2, 'divided')], ['= 81', w(2, 'three boxes')]]} />
        <Rw x={900} y={Y[1] + 56}><W size={48} color={C.muted} start={w(2, 'three boxes')}>3 boxes, not 6 orders</W></Rw>
        <MarkIcon ok={false} size={64} x={1710} y={Y[1] + 24} start={w(2, 'three boxes', 0, 20)} />
      </TC>
      <TC y={Y[2]} start={w(3, 'choice d')} chip="D" val="120">
        <Eq x={400} y={Y[2] + 56} parts={[['240 \\div 2', w(3, 'divided')], ['= 120', w(3, 'by two', 1)]]} />
        <Rw x={1000} y={Y[2] + 56}><W size={48} color={OK} start={w(3, 'not by six')}>6 orders, not 2</W></Rw>
        <MarkIcon ok={false} size={64} x={1710} y={Y[2] + 24} start={w(3, 'by two')} />
      </TC>
      <TC y={Y[3]} start={w(4, 'choice e')} chip="E" val="243">
        <Eq x={400} y={Y[3] + 56} parts={[['243', w(4, 'two hundred')]]} />
        <Rw x={620} y={Y[3] + 56}><W size={48} color={ERR} start={w(4, 'stopped')}>3 repeats + 6 orders still in</W></Rw>
        <MarkIcon ok={false} size={64} x={1710} y={Y[3] + 24} start={w(4, 'filling')} />
      </TC>
      <Card x={120} y={Y[4]} w={1680} start={w(5, 'throw out')} color={OK} style={{ height: 112, padding: '0 40px', display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, justifyContent: 'center' }}>
        1. throw out the repeats · 2. divide by the orders
      </Card>
      <Vis a={w(6, 'with two ones')}>
        {[['1, 1, 2310', 0], ['1, 2310, 1', 1], ['2310, 1, 1', 2]].map(([t, i]) => (
          <Rw key={String(t)} x={140 + Number(i) * 440} y={795}><X tex={String(t).replace(/,/g, ',\\ ')} size={56} start={w(6, 'three orders', 0, -50 + Number(i) * 14)} /></Rw>
        ))}
        <Tag x={1470} y={758} start={w(6, 'three orders')} color={OK} size={48}>3 orders, not 6</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = P(scene);
  return (
    <Bg>
      <FigP y={300} label="210 =" primes={P4} start={w(0, 'two hundred ten')} />
      <VCard start={w(1, 'in how many')} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard x={80} w={1240} y={160} size={48} start={-99} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = P(scene);
  const part2 = w(3, 'two times', 0, -6);
  const hov = (i: number): [number, number] => [PX[P4[i]] - 200 + 40 * i, 192];
  const move2 = part2 + 6;
  const twoAt = [0, 1, 2].map((k) => w(3, 'two', 0, 0, k));
  const pos: Record<number, [number, number]> = { 2: [lerp(PX[2], slotL(0), ease(f, move2, 20)), lerp(300, GY, ease(f, move2, 20))] };
  const thirteen = w(2, 'thirteen');
  return (
    <Bg>
      <Vis b={part2}>
        {BX.map((x, i) => (
          <Box key={i} x={x} y={260} o={ease(f, w(0, 'four primes', 0, i * 6), 12)} />
        ))}
        <BoxLabelV x={BX[0] + 150} t="1st" start={w(0, 'four primes', 0, 4)} />
        <BoxLabelV x={BX[1] + 150} t="2nd" start={w(0, 'four primes', 0, 10)} />
        <BoxLabelV x={BX[2] + 150} t="3rd" start={w(0, 'four primes', 0, 16)} />
        {P4.map((p, i) => (
          <Dot key={p} x={hov(i)[0]} y={hov(i)[1]} p={p} o={ease(f, w(0, 'four primes', 0, 2 * i), 10)} ring={f >= w(0, 'pick') + i * 8 && f < w(0, 'pick') + (i + 1) * 8} />
        ))}
        <Eq x={1280} y={280} parts={[['3 \\times 3 \\times 3 \\times 3', w(0, 'three times')], ['= 81', w(0, 'eighty one')]]} />
        <Eq x={1280} y={390} parts={[['81 - 3', w(1, 'throw')], ['= 78', w(1, 'seventy')]]} />
        <Eq x={1280} y={500} parts={[['78 \\div 6', w(2, 'divide')], ['= 13', thirteen]]} />
        <Vis a={w(1, 'three ways')}>
          {range(3).map((i) => (
            <MiniBoxes key={i} x={BX[i] - 10} y={590} w={320} primes={P4} assign={[i, i, i, i]} empty={[0, 1, 2].filter((b) => b !== i)} o={ease(f, w(1, 'three ways', 0, i * 10), 10)} />
          ))}
          <Rw x={710} y={740} c><W size={48} color={C.muted} start={w(1, 'in one box')}>all 4 primes in one box</W></Rw>
        </Vis>
        <Confetti x={1590} y={700} start={thirteen} seed={11} />
        <Answer x={1590} y={720} value="13" start={thirteen} chime={CHIME} />
      </Vis>
      <Vis a={part2} b={w(4, 'without')}>
        <FigP y={300} label="210 =" primes={P4} pos={pos} xo={1 - ease(f, move2, 10)} />
        <Vis>
          <GFig o={1} />
          {[3, 5, 7].map((p, i) => (
            <Badge key={p} x={PX[p]} y={386} start={twoAt[i]} color={PILL}>2</Badge>
          ))}
          <Eq x={120} y={720} parts={[['2 \\times 2 \\times 2', twoAt[0]], ['= 8', w(3, 'eight')]]} />
          <Eq x={120} y={800} parts={[['8 - 1', w(3, 'minus')], ['= 7', w(3, 'seven')]]} />
        </Vis>
      </Vis>
      <Vis a={w(4, 'without')} b={w(5, 'seven')}>
        <ShapeCard x={120} y={300} w={760} h={250} groups={[2, 1, 1]} title="2 + 1 + 1" start={w(4, 'without')} />
        <Eq x={960} y={425} parts={[['4 \\times 3 \\div 2', w(4, 'four times')], ['= 6', w(4, 'six')]]} />
        <CaseCard x={120} y={620} w={760} title="with a 1" tex={CASE_W.tex} val="7" start={w(4, 'without')} />
      </Vis>
      <Vis a={w(5, 'seven')}>
        <CaseCard x={120} y={300} title="with a 1" tex={CASE_W.tex} val="7" start={w(5, 'seven')} />
        <CaseCard x={1000} y={300} title="without a 1" tex={CASE_W.tex0} val="6" start={w(5, 'seven')} />
        <Eq x={460} y={620} size={72} parts={[['7 + 6', w(5, 'seven')], ['= 13', w(5, 'thirteen')]]} />
        <MarkIcon ok size={80} x={1100} y={582} start={w(5, 'matches')} />
      </Vis>
    </Bg>
  );
};
const BoxLabelV: React.FC<{ x: number; t: string; start: number }> = ({ x, t, start }) => (
  <Rw x={x} y={522} c><W size={48} color={C.muted} start={start}>{t}</W></Rw>
);

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = P(scene);
  const tgt: Record<number, number> = { 2: 560, 3: 900, 5: 1180, 7: 1300, 11: 1420 };
  const flow = ['all primes different', 'pick boxes', 'throw out repeats', 'divide by orders'];
  const fl = [w(1, 'all the primes'), w(1, 'pick boxes'), w(1, 'throw out'), w(1, 'divide')];
  return (
    <Bg>
      <Vis b={scene.lines[1].from}>
        <FigP y={230} />
        {CAP.map((c, i) => (
          <Capsule key={i} x={c.x} y={560} w={c.w} h={110} o={ease(f, w(0, 'each prime'), 12)} />
        ))}
        <Stg>
          {PRIMES.map((p, i) => {
            const o = ease(f, w(0, 'goes into', 0, i * 6), 10);
            return <path key={p} d={`M${PX[p]},${290} L${PX[p] + (tgt[p] - PX[p]) * 0.5 * o},${290 + 220 * o * 0.5} L${PX[p] + (tgt[p] - PX[p]) * o},${290 + 220 * o}`} stroke={PC[p]} strokeWidth={6} fill="none" strokeLinecap="round" opacity={o} />;
          })}
        </Stg>
        <Rw x={960} y={700} c><W size={52} color={ACC} start={w(0, 'exactly')}>each prime → exactly one factor</W></Rw>
      </Vis>
      {flow.map((t, i) => (
        <Card key={i} x={120 + i * 440} y={400} w={360} start={fl[i]} color={i === 3 ? OK : ACC} style={{ height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.2 }}>
          {t}
        </Card>
      ))}
      {[0, 1, 2].map((i) => (
        <Vis key={i} a={fl[i + 1]}><Rw x={120 + i * 440 + 360 + 40} y={495} c><Arrow start={fl[i + 1]} w={70} /></Rw></Vis>
      ))}
      <SignOff start={w(2, 'you have', 0, 4)} text="You have got this!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-primes': Sol1Primes,
  'sol1-groups': Sol1Groups,
  'sol1-with-one': Sol1WithOne,
  'sol1-shapes': Sol1Shapes,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Which Side</span>, <span key="b"><span style={{ color: ERR }}>Wins?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <div style={{ fontSize: 170, fontWeight: 900, letterSpacing: -2 }}>2310</div>
      {[['1 \\times {?} \\times {?}', false], ['{?} \\times {?} \\times {?}', true]].map(([t, second]) => (
        <div key={String(t)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          {second && <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>vs</div>}
          <div style={{ background: '#fff', borderRadius: 24, padding: '8px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
            <Tex tex={String(t)} size={72} />
          </div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);
