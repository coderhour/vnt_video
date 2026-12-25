import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, Badge, Band, Card, Chime, ChoiceRow, Eq, ERR, GRN, Grid, MarkIcon, OK, PLAIN, PNK, BLU, Rule, Say, SLUG, Strike, Tag, TICK, Tile, Vis, Verdict, VIO } from './parts';
import WORDS from './words.json';

export { SLUG };

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if not found. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const L = (s: Scene, i: number) => s.lines[i].from;

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [21, 24, 28, 32, 36];
const GREY = '#5b6475';
const GC = '#0cc281';
const VC = '#7b61ff';
const AC = '#f59f0a';

const QText: React.FC<{ size: number; m?: [number, number, number, number] }> = ({ size, m }) => {
  const mk = (i: number, t: React.ReactNode) => (m ? <Mark on={m[i]}>{t}</Mark> : t);
  return (
    <>
      How many positive divisors of {mk(0, <Tex tex="6^6" size={size * 1.15} />)} are {mk(1, 'neither')} {mk(2, 'perfect squares')} nor {mk(3, 'perfect cubes')}?
    </>
  );
};
const QCard: React.FC<{ y: number; size: number; m?: [number, number, number, number]; pad?: string }> = ({ y, size, m, pad = '24px 36px' }) => (
  <Card x={120} y={y} w={1680} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: pad }}>
    <QText size={size} m={m} />
  </Card>
);

const CW = 190;
const CGAP = 22;

// ---------- intro ----------
const CLOUD: [number, number, 's' | 'c' | 'n'][] = [
  [330, 330, 'n'], [590, 230, 's'], [820, 420, 'c'], [1080, 250, 'n'], [1330, 390, 's'], [1580, 270, 'c'],
  [420, 620, 'c'], [700, 680, 'n'], [960, 610, 's'], [1210, 690, 'c'], [1450, 620, 'n'], [1670, 520, 's'],
];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sqAt = wf(scene, 0, 'squares');
  const cuAt = wf(scene, 0, 'cubes');
  const neAt = wf(scene, 0, 'neither');
  return (
    <Bg>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {CLOUD.map(([x, y, k], i) => {
          const on = ease(f, k === 's' ? sqAt : k === 'c' ? cuAt : neAt, 10);
          const col = k === 's' ? GRN : k === 'c' ? VIO : PLAIN;
          return (
            <g key={i} opacity={ease(f, -6 + i, 10)}>
              <circle cx={x} cy={y} r={66} fill="#d3d8e4" />
              <circle cx={x} cy={y} r={66 + (k === 'n' ? 8 * Math.sin(Math.min(1, Math.max(0, (f - neAt) / 16)) * Math.PI) : 0)} fill={col} opacity={on} />
              {k === 'n' && <text x={x} y={y + 4} textAnchor="middle" dominantBaseline="middle" fontSize={80} fontWeight={900} fill="#fff" opacity={on}>?</text>}
            </g>
          );
        })}
      </svg>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string) => wf(scene, l, p);
  return (
    <Bg>
      <QCard y={170} size={60} m={[w(1, 'six'), w(1, 'neither'), w(1, 'perfect squares'), w(1, 'perfect cubes')]} />
      <ChoiceRow x={440} y={560} items={CH} size={60} cw={CW} gap={CGAP} start={() => -10} pulse={(i) => w(2, ['twenty-one', 'twenty-four', 'twenty-eight', 'thirty-two', 'thirty-six'][i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Chip: React.FC<{ x: number; y: number; w: number; start: number; color: string; tex: string; label: string }> = ({ x, y, w, start, color, tex, label }) => (
  <Card x={x} y={y} w={w} start={start} color={color} style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '14px 30px' }}>
    <Tex tex={tex} size={68} />
    <div style={{ fontSize: 56, fontWeight: 800, color }}>{label}</div>
  </Card>
);
const Asked: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string) => wf(scene, l, p);
  return (
    <Bg>
      <QCard y={140} size={48} pad="16px 36px" />
      <ChoiceRow x={440} y={360} items={CH} size={48} cw={CW} gap={CGAP} start={() => -10} />
      <Chip x={120} y={480} w={700} start={w(0, 'three')} color={GC} tex={'3 \\times 3 = 9'} label="square" />
      <Chip x={940} y={480} w={860} start={w(1, 'two')} color={VC} tex={'2 \\times 2 \\times 2 = 8'} label="cube" />
      <Tag x={960} y={628} center start={w(2, 'divisor')} color={GREY} size={56}>divisor = factor</Tag>
      <Strike x={508} y={546} w={198} start={w(2, 'not squares')} />
      <Strike x={1470} y={546} w={144} start={w(2, 'not cubes')} />
      <Tag x={960} y={734} center start={w(2, 'we want')} color={OK} size={56}>we want the others</Tag>
    </Bg>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1040} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      <QText size={52} />
    </Card>
    <ChoiceRow x={120} y={560} items={CH} size={50} cw={190} gap={22} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={220} w={1040} start={0} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.32, padding: '30px 40px' }}>
      How many factors of <Tex tex="10^9" size={62} /> are neither perfect squares nor perfect cubes?
    </Card>
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </Bg>
);

// ---------- sol1 (grid) ----------
const GN = { n: 7, sp: 80, ox: 300, oy: 678, r: 22 };
const evenEven = (a: number, b: number) => a % 2 === 0 && b % 2 === 0;
const cubeCube = (a: number, b: number) => a % 3 === 0 && b % 3 === 0;
const neither = (a: number, b: number) => !evenEven(a, b) && !cubeCube(a, b);
const corner6 = (a: number, b: number) => (a === 0 || a === 6) && (b === 0 || b === 6);
const GRID_DONE = { dotAt: () => -100, xLabels: -100, yLabels: -100, titles: -100 } as const;
const SQ_DONE: Rule = { kind: 'fill', test: evenEven, at: -100 };
const CU_DONE: Rule = { kind: 'ring', test: cubeCube, at: -100 };

const Sol1Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (l: number, p: string, nth = 0) => wf(scene, l, p, nth);
  const e2 = L(scene, 2);
  const split = w(0, 'each six');
  const g = ease(f, split, 22);
  const tx = (k: number) => 120 + k * (150 - 38 * g);
  const ks = [0, 1, 2, 3, 4, 5];
  return (
    <Bg>
      <Vis b={e2}>
        {ks.map((k) => (
          <div key={k}>
            <Tile x={120 + k * 150} y={300} v={6} fs={60} start={w(0, 'six sixes') + 4 * k} end={split + 3 * k} />
            {k < 5 && <Say x={120 + k * 150 + 125} y={310} center start={w(0, 'six sixes') + 4 * k} end={split} size={56} color={C.muted}>×</Say>}
            <Tile x={tx(k)} y={300} v={2} start={split + 3 * k} />
            <Tile x={tx(k)} y={440} v={3} start={split + 4 + 3 * k} />
          </div>
        ))}
        <Tag x={120} y={180} start={w(0, 'six sixes')} color={GREY} size={56}>six sixes</Tag>
        <Eq x={1060} y={270} start={w(0, 'two times')} tex={'6 = 2 \\times 3'} size={80} />
        <Say x={1060} y={400} start={w(1, 'six twos')} size={58}>
          <span style={{ color: BLU }}>six twos</span> × <span style={{ color: PNK }}>six threes</span>
        </Say>
        <Eq x={1060} y={500} start={w(1, 'threes')} tex={'2^6 \\times 3^6'} size={68} />
        <div style={{ position: 'absolute', left: 108, top: 288, width: 238, height: 124, borderRadius: 24, border: `6px dashed ${C.ink}`, opacity: ease(f, w(1, 'every'), 12), boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 108, top: 428, width: 124, height: 124, borderRadius: 24, border: `6px dashed ${C.ink}`, opacity: ease(f, w(1, 'some'), 12), boxSizing: 'border-box' }} />
        <Tag x={120} y={600} start={w(1, 'every')} color={GREY} size={52}>one factor</Tag>
      </Vis>
      <Grid {...GN} dotAt={(a, b) => w(3, 'seven') + (b * 7 + a)} xLabels={w(2, 'zero')} yLabels={w(2, 'zero', 1)} titles={w(2, 'zero')} titleY={w(2, 'zero', 1)} />
      <Tag x={940} y={260} start={w(2, 'seven')} color={BLU} size={56}>twos: 7 options</Tag>
      <Tag x={940} y={370} start={w(2, 'seven', 1)} color={PNK} size={56}>threes: 7 options</Tag>
      <Eq x={940} y={500} start={w(3, 'forty-nine')} tex={'7 \\times 7 = 49 \\text{ factors}'} size={76} />
      <Eq x={940} y={650} start={w(4, 'take them')} tex={'49 - (\\text{squares or cubes})'} size={62} />
    </Bg>
  );
};

const Sol1Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (l: number, p: string, nth = 0) => wf(scene, l, p, nth);
  const arc = (x1: number, x2: number, y: number, up: boolean, col: string, t: number) => (
    <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + (up ? -110 : 110)} ${x2} ${y}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeDasharray={330} strokeDashoffset={330 * (1 - ease(f, t, 14))} opacity={f < t ? 0 : 1} />
  );
  const bands: Band[] = [
    { kind: 'col', idx: [0, 2, 4, 6], color: GRN, at: w(1, 'zero') },
    { kind: 'row', idx: [0, 2, 4, 6], color: GRN, at: w(2, 'same') },
  ];
  return (
    <Bg>
      <Grid {...GN} {...GRID_DONE} bands={bands} rules={[{ kind: 'fill', test: evenEven, at: w(2, 'four times'), stagger: 0.5 }]} />
      <Vis b={L(scene, 1)}>
        {[0, 1].map((g) => {
          const x0 = 940 + g * 260;
          return (
            <div key={g}>
              <Tile x={x0} y={270} v={2} size={90} start={w(0, 'number') + 8 * g} />
              <Tile x={x0 + 100} y={270} v={3} size={90} start={w(0, 'number') + 8 * g} />
            </div>
          );
        })}
        <Say x={1165} y={272} center start={w(0, 'times')} size={60} color={C.muted}>×</Say>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          {arc(985, 1245, 262, true, BLU, w(0, 'twos'))}
          {arc(1085, 1345, 368, false, PNK, w(0, 'so do'))}
        </svg>
        <Tag x={1450} y={282} start={w(0, 'pairs')} color={GRN} size={56}>pairs</Tag>
      </Vis>
      <Say x={940} y={240} start={w(1, 'even')} size={60} color={GRN}>even: 0, 2, 4, 6</Say>
      <Tag x={940} y={335} start={w(1, 'four options')} color={BLU} size={52}>twos: 4 options</Tag>
      <Tag x={940} y={430} start={w(2, 'four options')} color={PNK} size={52}>threes: 4 options</Tag>
      <Eq x={940} y={530} start={w(2, 'sixteen')} tex={'4 \\times 4 = 16'} size={84} color={GC} />
      <Tag x={940} y={660} start={w(2, 'square factors')} color={GRN} size={52}>square factors</Tag>
    </Bg>
  );
};

const Sol1Cubes: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, nth = 0) => wf(scene, l, p, nth);
  const bands: Band[] = [
    { kind: 'col', idx: [0, 3, 6], color: VIO, at: w(1, 'zero') },
    { kind: 'row', idx: [0, 3, 6], color: VIO, at: w(1, 'same') },
  ];
  return (
    <Bg>
      <Grid {...GN} {...GRID_DONE} bands={bands} rules={[SQ_DONE, { kind: 'ring', test: cubeCube, at: w(1, 'three times'), stagger: 0.5 }]} />
      <Vis b={L(scene, 1)}>
        {[0, 1, 2].map((k) => (
          <div key={k}>
            <Tile x={940 + k * 160} y={270} v={2} size={90} start={w(0, 'number') + 8 * k} />
            {k < 2 && <Say x={940 + k * 160 + 125} y={272} center start={w(0, 'number') + 8 * k} size={60} color={C.muted}>×</Say>}
          </div>
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <path d="M 940 380 v 22 h 410 v -22" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
        </svg>
        <Tag x={940} y={430} start={w(0, 'groups')} color={VIO} size={56}>groups of three</Tag>
      </Vis>
      <Say x={940} y={250} start={w(1, 'zero')} size={68} color={VIO}>0, 3, 6</Say>
      <Eq x={940} y={350} start={w(1, 'nine')} tex={'3 \\times 3 = 9'} size={84} color={VC} />
      <Tag x={940} y={480} start={w(1, 'cube factors')} color={VIO} size={56}>cube factors</Tag>
    </Bg>
  );
};

const Sol1Both: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, nth = 0) => wf(scene, l, p, nth);
  const e3 = L(scene, 3);
  const fade = w(4, 'now');
  const R = L(scene, 5) + 2;
  const bands: Band[] = [
    { kind: 'col', idx: [0, 6], color: AMB, at: w(1, 'zero'), end: e3 },
    { kind: 'row', idx: [0, 6], color: AMB, at: w(1, 'six', 0), end: e3 },
  ];
  return (
    <Bg>
      <Grid {...GN} {...GRID_DONE} bands={bands} rules={[SQ_DONE, CU_DONE, { kind: 'amber', test: corner6, at: w(0, 'squares and') }, { kind: 'plain', test: neither, at: fade }]} dim={{ at: fade, keep: neither }} />
      <Vis b={e3}>
        <Tag x={940} y={240} start={w(0, 'counted')} color={AMB} size={56}>counted twice</Tag>
        <Say x={940} y={350} start={w(1, 'even')} size={56}>even AND a multiple of 3:</Say>
        <Say x={940} y={430} start={w(1, 'zero')} size={72} color={AC}>0 or 6</Say>
        <Eq x={940} y={550} start={w(2, 'four')} tex={'2 \\times 2 = 4'} size={88} color={AC} />
      </Vis>
      <Eq x={940} y={250} start={w(3, 'sixteen')} tex={`{\\color{${GC}}16}`} size={92} />
      <Eq x={1060} y={250} start={w(3, 'plus')} tex={`+\\,{\\color{${VC}}9}`} size={92} />
      <Eq x={1230} y={250} start={w(3, 'minus')} tex={`-\\,{\\color{${AC}}4}`} size={92} />
      <Eq x={1420} y={250} start={w(4, 'twenty-one')} tex={'= 21'} size={92} />
      <Eq x={940} y={420} start={w(4, 'forty-nine')} tex={'49 - 21 ='} size={92} />
      <Eq x={1450} y={420} start={w(4, 'leaves')} end={R - 8} tex={'?'} size={92} color={GREY} />
      <Eq x={1450} y={420} start={R} tex={'28'} size={92} color={OK} />
      <Confetti x={1400} y={680} start={R} seed={21} />
      <Badge x={1400} y={680} start={w(5, 'choice')} text="C: 28" />
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, nth = 0) => wf(scene, l, p, nth);
  const e = (l: number) => L(scene, l);
  const roots = [1, 2, 3, 4, 6, 9, 12, 18, 36];
  const rootWords = ['one', 'two', 'three', 'four', 'six', 'nine', 'twelve', 'eighteen', 'thirty-six'];
  const after = w(5, 'factors');
  const rootAt = (k: number) => {
    const n = rootWords[k];
    let i = 0;
    while (wf(scene, 5, n, i) <= after) i++;
    return wf(scene, 5, n, i);
  };
  const times = (x: number, y: number, start: number) => <Say x={x} y={y} center start={start} size={64} color={C.muted}>×</Say>;
  return (
    <Bg>
      <Tag x={120} y={150} start={w(3, 'sixteen squares')} color={GRN} size={52}>squares: 16</Tag>
      <Tag x={560} y={150} start={w(5, 'nine', 1)} color={VIO} size={52}>cubes: 9</Tag>
      <Tag x={940} y={150} start={w(7, 'four')} color={AMB} size={52}>both: 4</Tag>

      {/* squares */}
      <Vis b={e(4)}>
        <Vis b={e(1)}>
          <Say x={960} y={290} center start={w(0, 'square')} size={64}>square factor =</Say>
          <Eq x={960} y={390} center start={w(0, 'number')} tex={'\\text{root} \\times \\text{root}'} size={96} />
          <Say x={960} y={540} center start={w(0, 'call')} size={60} color={GRN}>that number is the root</Say>
        </Vis>
        <Vis a={e(1)} b={e(2)}>
          <Say x={150} y={355} start={w(1, 'squaring')} size={56} color={C.muted}>root</Say>
          <Tile x={390} y={330} v={2} size={90} start={w(1, 'root')} />
          <Tile x={490} y={330} v={3} size={90} start={w(1, 'root') + 4} />
          <Say x={150} y={505} start={w(1, 'doubled')} size={56} color={C.muted}>doubled</Say>
          {[2, 3, 2, 3].map((p, k) => (
            <Tile key={k} x={390 + k * 100} y={480} v={p} size={90} start={w(1, 'doubled') + 4 * k} />
          ))}
          <Say x={930} y={360} start={w(1, 'at most six')} size={60}>doubled: at most 6</Say>
          <Say x={930} y={460} start={w(1, 'at most three')} size={60}>root: at most 3 of each</Say>
        </Vis>
        <Vis a={e(2)}>
          {[2, 2, 2, 3, 3, 3].map((p, k) => (
            <Tile key={k} x={150 + k * 100} y={290} v={p} size={90} start={(k < 3 ? w(2, 'three') : w(2, 'three', 1)) + 5 * (k % 3)} />
          ))}
          <Eq x={780} y={285} start={w(2, 'two hundred')} tex={'= 216'} size={84} />
          <Tag x={150} y={420} start={w(2, 'root')} color={GRN} size={56}>root is a factor of 216</Tag>
          <Say x={150} y={540} start={w(3, 'zero')} size={58}>0 to 3 of each</Say>
          <Eq x={150} y={620} start={w(3, 'four')} tex={'4 \\times 4 = 16 \\text{ roots}'} size={84} color={GC} />
          <Verdict x={150} y={750} start={w(3, 'same')} ok text="16 squares, same as before" size={56} />
        </Vis>
      </Vis>

      {/* cubes */}
      <Vis a={e(4)} b={e(6)}>
        <Vis b={e(5)}>
          <Say x={150} y={270} start={w(4, 'root')} size={60}>root used 3 times</Say>
          {[0, 1, 2].map((g) => (
            <div key={g}>
              <Tile x={150 + g * 290} y={360} v={2} size={90} start={w(4, 'used') + 8 * g} />
              <Tile x={250 + g * 290} y={360} v={3} size={90} start={w(4, 'used') + 8 * g} />
              {g < 2 && times(150 + g * 290 + 235, 362, w(4, 'used') + 8 * g)}
            </div>
          ))}
          <Say x={150} y={520} start={w(4, 'tripled')} size={60}>tripled: at most 6</Say>
          <Say x={150} y={620} start={w(4, 'two or')} size={60}>root: at most 2 of each</Say>
        </Vis>
        <Vis a={e(5)}>
          <Eq x={150} y={300} start={w(5, 'thirty-six')} tex={'2 \\times 2 \\times 3 \\times 3 = 36'} size={76} />
          <Tag x={1060} y={312} start={w(5, 'its')} color={VIO} size={52}>its factors:</Tag>
          {roots.map((r, k) => (
            <Tile key={r} x={130 + k * 185} y={480} v={r} size={140} fs={60} color={VC} start={rootAt(k)} />
          ))}
          <Tag x={150} y={690} start={w(5, 'nine', 1)} color={VIO} size={60}>9 cube factors</Tag>
        </Vis>
      </Vis>

      {/* both */}
      <Vis a={e(6)} b={e(8)}>
        <Vis b={e(7)}>
          <Say x={150} y={270} start={w(6, 'multiple')} size={60}>every count: a multiple of 6</Say>
          <Say x={150} y={360} start={w(6, 'root')} size={60}>so the root is used 6 times</Say>
        </Vis>
        {[0, 1, 2, 3, 4, 5].map((g) => (
          <div key={g}>
            <Tile x={150 + g * 270} y={450} v={2} size={80} start={w(6, 'used') + 4 * g} />
            <Tile x={238 + g * 270} y={450} v={3} size={80} start={w(6, 'used') + 4 * g} />
            {g < 5 && times(150 + g * 270 + 219, 447, w(6, 'used') + 4 * g)}
          </div>
        ))}
        <Vis a={e(7)}>
          <Say x={150} y={580} start={w(7, 'at most')} size={60}>at most one 2 and one 3</Say>
          {[1, 2, 3, 6].map((r, k) => (
            <Tile key={r} x={150 + k * 185} y={670} v={r} size={140} fs={60} color={AC} start={w(7, ['one', 'two', 'three', 'six'][k], [2, 1, 1, 0][k])} />
          ))}
          <Tag x={950} y={700} start={w(7, 'four')} color={AMB} size={60}>4 in both</Tag>
        </Vis>
      </Vis>

      {/* sum */}
      <Vis a={e(8)}>
        <Eq x={960} y={330} center start={w(8, 'sixteen')} tex={`{\\color{${GC}}16} + {\\color{${VC}}9} - {\\color{${AC}}4}`} size={110} />
        <Eq x={1310} y={330} start={w(8, 'twenty-one')} tex={'= 21'} size={110} />
        <Eq x={620} y={560} start={w(8, 'forty-nine')} tex={'49 - 21 ='} size={110} />
        <Eq x={1220} y={560} start={w(8, 'twenty-eight')} tex={'28'} size={110} color={OK} />
        <MarkIcon ok size={90} x={1400} y={580} start={w(8, 'twenty-eight')} />
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ a: number; b?: number; color?: string; children: React.ReactNode }> = ({ a, b, color = ERR, children }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, height: 680, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${color}`, background: 'rgba(255,255,255,0.7)' }} />
    {children}
  </Vis>
);
const ChoiceChip: React.FC<{ x: number; y: number; letter: string; value: number; start: number }> = ({ x, y, letter, value, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 24, border: `6px solid ${ERR}`, padding: '10px 40px', fontSize: 92, fontWeight: 900, ...fadeUp(f, start, 10) }}>
      <span style={{ color: C.muted, fontSize: 64, marginRight: 18 }}>{letter}</span>
      {value}
    </div>
  );
};
const TG = { n: 7, sp: 56, ox: 1340, oy: 650, r: 16 };
const Traps: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, nth = 0) => wf(scene, l, p, nth);
  const e = (l: number) => L(scene, l);
  const done: Rule[] = [SQ_DONE, CU_DONE];
  return (
    <Bg>
      <TrapCard a={e(0)} b={e(1)}>
        <ChoiceChip x={150} y={200} letter="A" value={21} start={w(0, 'twenty-one')} />
        <Grid {...TG} dotAt={() => -100} rules={[{ kind: 'fill', test: evenEven, at: w(0, 'squares') }, { kind: 'ring', test: cubeCube, at: w(0, 'cubes') }, { kind: 'plain', test: neither, at: w(0, 'others') }]} />
        <Verdict x={150} y={420} start={w(0, 'themselves')} text="that is the squares and cubes" size={60} />
        <Tag x={150} y={580} start={w(0, 'we want')} color={GREY} size={60}>we want the other dots</Tag>
      </TrapCard>
      <TrapCard a={e(1)} b={e(2)}>
        <ChoiceChip x={150} y={200} letter="B" value={24} start={w(1, 'twenty-four')} />
        <Grid {...TG} dotAt={() => -100} rules={[...done, { kind: 'amber', test: corner6, at: w(1, 'that takes') }]} />
        <Eq x={150} y={400} start={w(1, 'nine')} tex={'49 - 16 - 9 = 24'} size={88} />
        <Verdict x={150} y={570} start={w(1, 'that takes')} text="4 dots taken away twice" size={60} />
      </TrapCard>
      <TrapCard a={e(2)} b={e(3)}>
        <Grid {...TG} dotAt={() => -100} rules={[...done, { kind: 'amber', test: corner6, at: -100 }]} />
        <Eq x={150} y={210} start={w(2, 'put')} tex={'24 + 4 = 28'} size={92} />
        <MarkIcon ok size={80} x={745} y={222} start={w(2, 'twenty-eight')} />
        <ChoiceChip x={150} y={390} letter="D" value={32} start={w(2, 'choice')} />
        <Eq x={150} y={570} start={w(2, 'thirty-two')} tex={'24 + 4 + 4 = 32'} size={92} />
        <Verdict x={150} y={715} start={w(2, 'what')} text="4 dots put back twice" size={60} />
      </TrapCard>
      <TrapCard a={e(3)}>
        <ChoiceChip x={150} y={200} letter="E" value={36} start={w(3, 'thirty-six')} />
        <Vis b={e(4)}>
          <Grid {...TG} n={6} ox={TG.ox + TG.sp} oy={TG.oy - TG.sp} dotAt={() => -100} />
        </Vis>
        <Vis a={e(4)}>
          <Grid {...TG} dotAt={(a, b) => (a === 0 || b === 0 ? w(4, 'zero') + a + b : -100)} rules={[{ kind: 'fill', test: evenEven, at: w(4, 'squares') }, { kind: 'ring', test: cubeCube, at: w(4, 'cubes') }]} />
        </Vis>
        <Eq x={150} y={400} start={w(3, 'six')} tex={'6 \\times 6 = 36'} size={92} />
        <Verdict x={150} y={560} start={w(3, 'stopped')} text="forgot zero, and stopped" size={60} />
        <Eq x={720} y={400} start={w(4, 'seven')} tex={'\\rightarrow\\ 7 \\times 7'} size={92} color={OK} />
        <Tag x={150} y={680} start={w(4, 'still')} color={GREY} size={56}>and still take away</Tag>
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string) => wf(scene, l, p);
  const f = useCurrentFrame();
  return (
    <Bg>
      <Card x={120} y={180} w={1680} start={0} style={{ fontSize: 62, fontWeight: 600, lineHeight: 1.35, padding: '30px 40px' }}>
        How many factors of <Tex tex="10^9" size={72} />
        <span style={{ color: C.muted, opacity: ease(f, w(0, 'ten'), 12) }}> = 1,000,000,000</span> are <Mark on={w(1, 'neither')}>neither</Mark> perfect squares nor perfect cubes?
      </Card>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
        <Tile key={k} x={430 + k * 120} y={560} v={10} size={100} fs={54} start={w(0, 'nine tens') + 3 * k} />
      ))}
    </Bg>
  );
};

// ---------- variant-answer ----------
const VG = { n: 10, sp: 56, ox: 300, oy: 688, r: 16 };
const VA: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, nth = 0) => wf(scene, l, p, nth);
  const e = (l: number) => L(scene, l);
  const ans = w(5, 'sixty-three');
  const fade = w(4, 'leaves');
  const bands: Band[] = [
    { kind: 'col', idx: [0, 2, 4, 6, 8], color: GRN, at: w(1, 'zero'), end: e(2) },
    { kind: 'row', idx: [0, 2, 4, 6, 8], color: GRN, at: w(1, 'eight'), end: e(2) },
    { kind: 'col', idx: [0, 3, 6, 9], color: VIO, at: w(2, 'zero'), end: e(3) },
    { kind: 'row', idx: [0, 3, 6, 9], color: VIO, at: w(2, 'nine'), end: e(3) },
    { kind: 'col', idx: [0, 6], color: AMB, at: w(3, 'zero'), end: e(4) },
    { kind: 'row', idx: [0, 6], color: AMB, at: w(3, 'six'), end: e(4) },
  ];
  const rules: Rule[] = [
    { kind: 'fill', test: evenEven, at: w(1, 'five'), stagger: 0.3 },
    { kind: 'ring', test: cubeCube, at: w(2, 'four'), stagger: 0.3 },
    { kind: 'amber', test: corner6, at: w(3, 'two times') },
    { kind: 'plain', test: neither, at: fade },
  ];
  const X0 = 900;
  return (
    <Bg>
      <Confetti x={1450} y={700} start={ans} seed={37} />
      <Grid {...VG} dotAt={(a, b) => w(0, 'ten') + (a + b) % 5} rules={rules} bands={bands} dim={{ at: fade, keep: neither }} xLabels={w(0, 'ten')} yLabels={w(0, 'ten')} titles={w(0, 'ten')} yTitle="number of fives" />
      <Say x={X0} y={200} start={w(0, 'nine')} size={60}>
        <span style={{ color: BLU }}>nine twos</span> × <span style={{ color: PNK }}>nine fives</span>
      </Say>
      <Eq x={X0} y={300} start={w(0, 'one hundred')} tex={'10 \\times 10 = 100 \\text{ factors}'} size={72} />
      <Vis a={e(1)} b={e(2)}>
        <Say x={X0} y={470} start={w(1, 'zero')} size={60} color={GRN}>even: 0, 2, 4, 6, 8</Say>
        <Eq x={X0} y={590} start={w(1, 'twenty-five')} tex={'5 \\times 5 = 25'} size={84} color={GC} />
      </Vis>
      <Vis a={e(2)} b={e(3)}>
        <Say x={X0} y={470} start={w(2, 'zero')} size={60} color={VIO}>0, 3, 6, 9</Say>
        <Eq x={X0} y={590} start={w(2, 'sixteen')} tex={'4 \\times 4 = 16'} size={84} color={VC} />
      </Vis>
      <Vis a={e(3)} b={e(4)}>
        <Say x={X0} y={450} start={w(3, 'even')} size={56}>even AND a multiple of 3:</Say>
        <Say x={X0} y={540} start={w(3, 'zero')} size={68} color={AC}>0 or 6</Say>
      </Vis>
      <Eq x={X0} y={650} start={w(3, 'two times')} end={w(4, 'thirty-seven')} tex={'2 \\times 2'} size={84} color={AC} />
      <Eq x={X0 + 240} y={650} start={w(3, 'four')} end={w(4, 'thirty-seven')} tex={'= 4'} size={84} color={AC} />
      <Eq x={X0} y={460} start={w(4, 'twenty-five')} tex={`{\\color{${GC}}25} + {\\color{${VC}}16} - {\\color{${AC}}4}`} size={86} />
      <Eq x={X0 + 560} y={460} start={w(4, 'thirty-seven')} tex={'= 37'} size={86} />
      <Eq x={X0} y={600} start={w(4, 'one hundred')} tex={'100 - 37 ='} size={86} />
      <Eq x={X0 + 530} y={600} start={fade} end={ans - 8} tex={'?'} size={86} color={GREY} />
      <Eq x={X0 + 530} y={600} start={ans} tex={'63'} size={86} color={OK} />
      <MarkIcon ok size={70} x={X0 + 680} y={615} start={ans} />
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string) => wf(scene, l, p);
  const card = (y: number, start: number, color: string, t: string) => (
    <Card x={300} y={y} w={1320} start={start} color={color} style={{ fontSize: 60, fontWeight: 800, padding: '16px 34px' }}>{t}</Card>
  );
  return (
    <Bg>
      {card(170, w(0, 'even'), GRN, 'squares: even counts')}
      {card(310, w(0, 'multiples'), VIO, 'cubes: multiples of 3')}
      {card(450, w(0, 'subtract'), AMB, 'subtract the overlap')}
      {card(640, w(1, 'count'), PLAIN, 'neither = all − (squares or cubes)')}
      <SignOff start={w(2, 'bye') - 6} text="Bye for now!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-grid': Sol1Grid,
  'sol1-squares': Sol1Squares,
  'sol1-cubes': Sol1Cubes,
  'sol1-both': Sol1Both,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const dots: [number, number, string][] = [
    [110, 370, 'g'], [250, 370, 'p'], [390, 370, 'v'], [530, 370, 'p'],
    [180, 474, 'p'], [320, 474, 'g'], [460, 474, 'p'],
    [110, 578, 'v'], [250, 578, 'p'], [390, 578, 'g'], [530, 578, 'p'],
  ];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Neither</span>, <span key="b" style={{ color: ERR }}>one?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <text x={320} y={230} textAnchor="middle" fontSize={260} fontWeight={900} fill={C.ink}>
          6<tspan dy={-110} fontSize={160}>6</tspan>
        </text>
        {dots.map(([x, y, k], i) => (
          <g key={i}>
            {k === 'v' && <circle cx={x} cy={y} r={50} fill="none" stroke={VIO} strokeWidth={10} />}
            <circle cx={x} cy={y} r={38} fill={k === 'g' ? GRN : k === 'p' ? PLAIN : '#d3d8e4'} />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
