import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-eleven-power-ending';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary; // ones digit
const VIO = C.violet; // tens digit
const AMB = C.amber; // cycle length
const RED = C.red;
const OK = C.green;
const T = String.raw;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toksOf = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
const find = (s: Scene, i: number, phrase: string) => {
  const ws = WS(s, i);
  const toks = toksOf(phrase);
  for (let k = 0; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t)) return k;
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string) => s.lines[i].from + WS(s, i)[find(s, i, phrase)][1];
const L = (s: Scene, i: number) => s.lines[i].from;

// ---------- building blocks ----------
const vis = (f: number, start: number, end = INF) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

/** Positioned line, centred on x unless left. */
const At: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; left?: boolean; children: React.ReactNode }> = ({
  x, y, start = -30, end = INF, size = 52, color = C.ink, weight = 800, left = false, children,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${left ? '0' : '-50%'}) translateY(${(1 - ease(f, start, 10)) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, lineHeight: 1.2 }}>
      {children}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start?: number; end?: number; bg?: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start = -30, end = INF, bg = VIO, size = 52, soft = false, children,
}) => (
  <At x={x} y={y} start={start} end={end} size={size} weight={900}>
    <div style={{ background: soft ? '#fff' : bg, color: soft ? C.ink : '#fff', border: `5px solid ${bg}`, borderRadius: 999, padding: '4px 34px' }}>{children}</div>
  </At>
);

const Box: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start = -30, end = INF, color = C.line, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: o, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Ring: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number }> = ({ x, y, w, h, color, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 22, opacity: o, transform: `scale(${1.25 - 0.25 * ease(f, start, 10)})` }} />;
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0 || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: 1 - ease(f, end - 7, 7) }} width={72} height={72} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

/** A two-digit ending: tens violet, ones green. */
const D2: React.FC<{ n: string }> = ({ n }) => (
  <span>
    <span style={{ color: VIO }}>{n[0]}</span>
    <span style={{ color: GRN }}>{n[1]}</span>
  </span>
);

/** The two answer slots: tens (violet) and ones (green); "?" until the given frame. */
const Slots: React.FC<{ x: number; y: number; tens?: [string, number]; ones?: [string, number]; start?: number; labels?: boolean }> = ({ x, y, tens, ones, start = -30, labels = false }) => {
  const f = useCurrentFrame();
  const slot = (dx: number, v: [string, number] | undefined, col: string, name: string) => (
    <>
      <Box x={x + dx} y={y} w={140} h={160} start={start} color={col}>
        <span style={{ fontSize: 110, color: col, transform: `scale(${v && f >= v[1] ? 0.6 + 0.4 * Math.min(1, pop(f, v[1])) : 1})` }}>{v && f >= v[1] ? v[0] : '?'}</span>
      </Box>
      {labels && <At x={x + dx + 70} y={y + 170} start={start} size={48} color={col}>{name}</At>}
    </>
  );
  return (
    <>
      {slot(0, tens, VIO, 'tens')}
      {slot(160, ones, GRN, 'ones')}
    </>
  );
};

const QCard: React.FC<{ y?: number; x?: number; w?: number; base?: string; exp?: string; start?: number }> = ({ x = 150, y = 120, w = 1620, base = '11', exp = '2026', start = -30 }) => (
  <Box x={x} y={y} w={w} h={120} start={start}>
    <div style={{ fontSize: 52, fontWeight: 800 }}>
      What is the remainder when <Tex tex={`${base}^{${exp}}`} size={62} /> is divided by 100?
    </div>
  </Box>
);

const CH = ['1', '21', '41', '61', '81'];
/** Choice chips; `on(i)` = frame the chip is highlighted while read, `hit` = correct chip. */
const Choices: React.FC<{ x?: number; y?: number; start?: number; on?: number[]; hit?: number; hitT?: number }> = ({ x = 960, y = 730, start = -30, on, hit, hitT = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 28, opacity: o, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const h = hit === i ? ease(f, hitT, 10) : 0;
        const p = on ? Math.sin(Math.min(1, Math.max(0, (f - on[i]) / 24)) * Math.PI) : 0;
        return (
          <div key={c} style={{ background: h > 0 ? OK : '#fff', color: h > 0 ? '#fff' : C.ink, border: `5px solid ${p > 0.05 ? GRN : h > 0 ? OK : C.line}`, borderRadius: 22, padding: '6px 34px', fontSize: 60, fontWeight: 900, transform: `scale(${1 + 0.12 * p})` }}>
            <span style={{ color: h > 0 ? '#fff' : C.muted, fontSize: 48, marginRight: 18 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the big number with its unknown ending ----------
const Strip: React.FC<{ y: number; start?: number; ring?: number }> = ({ y, start = -30, ring = INF }) => (
  <>
    {'72707653'.split('').map((d, i) => (
      <Box key={i} x={340 + i * 108} y={y} w={96} h={120} start={start}>
        <span style={{ fontSize: 72 }}>{d}</span>
      </Box>
    ))}
    <At x={1270} y={y + 16} start={start} size={72} color={C.muted}>⋯</At>
    <Box x={1340} y={y} w={108} h={120} start={start} color={VIO}><span style={{ fontSize: 80, color: VIO }}>?</span></Box>
    <Box x={1464} y={y} w={108} h={120} start={start} color={GRN}><span style={{ fontSize: 80, color: GRN }}>?</span></Box>
    <Ring x={1326} y={y - 14} w={260} h={148} color={AMB} start={ring} />
  </>
);

// ============================================================ intro, question, asked, try1
const Intro: SceneComponent = ({ scene }) => (
  <>
    <At x={960} y={170} start={-30}><Tex tex={T`11^{2026}`} size={220} /></At>
    <Strip y={500} />
    <Pill x={960} y={680} start={wf(scene, 0, 'over')} size={56}>over 2000 digits</Pill>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const q = L(scene, 1) - 16;
  const [a] = [wf(scene, 2, 'one')];
  const on = [a, wf(scene, 2, 'twenty one'), wf(scene, 2, 'forty one'), wf(scene, 2, 'sixty one'), wf(scene, 2, 'eighty one')];
  return (
    <>
      <At x={960} y={170} end={q}><Tex tex={T`11^{2026}`} size={220} /></At>
      <Strip y={500} />
      <QCard start={q} />
      <Choices start={q + 4} on={on} />
      <At x={960} y={300} start={q + 6}><Tex tex={T`11^{2026}\div 100`} size={110} /></At>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = L(scene, 1);
  return (
    <>
      <QCard />
      <At x={960} y={265} start={wf(scene, 0, 'two thousand')}>
        <Tex tex={T`11\times 11\times 11\times 11\times\cdots\times 11`} size={86} />
      </At>
      <svg style={{ position: 'absolute', left: 310, top: 385, opacity: ease(f, wf(scene, 0, 'elevens'), 8) }} width={1300} height={40}>
        <path d="M6 4 L6 26 L1294 26 L1294 4" stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" />
      </svg>
      <At x={960} y={425} start={wf(scene, 0, 'elevens')} color={AMB}>2026 elevens</At>
      <At x={620} y={555} start={wf(scene, 1, 'divide')} size={72}>÷ 100</At>
      <At x={880} y={555} start={wf(scene, 1, 'remainder')} size={72} color={C.muted}>→</At>
      <Slots x={1050} y={515} start={g + 6} />
      <Ring x={1034} y={499} w={332} h={192} color={AMB} start={wf(scene, 1, 'last two')} />
      <Choices y={725} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <At x={710} y={320}><Tex tex={T`11^{2026}\div 100`} size={130} /></At>
    <Slots x={560} y={500} />
    <Choices x={710} y={730} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ============================================================ solution 1: the pattern
const CX = [560, 930, 1300, 1670];
const Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const start = L(scene, 0) + 40;
  const t1 = [L(scene, 1), wf(scene, 1, 'eleven times'), wf(scene, 3, 'times'), wf(scene, 4, 'times')];
  const full = [t1[0], wf(scene, 1, 'one hundred twenty one'), wf(scene, 3, 'two hundred thirty one'), wf(scene, 4, 'three hundred forty one')];
  const chip = [wf(scene, 1, 'leaves eleven'), wf(scene, 1, 'leaves twenty one'), wf(scene, 3, 'leaves thirty one'), wf(scene, 4, 'leaves forty one')];
  const work = ['11', T`11\times 11`, T`21\times 11`, T`31\times 11`];
  const val = ['11', '121', '231', '341'];
  // each column's hundreds digit drops when its own remainder is said
  const drop = [INF, wf(scene, 2, 'hundreds'), wf(scene, 3, 'that leaves'), wf(scene, 4, 'that leaves')];
  const ones = wf(scene, 5, 'ones');
  const up = wf(scene, 5, 'tens');
  return (
    <>
      <At x={960} y={420} start={L(scene, 0)} end={L(scene, 1)} size={72}>look for a pattern</At>
      <At x={190} y={245} start={start} color={C.muted}>times 11</At>
      <At x={190} y={545} start={start} color={C.muted}>last two</At>
      <At x={190} y={605} start={start} color={C.muted}>digits</At>
      {CX.map((cx, i) => {
        const gone = ease(f, drop[i], 14);
        return (
        <div key={i}>
          <Box x={cx - 165} y={180} w={330} h={240} start={t1[i]}>
            {i === 0 ? (
              <span style={{ fontSize: 90 }}>11</span>
            ) : (
              <>
                <Tex tex={work[i]} size={68} />
                <div style={{ fontSize: 80, opacity: ease(f, full[i], 8) }}>
                  <span style={{ color: C.muted, opacity: 1 - 0.8 * gone, textDecoration: gone > 0.5 ? 'line-through' : 'none' }}>{val[i][0]}</span>
                  <span>{val[i].slice(1)}</span>
                </div>
              </>
            )}
          </Box>
          <Box x={cx - 110} y={520} w={220} h={160} start={chip[i]}>
            <span style={{ fontSize: 110 }}><D2 n={val[i].slice(-2)} /></span>
          </Box>
          <Ring x={cx + 2} y={536} w={78} h={128} color={GRN} start={ones + i * 4} />
          {i < 3 && <Pill x={(cx + CX[i + 1]) / 2} y={560} start={up + i * 6} size={48}>+1</Pill>}
        </div>
        );
      })}
      <At x={960} y={740} start={wf(scene, 5, 'stays one')} size={56}>
        <span style={{ color: GRN }}>ones digit stays 1</span><span style={{ opacity: ease(f, up, 8) }}>, <span style={{ color: VIO }}>tens digit goes up 1</span></span>
      </At>
    </>
  );
};

const Why: SceneComponent = ({ scene }) => (
  <>
    <At x={960} y={170} start={L(scene, 0)}><Tex tex={T`\times 11 \;=\; \times 10 \;+\; \text{itself}`} size={96} /></At>
    <At x={420} y={370} start={L(scene, 1)} color={C.muted}>21 × 10</At>
    <At x={790} y={360} start={wf(scene, 1, 'two hundred ten')} size={80}>210</At>
    <At x={420} y={480} start={wf(scene, 1, 'add')} color={C.muted}>+ itself</At>
    <At x={790} y={470} start={wf(scene, 1, 'add')} size={80}>
      <span style={{ visibility: 'hidden' }}>2</span>21
    </At>
    <Box x={650} y={580} w={280} h={8} start={wf(scene, 1, 'add')} color={C.ink} />
    <At x={790} y={610} start={wf(scene, 1, 'the twenty one') + 30} size={96}>2<D2 n="31" /></At>
    <Box x={1040} y={340} w={760} h={380} start={L(scene, 2)} color={VIO}>
      <div style={{ fontSize: 64 }}>number ends in <span style={{ color: GRN }}>1</span></div>
      <AtInline start={wf(scene, 2, 'ten times')}><Tex tex={T`\ldots 1\times 10=\ldots 10`} size={72} /></AtInline>
      <AtInline start={wf(scene, 2, 'one more ten')}><div style={{ fontSize: 60, color: VIO }}>+1 ten each step</div></AtInline>
    </Box>
  </>
);
const AtInline: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, start, 8), marginTop: 18 }}>{children}</div>;
};

// ---------- the wheel ----------
/** A wheel of labels; `mark` = position (in steps, fractional allowed) of the marker. */
const Wheel: React.FC<{ cx: number; cy: number; r: number; labels: string[]; start?: number; end?: number; mark?: number; color?: string }> = ({ cx, cy, r, labels, start = -30, end = INF, mark, color = VIO }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  const n = labels.length;
  const pos = (k: number) => {
    const a = ((k - (n === 10 ? 1 : 0)) / n) * 2 * Math.PI - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  return (
    <div style={{ opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.line} strokeWidth={12} />
      </svg>
      {labels.map((l, i) => {
        const [px, py] = pos(n === 10 ? i + 1 : i);
        const on = mark !== undefined && ((Math.round(mark) - (n === 10 ? 1 : 0)) % n + n) % n === i;
        return (
          <div key={i} style={{ position: 'absolute', left: px - 42, top: py - 42, width: 84, height: 84, borderRadius: 42, background: on ? color : '#fff', color: on ? '#fff' : C.ink, border: `5px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: on ? 'scale(1.18)' : undefined }}>
            {l}
          </div>
        );
      })}
    </div>
  );
};
const TEN = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1);
  const base = find(scene, 0, 'elevens one two three four');
  const spoken = [1, 2, 3, 4].map((k) => L(scene, 0) + WS(scene, 0)[base + k][1]);
  const roll = wf(scene, 1, 'rolls over');
  const zero = wf(scene, 1, 'zero');
  const l2 = L(scene, 2);
  const six = wf(scene, 2, 'six more');
  // marker: step 9 at "rolls over", step 10 (digit 0) at "zero"; then two quick turns and stop on 6
  let mark = 9 * ease(f, L(scene, 1) + 10, roll - l1 - 10) + ease(f, roll, Math.max(8, zero - roll));
  if (f >= l2) mark = 10 + 16 * ease(f, l2 + 20, Math.max(20, six - l2 - 10));
  const hit = wf(scene, 4, 'sixty one');
  const d = wf(scene, 4, 'choice');
  return (
    <>
      {/* count:0 */}
      <At x={300} y={265} end={l1} color={C.muted}>elevens</At>
      <At x={300} y={460} end={l1} color={C.muted}>tens digit</At>
      {['1', '2', '3', '4'].map((v, i) => (
        <div key={v}>
          <Box x={560 + i * 260} y={230} w={200} h={140} start={spoken[i]} end={l1}><span style={{ fontSize: 80 }}>{v}</span></Box>
          <Box x={560 + i * 260} y={420} w={200} h={160} start={spoken[i]} end={l1} color={VIO}><span style={{ fontSize: 100, color: VIO }}>{v}</span></Box>
        </div>
      ))}
      <At x={1660} y={440} start={wf(scene, 0, 'and so')} end={l1} size={90} color={C.muted}>⋯</At>
      {/* count:1-4 */}
      <Wheel cx={450} cy={500} r={250} labels={TEN} start={l1} mark={mark} />
      <At x={450} y={440} start={l1} end={l2} size={48} color={C.muted}>tens</At>
      <At x={450} y={500} start={l1} end={l2} size={48} color={C.muted}>digit</At>
      <At x={450} y={470} start={l2} size={52} color={C.muted}>steps</At>
      <Pill x={1300} y={200} start={wf(scene, 1, 'cycle')} end={l2} bg={AMB} size={64}>cycle length 10</Pill>
      <At x={1300} y={360} start={wf(scene, 1, 'starts')} end={l2} size={60}>… 8, 9, <span style={{ color: VIO }}>0</span>, 1, 2 …</At>
      <At x={1300} y={180} start={l2} size={72}>
        <Tex tex="2026" size={80} />
        <span style={{ opacity: ease(f, six, 8) }}><Tex tex={T`{}=202\times 10+6`} size={80} /></span>
      </At>
      <At x={1300} y={310} start={wf(scene, 2, 'full')} end={L(scene, 3)} color={AMB} size={56}>202 full cycles</At>
      <At x={1300} y={400} start={six} end={L(scene, 3)} color={VIO} size={56}>+ 6 more steps</At>
      {/* count:3 the digits */}
      <At x={1180} y={310} start={wf(scene, 3, 'last digit')} size={56}>202<span style={{ color: VIO }}>6</span> → tens</At>
      <At x={1540} y={310} start={wf(scene, 3, 'ones digit')} size={56}>always <span style={{ color: GRN }}>1</span></At>
      <Slots x={1150} y={420} start={L(scene, 3)} tens={['6', hit]} ones={['1', hit]} labels />
      <At x={1600} y={450} start={hit} size={80}>= <D2 n="61" /></At>
      <Choices x={1280} y={740} start={L(scene, 4)} hit={3} hitT={d} />
      <Sequence from={d} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ solution 2: brackets
const Brackets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i);
  const pick = wf(scene, 2, 'pick the ten');
  const grid = l(3);
  const after = wf(scene, 3, "that's one");
  const g0 = find(scene, 3, "that's one hundred plus");
  const at3 = (k: number) => l(3) + WS(scene, 3)[k][1];
  const k1 = find(scene, 3, 'plus ten');
  const cells = [at3(g0 + 1), at3(k1 + 1), at3(k1 + 3), at3(k1 + 5)];
  const sum = wf(scene, 3, 'one hundred twenty one');
  const dim = ease(f, wf(scene, 4, "don't care"), 10);
  const one = wf(scene, 5, 'exactly one');
  const which = f < one ? -1 : Math.floor((f - one) / 18) % 3;
  // which bracket shows a picked 10: line 2 picks 10, 1, 1; line 5 moves one 10 along; line 7 picks all 1s
  const chosen = (i: number) => (f >= l(7) ? '1' : f >= l(5) ? (i === Math.max(0, which) ? '10' : '1') : f >= pick && f < grid ? (i === 0 ? '10' : '1') : '');
  return (
    <>
      <At x={960} y={160} start={wf(scene, 0, 'eleven is')} size={88}>
        11 = <span style={{ color: VIO }}>10</span> + <span style={{ color: GRN }}>1</span>
      </At>
      {[0, 1, 2].map((i) => {
        const x = 370 + i * 390;
        const c = chosen(i);
        const chip = (v: string, col: string) => (
          <span style={{ background: c === v ? col : 'transparent', color: c === v ? '#fff' : col, borderRadius: 16, padding: '0 12px', margin: '0 5px' }}>{v}</span>
        );
        return (
          <Box key={i} x={x} y={290} w={340} h={130} start={l(1) + i * 6} end={f >= grid && f < l(5) ? grid : INF}>
            <span style={{ fontSize: 62 }}>({chip('10', VIO)} + {chip('1', GRN)})</span>
          </Box>
        );
      })}
      {!(f >= grid && f < l(5)) && <At x={1620} y={318} start={l(1) + 20} size={64}>⋯</At>}
      <At x={960} y={445} start={wf(scene, 1, 'brackets')} end={grid} color={AMB}>2026 brackets</At>
      <At x={960} y={580} start={wf(scene, 2, 'add up')} end={grid} size={60}>pick one from each, multiply, then add all the products</At>
      {/* line 3-4: two brackets */}
      {f >= grid && f < l(5) && (
        <>
          <At x={960} y={285} start={grid} size={64}>2 brackets: (10 + 1)(10 + 1)</At>
          {[['100', 0, 0], ['10', 1, 0], ['10', 0, 1], ['1', 1, 1]].map(([v, cx, cy], i) => (
            <div key={i} style={{ opacity: v === '100' ? 1 - 0.7 * dim : 1 }}>
              <Box x={700 + (cx as number) * 280} y={390 + (cy as number) * 170} w={240} h={150} start={cells[i]} color={v === '100' ? AMB : C.line}>
                <span style={{ fontSize: 80 }}>{v}</span>
              </Box>
            </div>
          ))}
          <At x={1540} y={510} start={sum} size={88}>= 121</At>
          <At x={960} y={740} start={wf(scene, 4, 'multiple')} color={AMB} size={56}>two or more 10s: a multiple of 100</At>
        </>
      )}
      <At x={960} y={740} start={after} end={sum} color={C.muted}>add the four products</At>
      {/* line 5-7 */}
      <At x={960} y={460} start={wf(scene, 5, 'product is')} end={l(7)} size={64}>one 10, all the rest 1s: product = <span style={{ color: VIO }}>10</span></At>
      <At x={960} y={570} start={wf(scene, 5, 'two thousand')} end={l(7)} size={56} color={AMB}>it happens 2026 times</At>
      <At x={960} y={670} start={wf(scene, 6, 'twenty thousand')} end={l(7)} size={80}>2026 × 10 = 20260</At>
      <At x={960} y={460} start={wf(scene, 7, 'one')} size={64}>all 1s: product = <span style={{ color: GRN }}>1</span></At>
      <At x={960} y={570} start={wf(scene, 7, 'total')} size={88}>20260 + 1 = 202<D2 n="61" /></At>
      <At x={960} y={710} start={wf(scene, 7, 'sixty one')} end={l(8)} size={64} color={OK}>ends in 61</At>
      <Pill x={960} y={710} start={l(8) + 10} size={56}>use it when: base = multiple of 10, plus 1</Pill>
    </>
  );
};

// ============================================================ traps
const Head: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end }) => (
  <At x={960} y={160} start={start} end={end} size={80} weight={900}>
    <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 28px', marginRight: 24 }}>{letter}</span>
    {val}
  </At>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i);
  return (
    <>
      <Head letter="B" val="21" start={l(0)} end={l(2)} />
      <Box x={360} y={310} w={1200} h={160} start={wf(scene, 0, 'dividing')} end={l(1)}><Tex tex={T`2026=4\times 506+2`} size={80} /></Box>
      <Box x={360} y={520} w={1200} h={160} start={wf(scene, 0, 'eleven squared')} end={l(1)}><Tex tex={T`11^{2}=121\;\to\;21`} size={80} /></Box>
      <Cross x={1510} y={160} start={wf(scene, 0, 'ends in')} end={l(2)} />
      {f < l(2) && (
        <>
          <Wheel cx={600} cy={520} r={190} labels={['2', '4', '8', '6']} start={l(1)} color={GRN} />
          <Wheel cx={1320} cy={520} r={190} labels={TEN} start={wf(scene, 1, 'but')} />
        </>
      )}
      <At x={600} y={490} start={l(1)} end={l(2)} size={48}>cycle 4</At>
      <At x={1320} y={490} start={wf(scene, 1, 'our cycle')} end={l(2)} size={48} color={AMB}>cycle 10</At>
      <At x={600} y={770} start={l(1)} end={l(2)} size={48}>last digit of powers of 2</At>
      <At x={1320} y={770} start={wf(scene, 1, 'for elevens')} end={l(2)} size={48}>tens digit of powers of 11</At>

      <Head letter="A" val="1" start={l(2)} end={l(3)} />
      <Box x={360} y={360} w={1200} h={300} start={wf(scene, 2, 'kept')} end={l(3)}>
        <span style={{ fontSize: 64 }}>kept only the last digit: <span style={{ color: GRN }}>…1</span></span>
        <span style={{ fontSize: 64, color: AMB }}>we need the last two digits</span>
      </Box>
      <Cross x={1510} y={160} start={wf(scene, 2, 'we need')} end={l(3)} />

      <Head letter="C" val="41" start={l(3)} end={l(4)} />
      <Box x={360} y={340} w={1200} h={180} start={l(3) + 10} end={l(4)}><Tex tex={T`11^{4}=14641\;\to\;41`} size={88} /></Box>
      <At x={960} y={590} start={wf(scene, 3, 'not six')} end={l(4)} size={64}>2026 ends in <span style={{ color: VIO }}>6</span>, not 4</At>
      <Cross x={1510} y={160} start={wf(scene, 3, 'not six')} end={l(4)} />

      <Head letter="E" val="81" start={l(4)} />
      <Box x={360} y={300} w={1200} h={150} start={l(4) + 10}><Tex tex={T`20\underline{26}:\quad \text{add the two digits}`} size={72} /></Box>
      <At x={960} y={480} start={wf(scene, 4, 'two plus six')} end={wf(scene, 5, 'twenty')} size={88}>2 + 6 = <span style={{ color: VIO }}>8</span></At>
      <At x={960} y={620} start={wf(scene, 4, 'eight')} end={wf(scene, 5, 'twenty')} size={64}>tens digit 8 → 81</At>
      <Cross x={1510} y={160} start={l(5)} />
      <At x={960} y={480} start={wf(scene, 5, 'twenty')} size={72}><Tex tex={T`26 = 20 + 6`} size={80} /></At>
      <At x={960} y={610} start={wf(scene, 5, 'two full')} size={64} color={AMB}>20 steps = 2 full cycles</At>
      <At x={960} y={720} start={wf(scene, 5, 'changes')} size={64}>so the 2 changes nothing</At>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard base="31" exp="2025" start={L(scene, 0) + 20} />
    <At x={960} y={340} start={L(scene, 0) + 30}><Tex tex={T`31^{2025}\div 100`} size={140} /></At>
    <Slots x={810} y={580} start={L(scene, 0) + 40} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard base="31" exp="2025" />
    <At x={710} y={340}><Tex tex={T`31^{2025}\div 100`} size={130} /></At>
    <Slots x={560} y={560} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

/** One digit of a number, underlined when it matters (no gap to its neighbours). */
const marked: React.CSSProperties = { display: 'inline-block', lineHeight: 0.95, borderBottom: '8px solid transparent' };
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i);
  const k = find(scene, 1, 'goes three six nine then two');
  const sp = [k + 1, k + 2, k + 3, k + 5].map((j) => l(1) + WS(scene, 1)[j][1]);
  const chips = ['31', '61', '91', '21'];
  const ans = wf(scene, 4, 'fifty one');
  const five = wf(scene, 5, 'five goes');
  const one = wf(scene, 5, 'ones digit');
  return (
    <>
      <At x={960} y={150} start={l(0)} size={80}>
        31 = <span style={{ color: VIO }}>30</span> + <span style={{ color: GRN }}>1</span>
      </At>
      <At x={1520} y={175} start={wf(scene, 0, 'ones digit')} size={52} color={GRN}>ones digit: 1</At>
      {chips.map((c, i) => (
        <div key={c}>
          <Box x={240 + i * 270} y={265} w={220} h={230} start={sp[i]}>
            <Tex tex={`31^{${i + 1}}`} size={60} />
            <span style={{ fontSize: 88 }}><D2 n={c} /></span>
          </Box>
        </div>
      ))}
      <Pill x={1550} y={355} start={wf(scene, 1, 'adds three')} end={sp[3] + 8} soft size={48}>+3 tens each step</Pill>
      <Pill x={1550} y={355} start={sp[3] + 10} end={l(4)} soft size={48}>12 tens: keep the 2</Pill>
      <At x={960} y={515} start={wf(scene, 2, 'ten steps')} size={56}>10 steps add 30 tens (300): last two digits unchanged</At>
      <At x={620} y={604} start={wf(scene, 2, "exponent's last")} size={80}>
        202<span style={{ ...marked, color: AMB, borderBottomColor: f >= wf(scene, 2, 'five') ? AMB : 'transparent' }}>5</span>
      </At>
      <At x={1190} y={604} start={wf(scene, 3, 'three times')} size={80}>
        3 × 5 = <span style={{ opacity: ease(f, wf(scene, 3, 'fifteen'), 8) }}>1<span style={{ ...marked, color: VIO, borderBottomColor: f >= wf(scene, 3, 'last digit') ? VIO : 'transparent' }}>5</span></span>
      </At>
      {f >= l(4) && (
        <>
          <Answer x={1710} y={720} value="51" start={ans} chime={CHIME} />
          <MiniSlots five={five} one={one} start={l(5)} />
        </>
      )}
    </>
  );
};
const MiniSlots: React.FC<{ five: number; one: number; start: number }> = ({ five, one, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={840} y={716} w={110} h={112} start={start} color={VIO}><span style={{ fontSize: 80, color: VIO }}>{f >= five ? '5' : '?'}</span></Box>
      <Box x={970} y={716} w={110} h={112} start={start} color={GRN}><span style={{ fontSize: 80, color: GRN }}>{f >= one ? '1' : '?'}</span></Box>
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number) => L(scene, i);
  return (
    <>
      <At x={960} y={180} start={l(0)} end={l(1)} size={64}>remainder for 100 = last two digits</At>
      <At x={960} y={380} start={wf(scene, 0, 'last two')} end={l(1)} size={150} weight={900}>…<D2 n="61" /></At>
      {['11', '21', '31'].map((v, i) => (
        <Box key={v} x={180 + i * 250} y={360} w={210} h={180} start={l(1) + 10 + i * 8} end={l(2)}>
          <span style={{ fontSize: 100 }}><D2 n={v} /></span>
        </Box>
      ))}
      <At x={960} y={180} start={l(1)} end={l(2)} size={64}>powers of 11: <span style={{ color: VIO }}>tens digit</span> counts the elevens</At>
      <At x={980} y={400} start={l(1) + 40} end={l(2)} size={90} color={C.muted}>⋯</At>
      <Wheel cx={1400} cy={530} r={220} labels={TEN} start={wf(scene, 1, 'starts')} end={l(2)} />
      <At x={1400} y={500} start={wf(scene, 1, 'every ten')} end={l(2)} size={52} color={AMB}>every 10</At>
      <At x={960} y={250} start={l(2)} end={wf(scene, 2, 'see')} size={64}>now try:</At>
      <At x={960} y={380} start={wf(scene, 2, 'eleven')} end={wf(scene, 2, 'see')} size={110}>11<sup style={{ fontSize: 60, color: VIO }}>your birth year</sup></At>
      <SignOff start={wf(scene, 2, 'see')} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  pattern: Pattern,
  why: Why,
  count: Count,
  brackets: Brackets,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

/** Thumb: 11^2026 with its unknown last two digits. Never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Last two', <span key="b" style={{ color: C.red }}>digits?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50 }}>
      <Tex tex={T`11^{2026}`} size={170} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 76, fontWeight: 900 }}>
        {['7', '2', '7'].map((d, i) => <div key={i} style={{ width: 80, height: 110, borderRadius: 18, background: '#fff', border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>)}
        <span style={{ color: C.muted }}>⋯</span>
        {[VIO, GRN].map((c) => <div key={c} style={{ width: 100, height: 130, borderRadius: 20, background: '#fff', border: `8px solid ${c}`, color: c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90 }}>?</div>)}
      </div>
    </div>
  </ThumbFrame>
);
