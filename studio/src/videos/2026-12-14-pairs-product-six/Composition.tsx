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

export const SLUG = '2026-12-14-pairs-product-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // teal-green brand colour = "brings the 3"
const OK = C.green;
const VIO = C.violet; // "brings the 2"
const AMB = C.amber;
const ORG = '#f59e0b'; // "brings the 5"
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

// ---------- the ten number tiles ----------
const TW = 120, GAP = 16, STEP = TW + GAP, SW = 10 * TW + 9 * GAP;
const tileX = (cx: number, scale: number, i: number) => cx - (SW * scale) / 2 + (i * STEP + TW / 2) * scale;
type Kind = 'none' | 'teal' | 'purple' | 'split' | 'orange' | 'splitO' | 'grey' | 'fade' | 'green' | 'glow' | 'greyhalf' | 'splithalf';
type Mk = [number | 'all', Kind, number];
const kindStyle = (k: Kind): React.CSSProperties => {
  switch (k) {
    case 'teal': return { background: GRN, color: '#fff', border: `6px solid ${GRN}` };
    case 'purple': return { background: VIO, color: '#fff', border: `6px solid ${VIO}` };
    case 'orange': return { background: ORG, color: '#fff', border: `6px solid ${ORG}` };
    case 'splitO': return { background: `linear-gradient(135deg, ${VIO} 50%, ${ORG} 50%)`, color: '#fff', border: `6px solid ${VIO}` };
    case 'splithalf': case 'split': return { background: `linear-gradient(135deg, ${VIO} 50%, ${GRN} 50%)`, color: '#fff', border: `6px solid ${VIO}` };
    case 'grey': return { background: '#d5d9e4', color: '#9aa1b2', border: '6px solid #c3c8d6' };
    case 'green': return { background: OK, color: '#fff', border: `6px solid ${OK}` };
    case 'glow': return { background: NEU, color: C.ink, border: `6px solid ${AMB}`, boxShadow: `0 0 26px ${AMB}` };
    default: return { background: NEU, color: C.ink, border: '6px solid #cfd4e2' };
  }
};
const Strip: React.FC<{ cx: number; y: number; scale?: number; start?: number; end?: number; marks?: Mk[]; lifts?: [number, number, number?][] }> = ({
  cx, y, scale = 1, start = 0, end = INF, marks = [], lifts = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - (SW * scale) / 2, top: y, width: SW, height: TW, display: 'flex', gap: GAP, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 10 }, (_, i) => {
        let k: Kind = 'none';
        for (const [t, kind, from] of marks) if ((t === 'all' || t === i) && f >= from) k = kind;
        const lf = lifts.find(([t, from, to]) => t === i && f >= from && f < (to ?? INF));
        const lift = lf ? ease(f, lf[1], 8) * (1 - (lf[2] !== undefined ? ease(f, lf[2] - 8, 8) : 0)) : 0;
        const st = kindStyle(k);
        return (
          <div key={i} style={{ width: TW, height: TW, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, ...st,
            opacity: k === 'fade' ? 0.22 : k === 'greyhalf' || k === 'splithalf' ? 0.5 : 1,
            transform: `translateY(${-34 * lift}px)`, ...(lift > 0.05 ? { borderColor: AMB, boxShadow: '0 8px 20px rgba(245,159,10,0.4)' } : {}) }}>
            {i + 1}
          </div>
        );
      })}
    </div>
  );
};

/** A small number tile (label already in px size). */
const Mini: React.FC<{ x: number; y: number; s?: number; label: React.ReactNode; kind?: Kind; start: number; end?: number }> = ({ x, y, s = 80, label, kind = 'none', start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, ...kindStyle(kind),
      transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {label}
    </div>
  );
};

/** One tile joined to each other tile in turn: [fixed] x [n], with a counter. Tiles seq[k] shown from from + k*step. */
const Sweep: React.FC<{ x: number; y: number; fixed: number; fixedKind: Kind; seq: number[]; from: number; step: number; end?: number }> = ({ x, y, fixed, fixedKind, seq, from, step, end = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= end) return null;
  const k = Math.min(seq.length - 1, Math.floor((f - from) / step));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, opacity: ease(f, from, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ width: 120, height: 120, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, ...kindStyle(fixedKind) }}>{fixed}</div>
      <span style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>×</span>
      <div key={k} style={{ width: 120, height: 120, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, ...kindStyle('none'), transform: `scale(${0.9 + 0.1 * pop(f, from + k * step)})` }}>{seq[k]}</div>
      <div style={{ position: 'absolute', left: 0, top: 136, display: 'flex', alignItems: 'baseline', gap: 20, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>count:</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: OK, minWidth: 60 }}>{k + 1}</span>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>pairs</span>
      </div>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Two different whole numbers')} are chosen at random {mk(m2, 'from 1 to 10')}. What is the probability that {mk(m3, 'their product is a multiple of 6')}?
    </div>
  );
};
const VALS = [T`\dfrac{1}{5}`, T`\dfrac{1}{3}`, T`\dfrac{17}{45}`, T`\dfrac{2}{5}`, T`\dfrac{1}{2}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', transform: `scale(${(1 + 0.08 * p) * gp})` }}>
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
  const t0 = wf(scene, 0, 'pairs');
  const tg = [0, 1, 2, 3, 4, 6, 7, 8, 9];
  const x6 = tileX(960, 1, 5);
  const yb = 380 + TW;
  return (
    <>
      <Strip cx={960} y={380} marks={[[5, 'glow', 0]]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {tg.map((t, k) => {
          const xt = tileX(960, 1, t);
          const mid = (x6 + xt) / 2;
          const cy = yb + 40 + Math.abs(xt - x6) * 0.22;
          return <path key={t} d={`M ${x6} ${yb} Q ${mid} ${cy} ${xt} ${yb}`} pathLength={1} fill="none" stroke={VIO} strokeWidth={5} strokeLinecap="round" opacity={0.75} strokeDasharray={1} strokeDashoffset={1 - ease(f, t0 + k * 4, 10)} />;
        })}
      </svg>
      <Chip x={100} y={170} start={wf(scene, 0, 'zane')} color={VIO} size={56}>Zane</Chip>
      <div style={{ position: 'absolute', left: 380, top: 140, border: `5px solid ${RED}`, background: '#fff', borderRadius: 32, padding: '4px 36px', opacity: ease(f, wf(scene, 0, 'one over'), 8), transform: `scale(${pop(f, wf(scene, 0, 'one over'))})`, transformOrigin: '0 50%' }}>
        <Tex tex={T`\dfrac{1}{5}\,?`} size={80} />
      </div>
      <Chip x={960} y={680} center start={wf(scene, 0, 'agree')} color={GRN} size={64}>Agree?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 22], [1, 0.7], clamp);
  const y = interpolate(f, [0, 22], [380, 130], clamp);
  return (
    <>
      <Strip cx={960} y={y} scale={s} />
      <QCard w={1800} sz={48} y={250} m1={wf(scene, 1, 'two different')} m2={wf(scene, 1, 'from one')} m3={wf(scene, 2, 'their product')} />
      <ChoiceRow x={60} y={500} size={52} pulses={[wf(scene, 3, 'choice a'), wf(scene, 3, 'choice b'), wf(scene, 3, 'choice c'), wf(scene, 4, 'choice d'), wf(scene, 4, 'choice e')]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Label x={110} y={150} center={false} start={0} size={56} color={C.muted}>What we know</Label>
    {/* L1 */}
    <EqSplit x={110} y={235} size={80} parts={[[T`6`, wf(scene, 0, 'of six', 1)], [T`=\;2`, wf(scene, 0, 'of two', 1)], [T`\times\;3`, wf(scene, 0, 'of three', 1)]]} />
    <Chip x={720} y={250} start={wf(scene, 0, 'inside')} color={GRN} soft size={52}>needs a 2 AND a 3</Chip>
    {/* L2 */}
    <Mini x={110} y={440} s={110} label="?" start={wf(scene, 1, 'same number')} />
    <Mini x={250} y={440} s={110} label="?" start={wf(scene, 1, 'same number', 1)} />
    <Chip x={420} y={450} start={wf(scene, 1, 'twice')} color={RED} soft size={52}>✗ same number twice</Chip>
    {/* L3 */}
    <EqSplit x={110} y={650} size={72} parts={[[T`\{3,4\}`, wf(scene, 2, 'three and four')], [T`=`, wf(scene, 2, 'is the same')], [T`\{4,3\}`, wf(scene, 2, 'four and three')]]} />
    <Chip x={720} y={652} start={wf(scene, 2, 'same pair')} color={OK} soft size={52}>same pair</Chip>
  </>
);

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={500} size={48} />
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
      <EqSplit x={300} y={410} size={64} parts={[[T`\{3,4\}`, wf(scene, 1, 'once')], [T`(4,3)`, wf(scene, 1, 'in each order')]]} />
      <Chip x={900} y={415} start={wf(scene, 1, 'in each order', 2)} color={RED} soft size={52}>counted twice</Chip>
      <EqSplit x={300} y={560} size={72} parts={[[T`90 \div 2 =`, wf(scene, 1, 'ninety over')], [T`45`, wf(scene, 1, 'forty-five')]]} />
      <Park start={wf(scene, 1, 'forty-five', 0, 6)} />
    </>
  );
};

const Six: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const seq = [1, 2, 3, 4, 5, 7, 8, 9, 10];
  const from = wf(scene, 1, 'nine');
  const step = 5;
  return (
    <>
      <Strip cx={900} y={135} scale={0.8}
        lifts={[[5, wf(scene, 0, 'a six', 1)]]}
        marks={seq.map((n, k): Mk => [n - 1, 'green', from + k * step + 3])} />
      <Park start={0} />
      <Label x={960} y={255} start={wf(scene, 0, 'case one')} end={L2} size={64} weight={900} color={GRN}>Case 1: the pair has a 6</Label>
      <EqSplit x={960} y={350} center size={80} parts={[[T`6`, wf(scene, 0, 'six times')], [T`\times\;\text{any number}`, wf(scene, 0, 'six times', 1)]]} end={L2} />
      <Chip x={960} y={500} center start={wf(scene, 0, 'multiple of')} end={L2} color={OK} soft size={56}>always a multiple of 6</Chip>
      <Sweep x={470} y={330} fixed={6} fixedKind="glow" seq={seq} from={from} step={step} />
      <Chip x={960} y={600} center start={wf(scene, 1, 'good pairs')} color={OK} size={64}>9 good pairs</Chip>
    </>
  );
};

const NoSix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L5 = at(scene, 4);
  const cols = [2, 4, 8, 10];
  const rows = [3, 9];
  const gx = (c: number) => 790 + c * 180, gy = (r: number) => 500 + r * 100;
  const colAt = [wf(scene, 2, 'two', 0, 0, 1), wf(scene, 2, 'four'), wf(scene, 2, 'eight'), wf(scene, 2, 'or ten', 1)];
  const rowAt = [wf(scene, 1, "that's three", 1), wf(scene, 1, 'or nine', 1)];
  const gridAt = colAt[3] + 4;
  const fill = (r: number, c: number) => wf(scene, 3, 'four choices', 0, -8) + (r * 4 + c) * 9;
  return (
    <>
      <Strip cx={900} y={135} scale={0.8}
        marks={[
          [5, 'greyhalf', wf(scene, 0, 'no six', 1)],
          [5, 'splithalf', wf(scene, 0, 'has both')],
          [1, 'purple', wf(scene, 0, 'a two', 1)], [3, 'purple', wf(scene, 0, 'a two', 1)], [7, 'purple', wf(scene, 0, 'a two', 1)], [9, 'purple', wf(scene, 0, 'a two', 1)],
          [2, 'teal', wf(scene, 0, 'a three', 1)], [8, 'teal', wf(scene, 0, 'a three', 1)],
        ]}
        lifts={[[2, wf(scene, 4, 'three and'), L5 + 400], [8, wf(scene, 4, 'nine together', 0, 0), L5 + 400]]} />
      <Park start={0} />
      <Label x={900} y={245} start={wf(scene, 0, 'no six', 1)} size={60} weight={900}>Case 2: no 6</Label>
      {/* L1 legend */}
      <Chip x={420} y={325} start={wf(scene, 0, 'a two', 1)} end={L2} color={VIO} size={48}>brings a 2</Chip>
      <Chip x={720} y={325} start={wf(scene, 0, 'a three', 1)} end={L2} color={GRN} size={48}>brings a 3</Chip>
      <Chip x={1040} y={325} start={wf(scene, 0, 'inside')} end={L2} color={VIO} soft size={48}>only 6 has both</Chip>
      {/* L2: rows (bring the 3) */}
      <Label x={330} y={490} start={wf(scene, 1, 'bring the three', 2)} size={52} color={GRN}>brings the 3</Label>
      {rows.map((r, i) => <Mini key={r} x={650} y={gy(i) - 0} s={90} label={r} kind="teal" start={rowAt[i]} />)}
      {/* L3: columns (bring the 2) */}
      <Label x={1150} y={315} start={wf(scene, 2, 'brings the two', 2)} size={52} color={VIO}>brings the 2</Label>
      {cols.map((c, i) => <Mini key={c} x={gx(i) + 40} y={395} s={90} label={c} kind="purple" start={colAt[i]} />)}
      {rows.map((_, r) => cols.map((_c, c) => {
        const fa = fill(r, c);
        return (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: gx(c), top: gy(r), width: 170, height: 90, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${f >= fa ? OK : '#cfd4e2'}`, background: f >= fa ? 'rgba(33,196,93,0.14)' : '#fff', opacity: ease(f, gridAt, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: OK }}>
            {f >= fa ? '✓' : ''}
          </div>
        );
      }))}
      {/* L4 */}
      <EqSplit x={1545} y={510} size={60} parts={[[T`2`, wf(scene, 3, 'two')], [T`\times\;4`, wf(scene, 3, 'four')], [T`=\;8`, wf(scene, 3, 'eight')]]} end={L5} />
      {/* L5 */}
      <EqSplit x={790} y={715} size={60} parts={[[T`3 \times 9`, wf(scene, 4, 'three times')], [T`=\;27`, wf(scene, 4, 'twenty-seven')]]} />
      <Chip x={1250} y={722} start={wf(scene, 4, 'odd')} color={RED} soft size={52}>odd ✗</Chip>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end2 = lineEnd(scene, 1);
  return (
    <>
      <Park start={0} />
      <EqSplit x={120} y={240} size={80} parts={[[T`9`, wf(scene, 0, 'nine')], [T`+\;8`, wf(scene, 0, 'plus eight', 1)], [T`=\;17`, wf(scene, 0, 'seventeen')]]} />
      <Frac x={330} y={420} n="17" d="45" size={96} nAt={wf(scene, 0, 'seventeen', 0, 10)} dAt={wf(scene, 0, 'forty-five')} fly={[1340, -390]} end={L2} />
      <Frac x={1180} y={210} n="17" d="45" size={150} color="#fff" bg={OK} nAt={at(scene, 1)} dAt={at(scene, 1) + 4} />
      <ChoiceRow x={60} y={700} size={52} greenAt={wf(scene, 1, 'forty-five')} />
      <Confetti x={1180} y={330} start={end2} seed={5} />
      <Chime start={end2} />
    </>
  );
};

// ---------- solution 2 ----------
const TOK_LEFT: Record<number, [number, number]> = { 1: [430, 400], 2: [530, 400], 4: [630, 400], 5: [730, 400], 7: [430, 505], 8: [530, 505], 10: [630, 505] };
const TOK_LENS: Record<number, [number, number]> = { 1: [960, 400], 5: [960, 470], 7: [960, 540] };
const Tok: React.FC<{ label: number; x0: number; y0: number; x1?: number; y1?: number; drop: number; move?: number; kind?: Kind }> = ({ label, x0, y0, x1 = x0, y1 = y0, drop, move = INF, kind = 'none' }) => {
  const f = useCurrentFrame();
  if (f < drop) return null;
  const m = ease(f, move, 18);
  const x = x0 + (x1 - x0) * m, y = y0 + (y1 - y0) * m;
  const d = ease(f, drop, 12);
  return (
    <div style={{ position: 'absolute', left: x - 38, top: y - 38 - (1 - d) * 90, width: 76, height: 76, boxSizing: 'border-box', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: d, ...kindStyle(kind), boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }}>{label}</div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L9 = at(scene, 8);
  const L7 = at(scene, 6), L8 = at(scene, 7);
  const lcAt = wf(scene, 1, 'of three', 1), rcAt = wf(scene, 1, 'of two', 1);
  const r3 = (p: string, i = 2, sk = 0) => wf(scene, i, p, sk);
  const dropK = (k: number) => r3('that leaves') - 8 + Math.round(k * 2.5);
  const left = [1, 2, 4, 5, 7, 8, 10];
  return (
    <>
      <Strip cx={960} y={125} scale={0.8}
        marks={[
          [2, 'fade', wf(scene, 2, 'no three', 1)], [5, 'fade', wf(scene, 2, 'six')], [8, 'fade', wf(scene, 2, 'or nine', 1)],
          [2, 'none', wf(scene, 4, 'three', 0, 0, 0)], [8, 'none', wf(scene, 4, 'nine', 0, 0, 0)],
          [1, 'fade', wf(scene, 4, 'are odd', 1)], [3, 'fade', wf(scene, 4, 'are odd', 1)], [7, 'fade', wf(scene, 4, 'are odd', 1)], [9, 'fade', wf(scene, 4, 'are odd', 1)],
        ]} />
      <Label x={960} y={250} start={wf(scene, 0, 'count')} end={at(scene, 1)} size={64} weight={900} color={RED}>Count the FAIL pairs, then subtract</Label>
      {/* piles */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, L9 - 8, 8) }}>
        <defs><clipPath id="lc"><ellipse cx={700} cy={470} rx={360} ry={160} /></clipPath></defs>
        <ellipse cx={700} cy={470} rx={360} ry={160} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={6} opacity={ease(f, lcAt, 12)} />
        <ellipse cx={1220} cy={470} rx={360} ry={160} fill="rgba(12,194,129,0.10)" stroke={GRN} strokeWidth={6} opacity={ease(f, rcAt, 12)} />
        <ellipse cx={1220} cy={470} rx={360} ry={160} clipPath="url(#lc)" fill="rgba(245,159,10,0.35)" opacity={ease(f, wf(scene, 5, 'both'), 14)} />
      </svg>
      <Win to={L9}>
        <Label x={600} y={250} start={lcAt} size={52} color={VIO}>no factor 3</Label>
        <Label x={1320} y={250} start={rcAt} size={52} color={GRN}>no factor 2</Label>
        {left.map((n, k) => {
          const lens = TOK_LENS[n];
          const [x0, y0] = TOK_LEFT[n];
          const mv = n === 1 ? wf(scene, 4, 'one') : n === 5 ? wf(scene, 4, 'five') : n === 7 ? wf(scene, 4, 'seven') : INF;
          return <Tok key={n} label={n} x0={x0} y0={y0} x1={lens ? lens[0] : x0} y1={lens ? lens[1] : y0} drop={dropK(k)} move={mv} />;
        })}
        <Tok label={3} x0={1190} y0={430} drop={wf(scene, 4, 'three')} />
        <Tok label={9} x0={1330} y0={430} drop={wf(scene, 4, 'nine')} />
      </Win>
      {/* L4 L5 equations */}
      <EqSplit x={230} y={650} size={56} end={L9} parts={[[T`(7 \times`, wf(scene, 3, 'seven')], [T`6)`, wf(scene, 3, 'six')], [T`\div 2 =`, wf(scene, 3, 'over', 1)], [T`21`, wf(scene, 3, 'twenty-one')], [W('pairs'), wf(scene, 3, 'pairs')]]} />
      <EqSplit x={1010} y={650} size={56} end={L9} parts={[[T`(5 \times`, wf(scene, 4, 'five', 0, 0, 1)], [T`4)`, wf(scene, 4, 'four', 0, 0, 0)], [T`\div 2 =`, wf(scene, 4, 'over')], [T`10`, wf(scene, 4, 'ten')], [W('pairs'), wf(scene, 4, 'pairs')]]} />
      {/* L6 */}
      <EqSplit x={960} y={745} center size={64} end={L7} parts={[[T`\{1,5\}`, wf(scene, 5, 'five')], [T`\{1,7\}`, wf(scene, 5, 'seven')], [T`\{5,7\}`, wf(scene, 5, 'odd')], [T`=\;3`, wf(scene, 5, "that's three", 1)], [W('pairs'), wf(scene, 5, "that's three", 2)]]} />
      {/* L7 L8 */}
      <EqSplit x={960} y={740} center size={64} end={L9} parts={[[T`21`, wf(scene, 6, 'twenty-one')], [T`+\;10`, wf(scene, 6, 'ten')], [T`-\;3`, wf(scene, 6, 'the three', 1)], [T`=\;28`, wf(scene, 6, 'twenty-eight')], [W('bad'), wf(scene, 6, 'bad')]]} />
      <EqSplit x={800} y={810} center size={64} end={L9} parts={[[T`45`, wf(scene, 7, 'forty-five')], [T`-\;28`, wf(scene, 7, 'twenty-eight')], [T`=\;17`, wf(scene, 7, 'seventeen')], [W('good'), wf(scene, 7, 'good')]]} />
      <Chip x={1130} y={812} start={wf(scene, 7, 'same answer')} end={L9} color={OK} size={52}>same answer</Chip>
      {/* L9 */}
      <Label x={960} y={290} start={wf(scene, 8, 'when')} size={72} weight={900}>When to use it</Label>
      <Chip x={960} y={440} center start={wf(scene, 8, 'good pairs')} color={VIO} soft size={60}>good pairs: messy</Chip>
      <Chip x={960} y={580} center start={wf(scene, 8, 'bad ones')} color={OK} soft size={60}>bad pairs: easy to list</Chip>
    </>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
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
  const f = useCurrentFrame();
  const a0 = 0, b0 = at(scene, 2), d0 = at(scene, 4), e0 = at(scene, 7);
  // card B grid
  const colsB = [2, 4, 6, 8, 10], rowsB = [3, 6, 9];
  const bx = (c: number) => 58 + c * 72, by = (r: number) => 150 + r * 66;
  const dx = (i: number) => 50 + i * 80 + 36;
  const six = 5;
  const arcs = [0, 1, 2, 3, 4, 6, 7, 8, 9];
  const loopAt = wf(scene, 5, 'itself');
  return (
    <>
      {/* A */}
      <TrapCard x={40} y={120} w={900} h={280} letter="A" val="1/5" from={a0} to={b0}>
        <EqSplit x={30} y={86} size={60} parts={[[T`9/45`, wf(scene, 0, 'nine')], [T`=\;1/5`, wf(scene, 0, 'forty-five', 0, 10)]]} />
        <Label x={420} y={112} center={false} start={wf(scene, 0, 'with a six', 2)} color={RED} size={48}>only pairs with a 6</Label>
        <Strike x={420} y={142} w={440} start={wf(scene, 1, 'a multiple')} />
        <Mini x={30} y={192} s={72} label="3" start={wf(scene, 1, 'three')} />
        <Mini x={116} y={192} s={72} label="8" start={wf(scene, 1, 'eight')} />
        <EqSplit x={216} y={196} size={56} parts={[[T`3 \times 8 =`, wf(scene, 1, 'times')], [T`24`, wf(scene, 1, 'twenty-four'), OK]]} />
        <Chip x={640} y={194} start={wf(scene, 1, 'no six', 1)} color={RED} soft size={48}>no 6!</Chip>
      </TrapCard>
      {/* B */}
      <TrapCard x={960} y={120} w={920} h={440} letter="B" val="1/3" from={b0} to={d0}>
        {colsB.map((c, i) => <Label key={c} x={bx(i) + 36} y={84} start={wf(scene, 2, 'an even')} size={48} color={VIO}>{c}</Label>)}
        {rowsB.map((r, i) => <Label key={r} x={34} y={by(i) + 4} start={wf(scene, 2, 'multiple of three', 2)} size={48} color={GRN}>{r}</Label>)}
        {rowsB.map((r, ri) => colsB.map((c, ci) => {
          const filled = f >= wf(scene, 2, 'three times five');
          const is66 = r === 6 && c === 6;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: bx(ci), top: by(ri), width: 72, height: 66, boxSizing: 'border-box', border: `3px solid ${is66 && f >= wf(scene, 3, 'itself') ? RED : '#cfd4e2'}`, background: filled ? 'rgba(123,97,255,0.14)' : '#fff', opacity: ease(f, wf(scene, 2, 'matched'), 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: RED }}>
              {is66 && f >= wf(scene, 3, 'itself') ? '✗' : ''}
            </div>
          );
        }))}
        <EqSplit x={440} y={96} size={56} end={wf(scene, 3, 'fifteen')} parts={[[T`3 \times 5 =`, wf(scene, 2, 'three times five')], [T`15`, wf(scene, 2, 'three times five', 2)]]} />
        <EqSplit x={440} y={96} size={56} gap={4} parts={[[T`15`, wf(scene, 3, 'fifteen')], [T`-\;1`, wf(scene, 3, 'minus')], [T`+\;3`, wf(scene, 3, 'plus')], [T`=\;17`, wf(scene, 3, 'seventeen')]]} />
        <EqSplit x={440} y={176} size={56} parts={[[T`15/45=1/3`, wf(scene, 2, 'fifteen')]]} />
        <Chip x={440} y={262} start={wf(scene, 3, 'itself')} color={RED} soft size={48}>same number</Chip>
        <EqSplit x={20} y={356} size={52} parts={[[T`\{6,1\}`, wf(scene, 3, 'one')], [T`\{6,5\}`, wf(scene, 3, 'five')], [T`\{6,7\}`, wf(scene, 3, 'seven')]]} color={OK} />
        <Label x={720} y={366} center={false} start={wf(scene, 3, 'works too')} color={OK} size={48}>missed</Label>
      </TrapCard>
      {/* D */}
      <TrapCard x={40} y={425} w={900} h={400} letter="D" val="2/5" from={d0} to={e0}>
        <EqSplit x={30} y={84} size={60} parts={[[T`18/45=2/5`, wf(scene, 4, 'eighteen')]]} />
        <EqSplit x={480} y={104} size={56} parts={[[T`10`, wf(scene, 5, 'ten')], [T`+\;8`, wf(scene, 5, 'eight')], [T`=\;18`, wf(scene, 5, 'eight', 0, 10)]]} />
        {Array.from({ length: 10 }, (_, i) => <Mini key={i} x={dx(i) - 36} y={205} s={72} label={i + 1} kind={i === six ? 'glow' : 'none'} start={wf(scene, 5, 'six')} />)}
        <svg width={900} height={400} style={{ position: 'absolute', left: -6, top: -6 }}>
          {arcs.map((t, k) => {
            const x0 = dx(six), x1 = dx(t), yb = 205 + 72 + 6;
            return <path key={t} d={`M ${x0 + 6} ${yb} Q ${(x0 + x1) / 2 + 6} ${yb + 30 + Math.abs(x1 - x0) * 0.16} ${x1 + 6} ${yb}`} pathLength={1} fill="none" stroke={VIO} strokeWidth={5} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, wf(scene, 5, 'all ten') + k * 3, 10)} />;
          })}
          <path d={`M ${dx(six) - 14} 283 C ${dx(six) - 70} 350, ${dx(six) + 82} 350, ${dx(six) + 26} 283`} pathLength={1} fill="none" stroke={f >= wf(scene, 6, 'different') ? RED : C.muted} strokeWidth={6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, loopAt, 12)} />
        </svg>
        <Label x={dx(six) + 20} y={312} start={wf(scene, 6, 'different')} color={RED} size={48}>✗</Label>
        <Chip x={30} y={318} start={wf(scene, 5, 'plus')} color={C.muted} soft size={48}>+ 8 (case 2)</Chip>
        <Chip x={620} y={318} start={wf(scene, 6, 'nine', 0, 0)} color={OK} size={48}>9 pairs</Chip>
      </TrapCard>
      {/* E */}
      <TrapCard x={960} y={585} w={920} h={250} letter="E" val="1/2" from={e0} to={INF}>
        <EqSplit x={30} y={78} size={56} parts={[[T`1/2 \text{ of } 45`, wf(scene, 7, 'would need')]]} />
        <EqSplit x={440} y={86} size={56} parts={[[T`45 \div 2 =`, wf(scene, 7, 'twenty-two')], [<span key="h" style={{ fontSize: 64, fontWeight: 900 }}>22½</span>, wf(scene, 7, 'a half', 1)]]} />
        <Chip x={30} y={170} start={wf(scene, 7, 'half a pair')} color={RED} soft size={48}>half a pair?</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; w: number; sz: number; m1?: number; m2?: number; x?: number }> = ({ y, w, sz, m1 = INF, m2 = INF, x = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two different whole numbers {mk(m1, 'from 1 to 10')}. Probability their product is {mk(m2, 'a multiple of 10')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Strip cx={960} y={170} scale={1} />
    <VCard y={400} w={1800} sz={56} m1={wf(scene, 0, 'from one')} m2={wf(scene, 1, 'a multiple')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={180} w={1240} sz={52} />
    <Strip cx={680} y={520} scale={0.8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const seq = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const from = wf(scene, 0, 'nine other');
  const step = 5;
  const cols = [2, 4, 6, 8];
  const colAt = [wf(scene, 1, 'and two', 1), wf(scene, 1, 'four'), wf(scene, 1, 'six'), wf(scene, 1, 'eight')];
  const gx = (c: number) => 800 + c * 170;
  const end5 = lineEnd(scene, 4);
  return (
    <>
      <Strip cx={960} y={135} scale={0.8}
        lifts={[[9, wf(scene, 0, 'a ten', 1), L2], [4, wf(scene, 2, 'five'), L4], [2, wf(scene, 2, 'three', 0, 0), L4]]}
        marks={[
          ...seq.map((n, k): Mk => [n - 1, 'green', from + k * step + 3]),
          [all(), 'none', L2 - 14] as Mk,
          [4, 'orange', wf(scene, 1, 'five')],
          [1, 'purple', colAt[0]], [3, 'purple', colAt[1]], [5, 'purple', colAt[2]], [7, 'purple', colAt[3]],
          [9, 'fade', wf(scene, 1, 'no ten', 1)],
        ]} />
      {/* L1 */}
      <Label x={960} y={250} start={wf(scene, 0, 'case one')} end={L2} size={64} weight={900} color={GRN}>Case 1: the pair has a 10</Label>
      <Sweep x={470} y={340} fixed={10} fixedKind="splitO" seq={seq} from={from} step={step} end={L2} />
      <Chip x={960} y={620} center start={wf(scene, 0, 'nine pairs', 1)} end={L2} color={OK} size={64}>9 pairs</Chip>
      {/* L2 */}
      <Label x={960} y={250} start={wf(scene, 1, 'no ten', 1)} end={L4} size={64} weight={900}>Case 2: no 10</Label>
      <Mini x={620} y={500} s={96} label="5" kind="orange" start={wf(scene, 1, 'five')} end={L4} />
      {cols.map((c, i) => <Mini key={c} x={gx(i) + 36} y={380} s={96} label={c} kind="purple" start={colAt[i]} end={L4} />)}
      {cols.map((_c, i) => (
        <div key={i} style={{ position: 'absolute', left: gx(i), top: 500, width: 168, height: 96, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${f >= wf(scene, 1, "that's") + i * 3 ? OK : '#cfd4e2'}`, background: f >= wf(scene, 1, "that's") + i * 3 ? 'rgba(33,196,93,0.14)' : '#fff', opacity: (ease(f, colAt[3], 8)) * (1 - ease(f, L4 - 7, 7)), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: OK }}>
          {f >= wf(scene, 1, "that's") + i * 3 ? '✓' : ''}
        </div>
      ))}
      <Chip x={1500} y={512} start={wf(scene, 1, 'four pairs', 1)} end={L4} color={OK} size={52}>4 pairs</Chip>
      {/* L3 */}
      <EqSplit x={780} y={660} size={64} end={L4} parts={[[T`5 \times 3 =`, wf(scene, 2, 'five times')], [T`15`, wf(scene, 2, 'fifteen')]]} />
      <Chip x={1330} y={662} start={wf(scene, 2, 'is odd', 1)} end={L4} color={RED} soft size={52}>odd ✗</Chip>
      {/* L4 */}
      <EqSplit x={160} y={300} size={80} parts={[[T`9`, wf(scene, 3, 'nine')], [T`+\;4`, wf(scene, 3, 'four')], [T`=\;13`, wf(scene, 3, 'thirteen')]]} end={L5} />
      <Frac x={400} y={470} n="13" d="45" size={96} nAt={wf(scene, 3, 'thirteen', 0, 10)} dAt={wf(scene, 3, 'forty-five')} end={L5} />
      {/* L5 */}
      <Frac x={960} y={250} n="13" d="45" size={170} color="#fff" bg={OK} nAt={at(scene, 4)} dAt={at(scene, 4) + 4} />
      <Confetti x={960} y={380} start={end5} seed={9} />
      <Chime start={end5} />
    </>
  );
};
const all = (): 'all' => 'all';

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <EqSplit x={960} y={200} center size={72} end={L2} parts={[[W('Multiple of'), wf(scene, 0, 'multiple')], [T`6`, wf(scene, 0, 'of six', 1)], [W('needs'), wf(scene, 0, 'needs')], [T`2`, wf(scene, 0, 'a two', 1), VIO], [W('AND'), wf(scene, 0, 'and')], [T`3`, wf(scene, 0, 'a three', 1), GRN]]} />
      <Chip x={960} y={420} center start={wf(scene, 0, 'sort')} end={L2} color={VIO} soft size={60}>sort pairs by who brings each</Chip>
      <Label x={960} y={220} start={wf(scene, 1, 'count')} end={L3} size={72} weight={900}>Count each pair once</Label>
      <Chip x={960} y={380} center start={wf(scene, 1, 'no repeats')} end={L3} color={RED} soft size={60}>no repeats</Chip>
      <Chip x={960} y={520} center start={wf(scene, 1, 'no number')} end={L3} color={RED} soft size={60}>no self-pairs</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-six': Six,
  'sol1-nosix': NoSix,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): two lifted tiles joined by a "×" bridge. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (n: number, lift: boolean) => (
    <div key={n} style={{ width: 118, height: 118, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, background: NEU, color: C.ink,
      border: `6px solid ${lift ? AMB : '#cfd4e2'}`, transform: lift ? 'translateY(-16px)' : 'none', boxShadow: lift ? '0 10px 22px rgba(245,159,10,0.45)' : 'none' }}>{n}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Zane Says', <span key="u" style={{ color: RED }}>1/5?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <div style={{ position: 'absolute', left: 10, top: 120, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 10 }}>{[1, 2, 3, 4, 5].map((n) => tile(n, n === 3))}</div>
          <div style={{ display: 'flex', gap: 10 }}>{[6, 7, 8, 9, 10].map((n) => tile(n, n === 8))}</div>
        </div>
        <div style={{ position: 'absolute', left: 296, top: 168, width: 74, height: 74, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>×</div>
        <div style={{ position: 'absolute', left: 330, top: 420, transform: 'translateX(-50%) rotate(-3deg)', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>6 | ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
