import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, BLUE, Card, Chime, ChoiceRow, DT, ERR, Fx, GREY, GRN, MarkIcon, OK, Rw, SLUG, TICK, Tag, VIO, Vis, X } from './parts';
import WORDS from './words.json';

export { SLUG };

const INF = 1e9;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const GREYBG = '#eceef3';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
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
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;
const b = (s: string | number) => tc(BLUE, s);
const g = (s: string | number) => tc(GRN, s);
const am = (s: string | number) => tc(AMB, s);
const vi = (s: string | number) => tc(VIO, s);

// ---------- shared figure: the staircase ----------
const stairX = (cx: number, n: number, i: number, w = 130, gap = 20) => cx + (i - (n - 1) / 2) * (w + gap);

/** Centred line of text with its top at y. */
const Say: React.FC<{ x?: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = 960, y, start, size = 56, color = C.ink, children }) => (
  <Fx start={start} style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', fontSize: size, fontWeight: 900, color }}>
    {children}
  </Fx>
);

// ---------- question card ----------
const Prompt: React.FC<{ a?: number; b?: number; c?: number }> = ({ a = INF, b: bb = INF, c = INF }) => (
  <>
    How many <Mark on={a}>four-digit</Mark> <Mark on={bb}>even</Mark> numbers have digits that <Mark on={c}>increase from left to right</Mark>, like 1246?
  </>
);
const VPrompt = () => <>How many three-digit odd numbers have digits that rise from left to right, like 259?</>;
const QCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Card x={120} y={130} w={1680} start={-99} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 54, fontWeight: 600, lineHeight: 1.3 }}>
    {children}
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const even = wf(scene, 0, 'even');
  return (
    <Bg>
      {[0, 1, 2, 3].map((i) => (
        <DT key={i} x={stairX(960, 4, i, 190, 30)} y={610 - i * 75} w={190} h={220} size={140} t="?" start={i * 12 - 6} border={i === 3 && f >= even ? GRN : BLUE} color={i === 3 && f >= even ? GRN : BLUE} glow={i === 3 && f >= even ? 'rgba(12,194,129,0.4)' : undefined} />
      ))}
      <Tag x={stairX(960, 4, 3, 190, 30)} y={530} c start={even} color={GRN} size={60}>even</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const like = wf(scene, 1, 'like one');
  const digs = [wf(scene, 1, 'one', 0), wf(scene, 1, 'two'), wf(scene, 1, 'four', 1), wf(scene, 1, 'six')];
  return (
    <Bg>
      <QCard>
        <Prompt a={wf(scene, 1, 'four digit')} b={wf(scene, 1, 'even')} c={wf(scene, 1, 'increase')} />
      </QCard>
      <ChoiceRow cx={960} y={345} size={60} pulse={['thirty five', 'forty five', 'forty six', 'fifty six', 'sixty three'].map((p) => wf(scene, 2, p))} />
      {['1', '2', '4', '6'].map((t, i) => (
        <DT key={t} x={stairX(960, 4, i)} y={700 - i * 40} w={130} h={150} size={96} t={t} start={Math.max(like, digs[i] - 2)} />
      ))}
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rep = wf(scene, 0, 'no repeats');
  const zero = wf(scene, 0, 'no zero');
  const even = wf(scene, 1, 'even', 0);
  const p = ease(f, rep + 6, 16);
  const z = ease(f, zero, 16);
  const BASE = 636;
  const x = (i: number) => stairX(1060, 4, i);
  const back = f >= even;
  return (
    <Bg>
      <QCard>
        <Prompt />
      </QCard>
      <ChoiceRow cx={960} y={330} size={52} />
      {['1', '2', '4', '6'].map((t, i) => {
        const isRep = i === 2 && !back;
        const grey = isRep && p > 0.5;
        const lit = i === 3 && back;
        return (
          <DT key={i} x={x(i)} y={isRep ? interpolate(p, [0, 1], [BASE - 80, BASE - 40]) : BASE - i * 40} w={130} h={150} size={96} t={grey ? '2' : t}
            color={grey ? GREY : lit ? GRN : BLUE} bg={grey ? GREYBG : '#fff'} border={lit ? GRN : undefined} glow={lit ? 'rgba(12,194,129,0.4)' : undefined} />
        );
      })}
      <Vis b={even}>
        <MarkIcon ok={false} x={x(2) - 32} y={BASE + 46} start={rep + 18} size={64} />
        <Tag x={x(2)} y={BASE + 118} c start={rep} color={ERR} size={48}>no repeats</Tag>
        <DT x={x(0) - 210} y={BASE + 30} w={130} h={150} size={96} t="0" color={GREY} bg={GREYBG} o={z} />
        <div style={{ position: 'absolute', left: x(0) - 290, top: BASE + 27, width: 160 * ease(f, wf(scene, 0, 'front'), 12), height: 6, background: ERR, borderRadius: 3 }} />
        <Tag x={x(0) - 210} y={BASE + 118} c start={zero} color={ERR} size={48}>no zero</Tag>
      </Vis>
      <Tag x={x(3)} y={BASE - 20} c start={wf(scene, 1, 'even', 1)} color={GRN} size={56}>even</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px', fontSize: 52, fontWeight: 600, lineHeight: 1.3 }}>
      <Prompt />
    </Card>
    <ChoiceRow cx={710} y={440} size={48} starts={4} />
    {['1', '2', '4', '6'].map((d, i) => (
      <DT key={d} x={stairX(710, 4, i)} y={752 - i * 40} w={130} h={150} size={96} t={d} />
    ))}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- sets ----------
const Sets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const loose: [string, string, number, number][] = [['6', 'six', 560, 400], ['1', 'one', 830, 500], ['8', 'eight', 1090, 390], ['2', 'two', 1360, 500]];
  const target: Record<string, number> = { '1': 0, '2': 1, '6': 2, '8': 3 };
  const slide = ease(f, wf(scene, 1, 'only one order'), 26);
  const lit = slide > 0.99;
  const BASE = 500;
  const l2 = at(scene, 2);
  const rule = wf(scene, 3, 'rules out');
  const last: [string, number, string][] = [['2', wf(scene, 3, 'two'), GREY], ['4', wf(scene, 3, 'four'), BLUE], ['6', wf(scene, 3, 'six'), GRN], ['8', wf(scene, 3, 'eight'), VIO]];
  return (
    <Bg>
      <Vis b={l2}>
        {loose.map(([d, w, x, y]) => {
          const i = target[d];
          return <DT key={d} x={x + (stairX(960, 4, i) - x) * slide} y={y + (BASE - i * 40 - y) * slide} w={130} h={150} size={96} t={d} start={wf(scene, 0, w)} glow={lit ? 'rgba(12,194,129,0.4)' : undefined} border={lit ? GRN : undefined} />;
        })}
        <Say y={640} start={wf(scene, 0, 'pick')} size={60}><span style={{ opacity: 1 - ease(f, wf(scene, 1, 'only one order'), 10) }}>pick any 4 different digits</span></Say>
        <Say y={600} start={wf(scene, 1, 'one two six eight')} size={96} color={GRN}>1268</Say>
        <Tag x={960} y={750} c start={wf(scene, 1, 'so each set')} color={GRN} size={52}>1 set → 1 number</Tag>
      </Vis>
      <Vis a={l2}>
        {[0, 1, 2, 3].map((i) => (
          <DT key={i} x={stairX(960, 4, i)} y={435 - i * 40} w={130} h={150} size={96} t={i === 3 ? '?' : ''} dashed={i < 3} start={i === 3 ? l2 : wf(scene, 2, 'three smaller') + i * 6} border={i === 3 ? AMB : undefined} color={AMB} />
        ))}
        <Tag x={stairX(960, 4, 3)} y={145} c start={wf(scene, 2, 'biggest')} color={AMB} size={52}>biggest</Tag>
        <Say x={stairX(960, 4, 1)} y={518} start={wf(scene, 2, 'below')} size={52}>3 smaller below</Say>
        <Say x={450} y={642} start={rule} size={56}>last digit</Say>
        {last.map(([d, a, col], i) => {
          const off = d === '2';
          const on = off ? f >= rule : f >= a;
          return <DT key={d} x={720 + i * 210} y={688} w={130} h={140} size={90} t={d} start={at(scene, 3)} color={on ? col : C.ink} bg={on && off ? GREYBG : '#fff'} border={on ? col : undefined} />;
        })}
        <MarkIcon ok={false} x={720 - 100} y={606} start={rule + 4} size={56} />
        <Tag x={720} y={768} c start={wf(scene, 3, 'two')} color={GREY} size={48}>only 1 below</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- tally of endings ----------
const Tally: React.FC<{ e4: number; e6: number; e8?: number }> = ({ e4, e6, e8 = INF }) => (
  <>
    <Tag x={520} y={140} c start={e4} color={BLUE} size={50}>ends in 4: 1</Tag>
    <Tag x={960} y={140} c start={e6} color={GRN} size={50}>ends in 6: 10</Tag>
    <Tag x={1420} y={140} c start={e8} color={VIO} size={50}>ends in 8: 35</Tag>
  </>
);

/** Digits 1..n in a row (centre y), with the fixed last digit raised on the right. */
const Pool: React.FC<{ n: number; last: string; color: string; y: number; start: number; below: number[]; up?: number }> = ({ n, last, color, y, start, below, up = 34 }) => {
  const x0 = 960 - ((n + 1) * 110 + 40) / 2 + 55;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <DT key={i} x={x0 + i * 110} y={y} w={94} h={104} size={68} t={String(i + 1)} start={below[i] ?? below[below.length - 1] + (i - below.length + 1) * 4} color={C.ink} />
      ))}
      <DT x={x0 + n * 110 + 40} y={y - up} w={104} h={116} size={76} t={last} start={start} color={color} border={color} />
    </>
  );
};

/** Tiles 1–5 with the two left-out ones greyed. */
const Leave: React.FC<{ x: number; y: number; out: [number, number]; start: number }> = ({ x, y, out, start }) => (
  <>
    {[1, 2, 3, 4, 5].map((d) => {
      const off = out.includes(d);
      return <DT key={d} x={x + (d - 1) * 60} y={y} w={54} h={70} size={48} t={String(d)} start={start} color={off ? '#b9c0cb' : GRN} bg={off ? GREYBG : '#fff'} />;
    })}
  </>
);

const SmallEnds: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2);
  const badge4 = wf(scene, 1, 'single number');
  const badge6 = wf(scene, 5, 'ten numbers');
  const rows: { pairs: [number, number][]; at: number; n: string; said: number }[] = [
    { pairs: [[1, 2], [1, 3], [1, 4], [1, 5]], at: wf(scene, 3, 'leave out'), n: '4', said: wf(scene, 3, 'four ways') },
    { pairs: [[2, 3], [2, 4], [2, 5]], at: wf(scene, 3, 'then two'), n: '3', said: wf(scene, 3, 'three ways') },
    { pairs: [[3, 4], [3, 5]], at: wf(scene, 4, 'then three'), n: '2', said: wf(scene, 4, 'two ways') },
    { pairs: [[4, 5]], at: wf(scene, 4, 'four with five'), n: '1', said: wf(scene, 4, 'one way') },
  ];
  const all = wf(scene, 0, 'all three');
  return (
    <Bg>
      <Tally e4={badge4} e6={badge6} />
      <Vis b={l2}>
        {['1', '2', '3'].map((d, i) => (
          <DT key={d} x={stairX(960, 4, i)} y={560 - i * 40} w={130} h={150} size={96} t={d} start={wf(scene, 0, ['one', 'two', 'three'][i])} border={BLUE} />
        ))}
        <DT x={stairX(960, 4, 3)} y={440} w={130} h={150} size={96} t="4" start={wf(scene, 0, 'four')} color="#fff" bg={BLUE} />
        <Say x={stairX(960, 4, 1)} y={660} start={all} size={52}>all 3 needed</Say>
        <Say y={750} start={wf(scene, 1, 'one two three four')} size={96} color={BLUE}>1234</Say>
      </Vis>
      <Vis a={l2}>
        <Pool n={5} last="6" color={GRN} y={300} start={l2} below={[wf(scene, 2, 'one to'), wf(scene, 2, 'one to') + 4, wf(scene, 2, 'one to') + 8, wf(scene, 2, 'one to') + 12, wf(scene, 2, 'five')]} />
        <Vis b={at(scene, 3)}>
          <Say y={470} start={wf(scene, 2, 'pick three')} size={72}>pick 3 of these 5</Say>
          <Say y={600} start={wf(scene, 2, 'picking two')} size={72} color={GRN}>= leave out 2</Say>
        </Vis>
        {rows.map((r, k) => {
          const y = 425 + k * 95;
          return (
            <div key={k}>
              {r.pairs.map((p, j) => (
                <Leave key={j} x={240 + j * 340} y={y} out={p} start={r.at + j * 7} />
              ))}
              <Say x={1650} y={y - 40} start={r.said} size={60} color={GRN}>{r.n}</Say>
            </div>
          );
        })}
        <Rw x={960} y={800} c gap={20}>
          <X tex={`4 + 3 + 2 + 1`} size={68} start={wf(scene, 5, 'four plus')} />
          <X tex={`= ${g(10)}`} size={68} start={wf(scene, 5, 'ten')} />
        </Rw>
      </Vis>
    </Bg>
  );
};

// ---------- end in 8 ----------
const Slot: React.FC<{ x: number; y: number; v: string; start: number; frame: number }> = ({ x, y, v, start, frame }) => (
  <>
    <DT x={x} y={y} w={120} h={130} size={84} t="" dashed start={frame} />
    <DT x={x} y={y} w={120} h={130} size={84} t={v} color={VIO} border={VIO} start={start} />
  </>
);
const ORDERS = ['275', '527', '572', '725', '752', '257'];
const EndEight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l4 = at(scene, 4);
  const merge = ease(f, wf(scene, 3, 'counted'), 24);
  const ans = wf(scene, 5, 'forty six');
  const done = lineEnd(scene, 5);
  const slots = [wf(scene, 1, 'seven'), wf(scene, 1, 'six'), wf(scene, 1, 'five')];
  return (
    <Bg>
      <Tally e4={-99} e6={-99} e8={wf(scene, 3, 'thirty five')} />
      <Vis b={l4}>
        <Pool n={7} last="8" color={VIO} y={318} up={16} start={at(scene, 0)} below={[wf(scene, 0, 'one to'), wf(scene, 0, 'one to') + 4, wf(scene, 0, 'one to') + 8, wf(scene, 0, 'one to') + 12, wf(scene, 0, 'one to') + 16, wf(scene, 0, 'one to') + 20, wf(scene, 0, 'seven')]} />
        <Vis b={l1}>
          <Say y={470} start={wf(scene, 0, 'pick three')} size={72}>pick 3 of these 7</Say>
          <Say y={600} start={wf(scene, 0, 'multiply')} size={72} color={VIO}>let's multiply</Say>
        </Vis>
        <Vis a={l1}>
          {['7', '6', '5'].map((v, i) => (
            <Slot key={v} x={560 + i * 220} y={450} v={v} start={slots[i]} frame={l1} />
          ))}
          <Say x={670} y={415} start={slots[1]} size={60}>×</Say>
          <Say x={890} y={415} start={slots[2]} size={60}>×</Say>
          <Rw x={1140} y={450}>
            <X tex="= 210" size={84} start={wf(scene, 1, 'two hundred')} />
          </Rw>
        </Vis>
        <Vis a={l2}>
          {ORDERS.map((o, k) => {
            const x0 = 330 + k * 252;
            const x = x0 + (960 - x0) * merge;
            const keep = k === 5;
            return (
              <DT key={o} x={x} y={580} w={220} h={100} size={70} t={o.split('').join(' ')} start={wf(scene, 2, 'six different') + k * 6} color={keep && merge > 0.9 ? VIO : C.ink} border={keep && merge > 0.9 ? VIO : undefined} o={keep ? 1 : 1 - merge} />
            );
          })}
          <Vis b={at(scene, 3)}>
            <Rw x={960} y={750} c gap={20}>
              <X tex={`3 \\times 2 \\times 1`} size={76} start={wf(scene, 2, 'three times')} />
              <X tex={`= ${vi(6)}`} size={76} start={wf(scene, 2, 'three times') + 20} />
            </Rw>
          </Vis>
          <Vis a={at(scene, 3)}>
            <Say y={638} start={wf(scene, 3, 'counted')} size={52}>1 set, not 6</Say>
            <Rw x={960} y={776} c gap={20}>
              <X tex={`210 \\div ${vi(6)}`} size={76} start={wf(scene, 3, 'two hundred')} />
              <X tex={`= ${vi(35)}`} size={76} start={wf(scene, 3, 'thirty five')} />
            </Rw>
          </Vis>
        </Vis>
      </Vis>
      <Vis a={l4}>
        {f >= ans && <Confetti x={960} y={420} start={ans} seed={4} />}
        <Rw x={960} y={400} c gap={24}>
          <X tex={`${b(1)}`} size={120} start={wf(scene, 4, 'one')} />
          <X tex={`+\\;${g(10)}`} size={120} start={wf(scene, 4, 'ten')} />
          <X tex={`+\\;${vi(35)}`} size={120} start={wf(scene, 4, 'thirty five')} />
          <X tex={`= ${tc(OK, 46)}`} size={120} start={ans} />
        </Rw>
        <ChoiceRow cx={960} y={620} size={60} starts={l4} lit={2} litAt={wf(scene, 5, 'choice')} />
      </Vis>
      <Chime at={done} />
    </Bg>
  );
};

// ---------- solution 2: table ----------
const COL = { pairs: 440, third: 830, ends: 1190, num: 1620 };
const RY = (i: number) => 290 + i * 72;
const EndChips: React.FC<{ y: number; items: [string, number][] }> = ({ y, items }) => (
  <>
    {items.map(([d, a], i) => {
      const col = d === '4' ? BLUE : d === '6' ? GRN : VIO;
      return <DT key={d} x={COL.ends + (i - (items.length - 1) / 2) * 90} y={y} w={64} h={64} size={52} t={d} start={a} color={col} border={col} />;
    })}
  </>
);
const Cell: React.FC<{ x: number; y: number; tex: string; start: number; color?: string }> = ({ x, y, tex, start, color }) => (
  <Rw x={x} y={y} c>
    <X tex={tex} size={58} start={start} color={color} />
  </Rw>
);
const Sol2: SceneComponent = ({ scene }) => {
  const tip = wf(scene, 7, 'small pairs') - 8;
  const s1 = [wf(scene, 1, 'four'), wf(scene, 1, 'six'), wf(scene, 1, 'eight')];
  const sum = [wf(scene, 6, 'three plus'), wf(scene, 6, 'six plus'), wf(scene, 6, 'twelve plus'), wf(scene, 6, 'ten plus'), wf(scene, 6, 'fifteen')];
  const total = wf(scene, 6, 'forty six');
  const third = (i: number, d: string, a: number, off?: boolean) => (
    <DT x={COL.third} y={RY(i)} w={64} h={64} size={52} t={d} start={a} color={off ? GREY : AMB} border={off ? GREY : AMB} bg={off ? GREYBG : '#fff'} />
  );
  return (
    <Bg>
      <Vis b={tip}>
        <Say x={COL.pairs} y={170} start={wf(scene, 0, 'count pairs')} size={48}>pairs below</Say>
        <Say x={COL.third} y={170} start={wf(scene, 0, 'third digit')} size={48} color={AMB}>third digit</Say>
        <Say x={COL.ends} y={170} start={wf(scene, 0, 'even endings')} size={48}>even endings</Say>
        <Say x={COL.num} y={170} start={wf(scene, 0, 'above it')} size={48}>numbers</Say>
        <Fx start={0} style={{ position: 'absolute', left: 200, top: 240, width: 1540, height: 6, borderRadius: 3, background: '#c9cfdb' }}>{null}</Fx>
        <DT x={COL.third} y={RY(0)} w={64} h={64} size={52} t="?" start={wf(scene, 0, 'third digit')} end={at(scene, 1)} color={AMB} border={AMB} />

        {third(0, '3', wf(scene, 1, 'three'))}
        <Cell x={COL.pairs} y={RY(0)} tex="12 \rightarrow 1" start={wf(scene, 1, 'one and two')} />
        <EndChips y={RY(0)} items={[['4', s1[0]], ['6', s1[1]], ['8', s1[2]]]} />
        <Cell x={COL.num} y={RY(0)} tex="3" start={wf(scene, 1, 'three numbers')} />

        {third(1, '4', wf(scene, 2, 'four'))}
        <Cell x={COL.pairs} y={RY(1)} tex="12,\;13,\;23 \rightarrow 3" start={wf(scene, 2, 'one two three')} />
        <EndChips y={RY(1)} items={[['6', wf(scene, 2, 'six')], ['8', wf(scene, 2, 'eight')]]} />
        <Cell x={COL.num} y={RY(1)} tex="6" start={wf(scene, 2, 'is six') + 6} />

        {third(2, '5', wf(scene, 3, 'five'))}
        <Rw x={COL.pairs} y={RY(2)} c gap={16}>
          <X tex="3 + 2 + 1" size={58} start={wf(scene, 3, 'three plus')} />
          <X tex="= 6" size={58} start={wf(scene, 3, 'is six') + 6} />
        </Rw>
        <EndChips y={RY(2)} items={[['6', wf(scene, 3, 'two endings')], ['8', wf(scene, 3, 'two endings') + 6]]} />
        <Cell x={COL.num} y={RY(2)} tex="12" start={wf(scene, 3, 'twelve')} />

        {third(3, '6', wf(scene, 4, 'six'))}
        <Cell x={COL.pairs} y={RY(3)} tex="10" start={wf(scene, 4, 'ten pairs')} />
        <EndChips y={RY(3)} items={[['8', wf(scene, 4, 'eight')]]} />
        <Cell x={COL.num} y={RY(3)} tex="10" start={wf(scene, 4, 'ten numbers')} />

        {third(4, '7', wf(scene, 5, 'seven'))}
        <Rw x={COL.pairs} y={RY(4)} c gap={16}>
          <X tex={`10 + 5`} size={58} start={wf(scene, 5, 'five new')} />
          <X tex="= 15" size={58} start={wf(scene, 5, 'fifteen')} />
        </Rw>
        <EndChips y={RY(4)} items={[['8', wf(scene, 5, 'eight')]]} />
        <Cell x={COL.num} y={RY(4)} tex="15" start={wf(scene, 5, 'fifteen numbers')} />

        {third(5, '8', wf(scene, 6, 'eight'), true)}
        <Say x={COL.ends} y={RY(5) - 33} start={wf(scene, 6, 'only nine')} size={50} color={GREY}>only 9: odd</Say>
        <Cell x={COL.num} y={RY(5)} tex="0" start={wf(scene, 6, 'which is odd')} color={GREY} />

        <Rw x={970} y={755} c gap={20}>
          <X tex="3" size={68} start={sum[0]} />
          <X tex="+\;6" size={68} start={sum[1]} />
          <X tex="+\;12" size={68} start={sum[2]} />
          <X tex="+\;10" size={68} start={sum[3]} />
          <X tex="+\;15" size={68} start={sum[4]} />
          <X tex={`= ${tc(OK, 46)}`} size={68} start={total} />
        </Rw>
      </Vis>
      <Chime at={total + 10} />
      <Vis a={tip}>
        <Card x={260} y={300} w={1400} start={tip} color={AMB} style={{ textAlign: 'center', fontSize: 80, fontWeight: 900, padding: '60px 40px', lineHeight: 1.4 }}>
          <Fx start={wf(scene, 7, 'small pairs')} style={{ color: OK }}>small pairs,</Fx>{' '}
          <Fx start={wf(scene, 7, 'than big groups')} style={{ color: GREY }}>not big groups</Fx>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TRAPS: [string, string][] = [['A', '35'], ['B', '45'], ['D', '56'], ['E', '63']];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i);
  const starts = [l(0), l(1), l(2), l(4)];
  const cur = f < l(1) ? 0 : f < l(2) ? 1 : f < l(4) ? 2 : 3;
  const nine = wf(scene, 3, 'nine is odd');
  const badge = (y: number, col: string, text: string, off: boolean, a: number) => (
    <Fx start={a} style={{ position: 'absolute', left: 820, top: y, width: 640, textAlign: 'center', borderRadius: 999, fontSize: 64, fontWeight: 900, lineHeight: '104px', color: off ? GREY : '#fff', background: off ? GREYBG : col }}>{text}</Fx>
  );
  return (
    <Bg>
      {TRAPS.map(([k, v], i) => {
        const on = cur === i;
        return (
          <div key={k} style={{ position: 'absolute', left: 90, top: 200 + i * 135, width: 260, boxSizing: 'border-box', background: on ? 'rgba(239,67,67,0.10)' : C.card, outline: on ? `5px solid ${ERR}` : undefined, borderRadius: 20, padding: '10px 30px', fontSize: 64, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: f >= starts[i] ? 1 : 0.5 }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 18 }}>{k}</span>
            {v}
            {f >= starts[i] && <MarkIcon ok={false} x={216} y={-20} size={56} start={starts[i] + 20} />}
          </div>
        );
      })}
      <Vis b={l(1)}>
        {badge(220, BLUE, 'ends in 4', true, wf(scene, 0, 'endings four'))}
        {badge(370, GRN, 'ends in 6', true, wf(scene, 0, 'and six'))}
        {badge(520, VIO, 'ends in 8: 35', false, wf(scene, 0, 'counts only'))}
        <Tag x={1140} y={720} c start={wf(scene, 0, 'are even too')} color={ERR} size={56}>4 and 6 are even too!</Tag>
      </Vis>
      <Vis a={l(1)} b={l(2)}>
        {['1', '2', '3', '4'].map((d, i) => (
          <DT key={d} x={stairX(1100, 4, i)} y={440 - i * 40} w={130} h={150} size={96} t={d} dashed border={ERR} color={ERR} start={wf(scene, 1, 'one two three four')} />
        ))}
        <Tag x={1100} y={545} c start={wf(scene, 1, 'forgot')} color={ERR} size={52}>forgot 1234</Tag>
        <Rw x={1100} y={730} c gap={20}>
          <X tex={`${g(10)} + ${vi(35)}`} size={84} start={wf(scene, 1, 'forgot')} />
          <X tex={`= ${tc(ERR, 45)}`} size={84} start={wf(scene, 1, 'forgot') + 20} />
        </Rw>
      </Vis>
      <Vis a={l(2)} b={l(4)}>
        {['', '', '', '9'].map((d, i) => (
          <DT key={i} x={stairX(1100, 4, i)} y={385 - i * 40} w={130} h={150} size={96} t={d} dashed={i < 3} color={ERR} border={i === 3 ? ERR : undefined} start={i === 3 ? wf(scene, 2, 'were nine') : l(2) + i * 5} glow={i === 3 && f >= nine ? 'rgba(239,67,67,0.35)' : undefined} />
        ))}
        <Say x={1020} y={466} start={wf(scene, 2, 'pick three')} size={56}>pick 3 from 1 to 8</Say>
        <Rw x={1100} y={652} c gap={20}>
          <X tex={`\\dfrac{8 \\times 7 \\times 6}{6}`} size={68} start={wf(scene, 3, 'eight times')} />
          <X tex={`= ${tc(ERR, 56)}`} size={76} start={wf(scene, 3, 'fifty six')} />
        </Rw>
        <Tag x={1100} y={762} c start={nine} color={ERR} size={56}>9 is odd!</Tag>
      </Vis>
      <Vis a={l(4)}>
        <Say x={1100} y={160} start={wf(scene, 4, 'what')} size={60}>half of all rising 4-digit numbers?</Say>
        <Rw x={1100} y={385} c gap={20}>
          <X tex={`\\dfrac{9 \\times 8 \\times 7 \\times 6}{24}`} size={72} start={wf(scene, 5, 'nine times')} />
          <X tex="= 126" size={72} start={wf(scene, 5, 'one hundred')} />
        </Rw>
        <Vis b={wf(scene, 6, 'fifty six') - 8}>
          <Rw x={1100} y={560} c>
            <X tex={`126 \\div 2 = ${tc(ERR, 63)}`} size={84} start={wf(scene, 5, 'of those')} />
          </Rw>
        </Vis>
        <Vis a={l(6)}>
          {([['end in 9', 56, wf(scene, 6, 'fifty six'), ERR, 510], ['all even', 46, wf(scene, 6, 'all our'), OK, 620]] as [string, number, number, string, number][]).map(([t, n, a, col, y]) => (
            <div key={t}>
              <Say x={620} y={y} start={a} size={56}>{t}</Say>
              <Fx start={a} style={{ position: 'absolute', left: 780, top: y + 2, width: n * 15 * ease(f, a, 18), height: 76, borderRadius: 16, background: col }}>{null}</Fx>
              <Say x={780 + n * 15 + 70} y={y} start={a + 14} size={60} color={col}>{n}</Say>
            </div>
          ))}
          <Tag x={1100} y={730} c start={wf(scene, 6, "it's not half")} color={ERR} size={52}>not half and half</Tag>
        </Vis>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const at259 = wf(scene, 0, 'two five nine');
  return (
    <Bg>
      <QCard>
        <VPrompt />
      </QCard>
      {[0, 1, 2].map((i) => (
        <DT key={'ph' + i} x={stairX(960, 3, i, 160, 30)} y={620 - i * 55} w={160} h={190} size={124} t="" dashed start={wf(scene, 0, 'three digit') + i * 6} />
      ))}
      {['2', '5', '9'].map((d, i) => (
        <DT key={d} x={stairX(960, 3, i, 160, 30)} y={620 - i * 55} w={160} h={190} size={124} t={d} start={at259 + i * 9} />
      ))}
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px', fontSize: 52, fontWeight: 600, lineHeight: 1.3 }}>
      <VPrompt />
    </Card>
    {['2', '5', '9'].map((d, i) => (
      <DT key={d} x={stairX(710, 3, i, 130, 20)} y={650 - i * 40} w={130} h={150} size={96} t={d} />
    ))}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const Row: React.FC<{ y: number; d: string; start: number; children: React.ReactNode }> = ({ y, d, start, children }) => (
  <>
    <Say x={520} y={y - 35} start={start} size={56}>ends in {d}</Say>
    <Rw x={780} y={y} gap={24}>{children}</Rw>
  </>
);
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i);
  const ans = wf(scene, 5, 'fifty');
  return (
    <Bg>
      <Vis b={l(1)}>
        {[0, 1, 2].map((i) => (
          <DT key={i} x={stairX(960, 3, i, 160, 30)} y={560 - i * 55} w={160} h={190} size={124} t={i === 2 ? '?' : ''} dashed={i < 2} color={AMB} border={i === 2 ? AMB : undefined} start={i === 2 ? 0 : 8 + i * 8} />
        ))}
        <Tag x={stairX(960, 3, 2, 160, 30)} y={245} c start={wf(scene, 0, 'biggest')} color={AMB} size={56}>biggest</Tag>
        <Say x={880} y={690} start={wf(scene, 0, 'below')} size={56}>2 smaller below</Say>
      </Vis>
      <Vis a={l(1)}>
        <Row y={205} d="3" start={wf(scene, 1, 'ending in three')}>
          <X tex="123" size={72} start={wf(scene, 1, 'one two three')} />
          <X tex={`\\rightarrow ${b(1)}`} size={72} start={wf(scene, 1, 'one two three') + 12} />
        </Row>
        <Row y={320} d="5" start={wf(scene, 2, 'ending in five')}>
          <X tex="3 + 2 + 1" size={72} start={wf(scene, 2, 'one to four')} />
          <X tex={`= ${b(6)}`} size={72} start={wf(scene, 2, 'six of them')} />
        </Row>
        <Row y={435} d="7" start={wf(scene, 2, 'ending in seven')}>
          <X tex="5 + 4 + 3 + 2 + 1" size={72} start={wf(scene, 2, 'one to six')} />
          <X tex={`= ${b(15)}`} size={72} start={wf(scene, 2, 'fifteen')} />
        </Row>
        <Row y={595} d="9" start={wf(scene, 3, 'ending in nine')}>
          <X tex={`\\dfrac{8 \\times 7}{2}`} size={64} start={wf(scene, 3, 'eight times')} />
          <X tex={`= ${b(28)}`} size={72} start={wf(scene, 3, 'twenty eight')} />
        </Row>
        {f >= ans && <Confetti x={1300} y={790} start={ans} seed={9} />}
        <Rw x={960} y={795} c gap={22}>
          <X tex="1" size={84} start={wf(scene, 4, 'one')} />
          <X tex="+\;6" size={84} start={wf(scene, 4, 'six')} />
          <X tex="+\;15" size={84} start={wf(scene, 4, 'fifteen')} />
          <X tex="+\;28" size={84} start={wf(scene, 4, 'twenty eight')} />
          <X tex={`= ${tc(OK, 50)}`} size={84} start={ans} />
        </Rw>
      </Vis>
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={260} y={200} w={1400} start={0} color={GRN} style={{ textAlign: 'center', fontSize: 72, fontWeight: 900, padding: '34px 40px', lineHeight: 1.4 }}>
      <Fx start={wf(scene, 0, 'big idea')}>Digits must rise:</Fx>
      <br />
      <Fx start={wf(scene, 0, 'each set')} style={{ color: OK }}>1 set → 1 number</Fx>
    </Card>
    <Card x={260} y={530} w={1400} start={at(scene, 1)} color={AMB} style={{ textAlign: 'center', fontSize: 68, fontWeight: 900, padding: '34px 40px', lineHeight: 1.4 }}>
      <Fx start={wf(scene, 1, 'ending has')}>Rule on the ending?</Fx>
      <br />
      <Fx start={wf(scene, 1, 'fix the last')} style={{ color: AMB }}>Fix the last digit first.</Fx>
    </Card>
    <SignOff start={at(scene, 2)} text="Happy counting!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sets: Sets,
  'small-ends': SmallEnds,
  'end-eight': EndEight,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Always</span>, <span key="b">Going <span style={{ color: ERR }}>Up?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      {['1', '2', '4', '?'].map((t, i) => (
        <DT key={i} x={330 + (i - 1.5) * 158} y={430 - i * 80} w={140} h={176} size={116} t={t} color={i === 3 ? GRN : BLUE} border={i === 3 ? GRN : BLUE} glow={i === 3 ? 'rgba(12,194,129,0.4)' : undefined} />
      ))}
    </div>
  </ThumbFrame>
);
