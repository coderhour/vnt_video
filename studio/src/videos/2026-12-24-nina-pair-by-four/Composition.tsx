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

export const SLUG = '2026-12-24-nina-pair-by-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary
const OK = C.green;
const VIO = C.violet; // factors of two
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json); `skip` = which word of the phrase. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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

const W = (t: string) => <span>{t}</span>;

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

type Part = [string | React.ReactNode, number, string?];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: col ?? color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={col ?? color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** Fraction with numerator / denominator revealed at their own frames; the denominator can fly in from `fly` (dx, dy). */
const Frac: React.FC<{ x: number; y: number; n: string; d: string; size: number; nAt: number; dAt: number; color?: string; bg?: string; fly?: [number, number]; end?: number }> = ({
  x, y, n, d, size, nAt, dAt, color = C.ink, bg, fly = [0, 0], end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < Math.min(nAt, dAt) || f >= end) return null;
  const pd = ease(f, dAt, 16);
  const barW = Math.max(n.length, d.length) * size * 0.62 + 24;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', background: bg, borderRadius: 36, padding: bg ? '18px 56px' : 0, opacity: 1 - ease(f, end - 7, 7), boxShadow: bg ? '0 16px 40px rgba(33,196,93,0.35)' : undefined }}>
      <span style={{ fontSize: size, fontWeight: 900, lineHeight: 1.1, color, opacity: ease(f, nAt, 8) }}>{n}</span>
      <span style={{ width: barW, height: Math.max(6, size / 14), borderRadius: 4, background: color, opacity: Math.max(ease(f, nAt, 8), pd) }} />
      <span style={{ fontSize: size, fontWeight: 900, lineHeight: 1.1, color, opacity: ease(f, dAt, 6), transform: `translate(${(1 - pd) * fly[0]}px, ${(1 - pd) * fly[1]}px)` }}>{d}</span>
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the number tiles ----------
const TW = 120, GAP = 16, STEP = TW + GAP;
const stripW = (n: number) => n * TW + (n - 1) * GAP;
const tileX = (cx: number, scale: number, i: number, n = 10) => cx - (stripW(n) * scale) / 2 + (i * STEP + TW / 2) * scale;
type Kind = 'none' | 'purple' | 'grey' | 'fade' | 'green' | 'glow' | 'ring';
type Mk = [number, Kind, number];
const kindStyle = (k: Kind): React.CSSProperties => {
  switch (k) {
    case 'purple': return { background: VIO, color: '#fff', border: `6px solid ${VIO}` };
    case 'grey': return { background: '#d5d9e4', color: '#9aa1b2', border: '6px solid #c3c8d6' };
    case 'green': return { background: OK, color: '#fff', border: `6px solid ${OK}` };
    case 'glow': return { background: NEU, color: C.ink, border: `6px solid ${AMB}`, boxShadow: `0 0 26px ${AMB}` };
    case 'ring': return { background: NEU, color: C.ink, border: `6px solid ${RED}` };
    default: return { background: NEU, color: C.ink, border: '6px solid #cfd4e2' };
  }
};
/** Small purple dots = factors of two; dot k pops at start + 9k. */
const DotRow: React.FC<{ n: number; start: number; size?: number }> = ({ n, start, size = 24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
      {Array.from({ length: n }, (_, k) => (
        <div key={k} style={{ width: size, height: size, borderRadius: '50%', background: VIO, opacity: f >= start + 9 * k ? 1 : 0, transform: `scale(${f >= start + 9 * k ? pop(f, start + 9 * k) : 0})` }} />
      ))}
    </div>
  );
};
const Strip: React.FC<{ cx: number; y: number; n?: number; scale?: number; start?: number; end?: number; marks?: Mk[]; lifts?: [number, number, number?][]; dots?: [number, number, number][] }> = ({
  cx, y, n = 10, scale = 1, start = 0, end = INF, marks = [], lifts = [], dots = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - (stripW(n) * scale) / 2, top: y, width: stripW(n), height: TW, display: 'flex', gap: GAP, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        let k: Kind = 'none';
        for (const [t, kind, from] of marks) if (t === i && f >= from) k = kind;
        const lf = lifts.find(([t, from, to]) => t === i && f >= from && f < (to ?? INF));
        const lift = lf ? ease(f, lf[1], 8) * (1 - (lf[2] !== undefined ? ease(f, lf[2] - 8, 8) : 0)) : 0;
        const dd = dots.find(([t]) => t === i);
        return (
          <div key={i} style={{ position: 'relative', width: TW, height: TW, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, ...kindStyle(k),
            opacity: k === 'fade' ? 0.22 : 1,
            transform: `translateY(${-34 * lift}px)`, ...(lift > 0.05 ? { borderColor: AMB, boxShadow: '0 8px 20px rgba(245,159,10,0.4)' } : {}) }}>
            {i + 1}
            {dd ? <div style={{ position: 'absolute', left: 0, right: 0, top: -44 }}><DotRow n={dd[1]} start={dd[2]} /></div> : null}
          </div>
        );
      })}
    </div>
  );
};

/** Curved links under a strip: [a, b, start, color, extraDepth?]; `blink` = [a, b, start]: that link flashes red twice, then stays red. */
const Arcs: React.FC<{ cx: number; y: number; scale: number; links: [number, number, number, string, number?][]; blink?: [number, number, number]; end?: number }> = ({ cx, y, scale, links, blink, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const yb = y + TW * scale + 8;
  const path = (a: number, b: number, extra = 0) => {
    const x0 = tileX(cx, scale, a), x1 = tileX(cx, scale, b);
    return `M ${x0} ${yb} Q ${(x0 + x1) / 2} ${yb + 40 + extra + Math.abs(x1 - x0) * 0.22} ${x1} ${yb}`;
  };
  const bl = blink ? (f < blink[2] ? 0 : f < blink[2] + 40 ? Math.abs(Math.sin((Math.PI * (f - blink[2])) / 20)) : 1) : 0;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {links.map(([a, b, st, col, ex], k) => (
        <path key={k} d={path(a, b, ex)} pathLength={1} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" opacity={0.85} strokeDasharray={1} strokeDashoffset={1 - ease(f, st, 10)} />
      ))}
      {blink ? <path d={path(blink[0], blink[1])} fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={bl} /> : null}
    </svg>
  );
};

/** A small number tile (label already in px size). */
const Mini: React.FC<{ x: number; y: number; s?: number; label: React.ReactNode; kind?: Kind; start: number; end?: number; dots?: [number, number] }> = ({ x, y, s = 80, label, kind = 'none', start, end = INF, dots }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, ...kindStyle(kind),
      transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {label}
      {dots ? <div style={{ position: 'absolute', left: 0, right: 0, top: s - 2 }}><DotRow n={dots[0]} start={dots[1]} /></div> : null}
    </div>
  );
};

/** "45 pairs" pill parked at the top right for the rest of Solution 1. */
const Park: React.FC<{ start: number }> = ({ start }) => (
  <Chip x={1490} y={112} start={start} color={VIO} soft size={56}>45 pairs</Chip>
);

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Nina picks {mk(m1, 'two different whole numbers')} at random {mk(m2, 'from 1 to 10')}, with every pair equally likely. What is the probability that {mk(m3, 'their product is a multiple of 4')}?
    </div>
  );
};
const VALS = [T`\dfrac{2}{9}`, T`\dfrac{17}{45}`, T`\dfrac{4}{9}`, T`\dfrac{5}{9}`, T`\dfrac{7}{9}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '16px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', transform: `scale(${(1 + 0.08 * p) * gp})` }}>
            <span style={{ fontSize: 48, color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size + 4} color={green ? '#fff' : C.ink} />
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
  const tm = wf(scene, 0, 'multiplies'), t2 = wf(scene, 0, 'two random'), t4 = wf(scene, 0, 'four');
  return (
    <>
      <Strip cx={960} y={500} />
      <Chip x={100} y={260} start={wf(scene, 0, 'nina')} color={VIO} size={56}>Nina</Chip>
      <Mini x={470} y={240} s={120} label="?" start={tm} />
      <Label x={685} y={254} start={tm + 6} size={80} weight={900} color={C.muted}>×</Label>
      <Mini x={760} y={240} s={120} label="?" start={t2} />
      <div style={{ position: 'absolute', left: 960, top: 236, border: `5px solid ${VIO}`, background: '#fff', borderRadius: 32, padding: '4px 36px', opacity: ease(f, t4, 8), transform: `scale(${pop(f, t4)})`, transformOrigin: '0 50%' }}>
        <Tex tex={T`\div 4\;?`} size={80} />
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 22], [1, 0.7], clamp);
  const y = interpolate(f, [0, 22], [500, 125], clamp);
  return (
    <>
      <Strip cx={960} y={y} scale={s} />
      <QCard w={1800} sz={52} y={235} m1={wf(scene, 1, 'two different')} m2={wf(scene, 1, 'from one')} m3={wf(scene, 2, 'their product')} />
      <ChoiceRow x={60} y={530} size={52} pulses={[wf(scene, 3, 'choice a'), wf(scene, 3, 'choice b'), wf(scene, 3, 'choice c'), wf(scene, 4, 'choice d'), wf(scene, 4, 'choice e')]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={52} y={125} />
    <ChoiceRow x={60} y={390} size={48} />
    <Strip cx={1425} y={432} scale={0.67} />
    {/* L1 */}
    <EqSplit x={80} y={572} size={64} parts={[[W('Multiples of 4:'), wf(scene, 0, 'multiple')], [T`8`, wf(scene, 0, 'eight')], [T`,\;20`, wf(scene, 0, 'twenty')]]} />
    <Chip x={740} y={572} start={wf(scene, 0, 'divides')} color={GRN} soft size={48}>4 divides them evenly</Chip>
    {/* L2 */}
    <Mini x={80} y={664} s={80} label="?" start={wf(scene, 1, 'same number')} />
    <Mini x={180} y={664} s={80} label="?" start={wf(scene, 1, 'same number', 1)} />
    <Chip x={740} y={664} start={wf(scene, 1, 'twice')} color={RED} soft size={48}>✗ same number twice</Chip>
    {/* L3 */}
    <EqSplit x={80} y={744} size={64} parts={[[T`\{3,4\}`, wf(scene, 2, 'three and four')], [T`=`, wf(scene, 2, 'is the same')], [T`\{4,3\}`, wf(scene, 2, 'four and three')]]} />
    <Chip x={740} y={754} start={wf(scene, 2, 'same pair')} color={OK} soft size={48}>same pair</Chip>
  </>
);

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <Strip cx={680} y={420} scale={0.8} />
    <ChoiceRow x={60} y={570} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const slot = (x: number, label: string, val: string, a: number, b: number) => (
    <>
      <Label x={x} y={290} start={a} end={L2} size={56} color={C.muted}>{label}</Label>
      <div style={{ position: 'absolute', left: x - 110, top: 360, width: 220, height: 170, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 26, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, opacity: ease(f, b, 8) * (1 - ease(f, L2 - 7, 7)), transform: `scale(${pop(f, b)})` }}>{val}</div>
    </>
  );
  return (
    <>
      <Strip cx={900} y={135} scale={0.8} />
      {slot(640, '1st pick', '10', wf(scene, 0, 'how many'), wf(scene, 0, 'ten'))}
      {slot(1100, '2nd pick', '9', wf(scene, 0, 'how many'), wf(scene, 0, 'nine'))}
      {/* L2 */}
      <EqSplit x={300} y={270} size={72} parts={[[T`10 \times 9 =`, wf(scene, 1, "that's")], [T`90`, wf(scene, 1, 'ninety')]]} />
      <EqSplit x={300} y={410} size={64} parts={[[T`(3,4),`, wf(scene, 1, 'once')], [T`(4,3)`, wf(scene, 1, 'in each order')]]} />
      <Chip x={900} y={415} start={wf(scene, 1, 'in each order', 2)} color={RED} soft size={52}>counted twice</Chip>
      <EqSplit x={300} y={560} size={72} parts={[[T`90 \div 2 =`, wf(scene, 1, 'ninety over')], [T`45`, wf(scene, 1, 'forty-five')]]} />
      <Park start={wf(scene, 1, 'forty-five', 0, 6)} />
    </>
  );
};

const SY = 200, SS = 0.8; // strip y / scale in the "twos" scenes (dots sit above the tiles)
const Big: SceneComponent = ({ scene }) => {
  const t4 = wf(scene, 2, 'four can'), t8 = wf(scene, 2, 'so can');
  const fan4 = [0, 1, 2, 4, 5, 6, 7, 8, 9].map((t, k): [number, number, number, string] => [3, t, t4 + k * 4, VIO]);
  const fan8 = [0, 1, 2, 4, 5, 6, 8, 9, 3].map((t, k): [number, number, number, string, number?] => [7, t, t8 + k * 4, OK, t === 3 ? 26 : 0]);
  return (
    <>
      <Strip cx={900} y={SY} scale={SS}
        lifts={[[3, t4], [7, t8]]}
        dots={[[3, 2, wf(scene, 1, 'brings two')], [7, 3, wf(scene, 1, 'eight brings')]]} />
      <Park start={0} />
      <Arcs cx={900} y={SY} scale={SS} links={[...fan4, ...fan8]} blink={[3, 7, wf(scene, 3, 'four with eight')]} />
      {/* L1 */}
      <EqSplit x={110} y={470} size={72} parts={[[T`4`, wf(scene, 0, 'four is')], [T`=2`, wf(scene, 0, 'is two', 1)], [T`\times\;2`, wf(scene, 0, 'times two', 1)]]} />
      {/* L2 */}
      <Chip x={720} y={478} start={wf(scene, 1, 'brings two')} color={VIO} soft size={48}>● = one factor of 2</Chip>
      {/* L3 */}
      <EqSplit x={110} y={580} size={72} parts={[[T`9`, wf(scene, 2, 'nine other')], [T`+\;9`, wf(scene, 2, 'the eight', 1)], [T`=18`, wf(scene, 2, 'eighteen')]]} />
      {/* L4 */}
      <EqSplit x={110} y={690} size={72} parts={[[T`18`, wf(scene, 3, 'eighteen')], [T`-\;1`, wf(scene, 3, 'minus')], [T`=17`, wf(scene, 3, 'seventeen')]]} />
      <Chip x={720} y={698} start={wf(scene, 3, 'both times')} color={RED} soft size={48}>4–8 counted twice</Chip>
    </>
  );
};

const Small: SceneComponent = ({ scene }) => {
  const odd = [0, 2, 4, 6, 8];
  const g = (a: number, b: number, p: string, sk = 0): [number, number, number, string] => [a, b, wf(scene, 1, p, sk), OK];
  return (
    <>
      <Strip cx={900} y={SY} scale={SS}
        marks={[[3, 'grey', wf(scene, 0, 'no four')], [7, 'grey', wf(scene, 0, 'no eight'), ], ...odd.map((i): Mk => [i, 'ring', wf(scene, 2, 'odd numbers')])]}
        lifts={[[1, wf(scene, 3, 'two times')], [4, wf(scene, 3, 'two times')]]}
        dots={[[3, 2, 0], [7, 3, 0], [1, 1, wf(scene, 0, 'eight two', 1)], [5, 1, wf(scene, 0, 'two six', 1)], [9, 1, wf(scene, 0, 'and ten', 1)]]} />
      <Park start={0} />
      <Arcs cx={900} y={SY} scale={SS} links={[g(1, 5, 'two and six', 2), g(1, 9, 'two and ten', 2), g(5, 9, 'six and ten', 2)]} />
      <Chip x={960} y={445} center start={wf(scene, 1, 'three more')} color={OK} size={56}>3 more</Chip>
      <Chip x={960} y={553} center start={wf(scene, 2, 'no factor')} color={RED} soft size={56}>odd = no twos</Chip>
      <EqSplit x={400} y={672} size={72} parts={[[T`2 \times 5 =`, wf(scene, 3, 'two times')], [T`10`, wf(scene, 3, 'ten')]]} />
      <Chip x={900} y={676} start={wf(scene, 3, 'not a')} color={RED} soft size={52}>✗ not a multiple of 4</Chip>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end2 = lineEnd(scene, 1);
  const by5 = wf(scene, 0, 'by five');
  return (
    <>
      <Park start={0} />
      <EqSplit x={120} y={240} size={80} parts={[[T`17`, wf(scene, 0, 'seventeen')], [T`+\;3`, wf(scene, 0, 'plus three', 1)], [T`=20`, wf(scene, 0, 'twenty')]]} />
      <Frac x={330} y={395} n="20" d="45" size={96} nAt={wf(scene, 0, 'twenty', 0, 10)} dAt={wf(scene, 0, 'forty-five')} fly={[1340, -365]} end={L2} />
      <Chip x={480} y={390} start={by5} end={L2} color={VIO} soft size={52}>÷ 5</Chip>
      <Chip x={480} y={495} start={by5} end={L2} color={VIO} soft size={52}>÷ 5</Chip>
      <Frac x={1180} y={210} n="4" d="9" size={150} color="#fff" bg={OK} nAt={wf(scene, 1, 'four')} dAt={wf(scene, 1, 'over nine', 1)} />
      <ChoiceRow x={60} y={645} size={52} greenAt={wf(scene, 1, 'over nine', 1)} />
      <Confetti x={1180} y={330} start={end2} seed={5} />
      <Chime start={end2} />
    </>
  );
};

// ---------- solution 2 ----------
const Tok: React.FC<{ label: number; x0: number; y0: number; drop: number }> = ({ label, x0, y0, drop }) => {
  const f = useCurrentFrame();
  if (f < drop) return null;
  const d = ease(f, drop, 12);
  return (
    <div style={{ position: 'absolute', left: x0 - 38, top: y0 - 38 - (1 - d) * 90, width: 76, height: 76, boxSizing: 'border-box', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: d, ...kindStyle('none'), boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }}>{label}</div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L5 = at(scene, 4), L6 = at(scene, 5) + 20; // +20: "20" stays up for 2 s
  const p1 = wf(scene, 1, 'no factor'), p2 = wf(scene, 1, 'just one');
  const odds = [1, 3, 5, 7, 9];
  const oddAt = [wf(scene, 2, 'one'), wf(scene, 2, 'three'), wf(scene, 2, 'five'), wf(scene, 2, 'seven'), wf(scene, 2, 'nine')];
  const colAt = wf(scene, 3, 'an odd');
  const rows = [2, 6, 10], rowAt = [wf(scene, 3, 'two'), wf(scene, 3, 'six'), wf(scene, 3, 'ten')];
  const fillAt = (r: number, c: number) => wf(scene, 3, 'five times') + (r * 5 + c) * 3;
  const cx = (c: number) => 1148 + c * 140;
  return (
    <>
      <Strip cx={960} y={135} scale={0.8}
        marks={odds.map((_, k): Mk => [odds[k] - 1, 'fade', oddAt[k]])} />
      <Label x={960} y={260} start={wf(scene, 0, 'count')} end={L2} size={64} weight={900} color={RED}>Count the FAIL pairs, then subtract</Label>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, L5 - 8, 8) }}>
        <rect x={50} y={265} width={870} height={450} rx={40} fill="rgba(239,67,67,0.07)" stroke={RED} strokeWidth={6} opacity={ease(f, p1, 12)} />
        <rect x={1000} y={265} width={870} height={450} rx={40} fill="rgba(239,67,67,0.07)" stroke={RED} strokeWidth={6} opacity={ease(f, p2, 12)} />
      </svg>
      <Win to={L5}>
        <Label x={485} y={280} start={p1} size={52} color={RED}>no twos</Label>
        <Label x={1435} y={280} start={p2} size={52} color={RED}>just one two</Label>
        {odds.map((n, k) => <Tok key={n} label={n} x0={160 + k * 165} y0={500} drop={oddAt[k]} />)}
        {/* L4 grid: columns = the odd numbers, rows = 2, 6, 10 */}
        {odds.map((n, c) => <Mini key={n} x={cx(c) + 24} y={343} s={80} label={n} start={colAt + c * 3} />)}
        {rows.map((r, i) => <Mini key={r} x={1046} y={430 + i * 88} s={80} label={r} kind="purple" start={rowAt[i]} />)}
        {rows.map((_, r) => odds.map((_n, c) => {
          const fa = fillAt(r, c);
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: cx(c), top: 430 + r * 88, width: 128, height: 80, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${f >= fa ? RED : '#cfd4e2'}`, background: f >= fa ? 'rgba(239,67,67,0.12)' : '#fff', opacity: ease(f, colAt + 12, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: RED }}>
              {f >= fa ? '✗' : ''}
            </div>
          );
        }))}
      </Win>
      <EqSplit x={70} y={730} size={56} end={L5} parts={[[T`5 \times 4 \div 2 =`, wf(scene, 2, 'five times')], [T`10`, wf(scene, 2, 'ten')], [W('pairs'), wf(scene, 2, 'pairs')]]} />
      <EqSplit x={1010} y={730} size={56} end={L5} parts={[[T`5 \times 3 =`, wf(scene, 3, 'five times')], [T`15`, wf(scene, 3, 'fifteen')], [W('pairs'), wf(scene, 3, 'pairs')]]} />
      {/* L5 */}
      <EqSplit x={110} y={330} size={80} end={L6} parts={[[T`10`, wf(scene, 4, 'ten')], [T`+\;15`, wf(scene, 4, 'fifteen')], [T`=25`, wf(scene, 4, 'twenty-five')], [W('bad'), wf(scene, 4, 'bad')]]} />
      <EqSplit x={110} y={470} size={80} end={L6} parts={[[T`45`, wf(scene, 4, 'forty-five')], [T`-\;25`, wf(scene, 4, 'minus')], [T`=20`, wf(scene, 4, 'is twenty', 1)]]} />
      <Chip x={900} y={480} start={wf(scene, 4, 'same answer')} end={L6} color={OK} size={56}>same answer</Chip>
      {/* L6 */}
      <Label x={960} y={290} start={L6} size={72} weight={900}>When to use it</Label>
      <Chip x={960} y={440} center start={wf(scene, 5, 'good pairs')} color={VIO} soft size={60}>good pairs: messy</Chip>
      <Chip x={960} y={580} center start={wf(scene, 5, 'bad ones')} color={OK} soft size={60}>bad pairs: easy to list</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; val: string; from: number; to: number; children: React.ReactNode }> = ({ x, y, w, h, letter, val, from, to, children }) => {
  const f = useCurrentFrame();
  const on = ease(f, from, 10) * (1 - ease(f, to - 10, 10));
  const o = from <= 0 ? 0.4 + 0.6 * (1 - ease(f, to - 10, 10)) : 0.4 + 0.6 * on;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 20, top: 8, display: 'flex', alignItems: 'center', gap: 14, background: RED, color: '#fff', borderRadius: 999, padding: '0 28px', height: 64, fontSize: 48, fontWeight: 900 }}>
        {letter}<span style={{ fontSize: 52 }}>{val}</span>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const bT = 0, aT = at(scene, 2), dT = at(scene, 3), eT = at(scene, 4);
  return (
    <>
      {/* B: only 4 and 8 */}
      <TrapCard x={40} y={125} w={900} h={402} letter="B" val="17/45" from={bT} to={aT}>
        <Label x={300} y={11} center={false} start={wf(scene, 0, 'only used')} color={RED} size={48}>only 4 and 8</Label>
        <Strike x={300} y={46} w={285} start={wf(scene, 1, 'each number')} />
        <Mini x={30} y={88} s={80} label="4" start={wf(scene, 0, 'four and')} />
        <Mini x={130} y={88} s={80} label="8" start={wf(scene, 0, 'and eight', 1)} />
        <Mini x={30} y={184} s={80} label="2" start={wf(scene, 1, 'two times')} dots={[1, wf(scene, 1, 'bring one')]} />
        <Mini x={130} y={184} s={80} label="6" start={wf(scene, 1, 'times six', 1)} dots={[1, wf(scene, 1, 'bring one')]} />
        <EqSplit x={260} y={188} size={60} parts={[[T`2 \times 6 =`, wf(scene, 1, 'two times')], [T`12`, wf(scene, 1, 'twelve'), OK]]} />
        <Chip x={30} y={299} start={wf(scene, 1, 'each number')} color={VIO} soft size={48}>one 2 each</Chip>
      </TrapCard>
      {/* A: both odd only */}
      <TrapCard x={960} y={125} w={920} h={345} letter="A" val="2/9" from={aT} to={dT}>
        <Label x={250} y={11} center={false} start={wf(scene, 2, 'both numbers')} color={RED} size={48}>only both-odd pairs</Label>
        <Strike x={250} y={46} w={450} start={wf(scene, 2, 'those fail')} />
        <EqSplit x={30} y={105} size={60} parts={[[T`2/9`, wf(scene, 2, 'two over')], [T`=10/45`, wf(scene, 2, 'forty-five')]]} />
        <Chip x={30} y={220} start={wf(scene, 2, 'those fail')} color={RED} soft size={48}>✗ they fail</Chip>
      </TrapCard>
      {/* D: the bad pairs */}
      <TrapCard x={960} y={490} w={920} h={345} letter="D" val="5/9" from={dT} to={eT}>
        <Label x={250} y={11} center={false} start={wf(scene, 3, 'bad pairs')} color={RED} size={48}>all the bad pairs</Label>
        <Strike x={250} y={46} w={375} start={wf(scene, 3, 'forget')} />
        <EqSplit x={30} y={105} size={60} parts={[[T`5/9`, wf(scene, 3, 'five over')], [T`=25/45`, wf(scene, 3, 'twenty-five')]]} />
        <Chip x={30} y={220} start={wf(scene, 3, 'subtract')} color={RED} soft size={48}>subtract!</Chip>
      </TrapCard>
      {/* E: only the odd pairs removed */}
      <TrapCard x={40} y={540} w={900} h={295} letter="E" val="7/9" from={eT} to={INF}>
        <Label x={250} y={11} center={false} start={wf(scene, 4, 'takes away')} color={RED} size={48}>only odd pairs removed</Label>
        <Strike x={250} y={46} w={535} start={wf(scene, 5, 'but')} />
        <EqSplit x={30} y={88} size={60} parts={[[T`3 \times 2 =`, wf(scene, 5, 'three times')], [T`6`, wf(scene, 5, 'is six', 1)]]} />
        <Chip x={30} y={187} start={wf(scene, 5, 'not a')} color={RED} soft size={48}>even, not a multiple of 4</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; w: number; sz: number; m1?: number; m2?: number; x?: number }> = ({ y, w, sz, m1 = INF, m2 = INF, x = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Nina picks two different whole numbers {mk(m1, 'from 1 to 8')}. What is the probability that {mk(m2, 'their product is a multiple of 4')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Strip cx={960} y={170} n={8} scale={1} />
    <VCard y={400} w={1800} sz={56} m1={wf(scene, 0, 'from one')} m2={wf(scene, 1, 'a multiple')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={180} w={1240} sz={52} />
    <Strip cx={680} y={520} n={8} scale={0.8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const odds = [0, 2, 4, 6]; // tiles 1 3 5 7
  const oddAt = [wf(scene, 1, 'one'), wf(scene, 1, 'three'), wf(scene, 1, 'five'), wf(scene, 1, 'seven')];
  const cols = [2, 6], colAt = [wf(scene, 2, 'with two', 1), wf(scene, 2, 'or six', 1)];
  const rowsO = [1, 3, 5, 7];
  const gx = (c: number) => 1130 + c * 200, gy = (r: number) => 400 + r * 95;
  const fillAt = (r: number, c: number) => wf(scene, 2, 'times two', 1) + (r * 2 + c) * 4;
  const end5 = lineEnd(scene, 4);
  return (
    <>
      <Strip cx={960} y={135} n={8} scale={0.8}
        marks={[...odds.map((t, k): Mk => [t, 'ring', oddAt[k]]), [1, 'purple', colAt[0]], [5, 'purple', colAt[1]]]} />
      <EqSplit x={110} y={290} size={72} end={L5} parts={[[T`8 \times 7 \div 2 =`, wf(scene, 0, 'eight times')], [T`28`, wf(scene, 0, 'twenty-eight')], [W('pairs'), wf(scene, 0, 'pairs')]]} />
      <EqSplit x={110} y={385} size={72} end={L5} parts={[[T`4 \times 3 \div 2 =`, wf(scene, 1, 'four times')], [T`6`, wf(scene, 1, 'six')], [W('pairs'), wf(scene, 1, 'pairs')]]} />
      <EqSplit x={110} y={480} size={72} end={L5} parts={[[T`4 \times 2 =`, wf(scene, 2, 'four times')], [T`8`, wf(scene, 2, 'eight')], [W('pairs'), wf(scene, 2, 'pairs')]]} />
      {/* L3 grid: rows = the 4 odd numbers, columns = 2 and 6 */}
      <Win from={L3} to={L4}>
        {cols.map((c, i) => <Mini key={c} x={gx(i) + 44} y={300} s={84} label={c} kind="purple" start={colAt[i]} />)}
        {rowsO.map((r, i) => <Mini key={r} x={1030} y={gy(i) + 4} s={80} label={r} start={wf(scene, 2, 'odd number') + i * 3} />)}
        {rowsO.map((_, r) => cols.map((_c, c) => {
          const fa = fillAt(r, c);
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: gx(c), top: gy(r), width: 172, height: 88, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${f >= fa ? RED : '#cfd4e2'}`, background: f >= fa ? 'rgba(239,67,67,0.12)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: RED }}>
              {f >= fa ? '✗' : ''}
            </div>
          );
        }))}
      </Win>
      {/* L4 */}
      <EqSplit x={110} y={575} size={72} end={L5} parts={[[T`6 + 8 =`, wf(scene, 3, 'six plus')], [T`14`, wf(scene, 3, 'fourteen')], [W('bad'), wf(scene, 3, 'bad')]]} />
      <Chip x={110} y={690} start={wf(scene, 3, 'fourteen', 0, 0, 1)} end={L5} color={OK} size={56}>14 good</Chip>
      <Frac x={1300} y={470} n="14" d="28" size={110} nAt={wf(scene, 3, 'fourteen', 0, 0, 1)} dAt={wf(scene, 3, 'out of')} end={L5} />
      {/* L5 */}
      <Frac x={960} y={290} n="1" d="2" size={170} color="#fff" bg={OK} nAt={wf(scene, 4, 'one')} dAt={wf(scene, 4, 'over two', 1)} />
      <Confetti x={960} y={420} start={end5} seed={9} />
      <Chime start={end5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <EqSplit x={960} y={170} center size={64} end={L2} parts={[[W('Multiple of'), wf(scene, 0, 'multiple')], [T`4`, wf(scene, 0, 'of four')], [W('needs two factors of'), wf(scene, 0, 'needs')], [T`2`, wf(scene, 0, 'of two')]]} />
      <Mini x={380} y={380} s={130} label="4" start={wf(scene, 0, 'one number')} end={L2} dots={[2, wf(scene, 0, 'brings both')]} />
      <Label x={445} y={560} start={wf(scene, 0, 'brings both')} end={L2} size={52} color={VIO}>brings both</Label>
      <Label x={960} y={410} start={wf(scene, 0, 'or each')} end={L2} size={72} weight={900} color={C.muted}>or</Label>
      <Mini x={1200} y={380} s={130} label="2" start={wf(scene, 0, 'or each')} end={L2} dots={[1, wf(scene, 0, 'brings one')]} />
      <Mini x={1380} y={380} s={130} label="6" start={wf(scene, 0, 'or each')} end={L2} dots={[1, wf(scene, 0, 'brings one')]} />
      <Label x={1335} y={560} start={wf(scene, 0, 'brings one')} end={L2} size={52} color={VIO}>one each</Label>
      <EqSplit x={960} y={330} center size={80} end={wf(scene, 2, 'until')} parts={[[W('good'), wf(scene, 1, 'good')], [T`=\text{all}`, wf(scene, 1, 'count')], [T`-\;\text{bad}`, wf(scene, 1, 'bad')]]} />
      <SignOff start={wf(scene, 2, 'until')} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-big': Big,
  'sol1-small': Small,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): two face-down tiles, a "×" and a "÷ 4" tag. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (key: string) => (
    <div key={key} style={{ width: 210, height: 210, boxSizing: 'border-box', borderRadius: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, background: NEU, color: C.ink, border: `8px solid ${AMB}`, boxShadow: '0 10px 22px rgba(245,159,10,0.45)' }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Does 4', <span key="u" style={{ color: RED }}>Go In?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <div style={{ position: 'absolute', left: 0, top: 70, display: 'flex', alignItems: 'center', gap: 24 }}>
          {tile('a')}
          <span style={{ fontSize: 120, fontWeight: 900, color: C.muted }}>×</span>
          {tile('b')}
        </div>
        <div style={{ position: 'absolute', left: 330, top: 380, transform: 'translateX(-50%) rotate(-3deg)', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>÷ 4 ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
