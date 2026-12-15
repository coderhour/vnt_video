import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-triple-six-to-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const LIME = '#8ccf2d';
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of an exact word token in line i (words.json, whisper-aligned). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const Ni = () => <i style={{ fontWeight: 900 }}>n</i>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A pill whose text grows part by part (each part shows when it is spoken). Left-anchored unless `center`. */
const PartChip: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; color: string; size?: number; soft?: boolean; center?: boolean; end?: number }> = ({
  x, y, parts, color, size = 50, soft = true, center = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const p = pop(f, parts[0][1]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1, p)})`, transformOrigin: '0 50%', opacity: ease(f, parts[0][1], 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {parts.map(([t, s], i) => (f >= s ? <span key={i} style={{ opacity: ease(f, s, 6) }}>{t}</span> : null))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => (
  <PartChip x={x} y={y} parts={[[children, start]]} color={color} size={size} soft={soft} center={center} end={end} />
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A big rounded tile ("n", "3n"). */
const Tile: React.FC<{ x: number; y: number; w?: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, w = 260, start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 220, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `8px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color, transform: `scale(${Math.min(1.08, pop(f, start))})`, boxShadow: '0 8px 26px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

// ---------- block stacks: one stack per prime, one block per power ----------
const GAP = 6;
const Stack: React.FC<{ x: number; base: number; bs?: number; starts: number[]; color: string; recolor?: [number, string]; drop?: number[]; lift?: number; label?: React.ReactNode; labelAt?: number; labelColor?: string }> = ({
  x, base, bs = 70, starts, color, recolor, drop = [], lift, label, labelAt = 0, labelColor,
}) => {
  const f = useCurrentFrame();
  const col = recolor && f >= recolor[0] ? recolor[1] : color;
  return (
    <>
      {starts.map((s, k) => {
        if (f < s) return null;
        const isDrop = drop.includes(k);
        const dy = isDrop ? (1 - ease(f, s, 14)) * -260 : 0;
        const liftOn = lift !== undefined && k === starts.length - 1;
        const ly = liftOn ? -ease(f, lift!, 16) * 170 : 0;
        const lo = liftOn ? 1 - ease(f, lift! + 4, 14) : 1;
        if (lo <= 0) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: x - bs / 2, top: base - (k + 1) * bs - k * GAP + dy + ly, width: bs, height: bs, borderRadius: 12, background: col, opacity: (isDrop ? ease(f, s, 6) : 1) * lo, transform: `scale(${isDrop ? 1 : Math.min(1, pop(f, s))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }} />
        );
      })}
      {label !== undefined && f >= labelAt && (
        <div style={{ position: 'absolute', left: x - 100, top: base + 12, width: 200, textAlign: 'center', fontSize: 56, fontWeight: 900, color: labelColor ?? col, opacity: ease(f, labelAt, 8) }}>{label}</div>
      )}
    </>
  );
};

const Lock: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: 'translateX(-50%)' }}>
      <svg width={52} height={64} viewBox="0 0 52 64"><path d="M12 28 V18 a14 14 0 0 1 28 0 V28" fill="none" stroke={MET} strokeWidth={7} /><rect x={4} y={28} width={44} height={32} rx={8} fill={MET} /></svg>
      <span style={{ fontSize: 52, fontWeight: 800, color: MET, whiteSpace: 'nowrap' }}>unchanged</span>
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many positive integers <Ni /> {mk(m1, 'less than 100')} have {mk(m2, 'exactly 6 positive divisors')}, while {mk(m3, <>3<Ni /> has exactly 9 positive divisors</>)}?
    </div>
  );
};
const CHOICES = ['1', '2', '3', '4', '5'];
const ChoiceRow: React.FC<{ x?: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x ?? 0, top: y, width: x === undefined ? 1920 : undefined, justifyContent: x === undefined ? 'center' : 'flex-start', display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t6 = wd(scene, 0, 'six');
  const t3 = wd(scene, 0, 'triples');
  const t9 = wd(scene, 0, 'nine');
  const ap = ease(f, t3 + 4, 18);
  return (
    <>
      <Label x={620} y={150} start={0} size={52} color={C.muted}>Tessa&apos;s number</Label>
      <Tile x={620} y={235} start={0} color={GRN}><Ni /></Tile>
      <Chip x={620} y={500} center start={t6} color={GRN} soft size={56}>6 divisors</Chip>
      {f >= t3 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g stroke={VIO} fill={VIO} strokeWidth={10} opacity={ap}>
            <line x1={780} y1={345} x2={780 + 340 * ap} y2={345} strokeLinecap="round" />
            <polygon points={`${790 + 340 * ap},345 ${766 + 340 * ap},327 ${766 + 340 * ap},363`} />
          </g>
        </svg>
      )}
      <Chip x={960} y={235} center start={t3} color={VIO} size={72}>× 3</Chip>
      <Tile x={1300} y={235} w={300} start={t3 + 10} color={VIO}>3<Ni /></Tile>
      <Chip x={1300} y={500} center start={t9} color={OK} soft size={56}>9 divisors</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['one', 'two', 'three', 'four', 'five'].map((w) => wd(scene, 3, w));
  return (
    <>
      <QCard w={1800} sz={54} y={170} m1={wd(scene, 1, 'less')} m2={wd(scene, 2, 'exactly')} m3={wd(scene, 2, 'three')} />
      <ChoiceRow y={420} size={64} start={14} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t10 = wd(scene, 0, 'ten');
  const nums = [wd(scene, 0, 'one'), wd(scene, 0, 'two'), wd(scene, 0, 'five'), wd(scene, 0, 'ten', 1)];
  const L2 = at(scene, 1);
  return (
    <>
      <Chip x={140} y={190} start={t10} color={GRN} size={64}>10</Chip>
      {f >= t10 && <Label x={330} y={190} center={false} start={t10 + 6} size={64} color={C.muted}>→</Label>}
      {[1, 2, 5, 10].map((v, i) => (
        <Chip key={v} x={440 + i * 170} y={190} start={nums[i]} color={VIO} soft size={64}>{v}</Chip>
      ))}
      <Chip x={1200} y={190} start={wd(scene, 0, 'four')} color={OK} size={56}>4 divisors</Chip>
      <Card x={160} y={420} w={1600} h={380} start={L2} color={GRN} />
      <EqSplit x={240} y={445} size={72} parts={[[T`n <`, wd(scene, 1, 'under')], [T`100`, wd(scene, 1, 'one')]]} />
      <EqSplit x={240} y={565} size={72} parts={[[T`n:`, wd(scene, 1, 'with')], [T`6 \text{ divisors}`, wd(scene, 1, 'six')]]} />
      <EqSplit x={240} y={685} size={72} parts={[[T`3n:`, wd(scene, 1, 'get')], [T`9 \text{ divisors}`, wd(scene, 1, 'nine')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the recipe on 20 ----------
const Recipe: SceneComponent = ({ scene }) => {
  const B = 600;
  const rs = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  return (
    <>
      <EqSplit x={620} y={170} center size={76} parts={[[T`20 =`, rs(0, 'twenty')], [T`2^2`, rs(0, 'two')], [T`\times 5`, rs(0, 'times')]]} />
      <Stack x={420} base={B} starts={[rs(0, 'two'), rs(0, 'squared')]} color={GRN} label="2" labelAt={rs(0, 'two')} />
      <Stack x={820} base={B} starts={[rs(0, 'five')]} color={GRN} label="5" labelAt={rs(0, 'five')} />
      <PartChip x={160} y={320} color={GRN} parts={[['0,', rs(1, 'no')], ['1', rs(1, 'one')], ['or 2 twos', rs(1, 'or')], ['→ 3', rs(1, 'three')]]} />
      <PartChip x={610} y={430} color={GRN} parts={[['take or skip', rs(1, 'takes')], ['→ 2', rs(1, 'two', 1)]]} />
      <EqSplit x={1150} y={240} parts={[[T`3 \times 2 =`, rs(2, 'three')], [T`6`, rs(2, 'six')], [W('divisors'), rs(2, 'divisors')]]} lastColor={GRN} />
      <PartChip x={1150} y={400} color={GRN} soft={false} parts={[['add 1 to each power,', rs(2, 'add')]]} />
      <PartChip x={1150} y={490} color={GRN} soft={false} parts={[['then multiply', rs(2, 'then')]]} />
    </>
  );
};

// ---------- solution 1: which recipes make nine ----------
const Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const rs = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const eight = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => rs(2, 'prime') + k * 4);
  const viol = rs(2, 'three', 1);
  return (
    <>
      <EqSplit x={100} y={165} parts={[[T`3n:`, rs(0, 'three')], [W('9 divisors'), rs(0, 'nine')]]} />
      <Win from={L2} to={L3}>
        <Card x={150} y={340} w={560} h={260} start={L2} color={GRN} />
        <Card x={900} y={340} w={780} h={260} start={L2} color={VIO} />
        <EqSplit x={430} y={400} center size={130} parts={[[T`9`, rs(1, 'nine')]]} />
        <EqSplit x={1290} y={400} center size={130} parts={[[T`3`, rs(1, 'three')], [T`\times`, rs(1, 'times')], [T`3`, rs(1, 'three', 1)]]} />
      </Win>
      <Stack x={500} base={700} bs={44} starts={eight} color={GRN} recolor={[viol, VIO]} label={f >= viol ? <Tex tex={T`3^8`} size={64} color={VIO} /> : <Tex tex={T`p^8`} size={64} color={GRN} />} labelAt={rs(2, 'eighth')} />
      <EqSplit x={900} y={330} size={64} end={L4} parts={[[W('3n is a multiple of'), rs(2, 'multiple')], [T`3`, rs(2, 'three', 1)]]} />
      <EqSplit x={900} y={430} size={76} parts={[[T`3^8 =`, rs(3, 'that\'s')], [T`6561`, rs(3, 'sixty-one')]]} />
      <EqSplit x={900} y={560} size={76} parts={[[T`n >`, rs(3, 'over')], [T`100`, rs(3, 'one')]]} color={RED} lastColor={RED} />
      <Strike x={890} y={470} w={560} start={rs(3, 'out')} />
    </>
  );
};

// ---------- solution 1: the shape of n ----------
const Shape: SceneComponent = ({ scene }) => {
  const B = 640;
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const rs = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const t3 = rs(0, 'three', 2);
  const lift = rs(2, 'divide');
  return (
    <>
      <EqSplit x={100} y={165} parts={[[T`3 \times 3`, rs(0, 'three')]]} />
      <Stack x={380} base={B} starts={[rs(0, 'each'), rs(0, 'each') + 7]} color={GRN} recolor={[t3, VIO]} lift={lift} label="3" labelAt={t3} labelColor={VIO} />
      <Stack x={740} base={B} starts={[rs(0, 'squared'), rs(0, 'squared') + 7]} color={GRN} label="p" labelAt={t3 + 8} labelColor={GRN} />
      <PartChip x={290} y={400} color={VIO} center={false} end={L3} parts={[['= 9', rs(1, 'nine')]]} />
      <PartChip x={290} y={400} color={VIO} soft={false} end={L4} parts={[['÷', lift], ['3', rs(2, 'three')]]} />
      <EqSplit x={1000} y={300} parts={[[T`3n =`, rs(1, 'three')], [T`9 \times`, rs(1, 'nine')], [T`p^2`, rs(1, 'prime')]]} />
      <EqSplit x={1000} y={410} parts={[[T`n =`, rs(2, 'n')], [T`3 \times`, rs(2, 'three', 1)], [T`p^2`, rs(2, 'prime')]]} />
      <EqSplit x={1500} y={410} size={64} parts={[[T`p \neq 3`, rs(2, 'isn\'t')]]} color={RED} />
      <PartChip x={290} y={440} color={GRN} end={INF} parts={[['2 options', rs(3, 'two')]]} />
      <PartChip x={620} y={340} color={GRN} parts={[['3 options', rs(3, 'three', 1)]]} />
      <EqSplit x={1000} y={520} parts={[[T`2 \times`, rs(3, 'two')], [T`3 =`, rs(3, 'three', 1)], [T`6`, rs(3, 'six')], [W('✓'), rs(3, 'fits')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the candidates ----------
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rs = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const end = lineEnd(scene, 3);
  const arrow = (y: number, s: number) => {
    const p = ease(f, s, 14);
    return f >= s ? (
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g stroke={VIO} fill={VIO} strokeWidth={8} opacity={p}>
          <line x1={760} y1={y} x2={760 + 190 * p} y2={y} strokeLinecap="round" />
          <polygon points={`${966},${y} ${944},${y - 14} ${944},${y + 14}`} />
        </g>
      </svg>
    ) : null;
  };
  return (
    <>
      <EqSplit x={100} y={200} parts={[[T`p = 2 \;\to\;`, rs(0, 'two')], [T`3 \times 4 =`, rs(0, 'three')], [T`12`, rs(0, 'twelve')]]} lastColor={OK} />
      <EqSplit x={100} y={300} parts={[[T`p = 5 \;\to\;`, rs(0, 'five')], [T`3 \times 25 =`, rs(0, 'three', 1)], [T`75`, rs(0, 'seventy-five')]]} lastColor={OK} />
      <EqSplit x={100} y={400} parts={[[T`p = 7 \;\to\;`, rs(1, 'seven')], [T`3 \times 49 =`, rs(1, 'three')], [T`147`, rs(1, 'forty-seven')]]} lastColor={RED} />
      <Label x={940} y={405} center={false} size={52} color={RED} start={rs(1, 'too')}>≥ 100, too big</Label>
      <Label x={100} y={510} center={false} size={52} color={C.muted} start={rs(1, 'bigger')}>bigger primes → bigger n</Label>
      {arrow(237, rs(2, 'thirty-six'))}
      {arrow(337, rs(2, 'thirty-six', 0, 10))}
      <EqSplit x={1000} y={200} parts={[[T`36:`, rs(2, 'thirty-six')], [W('9 divisors'), rs(2, 'nine')]]} />
      <EqSplit x={1000} y={300} parts={[[T`225:`, rs(2, 'two')], [W('9 divisors'), rs(2, 'nine', 0, 6)]]} />
      <ChoiceRow y={720} size={56} start={at(scene, 2)} greenAt={end} />
      <Confetti x={1560} y={540} start={end} seed={3} />
      <Badge x={1560} y={520} value="2" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: watch the threes ----------
const Sol2: SceneComponent = ({ scene }) => {
  const B = 560, BS = 56;
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const rs = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const green = (start: number) => (
    <>
      <Stack x={900} base={B} bs={BS} starts={[start, start + 5]} color={GRN} />
      <Stack x={1080} base={B} bs={BS} starts={[start + 10]} color={GRN} />
      <Label x={990} y={B + 12} start={start} size={52} color={GRN}>other primes</Label>
    </>
  );
  return (
    <>
      {/* L1-L2: one more three */}
      <Win from={0} to={L3}>
        <Stack x={500} base={B} bs={BS} starts={[4, rs(0, 'up')]} drop={[1]} color={VIO} label="3" labelAt={rs(0, 'three')} />
        <PartChip x={330} y={330} color={VIO} parts={[['power of', rs(0, 'power')], ['3', rs(0, 'three')], ['+ 1', rs(0, 'up')]]} />
        {green(rs(1, 'other'))}
        <Lock x={990} y={330} start={rs(1, 'stays')} />
      </Win>
      {/* L3: no three */}
      <Win from={L3} to={L4}>
        <PartChip x={100} y={170} color={VIO} parts={[['no', rs(2, 'no')], ['3', rs(2, 'three')]]} />
        <Stack x={500} base={B} bs={BS} starts={[rs(2, 'brand-new')]} color={VIO} label="3" labelAt={rs(2, 'brand-new')} />
        <PartChip x={930} y={655} color={VIO} soft={false} parts={[['count', rs(2, 'count')], ['× 2', rs(2, 'doubles')]]} />
        {green(L3)}
        <EqSplit x={100} y={645} size={72} parts={[[T`6`, rs(2, 'six')], [T`\times 2`, rs(2, 'become')], [T`= 12`, rs(2, 'twelve')]]} />
        <PartChip x={560} y={655} color={RED} parts={[['not', rs(2, 'twelve')], ['9', rs(2, 'nine')]]} />
      </Win>
      {/* L4: one three */}
      <Win from={L4} to={L5}>
        <PartChip x={100} y={170} color={VIO} parts={[['one', rs(3, 'one')], ['3', rs(3, 'three')]]} />
        <Stack x={500} base={B} bs={BS} starts={[L4, rs(3, 'three', 1)]} drop={[1]} color={VIO} label="3" labelAt={L4} />
        <PartChip x={300} y={340} color={VIO} parts={[['2', rs(3, 'two')], ['→ 3 options', rs(3, 'three', 1)]]} />
        {green(L4)}
        <EqSplit x={100} y={645} size={72} parts={[[T`6 \times`, rs(3, 'six')], [T`\dfrac{3}{2}`, rs(3, 'over')], [T`= 9`, rs(3, 'nine')]]} lastColor={OK} />
        <PartChip x={560} y={655} color={OK} soft={false} parts={[['✓ Yes', rs(3, 'nine')]]} />
      </Win>
      {/* L5: two threes */}
      <Win from={L5} to={L6}>
        <PartChip x={100} y={170} color={VIO} parts={[['two', rs(4, 'two')], ['3s', rs(4, 'threes')]]} />
        <Stack x={500} base={B} bs={BS} starts={[L5, L5 + 4, rs(4, 'four')]} drop={[2]} color={VIO} label="3" labelAt={L5} />
        <PartChip x={300} y={270} color={VIO} parts={[['3', rs(4, 'three')], ['→ 4 options', rs(4, 'four')]]} />
        {green(L5)}
        <EqSplit x={100} y={645} size={72} parts={[[T`6 \times`, rs(4, 'six')], [T`\dfrac{4}{3}`, rs(4, 'becomes')], [T`= 8`, rs(4, 'eight')]]} lastColor={RED} />
        <PartChip x={780} y={655} color={RED} parts={[['No', rs(4, 'no')]]} />
      </Win>
      {/* L6: three to the fifth */}
      <Win from={L6} to={L7}>
        <Stack x={500} base={B} bs={BS} starts={[0, 1, 2, 3, 4].map((k) => rs(5, 'three', 1) + k * 5)} color={VIO} />
        <EqSplit x={500} y={B + 10} center size={64} parts={[[T`3^5`, rs(5, 'fifth')]]} color={VIO} />
        <Label x={760} y={330} center={false} size={64} color={RED} start={rs(5, 'too')}>too big</Label>
        <EqSplit x={800} y={470} size={72} parts={[[T`n =`, rs(5, 'n')], [T`3 \times`, rs(5, 'three', 2)], [T`p^2`, rs(5, 'prime')]]} />
        <EqSplit x={1450} y={480} size={64} parts={[[T`p \neq 3`, rs(5, 'squared')]]} color={RED} />
      </Win>
      {/* L7: when to use it */}
      <Card x={300} y={230} w={1320} h={440} start={L7} color={VIO} />
      <Label x={960} y={270} start={L7 + 6} size={62} weight={900}>When to use it</Label>
      <Label x={960} y={400} start={rs(6, 'single')} size={60} weight={900} color={VIO}>one prime gets multiplied in</Label>
      <Label x={960} y={520} start={rs(6, 'gets')} size={60} weight={900} color={GRN}>→ watch only its power</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const rs = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const hdr = (letter: string, num: string, a: number, b: number, s: number, e: number) => (
    <PartChip x={150} y={185} color={RED} soft={false} size={60} end={e} parts={[[letter + ':', a], [num, b]]} />
  );
  const CX = (i: number) => 280 + i * 320;
  const vals = ['3', '12', '27', '48', '75'];
  const vt = [rs(3, 'three'), rs(3, 'twelve'), rs(3, 'twenty-seven'), rs(3, 'forty-eight'), rs(3, 'seventy-five')];
  const chip = (i: number, start: number, color: string, soft: boolean) => (
    <Chip key={i} x={CX(i) - 60} y={470} start={start} color={color} soft={soft} size={60}>{vals[i]}</Chip>
  );
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A', '1', rs(0, 'a'), rs(0, 'one'), 0, L(1))}
      {hdr('C', '3', rs(1, 'c'), rs(1, 'three'), 0, L(2))}
      {hdr('E', '5', rs(2, 'e'), rs(2, 'five'), 0, L(5))}
      {hdr('D', '4', rs(5, 'd'), rs(5, 'four'), 0, INF)}
      {/* A */}
      <Chip x={150} y={330} start={rs(0, 'twelve')} end={L(1)} color={OK} size={64}>12</Chip>
      <Label x={330} y={335} center={false} size={56} color={C.muted} start={rs(0, 'stopping')} end={L(1)}>… stop</Label>
      <Chip x={640} y={330} start={rs(0, 'seventy-five')} end={L(1)} color={OK} soft size={64}>75</Chip>
      <Label x={850} y={335} center={false} size={56} color={RED} start={rs(0, 'seventy-five')} end={L(1)}>missed</Label>
      {/* C */}
      <Chip x={150} y={330} start={rs(1, 'counts')} end={L(2)} color={OK} size={64}>12</Chip>
      <Chip x={380} y={330} start={rs(1, 'counts')} end={L(2)} color={OK} size={64}>75</Chip>
      <Chip x={610} y={330} start={rs(1, 'forty-seven')} end={L(2)} color={RED} soft size={64}>147</Chip>
      <Strike x={600} y={368} w={200} start={rs(1, 'isn\'t')} end={L(2)} />
      <Label x={850} y={335} center={false} size={56} color={RED} start={rs(1, 'one', 1)} end={L(2)}>≥ 100</Label>
      {/* E */}
      <Label x={150} y={310} center={false} size={56} start={rs(2, 'three')} end={L(5)}>3<Ni /> a perfect square?</Label>
      <Label x={150} y={390} center={false} size={56} color={VIO} start={rs(2, 'nine')} end={L(5)}>9 is odd</Label>
      <Label x={1000} y={310} center={false} size={56} color={RED} start={rs(4, 'isn\'t')} end={L(5)}>a square isn&apos;t enough</Label>
      {/* the list: L4-L7 */}
      {chip(0, vt[0], VIO, true)}
      {chip(1, vt[1], VIO, true)}
      {chip(2, vt[2], VIO, true)}
      {chip(3, vt[3], VIO, true)}
      {chip(4, vt[4], VIO, true)}
      <EqSplit x={150} y={600} end={L(5)} parts={[[T`3 \times 48 =`, rs(4, 'three')], [T`144`, rs(4, 'forty-four')]]} />
      <EqSplit x={150} y={700} end={L(5)} parts={[[T`144:`, rs(4, 'forty-four', 0, 40)], [W('15 divisors'), rs(4, 'fifteen')]]} color={RED} lastColor={RED} />
      <Strike x={CX(0) - 70} y={510} w={200} start={rs(5, 'crossing')} />
      <Label x={CX(0)} y={580} size={48} color={RED} start={rs(5, 'two')}>2 divisors</Label>
      <Strike x={CX(2) - 70} y={510} w={200} start={rs(6, 'twenty-seven', 0, 14)} />
      <Label x={CX(2)} y={580} size={48} color={RED} start={rs(6, 'four')}>4 divisors</Label>
      <Strike x={CX(3) - 70} y={510} w={200} start={rs(6, 'forty-eight', 0, 14)} />
      <Label x={CX(3)} y={580} size={48} color={RED} start={rs(6, 'ten')}>10 divisors</Label>
      <Label x={CX(1)} y={580} size={48} color={OK} start={rs(6, 'twelve')}>✓ survives</Label>
      <Label x={CX(4)} y={580} size={48} color={OK} start={rs(6, 'seventy-five')}>✓ survives</Label>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ s: Scene | null }> = ({ s }) => (
  <>
    <Card x={160} y={265} w={1600} h={530} start={0} color={GRN} />
    <EqSplit x={240} y={295} size={72} parts={s ? [[T`n <`, wd(s, 0, 'less')], [T`100`, wd(s, 0, 'one')]] : [[T`n < 100`, 0]]} />
    <EqSplit x={240} y={405} size={72} parts={s ? [[T`n:`, wd(s, 0, 'have')], [T`6 \text{ divisors}`, wd(s, 0, 'six')]] : [[T`n: 6 \text{ divisors}`, 0]]} />
    <EqSplit x={240} y={515} size={72} parts={s ? [[T`2n:`, wd(s, 1, 'two')], [T`9 \text{ divisors}`, wd(s, 1, 'nine')]] : [[T`2n: 9 \text{ divisors}`, 0]]} />
    <Label x={240} y={640} center={false} size={72} color={VIO} start={s ? wd(s, 0, 'how') : 0}>How many <Ni />?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard s={scene} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.72)', transformOrigin: '0 0', left: 0, top: 90 }}><VarCard s={null} /></div>
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const rs = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const B = 640;
  const prime = [['3', '18', 'three', 'eighteen'], ['5', '50', 'five', 'fifty'], ['7', '98', 'seven', 'ninety-eight']];
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={100} y={190} parts={[[T`2n:`, rs(0, 'two')], [W('9 divisors'), rs(0, 'nine')]]} />
        <EqSplit x={100} y={310} parts={[[T`2n = 2^8`, rs(0, 'two', 1)]]} />
        <EqSplit x={100} y={430} parts={[[T`n =`, rs(0, 'n', 1)], [T`128`, rs(0, 'one')]]} color={RED} lastColor={RED} />
        <Label x={560} y={445} center={false} size={56} color={RED} start={rs(0, 'too')}>too big</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Stack x={380} base={B} starts={[rs(1, 'four'), rs(1, 'times')]} color={LIME} label="2" labelAt={rs(1, 'four')} />
        <Stack x={740} base={B} starts={[rs(1, 'prime'), rs(1, 'squared')]} color={GRN} label="p" labelAt={rs(1, 'prime')} />
        <PartChip x={290} y={400} color={LIME} parts={[['= 4', rs(1, 'four')]]} />
        <EqSplit x={1000} y={300} parts={[[T`2n =`, rs(1, 'two')], [T`4 \times`, rs(1, 'four')], [T`p^2`, rs(1, 'prime')]]} />
        <EqSplit x={1000} y={420} parts={[[T`n =`, rs(1, 'n', 1)], [T`2 \times`, rs(1, 'two', 1)], [T`p^2`, rs(1, 'prime', 1)]]} />
      </Win>
      <Win from={L3} to={INF}>
        {[[3, 18], [5, 50], [7, 98]].map(([p, v], k) => (
          <EqSplit key={k} x={150} y={210 + k * 100} parts={[[T`p = ${p} \;\to\;`, rs(2, prime[k][2])], [T`${v}`, rs(2, prime[k][3])]]} lastColor={GRN} />
        ))}
        <EqSplit x={150} y={510} parts={[[T`p = 11 \;\to\;`, rs(2, 'eleven')], [T`242`, rs(2, 'forty-two')]]} lastColor={RED} />
        <Label x={720} y={515} center={false} size={56} color={RED} start={rs(2, 'too')}>too big</Label>
        {[0, 1, 2].map((k) => (
          <Label key={k} x={650} y={217 + k * 100} center={false} size={52} color={OK} start={rs(3, 'six') + k * 14}>✓ 6 divisors</Label>
        ))}
        <Confetti x={1500} y={460} start={end} seed={9} />
        <Badge x={1500} y={460} value="3" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const rs = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  return (
    <>
      <Label x={960} y={230} start={rs(0, 'work')} end={L2} size={74} weight={900} w={1600}>Work out what the bigger number must look like,</Label>
      <Chip x={960} y={470} center start={rs(0, 'then')} end={L2} color={GRN} size={70}>then undo the change</Chip>
      <Label x={960} y={240} start={rs(1, 'count')} end={L3 + 400} size={74} weight={900} color={GRN}>Count divisors:</Label>
      <Chip x={960} y={400} center start={rs(1, 'add')} end={L3 + 400} color={VIO} soft size={64}>add 1 to each power</Chip>
      <Chip x={960} y={520} center start={rs(1, 'then')} end={L3 + 400} color={VIO} soft size={64}>then multiply</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-recipe': Recipe,
  'sol1-nine': Nine,
  'sol1-shape': Shape,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): n (6 divisors) -> x3 -> 3n (9 divisors). No answer, no choices.
const TT: React.FC<{ color: string; head: React.ReactNode; sub: string }> = ({ color, head, sub }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, width: 620, boxSizing: 'border-box', background: '#fff', border: `8px solid ${color}`, borderRadius: 36, padding: '8px 28px', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
    <div style={{ fontSize: 120, fontWeight: 900, color, minWidth: 150, textAlign: 'center' }}>{head}</div>
    <div style={{ fontSize: 56, fontWeight: 900, color: C.ink, lineHeight: 1.05 }}>{sub}</div>
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Triple', <span key="u" style={{ color: RED }}>Trouble?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <TT color={GRN} head={<><Ni /><span style={{ color: AMB }}>?</span></>} sub="6 divisors" />
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 90, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>× 3</div>
      <TT color={VIO} head={<>3<Ni /></>} sub="9 divisors" />
    </div>
  </ThumbFrame>
);

export type { Scene };
