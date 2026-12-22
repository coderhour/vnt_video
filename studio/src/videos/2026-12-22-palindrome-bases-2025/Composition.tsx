import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-palindrome-bases-2025';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.primary;
const RED = C.red;
const AMB = C.amber;
const OK = C.green;
const GREY = '#aab2c5';

// ---------- building blocks ----------
/** A group that fades in at `from` and out at `to`. */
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = C.line, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number; bad?: boolean }> = ({ x, y, start, size = 56, bad = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};
const InlineIcon: React.FC<{ bad?: boolean; size?: number }> = ({ bad = false, size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
    {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- digit boxes ----------
const bw = (s: string, h: number, fs: number) => Math.max(h, Math.round(s.length * fs * 0.6 + 36));
type DProps = {
  x: number; y: number; d: string[]; color: string; base?: string; start?: number; stag?: number; h?: number; fs?: number; gap?: number;
  cols?: (string | undefined)[]; end?: number; glow?: number; faint?: boolean;
};
/** A numeral as a row of boxed digits, one number per box, with a "base b" chip. */
const Digits: React.FC<DProps> = ({ x, y, d, color, base, start = 0, stag = 4, h = 84, fs = 56, gap = 14, cols, end = INF, glow, faint = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pulse = glow !== undefined && f >= glow ? 0.5 + 0.5 * Math.sin((f - glow) / 5) : 0;
  let cx = x;
  const boxes = d.map((ch, i) => {
    const w = bw(ch, h, fs);
    const left = cx;
    cx += w + gap;
    const p = ease(f, start + i * stag, 10);
    const c = cols?.[i] ?? color;
    return (
      <div key={i} style={{ position: 'absolute', left, top: y + (1 - p) * 14, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.round(h * 0.22), opacity: p * (faint ? 0.45 : 1),
        background: c + '24', border: `${h > 70 ? 5 : 4}px solid ${c}`, boxShadow: pulse ? `0 0 ${12 + 14 * pulse}px ${c}` : undefined,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: c }}>{ch}</div>
    );
  });
  const csz = Math.max(36, Math.round(fs * 0.62));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {boxes}
      {base && (
        <div style={{ position: 'absolute', left: cx + 6, top: y + h / 2 - csz * 0.8, whiteSpace: 'nowrap', fontSize: csz, fontWeight: 900, color, background: '#fff', border: `3px solid ${color}`, borderRadius: 999, padding: '0 16px', lineHeight: 1.35, opacity: ease(f, start + d.length * stag, 10) * (faint ? 0.45 : 1) }}>
          base {base}
        </div>
      )}
    </div>
  );
};
const dWidth = (d: string[], h = 84, fs = 56, gap = 14) => d.reduce((a, s) => a + bw(s, h, fs) + gap, 0);

/** The three bands of bases, as one bar. `from` = frame each band appears (green, purple, grey), `active` highlights one. */
type Band = { lab: string; c: string; w: number };
const BANDS3: Band[] = [
  { lab: 'b: 2 to 12 · 4+ digits', c: GREY, w: 480 },
  { lab: 'b: 13 to 45 · 3 digits', c: VIO, w: 520 },
  { lab: 'b ≥ 46 · 2 digits', c: GRN, w: 680 },
];
const Strip: React.FC<{ y: number; h?: number; fs?: number; from: number[]; active?: number; bands?: Band[]; x?: number }> = ({ y, h = 64, fs = 38, from, active = -1, bands = BANDS3, x = 120 }) => {
  const f = useCurrentFrame();
  let cx = x;
  return (
    <>
      {bands.map((b, i) => {
        const left = cx;
        cx += b.w;
        const o = ease(f, from[i], 12);
        if (o <= 0) return null;
        const on = active < 0 || active === i;
        return (
          <div key={i} style={{ position: 'absolute', left, top: y, width: b.w - 8, height: h, boxSizing: 'border-box', borderRadius: 16, background: b.c + (on ? '' : '55'), color: '#fff', opacity: o * (on ? 1 : 0.7),
            display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: fs, fontWeight: 900, boxShadow: on && active >= 0 ? `0 0 0 5px ${b.c}55` : undefined }}>{b.lab}</div>
        );
      })}
    </>
  );
};
const bandX = (i: number, bands = BANDS3, x = 120) => x + bands.slice(0, i).reduce((a, b) => a + b.w, 0);

const Header: React.FC<{ scene: Scene; active: number }> = ({ active }) => <Strip y={116} from={[0, 0, 0]} active={active} />;

const CHOICES = ['6', '7', '8', '9', '11'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => (
  <Choices x={x} y={y} start={start} items={CHOICES.map((c) => <span key={c} style={{ fontSize: 56 }}>{c}</span>)} />
);

const PromptCard: React.FC<{ x: number; y: number; w: number; start?: number; fs?: number }> = ({ x, y, w, start = 0, fs = 54 }) => (
  <>
    <Box x={x} y={y} w={w} h={230} start={start} color={VIO} />
    <Label x={x + 36} y={y + 24} start={start + 4} size={fs}>For how many bases b, from 2 to 2024,</Label>
    <Label x={x + 36} y={y + 118} start={start + 8} size={fs}>does 2025 read the same forwards and backwards?</Label>
  </>
);
const Example: React.FC<{ x: number; y: number; start: number; glow?: number }> = ({ x, y, start, glow }) => {
  const f = useCurrentFrame();
  const g = glow !== undefined ? ease(f, glow, 12) : 0;
  return (
    <>
      <Label x={x} y={y + 12} start={start} size={50} color={C.muted}>Example:</Label>
      <Digits x={x + 250} y={y} d={['1', '2', '1']} color={GRN} base="44" start={start} h={84} fs={56} glow={glow} />
      <Box x={x + 232} y={y - 18} w={dWidth(['1', '2', '1']) + 250} h={120} start={start} color={g > 0 ? AMB : 'transparent'} fill="transparent" />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const W = dWidth(['1', '2', '1'], 100, 64);
  const mx = 600 + 114 + 57 + 0; // centre of the middle box (pitch 114)
  return (
    <>
      <Label x={960} y={118} start={0} size={210} weight={900} center>2025</Label>
      <Chip x={150} y={418} start={6} color={C.muted} soft size={44}>base 10</Chip>
      <Digits x={600} y={400} d={['2', '0', '2', '5']} color={RED} start={10} h={100} fs={64} />
      <Tick x={1130} y={424} start={46} bad size={60} />
      <Label x={1210} y={420} start={52} size={54} color={RED}>2 ≠ 5</Label>
      <Chip x={150} y={558} start={30} color={GRN} soft size={44}>base 44</Chip>
      <Digits x={600} y={540} d={['1', '2', '1']} color={GRN} start={34} h={100} fs={64} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={mx} y1={512} x2={mx} y2={668} stroke={AMB} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, 58, 12)} />
      </svg>
      <Label x={mx + 90} y={650} start={58} size={44} color={AMB}>mirror</Label>
      <Tick x={W + 600 + 20} y={564} start={66} size={60} />
      <Label x={W + 600 + 100} y={560} start={70} size={54} color={GRN}>1 = 1</Label>
      <Chip x={500} y={730} start={L1 + 8} color={VIO} soft size={64} center>MORE than 10</Chip>
      <Label x={960} y={722} start={L1 + 30} size={110} weight={900} color={VIO} center>?</Label>
      <Chip x={1420} y={730} start={L1 + 18} color={AMB} soft size={64} center>FEWER than 10</Chip>
    </>
  );
};

// ---------- question ----------
const QuestionScene: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <PromptCard x={60} y={130} w={1800} />
      <Example x={120} y={420} start={L(2) - 20} glow={L(2) + 10} />
      <ChoiceRow x={120} y={620} start={(i) => L(3) + 10 + i * 40} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Box x={60} y={140} w={1800} h={230} start={L(0)} color={AMB} />
      <Label x={110} y={164} start={L(0) + 6} size={54}>Goal: count the bases b, 2 ≤ b ≤ 2024,</Label>
      <Label x={110} y={254} start={L(0) + 14} size={54}>where 2025 is a palindrome.</Label>
      <Label x={120} y={420} start={L(1)} size={54}>digits in base b:</Label>
      <Eq x={640} y={420} start={L(1) + 10} tex={T`0,\ 1,\ 2,\ \dots,\ b-1`} size={64} />
      <Digits x={120} y={600} d={['27']} color={VIO} base="74" start={L(2) + 10} h={110} fs={72} />
      <Label x={560} y={612} start={L(2) + 30} size={54} color={VIO}>ONE digit: the number 27</Label>
      <Label x={560} y={700} start={L(2) + 60} size={44} color={C.muted}>(digits go from 0 up to 73 in base 74)</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={60} y={140} w={1230} fs={44} />
    <Example x={80} y={420} start={0} />
    <ChoiceRow x={80} y={620} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- sol1-count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const Y = 170;
  const ticks: [string, number][] = [['2', 120], ['12', bandX(1) - 62], ['13', bandX(1) + 8], ['45', bandX(2) - 62], ['46', bandX(2) + 8], ['2024', 1800 - 80]];
  return (
    <>
      <Box x={112} y={Y - 8} w={1696} h={104} start={0} color={C.line} />
      <Strip y={Y} h={88} fs={44} x={120} from={[L(5), L(5), L(3)]} />
      {ticks.map(([t, tx], i) => (
        <Label key={t} x={tx} y={Y + 106} start={i < 4 ? L(5) : L(3)} size={44} color={C.muted}>{t}</Label>
      ))}
      <Label x={120} y={Y + 106} start={0} end={L(3)} size={44} color={C.muted}>2 … … … … … … … … … … … … … 2024</Label>
      {/* L1: 2025 = 45^2 */}
      <Eq x={120} y={400} start={L(1) + 10} tex={T`2025 = 45^2`} size={84} />
      {/* L2: base 45 -> 1,0,0 */}
      <Digits x={120} y={540} d={['1', '0', '0']} color={GRN} base="45" start={L(2) + 10} />
      <Label x={640} y={546} start={L(2) + 60} size={52} weight={800} color={C.muted}>like</Label>
      <Digits x={760} y={540} d={['1', '0', '0']} color={C.muted} base="10" start={L(2) + 70} />
      {/* L4: cubes */}
      <Eq x={960} y={700} start={L(4) + 10} tex={T`12^3 = 1728 < 2025 < 2197 = 13^3`} size={72} center />
      {f < 0 && null}
    </>
  );
};

// ---------- sol1-two ----------
const DIVS = [1, 3, 5, 9, 15, 25, 27, 45];
const BIG = [75, 81, 135, 225, 405, 675, 2025];
const TABLE = [[75, 74, 27], [81, 80, 25], [135, 134, 15], [225, 224, 9], [405, 404, 5], [675, 674, 3], [2025, 2024, 1]];
const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const lit = [L(3) + 40, L(3) + 85, L(3) + 130, L(3) + 175, L(4) + 20, L(4) + 70, L(4) + 120];
  const all = [...DIVS, ...BIG];
  const px = 118;
  return (
    <>
      <Header scene={scene} active={2} />
      <Win from={0} to={L(6)}>
        <Digits x={120} y={220} d={['a', 'a']} color={GRN} base="b" start={4} />
        <Eq x={700} y={222} start={L(1) + 8} end={L(1) + 80} tex={T`a \cdot b + a`} size={72} />
        <Eq x={700} y={222} start={L(1) + 80} tex={T`a \cdot b + a = a\,(b+1)`} size={72} />
        <Eq x={120} y={340} start={L(2) + 8} tex={T`a\,(b+1) = 2025`} size={72} />
        <Chip x={780} y={348} start={L(2) + 50} color={AMB} soft size={48}>b ≥ 46</Chip>
        <Eq x={1100} y={346} start={L(3) + 10} tex={T`2025 = 3^4 \cdot 5^2`} size={56} />
        {all.map((v, i) => {
          const isBig = i >= DIVS.length;
          const t = isBig ? lit[i - DIVS.length] : L(3) + 4 + i * 3;
          const o = ease(f, t, 10);
          const hot = isBig && f >= t;
          const x = 60 + i * px;
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: 450, width: px - 6, height: 84, boxSizing: 'border-box', borderRadius: 18, opacity: o, transform: `scale(${isBig ? pop(f, t) : 1})`,
              background: hot ? GRN + '30' : '#eef0f5', border: `4px solid ${hot ? GRN : '#d3d8e4'}`, color: hot ? '#066b49' : GREY, fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
          );
        })}
        <Label x={60} y={546} start={L(3) + 30} size={44} color={C.muted}>too small (b + 1 must be at least 47)</Label>
        <Label x={60 + DIVS.length * px} y={546} start={L(3) + 40} size={44} color={GRN}>divisors that work</Label>
        {/* L5: 75 */}
        <Eq x={120} y={620} start={L(5) + 6} tex={T`b+1 = 75 \;\Rightarrow\; b = 74,\quad a = 2025 \div 75 = 27`} size={58} />
        <Digits x={120} y={720} d={['27', '27']} color={VIO} base="74" start={L(5) + 70} h={84} fs={56} glow={L(5) + 100} />
      </Win>
      {/* L6: full table */}
      <Win from={L(6) - 4}>
        {['b + 1', 'b', 'a'].map((h, i) => <Label key={h} x={[160, 470, 700][i]} y={196} start={L(6)} size={48} weight={900} color={C.muted}>{h}</Label>)}
        <Label x={980} y={196} start={L(6)} size={48} weight={900} color={C.muted}>numeral in base b</Label>
        {TABLE.map(([bp, b, a], i) => {
          const t = L(6) + 10 + i * 20;
          return (
            <div key={i}>
              <Label x={160} y={266 + i * 78} start={t} size={52}>{bp}</Label>
              <Label x={470} y={266 + i * 78} start={t + 4} size={52}>{b}</Label>
              <Label x={700} y={266 + i * 78} start={t + 8} size={52} color={VIO}>{a}</Label>
              <Digits x={980} y={262 + i * 78} d={[String(a), String(a)]} color={VIO} start={t + 12} h={66} fs={44} gap={10} base={String(b)} />
            </div>
          );
        })}
        <Chip x={1500} y={196} start={L(6) + 10 + 7 * 20 + 10} color={GRN} size={52}>2 digits: 7</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-three ----------
const GRID: [number, number, number][] = [
  [13, 11, 10], [14, 10, 9], [15, 9, 0], [16, 7, 9], [17, 7, 2], [18, 6, 9], [19, 5, 11], [20, 5, 5], [21, 4, 9], [22, 4, 1], [23, 3, 1], [24, 3, 9], [25, 3, 0],
  [26, 2, 23], [27, 2, 0], [28, 2, 9], [29, 2, 24], [30, 2, 15], [31, 2, 10], [32, 1, 9], [33, 1, 12], [34, 1, 19], [35, 1, 30], [36, 1, 9], [37, 1, 27],
  [38, 1, 11], [39, 1, 36], [40, 1, 25], [41, 1, 16], [42, 1, 9], [43, 1, 4], [44, 1, 1], [45, 1, 0],
];
const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Header scene={scene} active={1} />
      <Digits x={120} y={196} d={['a', 'c', 'a']} color={VIO} base="b" start={4} end={L(4)} />
      <Eq x={760} y={206} start={L(0) + 40} end={L(4)} tex={T`13 \le b \le 45`} size={60} />
      <Label x={120} y={300} start={L(1) + 6} end={L(4)} size={50}>first digit = how many b² fit into 2025</Label>
      <Label x={120} y={360} start={L(2) + 6} end={L(4)} size={50}>last digit = remainder of 2025 ÷ b</Label>
      <Label x={120} y={416} start={L(3)} size={40} color={C.muted}>each cell:  base b,  then  first digit, last digit</Label>
      {GRID.map(([b, a, c], i) => {
        const col = i % 11, row = Math.floor(i / 11);
        const t = L(3) + 20 + i * 3;
        const g20 = b === 20 && f >= L(4) + 6, g44 = b === 44 && f >= L(5) + 6;
        const green = g20 || g44;
        const dim = f >= L(4) + 20 && !(b === 20 || b === 44);
        const o = ease(f, t, 8) * (dim ? 0.4 : 1);
        return (
          <div key={b} style={{ position: 'absolute', left: 100 + col * 156, top: 470 + row * 112, width: 148, height: 104, boxSizing: 'border-box', borderRadius: 16, opacity: o,
            background: green ? GRN + '30' : '#fff', border: `4px solid ${green ? GRN : C.line}`, boxShadow: green ? `0 0 18px ${GRN}` : undefined, textAlign: 'center' }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: green ? GRN : C.muted, lineHeight: 1.25 }}>b = {b}</div>
            <div style={{ fontSize: 44, fontWeight: 900, color: green ? '#066b49' : C.ink, lineHeight: 1.1 }}>{a},{c}</div>
          </div>
        );
      })}
      {/* L4: base 20 */}
      <Digits x={120} y={196} d={['5', '1', '5']} color={GRN} base="20" start={L(4) + 20} end={L(5)} />
      <Eq x={120} y={310} start={L(4) + 30} end={L(5)} tex={T`2025 = 5 \cdot 400 + 1 \cdot 20 + 5`} size={64} />
      {/* L5: base 44 */}
      <Digits x={120} y={196} d={['1', '2', '1']} color={GRN} base="44" start={L(5) + 20} />
      <Eq x={120} y={310} start={L(5) + 30} tex={T`2025 = 1 \cdot 44^2 + 2 \cdot 44 + 1`} size={64} />
      <Chip x={1330} y={226} start={L(6) + 10} color={GRN} size={52}>3 digits: 2</Chip>
    </>
  );
};

// ---------- sol1-small ----------
const SMALL: [number, string][] = [[2, '11111101001'], [3, '2210000'], [4, '133221'], [5, '31100'], [6, '13213'], [7, '5622'], [8, '3751'], [9, '2700'], [10, '2025'], [11, '1581'], [12, '1209']];
const Small: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const sw = L(2) + scene.lines[2].frames - 6;
  return (
    <>
      <Header scene={scene} active={0} />
      <Win from={0} to={L(2) + 8}>
        {SMALL.map(([b, s], i) => {
          const col = i < 6 ? 0 : 1;
          const row = i < 6 ? i : i - 6;
          const x0 = col === 0 ? 60 : 1100;
          const y = 206 + row * 104;
          const t = L(0) + 10 + i * 12;
          return (
            <div key={b}>
              <Label x={x0 + 66} y={y + 8} start={t} size={44} weight={800} color={C.muted} w={180}>{`base ${b}`}</Label>
              <Digits x={x0 + 250} y={y + 4} d={s.split('')} color={VIO} start={t} stag={2} h={60} fs={38} gap={6} />
              <Tick x={x0} y={y + 6} start={L(1) + 6 + i * 5} bad size={52} />
            </div>
          );
        })}
        <Chip x={1100} y={750} start={L(1) + 62} color={AMB} soft size={48}>4+ digits: 0</Chip>
      </Win>
      <Win from={L(2) - 2}>
        <Chip x={540} y={230} start={L(2) + 4} color={GRN} size={50} center>2 digits: 7</Chip>
        <Chip x={960} y={230} start={L(2) + 14} color={VIO} size={50} center>3 digits: 2</Chip>
        <Chip x={1380} y={230} start={L(2) + 24} color={GREY} size={50} center>4+ digits: 0</Chip>
        <Eq x={960} y={330} start={L(2) + 34} tex={T`7 + 2 + 0 = 9`} size={130} center />
        <Chip x={380} y={640} start={L(2) + 50} color={AMB} soft size={56} center>MORE than 10</Chip>
        <FewerChip x={940} y={640} t0={L(2) + 60} tOK={sw} />
        <Chip x={1520} y={470} start={sw} color={GRN} size={48} center>Choice D</Chip>
        <Answer x={1520} y={650} value="9" start={sw} chime={CHIME} />
        <Confetti x={1520} y={650} start={sw} seed={4} />
      </Win>
    </>
  );
};
const FewerChip: React.FC<{ x: number; y: number; t0: number; tOK: number }> = ({ x, y, t0, tOK }) => {
  const f = useCurrentFrame();
  const ok = f >= tOK;
  return <Chip x={x} y={y} start={t0} color={ok ? OK : AMB} soft={!ok} size={56} center>FEWER than 10</Chip>;
};

// ---------- sol2 ----------
const GROUPS: [number, string, number, string][] = [
  [1, '32–45', 2024, T`=44 \times 46`], [2, '26–31', 2023, T`=7 \times 17^2`], [3, '23–25', 2022, ''], [4, '21–22', 2021, ''], [5, '19–20', 2020, T`=20 \times 101`],
  [6, '18', 2019, ''], [7, '16–17', 2018, ''], [9, '15', 2016, ''], [10, '14', 2015, ''], [11, '13', 2014, ''],
];
const Two2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Header scene={scene} active={1} />
      {/* L0: the 33-cell grid shrinks to a corner */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {GRID.map(([b], i) => (
          <rect key={b} x={120 + (i % 11) * 38} y={206 + Math.floor(i / 11) * 26} width={32} height={20} rx={5} fill={C.line} stroke={GREY} strokeWidth={2} opacity={ease(f, 4 + i, 6)} />
        ))}
      </svg>
      <Label x={580} y={216} start={L(0) + 20} size={54} color={AMB}>33 checks</Label>
      <Eq x={120} y={318} start={L(1) + 8} tex={T`\text{last digit} = a \;\Rightarrow\; b \mid 2025 - a`} size={60} />
      <Label x={60} y={398} start={L(2)} size={40} color={C.muted}>first digit a · bases b · the one test number</Label>
      <Label x={1010} y={398} start={L(2) + 30} size={40} color={C.muted}>(no base has first digit 8)</Label>
      {GROUPS.map(([a, rng, t, res], i) => {
        const col = i < 5 ? 0 : 1, row = i % 5;
        const x = 60 + col * 920, y = 446 + row * 74;
        const t0 = L(2) + 20 + i * 14;
        const win = (i === 0 && f >= L(4)) || (i === 4 && f >= L(5));
        const hl = (i === 0 && f >= L(3) && f < L(5) + 2000) || (i === 4 && f >= L(5) - 10);
        const fail = !win && f >= L(6) + 20 + i * 8;
        const showRes = (i === 0 && f >= L(4)) || (i === 4 && f >= L(5)) || (i === 1 && f >= L(6));
        return (
          <div key={a}>
            <Box x={x} y={y} w={880} h={66} start={t0} color={win ? GRN : hl ? AMB : C.line} fill={win ? GRN + '18' : '#fff'} />
            <Label x={x + 24} y={y + 8} start={t0 + 4} size={44} weight={900} color={VIO}>a = {a}</Label>
            <Label x={x + 190} y={y + 8} start={t0 + 6} size={44}>b: {rng}</Label>
            <Eq x={x + 440} y={y + 6} start={t0 + 8} end={showRes && res ? INF : INF} tex={showRes && res ? String(t) + res : String(t)} size={44} />
            {win && <Tick x={x + 818} y={y + 6} start={i === 0 ? L(4) + 40 : L(5) + 40} size={54} />}
            {fail && <Tick x={x + 818} y={y + 6} start={L(6) + 20 + i * 8} size={54} bad />}
          </div>
        );
      })}
      <Chip x={1230} y={310} start={L(4) + 70} color={GRN} soft size={46}>base 44 works</Chip>
      <Chip x={1230} y={310} start={L(5) + 70} color={GRN} soft size={46}>…and base 20</Chip>
    </>
  );
};

// ---------- sol2-bonus ----------
const Bonus: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Header scene={scene} active={1} />
      <Eq x={960} y={210} start={L(0) + 10} tex={T`2025 = 45^2 = (44 + 1)^2`} size={84} center />
      <Eq x={960} y={350} start={L(1) + 8} tex={T`(44+1)^2 = 1 \cdot 44^2 + 2 \cdot 44 + 1`} size={66} center />
      <Digits x={160} y={520} d={['1', '2', '1']} color={GRN} base="44" start={L(1) + 50} />
      <Label x={780} y={540} start={L(1) + 110} size={54} color={C.muted}>just like</Label>
      <Eq x={1060} y={520} start={L(1) + 120} tex={T`11^2 = 121`} size={64} />
      <Digits x={1060} y={640} d={['1', '2', '1']} color={C.muted} base="10" start={L(1) + 130} faint />
      <Chip x={960} y={740} start={L(2) + 30} color={AMB} size={60} center>10 checks vs 33</Chip>
    </>
  );
};

// ---------- traps ----------
const Card: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; head: string; children?: React.ReactNode }> = ({ x, y, w = 880, h = 215, start, head, children }) => (
  <>
    <Box x={x} y={y} w={w} h={h} start={start} color={RED} />
    <Label x={x + 34} y={y + 14} start={start + 6} size={54} weight={900} color={RED}>{head}</Label>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const sk = ease(f, L(5) + 60, 12);
  return (
    <>
      <Card x={60} y={130} start={L(0)} head="Choice B: 7">
        <Label x={94} y={y0(130, 84)} start={L(0) + 14} size={48}>only the two-digit bases: 7 + 0</Label>
        <Label x={94} y={y0(130, 144)} start={L(0) + 24} size={44} color={C.muted}>the three-digit ones are missing</Label>
      </Card>
      <Card x={980} y={130} start={L(1)} head="Choice C: 8">
        <Label x={1014} y={y0(130, 84)} start={L(1) + 14} size={48}>7 + base 44 = 8</Label>
        <Digits x={1450} y={130 + 112} d={['5', '1', '5']} color={GREY} base="20" start={L(1) + 30} h={56} fs={36} gap={6} faint />
        <Label x={1014} y={y0(130, 144)} start={L(1) + 40} size={44} color={RED}>base 20 was missed ✗</Label>
      </Card>
      <Card x={60} y={370} start={L(2)} head="Choice A: 6">
        <Label x={94} y={y0(370, 84)} start={L(2) + 14} size={48}>7 − 1 = 6: base 2024 skipped</Label>
        <Digits x={94} y={370 + 136} d={['1', '1']} color={GRN} base="2024" start={L(3) + 10} h={66} fs={44} />
        <Label x={500} y={y0(370, 146)} start={L(3) + 40} size={40} color={GRN}>still a palindrome ✓</Label>
      </Card>
      <Card x={980} y={370} start={L(4)} head="Choice E: 11">
        <Label x={1014} y={y0(370, 84)} start={L(4) + 14} size={48}>11 is more than 9</Label>
        <Label x={1014} y={y0(370, 144)} start={L(4) + 30} size={44} color={C.muted}>only 9 bases work</Label>
      </Card>
      <Card x={60} y={610} w={1800} h={215} start={L(5)} head="One more trap">
        <Digits x={94} y={610 + 100} d={['45', '45']} color={RED} base="44" start={L(5) + 14} h={80} fs={52} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={84} y1={610 + 150} x2={84 + 250 * sk} y2={610 + 150} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={sk > 0 ? 1 : 0} />
        </svg>
        <Label x={700} y={610 + 98} start={L(5) + 50} size={42}>45 is not a digit in base 44</Label>
        <Label x={700} y={610 + 150} start={L(5) + 70} size={40} color={C.muted}>digits only go 0 … 43</Label>
        <Digits x={1430} y={610 + 104} d={['1', '2', '1']} color={GRN} base="44" start={L(5) + 90} h={70} fs={46} gap={10} />
      </Card>
    </>
  );
};
const y0 = (y: number, d: number) => y + d;

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; fs?: number }> = ({ x, y, w, fs = 58 }) => (
  <>
    <Box x={x} y={y} w={w} h={230} start={0} color={VIO} />
    <Label x={x + 36} y={y + 24} start={4} size={fs}>For how many bases b, from 2 to 224,</Label>
    <Label x={x + 36} y={y + 118} start={8} size={fs}>is 225 a palindrome?</Label>
  </>
);
const Variant: SceneComponent = () => (
  <>
    <VarCard x={60} y={200} w={1400} />
    <Chip x={60} y={520} start={30} color={GRN} soft size={52}>Same idea, new number</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={60} y={200} w={1230} fs={50} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- variant solution ----------
const VBANDS: Band[] = [
  { lab: 'b: 2 to 6 · 4+ digits', c: GREY, w: 480 },
  { lab: 'b: 7 to 15 · 3 digits', c: VIO, w: 520 },
  { lab: 'b ≥ 16 · 2 digits', c: GRN, w: 680 },
];
const VDIV = [1, 3, 5, 9, 15, 25, 45, 75, 225];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const sw = L(3) + scene.lines[3].frames - 6;
  const SMALLS: [number, string][] = [[2, '11100001'], [3, '22100'], [4, '3201'], [5, '1400'], [6, '1013']];
  return (
    <>
      <Strip y={116} bands={VBANDS} from={[L(3), L(2), L(0) + 60]} />
      {/* L0 */}
      <Eq x={120} y={230} start={4} end={L(2)} tex={T`225 = 15^2`} size={80} />
      {/* L1 */}
      <Win from={L(1) - 2} to={L(2)}>
        {VDIV.map((v, i) => {
          const big = i >= 5;
          const t = big ? L(1) + 70 + (i - 5) * 30 : L(1) + 4 + i * 3;
          const o = ease(f, t, 10);
          const hot = big && f >= t;
          return (
            <div key={v} style={{ position: 'absolute', left: 120 + i * 130, top: 350, width: 120, height: 84, boxSizing: 'border-box', borderRadius: 18, opacity: o, transform: `scale(${big ? pop(f, t) : 1})`,
              background: hot ? GRN + '30' : '#eef0f5', border: `4px solid ${hot ? GRN : '#d3d8e4'}`, color: hot ? '#066b49' : GREY, fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
          );
        })}
        {[[24, '9', 25], [44, '5', 45], [74, '3', 75], [224, '1', 225]].map(([b, dg, v], i) => (
          <div key={b}>
            <Label x={120 + i * 440} y={500} start={L(1) + 70 + i * 30 + 20} size={48} weight={800} color={C.muted}>{`${v} → b = ${b}`}</Label>
            <Digits x={120 + i * 440} y={580} d={[String(dg), String(dg)]} color={VIO} base={String(b)} start={L(1) + 70 + i * 30 + 30} h={76} fs={50} />
          </div>
        ))}
      </Win>
      <Chip x={1300} y={230} start={L(1) + 150} end={L(3)} color={GRN} size={50}>2 digits: 4</Chip>
      {/* L2 */}
      <Win from={L(2) - 2} to={L(3)}>
        <Eq x={120} y={230} start={L(2) + 6} tex={T`6^3 = 216 \le 225 < 343 = 7^3`} size={64} />
        {([[4, '7', 221, ''], [3, '8', 222, ''], [2, '9, 10', 223, ''], [1, '11–15', 224, T`=14 \times 16`]] as [number, string, number, string][]).map(([a, rng, t, res], i) => {
          const y = 360 + i * 94;
          const t0 = L(2) + 40 + i * 28;
          const last = i === 3;
          return (
            <div key={a}>
              <Box x={100} y={y - 6} w={1100} h={80} start={t0} color={last && f >= L(2) + 200 ? GRN : C.line} />
              <Label x={130} y={y + 4} start={t0 + 4} size={46} weight={900} color={VIO}>a = {a}</Label>
              <Label x={330} y={y + 4} start={t0 + 6} size={46}>b: {rng}</Label>
              <Eq x={640} y={y + 4} start={t0 + 8} tex={String(t)} size={52} />
              {last ? <Eq x={780} y={y + 4} start={L(2) + 180} tex={res} size={48} /> : null}
              {!last && <Tick x={1120} y={y + 6} start={t0 + 30} bad size={54} />}
              {last && <Tick x={1120} y={y + 6} start={L(2) + 200} size={54} />}
            </div>
          );
        })}
        <Digits x={1300} y={640} d={['1', '2', '1']} color={GRN} base="14" start={L(2) + 210} h={80} fs={52} />
        <Chip x={1300} y={420} start={L(2) + 220} color={VIO} size={50}>3 digits: 1</Chip>
      </Win>
      {/* L3 */}
      <Win from={L(3) - 2}>
        {SMALLS.map(([b, s], i) => {
          const y = 220 + i * 100;
          const t = L(3) + 6 + i * 22;
          return (
            <div key={b}>
              <Label x={110} y={y + 8} start={t} size={46} weight={800} color={C.muted}>{`base ${b}`}</Label>
              <Digits x={340} y={y} d={s.split('')} color={VIO} start={t} stag={2} h={70} fs={44} gap={8} />
              <Tick x={50} y={y + 8} start={t + 14} bad size={52} />
            </div>
          );
        })}
        <Chip x={1330} y={230} start={L(3) + 100} color={GRN} size={46}>2 digits: 4</Chip>
        <Chip x={1330} y={310} start={L(3) + 110} color={VIO} size={46}>3 digits: 1</Chip>
        <Chip x={1330} y={390} start={L(3) + 120} color={GREY} size={46}>4+ digits: 0</Chip>
        <Eq x={1560} y={480} start={L(3) + 130} tex={T`4 + 1 + 0 = 5`} size={80} center />
        <Answer x={1560} y={720} value="5" start={sw} chime={CHIME} />
        <Confetti x={1560} y={720} start={sw} seed={7} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Win from={0} to={L(1) + 6}>
        <Label x={960} y={150} start={0} size={64} weight={900} color={C.muted} center>The big idea</Label>
        <Label x={960} y={260} start={10} size={60} center>Write the digit pattern as an equation in b</Label>
        <Digits x={300} y={420} d={['a', 'a']} color={GRN} base="b" start={30} />
        <Eq x={900} y={420} start={50} tex={T`a\,(b+1) = 2025`} size={72} />
        <Digits x={300} y={580} d={['a', 'c', 'a']} color={VIO} base="b" start={80} />
        <Eq x={900} y={580} start={100} tex={T`a\,b^2 + c\,b + a = 2025`} size={72} />
      </Win>
      <Win from={L(1)} to={L(2) + 10}>
        <Label x={960} y={150} start={L(1)} size={64} weight={900} color={C.muted} center>Then use divisibility</Label>
        <Eq x={960} y={290} start={L(1) + 10} tex={T`a\,(b+1) = 2025 \;\Rightarrow\; (b+1) \mid 2025`} size={68} center />
        <Eq x={960} y={450} start={L(1) + 50} tex={T`\text{last digit } a \;\Rightarrow\; b \mid 2025 - a`} size={68} center />
        <Chip x={960} y={640} start={L(1) + 90} color={GRN} size={56} center>a few cases, not a long list</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause,
  'sol1-count': Count,
  'sol1-two': Two,
  'sol1-three': Three,
  'sol1-small': Small,
  sol2: Two2,
  'sol2-bonus': Bonus,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): huge 2025, base 44 palindrome in green, a mystery base in purple. No count, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', '10?']}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div style={{ fontSize: 200, fontWeight: 900, lineHeight: 1, color: C.ink }}>2025</div>
      <div style={{ position: 'relative', height: 120, width: 660 }}>
        <Digits x={30} y={10} d={['1', '2', '1']} color={GRN} base="44" h={100} fs={64} stag={0} gap={10} start={-20} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={130}>
          <line x1={30 + 110 + 60 - 6} y1={0} x2={30 + 110 + 60 - 6} y2={125} stroke={AMB} strokeWidth={6} strokeDasharray="12 9" />
        </svg>
      </div>
      <div style={{ position: 'relative', height: 120, width: 660 }}>
        <Digits x={30} y={10} d={['?', '?', '?']} color={VIO} base="?" h={100} fs={64} stag={0} gap={10} start={-20} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
