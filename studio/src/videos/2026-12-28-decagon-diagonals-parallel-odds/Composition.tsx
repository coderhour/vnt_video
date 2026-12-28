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

export const SLUG = '2026-12-28-decagon-diagonals-parallel-odds';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // level / highlight accent
const OK = C.green; // parallel diagonals
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa0a6';
const DARK = '#333333';
const ORG = '#ff7a1a';
const PX = 1150; // right panel x

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). A phrase that is not found throws. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, opacity: 1 - ease(f, end - 8, 8), boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the polygon figure ----------
type Poly = { n: number; a0: number };
const DEC: Poly = { n: 10, a0: 108 }; // corner 0 top-left, counterclockwise, flat top
const DOD: Poly = { n: 12, a0: 105 };
type P2 = [number, number];
/** Corner k (may be fractional) of polygon P; `turn` in degrees counterclockwise on screen. */
const pos = (P: Poly, k: number, cx: number, cy: number, R: number, turn = 0): P2 => {
  const a = ((P.a0 + (360 * k) / P.n + turn) * Math.PI) / 180;
  return [cx + R * Math.cos(a), cy - R * Math.sin(a)];
};
const dist = (n: number, a: number, b: number) => Math.min(Math.abs(a - b), n - Math.abs(a - b));
const chords = (n: number) => {
  const out: [number, number][] = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (dist(n, a, b) > 1) out.push([a, b]);
  return out;
};
const ALL10 = chords(10);
const ALL12 = chords(12);
const ofSum = (s: number) => ALL10.filter(([a, b]) => (a + b) % 10 === s); // the 3 diagonals pointing one way
const byDist = (d: number) => ALL10.filter(([a, b]) => dist(10, a, b) === d);
const SK1 = byDist(2); // skip 1 corner: tilted
const SK2 = byDist(3); // skip 2: parallel
const SK3 = byDist(4); // skip 3: tilted
const SK4 = byDist(5); // through the center: parallel
const GOOD10 = [...SK2, ...SK4];
const TILT10 = [...SK1, ...SK3];
const SIDES10: [number, number][] = Array.from({ length: 10 }, (_, k): [number, number] => [k, (k + 1) % 10]);
const SUMS = [9, 1, 3, 5, 7]; // direction of the diagonals that are level after m tenth-turns: 9 + 2m
const DIR_COL = [OK, C.blue, VIO, AMB, '#e84a9b'];
const sidePair = (m: number): [[number, number], [number, number]] => {
  const a = (4 + m) % 5;
  return [[a, a + 1], [a + 5, (a + 6) % 10]];
};

type Ref = number | P2;
type Item =
  | { t: 's'; a: Ref; b: Ref; color: string; w?: number; from: number; to?: number; dash?: string; ext?: number; dur?: number; op?: number }
  | { t: 'd'; k: number; color: string; r?: number; from: number; to?: number }
  | { t: 'c'; at: P2; color: string; r?: number; from: number; to?: number }
  | { t: 'k'; side: number; from: number; to?: number }
  | { t: 'f'; ks: number[]; color: string; from: number; to?: number }
  | { t: 'ra'; at: P2; u: P2; v: P2; from: number; to?: number; color?: string };

const seg = (a: Ref, b: Ref, color: string, from: number, o: Partial<Extract<Item, { t: 's' }>> = {}): Item => ({ t: 's', a, b, color, from, ...o });
const dot = (k: number, color: string, from: number, to?: number, r = 16): Item => ({ t: 'd', k, color, from, to, r });
const unit = (a: P2, b: P2): P2 => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
};

const Fig: React.FC<{ P?: Poly; cx: number; cy: number; R: number; turn?: number; items?: Item[]; dots?: boolean; fill?: string }> = ({ P = DEC, cx, cy, R, turn = 0, items = [], dots = true, fill = '#f4f5f7' }) => {
  const f = useCurrentFrame();
  const pt = (k: number): P2 => pos(P, k, cx, cy, R, turn);
  const rf = (r: Ref): P2 => (typeof r === 'number' ? pt(r) : r);
  const pts = Array.from({ length: P.n }, (_, k) => pt(k).join(',')).join(' ');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <polygon points={pts} fill={fill} stroke={DARK} strokeWidth={6} strokeLinejoin="round" />
      {items.map((it, i) => {
        if (f < it.from - 1) return null;
        const fade = it.to === undefined ? 1 : 1 - ease(f, it.to - 6, 6);
        if (fade <= 0) return null;
        if (it.t === 'f') return <polygon key={i} points={it.ks.map((k) => pt(k).join(',')).join(' ')} fill={it.color} opacity={ease(f, it.from, 12) * fade} />;
        if (it.t === 'd') return <circle key={i} cx={pt(it.k)[0]} cy={pt(it.k)[1]} r={(it.r ?? 16) * Math.min(1.15, pop(f, it.from))} fill={it.color} opacity={fade} />;
        if (it.t === 'c') return <circle key={i} cx={it.at[0]} cy={it.at[1]} r={(it.r ?? 16) * Math.min(1.15, pop(f, it.from))} fill={it.color} opacity={fade} />;
        if (it.t === 'k') {
          const a = pt(it.side), b = pt((it.side + 1) % P.n);
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
          const nx = (-dy / L) * 18, ny = (dx / L) * 18;
          return <line key={i} x1={mx - nx} y1={my - ny} x2={mx + nx} y2={my + ny} stroke={DARK} strokeWidth={6} strokeLinecap="round" opacity={ease(f, it.from, 8) * fade} />;
        }
        if (it.t === 'ra') {
          const L = 30, [x, y] = it.at, [ux, uy] = it.u, [vx, vy] = it.v;
          return <path key={i} d={`M ${x + ux * L} ${y + uy * L} L ${x + (ux + vx) * L} ${y + (uy + vy) * L} L ${x + vx * L} ${y + vy * L}`} fill="none" stroke={it.color ?? DARK} strokeWidth={6} opacity={ease(f, it.from, 8) * fade} />;
        }
        const A = rf(it.a), B = rf(it.b);
        const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
        const e = it.ext ?? 0;
        const A2: P2 = [A[0] - (dx / L) * e, A[1] - (dy / L) * e];
        const B2: P2 = [B[0] + (dx / L) * e, B[1] + (dy / L) * e];
        const p = ease(f, it.from, it.dur ?? 12);
        return <line key={i} x1={A2[0]} y1={A2[1]} x2={A2[0] + (B2[0] - A2[0]) * p} y2={A2[1] + (B2[1] - A2[1]) * p} stroke={it.color} strokeWidth={it.w ?? 5} strokeDasharray={it.dash} strokeLinecap="round" opacity={(it.op ?? 1) * fade} />;
      })}
      {dots && Array.from({ length: P.n }, (_, k) => <circle key={k} cx={pt(k)[0]} cy={pt(k)[1]} r={7} fill={DARK} />)}
    </svg>
  );
};

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; poly?: 'decagon' | 'dodecagon'; start?: number }> = ({ x = 60, y = 130, w, sz = 48, m1 = INF, m2 = INF, poly = 'decagon', start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A diagonal of a {mk(m1, `regular ${poly}`)} is chosen at random. What is the probability that it is {mk(m2, 'parallel to at least one side')} of the {poly}?
    </div>
  );
};
const CHOICES = [T`\dfrac{2}{7}`, T`\dfrac{1}{3}`, T`\dfrac{3}{7}`, T`\dfrac{1}{2}`, T`\dfrac{4}{7}`];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, w, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 18px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

const faint = (list: [number, number][], op = 0.35): Item[] => list.map(([a, b]) => seg(a, b, GREY, -100, { w: 3, op }));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d0 = wf(scene, 0, 'diagonal');
  const p0 = wf(scene, 0, 'parallel');
  const t10 = wf(scene, 1, 'ten');
  const q = wf(scene, 1, 'chance');
  const go = at(scene, 1) + scene.lines[1].frames - 8; // hand over to the question layout, so card + choices are up by frame 240
  const k = ease(f, go, 26);
  const items: Item[] = ALL10.map(([a, b], i) => seg(a, b, GREY, t10 + i * 2, { w: 3, dur: 8, op: 0.8 - 0.5 * k }));
  const sq: P2[] = [[300, 290], [660, 290], [660, 650], [300, 650]];
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={1 - ease(f, go, 7)}>
        <polygon points={sq.map((p) => p.join(',')).join(' ')} fill="#f4f5f7" stroke={DARK} strokeWidth={6} strokeLinejoin="round" />
        {[[0, 2], [1, 3]].map(([a, b], i) => {
          const p = ease(f, d0 + i * 12, 14);
          return <line key={i} x1={sq[a][0]} y1={sq[a][1]} x2={sq[a][0] + (sq[b][0] - sq[a][0]) * p} y2={sq[a][1] + (sq[b][1] - sq[a][1]) * p} stroke={DARK} strokeWidth={8} strokeLinecap="round" />;
        })}
      </svg>
      <Chip x={480} y={700} center soft color={RED} start={p0} end={go + 7}>never parallel</Chip>
      <Fig cx={1290 - 770 * k} cy={470} R={300 - 60 * k} items={items} />
      {f >= go && <QCard x={900} y={130} w={960} start={go + 4} />}
      {f >= go && <ChoiceRow x={900} y={470} w={960} start={go + 8} />}
      <Chip x={1700} y={420} center start={q} end={go + 7} color={VIO} size={84}>?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const cx = 520, R = 240;
  const tk = wf(scene, 1, 'ten');
  const pick = wf(scene, 2, 'pick');
  const flick: [number, number][] = [[2, 6], [0, 7], [3, 8], [1, 5], [4, 9], [0, 2], [3, 7], [5, 9]];
  const stop = wf(scene, 2, 'probability');
  const step = Math.max(5, Math.floor((stop - pick) / (flick.length + 1)));
  const items: Item[] = [
    ...ALL10.map(([a, b]) => seg(a, b, GREY, -100, { w: 3, op: 0.3 })),
    ...Array.from({ length: 10 }, (_, s): Item => ({ t: 'k', side: s, from: tk + s * 4 })),
    ...flick.map(([a, b], i) => seg(a, b, DARK, pick + i * step, { w: 9, dur: 1, to: pick + (i + 1) * step })),
    seg(0, 4, DARK, pick + flick.length * step, { w: 11, dur: 1 }), // lands on a skip-3 diagonal
  ];
  const pulses = ['two', 'one', 'three', 'one', 'four'].map((w, i) => wf(scene, 3, w, 0, 0, i === 3 ? 1 : 0));
  return (
    <>
      <Fig cx={cx} cy={470} R={R} items={items} />
      <QCard x={900} y={130} w={960} start={-100} m1={wf(scene, 1, 'regular decagon')} m2={wf(scene, 2, 'parallel')} />
      <ChoiceRow x={900} y={470} w={960} start={-100} pulses={pulses} />
      <Chip x={360} y={735} center soft color={DARK} start={tk} end={at(scene, 2)}>10 equal sides</Chip>
      <Chip x={900} y={735} center soft color={DARK} start={wf(scene, 1, 'ten', 0, 0, 1)} end={at(scene, 2)}>10 equal angles</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const cx = 480, cy = 585, R = 190;
  const dg = wf(scene, 0, 'joins');
  const sd = wf(scene, 0, 'next');
  const p = wf(scene, 1, 'parallel');
  const tt = wf(scene, 1, 'train');
  const items: Item[] = [
    ...faint(ALL10, 0.22),
    seg(0, 2, DARK, dg, { w: 9 }),
    seg(0, 9, DARK, sd, { w: 11 }),
  ];
  const rail = (y: number, s: number) => <line x1={1100} y1={y} x2={1100 + 700 * ease(f, s, 18)} y2={y} stroke={DARK} strokeWidth={10} strokeLinecap="round" />;
  return (
    <>
      <QCard w={1800} start={-100} />
      <ChoiceRow x={1100} y={672} w={760} start={-100} />
      <Fig cx={cx} cy={cy} R={R} items={items} />
      <Chip x={cx + 20} y={540} center soft color={DARK} start={dg + 6}>diagonal</Chip>
      <Chip x={cx} y={304} center soft color={DARK} start={sd + 4}>side</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={1 - ease(f, L2 - 8, 8)}>
        {f >= p && (
          <>
            {rail(360, p)}
            {rail(480, p + 8)}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={1150 + i * 100} y1={340} x2={1150 + i * 100} y2={500} stroke={GREY} strokeWidth={8} opacity={ease(f, tt + i * 3, 8)} />)}
          </>
        )}
      </svg>
      <Label x={1450} y={550} center start={p + 10} end={tt} color={GRN}>point the same way</Label>
      <Chip x={1450} y={530} center soft color={GRN} start={wf(scene, 1, 'one side')} end={L2}>one side is enough</Chip>
      <EqSplit x={1450} y={410} center size={64} parts={[[T`\dfrac{\text{parallel diagonals}}{\text{all diagonals}}`, wf(scene, 2, 'want')]]} />
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; poly: 'decagon' | 'dodecagon' }> = ({ scene, poly }) => {
  const dec = poly === 'decagon';
  return (
    <>
      <QCard w={1800} poly={poly} />
      {dec && <ChoiceRow x={60} y={330} w={1100} />}
      <Fig P={dec ? DEC : DOD} cx={560} cy={dec ? 685 : 640} R={dec ? 150 : 195} />
      <Countdown scene={scene} seconds={5} x={1400} y={dec ? 590 : 560} tick={TICK} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} poly="decagon" />;

// ---------- solution 1: sort by direction ----------
const Level: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const cx = 760, cy = 450, R = 290;
  const pairs: [number, number][] = [[0, 9], [1, 8], [2, 7], [3, 6], [4, 5]];
  const ps = wf(scene, 2, 'pairs');
  const items: Item[] = [
    seg(0, 9, GRN, wf(scene, 0, 'set'), { w: 16, dur: 14 }),
    seg(0, 9, VIO, wf(scene, 1, 'level'), { w: 4, dash: '14 12', ext: 160, to: L2 + 400 }),
    seg([cx, 150], [cx, 750], VIO, wf(scene, 2, 'matches'), { w: 4, dash: '14 12', dur: 24 }),
    ...pairs.flatMap(([a, b], i): Item[] => [
      dot(a, GRN, ps + i * 12, L3, 14), dot(b, GRN, ps + i * 12, L3, 14),
      seg(a, b, VIO, ps + i * 12, { w: 4, dash: '14 12', ext: i === 0 ? 160 : 60, to: L3 }),
    ]),
    seg(0, 9, GRN, wf(scene, 3, 'top pair'), { w: 16 }),
    seg(4, 5, GRN, wf(scene, 3, 'bottom pair'), { w: 16 }),
    ...[[1, 8], [2, 7], [3, 6]].map(([a, b], i) => seg(a, b, OK, wf(scene, 4, 'level diagonals') + i * 8, { w: 12 })),
    { t: 'c', at: [cx, cy], color: AMB, r: 18, from: wf(scene, 4, 'center') },
    seg(0, 2, GREY, wf(scene, 5, 'tilt', 0, -20), { w: 8 }),
    seg(1, 5, GREY, wf(scene, 5, 'tilt', 0, -10), { w: 8 }),
  ];
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} items={items} />
      <Chip x={1000} y={110} start={wf(scene, 0, 'flat')} end={L1} color={GRN} soft>flat on top</Chip>
      <Label x={PX} y={250} w={720} start={wf(scene, 1, 'a level line')} end={L2} color={VIO}>level = both ends at the same height</Label>
      <Label x={PX} y={250} start={wf(scene, 2, 'ten')} end={L3} size={60}>10 corners</Label>
      <Label x={PX} y={330} start={wf(scene, 2, 'five')} end={L3} size={60} color={VIO}>5 pairs</Label>
      <Chip x={cx} y={70} center start={wf(scene, 3, 'top side')} end={L4} color={GRN} soft>top side</Chip>
      <Chip x={cx} y={745} center start={wf(scene, 3, 'bottom side')} end={L4} color={GRN} soft>bottom side</Chip>
      <Label x={PX} y={250} start={wf(scene, 4, 'three')} end={L5} size={60} color={OK}>3 middle pairs</Label>
      <Label x={PX} y={330} start={wf(scene, 4, 'three', 0, 0, 1)} end={L5} size={60} color={OK}>3 level diagonals</Label>
      <Label x={PX} y={410} start={wf(scene, 4, 'center')} end={L5} size={56} color={AMB}>one through the center</Label>
      <Chip x={PX} y={250} start={wf(scene, 5, 'tilt')} color={GREY}>tilted: different heights</Chip>
    </>
  );
};

// ---------- solution 1: spin ----------
const Spin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const cx = 760, cy = 470, R = 300;
  const t1 = wf(scene, 0, 'tenth');
  const t = [0, t1, L2 + 4, L2 + 38, L2 + 72]; // when each tenth-turn starts
  const e = t.map((s) => s + (s === t1 ? 30 : 24));
  const tb = L3 + 4;
  const turn = -36 * (ease(f, t[1], 30) + ease(f, t[2], 24) + ease(f, t[3], 24) + ease(f, t[4], 24) + ease(f, tb, 40));
  const trio = (m: number, from: number): Item[] => {
    const thin = m === 4 ? tb : t[m + 1];
    return ofSum(SUMS[m]).flatMap(([a, b], i): Item[] => [
      seg(a, b, OK, from + i * 8, { w: 12, to: thin }),
      seg(a, b, OK, thin, { w: 6, dur: 1, op: 0.75, to: L3 }),
    ]);
  };
  const sides = (m: number, from: number, to: number): Item[] => sidePair(m).map(([a, b]) => seg(a, b, GRN, from, { w: 16, to }));
  const items: Item[] = [
    ...ofSum(9).flatMap(([a, b]): Item[] => [seg(a, b, OK, 0, { w: 12, dur: 1, to: t[1] }), seg(a, b, OK, t[1], { w: 6, dur: 1, op: 0.75, to: L3 })]),
    ...sides(1, wf(scene, 0, 'lands'), t[2]),
    seg(0, 1, VIO, wf(scene, 0, 'flat'), { w: 4, dash: '14 12', ext: 140, to: t[2] }),
    ...trio(1, wf(scene, 1, 'three')),
    ...sides(2, e[2], t[3]), ...trio(2, e[2]),
    ...sides(3, e[3], t[4]), ...trio(3, e[3]),
    ...sides(4, e[4], tb), ...trio(4, e[4]),
    // L3: recolour by direction
    ...SUMS.flatMap((s, i) => ofSum(s).map(([a, b]) => seg(a, b, DIR_COL[i], L3, { w: 10, dur: 1 }))),
  ];
  const dirs = [0, 36, 72, 108, 144];
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} turn={turn} items={items} />
      <Chip x={PX} y={250} start={t1} end={L2} color={VIO} soft>1/10 turn ↻</Chip>
      <Chip x={PX} y={360} start={wf(scene, 1, 'three')} end={L2} color={OK} soft>3 new level diagonals</Chip>
      <Label x={PX} y={250} w={720} start={wf(scene, 2, 'opposite')} end={L3} color={GRN}>opposite sides point the same way</Label>
      <Label x={PX} y={400} start={wf(scene, 2, 'ten')} end={L3} size={60}>10 sides</Label>
      <Label x={PX} y={480} start={wf(scene, 2, 'five')} end={L3} size={60} color={VIO}>→ 5 directions</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= wf(scene, 2, 'five') && f < L3 &&
          dirs.map((d, i) => {
            const a = (d * Math.PI) / 180;
            return <line key={i} x1={1720 - 90 * Math.cos(a)} y1={680 + 90 * Math.sin(a)} x2={1720 + 90 * Math.cos(a)} y2={680 - 90 * Math.sin(a)} stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={ease(f, wf(scene, 2, 'directions') + i * 6, 8)} />;
          })}
      </svg>
      <EqSplit x={PX} y={250} size={72} end={L4} parts={[[T`5`, wf(scene, 3, 'five')], [T`\times\,3`, wf(scene, 3, 'three')], [T`=\ ?`, wf(scene, 3, 'diagonals')]]} />
      <Label x={PX} y={390} w={720} start={wf(scene, 3, 'line')} end={L4} color={C.ink}>each line points one way</Label>
      <Label x={PX} y={530} w={720} start={wf(scene, 3, 'none')} end={L4} color={GRN}>so no double count</Label>
      <EqSplit x={PX} y={250} size={72} parts={[[T`5 \times 3 =`, L4], [T`15`, wf(scene, 4, 'fifteen')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: count all the diagonals ----------
const Total: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const cx = 760, cy = 470, R = 300;
  const nb = wf(scene, 0, 'neighbors') - 6;
  const sv = wf(scene, 0, 'seven');
  const end = lineEnd(scene, 3);
  const items: Item[] = [
    dot(0, GRN, wf(scene, 0, 'corner'), L2, 20),
    seg(0, 1, '#cfd4e2', nb, { w: 9, to: L1 }),
    seg(0, 9, '#cfd4e2', nb, { w: 9, to: L1 }),
    ...[2, 3, 4, 5, 6, 7, 8].map((k, i) => seg(0, k, GREY, sv - 30 + i * 5, { w: 5, to: L2 })),
    seg(0, 5, DARK, wf(scene, 1, 'diagonal'), { w: 9, to: L2 }),
    dot(0, AMB, wf(scene, 1, 'two'), L2, 18),
    dot(5, AMB, wf(scene, 1, 'ends'), L2, 18),
    ...TILT10.map(([a, b]) => seg(a, b, GREY, L2, { w: 3, op: 0.5 })),
    ...GOOD10.map(([a, b]) => seg(a, b, OK, L2, { w: 7 })),
  ];
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} items={items} />
      <Label x={PX} y={250} start={wf(scene, 0, 'skip')} end={L1} size={56}>skip its 2 neighbors</Label>
      <Label x={PX} y={340} start={sv} end={L1} size={60} color={GRN}>7 from each corner</Label>
      <EqSplit x={PX} y={250} size={72} end={L2} parts={[[T`10`, wf(scene, 1, 'ten')], [T`\times\,7`, wf(scene, 1, 'seven')], [T`= 70`, wf(scene, 1, 'seventy')]]} />
      <EqSplit x={PX} y={430} size={72} end={L3} parts={[[T`70 \div 2`, wf(scene, 1, 'halve')], [T`= 35`, wf(scene, 1, 'thirty')]]} lastColor={OK} />
      <EqSplit x={PX} y={230} size={64} end={L3} parts={[[T`\dfrac{15}{35}`, wf(scene, 2, 'fifteen')], [T`= \dfrac{15 \div 5}{35 \div 5}`, wf(scene, 2, 'divide')], [T`=\ ?`, wf(scene, 2, 'probability')]]} />
      <EqSplit x={PX} y={230} size={64} parts={[[T`\dfrac{15}{35} =`, L3], [T`\dfrac{3}{7}`, wf(scene, 3, 'three')]]} lastColor={OK} />
      <ChoiceRow x={PX - 10} y={535} w={560} start={L3} greenAt={end} />
      <Confetti x={1740} y={390} start={end} seed={5} />
      <Badge x={1740} y={390} value="3/7" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: look from one corner ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8);
  const cx = 760, cy = 470, R = 300;
  const p = (k: number): P2 => pos(DEC, k, cx, cy, R);
  const mid = (a: number, b: number): P2 => [(p(a)[0] + p(b)[0]) / 2, (p(a)[1] + p(b)[1]) / 2];
  const ctr: P2 = [cx, cy];
  const fold = (r: number): P2 => [cx + r * Math.cos((162 * Math.PI) / 180), cy - r * Math.sin((162 * Math.PI) / 180)];
  const m12 = mid(1, 2), m03 = mid(0, 3);
  const toC12 = unit(m12, ctr), toC03 = unit(m03, ctr);
  const fan = wf(scene, 0, 'look');
  const tm = wf(scene, 4, 'move');
  const hop1 = wf(scene, 6, 'every'), hop2 = wf(scene, 6, 'same');
  const greens = (c: number, from: number, to?: number): Item[] =>
    [3, 5, 7].map((d, i) => seg(c, (c + d) % 10, OK, from + i * 6, { w: 12, to }));
  const items: Item[] = [
    dot(0, GRN, wf(scene, 0, 'corner'), L6 + 20, 20),
    seg(0, 1, '#cfd4e2', wf(scene, 0, 'seven') - 20, { w: 9, to: L6 }),
    seg(0, 9, '#cfd4e2', wf(scene, 0, 'seven') - 20, { w: 9, to: L6 }),
    ...[2, 3, 4, 5, 6, 7, 8].map((k, i) => seg(0, k, GREY, fan + i * 6, { w: 5, to: L1 + 400 })),
    // L1: by kind
    seg(0, 2, GREY, wf(scene, 1, 'skip', 0, 0, 0), { w: 8, to: L2 }), seg(0, 8, GREY, wf(scene, 1, 'skip', 0, 0, 0), { w: 8, to: L2 }),
    seg(0, 3, VIO, wf(scene, 1, 'skip', 0, 0, 1), { w: 8, to: L2 }), seg(0, 7, VIO, wf(scene, 1, 'skip', 0, 0, 1), { w: 8, to: L2 }),
    seg(0, 4, AMB, wf(scene, 1, 'skip', 0, 0, 2), { w: 8, to: L2 }), seg(0, 6, AMB, wf(scene, 1, 'skip', 0, 0, 2), { w: 8, to: L2 }),
    seg(0, 5, C.blue, wf(scene, 1, 'straight'), { w: 8, to: L2 }),
    // L2: trapezoid + fold
    { t: 'f', ks: [0, 1, 2, 3], color: 'rgba(123,97,255,0.14)', from: wf(scene, 2, 'together'), to: L4 },
    seg(0, 3, VIO, wf(scene, 2, 'take'), { w: 10, to: L3 + 4 }),
    seg(1, 2, VIO, wf(scene, 2, 'side'), { w: 10, to: L3 + 4 }),
    seg(fold(330), fold(-330), VIO, wf(scene, 2, 'mirror'), { w: 4, dash: '14 12', dur: 20, to: L5 }),
    // L3: right angles, both green
    seg(0, 3, OK, L3 + 4, { w: 12, to: tm + 2 }),
    seg(1, 2, OK, L3 + 4, { w: 12, to: L5 }),
    { t: 'ra', at: m12, u: unit(p(1), p(2)), v: toC12, from: wf(scene, 3, 'right'), to: L4 },
    { t: 'ra', at: m03, u: unit(p(0), p(3)), v: toC03, from: wf(scene, 3, 'right', 0, 8), to: L4 },
    // L4: through the center
    { t: 'ra', at: ctr, u: unit(p(4), p(9)), v: toC12, from: wf(scene, 4, 'center'), to: L5 },
    seg(0, 5, C.blue, wf(scene, 4, 'parallel'), { w: 12, to: L5 }),
    seg(2, 3, C.blue, wf(scene, 4, 'parallel'), { w: 12, to: L5 }),
    // L5: tilted
    ...[[0, 2], [0, 8], [0, 4], [0, 6]].map(([a, b], i) => seg(a, b, GREY, wf(scene, 5, 'tilt', 0, i * 4), { w: 9, to: L6 })),
    // L6: the good ones, then the fan hops
    ...greens(0, wf(scene, 6, 'three'), hop1),
    ...[4, 7].flatMap((c, i): Item[] => {
      const a = i === 0 ? hop1 : hop2, b = i === 0 ? hop2 : INF;
      return [dot(c, GRN, a, b, 20), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => seg(c, (c + d) % 10, GREY, a, { w: 4, op: 0.5, dur: 6, to: b })), ...greens(c, a, b)];
    }),
  ];
  // L4: 0-3 slides one corner further out, to 9-4
  const u = ease(f, tm, 22);
  const mA = pos(DEC, -u, cx, cy, R), mB = pos(DEC, 3 + u, cx, cy, R);
  const end = lineEnd(scene, 7);
  const y0 = 250;
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} items={items} />
      {f >= tm && f < L5 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={1 - ease(f, L5 - 8, 8)}>
          <line x1={mA[0]} y1={mA[1]} x2={mB[0]} y2={mB[1]} stroke={OK} strokeWidth={12} strokeLinecap="round" />
          <circle cx={mA[0]} cy={mA[1]} r={16} fill={AMB} />
          <circle cx={mB[0]} cy={mB[1]} r={16} fill={AMB} />
        </svg>
      )}
      {/* L0 */}
      <Label x={PX} y={y0} start={wf(scene, 0, 'seven')} end={L1} size={60} color={GRN}>7 diagonals from here</Label>
      {/* L1 */}
      <Label x={PX} y={y0} start={wf(scene, 1, 'skip', 0, 0, 0)} end={L2} size={56} color={GREY}>×2 skip 1 corner</Label>
      <Label x={PX} y={y0 + 80} start={wf(scene, 1, 'skip', 0, 0, 1)} end={L2} size={56} color={VIO}>×2 skip 2 corners</Label>
      <Label x={PX} y={y0 + 160} start={wf(scene, 1, 'skip', 0, 0, 2)} end={L2} size={56} color={AMB}>×2 skip 3 corners</Label>
      <Label x={PX} y={y0 + 240} start={wf(scene, 1, 'straight')} end={L2} size={56} color={C.blue}>×1 through the center</Label>
      {/* L2 */}
      <Label x={PX} y={y0} start={wf(scene, 2, 'take')} end={L3} size={56} color={VIO}>skips 2 corners</Label>
      <Label x={PX} y={y0 + 80} start={wf(scene, 2, 'mirror')} end={L3} size={56} color={VIO}>one mirror line</Label>
      {/* L3 */}
      <Chip x={PX} y={y0} start={wf(scene, 3, 'two lines')} end={L4} color={OK} soft>same fold → parallel</Chip>
      {/* L4 */}
      <Label x={PX} y={y0} w={680} start={wf(scene, 4, 'still')} end={L5} size={50} color={OK}>every line through the center has a matching side</Label>
      {/* L5 */}
      <Chip x={PX} y={y0} start={wf(scene, 5, 'tilt')} end={L6} color={GREY}>tilted</Chip>
      <Label x={PX} y={y0 + 90} w={720} start={wf(scene, 5, 'never')} end={L6} color={C.ink}>never match a side</Label>
      {/* L6 */}
      <Label x={PX} y={y0} start={wf(scene, 6, 'three')} end={L7} size={60} color={OK}>3 of 7 match</Label>
      <Label x={PX} y={y0 + 90} start={wf(scene, 6, 'probability')} end={L7} size={60} color={C.ink}>probability = ?</Label>
      {/* L7 */}
      <EqSplit x={PX} y={y0} size={80} parts={[[T`\dfrac{3}{7}`, wf(scene, 7, 'three')]]} lastColor={OK} end={L8} />
      <Confetti x={1640} y={690} start={end} seed={7} />
      <Badge x={1640} y={690} value="3/7" start={end} />
      <Chime start={end} />
      {/* L8 */}
      <Chip x={PX} y={y0} start={L8} color={VIO}>When to use it</Chip>
      <Label x={PX} y={y0 + 110} start={wf(scene, 8, 'all corners')} size={56} color={C.ink}>all corners alike</Label>
      <Label x={PX} y={y0 + 190} start={wf(scene, 8, 'one corner')} size={56} color={GRN}>→ look from one corner</Label>
    </>
  );
};

// ---------- solution 3: number the corners ----------
const Labels: React.FC<{ cx: number; cy: number; R: number; starts: number[]; evenAt: number; oddAt: number }> = ({ cx, cy, R, starts, evenAt, oddAt }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {starts.map((s, k) => {
        const [x, y] = pos(DEC, k, cx, cy, R + 42);
        const col = k % 2 === 0 ? (f >= evenAt ? VIO : C.ink) : f >= oddAt ? ORG : C.ink;
        return <text key={k} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={col} opacity={ease(f, s, 8)}>{k}</text>;
      })}
    </svg>
  );
};

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const cx = 760, cy = 470, R = 300;
  const z = wf(scene, 0, 'zero'), n9 = wf(scene, 0, 'nine');
  const starts = Array.from({ length: 10 }, (_, k) => Math.round(z + (k * (n9 - z)) / 9));
  const evenAt = wf(scene, 1, 'even'), oddAt = wf(scene, 1, 'odd');
  const sd = wf(scene, 1, 'side');
  const c0 = wf(scene, 2, 'corner'), sw = wf(scene, 2, 'swap');
  const st = Math.max(8, Math.round((sw - c0) / 4));
  let slide = 0;
  for (let j = 0; j < 4; j++) slide += ease(f, c0 + j * st, 10);
  const a = Math.round(slide);
  const colOf = (k: number) => (k % 2 === 0 ? VIO : ORG);
  const sA = pos(DEC, slide, cx, cy, R), sB = pos(DEC, 9 - slide, cx, cy, R);
  const t0 = wf(scene, 3, 'odd'), t1 = wf(scene, 3, 'closer'), t2 = wf(scene, 3, 'neighbors');
  const end = lineEnd(scene, 5);
  const items: Item[] = [
    ...SIDES10.map(([a1, b1], i) => seg(a1, b1, GRN, sd + i * 5, { w: 12, dur: 6, to: sd + i * 5 + 18 })),
    seg(0, 5, OK, t0, { w: 12 }), seg(1, 4, OK, t1, { w: 12 }), seg(2, 3, OK, t2, { w: 12 }),
  ];
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} items={items} />
      <Labels cx={cx} cy={cy} R={R} starts={starts} evenAt={evenAt} oddAt={oddAt} />
      {f >= c0 - 8 && f < L3 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={ease(f, c0 - 8, 8) * (1 - ease(f, L3 - 8, 8))}>
          <line x1={sA[0]} y1={sA[1]} x2={sB[0]} y2={sB[1]} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
          <circle cx={sA[0]} cy={sA[1]} r={17} fill={colOf(a)} />
          <circle cx={sB[0]} cy={sB[1]} r={17} fill={colOf(9 - a)} />
        </svg>
      )}
      <Chip x={PX} y={250} start={wf(scene, 1, 'add')} end={L2} color={VIO} soft>even + odd = odd</Chip>
      <Label x={PX} y={250} start={c0 - 8} end={L3} size={64} color={C.ink}>{`${a} + ${9 - a} = 9`}</Label>
      <Chip x={PX} y={350} start={wf(scene, 2, 'sum')} end={L3} color={GRN} soft>sum stays odd</Chip>
      <Label x={PX} y={250} start={t0} end={L4} size={64} color={OK}>0 + 5 = 5</Label>
      <Label x={PX} y={330} start={t1} end={L4} size={64} color={OK}>1 + 4 = 5</Label>
      <Label x={PX} y={410} start={t2} end={L4} size={64} color={OK}>2 + 3 = 5</Label>
      <Chip x={PX} y={510} start={wf(scene, 3, 'parallel')} end={L4} color={OK} soft>a parallel side</Chip>
      <EqSplit x={PX} y={250} size={72} end={L5} parts={[[T`5`, wf(scene, 4, 'five')], [T`\times\,5`, wf(scene, 4, 'five', 0, 0, 1)], [T`= 25`, wf(scene, 4, 'twenty')]]} />
      <EqSplit x={PX} y={475} size={72} parts={[[T`25 - 10`, wf(scene, 4, 'minus')], [T`= 15`, wf(scene, 4, 'fifteen')]]} lastColor={OK} />
      <EqSplit x={PX} y={250} size={72} parts={[[T`\dfrac{15}{35}`, wf(scene, 5, 'fifteen')], [T`= \dfrac{3}{7}`, wf(scene, 5, 'three')]]} lastColor={OK} />
      <Confetti x={1640} y={700} start={end} seed={9} />
      <Badge x={1640} y={700} value="3/7" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const cx = 380, cy = 480, R = 190;
  const hdr = (val: string, s: number, e: number) => <Chip x={860} y={190} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const items: Item[] = [
    // A: only the ten skip-2 diagonals, the five center lines forgotten, the sides
    ...SK2.map(([a, b], i) => seg(a, b, OK, wf(scene, 0, 'ten') + i * 3, { w: 8, to: wf(scene, 1, 'sides') })),
    ...SK4.map(([a, b], i) => seg(a, b, RED, wf(scene, 0, 'forgot') + i * 4, { w: 7, dash: '10 8', to: wf(scene, 1, 'sides') })),
    ...SIDES10.map(([a, b], i) => seg(a, b, RED, wf(scene, 1, 'sides') + i * 3, { w: 12, to: L2 })),
    // B: the fifteen, then the ten sides added to the total
    ...GOOD10.map(([a, b], i) => seg(a, b, OK, wf(scene, 2, 'fifteen') + i, { w: 7, to: L4 })),
    ...SIDES10.map(([a, b], i) => seg(a, b, RED, wf(scene, 3, 'sides') + i * 3, { w: 12, to: L4 })),
    // D: all thirty-five
    ...ALL10.map(([a, b]) => seg(a, b, GREY, wf(scene, 4, 'thirty'), { w: 4, op: 0.8, to: L5 })),
    // E: the twenty tilted ones
    ...TILT10.map(([a, b], i) => seg(a, b, RED, wf(scene, 5, 'twenty') + i * 2, { w: 6 })),
  ];
  const coin = wf(scene, 4, 'coin');
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} items={items} />
      <Card x={800} y={160} w={1060} h={660} start={0} />
      {hdr('A · 2/7', wf(scene, 0, 'choice'), L2)}
      {hdr('B · 1/3', wf(scene, 2, 'choice'), L4)}
      {hdr('D · 1/2', wf(scene, 4, 'choice'), L5)}
      {hdr('E · 4/7', wf(scene, 5, 'choice'), INF)}
      {/* A */}
      <EqSplit x={860} y={335} end={L2} parts={[[T`\dfrac{10}{35}`, wf(scene, 0, 'ten')], [T`= \dfrac{2}{7}`, wf(scene, 0, 'thirty')]]} />
      <Label x={860} y={545} w={900} start={wf(scene, 0, 'forgot')} end={L1} size={56} color={RED}>the center lines are forgotten</Label>
      <Label x={860} y={545} w={900} start={wf(scene, 1, 'but')} end={L2} size={56} color={RED}>a side isn't a diagonal</Label>
      {/* B */}
      <EqSplit x={860} y={335} end={L4} parts={[[T`\dfrac{15}{45}`, wf(scene, 2, 'fifteen')], [T`= \dfrac{1}{3}`, wf(scene, 2, 'forty')]]} />
      <EqSplit x={860} y={535} end={L4} parts={[[T`45 =`, wf(scene, 3, 'forty')], [T`10`, wf(scene, 3, 'ten')], [T`+\,35`, wf(scene, 3, 'diagonals')]]} />
      <Label x={860} y={640} w={900} start={wf(scene, 3, 'pick')} end={L4} size={56} color={RED}>the sides don't count</Label>
      {/* D */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= coin && f < L5 && (
          <g opacity={ease(f, coin, 10) * (1 - ease(f, L5 - 8, 8))}>
            <circle cx={920} cy={400} r={62} fill={AMB} stroke="#c77f00" strokeWidth={8} />
            <circle cx={920} cy={400} r={44} fill="none" stroke="#c77f00" strokeWidth={5} />
          </g>
        )}
      </svg>
      <Label x={1020} y={372} start={coin} end={L5} size={56} color={C.ink}>it is or it isn't</Label>
      <Label x={860} y={540} start={wf(scene, 4, 'thirty')} end={L5} size={64} color={AMB}>35 is odd</Label>
      {/* E */}
      <EqSplit x={860} y={335} parts={[[T`\dfrac{20}{35}`, wf(scene, 5, 'twenty')], [T`= \dfrac{4}{7}`, wf(scene, 5, 'thirty')]]} />
      <Label x={860} y={545} start={wf(scene, 5, 'not')} size={64} color={RED}>NOT parallel to a side</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const tk = wf(scene, 0, 'twelve');
  const items: Item[] = Array.from({ length: 12 }, (_, s): Item => ({ t: 'k', side: s, from: tk + s * 5 }));
  return (
    <>
      <Fig P={DOD} cx={700} cy={470} R={300} items={items} />
      <QCard x={PX - 30} y={150} w={760} poly="dodecagon" start={at(scene, 1)} />
      <Chip x={PX} y={600} start={tk} color={DARK} soft>12 equal sides</Chip>
      <Chip x={PX} y={712} start={wf(scene, 0, 'twelve', 0, 0, 1)} color={DARK} soft>12 equal angles</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} poly="dodecagon" />;

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const cx = 700, cy = 450, R = 290;
  const pairs: [number, number][] = [[0, 11], [1, 10], [2, 9], [3, 8], [4, 7], [5, 6]];
  const pp = wf(scene, 0, 'pairs');
  const fan = wf(scene, 3, 'nine');
  const end = lineEnd(scene, 5);
  const items: Item[] = [
    seg(0, 11, GRN, wf(scene, 0, 'side'), { w: 16, to: L1 }),
    seg([cx, 150], [cx, 750], VIO, wf(scene, 0, 'twelve'), { w: 4, dash: '14 12', dur: 20, to: L1 + 300 }),
    ...pairs.map(([a, b], i) => seg(a, b, VIO, pp + i * 8, { w: 4, dash: '14 12', ext: 40, to: L2 })),
    seg(0, 11, GRN, wf(scene, 1, 'sides'), { w: 16, to: L3 }),
    seg(5, 6, GRN, wf(scene, 1, 'sides'), { w: 16, to: L3 }),
    ...pairs.slice(1, 5).map(([a, b], i) => seg(a, b, OK, wf(scene, 1, 'four') + i * 8, { w: 12, to: L3 })),
    ...pairs.slice(1, 5).map(([a, b]) => seg(a, b, OK, L3, { w: 4, dur: 1, op: 0.35, to: L4 })),
    dot(0, GRN, fan - 10, L4, 20),
    ...Array.from({ length: 9 }, (_, i) => seg(0, i + 2, GREY, fan + i * 5, { w: 5, to: L4 })),
    ...ALL12.map(([a, b]) => ((a + b) % 2 ? seg(a, b, OK, L4, { w: 6 }) : seg(a, b, GREY, L4, { w: 3, op: 0.5 }))),
  ];
  const dirs = [0, 30, 60, 90, 120, 150];
  return (
    <>
      <Fig P={DOD} cx={cx} cy={cy} R={R} items={items} />
      {/* L0 */}
      <Label x={PX} y={250} start={wf(scene, 0, 'twelve')} end={L1} size={60}>12 corners</Label>
      <Label x={PX} y={330} start={wf(scene, 0, 'six')} end={L1} size={60} color={VIO}>6 pairs</Label>
      {/* L1 */}
      <Chip x={cx} y={66} center start={wf(scene, 1, 'sides')} end={L3} color={GRN} soft>side</Chip>
      <Chip x={cx} y={740} center start={wf(scene, 1, 'sides')} end={L3} color={GRN} soft>side</Chip>
      <Label x={PX} y={250} start={wf(scene, 1, 'four')} end={L2} size={60} color={OK}>4 level diagonals</Label>
      {/* L2 */}
      <Label x={PX} y={250} start={wf(scene, 2, 'six')} end={L3} size={60} color={VIO}>6 directions</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= wf(scene, 2, 'directions') && f < L3 &&
          dirs.map((d, i) => {
            const a = (d * Math.PI) / 180;
            return <line key={i} x1={1720 - 90 * Math.cos(a)} y1={680 + 90 * Math.sin(a)} x2={1720 + 90 * Math.cos(a)} y2={680 - 90 * Math.sin(a)} stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={ease(f, wf(scene, 2, 'directions') + i * 5, 8)} />;
          })}
      </svg>
      <EqSplit x={PX} y={580} size={72} end={L5} parts={[[T`6`, wf(scene, 2, 'six', 0, 0, 1)], [T`\times\,4`, wf(scene, 2, 'four')], [T`= 24`, wf(scene, 2, 'twenty')]]} lastColor={OK} />
      {/* L3 */}
      <Label x={PX} y={250} start={fan} end={L4} size={60} color={GRN}>9 from each corner</Label>
      <EqSplit x={PX} y={340} size={72} end={L4} parts={[[T`12`, wf(scene, 3, 'twelve')], [T`\times\,9`, wf(scene, 3, 'nine', 0, 0, 1)], [T`= 108`, wf(scene, 3, 'hundred')]]} />
      <EqSplit x={PX} y={450} size={72} end={L5} parts={[[T`108 \div 2`, wf(scene, 3, 'halved')], [T`= 54`, wf(scene, 3, 'fifty')]]} lastColor={OK} />
      {/* L4 */}
      <EqSplit x={PX} y={250} size={64} end={L5} parts={[[T`\dfrac{24}{54}`, wf(scene, 4, 'twenty')], [T`= \dfrac{24 \div 6}{54 \div 6}`, wf(scene, 4, 'divide')], [T`=\ ?`, wf(scene, 4, `that's`)]]} />
      {/* L5 */}
      <EqSplit x={PX} y={250} size={72} parts={[[T`\dfrac{24}{54} =`, L5], [T`\dfrac{4}{9}`, wf(scene, 5, 'four')]]} lastColor={OK} />
      <Confetti x={1640} y={560} start={end} seed={11} />
      <Badge x={1640} y={560} value="4/9" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const items: Item[] = [
    seg(0, 9, GRN, wf(scene, 1, 'count'), { w: 12 }),
    ...ofSum(9).map(([a, b], i) => seg(a, b, OK, wf(scene, 1, 'count') + 8 + i * 6, { w: 12 })),
  ];
  const sign = wf(scene, 2, 'keep', 0, -6);
  return (
    <>
      <Label x={960} y={240} center start={wf(scene, 0, 'parallel')} end={L1} size={72} weight={900}>Parallel lines point the same way</Label>
      <Chip x={960} y={420} center start={wf(scene, 0, 'sort')} end={L1} color={GRN} size={64}>sort the lines by direction</Chip>
      {L1 > 0 && <Win2 from={L1} to={L2}>
        <Fig cx={460} cy={470} R={230} items={items} />
        <Label x={860} y={290} start={wf(scene, 1, 'count')} size={56} weight={900} color={GRN}>Count one direction</Label>
        <Label x={860} y={400} start={wf(scene, 1, 'multiply')} size={56} weight={900} color={VIO}>× the number of directions</Label>
        <Label x={860} y={510} start={wf(scene, 1, 'divide')} size={56} weight={900} color={C.ink}>÷ all the diagonals</Label>
      </Win2>}
      <SignOff start={sign} text="Keep exploring!" />
    </>
  );
};
const Win2: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-level': Level,
  'sol1-spin': Spin,
  'sol1-total': Total,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the decagon with all 35 diagonals, one picked at random. No green, no counts, no answer.
export const Thumb: React.FC = () => {
  const cx = 330, cy = 330, R = 285;
  const pt = (k: number) => pos(DEC, k, cx, cy, R);
  const poly = Array.from({ length: 10 }, (_, k) => pt(k).join(',')).join(' ');
  const a = pt(0), b = pt(4);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Match', 'the', <span key="s" style={{ color: RED }}>Edge?</span>]}>
      <svg width={660} height={660} viewBox="0 0 660 660">
        <polygon points={poly} fill="#f4f5f7" stroke={DARK} strokeWidth={10} strokeLinejoin="round" />
        {ALL10.map(([i, j]) => <line key={`${i}-${j}`} x1={pt(i)[0]} y1={pt(i)[1]} x2={pt(j)[0]} y2={pt(j)[1]} stroke={GREY} strokeWidth={4} opacity={0.8} />)}
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={DARK} strokeWidth={20} strokeLinecap="round" />
        <circle cx={(a[0] + b[0]) / 2 + 60} cy={(a[1] + b[1]) / 2} r={46} fill={VIO} />
        <text x={(a[0] + b[0]) / 2 + 60} y={(a[1] + b[1]) / 2} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill="#fff">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
