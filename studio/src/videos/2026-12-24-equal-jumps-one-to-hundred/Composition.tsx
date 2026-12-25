import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-equal-jumps-one-to-hundred';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f59e0b';
const RED = C.red;
const MET = '#8d9ab3';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// number line: value v in [a, b] -> x
const X = (v: number, a = 1, b = 100) => 140 + ((v - a) / (b - a)) * 1640;

// ---------- building blocks ----------
type Part = [string, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string }> = ({ x, y, parts, size = 60, center = false, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

/** A round number chip. */
const Dot: React.FC<{ x: number; y: number; text: React.ReactNode; start: number; color?: string; d?: number; size?: number; ring?: string; strike?: number; soft?: boolean; dashed?: boolean }> = ({
  x, y, text, start, color = GRN, d = 100, size = 56, ring, strike, soft = false, dashed = false,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) }}>
      <div style={{ width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: soft ? '#fff' : color, border: `${ring ? 7 : 5}px ${dashed ? 'dashed' : 'solid'} ${ring ?? color}`, color: soft ? color : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.16)' }}>{text}</div>
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: d * 0.78, width: (d + 12) * ease(f, strike, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-18deg)' }} />}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A small point on the number line. */
const Pt: React.FC<{ x: number; y: number; start: number; color?: string; d?: number }> = ({ x, y, start, color = GRN, d = 30 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: color, border: '4px solid #fff', boxSizing: 'border-box', boxShadow: '0 2px 8px rgba(30,40,80,0.25)', transform: `scale(${Math.min(1.15, pop(f, start))})` }} />;
};

/** A hop arc from x1 to x2 over the baseline y, drawn by `start`. */
const Arc: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string; h?: number; op?: number; dash?: boolean }> = ({ x1, x2, y, start, color = VIO, h = 80, op = 1, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op, pointerEvents: 'none' }}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 2 * h} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={dash ? '0.02 0.03' : `${p} 1`} strokeDashoffset={0} style={dash ? { opacity: p } : undefined} />
    </svg>
  );
};

/** Number line with two posts. */
const NL: React.FC<{ y: number; a?: number; b?: number; la?: string; lb?: string; labels?: boolean; pulseA?: number; pulseB?: number; start?: number }> = ({ y, a = 1, b = 100, la, lb, labels = true, pulseA = INF, pulseB = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const pl = (p: number) => 1 + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26)));
  const post = (v: number, t: string, pu: number, col: string) => (
    <>
      <div style={{ position: 'absolute', left: X(v, a, b) - 6, top: y - 40, width: 12, height: 80, borderRadius: 6, background: col, transform: `scaleY(${pl(pu)})` }} />
      {labels && <div style={{ position: 'absolute', left: X(v, a, b), top: y + 46, transform: `translateX(-50%) scale(${pl(pu)})`, fontSize: 60, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{t}</div>}
    </>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: 110, top: y - 4, width: 1700, height: 8, borderRadius: 4, background: '#cfd5e3' }} />
      {post(a, la ?? String(a), pulseA, GRN)}
      {post(b, lb ?? String(b), pulseB, VIO)}
    </div>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y?: number; w?: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ y = 140, w = 1800, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 3) }}>
      An increasing {mk(m3, 'arithmetic sequence')} of whole numbers {mk(m1, <>starts at <Tex tex="1" size={sz} /></>)}, {mk(m2, <>ends at <Tex tex="100" size={sz} /></>)}, and has {mk(m4, <>at least <Tex tex="3" size={sz} /> terms</>)}. How many such sequences are there?
    </div>
  );
};
const VCard: React.FC<{ w?: number; m1?: number; m2?: number; m3?: number }> = ({ w = 1800, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const sz = 48;
  return (
    <div style={{ position: 'absolute', left: 60, top: 140, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      An increasing arithmetic sequence of whole numbers {mk(m1, <>starts at <Tex tex="4" size={sz} /></>)} and {mk(m2, <>ends at <Tex tex="60" size={sz} /></>)}. This time it has {mk(m3, <>at least <Tex tex="4" size={sz} /> terms</>)}. How many such sequences are there?
    </div>
  );
};
const CHOICES = ['4', '5', '6', '9', '11'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Big round answer slot: "?" until `at`, then the number. */
const Slot: React.FC<{ cx: number; cy: number; q: number; ans: string; a: number; word: string }> = ({ cx, cy, q, ans, a, word }) => {
  const f = useCurrentFrame();
  if (f < q) return null;
  const done = f >= a;
  return (
    <>
      <Dot x={cx} y={cy} d={done ? 180 : 150} size={done ? 110 : 90} text={done ? ans : '?'} start={done ? a : q} color={done ? OK : VIO} soft={!done} ring={done ? undefined : VIO} dashed={!done} />
      {done && <Label x={cx} y={cy + 100} start={a + 6} size={54} color={OK}>{word}</Label>}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const Y = 480;
  return (
    <>
      <NL y={Y} />
      <Pt x={X(1)} y={Y} start={4} d={44} />
      <Arc x1={X(1)} x2={X(30)} y={Y} start={16} h={110} />
      <Arc x1={X(30)} x2={X(59)} y={Y} start={at(scene, 0, 0.4)} h={110} op={0.45} />
      <Label x={X(30)} y={Y - 210} start={at(scene, 0, 0.55)} size={96} weight={900} color={VIO}>?</Label>
      <Label x={X(59) + 40} y={Y - 90} start={at(scene, 0, 0.7)} size={90} color={MET}>…</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 500;
  const pulses = [0.05, 0.28, 0.5, 0.66, 0.82].map((t) => L(4, t));
  return (
    <>
      <QCard m1={L(1, 0.55)} m2={L(2, 0.65)} m3={L(3, 0.1)} m4={L(3, 0.62)} />
      <NL y={Y} pulseA={L(1, 0.5)} pulseB={L(2, 0.65)} start={0} />
      <Pt x={X(1)} y={Y} start={0} d={40} />
      {[0, 1, 2].map((k) => <Arc key={k} x1={X(1 + 7 * k)} x2={X(8 + 7 * k)} y={Y} start={L(2, 0.2 + 0.1 * k)} h={55} />)}
      <Label x={X(40)} y={Y - 80} start={L(2, 0.5)} size={90} color={MET}>…</Label>
      <Label x={X(11)} y={Y - 175} start={L(2, 0.35)} size={52} color={VIO}>same step</Label>
      <Chip x={140} y={640} start={L(3, 0.1)} color={VIO} soft>arithmetic sequence</Chip>
      <Chip x={900} y={640} start={L(3, 0.62)} color={GRN} soft>at least 3 terms</Chip>
      <ChoiceRow x={120} y={750} size={56} pulses={pulses} start={L(4, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 600;
  const L2 = L(1);
  return (
    <>
      <QCard w={1800} />
      <NL y={Y} />
      <Win from={0} to={L2}>
        <Pt x={X(1)} y={Y} start={L(0, 0.1)} d={40} />
        {[0, 1, 2].map((k) => <Arc key={k} x1={X(1 + 14 * k)} x2={X(15 + 14 * k)} y={Y} start={L(0, 0.25 + 0.12 * k)} h={70} />)}
        {[0, 1, 2].map((k) => <Label key={k} x={X(8 + 14 * k)} y={Y - 175} start={L(0, 0.3 + 0.12 * k)} size={52} color={VIO}>+ ?</Label>)}
        <Label x={X(58)} y={Y - 85} start={L(0, 0.62)} size={90} color={MET}>…</Label>
        <Chip x={960} y={330} center start={L(0, 0.7)} color={OK} soft>land exactly on 100</Chip>
      </Win>
      <Win from={L2}>
        {[1, 3, 5, 7].map((v, k) => <Pt key={v} x={X(v)} y={Y} start={L(1, 0.2 + 0.1 * k)} d={26} />)}
        {[0, 1, 2].map((k) => <Arc key={k} x1={X(1 + 2 * k)} x2={X(3 + 2 * k)} y={Y} start={L(1, 0.2 + 0.1 * k)} h={25} />)}
        <Label x={X(30)} y={Y - 85} start={L(1, 0.45)} size={90} color={MET}>…</Label>
        <Pt x={X(99)} y={Y} start={L(1, 0.58)} d={26} />
        <Label x={X(99) - 20} y={Y - 135} start={L(1, 0.58)} size={52} color={VIO}>99</Label>
        <Pt x={X(101)} y={Y} start={L(1, 0.78)} d={26} color={RED} />
        <Label x={X(101)} y={Y - 215} start={L(1, 0.78)} size={52} color={RED}>101</Label>
        <Label x={X(100)} y={Y - 90} start={L(1, 0.8)} size={80} weight={900} color={RED}>✗</Label>
        <Chip x={960} y={330} center start={L(1, 0.1)} color={VIO} soft>step 2</Chip>
        <EqSplit x={960} y={740} center size={64} parts={[[T`1,`, L(1, 0.2)], [T`3,`, L(1, 0.3)], [T`5,`, L(1, 0.4)], [T`\dots,\ 99,`, L(1, 0.58)], [T`101`, L(1, 0.78)]]} lastColor={RED} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} />
    <ChoiceRow x={60} y={660} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: which steps fit ----------
const Climb: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 650;
  const BY = 530;
  const br = ease(useCurrentFrame(), L(0, 0.55), 18);
  return (
    <>
      <Win from={0} to={L(3)}>
        <NL y={Y} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${X(1)} ${BY + 24} V ${BY} H ${X(1) + (X(100) - X(1)) * br} ${br >= 1 ? `V ${BY + 24}` : ''}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        </svg>
        <Label x={960} y={BY - 82} start={L(0, 0.55)} end={L(2)} size={60} color={VIO}>climb</Label>
        <EqSplit x={960} y={190} center size={72} parts={[[T`100 - 1 =`, L(0, 0.4)], [T`99`, L(0, 0.8)]]} lastColor={VIO} />
        {[0, 1, 2, 3, 4].map((k) => (
          <Arc key={k} x1={X(1 + 19.8 * k)} x2={X(1 + 19.8 * (k + 1))} y={Y} start={L(1, 0.4 + 0.07 * k)} h={55} />
        ))}
        {[0, 1, 2, 3, 4].map((k) => <Label key={k} x={X(1 + 19.8 * (k + 0.5))} y={Y - 125} start={L(1, 0.4 + 0.07 * k)} size={48} color={VIO}>step</Label>)}
        <EqSplit x={960} y={320} center size={64} parts={[[T`\text{step} + \text{step} + \dots + \text{step}`, L(1, 0.35)], [T`= 99`, L(1, 0.75)]]} />
        <Chip x={960} y={BY - 108} center start={L(2, 0.05)} color={VIO}>step divides 99</Chip>
      </Win>
      <Win from={L(3)}>
        {[['1 \\times 99', 0.08], ['3 \\times 33', 0.38], ['9 \\times 11', 0.7]].map(([t, s], k) => (
          <Card key={k} x={120 + k * 580} y={200} w={520} h={150} start={L(3, s as number)} color={VIO}>
            <Tex tex={String(t)} size={72} />
          </Card>
        ))}
        {Array.from({ length: 11 }, (_, k) => k + 1).map((v) => {
          const keep = [1, 3, 9, 11].includes(v);
          return <Dot key={v} x={230 + (v - 1) * 146} y={560} d={100} size={56} text={v} start={L(4, 0.04 + 0.025 * v)} color={keep ? VIO : '#c9ceda'} soft={!keep ? false : true} ring={keep ? VIO : undefined} />;
        })}
        <Label x={960} y={680} start={L(4, 0.6)} size={56} color={C.muted}>past 11, the partner is under 9</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: test the terms ----------
const Terms: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 540;
  const rowX = (k: number) => 420 + k * 230;
  return (
    <>
      <Chip x={960} y={150} center start={L(0, 0.3)} color={GRN} soft>at least 3 terms</Chip>
      <Win from={L(1)} to={L(2)}>
        <NL y={Y} />
        <Pt x={X(1)} y={Y} start={L(1, 0.2)} d={34} />
        <Arc x1={X(1)} x2={X(100)} y={Y} start={L(1, 0.3)} h={170} color={RED} />
        <Pt x={X(100)} y={Y} start={L(1, 0.55)} d={34} />
        <Chip x={960} y={260} center start={L(1, 0.1)} color={VIO} soft>step 99</Chip>
        <Strike x={840} y={298} w={240} start={L(1, 0.72)} />
        <Label x={960} y={400} start={L(1, 0.5)} size={60} weight={900} color={RED}>2 terms</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <NL y={Y} />
        {[1, 34, 67, 100].map((v, k) => <Pt key={v} x={X(v)} y={Y} start={L(2, 0.28 + 0.1 * k)} d={34} />)}
        {[1, 34, 67].map((v, k) => <Arc key={v} x1={X(v)} x2={X(v + 33)} y={Y} start={L(2, 0.28 + 0.1 * k)} h={95} />)}
        {[34, 67].map((v, k) => <Label key={v} x={X(v)} y={Y + 46} start={L(2, 0.4 + 0.12 * k)} size={52} color={VIO}>{v}</Label>)}
        <Chip x={960} y={260} center start={L(2, 0.1)} color={OK}>step 33</Chip>
        <Label x={960} y={Y + 46} start={L(2, 0.72)} size={60} weight={900} color={OK}>4 terms</Label>
      </Win>
      <Win from={L(3)}>
        <Label x={190} y={320} start={L(3, 0.1)} size={56} color={C.muted}>steps</Label>
        {[1, 3, 9, 11, 33].map((v, k) => (
          <Dot key={v} x={rowX(k)} y={345} d={120} size={62} text={v} start={L(3, [0.3, 0.42, 0.52, 0.62, 0.8][k])} color={OK} />
        ))}
      </Win>
      <Slot cx={1640} cy={345} q={L(4, 0.7)} ans="5" a={L(5, 0.05)} word="sequences" />
      <Chime start={L(5, 1)} />
      <ChoiceRow x={100} y={640} size={64} start={L(6, 0)} greenAt={L(6, 0.1)} />
    </>
  );
};

// ---------- solution 2: count the jumps ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 560;
  const px = [300, 960, 1620];
  return (
    <>
      <Win from={0} to={L(3)}>
        {px.map((x, k) => <Pt key={k} x={x} y={Y} start={L(0, 0.2 + 0.2 * k)} d={44} />)}
        {[0, 1].map((k) => <Arc key={k} x1={px[k]} x2={px[k + 1]} y={Y} start={L(0, 0.45 + 0.2 * k)} h={110} />)}
        {[0, 1].map((k) => <Label key={k} x={(px[k] + px[k + 1]) / 2} y={Y - 200} start={L(0, 0.65 + 0.2 * k)} size={52} color={VIO}>jump</Label>)}
        <Label x={960} y={Y + 50} start={L(1, 0.15)} size={52} color={C.muted}>3 terms, 2 jumps</Label>
        <Chip x={960} y={120} center start={L(1, 0.65)} color={VIO}>at least 2 jumps</Chip>
      </Win>
      <EqSplit x={960} y={225} center size={68} parts={[[T`\text{jumps} \times`, L(2, 0.15)], [T`\text{step} =`, L(2, 0.3)], [T`99`, L(2, 0.5)]]} />
      <Win from={L(3)}>
        {[1, 3, 9, 11, 33, 99].map((v, k) => {
          const bad = v === 1;
          const s = L(3, [0.78, 0.3, 0.4, 0.5, 0.62, 0.72][k]);
          return <Dot key={v} x={250 + k * 270} y={460} d={120} size={62} text={v} start={s} color={bad ? '#9aa1b3' : OK} strike={bad ? s + 8 : undefined} />;
        })}
      </Win>
      <Win from={L(4)}>
        <Chip x={960} y={600} center start={L(4, 0.1)} color={OK} size={90}>5 sequences</Chip>
      </Win>
      <Chime start={L(4, 1)} />
      <Label x={960} y={750} start={L(5, 0.55)} size={56} color={VIO} weight={900}>a rule about the number of terms</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hs = [
    { v: 'C 6', x: 120, s: L(0, 0.08), on: [0, L(1)] },
    { v: 'A 4', x: 480, s: L(1, 0.05), on: [L(1), L(2)] },
    { v: 'D 9', x: 840, s: L(2, 0.1), on: [L(2), L(4)] },
    { v: 'E 11', x: 1200, s: L(4, 0.05), on: [L(4), INF] },
  ];
  const fac = [1, 2, 4, 5, 10, 20, 25, 50, 100];
  const Y = 640;
  return (
    <>
      {hs.map((h) => (
        <Chip key={h.v} x={h.x} y={150} start={h.s} color={RED} size={56}>
          <span style={{ opacity: f >= h.on[0] && f < h.on[1] ? 1 : 0.35 }}>{h.v}</span>
        </Chip>
      ))}
      <Card x={60} y={250} w={1800} h={580} start={0} />
      <Win from={0} to={L(1)}>
        <NL y={Y} />
        <EqSplit x={960} y={320} center size={72} parts={[[T`1,\ 100`, L(0, 0.35)]]} />
        <Label x={1500} y={330} start={L(0, 0.25)} size={56} weight={900} color={VIO}>step 99</Label>
        <Pt x={X(1)} y={Y} start={L(0, 0.4)} d={36} />
        <Arc x1={X(1)} x2={X(100)} y={Y} start={L(0, 0.5)} h={110} color={RED} />
        <Pt x={X(100)} y={Y} start={L(0, 0.62)} d={36} />
        <Label x={960} y={440} start={L(0, 0.7)} size={56} weight={900} color={RED}>2 terms, but we need 3</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={960} y={300} start={L(1, 0.12)} size={60} weight={900} color={RED}>leaves out the step of 1</Label>
        <EqSplit x={960} y={430} center size={72} parts={[[T`1,\ 2,\ 3,\ \dots,\ 100`, L(1, 0.5)]]} />
        <Chip x={960} y={600} center start={L(1, 0.72)} color={OK} soft>that one is fair too!</Chip>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <EqSplit x={960} y={265} center size={64} parts={[[T`\text{factors of } 100`, L(2, 0.15)]]} />
        {fac.map((v, k) => <Dot key={v} x={190 + k * 192} y={450} d={104} size={v >= 100 ? 48 : 52} text={v} start={L(2, 0.25 + 0.07 * k)} color={VIO} soft ring={VIO} />)}
        <EqSplit x={960} y={590} center size={72} parts={[[T`100 - 1 =`, L(3, 0.3)], [T`99`, L(3, 0.75)]]} lastColor={OK} />
      </Win>
      <Win from={L(4)}>
        <Label x={960} y={290} start={L(4, 0.15)} size={64} weight={900} color={VIO}>step 11</Label>
        {[1, 3, 9, 11, 33].map((v, k) => <Dot key={v} x={360 + k * 300} y={440} d={110} size={60} text={v} start={L(4, 0.2 + 0.05 * k)} color={v === 11 ? RED : OK} />)}
        <Chip x={960} y={600} center start={L(4, 0.5)} color={RED} rot={-3}>a step, not the count</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard m1={L(0, 0.5)} m2={L(0, 0.8)} m3={L(1, 0.15)} />
      <NL y={520} a={4} b={60} start={L(0, 0.4)} pulseA={L(0, 0.5)} pulseB={L(0, 0.8)} />
      <Chip x={60} y={690} start={0} color={GRN}>Your turn!</Chip>
      <Chip x={560} y={690} start={L(1, 0.15)} color={GRN} soft>at least 4 terms</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1300} />
    <Chip x={60} y={700} start={0} color={GRN}>Your turn!</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 600;
  const vx = (v: number) => X(v, 4, 60);
  const cards = ['1 \\times 56', '2 \\times 28', '4 \\times 14', '7 \\times 8'];
  const dots = [1, 2, 4, 7, 8, 14];
  return (
    <>
      <EqSplit x={100} y={140} size={64} parts={[[T`60 - 4 =`, L(0, 0.3)], [T`56`, L(0, 0.6)]]} lastColor={VIO} />
      <Chip x={1060} y={135} start={L(0, 0.8)} color={VIO} soft size={52}>at least 3 jumps</Chip>
      <Win from={0} to={L(1)}>
        <NL y={Y} a={4} b={60} />
        {[4, 4 + 56 / 3, 4 + 112 / 3, 60].map((v, k) => <Pt key={k} x={vx(v)} y={Y} start={L(0, 0.35 + 0.1 * k)} d={40} />)}
        {[0, 1, 2].map((k) => <Arc key={k} x1={vx(4 + (56 / 3) * k)} x2={vx(4 + (56 / 3) * (k + 1))} y={Y} start={L(0, 0.4 + 0.1 * k)} h={80} />)}
      </Win>
      {cards.map((t, k) => (
        <Card key={k} x={60 + k * 445} y={250} w={410} h={130} start={L(1, [0.2, 0.45, 0.65, 0.85][k])} color={VIO}>
          <Tex tex={t} size={64} />
        </Card>
      ))}
      <Win from={L(2)} to={L(3)}>
        {[3, 5, 6].map((v, k) => <Dot key={v} x={300 + k * 150} y={520} d={100} size={56} text={v} start={L(2, 0.05 + 0.1 * k)} color="#9aa1b3" strike={L(2, 0.2 + 0.1 * k)} />)}
        <Dot x={1050} y={520} d={100} size={56} text={7} start={L(2, 0.55)} color={OK} />
        <Dot x={1200} y={520} d={100} size={56} text={8} start={L(2, 0.65)} color={OK} />
        <Label x={1125} y={595} start={L(2, 0.7)} size={52} color={AMB}>neighbors</Label>
      </Win>
      <Strike x={285} y={320} w={95} start={L(3, 0.3)} />
      <Strike x={730} y={320} w={95} start={L(3, 0.6)} />
      <Label x={332} y={395} start={L(3, 0.3)} size={52} color={RED}>1 jump</Label>
      <Label x={777} y={395} start={L(3, 0.6)} size={52} color={RED}>2 jumps</Label>
      <Win from={L(4)}>
        {dots.map((v, k) => <Dot key={v} x={200 + k * 190} y={640} d={100} size={56} text={v} start={L(4, [0.12, 0.2, 0.3, 0.4, 0.46, 0.55][k])} color={OK} />)}
        <Label x={200 + 5 * 190} y={705} start={L(4, 0.6)} size={52} color={VIO}>4 jumps</Label>
      </Win>
      <Slot cx={1620} cy={640} q={L(5, 0.2)} ans="6" a={L(6, 0.05)} word="sequences" />
      <Chime start={L(6, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 520;
  return (
    <>
      <Win from={0} to={L(1)}>
        <NL y={Y} labels={false} />
        <Label x={960} y={190} start={L(0, 0.3)} size={64} weight={900} color={VIO}>the step divides the climb</Label>
        {[0, 1, 2, 3].map((k) => <Arc key={k} x1={X(1 + 24.75 * k)} x2={X(1 + 24.75 * (k + 1))} y={Y} start={L(0, 0.5 + 0.08 * k)} h={75} />)}
        <Label x={960} y={Y + 70} start={L(0, 0.5)} size={60} color={VIO}>climb</Label>
      </Win>
      <Win from={L(1)} to={L(2) + 400}>
        <EqSplit x={960} y={250} center size={84} parts={[[T`\text{terms} =`, L(1, 0.4)], [T`\text{jumps} + 1`, L(1, 0.55)]]} lastColor={GRN} />
        {[300, 700, 1100, 1500].map((x, k) => <Pt key={k} x={x} y={560} start={L(1, 0.6 + 0.05 * k)} d={44} />)}
        {[0, 1, 2].map((k) => <Arc key={k} x1={300 + 400 * k} x2={700 + 400 * k} y={560} start={L(1, 0.65 + 0.05 * k)} h={80} />)}
        <Label x={900} y={620} start={L(1, 0.75)} size={52} color={C.muted}>4 terms, 3 jumps</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy jumping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-climb': Climb,
  'sol1-terms': Terms,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: posts 1 and 100, equal arcs fading into a "?" before 100. No step, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Will It', <span key="u" style={{ color: RED }}>Land?</span>]}>
    <svg width={700} height={600} viewBox="0 0 700 600">
      <rect x={20} y={340} width={660} height={10} rx={5} fill="#cfd5e3" />
      <rect x={34} y={290} width={14} height={110} rx={7} fill={GRN} />
      <rect x={652} y={290} width={14} height={110} rx={7} fill={VIO} />
      <text x={41} y={480} fontSize={84} fontWeight={900} fill={GRN} textAnchor="middle" fontFamily="Nunito, sans-serif">1</text>
      <text x={605} y={480} fontSize={84} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="Nunito, sans-serif">100</text>
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M ${41 + k * 110} 345 Q ${96 + k * 110} 185 ${151 + k * 110} 345`} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={[1, 0.75, 0.45, 0.2][k]} />
      ))}
      <text x={540} y={250} fontSize={150} fontWeight={900} fill={RED} textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
