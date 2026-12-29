import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-mondays-beat-tuesdays';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const LINE = '#cfd4e2';
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase. Throws if the phrase isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lstart = (s: Scene, i: number) => s.lines[i].from;

// ---------- building blocks ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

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

/** Red or green card with a headline. */
const Sign: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => (
  <Chip x={x} y={y} start={start} color={VIO} soft size={56}>{children}</Chip>
);
const S1 = <>Mondays {'>'} Tuesdays</>;
const S2 = <>Sundays {'>'} Saturdays</>;

// A weekday tile whose look can change at given frames: [frame, style] and [frame, label].
type TS = 'plain' | 'extra' | 'no' | 'ans' | 'ghost';
const TSTY: Record<TS, { b: string; bg: string; fg: string }> = {
  plain: { b: LINE, bg: '#fff', fg: C.ink },
  extra: { b: VIO, bg: '#eef0ff', fg: C.ink },
  no: { b: RED, bg: '#fff', fg: RED },
  ans: { b: OK, bg: '#eafaf0', fg: C.ink },
  ghost: { b: MET, bg: '#fff', fg: MET },
};
const last = <V,>(l: [number, V][], f: number): V => l.reduce((a, [t, v]) => (f >= t ? v : a), l[0][1]);
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; st: [number, TS][]; label: [number, string][]; sub?: [number, string][]; end?: number }> = ({ x, y, w = 300, h = 130, st, label, sub, end = INF }) => {
  const f = useCurrentFrame();
  const start = st[0][0];
  if (f < start || f >= end) return null;
  const s = last(st, f);
  const k = TSTY[s];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: k.bg, border: `${s === 'ans' || s === 'extra' ? 7 : 5}px ${s === 'ghost' ? 'dashed' : 'solid'} ${k.b}`, color: k.fg, fontWeight: 900, textAlign: 'center',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 56, lineHeight: 1.1 }}>{last(label, f)}</div>
      {sub && f >= sub[0][0] && <div style={{ fontSize: 48, lineHeight: 1.1, color: k.fg }}>{last(sub, f)}</div>}
      {s === 'no' && <div style={{ position: 'absolute', left: 14, right: 14, top: h / 2 - 3, height: 6, borderRadius: 3, background: RED, transform: 'rotate(-12deg)' }} />}
    </div>
  );
};

/** Seven stacks (Sun..Sat), one block per time the weekday comes. */
const Stacks: React.FC<{ x: number; y: number; start: number; n?: number }> = ({ x, y, start, n = 4 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {DAYS.map((d, i) => (
        <div key={d}>
          {Array.from({ length: n }, (_, k) => (
            <div key={k} style={{ position: 'absolute', left: x + i * 140, top: y - 50 - k * 58, width: 120, height: 50, borderRadius: 12, background: GRN, opacity: ease(f, start + i * 4 + k * 3, 6), transform: `scale(${pop(f, start + i * 4 + k * 3)})` }} />
          ))}
          <div style={{ position: 'absolute', left: x + i * 140, top: y + 8, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.ink, opacity: ease(f, start, 8) }}>{d}</div>
        </div>
      ))}
    </>
  );
};

/** Tray of three slots; each slot shows its text from `at`, lit violet from `lit`. */
const Tray: React.FC<{ x: number; y: number; start: number; slots: { at: number; text: string }[]; lit?: number }> = ({ x, y, start, slots, lit = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 16, top: y - 16, width: 3 * 200 + 2 * 24 + 32, height: 130 + 32, boxSizing: 'border-box', borderRadius: 32, border: `5px dashed ${VIO}`, opacity: ease(f, start, 10) }} />
      {slots.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 224, top: y, width: 200, height: 130, boxSizing: 'border-box', borderRadius: 22, background: f >= lit ? '#eef0ff' : '#fff', border: `5px solid ${f >= lit ? VIO : LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink, opacity: ease(f, start, 10) }}>
          {f >= s.at && <span style={{ transform: `scale(${pop(f, s.at)})` }}>{s.text}</span>}
        </div>
      ))}
    </>
  );
};

/** A blurred month page with one big "?" over its middle: in no weekday column, so it hints at no start or end day. */
const MonthPage: React.FC<{ x: number; y: number; w: number; start?: number; pulse?: number }> = ({ x, y, w, start = 0, pulse = INF }) => {
  const f = useCurrentFrame();
  const pitch = (w - 60) / 7;
  const hd = Math.round(w * 0.075);
  const h = hd + 30 + 5 * pitch + 20;
  const q = Math.round(w * 0.3);
  const p = pulse < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30))) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: '#fff', borderRadius: 32, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', overflow: 'hidden', opacity: ease(f, start, 10), transform: `scale(${pop(f, start)})` }}>
      <div style={{ background: RED, height: hd }} />
      <div style={{ position: 'absolute', left: 30, top: hd + 20, filter: 'blur(5px)' }}>
        {Array.from({ length: 35 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: (i % 7) * pitch, top: Math.floor(i / 7) * pitch, width: pitch - 12, height: pitch - 12, borderRadius: 12, background: '#e3e6ef' }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: (w - q) / 2, top: hd + 14 + 2.5 * pitch - q / 2, width: q, height: q, borderRadius: 28, background: '#eef0ff', border: `6px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: q * 0.7, fontWeight: 900, color: VIO, transform: `scale(${1 + 0.18 * p})` }}>?</div>
    </div>
  );
};

const QTEXT = 'What day of the week is the last day of the month?';
const QCard: React.FC<{ w: number; sz: number; m?: number; y?: number }> = ({ w, sz, m = INF, y = 150 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A month has more Mondays than Tuesdays and more Sundays than Saturdays. {m >= INF ? <span>{QTEXT}</span> : <Mark on={m}>{QTEXT}</Mark>}
    </div>
  );
};
const CH = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Saturday'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; w?: number; pulses?: number[] }> = ({ x, y, size, w = 1800, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18, ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.04 * p})` }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span> {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <MonthPage x={170} y={190} w={720} start={0} pulse={wf(scene, 0, 'how does it end')} />
    <Label x={960} y={260} start={wf(scene, 0, 'this month')} size={96} color={GRN} weight={900} center={false}>Mystery month</Label>
    <Sign x={960} y={420} start={wf(scene, 0, 'more mondays')}>{S1}</Sign>
    <Label x={960} y={560} start={wf(scene, 0, 'how does it end')} size={72} color={VIO} weight={900} center={false}>Last day = ?</Label>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'sunday'), wf(scene, 4, 'monday'), wf(scene, 4, 'tuesday'), wf(scene, 4, 'wednesday'), wf(scene, 4, 'saturday')];
  return (
    <>
      <QCard w={1800} sz={52} m={wf(scene, 3, 'what day')} />
      <ChoiceRow x={60} y={350} size={48} pulses={pulses} />
      <Sign x={60} y={500} start={wf(scene, 2, 'more mondays')}>{S1}</Sign>
      <Sign x={60} y={630} start={wf(scene, 2, 'more sundays')}>{S2}</Sign>
      <MonthPage x={1400} y={475} w={420} pulse={wf(scene, 3, 'last day')} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={52} m={wf(scene, 1, 'last day')} />
    <ChoiceRow x={60} y={350} size={48} />
    <Label x={60} y={480} start={wf(scene, 0, 'which month')} size={64} color={GRN} weight={900} center={false}>Which month?</Label>
    <Label x={60} y={590} start={wf(scene, 0, 'how many days')} size={64} color={GRN} weight={900} center={false}>How many days?</Label>
    <Label x={60} y={700} start={wf(scene, 1, 'last day')} size={64} color={VIO} weight={900} center={false}>Last day = ?</Label>
    <Sign x={660} y={490} start={wf(scene, 1, 'two clues')}>{S1}</Sign>
    <Sign x={660} y={620} start={wf(scene, 1, 'two clues', 0, 10)}>{S2}</Sign>
    <MonthPage x={1400} y={475} w={420} pulse={wf(scene, 1, 'last day')} />
  </>
);

const PauseQ: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} />
    <ChoiceRow x={60} y={430} size={48} w={1240} />
    <Sign x={60} y={690} start={0}>{S1}</Sign>
    <Sign x={710} y={690} start={0}>{S2}</Sign>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Extras: SceneComponent = ({ scene }) => {
  const s29 = wf(scene, 2, 'twenty nine');
  return (
    <>
      <Label x={60} y={165} start={wf(scene, 0, 'thirty one')} size={72} color={GRN} weight={900} center={false}>28 to 31 days</Label>
      <Stacks x={60} y={560} start={wf(scene, 1, 'four full weeks')} />
      <Chip x={640} y={165} start={wf(scene, 1, 'tie')} color={GRN} size={56}>4 each: tie</Chip>
      <Tray x={1100} y={330} start={lstart(scene, 2) + 6} slots={[{ at: s29, text: '29' }, { at: wf(scene, 2, 'day thirty', 1), text: '30' }, { at: wf(scene, 2, 'thirty one'), text: '31' }]} lit={wf(scene, 3, 'extra days')} />
      <Label x={1100} y={225} start={wf(scene, 3, 'extra days')} size={56} color={VIO} weight={900} center={false}>extra days</Label>
      <Label x={1100} y={510} start={wf(scene, 3, 'three at most')} size={48} color={VIO} weight={800} center={false}>at most 3, in a row</Label>
    </>
  );
};

const Fit: SceneComponent = ({ scene }) => {
  const X = [60, 390, 720, 1050];
  const Y = 190;
  const exSun = wf(scene, 1, 'sunday is');
  const exMon = wf(scene, 0, 'monday is');
  const noSat = wf(scene, 1, 'saturday is');
  const noTue = wf(scene, 0, 'tuesday is');
  const L6 = wf(scene, 6, 'monday');
  return (
    <>
      <Tile x={X[0]} y={Y} st={[[wf(scene, 1, 'more sundays', 2), 'plain'], [noSat, 'no']]} label={[[0, 'Sat']]} />
      <Tile x={X[1]} y={Y} st={[[wf(scene, 1, 'more sundays'), 'plain'], [exSun, 'extra']]} label={[[0, 'Sun']]} />
      <Tile x={X[2]} y={Y} st={[[wf(scene, 0, 'more mondays'), 'plain'], [exMon, 'extra']]} label={[[0, 'Mon']]} />
      <Tile x={X[3]} y={Y} st={[[wf(scene, 0, 'than tuesdays', 1), 'plain'], [noTue, 'no']]} label={[[0, 'Tue']]} />
      <div style={{ position: 'absolute', left: X[1], top: 335, width: 630, height: 6, borderRadius: 3, background: VIO, opacity: ease(useCurrentFrame(), wf(scene, 2, 'both extra'), 10) }} />
      <Label x={705} y={350} start={wf(scene, 2, 'both extra')} size={56} color={VIO} weight={900}>extra days</Label>
      <Chip x={1400} y={207} start={wf(scene, 2, 'third one')} end={wf(scene, 4, 'two extra')} color={VIO} soft size={56}>third?</Chip>
      <Label x={X[0] + 150} y={340} start={wf(scene, 3, 'saturday before')} size={48} color={RED} weight={900}>not allowed</Label>
      <Label x={X[3] + 150} y={340} start={wf(scene, 3, 'tuesday after')} size={48} color={RED} weight={900}>not allowed</Label>
      <Eq x={60} y={470} start={wf(scene, 4, 'thirty days')} tex={T`28 + 2 = 30`} size={72} />
      <Tile x={60} y={620} h={150} st={[[wf(scene, 5, 'day twenty nine'), 'extra']]} label={[[0, '29']]} sub={[[wf(scene, 5, 'a sunday'), 'Sun']]} />
      <Tile x={390} y={620} h={150} st={[[wf(scene, 5, 'day thirty'), 'ghost'], [L6, 'ans']]} label={[[0, '30']]} sub={[[wf(scene, 5, 'last day'), '?'], [L6, 'Mon']]} />
      <Chip x={800} y={650} start={wf(scene, 7, 'choice b')} color={OK} size={72}>B  Monday ✓</Chip>
      <Confetti x={1500} y={620} start={wf(scene, 7, 'choice b')} seed={3} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d29 = wf(scene, 0, 'day twenty nine');
  const d1 = wf(scene, 0, 'day one');
  const sun = wf(scene, 0, 'a sunday');
  const five = wf(scene, 1, 'five');
  const four = wf(scene, 1, 'four');
  return (
    <>
      {DAYS.map((d, c) => <div key={d} style={{ position: 'absolute', left: 60 + c * 124, top: 160, width: 116, textAlign: 'center', fontSize: 48, fontWeight: 800, color: f >= sun && c === 0 ? VIO : MET, opacity: ease(f, sun, 10) }}>{d}</div>)}
      {Array.from({ length: 30 }, (_, i) => {
        const d = i + 1, c = i % 7, r = Math.floor(i / 7);
        const hot = f < five && ((d === 29 && f >= d29) || (d === 1 && f >= d1));
        const col = f >= five && c <= 1;
        const colSun = f >= sun && c === 0 && f < five;
        const cold = f >= four && (c === 2 || c === 6);
        const b = hot ? VIO : col ? OK : colSun ? VIO : cold ? MET : LINE;
        return (
          <div key={d} style={{ position: 'absolute', left: 60 + c * 124, top: 225 + r * 104, width: 116, height: 96, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink,
            background: hot ? '#eef0ff' : col ? '#eafaf0' : '#fff', border: `${hot || col ? 7 : 5}px solid ${b}`, opacity: ease(f, 0, 10) }}>{d}</div>
        );
      })}
      <Chip x={1020} y={230} start={wf(scene, 0, 'four weeks')} end={lstart(scene, 1)} color={VIO} soft size={52}>4 weeks later: same day</Chip>
      <Chip x={1020} y={190} start={five} color={OK} size={56}>Sundays: 5</Chip>
      <Chip x={1020} y={300} start={five} color={OK} size={56}>Mondays: 5</Chip>
      <Chip x={1020} y={410} start={four} color={MET} soft size={56}>Tuesdays: 4</Chip>
      <Chip x={1020} y={520} start={four} color={MET} soft size={56}>Saturdays: 4</Chip>
      <Chip x={1020} y={660} start={wf(scene, 1, 'both clues')} color={OK} size={56}>✓ both clues work</Chip>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const monAt = wf(scene, 0, 'monday is');
  const L2no = wf(scene, 2, 'not allowed');
  const end = wf(scene, 2, 'on monday');
  return (
    <>
      <Sign x={60} y={170} start={wf(scene, 0, 'first clue')}>{S1}</Sign>
      <Sign x={740} y={170} start={wf(scene, 3, 'second clue')}>{S2}</Sign>
      <Tile x={60} y={370} h={150} st={[[wf(scene, 3, 'start on sunday', 2), 'extra']]} label={[[0, 'Sun']]} />
      <Tile x={400} y={370} h={150} st={[[monAt, 'extra'], [end, 'ans']]} label={[[0, 'Mon']]} />
      <Label x={550} y={296} start={wf(scene, 1, 'stand on')} end={end} size={48} color={VIO} weight={900}>▼ stand here</Label>
      <Label x={550} y={296} start={end} size={48} color={OK} weight={900}>▼ last day</Label>
      <Tile x={960} y={370} h={150} st={[[wf(scene, 1, 'one more day'), 'ghost'], [L2no, 'no']]} label={[[0, '?'], [wf(scene, 1, 'a tuesday', 1), 'Tue']]} sub={[[wf(scene, 1, 'one more day'), '+1 day'], [L2no, 'extra']]} />
      <Chip x={720} y={397} start={wf(scene, 2, 'stop right there')} color={RED} size={56}>STOP</Chip>
      <div style={{ position: 'absolute', left: 60, top: 538, width: 640, height: 6, borderRadius: 3, background: VIO, opacity: ease(useCurrentFrame(), wf(scene, 3, 'two of them'), 10) }} />
      <Label x={380} y={552} start={wf(scene, 3, 'two of them')} size={56} color={VIO} weight={900}>2 extra days</Label>
      <Chip x={60} y={700} start={wf(scene, 4, 'pick this')} color={GRN} soft size={52}>Just the ending? One clue is enough.</Chip>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={wf(scene, 0, 'choice a')} color={RED} soft size={56}>A  Sunday ✗</Chip>
    <Tile x={580} y={148} w={300} h={140} st={[[wf(scene, 0, 'twenty nine'), 'extra']]} label={[[0, '29']]} sub={[[wf(scene, 0, 'twenty nine'), 'Sun']]} />
    <Tile x={910} y={148} w={300} h={140} st={[[wf(scene, 0, 'one more day'), 'ghost']]} label={[[0, '+1 day']]} />
    <Chip x={60} y={300} start={wf(scene, 1, 'last day')} color={VIO} soft size={56}>last day = an extra day</Chip>
    <Chip x={60} y={430} start={wf(scene, 2, 'choice c')} color={RED} soft size={56}>C  Tuesday ✗</Chip>
    <Tile x={580} y={423} w={300} h={110} st={[[wf(scene, 2, 'extra day'), 'extra']]} label={[[0, 'Tue +1']]} />
    <Label x={920} y={444} start={wf(scene, 2, 'mondays')} size={56} color={RED} weight={900} center={false}>Mondays can't win</Label>
    <Chip x={60} y={560} start={wf(scene, 3, 'choice d')} color={RED} soft size={56}>D  Wednesday ✗</Chip>
    <Tile x={610} y={553} w={230} h={110} st={[[wf(scene, 3, 'extra monday', 1), 'extra']]} label={[[0, 'Mon']]} />
    <Tile x={870} y={553} w={230} h={110} st={[[wf(scene, 3, 'extra tuesday', 1), 'extra']]} label={[[0, 'Tue']]} />
    <Tile x={1130} y={553} w={230} h={110} st={[[wf(scene, 3, 'wednesday'), 'extra']]} label={[[0, 'Wed']]} />
    <Label x={1400} y={574} start={wf(scene, 3, 'tie again')} size={56} color={RED} weight={900} center={false}>tie again</Label>
    <Chip x={60} y={690} start={wf(scene, 4, 'choice e')} color={RED} soft size={56}>E  Saturday ✗</Chip>
    <Tile x={580} y={683} w={300} h={110} st={[[wf(scene, 4, 'extra day'), 'extra']]} label={[[0, 'Sat +1']]} />
    <Label x={920} y={704} start={wf(scene, 4, 'sundays')} size={56} color={RED} weight={900} center={false}>Sundays can't win</Label>
  </>
);

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Sign x={60} y={190} start={wf(scene, 0, 'more wednesdays')}><>Wednesdays {'>'} Tuesdays</></Sign>
    <Sign x={60} y={320} start={wf(scene, 0, 'more fridays')}><>Fridays {'>'} Saturdays</></Sign>
    <Label x={60} y={500} start={wf(scene, 1, 'how many days')} size={80} color={GRN} weight={900} center={false}>How many days?</Label>
    <MonthPage x={1140} y={190} w={640} />
  </>
);

const PauseV: SceneComponent = ({ scene }) => (
  <>
    <Sign x={60} y={190} start={0}><>Wednesdays {'>'} Tuesdays</></Sign>
    <Sign x={60} y={320} start={0}><>Fridays {'>'} Saturdays</></Sign>
    <Label x={60} y={500} start={0} size={80} color={GRN} weight={900} center={false}>How many days?</Label>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const X = [60, 350, 640, 930, 1220];
  const L3 = wf(scene, 3, 'thirty one');
  return (
    <>
      <Tile x={X[0]} y={190} w={250} h={110} st={[[wf(scene, 0, "tuesday isn't"), 'no']]} label={[[0, 'Tue']]} />
      <Tile x={X[1]} y={190} w={250} h={110} st={[[wf(scene, 0, 'wednesday is'), 'extra']]} label={[[0, 'Wed']]} />
      <Tile x={X[2]} y={190} w={250} h={110} st={[[wf(scene, 2, 'thursday'), 'extra']]} label={[[0, 'Thu']]} />
      <Tile x={X[3]} y={190} w={250} h={110} st={[[wf(scene, 1, 'friday is'), 'extra']]} label={[[0, 'Fri']]} />
      <Tile x={X[4]} y={190} w={250} h={110} st={[[wf(scene, 1, "saturday isn't"), 'no']]} label={[[0, 'Sat']]} />
      <Chip x={X[1] + 125} y={330} center start={wf(scene, 0, 'start on')} color={VIO} soft size={52}>start</Chip>
      <Chip x={X[3] + 125} y={330} center start={wf(scene, 1, 'stop on')} color={VIO} soft size={52}>stop</Chip>
      <div style={{ position: 'absolute', left: X[1], top: 440, width: 830, height: 6, borderRadius: 3, background: VIO, opacity: ease(useCurrentFrame(), wf(scene, 2, 'three extra'), 10) }} />
      <Label x={765} y={460} start={wf(scene, 2, 'three extra')} size={56} color={VIO} weight={900}>3 extra days</Label>
      <Win to={L3}><Eq x={60} y={600} start={wf(scene, 2, 'twenty eight')} tex={T`28 + 3 = \;?`} size={80} /></Win>
      <Win from={L3}>
        <Eq x={60} y={600} start={L3} tex={T`28 + 3 = 31`} size={80} color={OK} />
        <Chip x={640} y={610} start={L3} color={OK} size={72}>31 days</Chip>
      </Win>
      <Confetti x={1500} y={650} start={L3} seed={9} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L3 = lstart(scene, 2);
  const brk = wf(scene, 0, 'break the tie');
  return (
    <>
      <Win to={L3}>
        <Stacks x={60} y={460} start={wf(scene, 0, 'four full weeks')} />
        <Tray x={1100} y={300} start={wf(scene, 0, 'only the days')} slots={[{ at: brk, text: 'extra' }, { at: brk + 6, text: 'extra' }, { at: brk + 12, text: 'extra' }]} lit={brk} />
        <Sign x={60} y={640} start={wf(scene, 1, 'each clue')}>{S1}</Sign>
        <Chip x={740} y={640} start={wf(scene, 1, 'are extra')} color={VIO} size={56}>Mon: extra</Chip>
        <Chip x={1130} y={640} start={wf(scene, 1, 'are not')} color={RED} soft size={56}>Tue: not extra</Chip>
      </Win>
      <SignOff start={L3 + 4} text="Which weekdays win?" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseQ,
  'sol1-extras': Extras,
  'sol1-fit': Fit,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the blurred month page with a big "?". No weekday heads, no dates.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Does', <span key="w" style={{ color: RED }}>It End?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 510 }}>
      <MonthPage x={0} y={0} w={620} start={-60} />
    </div>
  </ThumbFrame>
);

export type { Scene };
