import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-is-the-mean';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const NEU = '#e8eaf1';
const G1 = '#0cc281';
const G2 = '#7b61ff';
const G3 = '#f5a524';
const G4 = '#3aa0ff';
const GC: Record<number, string> = { 1: G1, 2: G2, 3: G3, 4: G4 };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of word `w` in line i (words.json). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let c = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === w && c++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** A part that starts with an operator gets an empty left operand, so KaTeX spaces both sides alike. */
const isOp = (t: Part[0]) => typeof t === 'string' && /^(\\times|\\div|\+|=)/.test(t);
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginLeft: i && !isOp(t) ? 14 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={isOp(t) ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => <EqSplit x={x} y={y} parts={[[tex, start]]} size={size} color={color} center={center} end={end} />;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, pad = '6px 28px', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: pad, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A red X mark (drawn, not a glyph). */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx="20" cy="20" r="19" fill={RED} />
      <path d="M12 12 L28 28 M28 12 L12 28" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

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

// ---------- the number line ----------
type NLg = { x0: number; y: number; st: number; d: number };
const NL_BIG: NLg = { x0: 180, y: 650, st: 195, d: 96 };
const NL_TOP: NLg = { x0: 100, y: 190, st: 104, d: 76 };
const mixL = (a: NLg, b: NLg, k: number): NLg => ({ x0: a.x0 + (b.x0 - a.x0) * k, y: a.y + (b.y - a.y) * k, st: a.st + (b.st - a.st) * k, d: a.d + (b.d - a.d) * k });
const nx = (L: NLg, p: number) => L.x0 + (p - 1) * L.st;

const Ball: React.FC<{ x: number; y: number; d: number; label?: React.ReactNode; fill?: string; ink?: string; border?: string; op?: number; scale?: number; dashed?: boolean; fs?: number }> = ({
  x, y, d, label = '', fill = NEU, ink = C.ink, border = '#cfd4e2', op = 1, scale = 1, dashed = false, fs,
}) => (
  <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: fill, color: ink, border: `${dashed ? 5 : 5}px ${dashed ? 'dashed' : 'solid'} ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? Math.max(48, Math.round(d * 0.55)), fontWeight: 900, opacity: op, transform: `scale(${scale})`, whiteSpace: 'nowrap' }}>
    {label}
  </div>
);

type LitDot = { n: number; at: number; col: string; end?: number };
const NumLine: React.FC<{ L: NLg; N?: number; lit?: LitDot[]; appear?: (n: number) => number }> = ({ L, N = 9, lit = [], appear = () => -10 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: nx(L, 1), top: L.y - 5, width: (N - 1) * L.st, height: 10, borderRadius: 5, background: '#d9dce8' }} />
      {Array.from({ length: N }, (_, i) => i + 1).map((n) => {
        const l = lit.find((e) => e.n === n && f >= e.at && (e.end === undefined || f < e.end));
        const p = l ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - l.at) / 16)) : 1;
        return <Ball key={n} x={nx(L, n)} y={L.y} d={L.d} label={n} fill={l ? l.col : NEU} ink={l ? '#fff' : C.ink} border={l ? l.col : '#cfd4e2'} op={ease(f, appear(n), 8)} scale={p} />;
      })}
    </>
  );
};

const arcPath = (x1: number, x2: number, y: number) => `M ${x1} ${y} A ${(x2 - x1) / 2} ${(x2 - x1) / 2} 0 0 1 ${x2} ${y}`;
/** A drawn arc over the line between positions a and b (positions may be fractional or past the line). */
const Arc: React.FC<{ L: NLg; a: number; b: number; col: string; start: number; end?: number }> = ({ L, a, b, col, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={arcPath(nx(L, a), nx(L, b), L.y)} pathLength={1} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 14)} />
    </svg>
  );
};

const smooth = (t: number) => t * t * (3 - 2 * t);
const pAt = (keys: [number, number][], f: number) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [f0, p0] = keys[i - 1];
      const [f1, p1] = keys[i];
      return p0 + (p1 - p0) * smooth(f1 === f0 ? 1 : (f - f0) / (f1 - f0));
    }
  }
  return keys[keys.length - 1][1];
};
/** Slide from position a to b one step at a time over frames f0..f1; ticks = (arrival frame, position). */
const stepKeys = (a: number, b: number, f0: number, f1: number) => {
  const n = b - a;
  const slot = (f1 - f0) / n;
  const keys: [number, number][] = [[f0, a]];
  const ticks: [number, number][] = [[f0, a]];
  for (let i = 0; i < n; i++) {
    const s = f0 + i * slot;
    keys.push([s + 0.2 * slot, a + i]);
    keys.push([s + 0.85 * slot, a + i + 1]);
    ticks.push([s + 0.85 * slot, a + i + 1]);
  }
  return { keys, ticks };
};

/** The hopping trio: three lit dots joined by two arcs, stepping along `keys` (frame, left position). */
const Trio: React.FC<{ L: NLg; g: number; col: string; keys: [number, number][]; lit: [number, number, number]; arcs: [number, number]; end?: number }> = ({ L, g, col, keys, lit, arcs, end = INF }) => {
  const f = useCurrentFrame();
  if (f < lit[0] || f >= end) return null;
  const p = Math.round(pAt(keys, f)); // hop from number to number: a ball never sits between two numbers
  const o = 1 - ease(f, end - 8, 8);
  const xs = [0, 1, 2].map((i) => nx(L, p + i * g));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 1].map((i) => {
          const q = ease(f, arcs[i], 14);
          return q > 0 ? <path key={i} d={arcPath(xs[i], xs[i + 1], L.y)} pathLength={1} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - q} /> : null;
        })}
      </svg>
      {[0, 1, 2].map((i) => f >= lit[i] && <Ball key={i} x={xs[i]} y={L.y} d={L.d} label={p + i * g} fill={col} ink="#fff" border={col} scale={Math.min(1.1, pop(f, lit[i]))} />)}
    </div>
  );
};

/** A gap that doesn't fit: 1, 1 + g and a dashed 1 + 2g past the end of the line, crossed out and labelled. */
const TooBig: React.FC<{ L: NLg; g: number; ats: [number, number, number, number] }> = ({ L, g, ats: [s1, s2, s3, sx] }) => {
  const f = useCurrentFrame();
  const out = 1 + 2 * g;
  const X = nx(L, out);
  return (
    <>
      <Arc L={L} a={1} b={1 + g} col={RED} start={s2} />
      <Arc L={L} a={1 + g} b={out} col={RED} start={s3} />
      {[s1, s2, s3].map((s, i) => f >= s && <Ball key={i} x={nx(L, 1 + i * g)} y={L.y} d={L.d} label={1 + i * g} fill={i < 2 ? RED : '#fff'} ink={i < 2 ? '#fff' : RED} border={RED} dashed={i === 2} scale={Math.min(1.1, pop(f, s))} />)}
      <Cross x={X + 52} y={L.y - 38} start={sx} />
      <Label x={X} y={L.y + 50} start={sx} size={52} color={RED}>too big!</Label>
      <Label x={X} y={L.y + 112} start={sx} size={48} color={RED}>not on the list</Label>
    </>
  );
};

/** Small coloured marks under the line, one per set already counted (the ghosts). */
const Ticks: React.FC<{ L: NLg; row: number; col: string; list: [number, number][] }> = ({ L, row, col, list }) => {
  const f = useCurrentFrame();
  return (
    <>
      {list.map(([s, p], i) => f >= s && <Ball key={i} x={nx(L, p)} y={L.y + L.d / 2 + 28 + row * 34} d={26} fill={col} border={col} scale={pop(f, s)} />)}
    </>
  );
};

/** Tally row on the left: "gap 1: 7 sets". */
const TallyChip: React.FC<{ row: number; gap: number; n: number; start: number; end?: number }> = ({ row, gap, n, start, end }) => (
  <Chip x={40} y={170 + row * 100} start={start} end={end} color={GC[gap]} size={52}>{`gap ${gap}: ${n} ${n === 1 ? 'set' : 'sets'}`}</Chip>
);

// ---------- question card and the five choice chips ----------
const QTEXT = (sz: number, m1 = INF, m1b = INF, m3 = INF, N = 9) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <>
      Three {mk(m1, 'different numbers')} are chosen at random from {mk(m1b, <Tex tex={T`1, 2, 3, \ldots, ${N}`} size={sz} />)}. What is the probability that {mk(m3, 'one of the three numbers is the mean of the other two')}?
    </>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m1b?: number; m3?: number; N?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m1b = INF, m3 = INF, N = 9, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      {QTEXT(sz, m1, m1b, m3, N)}
    </div>
  );
};
const CHOICES = [T`\dfrac{1}{7}`, T`\dfrac{4}{21}`, T`\dfrac{2}{9}`, T`\dfrac{1}{3}`, T`\dfrac{8}{21}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? G2 : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: Math.max(48, size * 0.8), color: green ? '#fff' : G2 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wd(scene, 0, 'three');
  const tag = wd(scene, 0, 'average');
  return (
    <>
      <NumLine L={NL_BIG} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 690 + i * 200, top: 270 + (i === 1 ? -30 : 0) + Math.sin((f + i * 20) / 14) * 8, opacity: ease(f, t + i * 8, 8), transform: `scale(${pop(f, t + i * 8)})` }}>
          <Ball x={70} y={70} d={140} label="?" fill="#fff" ink={G2} border={G2} fs={84} />
        </div>
      ))}
      <Chip x={960} y={455} center start={tag} color={G2} size={64}>average?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const p = [wd(scene, 3, 'seven'), wd(scene, 3, 'twenty-one'), wd(scene, 3, 'nine'), wd(scene, 4, 'three'), wd(scene, 4, 'twenty-one')];
  return (
    <>
      <NumLine L={mixL(NL_BIG, NL_TOP, k)} />
      <QCard y={260} w={1800} sz={52} m1={wd(scene, 1, 'different')} m1b={wd(scene, 1, 'one')} m3={wd(scene, 2, 'one')} />
      <ChoiceRow x={80} y={600} size={64} start={4} pulses={p} />
    </>
  );
};

// ---------- asked ----------
const L_ASK: NLg = { x0: 160, y: 700, st: 190, d: 76 };
const Asked: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  return (
    <>
      <QCard y={150} w={1800} sz={48} />
      <ChoiceRow x={80} y={345} size={56} />
      <Eq x={1120} y={340} start={W(0, 'mean')} tex={T`\text{mean} = \text{sum} \div 2`} size={60} />
      <EqSplit x={1120} y={430} size={60} parts={[[T`2 + 8`, W(1, 'two', 1)], [T`= 10`, W(1, 'ten')]]} />
      <EqSplit x={1120} y={520} size={60} parts={[[T`10 \div 2`, W(1, 'half')], [T`= 5`, W(1, 'five', 1)], [<span key="c" style={{ color: OK, fontSize: 56 }}>✓</span>, W(1, 'works')]]} />
      <NumLine L={L_ASK} lit={[{ n: 2, at: W(1, 'two'), col: G2 }, { n: 5, at: W(1, 'five'), col: G1 }, { n: 8, at: W(1, 'eight'), col: G2 }]} />
    </>
  );
};

const L_PAUSE: NLg = { x0: 100, y: 740, st: 130, d: 76 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={500} size={56} />
    <NumLine L={L_PAUSE} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const slots = [[W(1, 'nine'), 9], [W(1, 'eight'), 8], [W(1, 'seven'), 7]] as const;
  return (
    <>
      {slots.map(([s, n], i) => (
        <div key={i} style={{ position: 'absolute', left: 180 + i * 190, top: 180, width: 150, height: 150, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${n && f >= s ? G1 : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: ease(f, W(0, 'three'), 8) }}>
          {f >= s && <span style={{ transform: `translateY(${(1 - ease(f, s, 10)) * -50}px)`, opacity: ease(f, s, 8) }}>{n}</span>}
        </div>
      ))}
      <EqSplit x={180} y={380} size={100} parts={[[T`9`, W(1, 'nine', 1)], [T`\times 8`, W(1, 'eight', 1)], [T`\times 7`, W(1, 'seven', 1)], [T`= 504`, W(1, 'five')]]} />
      <Chip x={960} y={525} start={W(2, 'six')} color={G2} soft size={52}>6 orders</Chip>
      <EqSplit x={180} y={520} size={100} parts={[[T`3`, W(2, 'three')], [T`\times 2`, W(2, 'two')], [T`\times 1`, W(2, 'one')], [T`= 6`, W(2, 'one', 0, 12)]]} />
      <EqSplit x={180} y={660} size={100} parts={[[T`504 \div 6`, W(2, 'five')], [T`= 84`, W(2, 'eighty-four')]]} lastColor={G1} />
      <Chip x={1420} y={170} start={W(2, 'eighty-four')} color={G1} size={60}>84 sets</Chip>
    </>
  );
};

// ---------- sol1-gap ----------
const L_MID: NLg = { x0: 160, y: 600, st: 200, d: 96 };
const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const drop = W(0, 'between');
  const mean = W(0, 'mean');
  return (
    <>
      <Arc L={L_MID} a={2} b={5} col={G1} start={W(1, 'below')} />
      <Arc L={L_MID} a={5} b={8} col={G1} start={W(1, 'equals')} />
      <NumLine L={L_MID} lit={[{ n: 2, at: W(0, 'good'), col: G2 }, { n: 8, at: W(0, 'good', 0, 6), col: G2 }, { n: 5, at: drop + 10, col: G1 }]} />
      <Chip x={nx(L_MID, 5)} y={760 - ease(f, drop - 10, 20) * 80} center start={mean} color={G1} size={56}>mean</Chip>
      <Chip x={960} y={150} center start={W(1, 'gap', 1)} color={G1} size={64}>gap = gap</Chip>
    </>
  );
};

// ---------- sol1-count ----------
const LC: NLg = { x0: 500, y: 600, st: 120, d: 76 };
const Count: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const l1: [number, number, number] = [W(0, 'one', 1), W(0, 'two'), W(0, 'three') + 6];
  const s1 = stepKeys(1, 7, l1[2] + 14, W(0, 'nine'));
  const l2: [number, number, number] = [W(1, 'one'), W(1, 'three'), W(1, 'five')];
  const s2 = stepKeys(1, 5, l2[2] + 8, W(1, 'nine'));
  const two = W(2, 'two');
  const th = W(2, 'three', 1);
  const l3: [number, number, number] = [W(2, 'one'), W(2, 'four'), W(2, 'seven')];
  const k3: [number, number][] = [[0, 1], [two - 20, 1], [two - 2, 2], [th - 22, 2], [th - 4, 3]];
  const t3: [number, number][] = [[l3[2] + 6, 1], [two - 2, 2], [th - 4, 3]];
  const l4: [number, number, number] = [W(3, 'one'), W(3, 'five'), W(3, 'nine', 0, 8)];
  const g5 = W(3, 'gap', 1);
  return (
    <>
      <NumLine L={LC} />
      <Trio L={LC} g={1} col={G1} keys={s1.keys} lit={l1} arcs={[l1[1] + 2, l1[2] + 2]} end={at(scene, 1)} />
      <Trio L={LC} g={2} col={G2} keys={s2.keys} lit={l2} arcs={[l2[1] + 2, l2[2] + 2]} end={at(scene, 2)} />
      <Trio L={LC} g={3} col={G3} keys={k3} lit={l3} arcs={[l3[1] + 2, l3[2] + 2]} end={at(scene, 3)} />
      <Trio L={LC} g={4} col={G4} keys={[[0, 1]]} lit={l4} arcs={[l4[1] + 2, l4[2] + 2]} end={g5} />
      <Ticks L={LC} row={0} col={G1} list={s1.ticks} />
      <Ticks L={LC} row={1} col={G2} list={s2.ticks} />
      <Ticks L={LC} row={2} col={G3} list={t3} />
      <Ticks L={LC} row={3} col={G4} list={[[l4[2] + 8, 1]]} />
      <TallyChip row={0} gap={1} n={7} start={W(0, 'seven', 1)} />
      <TallyChip row={1} gap={2} n={5} start={W(1, 'five', 2)} />
      <TallyChip row={2} gap={3} n={3} start={W(2, 'three', 2)} />
      <TallyChip row={3} gap={4} n={1} start={l4[2] + 8} />
      <Chip x={nx(LC, 6)} y={170} center start={W(3, 'five', 1)} color={RED} soft size={52}>gap 5</Chip>
      <TooBig L={LC} g={5} ats={[W(3, 'one', 1), W(3, 'six'), W(3, 'eleven'), W(3, 'goes')]} />
    </>
  );
};

// ---------- sol1-answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const s = pop(f, L3);
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={120} y={170} size={84} parts={[[T`7`, wd(scene, 0, 'seven')], [T`+ 5`, wd(scene, 0, 'five')], [T`+ 3`, wd(scene, 0, 'three')], [T`+ 1`, wd(scene, 0, 'one')], [T`= 16`, wd(scene, 0, 'sixteen')]]} lastColor={G1} />
        <EqSplit x={120} y={330} size={96} parts={[[T`\dfrac{16}{84}`, wd(scene, 0, 'eighty-four')], [T`= \dfrac{16 \div 4}{84 \div 4}`, wd(scene, 1, 'divide')]]} />
      </Win>
      {f >= L3 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 200, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * Math.min(1.08, s)})`, opacity: ease(f, L3, 6) }}>
          <Tex tex={T`\dfrac{4}{21}`} size={170} color={OK} />
        </div>
      )}
      <Confetti x={960} y={400} start={end} seed={24} />
      <Chime start={end} />
      <ChoiceRow x={150} y={690} size={60} greenAt={end} />
    </>
  );
};

// ---------- sol2 ----------
const L_S2: NLg = { x0: 200, y: 775, st: 190, d: 96 };
const Sol2: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const L3 = at(scene, 2);
  const odd = [1, 3, 5, 7, 9];
  const even = [2, 4, 6, 8];
  const oddAt = [W(2, 'one'), W(2, 'three'), W(2, 'five'), W(2, 'seven'), W(2, 'nine')];
  const evenAt = [W(3, 'two'), W(3, 'four'), W(3, 'six'), W(3, 'eight')];
  const lit: LitDot[] = [
    { n: 2, at: W(0, 'outside'), col: G2, end: L3 },
    { n: 8, at: W(0, 'outside', 0, 6), col: G2, end: L3 },
    { n: 5, at: W(0, 'halfway'), col: G1, end: L3 },
    ...odd.map((n, i) => ({ n, at: oddAt[i], col: G2 })),
    ...even.map((n, i) => ({ n, at: evenAt[i], col: G3 })),
  ];
  return (
    <>
      <NumLine L={L_S2} lit={lit} />
      <Label x={nx(L_S2, 5)} y={650} start={W(0, 'halfway')} end={L3} size={52} color={G1}>halfway</Label>
      <Label x={960} y={170} start={W(1, 'add')} end={L3} size={56}>the two ends add to an even number</Label>
      <Chip x={520} y={330} center start={W(1, 'odd')} end={L3} color={G2} soft size={60}>odd + odd</Chip>
      <Chip x={1300} y={330} center start={W(1, 'even', 1)} end={L3} color={G3} soft size={60}>even + even</Chip>
      <Chip x={100} y={290} start={W(2, 'both')} color={G2} soft size={52}>both odd</Chip>
      <EqSplit x={440} y={288} size={76} parts={[[T`5 \times 4`, W(2, 'five', 1)], [T`\div 2`, W(2, 'two')], [T`= 10`, W(2, 'ten')], [W2('pairs'), W(2, 'pairs')]]} />
      <Label x={1230} y={314} center={false} start={W(2, 'over')} size={48} color={C.muted}>2 orders per pair</Label>
      <Chip x={100} y={390} start={W(3, 'both')} color={G3} soft size={52}>both even</Chip>
      <EqSplit x={440} y={388} size={76} parts={[[T`4 \times 3`, W(3, 'four', 1)], [T`\div 2`, W(3, 'two', 1)], [T`= 6`, W(3, 'six', 1)], [W2('pairs'), W(3, 'pairs')]]} />
      <EqSplit x={440} y={488} size={84} parts={[[T`10`, W(4, 'ten')], [T`+ 6`, W(4, 'six')], [T`= 16`, W(4, 'sixteen')]]} lastColor={G1} />
      <Chip x={960} y={612} center start={W(5, 'when', 1)} color={G1} soft size={52}>lots of gaps? pick the ends</Chip>
    </>
  );
};
function W2(t: string) { return <span style={{ color: C.ink }}>{t}</span>; }

// ---------- traps ----------
const Tally: React.FC<{ x: number; y: number; vals: number[]; ats: number[]; lit?: boolean[]; shift?: number[] }> = ({ x, y, vals, ats, lit = [true, true, true, true], shift = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const sh = f >= shift[i];
        const val = sh ? [7, 5, 3, 1][i] : v;
        return f >= ats[i] ? <Ball key={i} x={x + i * 130} y={y} d={100} label={val} fill={GC[i + 1]} ink="#fff" border={GC[i + 1]} fs={56} op={(lit[i] ? 1 : 0.28) * ease(f, ats[i], 6)} scale={sh ? 1 + 0.2 * Math.sin(Math.PI * Math.min(1, (f - shift[i]) / 14)) : pop(f, ats[i])} /> : null;
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const LX = 60, RX = 980, CW = 880;
  const head = (x: number, y: number, ch: string, tex: string, s: number, e: number, sT: number, tex2: string, s2: number) => (
    <>
      <Chip x={x} y={y} start={s} end={e} color={RED} size={60}>{ch}</Chip>
      <EqSplit x={x + 130} y={y - 8} size={60} parts={[[tex, sT], [tex2, s2]]} end={e} />
    </>
  );
  const dots = [0, 1, 2, 3];
  return (
    <>
      {/* E (left, lines 1-3) */}
      <Card x={LX} y={160} w={CW} h={655} start={0} end={L4} />
      {head(LX + 40, 205, 'E', T`\dfrac{8}{21}`, W(0, 'e'), L4, W(0, 'eight'), T`= \dfrac{32}{84}`, W(0, 'thirty-two'))}
      <Cross x={LX + CW - 120} y={190} start={W(0, 'twice')} end={L4} />
      <EqSplit x={LX + 40} y={385} size={64} parts={[[T`16 \times 2`, W(0, 'every')], [T`= 32`, W(0, 'twice')]]} end={L4} />
      <Label x={LX + 40} y={482} center={false} start={W(0, 'counts')} end={L4} size={48} color={C.muted}>every good set counted twice</Label>
      <Eq x={LX + 40} y={560} start={W(1, 'one')} end={L4} tex={T`\{1, 2, 3\} = \{3, 2, 1\}`} size={64} />
      <Chip x={LX + 40} y={690} start={W(1, 'same')} end={L4} color={G1} size={52}>same set: count it once</Chip>
      {/* A (right, lines 3-5) */}
      <Card x={RX} y={160} w={CW} h={655} start={L3} end={L6} />
      {head(RX + 40, 205, 'A', T`\dfrac{1}{7}`, W(2, 'a'), L6, W(2, 'one'), T`= \dfrac{12}{84}`, W(2, 'twelve'))}
      <Cross x={RX + CW - 120} y={190} start={W(2, 'two')} end={L6} />
      <Win from={W(2, 'stopped')} to={L6}>
        <Tally x={RX + 90} y={425} vals={[7, 5, 3, 1]} ats={dots.map(() => W(2, 'stopped'))} lit={[true, true, false, false]} />
        <Label x={RX + 350} y={485} center={false} start={W(2, 'stopped', 0, 6)} size={48} color={RED}>left out</Label>
        <Eq x={RX + 40} y={560} start={W(2, 'gap', 0, 4)} tex={T`7 + 5 = 12`} size={72} />
      </Win>
      {/* D (left, lines 4-6) */}
      <Card x={LX} y={160} w={CW} h={655} start={L4} />
      {head(LX + 40, 205, 'D', T`\dfrac{1}{3}`, W(3, 'd'), INF, W(3, 'one'), T`= \dfrac{28}{84}`, W(3, 'twenty-eight'))}
      <Cross x={LX + CW - 120} y={190} start={W(4, 'shrinks')} />
      <Tally x={LX + 90} y={425} vals={[7, 7, 7, 7]} ats={[W(3, 'seven', 0), W(3, 'seven', 0, 6), W(3, 'seven', 0, 12), W(3, 'seven', 0, 18)]} shift={[INF, W(4, 'five'), W(4, 'three'), W(4, 'one')]} />
      <EqSplit x={LX + 40} y={505} size={72} parts={[[T`4 \times 7`, W(3, 'four', 0)], [T`= 28`, W(3, 'gaps', 0, 6)]]} end={W(4, 'seven')} />
      <Label x={LX + 40} y={620} center={false} start={W(4, 'less')} size={48} color={C.muted}>a bigger gap has less room</Label>
      <Label x={LX + 40} y={710} center={false} start={W(4, 'seven')} size={56} color={G1}>7, 5, 3, 1</Label>
      {/* C (right, line 6) */}
      <Card x={RX} y={160} w={CW} h={655} start={L6} />
      {head(RX + 40, 205, 'C', T`\dfrac{2}{9}`, W(5, 'c'), INF, W(5, 'two'), T`= \dfrac{16}{72}`, W(5, 'sixteen'))}
      <Cross x={RX + CW - 120} y={190} start={W(5, 'total')} />
      <EqSplit x={RX + 40} y={420} size={72} parts={[[T`9`, W(5, 'nine', 1)], [T`\times 8`, W(5, 'eight')], [T`= 72`, W(5, 'eight', 0, 10)]]} />
      <Label x={RX + 40} y={540} center={false} start={W(5, 'eight')} size={52} color={RED}>only two picks, not three</Label>
    </>
  );
};

// ---------- variant ----------
const L_VAR: NLg = { x0: 360, y: 700, st: 200, d: 96 };
const Variant: SceneComponent = ({ scene }) => {
  const t0 = wd(scene, 0, 'one', 0, 0);
  return (
    <>
      <Chip x={60} y={150} start={0} color={C.primary} size={56}>Your turn!</Chip>
      <QCard y={260} w={1800} sz={52} N={7} start={wd(scene, 0, 'now')} m1={wd(scene, 0, 'different')} m1b={wd(scene, 0, 'one')} m3={wd(scene, 1, 'one')} />
      <NumLine L={L_VAR} N={7} appear={(n) => t0 + (n - 1) * 4} />
    </>
  );
};
const L_PAUSE2: NLg = { x0: 100, y: 740, st: 150, d: 76 };
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={48} N={7} />
    <NumLine L={L_PAUSE2} N={7} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const LV: NLg = { x0: 500, y: 600, st: 150, d: 76 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const end = lineEnd(scene, 3);
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const a2 = W(1, 'gap', 1), a3 = W(1, 'gap', 2), a4 = W(1, 'gap', 3);
  const g1 = stepKeys(1, 5, L2 + 4, W(1, 'five'));
  const g2 = stepKeys(1, 3, a2 + 14, W(1, 'sets', 1, 14));
  const l3: [number, number, number] = [W(1, 'one', 1), W(1, 'four'), W(1, 'seven')];
  const four = W(1, 'four', 1), too = W(1, 'too');
  return (
    <>
      <Chip x={1500} y={170} start={W(0, 'thirty-five')} end={L4} color={G1} size={56}>35 sets</Chip>
      <EqSplit x={100} y={170} size={76} parts={[[T`7`, W(0, 'seven')], [T`\times 6`, W(0, 'six')], [T`\times 5`, W(0, 'five')], [T`= 210`, W(0, 'two')]]} end={L2} />
      <EqSplit x={100} y={290} size={76} parts={[[T`210 \div 6`, W(0, 'divide')], [T`= 35`, W(0, 'thirty-five')]]} end={L2} />
      <Win from={L2 - 14} to={L4}>
        <NumLine L={LV} N={7} />
        <Trio L={LV} g={1} col={G1} keys={g1.keys} lit={[L2 - 10, L2 - 6, L2 - 2]} arcs={[L2 - 4, L2]} end={a2 - 4} />
        <Trio L={LV} g={2} col={G2} keys={g2.keys} lit={[a2, a2 + 3, a2 + 6]} arcs={[a2 + 6, a2 + 10]} end={a3 - 4} />
        <Trio L={LV} g={3} col={G3} keys={[[0, 1]]} lit={l3} arcs={[l3[1] + 2, l3[2] + 2]} end={a4 - 4} />
        <Ticks L={LV} row={0} col={G1} list={g1.ticks} />
        <Ticks L={LV} row={1} col={G2} list={g2.ticks} />
        <Ticks L={LV} row={2} col={G3} list={[[l3[2] + 6, 1]]} />
        <TallyChip row={0} gap={1} n={5} start={W(1, 'five')} />
        <TallyChip row={1} gap={2} n={3} start={W(1, 'three')} />
        <TallyChip row={2} gap={3} n={1} start={l3[2] + 6} />
        <Win from={four} to={W(2, 'nine')}>
          <Chip x={nx(LV, 5)} y={170} center start={four} end={at(scene, 2)} color={RED} soft size={52}>gap 4</Chip>
          <TooBig L={LV} g={4} ats={[four, four + 6, too, W(1, 'big')]} />
        </Win>
      </Win>
      <EqSplit x={820} y={170} size={76} parts={[[T`5`, W(2, 'five')], [T`+ 3`, W(2, 'three')], [T`+ 1`, W(2, 'one')], [T`= 9`, W(2, 'nine')]]} lastColor={G1} />
      {f >= L4 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * Math.min(1.08, pop(f, L4))})`, opacity: ease(f, L4, 6) }}>
          <Tex tex={T`\dfrac{9}{35}`} size={170} color={OK} />
        </div>
      )}
      <Confetti x={960} y={500} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Cake: React.FC<{ x: number; y: number; start: number; col: string }> = ({ x, y, start, col }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 8), transformOrigin: '50% 100%' }}>
      <div style={{ position: 'absolute', left: 55, top: -150, width: 130, height: 130, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${col}`, background: '#fff' }} />
      <svg width={240} height={260} viewBox="0 0 240 260">
        <rect x={30} y={140} width={180} height={90} rx={14} fill="#fff1cf" stroke={col} strokeWidth={6} />
        <path d="M30 170 q30 26 60 0 t60 0 t60 0" fill="none" stroke={col} strokeWidth={6} />
        <rect x={110} y={92} width={20} height={48} rx={4} fill={col} />
        <ellipse cx={120} cy={78} rx={11} ry={17} fill="#f5a524" />
      </svg>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const Lr: NLg = { x0: 200, y: 600, st: 190, d: 96 };
  const bars = [7, 5, 3, 1];
  return (
    <>
      <Win from={0} to={L2}>
        <Arc L={Lr} a={2} b={5} col={G1} start={W(0, 'halfway')} />
        <Arc L={Lr} a={5} b={8} col={G1} start={W(0, 'halfway', 0, 8)} />
        <NumLine L={Lr} lit={[{ n: 2, at: W(0, 'two'), col: G1 }, { n: 8, at: W(0, 'two', 0, 8), col: G1 }, { n: 5, at: W(0, 'halfway'), col: G1 }]} />
        <Chip x={960} y={200} center start={W(0, 'equal')} color={G1} size={64}>equal gaps</Chip>
      </Win>
      <Win from={L2} to={L3}>
        {bars.map((n, i) => {
          const s = [W(1, 'gap'), W(1, 'gap', 1), W(1, 'small'), W(1, 'big')][i];
          const h = n * 56 * ease(f, s, 18);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: 560 + i * 220, top: 720 - h, width: 150, height: h, borderRadius: '18px 18px 0 0', background: GC[i + 1] }} />
              <Label x={635 + i * 220} y={720 - h - 70} start={s + 8} size={56} color={GC[i + 1]}>{n}</Label>
              <Label x={635 + i * 220} y={728} start={s} size={48} color={C.muted}>{`gap ${i + 1}`}</Label>
            </div>
          );
        })}
      </Win>
      <Cake x={430} y={430} start={W(2, 'three')} col={G2} />
      <Cake x={840} y={430} start={W(2, 'three', 0, 10)} col={G3} />
      <Cake x={1250} y={430} start={W(2, 'three', 0, 20)} col={G1} />
      <SignOff start={W(2, 'bye')} text="Look for equal gaps!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-gap': Gap,
  'sol1-count': Count,
  'sol1-answer': AnswerScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 1-9 number line with three "?" balls floating above it. No answer, no arcs, no lit trio.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Balanced', <span key="u" style={{ color: RED }}>Trio?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {[0, 1, 2].map((i) => (
        <Ball key={i} x={130 + i * 190} y={190 + (i === 1 ? -50 : 20)} d={150} label="?" fill="#fff" ink={G2} border={G2} fs={96} />
      ))}
      <NumLine L={{ x0: 46, y: 440, st: 68, d: 62 }} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
