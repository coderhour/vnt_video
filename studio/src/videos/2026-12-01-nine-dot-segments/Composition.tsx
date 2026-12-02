import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { staticFile } from 'remotion';
import WORDS from './words.json';

export const SLUG = '2026-12-01-nine-dot-segments';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#9aa3b5';

type Pt = [number, number];
type Seg2 = [Pt, Pt];

// ---------- word timing (words.json: frame of each spoken word, relative to the line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` in line i. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- grid geometry ----------
const mkP = (ox: number, oy: number, sp: number) => (c: number, r: number): Pt => [ox + c * sp, oy + r * sp];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const SOL = mkP(300, 240, 200); // solution grid
const NINE: Pt[] = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) NINE.push([c, r]);
const ROWB: Seg2[] = [0, 1, 2].map((r) => [[0, r], [2, r]] as Seg2);
const COLB: Seg2[] = [0, 1, 2].map((c) => [[c, 0], [c, 2]] as Seg2);
const DIAGB: Seg2[] = [[[0, 0], [2, 2]], [[2, 0], [0, 2]]];
const BAD8: Seg2[] = [...ROWB, ...COLB, ...DIAGB];
const SIDES: Seg2[] = [
  ...[0, 1, 2].flatMap((r) => [0, 1].map((c) => [[c, r], [c + 1, r]] as Seg2)),
  ...[0, 1, 2].flatMap((c) => [0, 1].map((r) => [[c, r], [c, r + 1]] as Seg2)),
];
const SHORTD: Seg2[] = [0, 1].flatMap((r) => [0, 1].flatMap((c) => [[[c, r], [c + 1, r + 1]], [[c + 1, r], [c, r + 1]]] as Seg2[]));
const SLANTS: Seg2[] = [
  ...[0, 1].flatMap((c) => [[[c, 0], [c + 1, 2]], [[c + 1, 0], [c, 2]]] as Seg2[]), // two tall 1x2 boxes
  ...[0, 1].flatMap((r) => [[[0, r], [2, r + 1]], [[2, r], [0, r + 1]]] as Seg2[]), // two wide 2x1 boxes
];
const CENTER4: Seg2[] = [ROWB[1], COLB[1], DIAGB[0], DIAGB[1]];
const EDGES4: Seg2[] = [ROWB[0], ROWB[2], COLB[0], COLB[2]];

// ---------- building blocks ----------
const Dots: React.FC<{ p: (c: number, r: number) => Pt; cols: number; rows: number; r?: number; start?: number }> = ({ p, cols, rows, r = 14, start }) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const s = start === undefined ? 1 : pop(f, start + (y * cols + x) * 2);
      const [cx, cy] = p(x, y);
      out.push(<circle key={`${x}-${y}`} cx={cx} cy={cy} r={r * Math.min(1.15, s)} fill="#333333" />);
    }
  return <g>{out}</g>;
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; dur?: number; w?: number; op?: number; dash?: boolean; pulse?: number }> = ({
  a, b, color, start, end = INF, dur = 10, w = 9, op = 1, dash = false, pulse,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = ease(f, start, dur);
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 22)));
  const o = op * (1 - ease(f, end - 8, 8));
  return (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * q} y2={a[1] + (b[1] - a[1]) * q} stroke={color} strokeWidth={w * (1 + 0.5 * pl)} strokeLinecap="round" strokeDasharray={dash ? '4 20' : undefined} opacity={o} />
  );
};

const Ring: React.FC<{ at: Pt; start: number; end?: number; r?: number; color?: string }> = ({ at: pt, start, end = INF, r = 27, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return <circle cx={pt[0]} cy={pt[1]} r={r * Math.min(1.1, s)} fill="none" stroke={color} strokeWidth={7} opacity={ease(f, start, 5) * (1 - ease(f, end - 8, 8))} />;
};

const Dot: React.FC<{ at: Pt; start: number; end?: number; r?: number; color: string }> = ({ at: pt, start, end = INF, r = 17, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={pt[0]} cy={pt[1]} r={r * Math.min(1.1, pop(f, start))} fill={color} opacity={1 - ease(f, end - 8, 8)} />;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; w?: number }> = ({ a, b, color, start, end = INF, w = 7 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = ease(f, start, 10);
  const o = 1 - ease(f, end - 8, 8);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hx = (s: number) => b[0] - 24 * Math.cos(ang + s);
  const hy = (s: number) => b[1] - 24 * Math.sin(ang + s);
  return (
    <g opacity={o * q} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${hx(0.5)} ${hy(0.5)} L ${b[0]} ${b[1]} L ${hx(-0.5)} ${hy(-0.5)}`} />
    </g>
  );
};

const TickMark: React.FC<{ at: Pt; start: number; end?: number; color?: string }> = ({ at: pt, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = ease(f, start, 10);
  return (
    <path d={`M ${pt[0] - 26} ${pt[1]} L ${pt[0] - 8} ${pt[1] + 20} L ${pt[0] + 28} ${pt[1] - 22}`} stroke={color} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={q * (1 - ease(f, end - 8, 8))} />
  );
};
const CrossMark: React.FC<{ at: Pt; start: number; end?: number }> = ({ at: pt, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = ease(f, start, 10);
  const s = 26;
  return (
    <g opacity={q * (1 - ease(f, end - 8, 8))} stroke={RED} strokeWidth={13} strokeLinecap="round">
      <line x1={pt[0] - s} y1={pt[1] - s} x2={pt[0] + s} y2={pt[1] + s} />
      <line x1={pt[0] + s} y1={pt[1] - s} x2={pt[0] - s} y2={pt[1] + s} />
    </g>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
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

/** An answer box: empty until `at`, then the value pops in. */
const AnsBox: React.FC<{ at: number; text: string }> = ({ at: t, text }) => {
  const f = useCurrentFrame();
  const filled = f >= t;
  const p = filled ? Math.min(1.15, pop(f, t)) : 1;
  return (
    <div style={{ minWidth: 130, height: 86, boxSizing: 'border-box', borderRadius: 18, border: `6px ${filled ? 'solid' : 'dashed'} ${filled ? OK : MET}`, background: filled ? OK : '#fff', color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20px', transform: `scale(${p})` }}>
      {filled ? text : ''}
    </div>
  );
};

// ---------- question card and the five choices ----------
const QUESTION_A = 'The figure shows ';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; short?: boolean }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, short = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      {short ? (
        <>How many segments joining two of the points {mk(m2, 'pass through none of the other points')}?</>
      ) : (
        <>
          {QUESTION_A}
          {mk(m1, '9 points in a 3 by 3 square grid')}. How many segments joining two of the points {mk(m2, 'pass through none of the other points')}?
        </>
      )}
    </div>
  );
};
const CHOICES = ['20', '28', '30', '32', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenIdx?: number; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size = 48, pulses = [], greenIdx = -1, greenAt = INF, start = 0, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === greenIdx && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Pencil: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: 'absolute', left: x, top: y }} width={64} height={64} viewBox="0 0 64 64">
    <polygon points="8,56 12,40 40,12 52,24 24,52" fill={AMB} stroke="#b57400" strokeWidth={3} strokeLinejoin="round" />
    <polygon points="8,56 12,40 24,52" fill="#f2d9b0" stroke="#b57400" strokeWidth={3} strokeLinejoin="round" />
    <polygon points="40,12 46,6 58,18 52,24" fill="#ef7a7a" stroke="#b57400" strokeWidth={3} strokeLinejoin="round" />
  </svg>
);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkP(720, 200, 240);
  const chipAt = wd(scene, 0, 'thirty-six', 0, -6);
  const trapAt = wd(scene, 0, 'right');
  const wob = Math.sin((f - trapAt) / 3) * 4 * (f >= trapAt ? 1 - ease(f, trapAt + 40, 20) : 0);
  const red = f >= trapAt;
  return (
    <>
      <Stage>
        <Dots p={g} cols={3} rows={3} r={16} start={0} />
      </Stage>
      <div style={{ position: 'absolute', left: 1400, top: 250, display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, wd(scene, 0, 'sana'), 10) }}>
        <Pencil x={0} y={0} />
        <span style={{ marginLeft: 70, fontSize: 60, fontWeight: 900 }}>Sana</span>
      </div>
      <div style={{ position: 'absolute', left: 1400, top: 360, opacity: ease(f, chipAt, 8), transform: `scale(${Math.min(1.1, pop(f, chipAt))}) rotate(${wob}deg)`, transformOrigin: '0 50%', background: C.card, border: `6px solid ${red ? RED : C.line}`, borderRadius: 999, padding: '2px 44px', fontSize: 100, fontWeight: 900, color: red ? RED : C.ink, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        36
      </div>
      <Label x={1400} y={520} start={trapAt} size={64} color={RED}>right?</Label>
    </>
  );
};

// ---------- question (grid slides left; prompt + choices) ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = mkP(720 - 360 * k, 200 + 60 * k, 240 - 40 * k);
  const pulses = ['twenty', 'twenty-eight', 'thirty', 'thirty-two', 'thirty-six'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Stage>
        <Dots p={g} cols={3} rows={3} r={16} />
      </Stage>
      <QCard x={900} y={190} w={960} m1={wd(scene, 1, 'nine')} m2={wd(scene, 2, 'pass')} />
      <ChoiceRow x={900} y={580} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const QG = mkP(360, 260, 200);
const Asked: SceneComponent = ({ scene }) => {
  const a = QG(0, 0), b = QG(1, 0);
  const c = QG(0, 2), d = QG(2, 2), m = QG(1, 2);
  const s1 = wd(scene, 0, 'segment');
  const okAt = wd(scene, 1, 'counts');
  const rs = wd(scene, 1, 'one');
  const end = scene.frames - 14;
  return (
    <>
      <Stage>
        <Dots p={QG} cols={3} rows={3} r={16} />
        <Seg a={a} b={b} color={OK} start={s1} end={end} w={11} />
        <TickMark at={[(a[0] + b[0]) / 2, a[1] - 46]} start={okAt} end={end} />
        <Seg a={c} b={d} color={RED} start={rs} end={end} w={11} />
        <Ring at={m} start={wd(scene, 1, 'point', 0)} end={end} />
        <CrossMark at={[m[0], m[1] + 62]} start={wd(scene, 1, 'middle')} end={end} />
      </Stage>
      <QCard x={900} y={190} w={960} m1={0} m2={0} />
      <ChoiceRow x={900} y={580} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = mkP(140, 560, 130);
  return (
    <>
      <Stage>
        <Dots p={g} cols={3} rows={3} r={14} />
      </Stage>
      <QCard x={60} y={190} w={1240} />
      <ChoiceRow x={520} y={640} gap={12} />
      <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: all pairs ----------
const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const o = SOL(0, 0);
  const others = NINE.filter((p) => !(p[0] === 0 && p[1] === 0));
  const fan0 = wd(scene, 1, 'any');
  const step0 = wd(scene, 1, 'nine', 1);
  const flash1 = wd(scene, 2, 'once');
  const mA = SOL(0, 0), mB = SOL(1, 1);
  const nine = wd(scene, 1, 'nine', 1);
  return (
    <>
      <Stage>
        <Dots p={SOL} cols={3} rows={3} r={16} />
        {others.map((p, i) => (
          <Seg key={`a${i}`} a={o} b={SOL(p[0], p[1])} color={MET} start={fan0 + i * 3} end={step0} w={7} />
        ))}
        {NINE.slice(1).map((pt, k) => {
          const t0 = step0 + 4 + k * 5;
          return NINE.filter((q) => q !== pt).map((q, i) => (
            <GhostSeg key={`g${k}-${i}`} a={SOL(pt[0], pt[1])} b={SOL(q[0], q[1])} start={t0} />
          ));
        })}
        <Seg a={mA} b={mB} color={VIO} start={flash1} end={flash1 + 18} dur={4} w={12} />
        <Seg a={mA} b={mB} color={VIO} start={flash1 + 26} end={flash1 + 46} dur={4} w={12} />
        <Arrow a={[mA[0] + 18, mA[1] + 6]} b={[mA[0] + 112, mA[1] + 100]} color={AMB} start={flash1} end={flash1 + 46} w={6} />
        <Arrow a={[mB[0] - 18, mB[1] - 6]} b={[mB[0] - 112, mB[1] - 100]} color={AMB} start={flash1 + 4} end={flash1 + 46} w={6} />
      </Stage>
      <Label x={900} y={190} start={0} size={60} weight={900} color={GRN}>All pairs − bad ones</Label>
      <Chip x={900} y={285} start={wd(scene, 1, 'eight')} end={L3} color={MET} size={52}>8</Chip>
      <Chip x={1030} y={285} start={nine} end={L3} color={VIO} size={52}>×9</Chip>
      <EqSplit x={900} y={385} parts={[[T`9 \times 8 =`, nine], [T`72`, wd(scene, 1, 'seventy-two')]]} />
      <EqSplit x={900} y={485} parts={[[T`72 \div 2 =`, wd(scene, 2, 'seventy-two')], [T`36`, wd(scene, 2, 'thirty-six')]]} />
      <Chip x={900} y={610} start={wd(scene, 3, "sana's")} color={VIO} size={52} soft>Sana&apos;s 36 = every pair</Chip>
      <Label x={900} y={715} start={wd(scene, 3, 'which')} size={52} weight={800} color={RED}>which run over a third point?</Label>
      <div style={{ position: 'absolute', left: -999 }}>{L2 + L4}</div>
    </>
  );
};
/** A faint segment that pulses once at `start` (the fan from one point). */
const GhostSeg: React.FC<{ a: Pt; b: Pt; start: number }> = ({ a, b, start }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + 10) return null;
  const o = Math.sin((Math.PI * (f - start)) / 10) * 0.5;
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={MET} strokeWidth={6} strokeLinecap="round" opacity={o} />;
};

// ---------- solution 1: the bad ones ----------
const SolBad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const rowT = [0, 1, 2].map((i) => wd(scene, 1, 'three', 0, i * 10));
  const colT = [0, 1, 2].map((i) => wd(scene, 1, 'three', 2, i * 11));
  const diagT = [wd(scene, 2, 'corner'), wd(scene, 2, 'corner', 0, 22)];
  const n = rowT.filter((t) => f >= t).length + colT.filter((t) => f >= t).length;
  const slant: Seg2 = [[0, 0], [1, 2]];
  return (
    <>
      <Stage>
        <Dots p={SOL} cols={3} rows={3} r={16} />
        {ROWB.map((s, i) => (
          <g key={`r${i}`}>
            <Seg a={SOL(...s[0])} b={SOL(...s[1])} color={RED} start={rowT[i]} />
            <Ring at={SOL(1, i)} start={rowT[i] + 6} />
          </g>
        ))}
        {COLB.map((s, i) => (
          <g key={`c${i}`}>
            <Seg a={SOL(...s[0])} b={SOL(...s[1])} color={RED} start={colT[i]} />
            <Ring at={SOL(i, 1)} start={colT[i] + 6} />
          </g>
        ))}
        {DIAGB.map((s, i) => (
          <Seg key={`d${i}`} a={SOL(...s[0])} b={SOL(...s[1])} color={RED} start={diagT[i]} />
        ))}
        <Ring at={SOL(1, 1)} start={diagT[0] + 10} />
        <Seg a={SOL(...slant[0])} b={SOL(...slant[1])} color={MET} start={wd(scene, 3, 'any') + 6} end={L5 - 20} w={10} />
      </Stage>
      {/* L1: end, middle, end */}
      <Win from={0} to={L4}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
          <line x1={1000} y1={360} x2={1000 + 320 * ease(f, wd(scene, 0, 'end'), 40)} y2={360} stroke={C.ink} strokeWidth={5} opacity={0.35} />
          {[wd(scene, 0, 'end'), wd(scene, 0, 'middle'), wd(scene, 0, 'end', 1)].map((t, i) => (
            <circle key={i} cx={1000 + i * 160} cy={360} r={20 * Math.min(1.1, pop(f, t))} fill={i === 1 ? RED : C.ink} opacity={f >= t ? 1 : 0} />
          ))}
        </svg>
      </Win>
      {['end', 'middle', 'end'].map((t, i) => (
        <Label key={i} x={1000 + i * 160} y={400} center start={[wd(scene, 0, 'end'), wd(scene, 0, 'middle'), wd(scene, 0, 'end', 1)][i]} end={L4} size={48} color={C.muted}>{t}</Label>
      ))}
      {/* counter L2 */}
      <Label x={900} y={190} start={0} end={L3} size={60} weight={900} color={RED}>bad: {n}</Label>
      {/* tally L3-L4 */}
      <EqSplit x={900} y={190} parts={[[<span key="a">rows 3 · columns 3 · diagonals</span>, L3], [<span key="b">2</span>, wd(scene, 2, 'two', 1)]]} size={66} end={L5} />
      <Label x={900} y={470} start={wd(scene, 3, 'two')} end={L5} size={52} color={C.muted}>only 2 points on this line</Label>
      {/* L5 */}
      <EqSplit x={900} y={190} parts={[[T`3 +`, wd(scene, 4, 'three')], [T`3 +`, wd(scene, 4, 'three', 1)], [T`2 =`, wd(scene, 4, 'two')], [T`8`, wd(scene, 4, 'eight')]]} size={72} />
      <Label x={900} y={310} start={wd(scene, 4, 'eight')} size={72} weight={900} color={RED}>8 bad</Label>
      <div style={{ position: 'absolute', left: -999 }}>{L2}</div>
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const eightFade = L2 + 4;
  return (
    <>
      <Stage>
        <Dots p={SOL} cols={3} rows={3} r={16} />
        {BAD8.map((s, i) => (
          <Seg key={i} a={SOL(...s[0])} b={SOL(...s[1])} color={RED} start={0} end={eightFade + 16} dur={1} />
        ))}
      </Stage>
      <EqSplit x={900} y={230} size={80} parts={[[T`36 -`, wd(scene, 0, 'thirty-six')], [T`8 =`, wd(scene, 0, 'eight')], [<AnsBox key="box" at={L2} text="28" />, wd(scene, 0, 'minus')]]} />
      <ChoiceRow x={900} y={460} greenIdx={1} greenAt={L2} start={0} />
      <Confetti x={1450} y={330} start={L2} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by shape ----------
const TX = [860, 1210, 1560];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const rowT = (i: number) => wd(scene, 1, 'each', 0, i * 4);
  const colT = (i: number) => wd(scene, 1, 'each', 1, i * 4);
  // 4 small squares
  const sqs: Pt[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const shortT = wd(scene, 2, 'across');
  const dT = (i: number) => wd(scene, 2, 'four', 0, i * 3);
  const sl1 = wd(scene, 3, 'slants');
  const sl2 = wd(scene, 3, 'two', 1, -4);
  // L5 boxes one at a time: tall c0, tall c1, wide r0, wide r1
  const boxT = [wd(scene, 4, 'skinny'), wd(scene, 4, 'four') + 2, wd(scene, 4, 'two', 0, 0) + 12, wd(scene, 4, 'slants') + 6];
  const boxes: [Pt, Pt][] = [
    [[0, 0], [1, 2]],
    [[1, 0], [2, 2]],
    [[0, 0], [2, 1]],
    [[0, 1], [2, 2]],
  ];
  const slBy = (k: number): Seg2[] => [SLANTS[2 * k], SLANTS[2 * k + 1]];
  const ex1 = wd(scene, 6, 'straight', 0, -14);
  const ex2 = wd(scene, 6, 'two', 1);
  const gapAt = wd(scene, 5, 'no');
  const slantA: Seg2 = [[0, 0], [1, 2]];
  const slantB: Seg2 = [[0, 0], [2, 1]];
  const j = (p: Pt) => SOL(p[0], p[1]);
  return (
    <>
      <Stage>
        {/* shape 1 */}
        {SIDES.map((s, i) => {
          const t = i < 6 ? rowT(i) : colT(i - 6);
          return <Seg key={`s${i}`} a={j(s[0])} b={j(s[1])} color={GRN} start={t} dur={7} w={10} />;
        })}
        {/* shape 2 */}
        {sqs.map((p, i) => (
          <SquareTint key={`q${i}`} x={SOL(p[0], p[1])[0]} y={SOL(p[0], p[1])[1]} sp={200} start={shortT + i * 2} />
        ))}
        {SHORTD.map((s, i) => (
          <Seg key={`d${i}`} a={j(s[0])} b={j(s[1])} color={VIO} start={dT(0) + i * 3} dur={7} w={10} />
        ))}
        {/* L4 example slants + step arrows */}
        <Seg a={j(slantA[0])} b={j(slantA[1])} color={AMB} start={sl1} w={12} />
        <Arrow a={SOL(0, 0)} b={[SOL(1, 0)[0] - 4, SOL(1, 0)[1]]} color={C.ink} start={wd(scene, 3, 'one', 0)} end={sl2} w={6} />
        <Arrow a={[SOL(1, 0)[0], SOL(1, 0)[1] + 4]} b={SOL(1, 2)} color={C.ink} start={wd(scene, 3, 'two', 0)} end={sl2} w={6} />
        <Seg a={j(slantB[0])} b={j(slantB[1])} color={AMB} start={sl2} w={12} />
        <Arrow a={SOL(0, 0)} b={[SOL(2, 0)[0] - 4, SOL(2, 0)[1]]} color={C.ink} start={wd(scene, 3, 'two', 1)} end={L5} w={6} />
        <Arrow a={[SOL(2, 0)[0], SOL(2, 0)[1] + 4]} b={SOL(2, 1)} color={C.ink} start={wd(scene, 3, 'one', 1)} end={L5} w={6} />
        {/* L5: the four boxes */}
        {boxes.map(([a, b], k) => {
          const t = boxT[k];
          const e = k < 3 ? boxT[k + 1] + 6 : L6 - 14;
          return (
            <g key={`b${k}`}>
              <BoxOutline a={j(a)} b={j(b)} start={t} end={e} />
              {slBy(k).map((s, i) => (
                <Seg key={i} a={j(s[0])} b={j(s[1])} color={AMB} start={t + 8 + i * 8} w={10} dur={7} />
              ))}
            </g>
          );
        })}
        {/* L6: the slant and its gap */}
        <Seg a={j(slantA[0])} b={j(slantA[1])} color={AMB} start={L6} w={16} />
        <Ring at={[SOL(0.5, 1)[0], SOL(0.5, 1)[1]]} start={gapAt} end={L7} r={34} color={VIO} />
        <TickMark at={[SOL(0.5, 1)[0] + 90, SOL(0.5, 1)[1]]} start={gapAt + 6} end={L7} />
        {/* L7: blocked examples */}
        <Seg a={j(ROWB[0][0])} b={j(ROWB[0][1])} color={RED} start={ex1} end={L8} op={1} w={14} />
        <Ring at={SOL(1, 0)} start={ex1 + 6} end={L8} />
        <Seg a={j(DIAGB[0][0])} b={j(DIAGB[0][1])} color={RED} start={ex2} end={L8} op={1} w={14} />
        <Ring at={SOL(1, 1)} start={ex2 + 6} end={L8} />
        <Dots p={SOL} cols={3} rows={3} r={16} />
      </Stage>
      {/* tally */}
      {['Shape 1', 'Shape 2', 'Shape 3'].map((t, i) => (
        <Label key={t} x={TX[i]} y={190} start={wd(scene, 0, 'sorted', 0, i * 8)} size={56} weight={900} color={[GRN, VIO, AMB][i]}>{t}</Label>
      ))}
      <Label x={TX[0]} y={290} start={wd(scene, 1, 'rows')} size={48} color={GRN}>3 rows × 2</Label>
      <Label x={TX[0]} y={360} start={wd(scene, 1, 'columns')} size={48} color={GRN}>3 columns × 2</Label>
      <Label x={TX[0]} y={440} start={wd(scene, 1, 'twelve')} size={84} weight={900} color={GRN}>12</Label>
      <EqSplit x={TX[1]} y={290} size={56} parts={[[T`4 \times 2 =`, wd(scene, 2, 'four')], [T`8`, wd(scene, 2, 'eight')]]} lastColor={VIO} />
      <Label x={TX[1]} y={440} start={wd(scene, 2, 'eight')} size={84} weight={900} color={VIO}>8</Label>
      <EqSplit x={TX[2]} y={290} size={56} parts={[[T`4 \times 2 =`, wd(scene, 4, 'four', 0, 2)], [T`8`, wd(scene, 4, 'eight')]]} lastColor={AMB} />
      <Label x={TX[2]} y={440} start={wd(scene, 4, 'eight')} size={84} weight={900} color={AMB}>8</Label>
      {/* L4 step labels */}
      <Label x={900} y={560} start={wd(scene, 3, 'one')} end={wd(scene, 3, 'two', 1, -4)} size={52} color={C.ink}>1 across, 2 down</Label>
      <Label x={900} y={560} start={wd(scene, 3, 'two', 1)} end={L5} size={52} color={C.ink}>2 across, 1 down</Label>
      <Label x={900} y={560} start={wd(scene, 4, 'one')} end={L6} size={52} color={C.ink}>a 1 by 2 box</Label>
      <Label x={900} y={560} start={gapAt} end={L7} size={52} color={OK}>no point on it!</Label>
      <Label x={900} y={560} start={ex1} end={L8} size={52} color={RED}>2 steps straight</Label>
      <Label x={900} y={640} start={ex2} end={L8} size={52} color={RED}>2 steps diagonal</Label>
      {/* L8 */}
      <EqSplit x={900} y={740} end={L9} size={64} parts={[[T`12 +`, wd(scene, 7, 'twelve')], [T`8 +`, wd(scene, 7, 'eight')], [T`8 =`, wd(scene, 7, 'eight', 1)], [T`28`, wd(scene, 7, 'twenty-eight')]]} lastColor={OK} />
      {/* L9 */}
      <Chip x={900} y={570} start={wd(scene, 8, 'when')} color={GRN} size={56}>When to use it</Chip>
      <Label x={900} y={670} start={wd(scene, 8, 'on')} w={960} size={52} color={C.ink}>small grid: shapes easy to list and check</Label>
      <div style={{ position: 'absolute', left: -999 }}>{f + L9}</div>
    </>
  );
};
const SquareTint: React.FC<{ x: number; y: number; sp: number; start: number }> = ({ x, y, sp, start }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + 50) return null;
  const o = Math.sin((Math.PI * (f - start)) / 50) * 0.28;
  return <rect x={x} y={y} width={sp} height={sp} fill={VIO} opacity={o} />;
};
const BoxOutline: React.FC<{ a: Pt; b: Pt; start: number; end: number }> = ({ a, b, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  return <rect x={Math.min(a[0], b[0])} y={Math.min(a[1], b[1])} width={Math.abs(b[0] - a[0])} height={Math.abs(b[1] - a[1])} fill={AMB} fillOpacity={0.12} stroke={AMB} strokeWidth={7} strokeDasharray="22 12" rx={6} opacity={o} />;
};

// ---------- traps ----------
const TCARD_X = 880;
const TCARD_W = 980;
const TrapCard: React.FC<{ y: number; letter: string; value: string; start: number; valueAt: number; dimAt: number }> = ({ y, letter, value, start, valueAt, dimAt }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const o = ease(f, start, 8) * (1 - 0.62 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', left: TCARD_X, top: y, width: TCARD_W, height: 136, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 26, top: 0, height: 124, display: 'flex', alignItems: 'center', gap: 16, fontSize: 64, fontWeight: 900 }}>
        <span style={{ color: VIO }}>{letter}</span>
        <span style={{ color: RED, opacity: ease(f, valueAt, 8) }}>{value}</span>
      </div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const A1 = at(scene, 1), A3 = at(scene, 3), A5 = at(scene, 5);
  const CY = [185, 335, 485, 635];
  const ex = TCARD_X + 250;
  const cardY = (k: number) => CY[k] + 32;
  // E: the 8 bad ones
  const e0 = wd(scene, 0, 'even');
  // C
  const rc0 = wd(scene, 1, 'rows');
  const sixSeg: Seg2[] = [...ROWB, ...COLB];
  const dg = wd(scene, 2, 'diagonals');
  // D
  const cs0 = wd(scene, 3, 'through');
  const ed0 = wd(scene, 4, 'middle', 0, -4);
  // A
  const nb0 = wd(scene, 5, 'joined');
  const sl0 = wd(scene, 6, 'slants');
  const long8: Seg2[] = [...SLANTS];
  const j = (p: Pt) => SOL(p[0], p[1]);
  return (
    <>
      <Stage>
        <Dots p={SOL} cols={3} rows={3} r={16} />
        {/* E: all 8 */}
        {BAD8.map((s, i) => (
          <Seg key={`e${i}`} a={j(s[0])} b={j(s[1])} color={RED} start={e0 + i * 4} end={A1} pulse={e0 + i * 4} />
        ))}
        {/* C: 6 rows/cols, then the long diagonals */}
        {sixSeg.map((s, i) => (
          <Seg key={`c${i}`} a={j(s[0])} b={j(s[1])} color={RED} start={rc0 + i * 4} end={A3} />
        ))}
        {DIAGB.map((s, i) => (
          <Seg key={`cd${i}`} a={j(s[0])} b={j(s[1])} color={RED} start={dg + i * 6} end={A3} pulse={dg + i * 6} w={11} />
        ))}
        <Ring at={SOL(1, 1)} start={wd(scene, 2, 'center')} end={A3} />
        {/* D: four through the center, then the outer edges */}
        {CENTER4.map((s, i) => (
          <Seg key={`d${i}`} a={j(s[0])} b={j(s[1])} color={RED} start={cs0 + i * 5} end={A5} />
        ))}
        <Ring at={SOL(1, 1)} start={wd(scene, 3, 'center')} end={A5} />
        {EDGES4.map((s, i) => (
          <g key={`ed${i}`}>
            <Seg a={j(s[0])} b={j(s[1])} color={RED} start={ed0 + i * 10} end={A5} pulse={ed0 + i * 10} w={11} />
            <Ring at={mid(j(s[0]), j(s[1]))} start={ed0 + i * 10 + 6} end={A5} />
          </g>
        ))}
        {/* A: neighbours only, then the 8 missed slants */}
        {SIDES.map((s, i) => (
          <Seg key={`ns${i}`} a={j(s[0])} b={j(s[1])} color={GRN} start={nb0 + i} dur={6} w={9} />
        ))}
        {SHORTD.map((s, i) => (
          <Seg key={`nd${i}`} a={j(s[0])} b={j(s[1])} color={VIO} start={nb0 + 12 + i} dur={6} w={9} />
        ))}
        {long8.map((s, i) => (
          <Seg key={`ls${i}`} a={j(s[0])} b={j(s[1])} color={AMB} start={sl0 + i * 3} dash w={9} />
        ))}
      </Stage>
      <TrapCard y={CY[0]} letter="E" value="36" start={0} valueAt={wd(scene, 0, 'thirty-six')} dimAt={A1} />
      <Label x={ex} y={cardY(0)} start={wd(scene, 0, 'every')} size={52} color={RED}>every pair = 36</Label>
      <TrapCard y={CY[1]} letter="C" value="30" start={A1} valueAt={wd(scene, 1, 'thirty')} dimAt={A3} />
      <EqSplit x={ex} y={cardY(1)} size={56} parts={[[T`36 - 6 =`, wd(scene, 1, 'thirty-six')], [T`30`, wd(scene, 1, 'six', 0, 6)]]} lastColor={RED} />
      <Label x={ex + 410} y={cardY(1)} start={wd(scene, 2, 'forgets')} size={52} color={AMB}>forgotten!</Label>
      <TrapCard y={CY[2]} letter="D" value="32" start={A3} valueAt={wd(scene, 3, 'thirty-two')} dimAt={A5} />
      <EqSplit x={ex} y={cardY(2)} size={56} parts={[[T`36 - 4 =`, wd(scene, 3, 'thirty-six')], [T`32`, wd(scene, 3, 'four', 1, 6)]]} lastColor={RED} />
      <Label x={ex + 410} y={cardY(2)} start={wd(scene, 4, 'four')} size={52} color={AMB}>+4 more</Label>
      <TrapCard y={CY[3]} letter="A" value="20" start={A5} valueAt={wd(scene, 5, 'twenty')} dimAt={INF} />
      <Label x={ex} y={cardY(3)} start={wd(scene, 5, 'joined')} end={wd(scene, 6, 'twelve', 0, -4)} size={52} color={RED}>only neighbours</Label>
      <EqSplit x={ex} y={cardY(3)} size={56} parts={[[T`12 + 8 =`, wd(scene, 6, 'twelve')], [T`20`, wd(scene, 6, 'twenty')]]} lastColor={RED} />
      <Label x={ex + 360} y={cardY(3)} start={wd(scene, 6, 'misses')} size={52} color={AMB}>missed: 8</Label>
    </>
  );
};

// ---------- variant ----------
const VG = mkP(260, 340, 180);
const Variant: SceneComponent = ({ scene }) => {
  const g = mkP(200, 330, 200);
  return (
    <>
      <Stage>
        <Dots p={g} cols={4} rows={3} r={16} start={0} />
      </Stage>
      <EqSplit x={160} y={190} size={64} parts={[[<span key="a">3 rows</span>, wd(scene, 0, 'three')], [<span key="b">of 4</span>, wd(scene, 0, 'four')], [<span key="c">= 12 points</span>, wd(scene, 0, 'twelve')]]} />
      <VarCard start={at(scene, 1)} x={1040} y={330} w={820} sz={56} />
    </>
  );
};
const VarCard: React.FC<{ start: number; x: number; y: number; w: number; sz: number }> = ({ start, x, y, w, sz }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: sz, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 8) }}>
      How many segments joining two of the points pass through none of the other points?
    </div>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = mkP(110, 380, 150);
  return (
    <>
      <Stage>
        <Dots p={g} cols={4} rows={3} r={14} />
      </Stage>
      <Chip x={60} y={190} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VarCard start={0} x={640} y={330} w={740} sz={52} />
      <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const j = (c: number, r: number) => VG(c, r);
  const t13 = wd(scene, 1, 'first');
  const t24 = wd(scene, 1, 'second');
  const t14 = wd(scene, 1, 'first', 1);
  const rowStart = [t13, t24, t14];
  const row23 = [wd(scene, 2, 'three', 1), wd(scene, 2, 'three', 1, 14)];
  const colT = [0, 1, 2, 3].map((c) => wd(scene, 2, 'segment') + c * 10 - 20);
  const diag: Seg2[] = [[[0, 0], [2, 2]], [[1, 0], [3, 2]], [[3, 0], [1, 2]], [[2, 0], [0, 2]]];
  const diagMid: Pt[] = [[1, 1], [2, 1], [2, 1], [1, 1]];
  const dT = [wd(scene, 3, 'diagonals'), wd(scene, 3, 'diagonals', 0, 14), wd(scene, 3, 'run'), wd(scene, 3, 'run', 0, 14)];
  void f;
  return (
    <>
      <Stage>
        <Dots p={VG} cols={4} rows={3} r={16} />
        {/* top row: 1-3, 2-4, 1-4 (one line growing, skipped dots ringed) */}
        <Seg a={j(0, 0)} b={j(2, 0)} color={RED} start={rowStart[0]} w={11} />
        <Ring at={j(1, 0)} start={rowStart[0] + 6} />
        <Seg a={j(1, 0)} b={j(3, 0)} color={RED} start={rowStart[1]} w={11} />
        <Ring at={j(2, 0)} start={rowStart[1] + 6} />
        <Seg a={j(0, 0)} b={j(3, 0)} color={RED} start={rowStart[2]} w={11} />
        {/* other two rows */}
        {[1, 2].map((r, i) => (
          <g key={r}>
            <Seg a={j(0, r)} b={j(3, r)} color={RED} start={row23[i]} w={11} />
            <Ring at={j(1, r)} start={row23[i] + 6} />
            <Ring at={j(2, r)} start={row23[i] + 8} />
          </g>
        ))}
        {/* columns */}
        {[0, 1, 2, 3].map((c) => (
          <g key={c}>
            <Seg a={j(c, 0)} b={j(c, 2)} color={RED} start={colT[c]} w={11} />
            <Ring at={j(c, 1)} start={colT[c] + 6} />
          </g>
        ))}
        {/* diagonals */}
        {diag.map((s, i) => (
          <g key={i}>
            <Seg a={j(...s[0])} b={j(...s[1])} color={RED} start={dT[i]} w={11} />
            <Ring at={j(...diagMid[i])} start={dT[i] + 6} />
          </g>
        ))}
      </Stage>
      {/* labels for the row segments */}
      <Label x={530} y={248} center start={t13} end={t24} size={52} color={RED}>1→3</Label>
      <Label x={530} y={248} center start={t24} end={t14} size={52} color={RED}>2→4</Label>
      <Label x={530} y={248} center start={t14} end={L3} size={52} color={RED}>1→4</Label>
      <EqSplit x={960} y={190} size={60} parts={[[T`\dfrac{12 \times 11}{2} =`, wd(scene, 0, 'twelve')], [T`66`, wd(scene, 0, 'sixty-six')]]} />
      <EqSplit x={960} y={370} size={60} parts={[[T`3 \times 3 =`, wd(scene, 2, 'three')], [T`9`, wd(scene, 2, 'nine')]]} />
      <Label x={1400} y={374} start={wd(scene, 2, 'four')} size={56} color={RED}>columns: 4</Label>
      <Label x={960} y={485} start={wd(scene, 3, 'each')} size={56} color={RED}>2 each way</Label>
      <Label x={1312} y={485} start={wd(scene, 3, 'four')} size={56} color={RED}>= 4</Label>
      <EqSplit x={960} y={595} size={60} parts={[[T`9 +`, wd(scene, 4, 'nine')], [T`4 +`, wd(scene, 4, 'four')], [T`4 =`, wd(scene, 4, 'four', 1)], [T`17`, wd(scene, 4, 'seventeen')]]} />
      <EqSplit x={960} y={710} size={64} parts={[[T`66 - 17 =`, wd(scene, 4, 'sixty-six')], [<AnsBox key="b" at={L6} text="49" />, wd(scene, 4, 'sixty-six', 0, 10)]]} />
      <Confetti x={1620} y={430} start={L6} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={wd(scene, 0, 'count')} to={L3 + 400}>
        <div style={{ position: 'absolute', left: 160, top: 230, width: 1600, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 36, padding: '30px 50px', fontSize: 72, fontWeight: 900, lineHeight: 1.25, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Count every pair, then subtract the segments with a point in the middle.
        </div>
      </Win>
      <Win from={wd(scene, 1, 'look')} to={L3 + 400}>
        <div style={{ position: 'absolute', left: 160, top: 560, width: 1600, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 36, padding: '24px 50px', fontSize: 62, fontWeight: 800, lineHeight: 1.25, textAlign: 'center', color: VIO, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Find them: 3 or more points in one straight line.
        </div>
      </Win>
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: f >= wd(scene, 1, 'three') && f < L3 + 400 ? 1 : 0 }} viewBox="0 0 1920 1080">
        <line x1={780} y1={780} x2={780 + 360 * ease(f, wd(scene, 1, 'three'), 30)} y2={780} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={780 + i * 180} cy={780} r={18 * Math.min(1.1, pop(f, wd(scene, 1, 'three') + i * 8))} fill={C.ink} />
        ))}
      </svg>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the puzzle!" />
      <div style={{ position: 'absolute', left: -999 }}>{L2}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': SolAll,
  'sol1-bad': SolBad,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 3x3 grid, one blocked (red) and one clear (green) segment. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = mkP(110, 90, 200);
  const a = g(0, 0), b = g(2, 0), m = g(1, 0);
  const d1 = g(1, 1), d2 = g(2, 2);
  const dots: Pt[] = NINE.map((p) => g(p[0], p[1]));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Think', <span key="u">It&apos;s <span style={{ color: RED }}>36</span>?</span>]}>
      <svg width={620} height={560} viewBox="0 0 620 560">
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={RED} strokeWidth={20} strokeLinecap="round" />
        <line x1={d1[0]} y1={d1[1]} x2={d2[0]} y2={d2[1]} stroke={OK} strokeWidth={20} strokeLinecap="round" />
        <circle cx={m[0]} cy={m[1]} r={40} fill="none" stroke={RED} strokeWidth={10} />
        {dots.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={24} fill="#333333" />
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void QG;
