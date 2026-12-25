import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-flip-times-double-zero';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const GREY = '#a9afbf';

// ---------- small building blocks ----------
type Part = [React.ReactNode, number];
/** One row of parts; each part fades in at its own frame (a result shows only when said). Strings are KaTeX. */
const Seq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; gap?: number }> = ({ x, y, parts, size = 64, center = false, gap = 18 }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1]))) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};
const Tx = (t: string, c: string = C.ink, sz = 56) => <span style={{ fontSize: sz, fontWeight: 800, color: c }}>{t}</span>;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const oc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const mc = (s: string | number) => T`\textcolor{#a9afbf}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; color?: string }> = ({ x, y, w, h, color = RED }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
);

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const AnswerBox: React.FC<{ x: number; y: number; boxAt: number; fillAt: number; value: string; w?: number }> = ({ x, y, boxAt, fillAt, value, w = 200 }) => {
  const f = useCurrentFrame();
  if (f < boxAt) return null;
  const filled = f >= fillAt;
  const p = filled ? Math.min(1.12, pop(f, fillAt)) : ease(f, boxAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900,
      background: filled ? OK : '#fff', color: '#fff', border: filled ? 'none' : `6px dashed ${MET}`, transform: `scale(${p})`, boxShadow: filled ? '0 16px 40px rgba(33,196,93,0.35)' : 'none' }}>
      {filled ? value : ''}
    </div>
  );
};

// ---------- digit tiles: number x its flip = product box ----------
const TW = 120, TH = 140;
const colour = (k: number) => (k === 0 ? VIO : GRN); // a tile keeps its colour when it swaps
const Tile: React.FC<{ x: number; y: number; k: number; text: string; ring?: boolean }> = ({ x, y, k, text, ring = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900,
    background: `${colour(k)}28`, color: colour(k), border: `6px solid ${ring ? AMB : colour(k)}`, boxShadow: ring ? `0 0 26px ${AMB}` : 'none' }}>
    {text}
  </div>
);
const G1 = [0, 132], G2 = [380, 512], XOP = 290, EQ = 650, BOX = 740, BOXW = 540;
/** `a b x b a = [box]`. Group 2 flies out of group 1 (swapped) at `flipAt`. Unscaled width 1280, height 140. */
const Eqn: React.FC<{
  x: number; y: number; scale?: number; d?: [string, string]; start?: number; flipAt?: number; boxAt?: number; box?: React.ReactNode; boxColor?: string;
  ring1?: number; ring2?: number; arrow?: boolean;
}> = ({ x, y, scale = 1, d = ['?', '?'], start = 0, flipAt = INF, boxAt = INF, box = null, boxColor = C.ink, ring1 = INF, ring2 = INF, arrow = true }) => {
  const f = useCurrentFrame();
  const fp = Math.min(1, Math.max(0, (f - flipAt) / 32));
  const e = fp * fp * (3 - 2 * fp);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1280, height: TH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) }}>
      {[0, 1].map((k) => <Tile key={k} x={G1[k]} y={0} k={k} text={d[k]} ring={f >= ring1 && k === 1} />)}
      {f >= flipAt && (
        <>
          <div style={{ position: 'absolute', left: XOP, top: 18, fontSize: 100, fontWeight: 900, color: C.ink, opacity: ease(f, flipAt + 22, 10) }}>×</div>
          {[0, 1].map((k) => {
            const dst = 1 - k;
            return <Tile key={k} x={G1[k] + (G2[dst] - G1[k]) * e} y={(k === 0 ? -1 : 1) * Math.sin(Math.PI * fp) * 36} k={k} text={d[k]} ring={f >= ring2 && dst === 1} />;
          })}
          {arrow && (
            <svg width={560} height={110} style={{ position: 'absolute', left: 110, top: -118, overflow: 'visible', opacity: ease(f, flipAt + 22, 10) }}>
              <path d="M 20 100 C 20 22 450 22 450 90" fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" />
              <path d="M 428 70 L 452 104 L 472 66 z" fill={AMB} />
              <text x={235} y={19} fontSize={44} fontWeight={900} fill={AMB} textAnchor="middle">flip</text>
            </svg>
          )}
        </>
      )}
      {f >= boxAt && (
        <>
          <div style={{ position: 'absolute', left: EQ, top: 18, fontSize: 100, fontWeight: 900, color: C.ink, opacity: ease(f, boxAt, 8) }}>=</div>
          <div style={{ position: 'absolute', left: BOX, top: 0, width: BOXW, height: TH, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `6px solid ${boxColor}`, background: '#fff', opacity: ease(f, boxAt, 10) }}>
            {box}
          </div>
        </>
      )}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['0', '1', '2', '3', '4'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, 'two-digit numbers with no zero digits')} have the property that {mk(m2, 'the number times the number formed by reversing its digits')} {mk(m3, 'ends in 00')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: [number, number, number][]; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, reds = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const red = reds.some(([k, s, e]) => k === i && f >= s && f < e);
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: red ? '0 0 26px rgba(239,67,67,0.6)' : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const DOT00 = <Tex tex={T`\cdots\,0\,0`} size={84} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Eqn x={300} y={330} flipAt={at(scene, 0, 0.3)} boxAt={at(scene, 0, 0.55)} box={DOT00} />
      <Chip x={1450} y={170} start={at(scene, 0, 0.75)} color={VIO} size={80}>?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((i) => at(scene, 4, 0.3 + i * 0.14));
  return (
    <>
      <Eqn x={60} y={195} scale={0.55} flipAt={at(scene, 2, 0.3)} boxAt={at(scene, 3, 0.55)} box={DOT00} />
      <Chip x={820} y={192} start={at(scene, 1, 0.65)} color={RED} soft size={48}>no 0 digit</Chip>
      <QCard y={330} w={1800} sz={50} m1={at(scene, 1, 0.55)} m2={at(scene, 2, 0.5)} m3={at(scene, 3, 0.7)} />
      <ChoiceRow x={120} y={660} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = at(scene, 0, 0.2);
  const s1 = at(scene, 1, 0.05);
  return (
    <>
      <Eqn x={200} y={230} d={['3', '4']} flipAt={flip} boxAt={at(scene, 0, 0.5)} box={<Tex tex={T`14${mc('62')}`} size={84} />} />
      {f >= s1 && (
        <svg width={300} height={60} style={{ position: 'absolute', left: 200, top: 390, opacity: ease(f, s1, 10) }}>
          <path d="M 8 6 L 8 36 L 252 36 L 252 6" fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <Chip x={200} y={470} start={s1 + 8} color={OK} size={56}>count these</Chip>
      <Seq x={200} y={640} parts={[[Tx('ending 62: no zeros', MET, 52), at(scene, 0, 0.75)]]} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: last digits ----------
const Sol1Last: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0.5), l2 = at(scene, 1, 0.3), l3 = at(scene, 2, 0.15);
  const chips = ['10', '20', '30', '40'];
  return (
    <>
      <Eqn x={200} y={255} flipAt={0} boxAt={0} box={<Tex tex={T`\cdots\,0\,${f >= l1 ? ac('0') : '0'}`} size={84} />} ring1={l2} ring2={l2} arrow={f >= l3} />
      <Seq x={200} y={420} parts={[[Tx('last digit × last digit', AMB, 52), l2]]} />
      <Seq x={200} y={500} parts={[[Tx('they are the two digits of our number', C.ink, 52), l3 + 20]]} />
      {chips.map((c, i) => (
        <Chip key={c} x={200 + i * 230} y={620} start={at(scene, 3, 0.1 + i * 0.09)} color={GRN} soft size={64}>{c}</Chip>
      ))}
      <Chip x={1180} y={540} start={at(scene, 3, 0.58)} color={VIO} size={60}>a 5</Chip>
      <Chip x={1180} y={650} start={at(scene, 3, 0.78)} color={VIO} size={60}>an even digit</Chip>
    </>
  );
};

const Sol1Test: SceneComponent = ({ scene }) => {
  const rows: { pair: string; eq: string; res: string; s: number; r: number; good: boolean }[] = [
    { pair: '5, 2', eq: T`25 \times 52`, res: T`= 13${oc('00')}`, s: at(scene, 0, 0.5), r: at(scene, 1, 0.75), good: true },
    { pair: '5, 4', eq: T`45 \times 54`, res: T`= 243${rc('0')}`, s: at(scene, 0, 0.62), r: at(scene, 2, 0.75), good: false },
    { pair: '5, 6', eq: T`65 \times 56`, res: T`= 364${rc('0')}`, s: at(scene, 0, 0.74), r: at(scene, 3, 0.4), good: false },
    { pair: '5, 8', eq: T`85 \times 58`, res: T`= 493${rc('0')}`, s: at(scene, 0, 0.86), r: at(scene, 3, 0.9), good: false },
  ];
  const eqAt = [at(scene, 1, 0.0), at(scene, 2, 0.0), at(scene, 3, 0.0), at(scene, 3, 0.5)];
  const gone = at(scene, 4, 0.1);
  return (
    <>
      {rows.map((r, i) => {
        const y = 140 + i * 125;
        const ex = i === 0 ? INF : gone;
        return (
          <Win key={i} from={r.s - 4} to={ex}>
            <Seq x={120} y={y} parts={[[T`${'\\textcolor{#7b61ff}{5}'},\;${'\\textcolor{#0cc281}{' + r.pair.slice(3) + '}'}`, r.s]]} />
            <Seq x={420} y={y} parts={[[r.eq, eqAt[i]], [r.res, r.r]]} />
            {!r.good && <Chip x={1180} y={y + 6} start={r.r + 6} color={RED} soft size={50}>one 0</Chip>}
            {r.good && <Chip x={1180} y={y + 6} start={r.r + 6} color={OK} size={50}>two 0s ✓</Chip>}
          </Win>
        );
      })}
      <Chip x={1180} y={270} start={at(scene, 5, 0.45)} color={VIO} size={52}>25 start</Chip>
      <Chip x={1180} y={380} start={at(scene, 5, 0.75)} color={VIO} size={52}>52 start</Chip>
      <Chip x={120} y={430} start={at(scene, 6, 0.0)} color={OK} size={64}>count = 2</Chip>
      <ChoiceRow x={120} y={700} size={56} greenAt={at(scene, 6, 0.15)} />
      <Chime start={at(scene, 6, 0.85)} />
    </>
  );
};

// ---------- solution 2: split 100 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const B = at(scene, 3), Cc = at(scene, 4), D = at(scene, 6, 0.0), E = at(scene, 7, 0.0);
  void f;
  return (
    <>
      <Win from={0} to={B}>
        <Seq x={120} y={170} parts={[[Tx('product ends in 00 → a multiple of'), at(scene, 0, 0.55)], [T`100`, at(scene, 0, 0.8)]]} />
        <Seq x={120} y={300} parts={[[T`100 = 4 \times 25`, at(scene, 1, 0.12)]]} size={80} />
        <Seq x={120} y={430} parts={[[T`25 = 5 \times 5`, at(scene, 2, 0.05)], [Tx('one 5 each', VIO, 52), at(scene, 2, 0.3)]]} size={80} />
        <Chip x={120} y={580} start={at(scene, 2, 0.7)} color={VIO} size={56}>no zero digits → both end in 5</Chip>
      </Win>
      <Win from={B} to={Cc}>
        <Seq x={120} y={190} parts={[[T`55 \times 55`, at(scene, 3, 0.3)]]} size={100} />
        <Seq x={120} y={360} parts={[[Tx('odd × odd = odd', AMB, 64), at(scene, 3, 0.58)]]} />
        <Chip x={120} y={500} start={at(scene, 3, 0.8)} color={RED} size={56}>no factor of 4</Chip>
      </Win>
      <Win from={Cc} to={E}>
        <Seq x={120} y={160} parts={[[Tx('a multiple of 25, no zero digit:', C.ink, 52), at(scene, 4, 0.3)]]} />
        <Chip x={120} y={270} start={at(scene, 4, 0.72)} color={GRN} size={72}>25</Chip>
        <Chip x={400} y={270} start={at(scene, 4, 0.5)} color={GREY} soft size={72}>50</Chip>
        <Chip x={680} y={270} start={at(scene, 4, 0.86)} color={GRN} size={72}>75</Chip>
        {f >= at(scene, 4, 0.58) && <div style={{ position: 'absolute', left: 400, top: 327, height: 9, borderRadius: 5, background: RED, width: 150 * ease(f, at(scene, 4, 0.58), 12) }} />}
        <Seq x={390} y={385} parts={[[Tx('has a 0', RED, 48), at(scene, 4, 0.62)]]} />
        <Seq x={120} y={470} parts={[[T`75 \times 57`, at(scene, 5, 0.05)], [Tx('odd × odd', AMB, 56), at(scene, 5, 0.45)], [Tx('fails', RED, 56), at(scene, 5, 0.7)]]} size={80} />
        <Seq x={120} y={620} parts={[[T`52 = 4 \times 13`, D + 6]]} size={80} />
        <Chip x={1100} y={600} start={D + 40} color={OK} size={56}>25 ✓</Chip>
        <Chip x={1380} y={600} start={D + 56} color={OK} size={56}>52 ✓</Chip>
      </Win>
      <Win from={E} to={INF}>
        <Chip x={300} y={330} start={at(scene, 7, 0.45)} color={GRN} size={72}>Hunt for the fives first!</Chip>
      </Win>
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = at(scene, 1), a = at(scene, 3), d = at(scene, 5);
  const reds: [number, number, number][] = [[1, 0, w], [4, w, a], [0, a, d], [3, d, INF]];
  const cy = 330;
  return (
    <>
      <ChoiceRow x={120} y={135} size={56} greenAt={0} reds={reds} />
      <Win from={0} to={w}>
        <Card x={60} y={250} w={1800} h={500} />
        <Chip x={120} y={cy} start={at(scene, 0, 0.3)} color={OK} size={56}>25 counted ✓</Chip>
        <Chip x={120} y={cy + 130} start={at(scene, 0, 0.55)} color={RED} size={56}>52 missed!</Chip>
        <Seq x={120} y={cy + 270} parts={[[Tx('52 is a starting number too: its flip is 25', C.ink, 52), at(scene, 0, 0.78)]]} />
      </Win>
      <Win from={w} to={a}>
        <Card x={60} y={250} w={1800} h={500} />
        <Seq x={120} y={cy - 10} parts={[[T`75`, at(scene, 1, 0.45)], [Tx('and', C.ink, 52), at(scene, 1, 0.55)], [T`57`, at(scene, 1, 0.58)], [Tx('only for a factor of 25', VIO, 52), at(scene, 1, 0.78)]]} size={84} />
        <Seq x={120} y={cy + 150} parts={[[T`75 \times 57 = 42${rc('75')}`, at(scene, 2, 0.1)]]} size={84} />
        <Chip x={120} y={cy + 290} start={at(scene, 2, 0.7)} color={RED} size={52}>no zeros at the end</Chip>
      </Win>
      <Win from={a} to={d}>
        <Card x={60} y={250} w={1800} h={500} />
        <Seq x={120} y={cy} parts={[[Tx('zeros only from zero digits?', RED, 60), at(scene, 3, 0.55)]]} />
        <Seq x={120} y={cy + 150} parts={[[T`5 \times 2 = 1${oc('0')}`, at(scene, 4, 0.1)]]} size={96} />
        <Chip x={120} y={cy + 300} start={at(scene, 4, 0.6)} color={OK} size={56}>a new zero!</Chip>
      </Win>
      <Win from={d} to={INF}>
        <Card x={60} y={250} w={1800} h={560} />
        <Seq x={120} y={cy - 20} parts={[[T`25 \leftrightarrow 52`, at(scene, 5, 0.25)], [Tx('winners come in pairs', VIO, 52), at(scene, 5, 0.42)]]} size={80} />
        <Chip x={120} y={cy + 110} start={at(scene, 5, 0.7)} color={AMB} size={52}>odd count: a number that is its own flip</Chip>
        {[11, 22, 33, 44, 55, 66, 77, 88, 99].map((n, i) => (
          <Chip key={n} x={120 + i * 190} y={cy + 250} start={at(scene, 6, 0.1 + i * 0.04)} color={GREY} soft size={56}>{n}</Chip>
        ))}
        <Chip x={120} y={cy + 370} start={at(scene, 6, 0.7)} color={RED} size={50}>none has a 5 and an even digit</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Eqn x={200} y={250} flipAt={at(scene, 0, 0.45)} boxAt={at(scene, 1, 0.3)} box={<Tex tex={T`\cdots\,5`} size={84} />} />
    <Chip x={200} y={520} start={at(scene, 0, 0.3)} color={RED} soft size={52}>no 0 digit</Chip>
    <Chip x={200} y={640} start={at(scene, 1, 0.55)} color={VIO} size={56}>ends in 5</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      A two-digit number with no zero digits, times its flip. For how many numbers does the product end in 5?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const fillAt = at(scene, 4, 0.1);
  const pairs = ['15 & 51', '35 & 53', '75 & 57', '95 & 59'];
  return (
    <>
      <Seq x={120} y={150} parts={[[Tx('digit × digit must end in 5', C.ink, 56), at(scene, 0, 0.35)]]} />
      <Chip x={120} y={235} start={at(scene, 1, 0.55)} color={VIO} size={56}>a 5</Chip>
      <Chip x={380} y={235} start={at(scene, 1, 0.78)} color={VIO} size={56}>an odd digit</Chip>
      {pairs.map((p, i) => (
        <Chip key={p} x={120 + i * 420} y={350} start={at(scene, 2, 0.2 + i * 0.1)} color={GRN} soft size={52}>{p}</Chip>
      ))}
      <Seq x={120} y={455} parts={[[T`4 \times 2 = 8`, at(scene, 2, 0.8)]]} size={72} />
      <Chip x={120} y={585} start={at(scene, 3, 0.1)} color={AMB} size={52}>55 alone</Chip>
      <Seq x={120} y={705} parts={[[T`8 + 1 =`, at(scene, 3, 0.55)]]} size={72} />
      <AnswerBox x={420} y={690} boxAt={at(scene, 3, 0.75)} fillAt={fillAt} value="9" />
      <Confetti x={520} y={700} start={fillAt} seed={7} />
      <Chime start={at(scene, 4, 0.8)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const so = at(scene, 2, 0.82);
  return (
    <>
      <Win from={0} to={so - 6}>
        <Label52 />
        <Seq x={120} y={250} parts={[[T`4 \times 25`, at(scene, 0, 0.55)], [Tx('→ ends in 00', OK, 56), at(scene, 0, 0.8)]]} size={96} />
        <Eqn x={120} y={480} scale={0.8} flipAt={0} boxAt={0} box={<Tex tex={T`\cdots\,0\,0`} size={84} />} ring1={at(scene, 1, 0.2)} ring2={at(scene, 1, 0.2)} arrow={false} />
        <Seq x={120} y={650} parts={[[T`1300 = 4 \times 25 \times 13`, at(scene, 2, 0.45)]]} size={72} />
      </Win>
      <SignOff start={so} text="Bye for now!" />
    </>
  );
};
const Label52: React.FC = () => (
  <div style={{ position: 'absolute', left: 120, top: 150, fontSize: 56, fontWeight: 900, color: GRN }}>The big idea</div>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-last': Sol1Last,
  'sol1-test': Sol1Test,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two "?" tiles, the flip arrow, a product box ending in 00. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (k: number, x: number, y: number) => (
    <div key={`${x}-${y}`} style={{ position: 'absolute', left: x, top: y, width: 130, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${colour(k)}`, background: `${colour(k)}28`, color: colour(k), fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Double', <span key="u" style={{ color: RED }}>Zero?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        {tile(0, 90, 40)}{tile(1, 240, 40)}
        <svg width={200} height={290} style={{ position: 'absolute', left: 400, top: 80 }}>
          <path d="M 4 24 C 150 24 150 250 20 250" fill="none" stroke={AMB} strokeWidth={13} strokeLinecap="round" />
          <path d="M 44 218 L 6 252 L 48 280 z" fill={AMB} />
        </svg>
        <div style={{ position: 'absolute', left: 8, top: 270, fontSize: 100, fontWeight: 900 }}>×</div>
        {tile(1, 90, 240)}{tile(0, 240, 240)}
        <div style={{ position: 'absolute', left: 8, top: 450, fontSize: 100, fontWeight: 900 }}>=</div>
        <div style={{ position: 'absolute', left: 90, top: 440, width: 280, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${C.ink}`, background: '#fff', fontSize: 88, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>…00</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
