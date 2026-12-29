import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-pitcher-juice-steps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const PO = '#f7b86b'; // the drink: flat pale orange
const BO = '#f08a24'; // juice: orange
const WB = '#4a9ff5'; // water: blue
const GLASS = '#8d9ab3';
const X0 = 560; // left end of every bar

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). Throws if the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const mixc = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

/** A curved (or straight, with ctrl at the midpoint) arrow that draws itself. */
const Arrow: React.FC<{ from: [number, number]; ctrl: [number, number]; to: [number, number]; color: string; start: number; end?: number; width?: number }> = ({
  from, ctrl, to, color, start, end = INF, width = 14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ang = Math.atan2(to[1] - ctrl[1], to[0] - ctrl[0]);
  const dx = Math.cos(ang), dy = Math.sin(ang);
  const hl = 44 + width, hw = 24 + width / 2;
  const base: [number, number] = [to[0] - dx * hl, to[1] - dy * hl];
  const p = ease(f, start, 18);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }} viewBox="0 0 1920 1080">
      <path d={`M ${from[0]} ${from[1]} Q ${ctrl[0]} ${ctrl[1]} ${base[0]} ${base[1]}`} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <polygon points={`${to[0]},${to[1]} ${base[0] - dy * hw},${base[1] + dx * hw} ${base[0] + dy * hw},${base[1] - dx * hw}`} fill={color} opacity={ease(f, start + 12, 6)} />
    </svg>
  );
};

// ---------- the pitcher (one flat colour: no water / juice split) ----------
const BODY = 'M50 70 L310 70 L285 420 Q285 428 277 428 L83 428 Q75 428 75 420 Z';
/** Pitcher whose body bottom is at (cx, by). Body is 260 wide and 358 tall at s = 1. */
const Pitcher: React.FC<{ cx: number; by: number; s: number; color?: string; start?: number; end?: number; children?: React.ReactNode }> = ({ cx, by, s, color = PO, start = 0, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const id = `pc${Math.round(cx)}-${Math.round(by)}`;
  return (
    <div style={{ position: 'absolute', left: cx - 180 * s, top: by - 428 * s, width: 400 * s, height: 460 * s, opacity: (start > 0 ? ease(f, start, 8) : 1) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={400 * s} height={460 * s} viewBox="0 0 400 460" style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs><clipPath id={id}><path d={BODY} /></clipPath></defs>
        <path d="M306 120 C 392 120 392 330 292 345" fill="none" stroke={GLASS} strokeWidth={18} strokeLinecap="round" />
        <path d="M50 70 L14 54 L52 112 Z" fill="rgba(255,255,255,0.6)" stroke={GLASS} strokeWidth={8} strokeLinejoin="round" />
        <path d={BODY} fill="rgba(255,255,255,0.6)" />
        <rect x={0} y={108} width={400} height={330} fill={color} clipPath={`url(#${id})`} />
        <path d={BODY} fill="none" stroke={GLASS} strokeWidth={10} strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

/** A loop arrow around (cx, cy) that leaves the bottom open (clockwise, from lower left round the top to lower right). */
const Loop: React.FC<{ cx: number; cy: number; r: number; start: number; end?: number; color?: string; width?: number }> = ({ cx, cy, r, start, end = INF, color = VIO, width = 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a0 = 130, a1 = 410;
  const rad = (d: number) => (d * Math.PI) / 180;
  const P = (d: number): [number, number] => [cx + r * Math.cos(rad(d)), cy + r * Math.sin(rad(d))];
  const aEnd = a1 - ((44 / r) * 180) / Math.PI;
  const [x0, y0] = P(a0), [x1, y1] = P(aEnd), [px, py] = P(a1);
  const t = [-Math.sin(rad(a1)), Math.cos(rad(a1))], n = [Math.cos(rad(a1)), Math.sin(rad(a1))];
  const tip = [px + t[0] * 14, py + t[1] * 14], b = [px - t[0] * 30, py - t[1] * 30], hw = 30;
  const p = ease(f, start, 26);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }} viewBox="0 0 1920 1080">
      <path d={`M ${x0} ${y0} A ${r} ${r} 0 1 1 ${x1} ${y1}`} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <polygon points={`${tip[0]},${tip[1]} ${b[0] + n[0] * hw},${b[1] + n[1] * hw} ${b[0] - n[0] * hw},${b[1] - n[1] * hw}`} fill={color} opacity={ease(f, start + 20, 6)} />
    </svg>
  );
};

// ---------- bars (100 px per cup unless a scene says otherwise) ----------
/** One row of the water table: label at the left, a blue bar from X0, an optional dashed ghost (what left), a value label at the bar's end. */
const BarRow: React.FC<{ y: number; label: string; labelAt: number; from: number; w: number; moveAt?: number; ghostAt?: number; color?: string; to?: string; toAt?: number; val?: string; valAt?: number; h?: number; end?: number; avoid?: number; inside?: boolean }> = ({
  y, label, labelAt, from, w, moveAt = INF, ghostAt = INF, color = WB, to = OK, toAt = INF, val, valAt = INF, h = 66, end = INF, avoid = -1, inside = false,
}) => {
  const f = useCurrentFrame();
  if (f < labelAt || f >= end) return null;
  const cur = from + (w - from) * ease(f, moveAt, 16);
  const col = mixc(color, to, ease(f, toAt, 10));
  const o = ease(f, labelAt, 8) * (1 - ease(f, end - 7, 7));
  // value label: right of the bar, past the ghost while that shows, and past a goal line it would sit on
  const gone = ghostAt < INF ? (from - w) * (1 - ease(f, ghostAt + 94, 14)) : 0;
  let vx = X0 + (ghostAt < INF ? w + gone : cur) + 22;
  if (vx < avoid + 40 && vx + 120 > avoid - 8) vx = avoid + 40;
  return (
    <>
    <div style={{ position: 'absolute', inset: 0, opacity: o, zIndex: 1 }}>
      <div style={{ position: 'absolute', left: 420 - 200, width: 400, top: y, height: h, lineHeight: `${h}px`, textAlign: 'center', fontSize: 48, fontWeight: 800 }}>{label}</div>
      {cur > 12 && <div style={{ position: 'absolute', left: X0, top: y, width: cur, height: h, background: col, borderRadius: 14, border: `4px solid ${GLASS}`, boxSizing: 'border-box' }} />}
      {from > w && ghostAt < INF && (
        <div style={{ position: 'absolute', left: X0 + w, top: y, width: from - w, height: h, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 14, background: 'rgba(239,67,67,0.12)', opacity: ease(f, ghostAt, 8) * (1 - ease(f, ghostAt + 80, 14)) }} />
      )}
    </div>
    {val !== undefined && f >= valAt && (
      <div style={{ position: 'absolute', ...(inside ? { left: X0, width: cur - 24, justifyContent: 'flex-end' } : { left: vx }), top: y - 30, height: h + 60, display: 'flex', alignItems: 'center', opacity: ease(f, valAt, 8) * o, whiteSpace: 'nowrap', zIndex: 2 }}>
        <span style={{ fontSize: 54, fontWeight: 800, color: f >= toAt ? OK : C.ink }}>{val}</span>
      </div>
    )}
    </>
  );
};

/** Dashed vertical goal line; pulses (frames) make it throb. */
const Goal: React.FC<{ x: number; y0: number; y1: number; start: number; end?: number; pulses?: number[]; color?: string }> = ({ x, y0, y1, start, end = INF, pulses = [], color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pulses.reduce((m, s) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 30)))), 0);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} viewBox="0 0 1920 1080">
      <line x1={x} x2={x} y1={y0} y2={y1} stroke={color} strokeWidth={8 + 8 * p} strokeDasharray="22 14" strokeLinecap="round" />
    </svg>
  );
};

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; variant?: boolean }> = ({ x = 40, y = 150, w, sz, m = [], variant = false }) => {
  const f = useCurrentFrame();
  const mk = (i: number, children: React.ReactNode) => (m[i] === undefined ? <span>{children}</span> : <Mark on={m[i]}>{children}</Mark>);
  const fr = (t: string) => <Tex tex={t} size={56} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>
          <div>{mk(0, <>A jug holds 16 cups of a drink that is {fr('\\dfrac14')} juice.</>)}</div><div>{mk(1, 'Each step, Mia pours out 8 cups and adds 8 cups of pure juice, then stirs.')}</div><div>{mk(2, <>After how many steps is the drink more than {fr('\\dfrac78')} juice for the first time?</>)}</div>
        </>
      ) : (
        <>
          <div>{mk(0, <>A pitcher holds 12 cups of a drink that is {fr('\\dfrac13')} juice.</>)}</div><div>{mk(1, 'Each step, Leo pours out 3 cups and adds 3 cups of pure juice, then stirs.')}</div><div>{mk(2, <>After how many steps is the drink more than {fr('\\dfrac34')} juice for the first time?</>)}</div>
        </>
      )}
    </div>
  );
};
const VALS = ['2', '3', '4', '5', '6'];
const LETS = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {VALS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LETS[i]}</span>&nbsp;{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const how = wf(scene, 0, 'how many');
  return (
    <>
      <Pitcher cx={900} by={800} s={1.1} />
      <Loop cx={960} cy={560} r={330} start={wf(scene, 0, 'every step')} />
      <div style={{ position: 'absolute', left: 1580, top: 470, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, how, 12)})`, opacity: ease(f, how, 10), fontSize: 96, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>steps = ?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'two'), wf(scene, 4, 'three'), wf(scene, 4, 'four'), wf(scene, 4, 'five'), wf(scene, 4, 'six')];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <QCard w={1250} sz={48} m={[w(1, 'pitcher'), w(2, 'each'), w(3, 'after')]} />
      <ChoiceRow x={40} y={690} size={52} pulses={pulses} start={20} />
      <Pitcher cx={1560} by={565} s={0.65} />
      <Loop cx={1560} cy={410} r={190} start={w(2, 'each step')} width={14} />
      <EqSplit x={1580} y={612} center size={60} parts={[[T`12 \text{ cups}`, w(1, 'twelve')], [T`,\ \dfrac13 \text{ juice}`, w(1, 'one third')]]} />
      <Chip x={1010} y={688} center soft color={VIO} size={52} start={w(3, 'first time')}>first time</Chip>
      <EqSplit x={1560} y={148} center size={64} parts={[[W('out 3,'), w(2, 'three')], [W('in 3 juice,'), w(2, 'adds')], [W('stir'), w(2, 'stirs')]]} />
    </>
  );
};

// ---------- asked / pause ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <QCard w={1250} sz={48} />
      <ChoiceRow x={40} y={690} size={52} />
      <Pitcher cx={1560} by={500} s={0.6} />
      <Loop cx={1560} cy={375} r={200} start={0} width={14} />
      <EqSplit x={1560} y={560} center size={68} parts={[[T`12`, w(0, 'twelve')], [T`\to 12`, w(0, 'every')], [T`\to 12`, w(0, 'step')]]} />
      <EqSplit x={1330} y={675} size={60} parts={[[T`\text{juice past}`, w(1, 'past')], [T`\dfrac34 \text{ ?}`, w(1, 'three quarters')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} w={1250} sz={48} />
    <ChoiceRow x={60} y={690} size={52} />
    <Pitcher cx={1150} by={825} s={0.38} />
    <Countdown scene={scene} seconds={5} x={1610} y={580} tick={TICK} />
  </>
);

// ---------- solution 1: follow the water ----------
const SolWater: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1);
  const BY = 620, BH = 100;
  const bw = 800 * ease(f, w(1, 'two thirds water'), 22);
  const line = X0 + 300;
  return (
    <>
      <Pitcher cx={300} by={720} s={0.8} />
      <Label x={300} y={736} start={0} size={52}>12 cups</Label>
      {/* L1: juice in and out, water only out */}
      <Arrow from={[500, 400]} ctrl={[600, 400]} to={[700, 400]} color={BO} start={w(0, 'juice goes out')} end={L2} width={12} />
      <Label x={740} y={366} center={false} start={w(0, 'juice goes out')} end={L2} size={56} color={BO}>juice out</Label>
      <Arrow from={[700, 500]} ctrl={[600, 500]} to={[500, 500]} color={BO} start={w(0, 'comes in')} end={L2} width={12} />
      <Label x={740} y={466} center={false} start={w(0, 'comes in')} end={L2} size={56} color={BO}>juice in</Label>
      <Arrow from={[500, 600]} ctrl={[600, 600]} to={[700, 600]} color={WB} start={w(0, 'water only')} end={L2} width={12} />
      <Label x={740} y={566} center={false} start={w(0, 'water only')} end={L2} size={56} color={WB}>water out only</Label>
      {/* the 12-cup bar */}
      <Win from={w(1, 'one third')} to={INF}>
        <div style={{ position: 'absolute', left: X0, top: BY, width: 1200, height: BH, background: PO, borderRadius: 16, border: `4px solid ${GLASS}`, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: X0 + 800, top: BY, width: 400, height: BH, background: BO, borderRadius: '0 16px 16px 0', border: `4px solid ${GLASS}`, boxSizing: 'border-box', opacity: ease(f, w(1, 'one third'), 10) }} />
        <div style={{ position: 'absolute', left: X0, top: BY, width: bw, height: BH, background: WB, borderRadius: '16px 0 0 16px', border: `4px solid ${GLASS}`, boxSizing: 'border-box' }} />
      </Win>
      <Label x={X0 + 1000} y={BY + 18} start={w(1, 'juice')} size={56} color="#fff">juice</Label>
      <Label x={X0 + 550} y={BY + 18} start={w(1, 'eight')} size={56} color="#fff">8 cups of water</Label>
      {/* L2 */}
      <EqSplit x={X0} y={165} size={60} parts={[[T`\dfrac23 \times`, w(1, 'two thirds', 0, 0, 1)], [T`12`, w(1, 'twelve')], [T`= 8`, w(1, 'eight')]]} />
      {/* L3 */}
      <EqSplit x={1130} y={165} size={60} parts={[[T`\text{less than } \dfrac14 \text{ water}`, w(2, 'less than')]]} />
      <EqSplit x={1130} y={330} size={60} parts={[[T`\dfrac14 \times`, w(2, 'one quarter', 0, 0, 1)], [T`12`, w(2, 'twelve')], [T`= 3`, w(2, 'three cups')]]} lastColor={VIO} />
      <Goal x={line} y0={BY - 12} y1={BY + BH + 50} start={w(2, 'three cups')} pulses={[w(3, 'drop below')]} />
      <Label x={line} y={BY + BH + 58} start={w(2, 'three cups')} size={52} color={VIO}>3 cups</Label>
      {/* L4 */}
      <Chip x={1130} y={492} soft color={VIO} size={56} start={w(3, 'drop below')}>water &lt; 3 cups</Chip>
    </>
  );
};

// ---------- solution 1: step by step ----------
const RY = (k: number) => 322 + 88 * k;
const SolSteps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const line = X0 + 300;
  const res = w(3, 'three and three eighths');
  const under = w(4, 'under three');
  const end7 = lineEnd(scene, 6);
  return (
    <>
      <Goal x={line} y0={RY(0) - 4} y1={RY(4) + 78} start={0} />
      <Label x={420} y={250} start={0} size={52} color={WB}>water</Label>
      <Label x={line} y={758} start={0} size={52} color={VIO}>3 cups</Label>
      <BarRow y={RY(0)} label="start" labelAt={0} from={800} w={800} val="8" valAt={0} />
      <BarRow y={RY(1)} label="step 1" labelAt={w(1, 'step one')} from={800} w={600} moveAt={w(1, 'six cups')} ghostAt={w(1, 'six cups')} val="6" valAt={w(1, 'six cups')} />
      <BarRow y={RY(2)} label="step 2" labelAt={w(2, 'step two')} from={600} w={450} moveAt={w(2, 'four and a half')} ghostAt={w(2, 'four and a half')} val="4 1/2" valAt={w(2, 'four and a half')} />
      <BarRow y={RY(3)} label="step 3" labelAt={w(3, 'step three')} from={450} w={337.5} moveAt={res} ghostAt={res} val="3 3/8" valAt={res} />
      <BarRow y={RY(4)} label={f >= w(6, 'four') ? 'step 4' : 'next step'} labelAt={w(4, 'one more step')} from={337.5} w={253.125} moveAt={w(4, 'just over')} ghostAt={w(4, 'just over')} toAt={under} val="just over 2 1/2" valAt={w(4, 'just over')} avoid={line} />
      {/* equations, one per line */}
      <EqSplit x={X0} y={150} end={L(1)} size={62} parts={[[T`\dfrac{3}{12}`, w(0, 'three cups')], [T`= \dfrac14 \text{ out}`, w(0, 'one quarter')], [T`, \dfrac34 \text{ stays}`, w(0, 'three quarters')]]} />
      <EqSplit x={X0} y={150} end={L(2)} size={62} parts={[[T`\dfrac14 \times`, w(1, 'one quarter')], [T`8`, w(1, 'eight')], [T`= 2,`, w(1, 'is two', 1)], [T`\quad 8 - 2 = 6`, w(1, 'six cups')]]} />
      <EqSplit x={X0} y={150} end={L(3)} size={62} parts={[[T`\dfrac14 \times`, w(2, 'one quarter')], [T`6`, w(2, 'six')], [T`= 1\,\dfrac12\,,`, w(2, 'one and a half')], [T`\quad 6 - 1\,\dfrac12 = 4\,\dfrac12`, w(2, 'four and a half')]]} />
      <EqSplit x={X0} y={150} end={L(4)} size={62} parts={[[T`\dfrac34 \times`, w(3, 'three quarters')], [T`4\,\dfrac12`, w(3, 'four and a half')], [T`= 3\,\dfrac38`, res], [T`> 3`, w(3, 'still more')]]} />
      <EqSplit x={X0} y={150} end={L(5)} size={62} parts={[[T`\dfrac34 \times 3\,\dfrac38`, w(4, 'three quarters')], [T`\;\text{is just over } 2\,\dfrac12`, w(4, 'just over')], [T`< 3`, under]]} lastColor={OK} />
      <EqSplit x={X0} y={140} end={L(6)} size={72} parts={[[T`\text{steps} = {?}`, w(5, 'after')]]} color={VIO} />
      <Chip x={X0} y={140} start={w(6, 'four')} color={OK} size={72}>4 steps</Chip>
      <ChoiceRow x={940} y={158} size={52} start={w(6, 'four')} greenAt={w(6, 'four')} />
      <Win from={w(6, 'four')} to={INF}>
        <Confetti x={760} y={200} start={end7} seed={5} />
      </Win>
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2: follow the juice ----------
const SY = (k: number) => 420 + 80 * k;
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const line = X0 + 900;
  const jb = (k: number, label: string, at0: number, wd: number, val: string | undefined, valAt: number, col = BO, to = OK, toAt = INF) => (
    <BarRow y={SY(k)} label={label} labelAt={at0} from={0} w={wd} moveAt={valAt} val={val} valAt={valAt} inside={k < 4} color={col} to={to} toAt={toAt} />
  );
  return (
    <>
      <Goal x={line} y0={SY(0) - 8} y1={SY(4) + 78} start={w(0, 'is nine', 1)} />
      <Label x={line} y={340} start={w(0, 'is nine', 1)} end={w(0, 'more than')} size={52} color={VIO}>9 cups</Label>
      <Label x={line} y={340} start={w(0, 'more than')} size={52} color={VIO}>more than 9</Label>
      <Label x={420} y={348} start={w(1, 'juice')} size={52} color={BO}>juice</Label>
      {jb(0, 'start', w(1, 'four'), 400, '4', w(1, 'four'))}
      {jb(1, 'step 1', w(2, 'step one'), 600, '6', w(2, 'is six'))}
      {jb(2, 'step 2', w(2, 'step two'), 750, '7 1/2', w(2, 'seven and a half'))}
      {jb(3, 'step 3', w(3, 'step three'), 862.5, '8 5/8', w(3, 'eight and five eighths'))}
      {jb(4, 'step 4', w(4, 'step four'), 946.875, 'almost 9 1/2', w(4, 'almost'), BO, OK, w(4, 'past nine'))}
      {/* L1 */}
      <EqSplit x={X0} y={268} end={L(1)} size={56} parts={[[T`\dfrac34 \times`, w(0, 'three quarters')], [T`12`, w(0, 'twelve')], [T`= 9`, w(0, 'is nine', 1)]]} />
      <EqSplit x={X0} y={268} end={L(2)} size={56} parts={[[T`\dfrac13 \times`, w(1, 'one third')], [T`12`, w(1, 'twelve')], [T`= 4`, w(1, 'four')]]} />
      <EqSplit x={X0} y={118} end={L(5)} size={56} parts={[[T`\text{each step: } \times \dfrac34`, w(1, 'three quarters')], [T`,\ \text{then } + 3`, w(1, 'adds')]]} color={VIO} />
      <EqSplit x={X0} y={268} end={w(2, 'step two')} size={56} parts={[[T`3`, w(2, 'three plus')], [T`{}+ 3`, w(2, 'plus three')], [T`= 6`, w(2, 'is six')]]} />
      <EqSplit x={X0} y={268} end={L(3)} size={56} parts={[[T`4\,\dfrac12`, w(2, 'four and a half')], [T`{}+ 3`, w(2, 'plus three', 0, 0, 1)], [T`= 7\,\dfrac12`, w(2, 'seven and a half')]]} />
      <EqSplit x={X0} y={268} end={L(4)} size={56} parts={[[T`8\,\dfrac58`, w(3, 'eight and five eighths')], [T`< 9`, w(3, 'past nine')]]} />
      <EqSplit x={X0} y={268} end={L(5)} size={56} parts={[[T`\text{almost } 9\,\dfrac12`, w(4, 'almost')], [T`> 9`, w(4, 'past nine')]]} lastColor={OK} />
      {/* L6: same answer, water was quicker */}
      <Chip x={X0} y={150} soft color={OK} size={56} start={w(5, 'same answer')}>same answer ✓</Chip>
      <Chip x={X0 + 500} y={150} soft color={WB} size={56} start={w(5, 'nothing gets added')}>water: nothing added</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapChips: React.FC<{ red: (number | undefined)[] }> = ({ red }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, k) => {
        const isRed = red[k] !== undefined && f >= red[k];
        const c = k === 2 ? OK : isRed ? RED : GLASS;
        return (
          <div key={v} style={{ position: 'absolute', left: 150 + k * 340, top: 150, width: 300, height: 96, boxSizing: 'border-box', textAlign: 'center', lineHeight: '86px', background: '#fff', border: `6px solid ${c}`, borderRadius: 24, color: k === 2 ? OK : isRed ? RED : C.ink, fontSize: 60, fontWeight: 900 }}>
            {LETS[k]}&nbsp;&nbsp;{v}{k === 2 ? ' ✓' : ''}
          </div>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const CY = 270;
  const cx = (k: number) => 380 + 190 * k; // timeline: step k+1
  const dot = (k: number, col: string, tcol: number) => {
    const c = f >= tcol ? col : GLASS;
    return (
      <div key={k} style={{ position: 'absolute', left: cx(k) - 45, top: 520, width: 90, height: 90, boxSizing: 'border-box', borderRadius: 45, border: `7px solid ${c}`, background: f >= tcol ? (col === OK ? 'rgba(33,196,93,0.15)' : 'rgba(239,67,67,0.12)') : '#fff', color: f >= tcol ? col : C.muted, textAlign: 'center', lineHeight: '76px', fontSize: 56, fontWeight: 900 }}>{k + 1}</div>
    );
  };
  return (
    <>
      <TrapChips red={[w(0, 'two'), w(2, 'three'), undefined, w(4, 'five'), w(5, 'six')]} />
      <Card x={110} y={CY} w={1700} h={470} start={0} />
      {/* A 2 */}
      <Win from={L(0)} to={L(2)}>
        <Label x={160} y={320} center={false} start={w(0, 'forgot')} size={56} color={RED}>forgot: each pour takes juice out too</Label>
        <EqSplit x={160} y={470} size={72} parts={[[T`4`, w(1, 'four')], [T`{}+ 3`, w(1, 'plus three')], [T`{}+ 3`, w(1, 'plus three', 0, 0, 1)], [T`= 10`, w(1, 'ten')], [T`\to \text{ past } 9`, w(1, 'past nine')]]} />
      </Win>
      {/* B 3 */}
      <Win from={L(2)} to={L(4)}>
        <Label x={160} y={320} center={false} start={w(2, 'took away')} size={56} color={RED}>took away 2 cups of water every step</Label>
        <EqSplit x={160} y={460} size={64} parts={[[T`8`, w(3, 'eight')], [T`,\ 6`, w(3, 'six')], [T`,\ 4`, w(3, 'four')], [T`,\ 2`, w(3, 'two')], [T`\to 3 \text{ steps}`, w(3, 'three steps')]]} />
        <Strike x={150} y={504} w={720} start={w(3, 'but')} />
        <Label x={160} y={600} center={false} start={w(3, 'less water')} size={56} color={RED}>later pours have less water in them</Label>
      </Win>
      {/* D 5 (stays into the next line, so its last number can be read) */}
      <Win from={L(4)} to={w(5, 'we want')}>
        <EqSplit x={160} y={315} size={64} parts={[[T`\dfrac14 \times`, w(4, 'one quarter')], [T`8`, w(4, 'starting water', 1)], [T`= 2`, w(4, 'two cups')]]} />
        <Label x={680} y={360} center={false} start={w(4, 'starting water')} size={56} color={RED}>of the starting water</Label>
        <EqSplit x={160} y={515} size={64} parts={[[T`\dfrac14 \times 12 = 3`, w(4, 'not three')]]} lastColor={OK} />
        <Label x={680} y={560} center={false} start={w(4, 'not three')} size={56} color={OK}>of the whole pitcher</Label>
      </Win>
      {/* E 6 */}
      <Win from={w(5, 'we want')} to={INF}>
        {[0, 1, 2, 3, 4, 5].map((k) => dot(k, k === 3 ? OK : RED, k === 5 ? w(5, 'we want') : k === 3 ? w(5, 'first time') : INF))}
        <Label x={cx(5)} y={420} start={w(5, 'we want')} size={56} color={RED}>too late</Label>
        <Label x={cx(3)} y={420} start={w(5, 'first time')} size={56} color={OK}>first time</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Pitcher cx={520} by={780} s={1.1} />
      <Loop cx={580} cy={540} r={330} start={w(1, 'each step')} />
      <Label x={1000} y={150} center={false} start={w(0, 'sixteen')} size={68}>16 cups</Label>
      <EqSplit x={1000} y={235} size={64} parts={[[T`\dfrac14 \text{ juice}`, w(0, 'one quarter')]]} />
      <EqSplit x={1000} y={415} size={66} parts={[[W('out 8,'), w(1, 'eight')], [W('in 8 juice,'), w(1, 'adds')], [W('stir'), w(1, 'stirs')]]} />
      <EqSplit x={1000} y={510} size={64} parts={[[T`\text{more than } \dfrac78 \text{ juice}`, w(2, 'more than')]]} />
      <EqSplit x={1000} y={690} size={72} parts={[[T`\text{steps} = {?}`, w(2, 'how many')]]} color={VIO} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} w={1250} sz={48} variant />
    <Pitcher cx={900} by={850} s={0.45} />
    <Countdown scene={scene} seconds={5} x={1610} y={580} tick={TICK} />
  </>
);

const VY = (k: number) => 440 + 82 * k;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const U = 75; // px per cup: the 16-cup bar is 1200 px
  const line = X0 + 2 * U;
  const end5 = lineEnd(scene, 4);
  const bw = 12 * U * ease(f, w(0, 'is water'), 22);
  const orangeOut = 1 - ease(f, L(3), 10);
  return (
    <>
      {/* L1 bar: 16 cups, 12 of them water, until the table starts */}
      <Win from={w(0, 'three quarters')} to={L(3) + 10}>
        <div style={{ position: 'absolute', left: X0, top: VY(0), width: 1200, height: 66, background: PO, borderRadius: 14, border: `4px solid ${GLASS}`, boxSizing: 'border-box', opacity: orangeOut }} />
        <div style={{ position: 'absolute', left: X0 + 12 * U, top: VY(0), width: 4 * U, height: 66, background: BO, borderRadius: '0 14px 14px 0', border: `4px solid ${GLASS}`, boxSizing: 'border-box', opacity: orangeOut * ease(f, w(0, 'is water'), 10) }} />
        <div style={{ position: 'absolute', left: X0, top: VY(0), width: bw, height: 66, background: WB, borderRadius: '14px 0 0 14px', border: `4px solid ${GLASS}`, boxSizing: 'border-box' }} />
        <Label x={X0 + 14 * U} y={VY(0) + 2} start={w(0, 'is water')} end={L(3)} size={52} color="#fff">juice</Label>
        <Label x={X0 + 450} y={VY(0) + 4} start={w(0, 'twelve')} size={52} color="#fff">12 cups of water</Label>
      </Win>
      <Label x={420} y={368} start={w(3, 'at the start')} size={52} color={WB}>water</Label>
      <BarRow y={VY(0)} label="start" labelAt={w(3, 'at the start')} from={12 * U} w={12 * U} val="12" valAt={w(3, 'at the start')} />
      <BarRow y={VY(1)} label="step 1" labelAt={w(3, 'six')} from={12 * U} w={6 * U} moveAt={w(3, 'six')} ghostAt={w(3, 'six')} val="6" valAt={w(3, 'six')} avoid={line} />
      <BarRow y={VY(2)} label="step 2" labelAt={w(3, 'three')} from={6 * U} w={3 * U} moveAt={w(3, 'three')} ghostAt={w(3, 'three')} val="3" valAt={w(3, 'three')} avoid={line} />
      <BarRow y={VY(3)} label="step 3" labelAt={w(3, 'one and a half')} from={3 * U} w={1.5 * U} moveAt={w(3, 'one and a half')} ghostAt={w(3, 'one and a half')} toAt={w(3, 'under two')} val="1 1/2" valAt={w(3, 'one and a half')} avoid={line} />
      <Goal x={line} y0={VY(0) - 8} y1={VY(3) + 76} start={w(1, 'is two')} />
      <Label x={line} y={VY(3) + 82} start={w(1, 'is two')} size={48} color={VIO}>2 cups</Label>
      {/* equations */}
      <EqSplit x={X0} y={132} end={L(1)} size={60} parts={[[T`\dfrac34 \times 16 =`, w(0, 'three quarters')], [T`12`, w(0, 'twelve')]]} />
      <EqSplit x={X0} y={132} end={L(2)} size={60} parts={[[T`\text{less than } \dfrac18 \text{ water}`, w(1, 'less than')]]} />
      <EqSplit x={X0} y={282} end={L(2)} size={60} parts={[[T`\dfrac18 \times`, w(1, 'one eighth', 0, 0, 1)], [T`16`, w(1, 'sixteen')], [T`= 2`, w(1, 'is two', 1)]]} lastColor={VIO} />
      <EqSplit x={X0} y={132} end={L(3)} size={60} parts={[[T`\dfrac{8}{16}`, w(2, 'eight out')], [T`= \dfrac12`, w(2, 'one half')]]} />
      <Label x={X0} y={290} center={false} start={w(2, 'half of the water')} end={L(3)} size={52} color={WB}>half of the water leaves each step</Label>
      <EqSplit x={X0} y={150} end={L(4)} size={72} parts={[[T`\text{steps} = {?}`, w(3, 'that took')]]} color={VIO} />
      <Chip x={X0} y={140} start={w(4, 'three')} color={OK} size={80}>3 steps</Chip>
      <Win from={w(4, 'three')} to={INF}>
        <Confetti x={760} y={200} start={end5} seed={11} />
      </Win>
      <Chime start={end5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1);
  const ys = [330, 415, 500, 585, 670];
  const ws = [800, 600, 450, 337.5, 253.125];
  const t0 = w(0, 'each equal pour');
  const line = X0 + 300;
  const E = at(scene, 2, 0.05); // the sign-off card takes the whole screen
  return (
    <>
      <Label x={960} y={170} start={w(0, 'follow the water')} end={L1} size={80} color={WB}>follow the water</Label>
      <Label x={960} y={170} start={w(1, 'find')} end={E} size={64} color={VIO}>find the goal, count the steps</Label>
      {ws.slice(0, 4).map((wd, k) => (
        <BarRow key={k} y={ys[k]} label="" labelAt={t0 + 14 * k} from={k === 0 ? wd : ws[k - 1]} w={wd} moveAt={t0 + 14 * k} end={E} />
      ))}
      <BarRow y={ys[4]} label="" labelAt={w(1, 'count')} from={ws[3]} w={ws[4]} moveAt={w(1, 'count')} toAt={w(1, 'under it')} end={E} />
      <Label x={960} y={760} start={w(0, 'same fraction')} end={L1} size={56}>shrinks by the same fraction</Label>
      <Label x={420} y={ys[0] + 2} start={t0} end={E} size={52} color={WB}>water</Label>
      <Goal x={line} y0={ys[0] - 20} y1={ys[4] + 90} start={w(1, 'goal')} end={E} />
      <Label x={line} y={ys[4] + 92} start={w(1, 'goal')} end={E} size={52} color={VIO}>goal</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-water': SolWater,
  'sol1-steps': SolSteps,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the flat-colour pitcher, the loop arrow, "?". No answer, no water bar, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Juicy Enough', <span key="u" style={{ color: RED }}>Yet?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Pitcher cx={270} by={520} s={0.95} />
      <Loop cx={300} cy={300} r={270} start={-40} width={22} />
      <div style={{ position: 'absolute', left: 270, top: 250, transform: 'translateX(-50%)', fontSize: 190, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
