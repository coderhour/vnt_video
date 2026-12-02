import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-piano-solo-days';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ANN = '#0cc281';
const BEN = '#7b61ff';
const CAL = '#f5a524';
const GOLD = '#e0a800';
const OK = C.green;
const RED = C.red;
const NEU = '#e8eaf1';
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth occurrence of a spoken word (words.json token) in line i. */
const w = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [a, b] of WS(s, i)) {
    if (a === tok && seen++ === nth) return s.lines[i].from + b + off;
  }
  throw new Error(`word "${tok}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#e09b10}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One line of text whose parts fade in at their own frames. */
const Staged: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number }> = ({ x, y, parts, size = 48 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'pre', lineHeight: 1.2, fontSize: size, fontWeight: 800, color: C.ink }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 10) }}>{t}</span>)}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dimFrom?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, dimFrom = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const dim = 1 - 0.65 * ease(f, dimFrom, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w: ww, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** The empty answer box, then the answer. */
const AnsBox: React.FC<{ fill: number; value: string; size?: number }> = ({ fill, value, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < fill) return <div style={{ width: size * 1.2, height: size * 1.2, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 18, background: '#fff' }} />;
  return <span style={{ display: 'inline-block', fontSize: size, fontWeight: 900, color: OK, transform: `scale(${Math.min(1.15, pop(f, fill))})` }}>{value}</span>;
};

// ---------- the people ----------
const PEOPLE = [
  { name: 'Ann', every: 3, color: ANN },
  { name: 'Ben', every: 4, color: BEN },
  { name: 'Cal', every: 5, color: CAL },
];
const JOGGERS = [
  { name: 'Dana', every: 2, color: ANN },
  { name: 'Pablo', every: 3, color: BEN },
  { name: 'Zoe', every: 5, color: CAL },
];
const DOT = ['#0cc281', '#7b61ff', '#f5a524'];

// ---------- the day strip: days 1-15, one dot row per person ----------
const PX0 = 210, TW = 104, TG = 6, TH = 76, RH = 52;
const dayX = (d: number) => PX0 + (d - 1) * (TW + TG);
const KeyIcon: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ position: 'relative', width: 30, height: 38, background: '#fff', border: `4px solid ${color}`, borderRadius: 6, boxSizing: 'border-box' }}>
    <div style={{ position: 'absolute', left: 6, top: -2, width: 8, height: 20, background: color, borderRadius: 2 }} />
    <div style={{ position: 'absolute', left: 16, top: -2, width: 8, height: 20, background: color, borderRadius: 2 }} />
  </div>
);
const DayStrip: React.FC<{ y: number; people: { name: string; every: number; color: string }[]; icons?: boolean; nameAt?: number[]; glow?: [number, number, string][]; start?: number; end?: number }> = ({
  y, people, icons = false, nameAt = [0, 0, 0], glow = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const full = TH + 10 + people.length * RH;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 15 }, (_, i) => i + 1).map((d) => (
        <div key={d} style={{ position: 'absolute', left: dayX(d), top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 16, background: NEU, border: '5px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{d}</div>
      ))}
      {people.map((p, k) => {
        const cy = y + TH + 10 + k * RH;
        const o = ease(f, nameAt[k], 10);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 14, top: cy, height: RH, display: 'flex', alignItems: 'center', gap: 8, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, transformOrigin: '0 50%', fontSize: 48, fontWeight: 900, color: p.color }}>
              {icons && <KeyIcon color={p.color} />}{p.name}
            </div>
            {Array.from({ length: 15 }, (_, i) => i + 1).filter((d) => d % p.every === 0).map((d) => (
              <div key={d} style={{ position: 'absolute', left: dayX(d) + TW / 2 - 15, top: cy + (RH - 30) / 2, width: 30, height: 30, borderRadius: '50%', background: p.color }} />
            ))}
          </div>
        );
      })}
      {glow.map(([d, s, col], i) => (f < s ? null : (
        <div key={i} style={{ position: 'absolute', left: dayX(d) - 6, top: y - 6, width: TW + 12, height: full + 2, boxSizing: 'border-box', borderRadius: 20, border: `7px solid ${col}`, background: `${col}22`, opacity: ease(f, s, 8) }} />
      )))}
    </div>
  );
};

// ---------- a day tile: the number and three "who plays" dots ----------
const DayTile: React.FC<{ x: number; y: number; num: string; who: boolean[]; start: number; end?: number; border?: string; star?: boolean; pulse?: number; wd?: number }> = ({
  x, y, num, who, start, end = INF, border = '#cfd4e2', star = false, pulse = INF, wd = 170,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24))) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wd, height: 150, boxSizing: 'border-box', background: '#fff', border: `7px solid ${border}`, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start) * (1 + 0.1 * pl)})` }}>
      <div style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: '78px' }}>{num}</div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 4 }}>
        {who.map((on, k) => (
          <div key={k} style={{ width: 36, height: 36, borderRadius: '50%', boxSizing: 'border-box', background: on ? DOT[k] : 'transparent', border: on ? 'none' : '4px dashed #cfd4e2' }} />
        ))}
      </div>
      {star && (
        <svg width={36} height={36} viewBox="0 0 24 24" style={{ position: 'absolute', right: -14, top: -16 }}>
          <polygon points="12,1.5 15.1,8.3 22.5,9 17,14 18.6,21.3 12,17.6 5.4,21.3 7,14 1.5,9 8.9,8.3" fill={GOLD} stroke="#fff" strokeWidth={1.5} />
        </svg>
      )}
    </div>
  );
};

// ---------- question card and the five choices ----------
const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>
  );
};
const HC = { ann: 'rgba(12,194,129,0.30)', ben: 'rgba(123,97,255,0.26)', cal: 'rgba(245,165,36,0.38)', all: 'rgba(33,196,93,0.24)', day0: 'rgba(60,131,246,0.24)' };
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; hs?: Partial<Record<'a' | 'b' | 'c' | 'd' | 'e' | 'f', number>> }> = ({ x = 60, y = 150, w: ww, sz, hs = {} }) => {
  const f = useCurrentFrame();
  const h = (k: 'a' | 'b' | 'c' | 'd' | 'e' | 'f') => hs[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Ann practices piano <Hl on={h('a')} color={HC.ann}>every 3 days</Hl>, Ben <Hl on={h('b')} color={HC.ben}>every 4 days</Hl>, and Cal <Hl on={h('c')} color={HC.cal}>every 5 days</Hl>. All three practiced on <Hl on={h('d')} color={HC.day0}>day 0</Hl>. On how many of <Hl on={h('e')} color={HC.all}>days 1 through 120</Hl> does <Hl on={h('f')} color={HC.all}>exactly one</Hl> of them practice?
    </div>
  );
};
const CHOICES = ['40', '52', '58', '70', '94'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? BEN : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <DayStrip y={470} people={PEOPLE} icons nameAt={[w(scene, 0, 'ann'), w(scene, 0, 'ben'), w(scene, 0, 'cal')]} />
    <Chip x={960} y={290} center start={w(scene, 0, 'solo')} color={BEN} soft size={96}>solo<span style={{ color: RED }}>?</span></Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [w(scene, 4, 'forty'), w(scene, 4, 'fifty-two'), w(scene, 4, 'fifty-eight'), w(scene, 4, 'seventy'), w(scene, 4, 'ninety-four')];
  const d0 = w(scene, 2, 'day');
  const slide = ease(f, d0, 22);
  return (
    <>
      <QCard y={150} w={1800} sz={50} hs={{ a: w(scene, 1, 'every', 0), b: w(scene, 1, 'every', 1), c: w(scene, 1, 'every', 2), d: d0, e: w(scene, 3, 'days'), f: w(scene, 3, 'exactly') }} />
      <ChoiceRow x={60} y={430} size={54} pulses={pulses} />
      <DayStrip y={600} people={PEOPLE} />
      <DayTile x={1900 - 200 * slide} y={430} num="0" who={[true, true, true]} start={d0} star />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const x12 = dayX(12) + TW / 2;
  const two = w(scene, 1, 'two');
  const three = w(scene, 1, 'three');
  return (
    <>
      <DayStrip y={200} people={PEOPLE} glow={[[3, w(scene, 0, 'person'), OK], [12, two, RED]]} />
      <Chip x={100} y={500} start={w(scene, 0, 'exactly')} color={OK} soft size={48}>Exactly one = that person plays, the other two don't</Chip>
      <Label x={x12} y={450} center start={two} color={RED} size={52} weight={900}>✗ 2 play</Label>
      <DayTile x={100} y={620} num="?" who={[true, true, true]} start={three} border={RED} />
      <Label x={300} y={660} start={three} color={RED} size={56} weight={900}>✗ 3 play</Label>
      <Chip x={700} y={650} start={w(scene, 1, 'overlap')} color={RED} soft size={48}>overlap days don't count</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={150} />
    <ChoiceRow x={60} y={530} size={48} />
    <Countdown scene={scene} seconds={5} x={1630} y={570} tick={TICK} />
  </>
);

// ---------- solution 1: Ann ----------
const SolAnn: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  const t = (i: number, tok: string, nth = 0, off = 0) => w(scene, i, tok, nth, off);
  const twice = t(4, 'twice');
  return (
    <>
      <Chip x={60} y={165} start={t(0, 'ann')} color={ANN} size={52}>Ann</Chip>
      {/* L1 */}
      <EqSplit x={100} y={260} parts={[[T`120 \div`, t(0, 'one')], [T`3 =`, t(0, 'three', 1)], [gc(40), t(0, 'forty')]]} />
      <Label x={620} y={278} start={t(0, 'forty')} color={ANN} size={48}>Ann's days</Label>
      {/* L2 */}
      <Win from={0} to={L5}>
        <DayTile x={1250} y={200} num="12" who={[true, true, false]} start={t(1, 'both')} pulse={t(1, 'twelve')} />
        <Staged x={100} y={360} parts={[['Ann & Ben: multiples of ', t(1, 'both')], ['3 and 4', t(1, 'three')], [' → every 12', t(1, 'twelve')]]} />
        {/* L3 */}
        <EqSplit x={100} y={450} parts={[[T`120 \div`, t(2, 'one')], [T`12 =`, t(2, 'twelve')], [vc(10), t(2, 'ten')]]} />
        <Label x={620} y={468} start={t(2, 'ten')} color={BEN} size={48}>with Ben</Label>
        <DayTile x={1480} y={200} num="15" who={[true, false, true]} start={t(2, 'every')} pulse={t(2, 'fifteen')} />
        <EqSplit x={100} y={540} parts={[[T`120 \div 15 =`, t(2, 'fifteen')], [ac(8), t(2, 'eight')]]} />
        <Label x={620} y={558} start={t(2, 'eight')} color="#c98a0c" size={48}>with Cal</Label>
      </Win>
      {/* L4 */}
      <EqSplit x={100} y={640} parts={[[T`40`, t(3, 'forty')], [T`{}\mathbin{-} 10`, t(3, 'ten')], [T`{}\mathbin{-} 8`, t(3, 'eight')], [T`= 22`, t(3, 'twenty-two')]]} />
      {/* L5 */}
      <Win from={L5} to={INF}>
        <DayTile x={1150} y={190} num="60" who={[true, true, true]} start={t(4, 'sixty')} star border={GOLD} />
        <DayTile x={1450} y={190} num="120" who={[true, true, true]} start={t(4, 'one', 0)} star border={GOLD} />
        <Label x={1150} y={360} start={t(4, 'all-three')} color="#b88400" size={48}>all three play</Label>
        {[1235, 1535].map((cx) => (
          <div key={cx}>
            <Label x={cx - 50} y={405} center start={t(4, 'took')} color={RED} size={64} weight={900}>−</Label>
            <Label x={cx + 50} y={405} center start={twice} color={RED} size={64} weight={900}>−</Label>
          </div>
        ))}
        <Label x={1385} y={495} center start={twice} color={RED} size={48}>each removed twice</Label>
      </Win>
      {/* L6 */}
      <EqSplit x={100} y={730} parts={[[T`22 + 2 =`, t(5, 'twenty-two')], [gc(24), t(5, 'twenty-four')]]} />
      <Chip x={900} y={722} start={t(5, 'twenty-four')} color={ANN} size={56}>Ann alone: 24</Chip>
    </>
  );
};

// ---------- solution 1: Ben, Cal, the sum ----------
const SolOthers: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 5);
  const t = (i: number, tok: string, nth = 0, off = 0) => w(scene, i, tok, nth, off);
  const end = lineEnd(scene, 6);
  const mk = (tok: string) => t(5, tok);
  return (
    <>
      <Win from={0} to={L4}>
        <Chip x={60} y={165} start={0} color={ANN} size={48}>Ann: 24</Chip>
        {/* L1: Ben's 30 */}
        <EqSplit x={100} y={240} color={BEN} parts={[[T`120 \div`, t(0, 'one')], [T`4 =`, t(0, 'four')], [vc(30), t(0, 'thirty')]]} />
        <Chip x={620} y={232} start={t(0, 'thirty')} color={BEN} soft>Ben's days: 30</Chip>
        {/* L2 */}
        <EqSplit x={100} y={340} color={BEN} parts={[[T`30`, t(1, 'minus')], [T`{}\mathbin{-} 10`, t(1, 'ten')], [T`{}\mathbin{-} 6`, t(1, 'six')]]} />
        <Chip x={570} y={332} start={t(1, 'ten')} color={ANN} soft>with Ann: 10</Chip>
        <Chip x={990} y={332} start={t(1, 'six')} color="#c98a0c" soft>with Cal: 6</Chip>
        <Chip x={1400} y={332} start={t(1, 'twenty')} color="#c98a0c" soft>every 20</Chip>
        {/* L3 */}
        <EqSplit x={100} y={430} color={BEN} parts={[[T`30 \mathbin{-} 10 \mathbin{-} 6`, t(2, 'add')], [T`{}\mathbin{+} 2`, t(2, 'two')], [T`= 16`, t(2, 'sixteen')]]} />
        <Chip x={900} y={422} start={t(2, 'sixteen')} color={BEN} size={56}>Ben alone: 16</Chip>
        {/* L4: Cal's 24 */}
        <EqSplit x={100} y={530} color="#c98a0c" parts={[[T`120 \div`, t(3, 'one')], [T`5 =`, t(3, 'five')], [ac(24), t(3, 'twenty-four')]]} />
        <Chip x={620} y={522} start={t(3, 'twenty-four')} color={CAL} soft>Cal's days: 24</Chip>
        {/* L5 */}
        <EqSplit x={100} y={630} color="#c98a0c" parts={[[T`24`, t(4, 'minus')], [T`{}\mathbin{-} 8`, t(4, 'eight')], [T`{}\mathbin{-} 6`, t(4, 'six')], [T`{}\mathbin{+} 2`, t(4, 'two')], [T`= 12`, t(4, 'twelve')]]} />
        <Chip x={900} y={622} start={t(4, 'twelve')} color={CAL} size={56}>Cal alone: 12</Chip>
      </Win>
      {/* L4 + L5 */}
      <Win from={L4} to={INF}>
        <Chip x={300} y={230} center start={mk('twenty-four')} color={ANN} size={60}>Ann 24</Chip>
        <Chip x={960} y={230} center start={mk('sixteen')} color={BEN} size={60}>Ben 16</Chip>
        <Chip x={1620} y={230} center start={mk('twelve')} color={CAL} size={60}>Cal 12</Chip>
        <EqSplit x={960} y={360} center size={96} parts={[[gc(24), mk('twenty-four') + 10], [vc(T`{}\mathbin{+} 16`), mk('sixteen') + 10], [ac(T`{}\mathbin{+} 12`), mk('twelve') + 10], [T`=`, mk('makes')], [<AnsBox key="b" fill={t(6, 'fifty-two')} value="52" size={96} />, mk('makes')]]} />
        <ChoiceRow x={330} y={600} size={60} start={L4 + 30} greenAt={t(6, 'b')} />
        <Confetti x={960} y={520} start={t(6, 'b')} seed={4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the tally trick ----------
const COLX = { total: 740, pairs: 990, all3: 1260, res: 1630 };
const Cell: React.FC<{ cx: number; y: number; start: number; color?: string; size?: number; wd?: number; children: React.ReactNode }> = ({ cx, y, start, color = C.ink, size = 60, wd = 240, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - wd / 2, top: y, width: wd, textAlign: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 10}px)` }}>{children}</div>
  );
};
const Dimmer: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.65 * ease(f, start, 14) }}>{children}</div>;
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L8 = at(scene, 7), L9 = at(scene, 8);
  const t = (i: number, tok: string, nth = 0, off = 0) => w(scene, i, tok, nth, off);
  const end = lineEnd(scene, 7);
  const rec = interpolate(f, [L4, L4 + 18], [410, 185], clamp);
  const RY = [420, 510, 600];
  const rowLabel = (k: number, txt: string, s: number) => <Label x={100} y={RY[k] + 4} start={s} size={48} weight={800}>{txt}</Label>;
  return (
    <>
      {/* L1-L3 */}
      <Win from={0} to={L4}>
        <EqSplit x={100} y={200} parts={[[T`40`, t(0, 'forty')], [T`{}\mathbin{+} 30`, t(0, 'thirty')], [T`{}\mathbin{+} 24`, t(0, 'twenty-four')], [T`= 94`, t(0, 'ninety-four')]]} />
        <Label x={760} y={216} start={t(0, 'counts')} color={C.muted} size={48}>total</Label>
        <EqSplit x={100} y={290} parts={[[T`10`, t(1, 'ten')], [T`{}\mathbin{+} 8`, t(1, 'eight')], [T`{}\mathbin{+} 6`, t(1, 'six')], [T`= 24`, t(1, 'twenty-four')]]} />
        <Label x={760} y={306} start={t(1, 'pair')} color={C.muted} size={48}>pairs</Label>
        <Chip x={1000} y={290} start={t(1, 'two')} color={GOLD} soft size={48}>all three: 2</Chip>
      </Win>
      {/* L3: recipe card, then it moves up */}
      {f >= t(2, 'try') && (
        <div style={{ position: 'absolute', left: 100, top: rec, boxSizing: 'border-box', background: '#fff', border: `6px solid ${BEN}`, borderRadius: 30, padding: '8px 32px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, t(2, 'try'), 8) }}>
          <span style={{ opacity: ease(f, t(2, 'total'), 8) }}>total</span>
          <span style={{ opacity: ease(f, t(2, 'two'), 8) }}> − 2 × <span style={{ color: '#c98a0c' }}>pairs</span></span>
          <span style={{ opacity: ease(f, t(2, 'three'), 8) }}> + 3 × <span style={{ color: '#b88400' }}>all-three</span></span>
        </div>
      )}
      {/* L4-L7: tally table */}
      <Win from={L4 + 6} to={L8}>
        <Cell cx={COLX.total} y={330} start={L4 + 8} color={C.muted} size={48}>in total</Cell>
        <Cell cx={COLX.pairs} y={330} start={L4 + 8} color={C.muted} size={48}>in pairs</Cell>
        <Cell cx={COLX.all3} y={330} start={L4 + 8} color={C.muted} size={48} wd={320}>in all-three</Cell>
        <Cell cx={COLX.res} y={330} start={L4 + 8} color={C.muted} size={48}>result</Cell>
        {rowLabel(0, 'Solo day', L4 + 8)}
        <Cell cx={COLX.total} y={RY[0]} start={t(3, 'once')}>1</Cell>
        <Cell cx={COLX.pairs} y={RY[0]} start={t(3, 'never')}>0</Cell>
        <Cell cx={COLX.all3} y={RY[0]} start={t(3, 'pairs')}>0</Cell>
        <Cell cx={COLX.res} y={RY[0]} start={t(3, 'pairs', 0, 14)} color={OK} wd={460}>1</Cell>
        <Dimmer start={t(6, 'again')}>
          <>
            {rowLabel(1, 'Two-person day', at(scene, 4))}
            <Cell cx={COLX.total} y={RY[1]} start={t(4, 'twice')}>2</Cell>
            <Cell cx={COLX.pairs} y={RY[1]} start={t(4, 'once')}>1</Cell>
            <Cell cx={COLX.all3} y={RY[1]} start={t(4, 'pairs')}>0</Cell>
            <EqSplit x={COLX.res} y={RY[1]} center size={56} parts={[[T`2 \mathbin{-} 2 \times 1`, t(4, 'two')], [T`= 0`, t(4, 'zero')]]} />
            {rowLabel(2, 'All-three day', at(scene, 5))}
            <Cell cx={COLX.total} y={RY[2]} start={t(5, 'three')}>3</Cell>
            <Cell cx={COLX.pairs} y={RY[2]} start={t(5, 'three', 1)}>3</Cell>
            <Cell cx={COLX.all3} y={RY[2]} start={t(5, 'once')}>1</Cell>
            <EqSplit x={COLX.res} y={RY[2]} center size={56} parts={[[T`3 \mathbin{-} 2 \times 3`, t(6, 'three')], [T`{}\mathbin{+} 3`, t(6, 'plus')], [T`= 0`, t(6, 'zero')]]} />
          </>
        </Dimmer>
        <Label x={100} y={690} start={t(6, 'solo')} color={OK} size={52} weight={900}>Only the solo days survive</Label>
      </Win>
      {/* L8 */}
      <EqSplit x={960} y={330} center size={80} parts={[[T`94`, t(7, 'ninety-four')], [T`{}\mathbin{-} 48`, t(7, 'forty-eight')], [T`{}\mathbin{+} 6`, t(7, 'six')], [T`= 52`, t(7, 'fifty-two')]]} lastColor={OK} />
      <Chime start={end} />
      {/* L9 */}
      <Label x={960} y={500} center start={L9} size={56} color={C.muted} weight={900}>When to use it</Label>
      <Chip x={960} y={580} center start={t(8, 'when', 1)} color={BEN} soft size={56}>Asked for exactly one, counts come fast</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, tok: string, nth = 0, off = 0) => w(scene, i, tok, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  const CX = 470;
  const heads: [string, number, number, number, number][] = [
    ['A', 40, 200, 0, L2],
    ['E', 94, 320, L2, L3],
    ['D', 70, 440, L3, L5],
    ['C', 58, 560, L5, INF],
  ];
  const strikeAt = [t(0, 'too'), t(1, 'ben', 0, 6), t(3, 'included'), lineEnd(scene, 6)];
  return (
    <>
      {heads.map(([L, v, y, s, e], k) => (
        <div key={L}>
          <Chip x={60} y={y} start={s === 0 ? 0 : s} color={RED} soft size={56} dimFrom={e}>{L} · {v}</Chip>
          <Strike x={70} y={y + 44} w={230} start={strikeAt[k]} />
        </div>
      ))}
      {/* A: Ann only */}
      <Win from={0} to={L2}>
        <Chip x={CX} y={220} start={t(0, 'forty')} color={ANN} size={64}>Ann only: 40</Chip>
        <Chip x={CX} y={360} start={t(0, 'ben')} color={BEN} soft>Ben: <span style={{ color: RED }}>ignored</span></Chip>
        <Chip x={CX + 520} y={360} start={t(0, 'cal')} color="#c98a0c" soft>Cal: <span style={{ color: RED }}>ignored</span></Chip>
      </Win>
      {/* E: no overlap removed */}
      <Win from={L2} to={L3}>
        <EqSplit x={CX} y={220} parts={[[T`40 + 30 + 24 = 94`, t(1, 'adds')]]} />
        <Chip x={CX} y={320} start={t(1, 'overlap')} color={RED} soft>no overlap removed</Chip>
        <DayTile x={CX} y={420} num="12" who={[true, true, false]} start={t(1, 'day')} border={RED} />
        <Label x={CX + 220} y={420} start={t(1, 'counted')} color={ANN} size={48}>counted for Ann</Label>
        <Label x={CX + 220} y={490} start={t(1, 'counted')} color={BEN} size={48}>counted for Ben</Label>
        <Label x={CX + 640} y={470} start={t(1, 'counted')} color={RED} size={56} weight={900}>twice</Label>
      </Win>
      {/* D: pairs removed once */}
      <Win from={L3} to={L5}>
        <EqSplit x={CX} y={220} parts={[[T`94`, t(2, 'ninety-four')], [T`{}\mathbin{-} 24`, t(2, 'twenty-four')], [T`= 70`, t(2, 'twenty-four', 0, 20)]]} />
        <Chip x={CX} y={320} start={t(2, 'pair\'s')} color={BEN} soft>each pair's overlap: once</Chip>
        <EqSplit x={CX} y={420} parts={[[T`70`, at(scene, 3)], [T`{}\mathbin{+} 2`, t(3, 'two')], [T`= 72`, t(3, 'seventy-two')]]} />
        <Label x={CX + 520} y={434} start={t(3, 'at')} size={48}>at least one plays</Label>
        <Chip x={CX} y={520} start={t(3, 'duos')} color={RED} size={48}>duo days still inside</Chip>
      </Win>
      {/* C: took two off each pair count */}
      <Win from={L5} to={INF}>
        <EqSplit x={CX} y={220} parts={[[T`10 \mathbin{-} 2`, t(4, 'eight')], [T`= 8`, t(4, 'eight')]]} />
        <EqSplit x={CX} y={305} parts={[[T`8 \mathbin{-} 2`, t(4, 'six')], [T`= 6`, t(4, 'six')]]} />
        <EqSplit x={CX} y={390} parts={[[T`6 \mathbin{-} 2`, t(4, 'four')], [T`= 4`, t(4, 'four')]]} />
        <Label x={CX + 520} y={236} start={t(4, 'took')} end={L6} size={48}>pair count − 2</Label>
        <EqSplit x={CX} y={490} parts={[[T`8 + 6 + 4 =`, t(5, 'two')], [T`18`, t(5, 'eighteen')]]} />
        <EqSplit x={CX} y={575} parts={[[T`94 \mathbin{-} 2 \times`, t(5, 'ninety-four')], [T`18`, t(5, 'eighteen')], [T`= 58`, t(5, 'fifty-eight')]]} />
        <DayTile x={1200} y={230} num="60" who={[true, true, true]} start={t(6, 'two')} star border={GOLD} />
        <DayTile x={1470} y={230} num="120" who={[true, true, true]} start={t(6, 'two')} star border={GOLD} />
        <Label x={1285} y={395} center start={t(6, 'three')} color={RED} size={56} weight={900}>×3</Label>
        <Label x={1555} y={395} center start={t(6, 'three')} color={RED} size={56} weight={900}>×3</Label>
        <EqSplit x={CX} y={690} size={64} parts={[[T`58`, t(6, 'fifty-eight')], [T`{}\mathbin{-} 6`, t(6, 'six')], [T`= 52`, t(6, 'fifty-two')]]} lastColor={OK} />
      </Win>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const t = (i: number, tok: string, nth = 0) => w(scene, i, tok, nth);
  return (
    <>
      <Chip x={60} y={165} start={0} color={ANN} size={52}>Your turn!</Chip>
      <Chip x={180} y={268} start={t(0, 'two')} color={ANN} soft>Dana · every 2</Chip>
      <Chip x={660} y={268} start={t(0, 'three')} color={BEN} soft>Pablo · every 3</Chip>
      <Chip x={1180} y={268} start={t(0, 'five')} color="#c98a0c" soft>Zoe · every 5</Chip>
      <DayStrip y={370} people={JOGGERS} nameAt={[t(0, 'dana'), t(0, 'pablo'), t(0, 'zoe')]} />
      <Chip x={960} y={650} center start={t(1, 'sixty')} color={BEN} soft size={60}>Days 1 through 60: exactly one jogs?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={ANN} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      Dana jogs every 2 days, Pablo every 3 days, and Zoe every 5 days. On how many of days 1 through 60 does exactly one of them jog?
    </div>
    <Countdown scene={scene} seconds={5} x={1630} y={570} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, tok: string, nth = 0, off = 0) => w(scene, i, tok, nth, off);
  const end = lineEnd(scene, 4);
  return (
    <>
      <EqSplit x={100} y={200} parts={[[T`30`, t(0, 'thirty')], [T`{}\mathbin{+} 20`, t(0, 'twenty')], [T`{}\mathbin{+} 12`, t(0, 'twelve')], [T`= 62`, t(0, 'sixty-two')]]} />
      <Label x={760} y={216} start={t(0, 'sixty-two')} color={C.muted} size={48}>total</Label>
      <Chip x={100} y={310} start={t(1, 'six')} color={BEN} soft>every 6</Chip>
      <Chip x={400} y={310} start={t(1, 'ten')} color={BEN} soft>every 10</Chip>
      <Chip x={730} y={310} start={t(1, 'fifteen')} color={BEN} soft>every 15</Chip>
      <EqSplit x={100} y={410} parts={[[T`10`, t(1, 'ten', 1)], [T`{}\mathbin{+} 6`, t(1, 'six', 1)], [T`{}\mathbin{+} 4`, t(1, 'four')], [T`= 20`, t(1, 'twenty')]]} />
      <Label x={760} y={426} start={t(1, 'twenty')} color={C.muted} size={48}>pairs</Label>
      <Chip x={100} y={520} start={t(2, 'thirty')} color={GOLD} soft>all three: every 30</Chip>
      <Chip x={680} y={520} start={t(2, 'two')} color={GOLD}>2 days</Chip>
      <EqSplit x={100} y={630} size={64} parts={[[T`62`, t(3, 'sixty-two')], [T`{}\mathbin{-} 2 \times 20`, t(3, 'two')], [T`{}\mathbin{+} 3 \times 2 =`, t(3, 'plus')], [<AnsBox key="b" fill={t(4, 'twenty-eight')} value="28" size={72} />, t(3, 'gives')]]} />
      <Chip x={1500} y={330} center start={t(4, 'twenty-eight', 0, 4)} color={OK} size={64}>28 days</Chip>
      <Confetti x={1500} y={380} start={t(4, 'twenty-eight')} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={250} center start={w(scene, 0, 'start')} end={L3} size={72} weight={900}>Exactly one: start with</Label>
      <Label x={960} y={340} center start={w(scene, 0, 'everyone\'s')} end={L3} size={72} weight={900} color={ANN}>everyone's total</Label>
      <Label x={960} y={480} center start={w(scene, 1, 'subtract')} end={L3} size={64} weight={900} color={BEN}>− 2 × pair counts</Label>
      <Label x={960} y={580} center start={w(scene, 1, 'add')} end={L3} size={64} weight={900} color="#b88400">+ 3 × all-three count</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep practicing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ann': SolAnn,
  'sol1-others': SolOthers,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): days 1-12, three dot rows (as who-plays dots). No answer, no choices.
const THUMB_PLAY = (d: number) => [d % 3 === 0, d % 4 === 0, d % 5 === 0];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only One', <span key="u" style={{ color: RED }}>Plays?</span>]}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 150px)', gap: 12 }}>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((d) => {
        const who = THUMB_PLAY(d);
        const border = d === 3 ? OK : d === 12 ? RED : '#cfd4e2';
        return (
          <div key={d} style={{ position: 'relative', width: 150, height: 130, boxSizing: 'border-box', background: '#fff', border: `${d === 3 || d === 12 ? 9 : 5}px solid ${border}`, borderRadius: 22, boxShadow: d === 3 || d === 12 ? '0 6px 18px rgba(30,40,80,0.18)' : 'none' }}>
            <div style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: '68px' }}>{d}</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 2 }}>
              {who.map((on, k) => (
                <div key={k} style={{ width: 30, height: 30, borderRadius: '50%', background: on ? DOT[k] : 'transparent', border: on ? 'none' : '3px dashed #d5d9e6', boxSizing: 'border-box' }} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  </ThumbFrame>
);

export type { Scene };
