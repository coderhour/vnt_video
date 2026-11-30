import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-tilted-dot-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const GREY_F = '#dfe2ea';
const GREY_S = '#9aa3b5';
const MUTE = '#5b6272';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** End of line i (frame). */
const lend = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- geometry ----------
type Pt = [number, number];
type M = (c: number, r: number) => Pt;
type CR = [number, number];
const BIG: M = (c, r) => [690 + 180 * c, 800 - 180 * r];
const SOL: M = (c, r) => [260 + 200 * c, 820 - 200 * r];
const VAR: M = (c, r) => [300 + 150 * c, 820 - 150 * r];
const pstr = (m: M, l: CR[]) => l.map(([c, r]) => m(c, r).join(',')).join(' ');
const cen = (m: M, l: CR[]): Pt => {
  const ps = l.map(([c, r]) => m(c, r));
  return [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
};
const vis = (f: number, a: number, b = INF) => ease(f, a, 9) * (1 - ease(f, b - 9, 9));
const BOX3: CR[] = [[0, 0], [3, 0], [3, 3], [0, 3]];
const EX: CR[] = [[0, 1], [2, 2], [1, 3]];

// ---------- html building blocks ----------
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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; dim?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: (1 - ease(f, end - 7, 7)) * dim }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- svg building blocks (inside <Stage>) ----------
const Dots: React.FC<{ n: number; m: M; r?: number }> = ({ n, m, r = 12 }) => (
  <g fill="#333333" opacity={0.7}>
    {Array.from({ length: n * n }, (_, i) => {
      const [x, y] = m(i % n, Math.floor(i / n));
      return <circle key={i} cx={x} cy={y} r={r} />;
    })}
  </g>
);

const Poly: React.FC<{ m: M; l: CR[]; a?: number; b?: number; fill?: string; fo?: number; stroke?: string; w?: number; dash?: string; o?: number }> = ({
  m, l, a = -30, b = INF, fill = 'none', fo = 0.25, stroke = 'none', w = 8, dash, o = 1,
}) => {
  const f = useCurrentFrame();
  const v = vis(f, a, b) * o;
  if (v <= 0.002) return null;
  return <polygon points={pstr(m, l)} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={v} />;
};

const Seg: React.FC<{ p: Pt; q: Pt; a?: number; b?: number; color: string; w?: number; dash?: string; o?: number }> = ({ p, q, a = -30, b = INF, color, w = 10, dash, o = 1 }) => {
  const f = useCurrentFrame();
  const v = vis(f, a, b) * o;
  if (v <= 0.002) return null;
  return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={v} />;
};

const Tx: React.FC<{ p: Pt; a: number; b?: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; halo?: boolean; children: React.ReactNode }> = ({
  p, a, b = INF, size = 52, fill = C.ink, anchor = 'middle', halo = true, children,
}) => {
  const f = useCurrentFrame();
  const v = vis(f, a, b);
  if (v <= 0.002) return null;
  return (
    <text x={p[0]} y={p[1]} fontFamily={NUNITO} fontSize={size} fontWeight={900} fill={fill} textAnchor={anchor} dominantBaseline="central" opacity={v}
      stroke={halo ? '#fff' : 'none'} strokeWidth={halo ? 9 : 0} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
};

const Pin: React.FC<{ p: Pt; a: number; b?: number; color?: string; r?: number; glow?: boolean }> = ({ p, a, b = INF, color = GRN, r = 19, glow = false }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const s = Math.min(1.15, pop(f, a));
  return (
    <g opacity={1 - ease(f, b - 8, 8)}>
      {glow && <circle cx={p[0]} cy={p[1]} r={r + 16 + 5 * Math.sin(f / 5)} fill={color} opacity={0.22} />}
      <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={4} />
    </g>
  );
};

const Pulse: React.FC<{ p: Pt; t: number; color?: string }> = ({ p, t, color = GRN }) => {
  const f = useCurrentFrame();
  const u = (f - t) / 26;
  if (u < 0 || u > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={16 + 28 * u} fill="none" stroke={color} strokeWidth={8} opacity={1 - u} />;
};

const Band: React.FC<{ x: number; y: number; w: number; h: number; t: number; color?: string }> = ({ x, y, w, h, t, color = VIO }) => {
  const f = useCurrentFrame();
  const u = (f - t) / 28;
  if (u < 0 || u > 1) return null;
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={color} opacity={0.22 * Math.sin(Math.PI * u)} />;
};

/** Horizontal bracket (gap along a wall) with end ticks. */
const HBr: React.FC<{ x1: number; x2: number; y: number; a: number; b?: number; color?: string }> = ({ x1, x2, y, a, b = INF, color = VIO }) => {
  const f = useCurrentFrame();
  const v = vis(f, a, b);
  if (v <= 0.002) return null;
  const xe = x1 + (x2 - x1) * ease(f, a, 14);
  return (
    <g stroke={color} strokeWidth={8} strokeLinecap="round" opacity={v}>
      <line x1={x1} y1={y} x2={xe} y2={y} />
      <line x1={x1} y1={y - 10} x2={x1} y2={y + 10} />
      <line x1={xe} y1={y - 10} x2={xe} y2={y + 10} />
    </g>
  );
};
const VBr: React.FC<{ x: number; y1: number; y2: number; a: number; b?: number; color?: string }> = ({ x, y1, y2, a, b = INF, color = VIO }) => {
  const f = useCurrentFrame();
  const v = vis(f, a, b);
  if (v <= 0.002) return null;
  const ye = y1 + (y2 - y1) * ease(f, a, 14);
  return (
    <g stroke={color} strokeWidth={8} strokeLinecap="round" opacity={v}>
      <line x1={x} y1={y1} x2={x} y2={ye} />
      <line x1={x - 10} y1={y1} x2={x + 10} y2={y1} />
      <line x1={x - 10} y1={ye} x2={x + 10} y2={ye} />
    </g>
  );
};

const Cross: React.FC<{ p: Pt; a: number; b?: number; size?: number }> = ({ p, a, b = INF, size = 60 }) => {
  const f = useCurrentFrame();
  const v = vis(f, a, b);
  if (v <= 0.002) return null;
  const s = size / 2;
  return (
    <g opacity={v} stroke={RED} strokeWidth={14} strokeLinecap="round">
      <line x1={p[0] - s} y1={p[1] - s} x2={p[0] + s} y2={p[1] + s} />
      <line x1={p[0] + s} y1={p[1] - s} x2={p[0] - s} y2={p[1] + s} />
    </g>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A grid has {mk(m1, '4 rows of 4 dots, 1 unit apart')}. A triangle has all three corners on these dots, and {mk(m2, 'none of its sides is horizontal or vertical')}. What is the {mk(m3, 'largest possible area')} of the triangle?
    </div>
  );
};
const CHOICES = ['3', '3½', '4', '4½', '5'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size, marginRight: 10, fontWeight: 700 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const noLevel = wf(scene, 0, 'no level');
  const how = wf(scene, 0, 'how big');
  const gh = ease(f, noLevel, 12);
  return (
    <>
      <Stage>
        <Poly m={BIG} l={EX} fill={GRN} stroke={GRN} w={9} />
        <Dots n={4} m={BIG} />
        <g opacity={gh}>
          <polygon points="1430,392 1570,392 1500,264" fill={GREY_F} stroke="#b8bdc9" strokeWidth={6} strokeLinejoin="round" />
          <line x1={1430} y1={392} x2={1570} y2={392} stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </g>
        <Cross p={[1500, 470]} a={noLevel + 10} />
      </Stage>
      <Chip x={330} y={470} center start={how} color={VIO} size={64}>How big?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const m: M = (c, r) => {
    const a = BIG(c, r), b = SOL(c, r);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  const rt = wf(scene, 1, 'four rows');
  const ct = wf(scene, 2, 'three corners');
  const ch = sq(scene, 3, 'three half four half five', 'area');
  return (
    <>
      <Stage>
        {[3, 2, 1, 0].map((r, i) => <Band key={r} x={m(0, r)[0] - 46} y={m(0, r)[1] - 34} w={m(3, r)[0] - m(0, r)[0] + 92} h={68} t={rt + i * 14} />)}
        <Poly m={m} l={EX} fill={GRN} stroke={GRN} w={9} o={0.4} />
        <Dots n={4} m={m} />
        {EX.map(([c, r], i) => <Pulse key={i} p={m(c, r)} t={ct + i * 10} />)}
      </Stage>
      <QCard x={960} y={140} w={920} sz={48} m1={wf(scene, 1, 'four rows')} m2={wf(scene, 2, 'none of')} m3={wf(scene, 3, 'largest possible')} />
      <ChoiceRow x={960} y={700} size={48} pulses={ch} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const hz = wf(scene, 0, 'horizontal');
  const vt = wf(scene, 0, 'vertical');
  const rowT = wf(scene, 1, 'share');
  const colT = wf(scene, 1, 'no two', 0, 0, 1);
  const ic = 1 - ease(f, L1 - 6, 8);
  return (
    <>
      <Stage>
        {EX.map(([c, r], i) => <Poly key={`r${i}`} m={SOL} l={[[-0.23, r - 0.17], [3.23, r - 0.17], [3.23, r + 0.17], [-0.23, r + 0.17]]} a={rowT + 4 + i * 10} b={L1 + 400} fill={VIO} fo={0.16} />)}
        {EX.map(([c, r], i) => <Poly key={`c${i}`} m={SOL} l={[[c - 0.17, -0.17], [c + 0.17, -0.17], [c + 0.17, 3.17], [c - 0.17, 3.17]]} a={colT + 4 + i * 10} b={L1 + 400} fill={AMB} fo={0.2} />)}
        <Poly m={SOL} l={EX} fill={GRN} stroke={GRN} w={9} />
        <Dots n={4} m={SOL} />
        {EX.map(([c, r], i) => <Pin key={i} p={SOL(c, r)} a={-30} r={17} />)}
        <g opacity={ic}>
          <line x1={1000} y1={290} x2={1190} y2={290} stroke={C.ink} strokeWidth={14} strokeLinecap="round" opacity={ease(f, hz, 10)} />
          <line x1={1095} y1={420} x2={1095} y2={540} stroke={C.ink} strokeWidth={14} strokeLinecap="round" opacity={ease(f, vt, 10)} />
        </g>
      </Stage>
      <Label x={1230} y={262} start={hz} end={L1 - 4} size={52}>horizontal = level</Label>
      <Label x={1230} y={460} start={vt} end={L1 - 4} size={52}>vertical = upright</Label>
      <Label x={1000} y={280} start={wf(scene, 1, 'no two')} w={860} size={56} color={VIO} weight={900}>no two corners in the same row or column</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={540} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: box it in ----------
const SolBox: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const boxT = wf(scene, 0, 'draw');
  const piecesT = wf(scene, 1, 'leftover');
  const bigT = wf(scene, 2, 'biggest');
  const grow = ease(f, bigT, 28);
  const side = 400 + 200 * grow;
  const gone = bigT + 6;
  const tw = sq(scene, 3, 'so three', 'half');
  return (
    <>
      <Stage>
        <Poly m={SOL} l={[[0, 1], [2, 1], [2, 2]]} a={piecesT} b={gone} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={[[2, 2], [2, 3], [1, 3]]} a={piecesT + 6} b={gone} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={[[0, 1], [0, 3], [1, 3]]} a={piecesT + 12} b={gone} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={EX} fill={GRN} stroke={GRN} w={9} b={gone} />
        <Poly m={SOL} l={[[0, 0], [2, 0], [2, 3], [0, 3]]} a={wf(scene, 3, 'two by three')} b={wf(scene, 3, 'so three')} fill={VIO} fo={0.1} stroke={VIO} w={7} dash="22 14" />
        <Dots n={4} m={SOL} />
        <g opacity={vis(f, boxT)}>
          <rect x={260} y={220} width={side} height={side} fill="none" stroke={GREY_S} strokeWidth={7} strokeDasharray="22 14" />
        </g>
      </Stage>
      <EqSplit x={1000} y={330} end={L2} parts={[[T`\text{triangle} = \text{box}`, wf(scene, 1, "triangle's")], [T`{}- \text{pieces}`, wf(scene, 1, 'minus')]]} />
      <EqSplit x={1000} y={330} parts={[[T`3 \times 3 =`, wf(scene, 2, 'three by three')], [T`9`, wf(scene, 2, 'nine')]]} />
      <EqSplit x={1000} y={410} parts={[[T`2 \times 3 =`, wf(scene, 3, 'two by three')], [T`6`, wf(scene, 3, 'six')]]} />
      <EqSplit x={1000} y={500} parts={[[T`\text{triangle} \le`, wf(scene, 3, 'covers')], [T`\dfrac12 \times \text{box}`, wf(scene, 3, 'half')]]} />
      <EqSplit x={1000} y={640} parts={[[T`\dfrac12 \times 6 =`, tw[0]], [T`3`, tw[1]]]} lastColor={GRN} />
      <Chip x={1000} y={770} start={wf(scene, 3, 'at most', 0, 0, 1)} color={VIO} size={52}>3 at most</Chip>
    </>
  );
};

// ---------- solution 1: corner ----------
const SolCorner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4);
  const fw = wf(scene, 0, 'four walls');
  const tc = wf(scene, 0, 'three corners');
  const ev = wf(scene, 1, 'every');
  const sits = wf(scene, 1, 'it sits');
  const turn = wf(scene, 2, 'grid');
  const rot = -90 * ease(f, turn, 32);
  const gO = 1 - ease(f, L4, 8);
  const walls: [Pt, Pt][] = [[SOL(0, 3), SOL(3, 3)], [SOL(3, 3), SOL(3, 0)], [SOL(0, 0), SOL(3, 0)], [SOL(0, 0), SOL(0, 3)]];
  const topT = wf(scene, 3, 'top wall');
  const rightT = wf(scene, 3, 'right wall');
  const tl = wf(scene, 4, 'top-right');
  const st = wf(scene, 4, 'stuck');
  const thin = wf(scene, 4, 'thin');
  const half = wf(scene, 4, 'one and a half');
  const L4e = lend(scene, 4);
  return (
    <>
      <Stage>
        <Dots n={4} m={SOL} />
        <rect x={260} y={220} width={600} height={600} fill="none" stroke={GREY_S} strokeWidth={7} strokeDasharray="22 14" />
        {walls.map(([p, q], i) => <Seg key={i} p={p} q={q} a={fw + i * 11} b={fw + i * 11 + 34} color={VIO} w={16} />)}
        {[0, 1, 2].map((i) => <circle key={i} cx={1030 + i * 100} cy={545} r={30} fill="none" stroke={GRN} strokeWidth={8} opacity={vis(f, tc + i * 8, L1 + 8)} />)}
        <g opacity={gO}>
          <g transform={`rotate(${rot} 560 520)`}>
            <Pin p={SOL(3, 1)} a={ev} />
            <Pin p={SOL(1, 3)} a={ev + 10} b={sits} />
            <Pin p={SOL(1, 0)} a={ev + 20} />
            <Pin p={SOL(0, 3)} a={sits} glow />
          </g>
        </g>
        <Seg p={SOL(0, 3)} q={SOL(3, 3)} a={topT} b={L4 + 6} color={VIO} w={16} />
        <Seg p={SOL(3, 3)} q={SOL(3, 0)} a={rightT} b={L4 + 6} color={VIO} w={16} />
        <g opacity={vis(f, turn, at(scene, 3))} stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round">
          <path d="M 1133 544 A 46 46 0 1 0 1067 600" />
          <path d="M 1067 600 L 1052 570 M 1067 600 L 1099 600" />
        </g>
        <Pin p={SOL(0, 0)} a={L4} glow b={L4e} />
        <Pin p={SOL(3, 3)} a={tl} b={L4e} />
        <Pin p={SOL(1, 2)} a={st} b={L4e} />
        <Poly m={SOL} l={[[0, 0], [3, 3], [1, 2]]} a={thin} b={L4e} fill={GRN} stroke={GRN} w={9} />
        <g opacity={vis(f, thin + 16, L4e)}>
          <circle cx={SOL(2, 1)[0]} cy={SOL(2, 1)[1]} r={22} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="10 8" />
        </g>
        <Tx p={SOL(1.45, 2.7)} a={half} b={L4e} fill={GRN} size={64}>1½</Tx>
        <Tx p={[760, 160]} a={topT} b={L4} size={48} fill={VIO}>top wall</Tx>
        <Tx p={[918, 520]} a={rightT} b={L4} size={48} fill={VIO} anchor="start">right wall</Tx>
      </Stage>
      <Chip x={1000} y={260} start={fw} end={L2} color={VIO} soft size={56}>4 walls</Chip>
      <Chip x={1000} y={370} start={tc} end={L2} color={GRN} soft size={56}>3 corners</Chip>
      <Chip x={1000} y={520} start={sits} end={L2} color={GRN} size={48}>one corner sits in a box corner</Chip>
      <Chip x={1000} y={360} start={turn} end={at(scene, 3)} color={VIO} soft size={52}>quarter turn</Chip>
    </>
  );
};

// ---------- solution 1: the list ----------
const CaseFig: React.FC<{ a: number; b: number; start: number; end?: number; ts: [number, number, number]; labels: [string, string, string]; pinT?: number; solid?: number }> = ({
  a, b, start, end = INF, ts, labels, pinT, solid = INF,
}) => {
  const pcs: CR[][] = [[[0, 0], [0, 3], [a, 3]], [[0, 0], [3, 0], [3, b]], [[a, 3], [3, 3], [3, b]]];
  const tri: CR[] = [[0, 0], [a, 3], [3, b]];
  return (
    <>
      {pcs.map((p, i) => <Poly key={i} m={SOL} l={p} a={ts[i] - 6} b={end} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />)}
      <Poly m={SOL} l={tri} a={start} b={end} fill={GRN} stroke={GRN} w={9} />
      <Poly m={SOL} l={tri} a={solid} b={end} fill={GRN} fo={0.9} stroke={GRN} w={9} />
      <Pin p={SOL(a, 3)} a={pinT ?? start} b={end} />
      <Pin p={SOL(3, b)} a={pinT ?? start} b={end} />
      {pcs.map((p, i) => <Tx key={i} p={cen(SOL, p)} a={ts[i]} b={end} size={52} fill={C.ink}>{labels[i]}</Tx>)}
    </>
  );
};
const SolList: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const top = sq(scene, 0, 'one two', 'otherwise');
  const rgt = sq(scene, 0, 'one two', 'right corner');
  const c1 = sq(scene, 1, 'three three half', 'cut off');
  const c2 = sq(scene, 2, 'half three one', 'cut off');
  const c3 = sq(scene, 3, 'half half two', 'cut off');
  const t1 = sq(scene, 1, 'two two');
  const t2 = sq(scene, 2, 'one two');
  const t3 = sq(scene, 3, 'one one');
  const flip = wf(scene, 2, 'flipped');
  const L5 = at(scene, 5);
  const four = wf(scene, 5, 'four');
  return (
    <>
      <Stage>
        <rect x={260} y={220} width={600} height={600} fill="none" stroke={GREY_S} strokeWidth={7} strokeDasharray="22 14" />
        <CaseFig a={2} b={2} start={t1[1]} end={L2} ts={c1} labels={['3', '3', '½']} />
        <CaseFig a={1} b={2} start={t2[1]} end={L3} ts={c2} labels={['1½', '3', '1']} />
        <Poly m={SOL} l={[[0, 0], [2, 3], [3, 1]]} a={flip} b={L3} stroke={VIO} w={8} dash="16 12" />
        <CaseFig a={1} b={1} start={t3[1]} ts={c3} labels={['1½', '1½', '2']} solid={L5} />
        <Dots n={4} m={SOL} />
        <Pin p={SOL(0, 0)} a={-30} glow />
        {[[1, 3], [2, 3]].map(([c, r], i) => <Pulse key={`t${i}`} p={SOL(c, r)} t={top[i]} />)}
        {[[3, 1], [3, 2]].map(([c, r], i) => <Pulse key={`r${i}`} p={SOL(c, r)} t={rgt[i]} />)}
        <Tx p={[460, 168]} a={top[0]} b={L1} size={52} fill={VIO}>1</Tx>
        <Tx p={[660, 168]} a={top[1]} b={L1} size={52} fill={VIO}>2</Tx>
        <Tx p={[928, 620]} a={rgt[0]} b={L1} size={52} fill={VIO}>1</Tx>
        <Tx p={[928, 420]} a={rgt[1]} b={L1} size={52} fill={VIO}>2</Tx>
      </Stage>
      <ChoiceRow x={1000} y={125} size={48} greenAt={four} />
      <Label x={1000} y={224} start={t1[1]} size={48} color={MUTE}>top 2, right 2</Label>
      <EqSplit x={1000} y={276} parts={[[T`9 - 3`, c1[0]], [T`{}- 3`, c1[1]], [T`{}- \dfrac12`, c1[2]], [T`= 2\dfrac12`, wf(scene, 1, 'is left')]]} />
      <Label x={1000} y={420} start={t2[1]} size={48} color={MUTE}>top 1, right 2</Label>
      <EqSplit x={1000} y={474} parts={[[T`9 - 1\dfrac12`, c2[0]], [T`{}- 3`, c2[1]], [T`{}- 1`, c2[2]], [T`= 3\dfrac12`, wf(scene, 2, 'is left')]]} />
      <Label x={1330} y={420} start={wf(scene, 2, 'the same')} color={VIO} weight={900} size={48}>flipped: same 3½</Label>
      <Label x={1000} y={618} start={t3[1]} size={48} color={MUTE}>top 1, right 1</Label>
      <EqSplit x={1000} y={672} parts={[[T`1\dfrac12`, c3[0]], [T`{}+ 1\dfrac12`, c3[1]], [T`{}+ 2`, c3[2]], [T`= 5`, wf(scene, 3, 'five')]]} />
      <EqSplit x={1000} y={800} size={60} parts={[[T`9 -`, wf(scene, 4, 'nine')], [T`5 =`, wf(scene, 4, 'five')], [T`4`, four]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: the gap shortcut ----------
const T0: CR[] = [[0, 0], [1, 3], [3, 2]];
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 4), L4 = at(scene, 5), L5 = at(scene, 6), L6 = at(scene, 7), L8 = at(scene, 9);
  const g1 = wf(scene, 0, 'first gap');
  const g2 = wf(scene, 1, 'second gap');
  const pc = wf(scene, 2, 'cut-off');
  const dbl = wf(scene, 2, 'double');
  const rect = wf(scene, 2, 'rectangle');
  const mult = wf(scene, 2, 'twice');
  const sm = sq(scene, 7, 'one one', 'gaps');
  const in8 = sq(scene, 8, 'nine one eight');
  const hf = sq(scene, 8, 'half eight four');
  const upright = wf(scene, 5, 'upright');
  const f = useCurrentFrame();
  const patch = 0.5 + 0.5 * Math.sin((f - mult) / 4);
  return (
    <>
      <Stage>
        <rect x={260} y={220} width={600} height={600} fill="none" stroke={GREY_S} strokeWidth={7} strokeDasharray="22 14" opacity={0.7} />
        {/* generic case */}
        <Poly m={SOL} l={[[0, 0], [0, 3], [1, 3]]} a={pc} b={rect} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={[[0, 0], [3, 0], [3, 2]]} a={pc + 6} b={rect} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={[[1, 3], [3, 3], [3, 2]]} a={pc + 12} b={rect} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={T0} a={-30} b={L4} fill={GRN} stroke={GRN} w={9} />
        <Poly m={SOL} l={[[0, 0], [1, 0], [1, 3], [0, 3]]} a={rect} b={L3} fill={C.blue} fo={0.18} stroke={C.blue} w={5} />
        <Poly m={SOL} l={[[0, 0], [3, 0], [3, 2], [0, 2]]} a={rect + 12} b={L3} fill={AMB} fo={0.18} stroke={AMB} w={5} />
        <Poly m={SOL} l={[[1, 2], [3, 2], [3, 3], [1, 3]]} a={rect + 24} b={L3} fill={VIO} fo={0.18} stroke={VIO} w={5} />
        <Poly m={SOL} l={[[0, 0], [1, 0], [1, 2], [0, 2]]} a={mult} b={L3} stroke={RED} w={9} o={0.4 + 0.6 * patch} />
        <Dots n={4} m={SOL} />
        <Pin p={SOL(0, 0)} a={-30} />
        <Pin p={SOL(1, 3)} a={-30} b={L4} />
        <Pin p={SOL(3, 2)} a={-30} b={L4} />
        {/* gap brackets */}
        <HBr x1={260} x2={460} y={200} a={g1} b={L3} />
        <VBr x={905} y1={820} y2={420} a={g2} b={L3} />
        {/* zero gap: upright side */}
        <Poly m={SOL} l={[[0, 0], [0, 3], [3, 2]]} a={L4} b={L6} fill={GRN} stroke={GRN} w={9} />
        <Pin p={SOL(0, 0)} a={L4} b={L6} />
        <Pin p={SOL(0, 3)} a={L4} b={L6} />
        <Pin p={SOL(3, 2)} a={L4} b={L6} />
        <Seg p={SOL(0, 0)} q={SOL(0, 3)} a={upright} b={L6} color={RED} w={16} />
        <Cross p={[180, 520]} a={upright + 8} b={L6} />
        {/* smallest legal gaps */}
        <Poly m={SOL} l={[[0, 0], [1, 3], [3, 1]]} a={L6} fill={GRN} stroke={GRN} w={9} />
        <Pin p={SOL(0, 0)} a={L6} />
        <Pin p={SOL(1, 3)} a={L6} />
        <Pin p={SOL(3, 1)} a={L6} />
        <HBr x1={260} x2={460} y={200} a={sm[0]} />
        <VBr x={905} y1={820} y2={620} a={sm[1]} />
      </Stage>
      <Eq x={485} y={128} start={g1 + 6} end={L3} tex={T`\text{gap}_1`} color={VIO} />
      <Eq x={945} y={585} start={g2 + 6} end={L3} tex={T`\text{gap}_2`} color={VIO} />
      <Eq x={485} y={128} start={sm[0]} tex={T`\text{gap}_1 = 1`} color={VIO} />
      <Eq x={945} y={690} start={sm[1]} tex={T`\text{gap}_2 = 1`} color={VIO} />
      <EqSplit x={1000} y={330} end={L3} parts={[[T`2 \times \text{pieces} =`, dbl], [T`9`, wf(scene, 2, 'box')], [T`{}+ \text{gap}_1 \times \text{gap}_2`, mult]]} />
      <EqSplit x={1000} y={415} end={L3} size={48} parts={[[T`2 \times \text{area} =`, wf(scene, 3, 'twice')], [T`18`, wf(scene, 3, 'eighteen')], [T`{}- (9 + \text{gap}_1 \times \text{gap}_2)`, wf(scene, 3, 'minus')]]} />
      <EqSplit x={1000} y={500} end={L3} parts={[[T`2 \times \text{area} =`, wf(scene, 3, 'nine', 0, 0, 1)], [T`9`, wf(scene, 3, 'nine', 0, 0, 1)], [T`{}- \text{gap}_1 \times \text{gap}_2`, wf(scene, 3, 'minus', 0, 0, 1)]]} />
      <EqSplit x={1000} y={330} end={L6} parts={[[T`2 \times \text{area} =`, L3], [T`9`, L3], [T`{}- \text{gap}_1 \times \text{gap}_2`, L3]]} />
      <EqSplit x={1000} y={430} end={L6} parts={[[T`\text{gap} = 0`, wf(scene, 4, 'zero')]]} />
      <EqSplit x={1000} y={520} end={L6} parts={[[T`2 \times \text{area} = 9`, wf(scene, 4, 'would give')]]} />
      <EqSplit x={1000} y={610} end={L6} parts={[[T`\text{area} =`, wf(scene, 4, 'area of')], [T`4\dfrac12`, wf(scene, 4, 'four')]]} />
      <Chip x={1000} y={755} start={at(scene, 5) + 4} end={L6} color={RED} size={60}>Not allowed!</Chip>
      <EqSplit x={1000} y={330} end={L8} parts={[[T`9 - 1 \times 1 =`, in8[0]], [T`8`, in8[2]]]} />
      <EqSplit x={1000} y={430} end={L8} parts={[[T`8 \div 2 =`, hf[0]], [T`4`, hf[2]]]} lastColor={OK} />
      <Chip x={1000} y={540} start={wf(scene, 8, 'same answer')} end={L8} color={OK} size={56}>Same answer!</Chip>
      <Chip x={1000} y={330} start={wf(scene, 9, 'when would')} color={VIO} size={56}>When to use it</Chip>
      <Chip x={1000} y={440} start={wf(scene, 9, 'know the box')} color={GRN} soft size={52}>box known</Chip>
      <Chip x={1000} y={580} start={wf(scene, 9, 'best corners')} color={GRN} size={52}>find the best corners fast</Chip>
      <Stage>
        <g opacity={vis(f, wf(scene, 9, 'best corners'))} stroke={GRN} strokeWidth={8} strokeLinecap="round" fill="none">
          <line x1={1090} y1={524} x2={1090} y2={570} />
          <path d="M 1072 554 L 1090 574 L 1108 554" />
        </g>
      </Stage>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: 1050, top: 175, display: 'flex', alignItems: 'center', gap: 28, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ width: 104, height: 104, borderRadius: '50%', background: RED, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 96, fontWeight: 900, color: C.ink }}>{value}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const T1: CR[] = [[0, 0], [3, 0], [1, 3]];
  const T2: CR[] = [[0, 0], [1, 3], [3, 1]];
  const T3: CR[] = [[0, 0], [1, 3], [3, 2]];
  const legs = sq(scene, 3, 'two two', 'sides');
  const lastW = (i: number) => scene.lines[i].from + WS(scene, i)[WS(scene, i).length - 1][1];
  const b6 = sq(scene, 6, 'two three half six', 'used');
  return (
    <>
      <Card x={1000} y={150} w={880} h={650} start={0} end={L4} />
      <Card x={1000} y={150} w={880} h={650} start={L4} end={L5} />
      <Card x={1000} y={150} w={880} h={650} start={L5} end={L6} />
      <Card x={1000} y={150} w={880} h={650} start={L6} />
      <Head letter="D" value="4½" start={wf(scene, 0, 'choice')} end={L4} />
      <Head letter="E" value="5" start={wf(scene, 4, 'choice')} end={L5} />
      <Head letter="B" value="3½" start={wf(scene, 5, 'choice')} end={L6} />
      <Head letter="A" value="3" start={wf(scene, 6, 'choice')} />
      <Stage>
        <rect x={260} y={220} width={600} height={600} fill="none" stroke={GREY_S} strokeWidth={7} strokeDasharray="22 14" opacity={0.6} />
        {/* D: the level triangle */}
        <Poly m={SOL} l={T1} a={wf(scene, 0, 'four')} b={L2 + 100} fill={GRN} stroke={GRN} w={9} />
        <Seg p={SOL(0, 0)} q={SOL(3, 0)} a={wf(scene, 1, 'level')} b={L2 + 100} color={RED} w={16} />
        <Tx p={[560, 765]} a={wf(scene, 1, 'level')} b={L2 + 100} fill={RED} size={52}>level</Tx>
        <Cross p={[1110, 560]} a={wf(scene, 1, 'ruled')} b={L2} />
        {/* D again: top-right piece */}
        <Poly m={SOL} l={[[0, 0], [0, 3], [1, 3]]} a={L2} b={L4} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={[[0, 0], [3, 0], [3, 1]]} a={L2} b={L4} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={[[1, 3], [3, 3], [3, 1]]} a={L2} b={L4} fill={GREY_F} fo={0.95} stroke={RED} w={7} />
        <Poly m={SOL} l={T2} a={L2} b={L4} fill={GRN} stroke={GRN} w={9} />
        <Tx p={SOL(0.33, 2)} a={L2 + 6} b={L4} size={52}>1½</Tx>
        <Tx p={SOL(2, 0.33)} a={L2 + 6} b={L4} size={52}>1½</Tx>
        <Tx p={cen(SOL, [[1, 3], [3, 3], [3, 1]])} a={wf(scene, 2, 'one and a half')} b={L3 + 40} size={56} fill={RED}>1½</Tx>
        <Tx p={cen(SOL, [[1, 3], [3, 3], [3, 1]])} a={L3 + 40} b={L4} size={56} fill={OK}>2</Tx>
        <Tx p={[660, 172]} a={legs[0]} b={L4} size={48} fill={OK}>2</Tx>
        <Tx p={[925, 420]} a={legs[1]} b={L4} size={48} fill={OK}>2</Tx>
        {/* E: the nine-square box */}
        <Tx p={[560, 520]} a={wf(scene, 4, 'nine-square')} b={L5} size={120} fill={GREY_S}>9</Tx>
        <Poly m={SOL} l={BOX3} a={wf(scene, 4, 'nine-square')} b={L5} stroke={RED} w={9} />
        {/* B */}
        <Poly m={SOL} l={T3} a={L5} b={L6} fill={GRN} stroke={GRN} w={9} />
        <Pin p={SOL(1, 3)} a={L5} b={L6} />
        <Pin p={SOL(3, 2)} a={L5} b={L6} />
        {/* A */}
        <Poly m={SOL} l={[[0, 0], [2, 0], [2, 3], [0, 3]]} a={b6[0]} fill={VIO} fo={0.1} stroke={VIO} w={8} dash="22 14" />
        <Poly m={SOL} l={BOX3} a={wf(scene, 6, 'big box')} stroke={OK} w={11} />
        <Dots n={4} m={SOL} />
      </Stage>
      <Label x={1050} y={320} start={wf(scene, 0, 'biggest')} end={L1} w={800} size={52} weight={800}>biggest if you ignore the rule</Label>
      <Label x={1170} y={535} start={wf(scene, 1, 'ruled')} end={L2} size={64} color={RED} weight={900}>ruled out</Label>
      <EqSplit x={1050} y={330} end={L4} dim={1} parts={[[T`9 - 1\dfrac12 - 1\dfrac12 - \textcolor{#ef4343}{1\dfrac12} = 4\dfrac12`, wf(scene, 2, 'one and a half')]]} size={56} />
      <EqSplit x={1050} y={500} end={L4} parts={[[T`\dfrac12 \times 2 \times 2`, wf(scene, 3, 'half')], [T`= 2`, lastW(3)]]} lastColor={OK} />
      <EqSplit x={1050} y={330} end={L5} parts={[[T`5 >`, wf(scene, 4, 'more than')], [T`\dfrac12 \times 9 = 4\dfrac12`, wf(scene, 4, 'half')]]} />
      <Chip x={1050} y={510} start={wf(scene, 4, 'no triangle')} end={L5} color={RED} size={52}>no triangle that big</Chip>
      <Chip x={1050} y={340} start={sq(scene, 5, 'top one', 'stopped at')[0]} end={L6} color={AMB} soft size={52}>top 1, right 2</Chip>
      <Chip x={1050} y={470} start={wf(scene, 5, 'close')} end={L6} color={RED} soft size={52}>close, not the best</Chip>
      <Chip x={1050} y={340} start={wf(scene, 6, 'two by three')} color={VIO} soft size={52}>2 × 3 box</Chip>
      <EqSplit x={1050} y={450} parts={[[T`\dfrac12 \times 6 =`, b6[2]], [T`3`, b6[3]]]} lastColor={C.ink} />
      <Chip x={1050} y={590} start={wf(scene, 6, 'big box')} color={OK} size={52}>big box does better</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const fr = wf(scene, 0, 'five rows');
  return (
    <>
      <Stage>
        {[4, 3, 2, 1, 0].map((r, i) => <Band key={r} x={VAR(0, r)[0] - 44} y={VAR(0, r)[1] - 32} w={600 + 88} h={64} t={fr + i * 12} />)}
        <Dots n={5} m={VAR} r={11} />
      </Stage>
      <Card x={980} y={220} w={900} h={440} start={0} color={VIO} />
      <Label x={1030} y={260} start={wf(scene, 0, 'five rows')} size={64} weight={900}>5 rows of 5 dots,</Label>
      <Label x={1030} y={350} start={wf(scene, 0, 'one unit')} size={64} weight={900}>1 unit apart</Label>
      <Label x={1030} y={470} start={wf(scene, 1, 'no level')} size={56} weight={800} color={VIO}>No level or upright sides.</Label>
      <Label x={1030} y={560} start={wf(scene, 1, 'largest')} size={56} weight={900}>Largest area?</Label>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 190, width: 1240, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '24px 44px', fontSize: 56, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      A grid has <b>5 rows of 5 dots</b>, 1 unit apart. No level or upright sides. What is the <b>largest possible area</b>?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const T5: CR[] = [[0, 0], [1, 4], [4, 1]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const bx = wf(scene, 0, 'biggest box');
  const fb = sq(scene, 0, 'four four sixteen');
  const sm = wf(scene, 1, 'smallest');
  const tw = sq(scene, 1, 'twice sixteen minus one fifteen');
  const seven = wf(scene, 3, 'seven');
  return (
    <>
      <Stage>
        <Poly m={VAR} l={[[0, 0], [4, 0], [4, 4], [0, 4]]} a={bx} stroke={GREY_S} w={7} dash="22 14" />
        <Poly m={VAR} l={T5} a={sm} fill={GRN} stroke={GRN} w={9} />
        <Poly m={VAR} l={T5} a={seven} fill={GRN} fo={0.9} stroke={GRN} w={9} />
        <Dots n={5} m={VAR} r={11} />
        <Pin p={VAR(0, 0)} a={wf(scene, 0, 'corner')} glow />
        <Pin p={VAR(1, 4)} a={sm + 6} />
        <Pin p={VAR(4, 1)} a={sm + 12} />
        <HBr x1={300} x2={450} y={200} a={sm + 20} />
        <VBr x={945} y1={820} y2={670} a={sm + 28} />
        <Tx p={[375, 160]} a={sm + 30} size={52} fill={VIO}>1</Tx>
        <Tx p={[978, 745]} a={sm + 38} size={52} fill={VIO}>1</Tx>
      </Stage>
      <Confetti x={1740} y={280} start={seven} seed={7} />
      <EqSplit x={1050} y={300} parts={[[T`4 \times 4 =`, fb[0]], [T`16`, fb[2]]]} />
      <EqSplit x={1050} y={410} parts={[[T`\text{gap}_1 = 1,\ \text{gap}_2 = 1`, sm + 16]]} color={VIO} />
      <EqSplit x={1050} y={520} parts={[[T`2 \times \text{area} =`, tw[0]], [T`16 - 1 \times 1 =`, tw[2]], [T`15`, tw[4]]]} />
      <EqSplit x={1050} y={630} size={64} parts={[[T`\text{area} = 15 \div 2 =`, wf(scene, 2, 'half')], [T`7\dfrac12`, seven]]} lastColor={OK} />
      <Badge x={1740} y={280} value="7½" start={seven} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const gp = wf(scene, 1, 'gaps');
  return (
    <>
      <Stage>
        <Poly m={SOL} l={BOX3} stroke={GREY_S} w={7} dash="22 14" />
        <Poly m={SOL} l={[[0, 0], [0, 3], [1, 3]]} a={wf(scene, 0, 'subtract')} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={[[0, 0], [3, 0], [3, 1]]} a={wf(scene, 0, 'subtract') + 6} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={[[1, 3], [3, 3], [3, 1]]} a={wf(scene, 0, 'subtract') + 12} fill={GREY_F} fo={0.95} stroke={GREY_S} w={5} />
        <Poly m={SOL} l={[[0, 0], [1, 3], [3, 1]]} a={wf(scene, 0, 'box')} fill={GRN} stroke={GRN} w={9} />
        <Dots n={4} m={SOL} />
        <HBr x1={260} x2={460} y={200} a={gp} />
        <VBr x={905} y1={820} y2={620} a={gp + 8} />
      </Stage>
      <Label x={1000} y={300} start={0} end={L1} w={860} size={64} weight={900}>Box it in, then subtract the corner pieces.</Label>
      <Label x={1000} y={300} start={L1} w={860} size={64} weight={900}>Keep the gaps small, but <span style={{ color: RED }}>never zero.</span></Label>
      <SignOff start={at(scene, 2, 0.1)} text="Make yours tilt!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-box': SolBox,
  'sol1-corner': SolCorner,
  'sol1-list': SolList,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the dot grid, an example triangle and a crossed-out level side.
// No answer, no area-4 triangle, no choices, no box.
export const Thumb: React.FC = () => {
  const P = (c: number, r: number): Pt => [105 + 150 * c, 55 + 150 * (3 - r)];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['No Level', <span key="u" style={{ color: RED }}>Sides?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <polygon points={pstr(P, [[0, 0], [3, 0], [2, 1]])} fill="#b8bdc9" fillOpacity={0.18} stroke="#b8bdc9" strokeWidth={10} strokeDasharray="22 16" strokeLinejoin="round" />
        <polygon points={pstr(P, EX)} fill={GRN} fillOpacity={0.25} stroke={GRN} strokeWidth={14} strokeLinejoin="round" />
        <line x1={P(0, 0)[0]} y1={P(0, 0)[1]} x2={P(3, 0)[0]} y2={P(3, 0)[1]} stroke={RED} strokeOpacity={0.8} strokeWidth={14} strokeDasharray="22 16" strokeLinecap="round" />
        <g fill="#333333" opacity={0.75}>
          {Array.from({ length: 16 }, (_, i) => {
            const [x, y] = P(i % 4, Math.floor(i / 4));
            return <circle key={i} cx={x} cy={y} r={15} />;
          })}
        </g>
        <g stroke={RED} strokeWidth={20} strokeLinecap="round">
          <line x1={295} y1={473} x2={365} y2={537} />
          <line x1={365} y1={473} x2={295} y2={537} />
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
