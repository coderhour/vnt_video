import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-june-first-weekends';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const ORG = '#e07b00';
const MET = '#737c90';
const LINE = '#cfd4e2';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// ---------- the calendar (verify.py checks the same rule against the real one) ----------
const leap = (y: number) => y % 4 === 0;
const step = (y: number) => (leap(y) ? 2 : 1);
/** Weekday (0 = Mon) in each year, from `first`: +1 a year, +2 in a leap year (`naive`: always +1). */
const walk = (first: number, n: number, naive = false) => {
  let d = first;
  return range(n).map((i) => (d = i === 0 ? first : (d + (naive ? 1 : step(2027 + i))) % 7));
};
const JUNE = walk(1, 14);
const JULY = walk(6, 10);
const NAIVE = walk(1, 14, true);
const MOVES = range(14).map((i) => range(i).reduce((s, k) => s + step(2028 + k), 0));
const idx = (y: number) => y - 2027;

// ---------- cues ----------
/** Scene-relative frame of a spoken phrase in line i (words.json); `skip` = that word of the phrase. Throws if not found. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.split(/[ -]/);
  const k = ws.findIndex((_, j) => toks.every((t, m) => ws[j + m]?.[0] === t));
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return s.lines[i].from + ws[k + skip][1];
};
const L = (s: Scene, i: number) => {
  if (!s.lines[i]) throw new Error(`no line ${i} in ${s.id}`);
  return s.lines[i].from;
};

/** 0 -> 1 -> 0 over 20 frames from `s`. */
const wave = (f: number, s: number, dur = 20) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / dur)));

// ---------- building blocks ----------
const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start = -20, end = INF, size = 50, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 7) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 8) * (1 - ease(f, end, 7)) }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start?: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start = -30, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 7) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end, 7)), whiteSpace: 'nowrap', lineHeight: 1.3,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** KaTeX parts on one baseline, each fading in when it is spoken. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string }> = ({ x, y, parts, size = 72, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', lineHeight: 1.2 }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={color} /></span>)}
    </div>
  );
};

/** Children between two frames, as straight cuts. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -20, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const PAGE = { w: 330, h: 390 };
/** Calendar page: month + year, the date, and a weekday slot. */
const Page: React.FC<{ month: string; date: number; year?: number; wd: string; scale?: number }> = ({ month, date, year, wd, scale = 1 }) => (
  <div style={{ width: PAGE.w, height: PAGE.h, transform: `scale(${scale})`, transformOrigin: '0 0', background: '#fff', borderRadius: 28, boxShadow: '0 8px 26px rgba(30,40,80,0.16)', overflow: 'hidden', fontWeight: 900, textAlign: 'center' }}>
    <div style={{ background: RED, color: '#fff', fontSize: 56, lineHeight: '84px' }}>{month} {year}</div>
    <div style={{ fontSize: 170, lineHeight: '186px' }}>{date}</div>
    <div style={{ margin: '0 24px', background: wd === '?' ? '#f1f2f6' : '#eef7f3', border: `4px solid ${wd === '?' ? LINE : GRN}`, borderRadius: 18, fontSize: 62, lineHeight: '84px', color: wd === '?' ? RED : C.ink }}>{wd}</div>
  </div>
);
const At: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => <div style={{ position: 'absolute', left: x, top: y }}>{children}</div>;

type Tone = 'blank' | 'plain' | 'weekend' | 'bad' | 'dim';
/** Year tiles, `per` in a row. `tone(i)` / `text(i)` decide each tile; `badge(i)` = an orange "+2" on top of it. */
const Years: React.FC<{ x: number; y: number; n: number; per: number; w: number; h: number; gap?: number; rowGap?: number; text: (i: number) => string; tone: (i: number) => Tone; badge?: (i: number) => boolean; bump?: (i: number) => number }> = ({
  x, y, n, per, w, h, gap = 10, rowGap = 20, text, tone, badge, bump = () => 0,
}) => (
  <>
    {range(n).map((i) => {
      const t = tone(i);
      const solid = t === 'weekend' ? VIO : t === 'bad' ? RED : undefined;
      return (
        <div key={i} style={{ position: 'absolute', left: x + (i % per) * (w + gap), top: y + Math.floor(i / per) * (h + rowGap), width: w, height: h, boxSizing: 'border-box', borderRadius: 20, textAlign: 'center', fontWeight: 900,
          background: solid ?? '#fff', color: solid ? '#fff' : C.ink, border: `5px solid ${solid ?? (badge?.(i) ? ORG : LINE)}`, transform: `translateY(${-12 * bump(i)}px) scale(${1 + 0.06 * bump(i)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <div style={{ fontSize: 48, lineHeight: `${h * 0.42}px`, color: solid ? '#fff' : MET }}>{2027 + i}</div>
          <div style={{ fontSize: 54, lineHeight: `${h * 0.45}px`, opacity: t === 'dim' ? 0.45 : 1 }}>{text(i)}</div>
          {badge?.(i) && <div style={{ position: 'absolute', left: '50%', top: -58, transform: 'translateX(-50%)', color: ORG, fontSize: 48, lineHeight: '52px' }}>+2</div>}
        </div>
      );
    })}
  </>
);

type Hop = { land: number; to: number; by: number; dur?: number; mid?: string }; // by = 0: put the token back
/** The week as a ring (clockwise, Mon on top). The token lands on `to` at frame `land`; a +2 hop flies over a day. */
const Ring: React.FC<{ cx: number; cy: number; from: number; mid?: string; hops: Hop[] }> = ({ cx, cy, from, mid = '', hops }) => {
  const f = useCurrentFrame();
  const R = 215;
  const pos = (i: number, r = R) => { const a = (i * 2 * Math.PI) / 7; return [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const; };
  const k = hops.filter((h) => f >= h.land - (h.dur ?? 14)).length - 1;
  const h = k >= 0 ? hops[k] : null;
  const t0 = h ? h.land - (h.dur ?? 14) : 0;
  const p = h ? ease(f, t0, h.dur ?? 14) : 1;
  const start = h ? h.to - h.by : from; // may be negative: the angle still goes clockwise
  const cur = start + (h ? h.by * p : 0);
  const lift = h && h.by ? Math.sin(Math.PI * p) * (h.by === 2 ? 75 : 40) : 0;
  const [tx, ty] = pos(cur, R + lift);
  const col = h?.by === 2 ? ORG : GRN;
  const trail = h && h.by ? range(25).map((q) => { const u = (q / 24) * p; return pos(start + h.by * u, R + Math.sin(Math.PI * u) * (h.by === 2 ? 75 : 40)).join(','); }).join(' ') : '';
  const label = h?.mid ?? mid;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {trail && <polyline points={trail} fill="none" stroke={col} strokeWidth={9} strokeDasharray="4 18" strokeLinecap="round" />}
      </svg>
      {DAYS.map((d, i) => {
        const [x, y] = pos(i);
        const we = i >= 5;
        return <div key={d} style={{ position: 'absolute', left: x - 66, top: y - 62, width: 132, height: 124, borderRadius: 34, boxSizing: 'border-box', textAlign: 'center', lineHeight: '112px', fontSize: 50, fontWeight: 900, background: we ? VIO : '#fff', color: we ? '#fff' : C.ink, border: `6px solid ${we ? VIO : LINE}` }}>{d}</div>;
      })}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={tx - 76} y={ty - 72} width={152} height={144} rx={42} fill="none" stroke={col} strokeWidth={11} opacity={h && h.by === 0 ? p : 1} />
      </svg>
      <div style={{ position: 'absolute', left: cx - 130, top: cy - 74, width: 260, textAlign: 'center', fontWeight: 900, lineHeight: 1.15 }}>
        <div style={{ fontSize: 60, height: 70 }}>{label}</div>
        <div style={{ fontSize: 76, height: 86, color: col }}>{h && h.by ? `+${h.by}` : ''}</div>
      </div>
    </>
  );
};

const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const QCard: React.FC<{ w: number; sz: number; children: React.ReactNode }> = ({ w, sz, children }) => (
  <div style={{ position: 'absolute', left: 60, top: 130, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38 }}>{children}</div>
);
const Prompt: React.FC<{ a?: number; b?: number }> = ({ a = INF, b = INF }) => (
  <>June 1, 2027 is a Tuesday. In how many of the <Hi on={a}>years 2027 through 2040</Hi> is June 1 on a <Hi on={b}>Saturday or Sunday</Hi>?</>
);

const CH = [2, 3, 4, 5, 6];
const ChoiceRow: React.FC<{ x: number; y: number; gap?: number; pulses?: number[]; green?: number; red?: number }> = ({ x, y, gap = 36, pulses = [], green = INF, red = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : wave(f, pulses[i], 26);
        const bg = i === 1 && f >= green ? OK : i === red ? RED : undefined;
        return (
          <div key={i} style={{ width: 170, boxSizing: 'border-box', textAlign: 'center', background: bg ?? C.card, color: bg ? '#fff' : C.ink, border: `4px solid ${bg ?? (p > 0.05 ? VIO : 'transparent')}`, borderRadius: 18, fontSize: 54, lineHeight: '74px', fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: bg ? '#fff' : VIO, marginRight: 22 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const full = (d: number[]) => (i: number) => DAYS[d[i]];
const only27 = (d: number[]) => (i: number) => (i === 0 ? DAYS[d[0]] : '');

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const how = wf(scene, 0, 'how');
  return (
    <>
      {[3, 2, 1].map((i) => {
        const p = ease(f, how + (i - 1) * 7, 18);
        return p > 0 && <At key={i} x={130 + i * 440 * p} y={190}><Page month="June" date={1} year={2027 + i} wd="?" /></At>;
      })}
      <At x={795 - 665 * ease(f, how - 22, 20)} y={190}><Page month="June" date={1} year={2027} wd="Tuesday" /></At>
      <Chip x={820} y={660} start={wf(scene, 0, 'start')} color={VIO} size={68} center>Sat</Chip>
      <Chip x={1080} y={660} start={wf(scene, 0, 'start')} color={VIO} size={68} center>Sun</Chip>
    </>
  );
};

const FIG = { x: 440, y: 500, n: 14, per: 7, w: 150, h: 150, gap: 8, rowGap: 14 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const yrs = wf(scene, 2, 'years');
  return (
    <>
      <QCard w={1800} sz={54}><Prompt a={yrs} b={wf(scene, 3, 'saturday')} /></QCard>
      <ChoiceRow x={60} y={334} pulses={['two', 'three', 'four', 'five', 'six'].map((w) => wf(scene, 4, w))} />
      <At x={60} y={446}><Page month="June" date={1} year={2027} wd="Tuesday" scale={0.95} /></At>
      <Years {...FIG} text={only27(JUNE)} tone={() => 'plain'} bump={(i) => wave(f, yrs + i * 4)} />
      <Chip x={1730} y={526} start={wf(scene, 3, 'saturday')} color={VIO} size={64} center>Sat</Chip>
      <Chip x={1730} y={688} start={wf(scene, 3, 'sunday')} color={VIO} size={64} center>Sun</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'two thousand twenty-seven'), b = wf(scene, 0, 'two thousand forty'), n = wf(scene, 0, 'fourteen');
  const q = wf(scene, 1, 'change');
  const x0 = FIG.x + FIG.w / 2, x1 = x0 + FIG.w + FIG.gap;
  return (
    <>
      <QCard w={1800} sz={54}><Prompt a={-99} b={-99} /></QCard>
      <ChoiceRow x={60} y={334} />
      <At x={60} y={446}><Page month="June" date={1} year={2027} wd="Tuesday" scale={0.95} /></At>
      <Years {...FIG} text={(i) => (i === 0 ? 'Tue' : i === 1 && f >= q ? '?' : '')} tone={() => 'plain'} bump={(i) => (i === 0 ? wave(f, a, 40) : i === 13 ? wave(f, b, 40) : 0)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M ${x0} 494 Q ${(x0 + x1) / 2} 420 ${x1 - 6} 486`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - ease(f, q, 16))} opacity={f >= q ? 1 : 0} />
        <path d={`M ${x1 - 34} 480 L ${x1 - 4} 490 L ${x1 + 2} 458`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, q + 12, 6)} />
      </svg>
      <Chip x={1730} y={526} end={n} color={VIO} size={64} center>Sat</Chip>
      <Chip x={1730} y={688} end={n} color={VIO} size={64} center>Sun</Chip>
      <Chip x={1720} y={607} start={n} color={GRN} size={56} center>14 years</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1270} sz={52}><Prompt /></QCard>
    <ChoiceRow x={60} y={392} gap={30} />
    <At x={60} y={496}><Page month="June" date={1} year={2027} wd="Tuesday" scale={0.82} /></At>
    <Years x={360} y={502} n={14} per={7} w={132} h={148} gap={7} rowGap={14} text={only27(JUNE)} tone={() => 'plain'} />
    <Countdown scene={scene} seconds={5} x={1625} y={560} tick={TICK} />
  </>
);

const RX = 1520, RY = 470;
const Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = L(scene, 4);
  const feb = wf(scene, 2, 'february'), extra2 = wf(scene, 2, 'two extra'), mv2 = wf(scene, 2, 'move two', 1);
  const ly = [2028, 2032, 2036, 2040].map((y, i) => [y, wf(scene, 3, ['two thousand twenty-eight', 'two thousand thirty-two', 'two thousand thirty-six', 'two thousand forty'][i])]);
  const x = [150, 711, 866, 1110]; // June 1 2027, New Year, Feb 29, June 1 2028 (to scale: 214 + 59 + 93 days)
  return (
    <>
      <Win to={L4}>
        <Label x={60} y={150} color={MET} size={52}>A normal year</Label>
        <Eq x={60} y={218} parts={[[T`365`, wf(scene, 0, 'three')], [T`= 52 \times 7`, wf(scene, 0, 'fifty-two')], [T`+\,\textcolor{#0cc281}{1}`, wf(scene, 0, 'one')]]} />
        <Chip x={740} y={214} start={wf(scene, 1, 'moves one', 1)} color={GRN}>1 day ahead</Chip>
        <Label x={60} y={370} start={feb} size={52} color={ORG} weight={900}>With a February 29</Label>
        <Eq x={60} y={438} parts={[[T`366 = 52 \times 7`, extra2], [T`+\,\textcolor{#e07b00}{2}`, extra2]]} />
        <Chip x={740} y={434} start={mv2} color={ORG}>2 days ahead</Chip>
      </Win>
      <Win from={L4}>
        <Label x={60} y={160} size={56} weight={900}>From June 1 to June 1</Label>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={x[0]} x2={x[3]} y1={400} y2={400} stroke={LINE} strokeWidth={14} strokeLinecap="round" />
          <line x1={x[1]} x2={x[1]} y1={366} y2={434} stroke={MET} strokeWidth={7} />
          {[x[0], x[3]].map((v) => <circle key={v} cx={v} cy={400} r={22} fill={GRN} />)}
          <circle cx={x[2]} cy={400} r={24 + 8 * Math.sin(Math.PI * ease(f, wf(scene, 4, 'february'), 30))} fill={ORG} />
        </svg>
        <Label x={x[0]} y={440} center>June 1</Label><Label x={x[0]} y={496} center color={MET}>2027</Label>
        <Label x={x[1] - 14} y={440} center color={MET}>Jan 1</Label>
        <Label x={x[2]} y={300} center color={ORG} weight={900}>Feb 29</Label>
        <Label x={x[3]} y={440} center>June 1</Label><Label x={x[3]} y={496} center color={ORG} weight={900}>2028</Label>
      </Win>
      <Label x={60} y={606} start={wf(scene, 3, 'leap')} size={52} color={ORG} weight={900}>Leap years</Label>
      {ly.map(([y, s], i) => <Chip key={y} x={60 + i * 265} y={690} start={s} color={ORG} size={60}>{y}</Chip>)}
      <Ring cx={RX} cy={RY} from={1} hops={[
        { land: wf(scene, 1, 'moves one', 1) + 14, to: 2, by: 1, dur: 20 },
        { land: L(scene, 2) + 10, to: 1, by: 0, dur: 10 },
        { land: mv2 + 22, to: 3, by: 2, dur: 26 },
        { land: L4 + 10, to: 1, by: 0, dur: 10 },
        { land: wf(scene, 4, 'move') + 24, to: 3, by: 2, dur: 30, mid: '2028' },
      ]} />
    </>
  );
};

/** Table + ring: each year's weekday lands when it is spoken. */
const Walk: React.FC<{ days: number[]; per: number; w: number; land: number[]; slow?: Record<number, number>; children?: React.ReactNode }> = ({ days, per, w, land, slow = {}, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Years x={50} y={214} n={days.length} per={per} w={w} h={176} rowGap={86} text={(i) => (f >= land[i] ? DAYS[days[i]] : '')} badge={(i) => leap(2027 + i)}
        tone={(i) => (f >= land[i] && days[i] >= 5 ? 'weekend' : 'plain')} bump={(i) => (i > 0 ? wave(f, land[i]) : 0)} />
      <Ring cx={RX} cy={RY} from={days[0]} mid="2027" hops={land.slice(1).map((t, k) => ({ land: t, to: days[k + 1], by: step(2028 + k), dur: slow[2028 + k] ?? 14, mid: String(2028 + k) }))} />
      {children}
    </>
  );
};

const List: SceneComponent = ({ scene }) => {
  const c = (i: number, p: string) => wf(scene, i, p);
  const land = [-20, c(0, 'thursday'), c(1, 'friday'), c(1, 'saturday'), c(1, 'sunday'), c(2, 'tuesday'), c(3, 'wednesday'), c(3, 'thursday'), c(3, 'friday'), c(4, 'sunday'), c(5, 'monday'), c(5, 'tuesday'), c(5, 'wednesday'), c(5, 'friday')];
  return (
    <Walk days={JUNE} per={7} w={150} land={land} slow={{ 2028: 22, 2032: 40, 2036: 38, 2040: 22 }}>
      <Label x={50} y={706} end={c(1, 'weekends')} size={54} color={MET}>June 1, year by year</Label>
      <Chip x={50} y={700} start={c(1, 'weekends')} end={c(2, 'right')} color={VIO} size={56}>2030 and 2031: weekends!</Chip>
      <Chip x={50} y={700} start={c(2, 'right')} end={c(4, 'right')} color={ORG} size={56}>2032: right over Monday</Chip>
      <Chip x={50} y={700} start={c(4, 'right')} end={c(4, 'another')} color={ORG} size={56}>2036: right over Saturday</Chip>
      <Chip x={50} y={700} start={c(4, 'another')} color={VIO} size={56}>2036: another weekend!</Chip>
    </Walk>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const at3: Record<number, number> = { 3: wf(scene, 0, 'two thousand thirty'), 4: wf(scene, 0, 'two thousand thirty-one'), 9: wf(scene, 0, 'two thousand thirty-six') };
  const three = wf(scene, 1, 'three');
  return (
    <>
      <Confetti x={960} y={740} start={three} seed={7} />
      <Years x={62} y={160} n={14} per={7} w={246} h={166} gap={12} rowGap={26} text={full(JUNE)} tone={(i) => (at3[i] !== undefined ? 'weekend' : f >= at3[3] ? 'dim' : 'plain')} bump={(i) => (at3[i] !== undefined ? 0.6 * ease(f, at3[i], 10) : 0)} />
      <ChoiceRow x={463} y={560} green={wf(scene, 1, 'b')} />
      <Chip x={960} y={690} start={three} color={OK} size={92} center>3 years</Chip>
      <Chime start={wf(scene, 1, 'b') + 16} />
    </>
  );
};

const NX = (k: number) => 110 + k * 89;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 480;
  const c = (i: number, p: string) => wf(scene, i, p);
  const target: Record<number, number> = { 4: c(1, 'four'), 5: c(1, 'five'), 11: c(2, 'eleven'), 12: c(2, 'twelve'), 18: c(2, 'eighteen'), 19: c(2, 'nineteen') };
  const weekEnd = c(2, 'eleven') - 14; // the seven day tiles (name -> number) make room for the +7 arcs
  const NAMES = ['zero', '', 'two', 'three', 'four', 'five', '', 'seven', 'eight', 'nine', 'ten', '', 'twelve', 'thirteen', 'fourteen', 'fifteen', '', 'seventeen'];
  const land = MOVES.map((m) => (m === 2 ? wf(scene, 3, 'zero two', 1) : wf(scene, m <= 10 ? 3 : 4, NAMES[m])));
  const glow: Record<number, number> = { 4: c(5, 'four'), 5: c(5, 'five'), 12: c(5, 'twelve') };
  const k = land.filter((t) => f >= t - 12).length - 1;
  const p = k > 0 ? ease(f, land[k] - 12, 12) : 1;
  const cur = k > 0 ? MOVES[k - 1] + (MOVES[k] - MOVES[k - 1]) * p : 0;
  const arc = (a: number, b: number, s: number) => (
    <path key={a} d={`M ${NX(a)} ${Y + 62} Q ${NX((a + b) / 2)} ${Y + 160} ${NX(b)} ${Y + 62}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray={760} strokeDashoffset={760 * (1 - ease(f, s, 18))} opacity={f >= s ? 1 : 0} />
  );
  return (
    <>
      <Label x={60} y={150} end={c(3, 'add')} size={56} weight={900}>Moves from Tuesday</Label>
      <Chip x={60} y={146} start={c(3, 'add')} color={GRN}>+1 each year</Chip>
      <Chip x={510} y={146} start={wf(scene, 3, 'and two', 1)} color={ORG}>+2 in a leap year</Chip>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={NX(0)} x2={NX(19)} y1={Y} y2={Y} stroke={LINE} strokeWidth={10} />
        {arc(4, 11, c(2, 'eleven') - 14)}{arc(11, 18, c(2, 'eighteen') - 14)}
      </svg>
      {range(20).map((m) => {
        const t = target[m] !== undefined && f >= target[m];
        const i = MOVES.indexOf(m);
        const hit = i >= 0 && f >= land[i];
        const g = glow[m] ? wave(f, glow[m], 26) : 0;
        return (
          <div key={m} style={{ position: 'absolute', left: NX(m) - 40, top: Y - 40, width: 80, height: 80, boxSizing: 'border-box', borderRadius: '50%', textAlign: 'center', lineHeight: '66px', fontSize: 48, fontWeight: 900, transform: `scale(${1 + 0.25 * g})`,
            background: hit ? (t ? VIO : GRN) : '#fff', color: hit ? '#fff' : t ? VIO : MET, border: `7px solid ${t ? VIO : hit ? GRN : LINE}` }}>{m}</div>
        );
      })}
      {f < weekEnd + 7 && range(7).map((m) => {
        const s = target[m] ?? c(0, 'count') + m * 5;
        const on = target[m] !== undefined && f >= s;
        return (
          <div key={m} style={{ position: 'absolute', left: 200 + m * 220, top: 640, width: 200, height: 170, boxSizing: 'border-box', borderRadius: 24, textAlign: 'center', fontWeight: 900, opacity: 1 - ease(f, weekEnd, 7), background: on ? VIO : '#fff', color: on ? '#fff' : C.ink, border: `5px solid ${on ? VIO : LINE}` }}>
            <div style={{ fontSize: 52, lineHeight: '74px', color: on ? '#fff' : MET }}>{DAYS[(1 + m) % 7]}</div>
            <div style={{ fontSize: 66, lineHeight: '78px', opacity: ease(f, s, 8) }}>{m}</div>
          </div>
        );
      })}
      <Label x={NX(4) - 8} y={Y - 108} start={c(1, 'saturday')} color={VIO} weight={900} center size={48}>Sat</Label>
      <Label x={NX(5) + 8} y={Y - 108} start={c(1, 'sunday')} color={VIO} weight={900} center size={48}>Sun</Label>
      <Label x={NX(0)} y={Y - 108} center weight={900} size={48}>Tue</Label>
      <Label x={NX(7.5)} y={Y + 116} start={c(2, 'eleven')} color={VIO} weight={900} center>+7</Label>
      <Label x={NX(14.5)} y={Y + 116} start={c(2, 'eighteen')} color={VIO} weight={900} center>+7</Label>
      {f >= land[0] && (
        <div style={{ position: 'absolute', left: NX(cur) - 90, top: Y - 190 - Math.sin(Math.PI * p) * 24, width: 180, textAlign: 'center', fontSize: 54, lineHeight: '72px', fontWeight: 900, color: '#fff', borderRadius: 20, background: k > 0 && leap(2027 + k) ? ORG : C.ink, opacity: ease(f, land[0], 8) }}>{2027 + k}</div>
      )}
      <Chip x={NX(17)} y={Y - 292} start={c(5, 'stop')} color={RED} soft center>stop at 17</Chip>
      <Chip x={60} y={690} start={c(5, 'three')} color={OK} size={72}>3 years again!</Chip>
      <Chip x={680} y={700} start={c(6, 'list')} color={VIO} soft size={52}>Long list? Count the moves.</Chip>
    </>
  );
};

const Panel: React.FC<{ y: number; start: number; color?: string; children: React.ReactNode }> = ({ y, start, color = RED, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 1290, top: y, width: 580, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '18px 28px', fontSize: 54, lineHeight: 1.25, fontWeight: 900, color, ...fadeUp(f, start, 8) }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string) => wf(scene, i, p);
  // each trap keeps its picture until the next choice is named, so late words stay up for 2 s; chip and picture switch together
  const cut = [0, L(scene, 2) + 26, L(scene, 3) + 20, L(scene, 4) + 36];
  const k = cut.filter((t) => f >= t).length - 1;
  const bad: Record<number, number> = { 4: c(1, 'two thousand thirty-one'), 5: c(1, 'thirty-two'), 11: c(1, 'thirty-eight'), 12: c(1, 'thirty-nine') };
  const fri: Record<number, number> = { 2: c(3, 'two thousand twenty-nine'), 8: c(3, 'thirty-five'), 13: c(3, 'forty') };
  const back = c(2, 'the weekend');
  const fill0 = c(0, 'moved');
  const all = c(4, 'all');
  const tone = (i: number): Tone => {
    if (k === 0) return f >= bad[i] ? 'bad' : 'plain';
    if (k === 2 && f >= fri[i]) return 'bad';
    return JUNE[i] >= 5 && (k !== 1 || i <= 4 || f >= back) ? 'weekend' : 'plain';
  };
  const text = (i: number) => (k === 0 ? (i === 0 || f >= fill0 + i * 4 ? DAYS[NAIVE[i]] : '') : k === 1 && i > 4 && f < back ? '' : DAYS[JUNE[i]]);
  return (
    <>
      <ChoiceRow x={60} y={146} red={[2, 0, 4, 3][k]} />
      <Years x={60} y={316} n={14} per={7} w={162} h={186} rowGap={74} text={text} tone={tone} badge={k === 0 ? undefined : (i) => leap(2027 + i)}
        bump={(i) => (k === 3 ? wave(f, all + i * 3) : 0)} />
      {k === 0 && <><Panel y={316} start={-20}>One day every year</Panel><Panel y={560} start={c(0, 'forgot')}>✗ forgot Feb 29</Panel></>}
      {k === 1 && <><Panel y={316} start={c(2, 'after')}>Stopped after 2031</Panel><Panel y={560} start={back} color={VIO}>2036 counts too!</Panel></>}
      {k === 2 && <><Panel y={316} start={cut[2] - 4}>Counted Fridays</Panel><Panel y={560} start={c(3, 'too')}>✗ not the weekend</Panel></>}
      {k === 3 && <><Panel y={316} start={cut[3] - 4}>Needs 2 more weekend years</Panel><Panel y={560} start={c(4, 'no')}>✗ no others fit</Panel></>}
    </>
  );
};

const VPrompt = 'July 4, 2027 is a Sunday. In how many of the years 2027 through 2036 is July 4 on a weekend?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const yrs = wf(scene, 1, 'years');
  return (
    <>
      <QCard w={1800} sz={54}>{VPrompt}</QCard>
      <At x={200} y={400}><Page month="July" date={4} year={2027} wd="Sunday" /></At>
      <Years x={680} y={416} n={10} per={5} w={190} h={170} gap={14} text={only27(JULY)} tone={() => 'plain'} bump={(i) => wave(f, yrs + i * 4)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1270} sz={52}>{VPrompt}</QCard>
    <At x={60} y={420}><Page month="July" date={4} year={2027} wd="Sunday" /></At>
    <Years x={440} y={430} n={10} per={5} w={166} h={170} text={only27(JULY)} tone={() => 'plain'} />
    <Countdown scene={scene} seconds={5} x={1625} y={560} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const c = (i: number, p: string) => wf(scene, i, p);
  const land = [c(0, 'sunday'), c(0, 'tuesday'), c(1, 'wednesday'), c(1, 'thursday'), c(1, 'friday'), c(1, 'sunday'), c(2, 'monday'), c(2, 'tuesday'), c(2, 'wednesday'), c(2, 'friday')];
  const two = c(3, 'two');
  return (
    <>
      <Confetti x={620} y={740} start={two} seed={5} />
      <Walk days={JULY} per={5} w={206} land={land} slow={{ 2028: 22, 2032: 36, 2036: 20 }}>
        <Label x={50} y={706} end={c(1, 'right')} size={54} color={MET}>July 4, year by year</Label>
        <Chip x={50} y={700} start={c(1, 'right')} end={two} color={ORG} size={56}>2032: right over Saturday</Chip>
        <Chip x={585} y={690} start={two} color={OK} size={92} center>2 years</Chip>
      </Walk>
      <Chime start={two + 22} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, p: string) => wf(scene, i, p);
  const L1 = L(scene, 1), one = c(0, 'one'), two = c(0, 'two');
  return (
    <>
      <Win to={L1}>
        <Label x={60} y={180} size={64} weight={900}>Same date, next year</Label>
        <Chip x={60} y={320} start={one} color={GRN} size={72}>+1 weekday</Chip>
        <Chip x={60} y={480} start={two} color={ORG} size={72}>+2 if February 29 is in between</Chip>
        <Ring cx={RX} cy={RY} from={1} hops={[{ land: one + 14, to: 2, by: 1 }, { land: two - 6, to: 1, by: 0, dur: 8 }, { land: two + 24, to: 3, by: 2, dur: 24 }]} />
      </Win>
      <Win from={L1}>
        <Years x={62} y={250} n={14} per={7} w={246} h={190} gap={12} rowGap={86} text={full(JUNE)} tone={(i) => (JUNE[i] >= 5 ? 'weekend' : 'plain')} badge={(i) => leap(2027 + i)} />
      </Win>
      <SignOff start={L(scene, 2) + 4} text="Happy party planning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-shift': Shift, 'sol1-list': List, 'sol1-answer': Answer, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="d" style={{ color: RED }}>Day?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
      <div style={{ width: PAGE.w * 1.35, height: PAGE.h * 1.35 }}><Page month="June" date={1} wd="?" scale={1.35} /></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        {['Sat', 'Sun'].map((d) => <div key={d} style={{ background: VIO, color: '#fff', borderRadius: 30, width: 160, textAlign: 'center', fontSize: 74, lineHeight: '140px', fontWeight: 900 }}>{d}</div>)}
      </div>
    </div>
  </ThumbFrame>
);
