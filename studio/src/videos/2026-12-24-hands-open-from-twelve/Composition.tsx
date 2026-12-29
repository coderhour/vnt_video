import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hands-open-from-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const MIN_C = '#0cc281'; // minute hand
const HR_C = '#7b61ff'; // hour hand
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken word/phrase in line i (word timing from words.json). nth = n-th occurrence. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group shown from `from` to `to`, cut hard at both ends (its rows bring their own fade-in). */
const Win: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = INF, children }) => {
  const f = useCurrentFrame();
  return f < from || f >= to ? null : <>{children}</>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- the clock ----------
const rad = (a: number) => (a * Math.PI) / 180;
const P = (a: number, r: number): [number, number] => [r * Math.sin(rad(a)), -r * Math.cos(rad(a))];
const arcPath = (a0: number, len: number, r: number) => {
  const [x0, y0] = P(a0, r);
  const [x1, y1] = P(a0 + len, r);
  return `M${x0},${y0} A${r},${r} 0 ${len > 180 ? 1 : 0} 1 ${x1},${y1}`;
};
const PEAK = 360 / 11; // minutes after 12:00 when the hands are a half turn apart
const SECOND = 228 / 5.5; // the second time the smaller angle is 132 degrees
/** Piecewise-linear value over scene frames: kf = [[frame, value], ...] (frames strictly increasing). */
const kfv = (f: number, kf: [number, number][]) => interpolate(f, kf.map((k) => k[0]), kf.map((k) => k[1]), clamp);


type Arc = { from: number; len: number; k: number; color: string; o?: number; w?: number; dash?: boolean };
/** Both hands come from the same m (minutes after 12:00): minute hand 6m deg, hour hand m/2 deg, clockwise from 12.
 *  Traps only: `ghost` = a dashed hour hand left at 12, `hr` = the solid hour hand on its way from there to m/2 (`hrO` its opacity). */
const Clock: React.FC<{ cx: number; cy: number; r: number; m?: number; arcs?: Arc[]; pulseMin?: number; pulseHr?: number; ghost?: number; hr?: number; hrO?: number }> = ({ cx, cy, r, m = 0, arcs = [], pulseMin, pulseHr, ghost = 0, hr = 0.5 * m, hrO = 1 }) => {
  const f = useCurrentFrame();
  const pu = (s?: number) => (s === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 26))));
  const S = r + 36;
  const mn = 6 * m;
  const pm = pu(pulseMin), ph = pu(pulseHr);
  const [mx, my] = P(mn, r - 78);
  const [hx, hy] = P(hr, r * 0.42);
  const [mtx, mty] = P(mn + 180, r * 0.12);
  const [htx, hty] = P(hr + 180, r * 0.08);
  const [gx, gy] = P(0, r * 0.42);
  return (
    <svg width={2 * S} height={2 * S} viewBox={`${-S} ${-S} ${2 * S} ${2 * S}`} style={{ position: 'absolute', left: cx - S, top: cy - S, overflow: 'visible' }}>
      <circle r={r} fill="#fff" stroke="#cfd4e2" strokeWidth={8} />
      {Array.from({ length: 60 }, (_, k) => {
        const major = k % 5 === 0;
        const [x0, y0] = P(6 * k, r - 4);
        const [x1, y1] = P(6 * k, r - (major ? 0.07 * r : 0.05 * r));
        return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} stroke={major ? '#6b7385' : '#aab1c2'} strokeWidth={major ? 6 : 3} strokeLinecap="round" />;
      })}
      {Array.from({ length: 12 }, (_, k) => {
        const n = k === 0 ? 12 : k;
        const [x, y] = P(30 * n, r - 46);
        return <text key={k} x={x} y={y} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" dominantBaseline="central" style={{ fontFamily: 'inherit' }}>{n}</text>;
      })}
      {arcs.filter((a) => a.len > 0.5 && (a.o ?? 1) > 0.01).map((a, i) => (
        <path key={i} d={arcPath(a.from, a.len, r * a.k)} fill="none" stroke={a.color} strokeWidth={a.w ?? 14} strokeLinecap={a.dash ? 'butt' : 'round'} strokeDasharray={a.dash ? '16 11' : undefined} opacity={a.o ?? 1} />
      ))}
      {ghost > 0.01 && <line x1={0} y1={0} x2={gx} y2={gy} stroke={HR_C} strokeWidth={13} strokeDasharray="15 10" opacity={0.6 * ghost} />}
      {hrO > 0.01 && <line x1={htx} y1={hty} x2={hx} y2={hy} stroke={HR_C} strokeWidth={15 + 5 * ph} strokeLinecap="round" opacity={hrO} />}
      <line x1={mtx} y1={mty} x2={mx} y2={my} stroke={MIN_C} strokeWidth={8 + 4 * pm} strokeLinecap="round" />
      <circle r={12} fill={C.ink} />
    </svg>
  );
};
/** Arc of the gap, from the hour hand clockwise to the minute hand (first half hour or so after 12:00). */
const gapArc = (m: number, o = 1): Arc => ({ from: 0.5 * m, len: 5.5 * m, k: 0.36, color: MIN_C, o });

/** Digital time under a clock: m minutes after 12:00. `about` = the hands stand between two whole minutes. */
const Readout: React.FC<{ cx: number; y: number; m: number; start?: number; about?: boolean }> = ({ cx, y, m, start = 0, about = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const mm = Math.floor(m + 1e-6);
  return (
    <div style={{ position: 'absolute', left: cx - 240, top: y, width: 480, textAlign: 'center', fontSize: 64, lineHeight: 1.2, fontWeight: 900, color: C.ink, opacity: ease(f, start, 8) }}>
      {about ? 'about ' : ''}{Math.floor(mm / 60) || 12}:{String(mm % 60).padStart(2, '0')}
    </div>
  );
};

/** An empty dashed box that a value drops into when it is said. */
const FillBox: React.FC<{ at: number; tex: string; w?: number; size?: number; color?: string }> = ({ at: a, tex, w = 130, size = 72, color = OK }) => {
  const f = useCurrentFrame();
  const on = f >= a;
  return (
    <span style={{ display: 'inline-flex', width: w, height: 96, boxSizing: 'border-box', border: `5px ${on ? 'solid' : 'dashed'} ${on ? color : MET}`, borderRadius: 18, alignItems: 'center', justifyContent: 'center', background: '#fff' }}>
      {on && <span style={{ transform: `scale(${pop(f, a)})` }}><Tex tex={tex} size={size} color={color} /></span>}
    </span>
  );
};
const RowBox: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', opacity: ease(f, start, 10) }}>{children}</div>;
};

// ---------- the angle bar: 0 to a half turn ----------
const BX0 = 780, BW = 940;
const bx = (a: number) => BX0 + (a / 180) * BW;
const AngleBar: React.FC<{ y: number; fill: number; mark: number; markAt: number; endAt: number; endTex: string; rest?: number }> = ({ y, fill, mark, markAt, endAt, endTex, rest = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: BX0, top: y, width: BW, height: 44, boxSizing: 'border-box', background: '#fff', border: `4px solid ${MET}`, borderRadius: 10, opacity: ease(f, 0, 10) }} />
      <div style={{ position: 'absolute', left: BX0 + 4, top: y + 4, width: Math.max(0, bx(fill) - BX0 - 8), height: 36, borderRadius: 7, background: MIN_C, opacity: ease(f, 0, 10) }} />
      {f >= rest && <div style={{ position: 'absolute', left: bx(mark), top: y + 4, width: (bx(180) - bx(mark) - 4) * ease(f, rest, 16), height: 36, borderRadius: 7, background: '#b5a8fb' }} />}
      {f >= markAt && <div style={{ position: 'absolute', left: bx(mark) - 4, top: y - 16, width: 8, height: 76, borderRadius: 4, background: RED, opacity: ease(f, markAt, 8) }} />}
      <Label x={bx(mark)} y={y + 62} start={markAt} size={52} weight={900} color={RED}>{mark}°</Label>
      <Label x={bx(180)} y={y + 62} start={endAt} size={52} weight={900} color={C.muted}>{endTex}</Label>
    </>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const card: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 600, lineHeight: 1.4 };
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; fade?: boolean }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, fade = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card, left: x, top: y, width: w, fontSize: sz, ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      A clock shows 12:00. After how many minutes is the {mk(m1, 'smaller angle')} between the hands equal to {mk(m2, '132°')} {mk(m3, 'for the first time')}?
    </div>
  );
};
const CHOICES = ['22', '24', '26', '38', '41'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; fade?: boolean; bad?: [number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, fade = false, bad = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const b = bad[i];
        const struck = !!b && b[0] < INF && f >= b[0];
        const on = struck && f < b[1];
        return (
          <div key={i} style={{ position: 'relative', zIndex: green ? 1 : 0, background: green ? OK : C.card, color: green ? '#fff' : struck ? RED : C.ink, border: `4px solid ${green ? OK : on ? RED : p > 0.01 ? HR_C : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, opacity: struck && !on ? 0.45 : 1, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.9, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green && <span style={{ position: 'absolute', right: -24, top: -24, width: 54, height: 54, boxSizing: 'border-box', borderRadius: 27, border: `4px solid ${OK}`, background: '#fff', color: OK, fontSize: 48, lineHeight: '46px', textAlign: 'center', fontWeight: 900 }}>✓</span>}
            {struck && <div style={{ position: 'absolute', left: 14, right: 14, top: '50%', height: 7, marginTop: -3, borderRadius: 4, background: RED, transform: 'rotate(-14deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro / question / asked / pause ----------
const Q = { cx: 330, cy: 440, r: 220 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string) => wd(scene, 0, p);
  const m = kfv(f, [[w('gap'), 0], [w('open') + 8, 5], [w('open') + 16, 5], [scene.frames - 6, 0]]);
  return (
    <>
      <Clock cx={620} cy={480} r={320} m={m} />
      <Label x={1090} y={330} center={false} start={-10} size={96} weight={900}>start: 12:00</Label>
      <Chip x={1090} y={520} start={w('gap')} color={MIN_C} size={64}>watch the gap</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ([['twenty-two', 0], ['twenty-four', 0], ['twenty-six', 0], ['thirty-eight', -11], ['forty-one', 4]] as const).map(([p, off]) => wd(scene, 3, p, 0, off)); // offsets: true starts read off the waveform;
  return (
    <>
      <Clock cx={620 + (Q.cx - 620) * k} cy={480 + (Q.cy - 480) * k} r={320 + (Q.r - 320) * k} />
      <QCard x={640} y={170} w={1220} sz={56} m2={wd(scene, 2, 'one')} m3={wd(scene, 2, 'for')} fade />
      <ChoiceRow x={640} y={490} size={60} pulses={pulses} fade />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Clock {...Q} />
    <QCard x={640} y={170} w={1220} sz={56} m1={wd(scene, 0, 'smaller')} m3={wd(scene, 1, 'first')} />
    <ChoiceRow x={640} y={490} size={60} />
    <Chip x={640} y={612} start={wd(scene, 0, 'short')} color={MIN_C} soft size={54}>smaller angle = the short way around</Chip>
    <Chip x={640} y={718} start={wd(scene, 1, 'first')} color={HR_C} size={54}>the FIRST time</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={260} cy={440} r={200} />
    <QCard x={510} y={170} w={860} sz={52} />
    <ChoiceRow x={510} y={550} size={50} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const CL = { cx: 390, cy: 440, r: 270 };
const RX = 780;
const Speeds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const m = kfv(f, [[w(3, 'after'), 0], [w(3, 'degrees'), 10]]);
  const wedge = ease(f, w(0, 'six'), 14) * (1 - ease(f, w(1, 'hour') - 6, 10));
  return (
    <>
      <Clock {...CL} m={m} pulseMin={w(0, 'minute')} pulseHr={w(1, 'hour')} arcs={[{ from: 0, len: 6, k: 0.93, color: MIN_C, o: wedge, w: 18 }, gapArc(m)]} />
      <Chip x={CL.cx} y={726} center start={w(3, 'gap')} color={MIN_C} soft size={48}>the gap</Chip>
      <EqSplit x={RX} y={150} color={MIN_C} parts={[[T`\text{minute hand: }`, 4], [T`6^\circ`, w(0, 'six')], [T`\text{ per minute}`, w(0, 'every')]]} />
      <EqSplit x={RX} y={245} color={HR_C} parts={[[T`\text{hour hand: }`, 4], [T`30^\circ`, w(1, 'thirty')], [T`\text{ per hour}`, w(1, 'an')]]} />
      <EqSplit x={1090} y={330} color={HR_C} parts={[[T`=\dfrac{1}{2}\,{}^\circ`, w(1, 'half')], [T`\text{ per minute}`, w(1, 'degree')]]} />
      <EqSplit x={RX} y={500} parts={[[T`6`, w(2, 'six')], [T`-`, w(2, 'minus')], [T`\dfrac{1}{2}`, w(2, 'half')], [T`= 5\dfrac{1}{2}`, w(2, 'five')]]} />
      <Chip x={1190} y={528} start={w(2, 'five')} color={MIN_C} soft size={50}>pulls ahead each minute</Chip>
      <EqSplit x={RX} y={680} parts={[[T`\text{after }t\text{ min: gap}`, w(3, 'after')], [T`= 5\dfrac{1}{2}t\text{ degrees}`, w(3, 'five')]]} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const ans = w(4, 'twenty-four');
  const end = lineEnd(scene, 4);
  const m = kfv(f, [[w(0, 'first'), 0], [at(scene, 0, 1), 10], [ans, 10], [ans + 24, 24]]);
  return (
    <>
      <Clock {...CL} m={m} arcs={[gapArc(m)]} />
      <Readout cx={CL.cx} y={CL.cy + CL.r + 28} m={m} start={ans} />
      <AngleBar y={170} fill={5.5 * m} mark={132} markAt={w(0, 'target')} endAt={w(0, 'half')} endTex="half turn" />
      <Eq x={RX} y={305} start={w(1, 'five')} tex={T`5\dfrac{1}{2}t = 132`} size={60} />
      <Chip x={1290} y={335} start={w(2, 'double')} color={HR_C} soft size={52}>×2 both sides</Chip>
      <Eq x={RX} y={472} start={w(2, 'eleven')} tex={T`11t = 264`} size={60} />
      <RowBox x={RX} y={570} start={w(3, 'divide')}>
        <Tex tex={T`t = \dfrac{264}{11} =`} size={60} />
        <FillBox at={ans} tex="24" />
        {f >= ans && <Tex tex={T`\text{minutes}`} size={72} color={OK} />}
      </RowBox>
      <ChoiceRow x={RX} y={738} size={52} greenAt={end} />
      <Confetti x={1760} y={480} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

const CheckScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const a = ease(f, w(0, 'turns'), 60);
  const b = ease(f, w(1, 'turns'), 30);
  const c = ease(f, w(2, 'is'), 14);
  return (
    <>
      <Clock {...CL} m={24} arcs={[
        { from: 0, len: 144 * a, k: 0.63, color: MIN_C, o: 1 - 0.65 * c },
        { from: 0, len: 12 * b, k: 0.45, color: HR_C, o: 1 - 0.65 * c },
        gapArc(24, c),
      ]} />
      <Readout cx={CL.cx} y={CL.cy + CL.r + 28} m={24} />
      <Label x={RX} y={170} center={false} start={-10} size={54} weight={900} color={MIN_C}>minute hand</Label>
      <EqSplit x={RX} y={240} size={72} parts={[[T`24 \times 6`, w(0, 'twenty-four')], [T`= 144^\circ`, w(0, 'one')]]} />
      <Label x={RX} y={380} center={false} start={w(1, 'hour')} size={54} weight={900} color={HR_C}>hour hand</Label>
      <EqSplit x={RX} y={450} size={72} parts={[[T`24 \div 2`, w(1, 'half')], [T`= 12^\circ`, w(1, 'twelve')]]} />
      <Label x={RX} y={590} center={false} start={at(scene, 2, 0)} size={54} weight={900}>the gap</Label>
      <EqSplit x={RX} y={660} size={72} parts={[[T`144 - 12`, at(scene, 2, 0)], [T`= 132^\circ`, w(2, 'one', 1)], [T`\checkmark`, w(2, 'works')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 2 ----------
const TW = 140;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const t0 = w(1, 'elevens');
  const step = (w(1, 'twelve') - t0) / 12;
  const born = (i: number) => Math.round(t0 + step * i);
  const m = kfv(f, [[w(0, 'gap'), 0], [w(0, 'eleven'), 2], [t0 + step, 2], [t0 + 12 * step, 24]]);
  return (
    <>
      <Clock cx={1600} cy={330} r={195} m={m} arcs={[gapArc(m)]} />
      <EqSplit x={140} y={150} size={64} parts={[[T`2\text{ minutes}`, w(0, 'two')], [T`\to`, w(0, 'opens')], [T`11^\circ`, w(0, 'eleven')]]} />
      <Chip x={720} y={138} start={w(0, 'degrees')} color={MIN_C} soft size={54}>5½° twice</Chip>
      <Chip x={140} y={298} start={-10} end={at(scene, 1, 0)} color={HR_C} soft size={54}>a way with no fractions</Chip>
      <RowBox x={140} y={290} start={at(scene, 1, 0)}>
        <Tex tex={T`11 \times{}`} size={64} />
        <FillBox at={w(1, 'twelve')} tex="12" color={HR_C} />
        <span style={{ opacity: ease(f, w(1, 'one'), 8) }}><Tex tex={T`= 132`} size={64} /></span>
      </RowBox>
      <Chip x={730} y={298} start={w(1, 'twelve', 1)} color={HR_C} soft size={54}>12 steps</Chip>
      <EqSplit x={140} y={420} size={64} parts={[[T`12 \times 2`, w(2, 'twelve')], [T`= 24\text{ minutes}`, w(2, 'twenty-four')]]} lastColor={OK} />
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 120 + i * TW, top: 550, width: TW - 6 }}>
          <div style={{ height: 84, boxSizing: 'border-box', border: `4px dashed ${MET}`, borderRadius: 14, opacity: ease(f, at(scene, 1, 0), 10) }} />
          {f >= born(i) && <div style={{ position: 'absolute', left: 0, top: 0, width: TW - 6, height: 84, borderRadius: 14, background: MIN_C, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.06, pop(f, born(i)))})` }}>11°</div>}
          <div style={{ textAlign: 'center', fontSize: 48, lineHeight: 1.2, fontWeight: 800, color: HR_C, whiteSpace: 'nowrap', marginTop: 4, opacity: ease(f, w(2, 'two') + i * 2, 8) }}>2 min</div>
        </div>
      ))}
      <Chip x={960} y={735} center start={w(3, 'when', 1)} color={HR_C} size={54}>Pick it: the target is a multiple of 11</Chip>
    </>
  );
};

// ---------- traps ----------
const TC = { cx: 340, cy: 500, r: 245 };
const TX = 700;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const L = (i: number) => at(scene, i, 0);
  const S2 = w(5, "there's"); // the second-time part starts here, so that 143 degrees stays up 2 s
  // the clock's time: a hard cut to each trap's own minute, a real sweep only for the second time
  const m = f < L(3) ? 22 : f < S2 ? 26 : f < L(7) ? kfv(f, [[S2, 26], [w(5, 'half'), PEAK], [w(6, 'long'), SECOND]]) : f < L(8) ? 38 : SECOND;
  const inA = f < L(3), second = f >= S2, inD = f >= L(7) && f < L(8);
  const creep = ease(f, w(1, 'creeps'), 40);
  const hr = 0.5 * m * (inA ? creep : 1);
  const gap = 6 * m - hr;
  const arcs: Arc[] = !second
    ? [{ from: hr, len: gap, k: 0.36, color: inA && creep < 0.02 ? RED : MIN_C }]
    : inD
      ? [{ from: 0, len: 6 * m, k: 0.36, color: AMB }] // 228 degrees, measured from the pretend hand at 12
      : f >= L(8)
        ? [{ from: hr, len: gap, k: 0.36, color: AMB }]
        : [
            { from: hr, len: gap, k: 0.36, color: gap > 180 ? MET : MIN_C },
            ...(gap > 180 ? [{ from: 6 * m, len: 360 - gap, k: 0.36, color: MIN_C, o: ease(f, w(5, 'half'), 10) } as Arc] : []),
            { from: hr, len: gap, k: 0.36, color: AMB, o: ease(f, w(6, 'long'), 12) },
          ];
  const bad: [number, number][] = [[L(0), L(3)], [INF, INF], [L(3), S2], [L(7), L(8)], [L(8), INF]];
  return (
    <>
      <ChoiceRow x={TX} y={130} size={54} bad={bad} />
      <Clock {...TC} m={m} hr={hr} hrO={inA ? ease(creep, 0, 0.1) : 1} ghost={inA || inD ? 1 : 0} arcs={arcs} />
      {(!second || f >= L(7)) && <Readout cx={TC.cx} y={TC.cy + TC.r + 16} m={m} about={f >= L(8)} />}
      <Win from={0} to={S2}>
        <Label x={TX} y={240} center={false} start={-10} size={54} weight={900} color={C.muted}>target gap: 132°</Label>
      </Win>
      <Win from={L(0)} to={L(3)}>
        <EqSplit x={TX} y={325} size={64} parts={[[T`132 \div 6`, w(0, 'one')], [T`= 22`, w(0, 'six')]]} />
        <Label x={TX} y={425} center={false} start={w(1, 'pretends')} size={54} weight={900} color={RED}>✗ “the hour hand stands still”</Label>
        <EqSplit x={TX} y={515} size={64} color={HR_C} parts={[[T`\text{it creeps }`, w(1, 'creeps')], [T`22 \div 2 = 11^\circ`, w(1, 'eleven')]]} />
        <EqSplit x={TX} y={615} size={64} parts={[[T`132 - 11`, w(2, 'gap')], [T`= 121^\circ`, w(2, 'one')]]} />
        <Chip x={TX} y={722} start={w(2, 'degrees')} color={RED} size={54}>not at 132° yet</Chip>
      </Win>
      <Win from={L(3)} to={S2}>
        <Label x={TX} y={325} center={false} start={L(3) - 10} size={54} weight={900} color={RED}>
          ✗ gain rounded down<span style={{ opacity: ease(f, w(3, 'five'), 8) }}> to 5</span>
        </Label>
        <Eq x={TX} y={405} start={w(3, 'five')} tex={T`132 \div 5 = 26\dfrac{2}{5}`} size={64} />
        <Eq x={TX} y={565} start={w(4, 'one')} tex={T`26 \times 5\dfrac{1}{2} = 143^\circ`} size={64} />
        <Chip x={TX} y={735} start={w(4, 'one')} color={RED} size={54}>already past 132°</Chip>
      </Win>
      <Win from={S2}>
        <Chip x={TX} y={240} start={S2 - 10} color={HR_C} size={54}>a second time: past a half turn</Chip>
        <EqSplit x={TX} y={340} size={64} color="#c47a00" parts={[[T`\text{long way: }`, w(6, 'long')], [T`360 - 132`, w(6, 'three')], [T`= 228^\circ`, w(6, 'two')]]} />
      </Win>
      <Win from={S2} to={L(7)}>
        <Eq x={TX} y={450} start={w(6, 'one')} tex={T`\text{short way: }132^\circ`} size={64} color={MIN_C} />
      </Win>
      <Win from={L(7)} to={L(8)}>
        <EqSplit x={TX} y={450} size={64} parts={[[T`228 \div 6`, w(7, 'divided')], [T`= 38`, w(7, 'six')]]} />
        <Label x={TX} y={560} center={false} start={w(7, 'hour')} size={54} weight={900} color={RED}>✗ “the hour hand stands still”</Label>
      </Win>
      <Win from={L(8)}>
        <Eq x={TX} y={455} start={w(8, 'about')} tex={T`228 \div 5\dfrac{1}{2} = 41\dfrac{5}{11} \approx 41`} size={64} />
        <Label x={TX} y={625} center={false} start={w(8, 'right')} size={54} weight={900} color={OK}>✓ right gain</Label>
        <Chip x={TX} y={712} start={w(8, 'but')} color={RED} size={54}>but that’s the second time</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; s1?: number; s2?: number; s3?: number }> = ({ w, s1 = -20, s2 = -20, s3 = -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card, left: 640, top: 290, width: w, fontSize: 58, ...fadeUp(f, s1, 10) }}>
      A clock shows <b style={{ color: HR_C }}>6:00</b>.{' '}
      <span style={{ opacity: ease(f, s2, 10) }}>
        After how many minutes is the smaller angle between the hands equal to <span style={{ opacity: ease(f, s3, 10), fontWeight: 900, color: HR_C }}>114°</span> for the first time?
      </span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Clock {...Q} cy={470} m={360} />
    <Chip x={640} y={160} start={0} color={MIN_C} size={60}>Your turn!</Chip>
    <VCard w={1220} s1={wd(scene, 0, 'clock')} s2={at(scene, 1, 0)} s3={wd(scene, 1, 'one')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Clock {...Q} cy={470} m={360} />
    <Chip x={640} y={160} start={-20} color={MIN_C} size={60}>Your turn!</Chip>
    <VCard w={740} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const ans = w(4, 'twelve');
  const end = lineEnd(scene, 4);
  const d = kfv(f, [[w(1, 'chases'), 0], [w(1, 'closes') + 14, 5], [ans, 5], [ans + 14, 12]]); // minutes after 6:00
  const gap = 180 - 5.5 * d;
  return (
    <>
      <Clock {...CL} m={360 + d} arcs={[{ from: 6 * d, len: gap, k: 0.36, color: MIN_C, o: ease(f, w(0, 'gap'), 12) }]} />
      <Readout cx={CL.cx} y={CL.cy + CL.r + 28} m={360 + d} />
      <AngleBar y={170} fill={gap} mark={114} markAt={w(1, 'one')} endAt={w(0, 'one')} endTex="180°" rest={w(2, 'sixty-six')} />
      <EqSplit x={RX} y={335} size={64} parts={[[T`180 - 114`, w(2, 'one')], [T`= 66^\circ`, w(2, 'sixty-six')]]} />
      <Eq x={RX} y={430} start={w(2, 'six')} tex={T`66 = 6 \times 11`} size={64} />
      {Array.from({ length: 6 }, (_, i) => {
        const s = w(3, 'two') + i * 7;
        return f < s ? null : (
          <div key={i} style={{ position: 'absolute', left: RX + i * 160, top: 540, width: 150, height: 84, borderRadius: 14, background: HR_C, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${Math.min(1.06, pop(f, s))})` }}>2 min</div>
        );
      })}
      <RowBox x={RX} y={665} start={w(3, 'six')}>
        <Tex tex={T`6 \times 2 =`} size={72} />
        <FillBox at={ans} tex="12" />
        {f >= ans && <Tex tex={T`\text{minutes}`} size={72} color={OK} />}
      </RowBox>
      <Confetti x={1740} y={720} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const m = f < at(scene, 1, 0) ? kfv(f, [[w(0, 'both'), 0], [w(0, 'move') + 20, 12]]) : kfv(f, [[at(scene, 1, 0) + 14, 12], [w(1, 'twelve'), 0], [w(1, 'open'), 0], [w(1, 'scissors') + 20, 16]]);
  const strike = ease(f, w(0, 'speed'), 12);
  return (
    <>
      <Clock {...CL} m={m} arcs={[gapArc(m)]} />
      <Label x={RX} y={180} center={false} start={w(0, 'big')} size={64} weight={900}>both hands move</Label>
      <EqSplit x={RX} y={310} size={84} color={MIN_C} parts={[[T`\text{angle} \div{}`, w(0, 'divide')], [T`5\dfrac{1}{2}`, w(0, 'minute')]]} />
      <Label x={1330} y={383} center={false} start={w(0, 'gains')} size={54} weight={900} color={MIN_C}>✓ what it gains</Label>
      <Eq x={RX} y={550} start={w(0, 'not')} tex={T`\text{angle} \div 6`} size={84} color={C.muted} />
      <div style={{ position: 'absolute', left: RX - 10, top: 600, width: 425 * strike, height: 10, borderRadius: 5, background: RED }} />
      <Label x={1330} y={565} center={false} start={w(0, 'full')} size={54} weight={900} color={RED}>✗ its full speed</Label>
      <SignOff start={w(1, 'see') - 6} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-speeds': Speeds,
  'sol1-solve': Solve,
  'sol1-check': CheckScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the clock at 12:00 with a dashed 132° tag beside it. No answer, no opened hands.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Soon', 'This', <span key="u" style={{ color: RED }}>Wide?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Clock cx={215} cy={300} r={205} />
      <div style={{ position: 'absolute', left: 435, top: 245, background: '#fff', color: RED, border: `7px dashed ${RED}`, borderRadius: 26, padding: '6px 18px', fontSize: 78, lineHeight: 1.2, fontWeight: 900, whiteSpace: 'nowrap' }}>132°</div>
    </div>
  </ThumbFrame>
);
