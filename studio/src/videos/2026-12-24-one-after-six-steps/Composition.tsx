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

export const SLUG = '2026-12-24-one-after-six-steps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- tree pieces ----------
const lane = (v: number) => (v % 2 === 0 ? GRN : VIO);
const TW = 130;
const TH = 84;
const CXm = (c: number) => 1700 - 250 * c;
const REDBG = 'rgba(239, 67, 67, 0.12)';

/** A tile / card centred on (x, y). */
const Box: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; color?: string; dashed?: boolean; dim?: boolean; red?: number; ring?: number; pulse?: number; cross?: number; children: React.ReactNode }> = ({
  x, y, w = TW, h = TH, start, end = INF, color = INK, dashed = false, dim = false, red, ring, pulse, cross, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const isRed = red !== undefined && f >= red;
  const pv = pulse !== undefined && f >= pulse && f < pulse + 26 ? Math.sin((Math.PI * (f - pulse)) / 26) : 0;
  const s = Math.min(1.08, pop(f, start)) * (1 + 0.14 * pv);
  const rp = ring !== undefined && f >= ring ? Math.min(1.1, pop(f, ring)) : 0;
  const cp = cross !== undefined ? ease(f, cross, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: isRed ? '#fdecec' : '#fff', border: `${dashed ? 5 : 6}px ${dashed ? 'dashed' : 'solid'} ${isRed ? RED : color}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: isRed ? RED : INK, whiteSpace: 'nowrap', opacity: (dim ? 0.22 : 1) * (1 - ease(f, end - 7, 7)), transform: `scale(${s})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {rp > 0 && <div style={{ position: 'absolute', left: -18, top: -16, width: w + 24, height: h + 20, boxSizing: 'border-box', borderRadius: 999, border: `8px solid ${OK}`, transform: `scale(${rp})` }} />}
      {cp > 0 && (
        <svg style={{ position: 'absolute', left: -6, top: -6 }} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
          <line x1={14} y1={h - 14} x2={14 + (w - 28) * cp} y2={h - 14 - (h - 28) * cp} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** An arrow from (x1,y1) to (x2,y2), drawn from `start`. */
const Edge: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color: string; dim?: boolean; end?: number }> = ({ x1, y1, x2, y2, start, color, dim = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const hx = (k: number, s: number) => x2 - Math.cos(a) * k + Math.cos(a + Math.PI / 2) * s;
  const hy = (k: number, s: number) => y2 - Math.sin(a) * k + Math.sin(a + Math.PI / 2) * s;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: (dim ? 0.22 : 1) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={8} strokeLinecap="round" />
      {p > 0.9 && <polygon points={`${x2},${y2} ${hx(24, 13)},${hy(24, 13)} ${hx(24, -13)},${hy(24, -13)}`} fill={color} />}
    </svg>
  );
};

type Spec = { id: string; v: number; col: number; y: number; par?: string };
type NS = { dim?: boolean; red?: number; ring?: number; pulse?: number; cross?: number };
const MAIN: Spec[] = [
  { id: 'r', v: 1, col: 0, y: 468 },
  { id: 'a', v: 2, col: 1, y: 468, par: 'r' },
  { id: 'b', v: 4, col: 2, y: 468, par: 'a' },
  { id: 'c', v: 8, col: 3, y: 356, par: 'b' },
  { id: 'd', v: 1, col: 3, y: 580, par: 'b' },
  { id: 'e', v: 16, col: 4, y: 356, par: 'c' },
  { id: 'f', v: 2, col: 4, y: 580, par: 'd' },
  { id: 'g', v: 32, col: 5, y: 300, par: 'e' },
  { id: 'h', v: 5, col: 5, y: 412, par: 'e' },
  { id: 'i', v: 4, col: 5, y: 580, par: 'f' },
  { id: 'j', v: 64, col: 6, y: 300, par: 'g' },
  { id: 'k', v: 10, col: 6, y: 412, par: 'h' },
  { id: 'l', v: 8, col: 6, y: 524, par: 'i' },
  { id: 'm', v: 1, col: 6, y: 636, par: 'i' },
];
const VNODES: Spec[] = [
  { id: 'r', v: 10, col: 0, y: 540 },
  { id: 'a', v: 20, col: 1, y: 390, par: 'r' },
  { id: 'g', v: 3, col: 1, y: 690, par: 'r' },
  { id: 'b', v: 40, col: 2, y: 390, par: 'a' },
  { id: 'h', v: 6, col: 2, y: 690, par: 'g' },
  { id: 'c', v: 80, col: 3, y: 330, par: 'b' },
  { id: 'd', v: 13, col: 3, y: 450, par: 'b' },
  { id: 'i', v: 12, col: 3, y: 690, par: 'h' },
  { id: 'e', v: 160, col: 4, y: 330, par: 'c' },
  { id: 'f', v: 26, col: 4, y: 450, par: 'd' },
  { id: 'j', v: 24, col: 4, y: 690, par: 'i' },
];
const ST = -99;
const upTo = (nodes: Spec[], ids: string): Record<string, number> => Object.fromEntries(ids.split('').map((k) => [k, ST]));

/** Backward tree: a tile per number (shown from t[id]), an arrow to its parent (the forward step). */
const Tree: React.FC<{ nodes?: Spec[]; t: Record<string, number>; st?: Record<string, NS>; from?: number; end?: number }> = ({ nodes = MAIN, t, st = {}, from = -INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= end) return null;
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {nodes.map((n) => {
        if (t[n.id] === undefined || !n.par || t[n.par] === undefined) return null;
        const p = by[n.par];
        const s = st[n.id] ?? {};
        const rd = s.red !== undefined && f >= s.red;
        return <Edge key={`e${n.id}`} x1={CXm(n.col) + TW / 2 + 6} y1={n.y} x2={CXm(p.col) - TW / 2 - 6} y2={p.y} start={t[n.id]} color={rd ? RED : lane(n.v)} dim={s.dim} />;
      })}
      {nodes.map((n) => {
        if (t[n.id] === undefined) return null;
        const s = st[n.id] ?? {};
        return <Box key={n.id} x={CXm(n.col)} y={n.y} start={t[n.id]} color={n.par ? lane(n.v) : INK} dim={s.dim} red={s.red} ring={s.ring} pulse={s.pulse} cross={s.cross}>{n.v}</Box>;
      })}
    </div>
  );
};

/** Column headers "k back" (cols with their start frames). */
const Hdrs: React.FC<{ cols: [number, number][]; end?: number }> = ({ cols, end }) => (
  <>
    {cols.map(([c, s]) => <Label key={c} x={CXm(c)} y={186} start={s} end={end} size={48} color="#5b6577">{`${c} back`}</Label>)}
  </>
);

/** The loop 1 → 4 → 2 → 1; t = frames of: tile 1, tile 4 (+ its arrow), tile 2 (+ its arrow), the closing arrow. */
const Ring: React.FC<{ cx: number; cy: number; r?: number; t: [number, number, number, number]; glow?: number; end?: number; label?: string; lt?: number }> = ({ cx, cy, r = 120, t, glow, end = INF, label, lt }) => {
  const f = useCurrentFrame();
  if (f < t[0] || f >= end) return null;
  const P: [number, number][] = [[cx, cy - r], [cx + 0.866 * r, cy + 0.5 * r], [cx - 0.866 * r, cy + 0.5 * r]];
  const V = ['1', '4', '2'];
  const col = [VIO, GRN, GRN];
  const gp = glow !== undefined && f >= glow && f < glow + 30 ? Math.sin((Math.PI * (f - glow)) / 30) : 0;
  const arrow = (i: number, s: number) => {
    const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % 3];
    const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    return <Edge key={`a${i}`} x1={x1 + ux * 54} y1={y1 + uy * 54} x2={x2 - ux * 56} y2={y2 - uy * 56} start={s} color={col[i]} />;
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7), transformOrigin: `${cx}px ${cy}px`, transform: `scale(${1 + 0.1 * gp})` }}>
      {arrow(0, t[1])}{arrow(1, t[2])}{arrow(2, t[3])}
      {P.map(([x, y], i) => (
        <Box key={i} x={x} y={y} w={100} h={100} start={t[i]} color={col[i]}>{V[i]}</Box>
      ))}
      {label && lt !== undefined && <Label x={cx} y={cy + 0.5 * r + 70} start={lt} size={52} color={VIO}>{label}</Label>}
    </div>
  );
};

const Counter: React.FC<{ x: number; y: number; q: number; a: number; val: string }> = ({ x, y, q, a, val }) => {
  const f = useCurrentFrame();
  if (f < q) return null;
  if (f >= a) return <><Badge x={x} y={y} value={val} start={a} size={190} /><Confetti x={x} y={y} start={a} seed={7} /></>;
  return <div style={{ position: 'absolute', left: x - 95, top: y - 95, width: 190, height: 190, borderRadius: '50%', background: '#e8eaf1', border: `8px dashed ${MET}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: MET, transform: `scale(${Math.min(1.08, pop(f, q))})` }}>?</div>;
};

const Lane: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7), background: '#fff', border: `6px solid ${color}`, borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, color: INK, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const EVEN = <>even → ÷ 2</>;
const ODD = <>odd → × 3 + 1</>;

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; start?: number; m?: number[] }> = ({ x = 60, y, w, sz, start = 0, m = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Start with {mk(0, 'a positive whole number')}. At each step, if the number is {mk(1, 'even')}, halve it; if it is {mk(2, 'odd')}, multiply it by 3 and add 1. How many {mk(3, 'starting numbers')} give exactly 1 {mk(4, 'after the 6th step')}?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; compact?: boolean; start?: number; pulses?: number[]; greenAt?: number; redIdx?: number; redAt?: number }> = ({
  x, y, size, compact = false, start = 0, pulses = [], greenAt = INF, redIdx = -1, redAt = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: compact ? 12 : 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {[1, 2, 3, 4, 5].map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const red = i === redIdx && f >= redAt;
        const gp = green ? pop(f, greenAt) : red ? pop(f, redAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : red ? '#fdecec' : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: compact ? '4px 16px' : '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, textDecoration: red ? 'line-through' : 'none', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : red ? RED : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const TopChips: React.FC<{ greenAt?: number; redIdx?: number; redAt?: number }> = (p) => <ChoiceRow x={480} y={715} size={48} compact {...p} />;

/** step dot */
const Ball: React.FC<{ x: number; y: number; d: number; start: number; color: string; fill?: boolean; end?: number }> = ({ x, y, d, start, color, fill = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: fill ? color : '#fff', border: `6px solid ${color}`, transform: `scale(${Math.min(1.1, pop(f, start))})` }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSix = wf(scene, 0, 'six');
  const tSteps = wf(scene, 0, 'steps');
  const tOne = wf(scene, 0, 'one');
  const tStart = wf(scene, 0, 'start');
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={400} y1={480} x2={400 + 1130 * ease(f, tSix, 30)} y2={480} stroke="#cfd4e2" strokeWidth={10} strokeLinecap="round" />
      </svg>
      <Box x={300} y={480} w={170} h={150} start={0} color={VIO}><span style={{ fontSize: 100 }}>?</span></Box>
      {Array.from({ length: 6 }, (_, i) => <Ball key={i} x={520 + i * 180} y={480} d={72} start={tSix + i * 6} color={GRN} />)}
      <Box x={1620} y={480} w={170} h={150} start={tOne} color={OK}><span style={{ fontSize: 100 }}>1</span></Box>
      <Label x={970} y={585} start={tSteps} size={56}>6 steps</Label>
      <Label x={300} y={585} start={tStart} size={56}>start</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['one', 'two', 'three', 'four', 'five'].map((w) => wf(scene, 4, w));
  const tStarting = wf(scene, 3, 'starting');
  return (
    <>
      <Lane x={120} y={140} start={wf(scene, 2, 'even')} color={GRN}>{EVEN}</Lane>
      <Lane x={720} y={140} start={wf(scene, 2, 'odd')} color={VIO}>{ODD}</Lane>
      <QCard y={270} w={1800} sz={50} m={[wf(scene, 1, 'positive'), wf(scene, 2, 'even'), wf(scene, 2, 'odd'), tStarting, wf(scene, 3, 'sixth')]} />
      <ChoiceRow x={120} y={570} size={56} pulses={pulses} />
      <EqSplit x={560} y={725} center size={92} parts={[[W('?'), tStarting], [W('→ … →'), wf(scene, 3, 'give')], [W('1'), wf(scene, 3, 'exactly one', 1)]]} />
      <Chip x={1060} y={715} start={wf(scene, 3, 'sixth')} color={VIO} soft size={56}>6th step</Chip>
    </>
  );
};

// ---------- asked ----------
const CHAIN = [7, 22, 11, 34, 17, 52, 26];
const Asked: SceneComponent = ({ scene }) => {
  const names = ['seven', 'twenty-two', 'eleven', 'thirty-four', 'seventeen', 'fifty-two', 'twenty-six'];
  const t = names.map((n) => wf(scene, 0, n));
  const X = (i: number) => 150 + i * 260;
  return (
    <>
      <QCard y={150} w={1800} sz={48} />
      <ChoiceRow x={60} y={405} size={48} />
      {CHAIN.map((v, i) => (
        <Box key={i} x={X(i)} y={600} start={t[i]} color={lane(v)} red={i === 0 ? wf(scene, 1, "doesn't") : i === 6 ? wf(scene, 0, "isn't") : undefined} cross={i === 0 ? wf(scene, 1, "doesn't") : undefined}>{v}</Box>
      ))}
      {CHAIN.slice(1).map((v, i) => <Edge key={i} x1={X(i) + TW / 2 + 8} y1={600} x2={X(i + 1) - TW / 2 - 8} y2={600} start={t[i + 1] - 6} color={lane(CHAIN[i])} />)}
      {CHAIN.slice(1).map((v, i) => <Ball key={i} x={(X(i) + X(i + 1)) / 2} y={700} d={44} start={t[i + 1]} color={GRN} />)}
      <Label x={930} y={735} start={wf(scene, 0, 'six')} size={52}>6 steps</Label>
      <Chip x={1690} y={735} center start={wf(scene, 0, "isn't")} color={RED} size={56}>not 1</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={600} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Undo: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const tDouble = wf(scene, 1, 'double');
  const tSecond = wf(scene, 2, 'second');
  return (
    <>
      <Box x={1500} y={370} w={190} h={110} start={wf(scene, 0, 'end')} color={INK}>
        <Win from={0} to={L1}><div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div></Win>
        <Win from={L1}><div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex="n" size={64} /></div></Win>
      </Box>
      <Label x={1000} y={332} start={wf(scene, 0, 'work')} end={L1} size={64} color={VIO}>← work backward</Label>
      <Edge x1={1395} y1={370} x2={915} y2={230} start={tDouble} color={GRN} />
      <Box x={800} y={230} w={200} h={100} start={tDouble} color={GRN}><Tex tex="2n" size={64} /></Box>
      <EqSplit x={1190} y={165} center size={72} parts={[[W('× 2,'), tDouble], [W('always works'), wf(scene, 1, 'always')]]} />
      <Edge x1={1395} y1={370} x2={955} y2={540} start={tSecond} color={VIO} />
      <Box x={800} y={540} w={290} h={216} start={tSecond} color={VIO}><Tex tex={T`\dfrac{n-1}{3}`} size={64} /></Box>
      <EqSplit x={1260} y={545} center size={72} parts={[[W('− 1,'), wf(scene, 2, 'subtract')], [W('then ÷ 3'), wf(scene, 2, 'then')]]} />
      <Chip x={800} y={690} center start={wf(scene, 3, 'odd')} color={VIO} soft size={52}>only if odd, positive and whole</Chip>
    </>
  );
};

const Early: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const tA = wf(scene, 0, 'comes two', 1);
  const tB = wf(scene, 1, 'comes four', 1);
  const tC = wf(scene, 2, 'comes eight', 1);
  const tD = wf(scene, 2, 'and one', 1);
  const w1 = sq(scene, 3, 'one four two one', 'loops');
  const e = sq(scene, 2, 'one tripled plus is', 'as well');
  return (
    <>
      <Hdrs cols={[[1, wf(scene, 0, 'before')], [2, wf(scene, 1, 'before')], [3, wf(scene, 2, 'before')]]} />
      <Tree t={{ r: wf(scene, 0, 'before one', 1), a: tA, b: tB, c: tC, d: tD }} st={{ d: { pulse: wf(scene, 3, 'keep') } }} />
      <Box x={CXm(1)} y={580} start={wf(scene, 0, 'zero')} dashed color={MET} red={wf(scene, 0, "isn't")} cross={wf(scene, 0, "isn't")}>0</Box>
      <Box x={CXm(2)} y={690} w={340} start={wf(scene, 1, 'two minus')} dashed color={MET} red={wf(scene, 1, "doesn't")} cross={wf(scene, 1, "doesn't")}><span style={{ fontSize: 50 }}>(2 − 1) ÷ 3</span></Box>
      <Win from={L[2]} to={INF}>
        <EqSplit x={560} y={720} center size={72} parts={[[T`1 \times 3`, wf(scene, 2, 'one tripled')], [T`{}+ 1`, e[2]], [T`{}= 4`, e[3]]]} />
      </Win>
      <Ring cx={470} cy={440} t={[w1[0], w1[1], w1[2], w1[3]]} label="3 steps" lt={wf(scene, 3, 'three')} />
    </>
  );
};

const Late: SceneComponent = ({ scene }) => {
  const q = sq(scene, 1, 'five tripled plus is', 'since');
  const L2 = at(scene, 2);
  return (
    <>
      <Hdrs cols={[[1, ST], [2, ST], [3, ST], [4, wf(scene, 0, 'four')], [5, wf(scene, 1, 'five')], [6, wf(scene, 2, 'six')]]} />
      <Tree
        t={{ ...upTo(MAIN, 'rabcd'), e: wf(scene, 0, 'sixteen'), f: wf(scene, 0, 'two'), g: wf(scene, 1, 'thirty-two'), h: wf(scene, 1, 'from five', 1), i: wf(scene, 1, 'comes from four', 2), j: wf(scene, 2, 'sixty-four'), k: wf(scene, 2, 'ten'), l: wf(scene, 2, 'comes from eight', 2), m: wf(scene, 2, 'from one', 1) }}
        st={{ c: { pulse: wf(scene, 0, 'eight') }, d: { pulse: wf(scene, 0, 'and one', 1) } }}
      />
      <Win from={at(scene, 1)} to={L2}>
        <EqSplit x={760} y={700} center size={64} parts={[[T`5`, q[0]], [T`{}\times 3`, q[1]], [T`{}+ 1`, q[2]], [T`{}= 16`, q[3]]]} />
      </Win>
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const s = [wf(scene, 0, 'sixty-four'), wf(scene, 0, 'ten'), wf(scene, 0, 'eight'), wf(scene, 0, 'and one', 1)];
  const c = sq(scene, 2, 'one four two one four two one');
  const X = (i: number) => 150 + i * 260;
  const seq = [1, 4, 2, 1, 4, 2, 1];
  return (
    <>
      <Hdrs cols={[1, 2, 3, 4, 5, 6].map((k) => [k, ST] as [number, number])} end={L2} />
      <Tree t={upTo(MAIN, 'rabcdefghijklm')} st={{ j: { ring: s[0] }, k: { ring: s[1] }, l: { ring: s[2] }, m: { ring: s[3] } }} end={L2} />
      <TopChips greenAt={wf(scene, 1, 'd')} />
      <Counter x={1450} y={740} q={wf(scene, 0, 'count')} a={wf(scene, 1, 'four')} val="4" />
      {seq.map((v, i) => <Box key={i} x={X(i)} y={500} start={c[i]} color={i === 6 ? OK : lane(v)} ring={i === 6 ? wf(scene, 2, 'ends') : undefined}>{v}</Box>)}
      {seq.slice(1).map((v, i) => <Edge key={i} x1={X(i) + TW / 2 + 8} y1={500} x2={X(i + 1) - TW / 2 - 8} y2={500} start={c[i + 1] - 6} color={lane(seq[i])} />)}
      {seq.slice(1).map((v, i) => <Ball key={i} x={(X(i) + X(i + 1)) / 2} y={590} d={44} start={c[i + 1]} color={GRN} />)}
      <Label x={930} y={625} start={wf(scene, 2, 'six')} size={52}>6 steps</Label>
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L5 = at(scene, 5) + 14; // "= 4" stays 2 s
  const X = (i: number) => 640 + 180 * i;
  const w = 110;
  const tr = sq(scene, 2, 'eight four two one', 'only');
  const t8 = wf(scene, 3, 'eight');
  const bk = { s16: wf(scene, 3, 'sixteen'), s32: wf(scene, 3, 'thirty-two'), s5: wf(scene, 3, 'or five', 1), s64: wf(scene, 3, 'sixty-four'), s10: wf(scene, 3, 'ten') };
  const eq = [wf(scene, 4, 'one'), wf(scene, 4, 'plus one', 1), wf(scene, 4, 'plus two', 1), wf(scene, 4, 'is four')];
  const tz = wf(scene, 1, 'zero'), t3 = wf(scene, 1, 'three', 0, 0, 1), t6 = wf(scene, 1, 'six');
  const rg = [wf(scene, 1, 'one'), wf(scene, 1, 'loop'), wf(scene, 1, 'takes'), wf(scene, 1, 'steps')] as [number, number, number, number];
  const lbl = (i: number, s: number, e = INF) => <Label key={i} x={X(i)} y={752} start={s} end={e} size={48}>{i}</Label>;
  return (
    <>
      <Win from={0} to={L5}>
        {Array.from({ length: 7 }, (_, i) => <Ball key={i} x={X(i)} y={715} d={50} start={wf(scene, 0, 'when') + i * 4} color={MET} fill={false} />)}
        <Ball x={X(0)} y={715} d={50} start={tz} color={OK} />
        <Ball x={X(3)} y={715} d={50} start={t3} color={OK} />
        <Ball x={X(6)} y={715} d={50} start={t6} color={OK} />
        {lbl(0, tz)}{lbl(3, t3)}{lbl(6, t6)}
        <Ring cx={330} cy={400} r={120} t={rg} label="3 steps" lt={rg[3]} />
        <Label x={1180} y={400} start={wf(scene, 0, 'first')} end={L1} size={64} color={VIO}>first 1 at which step?</Label>
        {/* one row per first visit, all starting over dot 0, so each 1 stands over its own dot */}
        <Label x={X(0) + 80} y={159} center={false} start={wf(scene, 2, 'step zero')} size={52}>first 1 at step 0</Label>
        <Box x={X(0)} y={190} w={w} start={wf(scene, 2, 'number one', 1)} color={INK} pulse={eq[0]}>1</Box>
        <Label x={X(3) + 80} y={269} center={false} start={wf(scene, 2, 'step three')} size={52}>first 1 at step 3</Label>
        {[8, 4, 2, 1].map((v, i) => <Box key={v} x={X(i)} y={300} w={w} start={tr[i]} color={i === 3 ? INK : GRN} pulse={i === 0 ? eq[1] : undefined}>{v}</Box>)}
        {[0, 1, 2].map((i) => <Edge key={i} x1={X(i) + w / 2 + 6} y1={300} x2={X(i + 1) - w / 2 - 6} y2={300} start={tr[i + 1] - 6} color={GRN} />)}
        <Label x={1660} y={462} start={wf(scene, 3, 'six')} size={52}>first 1 at step 6</Label>
        {[8, 4, 2, 1].map((v, i) => <Box key={v} x={X(3 + i)} y={410} w={w} start={t8 + i * 5} color={i === 3 ? INK : GRN}>{v}</Box>)}
        {[0, 1, 2].map((i) => <Edge key={i} x1={X(3 + i) + w / 2 + 6} y1={410} x2={X(4 + i) - w / 2 - 6} y2={410} start={t8 + i * 5 + 3} color={GRN} />)}
        {/* back from 8 */}
        <Edge x1={X(2) + w / 2 + 6} y1={410} x2={X(3) - w / 2 - 6} y2={410} start={bk.s16} color={GRN} />
        <Edge x1={X(1) + w / 2 + 6} y1={410} x2={X(2) - w / 2 - 6} y2={410} start={bk.s32} color={GRN} />
        <Edge x1={X(1) + w / 2 + 6} y1={520} x2={X(2) - w / 2 - 6} y2={422} start={bk.s5} color={VIO} />
        <Edge x1={X(0) + w / 2 + 6} y1={410} x2={X(1) - w / 2 - 6} y2={410} start={bk.s64} color={GRN} />
        <Edge x1={X(0) + w / 2 + 6} y1={520} x2={X(1) - w / 2 - 6} y2={520} start={bk.s10} color={GRN} />
        <Box x={X(2)} y={410} w={w} start={bk.s16} color={GRN}>16</Box>
        <Box x={X(1)} y={410} w={w} start={bk.s32} color={GRN}>32</Box>
        <Box x={X(1)} y={520} w={w} start={bk.s5} color={VIO}>5</Box>
        <Box x={X(0)} y={410} w={w} start={bk.s64} color={GRN} pulse={eq[2]}>64</Box>
        <Box x={X(0)} y={520} w={w} start={bk.s10} color={GRN} pulse={eq[2]}>10</Box>
        <EqSplit x={1180} y={578} center size={64} parts={[[T`1`, eq[0]], [T`{}+ 1`, eq[1]], [T`{}+ 2`, eq[2]], [T`{}= 4`, eq[3]]]} lastColor={OK} />
      </Win>
      <Card x={310} y={300} w={1300} h={290} start={L5} color={VIO} />
      <Label x={960} y={330} start={L5 + 4} size={72} weight={900} w={1180}>A rule that runs in a loop?</Label>
      <Label x={960} y={470} start={L5 + 16} size={64} weight={800} color={VIO} w={1180}>Count each start by its first visit.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const T0 = (i: number, ph: string, sk = 0) => wf(scene, i, ph, sk);
  const base = upTo(MAIN, 'rabcdefghijklm');
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const top = 'rabcegj'.split('');
  const loop = 'dfilm'.split('');
  const s0: Record<string, NS> = {};
  MAIN.forEach((n) => { s0[n.id] = top.includes(n.id) ? { red: T0(0, 'doubled') } : { dim: true }; });
  s0.j = { red: T0(0, 'doubled'), ring: T0(0, 'sixty-four') };
  const s1: Record<string, NS> = {};
  loop.forEach((k) => { s1[k] = { red: T0(1, 'loop', 0) }; });
  s1.j = { ring: T0(1, 'just') };
  s1.k = { ring: T0(1, 'just') + 6 };
  const s2: Record<string, NS> = { m: { red: T0(2, 'forgets'), cross: T0(2, 'itself') }, j: { ring: T0(2, 'three') }, k: { ring: T0(2, 'three', 0, ) + 6 }, l: { ring: T0(2, 'three') + 12 } };
  const s3: Record<string, NS> = {};
  'jklm'.split('').forEach((k, i) => { s3[k] = { ring: T0(3, 'one more') + i * 6 }; });
  return (
    <>
      <Hdrs cols={[1, 2, 3, 4, 5, 6].map((k) => [k, ST] as [number, number])} />
      <Tree t={base} st={s0} end={L[1]} />
      <Tree t={base} st={s1} from={L[1]} end={L[2]} />
      <Tree t={base} st={s2} from={L[2]} end={L[3]} />
      <Tree t={base} st={s3} from={L[3]} />
      <Win from={0} to={L[1]}><TopChips redIdx={0} redAt={T0(0, 'one', 0) + 0} /><Label x={1450} y={715} start={T0(0, 'doubled')} size={60} color={RED}>only × 2</Label></Win>
      <Win from={L[1]} to={L[2]}><TopChips redIdx={1} redAt={wf(scene, 1, 'two')} /><Label x={1450} y={715} start={wf(scene, 1, 'missed')} size={60} color={RED}>no loop</Label></Win>
      <Win from={L[2]} to={L[3]}><TopChips redIdx={2} redAt={wf(scene, 2, 'three')} /><Label x={215} y={705} start={wf(scene, 2, 'itself')} size={52} color={RED}>left out!</Label></Win>
      <Win from={L[3]} to={INF}><TopChips redIdx={4} redAt={wf(scene, 3, 'five')} /></Win>
      <Box x={CXm(6)} y={748} start={wf(scene, 3, 'more start', 0) } dashed color={RED} cross={wf(scene, 3, 'no more')}><span style={{ color: MET }}>?</span></Box>
    </>
  );
};

// ---------- variant ----------
const VBox: React.FC<{ x: number; y: number; w: number; h: number; t1: number; t2: number; t3?: number; t4?: number; t5?: number; sz?: number }> = ({ x, y, w, h, t1, t2, t3 = t2, t4 = t2, t5 = t2, sz = 72 }) => (
  <>
    <Card x={x} y={y} w={w} h={h} start={t1 === 0 ? 0 : t1 - 6} color="#cfd4e2" />
    <EqSplit x={x + 40} y={y + 28} size={sz} parts={[[W('How many starting numbers give exactly'), t1], [W('10'), t2]]} />
    <EqSplit x={x + 40} y={y + 28 + 100} size={sz} parts={[[W('after the'), t3], [W('4th'), t4], [W('step?'), t5]]} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Lane x={120} y={290} start={wf(scene, 0, 'even')} color={GRN}>{EVEN}</Lane>
    <Lane x={720} y={290} start={wf(scene, 0, 'odd')} color={VIO}>{ODD}</Lane>
    <VBox x={100} y={470} w={1720} h={250} t1={at(scene, 1)} t2={wf(scene, 1, 'ten')} t3={wf(scene, 1, 'after')} t4={wf(scene, 1, 'fourth')} t5={wf(scene, 1, 'step')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Lane x={60} y={275} start={0} color={GRN}>{EVEN}</Lane>
    <Lane x={560} y={275} start={0} color={VIO}>{ODD}</Lane>
    <VBox x={60} y={430} w={1240} h={240} sz={64} t1={0} t2={0} t3={0} t4={0} t5={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const L5 = at(scene, 5);
  const eq = sq(scene, 0, 'three tripled plus is', 'since');
  const t = {
    r: wf(scene, 0, 'before ten', 1), a: wf(scene, 0, 'twenty'), g: wf(scene, 0, 'or three', 1),
    b: wf(scene, 1, 'forty'), h: wf(scene, 1, 'six'),
    c: wf(scene, 2, 'eighty'), d: wf(scene, 2, 'thirteen'), i: wf(scene, 2, 'twelve'),
    e: wf(scene, 3, 'one hundred sixty'), f: wf(scene, 3, 'twenty-six'), j: wf(scene, 3, 'twenty-four'),
  };
  const tEven = wf(scene, 4, 'even');
  const cnt = wf(scene, 5, 'count');
  const tFour = wf(scene, 4, 'is four', 1);
  return (
    <>
      <Hdrs cols={[[1, t.a], [2, wf(scene, 1, 'two')], [3, wf(scene, 2, 'three')], [4, wf(scene, 3, 'last')]]} />
      <Tree nodes={VNODES} t={t} st={{ e: { ring: cnt }, f: { ring: cnt + 8 }, j: { ring: cnt + 16 } }} />
      <Win from={0} to={at(scene, 2)}>
        <EqSplit x={370} y={500} center size={72} parts={[[T`3`, eq[0]], [T`{}\times 3`, eq[1]], [T`{}+ 1`, eq[2]], [T`{}= 10`, eq[3]]]} />
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={290} y={440} size={64} parts={[[W('13 − 1'), wf(scene, 4, 'thirteen')], [W('= 12'), wf(scene, 4, 'is twelve', 1)]]} />
        <EqSplit x={385} y={536} size={64} parts={[[W('12 ÷ 3'), wf(scene, 4, 'third')], [W('='), tFour]]} />
        <Box x={CXm(4)} y={570} start={tFour} dashed color={MET} red={tEven} cross={tEven}>4</Box>
        <Label x={560} y={750} start={wf(scene, 4, 'four is')} size={52} color={RED}>4 is even, so it is halved</Label>
      </Win>
      <Counter x={300} y={560} q={cnt} a={at(scene, 6)} val="3" />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const ids = 'rabcdefghijklm'.split('');
  const t0 = wf(scene, 0, 'list');
  const tt = Object.fromEntries(ids.map((k, i) => [k, t0 + i * 3]));
  tt.r = wf(scene, 0, 'end');
  const L2 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={1450} y={285} start={wf(scene, 0, 'work')} size={72} color={VIO}>work backward</Label>
        <Hdrs cols={[1, 2, 3, 4, 5, 6].map((k) => [k, t0 + 6 + k * 6] as [number, number])} />
        <Tree t={tt} />
        <Ring cx={1325} cy={690} r={100} t={[wf(scene, 1, 'loops'), wf(scene, 1, 'loops') + 8, wf(scene, 1, 'loops') + 16, wf(scene, 1, 'loops') + 24]} glow={wf(scene, 1, 'again')} />
      </Win>
      <SignOff start={L2 + 4} text="How long to reach 1?" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-undo': Undo,
  'sol1-early': Early,
  'sol1-late': Late,
  'sol1-answer': Answer,
  'sol2-first': Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "?" tile, six step dots, "1" tile and the two lanes. No tree, no loop, no answer.
const TB: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <div style={{ width: 120, height: 110, boxSizing: 'border-box', border: `8px solid ${c}`, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: INK }}>{children}</div>
);
const TL: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <div style={{ border: `8px solid ${c}`, borderRadius: 999, background: '#fff', padding: '4px 30px', fontSize: 60, fontWeight: 900, color: INK, whiteSpace: 'nowrap' }}>{children}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where Did', 'It', <span key="s" style={{ color: RED }}>Start?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 54, alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <TB c={VIO}>?</TB>
        {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ width: 34, height: 34, borderRadius: '50%', background: GRN }} />)}
        <TB c={OK}>1</TB>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
        <TL c={GRN}>÷ 2</TL>
        <TL c={VIO}>× 3 + 1</TL>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
