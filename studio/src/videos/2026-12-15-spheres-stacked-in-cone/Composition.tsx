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

export const SLUG = '2026-12-15-spheres-stacked-in-cone';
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
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;


// ---------- figures ----------
type G = { ay: number; by: number; hb: number };
const CX = 560;
const GA: G = { ay: 150, by: 790, hb: 303.57 }; // pre-pause: deliberately off-scale (labels still read 3 and 4)
const GB: G = { ay: 160, by: 800, hb: 480 }; // true 3:4
const GC: G = { ay: 275, by: 800, hb: 500 }; // variant, off-scale
const GD: G = { ay: 425, by: 800, hb: 500 }; // variant, true 4:3
const mixG = (a: G, b: G, t: number): G => ({ ay: a.ay + (b.ay - a.ay) * t, by: a.by + (b.by - a.by) * t, hb: a.hb + (b.hb - a.hb) * t });
const circlesFor = (g: G, n: number) => {
  const H = g.by - g.ay;
  const sl = Math.hypot(g.hb, H);
  const s = g.hb / sl;
  const q = (1 - s) / (1 + s);
  const r1 = (g.hb * H) / (g.hb + sl);
  return Array.from({ length: n }, (_, i) => {
    const r = r1 * Math.pow(q, i);
    return { r, cy: g.ay + r / s };
  });
};
const bump = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const CTX = { ink: C.ink };

const Defs: React.FC = () => (
  <defs>
    {[GRN, VIO].map((c, i) => (
      <radialGradient key={i} id={`sph${i}`} cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity={0.95} />
        <stop offset="40%" stopColor={c} stopOpacity={0.45} />
        <stop offset="100%" stopColor={c} stopOpacity={0.85} />
      </radialGradient>
    ))}
  </defs>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <Defs />
    {children}
  </svg>
);

/** The cone side view + stacked spheres (3D shading `shade`=1 -> flat circles `shade`=0). */
const Cone: React.FC<{ g: G; shade?: number; n?: number; hi?: number[]; op?: number[]; dots?: number; tri?: number }> = ({ g, shade = 0, n = 5, hi = [], op = [], dots = 1, tri = 0.05 }) => {
  const cs = circlesFor(g, n);
  const ry = 48 * shade;
  const L = CX - g.hb;
  const Rr = CX + g.hb;
  return (
    <g>
      <polygon points={`${CX},${g.ay} ${L},${g.by} ${Rr},${g.by}`} fill={VIO} fillOpacity={tri} />
      {ry > 1 && <path d={`M${L},${g.by} A${g.hb},${ry} 0 0 1 ${Rr},${g.by}`} fill="none" stroke={MET} strokeWidth={4} strokeDasharray="10 8" />}
      <path d={ry > 1 ? `M${L},${g.by} A${g.hb},${ry} 0 0 0 ${Rr},${g.by}` : `M${L},${g.by} L${Rr},${g.by}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${L},${g.by} L${CX},${g.ay} L${Rr},${g.by}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      {cs.map((c, i) => {
        const col = i % 2 === 0 ? GRN : VIO;
        const h = hi[i] ?? 0;
        const sw = Math.max(2.5, Math.min(5, c.r / 6));
        return (
          <g key={i} opacity={op[i] ?? 1}>
            {h > 0 && <circle cx={CX} cy={c.cy} r={c.r + 8} fill="none" stroke={col} strokeOpacity={0.55 * h} strokeWidth={10} />}
            {shade > 0.01 && <circle cx={CX} cy={c.cy} r={c.r} fill={`url(#sph${i % 2})`} opacity={shade} />}
            {shade < 0.99 && <circle cx={CX} cy={c.cy} r={c.r} fill={col} fillOpacity={0.25 * (1 - shade)} />}
            <circle cx={CX} cy={c.cy} r={c.r} fill="none" stroke={col} strokeWidth={sw + 2 * h} />
          </g>
        );
      })}
      <text x={CX + (g.hb / (g.by - g.ay)) * 62 + 48} y={g.ay + 62} fontSize={52} fontWeight={900} fill={MET} opacity={dots} textAnchor="middle">⋮</text>
    </g>
  );
};

/** Text in figure coordinates that stays `size` px on screen under a scale `s`. */
const Tx: React.FC<{ x: number; y: number; s?: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; o?: number; it?: boolean; children: React.ReactNode }> = ({ x, y, s = 1, size = 48, fill = C.ink, anchor = 'middle', o = 1, it = false, children }) => (
  <text x={x} y={y} fontSize={size / s} fontWeight={900} fontStyle={it ? 'italic' : 'normal'} fill={fill} textAnchor={anchor} opacity={o} stroke="#fff" strokeWidth={8 / s} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; dash?: string; p?: number; o?: number }> = ({ x1, y1, x2, y2, color = MET, w = 5, dash, p = 1, o = 1 }) => (
  <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />
);
const Fg: React.FC<{ s?: number; tx?: number; ty?: number; o?: number; children: React.ReactNode }> = ({ s = 1, tx = 0, ty = 0, o = 1, children }) => (
  <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={o}>{children}</g>
);

// ---------- question card + choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[]; start?: number }> = ({ x, y, w, sz = 48, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      A cone has {mk(g(0), 'base radius 3')} and {mk(g(1), 'height 4')}. {mk(g(2), 'A sphere inside it, centered on the cone’s axis, touches the base and the slanted surface.')}{' '}
      {mk(g(3), 'Above it, a second sphere touches the first sphere and the slanted surface; then a third sphere touches the second and the slanted surface, and so on forever, with every sphere centered on the cone’s axis.')} What is the {mk(g(4), 'total volume of all the spheres')}?
    </div>
  );
};
const CH = [T`\dfrac{9\pi}{2}`, T`\dfrac{32\pi}{7}`, T`\dfrac{36\pi}{7}`, T`6\pi`, T`9\pi`];
const Chip1: React.FC<{ i: number; x?: number; y?: number; size?: number; p?: number; green?: boolean; color?: string; abs?: boolean }> = ({ i, x = 0, y = 0, size = 48, p = 0, green = false, color, abs = false }) => (
  <div style={{ position: abs ? 'absolute' : 'relative', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : color ?? (p > 0.05 ? VIO : 'transparent')}`, borderRadius: 18, padding: '4px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * p})` }}>
    <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
    <Tex tex={CH[i]} size={size} color={green ? '#fff' : C.ink} />
    {green ? <span>✓</span> : null}
  </div>
);
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF, gap = 12 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((_, i) => {
        const green = i === 1 && f >= greenAt;
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i]);
        return <Chip1 key={i} i={i} size={size} p={p} green={green} />;
      })}
    </div>
  );
};

// ---------- pre-pause figure A (off-scale) with its labels ----------
const FigA: React.FC<{ s?: number; tx?: number; ty?: number; o?: number; hi?: number[]; op?: number[]; n?: number; dots?: number; dims?: number; l3?: number; l4?: number; shade?: number }> = ({ s = 1, tx = 0, ty = 0, o = 1, hi, op, n = 5, dots = 1, dims = 0, l3 = INF, l4 = INF, shade = 1 }) => {
  const f = useCurrentFrame();
  return (
    <Fg s={s} tx={tx} ty={ty} o={o}>
      <Cone g={GA} shade={shade} n={n} hi={hi} op={op} dots={dots} />
      <Seg x1={CX} y1={GA.by} x2={CX + GA.hb} y2={GA.by} dash="12 10" w={4} o={dims} />
      <Seg x1={CX} y1={GA.ay} x2={CX} y2={GA.by} dash="12 10" w={4} o={dims} />
      <Tx x={712} y={GA.by - 20} s={s} o={ease(f, l3, 8)} fill={GRN}>3</Tx>
      <Tx x={CX + 28} y={470} s={s} anchor="start" o={ease(f, l4, 8)} fill={VIO}>4</Tx>
    </Fg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 0, 'six');
  const wrong = wf(scene, 0, 'quite');
  return (
    <>
      <Svg>
        <FigA o={ease(f, 0, 14)} n={5} />
      </Svg>
      <Chip x={1040} y={290} start={wf(scene, 0, 'zeno')} color={VIO} soft size={56}>Zeno</Chip>
      <Label x={1040} y={380} center={false} size={190} weight={900} color={RED} start={six}>6π</Label>
      <Strike x={1020} y={510} w={330} start={wrong} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 1 - 0.1 * k;
  const w1 = (p: string, nth = 0) => wf(scene, 5, p, 0, 0, nth);
  const pulses = [w1('nine'), w1('thirty-two'), w1('thirty-six'), w1('six'), w1('nine', 1)];
  const sp = [0, 1, 2, 3, 4].map((i) => (i === 0 ? bump(f, at(scene, 2, 0.1), 40) : bump(f, wf(scene, 3, 'second') + (i - 1) * 30, 30)));
  const tot = bump(f, wf(scene, 4, 'total'), 50);
  return (
    <>
      <Svg>
        <FigA s={s} tx={-140 * k} ty={0} dims={ease(f, 0, 20)} hi={sp.map((v) => Math.max(v, tot * 0.7))} l3={wf(scene, 1, 'three')} l4={wf(scene, 1, 'four')} />
      </Svg>
      <Chip x={900} y={400} start={0} end={14} color={VIO} soft size={56}>Zeno</Chip>
      <QCard x={700} y={112} w={1180} m={[wf(scene, 1, 'base'), wf(scene, 1, 'height'), at(scene, 2), at(scene, 3), wf(scene, 4, 'total')]} start={4} />
      <ChoiceRow x={700} y={665} pulses={pulses} start={10} gap={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.9;
  const sm = wf(scene, 0, 'smaller');
  const add = wf(scene, 0, 'add');
  return (
    <>
      <Svg>
        <FigA s={s} tx={-140} dims={0} />
        <Fg s={s} tx={-140}>
          <Seg x1={950} y1={760} x2={950} y2={240} color={GRN} w={10} p={ease(f, sm, 40)} />
          <path d="M920,285 L950,235 L980,285" fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, sm + 32, 8)} />
        </Fg>
      </Svg>
      <Label x={780} y={140} center={false} size={56} weight={900} color={C.ink} start={4}>What we want</Label>
      <Chip x={780} y={250} start={sm} color={GRN} soft size={50}>spheres get smaller toward the tip</Chip>
      <Eq x={780} y={430} start={add} tex={T`V_1 + V_2 + V_3 + \cdots`} size={84} />
      <Chip x={780} y={600} start={add + 24} color={VIO} size={60}>add them all, forever</Chip>
    </>
  );
};

// ---------- pause cards: the question stays up ----------
const SmallFigA: React.FC = () => <FigA s={0.36} tx={1358} ty={40} dims={0} />;
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <SmallFigA />
    </Svg>
    <QCard x={60} y={100} w={1190} />
    <ChoiceRow x={60} y={650} />
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

// ---------- solution 1 shared pieces (true-scale figure B) ----------
const BH = 480; // half base
const TOUCH = { x: 752, y: 416 };
const RightAngle: React.FC<{ o: number }> = ({ o }) => {
  const a = 26;
  const p0 = { x: TOUCH.x - 0.8 * a, y: TOUCH.y + 0.6 * a };
  const p1 = { x: p0.x - 0.6 * a, y: p0.y - 0.8 * a };
  const p2 = { x: TOUCH.x - 0.6 * a, y: TOUCH.y - 0.8 * a };
  return <path d={`M${p0.x},${p0.y} L${p1.x},${p1.y} L${p2.x},${p2.y}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />;
};
const Pill: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => (
  <Chip x={720} y={150} start={start} end={end} color={GRN} soft size={56}>
    <Tex tex={T`d = \dfrac{5}{3}\,r`} size={60} color={GRN} />
  </Chip>
);
/** A box around a result (appears with its last part). */
const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Dashed: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 22, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- sol1-slice ----------
const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = wf(scene, 0, 'slice');
  const each = wf(scene, 0, 'each');
  const t = ease(f, each + 4, 26);
  const g = mixG(GA, GB, t);
  const sweep = ease(f, sl, 36);
  const L1 = at(scene, 1);
  const eachHalf = wf(scene, 1, 'half');
  const six = wf(scene, 1, 'six');
  const four = wf(scene, 1, 'four', 0, 0, 1);
  const three = wf(scene, 1, 'three');
  const five = wf(scene, 1, 'five');
  const post = f > each + 30;
  return (
    <>
      <Svg>
        <Cone g={g} shade={1 - t} n={5} dots={1 - t} />
        {f >= sl && f < each + 10 && <rect x={200 + 360 * sweep - 9} y={g.ay - 10} width={18} height={g.by - g.ay + 40} rx={9} fill={VIO} opacity={0.35 * (1 - ease(f, each - 6, 12))} />}
        {f >= sl + 30 && <Seg x1={CX} y1={g.ay} x2={CX} y2={g.by} color={VIO} w={5} dash="12 10" o={ease(f, sl + 30, 10)} />}
        {post && (
          <>
            <polygon points={`${CX},${GB.ay} ${CX},${GB.by} ${CX + BH},${GB.by}`} fill={VIO} fillOpacity={0.16 * ease(f, eachHalf, 12)} />
            <Seg x1={CX - BH} y1={GB.by + 24} x2={CX + BH} y2={GB.by + 24} color={MET} w={5} o={ease(f, six, 8)} />
            <Tx x={CX} y={GB.by + 46} o={ease(f, six, 8)}>6</Tx>
            <Tx x={CX - 22} y={700} anchor="end" fill={VIO} o={ease(f, wf(scene, 1, 'height'), 8)}>4</Tx>
            <Tx x={CX + 270} y={GB.by - 26} fill={GRN} o={ease(f, three, 8)}>3</Tx>
            <Tx x={CX + 270} y={470} fill={C.ink} o={ease(f, five, 8)}>5</Tx>
          </>
        )}
      </Svg>
      <Win from={0} to={L1}>
        <Chip x={1150} y={300} start={sl} color={VIO} soft size={56}>slice through the tip</Chip>
        <Chip x={1150} y={430} start={wf(scene, 0, 'becomes')} color={GRN} soft size={56}>sphere → circle</Chip>
      </Win>
      <Win from={L1}>
        <EqSplit x={1150} y={300} size={96} parts={[[T`3,`, three], [T`4,`, four], [T`5`, five]]} />
        <Chip x={1150} y={470} start={five} color={C.ink} soft size={56}>slanted side: 5</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-rule ----------
const BFig: React.FC<{ n?: number; hi?: number[]; dots?: number; children?: React.ReactNode }> = ({ n = 4, hi, dots = 0, children }) => (
  <Svg>
    <Cone g={GB} shade={0} n={n} hi={hi} dots={dots} />
    {children}
  </Svg>
);
const CEN1 = { x: CX, y: 560 };
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cen = wf(scene, 0, 'centered');
  const rad = wf(scene, 0, 'radius');
  const ra = wf(scene, 0, 'right');
  const L2 = at(scene, 3);
  const tiny = wf(scene, 1, 'little');
  const tipAng = wf(scene, 1, 'tip angle');
  const rightAng = wf(scene, 1, 'right angle', 1);
  const has = at(scene, 2);
  const rot = ease(f, has, 26);
  const t3 = wf(scene, 2, 'three');
  const t4 = wf(scene, 2, 'four');
  const t5 = wf(scene, 2, 'five');
  const plays = wf(scene, 2, 'plays');
  const tip = wf(scene, 3, 'distance');
  const copyOut = L2 + 100;
  const flash = (st: number) => 1 + 0.6 * bump(f, st, 30);
  const AX = 1400;
  return (
    <>
      <BFig hi={[ease(f, 0, 12)]}>
        <circle cx={CEN1.x} cy={CEN1.y} r={10} fill={C.ink} opacity={ease(f, cen, 8)} />
        <Seg x1={CEN1.x} y1={CEN1.y} x2={TOUCH.x} y2={TOUCH.y} color={C.ink} w={7} p={ease(f, rad, 14)} />
        <g opacity={ease(f, ra, 8)} style={{ transformOrigin: `${TOUCH.x}px ${TOUCH.y}px`, transform: `scale(${flash(rightAng)})` }}><RightAngle o={1} /></g>
        <path d={`M${CX},${GB.ay + 90} A90,90 0 0 0 ${CX + 54},${GB.ay + 72}`} fill="none" stroke={VIO} strokeWidth={7 * flash(tipAng)} strokeLinecap="round" opacity={ease(f, tipAng, 8)} />
        {f >= tiny && (
          <polygon points={`${CX},${GB.ay} ${TOUCH.x},${TOUCH.y} ${CEN1.x},${CEN1.y}`} fill={GRN} fillOpacity={0.14 * ease(f, tiny, 10)} stroke={GRN} strokeWidth={7} strokeLinejoin="round" strokeOpacity={ease(f, tiny, 10)} />
        )}
        <Seg x1={CX} y1={GB.ay} x2={CX} y2={CEN1.y} color={GRN} w={11} p={ease(f, tip, 24)} />
        <Tx x={TOUCH.x - 64} y={TOUCH.y + 62} anchor="start" fill={C.ink} it o={ease(f, plays, 8)}>r</Tx>
        {f >= has && f < copyOut && (
          <g opacity={ease(f, has, 8) * (1 - ease(f, copyOut - 8, 8))}>
            <g transform={`rotate(${-36.87 * rot} ${AX} 160)`}>
              <polygon points={`${AX},160 ${AX},480 ${AX - 240},480`} fill={VIO} fillOpacity={0.16} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
            </g>
            <Tx x={AX + 127} y={548} fill={f >= plays ? C.ink : GRN} o={ease(f, t3, 8) * (rot > 0.95 ? 1 : 0)}>3</Tx>
            <Tx x={AX + 132} y={275} fill={VIO} o={ease(f, t4, 8) * (rot > 0.95 ? 1 : 0)}>4</Tx>
            <Tx x={AX - 54} y={372} fill={C.ink} o={ease(f, t5, 8) * (rot > 0.95 ? 1 : 0)}>5</Tx>
          </g>
        )}
      </BFig>
      <Pill start={wf(scene, 3, 'five')} />
    </>
  );
};

// ---------- sol1-first ----------
const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r0 = wf(scene, 0, 'r');
  const f4 = wf(scene, 0, 'four');
  const m = wf(scene, 0, 'minus');
  const wl = (p: string, sk = 0, nth = 0) => wf(scene, 1, p, sk, 0, nth);
  const w2 = (p: string) => wf(scene, 2, p);
  return (
    <>
      <BFig hi={[0.6]}>
        <circle cx={CEN1.x} cy={CEN1.y} r={10} fill={C.ink} />
        <Seg x1={CX} y1={GB.by} x2={CX} y2={CEN1.y} color={GRN} w={11} p={ease(f, r0, 20)} />
        <Tx x={CX + 30} y={700} anchor="start" fill={GRN} it o={ease(f, r0 + 10, 8)}>r</Tx>
        <Seg x1={CX} y1={CEN1.y} x2={CX} y2={GB.ay} color={VIO} w={11} p={ease(f, f4, 30)} />
        <Tx x={CX + 30} y={420} anchor="start" fill={VIO} o={ease(f, m, 8)}>4 − r</Tx>
      </BFig>
      <Pill start={-100} />
      <EqSplit x={1120} y={200} parts={[[T`4 - r`, wl('four')], [T`= \dfrac{5}{3}\,r`, wl('five')]]} />
      <Chip x={1590} y={222} start={wl('times')} color={VIO} soft size={52}>× 3</Chip>
      <EqSplit x={1120} y={360} parts={[[T`12 - 3r`, wl('twelve')], [T`= 5r`, wl('five', 0, 1)]]} />
      <EqSplit x={1120} y={470} parts={[[T`12`, w2('twelve')], [T`= 8r`, w2('eight')]]} />
      <EqSplit x={1146} y={630} parts={[[T`r =`, w2('and')], [T`\dfrac{3}{2}`, w2('three')]]} lastColor={OK} />
      <Boxed x={1120} y={602} w={290} h={196} start={w2('three')} />
    </>
  );
};

// ---------- sol1-second ----------
const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w0 = (p: string, sk = 0, nth = 0) => wf(scene, 0, p, sk, 0, nth);
  const w1 = (p: string) => wf(scene, 1, p);
  const w2 = (p: string) => wf(scene, 2, p);
  const w3 = (p: string, nth = 0) => wf(scene, 3, p, 0, 0, nth);
  const xAt = w0('x');
  const c2 = circlesFor(GB, 4)[1];
  return (
    <>
      <BFig hi={[0.5, f >= xAt ? 0.8 : 0]}>
        <circle cx={CEN1.x} cy={CEN1.y} r={10} fill={C.ink} />
        <Seg x1={CX} y1={GB.ay} x2={CX} y2={CEN1.y} color={GRN} w={11} />
        <Tx x={CX - 34} y={400} anchor="end" fill={GRN} o={ease(f, w0('five', 0, 1), 8)}>5/2</Tx>
        <circle cx={CX} cy={c2.cy} r={9} fill={C.ink} opacity={ease(f, xAt, 8)} />
        <Seg x1={CX} y1={c2.cy} x2={CX + c2.r} y2={c2.cy} color={VIO} w={7} p={ease(f, xAt, 12)} />
        <Tx x={CX + 22} y={c2.cy + 40} anchor="start" fill={VIO} it o={ease(f, xAt, 8)}>x</Tx>
        <Seg x1={CX} y1={c2.cy} x2={CX} y2={CEN1.y} color={VIO} w={11} p={ease(f, w1('centers'), 20)} />
        <Seg x1={CX - 16} y1={GB.ay} x2={CX - 16} y2={c2.cy} color={GRN} w={7} p={ease(f, w2('five thirds x'), 14)} />
      </BFig>
      <Pill start={-100} />
      <Eq x={330} y={125} start={w2('five thirds x')} tex={T`\dfrac{5}{3}\,x`} size={56} color={GRN} />
      <EqSplit x={1120} y={180} parts={[[T`d_1 = \dfrac{5}{3}`, w0('five')], [T`\cdot\, \dfrac{3}{2}`, w0('three')], [T`= \dfrac{5}{2}`, w0('five', 0, 1)]]} />
      <Eq x={600} y={450} start={w1('three')} tex={T`\dfrac{3}{2} + x`} size={56} color={VIO} />
      <EqSplit x={1120} y={340} parts={[[T`\dfrac{5}{2} - \dfrac{5}{3}\,x`, w2('five')], [T`= \dfrac{3}{2} + x`, w2('equals')]]} />
      <EqSplit x={1120} y={500} parts={[[T`x =`, w3('x')], [T`\dfrac{3}{8}`, w3('three')]]} lastColor={OK} />
      <Chip x={1120} y={650} start={w3('one')} color={GRN} soft size={50}>
        <Tex tex={T`\dfrac{3}{8} = \dfrac{1}{4}\cdot\dfrac{3}{2}`} size={56} color={GRN} />
      </Chip>
    </>
  );
};

// ---------- sol1-chain ----------
const Chain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = wf(scene, 0, 'shrunk');
  const ev = wf(scene, 0, 'every');
  const qd = wf(scene, 0, 'quarter');
  const e1 = ease(f, sh, 30);
  const e2 = ease(f, ev, 26);
  const sc = Math.pow(4, -(e1 + e2));
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const w1 = (p: string) => wf(scene, 1, p);
  const w2 = (p: string, nth = 0) => wf(scene, 2, p, 0, 0, nth);
  const ghostOp = f >= sh ? ease(f, sh, 6) * (1 - ease(f, L1 - 14, 12)) : 0;
  return (
    <>
      <BFig n={4} hi={[ease(f, L2, 10) * 0.8]}>
        {ghostOp > 0 && (
          <g opacity={ghostOp} transform={`translate(${CX} ${GB.ay}) scale(${sc}) translate(${-CX} ${-GB.ay})`}>
            <polygon points={`${CX},${GB.ay} ${CX - BH},${GB.by} ${CX + BH},${GB.by}`} fill="none" stroke={AMB} strokeWidth={6 / sc} strokeLinejoin="round" />
            <circle cx={CX} cy={560} r={240} fill={AMB} fillOpacity={0.18} stroke={AMB} strokeWidth={6 / sc} />
          </g>
        )}
      </BFig>
      <Eq x={780} y={290} start={qd} end={L1 + 60} tex={T`\times \dfrac{1}{4}`} size={56} color={AMB} />
      <Eq x={720} y={150} start={qd + 6} end={L1 + 60} tex={T`\times \dfrac{1}{4}`} size={56} color={AMB} />
      <EqSplit x={1120} y={190} parts={[[T`\left(\dfrac{1}{4}\right)^3`, w1('quarter')], [T`= \dfrac{1}{64}`, w1('sixty-fourth')]]} />
      <Eq x={1120} y={370} start={w2('four')} tex={T`V_1 = \dfrac{4}{3}\pi\left(\dfrac{3}{2}\right)^3`} />
      <EqSplit x={1120} y={570} parts={[[T`V_1 =`, w2('nine') - 4], [T`\dfrac{9\pi}{2}`, w2('nine')]]} />
    </>
  );
};

// ---------- sol1-sum ----------
const Bracket: React.FC<{ x: number; y1: number; y2: number; start: number; side?: 1 | -1 }> = ({ x, y1, y2, start, side = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  return <path d={`M${x - 16 * side},${y1} H${x} V${y1 + (y2 - y1) * p} H${x - 16 * side}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" opacity={p > 0 ? 1 : 0} />;
};
const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w0 = (p: string) => wf(scene, 0, p);
  const w1 = (p: string, nth = 0) => wf(scene, 1, p, 0, 0, nth);
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const S = 0.8;
  return (
    <>
      <Svg>
        <Fg s={S}>
          <Cone g={GB} shade={0} n={4} dots={0} />
          <Bracket x={1075} y1={GB.ay} y2={GB.by} start={w0('total')} />
          <Tx x={1100} y={480} s={S} anchor="start" fill={VIO} it o={ease(f, w0('t'), 8)}>T</Tx>
          <Bracket x={740} y1={190} y2={322} start={w0('everything')} />
        </Fg>
      </Svg>
      <Eq x={622} y={150} start={w0('over')} tex={T`\dfrac{T}{64}`} size={56} color={VIO} />
      <EqSplit x={940} y={150} parts={[[T`T =`, w1('t')], [T`\dfrac{9\pi}{2}`, w1('nine')], [T`+ \dfrac{T}{64}`, w1('plus')]]} />
      <EqSplit x={940} y={330} parts={[[T`\dfrac{63}{64}\,T`, w1('sixty-three')], [T`= \dfrac{9\pi}{2}`, w1('nine', 1)]]} />
      <EqSplit x={940} y={510} parts={[[T`T =`, L2 + 4], [T`\dfrac{32\pi}{7}`, L3 + 2]]} lastColor={OK} />
      <Dashed x={1076} y={508} w={240} h={120} start={L2 + 8} end={L3} />
      <ChoiceRow x={90} y={690} start={L2 + 20} greenAt={L3 + 2} gap={14} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const hgt = w(3, 'height');
  const L6 = at(scene, 6);
  const L7 = at(scene, 7);
  const ghost = w(5, 'big');
  const gp = ease(f, ghost, 26);
  const gs = 1 - 0.75 * gp;
  const c2 = circlesFor(GB, 4)[1];
  return (
    <>
      <Svg>
        <polygon points={`${CX},${GB.ay} ${CX - BH},${GB.by} ${CX + BH},${GB.by}`} fill={VIO} fillOpacity={0.1 * ease(f, w(1, 'area'), 12)} />
        <Cone g={GB} shade={0} n={4} hi={[0, f >= L6 ? bump(f, L6 + 2, 60) : 0]} dots={0} />
        {/* L2: line at the first sphere's top, with the height */}
        <Seg x1={CX - 130} y1={320} x2={CX + 130} y2={320} color={AMB} w={7} o={ease(f, hgt, 10)} />
        <Seg x1={CX} y1={GB.by} x2={CX} y2={320} color={AMB} w={7} dash="14 10" p={ease(f, hgt, 24)} />
        <Tx x={CX + 28} y={680} anchor="start" fill={AMB} o={ease(f, hgt + 6, 8)}>3</Tx>
        {/* L3: the tiny cone above the slice */}
        {f >= at(scene, 4) && (
          <polygon points={`${CX},${GB.ay} ${CX - 120},320 ${CX + 120},320`} fill={AMB} fillOpacity={0.18 * ease(f, w(4, 'tiny'), 10)} stroke={AMB} strokeWidth={6} strokeLinejoin="round" strokeOpacity={ease(f, w(4, 'tiny'), 10)} />
        )}
        <Seg x1={700} y1={GB.ay} x2={700} y2={320} color={AMB} w={7} o={ease(f, w(4, 'one'), 8)} />
        <Tx x={730} y={255} anchor="start" fill={AMB} o={ease(f, w(4, 'one'), 8)}>1</Tx>
        <Tx x={CX - 22} y={700} anchor="end" fill={VIO} o={ease(f, w(4, 'four'), 8)}>4</Tx>
        {f >= ghost && f < L6 + 40 && (
          <g opacity={ease(f, ghost, 6) * (1 - ease(f, L6 + 20, 20))} transform={`translate(${CX} ${GB.ay}) scale(${gs}) translate(${-CX} ${-GB.ay})`}>
            <polygon points={`${CX},${GB.ay} ${CX - BH},${GB.by} ${CX + BH},${GB.by}`} fill="none" stroke={VIO} strokeWidth={6 / gs} strokeDasharray={`${14 / gs} ${10 / gs}`} strokeLinejoin="round" />
          </g>
        )}
        {f >= L6 && <circle cx={CX} cy={c2.cy} r={c2.r + 8} fill="none" stroke={VIO} strokeWidth={9} opacity={ease(f, L6, 8)} />}
      </Svg>
      <Win from={0} to={at(scene, 4)}>
        <EqSplit x={1120} y={150} parts={[[T`r = \dfrac{\text{area}}{\text{half perimeter}}`, w(1, 'radius')]]} size={56} />
        <EqSplit x={1120} y={310} parts={[[T`\text{area} = \dfrac{1}{2}\cdot 6\cdot 4`, w(1, 'half', 1)], [T`= 12`, w(1, 'twelve')]]} size={56} />
        <EqSplit x={1120} y={480} parts={[[T`\dfrac{5+5+6}{2}`, w(2, 'five')], [T`= 8`, w(2, 'eight')]]} size={56} />
        <EqSplit x={1120} y={650} parts={[[T`r = \dfrac{12}{8}`, w(2, 'twelve')], [T`= \dfrac{3}{2}`, w(3, 'three')]]} />
      </Win>
      <Win from={at(scene, 4)} to={L7}>
        <EqSplit x={1120} y={150} parts={[[T`4 - 3`, w(4, 'four')], [T`= 1`, w(4, 'one')]]} />
        <EqSplit x={1120} y={290} parts={[[T`\dfrac{1}{4}`, w(5, 'quarter')], [T`\times\, 4`, w(5, 'four')], [T`= 1`, w(5, 'four') + 8]]} />
        <Eq x={1120} y={450} start={w(6, 'one')} tex={T`\text{ratio} = \dfrac{1}{4}`} color={VIO} />
        <Label x={1120} y={600} center={false} size={52} color={GRN} start={w(6, 'so')}>no equation needed</Label>
      </Win>
      <Win from={L7}>
        <EqSplit x={1120} y={170} parts={[[T`T =`, w(7, 'first')], [T`\dfrac{9\pi}{2}`, w(7, 'first') + 6], [T`\div \big( 1 -`, w(7, 'one')], [T`\dfrac{1}{64} \big)`, w(7, 'sixty-fourth') - 4]]} size={56} />
        <EqSplit x={1120} y={340} parts={[[T`T =`, w(7, 'thirty-two')], [T`\dfrac{32\pi}{7}`, w(7, 'thirty-two') + 6]]} lastColor={OK} />
        <Card x={1100} y={540} w={780} h={250} start={w(8, 'when', 1)} color={GRN} />
        <Label x={1130} y={560} center={false} w={720} size={52} weight={800} color={C.ink} start={w(8, 'when', 1)}>Pick it when a slice leaves a smaller copy of the whole shape.</Label>
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- traps ----------
const TS = 0.8;
const SX1 = 350; // strike x offsets (px from the row's left edge) over the struck fraction
const SX2 = 385;
const TFig: React.FC<{ hi?: number[]; op?: number[]; children?: React.ReactNode }> = ({ hi, op, children }) => (
  <Svg>
    <Fg s={TS} tx={40} ty={50}>
      <Cone g={GB} shade={0} n={4} hi={hi} op={op} dots={0} />
      {children}
    </Fg>
  </Svg>
);
const TCard: React.FC<{ start: number; end?: number; h: number }> = ({ start, end, h }) => <Card x={940} y={110} w={940} h={h} start={start} end={end} />;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const W = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const ce = (i: number) => (i < 3 ? L[i + 1] : INF);
  const eq = { x: 980 };
  return (
    <>
      <TFig hi={f < L[1] ? [0.9, ease(f, W(0, 'still'), 10)] : f < L[2] ? [0, bump(f, W(1, 'one', 1), 60)] : f < L[3] ? [0, bump(f, W(2, 'one'), 60)] : [0, 0.9 * ease(f, W(3, 'second'), 10)]}>
        <Tx x={700} y={252} s={TS} anchor="start" fill={GRN} o={ease(f, W(0, 'still'), 8) * (f < L[1] ? 1 : 0)}>still count</Tx>
      </TFig>
      {/* A */}
      <Win from={L[0]} to={ce(0)}>
        <TCard start={L[0]} h={340} />
        <Win from={W(0, 'nine')}><Chip1 abs x={980} y={140} i={0} size={52} color={RED} /></Win>
        <Label x={980} y={300} center={false} size={52} color={RED} start={W(0, 'only')}>only sphere 1 counted ✗</Label>
        <Label x={980} y={380} center={false} size={52} color={GRN} start={W(0, 'tiny')}>the tiny ones still add</Label>
      </Win>
      {/* C */}
      <Win from={L[1]} to={ce(1)}>
        <TCard start={L[1]} h={490} />
        <Win from={W(1, 'thirty-six')}><Chip1 abs x={980} y={140} i={2} size={52} color={RED} /></Win>
        <Eq x={eq.x} y={300} start={W(1, 'one')} tex={T`\text{radius ratio } ${rc(T`\dfrac{1}{2}`)}`} color={C.ink} />
        <Strike x={eq.x + SX1} y={372} w={70} start={W(1, 'real')} />
        <Eq x={eq.x} y={430} start={W(1, 'one', 1)} tex={T`\text{real ratio } \dfrac{1}{4}`} color={OK} />
      </Win>
      {/* D */}
      <Win from={L[2]} to={ce(2)}>
        <TCard start={L[2]} h={530} />
        <Win from={W(2, 'six')}><Chip1 abs x={980} y={140} i={3} size={52} color={RED} /></Win>
        <Chip x={1330} y={146} start={W(2, 'zeno')} color={VIO} soft size={52}>Zeno</Chip>
        <Eq x={eq.x} y={300} start={W(2, 'one')} tex={T`\text{volume ratio } ${rc(T`\dfrac{1}{4}`)}`} color={C.ink} />
        <Strike x={eq.x + SX2} y={372} w={70} start={W(2, 'really')} />
        <Eq x={eq.x} y={450} start={W(2, 'sixty-four') - 8} tex={T`\text{real ratio } \dfrac{1}{64}`} color={OK} />
      </Win>
      {/* E */}
      <Win from={L[3]} to={INF}>
        <TCard start={L[3]} h={600} />
        <Win from={W(3, 'nine')}><Chip1 abs x={980} y={140} i={4} size={52} color={RED} /></Win>
        <TwoCircles start={W(3, 'doubles')} real={W(3, 'second')} strike={W(3, 'big')} />
      </Win>
    </>
  );
};
const TwoCircles: React.FC<{ start: number; real: number; strike: number }> = ({ start, real, strike }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={ease(f, start, 10)}>
          <circle cx={1070} cy={470} r={70} fill={GRN} fillOpacity={0.25} stroke={GRN} strokeWidth={5} />
          <circle cx={1210} cy={470} r={70} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={5} strokeDasharray="12 8" />
        </g>
        <g opacity={ease(f, real, 10)}>
          <circle cx={1560} cy={470} r={70} fill={GRN} fillOpacity={0.25} stroke={GRN} strokeWidth={5} />
          <circle cx={1668} cy={502} r={17.5} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={4} />
        </g>
        <g opacity={ease(f, strike, 8)}>
          <line x1={1000} y1={540} x2={1280} y2={400} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </g>
      </svg>
      <Label x={1140} y={580} start={start + 20} size={52} color={RED}>as big?</Label>
      <Label x={1620} y={580} start={real + 10} size={52} color={OK}>really</Label>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; m?: number }> = ({ x, y, w, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Base radius 4, height 3. The spheres stack the same way, forever. What is the total {mk(m, 'surface area')} of all the spheres?
    </div>
  );
};
const VarQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = wf(scene, 0, 'base');
  const l1h = wf(scene, 0, 'height');
  const sa = wf(scene, 1, 'surface');
  const sp = bump(f, sa, 60);
  return (
    <>
      <Svg>
        <Cone g={GC} shade={0} n={4} hi={[sp, sp, sp * 0.8, sp * 0.8]} dots={0} />
        <Seg x1={CX} y1={GC.by} x2={CX + GC.hb} y2={GC.by} dash="12 10" w={5} o={ease(f, l1, 8)} />
        <Seg x1={CX} y1={GC.ay} x2={CX} y2={GC.by} dash="12 10" w={5} o={ease(f, l1h, 8)} />
        <Tx x={CX + 250} y={GC.by - 24} fill={GRN} o={ease(f, wf(scene, 0, 'four'), 8)}>4</Tx>
        <Tx x={CX - 30} y={700} anchor="end" fill={VIO} o={ease(f, wf(scene, 0, 'three'), 8)}>3</Tx>
      </Svg>
      <Chip x={1120} y={120} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VQ x={1120} y={240} w={760} m={sa} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fg s={0.36} tx={1358} ty={0}>
        <Cone g={GC} shade={0} n={4} dots={0} />
      </Fg>
    </Svg>
    <VQ x={60} y={120} w={1190} />
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

const VarA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mixG(GC, GD, ease(f, 4, 26));
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L2 = at(scene, 2);
  const L4 = at(scene, 4);
  const L5 = at(scene, 5);
  const L6 = at(scene, 6);
  const L7 = at(scene, 7);
  const end = lineEnd(scene, 7);
  const c1 = circlesFor(GD, 4)[0];
  const top1 = c1.cy - c1.r;
  const hgt = w(2, 'height');
  const tinyH = 466.7 - 425;
  return (
    <>
      <Svg>
        <Cone g={g} shade={0} n={4} hi={[f >= L4 ? bump(f, L4, 90) : 0, f >= L5 ? bump(f, L5, 90) : 0]} dots={0} />
        <Seg x1={CX - GD.hb} y1={GD.by + 24} x2={CX + GD.hb} y2={GD.by + 24} o={ease(f, w(0, 'eight'), 8)} />
        <Tx x={CX} y={GD.by + 46} o={ease(f, w(0, 'eight'), 8)}>8</Tx>
        <Tx x={845} y={585} anchor="start" fill={C.ink} o={ease(f, w(0, 'five'), 8)}>5</Tx>
        <Seg x1={CX - 150} y1={top1} x2={CX + 150} y2={top1} color={AMB} w={7} o={ease(f, hgt, 10)} />
        <Seg x1={CX} y1={GD.by} x2={CX} y2={top1} color={AMB} w={7} dash="14 10" p={ease(f, hgt, 24)} />
        {f >= L2 && <polygon points={`${CX},${GD.ay} ${CX - tinyH * (500 / 375)},${top1} ${CX + tinyH * (500 / 375)},${top1}`} fill={AMB} fillOpacity={0.3 * ease(f, w(2, 'tiny'), 10)} stroke={AMB} strokeWidth={6} strokeLinejoin="round" strokeOpacity={ease(f, w(2, 'tiny'), 10)} />}
        <Seg x1={700} y1={GD.ay} x2={700} y2={top1} color={AMB} w={7} o={ease(f, w(2, 'one'), 8)} />
      </Svg>
      <Chip x={60} y={150} start={w(0, 'area')} color={VIO} soft size={52}>area 12</Chip>
      <Chip x={60} y={250} start={w(1, 'half')} color={VIO} soft size={52}>half perimeter 9</Chip>
      <Eq x={612} y={560} start={w(2, 'eight')} tex={T`\dfrac{8}{3}`} size={56} color={AMB} />
      <Eq x={722} y={340} start={w(2, 'one')} tex={T`\dfrac{1}{3}`} size={56} color={AMB} />
      <EqSplit x={1120} y={150} end={L4} parts={[[T`r = \dfrac{12}{9}`, w(1, 'radius')], [T`= \dfrac{4}{3}`, w(1, 'four')]]} />
      <EqSplit x={1120} y={325} end={L4} parts={[[T`\dfrac{1}{9}`, w(2, 'ninth')], [T`= \dfrac{1}{3} \div 3`, w(2, 'of')]]} />
      <EqSplit x={1120} y={500} end={L4} parts={[[T`\left(\dfrac{1}{9}\right)^2`, w(3, 'one')], [T`= \dfrac{1}{81}`, w(3, 'eighty-one')]]} />
      <EqSplit x={1120} y={150} parts={[[T`S_1 = 4\pi`, w(4, 'four')], [T`\cdot \dfrac{16}{9}`, w(4, 'sixteen')], [T`= \dfrac{64\pi}{9}`, w(4, 'sixty-four')]]} />
      <EqSplit x={1120} y={310} parts={[[T`S = \dfrac{64\pi}{9}`, w(5, 'divide')], [T`\div \left(1 - \dfrac{1}{81}\right)`, w(5, 'minus')]]} />
      <EqSplit x={1120} y={480} parts={[[T`=\dfrac{64\pi}{9}`, w(5, 'which')], [T`\div \dfrac{80}{81}`, w(5, 'eighty')]]} />
      <EqSplit x={1120} y={650} parts={[[T`S =`, L6 + 30], [T`\dfrac{36\pi}{5}`, L7 + 2]]} lastColor={OK} />
      <Dashed x={1250} y={648} w={250} h={112} start={L6 + 34} end={L7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Svg>
        <Fg s={0.5} tx={40} ty={240} o={ease(f, 0, 12)}>
          <Cone g={GB} shade={0} n={4} dots={0} />
        </Fg>
      </Svg>
      <Win from={0} to={at(scene, 1)}>
        <Card x={680} y={230} w={1200} h={290} start={w(0, 'spheres')} color={GRN} />
        <Label x={720} y={262} center={false} w={1120} size={60} weight={900} start={w(0, 'spheres')}>Spheres in a cone = one picture, shrunk again and again by the same ratio.</Label>
      </Win>
      <Win from={at(scene, 1)} to={L2}>
        <Chip x={680} y={180} start={w(1, 'find')} color={GRN} size={60}>1  Find the ratio</Chip>
        <Chip x={680} y={330} start={w(1, 'cube')} color={VIO} size={60}>2  Cube it for volume</Chip>
        <Chip x={680} y={480} start={w(1, 'add')} color={AMB} size={60}>3  Total = first ÷ (1 − cube)</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-slice': Slice,
  'sol1-rule': Rule,
  'sol1-first': First,
  'sol1-second': Second,
  'sol1-chain': Chain,
  'sol1-sum': Sum,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VarQ,
  try2: Pause2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale cone with glowing spheres. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="u" style={{ color: RED }}>6π?</span>]}>
    <svg width={560} height={650} viewBox="236 110 648 760">
      <Defs />
      <Cone g={GA} shade={1} n={5} hi={[0.6, 0.7, 0.8, 0.9, 1]} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void CTX;
void sq;
