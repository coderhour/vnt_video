import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  AMB, BLUE, Bar, Candy, Card, Chime, ChoiceRow, DARK, DT, ERR, Fx, GREY, GRN, Kid, MarkIcon, OK, Rw, SLUG, TICK, Tag, TileRow, VIO, Vis, W, X,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;
const b = (s: string | number) => tc(BLUE, s);
const g = (s: string | number) => tc(GRN, s);
const vi = (s: string | number) => tc(VIO, s);

const ODDS = ['1', '3', '5', '7', '9'];

// ---------- question card ----------
const Prompt: React.FC<{ a?: number; b?: number; br?: boolean }> = ({ a = 1e9, b: bb = 1e9, br }) => (
  <>
    How many four-digit numbers have {br ? <br /> : null}
    <Mark on={a}>only odd digits</Mark> that <Mark on={bb}>add up to 10</Mark>?
  </>
);

const QCard: React.FC<{ marks?: { a?: number; b?: number } }> = ({ marks = {} }) => (
  <Card x={120} y={140} w={1680} start={-99} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
    <Prompt br {...marks} />
  </Card>
);

const QStrip: React.FC = () => (
  <Card x={160} y={140} w={1600} start={-99} style={{ padding: '14px 36px', textAlign: 'center', fontSize: 46, fontWeight: 600 }}>
    <Prompt />
  </Card>
);

/** Four empty tiles with + signs and = 10. */
const EmptyTiles: React.FC<{ start?: number }> = ({ start = -99 }) => (
  <>
    {[0, 1, 2, 3].map((i) => (
      <DT key={i} x={525 + 220 * i} y={665} w={150} h={180} size={100} t="?" color={BLUE} dashed border={BLUE} start={start} />
    ))}
    {[0, 1, 2].map((i) => (
      <Rw key={i} x={635 + 220 * i} y={665} c><W size={72} color={GREY} start={start}>+</W></Rw>
    ))}
    <Rw x={1300} y={665}><W size={90} weight={900} start={start}>= 10</W></Rw>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = () => (
  <Bg>
    <QCard />
    <ChoiceRow cx={960} y={340} size={52} />
    {ODDS.map((d, i) => (
      <DT key={d} x={960 + (i - 2) * 98} y={485} w={80} h={70} size={54} t={d} />
    ))}
    <EmptyTiles />
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <QCard marks={{ a: l(1, 0.52), b: l(1, 0.78) }} />
      <ChoiceRow cx={960} y={340} size={52} pulse={[l(2, 0.1), l(2, 0.3), l(2, 0.5), l(2, 0.68), l(2, 0.85)]} />
      {ODDS.map((d, i) => (
        <DT key={d} x={960 + (i - 2) * 98} y={485} w={80} h={70} size={54} t={d} />
      ))}
      <EmptyTiles />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <QStrip />
      {ODDS.map((d, i) => (
        <DT key={d} x={960 + (i - 2) * 170} y={365} w={130} h={140} size={90} t={d} start={l(0, 0.3 + 0.07 * i)} />
      ))}
      <TileRow x={657} y={515} d={['0', '2', '4', '6', '8']} w={110} h={100} size={72} gap={14} color={GREY} start={l(0, 0.72)} strike={l(0, 0.9)} />
      <Vis a={l(1, 0.05)} b={l(2, 0)}>
        <Tag x={620} y={620} c start={l(1, 0.15)} size={52} color={GRN}>sum = 10</Tag>
        <Tag x={1180} y={620} c start={l(1, 0.55)} size={52}>repeats OK</Tag>
      </Vis>
      <Vis a={l(2, 0.05)}>
        {['7', '1', '1', '1'].map((d, i) => (
          <DT key={i} x={420 + 120 * i} y={665} w={100} h={110} size={72} t={d} start={l(2, 0.25)} />
        ))}
        {['1', '7', '1', '1'].map((d, i) => (
          <DT key={i} x={1140 + 120 * i} y={665} w={100} h={110} size={72} t={d} start={l(2, 0.4)} />
        ))}
        <Rw x={960} y={665} c><W size={70} color={ERR} weight={900} start={l(2, 0.6)}>≠</W></Rw>
      </Vis>
      <Tag x={960} y={735} c start={l(2, 0.7)} size={46}>different numbers</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px', fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
      <Prompt br />
    </Card>
    <ChoiceRow cx={660} y={400} size={48} starts={4} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- list ----------
const ROWS = [
  ['7', '1', '1', '1'],
  ['5', '3', '1', '1'],
  ['3', '3', '3', '1'],
];
const SUMS = ['7 + 1 + 1 + 1 = 10', '5 + 3 + 1 + 1 = 10', '3 + 3 + 3 + 1 = 10'];
const RY = (i: number) => 300 + 110 * i;
const RX = 140;
const RW = { w: 84, h: 92, size: 60, gap: 12 };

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
  const l = L(scene);
  const rowAt = [l(2, 0.4), l(3, 0.5), l(4, 0.4)];
  return (
    <Bg>
      <Rw x={RX} y={200}><W size={50} start={l(0, 0.35)}>sum = <span style={{ color: GRN }}>10</span>, biggest digit first</W></Rw>
      {ROWS.map((r, i) => (
        <TileRow key={i} x={RX} y={RY(i)} d={r} start={rowAt[i]} {...RW} />
      ))}
      {SUMS.map((e, i) => (
        <Rw key={e} x={540} y={RY(i)}><X tex={e} size={48} color={GREY} start={rowAt[i] + 8} /></Rw>
      ))}
      {/* can we use a nine? */}
      <Vis a={l(1, 0.05)} b={l(2, 0)}>
        <Rw x={1000} y={330}><W size={60} start={l(1, 0.12)}><span style={{ color: BLUE }}>9</span> + ? + ? + ?</W></Rw>
        <Rw x={1000} y={430}><X tex={`10 - 9 = ${g(1)}`} size={60} start={l(1, 0.3)} /></Rw>
        <Rw x={1000} y={530}><X tex={`${b(1)} + ${b(1)} + ${b(1)} = 3`} size={60} start={l(1, 0.5)} /></Rw>
        <Rw x={1000} y={625}><W size={48} color={ERR} start={l(1, 0.62)}>3 is more than 1</W></Rw>
        <TileRow x={1000} y={730} d={['9']} w={90} h={96} size={64} start={l(1, 0.72)} strike={l(1, 0.85)} />
        <Rw x={1140} y={730}><W size={48} color={ERR} start={l(1, 0.85)}>no nines!</W></Rw>
      </Vis>
      {/* all ones */}
      <Vis a={l(5, 0.05)}>
        <TileRow x={RX} y={640} d={['1', '1', '1', '1']} start={l(5, 0.1)} color={GREY} strike={l(5, 0.4)} {...RW} />
        <Rw x={540} y={640}><X tex={`1 + 1 + 1 + 1 = 4`} size={48} color={GREY} start={l(5, 0.2)} /></Rw>
        <Rw x={RX} y={730}><W size={46} color={GREY} start={l(5, 0.42)}>too small</W></Rw>
      </Vis>
      <Brace x={1040} y1={RY(0) - 52} y2={RY(2) + 52} start={l(5, 0.55)} />
      <Rw x={1120} y={RY(1)}><W size={56} color={GRN} start={l(5, 0.65)}>3 groups</W></Rw>
    </Bg>
  );
};

// ---------- orders ----------
const SlideRows: React.FC<{ special: string; other: string; times: number[]; label: number; x?: number }> = ({ special, other, times, label, x = 1010 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2, 3].map((k) => (
        <div key={k}>
          {[0, 1, 2, 3].map((i) => (
            <DT key={i} x={x + 42 + 96 * i} y={300 + 105 * k} w={84} h={92} size={60} t={i === k ? special : other} color={i === k ? VIO : BLUE} border={i === k ? VIO : undefined} start={times[k]} o={f >= times[k + 1 > 3 ? 3 : k + 1] && k < 3 ? 0.55 : 1} />
          ))}
          <div style={{ position: 'absolute', left: x + 410, top: 300 + 105 * k - 30, width: 60, height: 60, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 40, fontWeight: 900, textAlign: 'center', lineHeight: '60px', opacity: ease(f, times[k], 10) }}>{k + 1}</div>
        </div>
      ))}
      <Rw x={x + 190} y={760} c><W size={60} weight={900} color={VIO} start={times[3] + 14}>{label} orders</W></Rw>
    </>
  );
};

const Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const hl = (rows: number[], a: number, e: number) => {
    const o = ease(f, a, 8) * (1 - ease(f, e, 8));
    return rows.map((i) => (
      <div key={i} style={{ position: 'absolute', left: 110, top: RY(i) - 56, width: 640, height: 112, borderRadius: 20, background: C.violetSoft, border: `4px solid ${VIO}`, opacity: o, boxSizing: 'border-box' }} />
    ));
  };
  const num = (i: number, s: string, a: number) => (
    <Rw key={i} x={570} y={RY(i)}><W size={60} weight={900} color={VIO} start={a}>{s}</W></Rw>
  );
  const bubble = (x: number, s: string, a: number) => (
    <Fx start={a} style={{ position: 'absolute', left: x - 30, top: 250, width: 60, height: 60, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 40, fontWeight: 900, textAlign: 'center', lineHeight: '60px' }}>{s}</Fx>
  );
  const PX = (i: number) => 1120 + 120 * i;
  const doneAt = l(5, 0.97);
  return (
    <Bg>
      {hl([0], l(0, 0.05), l(1, 0))}
      {hl([1], l(1, 0.05), l(2, 0))}
      {hl([2], l(2, 0.05), l(3, 0))}
      {ROWS.map((r, i) => (
        <TileRow key={i} x={RX} y={RY(i)} d={r} {...RW} />
      ))}
      {num(0, '4', l(0, 0.9))}
      {num(1, '12', l(1, 0.88))}
      {num(2, '4', l(2, 0.9))}
      <Vis b={l(1, 0)}>
        <SlideRows special="7" other="1" times={[l(0, 0.22), l(0, 0.4), l(0, 0.58), l(0, 0.74)]} label={4} />
      </Vis>
      <Vis a={l(1, 0.02)} b={l(2, 0)}>
        {['5', '3', '1', '1'].map((d, i) => (
          <DT key={i} x={PX(i)} y={345} w={100} h={110} size={64} t={d} start={l(1, 0.08)} />
        ))}
        {bubble(PX(0), '4', l(1, 0.4))}
        {bubble(PX(1), '3', l(1, 0.58))}
        <Rw x={1300} y={520} c><X tex={`4 \\times 3 = ${vi(12)}`} size={64} start={l(1, 0.78)} /></Rw>
      </Vis>
      <Vis a={l(2, 0.02)} b={l(3, 0)}>
        <SlideRows special="1" other="3" times={[l(2, 0.22), l(2, 0.4), l(2, 0.58), l(2, 0.74)]} label={4} />
      </Vis>
      <Vis a={l(3, 0.02)}>
        <Rw x={1250} y={420} c><X tex={`${vi(4)} + ${vi(12)} + ${vi(4)}`} size={72} start={l(3, 0.15)} /></Rw>
      </Vis>
      <Vis a={l(4, 0.02)}>
        <Rw x={1470} y={420}><X tex="=\;?" size={72} start={l(4, 0.5)} end={l(5, 0.05)} /></Rw>
      </Vis>
      {f >= l(5, 0.5) && <Confetti x={1300} y={640} start={l(5, 0.6)} seed={11} />}
      <Vis a={l(5, 0.02)}>
        <Rw x={1470} y={420}><X tex={`= ${tc(OK, 20)}`} size={80} start={l(5, 0.4)} /></Rw>
        <ChoiceRow cx={1330} y={740} size={48} lit={2} litAt={doneAt} />
      </Vis>
      <Chime at={doneAt} />
    </Bg>
  );
};

// ---------- shift ----------
const SXT = (i: number) => 675 + 190 * i;
const EV = ['6', '0', '0', '0'];
const HALF = ['3', '0', '0', '0'];
const Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const split = ease(f, l(0, 0.55), 10);
  const slide = ease(f, l(1, 0.12), 22);
  const halved = f >= l(2, 0.15);
  const gone = l(3, 0);
  const tbl = ODDS;
  return (
    <Bg>
      <Vis b={gone}>
        {['7', '1', '1', '1'].map((d, i) => (
          <div key={i}>
            <DT x={SXT(i)} y={250} w={170} h={130} size={80} t={d} start={l(0, 0.05)} end={l(0, 0.55)} />
            {split > 0 && (
              <div style={{ position: 'absolute', left: SXT(i) - 85, top: 185, width: 170, height: 130, borderRadius: 26, background: '#fff', boxShadow: '0 4px 16px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, opacity: split, whiteSpace: 'nowrap' }}>
                <span style={{ display: 'inline-flex', overflow: 'hidden', width: (1 - slide) * 104, opacity: 1 - slide }}>
                  <span style={{ color: BLUE }}>1</span>
                  <span style={{ color: C.ink, margin: '0 10px' }}>+</span>
                </span>
                <span style={{ color: VIO }}>{halved ? HALF[i] : EV[i]}</span>
              </div>
            )}
            {slide > 0 && slide < 1 && (
              <DT x={SXT(i) - 40 + (1130 + 100 * i - (SXT(i) - 40)) * slide} y={250 + (400 - 250) * slide} w={70} h={70} size={48} t="1" color={BLUE} />
            )}
            {slide >= 1 && <DT x={1130 + 100 * i} y={400} w={70} h={70} size={48} t="1" color={BLUE} />}
          </div>
        ))}
        <Vis a={l(0, 0.55)}>
          {tbl.map((d, i) => (
            <Rw key={d} x={300} y={440 + 72 * i}>
              <Fx start={l(0, 0.6 + 0.04 * i)} style={{ fontSize: 56, fontWeight: 900, display: 'inline-flex', alignItems: 'center' }}>
                <span style={{ width: 80, textAlign: 'center', color: BLUE }}>{d}</span>
                <span style={{ width: 60, textAlign: 'center', color: C.ink }}>=</span>
                <span style={{ width: 70, textAlign: 'center', color: BLUE }}>1</span>
                <span style={{ width: 60, textAlign: 'center', color: C.ink }}>+</span>
                <span style={{ width: 80, textAlign: 'center', color: VIO }}>{2 * i}</span>
              </Fx>
            </Rw>
          ))}
        </Vis>
        <Vis a={l(1, 0.45)}>
          <Rw x={1380} y={540} c><X tex={`10 - ${b(4)} = 6`} size={64} start={l(1, 0.5)} /></Rw>
        </Vis>
        <Vis a={l(2, 0.3)}>
          <Rw x={1380} y={640} c><X tex={`6 \\div 2 = ${g(3)}`} size={64} start={l(2, 0.35)} /></Rw>
          <Rw x={1380} y={750} c><X tex={`${vi('0\\;2\\;4\\;6\\;8')} \\to 0\\;1\\;2\\;3\\;4`} size={50} start={l(2, 0.62)} /></Rw>
        </Vis>
      </Vis>
      <Vis a={gone}>
        {[0, 1, 2, 3].map((i) => (
          <Kid key={i} x={SXT(i)} y={400} r={56} o={ease(f, l(3, 0.2 + 0.05 * i), 10)} />
        ))}
      </Vis>
      <Vis a={gone} b={l(4, 0)}>
        {[0, 1, 2].map((k) => (
          <Candy key={k} x={960 + (k - 1) * 84} y={610} o={ease(f, l(3, 0.4 + 0.05 * k), 8)} />
        ))}
        <Rw x={960} y={700} c><W size={46} start={l(3, 0.55)}>3 candies</W></Rw>
        <Tag x={960} y={745} c start={l(3, 0.8)} size={46}>a kid may get none</Tag>
      </Vis>
      <Vis a={l(4, 0)}>
        {[0, 1, 2].map((k) => (
          <Candy key={k} x={SXT(0) - 70 + 70 * k} y={540} o={ease(f, l(4, 0.15 + 0.05 * k), 8)} />
        ))}
        <Rw x={1050} y={630} c><X tex={`1 + 2 \\times 3 = ${g(7)}`} size={72} start={l(4, 0.5)} /></Rw>
        <Tag x={1050} y={720} c start={l(4, 0.8)} color={GRN} size={46}>still a digit!</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- dividers ----------
const DX = (i: number) => 960 + (i - 2.5) * 170;
const ARR = ['c', 'd', 'd', 'c', 'c', 'd'];
const DYY = 300;

const Dividers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const kidX = [DX(0), (DX(1) + DX(2)) / 2, (DX(3) + DX(4)) / 2, DX(5) + 85];
  const counts = ['1', '0', '2', '0'];
  const tiles = ['3', '1', '5', '1'];
  const doneAt = l(4, 0.97);
  // 6, then 5, then 4, then the denominator: hidden parts keep their space
  const pickAt = [l(2, 0.18), l(2, 0.42), l(2, 0.54)];
  const show = (a: number, s: string) => tc(f >= a ? C.ink : 'transparent', s);
  const pickTex = show(l(2, 0.66), `\\dfrac{${show(pickAt[0], '6')}${show(pickAt[1], '{}\\times 5')}${show(pickAt[2], '{}\\times 4')}}{3 \\times 2 \\times 1}`);
  // three dividers swap: colours permute, picture stays
  const cols = ['#ef4343', '#3c83f6', '#f59f0a'];
  const perm = (k: number) => [[0, 1, 2], [1, 0, 2], [1, 2, 0], [2, 1, 0], [2, 0, 1], [0, 2, 1]][k];
  const swapIdx = Math.max(0, Math.min(5, Math.floor((f - l(3, 0.35)) / 14)));
  return (
    <Bg>
      <Vis b={l(3, 0)}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: DX(i) - 34, top: DYY - 34, width: 68, height: 68, borderRadius: '50%', border: '4px dashed #d6dbe5', boxSizing: 'border-box', opacity: ease(f, l(0, 0.1), 10) }} />
        ))}
        {ARR.map((t, i) => (t === 'c' ? <Candy key={i} x={DX(i)} y={DYY} o={ease(f, l(0, 0.15 + 0.05 * i), 8)} /> : <Bar key={i} x={DX(i)} y={DYY} o={ease(f, l(0, 0.3 + 0.05 * i), 8)} />))}
        <Rw x={960} y={395} c><W size={46} start={l(0, 0.5)}>3 candies + 3 dividers = 6 spots</W></Rw>
        {/* highlight divider spots in :2 */}
        {[1, 2, 5].map((i, k) => (
          <div key={i} style={{ position: 'absolute', left: DX(i) - 50, top: DYY - 66, width: 100, height: 132, borderRadius: 24, border: `5px solid ${VIO}`, boxSizing: 'border-box', opacity: ease(f, pickAt[k], 10) }} />
        ))}
      </Vis>
      <Vis b={l(2, 0)}>
        {kidX.map((x, i) => (
          <Kid key={i} x={x} y={500} r={38} o={ease(f, l(0, 0.82 + 0.03 * i), 10)} />
        ))}
        {counts.map((c, i) => (
          <Rw key={i} x={kidX[i]} y={590} c><W size={56} weight={900} color={c === '0' ? GREY : 'rgb(245,159,10)'} start={l(1, 0.1 + 0.1 * i)}>{c}</W></Rw>
        ))}
        {tiles.map((t, i) => (
          <DT key={i} x={kidX[i]} y={720} w={110} h={120} size={76} t={t} start={l(1, 0.55 + 0.08 * i)} />
        ))}
      </Vis>
      <Vis a={l(2, 0.05)} b={l(3, 0)}>
        <Rw x={960} y={600} c><X tex={pickTex} size={64} start={pickAt[0]} /></Rw>
        <Tag x={960} y={730} c start={l(2, 0.05)} size={46}>pick 3 of 6 spots for dividers</Tag>
      </Vis>
      <Vis a={l(3, 0.05)} b={l(4, 0)}>
        {[0, 1, 2].map((i) => (
          <Bar key={i} x={760 + 200 * i} y={420} h={130} o={1} />
        ))}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 760 + 200 * i - 12, top: 340, width: 24, height: 24, borderRadius: '50%', background: cols[perm(swapIdx)[i]], opacity: ease(f, l(3, 0.3), 8) * (f < l(3, 0.78) ? 1 : 0) }} />
        ))}
        <Tag x={960} y={560} c start={l(3, 0.2)} size={48}>3 × 2 × 1 = 6 swaps</Tag>
        <Tag x={960} y={650} c start={l(3, 0.8)} color={GRN} size={46}>same picture, same number</Tag>
      </Vis>
      <Vis a={l(4, 0.05)} b={l(5, 0)}>
        <Rw x={960} y={420} c><X tex={`\\dfrac{120}{6} = ${tc(OK, 20)}`} size={96} start={l(4, 0.3)} /></Rw>
      </Vis>
      <Chime at={doneAt} />
      <Card x={310} y={330} w={1300} start={l(5, 0.1)} color={VIO} style={{ textAlign: 'center', fontSize: 54, fontWeight: 800, padding: '26px 30px' }}>
        Pick it when the list gets long
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const SlotRow: React.FC<{ n: number; types: string; y: number; start: number; step?: number }> = ({ n, types, y, start, step = 150 }) => {
  const f = useCurrentFrame();
  const x = (i: number) => 960 + (i - (n - 1) / 2) * step;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: x(i) - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%', border: '4px dashed #d6dbe5', boxSizing: 'border-box', opacity: ease(f, start, 10) }} />
      ))}
      {types.split('').map((t, i) => (t === 'c' ? <Candy key={i} x={x(i)} y={y} o={ease(f, start + 4 + 3 * i, 8)} /> : <Bar key={i} x={x(i)} y={y} o={ease(f, start + 4 + 3 * i, 8)} />))}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const gone = (n: number) => l(n, 0);
  return (
    <Bg>
      <ChoiceRow cx={960} y={150} size={48} bad={[{ i: 4, at: l(0, 0.05) }, { i: 1, at: l(1, 0.05) }, { i: 0, at: l(2, 0.05) }, { i: 3, at: l(3, 0.05) }]} />
      <Vis a={l(0, 0.05)} b={gone(1)}>
        <SlotRow n={7} types="ccccddd" y={380} start={l(0, 0.15)} step={140} />
        <Rw x={960} y={470} c><W size={46} start={l(0, 0.3)}>4 candies + 3 dividers = 7 spots</W></Rw>
        <Rw x={960} y={620} c><X tex={`\\dfrac{7 \\times 6 \\times 5}{3 \\times 2 \\times 1} = ${tc(ERR, 35)}`} size={64} start={l(0, 0.5)} /></Rw>
        <Tag x={960} y={740} c start={l(0, 0.75)} color={ERR} size={46}>but there are only 3 candies</Tag>
      </Vis>
      <Vis a={l(1, 0.05)} b={gone(2)}>
        <SlotRow n={6} types="cdcdcc" y={380} start={l(1, 0.15)} />
        <Rw x={960} y={470} c><W size={46} start={l(1, 0.3)}>2 dividers: only 3 groups</W></Rw>
        <Rw x={960} y={620} c><X tex={`\\dfrac{6 \\times 5}{2 \\times 1} = ${tc(ERR, 15)}`} size={64} start={l(1, 0.5)} /></Rw>
        <Tag x={960} y={740} c start={l(1, 0.75)} color={ERR} size={46}>4 groups need 3 dividers</Tag>
      </Vis>
      <Vis a={l(2, 0.05)} b={gone(3)}>
        <SlotRow n={5} types="cddcd" y={380} start={l(2, 0.15)} />
        <Rw x={960} y={470} c><W size={46} start={l(2, 0.3)}>2 candies + 3 dividers = 5 spots</W></Rw>
        <Rw x={960} y={620} c><X tex={`\\dfrac{5 \\times 4 \\times 3}{3 \\times 2 \\times 1} = ${tc(ERR, 10)}`} size={64} start={l(2, 0.5)} /></Rw>
        <Tag x={960} y={740} c start={l(2, 0.75)} color={ERR} size={46}>a candy got lost</Tag>
      </Vis>
      <Vis a={l(3, 0.05)} b={gone(4)}>
        {['7', '5', '3', '1'].map((d, i) => (
          <DT key={i} x={760 + 150 * i} y={340} w={120} h={130} size={70} t={d} start={l(3, 0.2 + 0.08 * i)} />
        ))}
        <Rw x={960} y={520} c><X tex={`4 \\times 3 \\times 2 \\times 1 = ${tc(ERR, 24)}`} size={72} start={l(3, 0.55)} /></Rw>
        <Tag x={960} y={640} c start={l(3, 0.75)} color={ERR} size={46}>4 different digits</Tag>
      </Vis>
      <Vis a={l(4, 0.05)}>
        {['1', '3', '5', '7'].map((d, i) => (
          <DT key={i} x={760 + 150 * i} y={340} w={120} h={130} size={70} t={d} start={l(4, 0.1 + 0.08 * i)} />
        ))}
        <Rw x={960} y={520} c><X tex={`1 + 3 + 5 + 7 = 16`} size={72} start={l(4, 0.45)} /></Rw>
        <Rw x={960} y={620} c gap={22}>
          <X tex={`16 > 10`} size={64} start={l(4, 0.6)} />
          <Fx start={l(4, 0.7)}><MarkIcon ok={false} size={58} start={l(4, 0.7)} /></Fx>
        </Rw>
        <Tag x={960} y={740} c start={l(4, 0.8)} color={GRN} size={46}>some digit has to repeat</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VPrompt: React.FC<{ br?: boolean }> = ({ br }) => (
  <>
    How many <span style={{ color: VIO }}>six-digit</span> numbers have only odd digits{br ? <br /> : ' '}that add up to 12?
  </>
);
const SixTiles: React.FC<{ x: number; y: number; step: number; w: number; h: number; size: number; plus: number; start: number }> = ({ x, y, step, w, h, size, plus, start }) => (
  <>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <DT key={i} x={x + step * i} y={y} w={w} h={h} size={size} t="" dashed border={BLUE} start={start + i} />
    ))}
    {[0, 1, 2, 3, 4].map((i) => (
      <Rw key={i} x={x + step * (i + 0.5)} y={y} c><W size={plus} color={GREY} weight={900} start={start + i}>+</W></Rw>
    ))}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Card x={160} y={190} w={1600} start={4} style={{ textAlign: 'center', fontSize: 62, fontWeight: 700, lineHeight: 1.3, padding: '26px 40px' }}>
        <VPrompt br />
      </Card>
      <SixTiles x={540} y={520} step={168} w={130} h={160} size={90} plus={44} start={l(0, 0.35)} />
      <Rw x={1480} y={520}><W size={80} weight={900} start={l(0, 0.7)}>= 12</W></Rw>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '24px 36px' }}>
      <VPrompt />
    </Card>
    <SixTiles x={190} y={520} step={140} w={110} h={130} size={80} plus={36} start={6} />
    <Rw x={190 + 140 * 5 + 90} y={520}><W size={64} weight={900} start={12}>= 12</W></Rw>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VAX = (i: number) => 960 + (i - 3.5) * 150;
const VARR = ['c', 'd', 'c', 'd', 'd', 'c', 'd', 'd'];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const doneAt = l(5, 0.97);
  const kx = (i: number) => 960 + (i - 2.5) * 190;
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Rw x={960} y={330} c><X tex={`12 - 6 = 6`} size={80} start={l(0, 0.35)} /></Rw>
        <Rw x={960} y={470} c><X tex={`6 \\div 2 = ${g(3)}`} size={80} start={l(0, 0.7)} /></Rw>
      </Vis>
      <Vis a={l(1, 0.02)} b={l(2, 0)}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Kid key={i} x={kx(i)} y={330} r={46} o={ease(f, l(1, 0.15 + 0.04 * i), 10)} />
        ))}
        {[0, 1, 2].map((k) => (
          <Candy key={k} x={960 + (k - 1) * 84} y={480} o={ease(f, l(1, 0.35 + 0.05 * k), 8)} />
        ))}
        <Rw x={960} y={565} c><W size={46} start={l(1, 0.5)}>3 candies, 6 kids</W></Rw>
        <Rw x={960} y={680} c><X tex={`1 + 2 \\times 3 = ${g(7)}`} size={68} start={l(1, 0.7)} /></Rw>
        <Tag x={960} y={740} c start={l(1, 0.85)} size={44}>no digit goes past 7</Tag>
      </Vis>
      <Vis a={l(2, 0.02)}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: VAX(i) - 34, top: 340 - 34, width: 68, height: 68, borderRadius: '50%', border: '4px dashed #d6dbe5', boxSizing: 'border-box', opacity: ease(f, l(2, 0.1), 10) }} />
        ))}
        {VARR.map((t, i) => (t === 'c' ? <Candy key={i} x={VAX(i)} y={340} o={ease(f, l(2, 0.2 + 0.03 * i), 8)} /> : <Bar key={i} x={VAX(i)} y={340} o={ease(f, l(2, 0.2 + 0.03 * i), 8)} />))}
        <Rw x={960} y={460} c><W size={52} start={l(2, 0.6)}>3 + 5 = 8 spots</W></Rw>
        {[0, 2, 5].map((i) => (
          <div key={i} style={{ position: 'absolute', left: VAX(i) - 50, top: 340 - 66, width: 100, height: 132, borderRadius: 24, border: `5px solid ${VIO}`, boxSizing: 'border-box', opacity: ease(f, l(3, 0.35), 10) }} />
        ))}
        <Rw x={760} y={650} c><X tex={`\\dfrac{8 \\times 7 \\times 6}{6}`} size={72} start={l(3, 0.5)} /></Rw>
        <Rw x={960} y={650}><X tex="=\;?" size={72} start={l(4, 0.4)} end={l(5, 0.05)} /></Rw>
        {f >= l(5, 0.5) && <Confetti x={1180} y={760} start={l(5, 0.6)} seed={5} />}
        <Rw x={960} y={650}><X tex={`= ${tc(OK, 56)}`} size={80} start={l(5, 0.4)} /></Rw>
      </Vis>
      <Chime at={doneAt} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Card x={140} y={200} w={1640} start={l(0, 0.1)} style={{ textAlign: 'center', padding: '28px 40px' }}>
        <div style={{ fontSize: 58, fontWeight: 800, color: C.ink }}>
          odd digit = <span style={{ color: BLUE }}>1</span> + 2 × <span style={{ color: VIO }}>(0 to 4)</span>
        </div>
      </Card>
      <Card x={140} y={450} w={1640} start={l(1, 0.1)} color={AMB} style={{ textAlign: 'center', fontSize: 54, fontWeight: 800, padding: '30px 40px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 24 }}>
          candies between dividers
          {ARR.map((t, k) => (
            <span key={k} style={{ ...(t === 'c' ? { width: 44, height: 44, borderRadius: '50%', background: AMB } : { width: 12, height: 70, borderRadius: 6, background: DARK }), display: 'inline-block' }} />
          ))}
        </span>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Four Picks,</span>, <span key="b">One <span style={{ color: ERR }}>Total</span>?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 520 }}>
      {ODDS.map((d, i) => (
        <DT key={d} x={350 + (i - 2) * 110} y={70} w={92} h={92} size={64} t={d} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <DT key={i} x={95 + 170 * i} y={300} w={130} h={170} size={100} t="?" color={BLUE} border={BLUE} dashed />
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 160 + 170 * i, top: 256, width: 40, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GREY }}>+</div>
      ))}
    </div>
  </ThumbFrame>
);
