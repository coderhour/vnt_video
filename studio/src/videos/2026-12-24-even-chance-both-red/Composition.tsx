import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-even-chance-both-red';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red; // error red: trap cards / crosses only
const MET = '#8d9ab3';
const RM = '#e2574c'; // red marble
const RMD = '#b73a30';
const BM = '#3b82f6'; // blue marble
const BMD = '#1f55c4';

const fr = (n: string | number, d: string | number) => T`\dfrac{${n}}{${d}}`;

// ---------- building blocks ----------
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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Inline text that only appears when its word is spoken (its space is kept). */
const Rv: React.FC<{ at: number; color?: string; hl?: boolean; children: React.ReactNode }> = ({ at: a, color, hl, children }) => {
  const f = useCurrentFrame();
  if (hl) return <Mark on={a}>{children}</Mark>;
  return <span style={{ opacity: ease(f, a, 8), color, fontWeight: color ? 900 : undefined }}>{children}</span>;
};

// ---------- marbles, bag, tray ----------
const Marble: React.FC<{ x: number; y: number; r?: number; color: 'r' | 'b' | string; start?: number; end?: number; ghost?: boolean; scale?: number; dy?: number; ring?: string }> = ({
  x, y, r = 40, color, start = -1, end = INF, ghost = false, scale = 1, dy = 0, ring,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const c = color === 'r' ? RM : color === 'b' ? BM : color;
  const d = color === 'r' ? RMD : color === 'b' ? BMD : color;
  const p = start < 0 ? 1 : Math.min(1.1, pop(f, start));
  const o = start < 0 ? 1 : ease(f, start, 5);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r + dy, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${p * scale})`, opacity: o * (1 - ease(f, end - 6, 6)),
      background: ghost ? 'transparent' : `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 26%), radial-gradient(circle at 50% 50%, ${c} 50%, ${d} 100%)`,
      border: ghost ? `5px dashed ${c}` : ring ? `6px solid ${ring}` : 'none', boxShadow: ghost ? 'none' : '0 3px 8px rgba(30,40,80,0.25)' }} />
  );
};

const BAG_POS: [number, number][] = [[-80, -70], [30, -90], [110, -30], [-120, 10], [-20, 0], [75, 50], [-60, 90], [40, 125]];
const Bag: React.FC<{ cx: number; cy: number; s?: number; blues: number[]; n?: number; pulseRed?: number; pulseBlue?: number; appear?: (i: number) => number; gone?: Record<number, number> }> = ({
  cx, cy, s = 1, blues, n = 8, pulseRed = INF, pulseBlue = INF, appear, gone = {},
}) => {
  const f = useCurrentFrame();
  const pls = (a: number) => 1 + 0.28 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 22)));
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${s})`, transformOrigin: '0 0' }}>
      <svg style={{ position: 'absolute', left: -200, top: -260 }} width={400} height={520} viewBox="-200 -260 400 520">
        <path d="M -62 -250 C -50 -205 -195 -160 -190 45 C -186 190 -110 252 0 252 C 110 252 186 190 190 45 C 195 -160 50 -205 62 -250 Z" fill="#ead9b6" stroke="#b79a60" strokeWidth={8} />
        <path d="M -68 -236 Q 0 -200 68 -236" fill="none" stroke="#b79a60" strokeWidth={10} strokeLinecap="round" />
        <path d="M -66 -252 L 66 -252" stroke="#b79a60" strokeWidth={14} strokeLinecap="round" />
      </svg>
      {BAG_POS.slice(0, n).map(([x, y], i) => {
        const b = blues.includes(i);
        const st = appear ? appear(i) : -1;
        const g = gone[i] ?? INF;
        return <Marble key={i} x={x} y={y} r={34} color={b ? 'b' : 'r'} start={st} end={g} scale={b ? pls(pulseBlue) : pls(pulseRed)} />;
      })}
    </div>
  );
};

const QBox: React.FC<{ x: number; y: number; w: number; sz: number; children: React.ReactNode }> = ({ x, y, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

// ---------- pieces for this video ----------
/** The covered red heap: a cloth dome with "?" (no countable reds). `lift` raises it away. */
const Dome: React.FC<{ x: number; y: number; w: number; h: number; start?: number; lift?: number; fs?: number }> = ({ x, y, w, h, start = 0, lift = INF, fs = 110 }) => {
  const f = useCurrentFrame();
  const l = ease(f, lift, 14);
  if (f < start - 1 || l >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - 150 * l, width: w, height: h, boxSizing: 'border-box', borderRadius: '50% 50% 16% 16% / 78% 78% 16% 16%', background: 'linear-gradient(160deg,#b3a5ff,#7b61ff)', border: '6px solid #5b43d6', boxShadow: '0 8px 20px rgba(30,40,80,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: fs, fontWeight: 900, opacity: ease(f, start, 10) * (1 - l), transform: `scale(${0.9 + 0.1 * pop(f, start)})` }}>?</div>
  );
};
/** Dome sized to sit on a Bag at (cx, cy) with scale s. */
const BagCover: React.FC<{ cx: number; cy: number; s: number; start?: number; lift?: number }> = ({ cx, cy, s, start = 0, lift }) => (
  <Dome x={cx - 150 * s} y={cy - 130 * s} w={300 * s} h={240 * s} start={start} lift={lift} fs={Math.round(120 * s)} />
);
const BlueGrid: React.FC<{ x: number; y: number; n: number; cols: number; r?: number; start: number; gap?: number }> = ({ x, y, n, cols, r = 38, start, gap = 6 }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Marble key={i} x={x + (i % cols) * (2 * r + 14) + r} y={y + Math.floor(i / cols) * (2 * r + 14) + r} r={r} color="b" start={start + i * gap} />
    ))}
  </>
);
const VALS = [9, 10, 12, 15, 18];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; end?: number; greenAt?: number; size?: number; ring?: number; ringEnd?: number }> = ({ x, y, start = 0, end = INF, greenAt = INF, size = 56, ring = -1, ringEnd = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start - 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {VALS.map((v, i) => {
        const green = i === 3 && f >= greenAt;
        return (
          <div key={v} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : i === ring && f < ringEnd ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? Math.min(1.12, pop(f, greenAt)) : 1})` }}>
            <span style={{ fontSize: size, fontWeight: 900, color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
            {green && <span style={{ fontSize: size, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const RedDot: React.FC<{ s?: number }> = ({ s = 44 }) => (
  <span style={{ display: 'inline-block', width: s, height: s, borderRadius: '50%', background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 26%), radial-gradient(circle at 50% 50%, ${RM} 50%, ${RMD} 100%)` }} />
);
const QCard: React.FC<{ blue: number; p: string; x?: number; y?: number; w?: number; sz?: number; rv?: number[]; hl?: boolean }> = ({ blue, p, x = 420, y = 150, w = 1440, sz = 48, rv = [0, 0, 0, 0], hl = false }) => (
  <QBox x={x} y={y} w={w} sz={sz}>
    <Rv at={rv[0]} hl={hl}>A bag has some red marbles and {blue} blue marbles.</Rv>{' '}
    <Rv at={rv[1]} hl={hl}>Two marbles are drawn at random without replacement.</Rv>{' '}
    <Rv at={rv[2]} hl={hl}>The probability that both are red is {p}.</Rv>{' '}
    <Rv at={rv[3]} hl={hl}>How many red marbles are in the bag?</Rv>
  </QBox>
);
const FULL = (blue: number, p: string) => <QCard blue={blue} p={p} x={420} w={930} sz={46} rv={[-99, -99, -99, -99]} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.3);
  const b = at(scene, 0, 0.62);
  const q = at(scene, 0, 0.7);
  return (
    <>
      <Bag cx={360} cy={470} blues={[]} n={0} />
      <BagCover cx={360} cy={470} s={1} />
      <BlueGrid x={700} y={290} n={6} cols={3} start={2} gap={4} />
      <Label x={820} y={190} start={8} size={56} weight={900} color={BMD}>6 blue</Label>
      <Marble x={1300} y={560} r={56} color="r" start={a} />
      <Marble x={1450} y={560} r={56} color="r" start={b} />
      <Label x={1375} y={420} start={a} size={56} weight={900} color={RMD}>two reds</Label>
      <div style={{ position: 'absolute', left: 1020, top: 680, width: 700, textAlign: 'center', fontSize: 84, fontWeight: 900, color: VIO, opacity: ease(f, q, 10), transform: `scale(${0.85 + 0.15 * pop(f, q)})` }}>even chance?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const k = ease(f, 0, 26);
  return (
    <>
      <Bag cx={330 - 100 * k} cy={470 - 30 * k} s={1 - 0.4 * k} blues={[]} n={0} />
      <BagCover cx={330 - 100 * k} cy={470 - 30 * k} s={1 - 0.4 * k} />
      <QCard blue={6} p="1/2" rv={[L(1, 0.35), L(2, 0.1), L(3, 0.1), L(3, 0.5)]} hl />
      <Marble x={500} y={620} r={46} color="r" start={L(2, 0.45)} />
      <Marble x={650} y={620} r={46} color="r" start={L(2, 0.75)} />
      <Label x={390} y={740} center={false} start={L(2, 0.5)} end={L(4)} size={46} weight={800} color={MET}>first one stays out</Label>
      <Chip x={800} y={590} start={L(3, 0.3)} color={VIO} soft size={52}>P(both red) = 1/2</Chip>
      <Chip x={1330} y={590} start={L(3, 0.7)} color={VIO} size={52}>red = ?</Chip>
      <ChoiceRow x={250} y={760} start={L(4)} size={48} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Bag cx={230} cy={470} s={0.6} blues={[]} n={0} />
      <BagCover cx={230} cy={470} s={0.6} />
      <Chip x={480} y={230} start={L(0, 0.1)} color={OK} soft size={56}>we know: P(both red) = 1/2 ✓</Chip>
      <Chip x={480} y={380} start={L(0, 0.55)} color={VIO} soft size={56}>mystery: red marbles = ?</Chip>
      <Chip x={480} y={560} start={L(1, 0.4)} color={MET} soft size={56}>after the first draw: all marbles −1</Chip>
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    {FULL(6, '1/2')}
    <Bag cx={230} cy={470} s={0.6} blues={[]} n={0} />
    <BagCover cx={230} cy={470} s={0.6} />
    <ChoiceRow x={250} y={700} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Write: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={150} y={180} start={L(0, 0.3)} tex={T`\text{red} = r`} size={64} />
      <Eq x={800} y={180} start={L(0, 0.6)} tex={T`\text{total} = r + 6`} size={64} />
      <EqSplit x={150} y={380} size={84}
        parts={[
          [fr('r\\vphantom{1}', 'r + 6'), L(1, 0.55)],
          [T`\times ${fr('r - 1', 'r + 5')}`, L(2, 0.6)],
          [T`= ${fr(1, 2)}`, L(3, 0.65)],
        ]} />
      <Bag cx={1700} cy={330} s={0.5} blues={[]} n={0} />
      <BagCover cx={1700} cy={330} s={0.5} />
      <Marble x={1520} y={330} r={40} color="r" start={L(2, 0.05)} />
      <Chip x={1230} y={600} start={L(2, 0.5)} color={MET} soft size={50}>red −1, total −1</Chip>
    </>
  );
};
const Solve: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const box = (x: number, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 590, width: 150, height: 120, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 22, background: '#fff', opacity: ease(useCurrentFrame(), s, 10) }} />
  );
  const pair = (x: number, tex: string, gap: number, s: number) => (
    <>
      <Card x={x} y={560} w={520} h={190} start={s} color={RED} />
      <Eq x={x + 40} y={575} start={s + 4} tex={tex} size={58} />
      <Label x={x + 40} y={665} center={false} start={s + 8} size={46} color={MET}>{gap} apart</Label>
      <Label x={x + 400} y={645} center={false} start={s + 12} size={78} weight={900} color={RED}>✗</Label>
    </>
  );
  return (
    <>
      <Eq x={150} y={170} start={L(0, 0.35)} tex={T`2r(r - 1) = (r + 6)(r + 5)`} size={58} />
      <Eq x={150} y={260} start={L(1, 0.5)} tex={T`2r^2 - 2r = r^2 + 11r + 30`} size={58} />
      <Eq x={150} y={350} start={L(2, 0.5)} tex={T`r^2 - 13r = 30`} size={58} />
      <Eq x={150} y={440} start={L(3, 0.5)} tex={T`r(r - 13) = 30`} size={58} color={VIO} />
      <Win from={L(4)} to={L(5)}>
        {box(300, L(4, 0.3))}
        <Label x={470} y={610} center={false} start={L(4, 0.3)} size={70} weight={900}>×</Label>
        {box(560, L(4, 0.3))}
        <Label x={740} y={610} center={false} start={L(4, 0.4)} size={64} weight={900}>= 30</Label>
        <Label x={300} y={730} center={false} start={L(4, 0.7)} size={52} weight={900} color={VIO}>13 apart</Label>
      </Win>
      <Win from={L(5)} to={L(6)}>
        {pair(100, T`1 \times 30`, 29, L(5, 0.05))}
        {pair(680, T`3 \times 10`, 7, L(5, 0.4))}
        {pair(1260, T`5 \times 6`, 1, L(5, 0.7))}
      </Win>
      <Win from={L(6)} to={L(7)}>
        <Eq x={560} y={575} start={L(6, 0.05)} tex={T`2 \times ?`} size={96} color={VIO} />
        <Label x={1100} y={600} center={false} start={L(6, 0.6)} size={52} weight={800}>r is the bigger number</Label>
      </Win>
      <Eq x={1230} y={170} start={L(7, 0.2)} tex={T`r = 15`} size={130} color={OK} />
      <Eq x={560} y={575} start={L(7, 0.05)} tex={T`2 \times 15 = 30`} size={72} color={OK} />
      <ChoiceRow x={250} y={740} start={L(7, 0.2)} greenAt={L(7, 0.55)} size={50} />
      <Chime start={at(scene, 7, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const PROB: [number, number, number][] = [[9, 12, 35], [10, 3, 8], [12, 22, 51], [15, 1, 2], [18, 51, 92]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const BY = 690;
  const px = (i: number) => 330 + i * 230;
  const py = (p: number) => BY - ((p - 0.3) / 0.3) * 440;
  const HY = py(0.5);
  return (
    <>
      <Win from={0} to={L(5)}>
        <ChoiceRow x={250} y={170} start={0} size={50} ring={f >= L(0, 0.55) ? 2 : -1} ringEnd={L(3)} />
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Eq x={150} y={300} start={L(1, 0.3)} tex={T`${fr(12, 18)} = ${fr(2, 3)}`} size={72} />
        <Eq x={850} y={300} start={L(1, 0.7)} tex={T`${fr(11, 17)} < ${fr(2, 3)}`} size={72} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Eq x={150} y={530} start={L(2, 0.1)} tex={T`${fr(2, 3)} \times ${fr(2, 3)} = ${fr(4, 9)} < ${fr(1, 2)}`} size={80} />
        <Chip x={1100} y={600} start={L(2, 0.75)} color={VIO} soft size={52}>↑ more red</Chip>
      </Win>
      <Win from={L(3)} to={L(5)}>
        <Eq x={150} y={300} start={L(3, 0.2)} tex={T`${fr(15, 21)} = ${fr(5, 7)}`} size={72} />
        <Eq x={850} y={300} start={L(3, 0.65)} tex={T`${fr(14, 20)} = ${fr(7, 10)}`} size={72} />
        <Eq x={150} y={530} start={L(4, 0.05)} end={L(4, 0.45)} tex={T`${fr(5, 7)} \times ${fr(7, 10)}`} size={80} />
        <Eq x={150} y={530} start={L(4, 0.45)} tex={T`${fr(5, 7)} \times ${fr(7, 10)} = ${fr(5, 10)} = ${fr(1, 2)}`} size={80} color={OK} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <div style={{ position: 'absolute', left: 250, top: HY - 3, width: 1250, height: 6, background: VIO, opacity: 0.7 }} />
        <Label x={1520} y={HY - 28} center={false} start={L(5)} size={52} weight={900} color={VIO}>1/2</Label>
        {PROB.map(([v, n, d], i) => {
          const p = n / d;
          const s = L(5, 0.08 + i * 0.16);
          const good = v === 15;
          return (
            <div key={v}>
              <Marble x={px(i)} y={py(p)} r={30} color={good ? OK : MET} start={s} />
              <Label x={px(i)} y={BY + 56} start={s} size={52} weight={900} color={good ? OK : C.ink}>{v}</Label>
            </div>
          );
        })}
      </Win>
      <Win from={L(6)} to={INF}>
        <Card x={300} y={300} w={1300} h={300} start={L(6)} color={VIO} />
        <Label x={950} y={350} start={L(6, 0.1)} size={64} weight={900}>Few choices? Test them.</Label>
        <Label x={950} y={450} start={L(6, 0.45)} size={56} weight={800} color={VIO}>Start in the middle!</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X0 = 260;
  const W = 1500;
  const SY = 230;
  const xs = (p: number) => X0 + p * W;
  const marks: [string, number, number, number][] = [['A', 12 / 35, 1, -1], ['B', 3 / 8, 2, 1], ['C', 22 / 51, 3, -1], ['E', 51 / 92, 4, -1]];
  const trap = (i: number, tex: string, note: string, high = false) => (
    <Win from={L(i)} to={L(i + 1)}>
      <Card x={250} y={410} w={1400} h={380} start={L(i)} color={RED} />
      <Eq x={300} y={465} start={L(i, 0.2)} tex={tex} size={72} />
      <Label x={300} y={690} center={false} start={L(i, 0.6)} size={54} weight={800} color={high ? RMD : MET}>{note}</Label>
      <Label x={1520} y={540} center={false} start={L(i, 0.7)} size={110} weight={900} color={RED}>✗</Label>
    </Win>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: X0, top: SY - 8, width: W, height: 16, borderRadius: 8, background: '#dfe3ee' }} />
      <Label x={X0} y={SY + 20} start={0} size={44} weight={800} color={MET}>0</Label>
      <Label x={X0 + W} y={SY + 20} start={0} size={44} weight={800} color={MET}>1</Label>
      <div style={{ position: 'absolute', left: xs(0.5) - 4, top: SY - 50, width: 8, height: 100, background: VIO }} />
      <Label x={xs(0.5)} y={SY - 118} start={L(0, 0.3)} size={52} weight={900} color={VIO}>1/2</Label>
      <Win from={L(0)} to={L(1)}>
        {Array.from({ length: 12 }, (_, i) => (
          <Marble key={i} x={430 + i * 90} y={410} r={32} color={i < 6 ? 'r' : 'b'} start={L(0, 0.1 + i * 0.02)} />
        ))}
        <Eq x={480} y={520} start={L(0, 0.5)} tex={T`\text{one draw: } ${fr(6, 12)} = ${fr(1, 2)}`} size={72} />
      </Win>
      {trap(1, T`9:\ ${fr(9, 15)} \times ${fr(8, 14)} = ${fr(12, 35)}`, 'about 12/36 = 1/3, way below 1/2')}
      {trap(2, T`10:\ ${fr(10, 16)} \times ${fr(9, 15)} = ${fr(3, 8)}`, 'still under 1/2')}
      {trap(3, T`12:\ ${fr(12, 18)} \times ${fr(11, 17)} = ${fr(22, 51)}`, 'closer, still under 1/2')}
      <Win from={L(4)} to={INF}>
        <Card x={250} y={410} w={1400} h={380} start={L(4)} color={RED} />
        <Eq x={300} y={465} start={L(4, 0.15)} tex={T`18:\ ${fr(18, 24)} \times ${fr(17, 23)} = ${fr(51, 92)}`} size={72} />
        <Label x={300} y={690} center={false} start={L(4, 0.55)} size={54} weight={800} color={RMD}>half of 92 is 46, so 51 is too high</Label>
        <Label x={1520} y={540} center={false} start={L(4, 0.7)} size={110} weight={900} color={RED}>✗</Label>
      </Win>
      {marks.map(([ch, p, i, up]) => {
        const s = L(i, 0.1);
        return (
          <div key={ch}>
            <div style={{ position: 'absolute', left: xs(p) - 4, top: SY - 34, width: 8, height: 68, background: RED, opacity: ease(useCurrentFrame(), s, 8) }} />
            <Label x={xs(p)} y={up < 0 ? SY - 100 : SY + 36} start={s} size={52} weight={900} color={RED}>{ch}</Label>
          </div>
        );
      })}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Bag cx={230} cy={470} s={0.6} blues={[]} n={0} />
      <BagCover cx={230} cy={470} s={0.6} />
      <QBox x={420} y={150} w={1440} sz={48}>
        <Rv at={L(0, 0.1)} hl>A bag has some red marbles and 4 blue ones. Two are drawn, and the first isn't put back.</Rv>{' '}
        <Rv at={L(1, 0.05)} hl>The probability that both are red is 1/3.</Rv>{' '}
        <Rv at={L(1, 0.55)} hl>How many red marbles are there?</Rv>
      </QBox>
      <BlueGrid x={470} y={520} n={4} cols={4} start={L(0, 0.5)} r={34} />
      <Chip x={1000} y={540} start={L(1, 0.3)} color={VIO} soft size={52}>P(both red) = 1/3</Chip>
      <Chip x={1000} y={650} start={L(1, 0.7)} color={VIO} size={52}>red = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    {FULL(4, '1/3')}
    <Bag cx={230} cy={470} s={0.6} blues={[]} n={0} />
    <BagCover cx={230} cy={470} s={0.6} />
    <BlueGrid x={470} y={690} n={4} cols={4} start={-5} r={34} gap={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lift = L(6, 0.35);
  return (
    <>
      <Eq x={150} y={150} start={L(0, 0.55)} tex={T`${fr('r', 'r + 4')} \times ${fr('r - 1', 'r + 3')}`} size={72} />
      <Eq x={700} y={150} start={L(1, 0.05)} tex={T`= ${fr(1, 3)}`} size={72} />
      <Eq x={150} y={370} start={L(1, 0.5)} tex={T`3r(r - 1) = (r + 4)(r + 3)`} size={56} />
      <Eq x={150} y={460} start={L(2, 0.6)} tex={T`2r^2 - 10r = 12`} size={56} />
      <Eq x={150} y={550} start={L(3, 0.5)} tex={T`r^2 - 5r = 6`} size={56} />
      <Eq x={150} y={640} start={L(3, 0.75)} tex={T`r(r - 5) = 6`} size={56} color={VIO} />
      <Win from={L(4)} to={L(5)}>
        <Card x={1050} y={170} w={560} h={190} start={L(4, 0.4)} color={RED} />
        <Eq x={1090} y={185} start={L(4, 0.45)} tex={T`2 \times 3`} size={58} />
        <Label x={1090} y={275} center={false} start={L(4, 0.5)} size={46} color={MET}>1 apart</Label>
        <Label x={1480} y={250} center={false} start={L(4, 0.55)} size={78} weight={900} color={RED}>✗</Label>
      </Win>
      <Win from={L(5)} to={L(6, 0.1)}>
        <Eq x={1100} y={200} start={L(5, 0.15)} tex={T`1 \times ?`} size={90} color={VIO} />
      </Win>
      <Eq x={1100} y={360} start={L(6, 0.1)} tex={T`r = 6`} size={120} color={OK} />
      <Dome x={1050} y={560} w={680} h={250} start={L(4)} lift={lift} fs={130} />
      {f >= lift && (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => <Marble key={i} x={1130 + (i % 3) * 110} y={620 + Math.floor(i / 3) * 110} r={42} color="r" start={lift + i * 3} />)}
          {[0, 1, 2, 3].map((i) => <Marble key={i} x={1460 + (i % 2) * 110} y={620 + Math.floor(i / 2) * 110} r={42} color="b" start={lift + 18 + i * 3} />)}
          <Label x={1230} y={780} start={lift + 20} size={46} weight={900} color={RMD}>6 red</Label>
          <Label x={1515} y={780} start={lift + 24} size={46} weight={900} color={BMD}>4 blue</Label>
        </>
      )}
      <Chime start={at(scene, 6, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pill = (x: number, s: number, label: string, col: string) => (
    <Chip x={x} y={220} start={s} color={col} size={60}>{label}</Chip>
  );
  return (
    <>
      <Win from={0} to={L(2)}>
        {pill(100, L(0, 0.35), 'give it a letter', VIO)}
        <Label x={600} y={220} center={false} start={L(0, 0.5)} size={70} weight={900} color={MET}>→</Label>
        {pill(710, L(0, 0.6), 'write the chance', VIO)}
        <Label x={1270} y={220} center={false} start={L(0, 0.75)} size={70} weight={900} color={MET}>→</Label>
        {pill(1390, L(0, 0.85), 'solve', OK)}
        <Eq x={560} y={430} start={L(1, 0.3)} tex={T`${fr('r', 'r + 6')} \to ${fr('r - 1', 'r + 5')}`} size={84} />
        <Chip x={620} y={680} start={L(1, 0.6)} color={MET} soft size={56}>red −1, total −1</Chip>
      </Win>
      <SignOff start={L(2, 0.1)} text="Stay curious!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-write': Write,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 6 blue marbles beside a bag with a covered red heap. No equation, no answer, no countable reds.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What’s', 'Under', <span key="u" style={{ color: RED }}>There?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Bag cx={200} cy={290} s={0.8} blues={[]} n={0} />
      <Dome x={80} y={190} w={240} h={190} fs={110} start={-50} />
      {Array.from({ length: 6 }, (_, i) => (
        <Marble key={i} x={470 + (i % 2) * 120} y={110 + Math.floor(i / 2) * 120} r={50} color="b" />
      ))}
      <div style={{ position: 'absolute', left: 90, top: 520, background: '#fff', border: `6px solid ${VIO}`, borderRadius: 999, padding: '4px 30px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', color: VIO, boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>both red: 1/2</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void Strike;
void Mark;
