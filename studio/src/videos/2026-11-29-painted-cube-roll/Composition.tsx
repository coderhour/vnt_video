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

export const SLUG = '2026-11-29-painted-cube-roll';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const PUR = '#7b61ff'; // 3 painted faces
const TEAL = '#0cc281'; // 2 painted faces
const AMB = '#f59e0b'; // 1 painted face
const GREY = '#9ca3af'; // no paint
const PAINT = '#3b82f6';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Words of line i; hyphenated words ("thirty-six") become two tokens a few frames apart. */
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, f] of raw) {
    const parts = w.split(/[^a-z0-9']+/).filter(Boolean);
    parts.forEach((p, k) => out.push([p, f + k * 5]));
  }
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59e0b}{${s}}`;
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** KaTeX that swaps from `a` (denominator hidden) to `b` at frame `at`. */
const Sw: React.FC<{ a: string; b: string; at: number; size: number; color?: string }> = ({ a, b, at, size, color }) => {
  const f = useCurrentFrame();
  return <Tex tex={f >= at ? b : a} size={size} color={color} />;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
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

const Dot: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children?: React.ReactNode }> = ({ x, y, start, size = 64, color = GRN, children = '✓' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, start))})` }}>{children}</div>
  );
};

// ---------- isometric painted cube ----------
const S3 = 0.866;
type Face = 'T' | 'L' | 'R';
type Ov = { c: string; a: number } | null | undefined;
const SHADE: Record<Face, string> = { T: '#6aa6fa', L: PAINT, R: '#2d6be0' };
const GSHADE: Record<Face, string> = { T: '#d1d5db', L: '#aab0bb', R: '#8b93a1' };
const WOOD: Record<Face, string> = { T: '#f9f2e2', L: '#efe4cc', R: '#e0d3b4' };

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const proj = (n: number, u: number, ox: number, oy: number) => (x: number, y: number, z: number): [number, number] =>
  [ox + (x - y) * u * S3, oy + (x + y - n) * u * 0.5 - (z - n / 2) * u];
const pts = (p: [number, number][]) => p.map((q) => q.join(',')).join(' ');

/** The n x n x n block, three faces toward the viewer, a grid of n x n cells on each. `ov` colours single cells. */
const Cube: React.FC<{ n: number; u: number; ox: number; oy: number; ov?: (face: Face, cube: [number, number, number]) => Ov; opacity?: number; gap?: number; grey?: boolean }> = ({
  n, u, ox, oy, ov, opacity = 1, gap = 1, grey = false,
}) => {
  const P = proj(n, u, ox, oy);
  const cells: { face: Face; cube: [number, number, number]; poly: [number, number][] }[] = [];
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      cells.push({ face: 'T', cube: [a, b, n - 1], poly: [P(a, b, n), P(a + 1, b, n), P(a + 1, b + 1, n), P(a, b + 1, n)] });
      cells.push({ face: 'L', cube: [a, n - 1, b], poly: [P(a, n, b), P(a + 1, n, b), P(a + 1, n, b + 1), P(a, n, b + 1)] });
      cells.push({ face: 'R', cube: [n - 1, a, b], poly: [P(n, a, b), P(n, a + 1, b), P(n, a + 1, b + 1), P(n, a, b + 1)] });
    }
  }
  const shr = (poly: [number, number][]): [number, number][] => {
    const cx = poly.reduce((s, q) => s + q[0], 0) / 4;
    const cy = poly.reduce((s, q) => s + q[1], 0) / 4;
    return poly.map(([x, y]) => [cx + (x - cx) * gap, cy + (y - cy) * gap]);
  };
  const shade = grey ? GSHADE : SHADE;
  return (
    <Svg>
      <g opacity={opacity}>
        {cells.map((c, i) => (
          <polygon key={i} points={pts(shr(c.poly))} fill={shade[c.face]} stroke={grey ? '#4b5563' : '#1d4ed8'} strokeOpacity={0.4} strokeWidth={2} strokeLinejoin="round" />
        ))}
        {ov && cells.map((c, i) => {
          const o = ov(c.face, c.cube);
          if (!o || o.a <= 0) return null;
          return <polygon key={'o' + i} points={pts(shr(c.poly))} fill={o.c} fillOpacity={0.5 * o.a} stroke={o.c} strokeOpacity={o.a} strokeWidth={5} strokeLinejoin="round" />;
        })}
      </g>
    </Svg>
  );
};

/** One unit cube (a die): three visible faces, the bottom drawn dashed (x-ray) when `hid`. 'b' = paint, 'w' = bare wood. */
type Fill = 'b' | 'w';
const Die: React.FC<{ u: number; ox: number; oy: number; T?: Fill; L?: Fill; R?: Fill; B?: Fill; hid?: boolean; ring?: Partial<Record<Face, string>>; rot?: number; opacity?: number }> = ({
  u, ox, oy, T: t = 'b', L: l = 'w', R: r = 'b', B: b = 'w', hid = false, ring = {}, rot = 0, opacity = 1,
}) => {
  const P = proj(1, u, ox, oy);
  const faces: [Face, Fill, [number, number][]][] = [
    ['T', t, [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)]],
    ['L', l, [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)]],
    ['R', r, [P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)]],
  ];
  const bot = [P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)];
  return (
    <g transform={`rotate(${rot} ${ox} ${oy})`} opacity={opacity}>
      {faces.map(([f, k, poly]) => (
        <polygon key={f} points={pts(poly)} fill={k === 'b' ? SHADE[f] : WOOD[f]} stroke={k === 'b' ? '#1d4ed8' : '#c9bfa9'} strokeWidth={4} strokeLinejoin="round" />
      ))}
      {hid && <polygon points={pts(bot)} fill={b === 'b' ? 'rgba(37,99,235,0.38)' : 'rgba(60,60,60,0.06)'} stroke="#5b6475" strokeWidth={4} strokeDasharray="10 8" strokeLinejoin="round" />}
      {faces.map(([f, , poly]) => (ring[f] ? <polygon key={'r' + f} points={pts(poly)} fill={ring[f]} fillOpacity={0.22} stroke={ring[f]} strokeWidth={7} strokeLinejoin="round" /> : null))}
    </g>
  );
};
const Table: React.FC<{ cx: number; cy: number; rx: number; ry?: number; start?: number }> = ({ cx, cy, rx, ry = rx * 0.34, start = 0 }) => {
  const f = useCurrentFrame();
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#e3e7ef" stroke="#d3d9e5" strokeWidth={4} opacity={ease(f, start, 10)} />;
};

/** A die that leaves (x0,y0) and tumbles to (x1,y1) over `dur` frames; then sits there. */
const RollDie: React.FC<{ start: number; dur?: number; from: [number, number, number]; to: [number, number, number]; arc?: number; spins?: number } & Omit<React.ComponentProps<typeof Die>, 'ox' | 'oy' | 'u' | 'rot'>> = ({
  start, dur = 56, from, to, arc = 240, spins = 2, ...rest
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const x = lerp(from[0], to[0], p);
  const y = lerp(from[1], to[1], p) - 4 * arc * p * (1 - p);
  const u = lerp(from[2], to[2], p);
  return <Svg><Die u={u} ox={x} oy={y} rot={p < 1 ? 360 * spins * p : 0} {...rest} /></Svg>;
};

// cube bookkeeping
const tcount = (c: number[], n: number) => c.filter((v) => v === 0 || v === n - 1).length;
const cornerIdx = (c: number[]) => {
  const all: string[] = [];
  for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) all.push(`${x}${y}${z}`);
  all.sort((a, b) => b.split('').filter((q) => q === '1').length - a.split('').filter((q) => q === '1').length || (a < b ? 1 : -1));
  return all.indexOf(c.map((v) => (v === 0 ? 0 : 1)).join(''));
};
const edgeInfo = (c: number[], n: number) => {
  const flag = c.map((v) => (v === 0 ? 0 : v === n - 1 ? 1 : -1));
  const free = flag.indexOf(-1);
  const fixed = flag.filter((v) => v >= 0);
  return { key: `${free}:${flag.map((v) => (v < 0 ? 'x' : v)).join('')}`, vis: fixed.some((v) => v === 1) };
};
const EDGE_ORDER = (() => {
  const vis: string[] = [];
  const hid: string[] = [];
  for (let free = 0; free < 3; free++) {
    for (let a = 0; a < 2; a++) {
      for (let b = 0; b < 2; b++) {
        const flag = [0, 1, 2].map((ax) => (ax === free ? 'x' : ax === [0, 1, 2].filter((q) => q !== free)[0] ? a : b));
        const key = `${free}:${flag.join('')}`;
        ((a === 1 || b === 1) ? vis : hid).push(key);
      }
    }
  }
  return [...vis, ...hid];
})();

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: Math.max(48, sz), fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A {mk(m1, '5 × 5 × 5')} cube is {mk(m2, 'painted on all six faces')}. Then it is cut into {mk(m3, '125 unit cubes')}. One unit cube is picked at random and {mk(m4, 'rolled like a fair die')} onto a table. What is the probability that {mk(m5, 'at least one of its five faces you can see')} is painted?
    </div>
  );
};
const CHOICES = ['27', '36', '44', '89', '98'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 56, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <Tex tex={T`\dfrac{${c}}{125}`} size={size} />
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const BIG = { ox: 640, oy: 470, u: 56 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roll = wf(scene, 0, 'rolls');
  const land = roll + 60;
  return (
    <>
      <Cube n={5} {...BIG} />
      <Svg><Table cx={1400} cy={668} rx={250} /></Svg>
      <RollDie start={roll} dur={60} from={[640, 300, 56]} to={[1400, 600, 92]} arc={260} spins={2} T="b" L="w" R="b" />
      <Chip x={1400} y={752} center start={wf(scene, 0, 'hugo')} color={VIO} size={52}>Hugo</Chip>
      <div style={{ position: 'absolute', left: 1400, top: 330, transform: `translateX(-50%) scale(${Math.min(1.15, pop(f, Math.max(land, wf(scene, 0, 'chance'))))})`, fontSize: 150, fontWeight: 900, color: VIO, opacity: ease(f, wf(scene, 0, 'chance'), 8) }}>?</div>
    </>
  );
};

// ---------- question ----------
const QC = { ox: 360, oy: 430, u: 34 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const ox = lerp(BIG.ox, QC.ox, k), oy = lerp(BIG.oy, QC.oy, k), u = lerp(BIG.u, QC.u, k);
  const cut = wf(scene, 2, 'cut'), pick = wf(scene, 2, 'picked');
  const g = 1 - 0.2 * ease(f, cut, 14) * (1 - ease(f, pick, 14));
  const five = [wf(scene, 1, 'five'), wf(scene, 1, 'five', 0, 0, 1), wf(scene, 1, 'five', 0, 0, 2)];
  const P = proj(5, u, ox, oy);
  const tickAt: [number, number, number][] = [
    [...P(2.5, 5, 0), five[0]] as [number, number, number],
    [...P(5, 2.5, 0), five[1]] as [number, number, number],
    [...P(5, 5, 2.5), five[2]] as [number, number, number],
  ];
  const pulses = [wf(scene, 4, 'twenty seven'), wf(scene, 4, 'thirty six'), wf(scene, 4, 'forty four'), wf(scene, 4, 'eighty nine'), wf(scene, 4, 'ninety eight')];
  return (
    <>
      <Cube n={5} u={u} ox={ox} oy={oy} gap={g} />
      {tickAt.map(([x, y, s], i) => (f >= s && f < at(scene, 2) + 20 ? (
        <div key={i} style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%', background: '#fff', border: `4px solid ${VIO}`, color: VIO, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, s))})` }}>5</div>
      ) : null))}
      <Svg><Table cx={350} cy={720} rx={170} start={pick} /></Svg>
      <RollDie start={pick} dur={52} from={[QC.ox, 330, 34]} to={[350, 668, 52]} arc={200} spins={2} T="b" L="w" R="b" />
      <QCard x={620} y={140} w={1260} m1={wf(scene, 1, 'five')} m2={wf(scene, 1, 'six')} m3={wf(scene, 2, 'one hundred twenty five')} m4={wf(scene, 2, 'rolled')} m5={wf(scene, 3, 'at least')} />
      <Chip x={620} y={575} start={wf(scene, 4, 'out of')} color={GRN} soft size={48}>out of 125</Chip>
      <ChoiceRow x={620} y={680} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top = wf(scene, 0, 'top');
  const sides = wf(scene, 0, 'four');
  const sideAt = [0, 1, 2, 3].map((k) => wf(scene, 0, 'four', 0, k * 7));
  const hidAt = wf(scene, 0, 'hides');
  return (
    <>
      <Svg>
        <Table cx={1260} cy={480} rx={250} />
        <Die u={130} ox={1260} oy={380} T="b" L="w" R="b" hid ring={{ T: f >= top ? GRN : undefined, L: f >= sides + 20 ? GRN : undefined, R: f >= sides + 26 ? GRN : undefined }} />
        <line x1={1260} y1={580} x2={1260} y2={510} stroke="#5b6475" strokeWidth={5} opacity={ease(f, hidAt, 10)} />
      </Svg>
      <Chip x={1260} y={582} center start={hidAt} color={MET} soft size={48}>hidden</Chip>
      <Label x={100} y={200} center={false} start={top} size={56}>top</Label>
      <Dot x={360} y={198} start={top + 4} />
      <Label x={100} y={320} center={false} start={sides - 6} size={56}>4 sides</Label>
      {sideAt.map((s, k) => <Dot key={k} x={360 + k * 76} y={318} start={s} />)}
      <Label x={100} y={440} center={false} start={wf(scene, 0, 'bottom')} size={56} color={MET}>bottom: hidden</Label>
      <Card x={330} y={690} w={1260} h={130} start={at(scene, 1)} color={VIO} />
      <div style={{ position: 'absolute', left: 330, top: 712, width: 1260, textAlign: 'center', display: 'flex', justifyContent: 'center' }}>
        <span style={{ fontSize: 54, fontWeight: 800, opacity: ease(f, wf(scene, 1, 'chance'), 8) }}>P(paint shows on any of the </span>
        <span style={{ fontSize: 54, fontWeight: 900, color: VIO, margin: '0 12px', opacity: ease(f, wf(scene, 1, 'five'), 8) }}>5</span>
        <span style={{ fontSize: 54, fontWeight: 800, opacity: ease(f, wf(scene, 1, 'five'), 8) }}>faces)</span>
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={170} />
    <ChoiceRow x={60} y={660} size={56} />
    <Cube n={5} u={18} ox={1600} oy={215} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: sort the cubes ----------
const SC = { ox: 520, oy: 500, u: 56 };
const TRow: React.FC<{ x: number; y: number; color: string; label: string; labelAt: number; parts: Part[]; dim?: number; labelW?: number; size?: number }> = ({
  x, y, color, label, labelAt, parts, dim = 1, labelW = 380, size = 56,
}) => {
  const f = useCurrentFrame();
  if (f < labelAt) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: ease(f, labelAt, 8) * dim }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: color, flex: 'none' }} />
      <div style={{ width: labelW, fontSize: 50, fontWeight: 800, color }}>{label}</div>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const c0 = wf(scene, 1, 'corner');
  const e0 = wf(scene, 2, 'three');
  const eW = wf(scene, 2, 'with');
  const eStep = (wf(scene, 2, 'twelve times') - eW - 8) / 11;
  const eStart = (e: number) => (e === 0 ? e0 : eW + (e - 1) * eStep);
  const fT = wf(scene, 3, 'middle');
  const fW = wf(scene, 3, 'with');
  const fStep = (wf(scene, 3, 'six times') - fW - 8) / 5;
  const fStart = [fT, fW, fW + fStep];
  const PB = proj(5, SC.u, SC.ox, SC.oy);
  const cBack = c0 + 7 * 3;
  const fBack = fW + 3 * fStep;
  const dimOf = (end: number) => (f < end ? 1 : 0.5);
  const ov = (face: Face, c: [number, number, number]): Ov => {
    const t = tcount(c, 5);
    if (t === 3) { const s = c0 + cornerIdx(c) * 3; return f >= s ? { c: PUR, a: dimOf(L3) } : null; }
    if (t === 2) { const e = EDGE_ORDER.indexOf(edgeInfo(c, 5).key); const s = eStart(e); return f >= s ? { c: TEAL, a: dimOf(L4) } : null; }
    if (t === 1) { const s = fStart[{ T: 0, L: 1, R: 2 }[face]]; return f >= s ? { c: AMB, a: dimOf(L5) } : null; }
    return null;
  };
  const shellOp = f < L6 ? 1 - 0.85 * ease(f, wf(scene, 4, 'hidden'), 18) : 0.15 + 0.85 * ease(f, L6, 16);
  const coreOp = f < L6 ? ease(f, wf(scene, 4, 'hidden'), 18) : 1 - 0.8 * ease(f, L6, 16);
  const eCount = Math.min(12, 1 + Math.max(0, Math.floor((f - eW) / eStep)));
  const fCount = Math.min(6, 1 + Math.max(0, Math.floor((f - fW) / fStep)));
  const tag = (s: number, e: number, color: string, text: string) => <Chip x={SC.ox} y={118} center start={s} end={e} color={color} size={50}>{text}</Chip>;
  return (
    <>
      <Cube n={5} {...SC} ov={ov} opacity={shellOp} />
      {coreOp > 0 && <Cube n={3} {...SC} grey opacity={coreOp} />}
      {f < L5 && (
        <Svg>
          {[[5, 0, 0], [0, 5, 0], [0, 0, 5]].map((q, k) => f >= eStart(9 + k) && (
            <line key={k} x1={PB(0, 0, 0)[0]} y1={PB(0, 0, 0)[1]} x2={PB(q[0], q[1], q[2])[0]} y2={PB(q[0], q[1], q[2])[1]} stroke={TEAL} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" opacity={(f < L4 ? 1 : 0.5) * ease(f, eStart(9 + k), 6)} />
          ))}
          {f >= cBack && <circle cx={PB(0, 0, 0)[0]} cy={PB(0, 0, 0)[1]} r={14} fill={PUR} opacity={(f < L3 ? 1 : 0.5) * ease(f, cBack, 6)} />}
        </Svg>
      )}
      <Chip x={640} y={745} soft start={cBack} end={L3} color={PUR} size={48}>1 at the back</Chip>
      <Chip x={640} y={745} soft start={eStart(9)} end={L4} color={TEAL} size={48}>3 at the back</Chip>
      <Chip x={640} y={745} soft start={fBack} end={L5} color={AMB} size={48}>3 faces at the back</Chip>
      {tag(wf(scene, 1, 'three painted'), L3, PUR, '3 painted faces')}
      {tag(wf(scene, 2, 'two painted'), L4, TEAL, '2 painted faces')}
      {tag(wf(scene, 3, 'one painted'), L5, AMB, '1 painted face')}
      {tag(wf(scene, 4, 'no paint'), L6, GREY, 'no paint')}
      {f >= eW && f < L4 && <Chip x={800} y={300} start={eW} end={L4} color={TEAL} size={60}>{`× ${eCount}`}</Chip>}
      {f >= fW && f < L5 && <Chip x={800} y={300} start={fW} end={L5} color={AMB} size={60}>{`× ${fCount}`}</Chip>}
      <Label x={1000} y={130} center={false} start={wf(scene, 0, 'sort')} size={54} weight={900}>Sort by painted faces</Label>
      <TRow x={1000} y={225} color={PUR} label="corners:" labelAt={wf(scene, 1, 'eight')} parts={[[T`8`, wf(scene, 1, 'eight')]]} />
      <TRow x={1000} y={340} color={TEAL} label="edges:" labelAt={wf(scene, 2, 'twelve')} parts={[[T`12`, wf(scene, 2, 'twelve')], [T`\times\ 3`, wf(scene, 2, 'three')], [T`=\ 36`, wf(scene, 2, 'thirty six')]]} />
      <TRow x={1000} y={455} color={AMB} label="face middles:" labelAt={wf(scene, 3, 'face')} parts={[[T`6 \times 9`, wf(scene, 3, 'six times')], [T`=\ 54`, wf(scene, 3, 'fifty four')]]} />
      <TRow x={1000} y={570} color={GREY} label="core:" labelAt={wf(scene, 4, 'core')} parts={[[T`3 \times 3 \times 3`, wf(scene, 4, 'three by three by three', 4)], [T`=\ 27`, wf(scene, 4, 'twenty seven')]]} />
      <EqSplit x={1000} y={705} size={60} parts={[[T`8 +`, wf(scene, 5, 'eight')], [T`36 +`, wf(scene, 5, 'thirty six')], [T`54 +`, wf(scene, 5, 'fifty four')], [T`27`, wf(scene, 5, 'twenty seven')], [T`=\ 125`, wf(scene, 5, 'one hundred twenty five')]]} />
      <Dot x={1790} y={708} start={wf(scene, 5, 'every')} color={OK} />
    </>
  );
};

// ---------- solution 1: flip it ----------
const Panel: React.FC<{ x: number; y: number; dim?: Record<number, [number, number]>; ring?: [number, number, number] }> = ({ x, y, dim = {}, ring }) => {
  const f = useCurrentFrame();
  const rows: [string, string, string][] = [[PUR, 'corners', '8'], [TEAL, 'edges', '36'], [AMB, 'face middles', '54'], [GREY, 'core', '27']];
  return (
    <>
      {rows.map(([c, l, v], i) => {
        const d = dim[i];
        const o = d ? 1 - 0.65 * ease(f, d[0], 10) * (1 - ease(f, d[1], 10)) : 1;
        const hot = ring && ring[0] === i && f >= ring[1] && f < ring[2];
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * 88, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: o, border: `5px solid ${hot ? c : 'transparent'}`, borderRadius: 20, padding: '0 14px', height: 76 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: c }} />
            <div style={{ width: 290, fontSize: 48, fontWeight: 800, color: c }}>{l}</div>
            <div style={{ fontSize: 56, fontWeight: 900 }}>{v}</div>
          </div>
        );
      })}
    </>
  );
};

const Tiles: React.FC<{ x: number; y: number; size?: number; gap?: number; starts: number[]; checks?: number; ring?: number; cStart?: number }> = ({ x, y, size = 100, gap = 24, starts, checks, ring, cStart = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {starts.map((s, i) => {
        if (f < s) return null;
        const blue = i === 0;
        const p = Math.min(1, pop(f, s));
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (size + gap), top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: 18, background: blue ? PAINT : WOOD.T, border: `5px solid ${blue ? '#1d4ed8' : '#c9bfa9'}`, transform: `scale(${p})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {checks !== undefined && !blue && f >= cStart + i * 3 && <span style={{ fontSize: 56, fontWeight: 900, color: GRN }}>✓</span>}
          </div>
        );
      })}
      {ring !== undefined && f >= ring && (
        <div style={{ position: 'absolute', left: x - 12, top: y - 12, width: size + 24, height: size + 24, boxSizing: 'border-box', borderRadius: 26, border: `8px solid ${RED}`, transform: `scale(${Math.min(1.1, pop(f, ring))})` }} />
      )}
    </>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const flipAt = wf(scene, 0, 'flip');
  const p = ease(f, flipAt, 16);
  const end = lineEnd(scene, 7);
  const tiles = [0, 1, 2, 3, 4, 5].map((k) => wf(scene, 3, 'only when', 0, k * 6));
  return (
    <>
      {/* L1: the big card flips */}
      {f < L(1) + 8 && (
        <div style={{ position: 'absolute', left: 320, top: 250, width: 760, height: 170, perspective: 900, opacity: 1 - ease(f, L(1) - 4, 10), ...fadeUp(f, 0, 10) }}>
          <div style={{ position: 'relative', width: '100%', height: '100%', transform: `rotateY(${p * 180}deg)`, transformStyle: 'preserve-3d' }}>
            <div style={{ position: 'absolute', inset: 0, background: PAINT, color: '#fff', borderRadius: 34, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden' }}>see paint</div>
            <div style={{ position: 'absolute', inset: 0, background: VIO, color: '#fff', borderRadius: 34, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>see NO paint</div>
          </div>
        </div>
      )}
      {f >= L(1) && <Chip x={60} y={128} start={L(1)} color={VIO} size={52}>see NO paint</Chip>}
      <Panel x={1330} y={140} dim={{ 0: [wf(scene, 1, 'two'), L(2)], 1: [wf(scene, 1, 'two'), L(2)] }} ring={[3, wf(scene, 2, 'bare'), L(3)]} />
      {/* L2: corner and edge dice */}
      <Win from={L(1)} to={L(2)}>
        <Svg>
          <Table cx={260} cy={560} rx={150} />
          <Table cx={560} cy={560} rx={150} />
          <Table cx={880} cy={560} rx={150} />
          <Table cx={1180} cy={560} rx={150} />
          <Die u={70} ox={260} oy={470} T="b" L="b" R="b" hid />
          <Die u={70} ox={560} oy={470} T="w" L="b" R="b" B="b" hid />
          <Die u={70} ox={880} oy={470} T="b" L="w" R="b" hid />
          <Die u={70} ox={1180} oy={470} T="w" L="w" R="b" B="b" hid />
        </Svg>
        <Label x={410} y={330} start={wf(scene, 1, 'a')} size={64} color={MET}>→</Label>
        <Label x={1030} y={330} start={wf(scene, 1, 'a')} size={64} color={MET}>→</Label>
        <Label x={410} y={610} start={wf(scene, 1, 'three')} size={48} color={PUR}>corner: 3 faces</Label>
        <Label x={1030} y={610} start={wf(scene, 1, 'two')} size={48} color={TEAL}>edge: 2 faces</Label>
        <Chip x={720} y={720} center start={wf(scene, 1, 'never')} color={GRN} size={52}>always show paint</Chip>
      </Win>
      {/* L3: the bare core */}
      <Win from={L(2)} to={L(3)}>
        <Svg>
          <Table cx={640} cy={560} rx={190} />
          <Die u={110} ox={640} oy={440} T="w" L="w" R="w" hid />
        </Svg>
        <Chip x={640} y={680} center start={wf(scene, 2, 'never')} color={GREY} size={52}>never shows paint</Chip>
      </Win>
      {/* L4: one-face cube, 1 out of 6 */}
      <Win from={L(3)} to={L(5)}>
        <Svg>
          <Table cx={240} cy={470} rx={140} />
          <Die u={80} ox={240} oy={390} T="b" L="w" R="w" hid />
        </Svg>
        <Chip x={240} y={560} center start={wf(scene, 3, 'one face')} color={AMB} size={48}>1 painted face</Chip>
        <Label x={830} y={250} start={wf(scene, 3, 'lands')} size={50} color={C.ink}>which face lands down?</Label>
        <Tiles x={480} y={330} starts={tiles} ring={wf(scene, 3, 'one roll')} />
        <Chip x={830} y={470} center start={wf(scene, 3, 'in six')} color={RED} size={56}>1 out of 6</Chip>
      </Win>
      <EqSplit x={480} y={600} end={L(5)} size={60} parts={[[T`54 \times \dfrac{1}{6}`, wf(scene, 4, 'each hiding')], [T`=\ \dfrac{54}{6}`, wf(scene, 4, 'over')], [T`=\ 9`, wf(scene, 4, 'nine')]]} />
      {/* L6: P(no paint) */}
      <div style={{ position: 'absolute', left: 90, top: 265, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, wf(scene, 5, 'chance'), 8) }}>
        <Tex tex={T`P(\text{no paint}) =`} size={62} />
        {f >= wf(scene, 5, 'twenty seven') && <Sw size={62} a={T`\dfrac{27 + 9}{\phantom{125}}`} b={T`\dfrac{27 + 9}{125}`} at={wf(scene, 5, 'one hundred twenty five')} />}
        {f >= wf(scene, 5, 'thirty six') && <Sw size={62} a={T`=\ \dfrac{36}{\phantom{125}}`} b={T`=\ \dfrac{36}{125}`} at={wf(scene, 5, 'one hundred twenty five')} />}
      </div>
      {/* L7, L8 */}
      <div style={{ position: 'absolute', left: 90, top: 450, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, L(6), 8) }}>
        <Tex tex={T`P(\text{paint}) = 1 - \dfrac{36}{125} =`} size={62} />
        <div style={{ width: 250, height: 190, boxSizing: 'border-box', borderRadius: 24, border: f >= end - 20 ? 'none' : `6px dashed ${MET}`, background: f >= L(7) ? OK : 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: f >= L(7) ? `scale(${Math.min(1.1, pop(f, L(7)))})` : 'none' }}>
          {f >= L(7) && <Tex tex={T`\dfrac{89}{125}`} size={60} color="#fff" />}
        </div>
      </div>
      <ChoiceRow x={190} y={690} size={56} start={L(7)} greenAt={end} />
      <Confetti x={680} y={540} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const rowY = [215, 315, 415, 515];
  const barX = 640, barW = 560;
  const bar = (i: number, frac: number, s: number, color = GRN) => (
    <div key={i} style={{ position: 'absolute', left: barX, top: rowY[i] + 10, width: barW, height: 56, borderRadius: 14, border: `4px solid ${color}`, boxSizing: 'border-box', background: '#fff', opacity: ease(f, s, 8) }}>
      <div style={{ width: `${frac * ease(f, s, 22) * 100}%`, height: '100%', background: color, borderRadius: 9 }} />
    </div>
  );
  const tiles = [0, 1, 2, 3, 4, 5].map((k) => wf(scene, 2, 'five', 0, k * 5));
  return (
    <>
      <Win from={0} to={L(5)}>
        {[[PUR, 'corners', '8'], [TEAL, 'edges', '36'], [AMB, 'face middles', '54'], [GREY, 'core', '27']].map(([c, l, v], i) => (
          <div key={i} style={{ position: 'absolute', left: 60, top: rowY[i], display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: ease(f, 0, 8) }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: c }} />
            <div style={{ width: 290, fontSize: 48, fontWeight: 800, color: c }}>{l}</div>
            <div style={{ fontSize: 56, fontWeight: 900 }}>{v}</div>
          </div>
        ))}
        <Label x={barX} y={140} center={false} start={wf(scene, 0, 'paint')} size={52} weight={900}>shows paint</Label>
        {bar(0, 1, wf(scene, 1, 'always'))}
        {bar(1, 1, wf(scene, 1, 'always', 0, 8))}
        {bar(2, 5 / 6, wf(scene, 2, 'shows'))}
        {bar(3, 0, wf(scene, 3, 'zero'))}
        <Label x={barX + 20} y={rowY[3] + 4} center={false} start={wf(scene, 3, 'zero')} size={56} weight={900} color={MET}>0</Label>
        <EqSplit x={1290} y={225} size={58} parts={[[T`8 + 36`, wf(scene, 1, 'eight')], [T`=\ 44`, wf(scene, 1, 'forty four')]]} />
        <Chip x={1290} y={310} start={wf(scene, 1, 'sure')} color={GRN} size={50}>sure things</Chip>
        <EqSplit x={1290} y={400} size={58} parts={[[T`\dfrac{5}{6} \times 54`, wf(scene, 3, 'five sixths')], [T`=\ 45`, wf(scene, 3, 'forty five')]]} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Tiles x={560} y={690} size={92} gap={20} starts={tiles} checks={1} cStart={wf(scene, 2, 'five')} />
        <Chip x={1290} y={702} start={wf(scene, 2, 'of six')} color={GRN} size={56}>5 out of 6</Chip>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={100} y={650} size={64} parts={[[T`44 +`, wf(scene, 4, 'forty four')], [T`45`, wf(scene, 4, 'forty five')], [T`=\ 89`, wf(scene, 4, 'eighty nine')]]} />
        <div style={{ position: 'absolute', left: 900, top: 625, background: OK, color: '#fff', borderRadius: 24, padding: '8px 36px', opacity: ease(f, wf(scene, 4, 'eighty nine', 0, 0, 1), 8) }}>
          <Sw size={66} color="#fff" a={T`\dfrac{89}{\phantom{125}}`} b={T`\dfrac{89}{125}`} at={wf(scene, 4, 'one hundred twenty five')} />
        </div>
      </Win>
      <Card x={260} y={250} w={1400} h={380} start={L(5)} color={VIO} />
      <Label x={960} y={290} start={L(5) + 10} size={62} weight={900}>When to use it</Label>
      <Label x={960} y={410} start={wf(scene, 5, 'good')} size={58} weight={900} color={VIO} w={1200}>the good cases are easier to count than the bad ones</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; act: [number, number]; head: string; children: React.ReactNode }> = ({ x, y, start, act, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = f >= act[0] && f < act[1] ? 1 : 0.38;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 345, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim, transform: `scale(${0.96 + 0.04 * ease(f, start, 10)})` }}>
      <div style={{ position: 'absolute', left: 24, top: 10, background: RED, color: '#fff', borderRadius: 20, padding: '2px 22px' }}>
        <Tex tex={head} size={54} color="#fff" />
      </div>
      <div style={{ position: 'absolute', inset: 0 }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const X0 = 50, X1 = 990, Y0 = 130, Y1 = 495;
  return (
    <>
      <TrapCard x={X0} y={Y0} start={0} act={[0, L(2)]} head={T`\dfrac{98}{125}`}>
        <Eq x={28} y={165} start={wf(scene, 0, 'counts')} tex={T`125 - 27 = 98`} size={58} />
        <Label x={28} y={250} center={false} start={wf(scene, 0, 'any')} size={48} color={MET}>any paint at all</Label>
        <Strike x={20} y={188} w={450} start={wf(scene, 1, 'no')} />
      </TrapCard>
      {/* the die sits over the 98 card */}
      <Win from={L(1)} to={L(2)}>
        <Svg>
          <Table cx={X0 + 740} cy={Y0 + 240} rx={110} />
          <Die u={52} ox={X0 + 740} oy={Y0 + 175} T="w" L="w" R="w" B="b" hid />
        </Svg>
        <Chip x={X0 + 640} y={Y0 + 240} center start={wf(scene, 1, 'then')} color={RED} size={48}>no paint seen!</Chip>
      </Win>
      <TrapCard x={X1} y={Y0} start={wf(scene, 2, 'thirty six')} act={[L(2), L(3)]} head={T`\dfrac{36}{125}`}>
        <Label x={300} y={42} center={false} start={wf(scene, 2, 'chance')} size={52} color={RED}>P(no paint)</Label>
        <EqSplit x={28} y={170} size={58} parts={[[T`1 - \dfrac{36}{125}`, wf(scene, 2, 'take')], [T`=\ \dfrac{89}{125}`, wf(scene, 2, 'one', 0, 0, 1)]]} />
      </TrapCard>
      <TrapCard x={X0} y={Y1} start={wf(scene, 3, 'twenty seven')} act={[L(3), L(5)]} head={T`\dfrac{27}{125}`}>
        <Label x={300} y={42} center={false} start={wf(scene, 3, 'only')} size={52} color={RED}>only the core</Label>
        <EqSplit x={28} y={190} size={58} parts={[[T`27 +`, wf(scene, 4, 'misses')], [ac(9), wf(scene, 4, 'nine')], [T`=\ 36`, wf(scene, 4, 'nine', 0, 8)]]} />
        <Label x={500} y={196} center={false} start={wf(scene, 4, 'misses')} size={48} color={AMB}>missed</Label>
      </TrapCard>
      <TrapCard x={X1} y={Y1} start={wf(scene, 5, 'forty four')} act={[L(5), INF]} head={T`\dfrac{44}{125}`}>
        <Eq x={28} y={160} start={wf(scene, 5, 'sure')} tex={T`8 + 36 = 44`} size={58} />
        <Label x={430} y={166} center={false} start={wf(scene, 5, 'sure')} size={48} color={MET}>sure things only</Label>
        <EqSplit x={28} y={250} size={58} parts={[[T`44 +`, wf(scene, 6, 'forty five', 0, -8)], [gc(45), wf(scene, 6, 'forty five')], [T`\rightarrow\ 89`, wf(scene, 6, 'belongs')]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VC = { ox: 560, oy: 470, u: 64 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pick = wf(scene, 1, 'pick');
  return (
    <>
      <Cube n={4} {...VC} />
      <Svg><Table cx={1400} cy={640} rx={250} start={pick} /></Svg>
      <RollDie start={pick} dur={56} from={[560, 280, 64]} to={[1400, 570, 92]} arc={260} spins={2} T="b" L="w" R="b" />
      <Label x={900} y={190} center={false} start={wf(scene, 0, 'four')} size={58} weight={900}>4×4×4</Label>
      <Label x={1130} y={190} center={false} start={wf(scene, 0, 'sixty four')} size={58} weight={900}>→ 64 unit cubes</Label>
      <Chip x={1400} y={730} center start={wf(scene, 1, 'chance')} color={VIO} size={56}>P(see paint) = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Cube n={4} u={44} ox={310} oy={470} />
    <div style={{ position: 'absolute', left: 560, top: 170, width: 790, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      A 4 × 4 × 4 cube is painted on all six faces, then cut into 64 unit cubes. One is picked at random and rolled like a fair die. What&apos;s the chance you see some paint?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const VA = { ox: 330, oy: 480, u: 52 };
  const fT = wf(scene, 1, 'middle');
  const fStep = 14;
  const fStart = [fT, fT + fStep * 1.5, fT + fStep * 3];
  const ov = (face: Face, c: [number, number, number]): Ov => (tcount(c, 4) === 1 && f >= fStart[{ T: 0, L: 1, R: 2 }[face]] ? { c: AMB, a: 1 } : null);
  const eachFace = wf(scene, 1, 'each face');
  const shellOp = (1 - 0.85 * ease(f, wf(scene, 1, 'core'), 18)) + 0.85 * ease(f, eachFace, 10) * ease(f, wf(scene, 1, 'core'), 18);
  const coreOp = ease(f, wf(scene, 1, 'core'), 18) * (1 - ease(f, eachFace, 10));
  return (
    <>
      <Win from={0} to={L(2)}>
        <Cube n={4} {...VA} ov={ov} opacity={f < wf(scene, 1, 'core') ? 1 : shellOp} />
        {coreOp > 0 && <Cube n={2} {...VA} grey opacity={coreOp} />}
        <Chip x={720} y={150} start={0} color={VIO} size={54}>see NO paint</Chip>
        <Chip x={720} y={300} start={wf(scene, 0, 'bare')} color={GREY} size={52} end={L(1)}>bare inside cubes</Chip>
        <Chip x={720} y={420} start={wf(scene, 0, 'one face')} color={AMB} size={52} end={L(1)}>1 painted face</Chip>
        <TRow x={720} y={300} color={GREY} label="core:" labelAt={wf(scene, 1, 'core')} labelW={190} parts={[[T`2 \times 2 \times 2`, wf(scene, 1, 'two by two by two', 4)], [T`=\ 8`, wf(scene, 1, 'eight')]]} />
        <TRow x={720} y={440} color={AMB} label="face middles:" labelAt={wf(scene, 1, 'each face')} labelW={380} parts={[[T`6 \times 4`, wf(scene, 1, 'six faces')], [T`=\ 24`, wf(scene, 1, 'twenty four')]]} />
      </Win>
      <Win from={L(2)} to={INF}>
        <EqSplit x={100} y={200} size={62} parts={[[f >= wf(scene, 2, 'six') ? T`\dfrac{24}{6}` : T`\dfrac{24}{\phantom{6}}`, wf(scene, 2, 'twenty four')], [T`=\ 4`, wf(scene, 2, 'four')]]} />
        <div style={{ position: 'absolute', left: 100, top: 390, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, L(2), 8) }}>
          <Tex tex={T`P(\text{no paint}) =`} size={62} />
          {f >= wf(scene, 2, 'four') && <Sw size={62} a={T`\dfrac{8 + 4}{\phantom{64}}`} b={T`\dfrac{8 + 4}{64}`} at={wf(scene, 2, 'sixty four')} />}
          {f >= wf(scene, 2, 'twelve') && <Sw size={62} a={T`=\ \dfrac{12}{\phantom{64}}`} b={T`=\ \dfrac{12}{64}`} at={wf(scene, 2, 'sixty four')} />}
          {f >= wf(scene, 2, 'three') && <Sw size={62} a={T`=\ \dfrac{3}{\phantom{16}}`} b={T`=\ \dfrac{3}{16}`} at={wf(scene, 2, 'sixteen')} />}
        </div>
      </Win>
      <Win from={L(3)} to={INF}>
        <div style={{ position: 'absolute', left: 100, top: 620, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tex tex={T`P(\text{paint}) = 1 - \dfrac{3}{16} =`} size={62} />
          <div style={{ width: 250, height: 190, boxSizing: 'border-box', borderRadius: 24, border: f >= L(4) ? 'none' : `6px dashed ${MET}`, background: f >= L(4) ? OK : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: f >= L(4) ? `scale(${Math.min(1.1, pop(f, L(4)))})` : 'none' }}>
            {f >= L(4) && <Tex tex={T`\dfrac{13}{16}`} size={60} color="#fff" />}
          </div>
        </div>
        <Confetti x={620} y={690} start={end} seed={7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const ov = (face: Face, c: [number, number, number]): Ov => {
    const t = tcount(c, 5);
    return t === 3 ? { c: PUR, a: 1 } : t === 2 ? { c: TEAL, a: 1 } : t === 1 ? { c: AMB, a: 1 } : null;
  };
  return (
    <>
      <Label x={960} y={230} start={wf(scene, 0, 'many')} end={L2} size={76} weight={900}>Many ways to win?</Label>
      <Label x={960} y={350} start={wf(scene, 0, 'count')} end={L2} size={62} weight={800} color={C.muted}>Count the ways to lose</Label>
      <Chip x={960} y={500} center start={wf(scene, 0, 'take')} end={L2} color={GRN} size={62}>then take that from 1</Chip>
      <Label x={800} y={250} start={wf(scene, 1, 'sort')} end={L3 + 400} size={70} weight={900} color={GRN}>Sort by painted faces</Label>
      <Label x={800} y={370} start={wf(scene, 1, 'ask')} end={L3 + 400} size={58} weight={800} w={1000}>Which cubes can hide<br/>all their paint?</Label>
      {wf(scene, 1, 'sort') >= 0 && <Cube n={5} u={36} ox={1560} oy={430} ov={ov} opacity={ease(useCurrentFrame(), wf(scene, 1, 'painted'), 12)} />}
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the toss!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sort': Sort,
  'sol1-flip': Flip,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the painted cube and a die mid-tumble, bottom face dashed. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Hidden', 'Face', <span key="d" style={{ color: RED }}>Down?</span>]}>
    <svg width={680} height={600} viewBox="0 0 680 600">
      <Cube5 />
      <ellipse cx={500} cy={485} rx={170} ry={58} fill="#e3e7ef" />
      <Die u={112} ox={500} oy={340} T="w" L="b" R="w" hid rot={-8} />
      <text x={500} y={402} textAnchor="middle" fontSize={120} fontWeight={900} fill={RED} stroke="#fff" strokeWidth={8} paintOrder="stroke" fontFamily="Nunito, sans-serif">?</text>
    </svg>
  </ThumbFrame>
);

/** The painted 5x5x5 block drawn straight into the thumb's own svg (no overlay layer). */
const Cube5: React.FC = () => {
  const n = 5, u = 30, ox = 150, oy = 300;
  const P = proj(n, u, ox, oy);
  const cells: { f: Face; poly: [number, number][] }[] = [];
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      cells.push({ f: 'T', poly: [P(a, b, n), P(a + 1, b, n), P(a + 1, b + 1, n), P(a, b + 1, n)] });
      cells.push({ f: 'L', poly: [P(a, n, b), P(a + 1, n, b), P(a + 1, n, b + 1), P(a, n, b + 1)] });
      cells.push({ f: 'R', poly: [P(n, a, b), P(n, a + 1, b), P(n, a + 1, b + 1), P(n, a, b + 1)] });
    }
  }
  return (
    <g>
      {cells.map((c, i) => <polygon key={i} points={pts(c.poly)} fill={SHADE[c.f]} stroke="#1d4ed8" strokeOpacity={0.45} strokeWidth={2} />)}
    </g>
  );
};

export type { Scene };
