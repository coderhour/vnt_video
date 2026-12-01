import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Poly } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-three-way-quiz-scores';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#8d9ab3';
type P = [number, number];

const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 60, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const tile = (color: string, txt: React.ReactNode, solid = false) => (
  <span style={{ display: 'inline-block', border: `4px solid ${color}`, background: solid ? color : '#fff', color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{txt}</span>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; center?: boolean; soft?: boolean; pulse?: number; size?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, center = false, soft = false, pulse, size = 50, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p * (1 + 0.2 * pl)})`, transformOrigin: '50% 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Choice row at 56 px (letters 48 px). Always visible from `start`; the chip highlights at `on(i)` as it is read. */
const BigChoices: React.FC<{ x: number; y: number; start: (i: number) => number; on: (i: number) => number; items: string[] }> = ({ x, y, start, on, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {items.map((c, i) => {
        const h = ease(f, on(i), 10);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: h > 0.5 ? C.primarySoft : C.card, borderRadius: 20, padding: '14px 30px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

/** Arrow a→b that draws itself on (progress over `dur` frames from `start`). */
const Arr: React.FC<{ a: P; b: P; start: number; end?: number; color?: string; w?: number; dur?: number; dashed?: boolean }> = ({ a, b, start, end = INF, color = GRN, w = 7, dur = 16, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const o = 1 - ease(f, end - 7, 7);
  const ex = a[0] + (b[0] - a[0]) * p;
  const ey = a[1] + (b[1] - a[1]) * p;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (s: number) => `${ex - 24 * Math.cos(ang + s)} ${ey - 24 * Math.sin(ang + s)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={a[0]} y1={a[1]} x2={ex} y2={ey} strokeDasharray={dashed ? '14 12' : undefined} />
        {p > 0.85 && <path d={`M ${hd(0.5)} L ${ex} ${ey} L ${hd(-0.5)}`} />}
      </g>
    </svg>
  );
};

const Box: React.FC<{ x: number; y: number; w?: number; h?: number; tex: string; start: number; end?: number; color?: string; dashed?: boolean; size?: number }> = ({ x, y, w = 420, h = 110, tex, start, end = INF, color = GRN, dashed = false, size = 50 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} color={color === GREY ? GREY : C.ink} />
    </div>
  );
};

const ChipRow: React.FC<{ y: number; start: number[]; right?: string; wrong?: string; blank?: string; pulse?: number; cx?: number }> = ({ y, start, right = '+5', wrong = '−2', blank = '0', pulse, cx = 960 }) => (
  <>
    <Chip x={cx - 400} y={y} start={start[0]} color={OK} center>right {right}</Chip>
    <Chip x={cx} y={y} start={start[1]} color={RED} center pulse={pulse}>wrong {wrong}</Chip>
    <Chip x={cx + 400} y={y} start={start[2]} color={GREY} center>blank {blank}</Chip>
  </>
);

const Sheet: React.FC<{ x: number; y: number; start: number; from: number; title: string; marks: string[] }> = ({ x, y, start, from, title, marks }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x + from * (1 - p), top: y, width: 680, height: 260, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `5px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, padding: '22px 34px' }}>
      <div style={{ fontSize: 52, fontWeight: 900 }}>{title}</div>
      <div style={{ display: 'flex', gap: 18, marginTop: 22, fontSize: 64, fontWeight: 900, alignItems: 'center' }}>
        {marks.map((m, i) => (
          <span key={i} style={{ width: 54, textAlign: 'center', color: m === '✓' ? OK : m === '✗' ? RED : GREY }}>{m}</span>
        ))}
        <span style={{ color: GREY }}>…</span>
      </div>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={150} start={-14} size={76} weight={900}>A quiz with 20 questions</Label>
      <ChipRow y={270} start={[-14, -10, -6]} pulse={a(0, 0.15)} />
      <Sheet x={240} y={400} start={a(0, 0.45)} from={-300} title="Kid A" marks={['–', '–', '–', '–', '–', '–', '–']} />
      <Sheet x={1000} y={400} start={a(0, 0.55)} from={300} title="Kid B" marks={['✓', '✗', '✓', '✗', '✗', '✗', '✗']} />
      <Chip x={960} y={690} start={a(0, 0.8)} color={OK} center size={64}>same score = 0</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={150} start={-14} size={76} weight={900}>A quiz with 20 questions</Label>
      <ChipRow y={265} start={[-14, -12, -10]} />
      <Label x={960} y={400} start={-14} w={1560} size={52} weight={700}>Some scores come from <Mark on={a(3, 0.45)}>more than one mix</Mark> of right, wrong and blank answers.</Label>
      <Label x={960} y={545} start={-14} w={1560} size={60} weight={900}>How many scores can be reached in <Mark on={a(4, 0.6)}>exactly three different ways</Mark>?</Label>
      <BigChoices x={150} y={730} start={() => -14} on={(i) => (i < 3 ? a(5, i * 0.33) : a(6, (i - 3) * 0.5))} items={['21', '28', '36', '49', '126']} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <EqSplit x={960} y={170} center parts={[[tile(OK, 'right'), a(0, 0.25)], [',', a(0, 0.25)], [tile(RED, 'wrong'), a(0, 0.5)], [',', a(0, 0.5)], [tile(GREY, 'blank'), a(0, 0.75)]]} />
      <Label x={960} y={265} start={a(0, 0.1)} size={56} color={GREY}>= one mix</Label>
      <Eq x={960} y={350} start={a(0, 0.8)} tex={T`r+w+b=20`} size={76} center />
      <Label x={960} y={500} start={a(1, 0)} size={64} weight={700}>
        We want <Mark on={a(1, 0.15)}>exactly three</Mark> mixes
      </Label>
      <Chip x={620} y={640} start={a(1, 0.55)} color={RED} soft center>2 ✗</Chip>
      <Chip x={960} y={640} start={a(1, 0.7)} color={OK} center>3 ✓</Chip>
      <Chip x={1300} y={640} start={a(1, 0.85)} color={RED} soft center>4 ✗</Chip>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; q: string; chips: string[]; items: string[] }> = ({ scene, q, chips, items }) => (
  <>
    <Label x={960} y={135} start={-14} w={1700} size={52} weight={800}>{q}</Label>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
      {chips.length > 0 && <div style={{ position: 'absolute', top: 210, left: 0, right: 0, textAlign: 'center', fontSize: 48, fontWeight: 800, color: GREY }}>{chips.join('   ·   ')}</div>}
    </div>
    {items.length > 0 && <BigChoices x={150} y={215} start={() => 0} on={() => INF} items={items} />}
    <Countdown scene={scene} seconds={5} x={960} y={590} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="Exactly three ways: how many scores?" chips={[]} items={['21', '28', '36', '49', '126']} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="14 questions · right +3 · wrong −2 · blank 0" chips={['Which scores have exactly three ways?']} items={[]} />
);

// -- Solution 1
const MixRow: React.FC<{ y: number; start: number; tiles: [string, string][]; tex?: [string, number][]; way?: [string, number]; color?: string; bad?: boolean }> = ({ y, start, tiles, tex = [], way, bad }) => (
  <>
    <EqSplit x={140} y={y} parts={[...tiles.map(([c, t], i) => [tile(c, t), start + i * 4] as Part), ...tex.map(([s, fr]) => [s, fr] as Part)]} size={62} />
    {way && <Chip x={1560} y={y} start={way[1]} color={bad ? RED : OK} soft={bad}>{way[0]}</Chip>}
  </>
);

const Zero: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={140} start={a(0, 0.1)} size={70} weight={900}>Which mixes score 0?</Label>
      <MixRow y={240} start={a(1, 0.05)} tiles={[[OK, '0 right'], [RED, '0 wrong'], [GREY, '20 blank']]} tex={[[T`\to\ 0`, a(1, 0.55)]]} way={['way 1', a(1, 0.8)]} />
      <MixRow y={350} start={a(2, 0.02)} tiles={[[OK, '2 right'], [RED, '5 wrong']]} tex={[[col(OK, '+10'), a(2, 0.2)], [col(RED, '-10'), a(2, 0.45)], [T`=0`, a(2, 0.75)]]} way={['way 2', a(2, 0.9)]} />
      <MixRow y={460} start={a(3, 0.02)} tiles={[[OK, '4 right'], [RED, '10 wrong']]} tex={[[col(OK, '+20'), a(3, 0.3)], [col(RED, '-20'), a(3, 0.5)], [T`=0`, a(3, 0.75)]]} way={['way 3', a(3, 0.85)]} />
      <MixRow y={570} start={a(4, 0.02)} tiles={[[OK, '6 right'], [RED, '15 wrong']]} tex={[[col(RED, T`6+15=21>20`), a(4, 0.2)]]} way={['✗', a(4, 0.35)]} bad />
      <Chip x={960} y={690} start={a(4, 0.6)} color={OK} center size={58}>score 0: exactly 3 ways</Chip>
    </>
  );
};

const Trade: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <EqSplit x={960} y={170} center end={a(3, 0)} parts={[
        [tile(OK, '+2 right'), a(0, 0.15)], [col(OK, '(+10)'), a(0, 0.3)], ['+', a(0, 0.45)],
        [tile(RED, '+5 wrong'), a(0, 0.45)], [col(RED, '(-10)'), a(0, 0.6)], [T`=0`, a(0, 0.85)],
      ]} />
      <Label x={960} y={330} start={a(1, 0.05)} end={a(3, 0)} size={54} color={GRN} weight={900}>TRADE: +2 right, +5 wrong, score unchanged</Label>
      <Label x={960} y={500} start={a(2, 0.1)} end={a(3, 0)} size={76} color={VIO} weight={900}>The only way to tie?</Label>
      <Eq x={960} y={190} start={a(3, 0.05)} end={a(5, 0)} tex={T`5\,(r'-r)=2\,(w'-w)`} size={84} center />
      <Label x={700} y={330} start={a(3, 0.5)} end={a(5, 0)} size={50} color={GRN}>change in right</Label>
      <Label x={1225} y={330} start={a(3, 0.7)} end={a(5, 0)} size={50} color={RED}>change in wrong</Label>
      <Label x={1225} y={420} start={a(4, 0.2)} end={a(5, 0)} size={64} color={RED} weight={900}>2(…) is even</Label>
      <Eq x={960} y={540} start={a(4, 0.55)} end={a(5, 0)} tex={T`r'-r=0,\ 2,\ 4,\ \dots`} size={80} center />
      <Label x={960} y={650} start={a(4, 0.7)} end={a(5, 0)} size={52} color={GRN}>even changes only</Label>
      <EqSplit x={960} y={160} center parts={[[tile(OK, '+2 right'), a(5, 0.1)], [T`\leftrightarrow`, a(5, 0.1)], [tile(RED, '+5 wrong'), a(5, 0.1)], [',', a(5, 0.3)], [tile(OK, '+4'), a(5, 0.3)], [T`\leftrightarrow`, a(5, 0.3)], [tile(RED, '+10'), a(5, 0.3)], [T`,\ \dots`, a(5, 0.3)]]} size={58} />
      {[0, 1, 2].map((i) => (
        <Box key={i} x={480 + 480 * i} y={470} w={300} h={120} tex={T`\text{mix}\ ${i + 1}`} start={a(5, 0.45 + i * 0.12)} />
      ))}
      <Arr a={[640, 470]} b={[800, 470]} start={a(5, 0.62)} />
      <Arr a={[1120, 470]} b={[1280, 470]} start={a(5, 0.74)} />
      <Label x={720} y={375} start={a(5, 0.62)} size={50} color={GRN}>trade</Label>
      <Label x={1200} y={375} start={a(5, 0.74)} size={50} color={GRN}>trade</Label>
    </>
  );
};

const Chain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const Y = 260;
  const X = [300, 960, 1620];
  return (
    <>
      <Box x={X[0]} y={Y} tex={T`(r,\,w)`} start={a(0, 0.1)} />
      <Box x={X[1]} y={Y} tex={T`(r+2,\,w+5)`} start={a(0, 0.65)} />
      <Box x={X[2]} y={Y} w={500} tex={T`(r+4,\,w+10)`} start={a(0, 0.8)} />
      <Arr a={[525, Y]} b={[745, Y]} start={a(0, 0.6)} />
      <Arr a={[1175, Y]} b={[1360, Y]} start={a(0, 0.75)} />
      <Label x={X[0]} y={125} start={a(0, 0.3)} size={50} color={GRN}>fewest right answers</Label>
      {/* +7 per arrow, then +14 bracket */}
      <Win from={a(1, 0)} to={a(5, 0)}>
        <Label x={635} y={320} start={a(1, 0.1)} size={48} color={GRN}>+7 answered</Label>
        <Label x={1295} y={320} start={a(1, 0.3)} size={48} color={GRN}>+7 answered</Label>
        <Eq x={635} y={375} start={a(1, 0.55)} tex={T`2+5=7`} size={52} center color={GREY} />
        <Eq x={1295} y={375} start={a(1, 0.7)} tex={T`2+5=7`} size={52} center color={GREY} />
      </Win>
      <Win from={a(2, 0)} to={a(5, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${X[0]} 455 L ${X[0]} 480 L ${X[2]} 480 L ${X[2]} 455`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, a(2, 0.05), 24)} />
        </svg>
        <Label x={960} y={500} start={a(2, 0.3)} size={56} color={VIO} weight={900}>+14 answered</Label>
      </Win>
      <EqSplit x={960} y={630} center end={a(5, 0)} parts={[[T`r+w+14\le 20`, a(3, 0.15)], [T`\Rightarrow`, a(4, 0.1)], [T`\boxed{r+w\le 6}`, a(4, 0.3)]]} size={72} />
      {/* fourth box */}
      <Win from={a(5, 0)} to={a(6, 0)}>
        <Arr a={[X[2], 325]} b={[X[2], 445]} start={a(5, 0.1)} color={RED} dashed />
        <Box x={X[2]} y={510} w={500} tex={T`(r+6,\,w+15)`} start={a(5, 0.25)} color={RED} dashed />
        <Eq x={1000} y={478} start={a(5, 0.45)} tex={col(RED, T`r+w+21>20`)} size={72} center />
        <Label x={1000} y={590} start={a(5, 0.6)} size={52} color={RED}>✗ too many answers</Label>
      </Win>
      {/* box before */}
      <Arr a={[X[0], 445]} b={[X[0], 325]} start={a(6, 0.15)} color={GREY} dashed />
      <Box x={X[0]} y={510} tex={T`(r-2,\,w-5)`} start={a(6, 0.05)} color={GREY} dashed />
      <Eq x={580} y={455} start={a(6, 0.4)} tex={T`r\ge 2,\ w\ge 5\ \Rightarrow\ r+w\ge 7`} size={58} />
      <Eq x={580} y={565} start={a(6, 0.7)} tex={col(RED, T`\text{but we need } r+w\le 6\ \times`)} size={56} />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const O: P = [260, 690];
  const S = 80;
  const pos = (r: number, w: number): P => [O[0] + S * r, O[1] - S * w];
  // diagonal d appears at:
  const dStart = [a(1, 0.12), a(1, 0.5), a(2, 0.0), a(2, 0.12), a(2, 0.24), a(2, 0.36), a(2, 0.55)];
  const rowTxt = (d: number) => `${d} answered`;
  const answerOn = a(4, 0);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(7).flatMap((r) =>
          range(7 - r).map((w) => {
            const d = r + w;
            const [x, y] = pos(r, w);
            const p = ease(f, dStart[d], 10);
            return (
              <g key={`${r}-${w}`}>
                <circle cx={x} cy={y} r={14} fill="none" stroke="#c4c9d6" strokeWidth={4} opacity={ease(f, a(0, 0.1), 10)} />
                <circle cx={x} cy={y} r={20 * p} fill={OK} />
              </g>
            );
          }),
        )}
        <path d={`M ${pos(0, 0).join(' ')} L ${pos(6, 0).join(' ')} L ${pos(0, 6).join(' ')} Z`} fill="none" stroke={GRN} strokeWidth={5} strokeDasharray="12 10" opacity={ease(f, a(0, 0.3), 12)} />
      </svg>
      <Label x={O[0] + 240} y={735} start={a(0, 0.2)} size={48} color={GREY}>right →</Label>
      <Label x={O[0]} y={125} start={a(0, 0.2)} size={48} color={GREY}>wrong ↑</Label>
      <Label x={1000} y={140} start={a(0, 0.1)} center={false} size={64} weight={900}>starts: <span style={{ color: GRN }}>r + w ≤ 6</span></Label>
      <Win from={a(1, 0)} to={answerOn}>
        {range(7).map((d) => (
          <Label key={d} x={1000} y={235 + 72 * d} start={dStart[d]} center={false} size={52}>
            {rowTxt(d)} <span style={{ color: GREY }}>→</span> <span style={{ color: OK, fontWeight: 900 }}>{d + 1}</span> {d === 0 ? 'start' : 'starts'}
          </Label>
        ))}
      </Win>
      <EqSplit x={1000} y={750} parts={range(7).map((d) => [d === 0 ? '1' : `+${d + 1}`, a(3, 0.05 + 0.1 * d)] as Part).concat([[T`=28`, a(3, 0.8)]])} size={54} end={answerOn + 400} />
      <Badge x={1390} y={400} value="28" start={answerOn} />
      <Chip x={1390} y={570} start={answerOn + 8} color={OK} center size={60}>Choice B</Chip>
      <Chime start={lineEnd(scene, 4)} />
      <Confetti x={1390} y={400} start={answerOn} seed={28} />
    </>
  );
};

// -- Solution 2: the triangle of dots
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const px = (r: number, w: number): P => [140 + 34 * r, 800 - 34 * w];
  const isTop = (r: number, w: number) => r >= 4 && w >= 10;
  const topOn = a(3, 0.1);
  const shift = (s1: number, s2: number): P => [ease(f, s1, 20) * 68 + ease(f, s2, 20) * 68, -(ease(f, s1, 20) * 170 + ease(f, s2, 20) * 170)];
  const sh = shift(a(5, 0.3), a(5, 0.6));
  const slideTo = a(6, 0);
  const sOp = 1 - ease(f, slideTo, 10);
  const rows = [7, 6, 5, 4, 3, 2, 1];
  const P1 = px(0, 0), P2 = px(2, 5), P3 = px(4, 10), G = px(6, 15);
  const U = px(7, 12), V = px(5, 7), W2 = px(3, 2);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${px(0, 0).join(' ')} L ${px(20, 0).join(' ')} L ${px(0, 20).join(' ')} Z`} fill="rgba(12,194,129,0.08)" opacity={ease(f, a(1, 0.0), 14)} />
        <line x1={px(20, 0)[0]} y1={px(20, 0)[1]} x2={px(0, 20)[0]} y2={px(0, 20)[1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, a(1, 0.1), 24)} />
        {range(21).flatMap((r) =>
          range(21 - r).map((w) => {
            const [x, y] = px(r, w);
            const p = ease(f, a(0, 0.08) + r * 4, 8);
            const top = isTop(r, w) && f >= topOn;
            const chain = (r === 0 && w === 0) || (r === 2 && w === 5) || (r === 4 && w === 10);
            const big = chain && f >= a(2, 0.1) && f < a(3, 0);
            return <circle key={`${r}-${w}`} cx={x} cy={y} r={(big ? 11 : top ? 9 : 6.5) * p} fill={big ? GRN : top ? VIO : '#c4c9d6'} />;
          }),
        )}
        <Poly pts={[px(4, 10), px(10, 10), px(4, 16)]} progress={ease(f, topOn, 20)} color={VIO} fill={VIO} fillOpacity={0.2} width={6} opacity={1 - ease(f, a(7, 0), 10) * 0.0} />
        {f >= a(5, 0) && f < slideTo + 12 && (
          <g transform={`translate(${sh[0]} ${sh[1]})`} opacity={ease(f, a(5, 0.0), 8) * sOp}>
            <Poly pts={[px(0, 0), px(6, 0), px(0, 6)]} color={OK} fill={OK} fillOpacity={0.25} width={6} />
          </g>
        )}
        {f >= a(2, 0.55) && f < a(3, 0) && (
          <g opacity={ease(f, a(2, 0.55), 10)}>
            <circle cx={G[0]} cy={G[1]} r={15} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="7 6" />
          </g>
        )}
        {/* ticks for (7,12),(5,7),(3,2) */}
        {f >= a(4, 0.1) && f < a(5, 0) && (
          <g>
            {[U, V, W2].map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={13} fill={i === 0 ? VIO : OK} opacity={ease(f, a(4, 0.1 + i * 0.25), 8)} />
            ))}
          </g>
        )}
      </svg>
      <Arr a={P1} b={P2} start={a(2, 0.05)} end={a(3, 0)} />
      <Arr a={P2} b={P3} start={a(2, 0.35)} end={a(3, 0)} />
      <Arr a={U} b={V} start={a(4, 0.3)} end={a(5, 0)} />
      <Arr a={V} b={W2} start={a(4, 0.55)} end={a(5, 0)} />
      <Label x={70} y={430} start={a(0, 0.1)} size={48} color={GREY}><span style={{ display: 'inline-block', transform: 'rotate(-90deg)', whiteSpace: 'nowrap' }}>wrong w →</span></Label>
      <Label x={850} y={770} start={a(0, 0.1)} size={48} color={GREY} center={false}>right r →</Label>
      <Eq x={540} y={250} start={a(1, 0.4)} tex={T`r+w=20`} size={60} />
      {range(7).map((k) => (
        <Label key={k} x={px(20 - (10 + k), 10 + k)[0] + 55} y={px(0, 10 + k)[1] - 33} start={a(6, 0.12 + k * 0.08)} end={a(7, 0.6)} size={48} color={VIO} weight={900} center={false}>{rows[k]}</Label>
      ))}
      {/* right panel */}
      <Label x={960} y={160} start={a(0, 0.25)} center={false} size={52}>one dot = one mix</Label>
      <Eq x={960} y={250} start={a(1, 0.3)} tex={T`r+w\le 20`} size={64} />
      <Label x={960} y={380} start={a(2, 0.15)} end={a(3, 0)} center={false} size={56} color={GRN} weight={900}>a trade: 2 across, 5 up</Label>
      <Label x={960} y={460} start={a(2, 0.3)} end={a(3, 0)} center={false} size={52}>same score along it</Label>
      <Eq x={960} y={560} start={a(2, 0.6)} end={a(3, 0)} tex={col(RED, T`6+15=21>20\ \times`)} size={60} />
      <Eq x={960} y={380} start={a(3, 0.15)} end={a(4, 0)} tex={col(VIO, T`R\ge 4,\ W\ge 10`)} size={66} />
      <Label x={960} y={470} start={a(3, 0.35)} end={a(4, 0)} center={false} size={52} w={900}>the top mix of each chain</Label>
      <Eq x={960} y={380} start={a(4, 0.2)} end={a(5, 0)} tex={T`(7,12)\to(5,7)\to(3,2)`} size={62} />
      <Label x={960} y={470} start={a(4, 0.6)} end={a(5, 0)} center={false} size={52} color={GRN} w={900}>two trades back: still inside ✓</Label>
      <Label x={960} y={380} start={a(5, 0.1)} end={a(6, 0)} center={false} size={52} w={880}>slide the green start triangle up two arrows</Label>
      <Eq x={950} y={380} start={a(6, 0.1)} tex={T`7+6+5+4+3+2+1=28`} size={52} />
      <Label x={960} y={600} start={a(7, 0.35)} center={false} size={52} w={880} color={VIO} weight={900}>pick it when every mix fits on one picture</Label>
    </>
  );
};

// -- Traps
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const trap = (letter: string, val: string, from: number, to: number, line1: React.ReactNode, line2?: React.ReactNode) => (
    <>
      <Card x={240} y={160} w={1440} h={360} start={from} end={to} />
      <Win from={from + 4} to={to}>
        <div style={{ position: 'absolute', left: 300, top: 185, display: 'flex', alignItems: 'center', gap: 28 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 70, fontWeight: 900 }}>{letter}</span>
          <span style={{ fontSize: 96, fontWeight: 900, color: RED }}>{val}</span>
        </div>
        <div style={{ position: 'absolute', left: 300, top: 335, fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap' }}>{line1}</div>
        {line2 && <div style={{ position: 'absolute', left: 300, top: 425, fontSize: 50, fontWeight: 700, color: GREY, whiteSpace: 'nowrap' }}>{line2}</div>}
      </Win>
    </>
  );
  return (
    <>
      {trap('D', '49', a(0, 0), a(1, 0), <>= scores with exactly TWO ways</>, <>but we need exactly three</>)}
      {trap('E', '126', a(1, 0), a(2, 0), <>= every score you can reach</>, <>but we need exactly three ways</>)}
      {trap('A', '21', a(2, 0), a(4, 0), <Tex tex={T`1+2+3+4+5+6=21`} size={64} />, <>if you stop at 5 answered</>)}
      <Card x={240} y={570} w={1440} h={210} start={a(3, 0.05)} end={a(4, 0)} color={OK} />
      <Eq x={960} y={595} start={a(3, 0.15)} end={a(4, 0)} tex={col(OK, T`6+14=20\le 20\ \checkmark`)} size={70} center />
      <Label x={960} y={690} start={a(3, 0.45)} end={a(4, 0)} size={48} color={OK}>six answered still fits</Label>
      {trap('C', '36', a(4, 0), INF, <Tex tex={T`1+2+3+\dots+8=36`} size={64} />, <>if you allow 7 answered</>)}
      <Card x={240} y={570} w={1440} h={210} start={a(5, 0.05)} color={RED} />
      <Eq x={960} y={595} start={a(5, 0.15)} tex={col(RED, T`7+14=21>20\ \times`)} size={70} center />
      <Label x={960} y={690} start={a(5, 0.45)} size={48} color={RED}>one too many</Label>
    </>
  );
};

// -- Variant
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={150} start={a(0, 0.05)} size={76} weight={900}>A quiz with 14 questions</Label>
      <ChipRow y={280} start={[a(1, 0.0), a(1, 0.2), a(1, 0.4)]} right="+3" />
      <Label x={960} y={450} start={a(1, 0.6)} size={64} color={VIO} weight={900}>Exactly three ways: how many scores?</Label>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <EqSplit x={170} y={150} parts={[[tile(OK, '2 right'), a(0, 0.1)], [col(OK, T`=+6`), a(0, 0.2)], [',', a(0, 0.4)], [tile(RED, '3 wrong'), a(0, 0.4)], [col(RED, T`=-6`), a(0, 0.55)]]} size={60} />
      <Label x={170} y={250} start={a(0, 0.75)} center={false} size={56} color={GRN} weight={900}>TRADE: +2 right, +3 wrong</Label>
      <EqSplit x={170} y={360} parts={[[T`2+3=5`, a(1, 0.1)], [<span key="a" style={{ color: GREY }}>per trade</span>, a(1, 0.2)], [T`2\text{ trades}=10`, a(1, 0.5)]]} size={60} />
      <EqSplit x={170} y={470} parts={[[T`r+w+10\le 14`, a(2, 0.05)], [T`\Rightarrow`, a(2, 0.4)], [T`\boxed{r+w\le 4}`, a(2, 0.5)]]} size={64} />
      <EqSplit x={170} y={590} parts={[[tile(RED, '4th way'), a(3, 0.1)], [col(RED, T`15>14\ \times`), a(3, 0.35)]]} size={62} />
      <Eq x={170} y={710} start={a(4, 0.05)} tex={T`1+2+3+4+5=15`} size={68} />
      <Badge x={1560} y={560} value="15" start={a(4, 0.6)} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// -- Recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={210} y={230} w={1500} h={380} start={a(0, 0)} color={VIO} />
      <div style={{ position: 'absolute', left: 210, top: 260, width: 1500, textAlign: 'center', ...fadeUp(f, a(0, 0.05)) }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: VIO, letterSpacing: 2 }}>KEY IDEA</div>
        <div style={{ fontSize: 80, fontWeight: 900, lineHeight: 1.15, marginTop: 20 }}>Ties come from <span style={{ color: GRN }}>one trade</span>, repeated.</div>
        <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.2, marginTop: 28, color: C.ink, opacity: ease(f, a(0, 0.5), 12) }}>Find the trade, count the chains.</div>
      </div>
      <SignOff start={a(1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-zero': Zero,
  'sol1-trade': Trade,
  'sol1-chain': Chain,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big dot triangle with one green trade chain. No answer, no count, no choices.
export const Thumb: React.FC = () => {
  const S = 28;
  const px = (r: number, w: number): P => [50 + S * r, 590 - S * w];
  const A = px(0, 0), B = px(2, 5), D = px(4, 10);
  const head = (a: P, b: P) => {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const h = (s: number) => `${b[0] - 30 * Math.cos(ang + s)} ${b[1] - 30 * Math.sin(ang + s)}`;
    return `M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`;
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Totals', <span key="t" style={{ color: VIO }}>Tie?</span>]}>
      <svg width={660} height={640} viewBox="0 0 660 640">
        <path d={`M ${px(0, 0).join(' ')} L ${px(20, 0).join(' ')} L ${px(0, 20).join(' ')} Z`} fill="rgba(12,194,129,0.08)" />
        {range(21).flatMap((r) =>
          range(21 - r).map((w) => {
            const [x, y] = px(r, w);
            const chain = (r === 0 && w === 0) || (r === 2 && w === 5) || (r === 4 && w === 10);
            return <circle key={`${r}-${w}`} cx={x} cy={y} r={chain ? 13 : 6.5} fill={chain ? GRN : '#b4bacb'} />;
          }),
        )}
        <g stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} />
          <path d={head(A, B)} />
          <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} />
          <path d={head(B, D)} />
        </g>
        <g fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={54} textAnchor="middle">
          <rect x={410} y={70} width={170} height={80} rx={40} fill={OK} />
          <text x={495} y={125} fill="#fff">+5 ✓</text>
          <rect x={410} y={175} width={170} height={80} rx={40} fill={RED} />
          <text x={495} y={230} fill="#fff">−2 ✗</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
