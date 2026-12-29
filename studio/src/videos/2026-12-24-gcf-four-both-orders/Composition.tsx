import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-gcf-four-both-orders';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const BIG = 1e9;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json); throws if the phrase is not there. */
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
const from = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (answer chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small helpers ----------

const Ex: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; center?: boolean }> = ({ x, y, tex, size = 64, color = C.ink, start, center }) => {
  const f = useCurrentFrame();
  const style: React.CSSProperties = center
    ? { position: 'absolute', left: 0, width: 1920, top: y, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }
    : { position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) };
  return (
    <div style={style}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A full-stage layer that is visible from `show` until `hide` (frames in the scene). */
const Grp: React.FC<{ show?: number; hide?: number; to?: number; children: React.ReactNode }> = ({ show = 0, hide = BIG, to = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 10) * (1 - ease(f, hide, 10) * (1 - to));
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; color: string; label: string; start: number; size?: number; op?: number }> = ({ x, y, w = 150, h = 92, color, label, start, size = 56, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, opacity: op, boxShadow: '0 6px 16px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>
      {/^[abxy]$/.test(label) ? <Tex tex={label} size={size + 10} color="#fff" /> : label}
    </div>
  );
};

/** A maths chip (white rounded box) that can be struck out in red or ticked in green. */
const MathChip: React.FC<{ x: number; y: number; w: number; tex: string; start: number; size?: number; strikeAt?: number; goodAt?: number; op?: number }> = ({ x, y, w, tex, start, size = 64, strikeAt = BIG, goodAt = BIG, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  const k = ease(f, strikeAt, 10);
  const g = ease(f, goodAt, 10);
  if (s <= 0) return null;
  const h = 100;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: g > 0 ? `rgba(33,196,93,${0.10 + 0.12 * g})` : C.card, border: `${k > 0 || g > 0 ? 6 : 3}px solid ${k > 0 ? C.red : g > 0 ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: op, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      <div style={{ opacity: 1 - 0.55 * k }}>
        <Tex tex={tex} size={size} />
      </div>
      {k > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: -6, top: -6, overflow: 'visible' }}>
          <line x1={14} y1={h - 10} x2={14 + (w - 28) * k} y2={h - 10 - (h - 20) * k} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

const VT: React.FC<{ v: string; size: number }> = ({ v, size }) => <Tex tex={v} size={size} color={C.violet} />;

// ---------- the pair card ----------

const PairCard: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  start: number;
  a: string;
  aAt?: number;
  b: string;
  bAt?: number;
  row?: string;
  ghost?: boolean;
  bad?: number;
  color?: string;
}> = ({ x, y, w = 430, h = 130, start, a, aAt = 0, b, bAt = 0, row, ghost, bad = BIG, color = C.line }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  const red = f >= bad;
  const num = (n: string, t: number) => <span style={{ color: f >= t ? C.ink : C.muted }}>{f >= t ? n : '?'}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${s})`, borderRadius: 26, background: red ? '#fff0f0' : ghost ? 'rgba(255,255,255,0.4)' : C.card, border: `${red ? 6 : 4}px ${ghost ? 'dashed' : 'solid'} ${red ? C.red : ghost ? C.muted : color}`, opacity: ghost ? 0.7 : 1, boxShadow: ghost ? 'none' : '0 8px 24px rgba(30,40,80,0.09)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: row ? 74 : 64, fontWeight: 900, lineHeight: 1.15 }}>
        ({num(a, aAt)}, {num(b, bAt)})
      </div>
      {row && <Tex tex={row} size={56} />}
    </div>
  );
};

// ---------- the question card and choices ----------

const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; variant?: boolean; lines?: 2 | 3; m1?: number; m2?: number; m3?: number; start: number; pad?: string }> = ({ x, y, w, size, variant, lines, m1 = BIG, m2 = BIG, m3 = BIG, start, pad = '32px 44px' }) => {
  const f = useCurrentFrame();
  const [g, l] = variant ? ['10', '720'] : ['4', '240'];
  const nb: React.CSSProperties = { whiteSpace: 'nowrap' };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: pad, fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      How many <Mark on={m1}>ordered pairs <span style={nb}>(<VT v="a" size={size} />, <VT v="b" size={size} />)</span></Mark> of positive {variant ? 'whole numbers' : 'integers'} have{lines === 3 ? <br /> : ' '}
      <Mark on={m2}>greatest common factor <span style={nb}>{g}</span></Mark>{lines === 3 ? <br /> : ' '}and <Mark on={m3}>least common multiple <span style={nb}>{l}</span></Mark>?
    </div>
  );
};

const CHOICES = ['4', '6', '8', '12', '16'];

const ChoiceRow: React.FC<{ x: number; y: number; scale: number; start: (i: number) => number; hi?: number; hiAt?: number; pulse?: number[] }> = ({ x, y, scale, start, hi = -1, hiAt = BIG, pulse }) => {
  const f = useCurrentFrame();
  const g = ease(f, hiAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {CHOICES.map((c, i) => {
        const on = i === hi ? g : 0;
        const t = pulse ? f - pulse[i] : -1;
        const p = t >= 0 && t < 18 ? 1 + 0.14 * Math.sin((t / 18) * Math.PI) : 1;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), scale: String(p), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
            {on > 0 && ' ✓'}
          </div>
        );
      })}
    </div>
  );
};

/** Cards a and b that trade places (half an orbit) at each frame in `swaps`. */
const SwapCards: React.FC<{ cx: number; cy: number; r: number; size: number; swaps: number[]; dur?: number; start?: number }> = ({ cx, cy, r, size, swaps, dur = 26, start = 0 }) => {
  const f = useCurrentFrame();
  const th = Math.PI * swaps.reduce((n, t) => n + ease(f, t, dur), 0);
  const s = pop(f, start, 30);
  return (
    <>
      {['a', 'b'].map((v, i) => {
        const a = th + i * Math.PI;
        return (
          <div key={v} style={{ position: 'absolute', left: cx - r * Math.cos(a) - size / 2, top: cy - size * 0.55 * Math.sin(a) - size / 2, width: size, height: size, borderRadius: size * 0.18, background: i ? '#efecff' : C.card, border: `5px solid ${C.violet}`, boxShadow: '0 10px 30px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>
            <VT v={v} size={size * 0.72} />
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const clue = wf(scene, 0, 'two', 1);
  return (
    <>
      <SwapCards cx={960} cy={350} r={250} size={230} swaps={[8, wf(scene, 0, 'order'), wf(scene, 0, 'how many')]} start={-40} />
      {[1, 2].map((n) => (
        <div key={n} style={{ position: 'absolute', left: n === 1 ? 500 : 990, top: 580, width: 430, height: 120, borderRadius: 30, background: n === 1 ? C.primary : C.blue, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, clue + n * 5 - 5, 30)})` }}>clue {n}: ?</div>
      ))}
      <Text x={960} y={735} w={1400} size={68} weight={900} color={C.violet} align="center" style={fadeUp(f, wf(scene, 0, 'how many'))}>
        how many ordered pairs?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PromptCard lines={3} x={130} y={150} w={1660} size={60} m1={wf(scene, 1, 'ordered')} m2={wf(scene, 2, 'greatest')} m3={wf(scene, 2, 'least')} start={4} />
      <Text x={960} y={515} w={1500} size={50} weight={800} color={C.muted} align="center" style={fadeUp(f, wf(scene, 1, 'positive'))}>
        positive integers = positive whole numbers
      </Text>
      <ChoiceRow x={450} y={650} scale={1.3} start={(i) => 8 + i * 4} pulse={['four', 'six', 'eight', 'twelve', 'sixteen'].map((w) => wf(scene, 3, w))} />
    </>
  );
};

const DefRow: React.FC<{ y: number; color: string; short: string; start: number; children: React.ReactNode }> = ({ y, color, short, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, height: 92, display: 'flex', alignItems: 'center', gap: 28, fontSize: 50, fontWeight: 700, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <span style={{ background: color, color: '#fff', borderRadius: 22, padding: '6px 28px', fontWeight: 900 }}>{short}</span>
      <span>{children}</span>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (p: string) => wf(scene, 2, p);
  return (
    <>
      <PromptCard x={100} y={130} w={1720} size={50} pad="14px 36px" start={0} />
      <ChoiceRow x={100} y={330} scale={1} start={() => 0} />
      <DefRow y={432} color={C.primary} short="GCF" start={wf(scene, 0, 'greatest')}>
        the biggest number that goes into both <VT v="a" size={52} /> and <VT v="b" size={52} />
      </DefRow>
      <DefRow y={532} color={C.blue} short="LCM" start={wf(scene, 1, 'least')}>
        the smallest positive number both <VT v="a" size={52} /> and <VT v="b" size={52} /> go into
      </DefRow>
      <Grp show={c('ordered')}>
        <SwapCards cx={330} cy={735} r={130} size={120} swaps={[c('swapping')]} dur={40} start={c('ordered')} />
        <Text x={620} y={665} w={700} size={56} weight={900} color={C.violet} style={{ opacity: ease(f, c('gives'), 10) }}>
          swapped = a new pair
        </Text>
        <Text x={620} y={745} w={900} size={50} weight={700} color={C.muted} style={{ opacity: ease(f, c('unless'), 12) }}>
          unless <VT v="a = b" size={52} />
        </Text>
      </Grp>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={100} y={150} w={1190} size={56} start={4} />
    <ChoiceRow x={100} y={650} scale={1.15} start={() => 6} />
    <Countdown scene={scene} seconds={5} x={1570} y={490} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PromptCard x={100} y={150} w={1190} size={56} variant start={4} />
      <Text x={100} y={670} w={1100} size={60} weight={900} color={C.violet} style={fadeUp(f, 10)}>Same idea. New numbers!</Text>
      <Countdown scene={scene} seconds={5} x={1570} y={490} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------

const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L2 = from(scene, 2);
  const L3 = c(3, 'needs') - 8; // the 'too big' picture stays until here
  const merge = ease(f, c(2, 'twelve'), 14);
  const eq = (v: string, y: number, w: string, start: number) => (
    <>
      <div style={{ position: 'absolute', left: 200, top: y - 6, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
        <Tex tex={T`\phantom{${v}} = \textcolor{#0cc281}{4} \times \textcolor{#7b61ff}{${w}}`} size={76} />
      </div>
      <Ex x={200} y={y - 6} tex={v} size={76} color={C.violet} start={0} />
      <Tile x={760} y={y} color={C.primary} label="4" start={c(0, 'four')} />
      <Tile x={926} y={y} color={C.violet} label={w} start={c(0, w)} />
    </>
  );
  return (
    <>
      <Grp hide={L3 - 6}>
        {eq('a', 142, 'x', c(0, 'a as'))}
        {eq('b', 262, 'y', c(0, 'b as'))}
        <Pill x={200} y={395} color={C.violet} style={{ fontSize: 56, ...fadeUp(f, c(1, "can't")) }}>
          <Tex tex="x" size={56} color="#fff" /> and <Tex tex="y" size={56} color="#fff" /> share no factor bigger than 1
        </Pill>
      </Grp>
      <Grp show={L2} hide={L3 - 6}>
        {['a', 'b'].map((v, i) => (
          <div key={v}>
            <Ex x={200} y={550 + i * 120} tex={v} size={72} color={C.violet} start={L2} />
            {merge < 1 && <Tile x={300} y={545 + i * 120} color={C.primary} label="4" start={c(2, 'both')} op={1 - merge} />}
            {merge < 1 && <Tile x={466} y={545 + i * 120} color={C.red} label="3" start={c(2, 'three')} op={1 - merge} />}
            {merge > 0 && <Tile x={300} y={545 + i * 120} w={316} color={C.red} label="12" start={c(2, 'twelve')} op={merge} />}
          </div>
        ))}
        <Text x={700} y={552} w={1150} size={56} weight={800} style={{ opacity: ease(f, c(2, 'would'), 10) }}>
          12 goes into both <VT v="a" size={58} /> and <VT v="b" size={58} />
        </Text>
        <Pill x={700} y={660} color={C.red} style={{ fontSize: 56, ...fadeUp(f, c(2, 'too')) }}>
          GCF too big ✗
        </Pill>
      </Grp>
      <Grp show={L3 + 2}>
        <Text x={200} y={140} w={1000} size={56} weight={900} color={C.muted} style={fadeUp(f, c(3, 'needs'))}>
          the LCM needs
        </Text>
        <Tile x={200} y={235} w={220} h={120} size={72} color={C.primary} label="4" start={c(3, 'four')} />
        <Tile x={436} y={235} w={300} h={120} size={72} color={C.violet} label="x" start={c(3, 'x')} />
        <Tile x={752} y={235} w={300} h={120} size={72} color={C.violet} label="y" start={c(3, 'y')} />
        <Ex x={200} y={400} tex={T`\text{LCM} = \textcolor{#0cc281}{4} \times \textcolor{#7b61ff}{x} \times \textcolor{#7b61ff}{y}`} size={80} start={c(4, 'four')} />
        <Ex x={200} y={540} tex={T`4 \times \textcolor{#7b61ff}{xy} = 240`} size={80} start={c(5, 'four')} />
        <Ex x={200} y={680} tex={T`\textcolor{#7b61ff}{xy} = 240 \div 4`} size={80} start={c(5, 'divide')} />
        <Ex x={766} y={680} tex={T`= 60`} size={80} start={c(5, 'sixty')} />
      </Grp>
    </>
  );
};

// Packs: one colour per prime.
const P2 = C.blue;
const P3 = C.amber;
const P5 = '#d0509a';

/** A tile that moves through keyframes [frame, x, y]; visible from the first one until `hide`. */
const Pack: React.FC<{ n: string; color: string; keys: [number, number, number][]; hide?: number; pulseAt?: number }> = ({ n, color, keys, hide = BIG, pulseAt = BIG }) => {
  const f = useCurrentFrame();
  if (f >= hide) return null;
  let [, x, y] = keys[0];
  for (const [t, nx, ny] of keys.slice(1)) {
    const p = ease(f, t, 16);
    x += (nx - x) * p;
    y += (ny - y) * p;
  }
  const t = f - pulseAt;
  const k = t >= 0 && t < 18 ? 1 + 0.18 * Math.sin((t / 18) * Math.PI) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 120, height: 92, transform: `scale(${k})` }}>
      <Tile x={0} y={0} w={120} color={color} label={n} start={keys[0][0]} />
    </div>
  );
};

const Tray: React.FC<{ x: number; y: number; name: string; start: number; hot?: boolean; bad?: boolean; w?: number }> = ({ x, y, name, start, hot, bad, w = 560 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 220, borderRadius: 34, background: bad ? '#fff0f0' : hot ? '#efecff' : C.card, border: `5px solid ${bad ? C.red : hot ? C.violet : C.line}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 30, top: 0 }}>
        <VT v={name} size={64} />
      </div>
    </div>
  );
};

const Ways: React.FC<{ cx: number; y: number; start: number }> = ({ cx, y, start }) => {
  const f = useCurrentFrame();
  return (
    <Text x={cx} y={y} w={240} size={50} weight={900} align="center" style={fadeUp(f, start)}>
      2 ways
    </Text>
  );
};

const Sol1Packs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const [L1, L6] = [1, 6].map((i) => from(scene, i));
  const ROW = 140;
  const TY = 460; // tiles in the trays
  const four = c(2, 'four');
  const back = c(2, 'three'); // the red 'share a 2' stays until here
  const share = f >= c(1, 'would') && f < back;
  const send = c(6, 'send');
  const deal = L6 + 2;
  const trip = (two: number, n: number, hx: number, slot: number): [number, number, number][] => [
    [two, 150 + slot * 150, TY],
    [n, 770 + slot * 150, TY],
    [n + 24, hx, ROW],
  ];
  const split = c(1, 'split');
  const B = lineEnd(scene, 5);
  const times = (x: number, start: number, hide = BIG) =>
    f < hide && <div style={{ position: 'absolute', left: x, top: ROW, width: 50, textAlign: 'center', fontSize: 60, fontWeight: 900, lineHeight: '92px', opacity: ease(f, start, 8) }}>×</div>;
  const val = (x: number, tex: string, show: number, hide = BIG) =>
    f < hide && (
      <div style={{ position: 'absolute', left: x, width: 560, top: 615, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, show) }}>
        <Tex tex={tex} size={60} />
      </div>
    );
  return (
    <>
      <Ex x={60} y={ROW + 2} tex={T`\textcolor{#7b61ff}{xy} = 60 =`} size={62} start={0} />
      {times(550, c(0, 'two', 1), c(1, 'together'))}
      {times(720, c(0, 'three'), split)}
      {times(890, c(0, 'five'), split)}
      {times(605, four + 8, c(3, 'two'))}
      {times(845, four + 8, c(3, 'two'))}
      <Tray x={100} y={360} name="x" start={L1} hot={f >= c(2, 'x') && f < c(2, 'x') + 26} bad={share} />
      <Tray x={720} y={360} name="y" start={L1 + 4} hot={f >= c(2, 'y') && f < c(2, 'y') + 26} bad={share} />
      {/* the two 2s: side by side, split over the trays, back, then one pack */}
      <Pack n="2" color={P2} hide={four + 4} keys={[[c(0, 'two'), 430, ROW], [c(1, 'together'), 452, ROW], [split, 320, TY], [back, 420, ROW], [four - 12, 450, ROW]]} />
      <Pack n="2" color={P2} hide={four + 4} keys={[[c(0, 'two', 1), 600, ROW], [c(1, 'together'), 578, ROW], [split, 940, TY], [back, 546, ROW], [four - 12, 450, ROW]]} />
      <Pack n="4" color={P2} keys={[[four, 450, ROW], ...trip(c(3, 'two'), c(3, 'four'), 450, 0), [deal, 770, TY], [send, 150, TY]]} />
      <Pack n="5" color={P5} pulseAt={c(2, 'five')} keys={[[c(0, 'five'), 940, ROW], [back, 930, ROW], ...trip(c(3, 'two', 2), c(3, 'five'), 930, 2), [deal + 10, 920, TY], [send, 300, TY]]} />
      {/* the 3 dips under the others when the packs cross */}
      <Pack n="3" color={P3} pulseAt={c(2, 'three', 1)} keys={[[c(0, 'three'), 770, ROW], [back, 690, ROW], ...trip(c(3, 'two', 1), c(3, 'three'), 690, 1), [deal + 5, 150, TY], [send, 460, 590], [send + 14, 770, TY]]} />
      {share && (
        <div style={{ position: 'absolute', left: 100, width: 1180, top: 610, textAlign: 'center' }}>
          <span style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>
            <Tex tex="x" size={56} color="#fff" /> and <Tex tex="y" size={56} color="#fff" /> share a 2 ✗
          </span>
        </div>
      )}
      <Text x={1110} y={ROW + 6} w={300} size={60} weight={900} color={C.muted} style={fadeUp(f, c(2, 'three packs'))}>
        3 packs
      </Text>
      <Ways cx={510} y={ROW + 104} start={c(3, 'two')} />
      <Ways cx={750} y={ROW + 104} start={c(3, 'two', 1)} />
      <Ways cx={990} y={ROW + 104} start={c(3, 'two', 2)} />
      {/* right column: the count */}
      <Ex x={1390} y={260} tex="2" size={84} start={c(4, 'two')} />
      <Ex x={1452} y={260} tex={T`\times\, 2`} size={84} start={c(4, 'times')} />
      <Ex x={1612} y={260} tex={T`\times\, 2`} size={84} start={c(4, 'times', 1)} />
      <Ex x={1390} y={375} tex={T`= 8`} size={96} color={C.green} start={c(5, 'eight')} />
      <Answer x={1720} y={500} value="C" start={B} chime={CHIME} />
      {/* both orders: x = 3, y = 4 × 5, then every pack crosses over */}
      {val(100, T`\textcolor{#7b61ff}{a} = 4 \times 3 = 12`, deal + 18, send + 4)}
      {val(720, T`\textcolor{#7b61ff}{b} = 4 \times 20 = 80`, deal + 18, send + 4)}
      {val(100, T`\textcolor{#7b61ff}{a} = 4 \times 20 = 80`, send + 24)}
      {val(720, T`\textcolor{#7b61ff}{b} = 4 \times 3 = 12`, send + 24)}
      <ChoiceRow x={420} y={735} scale={1.1} start={() => from(scene, 5)} hi={2} hiAt={B} />
    </>
  );
};

// ---------- Solution 2 ----------

const SPLITS: [number, number][] = [[1, 60], [2, 30], [3, 20], [4, 15], [5, 12], [6, 10]];
const REAL: [number, number][] = [[1, 60], [3, 20], [4, 15], [5, 12]];
const SX = [60, 510, 960, 1410];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L4 = from(scene, 4);
  const starts = [c(1, 'one'), c(1, 'two'), c(1, 'three'), c(1, 'four'), c(1, 'five'), c(1, 'six')];
  const cards = [
    [c(4, 'four', 2) - 8, c(4, 'four', 2), c(4, 'two hundred')],
    [c(4, 'twelve') - 8, c(4, 'twelve'), c(4, 'eighty')],
    [c(5, 'sixteen') - 8, c(5, 'sixteen'), c(5, 'sixty')],
    [c(5, 'twenty') - 8, c(5, 'twenty'), c(5, 'forty')],
  ];
  return (
    <>
      <Grp hide={from(scene, 1) + 10}>
        <Ex x={0} y={330} center tex={T`\textcolor{#7b61ff}{x} \times \textcolor{#7b61ff}{y} = 60`} size={96} start={4} />
      </Grp>
      {SPLITS.map(([p, q], i) => (
        <MathChip key={p} x={75 + i * 300} y={140} w={270} tex={T`${p} \times ${q}`} start={starts[i]} size={60} strikeAt={i === 1 ? c(3, 'share') : i === 5 ? c(3, 'ten') : BIG} goodAt={i % 4 === 1 ? BIG : c(4, 'left')} />
      ))}
      <Grp show={c(2, 'ten')} hide={c(3, 'so do') - 10}>
        <Text x={1710} y={250} w={270} size={64} weight={900} color={C.muted} align="center">⇅</Text>
        <MathChip x={1575} y={345} w={270} tex={T`10 \times 6`} start={c(2, 'ten')} size={60} op={0.5} />
      </Grp>
      <Text x={1090} y={362} w={470} size={52} weight={800} color={C.muted} style={{ opacity: ease(f, c(2, 'flip'), 10) * (1 - ease(f, c(3, 'so do') - 10, 10)) }}>
        just a flip of 6 × 10
      </Text>
      <Grp show={c(3, 'share')} hide={L4 - 4}>
        <Text x={510} y={255} w={360} size={56} weight={900} color={C.red} align="center">share a 2 ✗</Text>
      </Grp>
      <Grp show={c(3, 'ten')} hide={L4 - 4}>
        <Text x={1710} y={255} w={360} size={56} weight={900} color={C.red} align="center">share a 2 ✗</Text>
      </Grp>
      {REAL.map(([p, q], i) => (
        <div key={p}>
          <PairCard x={SX[i]} y={275} h={205} start={cards[i][0]} a={String(4 * p)} aAt={cards[i][1]} b={String(4 * q)} bAt={cards[i][2]} row={T`\textcolor{#0cc281}{4} \times (${p},\ ${q})`} />
          <Text x={SX[i] + 215} y={483} w={200} size={64} weight={900} color={C.violet} align="center" style={{ opacity: ease(f, c(6, 'two') + i * 3, 10) }}>⇅</Text>
          <PairCard x={SX[i]} y={575} start={c(6, 'two') + 6 + i * 4} a={String(4 * q)} b={String(4 * p)} color={C.violet} />
        </div>
      ))}
      <Ex x={90} y={724} tex={T`4 \times 2`} size={84} start={c(6, 'four')} />
      <Ex x={342} y={724} tex={T`= 8`} size={84} color={C.green} start={c(6, 'eight')} />
      <div style={{ position: 'absolute', left: 560, top: 722, width: 1280, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 30, padding: '8px 0', textAlign: 'center', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, c(7, 'pick')) }}>
        Want to see each pair? <span style={{ color: C.violet }}>List the splits.</span>
      </div>
    </>
  );
};

// ---------- traps ----------

const TrapHead: React.FC<{ letter: string; value: string; start: number; strikeAt: number }> = ({ letter, value, start, strikeAt }) => {
  const f = useCurrentFrame();
  const k = ease(f, strikeAt, 12);
  return (
    <div style={{ position: 'absolute', left: 90, top: 150, width: 360, height: 210, background: C.card, borderRadius: 32, border: `6px solid ${C.red}`, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, ...fadeUp(f, start) }}>
      <span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>{letter}</span>
      <span style={{ fontSize: 130, fontWeight: 900, color: C.red }}>{value}</span>
      {k > 0 && (
        <svg width={360} height={210} style={{ position: 'absolute', left: -6, top: -6 }}>
          <line x1={30} y1={184} x2={30 + 300 * k} y2={184 - 160 * k} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

const Big: React.FC<{ y: number; start: number; color?: string; children: React.ReactNode }> = ({ y, start, color = C.red, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 540, width: 1300, top: y, textAlign: 'center', fontSize: 60, fontWeight: 900, color, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const f = useCurrentFrame();
  const L = range(6).map((i) => from(scene, i));
  const row = (y: number, start: number, flip = false, strike = BIG) =>
    SPLITS.map(([p, q], i) => <MathChip key={`${y}${p}`} x={520 + i * 222} y={y} w={212} size={56} tex={flip ? T`${q} \times ${p}` : T`${p} \times ${q}`} start={start + i * 5} strikeAt={i === 1 ? strike : BIG} />);
  const keep = c(5, 'keep');
  const got = c(5, 'each');
  const E0 = c(4, 'sixteen'); // D's 'GCF 8' needs 2 s, so E takes over on its number
  const gcf8 = c(3, 'eight', 1);
  return (
    <>
      {/* A: one order only */}
      <Grp show={L[0]} hide={L[1] - 4}>
        <TrapHead letter="A" value="4" start={L[0] + 4} strikeAt={c(0, 'but')} />
        {REAL.map(([p, q], i) => (
          <div key={p}>
            <PairCard x={520 + i * 335} y={170} w={318} start={c(0, 'counts') + i * 5} a={String(4 * p)} b={String(4 * q)} />
            <PairCard ghost x={520 + i * 335} y={330} w={318} start={c(0, 'for each') + i * 2} a={String(4 * q)} b={String(4 * p)} />
          </div>
        ))}
        <Big y={500} start={c(0, 'only')}>one order only</Big>
        <Big y={590} start={c(0, 'for each')}>the swaps are missing</Big>
      </Grp>
      {/* B: all six splits, one order, no checks */}
      <Grp show={L[1]} hide={L[2] - 4}>
        <TrapHead letter="B" value="6" start={L[1] + 4} strikeAt={c(1, 'no')} />
        {row(180, c(1, 'kept'))}
        <Big y={350} start={c(1, 'in one')}>one order, no checks</Big>
      </Grp>
      {/* D: all six splits, both orders; then the pair that breaks it */}
      <Grp show={L[2]} hide={E0 - 4}>
        <TrapHead letter="D" value="12" start={L[2] + 4} strikeAt={gcf8} />
        {row(160, c(2, 'kept'), false, gcf8)}
        {row(280, c(2, 'both'), true, gcf8)}
        <Big y={400} start={c(2, 'both') + 24}><Tex tex={T`6 \times 2 = 12`} size={76} color={C.red} /></Big>
        <Ex x={430} y={575} tex={T`4 \times (2,\ 30)`} size={72} start={c(3, 'two')} />
        <Ex x={868} y={575} tex={T`\to`} size={72} color={C.muted} start={c(3, 'give')} />
        <PairCard x={975} y={555} w={400} start={c(3, 'give')} a="8" aAt={c(3, 'eight')} b="120" bAt={c(3, 'one hundred')} bad={gcf8} />
        <Pill x={1410} y={575} color={C.red} style={{ fontSize: 56, whiteSpace: 'nowrap', ...fadeUp(f, gcf8) }}>GCF 8 ✗</Pill>
      </Grp>
      {/* E: the two 2s as separate packs */}
      <Grp show={E0 - 4}>
        <TrapHead letter="E" value="16" start={E0 - 4} strikeAt={c(5, 'grows')} />
        <Grp hide={L[5] - 4}>
          {[['2', P2], ['2', P2], ['3', P3], ['5', P5]].map(([n, col], i) => (
            <div key={i}>
              <Tile x={640 + i * 280} y={170} w={160} h={110} size={72} color={col} label={n} start={i < 2 ? c(4, 'two') + i * 8 : c(4, 'separate') + i * 4} />
              <Ways cx={720 + i * 280} y={295} start={c(4, 'four packs') - 14} />
            </div>
          ))}
        </Grp>
        <Big y={715} start={c(4, 'two ways')}><Tex tex={T`2 \times 2 \times 2 \times 2 = 16`} size={80} color={C.red} /></Big>
        <Grp show={L[5]}>
          <Tray x={540} y={160} name="x" start={L[5]} bad={f >= got && f < keep} />
          <Tray x={1160} y={160} name="y" start={L[5]} bad={f >= got && f < keep} />
          <Pack n="2" color={P2} hide={keep + 16} keys={[[c(5, 'x'), 770, 265], [keep, 1070, 410]]} />
          <Pack n="2" color={P2} hide={keep + 16} keys={[[c(5, 'y'), 1390, 265], [keep, 1070, 410]]} />
          <Pack n="4" color={P2} keys={[[keep + 12, 1070, 410], [keep + 24, 770, 265]]} />
          <Big y={525} start={c(5, 'grows')}>both get a 2: the GCF grows ✗</Big>
          <Big y={610} start={keep} color={P2}>one pack, one side</Big>
        </Grp>
      </Grp>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => (
  <PromptCard lines={3} variant x={90} y={240} w={1740} size={56} m1={wf(scene, 0, 'ordered')} m2={wf(scene, 0, 'greatest')} m3={wf(scene, 0, 'least')} start={4} />
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const m8 = c(1, 'so do');
  const m9 = from(scene, 2);
  const eight = m8 + 14;
  const nine = m9 + 14;
  const pill = pop(f, c(4, 'four'), 30);
  const both = c(3, 'both');
  return (
    <>
      <Ex x={160} y={130} tex={T`720 \div 10`} size={76} start={c(0, 'divided')} />
      <Ex x={522} y={130} tex={T`= 72`} size={76} start={c(0, 'seventy two')} />
      <Ex x={900} y={130} tex={T`\textcolor{#7b61ff}{xy} = 72`} size={76} start={c(0, 'x times')} />
      <Ex x={1236} y={130} tex={T`= 8`} size={76} start={c(1, 'eight')} />
      <Ex x={1394} y={130} tex={T`\times\, 9`} size={76} start={c(1, 'nine')} />
      {/* 2, 2, 2 → 8 and 3, 3 → 9 */}
      {range(3).map((i) => (
        <Pack key={i} n="2" color={P2} hide={eight + 4} keys={[[c(1, 'three twos') + i * 5, 440 + i * 150, 260], [c(1, 'together'), 466 + i * 124, 260], [m8, 800, 260]]} />
      ))}
      {range(2).map((i) => (
        <Pack key={i} n="3" color={P3} hide={nine + 4} keys={[[c(1, 'so do') + i * 8, 1000 + i * 150, 260], [m9, 1000, 260]]} />
      ))}
      <Pack n="8" color={P2} keys={[[eight, 800, 260]]} />
      <Pack n="9" color={P3} keys={[[nine, 1000, 260]]} />
      <Ways cx={860} y={354} start={c(2, 'two ways')} />
      <Ways cx={1060} y={354} start={c(2, 'two ways') + 6} />
      <PairCard x={395} y={435} start={c(3, 'ten') - 6} a="10" b="720" bAt={c(3, 'seven')} />
      <PairCard x={1095} y={435} start={c(3, 'eighty') - 6} a="80" b="90" bAt={c(3, 'ninety')} />
      {[610, 1310].map((x) => (
        <Text key={x} x={x + 270} y={518} w={100} size={64} weight={900} color={C.violet} align="center" style={{ opacity: ease(f, both, 10) }}>⇅</Text>
      ))}
      <PairCard x={395} y={575} start={both} a="720" b="10" color={C.violet} />
      <PairCard x={1095} y={575} start={both + 6} a="90" b="80" color={C.violet} />
      <Ex x={480} y={722} tex={T`2 \times 2 =`} size={84} start={c(3, 'count')} />
      {pill > 0 && (
        <div style={{ position: 'absolute', left: 840, top: 722, width: 620, height: 106, borderRadius: 53, background: C.green, color: '#fff', fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pill})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>4 ordered pairs</div>
      )}
      <Sequence from={lineEnd(scene, 4)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const packs: [string, string][] = [['4', P2], ['3', P3], ['5', P5]];
  return (
    <>
      {[['a', 'x'], ['b', 'y']].map(([v, w], i) => (
        <div key={v}>
          <Tile x={540} y={140 + i * 130} w={200} h={106} size={68} color={C.violet} label={v} start={4 + i * 5} />
          <Ex x={790} y={142 + i * 130} tex={T`\div\ \textcolor{#0cc281}{4}`} size={84} start={c(0, 'divide')} />
          <Ex x={980} y={142 + i * 130} tex={T`=`} size={84} start={c(0, 'factor')} />
          <Tile x={1090} y={140 + i * 130} w={200} h={106} size={68} color={C.violet} label={w} start={c(0, 'factor')} />
        </div>
      ))}
      {packs.map(([n, col], i) => (
        <Tile key={n} x={610 + i * 250} y={490} w={200} h={130} size={84} color={col} label={n} start={c(1, 'whole') + i * 6} />
      ))}
      <Text x={960} y={670} w={1500} size={60} weight={900} align="center" style={fadeUp(f, c(1, 'one'))}>
        one pack for each different prime
      </Text>
      <SignOff start={at(scene, 2, 0.4)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': Sol1Split,
  'sol1-packs': Sol1Packs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): cards a and b trading places under the two clues; no pairs, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Swap', 'Them.', <span style={{ color: C.red }}>New Pair?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56 }}>
      <div style={{ display: 'flex', gap: 24 }}>
        {['GCF 4', 'LCM 240'].map((t, i) => (
          <div key={t} style={{ background: i ? C.blue : C.primary, color: '#fff', borderRadius: 28, padding: '12px 34px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        {['a', 'b'].map((v, i) => (
          <div key={v} style={{ order: i * 2, width: 220, height: 260, borderRadius: 40, background: i ? '#efecff' : C.card, border: `6px solid ${C.violet}`, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <VT v={v} size={170} />
          </div>
        ))}
        <div style={{ order: 1, fontSize: 120, fontWeight: 900, color: C.red, lineHeight: 1 }}>⇄</div>
      </div>
    </div>
  </ThumbFrame>
);
