import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-stop-sign-diagonals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // level / highlight accent
const OK = C.green; // correct diagonals
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa0a6';
const DARK = '#333333';
const PX = 1150; // right panel x

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, opacity: 1 - ease(f, end - 8, 8), boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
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
const OCT: Poly = { n: 8, a0: 112.5 };
const DEC: Poly = { n: 10, a0: 108 };
type P2 = [number, number];
const pos = (P: Poly, k: number, cx: number, cy: number, R: number, turn = 0): P2 => {
  const a = ((P.a0 + (360 * k) / P.n + turn) * Math.PI) / 180;
  return [cx + R * Math.cos(a), cy - R * Math.sin(a)];
};
const adj = (n: number, a: number, b: number) => ((b - a + n) % n === 1) || ((a - b + n) % n === 1);
const chords = (n: number) => {
  const out: [number, number][] = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!adj(n, a, b)) out.push([a, b]);
  return out;
};
/** Diagonals parallel to a side: corner indices with an odd sum. */
const good = (n: number) => chords(n).filter(([a, b]) => (a + b) % 2 === 1);
const ALL8 = chords(8);
const GOOD8 = good(8);
const GOOD10 = good(10);
const kind8 = (a: number, b: number) => {
  const d = Math.min((b - a + 8) % 8, (a - b + 8) % 8);
  return d === 2 ? 'short' : d === 3 ? 'mid' : 'long';
};
const SHORT8 = ALL8.filter(([a, b]) => kind8(a, b) === 'short');
const LONG8 = ALL8.filter(([a, b]) => kind8(a, b) === 'long');
const DIR_COL: Record<number, string> = { 7: OK, 5: C.blue, 3: VIO, 1: AMB };
const dir8 = (a: number, b: number) => (a + b) % 8;

type Ref = number | P2;
type Item =
  | { t: 's'; a: Ref; b: Ref; color: string; w?: number; from: number; to?: number; dash?: string; ext?: number; dur?: number; op?: number }
  | { t: 'd'; k: number; color: string; r?: number; from: number; to?: number }
  | { t: 'k'; side: number; from: number; to?: number }
  | { t: 'f'; ks: number[]; color: string; from: number; to?: number }
  | { t: 'r'; x: number; y: number; from: number; sx?: number; sy?: number; color?: string };

const seg = (a: Ref, b: Ref, color: string, from: number, o: Partial<Extract<Item, { t: 's' }>> = {}): Item => ({ t: 's', a, b, color, from, ...o });
const dot = (k: number, color: string, from: number, to?: number, r = 16): Item => ({ t: 'd', k, color, from, to, r });

const Fig: React.FC<{ P?: Poly; cx: number; cy: number; R: number; turn?: number; mix?: number; items?: Item[]; dots?: boolean }> = ({ P = OCT, cx, cy, R, turn = 0, mix = 0, items = [], dots = true }) => {
  const f = useCurrentFrame();
  const pt = (k: number): P2 => pos(P, k, cx, cy, R, turn);
  const rf = (r: Ref): P2 => (typeof r === 'number' ? pt(r) : r);
  const pts = (rr: number) => Array.from({ length: P.n }, (_, k) => pos(P, k, cx, cy, rr, turn).join(',')).join(' ');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <polygon points={pts(R)} fill="#f4f5f7" stroke={DARK} strokeWidth={6} strokeLinejoin="round" opacity={1 - mix} />
      {mix > 0 && (
        <>
          <polygon points={pts(R)} fill="#d93a3a" stroke="#a82424" strokeWidth={8} strokeLinejoin="round" opacity={mix} />
          <polygon points={pts(R * 0.9)} fill="none" stroke="#fff" strokeWidth={7} strokeLinejoin="round" opacity={mix} />
        </>
      )}
      {items.map((it, i) => {
        if (f < it.from - 1) return null;
        const fade = it.to === undefined ? 1 : 1 - ease(f, it.to - 6, 6);
        if (fade <= 0) return null;
        if (it.t === 'f') return <polygon key={i} points={it.ks.map((k) => pt(k).join(',')).join(' ')} fill={it.color} opacity={ease(f, it.from, 12) * fade} />;
        if (it.t === 'd') return <circle key={i} cx={pt(it.k)[0]} cy={pt(it.k)[1]} r={(it.r ?? 16) * Math.min(1.15, pop(f, it.from))} fill={it.color} opacity={fade} />;
        if (it.t === 'k') {
          const a = pt(it.side), b = pt((it.side + 1) % P.n);
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
          const nx = (-dy / L) * 18, ny = (dx / L) * 18;
          return <line key={i} x1={mx - nx} y1={my - ny} x2={mx + nx} y2={my + ny} stroke={DARK} strokeWidth={6} strokeLinecap="round" opacity={ease(f, it.from, 8) * fade} />;
        }
        if (it.t === 'r') {
          const L = 30, sx = it.sx ?? 1, sy = it.sy ?? 1;
          return <path key={i} d={`M ${it.x + sx * L} ${it.y} L ${it.x + sx * L} ${it.y + sy * L} L ${it.x} ${it.y + sy * L}`} fill="none" stroke={it.color ?? DARK} strokeWidth={6} opacity={ease(f, it.from, 8) * fade} />;
        }
        const A = rf(it.a), B = rf(it.b);
        const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
        const e = it.ext ?? 0;
        const A2: P2 = [A[0] - (dx / L) * e, A[1] - (dy / L) * e];
        const B2: P2 = [B[0] + (dx / L) * e, B[1] + (dy / L) * e];
        const p = ease(f, it.from, it.dur ?? 12);
        return <line key={i} x1={A2[0]} y1={A2[1]} x2={A2[0] + (B2[0] - A2[0]) * p} y2={A2[1] + (B2[1] - A2[1]) * p} stroke={it.color} strokeWidth={it.w ?? 5} strokeDasharray={it.dash} strokeLinecap="round" opacity={(it.op ?? 1) * fade} />;
      })}
      {dots && Array.from({ length: P.n }, (_, k) => <circle key={k} cx={pt(k)[0]} cy={pt(k)[1]} r={7} fill={DARK} opacity={1 - mix} />)}
    </svg>
  );
};

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; poly?: 'octagon' | 'decagon' }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, poly = 'octagon' }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many diagonals of a {mk(m1, `regular ${poly}`)} are {mk(m2, 'parallel to at least one side')} of the {poly}?
    </div>
  );
};
const CHOICES = ['4', '8', '12', '16', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const faint = (list: [number, number][], op = 0.35): Item[] => list.map(([a, b]) => seg(a, b, GREY, -100, { w: 3, op }));
const stagger = (list: [number, number][], color: string, from: number, gap: number, o: Partial<Extract<Item, { t: 's' }>> = {}): Item[] => list.map(([a, b], i) => seg(a, b, color, from + i * gap, { w: 5, ...o }));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const d0 = wf(scene, 0, 'every');
  const q = wf(scene, 0, 'parallel');
  const items: Item[] = [
    ...ALL8.map(([a, b], i) => seg(a, b, '#ffffff', d0 + i * 2, { w: 4, dur: 8, op: 0.9 })),
    seg(0, 7, '#ffffff', q, { w: 16, dur: 10 }),
  ];
  return (
    <>
      <Fig cx={960} cy={470} R={300} mix={1} items={items} dots={false} />
      <Chip x={1240} y={96} center start={q} color={VIO} size={84}>?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cx = 960 - 400 * k, R = 300 - 60 * k;
  const col = interpolateColors(k, [0, 1], ['#ffffff', GREY]);
  const tk = wf(scene, 1, 'eight', 0, 0, 0);
  const items: Item[] = [
    ...ALL8.map(([a, b]) => seg(a, b, col, -100, { w: 3, op: 0.55 + 0.35 * (1 - k) })),
    ...Array.from({ length: 8 }, (_, s): Item => ({ t: 'k', side: s, from: tk + s * 4 })),
  ];
  const pulses = ['four', 'eight', 'twelve', 'sixteen', 'twenty'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Fig cx={cx} cy={470} R={R} mix={1 - k} items={items} dots={k > 0.3} />
      <QCard x={1020} y={150} w={840} m1={wf(scene, 1, 'regular octagon')} m2={wf(scene, 2, 'parallel')} />
      <ChoiceRow x={1020} y={470} start={10} pulses={pulses} />
      <Chip x={330} y={735} center soft color={DARK} start={tk} end={at(scene, 2)}>8 equal sides</Chip>
      <Chip x={800} y={735} center soft color={DARK} start={wf(scene, 1, 'eight', 0, 0, 1)} end={at(scene, 2)}>8 equal angles</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const cx = 560, cy = 470, R = 240;
  const dg = wf(scene, 0, 'joins');
  const sd = wf(scene, 0, 'next to');
  const p = wf(scene, 1, 'parallel');
  const tt = wf(scene, 1, 'train');
  const items: Item[] = [
    ...faint(ALL8, 0.22),
    seg(0, 2, DARK, dg, { w: 9 }),
    seg(0, 7, DARK, sd, { w: 11 }),
  ];
  const f = useCurrentFrame();
  const rail = (y: number, s: number) => <line x1={1100} y1={y} x2={1100 + 700 * ease(f, s, 18)} y2={y} stroke={DARK} strokeWidth={10} strokeLinecap="round" />;
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} items={items} />
      <Chip x={cx + 20} y={395} center soft color={DARK} start={dg + 6}>diagonal</Chip>
      <Chip x={cx} y={150} center soft color={DARK} start={sd + 4}>side</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= p && (
          <>
            {rail(330, p)}
            {rail(450, p + 8)}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={1150 + i * 100} y1={310} x2={1150 + i * 100} y2={470} stroke={GREY} strokeWidth={8} opacity={ease(f, tt + i * 3, 8)} />)}
          </>
        )}
      </svg>
      <Label x={1100} y={520} start={p + 10} end={tt} color={GRN}>point the same way</Label>
      <Chip x={1450} y={600} center soft color={GRN} start={wf(scene, 1, 'one side')}>one side is enough</Chip>
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; poly: 'octagon' | 'decagon' }> = ({ scene, poly }) => {
  const dec = poly === 'decagon';
  const items = dec ? [] : faint(ALL8, 0.4);
  return (
    <>
      <QCard w={1000} poly={poly} />
      {!dec && <ChoiceRow x={60} y={410} />}
      <Fig P={dec ? DEC : OCT} cx={560} cy={dec ? 590 : 690} R={dec ? 190 : 135} items={items} />
      <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} poly="octagon" />;

// ---------- solution 1: sort by direction ----------
const Level: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const cx = 760, cy = 470, R = 300;
  const pairs: [number, number][] = [[0, 7], [1, 6], [2, 5], [3, 4]];
  const ps = wf(scene, 2, 'pairs');
  const items: Item[] = [
    seg(0, 7, GRN, wf(scene, 0, 'set'), { w: 16, dur: 14 }),
    seg(0, 7, VIO, wf(scene, 1, 'level'), { w: 4, dash: '14 12', ext: 160, to: L2 + 400 }),
    seg([cx, 160], [cx, 790], VIO, wf(scene, 2, 'matches'), { w: 4, dash: '14 12', dur: 24 }),
    ...pairs.flatMap(([a, b], i): Item[] => [
      dot(a, GRN, ps + i * 14, undefined, 14), dot(b, GRN, ps + i * 14, undefined, 14),
      seg(a, b, VIO, ps + i * 14, { w: 4, dash: '14 12', ext: i === 0 ? 160 : 100 }),
    ]),
    seg(0, 7, GRN, wf(scene, 3, 'top pair'), { w: 16 }),
    seg(3, 4, GRN, wf(scene, 3, 'bottom pair'), { w: 16 }),
    seg(1, 6, OK, wf(scene, 4, 'level diagonals'), { w: 12 }),
    seg(2, 5, OK, wf(scene, 4, 'level diagonals', 0, 8), { w: 12 }),
    seg(0, 2, GREY, wf(scene, 5, 'tilt', 0, -20), { w: 8 }),
    seg(1, 3, GREY, wf(scene, 5, 'tilt', 0, -10), { w: 8 }),
  ];
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} items={items} />
      <Chip x={1000} y={120} start={wf(scene, 0, 'flat')} end={L1} color={GRN} soft>flat on top</Chip>
      <Label x={PX} y={250} w={720} start={wf(scene, 1, 'a level line')} end={L3} color={VIO}>level = both ends at the same height</Label>
      <Label x={PX} y={250} start={wf(scene, 3, 'four')} color={C.ink} size={60}>4 heights</Label>
      <Label x={PX} y={330} start={wf(scene, 3, 'four', 0, 0, 1)} color={C.ink} size={60}>4 pairs</Label>
      <Chip x={760} y={105} center start={wf(scene, 3, 'top side')} end={L4} color={GRN} soft>top side</Chip>
      <Chip x={760} y={762} center start={wf(scene, 3, 'bottom side')} end={L4} color={GRN} soft>bottom side</Chip>
      <Label x={PX} y={470} start={wf(scene, 4, 'two')} end={L5} size={60} color={OK}>2 middle pairs</Label>
      <Label x={PX} y={550} start={wf(scene, 4, 'two', 0, 0, 1)} end={L5} size={60} color={OK}>2 level diagonals</Label>
      <Label x={PX} y={630} w={720} start={wf(scene, 4, 'parallel')} end={L5} color={C.ink}>parallel to the top and bottom sides</Label>
      <Chip x={PX} y={470} start={wf(scene, 5, 'tilt')} color={GREY}>tilted: different heights</Chip>
    </>
  );
};

// ---------- solution 1: spin ----------
const Spin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const cx = 760, cy = 470, R = 300;
  const t1 = wf(scene, 0, 'eighth');
  const t2 = L2 + 2, t3 = L2 + 34, tb = L3 + 4;
  const turn = 45 * (ease(f, t1, 30) + ease(f, t2, 24) + ease(f, t3, 24)) - 135 * ease(f, tb, 40);
  const e1 = t1 + 30, e2 = t2 + 24, e3 = t3 + 24;
  const top = (m: number): [number, number] => [(15 - m) % 8, (8 - m) % 8];
  const bot = (m: number): [number, number] => [(11 - m) % 8, (12 - m) % 8];
  const grpCols = (s: number) => DIR_COL[s];
  const chordsOf = (s: number) => GOOD8.filter(([a, b]) => dir8(a, b) === s);
  const grp = (s: number, from: number, thin: number): Item[] =>
    chordsOf(s).flatMap(([a, b]): Item[] => [
      seg(a, b, OK, from, { w: 12, to: thin }),
      seg(a, b, OK, thin, { w: 6, dur: 1, op: 0.75, to: L3 }),
    ]);
  const sidesGlow = (m: number, from: number, to: number): Item[] => [
    seg(top(m)[0], top(m)[1], GRN, from, { w: 16, to }),
    seg(bot(m)[0], bot(m)[1], GRN, from, { w: 16, to }),
  ];
  const guide = (m: number, from: number, to: number): Item[] => [
    seg(top(m)[0], top(m)[1], VIO, from, { w: 4, dash: '14 12', ext: 140, to }),
  ];
  const items: Item[] = [
    ...grp(7, 0, L1),
    ...sidesGlow(1, wf(scene, 0, 'lands'), t2),
    ...guide(1, wf(scene, 0, 'flat'), t2),
    ...grp(5, wf(scene, 1, 'turn'), L2 + 400),
    ...sidesGlow(2, e2, t3),
    ...grp(3, e2, t3 + 24),
    ...sidesGlow(3, e3, tb),
    ...grp(1, e3, INF),
    // L4: recolour by direction group
    ...[7, 5, 3, 1].flatMap((s) => chordsOf(s).map(([a, b]) => seg(a, b, grpCols(s), L3, { w: 10, dur: 1 }))),
  ];
  const end = lineEnd(scene, 5);
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} turn={turn} items={items} />
      <Chip x={PX} y={250} start={t1} end={L2} color={VIO} soft>1/8 turn ↺</Chip>
      <Chip x={PX} y={360} start={wf(scene, 1, 'two')} end={L2 + 120} color={OK} soft>2 new level diagonals</Chip>
      <Label x={PX} y={250} w={720} start={wf(scene, 2, 'opposite')} end={L3} color={GRN}>opposite sides point the same way</Label>
      <Label x={PX} y={400} start={wf(scene, 2, 'four')} end={L3} size={64}>4 directions</Label>
      <EqSplit x={PX} y={250} size={72} parts={[[T`4`, wf(scene, 3, 'four')], [T`{}\times 2`, wf(scene, 3, 'two')], [T`= 8`, wf(scene, 5, 'eight')]]} lastColor={OK} />
      <Label x={PX} y={370} w={720} start={wf(scene, 3, 'a line')} end={L4} color={C.ink}>each line points one way</Label>
      <Label x={PX} y={510} w={720} start={wf(scene, 3, 'none')} end={L4} color={GRN}>so no double count</Label>
      <ChoiceRow x={PX - 10} y={730} start={L4} greenAt={end} />
      <Confetti x={1640} y={480} start={end} seed={5} />
      <Badge x={1640} y={480} value="8" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count from one corner ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8);
  const cx = 760, cy = 470, R = 300;
  const mid12: P2 = [pos(OCT, 1, cx, cy, R)[0], cy];
  const x03 = pos(OCT, 0, cx, cy, R)[0];
  const fan = wf(scene, 0, 'five');
  const items: Item[] = [
    dot(0, GRN, wf(scene, 0, 'one corner'), L8, 20),
    seg(0, 1, '#cfd4e2', wf(scene, 0, 'neighbors') - 6, { w: 9 }),
    seg(0, 7, '#cfd4e2', wf(scene, 0, 'neighbors') - 6, { w: 9 }),
    ...[2, 3, 4, 5, 6].map((k, i) => seg(0, k, GREY, fan + i * 8, { w: 5, to: L1 + 400 })),
    // L2 kinds
    seg(0, 2, GREY, wf(scene, 1, 'skip', 0, 0, 0), { w: 8, to: L2 }),
    seg(0, 6, GREY, wf(scene, 1, 'skip', 0, 6, 0), { w: 8, to: L2 }),
    seg(0, 3, VIO, wf(scene, 1, 'skip', 0, 0, 1), { w: 8, to: L2 }),
    seg(0, 5, VIO, wf(scene, 1, 'skip', 0, 6, 1), { w: 8, to: L2 }),
    seg(0, 4, AMB, wf(scene, 1, 'straight'), { w: 8, to: L2 }),
    // L3 trapezoid + mirror
    { t: 'f', ks: [0, 1, 2, 3], color: 'rgba(123,97,255,0.14)', from: wf(scene, 2, 'together'), to: L4 },
    seg(0, 3, VIO, wf(scene, 2, 'take'), { w: 10, to: L3 + 4 }),
    seg(1, 2, VIO, wf(scene, 2, 'side'), { w: 10, to: L3 + 4 }),
    seg(mid12, [pos(OCT, 5, cx, cy, R)[0], cy] as P2, VIO, wf(scene, 2, 'mirror'), { w: 4, dash: '14 12', ext: 40, to: L4 }),
    // L4 right angles + green
    seg(0, 3, OK, L3 + 4, { w: 12, to: L4 }),
    seg(1, 2, OK, L3 + 4, { w: 12, to: L4 }),
    { t: 'r', x: mid12[0], y: cy, from: wf(scene, 3, 'right'), sx: 1, sy: -1, to: L4 },
    { t: 'r', x: x03, y: cy, from: wf(scene, 3, 'right', 0, 6), sx: 1, sy: -1, to: L4 },
    // L5 tilted
    seg(0, 2, GREY, L4 + 4, { w: 9, to: L5 }),
    seg(0, 6, GREY, L4 + 4, { w: 9, to: L5 }),
    seg(0, 4, GREY, L4 + 4, { w: 9, to: L5 }),
    seg(0, 3, OK, wf(scene, 5, 'two', 0, 0, 0), { w: 12, to: L6 }),
    seg(0, 5, OK, wf(scene, 5, 'two', 0, 8, 0), { w: 12, to: L6 }),
    ...Array.from({ length: 8 }, (_, k) => dot(k, GRN, wf(scene, 5, 'eight') + k * 5, L6, 14)),
    // L7: one diagonal, both ends
    seg(0, 5, OK, L6 + 4, { w: 12, to: L8 }),
    dot(0, AMB, wf(scene, 6, 'two ends'), L8, 18),
    dot(5, AMB, wf(scene, 6, 'two ends', 0, 8), L8, 18),
  ];
  const end = lineEnd(scene, 7);
  const y0 = 250;
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} items={items} />
      {/* L1 */}
      <Label x={PX} y={y0} start={wf(scene, 0, 'two')} end={L1} size={56}>skip 2 neighbors</Label>
      <Label x={PX} y={y0 + 80} start={fan} end={L1} size={56} color={GRN}>→ 5 diagonals</Label>
      {/* L2 */}
      <Label x={PX} y={y0} start={wf(scene, 1, 'two')} end={L2} size={56} color={GREY}>×2 skip 1 corner</Label>
      <Label x={PX} y={y0 + 80} start={wf(scene, 1, 'two', 0, 0, 1)} end={L2} size={56} color={VIO}>×2 skip 2 corners</Label>
      <Label x={PX} y={y0 + 160} start={wf(scene, 1, 'one')} end={L2} size={56} color={AMB}>×1 straight across</Label>
      {/* L3 */}
      <Label x={PX} y={y0} start={wf(scene, 2, 'two')} end={L3} size={56} color={VIO}>skips 2 corners</Label>
      {/* L4 */}
      <Chip x={PX} y={y0} start={wf(scene, 3, 'two lines')} end={L4} color={OK} soft>same fold → parallel</Chip>
      {/* L5 */}
      <Chip x={PX} y={y0} start={wf(scene, 4, 'tilt')} end={L5} color={GREY}>tilted</Chip>
      <Label x={PX} y={y0 + 90} w={720} start={wf(scene, 4, 'never')} end={L5} color={C.ink}>never match a side</Label>
      {/* L6 */}
      <Label x={PX} y={y0} start={wf(scene, 5, 'two', 0, 0, 0)} end={L6} size={60} color={OK}>2 per corner</Label>
      <EqSplit x={PX} y={y0 + 90} size={72} end={L6} parts={[[T`8`, wf(scene, 5, 'eight')], [T`{}\times 2`, wf(scene, 5, 'two', 0, 0, 1)], [T`= 16`, wf(scene, 5, 'sixteen')]]} lastColor={OK} />
      {/* L7 */}
      <Label x={PX} y={y0} w={720} start={wf(scene, 6, 'twice')} end={L7} color={AMB}>counted from both ends</Label>
      <EqSplit x={PX} y={y0 + 150} size={72} end={L7} parts={[[T`16 \div 2`, wf(scene, 6, 'halved')]]} />
      <EqSplit x={PX} y={y0 + 150} size={72} end={L8} parts={[[T`16 \div 2 =`, L7], [T`8`, wf(scene, 7, 'eight')]]} lastColor={OK} />
      <Confetti x={1640} y={640} start={end} seed={7} />
      <Badge x={1640} y={640} value="8" start={end} end={L8} />
      <Chime start={end} />
      {/* L9 */}
      <Chip x={PX} y={y0} start={L8} color={VIO}>When to use it</Chip>
      <Label x={PX} y={y0 + 110} start={wf(scene, 8, 'all corners')} size={56} color={C.ink}>all corners alike</Label>
      <Label x={PX} y={y0 + 190} start={wf(scene, 8, 'count one')} size={56} color={GRN}>→ count from one</Label>
      <Label x={PX} y={y0 + 270} start={wf(scene, 8, 'fix the double')} size={56} color={VIO}>→ fix the double count</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const cx = 380, cy = 480, R = 190;
  const hdr = (val: string, s: number, e: number) => <Chip x={860} y={190} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const l = wf(scene, 0, 'long');
  const items: Item[] = [
    // A: four long ones
    ...LONG8.map(([a, b], i) => seg(a, b, RED, l + i * 8, { w: 8, to: L2 })),
    // D: one diagonal, both ends glow
    seg(0, 5, OK, wf(scene, 2, 'once'), { w: 10, to: L3 }),
    dot(0, AMB, wf(scene, 2, 'from', 0, 0), L3, 16),
    dot(5, AMB, wf(scene, 2, 'end'), L3, 16),
    // E: all twenty
    ...ALL8.map(([a, b], i) => seg(a, b, RED, wf(scene, 3, 'every') + i * 2, { w: 5, to: L4 + 160 })),
    ...[...SHORT8, ...LONG8].map(([a, b]) => seg(a, b, GREY, L4 + 4, { w: 6, to: L5 })),
    ...GOOD8.map(([a, b]) => seg(a, b, OK, wf(scene, 4, 'only'), { w: 10, to: L5 })),
    // C: short + long
    ...SHORT8.map(([a, b], i) => seg(a, b, RED, wf(scene, 5, 'short', 0, 0, 0) + i * 3, { w: 7 })),
    ...LONG8.map(([a, b], i) => seg(a, b, RED, wf(scene, 5, 'long') + i * 4, { w: 7 })),
  ];
  const sx = (s: number) => ease(f, s, 14);
  return (
    <>
      <Fig cx={cx} cy={cy} R={R} items={items} />
      <Card x={800} y={160} w={1060} h={660} start={0} />
      {hdr('A · 4', wf(scene, 0, 'four'), L2)}
      {hdr('D · 16', wf(scene, 2, 'sixteen'), L3 + 400)}
      {hdr('E · 20', wf(scene, 3, 'twenty'), L5 + 400)}
      {hdr('C · 12', wf(scene, 5, 'twelve'), INF)}
      {/* A */}
      <Label x={860} y={330} start={wf(scene, 0, 'four')} end={L1} size={60} color={RED}>4 long diagonals</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= wf(scene, 1, 'tilt') && f < L2 + 100 && (
          <g opacity={sx(wf(scene, 1, 'tilt')) * (1 - ease(f, L2 + 90, 10))}>
            <line x1={900} y1={640} x2={1380} y2={640} stroke={DARK} strokeWidth={8} />
            <polygon points="1380,622 1410,640 1380,658" fill={DARK} />
            <line x1={900} y1={640} x2={1380} y2={466} stroke={RED} strokeWidth={8} />
            <polygon points="1372,452 1404,452 1386,482" fill={RED} transform="rotate(-8 1380 466)" />
          </g>
        )}
      </svg>
      <Label x={1440} y={612} start={wf(scene, 1, 'side directions')} end={L2 + 100} size={48} color={DARK}>side direction</Label>
      <Label x={1010} y={420} start={wf(scene, 1, 'tilt')} end={L2 + 100} size={52} color={RED}>tilted</Label>
      <Label x={860} y={700} start={wf(scene, 1, 'none')} end={L2} size={52} color={RED}>none of the 4 is parallel</Label>
      <Strike x={855} y={230} w={215} start={wf(scene, 1, 'parallel')} end={L2} />
      {/* D */}
      <EqSplit x={860} y={330} end={L3} parts={[[T`8 \times 2`, wf(scene, 2, 'twice')], [T`= 16`, wf(scene, 2, 'twice', 0, 14)]]} />
      <Label x={860} y={430} w={900} start={wf(scene, 2, 'once')} end={L3} size={52} color={AMB}>counted once from each end</Label>
      <EqSplit x={860} y={560} end={L3} parts={[[T`16 \div 2`, wf(scene, 2, 'divide')]]} lastColor={OK} />
      {/* E */}
      <EqSplit x={860} y={330} end={L4} parts={[[T`8`, wf(scene, 3, 'eight')], [T`{}\times 5`, wf(scene, 3, 'five')], [T`= 40`, wf(scene, 3, 'forty')]]} />
      <EqSplit x={860} y={430} end={L4} parts={[[T`40 \div 2`, wf(scene, 3, 'halved')], [T`= 20`, wf(scene, 3, 'twenty', 0, 0, 1)]]} />
      <Label x={860} y={330} w={900} start={wf(scene, 4, 'tilt')} end={L5} size={52} color={RED}>short and long ones tilt away from every side</Label>
      <Label x={860} y={500} w={900} start={wf(scene, 4, 'only')} end={L5} size={56} color={OK}>only the 8 middle ones match</Label>
      {/* C */}
      <Label x={860} y={330} w={900} start={wf(scene, 5, 'what')} end={L6} size={52} color={RED}>if you added the short and the long ones</Label>
      <EqSplit x={860} y={330} parts={[[T`8`, wf(scene, 6, 'eight')], [T`{}+ 4`, wf(scene, 6, 'four')], [T`= 12`, wf(scene, 6, 'twelve')]]} />
      <Label x={860} y={450} w={900} start={wf(scene, 6, 'not one')} size={52} color={RED}>none of these is parallel to a side</Label>
      <Strike x={855} y={230} w={215} start={wf(scene, 6, 'parallel')} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const tk = wf(scene, 0, 'ten');
  const items: Item[] = Array.from({ length: 10 }, (_, s): Item => ({ t: 'k', side: s, from: tk + s * 5 }));
  return (
    <>
      <Fig P={DEC} cx={700} cy={470} R={300} items={items} />
      <QCard x={PX - 30} y={150} w={760} poly="decagon" m1={INF} />
      <Chip x={PX} y={480} start={tk} color={DARK} soft>10 equal sides</Chip>
      <Chip x={PX} y={580} start={wf(scene, 0, 'ten', 0, 0, 1)} color={DARK} soft>10 equal angles</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} poly="decagon" />;

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const cx = 700, cy = 470, R = 300;
  const pairs: [number, number][] = [[0, 9], [1, 8], [2, 7], [3, 6], [4, 5]];
  const pp = wf(scene, 0, 'pairs');
  const f15 = wf(scene, 4, 'fifteen');
  const c0 = GOOD10.filter(([a]) => a === 0).concat(GOOD10.filter(([, b]) => b === 0));
  const items: Item[] = [
    seg(0, 9, GRN, wf(scene, 0, 'side'), { w: 16, to: L1 }),
    seg([cx, 150], [cx, 790], VIO, wf(scene, 0, 'ten'), { w: 4, dash: '14 12', dur: 20, to: L1 + 300 }),
    ...pairs.map(([a, b], i) => seg(a, b, VIO, pp + i * 8, { w: 4, dash: '14 12', ext: 40, to: L3 })),
    seg(0, 9, GRN, wf(scene, 1, 'sides'), { w: 16, to: L3 }),
    seg(4, 5, GRN, wf(scene, 1, 'sides'), { w: 16, to: L3 }),
    ...[[1, 8], [2, 7], [3, 6]].map(([a, b], i) => seg(a, b, OK, wf(scene, 1, 'three') + i * 10, { w: 12, to: L4 })),
    ...GOOD10.map(([a, b], i) => seg(a, b, OK, f15 + i * 1, { w: 6, to: L5 })),
    ...GOOD10.map(([a, b]) => seg(a, b, OK, L5, { w: 4, dur: 1, op: 0.2 })),
    ...c0.map(([a, b]) => seg(a, b, OK, L5 + 6, { w: 12, dur: 14 })),
  ];
  const end = lineEnd(scene, 4);
  const dirs = [0, 36, 72, 108, 144];
  return (
    <>
      <Fig P={DEC} cx={cx} cy={cy} R={R} items={items} />
      {/* L1 */}
      <Label x={PX} y={250} start={wf(scene, 0, 'ten')} end={L1} size={60}>10 corners</Label>
      <Label x={PX} y={330} start={wf(scene, 0, 'five')} end={L1} size={60} color={VIO}>5 pairs</Label>
      <Chip x={cx} y={120} center start={wf(scene, 1, 'sides')} end={L3} color={GRN} soft>side</Chip>
      <Chip x={cx} y={760} center start={wf(scene, 1, 'sides')} end={L3} color={GRN} soft>side</Chip>
      <Label x={PX} y={250} start={wf(scene, 1, 'three')} end={L2} size={60} color={OK}>3 level diagonals</Label>
      <Label x={PX} y={340} start={wf(scene, 1, 'one')} end={L2} size={48} color={OK}>through the center</Label>
      {/* L3 */}
      <Label x={PX} y={250} start={wf(scene, 2, 'ten')} end={L3} size={60}>10 sides</Label>
      <Label x={PX} y={330} start={wf(scene, 2, 'five')} end={L3} size={60} color={VIO}>→ 5 directions</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= wf(scene, 2, 'five') && f < L3 &&
          dirs.map((d, i) => {
            const a = (d * Math.PI) / 180;
            return <line key={i} x1={1720 - 90 * Math.cos(a)} y1={620 + 90 * Math.sin(a)} x2={1720 + 90 * Math.cos(a)} y2={620 - 90 * Math.sin(a)} stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={ease(f, wf(scene, 2, 'directions') + i * 6, 8)} />;
          })}
      </svg>
      {/* L4-L5 */}
      <EqSplit x={PX} y={250} size={72} end={L5} parts={[[T`5`, wf(scene, 3, 'five')], [T`{}\times 3`, wf(scene, 3, 'three')], [T`= 15`, f15]]} lastColor={OK} />
      <Confetti x={1640} y={560} start={end} seed={9} />
      <Badge x={1640} y={560} value="15" start={end} end={L5 + 20} />
      <Chime start={end} />
      {/* L6 */}
      <EqSplit x={PX} y={250} size={72} parts={[[T`5 \times 3 = 15`, L5]]} />
      <Label x={PX} y={350} start={wf(scene, 5, 'three')} size={52} color={OK}>3 good ones per corner</Label>
      <EqSplit x={PX} y={430} size={64} parts={[[T`10`, wf(scene, 5, 'ten')], [T`{}\times 3`, wf(scene, 5, 'three', 0, 0, 1)], [T`= 30`, wf(scene, 5, 'thirty')]]} />
      <EqSplit x={PX} y={530} size={64} parts={[[T`30 \div 2`, wf(scene, 5, 'halved')], [T`= 15`, wf(scene, 5, 'fifteen')]]} lastColor={OK} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const items: Item[] = [
    seg(0, 7, GRN, wf(scene, 1, 'flat'), { w: 12 }),
    seg(1, 6, OK, wf(scene, 1, 'pair'), { w: 12 }),
    seg(2, 5, OK, wf(scene, 1, 'pair', 0, 8), { w: 12 }),
    ...[0, 7, 1, 6, 2, 5, 3, 4].map((k, i) => dot(k, GRN, wf(scene, 1, 'pair') + i * 3, undefined, 12)),
  ];
  const sign = wf(scene, 2, 'see', 0, -6);
  const items2: Item[] = [seg(1, 6, '#ffffff', wf(scene, 2, 'level'), { w: 10 }), seg(2, 5, '#ffffff', wf(scene, 2, 'level', 0, 10), { w: 10 })];
  return (
    <>
      <Label x={960} y={240} center start={wf(scene, 0, 'parallel')} end={L1} size={72} weight={900}>Parallel lines point the same way</Label>
      <Chip x={960} y={420} center start={wf(scene, 0, 'sort')} end={L1} color={GRN} size={64}>sort the lines by direction</Chip>
      {L1 > 0 && <Win2 from={L1} to={L2}>
        <Fig cx={460} cy={470} R={230} items={items} />
        <Label x={860} y={290} start={wf(scene, 1, 'turn')} size={56} weight={900}>Turn a side flat</Label>
        <Label x={860} y={400} start={wf(scene, 1, 'pair')} size={56} weight={900} color={GRN}>Pair corners at the same height</Label>
        <Label x={860} y={510} start={wf(scene, 1, 'count')} size={56} weight={900} color={VIO}>Count each direction once</Label>
      </Win2>}
      <Win2 from={L2} to={sign}>
        <Fig cx={960} cy={440} R={290} mix={1} items={items2} dots={false} />
      </Win2>
      <SignOff start={sign} text="See you down the road!" />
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
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the stop sign with all 20 diagonals, top side glowing. No answer, no choices.
export const Thumb: React.FC = () => {
  const cx = 330, cy = 330, R = 285;
  const pt = (k: number) => pos(OCT, k, cx, cy, R);
  const poly = (rr: number) => Array.from({ length: 8 }, (_, k) => pos(OCT, k, cx, cy, rr).join(',')).join(' ');
  const a = pt(0), b = pt(7);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Copy', 'the Top', <span key="s" style={{ color: RED }}>Edge?</span>]}>
      <svg width={660} height={660} viewBox="0 0 660 660">
        <polygon points={poly(R)} fill="#d93a3a" stroke="#a82424" strokeWidth={10} strokeLinejoin="round" />
        <polygon points={poly(R * 0.91)} fill="none" stroke="#fff" strokeWidth={8} strokeLinejoin="round" />
        {ALL8.map(([i, j]) => <line key={`${i}-${j}`} x1={pt(i)[0]} y1={pt(i)[1]} x2={pt(j)[0]} y2={pt(j)[1]} stroke="#fff" strokeWidth={4} opacity={0.85} />)}
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={OK} strokeWidth={22} strokeLinecap="round" />
        <polygon points="300,2 360,2 330,46" fill={OK} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
