import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-friends-birth-months';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GT = 'rgba(12, 194, 129, 0.16)';
const VT = 'rgba(123, 97, 255, 0.16)';
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;
const fr = (a: string | number, b: string | number) => T`\dfrac{${a}}{${b}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** Shows `a`, then `b` from frame `to`. */
const Sw: React.FC<{ to: number; a: React.ReactNode; b: React.ReactNode }> = ({ to, a, b }) => <>{useCurrentFrame() >= to ? b : a}</>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, pad = '8px 28px', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: pad, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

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

const FracBadge: React.FC<{ x: number; y: number; tex: string; start: number }> = ({ x, y, tex, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 150, width: 300, height: 300, borderRadius: '50%', background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <Tex tex={tex} size={96} color="#fff" />
    </div>
  );
};

// ---------- tokens, month / day strips, links ----------
const TC = ['#f5b50a', '#8f99ab', '#0cc281', '#7b61ff'];
const Tok: React.FC<{ n: number; x: number; y: number; start?: number; to?: { x: number; y: number; at: number }; d?: number; op?: number; bob?: boolean }> = ({
  n, x, y, start = 0, to, d = 90, op = 1, bob = true,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = to ? ease(f, to.at, 16) : 0;
  const px = x + (to ? (to.x - x) * p : 0);
  const py = y + (to ? (to.y - y) * p - 30 * Math.sin(Math.PI * p) : 0) + (bob ? 7 * Math.sin(f / 10 + n * 1.7) * (1 - p) : 0);
  return (
    <div style={{ position: 'absolute', left: px - d / 2, top: py - d / 2, width: d, height: d, borderRadius: '50%', background: TC[n - 1], border: '5px solid #fff', boxSizing: 'border-box', color: '#fff', fontSize: d * 0.55, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 6px 16px rgba(30,40,80,0.22)', opacity: ease(f, start, 6) * op, transform: `scale(${pop(f, start)})` }}>{n}</div>
  );
};

type Geo = { x0: number; w: number; gap: number; labels: string[]; size: number };
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const DAY = 'Mon Tue Wed Thu Fri Sat Sun'.split(' ');
const GM: Geo = { x0: 76, w: 140, gap: 8, labels: MON, size: 46 };
const GMS: Geo = { x0: 60, w: 96, gap: 6, labels: MON, size: 36 };
const GD: Geo = { x0: 130, w: 220, gap: 20, labels: DAY, size: 52 };
const GDS: Geo = { x0: 60, w: 160, gap: 14, labels: DAY, size: 44 };
const cx = (g: Geo, i: number) => g.x0 + i * (g.w + g.gap) + g.w / 2;
const TH = 110;

/** Tile strip. `taken` = [tile, frame it gets shaded, token number]; `pulse` = frame the tiles pulse one by one. */
const Strip: React.FC<{ g: Geo; y: number; start?: number; taken?: [number, number, number][]; pulse?: number }> = ({ g, y, start = 0, taken = [], pulse = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: y, ...fadeUp(f, start, 10) }}>
      {g.labels.map((lb, i) => {
        const tk = taken.find((t) => t[0] === i && f >= t[1]);
        const col = tk ? TC[tk[2] - 1] : '#b6bdd0';
        const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse - i * 3) / 20)));
        return (
          <div key={lb} style={{ position: 'absolute', left: g.x0 + i * (g.w + g.gap), top: 0, width: g.w, height: TH, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${tk ? col : pl > 0.05 ? VIO : '#cfd4e2'}`, background: tk ? `${col}44` : '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: g.size, fontWeight: 900, color: tk ? C.ink : '#6b7388', transform: `scale(${1 + 0.12 * pl})` }}>{lb}</div>
        );
      })}
    </div>
  );
};

const Link: React.FC<{ a: [number, number]; b: [number, number]; start: number; color: string; bend?: number }> = ({ a, b, start, color, bend = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const mx = (a[0] + b[0]) / 2;
  const my = Math.min(a[1], b[1]) - bend * d;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 14)} />
    </svg>
  );
};

// ---------- mini pictures: where do the four friends land? ----------
const Mini: React.FC<{ x: number; y: number; s?: number; start: number; cells: number[]; ring?: number }> = ({ x, y, s = 1, start, cells, ring }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const stack: number[] = [];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 300, boxSizing: 'border-box', background: '#fff', border: `5px solid ${ring ? RED : '#cfd4e2'}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)',
      transform: `scale(${s * pop(f, start)})`, transformOrigin: '0 0', opacity: ease(f, start, 6) }}>
      {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: 'absolute', left: 19 + i * 78, top: 222, width: 70, height: 56, borderRadius: 12, background: '#e8eaf1' }} />)}
      {cells.map((c, k) => {
        stack[c] = (stack[c] ?? 0) + 1;
        return <div key={k} style={{ position: 'absolute', left: 19 + c * 78 + 11, top: 222 - 4 - stack[c] * 54, width: 48, height: 48, borderRadius: '50%', background: TC[k], border: '3px solid #fff', boxSizing: 'border-box', color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k + 1}</div>;
      })}
    </div>
  );
};
const MINIS: [string, number[]][] = [['a pair', [1, 1, 3, 4]], ['two pairs', [0, 0, 3, 3]], ['three together', [1, 1, 1, 4]], ['all four', [2, 2, 2, 2]]];

// ---------- question card and the choices ----------
const QCard: React.FC<{ y?: number; start: number; m?: number }> = ({ y = 140, start, m = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Four friends each tell their birth month. Assume each of the 12 months is equally likely for each friend. What is the probability that {m >= INF ? 'at least two' : <Mark on={m}>at least two</Mark>} of them share a birth month?
    </div>
  );
};
const CH = [fr(1, 12), fr(1, 4), fr(41, 96), fr(1, 2), fr(55, 96)];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- 96-part bar ----------
const BW = 1600, BU = BW / 96;
const Bar: React.FC<{ x: number; y: number; start: number; takeAt: number; revealAt?: number }> = ({ x, y, start, takeAt, revealAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const tp = ease(f, takeAt, 16);
  const rev = f >= revealAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: BW, height: 90, opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: GT, border: `5px solid ${GRN}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 16, backgroundImage: `repeating-linear-gradient(90deg, transparent 0, transparent ${BU - 1.5}px, rgba(255,255,255,0.7) ${BU - 1.5}px, rgba(255,255,255,0.7) ${BU}px)`, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 55 * BU * tp, height: 90, borderRadius: '16px 0 0 16px', background: VIO, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>{tp > 0.95 && '55'}</div>
      {tp > 0.95 && (
        <div style={{ position: 'absolute', left: 55 * BU, top: 0, width: 41 * BU, height: 90, boxSizing: 'border-box', borderRadius: '0 16px 16px 0', border: `5px ${rev ? 'solid' : 'dashed'} ${rev ? OK : '#9aa3b8'}`, background: rev ? OK : 'transparent', color: rev ? '#fff' : '#9aa3b8', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: rev ? `scale(${Math.min(1.04, pop(f, revealAt))})` : undefined }}>{rev ? '41' : '?'}</div>
      )}
    </div>
  );
};

// ---------- intro ----------
const HX = [420, 740, 1060, 1380];
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Strip g={GM} y={560} start={0} />
    {HX.map((x, i) => <Tok key={i} n={i + 1} x={x} y={400} start={4 + i * 6} />)}
    <Chip x={960} y={190} center start={at(scene, 0, 0.5)} color={VIO} size={72}>Same month?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 3, 0.55 + k * 0.08));
  return (
    <>
      <QCard y={140} start={at(scene, 1, 0.0)} m={at(scene, 3, 0.35)} />
      <Strip g={GM} y={520} pulse={at(scene, 2, 0.45)} />
      {HX.map((x, i) => <Tok key={i} n={i + 1} x={x} y={440} start={i === 0 ? 0 : at(scene, 1, 0.25 + i * 0.12)} />)}
      <ChoiceRow x={60} y={680} size={48} start={at(scene, 3, 0.5)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    {MINIS.map(([lb, cells], k) => (
      <Fragment2 key={lb}>
        <Mini x={84 + k * 444} y={190} start={at(scene, 0, 0.25 + k * 0.2)} cells={cells} />
        <Label x={294 + k * 444} y={510} size={48} color={VIO} start={at(scene, 0, 0.3 + k * 0.2)}>{lb}</Label>
      </Fragment2>
    ))}
    <Chip x={960} y={640} center start={at(scene, 1, 0.25)} color={GRN} size={60}>only the month matters</Chip>
    <Chip x={960} y={760} center soft start={at(scene, 1, 0.6)} color={VIO} size={48}>not the day, not the year</Chip>
  </>
);
const Fragment2: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={VIO} size={52}>At least two share a month?</Chip>
    <Strip g={GMS} y={430} />
    {[0, 1, 2, 3].map((i) => <Tok key={i} n={i + 1} x={260 + i * 260} y={320} d={80} />)}
    <ChoiceRow x={60} y={620} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Flip: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Win to={L1 + 4}>
        {MINIS.map(([lb, cells], k) => <Mini key={lb} x={84 + k * 444} y={190} start={4 + k * 6} cells={cells} />)}
        <Chip x={960} y={560} center start={at(scene, 0, 0.55)} color={RED} size={56}>at least two share: many cases</Chip>
      </Win>
      <Chip x={960} y={150} center start={at(scene, 1, 0.1)} color={VIO} size={64}>the opposite</Chip>
      <Mini x={687} y={285} s={1.3} start={at(scene, 1, 0.3)} cells={[0, 1, 3, 4]} />
      <Chip x={960} y={690} center soft start={at(scene, 1, 0.55)} color={GRN} size={56}>all four months differ</Chip>
    </>
  );
};

const Walk: SceneComponent = ({ scene }) => {
  const SY = 580;
  const land = [at(scene, 0, 0.55), at(scene, 1, 0.4), at(scene, 2, 0.45), at(scene, 3, 0.45)];
  const tiles = [2, 7, 10, 0];
  const taken: [number, number, number][] = tiles.map((t, i) => [t, land[i] + 12, i + 1]);
  const fx: [string, string][] = [['2', fr(11, 12)], ['3', fr(10, 12)], ['4', fr(9, 12)]];
  return (
    <>
      <Strip g={GM} y={SY} taken={taken} />
      {tiles.map((t, i) => <Tok key={i} n={i + 1} x={HX[i]} y={400} to={{ x: cx(GM, t), y: SY - 62, at: land[i] }} />)}
      <Chip x={60} y={170} start={at(scene, 0, 0.4)} color={GRN} soft size={44}>friend 1: any month</Chip>
      {fx.map(([n, t], k) => (
        <Chip key={n} x={[640, 1060, 1480][k]} y={150} start={at(scene, k + 1, 0.55)} color={VIO} soft size={48}>
          <span>friend {n}</span><Tex tex={t} size={52} color={VIO} />
        </Chip>
      ))}
    </>
  );
};

const Multiply: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const sz = 64;
  const tex = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <>
      <EqSplit x={100} y={140} size={sz} parts={[
        [fr(11, 12), at(scene, 0, 0.1)],
        [T`\times`, at(scene, 0, 0.25)],
        [<Sw key="a" to={at(scene, 0, 0.75)} a={tex(fr(10, 12))} b={<span style={{ color: VIO }}>{tex(fr(5, 6))}</span>} />, at(scene, 0, 0.3)],
        [T`\times`, at(scene, 0, 0.45)],
        [<Sw key="b" to={at(scene, 1, 0.5)} a={tex(fr(9, 12))} b={<span style={{ color: VIO }}>{tex(fr(3, 4))}</span>} />, at(scene, 0, 0.5)],
      ]} />
      <EqSplit x={100} y={345} size={sz} parts={[
        [fr(T`11 \times 5 \times 3`, T`12 \times 6 \times 4`), at(scene, 2, 0.1)],
        [T`= ${fr(165, 288)}`, at(scene, 2, 0.7)],
        [T`= ${fr(55, 96)}`, at(scene, 3, 0.4)],
      ]} />
      <EqSplit x={620} y={140} size={52} end={L6} parts={[[T`1 - ${fr(55, 96)} = ${fr('96 - 55', 96)}`, at(scene, 4, 0.5)]]} />
      <Chip x={1100} y={400} start={at(scene, 3, 0.55)} end={L5} color={VIO} size={56}>all four differ</Chip>
      <Label x={100} y={535} center={false} size={44} color={C.muted} start={at(scene, 4, 0.05)}>1 whole = 96 equal parts</Label>
      <Bar x={100} y={597} start={L4 + 4} takeAt={at(scene, 4, 0.6)} revealAt={L5 + 8} />
      <Confetti x={1560} y={300} start={endOf(scene, 5)} seed={3} />
      <FracBadge x={1560} y={300} tex={fr(41, 96)} start={L5 + 8} />
      <Chime start={endOf(scene, 5)} />
      <ChoiceRow x={60} y={735} size={48} start={L6} greenAt={L6 + 6} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8);
  const sz = 52;
  const rows: [string, number, string, string][] = [['friend 2', 275, 'hits the 1 taken month', ''], ['friend 3', 435, 'hits 1 of 2 taken', ''], ['friend 4', 595, 'hits 1 of 3 taken', '']];
  return (
    <>
      <Chip x={60} y={150} start={at(scene, 0, 0.3)} color={VIO} size={56}>Who makes the FIRST match?</Chip>
      <Win to={L7}>
        {rows.map(([lb, y, note], k) => (
          <Fragment2 key={lb}>
            <Chip x={60} y={y + 30} start={at(scene, [1, 2, 4][k], 0.15)} color={GRN} soft size={44}>{lb}</Chip>
            <Chip x={1250} y={y + 30} start={at(scene, [1, 2, 4][k], 0.55)} end={L6} color={RED} soft size={44}>{note}</Chip>
          </Fragment2>
        ))}
        <EqSplit x={400} y={275} size={sz} parts={[[fr(1, 12), at(scene, 1, 0.5)], [T`= ${fr(T`1 \times 144`, T`12 \times 144`)} = ${fr(144, 1728)}`, at(scene, 6, 0.5)]]} />
        <EqSplit x={400} y={435} size={sz} parts={[[fr(11, 12), at(scene, 2, 0.5)], [T`\times ${fr(2, 12)}`, at(scene, 2, 0.8)], [T`= ${fr(22, 144)}`, at(scene, 3, 0.55)], [T`= ${fr(T`22 \times 12`, T`144 \times 12`)} = ${fr(264, 1728)}`, at(scene, 6, 0.7)]]} />
        <EqSplit x={400} y={595} size={sz} parts={[[T`${fr(11, 12)} \times ${fr(10, 12)}`, at(scene, 4, 0.45)], [T`\times ${fr(3, 12)}`, at(scene, 4, 0.8)], [T`= ${fr(330, 1728)}`, at(scene, 5, 0.6)]]} />
      </Win>
      <EqSplit x={100} y={345} size={sz} parts={[
        [fr(144, 1728), at(scene, 7, 0.1)],
        [T`+ ${fr(264, 1728)}`, at(scene, 7, 0.3)],
        [T`+ ${fr(330, 1728)}`, at(scene, 7, 0.5)],
        [T`= ${fr(738, 1728)}`, at(scene, 7, 0.75)],
      ]} />
      <Chip x={1050} y={150} start={at(scene, 6, 0.3)} end={L7} color={GRN} soft size={44}>each over 1728</Chip>
      <EqSplit x={100} y={535} size={sz} parts={[[fr(T`738 \div 18`, T`1728 \div 18`), at(scene, 8, 0.2)], [T`= ${fr(41, 96)}`, at(scene, 8, 0.6)]]} />
      <Chip x={1200} y={560} start={L8 + 90} color={OK} size={56}>✓ same as before</Chip>
    </>
  );
};

// ---------- traps ----------
const CHead: React.FC<{ letter: string; tex: string; start: number }> = ({ letter, tex, start }) => (
  <Chip x={60} y={150} start={start} color={RED} size={52} pad="16px 30px">
    <span>Choice {letter}</span><Tex tex={tex} size={48} color="#fff" />
  </Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const DX = [500, 820, 1140, 1460];
  const pairs: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3]];
  const TY = 570;
  return (
    <>
      <Win from={L[0]} to={L[1]}>
        <CHead letter="A" tex={fr(1, 12)} start={L[0] + 4} />
        <Link a={[500, 520]} b={[820, 520]} start={at(scene, 0, 0.2)} color={GRN} />
        <Tok n={1} x={500} y={520} start={L[0] + 6} /><Tok n={2} x={820} y={520} start={L[0] + 10} />
        <Label x={660} y={600} size={46} color={GRN} start={at(scene, 0, 0.25)}>the two you named</Label>
        <Tok n={3} x={1140} y={520} op={0.5} start={at(scene, 0, 0.55)} /><Tok n={4} x={1460} y={520} op={0.5} start={at(scene, 0, 0.6)} />
        <Chip x={1300} y={660} center soft start={at(scene, 0, 0.7)} color={RED} size={48}>but any two will do</Chip>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <CHead letter="D" tex={fr(1, 2)} start={L[1] + 4} />
        {pairs.map(([a, b], k) => <Link key={k} a={[DX[a], TY - 45]} b={[DX[b], TY - 45]} start={at(scene, 1, 0.2 + k * 0.09)} color={k < 3 ? VIO : '#c68af0'} bend={0.5} />)}
        {DX.map((x, i) => <Tok key={i} n={i + 1} x={x} y={TY} start={L[1] + 6 + i * 3} />)}
        <Chip x={960} y={700} center soft start={at(scene, 1, 0.65)} color={VIO} size={52}>6 pairs</Chip>
        <EqSplit x={1380} y={175} size={64} parts={[[T`6 \times ${fr(1, 12)} = ${fr(1, 2)}`, at(scene, 1, 0.8)]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <CHead letter="D" tex={fr(1, 2)} start={L[2]} />
        <div style={{ position: 'absolute', left: 860, top: 650, width: 200, height: TH, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${RED}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: '#6b7388' }}>May</div>
        <Link a={[860, 580]} b={[1060, 580]} start={at(scene, 2, 0.3)} color={RED} />
        <Link a={[860, 580]} b={[960, 460]} start={at(scene, 2, 0.45)} color={RED} />
        <Link a={[1060, 580]} b={[960, 460]} start={at(scene, 2, 0.6)} color={RED} />
        <Tok n={1} x={860} y={580} start={L[2] + 4} bob={false} /><Tok n={2} x={1060} y={580} start={L[2] + 8} bob={false} /><Tok n={3} x={960} y={460} start={L[2] + 12} bob={false} />
        <Chip x={1250} y={470} start={at(scene, 2, 0.7)} color={RED} soft size={50}>3 pairs, 1 group</Chip>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <CHead letter="B" tex={fr(1, 4)} start={L[3] + 4} />
        <Strip g={GM} y={600} taken={[[2, 0, 1], [7, 0, 2], [10, 0, 3]]} />
        {[2, 7, 10].map((t, i) => <Tok key={i} n={i + 1} x={cx(GM, t)} y={540} bob={false} />)}
        <Tok n={4} x={960} y={410} />
        <EqSplit x={1100} y={165} size={64} parts={[[T`${fr(3, 12)} = ${fr(1, 4)}`, at(scene, 3, 0.7)]]} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <CHead letter="B" tex={fr(1, 4)} start={L[4]} />
        <Strip g={GM} y={600} taken={[[2, 0, 1], [7, 0, 3]]} />
        <Tok n={1} x={cx(GM, 2) - 34} y={540} bob={false} /><Tok n={2} x={cx(GM, 2) + 34} y={540} bob={false} /><Tok n={3} x={cx(GM, 7)} y={540} bob={false} />
        <Tok n={4} x={960} y={410} />
        <Chip x={cx(GM, 2)} y={380} center start={at(scene, 4, 0.3)} color={RED} soft size={48}>already a match!</Chip>
      </Win>
      <Win from={L[5]}>
        <CHead letter="E" tex={fr(55, 96)} start={L[5] + 4} />
        <Bar x={100} y={420} start={L[5] + 6} takeAt={L[5] + 12} />
        <Chip x={960} y={550} center soft start={at(scene, 5, 0.35)} color={RED} size={52}>that is only: all four differ</Chip>
        <EqSplit x={960} y={665} center size={52} parts={[[T`1 - ${fr(55, 96)}`, at(scene, 5, 0.75)]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Strip g={GD} y={540} />
    {[0, 1, 2].map((i) => <Tok key={i} n={i + 1} x={560 + i * 400} y={400} start={at(scene, 0, 0.3 + i * 0.15)} />)}
    <Chip x={960} y={720} center start={at(scene, 1, 0.4)} color={VIO} size={56}>at least two on the same day?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Strip g={GDS} y={440} />
    {[0, 1, 2].map((i) => <Tok key={i} n={i + 1} x={300 + i * 300} y={330} d={80} />)}
    <Chip x={60} y={620} start={0} color={VIO} size={52}>at least two on the same day?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const SY = 660;
  const land = [at(scene, 0, 0.3), at(scene, 0, 0.7), at(scene, 1, 0.3)];
  const tiles = [1, 4, 6];
  return (
    <>
      <EqSplit x={100} y={160} size={56} parts={[
        [fr(6, 7), at(scene, 0, 0.6)],
        [T`\times ${fr(5, 7)}`, at(scene, 1, 0.15)],
        [T`= ${fr(30, 49)}`, at(scene, 1, 0.75)],
      ]} />
      <Chip x={700} y={210} start={at(scene, 0, 0.15)} color={GRN} soft size={46}>all 3 days differ</Chip>
      <EqSplit x={100} y={350} size={56} parts={[[T`1 - ${fr(30, 49)}`, at(scene, 2, 0.1)], [T`= ${fr('49 - 30', 49)}`, at(scene, 2, 0.65)]]} />
      <Strip g={GD} y={SY} taken={tiles.map((t, i) => [t, land[i] + 12, i + 1] as [number, number, number])} />
      {tiles.map((t, i) => <Tok key={i} n={i + 1} x={350 + i * 300} y={560} d={80} to={{ x: cx(GD, t), y: SY - 54, at: land[i] }} />)}
      <Confetti x={1500} y={300} start={endOf(scene, 3)} seed={9} />
      <FracBadge x={1500} y={300} tex={fr(19, 49)} start={L3 + 6} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 250, width: 1600, height: 190, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(useCurrentFrame(), at(scene, 0, 0.25), 8) * (1 - ease(useCurrentFrame(), L1 - 7, 7)) }} />
      <EqSplit x={960} y={290} center end={L1} size={62} parts={[[T`P(\text{at least one match}) = 1 - P(\text{no match})`, at(scene, 0, 0.3)]]} />
      <Chip x={960} y={500} center start={at(scene, 0, 0.7)} end={L1} color={GRN} size={60}>find the opposite, take it from 1</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Keep counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flip': Flip,
  'sol1-walk': Walk,
  'sol1-multiply': Multiply,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four friend tokens above the month strip, none landed. No fractions, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Birthday', <span key="u" style={{ color: RED }}>Twins?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 470 }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 30 + i * 150, top: 40 + (i % 2) * 40, width: 120, height: 120, borderRadius: '50%', background: TC[i], border: '8px solid #fff', boxSizing: 'border-box', boxShadow: '0 8px 20px rgba(30,40,80,0.25)', color: '#fff', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
      ))}
      {'JFMAMJJASOND'.split('').map((m, i) => (
        <div key={i} style={{ position: 'absolute', left: 4 + (i % 6) * 104, top: 250 + Math.floor(i / 6) * 100, width: 94, height: 88, boxSizing: 'border-box', borderRadius: 16, border: '5px solid #cfd4e2', background: '#fff', fontSize: 52, fontWeight: 900, color: '#6b7388', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{m}</div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
