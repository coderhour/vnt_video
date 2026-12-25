import { interpolate, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cal-catches-both';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // Amy
const VIO = '#7b61ff'; // Ben
const AMB = '#f59e0b'; // Cal
const OK = C.green;
const RED = C.red;
const COLS = [GRN, VIO, AMB];
const NAMES = ['Amy', 'Ben', 'Cal'];
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;
const lerp = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], clamp);

// ---------- building blocks ----------
type Part = [string, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number; color?: string }> = ({ x, y, parts, size = 60, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the road: three lanes, one start line, one flag ----------
const Y0 = 250, GAP = 95, LH = 84; // first lane centre, lane spacing, lane height
const X0 = 280; // start line
const LEN = 1440; // start to flag (120 km = 12 px/km in the first ride, 72 km = 20 px/km in the variant)

type RoadProps = {
  pos?: (number | null)[]; // rider x offsets from the start line, px
  y0?: number; gap?: number; h?: number; r?: number;
  laneOp?: number[];
  flag?: number; // frame the flag drops (undefined = no flag)
  below?: boolean; // flag label under the lanes
  bars?: number; // frame the three equal start→flag bars grow
};
const Road: React.FC<RoadProps> = ({ pos = [0, 0, 0], y0 = Y0, gap = GAP, h = LH, r = 38, laneOp = [1, 1, 1], flag, below = false, bars }) => {
  const f = useCurrentFrame();
  const cy = (i: number) => y0 + i * gap;
  const drop = flag === undefined ? 0 : ease(f, flag, 14);
  const top = cy(0) - h / 2, bot = cy(2) + h / 2;
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: cy(i) - h / 2, width: 1920, height: h, opacity: laneOp[i] }}>
          <div style={{ position: 'absolute', left: X0 - 60, top: 0, width: LEN + 120, height: h, borderRadius: h / 2, background: '#e9ecf4' }} />
          {bars !== undefined && <div style={{ position: 'absolute', left: X0, top: h / 2 - 9, width: LEN * ease(f, bars + i * 8, 22), height: 18, borderRadius: 9, background: COLS[i] }} />}
          <div style={{ position: 'absolute', left: 50, top: h / 2 - 32, fontSize: 48, fontWeight: 800, color: COLS[i], lineHeight: '64px' }}>{NAMES[i]}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: X0 - 2, top: top - 14, width: 0, height: bot - top + 28, borderLeft: '4px dashed #9aa3b8' }} />
      {flag !== undefined && f >= flag && (
        <div style={{ opacity: drop, transform: `translateY(${(1 - drop) * -50}px)` }}>
          <div style={{ position: 'absolute', left: X0 + LEN - 3, top: top - 30, width: 0, height: bot - top + 50, borderLeft: '6px solid #555' }} />
          <div style={{ position: 'absolute', left: X0 + LEN + 3, top: top - 30, width: 0, height: 0, borderTop: '28px solid transparent', borderBottom: '28px solid transparent', borderLeft: `70px solid ${RED}` }} />
          <div style={{ position: 'absolute', left: X0 + LEN, top: below ? bot + 20 : top - 105, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>same spot</div>
        </div>
      )}
      {[0, 1, 2].map((i) => {
        const p = pos[i];
        if (p === null || p === undefined) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: X0 + p - r, top: cy(i) - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: COLS[i], color: '#fff', fontSize: Math.round(r * 1.2), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.25)', opacity: laneOp[i] < 1 ? 0.5 : 1 }}>
            {NAMES[i][0]}
          </div>
        );
      })}
    </>
  );
};

/** "Amy's hour N" counter, top left. */
const Hour: React.FC<{ start: number; hours: number; end?: number }> = ({ start, hours, end = INF }) => (
  <Chip x={60} y={125} start={start} end={end} color={GRN} soft size={52}>Amy's hour {Math.floor(hours + 0.001)}</Chip>
);

/** A dimension line under the lanes from the start line to the flag, with a label ("120 km"). */
const Span: React.FC<{ start: number; label: string }> = ({ start, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const y = Y0 + 2 * GAP + LH / 2 + 36;
  return (
    <>
      <div style={{ position: 'absolute', left: X0, top: y - 4, width: LEN * ease(f, start, 18), height: 8, borderRadius: 4, background: C.ink }} />
      <div style={{ position: 'absolute', left: X0 - 4, top: y - 18, width: 8, height: 36, background: C.ink }} />
      <div style={{ position: 'absolute', left: X0 + LEN - 4, top: y - 18, width: 8, height: 36, background: C.ink, opacity: ease(f, start + 12, 6) }} />
      <Label x={X0 + LEN / 2} y={y - 36} start={start + 8} size={52}><span style={{ background: C.bg, padding: '0 22px' }}>{label}</span></Label>
    </>
  );
};

// ---------- question card and choices ----------
const Q = 'Three cyclists ride in the same direction along a straight road from the same starting point. Amy leaves first and rides at 20 kilometers per hour. Ben leaves 2 hours later and rides at 30 kilometers per hour. Cal leaves 3 hours after Amy. At the moment Ben catches Amy, Cal catches both of them at the same spot. How fast does Cal ride, in kilometers per hour?';
const QCard: React.FC<{ y?: number; w: number; sz: number }> = ({ y = 130, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      {Q}
    </div>
  );
};
const CH = ['20', '24', '30', '40', '60'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arrive = scene.frames - 24;
  const go = [4, 30, 56];
  const pos = go.map((g) => lerp(f, g, arrive, 0, LEN));
  return (
    <>
      <Road pos={pos} flag={0} />
      <Chip x={X0 + 250} y={Y0 + 2 * GAP + 60} start={at(scene, 0, 0.45)} color={AMB} soft size={52}>? km/h</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 5, 0.5 + k * 0.1));
  const run = [0, 1, 2].map((i) => lerp(f, at(scene, 4, 0.35 + i * 0.05), at(scene, 4, 0.85), 0, LEN));
  const L5 = at(scene, 5);
  const h = 80, y0 = 460, gap = 85;
  const cy = (i: number) => y0 + i * gap - 38;
  return (
    <>
      <QCard w={1800} sz={40} />
      <Road pos={run} y0={y0} gap={gap} h={h} r={36} flag={at(scene, 4, 0.1)} below />
      <Chip x={X0 + 60} y={cy(0)} start={at(scene, 1, 0.55)} end={at(scene, 4, 0.3)} color={GRN} soft size={44}>20 km/h</Chip>
      <Chip x={X0 + 60} y={cy(1)} start={at(scene, 2, 0.3)} end={at(scene, 4, 0.3)} color={VIO} soft size={44}>2 h later</Chip>
      <Chip x={X0 + 330} y={cy(1)} start={at(scene, 2, 0.75)} end={at(scene, 4, 0.3)} color={VIO} soft size={44}>30 km/h</Chip>
      <Chip x={X0 + 60} y={cy(2)} start={at(scene, 3, 0.4)} end={at(scene, 4, 0.3)} color={AMB} soft size={44}>3 h after Amy</Chip>
      <Chip x={X0 + 700} y={cy(2)} start={L5 + 8} color={AMB} size={44}>? km/h</Chip>
      <ChoiceRow x={60} y={730} size={48} pulses={pulses} start={L5} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const cy = (i: number) => Y0 + i * GAP - 37;
  return (
    <>
      <Road pos={[0, 0, 0]} bars={at(scene, 2, 0.3)} flag={0} />
      <Chip x={X0 + 70} y={cy(0)} start={at(scene, 1, 0.3)} color={GRN} soft size={48}>20 km/h</Chip>
      <Chip x={X0 + 70} y={cy(1)} start={at(scene, 1, 0.45)} color={VIO} soft size={48}>30 km/h</Chip>
      <Chip x={X0 + 70} y={cy(2)} start={at(scene, 1, 0.6)} color={AMB} size={48}>? km/h</Chip>
      <Label x={1000} y={560} start={at(scene, 2, 0.4)} size={60}>Same distance, different times</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={40} y={130} />
    <ChoiceRow x={60} y={640} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: find the meeting spot ----------
const SolCatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [at(scene, 1, 0.15), at(scene, 1, 0.8), at(scene, 4, 0.05), at(scene, 4, 0.8)], [0, 2, 2, 6], clamp);
  const pos = [240 * t, 360 * Math.max(0, t - 2), 0];
  const calOp = 1 - 0.7 * ease(f, at(scene, 0, 0.35), 14);
  const L4 = at(scene, 4), L5 = at(scene, 5);
  return (
    <>
      <Road pos={pos} laneOp={[1, 1, calOp]} flag={at(scene, 4, 0.8)} />
      <Hour start={at(scene, 1, 0.05)} hours={t} />
      <Chip x={X0 + 300} y={125} start={at(scene, 1, 0.8)} end={L4} color={GRN} soft size={48}>40 km ahead</Chip>
      <EqSplit x={100} y={600} end={L4} parts={[[T`2 \times 20`, at(scene, 1, 0.3)], [T`= 40`, at(scene, 1, 0.6)]]} />
      <EqSplit x={100} y={675} end={L4} parts={[[T`30 - 20 = 10`, at(scene, 2, 0.5)]]} />
      <Chip x={620} y={677} start={at(scene, 2, 0.75)} end={L4} color={VIO} soft size={48}>10 km gained per hour</Chip>
      <EqSplit x={100} y={750} end={L4} parts={[[T`40 \div 10 = 4`, at(scene, 3, 0.4)]]} />
      <Chip x={1260} y={752} start={at(scene, 3, 0.75)} end={L4} color={VIO} size={48}>4 hours</Chip>
      <EqSplit x={100} y={600} end={L5} parts={[[T`4 \times 30`, at(scene, 4, 0.35)], [T`= 120`, at(scene, 4, 0.8)]]} />
      <Span start={at(scene, 4, 0.8)} label="120 km" />
      <EqSplit x={100} y={600} parts={[[T`2 + 4 = 6`, at(scene, 5, 0.2)]]} />
      <EqSplit x={100} y={675} parts={[[T`6 \times 20 = 120`, at(scene, 5, 0.55)]]} />
      <Chip x={560} y={677} start={at(scene, 5, 0.85)} color={OK} size={48}>✓ matches</Chip>
    </>
  );
};

const SolCal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3), end = endOf(scene, 3);
  const cal = lerp(f, at(scene, 2, 0.35), end, 0, LEN);
  const calOp = 0.3 + 0.7 * ease(f, at(scene, 0, 0.2), 14);
  return (
    <>
      <Road pos={[LEN, LEN, cal]} laneOp={[1, 1, calOp]} flag={0} />
      <Span start={at(scene, 0, 0.3)} label="120 km" />
      <EqSplit x={100} y={600} parts={[[T`6 - 3 = 3`, at(scene, 1, 0.5)]]} />
      <Chip x={560} y={602} start={at(scene, 1, 0.8)} color={AMB} soft size={48}>Cal rides 3 hours</Chip>
      <EqSplit x={100} y={675} parts={[[T`120 \div 3`, at(scene, 2, 0.3)], [T`= 40`, L3 + 6]]} />
      <Confetti x={1560} y={700} start={end} seed={5} />
      <Badge x={1560} y={700} value="D" sub="40 km/h" start={L3 + 8} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: compare the times ----------
const PW = 300; // one "part" of time
const TimeBar: React.FC<{ i: number; parts: number; start: number; label?: string; labelAt?: number }> = ({ i, parts, start, label, labelAt = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = parts * PW * ease(f, start, 18);
  const y = Y0 + i * GAP - 33;
  const n = Math.ceil(parts);
  return (
    <>
      <div style={{ position: 'absolute', left: X0, top: y, width: w, height: 66, boxSizing: 'border-box', borderRadius: 14, background: COLS[i], opacity: 0.9 }} />
      {Array.from({ length: n - 1 }, (_, k) => (k + 1) * PW).filter((x) => x < w).map((x) => <div key={x} style={{ position: 'absolute', left: X0 + x - 2, top: y, width: 4, height: 66, background: '#fff' }} />)}
      {label && <Label x={X0 + parts * PW + 30} y={y + 2} center={false} start={labelAt} color={COLS[i]} size={52}>{label}</Label>}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4), L6 = at(scene, 6);
  const extra = at(scene, 3, 0.1);
  const f = useCurrentFrame();
  return (
    <>
      <Road pos={[null, null, null]} flag={undefined} laneOp={[1, 1, 1]} />
      <Chip x={1380} y={Y0 - 37} start={at(scene, 1, 0.3)} end={L6} color={GRN} soft size={48}>20 km/h</Chip>
      <Chip x={1380} y={Y0 + GAP - 37} start={at(scene, 1, 0.45)} end={L6} color={VIO} soft size={48}>30 km/h</Chip>
      <TimeBar i={0} parts={3} start={at(scene, 2, 0.35)} label={f >= at(scene, 4, 0.3) ? '6 h' : undefined} labelAt={at(scene, 4, 0.3)} />
      <TimeBar i={1} parts={2} start={at(scene, 2, 0.55)} />
      {f >= extra && f < L6 && <div style={{ position: 'absolute', left: X0 + 2 * PW, top: Y0 - LH / 2 - 3, width: PW, height: LH + 6, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 16, opacity: ease(f, extra, 10) }} />}
      <Label x={X0 + 2.5 * PW} y={135} start={at(scene, 3, 0.25)} end={L6} color={RED} size={52}>1 part = 2 h</Label>
      <TimeBar i={2} parts={1.5} start={at(scene, 4, 0.6)} label="3 h" labelAt={at(scene, 4, 0.8)} />
      <EqSplit x={100} y={600} end={L4} parts={[[T`20 : 30 = 2 : 3`, at(scene, 1, 0.5)]]} />
      <EqSplit x={100} y={675} end={L4} parts={[[T`\text{times} = 3 : 2`, at(scene, 2, 0.55)]]} />
      <EqSplit x={100} y={750} end={L4} parts={[[T`3 - 2 = 1 \text{ part}`, at(scene, 3, 0.2)]]} />
      <EqSplit x={100} y={600} end={L6} parts={[[T`3 \times 2 = 6`, at(scene, 4, 0.2)]]} />
      <EqSplit x={100} y={675} end={L6} parts={[[T`6 - 3 = 3`, at(scene, 4, 0.6)]]} />
      <Chip x={760} y={602} start={at(scene, 5, 0.1)} end={L6} color={AMB} soft size={48}>half of Amy's time</Chip>
      <EqSplit x={100} y={750} end={L6} parts={[[T`2 \times 20 = 40`, at(scene, 5, 0.6)]]} />
      <Chip x={760} y={752} start={at(scene, 5, 0.8)} end={L6} color={OK} size={48}>40 km/h ✓</Chip>
      <Card x={100} y={540} w={1700} h={260} start={L6 + 4} color={GRN} />
      <Label x={950} y={550} start={at(scene, 6, 0.25)} size={60} color={GRN}>When to use it</Label>
      <Label x={950} y={628} start={at(scene, 6, 0.5)} size={52}>Same distance, but nobody asks for it?</Label>
      <Label x={950} y={700} start={at(scene, 6, 0.75)} size={52} color={VIO}>Compare the times.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const e = (i: number) => endOf(scene, i);
  const s = (i: number) => at(scene, i);
  const cy = (i: number) => Y0 + i * GAP - 37;
  let pos: (number | null)[] = [null, null, null];
  let op = [1, 1, 1];
  if (f < L1) { const a = lerp(f, s(0), e(0), 800, 1100); pos = [a, null, a - 720]; op = [1, 0.25, 1]; }
  else if (f < L2) { const b = lerp(f, s(1), e(1), 800, 1100); pos = [null, b, b - 360]; op = [0.25, 1, 1]; }
  else if (f < L3) { const t = lerp(f, s(2), e(2), 4, 5); pos = [null, 360 * (t - 2), 288 * (t - 3)]; op = [0.25, 1, 1]; }
  else if (f < L4) { pos = [null, null, lerp(f, s(3) + 20, e(3), 0, LEN)]; op = [0.25, 0.25, 1]; }
  else { pos = [lerp(f, s(4), e(4), 1100, 1200), lerp(f, s(4), e(4), 980, 1080), LEN]; }
  return (
    <>
      <Road pos={pos} laneOp={op} flag={0} />
      <Chip x={60} y={125} start={0} end={L1} color={RED} size={52}>Choice A: 20</Chip>
      <Chip x={60} y={125} start={L1} end={L2} color={RED} size={52}>Choice C: 30</Chip>
      <Chip x={60} y={125} start={L2} end={L3} color={RED} size={52}>Choice B: 24</Chip>
      <Chip x={60} y={125} start={L3} color={RED} size={52}>Choice E: 60</Chip>
      <Chip x={X0 + 820} y={cy(2)} start={at(scene, 0, 0.6)} end={L1} color={RED} soft size={44}>gap never closes</Chip>
      <Chip x={X0 + 820} y={cy(2)} start={at(scene, 1, 0.6)} end={L2} color={RED} soft size={44}>gap never closes</Chip>
      <EqSplit x={100} y={600} end={L3} parts={[[T`24 < 30`, at(scene, 2, 0.35)]]} />
      <Chip x={460} y={602} start={at(scene, 2, 0.6)} end={L3} color={RED} soft size={48}>slower than Ben</Chip>
      <EqSplit x={100} y={600} end={L4} parts={[[T`120 \div 2 = 60`, at(scene, 3, 0.4)]]} />
      <EqSplit x={100} y={600} end={L2} parts={[[T`3 - 2 = 1`, at(scene, 1, 0.4)]]} />
      <Chip x={460} y={602} start={at(scene, 1, 0.6)} end={L2} color={RED} soft size={48}>Cal starts 1 h after Ben</Chip>
      <Chip x={X0 + 500} y={cy(2)} start={at(scene, 4, 0.45)} color={RED} size={48}>1 h too early</Chip>
    </>
  );
};

// ---------- variant ----------
const VarRoad: React.FC<{ pos?: (number | null)[]; flag?: number }> = ({ pos = [0, 0, 0], flag }) => <Road pos={pos} flag={flag} />;
const Variant: SceneComponent = ({ scene }) => {
  const cy = (i: number) => Y0 + i * GAP - 37;
  return (
    <>
      <VarRoad flag={0} />
      <Chip x={60} y={125} start={0} color={GRN} size={52}>Your turn!</Chip>
      <Chip x={X0 + 70} y={cy(0)} start={at(scene, 0, 0.35)} color={GRN} soft size={48}>18 km/h</Chip>
      <Chip x={X0 + 70} y={cy(1)} start={at(scene, 0, 0.6)} color={VIO} soft size={48}>1 h later</Chip>
      <Chip x={X0 + 360} y={cy(1)} start={at(scene, 0, 0.85)} color={VIO} soft size={48}>24 km/h</Chip>
      <Chip x={X0 + 70} y={cy(2)} start={at(scene, 1, 0.1)} color={AMB} soft size={48}>2 h after Amy</Chip>
      <Chip x={X0 + 480} y={cy(2)} start={at(scene, 1, 0.6)} color={AMB} size={48}>? km/h</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Chip x={100} y={270} start={0} color={GRN} soft size={56}>Amy: 18 km/h</Chip>
    <Chip x={100} y={375} start={0} color={VIO} soft size={56}>Ben: 1 h later, 24 km/h</Chip>
    <Chip x={100} y={480} start={0} color={AMB} soft size={56}>Cal: 2 h after Amy</Chip>
    <Chip x={100} y={585} start={0} color={GRN} soft size={56}>All three meet at one spot</Chip>
    <Chip x={100} y={690} start={0} color={AMB} size={56}>Cal's speed: ? km/h</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), end = endOf(scene, 4);
  const t = interpolate(f, [at(scene, 0, 0.1), at(scene, 0, 0.45), at(scene, 1, 0.05), at(scene, 1, 0.7)], [0, 1, 1, 4], clamp);
  const cal = lerp(f, at(scene, 3, 0.3), end, 0, LEN);
  return (
    <>
      <Road pos={[360 * t, 480 * Math.max(0, t - 1), cal]} laneOp={[1, 1, 1 - 0.7 * (1 - ease(f, at(scene, 2, 0.45), 14))]} flag={at(scene, 1, 0.8)} />
      <Hour start={at(scene, 0, 0.05)} hours={t} />
      <Chip x={500} y={125} start={at(scene, 0, 0.5)} end={at(scene, 1, 0.05)} color={GRN} soft size={48}>18 km ahead</Chip>
      <EqSplit x={100} y={600} end={L2} parts={[[T`24 - 18`, at(scene, 0, 0.55)], [T`= 6`, at(scene, 0, 0.75)]]} />
      <Chip x={560} y={602} start={at(scene, 0, 0.85)} end={L2} color={VIO} soft size={48}>6 km gained per hour</Chip>
      <EqSplit x={100} y={675} end={L2} parts={[[T`18 \div 6`, at(scene, 1, 0.1)], [T`= 3`, at(scene, 1, 0.25)]]} />
      <EqSplit x={100} y={750} end={L2} parts={[[T`3 \times 24`, at(scene, 1, 0.5)], [T`= 72`, at(scene, 1, 0.85)]]} />
      <EqSplit x={100} y={600} parts={[[T`1 + 3 = 4`, at(scene, 2, 0.15)]]} />
      <EqSplit x={100} y={675} parts={[[T`4 - 2 = 2`, at(scene, 2, 0.6)]]} />
      <Chip x={560} y={677} start={at(scene, 2, 0.85)} color={AMB} soft size={48}>Cal rides 2 hours</Chip>
      <EqSplit x={100} y={750} parts={[[T`72 \div 2`, L3 + 8], [T`= 36`, L4 + 4]]} />
      <Confetti x={1560} y={700} start={end} seed={7} />
      <Badge x={1560} y={700} value="36" sub="km/h" start={L4 + 8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <Road pos={[LEN, LEN, LEN]} bars={at(scene, 0, 0.2)} flag={0} />
      <Chip x={960} y={540} center start={at(scene, 0, 0.7)} end={L2} color={GRN} soft size={56}>same distance for all three</Chip>
      <Chip x={960} y={640} center start={at(scene, 1, 0.3)} end={L2} color={VIO} size={60}>speed = distance ÷ own time</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next ride!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-catch': SolCatch,
  'sol1-cal': SolCal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three riders on one road, the last one's speed is the "?". No distance, no hours, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Last one', <span key="u" style={{ color: RED }}>out</span>]}>
    <div style={{ position: 'relative', width: 640, height: 470 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: 30 + i * 150, width: 560, height: 120, borderRadius: 60, background: '#e9ecf4' }}>
          <div style={{ position: 'absolute', left: 14, top: 14, width: 92, height: 92, borderRadius: '50%', background: COLS[i], color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{NAMES[i][0]}</div>
          <div style={{ position: 'absolute', left: 130, top: 22, fontSize: 64, fontWeight: 900, color: i === 2 ? AMB : C.ink, whiteSpace: 'nowrap' }}>{['20 km/h', '30 km/h', '? km/h'][i]}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 596, top: 10, width: 0, height: 450, borderLeft: '8px solid #555' }} />
      <div style={{ position: 'absolute', left: 604, top: 10, width: 0, height: 0, borderTop: '30px solid transparent', borderBottom: '30px solid transparent', borderLeft: `40px solid ${RED}` }} />
    </div>
  </ThumbFrame>
);

void [Mark];
export type { Scene };
