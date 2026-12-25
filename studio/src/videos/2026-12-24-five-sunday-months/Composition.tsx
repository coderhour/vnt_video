import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-sunday-months';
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
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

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

/** Red or green card with a big headline and a small line under it. */
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; head: React.ReactNode; sub?: React.ReactNode }> = ({ x, y, w, h, start, color = RED, head, sub }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '16px 30px', opacity: ease(f, start, 8), transform: `scale(${0.96 + 0.04 * ease(f, start, 10)})` }}>
      <div style={{ fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{head}</div>
      {sub && <div style={{ fontSize: 48, fontWeight: 800, marginTop: 8, whiteSpace: 'nowrap' }}>{sub}</div>}
    </div>
  );
};


const MON = [
  ['Jan', 31, 'Fri', 3], ['Feb', 28, 'Mon', 7], ['Mar', 31, 'Mon', 7], ['Apr', 30, 'Thu', 4], ['May', 31, 'Sat', 2], ['Jun', 30, 'Tue', 6],
  ['Jul', 31, 'Thu', 4], ['Aug', 31, 'Sun', 1], ['Sep', 30, 'Wed', 5], ['Oct', 31, 'Fri', 3], ['Nov', 30, 'Mon', 7], ['Dec', 31, 'Wed', 5],
] as const;
const YES = [0, 4, 7, 9]; // Jan, May, Aug, Oct
const YES29 = [0, 3, 6, 9, 11]; // Jan, Apr, Jul, Oct, Dec

type St = 'blank' | 'name' | 'tick' | 'grey' | 'cur' | 'lit' | 'red';
const STY: Record<St, { b: string; bg: string; fg: string }> = {
  blank: { b: LINE, bg: '#fff', fg: MET },
  name: { b: LINE, bg: '#fff', fg: MET },
  tick: { b: OK, bg: '#eafaf0', fg: C.ink },
  grey: { b: LINE, bg: '#f6f7fa', fg: MET },
  cur: { b: VIO, bg: '#eef0ff', fg: C.ink },
  lit: { b: OK, bg: '#eafaf0', fg: C.ink },
  red: { b: RED, bg: '#fff', fg: RED },
};
const MCard: React.FC<{ x: number; y: number; w: number; h: number; start?: number; name?: string; l2?: React.ReactNode; st: St; op?: number; sc?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, name, l2, st, op = 1, sc = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = STY[st];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: s.bg, border: `${st === 'tick' || st === 'lit' ? 7 : 5}px solid ${s.b}`, textAlign: 'center', fontWeight: 900, color: s.fg,
      opacity: ease(f, start, 8) * op, transform: `scale(${sc})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 48, paddingTop: 8, lineHeight: 1.2 }}>{name}</div>
      {l2 !== undefined && <div style={{ fontSize: 48, lineHeight: 1.2, color: st === 'blank' || st === 'name' ? MET : s.fg }}>{l2}</div>}
      {children}
    </div>
  );
};
const gp = (i: number, cols: number, x0: number, y0: number, w: number, h: number, gx: number, gy: number): [number, number] => [x0 + (i % cols) * (w + gx), y0 + Math.floor(i / cols) * (h + gy)];

const Sun: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <div style={{ position: 'relative', width: size, height: size, ...style }}>
    {Array.from({ length: 8 }, (_, i) => (
      <div key={i} style={{ position: 'absolute', left: size / 2 - size * 0.045, top: 0, width: size * 0.09, height: size * 0.2, borderRadius: size * 0.045, background: '#ffb703', transformOrigin: `50% ${size / 2}px`, transform: `rotate(${i * 45}deg)` }} />
    ))}
    <div style={{ position: 'absolute', left: size * 0.22, top: size * 0.22, width: size * 0.56, height: size * 0.56, borderRadius: '50%', background: '#ffd23f', border: `${size * 0.04}px solid #ffb703`, boxSizing: 'border-box' }} />
  </div>
);

/** Day strip: days 1..28 as 4 rows of 7, extras 29..31 in row 5. */
const DayStrip: React.FC<{ x: number; y: number; start: number; extraAt?: number; sunAt?: number; hiAt?: number; hi?: number; rowLit?: number }> = ({ x, y, start, extraAt = INF, sunAt = INF, hiAt = INF, hi = 3, rowLit = INF }) => {
  const f = useCurrentFrame();
  const n = f >= extraAt ? 31 : 28;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const d = i + 1, col = i % 7, row = Math.floor(i / 7);
        const sun = f >= sunAt && col === 0 && row < 4;
        const ex = d > 28;
        const hl = f >= hiAt && d <= hi;
        const lit = f >= rowLit && ex;
        const s = ex ? extraAt : start + i * 0.6;
        return (
          <div key={d} style={{ position: 'absolute', left: x + col * 104, top: y + row * 104, width: 96, height: 96, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
            background: hl ? '#eafaf0' : sun ? '#eef0ff' : lit ? '#eef0ff' : '#fff', color: ex ? (lit ? VIO : C.ink) : C.ink, border: `5px solid ${hl ? OK : sun || ex ? VIO : LINE}`, opacity: ease(f, s, 6), transform: ex ? `scale(${pop(f, extraAt + (d - 29) * 4)})` : undefined }}>{d}</div>
        );
      })}
    </>
  );
};

const CH = ['3', '4', '5', '6', '7'];
const QCard: React.FC<{ w: number; sz: number; m?: number; y?: number }> = ({ w, sz, m = INF, y = 150 }) => {
  const f = useCurrentFrame();
  const q = 'How many months of 2027 have five Sundays?';
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In the year 2027, January 1 is a Friday, and the year is not a leap year. {m >= INF ? <span>{q}</span> : <Mark on={m}>{q}</Mark>}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; hi?: number; hiAt?: number }> = ({ x, y, size, pulses = [], hi = -1, hiAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const g = i === hi && f >= hiAt;
        return (
          <div key={i} style={{ background: g ? OK : C.card, color: g ? '#fff' : C.ink, border: `4px solid ${g ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: g ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{g ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// 12 cards, 6 x 2 (compact)
const Cards12: React.FC<{ y: number; h?: number; start?: number; names?: boolean; st?: (i: number) => St; l2?: (i: number) => React.ReactNode; stagger?: number }> = ({ y, h = 100, start = 0, names = true, st = () => 'name', l2, stagger = 0.4 }) => (
  <>
    {MON.map(([m], i) => {
      const [x, yy] = gp(i, 6, 70, y, 280, h, 20, 20);
      return <MCard key={m} x={x} y={yy} w={280} h={h} start={start + Math.round(i * stagger)} name={names ? m : ''} l2={l2?.(i)} st={st(i)} />;
    })}
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const pos: [number, number][] = [[40, 40], [200, 40], [360, 40], [120, 200], [280, 200]];
  return (
    <>
      <div style={{ position: 'absolute', left: 170, top: 180, width: 560, height: 470, background: '#fff', borderRadius: 32, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', overflow: 'hidden', opacity: ease(f, 0, 8) }}>
        <div style={{ background: RED, height: 40 }} />
        <div style={{ position: 'relative' }}>
          {pos.map(([x, y], i) => <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, 8 + i * 6)})` }}><Sun size={170} /></div>)}
        </div>
      </div>
      <Chip x={1000} y={330} start={20} color={VIO} soft size={120}>2027</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const pulses = CH.map((_, i) => at(scene, 4, 0.12 + i * 0.16));
  return (
    <>
      <QCard w={1800} sz={52} m={L4} />
      <ChoiceRow x={60} y={350} size={48} pulses={pulses} />
      <Chip x={70} y={460} start={L3} color={VIO} soft size={56}>January 1: Friday</Chip>
      <Chip x={620} y={460} start={at(scene, 2, 0.55)} color={GRN} soft size={56}>not a leap year</Chip>
      <Cards12 y={580} start={L4} />
      {L5 < 0 && null}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={180} start={at(scene, 0, 0.1)} end={L2} size={72} color={GRN} weight={900}>How many months?</Label>
      <Chip x={960} y={170} start={L2} color={VIO} soft size={64} center>January 1 = Friday</Chip>
      <Cards12 y={330} h={150} stagger={0} st={(i) => 'name'} />
      <MCard x={70} y={330} w={280} h={150} start={L2} name="Jan" l2="Fri" st="cur" />
    </>
  );
};

const PauseQ: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} />
    <ChoiceRow x={60} y={500} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Rule: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5] = [1, 2, 3, 4].map((i) => at(scene, i));
  return (
    <>
      <DayStrip x={80} y={170} start={0} extraAt={L2} sunAt={at(scene, 0, 0.5)} hiAt={L4} hi={3} rowLit={L2} />
      <Label x={1000} y={176} start={at(scene, 0, 0.5)} size={56} color={VIO} weight={900} center={false}>4 full weeks: 4 Sundays</Label>
      <Label x={1000} y={590} start={L2} end={L3} size={56} color={VIO} weight={900} center={false}>day 29, 30, 31 ...</Label>
      <Win from={L3}>
        <Chip x={1000} y={270} start={L3} color={VIO} soft size={56}>29 → 1</Chip>
        <Chip x={1290} y={270} start={at(scene, 2, 0.3)} color={VIO} soft size={56}>30 → 2</Chip>
        <Chip x={1580} y={270} start={at(scene, 2, 0.6)} color={VIO} soft size={56}>31 → 3</Chip>
      </Win>
      <Chip x={1000} y={430} start={L4} color={GRN} size={52}>31 days → by day 3</Chip>
      <Chip x={1000} y={550} start={L5} color={GRN} size={52}>30 days → by day 2</Chip>
      <Chip x={1000} y={670} start={at(scene, 4, 0.45)} color={RED} soft size={52}>February: 28 days, out</Chip>
    </>
  );
};

const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill = [at(scene, 0, 0.15), at(scene, 1, 0.5), at(scene, 2, 0.35), at(scene, 4, 0.1), at(scene, 4, 0.55), at(scene, 5, 0.1), at(scene, 5, 0.55), at(scene, 6, 0.1), at(scene, 6, 0.55), at(scene, 7, 0.1), at(scene, 7, 0.55), at(scene, 8, 0.1)];
  const rise = at(scene, 8, 0.6), L10 = at(scene, 9), L11 = at(scene, 10);
  return (
    <>
      {MON.map(([m, d, wd, sun], i) => {
        const [x, y] = gp(i, 4, 60, 150, 340, 205, 16, 18);
        const filled = f >= fill[i];
        const ok = YES.includes(i);
        const st: St = !filled ? 'name' : ok ? 'tick' : 'grey';
        const r = f >= rise;
        return <MCard key={m} x={x} y={y} w={340} h={205} name={filled ? `${m} ${d} · ${wd}` : m} l2={filled ? (i === 1 ? '28 days: out' : `1st Sun: ${sun}`) : undefined} st={st} op={r && !ok ? 0.3 : 1} sc={r && ok ? 1.04 : 1}>
          {filled && ok && <div style={{ fontSize: 56, color: OK, lineHeight: 1 }}>✓</div>}
        </MCard>;
      })}
      <Eq x={1480} y={150} start={at(scene, 1, 0.1)} tex={T`31 = 28 + 3`} size={56} />
      <Chip x={1490} y={290} start={at(scene, 3, 0.45)} color={VIO} soft size={48}>31 days: +3</Chip>
      <Chip x={1490} y={405} start={at(scene, 3, 0.7)} color={VIO} soft size={48}>30 days: +2</Chip>
      <Chip x={1490} y={560} start={L10} color={OK} size={64}>4 months</Chip>
      <Chip x={1490} y={690} start={L11} color={OK} size={64}>B ✓</Chip>
      <Confetti x={1700} y={460} start={L10} seed={3} />
      <Chime start={Math.min(scene.frames - 30, L10 + 20)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.35), dur = at(scene, 0, 0.95) - t0;
  const move = at(scene, 3, 0.5);
  return (
    <>
      {Array.from({ length: 52 }, (_, i) => {
        const s = t0 + (i / 52) * dur;
        const gone = f >= move && i < 48;
        const extra = i >= 48 && f >= L5;
        return <div key={i} style={{ position: 'absolute', left: 62 + i * 34, top: 160, width: 28, height: 28, borderRadius: '50%', background: extra ? OK : gone ? '#e7e9f0' : GRN, border: extra ? `4px solid ${OK}` : 'none', boxSizing: 'border-box', opacity: ease(f, s, 4) * (gone ? 0.6 : 1) }} />;
      })}
      <Win from={L2} to={L5 > 0 ? L4 : INF}>
        <Eq x={90} y={250} start={L2} tex={T`365 = 52 \times 7 + 1`} size={72} />
        <Chip x={90} y={380} start={at(scene, 1, 0.55)} color={VIO} soft size={56}>extra day: December 31</Chip>
        <Chip x={830} y={380} start={L3} color={VIO} soft size={52}>52 full weeks: Fri to Thu, then Friday</Chip>
        <Chip x={90} y={500} start={L3} color={VIO} size={60}>Friday 53</Chip>
        <Chip x={560} y={500} start={at(scene, 2, 0.55)} color={GRN} size={60}>Sunday 52</Chip>
      </Win>
      <Win from={L4}>
        <Eq x={90} y={205} start={at(scene, 3, 0.15)} tex={T`12 \times 4 = 48`} size={72} />
        {MON.map(([m], i) => {
          const [x, y] = gp(i, 6, 70, 315, 280, 130, 20, 20);
          const s = at(scene, 3, 0.35 + i * 0.045);
          const five = f >= at(scene, 5, 0.2 + YES.indexOf(i) * 0.12) && YES.includes(i);
          return (
            <MCard key={m} x={x} y={y} w={280} h={130} start={s} name={m} st={five ? 'lit' : 'name'}>
              <div style={{ position: 'absolute', left: 38, top: 78, display: 'flex', gap: 14 }}>
                {[0, 1, 2, 3].map((k) => <div key={k} style={{ width: 28, height: 28, borderRadius: '50%', background: GRN, transform: `scale(${pop(f, s + 4 + k * 3)})` }} />)}
                {five && <div style={{ width: 28, height: 28, borderRadius: '50%', background: OK, transform: `scale(${pop(f, at(scene, 5, 0.2 + YES.indexOf(i) * 0.12))})` }} />}
              </div>
            </MCard>
          );
        })}
      </Win>
      <Eq x={90} y={600} start={L5} tex={T`52 - 48 = 4`} size={72} />
      <Chip x={700} y={610} start={at(scene, 4, 0.55)} color={RED} soft size={52}>six Sundays need 36 days</Chip>
      <Chip x={90} y={720} start={at(scene, 5, 0.7)} color={GRN} soft size={52}>Only need how many? Count the year.</Chip>
      <Chime start={Math.min(scene.frames - 30, at(scene, 5, 1))} />
      {L6 < 0 && null}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5] = [1, 2, 3, 4].map((i) => at(scene, i));
  const seven = [0, 2, 4, 6, 7, 9, 11];
  const bad: Record<number, string> = { 2: 'Sun 7', 6: 'Sun 4', 11: 'Sun 5' };
  const f = useCurrentFrame();
  return (
    <>
      <Label x={60} y={150} start={0} size={52} color={RED} weight={900} center={false}>E  seven ✗</Label>
      {seven.map((mi, k) => {
        const [x] = gp(k, 7, 60, 0, 240, 150, 10, 0);
        const b = bad[mi] && f >= L2;
        return <MCard key={mi} x={x} y={220} w={240} h={150} start={at(scene, 0, 0.2 + k * 0.08)} name={MON[mi][0]} l2={b ? bad[mi] : undefined} st={b ? 'red' : 'name'} />;
      })}
      <Card x={60} y={410} w={580} h={280} start={L3} head="C  five ✗" sub={<>53 − 48 = 5</>} />
      <Card x={670} y={410} w={580} h={280} start={L4} head="A  three ✗" sub={<>48 + 3 = 51</>} />
      <Card x={1280} y={410} w={580} h={280} start={L5} head="D  six ✗" sub={<>48 + 6 = 54</>} />
      <Label x={96} y={610} start={at(scene, 2, 0.5)} size={48} color={MET} center={false}>53: Friday only</Label>
      <Label x={706} y={610} start={at(scene, 3, 0.4)} size={48} color={MET} center={false}>one month missed</Label>
      <Label x={1316} y={610} start={at(scene, 4, 0.4)} size={48} color={MET} center={false}>too many Sundays</Label>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={70} y={170} start={at(scene, 0, 0.15)} color={VIO} soft size={60}>2029: January 1 is a Monday</Chip>
    <Chip x={70} y={290} start={at(scene, 0, 0.6)} color={GRN} soft size={60}>not a leap year</Chip>
    <Label x={70} y={410} start={at(scene, 1, 0.3)} size={60} color={GRN} weight={900} center={false}>How many months have five Mondays?</Label>
    <Cards12 y={540} h={110} start={at(scene, 1, 0.2)} names={false} />
  </>
);

const PauseV: SceneComponent = ({ scene }) => (
  <>
    <Chip x={70} y={170} start={0} color={VIO} soft size={60}>2029: January 1 is a Monday</Chip>
    <Chip x={70} y={290} start={0} color={GRN} soft size={60}>not a leap year</Chip>
    <Label x={70} y={410} start={0} size={60} color={GRN} weight={900} center={false}>How many months have five Mondays?</Label>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const [L2, L3, L4] = [1, 2, 3].map((i) => at(scene, i));
  return (
    <>
      <Eq x={70} y={160} start={at(scene, 0, 0.2)} tex={T`365 = 52 \times 7 + 1`} size={72} />
      <Chip x={820} y={165} start={at(scene, 0, 0.6)} color={VIO} soft size={52}>December 31 = Monday</Chip>
      <Chip x={70} y={270} start={at(scene, 1, 0.15)} color={VIO} size={56}>53 Mondays</Chip>
      <Chip x={520} y={270} start={at(scene, 1, 0.55)} color={GRN} soft size={56}>48 used</Chip>
      <Win to={L4}><Eq x={70} y={370} start={L3} tex={T`53 - 48 = ?`} size={72} /></Win>
      <Win from={L4}>
        <Eq x={70} y={370} start={L4} tex={T`53 - 48 = 5`} size={72} color={OK} />
        <Chip x={620} y={380} start={L4} color={OK} size={64}>5 months</Chip>
      </Win>
      <Cards12 y={520} h={100} start={L4} stagger={0.3} st={(i) => 'name'} />
      {YES29.map((mi) => {
        const [x, y] = gp(mi, 6, 70, 520, 280, 100, 20, 20);
        return <MCard key={mi} x={x} y={y} w={280} h={100} start={L4 + 12} name={MON[mi][0]} st="lit" />;
      })}
      <Confetti x={1700} y={330} start={L4} seed={9} />
      <Chime start={Math.min(scene.frames - 30, L4 + 50)} />
      {L2 < 0 && null}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const [L2, L3] = [1, 2].map((i) => at(scene, i));
  return (
    <>
      <Win to={L3}>
        <DayStrip x={80} y={170} start={0} extraAt={at(scene, 0, 0.3)} rowLit={at(scene, 0, 0.5)} />
        <Label x={1000} y={300} start={at(scene, 0, 0.5)} size={60} color={VIO} weight={900} center={false}>days past 28: a fifth one</Label>
        <Chip x={1000} y={480} start={L2} color={GRN} size={60}>Sundays in the year − 48</Chip>
      </Win>
      <SignOff start={L3 + 4} text="Enjoy those extra Sundays!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseQ,
  'sol1-rule': Rule,
  'sol1-walk': Walk,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a blank month card, a fifth sun hanging over the edge. No month name, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Squeeze In', <span key="w" style={{ color: RED }}>Another?</span>]}>
    <div style={{ position: 'relative', width: 600, height: 560 }}>
      <div style={{ position: 'absolute', left: 20, top: 40, width: 440, height: 440, background: '#fff', borderRadius: 36, boxShadow: '0 14px 40px rgba(30,40,80,0.2)', overflow: 'hidden' }}>
        <div style={{ background: RED, height: 80 }} />
      </div>
      {[[50, 150], [160, 150], [270, 150], [100, 290]].map(([x, y], i) => <Sun key={i} size={140} style={{ position: 'absolute', left: x, top: y }} />)}
      <Sun size={140} style={{ position: 'absolute', left: 410, top: 300, transform: 'rotate(-14deg)' }} />
    </div>
  </ThumbFrame>
);

export type { Scene };
