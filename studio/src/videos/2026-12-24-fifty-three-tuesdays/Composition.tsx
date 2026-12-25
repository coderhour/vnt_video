import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-fifty-three-tuesdays';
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

/** A calendar page: month header, big date, and a weekday slot (a "?" when wd is '?'). */
const Cal: React.FC<{ x: number; y: number; month: string; date: string; wd: string; scale?: number; blurYear?: boolean; start?: number }> = ({ x, y, month, date, wd, scale = 1, blurYear = false, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 400, transform: `scale(${scale * (0.9 + 0.1 * ease(f, start, 12))})`, transformOrigin: '0 0', opacity: ease(f, start, 8), background: '#fff', borderRadius: 28, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', overflow: 'hidden', fontWeight: 900, textAlign: 'center' }}>
      <div style={{ background: RED, color: '#fff', fontSize: 52, padding: '8px 0' }}>{month}{blurYear && <span style={{ filter: 'blur(9px)', marginLeft: 18 }}>????</span>}</div>
      <div style={{ fontSize: 190, lineHeight: 1.1, color: C.ink }}>{date}</div>
      <div style={{ margin: '0 30px 28px', background: wd === '?' ? '#f1f2f6' : '#eef0ff', border: `5px dashed ${wd === '?' ? MET : VIO}`, borderRadius: 18, fontSize: 70, color: wd === '?' ? VIO : C.ink, padding: '2px 0' }}>{wd}</div>
    </div>
  );
};

/** A tally box: marks tick up (no totals) until `end`; or, with `n`, shows the final count. */
const Tally: React.FC<{ x: number; y: number; name: string; start: number; n?: number; nStart?: number; tick?: number }> = ({ x, y, name, start, n, nStart = INF, tick = 4 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const marks = Math.min(24, Math.floor(Math.max(0, f - start) / tick));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 620, boxSizing: 'border-box', background: '#fff', border: `5px solid ${LINE}`, borderRadius: 28, padding: '14px 28px', opacity: ease(f, start, 8), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: VIO, width: 150 }}>{name}</div>
        {n !== undefined && f >= nStart
          ? <div style={{ fontSize: 96, fontWeight: 900, transform: `scale(${pop(f, nStart)})` }}>{n}</div>
          : <div style={{ display: 'flex', gap: 7, height: 80, alignItems: 'center', flexWrap: 'nowrap', width: 385, overflow: 'hidden' }}>
              {Array.from({ length: marks }, (_, i) => <div key={i} style={{ width: 8, height: 60, borderRadius: 4, background: i % 5 === 4 ? MET : C.ink }} />)}
            </div>}
      </div>
    </div>
  );
};

/** A row of week blocks; block i appears between start and start+dur. Extra (violet) blocks come after `n`. */
const Strip: React.FC<{ x: number; y: number; n: number; extra?: number; bw?: number; gap?: number; start: number; dur: number; extraStart?: number; end?: number }> = ({ x, y, n, extra = 0, bw = 31, gap = 2, start, dur, extraStart = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n + extra }, (_, i) => {
        const s = i < n ? start + (i / n) * dur : extraStart + (i - n) * 8;
        if (f < s) return null;
        const v = i >= n;
        return <div key={i} style={{ position: 'absolute', left: x + i * (bw + gap), top: y, width: bw, height: 76, borderRadius: 8, boxSizing: 'border-box', background: v ? VIO : '#fff', border: `4px solid ${v ? VIO : GRN}`, opacity: ease(f, s, 4), transform: `scale(${v ? pop(f, s) : 1})` }} />;
      })}
    </div>
  );
};

/** Underbrace from x1 to x2 at y. */
const Br: React.FC<{ x1: number; x2: number; y: number; label: React.ReactNode; start: number; end?: number; color?: string }> = ({ x1, x2, y, label, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = (x2 - x1) * ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x1, top: y, width: w, borderTop: `7px solid ${color}`, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: x1, top: y - 14, width: 7, height: 20, background: color }} />
      <div style={{ position: 'absolute', left: x1 + w - 7, top: y - 14, width: 7, height: 20, background: color }} />
      <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 500, width: 1000, textAlign: 'center', top: y + 12, fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: ease(f, start + 6, 8) }}>{label}</div>
    </div>
  );
};

/** The weekday ring (Mon at the top, clockwise). The token sits on `from` and hops to each [frame, spot]; `greenAt` turns the last spot green. */
const Ring: React.FC<{ cx: number; cy: number; start: number; from: number; hops: [number, number][]; greenAt?: number; end?: number }> = ({ cx, cy, start, from, hops, greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const R = 215;
  const pos = (i: number) => [cx + R * Math.sin((i * 2 * Math.PI) / 7), cy - R * Math.cos((i * 2 * Math.PI) / 7)];
  let cur = from, prev = from, ts = start;
  hops.forEach(([s, to]) => { if (f >= s) { prev = cur; cur = to; ts = s; } });
  const p = ease(f, ts, 14);
  const [ax, ay] = pos(prev), [bx, by] = pos(cur);
  const tx = ax + (bx - ax) * p, ty = ay + (by - ay) * p;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {DAYS.map((d, i) => {
        const [x, y] = pos(i);
        const g = f >= greenAt && i === cur;
        return (
          <div key={d} style={{ position: 'absolute', left: x - 62, top: y - 62, width: 124, height: 124, borderRadius: '50%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900,
            background: g ? OK : '#fff', color: g ? '#fff' : C.ink, border: `6px solid ${g ? OK : LINE}`, transform: g ? `scale(${1 + 0.12 * Math.min(1, pop(f, greenAt))})` : undefined }}>{d}</div>
        );
      })}
      <div style={{ position: 'absolute', left: tx - 72, top: ty - 72, width: 144, height: 144, boxSizing: 'border-box', borderRadius: '50%', background: 'transparent', border: `10px solid ${VIO}`, boxShadow: '0 6px 18px rgba(123,97,255,0.5)', zIndex: 3, opacity: f >= greenAt ? 0 : 1 }} />
    </div>
  );
};

// ---------- question card + choices ----------
const CH = ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const QCard: React.FC<{ y?: number; w: number; sz: number; m?: number }> = ({ y = 150, w, sz, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In a certain year, there are exactly 53 Tuesdays and exactly 53 Wednesdays. {m >= INF ? <span>On what day of the week is July 4 of that year?</span> : <Mark on={m}>On what day of the week is July 4 of that year?</Mark>}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; w?: number; pulses?: number[]; hi?: number; hiAt?: number }> = ({ x, y, size, w, pulses = [], hi = -1, hiAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...(w ? { width: w, flexWrap: 'wrap', rowGap: 14 } : {}), ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const g = i === hi && f >= hiAt;
        return (
          <div key={i} style={{ background: g ? OK : C.card, color: g ? '#fff' : C.ink, border: `4px solid ${g ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: g ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{g ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = () => (
  <>
    <Cal x={170} y={190} month="JULY" date="4" wd="?" start={0} />
    <Tally x={800} y={200} name="Tue" start={6} />
    <Tally x={800} y={420} name="Wed" start={12} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const pulses = CH.map((_, i) => at(scene, 4, 0.12 + i * 0.16));
  return (
    <>
      <QCard w={1800} sz={52} m={L4} />
      <ChoiceRow x={60} y={400} size={50} pulses={pulses} />
      <Win from={L3} to={L5}>
        <Chip x={420} y={590} start={L3} color={VIO} soft size={64} center>Tue 53</Chip>
        <Chip x={800} y={590} start={at(scene, 2, 0.6)} color={VIO} soft size={64} center>Wed 53</Chip>
      </Win>
      <Chip x={1300} y={590} start={L4} color={GRN} size={64} center>July 4 = ?</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const f = useCurrentFrame();
  return (
    <>
      <Win to={L2}>
        <Cal x={170} y={170} month="JULY " date="4" wd="?" blurYear start={4} />
        <Label x={1100} y={330} start={at(scene, 0, 0.5)} size={60} color={RED} weight={900}>Year: ????</Label>
      </Win>
      <Win from={L2}>
        <Chip x={60} y={160} start={L2} color={VIO} soft size={56}>Tue 53 · Wed 53</Chip>
        <Label x={820} y={176} start={at(scene, 1, 0.1)} size={56} color={MET}>→ a blank calendar</Label>
        {months.map((m, i) => (
          <div key={m} style={{ position: 'absolute', left: 150 + (i % 6) * 290, top: 330 + Math.floor(i / 6) * 190, width: 250, height: 150, boxSizing: 'border-box', borderRadius: 24, background: i === 6 ? '#eef0ff' : '#fff', border: `5px solid ${i === 6 ? VIO : LINE}`, fontSize: 52, fontWeight: 900, color: i === 6 ? VIO : MET, textAlign: 'center', paddingTop: 2, lineHeight: 1.25,
            opacity: ease(f, at(scene, 1, 0.3 + i * 0.03), 8) }}>{m}{i === 6 && <div style={{ fontSize: 48, color: C.ink }}>July 4</div>}</div>
        ))}
      </Win>
    </>
  );
};

const PauseQ: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={410} size={48} w={1240} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const SW = 33;
const Leap: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5] = [1, 2, 3, 4].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const sx = 60;
  const violetX = sx + 52 * SW;
  return (
    <>
      <Win to={L2}>
        <Chip x={560} y={300} start={at(scene, 0, 0.3)} color={GRN} soft size={80} center>365 days</Chip>
        <Chip x={1180} y={300} start={at(scene, 0, 0.62)} color={VIO} size={80} center>366 days</Chip>
        <Label x={560} y={420} start={at(scene, 0, 0.35)} size={52} color={MET}>normal year</Label>
        <Label x={1180} y={420} start={at(scene, 0, 0.68)} size={52} color={VIO}>leap year</Label>
      </Win>
      <Strip x={sx} y={160} n={52} extra={2} start={L2} dur={at(scene, 1, 0.8) - L2} extraStart={L4} />
      <Label x={960} y={250} start={at(scene, 1, 0.82)} end={L3} size={64} weight={900}>52 weeks × 7 = 364 days</Label>
      <Label x={960} y={250} start={L3} end={L4} size={52} color={MET}>52 weeks = 364 days</Label>
      <Win from={L3} to={L4}>
        <Eq x={140} y={360} start={at(scene, 2, 0.1)} tex={T`365 - 364 = 1`} size={72} />
        <Chip x={800} y={372} start={at(scene, 2, 0.3)} color={RED} soft size={52}>✗ one weekday only</Chip>
        <Eq x={140} y={520} start={at(scene, 2, 0.5)} tex={T`366 - 364 = 2`} size={72} />
        <Chip x={800} y={532} start={at(scene, 2, 0.65)} color={OK} soft size={52}>✓ leap year</Chip>
      </Win>
      <Win from={L4}>
        <Label x={violetX - 70} y={252} start={L4} size={48} color={VIO} weight={900}>extra days</Label>
        <Card x={940} y={450} w={900} h={140} start={at(scene, 3, 0.35)} color={VIO} head={<>Dec 30 = Tuesday</>} />
        <Card x={940} y={610} w={900} h={140} start={at(scene, 3, 0.65)} color={VIO} head={<>Dec 31 = Wednesday</>} />
        <Br x1={sx} x2={violetX + 2} y={338 + 0} label="" start={L5} color={GRN} />
      </Win>
      <Win from={L5}>
        <Label x={600} y={356} start={L5} size={60} color={GRN} weight={900}>52 weeks later</Label>
        <Chip x={160} y={500} start={at(scene, 4, 0.55)} color={GRN} size={72}>Jan 1 = Tuesday</Chip>
      </Win>
      {f < 0 && null}
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const mon = [['Jan', '31'], ['Feb', '29'], ['Mar', '31'], ['Apr', '30'], ['May', '31'], ['Jun', '30']];
  const f = useCurrentFrame();
  return (
    <>
      <Win to={L3}>
        {mon.map(([m, d], i) => (
          <div key={m} style={{ position: 'absolute', left: 90 + i * 290, top: 190, width: 250, height: 190, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${LINE}`, textAlign: 'center', fontWeight: 900, opacity: ease(f, at(scene, 0, 0.3 + i * 0.1), 8), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ fontSize: 52, color: MET, paddingTop: 10 }}>{m}</div>
            <div style={{ fontSize: 84, color: VIO, opacity: ease(f, at(scene, 1, 0.04 + i * 0.1), 8), transform: `scale(${pop(f, at(scene, 1, 0.04 + i * 0.1))})` }}>{f >= at(scene, 1, 0.04 + i * 0.1) ? d : ''}</div>
          </div>
        ))}
        <Eq x={960} y={450} start={at(scene, 1, 0.72)} tex={T`31+29+31+30+31+30 = 182`} size={72} center />
      </Win>
      <Eq x={90} y={190} start={L3} tex={T`182 + 3 = 185`} size={68} />
      <Chip x={90} y={310} start={at(scene, 2, 0.15)} end={L4} color={GRN} soft size={52}>July 1</Chip>
      <Chip x={420} y={310} start={at(scene, 2, 0.6)} end={L4} color={VIO} soft size={52}>+3 → July 4</Chip>
      <Chip x={90} y={310} start={L4} color={GRN} soft size={52}>July 1 → July 4</Chip>
      <Eq x={90} y={440} start={L4} tex={T`185 = 26 \times 7 + 3`} size={68} />
      <Label x={90} y={580} start={at(scene, 3, 0.5)} size={52} color={MET} center={false}>26 whole weeks, 3 left over</Label>
      <Ring cx={1450} cy={500} start={L5} from={1} hops={[[at(scene, 4, 0.3), 2], [at(scene, 4, 0.62), 3], [L6 + 12, 4]]} greenAt={L6 + 26} />
      <Label x={1450} y={490} start={L5} end={L6} size={48} color={MET}>start: Tue</Label>
      <Label x={90} y={700} start={at(scene, 4, 0.3)} end={at(scene, 4, 0.62)} size={56} color={VIO} weight={900} center={false}>step 1: Wednesday</Label>
      <Label x={90} y={700} start={at(scene, 4, 0.62)} end={L6} size={56} color={VIO} weight={900} center={false}>step 2: Thursday</Label>
      <Chip x={90} y={700} start={L6 + 24} end={L7} color={OK} size={80}>Friday!</Chip>
      <Chip x={90} y={700} start={L7} color={OK} size={72}>D ✓ Friday</Chip>
      <Confetti x={1750} y={250} start={L6 + 24} seed={7} />
      <Chime start={Math.min(scene.frames - 30, L6 + 30)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const six: [string, string][] = [['Jan', '+3'], ['Feb', '+1'], ['Mar', '+3'], ['Apr', '+2'], ['May', '+3'], ['Jun', '+2']];
  return (
    <>
      <Win to={L2}>
        <Eq x={960} y={220} start={at(scene, 0, 0.2)} tex={T`28 = 4 \times 7`} size={96} center />
        <Label x={960} y={400} start={at(scene, 0, 0.6)} size={60} color={VIO} weight={900}>only the days past 28 matter</Label>
      </Win>
      <Win from={L2} to={L4}>
        <Chip x={90} y={200} start={at(scene, 1, 0.2)} color={GRN} size={64}>31 days → +3</Chip>
        <Chip x={90} y={340} start={at(scene, 1, 0.65)} color={GRN} size={64}>30 days → +2</Chip>
        <Chip x={90} y={480} start={L3} color={VIO} size={64}>Feb: 29 days → +1</Chip>
        <Label x={90} y={620} start={at(scene, 2, 0.4)} size={52} color={MET} center={false}>29 − 28 = 1 extra day</Label>
      </Win>
      <Win from={L4} to={L5}>
        {six.map(([m, v], i) => (
          <div key={m} style={{ position: 'absolute', left: 90 + i * 290, top: 190, width: 250, height: 190, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${LINE}`, textAlign: 'center', fontWeight: 900, opacity: ease(f, at(scene, 3, 0.05 + i * 0.1), 8), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ fontSize: 52, color: MET, paddingTop: 10 }}>{m}</div>
            <div style={{ fontSize: 84, color: VIO }}>{v}</div>
          </div>
        ))}
        <Eq x={960} y={450} start={at(scene, 3, 0.7)} tex={T`3+1+3+2+3+2 = 14 = 2 \times 7`} size={72} center />
      </Win>
      <Win from={L5} to={L6}>
        <Chip x={560} y={300} start={L5} color={GRN} soft size={72} center>Jan 1 · Tuesday</Chip>
        <Label x={960} y={290} start={at(scene, 4, 0.2)} size={96} weight={900}>=</Label>
        <Chip x={1360} y={300} start={at(scene, 4, 0.3)} color={VIO} soft size={72} center>July 1 · Tuesday</Chip>
        <Label x={960} y={470} start={at(scene, 4, 0.6)} size={56} color={MET}>14 days = two whole weeks</Label>
      </Win>
      <Win from={L6}>
        <Chip x={460} y={300} start={L6} color={VIO} soft size={72} center>July 1 · Tuesday</Chip>
        <Label x={880} y={310} start={at(scene, 5, 0.2)} size={72} color={VIO} weight={900}>+3 →</Label>
        <Chip x={1290} y={300} start={at(scene, 5, 0.55)} color={OK} size={72} center>July 4 · Friday</Chip>
        <Confetti x={1290} y={240} start={at(scene, 5, 0.55)} seed={11} />
        <Chime start={Math.min(scene.frames - 30, at(scene, 5, 0.8))} />
      </Win>
      <Chip x={90} y={640} start={L7} color={GRN} soft size={56}>jump over whole months</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5] = [1, 2, 3, 4].map((i) => at(scene, i));
  return (
    <>
      <Card x={60} y={150} w={880} h={230} start={0} head="A  Tuesday ✗" sub="that's Jan 1, not July 4" />
      <Card x={980} y={150} w={880} h={230} start={L2} head="B  Wednesday ✗" sub="that's July 2" />
      <Card x={60} y={410} w={880} h={230} start={L3} head="C  Thursday ✗" sub="no Feb 29: only 184 steps" />
      <Card x={980} y={410} w={880} h={230} start={L4} head="E  Saturday ✗" sub="186 steps: one too many" />
      <Eq x={960} y={690} start={L5} tex={T`\text{day } 186 - \text{day } 1 = 185 \text{ steps}`} size={64} center />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Tally x={90} y={170} name="Sat" start={4} n={53} nStart={at(scene, 0, 0.45)} />
    <Tally x={90} y={380} name="Sun" start={10} n={53} nStart={at(scene, 0, 0.7)} />
    <Cal x={1050} y={180} month="MARCH" date="1" wd="?" start={at(scene, 1, 0.1)} />
  </>
);

const PauseV: SceneComponent = ({ scene }) => (
  <>
    <Tally x={60} y={170} name="Sat" start={0} n={53} nStart={0} />
    <Tally x={60} y={380} name="Sun" start={0} n={53} nStart={0} />
    <Chip x={60} y={600} start={0} color={GRN} size={64}>March 1 = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const [L2, L3, L4] = [1, 2, 3].map((i) => at(scene, i));
  return (
    <>
      <Chip x={90} y={170} start={at(scene, 0, 0.2)} color={VIO} soft size={56}>leap year</Chip>
      <Chip x={90} y={280} start={at(scene, 0, 0.7)} color={GRN} size={56}>Jan 1 = Saturday</Chip>
      <Eq x={90} y={410} start={L2} tex={T`\text{Jan } {+}3 \quad \text{Feb } {+}1`} size={60} />
      <Eq x={90} y={520} start={at(scene, 1, 0.6)} tex={T`3 + 1 = 4`} size={72} />
      <Ring cx={1450} cy={500} start={L3} from={5} hops={[[at(scene, 2, 0.35), 6], [at(scene, 2, 0.55), 0], [at(scene, 2, 0.75), 1], [L4 + 12, 2]]} greenAt={L4 + 26} />
      <Label x={1450} y={490} start={L3} end={L4} size={48} color={MET}>Saturday</Label>
      <Chip x={90} y={660} start={L4 + 24} color={OK} size={80}>March 1 = Wednesday</Chip>
      <Confetti x={1750} y={250} start={L4 + 24} seed={5} />
      <Chime start={Math.min(scene.frames - 30, L4 + 30)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const [L2, L3] = [1, 2].map((i) => at(scene, i));
  return (
    <>
      <Win to={L2}>
        <Strip x={60} y={200} n={52} extra={2} start={at(scene, 0, 0.1)} dur={50} extraStart={at(scene, 0, 0.4)} />
        <Label x={918} y={310} start={at(scene, 0, 0.15)} size={56} color={GRN} weight={900}>52 weeks</Label>
        <Label x={1380} y={310} start={at(scene, 0, 0.45)} size={56} color={VIO} weight={900} center={false}>1 or 2 extra days</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={960} y={260} start={L2} color={GRN} soft size={72} center>days ÷ 7</Chip>
        <Chip x={960} y={420} start={at(scene, 1, 0.5)} color={VIO} size={72} center>keep the remainder</Chip>
      </Win>
      <SignOff start={L3 + 4} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseQ,
  'sol1-leap': Leap,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a calendar page, weekday unknown. No answer, no ring.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="w" style={{ color: VIO }}>weekday?</span>]}>
    <div style={{ position: 'relative', width: 560, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 500, background: '#fff', borderRadius: 36, boxShadow: '0 14px 40px rgba(30,40,80,0.2)', overflow: 'hidden', fontWeight: 900, textAlign: 'center' }}>
        <div style={{ background: RED, color: '#fff', fontSize: 72, padding: '10px 0' }}>JULY</div>
        <div style={{ fontSize: 250, lineHeight: 1.1 }}>4</div>
        <div style={{ margin: '0 36px 34px', background: '#f1f2f6', border: `7px dashed ${MET}`, borderRadius: 24, fontSize: 110, color: VIO }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
