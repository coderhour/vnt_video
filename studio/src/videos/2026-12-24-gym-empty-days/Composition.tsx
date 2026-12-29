import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-gym-empty-days';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const AMY = '#0cc281';
const BO = '#7b61ff';
const CY = '#3c83f6';
const DEE = '#f5a524';
const DEET = '#b9780a'; // Dee's amber as text
const OK = C.green;
const RED = C.red;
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Shown from `from` to `to`, a hard cut at both ends: nothing blinks between two cases. */
const Cut: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  return f < from || f >= to ? null : <>{children}</>;
};

/** The empty answer box, then the answer. */
const AnsBox: React.FC<{ fill: number; value: string; size?: number }> = ({ fill, value, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < fill) return <div style={{ width: size * 1.2, height: size * 1.2, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 18, background: '#fff' }} />;
  return <span style={{ display: 'inline-block', background: '#fff', borderRadius: 18, padding: '0 10px', lineHeight: 1.2, fontSize: size, fontWeight: 900, color: OK, transform: `scale(${Math.min(1.15, pop(f, fill))})` }}>{value}</span>;
};

// ---------- the friends ----------
type Person = { name: string; every: number; color: string; text: string };
const FRIENDS: Person[] = [
  { name: 'Amy', every: 2, color: AMY, text: AMY },
  { name: 'Bo', every: 3, color: BO, text: BO },
  { name: 'Cy', every: 4, color: CY, text: CY },
  { name: 'Dee', every: 5, color: DEE, text: DEET },
];
const GARDEN: Person[] = [
  { name: 'Kim', every: 3, color: AMY, text: AMY },
  { name: 'Leo', every: 5, color: BO, text: BO },
  { name: 'Max', every: 6, color: DEE, text: DEET },
];

const Friend: React.FC<{ x: number; y: number; p: Person }> = ({ x, y, p }) => (
  <div style={{ position: 'absolute', left: x - 100, top: y, width: 200, textAlign: 'center' }}>
    <svg width={160} height={170} viewBox="0 0 160 170">
      <path d="M15 170 C15 118 48 104 80 104 C112 104 145 118 145 170 Z" fill={p.color} />
      <circle cx={80} cy={56} r={46} fill="#ffe0c2" stroke={p.color} strokeWidth={8} />
      <circle cx={64} cy={50} r={5} fill={C.ink} /><circle cx={96} cy={50} r={5} fill={C.ink} />
      <path d="M62 68 Q80 84 98 68" stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
    </svg>
    <div style={{ fontSize: 56, fontWeight: 900, color: p.text, lineHeight: 1.2 }}>{p.name}</div>
  </div>
);

const Door: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => (
  <svg width={h * 0.85} height={h} viewBox="0 0 340 400" style={{ position: 'absolute', left: x, top: y }}>
    <rect x={10} y={10} width={320} height={390} rx={18} fill="#dfe4ef" stroke="#8d9ab3" strokeWidth={8} />
    <rect x={60} y={24} width={220} height={78} rx={14} fill={C.ink} />
    <text x={170} y={84} textAnchor="middle" fontSize={62} fontWeight={900} fill="#fff">GYM</text>
    {[45, 175].map((dx) => <rect key={dx} x={dx} y={120} width={120} height={280} rx={8} fill="#bfe3f5" stroke="#8d9ab3" strokeWidth={7} />)}
    <rect x={146} y={240} width={8} height={56} rx={4} fill={C.ink} /><rect x={186} y={240} width={8} height={56} rx={4} fill={C.ink} />
  </svg>
);

const Can: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w: ww }) => (
  <svg width={ww} height={ww * 0.7} viewBox="0 0 300 210" style={{ position: 'absolute', left: x, top: y }}>
    <path d="M170 70 C290 20 300 170 190 165" stroke={CY} strokeWidth={16} fill="none" />
    <path d="M95 120 L30 50" stroke={CY} strokeWidth={22} strokeLinecap="round" />
    <path d="M10 62 L46 30" stroke={CY} strokeWidth={16} strokeLinecap="round" />
    <rect x={85} y={60} width={120} height={135} rx={16} fill={CY} />
    {[[8, 92], [22, 122], [6, 152]].map(([cx, cy]) => <circle key={cy} cx={cx} cy={cy} r={7} fill="#7fb8ff" />)}
  </svg>
);

// ---------- the day strip: days 0..last, one dot row per person ----------
const Strip: React.FC<{ x?: number; y: number; people: Person[]; pitch?: number; row?: number; last?: number; nameAt?: number[]; dotsAt?: number[]; zeroAt?: number; dim?: number[]; ring?: [number, number, number, string][]; names?: boolean }> = ({
  x = 60, y, people, pitch = 96, row = 50, last = 10, nameAt = [], dotsAt = [], zeroAt = -40, dim = [], ring = [], names = true,
}) => {
  const f = useCurrentFrame();
  const x0 = x + (names ? 130 : 0);
  const cw = pitch - 6;
  return (
    <>
      {range(last + 1).map((d) => (
        <div key={d} style={{ position: 'absolute', left: x0 + d * pitch, top: y, width: cw, height: 64, boxSizing: 'border-box', borderRadius: 14, background: '#e8eaf1', border: '4px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{d}</div>
      ))}
      {people.map((p, k) => {
        const cy = y + 68 + k * row;
        return (
          <div key={k} style={{ opacity: 1 - 0.75 * ease(f, dim[k] ?? INF, 12) }}>
            {names && <div style={{ position: 'absolute', left: x, top: cy, height: row, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, color: p.text, opacity: ease(f, nameAt[k] ?? -20, 10) }}>{p.name}</div>}
            {range(last + 1).filter((d) => d % p.every === 0).map((d) => (
              <div key={d} style={{ position: 'absolute', left: x0 + d * pitch + cw / 2 - 17, top: cy + row / 2 - 17, width: 34, height: 34, borderRadius: '50%', background: p.color, transform: `scale(${pop(f, d === 0 ? zeroAt : (dotsAt[k] ?? -40) + d)})` }} />
            ))}
          </div>
        );
      })}
      {ring.map(([d, s, e, col]) => (f < s || f >= e ? null : (
        <div key={d} style={{ position: 'absolute', left: x0 + d * pitch - 6, top: y - 6, width: cw + 12, height: 80 + people.length * row, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${col}`, opacity: ease(f, s, 8) }} />
      )))}
    </>
  );
};

// ---------- the hundred chart ----------
type Cross = { days: number[]; at: number; color: string };
type Ring = { days: number[]; at: number; end: number; color: string };
const CX = 60, CY0 = 138, CP = 88, RP = 70;
const mult = (n: number) => range(100).map((i) => i + 1).filter((d) => d % n === 0);
const EVEN = mult(2);
const BO_NEW = mult(3).filter((d) => d % 2);
const DEE_ODD = mult(5).filter((d) => d % 2);
const DEE_NEW = DEE_ODD.filter((d) => d % 3);
const EMPTY = range(100).map((i) => i + 1).filter((d) => d % 2 && d % 3 && d % 5);
const Chart: React.FC<{ start?: number; cross?: Cross[]; rings?: Ring[]; glowAt?: number }> = ({ start = -30, cross = [], rings = [], glowAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      {range(100).map((i) => {
        const d = i + 1;
        const col = i % 10, r = Math.floor(i / 10);
        const c = cross.find((k) => k.days.includes(d));
        const p = c ? ease(f, c.at + r * 2, 10) : 0;
        const ring = rings.find((k) => k.days.includes(d) && f >= k.at && f < k.end);
        const g = EMPTY.includes(d) ? ease(f, glowAt, 12) : 0;
        return (
          <div key={d} style={{ position: 'absolute', left: CX + col * CP, top: CY0 + r * RP, width: CP - 4, height: RP - 4 }}>
            <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 12, background: '#fff', border: '3px solid #cfd4e2' }} />
            {c && <div style={{ position: 'absolute', inset: 0, borderRadius: 12, background: c.color, opacity: 0.3 * p }} />}
            {g > 0 && <div style={{ position: 'absolute', inset: 0, borderRadius: 12, background: OK, opacity: g }} />}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, letterSpacing: d === 100 ? -3 : 0, fontWeight: 900, color: g > 0.5 ? '#fff' : C.ink, opacity: 1 - 0.6 * p }}>{d}</div>
            {c && p > 0 && (
              <svg width={CP - 4} height={RP - 4} style={{ position: 'absolute', inset: 0 }}>
                <line x1={12} y1={RP - 16} x2={12 + (CP - 28) * p} y2={RP - 16 - (RP - 28) * p} stroke={c.color} strokeWidth={6} strokeLinecap="round" />
              </svg>
            )}
            {ring && <div style={{ position: 'absolute', inset: -3, boxSizing: 'border-box', borderRadius: 14, border: `7px solid ${ring.color}`, opacity: ease(f, ring.at, 6), transform: `scale(${1 + 0.14 * Math.sin(Math.PI * Math.min(1, (f - ring.at) / 20))})` }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five choices ----------
const Hl: React.FC<{ on?: number; color: string; children: React.ReactNode }> = ({ on = INF, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const card = (w: number): React.CSSProperties => ({ position: 'absolute', left: 60, top: 122, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 });
const QCard: React.FC<{ w: number; hs?: number[] }> = ({ w: ww, hs = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card(ww), ...fadeUp(f, 0, 8) }}>
      Four friends go to the gym. Amy goes <Hl on={hs[0]} color={`${AMY}4d`}>every 2 days</Hl>, Bo <Hl on={hs[1]} color={`${BO}42`}>every 3 days</Hl>, Cy <Hl on={hs[2]} color={`${CY}42`}>every 4 days</Hl>, and Dee <Hl on={hs[3]} color={`${DEE}66`}>every 5 days</Hl>. All four went on <Hl on={hs[4]} color="#ffe08a">day 0</Hl>. On how many of <Hl on={hs[5]} color="#ffe08a">days 1 through 100</Hl> does <Hl on={hs[6]} color="#ffe08a">none of them</Hl> go?
    </div>
  );
};
const CHOICES = ['20', '26', '27', '34', '40'];
type Trap = { i: number; from: number; to: number; strike: number };
const ChoiceRow: React.FC<{ x?: number; y: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number; traps?: Trap[] }> = ({ x = 60, y, pulses = [], greenAt = INF, start = 0, gap = 22, traps = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const tr = traps.find((t) => t.i === i);
        const hot = tr && f >= tr.from && f < tr.to;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : hot ? RED : C.ink, border: `5px solid ${green ? OK : hot ? RED : p > 0.01 ? BO : 'transparent'}`, borderRadius: 18, padding: '2px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: tr && f >= tr.to ? 0.5 : 1, transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.08, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
            {tr && f >= tr.strike && <div style={{ position: 'absolute', left: 8, top: '46%', height: 8, borderRadius: 4, width: `calc(${ease(f, tr.strike, 12) * 100}% - ${ease(f, tr.strike, 12) * 16}px)`, background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const day = w(scene, 0, 'days');
  return (
    <>
      {FRIENDS.map((p, k) => <Friend key={k} x={180 + k * 215} y={400} p={p} />)}
      <Door x={1010} y={300} h={420} />
      {f >= day && (
        <div style={{ position: 'absolute', left: 1480, top: 330, width: 280, height: 300, boxSizing: 'border-box', borderRadius: 34, background: '#fff', border: `8px solid ${BO}`, textAlign: 'center', transform: `scale(${pop(f, day)})`, boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>
          <div style={{ background: BO, color: '#fff', fontSize: 56, fontWeight: 900, borderRadius: '22px 22px 0 0', lineHeight: '78px' }}>DAY</div>
          <div style={{ fontSize: 150, fontWeight: 900, lineHeight: '200px' }}>?</div>
        </div>
      )}
      <Label x={1620} y={650} center start={w(scene, 0, 'nobody')} size={64} weight={900} color={RED}>nobody?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const e = [w(scene, 1, 'every'), w(scene, 1, 'every', 1), w(scene, 2, 'every'), w(scene, 2, 'every', 1)];
  const names = [w(scene, 1, 'amy'), w(scene, 1, 'bo'), w(scene, 2, 'cy'), w(scene, 2, 'dee')];
  const zero = w(scene, 3, 'day');
  return (
    <>
      <QCard w={1800} hs={[...e, zero, w(scene, 4, 'days'), w(scene, 4, 'none')]} />
      <ChoiceRow y={400} pulses={['twenty', 'twenty-six', 'twenty-seven', 'thirty-four', 'forty'].map((t) => w(scene, 5, t))} />
      <Strip y={510} people={FRIENDS} pitch={150} row={64} nameAt={names} dotsAt={e} zeroAt={zero} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rule = w(scene, 1, 'not');
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow y={400} />
      <Strip y={510} people={FRIENDS} row={62} ring={[[0, w(scene, 0, 'everyone'), at(scene, 1), DEE]]} />
      <Chip x={1300} y={500} start={w(scene, 0, 'multiples')} color={AMY} soft>Amy: multiples of 2</Chip>
      <Chip x={1300} y={590} start={w(scene, 0, 'multiples', 1)} color={BO} soft>Bo: multiples of 3</Chip>
      {f >= rule && (
        <div style={{ position: 'absolute', left: 1300, top: 690, width: 560, boxSizing: 'border-box', background: '#fff', border: `6px solid ${OK}`, borderRadius: 24, padding: '6px 24px', textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, rule, 10) }}>
          not a multiple of<br />2, 3, 4 or 5
        </div>
      )}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1290} />
    <ChoiceRow y={450} />
    <Strip y={565} people={FRIENDS} />
    <Countdown scene={scene} seconds={5} x={1630} y={520} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const PX = 990; // right panel
const Sol1Start: SceneComponent = ({ scene }) => {
  const t = (i: number, tok: string, nth = 0, off = 0) => w(scene, i, tok, nth, off);
  return (
    <>
      <Chart start={0} cross={[{ days: EVEN, at: t(1, 'even'), color: AMY }]} rings={[{ days: mult(4), at: t(2, 'multiple'), end: t(2, 'changes'), color: CY }]} />
      <Label x={PX} y={150} start={t(0, 'one')} size={60} weight={900}>100 days</Label>
      <Label x={PX} y={230} start={t(0, 'cross')} color={C.muted}>cross out one friend at a time</Label>
      <Chip x={PX} y={340} start={t(1, 'amy')} color={AMY} size={52}>Amy: even days</Chip>
      <EqSplit x={PX} y={440} size={62} parts={[[T`100`, t(1, 'that\'s')], [T`{}- 50`, t(1, 'fifty')], [T`{}= 50`, t(1, 'fifty', 1)], [<span key="o">odd days left</span>, t(1, 'odd')]]} />
      <Chip x={PX} y={580} start={t(2, 'cy')} color={CY} size={52}>Cy: multiples of 4</Chip>
      <Label x={PX} y={680} start={t(2, 'even')} size={52}>all even, already crossed out</Label>
      <Chip x={PX} y={760} start={t(2, 'nothing')} color={CY} soft size={52}>Cy: 0 new</Chip>
    </>
  );
};

const Sol1Rest: SceneComponent = ({ scene }) => {
  const t = (i: number, tok: string, nth = 0, off = 0) => w(scene, i, tok, nth, off);
  const L4 = at(scene, 3), L6 = t(5, 'minus', 0, -8);
  const boNew = t(2, 'new'), gone = at(scene, 2), deeOut = t(4, 'crosses'), win = t(6, 'twenty-six');
  const three = [t(4, 'fifteen'), t(4, 'forty-five'), t(4, 'seventy-five')];
  return (
    <>
      <Confetti x={1420} y={330} start={win} seed={4} />
      <Chart
        cross={[{ days: EVEN, at: -60, color: AMY }, { days: BO_NEW, at: boNew, color: BO }, { days: DEE_NEW, at: deeOut, color: DEE }]}
        rings={[
          { days: mult(6), at: t(1, 'multiples'), end: gone, color: BO },
          { days: mult(3).filter((d) => d % 2 === 0), at: t(0, 'bo', 1), end: t(1, 'multiples'), color: BO },
          { days: BO_NEW, at: t(0, 'bo', 1), end: t(1, 'multiples'), color: BO }, // off while the multiples of 6 are counted
          { days: BO_NEW, at: t(2, 'minus'), end: boNew + 18, color: BO },
          ...[15, 45, 75].map((d, k) => ({ days: [d], at: three[k], end: deeOut, color: BO })),
          ...[15, 45, 75].map((d, k) => ({ days: [d], at: t(3, 'odd'), end: three[k], color: DEE })),
          { days: DEE_NEW, at: t(3, 'odd'), end: deeOut + 18, color: DEE },
        ]}
        glowAt={win}
      />
      <Cut from={0} to={L4}>
        <Chip x={PX} y={140} start={t(0, 'bo')} color={BO} size={52}>Bo: multiples of 3</Chip>
        <EqSplit x={PX} y={240} parts={[[T`100 \div{}`, t(0, 'one')], [T`3 = {}`, t(0, 'three')], [T`33`, t(0, 'thirty-three')], [<span key="r">remainder 1</span>, t(0, 'one', 1)]]} />
        <Label x={PX} y={325} start={t(0, 'thirty-three', 1)} color={BO} size={52} weight={900}>Bo: 33 days</Label>
        <EqSplit x={PX} y={430} parts={[[T`6 \times{}`, t(1, 'six', 1)], [T`16`, t(1, 'sixteen')], [T`{}= 96`, t(1, 'ninety-six')]]} />
        <Label x={PX} y={515} start={t(1, 'sixteen', 1)} color={BO} size={52}>16 already gone</Label>
        <EqSplit x={PX} y={620} parts={[[T`33`, t(2, 'thirty-three')], [T`{}- 16`, t(2, 'minus')], [T`{}= 17`, t(2, 'seventeen')], [<span key="n" style={{ color: BO }}>new days</span>, boNew]]} />
        <EqSplit x={PX} y={720} size={72} parts={[[T`50`, t(2, 'fifty')], [T`{}- 17`, t(2, 'minus', 1)], [T`{}= 33`, t(2, 'thirty-three', 1)], [<span key="l">days left</span>, t(2, 'thirty-three', 1)]]} />
      </Cut>
      <Cut from={L4} to={L6}>
        <Label x={PX} y={150} start={L4 - 20} size={60} weight={900}>33 days left</Label>
        <Chip x={PX} y={270} start={t(3, 'multiples')} color={DEET} size={52}>Dee: multiples of 5</Chip>
        <Label x={PX} y={380} start={t(3, 'five', 1)} size={56} weight={900}>5, 15, …, 95</Label>
        <Label x={PX + 400} y={380} start={t(3, 'ten')} size={56} weight={900} color={DEET}>10 odd days</Label>
        <Chip x={PX} y={500} start={t(4, 'bo\'s')} color={BO} soft size={52}>15, 45, 75: Bo's too</Chip>
        <EqSplit x={PX} y={620} size={72} parts={[[T`10`, t(4, 'so')], [T`{}- 3`, t(4, 'dee')], [T`{}= 7`, t(4, 'seven')], [<span key="n" style={{ color: DEET }}>new days</span>, t(4, 'seven')]]} />
      </Cut>
      <Cut from={L6} to={INF}>
        <EqSplit x={PX + 420} y={250} center size={96} parts={[[T`33`, L6 - 20], [T`{}- 7`, t(5, 'minus')], [T`{}=`, t(5, 'leaves')], [<AnsBox key="b" fill={win} value="26" size={100} />, t(5, 'leaves')]]} />
        <Label x={PX + 420} y={400} center start={t(6, 'days')} size={60} weight={900} color={OK}>empty days</Label>
        <ChoiceRow x={PX} y={560} gap={10} start={L6 - 20} greenAt={t(6, 'b')} />
      </Cut>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2 ----------
const DAY = 17.6; // px per day on the 100-day bar
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, tok: string, nth = 0, off = 0) => w(scene, i, tok, nth, off);
  const L6 = at(scene, 5), use = t(7, 'when', 1);
  const first = ([[1, 'one'], [7, 'seven'], [11, 'eleven'], [13, 'thirteen'], [17, 'seventeen'], [19, 'nineteen'], [23, 'twenty-three'], [29, 'twenty-nine']] as [number, string][]).map(([d, tok]) => [d, t(2, tok)]);
  const bars: [number, string, number][] = [[0, '1–30', t(3, 'eight')], [30, '31–60', t(4, 'three')], [60, '61–90', t(4, 'three', 0, 8)], [90, '', INF]];
  const cell = (d: number, x: number, y: number, on: number, start: number) => {
    const g = ease(f, on, 8);
    return (
      <div key={d} style={{ position: 'absolute', left: x, top: y, width: 126, height: 76, boxSizing: 'border-box', borderRadius: 16, background: g > 0.5 ? OK : '#fff', color: g > 0.5 ? '#fff' : C.ink, border: `4px solid ${g > 0.5 ? OK : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, start, 8) }}>{d}</div>
    );
  };
  return (
    <>
      {FRIENDS.map((p, k) => <Chip key={k} x={60 + k * 210} y={135} start={-30} dimFrom={k === 2 ? t(0, 'leave') : INF} color={k === 3 ? DEET : p.color}>{p.name}</Chip>)}
      <EqSplit x={960} y={137} parts={[[T`2,`, t(0, 'two')], [T`3,`, t(0, 'three')], [T`5`, t(0, 'five')], [<span key="g">all go into 30</span>, t(0, 'go')]]} />
      <Cut from={0} to={at(scene, 2)}>
        <Strip y={500} people={FRIENDS} pitch={150} row={62} dim={[INF, INF, t(0, 'leave')]} />
      </Cut>
      {/* the 100 days as three blocks of 30 and the last 10 */}
      {bars.map(([d, txt, eight], k) => {
        const s = t(1, 'pattern') + k * 8;
        if (f < s) return null;
        const last = k === 3;
        return (
          <div key={d}>
            <div style={{ position: 'absolute', left: 60 + d * DAY, top: 245, width: (last ? 10 : 30) * DAY - 8, height: 130, boxSizing: 'border-box', borderRadius: 20, background: last ? '#fff3dc' : '#ece8ff', border: `5px solid ${last ? DEE : BO}`, textAlign: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, s, 8) }}>
              <div style={{ lineHeight: '62px', whiteSpace: 'nowrap' }}>{last ? 'last' : `days ${txt}`}</div>
              <div style={{ lineHeight: '54px', color: last ? C.ink : OK, opacity: last ? 1 : ease(f, eight, 8) }}>{last ? '10' : '8 empty'}</div>
            </div>
          </div>
        );
      })}
      <Chip x={60} y={395} start={t(1, 'every')} color={BO} soft>repeats every 30 days</Chip>
      <Label x={60 + 90 * DAY - 4} y={395} center start={t(4, 'ninety')} color={BO} weight={900}>day 90</Label>
      <Cut from={at(scene, 2)} to={L6}>
        <Label x={60} y={505} start={at(scene, 2) - 20} weight={900}>Empty days in the first 30 (not a multiple of 2, 3 or 5):</Label>
        {first.map(([d, s], k) => (f < s ? null : (
          <div key={d} style={{ position: 'absolute', left: 60 + k * 170, top: 590, width: 150, height: 110, borderRadius: 20, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${pop(f, s)})` }}>{d}</div>
        )))}
      </Cut>
      <Cut from={L6} to={use}>
        <Label x={60} y={518} start={L6 - 20} weight={900}>days 1–10</Label>
        <Label x={60} y={618} start={L6 - 20} weight={900}>last 10 days</Label>
        {range(10).map((i) => cell(i + 1, 400 + i * 138, 510, i === 0 ? t(5, 'one', 1) : i === 6 ? t(5, 'seven') : INF, L6 - 20))}
        {range(10).map((i) => cell(i + 91, 400 + i * 138, 610, i === 0 ? t(5, 'ninety-one') : i === 6 ? t(5, 'ninety-seven') : INF, t(5, 'copy')))}
      </Cut>
      <Chip x={60} y={745} start={t(3, 'eight')} color={OK} soft size={52}>8 per block</Chip>
      <EqSplit x={560} y={745} size={72} parts={[[T`3 \times{}`, t(4, 'three', 1)], [T`8`, t(4, 'eight')], [T`{}= 24`, t(4, 'twenty-four')]]} />
      <EqSplit x={1180} y={745} size={72} lastColor={OK} parts={[[T`24`, t(6, 'twenty-four')], [T`{}+ 2`, t(6, 'plus')], [T`{}= 26`, t(6, 'twenty-six')]]} />
      <Chime start={lineEnd(scene, 6)} />
      <Label x={960} y={500} center start={use} size={56} color={C.muted} weight={900}>When to use it</Label>
      <Chip x={960} y={590} center start={use} color={BO} size={60}>lots of days, short block</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, tok: string, nth = 0, off = 0) => w(scene, i, tok, nth, off);
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = t(4, 'forty');
  const X = 100;
  return (
    <>
      <ChoiceRow x={505} y={150} gap={40} traps={[
        { i: 0, from: 0, to: L2, strike: t(0, 'we') },
        { i: 2, from: L2, to: L4, strike: t(2, 'but') },
        { i: 3, from: L4, to: L5, strike: t(3, 'too') },
        { i: 4, from: L5, to: INF, strike: t(4, 'forgot') },
      ]} />
      <Cut from={0} to={L2}>
        <Chip x={X} y={290} start={-20} color={DEET} size={56}>Dee's days only</Chip>
        <Strip x={X} y={400} people={[FRIENDS[3]]} pitch={140} dotsAt={[t(0, 'every')]} />
        <EqSplit x={X} y={560} size={72} parts={[[T`100 \div 5 = 20`, t(0, 'counts')]]} />
        <Label x={X} y={700} start={t(0, 'we')} size={60} weight={900}>We want: <span style={{ color: OK }}>nobody goes</span></Label>
      </Cut>
      <Cut from={L2} to={L4}>
        <Chip x={X} y={290} start={L2 - 20} color={RED} soft size={56}>fractions of 100</Chip>
        <EqSplit x={X} y={410} size={72} parts={[[T`100`, t(1, 'took')], [T`{}\times \dfrac{1}{2}`, t(1, 'half')], [T`{}\times \dfrac{2}{3}`, t(1, 'two')], [T`{}\times \dfrac{4}{5}`, t(1, 'four')], [T`{}= 26\dfrac{2}{3}`, t(2, 'twenty-six')]]} />
        <Chip x={1240} y={440} start={t(2, 'rounded')} color={RED} soft size={56}>rounded up: 27</Chip>
        <Label x={X} y={620} start={t(2, 'one')} size={56} weight={900}>100 days = 3 blocks of 30, and 10 more days</Label>
      </Cut>
      <Cut from={L4} to={L5}>
        <Chip x={X} y={290} start={L4 - 20} color={RED} soft size={56}>too many</Chip>
        <Chip x={X} y={430} start={t(3, 'amy')} color={AMY} size={56}>Amy</Chip>
        <Chip x={X + 230} y={430} start={t(3, 'bo')} color={BO} size={56}>Bo</Chip>
        <Label x={X + 420} y={436} start={t(3, 'leave')} size={60} weight={900}>leave only</Label>
        <Label x={X + 770} y={436} start={t(3, 'thirty-three')} size={60} weight={900} color={OK}>33 days</Label>
        <EqSplit x={X} y={600} size={96} parts={[[T`34`, t(3, 'thirty-four')], [T`{}> 33`, t(3, 'thirty-three')]]} />
      </Cut>
      <Cut from={L5} to={INF}>
        <Chip x={X} y={290} start={L5 - 20} color={AMY} size={56}>Amy</Chip>
        <Chip x={X + 230} y={290} start={L5 - 20} color={CY} size={56}>Cy</Chip>
        <Chip x={X + 410} y={290} start={L5 - 20} color={DEET} size={56}>Dee</Chip>
        <Chip x={X + 680} y={290} start={t(4, 'forgot')} color={RED} soft size={56}>Bo: forgotten</Chip>
        <EqSplit x={X} y={460} size={96} parts={[[T`50`, t(4, 'fifty')], [T`{}- 10`, t(4, 'ten')], [T`{}= 40`, t(4, 'days', 1)]]} />
        <Label x={X} y={620} start={t(4, 'odd')} size={56}>50 odd days</Label>
        <Label x={X + 380} y={620} start={t(4, 'dee\'s')} size={56} color={DEET}>minus Dee's 10 odd days</Label>
      </Cut>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; hs?: number[] }> = ({ w: ww, hs = [] }) => (
  <div style={card(ww)}>
    Kim waters a garden <Hl on={hs[0]} color={`${AMY}4d`}>every 3 days</Hl>, Leo <Hl on={hs[1]} color={`${BO}42`}>every 5 days</Hl>, and Max <Hl on={hs[2]} color={`${DEE}66`}>every 6 days</Hl>. All three watered it on <Hl on={hs[3]} color="#ffe08a">day 0</Hl>. On how many of <Hl on={hs[4]} color="#ffe08a">days 1 through 90</Hl> does <Hl on={hs[5]} color="#ffe08a">nobody</Hl> water it?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const t = (i: number, tok: string, nth = 0) => w(scene, i, tok, nth);
  const e = [t(0, 'every'), t(0, 'every', 1), t(0, 'every', 2)];
  return (
    <>
      <VCard w={1800} hs={[...e, t(1, 'day'), t(1, 'days'), t(1, 'nobody')]} />
      <Strip y={490} people={GARDEN} pitch={126} row={66} nameAt={[t(0, 'kim'), t(0, 'leo'), t(0, 'max')]} dotsAt={e} zeroAt={t(1, 'day')} />
      <Can x={1620} y={530} w={250} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1290} />
    <Strip y={530} people={GARDEN} row={62} />
    <Countdown scene={scene} seconds={5} x={1630} y={520} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, tok: string, nth = 0, off = 0) => w(scene, i, tok, nth, off);
  const win = t(4, 'forty-eight');
  return (
    <>
      <Confetti x={1420} y={400} start={win} seed={7} />
      <Strip y={150} people={GARDEN} row={62} dim={[INF, INF, t(0, 'leave')]} ring={[[6, t(0, 'six'), at(scene, 1), RED]]} />
      <Chip x={1330} y={170} start={t(0, 'multiple')} color={DEET} soft>6: multiple of 3</Chip>
      <Chip x={1330} y={280} start={t(0, 'leave')} color={DEET}>leave Max out</Chip>
      <EqSplit x={100} y={450} parts={[[T`90 \div{}`, t(1, 'ninety')], [T`3 = {}`, t(1, 'three')], [T`30`, t(1, 'thirty')]]} />
      <Label x={540} y={460} start={t(1, 'kim')} color={AMY} size={52} weight={900}>Kim</Label>
      <EqSplit x={100} y={540} parts={[[T`90 \div{}`, t(1, 'ninety', 1)], [T`5 = {}`, t(1, 'five')], [T`18`, t(1, 'eighteen')]]} />
      <Label x={540} y={550} start={t(1, 'leo')} color={BO} size={52} weight={900}>Leo</Label>
      <Label x={100} y={650} start={t(2, 'fifteenth')} size={52} weight={900}>15, 30, 45, 60, 75, 90</Label>
      <Label x={100} y={735} start={t(2, 'six')} color={RED} size={52} weight={900}>6 days counted twice</Label>
      <EqSplit x={880} y={450} size={72} parts={[[T`30`, t(3, 'thirty')], [T`{}+ 18`, t(3, 'plus')], [T`{}- 6`, t(3, 'minus')], [T`{}= 42`, t(3, 'forty-two')], [<span key="w" style={{ color: CY }}>with water</span>, t(3, 'with')]]} />
      <EqSplit x={880} y={610} size={96} parts={[[T`90`, t(3, 'ninety')], [T`{}- 42`, t(3, 'minus', 1)], [T`{}=`, t(3, 'leaves')], [<AnsBox key="b" fill={win} value="48" size={100} />, t(3, 'leaves')]]} />
      <Label x={1180} y={755} center start={t(4, 'days')} color={OK} size={60} weight={900}>days with no water</Label>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = w(scene, 0, 'cross');
  return (
    <>
      <Chart cross={[{ days: EVEN, at: c, color: AMY }, { days: BO_NEW, at: c + 8, color: BO }, { days: DEE_NEW, at: c + 16, color: DEE }]} />
      <Label x={PX} y={170} start={w(scene, 0, 'start')} size={64} weight={900}>Start with every day</Label>
      <Label x={PX} y={270} start={c} size={64} weight={900} color={RED}>Cross out the rest</Label>
      <Chip x={PX} y={460} start={w(scene, 1, 'leave')} color={CY} size={52}>Hidden schedule: leave it out</Chip>
      <Chip x={PX} y={580} start={w(scene, 1, 'shared')} color={BO} size={52}>Shared day: cross out once</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': Sol1Start,
  'sol1-rest': Sol1Rest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: days 0-6 with the friends' dots under an empty gym door. No empty day marked, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Nobody', <span key="u" style={{ color: RED }}>Came?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Door x={185} y={0} h={320} />
      <Strip x={3} y={350} people={FRIENDS} pitch={91} row={52} last={6} names={false} />
    </div>
  </ThumbFrame>
);
