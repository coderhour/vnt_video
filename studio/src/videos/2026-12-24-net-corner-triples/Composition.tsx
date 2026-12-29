import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-net-corner-triples';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const MUT = C.muted;
const BLUE = '#3b82f6';
const ORG = '#f59e0b';
const VIO = '#7b61ff';
const PINK = '#ec4899';
const TEAL = '#0ea5a5';
const GRAY = '#6b7280';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, nth = which occurrence). Throws when missing. */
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
    let found = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a result shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={/^(\\times|\+|=)/.test(t) ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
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
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Wraps content and strikes a red line through it from `at` (the wrong idea, never a true equation). */
const Struck: React.FC<{ at: number; end?: number; children: React.ReactNode }> = ({ at: a, end = INF, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      {f >= a && f < end && <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 9, marginTop: -4, borderRadius: 5, background: RED, transformOrigin: '0 50%', transform: `scaleX(${ease(f, a, 10)})` }} />}
    </div>
  );
};
/** Absolutely placed pill chip that can be struck. */
const PairChip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; strike?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, strike = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%' }}>
      <Struck at={strike} end={end}>
        <div style={{ whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 50, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
      </Struck>
    </div>
  );
};

// ---------- choices, question cards ----------
const CHOICES = ['243', '288', '315', '343', '720'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; start?: (i: number) => number; pulse?: (i: number) => number; ok?: { i: number; at: number } }> = ({ x, y, w = 1000, start = () => 0, pulse, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const pl = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 14))) : 0;
        const good = ok && ok.i === i && f >= ok.at;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? OK : C.card, color: good ? '#fff' : INK, borderRadius: 18, padding: '8px 22px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * pl})` }}>
            <span style={{ color: good ? '#fff' : MUT, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {good && <Tick x={150} y={-22} start={ok.at} size={48} />}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number }> = ({ x = 860, y = 120, w = 1000, size = 48 }) => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 16);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 100}px)` }}>
      The net shown is folded into a cube. At each of the 8 corners of the cube, the three numbers on the faces that meet there are multiplied. What is the sum of these 8 products?
    </div>
  );
};

/** The variant card: its two paragraphs show when each is read aloud. */
const VCard: React.FC<{ x: number; y: number; w: number; a: number; b: number; c: number; a0?: number }> = ({ x, y, w, a, b, c, a0 = a }) => {
  const f = useCurrentFrame();
  const p = ease(f, a0, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 32px', fontSize: 50, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 100}px)` }}>
      <div>A new net, same shape.</div>
      <div style={{ opacity: ease(f, a, 10) }}>The strip reads 5, 1, 3, 2 from top to bottom.</div>
      <div style={{ opacity: ease(f, b, 10) }}>The left flap is 4 and the right flap is 6.</div>
      <div style={{ opacity: ease(f, c, 10), color: GRN }}>What is the sum of the 8 corner products?</div>
    </div>
  );
};

// ---------- the net ----------
type NetShape = [number, number, number][]; // column, row (0 = top), number
const NET_MAIN: NetShape = [[1, 0, 1], [1, 1, 2], [1, 2, 3], [1, 3, 6], [0, 1, 4], [2, 2, 5]];
const NET_VAR: NetShape = [[1, 0, 5], [1, 1, 1], [1, 2, 3], [1, 3, 2], [0, 1, 4], [2, 2, 6]];
const NX0 = 195;
const NY0 = 150;
const SQ = 150;
type SqFx = { show?: number; numAt?: number; fill?: string; fillAt?: number; fillEnd?: number; dim?: [number, number]; glow?: [number, number]; pulse?: number };

const Net: React.FC<{ shape?: NetShape; x0?: number; y0?: number; sq?: number; fs?: number; w?: number; h?: number; fx?: Record<number, SqFx>; children?: React.ReactNode }> = ({ shape = NET_MAIN, x0 = NX0, y0 = NY0, sq: size = SQ, fs = 72, w = 1920, h = 1080, fx = {}, children }) => {
  const f = useCurrentFrame();
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
      {shape.map(([c, r, n]) => {
        const e = fx[n] ?? {};
        const vis = ease(f, e.show ?? -99, 8);
        if (vis <= 0) return null;
        const dm = e.dim ? ease(f, e.dim[0], 8) - ease(f, e.dim[1], 8) : 0;
        const fp = e.fill ? ease(f, e.fillAt ?? 0, 10) * (1 - ease(f, (e.fillEnd ?? INF) - 8, 8)) : 0;
        const gl = e.glow ? ease(f, e.glow[0], 8) * (1 - ease(f, e.glow[1] - 8, 8)) : 0;
        const pl = e.pulse !== undefined && f >= e.pulse && f < e.pulse + 24 ? Math.sin((Math.PI * (f - e.pulse)) / 24) : 0;
        return (
          <g key={n} opacity={vis * (1 - 0.85 * dm)} transform={`translate(${x0 + c * size + size / 2} ${y0 + r * size + size / 2}) scale(${1 + 0.14 * pl}) translate(${-size / 2} ${-size / 2})`}>
            <rect width={size} height={size} fill="#f1f3f9" stroke="#333" strokeWidth={5} strokeLinejoin="round" />
            {fp > 0 && <rect x={3} y={3} width={size - 6} height={size - 6} fill={e.fill} opacity={0.45 * fp} />}
            {gl > 0 && <rect x={-5} y={-5} width={size + 10} height={size + 10} fill="none" stroke={GRN} strokeWidth={10} opacity={gl} />}
            <text x={size / 2} y={size / 2 + 4} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={INK} opacity={e.numAt === undefined ? 1 : ease(f, e.numAt, 8)}>{n}</text>
          </g>
        );
      })}
      {children}
    </svg>
  );
};
const nx = (c: number) => NX0 + c * SQ;
const ny = (r: number) => NY0 + r * SQ;

/** A curved arrow between two points (svg child). */
const Hop: React.FC<{ x1: number; y1: number; x2: number; y2: number; bend: number; color: string; start: number; end?: number; w?: number }> = ({ x1, y1, x2, y2, bend, color, start, end = INF, w = 9 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  if (o <= 0) return null;
  const cx = x1 + bend;
  const cy = (y1 + y2) / 2;
  const ang = (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI;
  return (
    <g opacity={o}>
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points="0,0 -34,-17 -34,17" fill={color} transform={`translate(${x2} ${y2}) rotate(${ang})`} />
    </g>
  );
};
/** A horizontal curved arrow (svg child). */
const HopH: React.FC<{ x1: number; x2: number; y: number; bend: number; color: string; start: number }> = ({ x1, x2, y, bend, color, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + bend} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
      <polygon points="0,0 -34,-17 -34,17" fill={color} transform={`translate(${x2} ${y}) rotate(${bend < 0 ? 40 : -40})`} />
    </g>
  );
};
const SegLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number; w?: number }> = ({ x1, y1, x2, y2, color, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  if (o <= 0) return null;
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
// the two "two steps apart" arrows on the strip (flaps dimmed meanwhile) and the belt's closing arrow
const stripHops = (a: number, b: number, end?: number) => (
  <>
    <Hop x1={nx(1)} y1={ny(0) + SQ / 2} x2={nx(1)} y2={ny(2) + SQ / 2} bend={-230} color={BLUE} start={a} end={end} />
    <Hop x1={nx(2)} y1={ny(1) + SQ / 2} x2={nx(2)} y2={ny(3) + SQ / 2} bend={262} color={ORG} start={b} end={end} />
  </>
);
const beltHop = (start: number, color: string, end?: number) => <Hop x1={nx(2)} y1={ny(3) + SQ / 2} x2={nx(2)} y2={ny(0) + SQ / 2} bend={660} color={color} start={start} end={end} />;

// ---------- the cube (oblique: front, top, right visible; back, bottom, left hidden) ----------
type FaceName = 'front' | 'top' | 'right' | 'back' | 'bottom' | 'left';
const FQ: Record<FaceName, [number, number, number][]> = {
  front: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]],
  top: [[0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, 0]],
  right: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
  back: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]],
  bottom: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]],
  left: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]],
};
const HID: FaceName[] = ['back', 'bottom', 'left'];
type FaceFx = { fills?: [string, number, number?][]; label?: string | number; labelAt?: number; ghost?: [string, number] };
type DotFx = { i: number; color: string; at: number; end?: number; r?: number };
/** Corner index: back (0/1) · 4 + bottom (0/1) · 2 + right (0/1). */
const cidx = (b: number, t: number, r: number) => b * 4 + t * 2 + r;

const CubeD: React.FC<{ x: number; y: number; s: number; faces?: Partial<Record<FaceName, FaceFx>>; dots?: DotFx[]; blank?: boolean; fs?: number; w?: number; h?: number }> = ({ x, y, s, faces = {}, dots = [], fs, w = 1920, h = 1080 }) => {
  const f = useCurrentFrame();
  const P = ([b, t, r]: number[]): [number, number] => [x + r * s + b * s * 0.5, y + t * s - b * s * 0.5];
  const poly = (n: FaceName) => FQ[n].map((c) => P(c).join(',')).join(' ');
  const mid = (n: FaceName): [number, number] => {
    if (n === 'front') return [x + s * 0.73, y + s * 0.75]; // off the centre: the hidden corner is drawn there
    const pts = FQ[n].map(P);
    return [pts.reduce((a, p) => a + p[0], 0) / 4, pts.reduce((a, p) => a + p[1], 0) / 4];
  };
  const ghost: Record<string, [number, number]> = { back: [x + s + s * 0.5 + 70, y - s * 0.5 - 60], bottom: [x + s / 2, y + s + 62], left: [x - 62, y + s / 2] };
  const edges: [number[], number[]][] = [];
  const cs: number[][] = [];
  for (const b of [0, 1]) for (const t of [0, 1]) for (const r of [0, 1]) cs.push([b, t, r]);
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (cs[i].reduce((a, v, k) => a + (v !== cs[j][k] ? 1 : 0), 0) === 1) edges.push([cs[i], cs[j]]);
  const hidden = (c: number[]) => c[0] === 1 && c[1] === 1 && c[2] === 0;
  const lsz = fs ?? Math.round(s * 0.4);
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
      {(Object.keys(faces) as FaceName[]).map((n) => {
        const fx = faces[n]!;
        return (
          <g key={`f${n}`}>
            {(fx.fills ?? []).map(([col, a, e], k) => {
              const o = ease(f, a, 10) * (1 - ease(f, (e ?? INF) - 8, 8));
              return o > 0 ? <polygon key={k} points={poly(n)} fill={col} opacity={0.4 * o} /> : null;
            })}
          </g>
        );
      })}
      {edges.map(([a, b], k) => {
        const [x1, y1] = P(a);
        const [x2, y2] = P(b);
        const d = hidden(a) || hidden(b);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={d ? '#9aa3ab' : '#333'} strokeWidth={d ? 4 : 6} strokeLinecap="round" strokeDasharray={d ? '12 10' : undefined} />;
      })}
      {cs.map((c, i) => {
        const [cx, cy] = P(c);
        return <circle key={i} cx={cx} cy={cy} r={11} fill="#fff" stroke="#333" strokeWidth={3} opacity={hidden(c) ? 0.7 : 1} />;
      })}
      {dots.map((d, k) => {
        const o = ease(f, d.at, 6) * (1 - ease(f, (d.end ?? INF) - 6, 6));
        if (o <= 0) return null;
        const [cx, cy] = P(cs[d.i]);
        const r = d.r ?? 24;
        return (
          <g key={`d${k}`} opacity={o}>
            <circle cx={cx} cy={cy} r={r} fill={d.color} />
            <circle cx={cx} cy={cy} r={r + 10 + 3 * Math.sin((f - d.at) / 3)} fill="none" stroke={d.color} strokeWidth={6} opacity={0.7} />
          </g>
        );
      })}
      {(Object.keys(faces) as FaceName[]).map((n) => {
        const fx = faces[n]!;
        if (fx.label === undefined) return null;
        const o = ease(f, fx.labelAt ?? 0, 10);
        if (o <= 0) return null;
        const isHid = HID.includes(n);
        const [lx, ly] = isHid ? ghost[n] ?? mid(n) : mid(n);
        return (
          <g key={`l${n}`} opacity={o}>
            {isHid && <circle cx={lx} cy={ly} r={38} fill="#fff" stroke={MUT} strokeWidth={4} strokeDasharray="8 7" />}
            {isHid && fx.ghost && <circle cx={lx} cy={ly} r={36} fill={fx.ghost[0]} opacity={0.45 * ease(f, fx.ghost[1], 10)} />}
            <text x={lx} y={ly + 3} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={isHid ? 52 : lsz} fill={isHid ? GRAY : INK} stroke="#fff" strokeWidth={isHid ? 0 : 10} paintOrder="stroke" strokeLinejoin="round">{fx.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

/** A regular die (pips) in the same drawing. */
const Die: React.FC<{ x: number; y: number; s: number; start: number }> = ({ x, y, s, start }) => {
  const f = useCurrentFrame();
  const P = ([b, t, r]: number[]): [number, number] => [x + r * s + b * s * 0.5, y + t * s - b * s * 0.5];
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const face = (n: FaceName, org: number[], u: number[], v: number[], pips: [number, number][]) => {
    const [ox, oy] = P(org);
    const [ux, uy] = P(u);
    const [vx, vy] = P(v);
    return (
      <g key={n}>
        <polygon points={FQ[n].map((c) => P(c).join(',')).join(' ')} fill="#fff" stroke="#333" strokeWidth={6} strokeLinejoin="round" />
        {pips.map(([a, b], k) => <circle key={k} cx={ox + a * (ux - ox) + b * (vx - ox)} cy={oy + a * (uy - oy) + b * (vy - oy)} r={s * 0.075} fill="#333" />)}
      </g>
    );
  };
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {face('front', [0, 0, 0], [0, 0, 1], [0, 1, 0], [[0.22, 0.22], [0.5, 0.5], [0.78, 0.78]])}
      {face('top', [0, 0, 0], [0, 0, 1], [1, 0, 0], [[0.28, 0.28], [0.72, 0.72]])}
      {face('right', [0, 0, 1], [1, 0, 1], [0, 1, 1], [[0.5, 0.5]])}
    </svg>
  );
};

// ---------- shared layout: net left, card + choices right, small cube below ----------
const CUBE_Q = { x: 900, y: 700, s: 110 };
const BigQ: React.FC<{ pulse?: (i: number) => number; ok?: { i: number; at: number } }> = ({ pulse }) => (
  <>
    <QCard />
    <ChoiceRow x={860} y={525} pulse={pulse} />
  </>
);
const NET_SMALL = { x0: 90, sq: 130 }; // pause cards: room for the card, the choices and the countdown
const PauseQ: React.FC = () => (
  <>
    <QCard x={530} w={840} />
    <ChoiceRow x={530} y={600} w={640} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t8 = wf(scene, 0, 'eight corners');
  return (
    <>
      <Net />
      <CubeD x={900} y={420} s={240} dots={Array.from({ length: 8 }, (_, i) => ({ i, color: GRN, at: t8 + i * 4, end: t8 + i * 4 + 16, r: 20 }))} />
      <Chip x={1080} y={740} center start={wf(scene, 0, 'add up')} color={INK}>total = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const meet = wf(scene, 2, 'faces that meet');
  const pulses = [wf(scene, 4, 'forty three', 0, -22), wf(scene, 4, 'eighty eight', 0, -22), wf(scene, 4, 'fifteen', 0, -22), wf(scene, 4, 'forty three', 0, -22, 1), wf(scene, 4, 'seven hundred twenty', 0, -4)];
  return (
    <>
      <Net />
      <CubeD {...CUBE_Q} dots={[{ i: cidx(0, 0, 1), color: GRN, at: wf(scene, 2, 'corners'), end: INF }]} faces={{ front: { fills: [[GRN, meet]] }, top: { fills: [[GRN, meet]] }, right: { fills: [[GRN, meet]] } }} />
      <BigQ pulse={(i) => pulses[i]} />
      <Win from={wf(scene, 2, 'multiplied')}>
        <div style={{ position: 'absolute', left: 1110, top: 640 }}><Tex tex={T`\square \times \square \times \square`} size={62} color={INK} /></div>
      </Win>
      <Chip x={1110} y={735} start={wf(scene, 3, 'sum')} color={GRN}>sum = ?</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const three = wf(scene, 0, 'three faces');
  return (
    <>
      <Net />
      <CubeD {...CUBE_Q} dots={[{ i: cidx(0, 0, 1), color: GRN, at: three, end: INF }]} faces={{ front: { fills: [[GRN, three]] }, top: { fills: [[GRN, three + 6]] }, right: { fills: [[GRN, three + 12]] } }} />
      <BigQ />
      <Win from={wf(scene, 0, 'one product')}>
        <div style={{ position: 'absolute', left: 1110, top: 640 }}><Tex tex={T`\square \times \square \times \square`} size={62} color={INK} /></div>
      </Win>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(useCurrentFrame(), wf(scene, 1, 'net'), 10) }}>
        <line x1={680} y1={745} x2={845} y2={745} stroke={GRN} strokeWidth={12} strokeLinecap="round" />
        <polygon points="0,0 -36,-22 -36,22" fill={GRN} transform="translate(880 745)" />
      </svg>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Net {...NET_SMALL} />
    <PauseQ />
    <Countdown scene={scene} seconds={5} x={1645} y={590} tick={TICK} />
  </>
);

// ---------- sol1-fold ----------
const FC = { x: 900, y: 380, s: 240 };
const SolFold: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const opp = wf(scene, 0, 'opposite faces');
  const [w1, w2, w3, w6] = [wf(scene, 1, 'one'), wf(scene, 1, 'two'), wf(scene, 1, 'three'), wf(scene, 1, 'six')];
  const belt = wf(scene, 1, 'wraps');
  const [o1, o3, o2, o6] = [wf(scene, 2, 'so one', 1), wf(scene, 2, 'opposite three', 1), wf(scene, 2, 'and two', 1), wf(scene, 2, 'opposite six', 1)];
  const steps = wf(scene, 2, 'two steps');
  const [f4, f5] = [wf(scene, 3, 'four'), wf(scene, 3, 'five')];
  const fx: Record<number, SqFx> = {
    1: { glow: [w1, L(2)], fill: BLUE, fillAt: o1 },
    2: { glow: [w2, L(2)], fill: ORG, fillAt: o2 },
    3: { glow: [w3, L(2)], fill: BLUE, fillAt: o3 },
    6: { glow: [w6, L(2)], fill: ORG, fillAt: o6 },
    4: { dim: [L(2), f4], fill: VIO, fillAt: f4, pulse: wf(scene, 3, 'close') },
    5: { dim: [L(2), f4], fill: VIO, fillAt: f5, pulse: wf(scene, 3, 'close') },
  };
  return (
    <>
      <Net fx={fx}>
        {beltHop(belt, GRN, L(2))}
        {stripHops(steps, steps + 8, L(3, 0.05))}
      </Net>
      <CubeD
        {...FC}
        faces={{
          front: { fills: [[GRN, opp, L(1)], [BLUE, o3]], label: 3, labelAt: w3 },
          back: { fills: [[GRN, opp + 6, L(1)]], ghost: [BLUE, o1], label: 1, labelAt: w1 },
          top: { fills: [[ORG, o2]], label: 2, labelAt: w2 },
          bottom: { ghost: [ORG, o6], label: 6, labelAt: w6 },
          right: { fills: [[VIO, f5]], label: 5, labelAt: f5 },
          left: { ghost: [VIO, f4], label: 4, labelAt: f4 },
        }}
      />
      <Label x={1420} y={330} start={o3 + 10} size={52} weight={900} color={MUT}>opposite pairs</Label>
      <PairChip x={1420} y={420} start={o3} color={BLUE}>1 &amp; 3</PairChip>
      <PairChip x={1420} y={520} start={o6} color={ORG}>2 &amp; 6</PairChip>
      <PairChip x={1420} y={620} start={wf(scene, 3, 'opposite as')} color={VIO}>4 &amp; 5</PairChip>
    </>
  );
};

// ---------- sol1-list ----------
const LC = { x: 170, y: 420, s: 300 };
const FACES1: Partial<Record<FaceName, FaceFx>> = { front: { label: 1 }, top: { label: 2 }, right: { label: 4 }, back: { label: 3 }, bottom: { label: 6 }, left: { label: 5 } };
const FACES3: Partial<Record<FaceName, FaceFx>> = { front: { label: 3 }, top: { label: 2 }, right: { label: 5 }, back: { label: 1 }, bottom: { label: 6 }, left: { label: 4 } };
const InFront: React.FC<{ n: number }> = ({ n }) => <Label x={100} y={150} start={0} size={48} color={GRAY}>{n} in front</Label>;
const SolList: SceneComponent = ({ scene }) => {
  const [p1, p2, p3] = [wf(scene, 0, 'one or three'), wf(scene, 0, 'two or six'), wf(scene, 0, 'four or five')];
  const [t2a, t8] = [wf(scene, 1, 'two times two'), wf(scene, 1, 'eight')];
  const row1 = sq(scene, 2, 'one four eight', 'face one');
  const row2 = sq(scene, 2, 'one five ten', 'is eight');
  const row3 = sq(scene, 3, 'one four twenty');
  const row4 = sq(scene, 3, 'one five thirty', 'twenty four');
  const rows = [row1, row2, row3, row4];
  const tex = [
    [T`1 \times 2 \times 4`, T`= 8`],
    [T`1 \times 2 \times 5`, T`= 10`],
    [T`1 \times 6 \times 4`, T`= 24`],
    [T`1 \times 6 \times 5`, T`= 30`],
  ];
  const corner = [cidx(0, 0, 1), cidx(0, 0, 0), cidx(0, 1, 1), cidx(0, 1, 0)];
  const ys = [355, 440, 525, 610];
  return (
    <>
      <CubeD {...LC} faces={FACES1} dots={corner.map((i, k) => ({ i, color: GRN, at: rows[k][0], end: INF }))} />
      <InFront n={1} />
      <PairChip x={760} y={150} start={p1} color={BLUE}>1 or 3</PairChip>
      <PairChip x={1030} y={150} start={p2} color={ORG}>2 or 6</PairChip>
      <PairChip x={1300} y={150} start={p3} color={VIO}>4 or 5</PairChip>
      <EqSplit x={760} y={238} parts={[[T`2 \times 2 \times 2`, t2a], [T`= 8\text{ ways}`, t8]]} size={62} />
      {rows.map((r, k) => (
        <EqSplit key={k} x={760} y={ys[k]} parts={[[tex[k][0], r[0]], [tex[k][1], r[2]]]} size={62} />
      ))}
      <EqSplit x={760} y={715} parts={[[T`8 + 10 + 24 + 30`, wf(scene, 4, 'those four')], [T`= 72`, wf(scene, 4, 'seventy two')]]} size={66} lastColor={OK} />
    </>
  );
};

// ---------- sol1-sum ----------
const Dash: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 56, boxSizing: 'border-box', border: `5px dashed ${BLUE}`, borderRadius: 12, opacity: ease(f, start, 10) }} />;
};
const SolSum: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = [8, 10, 24, 30];
  const face3 = wf(scene, 0, 'face three');
  const ys = [200, 266, 332, 398];
  const [e3, e216] = [wf(scene, 1, 'seventy two'), wf(scene, 1, 'two hundred sixteen')];
  const [s72, s216, sEq] = [wf(scene, 2, 'seventy two'), wf(scene, 2, 'two hundred sixteen'), wf(scene, 2, 'makes')];
  return (
    <>
      <CubeD {...LC} faces={FACES3} dots={[cidx(0, 0, 1), cidx(0, 0, 0), cidx(0, 1, 1), cidx(0, 1, 0)].map((i) => ({ i, color: BLUE, at: face3, end: INF }))} />
      <InFront n={3} />
      <Chip x={760} y={110} start={0} color={BLUE}>face 1</Chip>
      <Chip x={1180} y={110} start={face3} color={BLUE}>face 3</Chip>
      {vals.map((v, k) => (
        <div key={k}>
          <Label x={810} y={ys[k]} start={0} size={52} weight={900} center>{v}</Label>
          <Label x={1180} y={ys[k]} start={L(0, 0.55) + k * 6} size={52} weight={900} color={BLUE}>× 3 =</Label>
          <Dash x={1330} y={ys[k] + 2} start={L(0, 0.55) + k * 6} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 755, top: 466, width: 110, height: 5, background: INK }} />
      <Label x={810} y={472} start={0} size={56} weight={900} color={OK} center>72</Label>
      <EqSplit x={760} y={550} parts={[[T`3 \times 72`, e3], [T`= 216`, e216]]} size={62} />
      <EqSplit x={760} y={635} parts={[[T`72`, s72], [T`+ 216`, s216], [T`=\;`, sEq], [T`288`, L(3, 0)]]} size={66} lastColor={OK} />
      <ChoiceRow x={760} y={735} w={1100} ok={{ i: 1, at: wf(scene, 3, 'choice b') }} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- sol2 ----------
const PICKS = [[0, 0, 1], [0, 0, 0], [0, 1, 1], [0, 1, 0], [1, 0, 1], [1, 0, 0], [1, 1, 1], [1, 1, 0]];
const GROUPS: [number, number][] = [[1, 3], [2, 6], [4, 5]];
const GCOL = [BLUE, ORG, VIO];
const PickExpr: React.FC<{ x: number; y: number; start: number; t0: number; dt: number }> = ({ x, y, start, t0, dt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = f >= t0 ? Math.floor((f - t0) / dt) : -1;
  const pick = k >= 0 && k < 8 ? PICKS[k] : null;
  const sel = (g: number) => (pick === null ? -1 : g === 2 ? 1 - pick[2] : pick[g]);
  const tok: React.CSSProperties = { display: 'inline-block', padding: '0 12px', borderRadius: 14 };
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: 66, fontWeight: 900, color: INK, opacity: ease(f, start, 10) }}>
      {GROUPS.map((g, gi) => (
        <span key={gi} style={{ marginRight: 14 }}>
          (
          <span style={{ ...tok, background: sel(gi) === 0 ? GCOL[gi] : 'transparent', color: sel(gi) === 0 ? '#fff' : GCOL[gi] }}>{g[0]}</span>+
          <span style={{ ...tok, background: sel(gi) === 1 ? GCOL[gi] : 'transparent', color: sel(gi) === 1 ? '#fff' : GCOL[gi] }}>{g[1]}</span>)
        </span>
      ))}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const sums = [sq(scene, 1, 'one three four'), sq(scene, 1, 'two six eight', 'is four'), sq(scene, 1, 'four five nine', 'is eight')];
  const tex = [[T`1 + 3`, T`= 4`], [T`2 + 6`, T`= 8`], [T`4 + 5`, T`= 9`]];
  const t0 = wf(scene, 2, 'multiplies');
  const dt = Math.floor((lineEnd(scene, 2) - t0) / 8);
  const [m4, m8, m9] = sq(scene, 3, 'four eight nine', 'to');
  const [a32, a288] = [wf(scene, 4, 'thirty two'), wf(scene, 4, 'two hundred eighty eight')];
  const tipAt = wf(scene, 5, 'when you add');
  return (
    <>
      <CubeD {...LC} faces={FACES1} dots={PICKS.map(([b, t, r], k) => ({ i: cidx(b, t, r), color: GRN, at: t0 + k * dt, end: INF }))} />
      <InFront n={1} />
      {['1 & 3', '2 & 6', '4 & 5'].map((t, k) => (
        <PairChip key={t} x={760} y={150 + k * 100} start={wf(scene, 0, 'each opposite pair') + k * 6} end={L(1)} color={GCOL[k]}>{t}</PairChip>
      ))}
      <Win to={tipAt}>
        {sums.map((s, k) => (
          <EqSplit key={k} x={760} y={140 + k * 85} parts={[[tex[k][0], s[0]], [tex[k][1], s[2]]]} size={62} color={GCOL[k]} />
        ))}
        <PickExpr x={760} y={425} start={wf(scene, 2, 'multiply')} t0={t0} dt={dt} />
        <EqSplit x={760} y={525} parts={[[T`4`, m4], [T`\times 8`, m8], [T`\times 9`, m9]]} size={66} />
        <EqSplit x={760} y={615} parts={[[T`4 \times 8`, wf(scene, 4, 'four times eight')], [T`= 32`, a32]]} size={66} />
        <EqSplit x={760} y={705} parts={[[T`32 \times 9`, wf(scene, 4, 'thirty two', 0, 0, 1)], [T`= 288`, a288]]} size={66} lastColor={OK} />
      </Win>
      <Win from={tipAt}>
        <Card x={760} y={190} w={1100} h={300} start={tipAt} color={GRN} />
        <Label x={810} y={240} start={tipAt + 8} size={56} weight={900} w={1000}>Pick this one when…</Label>
        <Label x={810} y={330} start={tipAt + 20} size={56} weight={800} w={1000} color={GRN}>you add up every way to multiply one number from each group</Label>
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const ValChip: React.FC<{ x: number; y: number; start: number; end: number; letter: string; value: string; valueAt: number; crossAt?: number }> = ({ x, y, start, end, letter, value, valueAt, crossAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7), whiteSpace: 'nowrap', background: RED, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 56, fontWeight: 900, display: 'flex', gap: 22 }}>
        <span>{letter}</span>
        <span style={{ opacity: ease(f, valueAt, 8) }}>{value}</span>
      </div>
      <Cross x={x + 330} y={y + 4} start={crossAt} end={end} size={64} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const endAll = scene.frames;
  const cardX = 880;
  const dEnd = L(3);
  const aEnd = L(5);
  // E
  const e720 = wf(scene, 0, 'seven hundred twenty');
  const eProd = wf(scene, 0, 'all six');
  const eStrike = wf(scene, 0, 'but a corner');
  // D
  const [d7a, d7b, d7c] = sq(scene, 1, 'seven seven seven', 'is');
  const dDie = wf(scene, 2, 'regular die');
  const dDiff = wf(scene, 2, 'this cube');
  // A
  const [a12a, a36a] = [wf(scene, 3, 'one with two'), wf(scene, 3, 'three with six')];
  const [aThree, aNine1, aNine2] = sq(scene, 4, 'three nine nine', 'makes');
  const aSide = wf(scene, 4, 'side by side');
  // C
  const [c16, c23] = [wf(scene, 5, 'one with six'), wf(scene, 5, 'two with three')];
  const [cSeven, cFive, cNine] = sq(scene, 6, 'seven five nine', 'makes');
  const c23edge = wf(scene, 6, 'share an edge');
  const cBelt = wf(scene, 6, 'one and six');
  const fx: Record<number, SqFx> = {
    1: { fill: PINK, fillAt: a12a, fillEnd: aEnd },
    2: { fill: PINK, fillAt: a12a, fillEnd: aEnd },
    3: { fill: TEAL, fillAt: a36a, fillEnd: aEnd },
    6: { fill: TEAL, fillAt: a36a, fillEnd: aEnd },
    4: { fill: GRAY, fillAt: aNine2, fillEnd: aEnd },
    5: { fill: GRAY, fillAt: aNine2, fillEnd: aEnd },
  };
  const fxC: Record<number, SqFx> = {
    1: { fill: PINK, fillAt: c16 },
    6: { fill: PINK, fillAt: c16 },
    2: { fill: TEAL, fillAt: c23 },
    3: { fill: TEAL, fillAt: c23 },
    4: { fill: GRAY, fillAt: cNine },
    5: { fill: GRAY, fillAt: cNine },
  };
  const f = useCurrentFrame();
  const netFx = f < aEnd ? fx : fxC;
  return (
    <>
      <Net fx={netFx}>
        <SegLine x1={nx(1)} y1={ny(1)} x2={nx(2)} y2={ny(1)} color={RED} start={aSide} end={aEnd} />
        <SegLine x1={nx(1)} y1={ny(3)} x2={nx(2)} y2={ny(3)} color={RED} start={aSide} end={aEnd} />
        <SegLine x1={nx(1)} y1={ny(2)} x2={nx(2)} y2={ny(2)} color={RED} start={c23edge} />
        {beltHop(cBelt, RED)}
      </Net>
      {/* E */}
      <Card x={cardX} y={130} w={990} h={420} start={0} end={L(1)} />
      <ValChip x={920} y={160} start={0} end={L(1)} letter="E" value="720" valueAt={e720} crossAt={eStrike} />
      <div style={{ position: 'absolute', left: 920, top: 290, opacity: ease(f, eProd, 8) * (1 - ease(f, L(1) - 7, 7)) }}>
        <Struck at={eStrike}><Tex tex={T`1 \times 2 \times 3 \times 4 \times 5 \times 6`} size={62} color={INK} /></Struck>
      </div>
      <Label x={920} y={420} start={eStrike} end={L(1)} size={52} weight={900} color={GRN}>a corner touches only 3 faces</Label>
      {/* D */}
      <Card x={cardX} y={130} w={990} h={690} start={L(1)} end={dEnd} />
      <ValChip x={920} y={160} start={L(1)} end={dEnd} letter="D" value="343" valueAt={wf(scene, 1, 'forty three')} crossAt={dDiff} />
      <Win from={L(1)} to={dEnd}>
        <div style={{ position: 'absolute', left: 920, top: 290 }}>
          <Struck at={dDiff} end={dEnd}>
            <EqSplitInline parts={[[T`7`, d7a], [T`\times 7`, d7b], [T`\times 7`, d7c]]} />
          </Struck>
        </div>
      </Win>
      <Die x={1420} y={500} s={190} start={dDie} />
      <Label x={920} y={440} start={wf(scene, 2, 'opposite faces')} end={dEnd} size={52} weight={900} w={440}>opposite faces add to 7</Label>
      {/* A */}
      <Card x={cardX} y={130} w={990} h={640} start={dEnd} end={aEnd} />
      <ValChip x={920} y={160} start={dEnd} end={aEnd} letter="A" value="243" valueAt={wf(scene, 3, 'forty three')} crossAt={aSide} />
      <PairChip x={920} y={280} start={a12a} end={aEnd} color={PINK} strike={aSide}>1 &amp; 2</PairChip>
      <PairChip x={1170} y={280} start={a36a} end={aEnd} color={TEAL} strike={aSide}>3 &amp; 6</PairChip>
      <PairChip x={1420} y={280} start={aNine2} end={aEnd} color={GRAY}>4 &amp; 5</PairChip>
      <EqSplit x={920} y={410} parts={[[T`3`, aThree], [T`\times 9`, aNine1], [T`\times 9`, aNine2]]} size={66} end={aEnd} />
      <Label x={920} y={530} start={aSide} end={aEnd} size={52} weight={900} color={RED} w={900}>side by side in the net: neighbors, not opposite</Label>
      {/* C */}
      <Card x={cardX} y={130} w={990} h={640} start={aEnd} end={endAll} />
      <ValChip x={920} y={160} start={aEnd} end={endAll} letter="C" value="315" valueAt={wf(scene, 5, 'fifteen')} crossAt={c23edge} />
      <PairChip x={920} y={280} start={c16} color={PINK} strike={cBelt}>1 &amp; 6</PairChip>
      <PairChip x={1170} y={280} start={c23} color={TEAL} strike={c23edge}>2 &amp; 3</PairChip>
      <PairChip x={1420} y={280} start={cNine} color={GRAY}>4 &amp; 5</PairChip>
      <EqSplit x={920} y={410} parts={[[T`7`, cSeven], [T`\times 5`, cFive], [T`\times 9`, cNine]]} size={66} />
      <Label x={920} y={530} start={c23edge} size={52} weight={900} color={RED}>2 and 3 share an edge</Label>
      <Label x={920} y={610} start={cBelt} size={52} weight={900} color={RED}>1 and 6 meet when the belt closes</Label>
    </>
  );
};
/** KaTeX parts inline (no absolute position): used inside Struck. */
const EqSplitInline: React.FC<{ parts: Part[] }> = ({ parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8) }}>
          <Tex tex={/^(\\times|\+|=)/.test(t) ? `{}${t}` : t} size={66} color={INK} />
        </span>
      ))}
    </div>
  );
};

// ---------- variant ----------
const SolVariant: SceneComponent = ({ scene }) => {
  const [v5, v1, v3, v2] = sq(scene, 0, 'five one three two');
  const [v4, v6] = sq(scene, 1, 'four six');
  const sh = at(scene, 0, 0.15);
  const fx: Record<number, SqFx> = { 5: { show: sh, numAt: v5 }, 1: { show: sh, numAt: v1 }, 3: { show: sh, numAt: v3 }, 2: { show: sh, numAt: v2 }, 4: { show: at(scene, 1, 0), numAt: v4 }, 6: { show: at(scene, 1, 0), numAt: v6 } };
  return (
    <>
      <Net shape={NET_VAR} fx={fx} />
      <VCard x={760} y={150} w={1100} a0={at(scene, 0, 0.15)} a={wf(scene, 0, 'strip reads')} b={wf(scene, 1, 'left flap')} c={wf(scene, 1, 'what is')} />
      <Chip x={760} y={560} start={wf(scene, 1, 'corner products')} color={GRN}>sum = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Net shape={NET_VAR} {...NET_SMALL} />
    <div style={{ position: 'absolute', inset: 0 }}>
      <VCard x={530} y={150} w={840} a={-99} b={-99} c={-99} />
    </div>
    <Countdown scene={scene} seconds={5} x={1645} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const [t5, t3, t1, t2] = [wf(scene, 0, 'five is'), wf(scene, 0, 'opposite three', 1), wf(scene, 0, 'and one', 1), wf(scene, 0, 'opposite two', 1)];
  const flaps = wf(scene, 0, 'flaps are');
  const steps = wf(scene, 0, 'two steps');
  const fx: Record<number, SqFx> = {
    5: { fill: BLUE, fillAt: t5 },
    3: { fill: BLUE, fillAt: t3 },
    1: { fill: ORG, fillAt: t1 },
    2: { fill: ORG, fillAt: t2 },
    4: { dim: [0, flaps], fill: VIO, fillAt: flaps },
    6: { dim: [0, flaps], fill: VIO, fillAt: flaps },
  };
  const s1 = sq(scene, 1, 'five three eight');
  const s2 = sq(scene, 1, 'one two three', 'is eight');
  const s3 = sq(scene, 1, 'four six ten', 'is three');
  const [m8, , m24] = sq(scene, 2, 'eight three twenty four');
  const ans = wf(scene, 3, 'two hundred forty');
  return (
    <>
      <Net shape={NET_VAR} fx={fx}>
        <Hop x1={nx(1)} y1={ny(0) + SQ / 2} x2={nx(1)} y2={ny(2) + SQ / 2} bend={-230} color={BLUE} start={steps} end={flaps} />
        <Hop x1={nx(2)} y1={ny(1) + SQ / 2} x2={nx(2)} y2={ny(3) + SQ / 2} bend={262} color={ORG} start={steps + 8} end={flaps} />
      </Net>
      <EqSplit x={800} y={160} parts={[[T`5 + 3`, s1[0]], [T`= 8`, s1[2]]]} size={64} color={BLUE} />
      <EqSplit x={800} y={250} parts={[[T`1 + 2`, s2[0]], [T`= 3`, s2[2]]]} size={64} color={ORG} />
      <EqSplit x={800} y={340} parts={[[T`4 + 6`, s3[0]], [T`= 10`, s3[2]]]} size={64} color={VIO} />
      <EqSplit x={800} y={470} parts={[[T`8 \times 3`, m8], [T`= 24`, m24]]} size={66} />
      <EqSplit x={800} y={565} parts={[[T`24 \times 10 =\;`, wf(scene, 2, 'times ten')], [T`240`, ans]]} size={72} lastColor={OK} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const three = wf(scene, 0, 'three opposite pairs');
  const add = wf(scene, 0, 'add each pair');
  const mul = wf(scene, 0, 'multiply');
  const fx: Record<number, SqFx> = { 1: { fill: BLUE, fillAt: 0 }, 3: { fill: BLUE, fillAt: 0 }, 2: { fill: ORG, fillAt: 0 }, 6: { fill: ORG, fillAt: 0 }, 4: { fill: VIO, fillAt: 0 }, 5: { fill: VIO, fillAt: 0 } };
  const xs = [760, 1090, 1420];
  const two = wf(scene, 1, 'two steps');
  const stripX = 780;
  const stripY = 300;
  const ss = 130;
  return (
    <>
      <Net fx={fx} />
      <Win to={L(1)}>
        {xs.map((x, k) => (
          <div key={k}>
            <Chip x={x} y={160} start={three + k * 6} color={GCOL[k]}>pair</Chip>
            <Chip x={x} y={300} start={add + k * 6} color={GCOL[k]}>sum</Chip>
            <Label x={x + 78} y={226} start={add + k * 6} size={60} weight={900} color={GCOL[k]} center>↓</Label>
          </div>
        ))}
        <Label x={1000} y={308} start={mul} size={72} weight={900}>×</Label>
        <Label x={1330} y={308} start={mul + 8} size={72} weight={900}>×</Label>
      </Win>
      <Win from={L(1)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={stripX + k * ss} y={stripY} width={ss} height={ss} fill={k % 2 === 0 ? 'rgba(59,130,246,0.30)' : 'rgba(245,158,11,0.30)'} stroke="#333" strokeWidth={5} />
          ))}
          <HopH x1={stripX + ss / 2} x2={stripX + 2.5 * ss} y={stripY} bend={-110} color={BLUE} start={two} />
          <HopH x1={stripX + 1.5 * ss} x2={stripX + 3.5 * ss} y={stripY + ss} bend={110} color={ORG} start={two + 8} />
        </svg>
        <Label x={stripX} y={520} start={two} size={60} weight={900} w={900}>2 steps apart = opposite</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy folding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-fold': SolFold,
  'sol1-list': SolList,
  'sol1-sum': SolSum,
  sol2: Sol2,
  traps: Traps,
  variant: SolVariant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the numbered net and a blank cube with one glowing corner. No answer, no colours.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What’s', 'the', <span key="t" style={{ color: RED }}>Total?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <Net x0={4} y0={110} sq={112} fs={58} w={660} h={660} />
      <CubeD x={370} y={360} s={170} w={660} h={660} dots={[{ i: cidx(0, 0, 1), color: GRN, at: -100, r: 28 }]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
