import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-midpoints-shaded-inside-abcd';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const GRN_T = 'rgba(12, 194, 129, 0.30)';
const VIO_T = 'rgba(123, 97, 255, 0.28)';
const RED_T = 'rgba(239, 67, 67, 0.20)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: parts.every(([t]) => typeof t === 'string') ? 0 : 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(52, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={`{}${t}{}`} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 110, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the grid figure (true unit grid: the grid IS the data) ----------
type Pt = [number, number];
type Geo = { ox: number; oy: number; u: number; n: number };
const G6: Geo = { ox: 1100, oy: 770, u: 100, n: 6 }; // main figure: 600 px box, x 1100-1700, y 190-790
const G6P: Geo = { ox: 1390, oy: 600, u: 70, n: 6 }; // pause card figure: 420 px box
const G8: Geo = { ox: 1100, oy: 770, u: 75, n: 8 }; // variant: 8 by 8, also 600 px
const G8P: Geo = { ox: 1370, oy: 600, u: 52.5, n: 8 };
const X = (g: Geo, x: number) => g.ox + x * g.u;
const Y = (g: Geo, y: number) => g.oy - y * g.u;
const pts = (g: Geo, P: Pt[]) => P.map(([x, y]) => `${X(g, x)},${Y(g, y)}`).join(' ');

const A: Pt = [0, 0], B: Pt = [6, 2], Cc: Pt = [5, 6], D: Pt = [1, 4];
const ABCD: Pt[] = [A, B, Cc, D];
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const MID = ABCD.map((p, i) => mid(p, ABCD[(i + 1) % 4])); // AB, BC, CD, DA
const [M1, M2, M3, M4] = MID;
const NAC = mid(A, Cc);
const VAR: Pt[] = [[4, 0], [8, 4], [2, 8], [0, 2]];
const VMID = VAR.map((p, i) => mid(p, VAR[(i + 1) % 4]));

type It =
  | { k: 'poly'; P: Pt[]; s: number; e?: number; fill?: string; stroke?: string; sw?: number; dash?: string }
  | { k: 'seg'; a: Pt; b: Pt; s: number; e?: number; c: string; sw?: number; d?: number; dash?: string }
  | { k: 'dot'; p: Pt; s: number; e?: number; c: string; r?: number }
  | { k: 'txt'; p: Pt; dx?: number; dy?: number; t: string; s: number; e?: number; sz?: number; c?: string }
  | { k: 'pulse'; P: Pt[]; s: number };

const Fig: React.FC<{ g: Geo; items: It[]; gs?: number }> = ({ g, items, gs = -99 }) => {
  const f = useCurrentFrame();
  const vis = (s: number, e = INF) => ease(f, s, 8) * (1 - ease(f, e - 7, 7));
  const side = g.n * g.u;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
      <g opacity={ease(f, gs, 8)}>
        <rect x={g.ox} y={g.oy - side} width={side} height={side} fill="#fff" />
        {Array.from({ length: g.n + 1 }, (_, i) => (
          <g key={i}>
            <line x1={g.ox + i * g.u} y1={g.oy - side} x2={g.ox + i * g.u} y2={g.oy} stroke="#d3d8e6" strokeWidth={3} />
            <line x1={g.ox} y1={g.oy - i * g.u} x2={g.ox + side} y2={g.oy - i * g.u} stroke="#d3d8e6" strokeWidth={3} />
          </g>
        ))}
        <rect x={g.ox} y={g.oy - side} width={side} height={side} fill="none" stroke="#aab2c8" strokeWidth={5} />
      </g>
      {items.map((it, i) => {
        if (it.k === 'poly') {
          const o = vis(it.s, it.e);
          return o > 0 && <polygon key={i} points={pts(g, it.P)} fill={it.fill ?? 'none'} stroke={it.stroke ?? 'none'} strokeWidth={it.sw ?? 6} strokeLinejoin="round" strokeDasharray={it.dash} opacity={o} />;
        }
        if (it.k === 'seg') {
          const o = vis(it.s, it.e);
          const p = ease(f, it.s, it.d ?? 12);
          return o > 0 && <line key={i} x1={X(g, it.a[0])} y1={Y(g, it.a[1])} x2={X(g, it.a[0] + (it.b[0] - it.a[0]) * p)} y2={Y(g, it.a[1] + (it.b[1] - it.a[1]) * p)} stroke={it.c} strokeWidth={it.sw ?? 8} strokeLinecap="round" strokeDasharray={it.dash} opacity={(1 - ease(f, (it.e ?? INF) - 7, 7))} />;
        }
        if (it.k === 'dot') {
          const o = vis(it.s, it.e);
          return o > 0 && <circle key={i} cx={X(g, it.p[0])} cy={Y(g, it.p[1])} r={(it.r ?? 15) * Math.min(1.2, pop(f, it.s))} fill={it.c} stroke="#fff" strokeWidth={4} opacity={1 - ease(f, (it.e ?? INF) - 7, 7)} />;
        }
        if (it.k === 'txt') {
          const o = vis(it.s, it.e);
          return o > 0 && <text key={i} x={X(g, it.p[0]) + (it.dx ?? 0)} y={Y(g, it.p[1]) + (it.dy ?? 0)} textAnchor="middle" dominantBaseline="central" fontSize={it.sz ?? 52} fontWeight={900} fill={it.c ?? INK} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={o}>{it.t}</text>;
        }
        const pl = f >= it.s && f < it.s + 28 ? Math.sin((Math.PI * (f - it.s)) / 28) : 0;
        return pl > 0 && <polygon key={i} points={pts(g, it.P)} fill="rgba(245,159,10,0.55)" opacity={pl} />;
      })}
    </svg>
  );
};

const outline = (s = -99, e = INF, c = INK, sw = 8): It => ({ k: 'poly', P: ABCD, s, e, stroke: c, sw });
const shade = (s = -99, e = INF, fill = GRN_T): It => ({ k: 'poly', P: MID, s, e, fill, stroke: GRN, sw: 5 });
const dots = (s = -99, e = INF, gap = 0): It[] => MID.map((p, i) => ({ k: 'dot', p, s: s + i * gap, e, c: GRN }));
const LET: [string, Pt, number, number][] = [['A', A, -36, 36], ['B', B, 42, 0], ['C', Cc, 0, -42], ['D', D, -42, 0]];
const letters = (s: number | number[] = -99, e = INF): It[] => LET.map(([t, p, dx, dy], i) => ({ k: 'txt', p, dx, dy, t, s: Array.isArray(s) ? s[i] : s, e, c: VIO }));
const corner = (P: Pt[], s: number, e = INF, fill = VIO_T): It => ({ k: 'poly', P, s, e, fill, stroke: VIO, sw: 4 });
const CB: Pt[] = [M1, B, M2], CD: Pt[] = [M3, D, M4], CA: Pt[] = [M4, A, M1], CC: Pt[] = [M2, Cc, M3];

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 170, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  // not lib Mark: its weight change re-wraps this card
  const mk = (on: number, c: string) => <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{c}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Quadrilateral <Tex tex="ABCD" size={sz} /> is drawn on a grid of unit squares. The shaded quadrilateral {mk(m1, 'joins the midpoints')} of the sides of <Tex tex="ABCD" size={sz} />. {mk(m2, 'What is the area')} of the shaded quadrilateral?
    </div>
  );
};
const LETS = ['A', 'B', 'C', 'D', 'E'];
const VALS = ['10', '12', '15', '20', '40'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LETS[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t4 = wf(scene, 0, 'four');
  const tMid = wf(scene, 0, 'midpoints');
  const tSh = wf(scene, 0, 'shaded');
  const tCover = wf(scene, 0, 'cover');
  return (
    <>
      <Fig g={G6} items={[outline(), ...dots(t4 + 4, INF, 7), shade(tSh), ...letters()]} />
      <Chip x={60} y={330} start={tMid - 6} color={GRN} size={60}>4 midpoints</Chip>
      <Label x={60} y={520} center={false} start={tCover - 10} size={72} weight={900} color={INK}>Shaded area = ?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const abcd = sq(scene, 1, 'a b c d', 'quadrilateral');
  const mids = wf(scene, 2, 'midpoints');
  const sides = wf(scene, 2, 'sides');
  return (
    <>
      <QCard w={960} sz={48} m1={mids} m2={L3} />
      <ChoiceRow x={60} y={620} />
      <Fig g={G6} items={[
        { k: 'poly', P: ABCD, s: wf(scene, 1, 'quadrilateral'), stroke: INK, sw: 8 },
        ...letters(abcd),
        ...dots(mids, INF, 7),
        ...MID.map((p, i): It => ({ k: 'seg', a: p, b: MID[(i + 1) % 4], s: sides + i * 12, c: GRN, sw: 8, d: 12 })),
        shade(wf(scene, 2, 'shaded')),
      ]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const half = wf(scene, 0, 'halfway');
  const slant = wf(scene, 1, 'slanted');
  const cut = wf(scene, 1, 'cut');
  const sqr = (x: number, y: number): Pt[] => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
  const cells: Pt[][] = [sqr(3, 1), sqr(4, 2), sqr(4, 3), sqr(5, 3), sqr(0, 2), sqr(3, 4)];
  const ab = mid(A, B);
  return (
    <>
      <QCard w={960} sz={48} />
      <ChoiceRow x={60} y={620} />
      <Chip x={60} y={740} start={half - 4} color={GRN} soft size={52}>midpoint = halfway</Chip>
      <Fig g={G6} items={[
        outline(), ...letters(), shade(), ...dots(),
        { k: 'seg', a: A, b: ab, s: half, c: VIO, sw: 12, d: 10 }, { k: 'seg', a: ab, b: B, s: half + 8, c: GRN, sw: 12, d: 10 },
        { k: 'seg', a: [1.5 + 0.057, 0.5 - 0.171], b: [1.5 - 0.057, 0.5 + 0.171], s: half + 4, c: INK, sw: 9, d: 6 },
        { k: 'seg', a: [4.5 + 0.057, 1.5 - 0.171], b: [4.5 - 0.057, 1.5 + 0.171], s: half + 10, c: INK, sw: 9, d: 6 },
        ...cells.map((P, i): It => ({ k: 'pulse', P, s: cut + i * 8 })),
        ...MID.map((p, i): It => ({ k: 'seg', a: p, b: MID[(i + 1) % 4], s: slant + i * 5, c: RED, sw: 10, d: 8, e: cut + 70 })),
      ]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Countdown scene={scene} seconds={5} x={290} y={440} tick={TICK} />
    <QCard x={560} y={170} w={750} sz={48} />
    <ChoiceRow x={560} y={730} />
    <Fig g={G6P} items={[outline(), ...letters().map((l) => (l.k === 'txt' ? { ...l, sz: 48 } : l)), shade(), ...dots()]} />
  </>
);

// ---------- solution 1: big shape first ----------
const TRI: [Pt[], Pt, string][] = [
  [[A, [6, 0], B], [4, 0.6], '6'],
  [[B, [6, 6], Cc], [5.62, 5.4], '2'],
  [[Cc, [1, 6], D], [2.35, 5.4], '4'],
  [[A, [0, 4], D], [0.36, 3.3], '2'],
  [[[0, 4], [1, 4], [1, 6], [0, 6]], [0.5, 5], '2'],
];
const Box: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (i < 8 ? at(scene, i) : INF));
  const b = sq(scene, 1, 'six six thirty');
  const piece = [
    sq(scene, 2, 'half six two six', 'triangle'),
    sq(scene, 3, 'half one four two', 'triangle'),
    sq(scene, 4, 'half four two four', 'triangle'),
    sq(scene, 5, 'half one four two', 'triangle'),
    sq(scene, 6, 'one two two', 'rectangle'),
  ];
  const calc = [
    [T`\dfrac12`, T`\times 6`, T`\times 2 =`, T`6`],
    [T`\dfrac12`, T`\times 1`, T`\times 4 =`, T`2`],
    [T`\dfrac12`, T`\times 4`, T`\times 2 =`, T`4`],
    [T`\dfrac12`, T`\times 1`, T`\times 4 =`, T`2`],
    [T`1`, T`\times 2 =`, T`2`],
  ];
  const sumParts: Part[] = [
    [T`6`, piece[0][3]], [T`+ 2`, piece[1][3]], [T`+ 4`, piece[2][3]], [T`+ 2`, piece[3][3]], [T`+ 2`, piece[4][2]],
    [T`= 16`, wf(scene, 7, 'sixteen')],
  ];
  const sub = sq(scene, 7, 'thirty minus sixteen twenty', 'outside');
  const items: It[] = [
    outline(0, INF, INK, 9),
    shade(-99, INF, 'rgba(12,194,129,0.10)'),
    ...letters().map((l) => (l.k === 'txt' && l.t === 'D' ? { ...l, dx: 44, dy: 26 } : l)), // inside: the cut lines meet at D
    { k: 'poly', P: [[0, 0], [6, 0], [6, 6], [0, 6]], s: wf(scene, 1, 'box'), stroke: VIO, sw: 10 },
    ...TRI.flatMap(([P, c, t], i): It[] => [
      { k: 'poly', P, s: piece[i][0] - 3, fill: RED_T, stroke: RED, sw: 5, dash: '14 10' },
      { k: 'txt', p: c, t, s: piece[i][piece[i].length - 1], sz: 56, c: RED },
    ]),
  ];
  return (
    <>
      <Fig g={G6} items={items} />
      <EqSplit x={60} y={190} parts={[[T`6`, b[0]], [T`\times 6 =`, b[1]], [T`36`, b[2]]]} />
      {calc.map((c, i) => (
        <EqSplit key={i} x={60} y={300} end={L[i + 3]} parts={c.map((t, j): Part => [t, piece[i][j]])} />
      ))}
      <EqSplit x={60} y={530} parts={sumParts} size={60} />
      <EqSplit x={60} y={650} parts={[[T`36 -`, sub[0]], [T`16 =`, sub[2]], [T`20`, sub[3]]]} lastColor={OK} />
      <Label x={60} y={770} center={false} start={wf(scene, 7, 'area', 0, 0, 0)} size={56} color={GRN}>area of ABCD</Label>
    </>
  );
};

const Half: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const draw0 = wf(scene, 0, 'draw');
  const white1 = wf(scene, 1, 'white');
  const half1 = wf(scene, 1, 'half');
  const half2 = wf(scene, 2, 'half');
  const q2 = wf(scene, 2, 'quarter');
  const white3 = wf(scene, 3, 'white');
  const q3 = wf(scene, 3, 'quarter');
  const q3b = wf(scene, 3, 'quarter', 0, 0, 1);
  const so3 = wf(scene, 3, 'so');
  const draw4 = wf(scene, 4, 'draw');
  const cor4 = wf(scene, 4, 'corners');
  const q4 = wf(scene, 4, 'quarter');
  const q5 = wf(scene, 5, 'quarter');
  const plus5 = wf(scene, 5, 'plus');
  const q5b = wf(scene, 5, 'quarter', 0, 0, 1);
  const take5 = wf(scene, 5, 'half');
  const oth5 = wf(scene, 5, 'other');
  const h6 = wf(scene, 6, 'half');
  const tw6 = wf(scene, 6, 'twenty');
  const ten7 = wf(scene, 7, 'ten');
  const ch7 = wf(scene, 7, 'choice');
  const end7 = lineEnd(scene, 7);
  const items: It[] = [
    outline(0, INF, INK, 9), shade(-99, INF, 'rgba(12,194,129,0.20)'), ...letters(),
    { k: 'poly', P: [A, B, Cc], s: wf(scene, 1, 'triangle'), e: L[3], stroke: VIO, sw: 12 },
    { k: 'poly', P: [A, Cc, D], s: wf(scene, 3, 'other'), e: so3, stroke: VIO, sw: 12 },
    { k: 'seg', a: A, b: Cc, s: draw0, e: L[4], c: INK, sw: 6, d: 14, dash: '4 12' },
    { k: 'seg', a: B, b: D, s: draw4, c: INK, sw: 6, d: 14, dash: '4 12' },
    corner(CB, white1), corner(CD, white3), corner(CA, cor4), corner(CC, cor4 + 14),
    { k: 'seg', a: M1, b: NAC, s: q2 - 8, e: L[3], c: VIO, sw: 5, d: 10, dash: '10 8' },
    { k: 'seg', a: NAC, b: M2, s: q2 - 4, e: L[3], c: VIO, sw: 5, d: 10, dash: '10 8' },
    { k: 'txt', p: [5.05, 2.4], t: '¼', s: q2, e: L[3], sz: 56, c: VIO },
    { k: 'txt', p: [1.42, 3.7], t: '¼', s: q3, e: L[4], sz: 56, c: VIO },
    ...dots(),
  ];
  return (
    <>
      <Fig g={G6} items={items} />
      <Chip x={60} y={170} start={half1} end={L[3]} color={VIO} soft size={52}>sides: half as long</Chip>
      <EqSplit x={60} y={300} end={L[3]} parts={[[T`\dfrac12 \times \dfrac12 =`, half2], [T`\dfrac14`, q2]]} />
      <EqSplit x={60} y={160} end={L[4]} parts={[[W('D corner ='), white3], [T`\dfrac14`, q3], [W('of ACD'), wf(scene, 3, 'other')]]} />
      <EqSplit x={60} y={340} end={q5 - 6} parts={[[W('B + D ='), so3], [T`\dfrac14`, q3b], [W('of ABCD'), q3b + 14]]} />
      <EqSplit x={60} y={520} end={q5 - 6} parts={[[W('A + C ='), cor4], [T`\dfrac14`, q4], [W('of ABCD'), q4 + 14]]} />
      <EqSplit x={60} y={160} parts={[[T`\dfrac14`, q5], [T`+ \dfrac14`, plus5 + 6], [T`= \dfrac12`, take5]]} end={INF} />
      <EqSplit x={60} y={340} parts={[[W('shaded ='), oth5 - 6], [T`\dfrac12`, oth5 + 6]]} lastColor={GRN} />
      <EqSplit x={60} y={520} parts={[[T`\dfrac12`, h6], [T`\times 20 =`, tw6], [T`?`, tw6 + 14]]} end={ten7} />
      <EqSplit x={60} y={520} parts={[[T`\dfrac12 \times 20 =`, ten7 - 4], [T`10`, ten7]]} lastColor={OK} />
      <Chip x={60} y={715} start={ch7} color={OK} size={64}>Choice A ✓</Chip>
      <Confetti x={1000} y={600} start={ten7} seed={5} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const t3 = wf(scene, 0, 'three');
  const tUp = wf(scene, 1, 'straight');
  const one1 = wf(scene, 1, 'one');
  const five1 = wf(scene, 1, 'five');
  const four1 = wf(scene, 1, 'four');
  const tTri = wf(scene, 2, 'triangles');
  const half2 = wf(scene, 2, 'half', 0, 0, 1);
  const fh2 = sq(scene, 2, 'five half', 'and');
  const tBase = wf(scene, 3, 'base');
  const tSide = wf(scene, 3, 'sideways');
  const tSpan = wf(scene, 3, 'span');
  const tHalf4 = wf(scene, 4, 'half');
  const t4 = sq(scene, 4, 'four five ten', 'half');
  const end4 = lineEnd(scene, 4);
  const items: It[] = [
    outline(0, INF, INK, 9), shade(-99, INF, 'rgba(12,194,129,0.14)'), ...letters(),
    { k: 'poly', P: [M1, M3, M4], s: tTri, fill: VIO_T },
    { k: 'poly', P: [M1, M2, M3], s: tTri + 8, fill: GRN_T },
    { k: 'seg', a: [0, 5], b: M3, s: t3, e: L[2], c: VIO, sw: 8, d: 12 },
    ...dots(),
    { k: 'txt', p: [1.5, 5], dy: -48, t: '3', s: t3 + 6, e: L[2], sz: 56, c: VIO },
    { k: 'dot', p: M1, s: t3 - 4, c: VIO, r: 22, e: L[2] }, { k: 'dot', p: M3, s: t3 - 4, c: VIO, r: 22, e: L[2] },
    { k: 'seg', a: M1, b: M3, s: tUp, c: VIO, sw: 12, d: 14 },
    { k: 'txt', p: M1, dy: 58, t: '1', s: one1, e: L[3], sz: 52, c: INK },
    { k: 'txt', p: M3, dy: -58, t: '5', s: five1, e: L[3], sz: 52, c: INK },
    { k: 'txt', p: [3, 3], dx: 40, t: '4', s: four1, sz: 56, c: VIO },
    { k: 'dot', p: M4, s: half2, c: VIO, r: 22 }, { k: 'dot', p: M2, s: fh2[0], c: GRN, r: 22 },
    { k: 'txt', p: M4, dx: -62, t: '½', s: half2, sz: 56, c: INK },
    { k: 'txt', p: M2, dx: 68, t: '5½', s: fh2[1], sz: 56, c: INK },
    { k: 'seg', a: M4, b: [3, 2], s: tSide, c: VIO, sw: 8, d: 12, dash: '10 8' },
    { k: 'seg', a: [3, 4], b: M2, s: tSide + 10, c: GRN, sw: 8, d: 12, dash: '10 8' },
  ];
  return (
    <>
      <Fig g={G6} items={items} />
      <Chip x={60} y={180} start={t3 - 4} end={L[2]} color={VIO} soft size={52}>3 across</Chip>
      <Chip x={60} y={330} start={four1 - 6} end={L[2]} color={VIO} size={56}>length 4</Chip>
      <Chip x={60} y={165} start={tBase - 6} color={VIO} soft size={52}>base 4</Chip>
      <Win from={tSide} to={INF}>
        <div style={{ position: 'absolute', left: 60, top: 285, display: 'flex', height: 70, width: 600, borderRadius: 14, overflow: 'hidden', }}>
          <div style={{ flex: 1, background: VIO }} />
          <div style={{ flex: 1, background: GRN }} />
        </div>
      </Win>
      <EqSplit x={60} y={380} parts={[[T`5\dfrac12 - \dfrac12 = 5`, tSpan]]} end={INF} />
      <EqSplit x={60} y={590} parts={[[T`\dfrac12`, tHalf4], [T`\times 4`, t4[0]], [T`\times 5 =`, t4[1]], [T`10`, t4[2]]]} lastColor={OK} />
      <Dot x={800} y={673} value="✓" start={t4[2] + 10} color={OK} />
      <Chime start={end4} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const nx = [L[1], L[2], L[3], INF];
  const ch = [0, 1, 2, 3].map((i) => wf(scene, i, 'choice'));
  const whole = wf(scene, 0, 'whole');
  const half0 = wf(scene, 0, 'half');
  const opp = wf(scene, 1, 'opposite');
  const dbl = wf(scene, 2, 'doubled');
  const t36 = wf(scene, 2, 'thirty');
  const wid = wf(scene, 3, 'width');
  const five3 = wf(scene, 3, 'five');
  const hdr = (i: number, t: string, v: string) => (
    <>
      <Card x={60} y={170} w={960} h={560} start={ch[i] - 4} end={nx[i]} />
      <Chip x={110} y={205} start={ch[i]} end={nx[i]} color={RED} soft size={64}>{t} {v}</Chip>
      <Dot x={900} y={255} value="✗" start={ch[i] + 12} color={RED} size={110} end={nx[i]} />
    </>
  );
  return (
    <>
      <Fig g={G6} items={[
        { k: 'poly', P: ABCD, s: whole, e: L[1], fill: RED_T },
        { k: 'poly', P: MID, s: half0, e: L[1], fill: GRN_T, stroke: GRN, sw: 5 },
        { k: 'poly', P: MID, s: L[1], e: L[2], fill: 'rgba(12,194,129,0.14)', stroke: GRN, sw: 5 },
        corner(CB, opp, L[2], RED_T), corner(CD, opp + 14, L[2], RED_T),
        { k: 'poly', P: [[0, 0], [6, 0], [6, 6], [0, 6]], s: t36 - 10, e: L[3], stroke: VIO, sw: 10 },
        outline(),
        { k: 'seg', a: [0, 0], b: [6, 0], s: wid, c: RED, sw: 14, d: 12 },
        { k: 'seg', a: M1, b: M3, s: wid, c: GRN, sw: 12, d: 12 },
        { k: 'poly', P: [M1, M3, M4], s: wid, fill: VIO_T }, { k: 'poly', P: [M1, M2, M3], s: wid, fill: GRN_T },
        ...letters(),
      ]} />
      {hdr(0, 'D', '20')}
      <EqSplit x={110} y={380} end={L[1]} parts={[[W('whole ABCD ='), whole], [T`20`, whole + 8]]} />
      <Label x={110} y={520} center={false} start={half0} end={L[1]} size={56} color={GRN}>shaded: only ½ of it</Label>
      {hdr(1, 'C', '15')}
      <EqSplit x={110} y={350} end={L[2]} parts={[[T`20 - 5 = 15`, opp]]} />
      <Label x={110} y={470} center={false} start={opp} end={L[2]} size={56} color={RED}>only 2 opposite corners</Label>
      <Label x={110} y={600} center={false} start={opp + 14} end={L[2]} size={56}>5 = ¼ of 20</Label>
      {hdr(2, 'E', '40')}
      <EqSplit x={110} y={380} end={L[3]} parts={[[T`2 \times 20 = 40`, dbl]]} />
      <Label x={110} y={520} center={false} start={t36} end={L[3]} size={56} color={RED}>grid: 36 squares</Label>
      <EqSplit x={110} y={610} end={L[3]} parts={[[T`40 > 36`, t36 + 12]]} />
      {hdr(3, 'B', '12')}
      <EqSplit x={110} y={340} parts={[[T`\dfrac12 \times 4 \times 6 = 12`, wf(scene, 3, 'twelve')]]} />
      <Win from={wid} to={INF}>
        <div style={{ position: 'absolute', left: 110, top: 520, width: 600, height: 64, borderRadius: 12, background: RED, color: '#fff', fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: '64px' }}>{`width 6`}</div>
      </Win>
      <Win from={five3 - 4} to={INF}>
        <div style={{ position: 'absolute', left: 110, top: 610, width: 500, height: 64, borderRadius: 12, background: OK, color: '#fff', fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: '64px' }}>{`true width 5`}</div>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      On this 8 by 8 grid, the midpoints of the four sides are joined. What is the area of the shaded part?
    </div>
  );
};
const VSHAPE: It = { k: 'poly', P: VAR, s: -99, stroke: INK, sw: 8 };
const Variant: SceneComponent = ({ scene }) => {
  const cor = wf(scene, 0, 'corner');
  const mids = wf(scene, 1, 'midpoints');
  const shd = wf(scene, 1, 'shaded');
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={60} y={290} w={960} sz={52} />
      <Chip x={60} y={640} start={shd} color={VIO} soft size={56}>shaded area = ?</Chip>
      <Fig g={G8} gs={0} items={[
        { ...VSHAPE, s: wf(scene, 0, 'big') },
        ...VAR.map((p): It => ({ k: 'dot', p, s: cor + 4, c: VIO, r: 13 })),
        ...VMID.map((p, i): It => ({ k: 'dot', p, s: mids + i * 7, c: GRN, r: 15 })),
        { k: 'poly', P: VMID, s: shd, fill: GRN_T, stroke: GRN, sw: 5 },
      ]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Countdown scene={scene} seconds={5} x={290} y={440} tick={TICK} />
    <Chip x={560} y={170} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard x={560} y={280} w={740} sz={48} />
    <Fig g={G8P} gs={0} items={[VSHAPE, ...VMID.map((p): It => ({ k: 'dot', p, s: -99, c: GRN, r: 12 })), { k: 'poly', P: VMID, s: -99, fill: GRN_T, stroke: GRN, sw: 4 }]} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const b = sq(scene, 0, 'eight eight sixty');
  const tTri = wf(scene, 0, 'triangles');
  const p1 = sq(scene, 1, 'half four two four');
  const p2 = sq(scene, 1, 'half four four eight', 'and');
  const p3 = sq(scene, 2, 'half six four twelve');
  const p4 = sq(scene, 2, 'half two six six', 'and');
  const tot = sq(scene, 2, 'all four thirty');
  const d3 = sq(scene, 3, 'sixty minus thirty thirty');
  const h3 = wf(scene, 3, 'half');
  const sev = wf(scene, 4, 'seventeen');
  const end4 = lineEnd(scene, 4);
  const TR: [Pt[], Pt, string, number][] = [
    [[[0, 0], [4, 0], [0, 2]], [1.2, 0.7], '4', p1[3]],
    [[[4, 0], [8, 0], [8, 4]], [6.8, 1.3], '8', p2[3]],
    [[[8, 4], [8, 8], [2, 8]], [6.4, 6.6], '12', p3[3]],
    [[[2, 8], [0, 8], [0, 2]], [0.7, 6.0], '6', p4[3]],
  ];
  const starts = [p1[0], p2[0], p3[0], p4[0]];
  const items: It[] = [
    VSHAPE,
    { k: 'poly', P: [[0, 0], [8, 0], [8, 8], [0, 8]], s: b[0], stroke: VIO, sw: 10 },
    ...TR.flatMap(([P, c, t, s], i): It[] => [
      { k: 'poly', P, s: Math.min(starts[i] - 3, tTri + i * 5), fill: RED_T, stroke: RED, sw: 5, dash: '14 10' },
      { k: 'txt', p: c, t, s, sz: 56, c: RED },
    ]),
    { k: 'poly', P: VMID, s: h3, fill: GRN_T, stroke: GRN, sw: 5 },
    ...VMID.map((p, i): It => ({ k: 'dot', p, s: h3 + i * 4, c: GRN, r: 14 })),
  ];
  const calc = (a: number[], t: string[], x: number, y: number, e: number) => (
    <EqSplit x={x} y={y} end={e} size={56} parts={t.map((s, j): Part => [s, a[j]])} />
  );
  return (
    <>
      <Fig g={G8} items={items} />
      <EqSplit x={60} y={170} parts={[[T`8`, b[0]], [T`\times 8 =`, b[1]], [T`64`, b[2]]]} />
      {calc(p1, [T`\dfrac12`, T`\times 4`, T`\times 2 =`, T`4`], 60, 300, L[2])}
      {calc(p2, [T`\dfrac12`, T`\times 4`, T`\times 4 =`, T`8`], 600, 300, L[2])}
      {calc(p3, [T`\dfrac12`, T`\times 6`, T`\times 4 =`, T`12`], 60, 300, L[3])}
      {calc(p4, [T`\dfrac12`, T`\times 2`, T`\times 6 =`, T`6`], 600, 300, L[3])}
      <EqSplit x={60} y={470} parts={[[T`4 + 8 + 12 + 6 =`, tot[0]], [T`30`, tot[2]]]} />
      <EqSplit x={60} y={570} parts={[[T`64 -`, d3[0]], [T`30 =`, d3[2]], [T`34`, d3[3]]]} />
      <EqSplit x={60} y={680} end={sev} parts={[[T`\dfrac12 \times 34 =`, h3], [T`?`, h3 + 16]]} size={60} />
      <EqSplit x={60} y={680} parts={[[T`\dfrac12 \times 34 =`, sev - 4], [T`17`, sev]]} lastColor={OK} size={60} />
      <Confetti x={900} y={600} start={sev} seed={7} />
      <Chime start={end4} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const h = wf(scene, 0, 'half');
  const g1: Geo = { ox: 160, oy: 620, u: 70, n: 6 };
  const g2: Geo = { ox: 800, oy: 620, u: 70, n: 6 };
  const s1: Pt[] = [[0, 0], [6, 1], [5, 5], [1, 6]];
  const s2: Pt[] = [[0, 0], [6, 0], [2, 2], [0, 6]]; // dented: still exactly half
  const mp = (P: Pt[]) => P.map((p, i) => mid(p, P[(i + 1) % 4]));
  const fig = (P: Pt[]): It[] => [{ k: 'poly', P, s: -99, stroke: INK, sw: 7 }, { k: 'poly', P: mp(P), s: wf(scene, 0, 'midpoints'), fill: GRN_T, stroke: GRN, sw: 5 }, ...mp(P).map((p): It => ({ k: 'dot', p, s: wf(scene, 0, 'midpoints'), c: GRN, r: 11 }))];
  return (
    <>
      <Fig g={g1} gs={0} items={fig(s1)} />
      <Fig g={g2} gs={0} items={fig(s2)} />
      <Label x={380} y={700} start={h} end={L2 + 400} size={60} color={GRN}>shaded = ½</Label>
      <Label x={1020} y={700} start={h + 8} end={L2 + 400} size={60} color={GRN}>shaded = ½</Label>
      <EqSplit x={1260} y={330} end={L2 + 400} parts={[[W('big area'), wf(scene, 1, 'big')], [T`\times \dfrac12`, wf(scene, 1, 'half')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy sketching!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-box': Box,
  'sol1-half': Half,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the grid, the big shape, four midpoints, the shaded shape. No numbers, no answer.
const TG: Geo = { ox: 0, oy: 540, u: 90, n: 6 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Shaded:', 'How', <span key="u" style={{ color: RED }}>Much?</span>]}>
    <svg width={600} height={600} viewBox="-30 -30 600 600">
      <rect x={0} y={0} width={540} height={540} fill="#fff" stroke="#aab2c8" strokeWidth={6} />
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i}>
          <line x1={(i + 1) * 90} y1={0} x2={(i + 1) * 90} y2={540} stroke="#d3d8e6" strokeWidth={3} />
          <line x1={0} y1={(i + 1) * 90} x2={540} y2={(i + 1) * 90} stroke="#d3d8e6" strokeWidth={3} />
        </g>
      ))}
      <polygon points={pts(TG, MID)} fill={GRN_T} stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
      <polygon points={pts(TG, ABCD)} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {MID.map((p, i) => <circle key={i} cx={X(TG, p[0])} cy={Y(TG, p[1])} r={16} fill={GRN} stroke="#fff" strokeWidth={5} />)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
