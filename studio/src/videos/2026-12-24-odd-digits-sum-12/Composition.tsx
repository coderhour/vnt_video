import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  AMB, BLUE, Bar, Candy, Card, Chime, ChoiceRow, DT, ERR, Fx, GREY, GRN, Kid, MarkIcon, OK, Rw, SLUG, Strike, TICK, Tag, TileRow, VIO, Vis, W, X,
} from './parts';
import WORDS from './words.json';

export { SLUG };

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (t: string) => t.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of the nth occurrence of a spoken phrase in line i; throws if missing. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Start of line i. */
const ln = (s: Scene, i: number) => s.lines[i].from;

const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;
const b = (s: string | number) => tc(BLUE, s);
const g = (s: string | number) => tc(GRN, s);
const am = (s: string | number) => tc(AMB, s);
const vi = (s: string | number) => tc(VIO, s);

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** An empty spot for a candy or divider. */
const Spot: React.FC<{ x: number; y: number; o?: number; lit?: number }> = ({ x, y, o = 1, lit = 0 }) => (
  <div style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', border: lit > 0.5 ? `6px solid ${VIO}` : '4px dashed #d6dbe5', background: lit > 0.5 ? C.violetSoft : undefined, boxSizing: 'border-box', opacity: o }} />
);

/** A row of spots filled with candies ('c') and dividers ('d'), centred at cx. */
const Line: React.FC<{ seq: string; y: number; cx?: number; gap?: number; start: number }> = ({ seq, y, cx = 960, gap = 115, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {seq.split('').map((t, i) => {
        const x = cx + (i - (seq.length - 1) / 2) * gap;
        const o = ease(f, start + 2 * i, 8);
        return (
          <div key={i}>
            <Spot x={x} y={y} o={o} />
            {t === 'c' ? <Candy x={x} y={y} o={o} /> : <Bar x={x} y={y} o={o} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card ----------
const Prompt: React.FC<{ a?: number; c?: number; d?: number; br3?: boolean }> = ({ a = 1e9, c = 1e9, d = 1e9, br3 }) => (
  <>
    How many <Mark on={a}>four-digit</Mark> numbers{br3 ? <br /> : ' '}have <Mark on={c}>only odd digits</Mark>
    <br />
    and a <Mark on={d}>digit sum of 12</Mark>?
  </>
);
const QCard: React.FC<{ marks?: { a?: number; c?: number; d?: number } }> = ({ marks = {} }) => (
  <Card x={120} y={140} w={1680} start={-99} style={{ padding: '20px 40px', textAlign: 'center', fontSize: 54, fontWeight: 600, lineHeight: 1.3 }}>
    <Prompt {...marks} />
  </Card>
);

// ---------- four (or three) tiles with plus signs and the sum ----------
const Slots: React.FC<{ y: number; d: string[]; sum: number; cx?: number; start?: number }> = ({ y, d, sum, cx = 960, start = -99 }) => {
  const x = (i: number) => cx - 90 + (i - (d.length - 1) / 2) * 210;
  return (
    <>
      {d.map((t, i) => (
        <DT key={i} x={x(i)} y={y} t={t} dashed={t === '?'} border={t === '?' ? BLUE : undefined} start={start} />
      ))}
      {d.slice(1).map((_, i) => (
        <Rw key={i} x={x(i) + 105} y={y} c><W size={60} color={C.muted} start={start}>+</W></Rw>
      ))}
      <Rw x={x(d.length - 1) + 110} y={y}>
        <Fx start={start}>
          <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 60, fontWeight: 900 }}>= {sum}</span>
        </Fx>
      </Rw>
    </>
  );
};
const Strip: React.FC<{ y: number; cx?: number; gap?: number; w?: number; start?: number[] }> = ({ y, cx = 960, gap = 100, w = 84, start }) => (
  <>
    {['1', '3', '5', '7', '9'].map((d, i) => (
      <DT key={d} x={cx + (i - 2) * gap} y={y} w={w} h={w} size={w * 0.7} t={d} start={start ? start[i] : -99} />
    ))}
  </>
);
const FigA: React.FC = () => (
  <>
    <Strip y={540} />
    <Slots y={710} d={['?', '?', '?', '?']} sum={12} />
  </>
);

// ---------- intro / question ----------
const Intro: SceneComponent = () => (
  <Bg>
    <QCard />
    <ChoiceRow cx={960} y={362} />
    <FigA />
  </Bg>
);
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard marks={{ a: wf(scene, 1, 'four digit'), c: wf(scene, 1, 'only'), d: wf(scene, 1, 'digit sum') }} />
    <ChoiceRow cx={960} y={362} pulse={['twenty', 'thirty five', 'fifty six', 'seventy', 'eighty four'].map((p) => wf(scene, 2, p))} />
    <FigA />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = scene;
  const odd = ['one', 'three', 'five', 'seven', 'nine'].map((w) => wf(s, 0, w));
  return (
    <Bg>
      <QCard />
      <ChoiceRow cx={960} y={362} />
      <Vis b={ln(s, 1)}>
        <Strip y={560} gap={160} w={130} start={odd} />
        <TileRow x={650} y={735} d={['0', '2', '4', '6', '8']} w={100} h={100} size={70} gap={30} color={GREY} start={ln(s, 0) + 4} strike={odd[2]} />
      </Vis>
      <Vis a={ln(s, 1)} b={ln(s, 2)}>
        <Slots y={600} d={['?', '?', '?', '?']} sum={12} start={wf(s, 1, 'four digits')} />
        <Tag x={960} y={730} c start={wf(s, 1, 'repeat')} size={52}>repeats are OK</Tag>
      </Vis>
      <Vis a={ln(s, 2)}>
        <TileRow x={265} y={610} d={['9', '1', '1', '1']} w={120} h={140} size={90} gap={18} start={wf(s, 2, 'nine')} />
        <TileRow x={1121} y={610} d={['1', '9', '1', '1']} w={120} h={140} size={90} gap={18} start={wf(s, 2, 'nine', 1)} />
        <Rw x={960} y={610} c><W size={90} color={ERR} start={wf(s, 2, 'different')}>≠</W></Rw>
        <Tag x={960} y={740} c start={wf(s, 2, 'different')} color={ERR} size={52}>different numbers</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={150} w={1240} start={0} style={{ padding: '24px 36px', fontSize: 52, fontWeight: 600, lineHeight: 1.3 }}>
      <Prompt br3 />
    </Card>
    <ChoiceRow cx={720} y={440} starts={4} />
    <Slots y={680} cx={720} d={['?', '?', '?', '?']} sum={12} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </Bg>
);

// ---------- the organised list ----------
const ROWS = ['9111', '7311', '5511', '5331', '3333'];
const RX = 140;
const RY = (i: number) => 295 + 98 * i;
const rowOf = (d: string) => {
  const i = ROWS.indexOf(d);
  if (i < 0) throw new Error(`no row ${d}`);
  return RY(i);
};

const Brace: React.FC<{ x: number; y1: number; y2: number; start: number }> = ({ x, y1, y2, start }) => {
  const f = useCurrentFrame();
  const ym = (y1 + y2) / 2;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 12) }}>
      <path d={`M ${x} ${y1} Q ${x + 30} ${y1} ${x + 30} ${y1 + 30} L ${x + 30} ${ym - 30} Q ${x + 30} ${ym} ${x + 60} ${ym} Q ${x + 30} ${ym} ${x + 30} ${ym + 30} L ${x + 30} ${y2 - 30} Q ${x + 30} ${y2} ${x} ${y2}`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const List: SceneComponent = ({ scene }) => {
  const s = scene;
  const rowAt = [wf(s, 1, 'one'), wf(s, 2, 'three', 1), wf(s, 3, 'five', 1), wf(s, 3, 'three'), wf(s, 4, 'only')];
  const panel = [
    { i: 1, d: 9, at: wf(s, 1, 'add to three') },
    { i: 2, d: 7, at: wf(s, 2, 'five') },
    { i: 3, d: 5, at: wf(s, 3, 'seven') },
  ];
  return (
    <Bg>
      <Rw x={RX} y={200}><W start={wf(s, 0, 'organized')}>sum <span style={{ color: GRN }}>12</span>, biggest digit first</W></Rw>
      {ROWS.map((r, i) => (
        <TileRow key={r} x={RX} y={RY(i)} d={r.split('')} start={rowAt[i]} />
      ))}
      {panel.map((p) => (
        <Vis key={p.d} a={ln(s, p.i)} b={ln(s, p.i + 1)}>
          <Rw x={1300} y={390} c><W size={64}>biggest digit <span style={{ color: BLUE }}>{p.d}</span></W></Rw>
          <Rw x={1300} y={500} c><W size={52} color={C.muted}>the other 3 add to</W></Rw>
          <Rw x={1300} y={620} c><X tex={`12 - ${b(p.d)} = ${12 - p.d}`} size={80} start={p.at} /></Rw>
        </Vis>
      ))}
      <Vis a={ln(s, 4)} b={ln(s, 5)}>
        <Rw x={1300} y={390} c><W size={64}>biggest digit <span style={{ color: BLUE }}>3</span></W></Rw>
        <Rw x={1300} y={560} c><X tex={`${b(3)} + ${b(3)} + ${b(3)} + ${b(3)} = ${g(12)}`} size={72} start={wf(s, 4, 'gets')} /></Rw>
      </Vis>
      {/* all ones: too small */}
      <Vis a={ln(s, 5)} b={wf(s, 5, 'five groups')}>
        <TileRow x={1000} y={520} d={['1', '1', '1', '1']} color={GREY} start={wf(s, 5, 'all')} strike={wf(s, 5, 'only') + 14} />
        <Rw x={1420} y={520}><X tex={'= 4'} size={72} color={GREY} start={wf(s, 5, 'four')} /></Rw>
        <Rw x={1300} y={640} c><W color={ERR} start={wf(s, 5, 'four') + 6}>too small</W></Rw>
      </Vis>
      <Brace x={540} y1={252} y2={730} start={wf(s, 5, 'five groups')} />
      <Rw x={650} y={491}><W size={64} color={GRN} start={wf(s, 5, 'five groups')}>5 groups</W></Rw>
    </Bg>
  );
};

// ---------- orders ----------
const PX = (i: number) => 1130 + 140 * i;
const BY = 370;
const Bubble: React.FC<{ x: number; s: string; at: number }> = ({ x, s, at }) => (
  <Fx start={at} style={{ position: 'absolute', left: x - 40, top: BY - 150, width: 80, height: 80, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: '80px' }}>{s}</Fx>
);
const Tiles4: React.FC<{ d: string }> = ({ d }) => (
  <>
    {d.split('').map((c, i) => (
      <DT key={i} x={PX(i)} y={BY} w={120} h={140} size={88} t={c} />
    ))}
  </>
);

const Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const col = [
    { r: '9111', v: '4', at: wf(s, 0, 'four orders') },
    { r: '7311', v: '12', at: wf(s, 1, 'twelve') },
    { r: '5331', v: '12', at: wf(s, 2, 'twelve') },
    { r: '5511', v: '6', at: wf(s, 4, 'six') },
    { r: '3333', v: '1', at: wf(s, 5, 'one') },
  ];
  const lit = [['9111'], ['7311'], ['5331'], ['5511'], ['5511'], ['3333']];
  const swap = ease(f, wf(s, 4, 'look'), 24);
  const ans = wf(s, 7, 'thirty five');
  const sum = [wf(s, 6, 'four'), wf(s, 6, 'twelve'), wf(s, 6, 'twelve', 1), wf(s, 6, 'six'), wf(s, 6, 'one')];
  return (
    <Bg>
      {lit.map(([r], i) => (
        <Vis key={i} a={ln(s, i)} b={ln(s, i + 1)}>
          <div style={{ position: 'absolute', left: 118, top: rowOf(r) - 48, width: 650, height: 96, borderRadius: 20, background: C.violetSoft, border: `4px solid ${VIO}`, boxSizing: 'border-box' }} />
        </Vis>
      ))}
      <Rw x={RX} y={200}><W start={0}>groups</W></Rw>
      <Rw x={660} y={200} c><W color={VIO} start={0}>orders</W></Rw>
      {ROWS.map((r, i) => (
        <TileRow key={r} x={RX} y={RY(i)} d={r.split('')} />
      ))}
      {col.map((c) => (
        <Rw key={c.r} x={660} y={rowOf(c.r)} c><W size={64} weight={900} color={VIO} start={c.at}>{c.v}</W></Rw>
      ))}
      <Vis b={ln(s, 1)}>
        <Tiles4 d="9111" />
        <Bubble x={PX(0)} s="4" at={wf(s, 0, 'four')} />
        <Rw x={1340} y={580} c><W size={72} weight={900} color={VIO} start={wf(s, 0, 'four orders')}>4 orders</W></Rw>
      </Vis>
      <Vis a={ln(s, 1)} b={ln(s, 2)}>
        <Tiles4 d="7311" />
        <Bubble x={PX(0)} s="4" at={wf(s, 1, 'four spots')} />
        <Bubble x={PX(1)} s="3" at={wf(s, 1, 'three left')} />
        <Rw x={1340} y={580} c>
          <X tex={`4 \\times 3`} size={72} start={wf(s, 1, 'four times')} />
          <X tex={`= ${vi(12)}`} size={72} start={wf(s, 1, 'twelve')} />
        </Rw>
      </Vis>
      <Vis a={ln(s, 2)} b={ln(s, 3)}>
        <Tiles4 d="5331" />
        <Bubble x={PX(0)} s="4" at={wf(s, 2, 'place the five') + 8} />
        <Bubble x={PX(3)} s="3" at={wf(s, 2, 'the one', 0)} />
        <Rw x={1340} y={580} c><X tex={`4 \\times 3 = ${vi(12)}`} size={72} start={wf(s, 2, 'twelve')} /></Rw>
      </Vis>
      <Vis a={ln(s, 3)} b={ln(s, 4) + 25}>
        <Tiles4 d="5511" />
        <Bubble x={PX(0)} s="4" at={wf(s, 3, 'place')} />
        <Bubble x={PX(1)} s="3" at={wf(s, 3, 'two fives')} />
        <Rw x={1340} y={580} c>
          <X tex={`4 \\times 3`} size={72} start={wf(s, 3, 'four times')} />
          <X tex={`= ${vi(12)}`} size={72} start={wf(s, 3, 'twelve')} />
        </Rw>
      </Vis>
      <Vis a={ln(s, 4) + 25} b={ln(s, 5)}>
        {[0, 1].map((i) => (
          <DT key={i} x={PX(i) + (i === 0 ? 140 : -140) * swap} y={BY - (i === 0 ? 90 : -90) * Math.sin(Math.PI * swap)} w={120} h={140} size={88} t="5" />
        ))}
        {[2, 3].map((i) => (
          <DT key={i} x={PX(i)} y={BY} w={120} h={140} size={88} t="1" />
        ))}
        <Rw x={1340} y={550} c><W color={ERR} start={wf(s, 4, 'same')}>same number, counted twice</W></Rw>
        <Rw x={1340} y={690} c>
          <X tex={`12 \\div 2`} size={72} start={wf(s, 4, 'half')} />
          <X tex={`= ${vi(6)}`} size={72} start={wf(s, 4, 'six')} />
        </Rw>
      </Vis>
      <Vis a={ln(s, 5)} b={ln(s, 6)}>
        <Tiles4 d="3333" />
        <Rw x={1340} y={580} c><W size={72} weight={900} color={VIO} start={wf(s, 5, 'one')}>1 order</W></Rw>
      </Vis>
      <Vis a={ln(s, 6)}>
        <Rw x={1340} y={420} c gap={18}>
          {['4', '{} + 12', '{} + 12', '{} + 6', '{} + 1'].map((t, i) => (
            <X key={i} tex={t} size={72} start={sum[i]} />
          ))}
        </Rw>
        <Rw x={1340} y={560} c><X tex={`= ${tc(OK, 35)}`} size={110} start={ans} /></Rw>
      </Vis>
      <Vis a={ans}>
        <ChoiceRow cx={1340} y={700} lit={1} litAt={ans} />
      </Vis>
      {f >= ans && <Confetti x={1340} y={600} start={ans} seed={11} />}
      <Chime at={ans + 6} />
    </Bg>
  );
};

// ---------- shift ----------
const SXT = (i: number) => 390 + 200 * i;
const EV = ['4', '2', '0', '2'];
const HALF = ['2', '1', '0', '1'];
const Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const split = ease(f, wf(s, 1, 'take'), 10);
  const off = wf(s, 1, 'off') + 6;
  const slide = ease(f, off, 22);
  const halved = f >= wf(s, 2, 'half');
  const give = ease(f, wf(s, 4, 'all four'), 16);
  return (
    <Bg>
      {/* odd = 1 + even */}
      <Vis b={ln(s, 1)}>
        {['1', '3', '5', '7', '9'].map((d, i) => (
          <Rw key={d} x={960} y={260 + 120 * i} c>
            <Fx start={wf(s, 0, 'every') + 5 * i} style={{ fontSize: 80, fontWeight: 900, display: 'inline-flex', alignItems: 'center' }}>
              <span style={{ width: 110, textAlign: 'center', color: BLUE }}>{d}</span>
              <span style={{ width: 90, textAlign: 'center', color: C.ink }}>=</span>
              <span style={{ width: 90, textAlign: 'center', color: BLUE }}>1</span>
              <span style={{ width: 90, textAlign: 'center', color: C.ink }}>+</span>
              <span style={{ width: 110, textAlign: 'center', color: VIO, background: f >= wf(s, 0, 'even') ? C.violetSoft : undefined, borderRadius: 20 }}>{2 * i}</span>
            </Fx>
          </Rw>
        ))}
      </Vis>
      {/* take the ones off, then halve */}
      <Vis a={ln(s, 1)} b={ln(s, 3) + 32}>
        {['5', '3', '1', '3'].map((d, i) => (
          <div key={i}>
            <DT x={SXT(i)} y={300} w={180} h={150} size={96} t={d} o={1 - split} />
            {split > 0 && (
              <div style={{ position: 'absolute', left: SXT(i) - 90, top: 225, width: 180, height: 150, borderRadius: 26, background: '#fff', boxShadow: '0 4px 16px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, opacity: split, whiteSpace: 'nowrap' }}>
                <span style={{ display: 'inline-flex', overflow: 'hidden', width: (1 - slide) * 116, opacity: 1 - slide }}>
                  <span style={{ color: BLUE }}>1</span>
                  <span style={{ color: C.ink, margin: '0 10px' }}>+</span>
                </span>
                <span style={{ color: VIO }}>{halved ? HALF[i] : EV[i]}</span>
              </div>
            )}
            {slide > 0 && (
              <DT x={SXT(i) - 40 + (1350 + 105 * i - (SXT(i) - 40)) * slide} y={300} w={80} h={80} size={56} t="1" />
            )}
          </div>
        ))}
        <Rw x={960} y={520} c>
          <X tex={`${g(12)} - ${b(4)}`} size={80} start={wf(s, 1, 'twelve')} />
          <X tex={`= ${vi(8)}`} size={80} start={wf(s, 1, 'eight')} />
        </Rw>
        <Rw x={960} y={660} c>
          <X tex={`8 \\div 2`} size={80} start={wf(s, 2, 'half')} />
          <X tex={`= ${am(4)}`} size={80} start={wf(s, 2, 'four')} />
        </Rw>
        <Rw x={960} y={790} c><X tex={`${vi('0,\\;2,\\;4,\\;6,\\;8')} \\;\\to\\; 0,\\;1,\\;2,\\;3,\\;4`} size={56} start={wf(s, 2, 'cut')} /></Rw>
      </Vis>
      {/* four candies, four kids */}
      <Vis a={ln(s, 3) + 32}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ opacity: ease(f, wf(s, 3, 'four kids') + 3 * i, 10) }}>
            <Kid x={480 + 320 * i} y={360} r={66} />
            <Rw x={480 + 320 * i} y={480} c><W color={VIO}>digit {i + 1}</W></Rw>
          </div>
        ))}
        {[0, 1, 2, 3].map((k) => (
          <Candy key={k} x={960 - 480 * give + (k - 1.5) * (120 - 58 * give)} y={600 - 350 * give} r={28} o={ease(f, wf(s, 3, 'four candies') + 3 * k, 8)} />
        ))}
        <Vis b={ln(s, 4)}>
          <Tag x={960} y={720} c start={wf(s, 3, 'may')} size={56}>a kid may get none</Tag>
        </Vis>
        <Vis a={ln(s, 4)}>
          <Rw x={960} y={650} c>
            <X tex={`1 + 2 \\times ${am(4)}`} size={88} start={wf(s, 4, 'one plus')} />
            <X tex={`= ${b(9)}`} size={88} start={wf(s, 4, 'nine')} />
            <Fx start={wf(s, 4, 'still')}><MarkIcon ok size={70} start={wf(s, 4, 'still')} /></Fx>
          </Rw>
          <Rw x={960} y={790} c><W color={OK} start={wf(s, 4, 'still')}>still a digit</W></Rw>
        </Vis>
      </Vis>
    </Bg>
  );
};

// ---------- dividers ----------
const DX = (i: number) => 960 + (i - 3) * 150;
const C_AT = [0, 1, 3, 6];
const D_AT = [2, 4, 5];

const Dividers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const mv = ease(f, wf(s, 0, 'make'), 26);
  const lerp = (a: number, bb: number) => a + (bb - a) * mv;
  const Y = 380;
  const kidX = [(DX(0) + DX(1)) / 2, DX(3), (DX(4) + DX(5)) / 2, DX(6)];
  const grp = [wf(s, 1, 'two'), wf(s, 1, 'one'), wf(s, 1, 'none'), wf(s, 1, 'one', 1)];
  const num = wf(s, 1, 'five');
  const litAt = wf(s, 2, 'dividers');
  const sw = ease(f, wf(s, 3, 'swap'), 24);
  const lit = f >= litAt && f < ln(s, 3) ? 1 : 0;
  return (
    <Bg>
      <Vis b={wf(s, 5, 'when', 1)}>
        {Array.from({ length: 7 }, (_, i) => (
          <Spot key={i} x={DX(i)} y={Y} o={ease(f, ln(s, 0) + 4, 10)} lit={D_AT.includes(i) ? lit : 0} />
        ))}
        {C_AT.map((slot, k) => (
          <Candy key={k} x={lerp(DX(k), DX(slot))} y={Y} r={28} o={ease(f, wf(s, 0, 'four candies') + 3 * k, 8)} />
        ))}
        {D_AT.map((slot, k) => {
          // the two outer dividers trade places: the picture does not change
          const to = k === 0 ? D_AT[2] : k === 2 ? D_AT[0] : slot;
          return <Bar key={k} x={lerp(DX(4 + k), DX(slot)) + (DX(to) - DX(slot)) * sw} y={Y - (k === 0 ? 100 : k === 2 ? -100 : 0) * Math.sin(Math.PI * sw)} o={ease(f, wf(s, 0, 'three dividers') + 3 * k, 8)} />;
        })}
        <Vis b={ln(s, 1)}>
          <Rw x={960} y={660} c><X tex={`${am(4)} + 3 = 7 \\text{ spots}`} size={72} start={wf(s, 0, 'seven')} /></Rw>
          <Rw x={960} y={780} c><W color={VIO} start={wf(s, 0, 'four groups')}>4 groups</W></Rw>
        </Vis>
      </Vis>
      <Vis a={ln(s, 1)} b={ln(s, 2) + 40}>
        {kidX.map((x, i) => (
          <div key={i} style={{ opacity: ease(f, ln(s, 1) + 4, 10) }}>
            <Kid x={x} y={510} r={42} />
            <Rw x={x} y={610} c><W size={64} color={AMB} start={grp[i]}>{[2, 1, 0, 1][i]}</W></Rw>
            <DT x={x} y={740} w={110} h={130} size={84} t={['5', '3', '1', '3'][i]} start={num + [0, 28, 42, 52][i]} />
          </div>
        ))}
      </Vis>
      <Vis a={ln(s, 2) + 40} b={ln(s, 3)}>
        <Rw x={960} y={520} c><W color={VIO} start={litAt}>choose 3 of the 7 spots</W></Rw>
        <Rw x={960} y={700} c><X tex={`\\dfrac{7 \\times 6 \\times 5}{3 \\times 2 \\times 1}`} size={72} start={wf(s, 2, 'seven times')} /></Rw>
      </Vis>
      <Vis a={ln(s, 3)} b={ln(s, 4)}>
        <Rw x={960} y={570} c><W color={C.muted} start={wf(s, 3, 'alike')}>swap the dividers: same picture</W></Rw>
        <Rw x={960} y={720} c>
          <X tex={`3 \\times 2 \\times 1`} size={76} start={wf(s, 3, 'six')} />
          <X tex={`= ${vi('6 \\text{ ways}')}`} size={76} start={wf(s, 3, 'six') + 6} />
        </Rw>
      </Vis>
      <Vis a={ln(s, 4)} b={wf(s, 5, 'when', 1)}>
        <Rw x={960} y={670} c>
          <X tex={`\\dfrac{210}{6}`} size={84} start={wf(s, 4, 'two')} />
          <X tex={`= ${tc(OK, 35)}`} size={96} start={wf(s, 4, 'thirty five')} />
        </Rw>
      </Vis>
      <Chime at={wf(s, 4, 'thirty five') + 6} />
      <Card x={260} y={330} w={1400} start={wf(s, 5, 'when', 1)} color={VIO} style={{ textAlign: 'center', fontSize: 60, fontWeight: 800, padding: '40px 30px' }}>
        Pick it when the list gets long:
        <br />
        <span style={{ color: VIO }}>5 or 6 digits</span>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <Bg>
      <ChoiceRow cx={960} y={160} bad={[{ i: 4, at: wf(s, 0, 'choice') }, { i: 3, at: wf(s, 2, 'choice') }, { i: 2, at: wf(s, 3, 'choice') }, { i: 0, at: wf(s, 4, 'choice') }]} />
      <Vis b={ln(s, 1) + 28}>
        <Rw x={960} y={350} c><W size={60} color={ERR} start={wf(s, 0, 'halved')}>halved 12 right away</W></Rw>
        <Line seq="ccccccddd" y={500} start={wf(s, 0, 'what')} />
        <Rw x={960} y={650} c><W start={wf(s, 0, 'six')}>6 candies + 3 dividers = 9 spots</W></Rw>
        <Tag x={960} y={740} c start={wf(s, 0, 'six')} color={ERR} size={52}>choose 3 of 9 → 84</Tag>
      </Vis>
      <Vis a={ln(s, 1) + 28} b={ln(s, 2)}>
        <Rw x={960} y={380} c><W size={60} color={OK} start={wf(s, 1, 'first')}>take off the four 1s first</W></Rw>
        <Rw x={960} y={540} c><X tex={`12 - 4 = 8`} size={90} start={wf(s, 1, 'eight')} /></Rw>
        <Rw x={960} y={700} c><X tex={`8 \\div 2 = ${am(4)} \\text{ candies}`} size={90} start={wf(s, 1, 'cut')} /></Rw>
      </Vis>
      <Vis a={ln(s, 2)} b={ln(s, 3)}>
        <Rw x={960} y={350} c>
          <Strike at={wf(s, 2, 'but')}><W size={60} color={ERR} start={wf(s, 2, 'four dividers')}>4 dividers</W></Strike>
        </Rw>
        <Line seq="ccccdddd" y={500} start={wf(s, 2, 'choice') + 10} />
        <Rw x={960} y={650} c><W start={wf(s, 2, 'four dividers') + 14}>4 + 4 = 8 spots, choose 4 → 70</W></Rw>
        <Tag x={960} y={740} c start={wf(s, 2, 'three dividers')} color={OK} size={52}>3 dividers already make 4 groups</Tag>
      </Vis>
      <Vis a={ln(s, 3)} b={ln(s, 4)}>
        <Rw x={960} y={350} c>
          <Strike at={wf(s, 3, 'but')}><W size={60} color={ERR} start={wf(s, 3, 'eight')}>3 of 8 spots</W></Strike>
          <W size={60} color={ERR} start={wf(s, 3, 'eight') + 10}>→ 56</W>
        </Rw>
        <Line seq="ccccddd" y={500} start={wf(s, 3, 'choice') + 10} />
        <Rw x={960} y={650} c><X tex={`4 + 3 = ${g(7)} \\text{ spots}`} size={72} start={wf(s, 3, 'seven')} /></Rw>
      </Vis>
      <Vis a={ln(s, 4)}>
        <Rw x={960} y={350} c><W size={60} color={ERR} start={wf(s, 4, 'lost')}>lost a candy</W></Rw>
        <Line seq="cccddd" y={500} cx={900} start={wf(s, 4, 'choice') + 10} />
        <Vis a={wf(s, 4, 'lost')}><Spot x={1360} y={500} /></Vis>
        <Rw x={1360} y={500} c><W size={60} color={ERR} start={wf(s, 4, 'candy')}>?</W></Rw>
        <Rw x={960} y={650} c><W start={wf(s, 4, 'chose')}>choose 3 of 6 spots → 20</W></Rw>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VPrompt: React.FC = () => (
  <>
    How many <span style={{ color: VIO }}>three-digit</span> numbers have only odd digits
    <br />
    and a <span style={{ color: VIO }}>digit sum of 11</span>?
  </>
);
const VCard: React.FC<{ x?: number; w?: number; size?: number }> = ({ x = 120, w = 1680, size = 56 }) => (
  <Card x={x} y={160} w={w} start={2} style={{ textAlign: 'center', fontSize: size, fontWeight: 700, lineHeight: 1.35, padding: '26px 40px' }}>
    <VPrompt />
  </Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard />
    <Slots y={540} d={['?', '?', '?']} sum={11} start={wf(scene, 0, 'three digit')} />
    <Strip y={730} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard x={80} w={1360} size={50} />
    <Slots y={560} cx={720} d={['?', '?', '?']} sum={11} />
    <Strip y={750} cx={720} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const ans = wf(s, 4, 'fifteen');
  const KX = (i: number) => 560 + 400 * i;
  return (
    <Bg>
      <Vis b={ln(s, 1) + 30}>
        <Rw x={960} y={250} c><W color={C.muted} start={wf(s, 0, 'take')}>3 digits, sum 11</W></Rw>
        <Rw x={960} y={440} c>
          <X tex={`${g(11)} - ${b(3)}`} size={90} start={wf(s, 0, 'minus') - 6} />
          <X tex={`= ${vi(8)}`} size={90} start={wf(s, 0, 'eight')} />
        </Rw>
        <Rw x={960} y={640} c>
          <X tex={`8 \\div 2`} size={90} start={wf(s, 0, 'half')} />
          <X tex={`= ${am(4)}`} size={90} start={wf(s, 0, 'four')} />
        </Rw>
      </Vis>
      <Vis a={ln(s, 1) + 30} b={ln(s, 2)}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ opacity: ease(f, wf(s, 1, 'three') + 3 * i, 10) }}>
            <Kid x={KX(i)} y={290} r={66} />
          </div>
        ))}
        {[0, 1, 2, 3].map((k) => (
          <Candy key={k} x={960 + (k - 1.5) * 120} y={470} r={30} o={ease(f, wf(s, 1, 'four candies') + 3 * k, 8)} />
        ))}
        <Rw x={960} y={570} c><W start={wf(s, 1, 'at most')}>at most 4 each</W></Rw>
        <Rw x={960} y={720} c>
          <X tex={`1 + 2 \\times 4`} size={80} start={wf(s, 1, 'every')} />
          <X tex={`= ${b(9)}`} size={80} start={wf(s, 1, 'nine')} />
          <Fx start={wf(s, 1, 'less')}><MarkIcon ok size={66} start={wf(s, 1, 'less')} /></Fx>
        </Rw>
      </Vis>
      <Vis a={ln(s, 2)}>
        <Rw x={960} y={230} c><W start={wf(s, 2, 'two dividers')}>3 kids need 2 dividers</W></Rw>
        <Line seq="ccccdd" y={370} gap={140} start={wf(s, 2, 'four candies')} />
        <Rw x={960} y={490} c><X tex={`${am(4)} + 2 = 6 \\text{ spots}`} size={64} start={wf(s, 2, 'six')} /></Rw>
      </Vis>
      <Vis a={ln(s, 3)}>
        <Rw x={960} y={700} c gap={22}>
          <X tex={`\\dfrac{6 \\times 5}{2 \\times 1}`} size={76} start={wf(s, 3, 'six', 1)} />
          <X tex={`= \\dfrac{30}{2}`} size={76} start={wf(s, 3, 'thirty')} />
          <X tex={`= ${tc(OK, 15)}`} size={96} start={ans} />
        </Rw>
      </Vis>
      {f >= ans && <Confetti x={1300} y={720} start={ans} seed={5} />}
      <Chime at={ans + 6} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <Bg>
      <Card x={140} y={170} w={1640} start={wf(s, 0, 'write')} style={{ textAlign: 'center', padding: '30px 40px', fontSize: 62, fontWeight: 800 }}>
        odd digit = <span style={{ color: BLUE }}>1</span> + 2 × (0 to 4)
      </Card>
      <Card x={140} y={360} w={1640} start={wf(s, 1, 'then')} color={GRN} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, padding: '24px 40px', height: 270 }}>
        the digit sum becomes <span style={{ color: AMB }}>candies to share</span>
      </Card>
      <Line seq="ccdcddc" y={540} start={wf(s, 1, 'candies')} />
      <SignOff start={wf(s, 2, "i'll")} text="See you at the next one!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  list: List,
  orders: Orders,
  shift: Shift,
  dividers: Dividers,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Can you</span>, <span key="b">count</span>, <span key="c" style={{ color: C.violet }}>them all?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Strip y={70} cx={320} />
      {[0, 1, 2, 3].map((i) => (
        <DT key={i} x={320 + (i - 1.5) * 170} y={265} w={116} h={160} size={96} t="?" border={BLUE} dashed />
      ))}
      {[0, 1, 2].map((i) => (
        <Rw key={i} x={320 + (i - 1) * 170} y={265} c><W size={64} color={C.muted}>+</W></Rw>
      ))}
      <div style={{ position: 'absolute', left: 320, top: 440, transform: 'translateX(-50%)', background: GRN, color: '#fff', borderRadius: 999, padding: '0 50px', fontSize: 84, fontWeight: 900, lineHeight: '110px', whiteSpace: 'nowrap' }}>= 12</div>
    </div>
  </ThumbFrame>
);
