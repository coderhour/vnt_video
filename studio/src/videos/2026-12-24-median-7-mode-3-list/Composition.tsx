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

export const SLUG = '2026-12-24-median-7-mode-3-list';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const MID = C.violet; // the middle seat
const MODE = '#f59e0b'; // copies of the mode
const MODE_TEXT = '#b45309'; // orange text on a light background
const FRONT = '#64748b'; // other front numbers
const BACK = '#334155'; // back numbers
const OK = C.green; // the largest / the answer
const RED = C.red;
const EMPTY = '#cfd5e2';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `phrase` in line i (whole words: "six" never matches "twenty-six"). */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(L(s, i) + s.lines[i].frames - 4, L(s, i) + ws[ws.length - 1][1] + 14);
};

// ---------- seats ----------
type Ev = { v: string; c: string; at: number };
type Pulse = { seats: number[]; from: number; to: number; c: string };
type Row = { x: number; y: number; w: number; gap: number; h: number; fs: number };
const BIG: Row = { x: 94, y: 400, w: 180, gap: 14, h: 150, fs: 84 };
const sx = (r: Row, i: number) => r.x + i * (r.w + r.gap);
const scx = (r: Row, i: number) => sx(r, i) + r.w / 2;

/** Seats: each cell is a list of timed values; before the first one it shows an empty "?" card. */
const Seats: React.FC<{ r: Row; cells: Ev[][]; pulses?: Pulse[]; plates?: number; start?: number; end?: number }> = ({ r, cells, pulses = [], plates, start = -99, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)) }}>
      {cells.map((evs, i) => {
        const ev = evs.filter((e) => f >= e.at).sort((a, b) => a.at - b.at).pop();
        const pl = pulses.find((p) => p.seats.includes(i) && f >= p.from && f < p.to);
        const bump = ev && ev.v !== '?' ? Math.sin(Math.PI * Math.min(1, (f - ev.at) / 10)) : 0;
        const pb = pl ? Math.sin(Math.PI * Math.min(1, (f - pl.from) / 20)) : 0;
        const known = ev && ev.v !== '?';
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: sx(r, i), top: r.y, width: r.w, height: r.h, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r.fs, fontWeight: 900,
              background: known ? ev.c : C.card, color: known ? '#fff' : ev ? ev.c : C.muted, border: `5px solid ${ev ? ev.c : EMPTY}`, transform: `scale(${1 + 0.12 * Math.max(bump, pb)})`, boxShadow: pl ? `0 0 0 7px ${pl.c}` : 'none' }}>
              {ev ? ev.v : '?'}
            </div>
            {plates !== undefined && f >= plates && (
              <div style={{ position: 'absolute', left: sx(r, i), top: r.y + r.h + 10, width: r.w, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#6b7280', whiteSpace: 'nowrap', opacity: ease(f, plates + i * 2, 10) }}>seat {i + 1}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};
/** "1 3 3 3 7 …" → one timed value per seat, coloured by role. */
const fill = (vals: string, ats: number[] | number, mid: number, mode: string, lastC = OK): Ev[][] =>
  vals.split(' ').map((v, i, a) => [{ v, at: typeof ats === 'number' ? ats : ats[i], c: i === mid ? MID : v === mode ? MODE : i < mid ? FRONT : i === a.length - 1 ? lastC : BACK }]);
/** Only the median is known. */
const blank = (n: number, med: string, at = -99, big?: number): Ev[][] =>
  range(n).map((i) => (i === (n - 1) / 2 ? [{ v: med, c: MID, at }] : i === n - 1 && big !== undefined ? [{ v: '?', c: OK, at: big }] : []));

// ---------- small pieces ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; start?: number; end?: number; color?: string; size?: number; center?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, end = INF, color = INK, size = 48, center = false, solid = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: solid ? color : C.card, color: solid ? '#fff' : color === MODE ? MODE_TEXT : color, border: `4px solid ${color}`, borderRadius: 999, padding: '2px 28px', fontSize: size, lineHeight: 1.3, fontWeight: 900 }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, end = INF, size = 48, color = INK, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
type Part = [tex: string, at: number, color?: string, until?: number];
/** One equation whose parts show only when spoken. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string }> = ({ x, y, parts, size = 56, center = false, color = INK }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.28, transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, a, c, u], i) => (u !== undefined && f >= u ? null : <span key={i} style={{ opacity: ease(f, a, 8) }}><Tex tex={t} size={size} color={c ?? color} /></span>))}
    </div>
  );
};
const Bracket: React.FC<{ r: Row; a: number; b: number; y: number; color: string; start?: number }> = ({ r, a, b, y, color, start = -99 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: sx(r, a) + 4, top: y, width: sx(r, b) + r.w - sx(r, a) - 8, height: 16, boxSizing: 'border-box', border: `6px solid ${color}`, borderTop: 'none', borderRadius: '0 0 12px 12px', opacity: ease(f, start, 10) }} />;
};
const Arrow: React.FC<{ x: number; y: number; up: boolean; color: string; start: number }> = ({ x, y, up, color, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={50} height={74} viewBox="0 0 50 74" style={{ position: 'absolute', left: x - 25, top: y, opacity: ease(f, start, 8), transform: up ? 'none' : 'scaleY(-1)' }}>
      <path d="M25 70 V8 M7 27 L25 8 L43 27" fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Middle: React.FC<{ x: number; y: number; start?: number }> = ({ x, y, start = -99 }) => (
  <>
    <Label x={x} y={y} start={start} color={MID}>middle</Label>
    <Label x={x} y={y + 48} start={start} color={MID}>▼</Label>
  </>
);
const Total: React.FC<{ v?: string; start?: number; x?: number; y?: number }> = ({ v = '57', start, x = 1600, y = 116 }) => <Chip x={x} y={y} start={start}>total {v}</Chip>;
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + choices ----------
const CHOICES = ['14', '15', '16', '17', '20'];
const Choices: React.FC<{ x: number; y: number; size?: number; start?: number; pulse?: number[]; lit?: number }> = ({ x, y, size = 48, start = -99, pulse, lit = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 26))) : 0;
        const win = i === 3 && f >= lit;
        return (
          <div key={v} style={{ background: win ? OK : C.card, color: win ? '#fff' : INK, borderRadius: 18, padding: '3px 22px', lineHeight: 1.36, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, transform: `scale(${1 + 0.08 * on})`, boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${MID}` : '0 4px 14px rgba(30,40,80,0.10)' }}>
            <span style={{ color: win ? '#fff' : '#6b7280', fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};
const Hi: React.FC<{ on?: number; bg: string; children: React.ReactNode }> = ({ on = -99, bg, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${ease(f, on, 14) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, fontWeight: 800 }}>{children}</span>;
};
const SOFT_MODE = 'rgba(245,158,11,0.26)';
const SOFT_INK = 'rgba(51,51,51,0.14)';
const card = (x: number, y: number, w: number, size: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' });
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m?: number[] }> = ({ x, y, w, size = 48, m = [] }) => (
  <div style={card(x, y, w, size)}>
    A list of <Hi on={m[0]} bg={SOFT_INK}>nine</Hi> positive whole numbers has <Hi on={m[1]} bg={C.violetSoft}>median 7</Hi> and <Hi on={m[2]} bg={SOFT_MODE}>only one mode, 3</Hi>. When <Hi on={m[3]} bg={SOFT_INK}>23</Hi> is added to the list, the <Hi on={m[4]} bg={SOFT_INK}>mean of the ten numbers is 8</Hi>. What is the <Hi on={m[5]} bg={C.primarySoft}>greatest possible value of the largest number</Hi> in the original list?
  </div>
);
const MINI: Row = { x: 100, y: 750, w: 102, gap: 12, h: 78, fs: 50 };
const AskedLeft: React.FC = () => (
  <>
    <QCard x={100} y={136} w={1020} />
    <Choices x={100} y={656} />
    <Seats r={MINI} cells={blank(9, '7', -99, -99)} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const big = wf(s, 0, 'how');
  return (
    <>
      <Chip x={700} y={170} start={2} color={MID} size={56} center>median 7</Chip>
      <Chip x={1190} y={170} start={8} color={MODE} size={56} center>only mode 3</Chip>
      <Seats r={{ ...BIG, y: 440 }} cells={blank(9, '7', -99, big)} pulses={[{ seats: [8], from: wf(s, 0, 'biggest'), to: INF, c: C.primarySoft }]} />
      <Middle x={scx(BIG, 4)} y={320} start={6} />
      <Label x={1736} y={350} start={big} size={56} color={OK}>how big?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => (
  <>
    <QCard x={200} y={140} w={1520} size={54} m={[wf(s, 0, 'nine'), wf(s, 0, 'median'), wf(s, 0, 'only'), wf(s, 1, 'twenty-three'), wf(s, 1, 'mean'), wf(s, 2, 'greatest')]} />
    <Choices x={494} y={560} size={60} start={2} pulse={['fourteen', 'fifteen', 'sixteen', 'seventeen', 'twenty'].map((w) => wf(s, 3, w))} />
    <Seats r={{ x: 200, y: 710, w: 152, gap: 19, h: 110, fs: 64 }} cells={blank(9, '7', -99, -99)} />
  </>
);

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a = wf(s, 0, 'three');
  const o = wf(s, 0, 'any');
  const base = 640;
  const bar = (x: number, h: number, st: number, c: string) => <div style={{ position: 'absolute', left: x - 70, top: base - h * ease(f, st, 18), width: 140, height: h * ease(f, st, 18), background: c, borderRadius: '16px 16px 0 0' }} />;
  return (
    <>
      <AskedLeft />
      <Label x={1510} y={160} start={a} color="#6b7280">how often it shows up</Label>
      {bar(1350, 380, a, MODE)}
      {bar(1670, 230, o, FRONT)}
      <div style={{ position: 'absolute', left: 1230, top: base, width: 560, height: 6, background: EMPTY }} />
      <div style={{ position: 'absolute', left: 1430, top: base - 380, width: 360 * ease(f, wf(s, 0, 'more'), 14), borderTop: `6px dashed ${MODE}` }} />
      <Label x={1350} y={655} start={a} size={64} color={MODE_TEXT}>3</Label>
      <Label x={1670} y={660} start={o} color={FRONT}>any other</Label>
      <Chip x={1510} y={755} start={wf(s, 0, 'no ties')} color={RED} size={54} center>no ties</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <AskedLeft />
    <Countdown scene={scene} seconds={5} x={1510} y={490} tick={TICK} />
  </>
);

const Sol1Total: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const out = ease(f, wf(s, 1, 'take'), 24);
  const ten: Row = { x: 120, y: 570, w: 150, gap: 20, h: 140, fs: 76 };
  const t3 = L(s, 2);
  const mid = wf(s, 3, 'middle');
  const small = wf(s, 2, 'small');
  const lab = wf(s, 4, 'threes');
  const tab = (x: number, st: number, t: string) => <Chip x={x} y={752} start={st} color={MODE} size={52} center>{t}</Chip>;
  return (
    <>
      <Win to={t3}>
        <Eq center x={960} y={210} size={72} parts={[['10', wf(s, 0, 'ten')], ['\\times\\, 8', wf(s, 0, 'eight')], ['= 80', wf(s, 0, 'eighty')]]} />
        <Eq center x={960} y={360} size={72} parts={[['80 - 23', wf(s, 1, 'twenty-three')], ['= 57', wf(s, 1, 'fifty-seven')]]} />
        <Seats r={ten} cells={range(9).map(() => [])} start={wf(s, 0, 'ten')} />
        <div style={{ opacity: 1 - out, transform: `translateY(${out * 100}px)` }}>
          <Seats r={{ ...ten, x: sx(ten, 9) }} cells={[[{ v: '23', c: C.blue, at: -99 }]]} start={wf(s, 0, 'ten')} />
        </div>
      </Win>
      <Total start={wf(s, 1, 'fifty-seven')} />
      <Win from={t3}>
        <Seats r={BIG} cells={blank(9, '7', wf(s, 3, 'seven'), wf(s, 2, 'largest'))} plates={wf(s, 3, 'nine')} />
        <Win to={L(s, 3)}>
          {range(8).map((i) => <Arrow key={i} x={scx(BIG, i)} y={300} up={false} color={FRONT} start={small + i * 2} />)}
          <Arrow x={scx(BIG, 8)} y={300} up color={OK} start={wf(s, 2, 'big')} />
          <Label x={scx(BIG, 3) + 97} y={590} start={small} color={FRONT}>other eight: small</Label>
          <Label x={scx(BIG, 8)} y={590} start={wf(s, 2, 'big')} color={OK}>big</Label>
        </Win>
        <Middle x={scx(BIG, 4)} y={280} start={mid} />
        <Bracket r={BIG} a={0} b={3} y={630} color={MODE} start={lab} />
        <Label x={478} y={660} start={lab} color={MODE_TEXT}>the 3s live here</Label>
        <Chip x={1100} y={655} start={wf(s, 4, 'at most')} color={MODE} center>at most four 3s</Chip>
        <Chip x={1580} y={655} start={wf(s, 5, 'single')} color={RED} center>just one 3 ties ✗</Chip>
        {tab(478, wf(s, 5, 'four'), 'four 3s')}
        {tab(960, wf(s, 5, 'two'), 'two 3s')}
        {tab(1442, wf(s, 5, 'three', 1), 'three 3s')}
      </Win>
    </>
  );
};

/** One case: seats, the two sums under them, the working for the largest, and the "how often may others repeat" tag. */
const CROW = { x: 290, w: 88, gap: 8, h: 88, fs: 52 };
const Case: React.FC<{ y: number; label: string; start: number; cells: Ev[][]; med: string; sums: [string, number][]; eq1: Part[]; eq2: Part[]; tag: string; tagAt: number; lose?: number }> = ({ y, label, start, cells, med, sums, eq1, eq2, tag, tagAt, lose = INF }) => {
  const f = useCurrentFrame();
  const r: Row = { ...CROW, y: y + 14 };
  const n = cells.length;
  const m = (n - 1) / 2;
  return (
    <div style={{ opacity: 1 - 0.6 * ease(f, lose, 14) }}>
      <div style={{ position: 'absolute', left: 50, top: y, width: 1820, height: 194, boxSizing: 'border-box', borderRadius: 24, background: f >= start ? C.card : 'transparent', border: `4px ${f >= start ? 'solid' : 'dashed'} ${EMPTY}` }} />
      <Label x={82} y={y + 66} color={MODE_TEXT} center={false}>{label}</Label>
      <Win from={start}>
        <Seats r={r} cells={cells.map((c, i) => (i === m ? [{ v: med, c: MID, at: -99 }] : c))} />
        <Bracket r={r} a={0} b={m - 1} y={y + 110} color={EMPTY} start={sums[0][1]} />
        <Bracket r={r} a={m} b={n - 2} y={y + 110} color={EMPTY} start={sums[1][1]} />
        <Label x={(sx(r, 0) + sx(r, m) - 8) / 2} y={y + 128} start={sums[0][1]}>{sums[0][0]}</Label>
        <Label x={(sx(r, m) + sx(r, n - 1) - 8) / 2} y={y + 128} start={sums[1][1]}>{sums[1][0]}</Label>
        <Eq x={1200} y={y + 10} parts={eq1} />
        <Eq x={1200} y={y + 98} parts={eq2} />
        <Label x={1738} y={y + 38} start={tagAt} color="#6b7280">others</Label>
        <Label x={1738} y={y + 96} start={tagAt} color="#6b7280">{tag}</Label>
      </Win>
    </div>
  );
};
const Check: React.FC<{ x: number; y: number; start: number; sub: string; children: React.ReactNode }> = ({ x, y, start, sub, children }) => (
  <>
    <Chip x={x} y={y} start={start} color={OK} size={52} center>✓ {children}</Chip>
    <Label x={x} y={y + 100} start={start}>{sub}</Label>
  </>
);

const Sol1Cases: SceneComponent = ({ scene: s }) => {
  const w = (i: number, p: string, n = 0) => wf(s, i, p, n);
  const ans = w(8, 'seventeen');
  const last = L(s, 9);
  const all4 = w(0, 'threes');
  const t = (i: number, ps: [string, number][]) => ps.map(([p, n]) => w(i, p, n));
  return (
    <>
      <Total x={1630} />
      <Choices x={650} y={116} lit={w(8, 'choice')} />
      <Win to={last}>
        <Case y={200} label="four 3s" lose={ans} start={L(s, 0)} med="7"
          cells={fill('3 3 3 3 7 7 7 8 16', [all4, all4 + 5, all4 + 10, all4 + 15, ...t(1, [['seven', 0], ['seven', 1], ['seven', 2], ['eight', 1]]), w(2, 'sixteen')], 4, '3')}
          sums={[['12', w(0, 'twelve')], ['29', w(1, 'twenty-nine')]]} tag="≤ 3 times" tagAt={w(0, 'three times')}
          eq1={[['12', w(2, 'twelve')], ['+\\, 29', w(2, 'twenty-nine')], ['= 41', w(2, 'forty-one')]]}
          eq2={[['57', w(2, 'fifty-seven')], ['-\\, 41', w(2, 'forty-one', 1)], ['= 16', w(2, 'sixteen')]]} />
        <Case y={408} label="two 3s" lose={ans} start={L(s, 3)} med="7"
          cells={fill('1 2 3 3 7 8 9 10 14', [...t(3, [['one', 0], ['two', 1], ['three', 0], ['three', 1]]), ...t(4, [['seven', 0], ['eight', 1], ['nine', 0], ['ten', 0]]), w(5, 'fourteen')], 4, '3')}
          sums={[['9', w(3, 'nine')], ['34', w(4, 'thirty-four')]]} tag="once" tagAt={w(3, 'nothing else')}
          eq1={[['9', w(5, 'nine')], ['+\\, 34', w(5, 'thirty-four')], ['= 43', w(5, 'forty-three')]]}
          eq2={[['57 - 43', w(5, 'leaves')], ['= 14', w(5, 'fourteen')]]} />
        <Case y={616} label="three 3s" start={L(s, 6)} med="7"
          cells={fill('1 3 3 3 7 7 8 8 17', [w(6, 'one'), ...[0, 5, 10].map((d) => w(6, 'threes') + d), ...t(7, [['seven', 0], ['seven', 1], ['eight', 0], ['eight', 1]]), ans], 4, '3')}
          sums={[['10', w(6, 'ten')], ['30', w(7, 'thirty')]]} tag="≤ 2 times" tagAt={w(6, 'twice')}
          eq1={[['10 + 30', w(7, 'thirty')], ['= 40', w(7, 'forty')]]}
          eq2={[['57', w(7, 'fifty-seven')], ['-\\, 40', w(7, 'forty', 1)], ['= \\,?', w(7, 'leaves'), INK, ans], ['= 17', ans, OK]]} />
      </Win>
      <Confetti x={1040} y={680} start={ans} seed={11} />
      <Win from={last}>
        <Seats r={{ ...BIG, y: 350 }} cells={fill('1 3 3 3 7 7 8 8 17', -99, 4, '3')} pulses={[
          { seats: [4], from: w(9, 'middle'), to: w(9, 'three'), c: C.violetSoft },
          { seats: [1, 2, 3], from: w(9, 'three'), to: w(9, 'total'), c: SOFT_MODE },
        ]} />
        <Check x={330} y={600} start={w(9, 'middle')} sub="seat 5 holds 7">middle 7</Check>
        <Check x={960} y={600} start={w(9, 'three')} sub="three 3s, two 7s, two 8s">only mode 3</Check>
        <Check x={1590} y={600} start={w(9, 'total')} sub="10 + 30 + 17">total 57</Check>
      </Win>
      <Chime start={lineEnd(s, 8)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const w = (i: number, p: string, n = 0) => wf(s, i, p, n);
  const r: Row = { ...BIG, y: 205, h: 130, fs: 76 };
  const best = w(6, 'three threes');
  const start = fill('3 3 3 3 7 7 7 8 16', -99, 4, '3');
  const add = (i: number, v: string, at: number, c: string) => start[i].push({ v, at, c });
  add(0, '1', w(1, 'one'), FRONT);
  add(8, '?', w(1, 'one'), OK); // the list must never show a wrong total
  add(6, '8', w(2, 'eight'), BACK);
  add(8, '17', w(3, 'gains'), OK);
  add(8, '?', L(s, 4), OK);
  add(1, '2', w(4, 'two'), FRONT);
  const g = w(5, 'back');
  [['8', 5], ['9', 6], ['10', 7]].forEach(([v, i], k) => add(i as number, v as string, g + k * 6, BACK));
  add(1, '3', best, MODE);
  [['7', 5], ['8', 6], ['8', 7]].forEach(([v, i], k) => add(i as number, v as string, best + k * 4, BACK));
  add(8, '17', w(6, 'seventeen'), OK);
  const X = [240, 640, 1010, 1390, 1736];
  const Y = [470, 550, 630];
  const cell = (c: number, row: number, tex: string, at: number, color = INK, delta?: string, dAt = at) => (
    <Eq center x={X[c]} y={Y[row]} parts={[[tex, at, color], ...(delta ? [[delta, dAt, delta.startsWith('(-') ? OK : RED] as Part] : [])]} />
  );
  return (
    <>
      <Total />
      <Seats r={r} cells={start} pulses={[
        { seats: [4, 5, 6], from: w(2, 'three sevens'), to: w(2, 'become'), c: RED },
        { seats: [1, 2, 3], from: w(2, 'three threes'), to: w(2, 'become'), c: RED },
        { seats: [4, 5, 6, 7], from: w(5, 'nothing'), to: g, c: RED },
      ]} />
      <Bracket r={r} a={0} b={3} y={348} color={MODE} />
      <Bracket r={r} a={4} b={7} y={348} color={MID} />
      <Label x={X[1]} y={392} color={MODE_TEXT}>front</Label>
      <Label x={X[2]} y={392} color={MID}>next four</Label>
      <Label x={X[3]} y={392}>other eight</Label>
      <Label x={X[4]} y={392} color="#15803d">largest</Label>
      <Label x={X[0]} y={Y[0] + 14}>four 3s</Label>
      {cell(1, 0, '12', w(0, 'four'))}
      {cell(2, 0, '29', w(0, 'four'))}
      {cell(3, 0, '41', w(0, 'forty-one'))}
      {cell(4, 0, '16', w(0, 'forty-one'))}
      <Label x={X[0]} y={Y[1] + 14} start={L(s, 1)}>three 3s</Label>
      {cell(1, 1, '10', w(1, 'drops'), INK, '(-2)', w(1, 'two'))}
      {cell(2, 1, '30', w(2, 'grows'), INK, '(+1)', w(2, 'one'))}
      {cell(3, 1, '40', w(3, 'forty'))}
      {cell(4, 1, '17', w(3, 'gains'), OK)}
      <Label x={X[0]} y={Y[2] + 14} start={L(s, 4)}>two 3s</Label>
      {cell(1, 2, '9', w(5, 'saves'), INK, '(-1)', w(5, 'one'))}
      {cell(2, 2, '34', w(5, 'thirty-four'), INK, '(+4)', w(6, 'four'))}
      <Chip x={X[3] - 130} y={Y[2] + 8} start={w(6, 'bad')} color={RED}>✗ bad deal</Chip>
      <Chip x={640} y={750} start={w(4, 'two ones')} end={L(s, 6)} color={RED} center>✗ 1, 1 would tie 3, 3</Chip>
      <Chip x={640} y={750} start={w(6, 'one three')} end={L(s, 7)} color={RED} center>✗ one 3 alone would tie</Chip>
      <Chip x={960} y={750} start={L(s, 7)} color={MID} center>pick it when: small numbers fight the no-ties rule</Chip>
    </>
  );
};

// ---------- traps ----------
const TROW: Row = { x: 230, y: 310, w: 136, gap: 16, h: 116, fs: 66 };
const Trap: React.FC<{ from: number; to?: number; letter: string; val: string; cells: Ev[][]; pulses?: Pulse[]; eq1: Part[]; eq2: Part[]; wrong: string; wrongAt: number; children?: React.ReactNode }> = ({ from, to, letter, val, cells, pulses, eq1, eq2, wrong, wrongAt, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, height: 700, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 32 }} />
    <div style={{ position: 'absolute', left: 230, top: 160, display: 'flex', alignItems: 'center', gap: 24, fontSize: 80, lineHeight: 1.3, fontWeight: 900, color: RED }}>
      <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 26px' }}>{letter}</span>{val} ✗
    </div>
    <Total x={1450} y={180} />
    <Seats r={TROW} cells={cells} pulses={pulses} />
    <Eq x={230} y={490} size={60} parts={eq1} />
    <Eq x={230} y={590} size={60} parts={eq2} />
    <Chip x={960} y={510} start={wrongAt} color={RED} size={54}>✗ {wrong}</Chip>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene: s }) => {
  const w = (i: number, p: string, n = 0) => wf(s, i, p, n);
  const [c, b, e] = [L(s, 1), L(s, 2), L(s, 4)];
  const f4 = w(0, 'front');
  const tri = w(3, 'three');
  const s7 = w(4, 'four');
  const beat = w(5, 'four sevens');
  return (
    <>
      <Trap from={-99} to={c} letter="A" val="14" wrong="only two 3s" wrongAt={w(0, 'only')}
        cells={fill('1 2 3 3 7 8 9 10 14', [w(0, 'two'), w(0, 'two'), w(0, 'two'), w(0, 'two'), -99, w(0, 'threes'), w(0, 'threes'), w(0, 'threes'), w(0, 'threes')], 4, '3', RED)}
        eq1={[['9 + 34 = 43', w(0, 'small')]]} eq2={[['57 - 43 = 14', f4]]}>
        <Label x={1000} y={610} start={f4} center={false}>small front, costly back</Label>
      </Trap>
      <Trap from={c} to={b} letter="C" val="16" wrong="never tried a 1" wrongAt={w(1, 'never')}
        cells={fill('3 3 3 3 7 7 7 8 16', [0, 4, 8, 12, -99, 16, 16, 16, 20].map((d) => (d < 0 ? d : w(1, 'filled') + d)), 4, '3', RED)}
        eq1={[['12 + 29 = 41', w(1, 'four')]]} eq2={[['57 - 41 = 16', w(1, 'threes')]]} />
      <Trap from={b} to={e} letter="B" val="15" wrong="used 7 just once" wrongAt={w(2, 'just')}
        cells={fill('1 3 3 3 7 8 8 9 15', [w(3, 'one'), tri, w(3, 'three', 1), w(3, 'three', 2), -99, w(2, 'eight'), w(2, 'eight', 1), w(2, 'nine'), w(3, 'fifteen')], 4, '3', RED)}
        pulses={[{ seats: [4], from: w(2, 'seven'), to: w(2, 'eight'), c: C.violetSoft }]}
        eq1={[['10 + 32 = 42', w(3, 'forty-two')]]} eq2={[['57 - 42', w(3, 'leaving')], ['= 15', w(3, 'fifteen')]]}>
        <Chip x={230} y={715} start={w(3, 'two sevens')} color={OK} size={52}>✓ 7, 7 is fine: 3, 3, 3 still wins</Chip>
      </Trap>
      <Trap from={e} letter="E" val="20" wrong="mode would be 7" wrongAt={w(5, 'three')}
        cells={fill('1 2 3 3 7 7 7 7 20', [w(4, 'one'), w(4, 'two'), w(4, 'three'), w(4, 'three', 1), -99, s7, s7 + 8, s7 + 16, w(5, 'twenty')], 4, '3', RED)}
        pulses={[{ seats: [4, 5, 6, 7], from: beat, to: INF, c: RED }, { seats: [2, 3], from: w(5, 'two threes'), to: INF, c: SOFT_MODE }]}
        eq1={[['9 + 28 = 37', w(5, 'thirty-seven')]]} eq2={[['57 - 37', w(5, 'leaving')], ['= 20', w(5, 'twenty')]]}>
        <Label x={230} y={722} start={w(5, 'beat')} color={RED} center={false} size={52}>four 7s beat two 3s</Label>
      </Trap>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number; t?: number[] }> = ({ x, y, w, size, t = [-99, -99, -99] }) => {
  const f = useCurrentFrame();
  const sp = (i: number): React.CSSProperties => ({ opacity: ease(f, t[i], 12) });
  return (
    <div style={card(x, y, w, size)}>
      <span style={sp(0)}>Seven positive whole numbers have <Hi bg={C.violetSoft}>median 6</Hi> and <Hi bg={SOFT_MODE}>only one mode, 2</Hi>. </span>
      <span style={sp(1)}>When <Hi bg={SOFT_INK}>13</Hi> is added to the list, the <Hi bg={SOFT_INK}>mean of the eight numbers is 7</Hi>. </span>
      <span style={sp(2)}>What is the <Hi bg={C.primarySoft}>greatest possible value of the largest number</Hi> in the original list?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <VCard x={200} y={140} w={1520} size={54} t={[0, L(s, 1), L(s, 2)]} />
    <Seats r={{ x: 290, y: 540, w: 176, gap: 18, h: 130, fs: 76 }} cells={blank(7, '6', wf(s, 0, 'six'), wf(s, 2, 'largest'))} />
    <Chip x={640} y={730} start={wf(s, 0, 'only')} color={MODE} size={54} center>only mode 2</Chip>
    <Chip x={1240} y={730} start={wf(s, 1, 'mean')} size={54} center>add 13 → mean 7</Chip>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={160} w={1020} size={50} />
    <Seats r={{ x: 100, y: 690, w: 132, gap: 16, h: 110, fs: 64 }} cells={blank(7, '6', -99, -99)} />
    <Countdown scene={scene} seconds={5} x={1510} y={490} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene: s }) => {
  const w = (i: number, p: string, n = 0) => wf(s, i, p, n);
  const r: Row = { x: 260, y: 400, w: 186, gap: 16, h: 150, fs: 84 };
  const ans = w(4, 'eighteen');
  const three = w(3, 'twos');
  return (
    <>
      <Eq x={330} y={130} size={62} parts={[['8', w(0, 'eight')], ['\\times\\, 7', w(0, 'seven')], ['= 56', w(0, 'fifty-six')]]} />
      <Eq x={860} y={130} size={62} parts={[['56 - 13', w(0, 'thirteen')], ['= 43', w(0, 'forty-three')]]} />
      <Total v="43" start={w(0, 'forty-three')} y={140} />
      <Win to={L(s, 2)}>
        <Seats r={r} cells={blank(7, '6', w(1, 'six'), 0)} plates={L(s, 1)} />
        <Middle x={scx(r, 3)} y={280} start={w(1, 'middle')} />
        <Bracket r={r} a={0} b={2} y={630} color={MODE} start={w(1, 'three')} />
        <Label x={scx(r, 1)} y={660} start={w(1, 'three')} color={MODE_TEXT}>only three seats</Label>
        <Chip x={1030} y={690} start={w(1, 'so')} color={RED} size={52} center>just one 2 ties ✗</Chip>
        <Chip x={1400} y={690} start={w(1, 'two')} color={MODE} size={52} center>two 2s</Chip>
        <Chip x={1680} y={690} start={w(1, 'three', 1)} color={MODE} size={52} center>three 2s</Chip>
      </Win>
      <Win from={L(s, 2)}>
        <Case y={250} label="two 2s" lose={ans} start={L(s, 2)} med="6"
          cells={fill('1 2 2 6 7 8 17', [w(2, 'one'), w(2, 'two', 1), w(2, 'two', 2), -99, w(2, 'seven'), w(2, 'eight'), w(2, 'seventeen')], 3, '2')}
          sums={[['5', w(2, 'twenty-six')], ['21', w(2, 'twenty-six')]]} tag="once" tagAt={w(2, 'then')}
          eq1={[['5 + 21 = 26', w(2, 'twenty-six')]]} eq2={[['43 - 26', w(2, 'leaving')], ['= 17', w(2, 'seventeen')]]} />
        <Case y={466} label="three 2s" start={L(s, 3)} med="6"
          cells={fill('2 2 2 6 6 7 18', [three, three + 5, three + 10, -99, w(3, 'six', 2), w(3, 'seven'), ans], 3, '2')}
          sums={[['6', w(3, 'six')], ['19', w(3, 'twenty-five')]]} tag="≤ 2 times" tagAt={w(3, 'then')}
          eq1={[['6 + 19 = 25', w(3, 'twenty-five')]]} eq2={[['43', w(3, 'forty-three')], ['-\\, 25', w(3, 'twenty-five', 1)], ['= \\,?', w(3, 'leaves'), INK, ans], ['= 18', ans, OK]]} />
      </Win>
      <Confetti x={960} y={740} start={ans} seed={5} />
      <Chip x={960} y={700} start={ans} color={OK} size={84} solid center>18</Chip>
      <Chime start={lineEnd(s, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const step = (y: number, n: number, at: number, c: string, t: string) => (
    <>
      <Chip x={420} y={y} start={at} color={c} size={60} solid center>{n}</Chip>
      <Label x={510} y={y + 6} start={at} size={62} center={false}>{t}</Label>
    </>
  );
  return (
    <>
      {step(180, 1, wf(s, 0, 'total'), INK, 'find the total')}
      {step(300, 2, wf(s, 0, 'keep'), FRONT, 'keep the other numbers low')}
      {step(420, 3, wf(s, 0, 'test'), MODE, 'test each count of the mode')}
      <Seats r={{ ...BIG, y: 600 }} cells={fill('1 3 3 3 7 7 8 8 17', -99, 4, '3')} />
      <SignOff start={wf(s, 1, 'now')} text="Hide a mode of your own!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': Sol1Total,
  'sol1-cases': Sol1Cases,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: nine seats, only the middle 7 known, a green "?" to push up at the end. No answer, no choices.
export const Thumb: React.FC = () => {
  const r: Row = { x: 0, y: 220, w: 66, gap: 6, h: 180, fs: 56 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Threes', 'Must', <span key="w" style={{ color: RED }}>Win!</span>]}>
      <div style={{ position: 'relative', width: 642, height: 600 }}>
        <Label x={scx(r, 4)} y={80} size={60} color={MID}>middle</Label>
        <Label x={scx(r, 4)} y={148} size={56} color={MID}>▼</Label>
        <Seats r={r} cells={blank(9, '7', -99, -99)} />
        <Arrow x={scx(r, 8)} y={130} up color={OK} start={-99} />
        <Label x={500} y={430} size={64} color={OK}>how big?</Label>
      </div>
    </ThumbFrame>
  );
};
