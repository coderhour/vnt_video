import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { staticFile } from 'remotion';
import WORDS from './words.json';

export const SLUG = '2026-12-28-ten-flips-tails-holds-on';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // heads
const VIO = C.violet; // tails
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MUT = C.muted;

// words.json: "<scene>:<line>" -> [word, frame within the line][]
const WMAP = new Map<string, [string, number][]>();
for (const [k, v] of Object.entries(WORDS)) {
  const row: [string, number][] = [];
  for (const p of v) {
    const [w, fr] = p;
    if (typeof w === 'string' && typeof fr === 'number') row.push([w, fr]);
  }
  WMAP.set(k, row);
}
const WS = (s: Scene, i: number) => {
  const r = WMAP.get(`${s.id}:${i}`);
  if (!r) throw new Error(`no words for ${s.id}:${i}`);
  return r;
};
/** Scene-relative frame of the nth spoken `word` of line i (word timing from words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  let seen = 0;
  for (const [w, fr] of WS(s, i)) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 12,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; tall?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, tall = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: tall ? 30 : 999, padding: tall ? '11px 40px' : '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; dashed?: boolean }> = ({ x, y, w, start, end = INF, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: dashed ? `repeating-linear-gradient(90deg, ${RED} 0 22px, transparent 22px 36px)` : RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dashed?: boolean }> = ({ x, y, w, h, start, end = INF, color = RED, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 4 ? 64 : value.length > 2 ? 90 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Empty slot waiting for an answer (dashed box). */
const Slot: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px dashed ${MUT}`, borderRadius: 20, opacity: ease(f, start, 8) }} />;
};

// ---------- coins ----------
type Face = 'H' | 'T' | '?' | '_';
const CoinC: React.FC<{ x: number; y: number; d: number; t: Face; start: number; end?: number; glow?: string; dim?: number }> = ({ x, y, d, t, start, end = INF, glow, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const bg = t === 'H' ? GRN : t === 'T' ? VIO : t === '?' ? '#d5d9e6' : 'transparent';
  const empty = t === '_';
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: bg, border: empty ? `5px dashed ${MUT}` : glow ? `7px solid ${glow}` : '5px solid rgba(255,255,255,0.55)',
      color: t === '?' ? MUT : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, d * 0.5), fontWeight: 900, transform: `scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim,
      boxShadow: glow ? `0 0 28px ${glow}` : '0 4px 10px rgba(30,40,80,0.15)' }}>
      {empty ? '' : t}
    </div>
  );
};
/** A row of coins; `starts[i]` = frame coin i appears. */
const Coins: React.FC<{ x: number; y: number; d: number; gap: number; faces: Face[]; starts: number[]; end?: number; glow?: Record<number, [string, number]> }> = ({ x, y, d, gap, faces, starts, end = INF, glow = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {faces.map((t, i) => (
        <CoinC key={i} x={x + d / 2 + i * (d + gap)} y={y} d={d} t={t} start={starts[i]} end={end} glow={glow[i] && f >= glow[i][1] ? glow[i][0] : undefined} />
      ))}
    </>
  );
};


// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: Math.max(48, sz), fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A fair coin is flipped {mk(m1, '10 times')}. What is the probability that {mk(m2, 'after every flip')}, the number of heads so far is {mk(m3, 'at most')} the number of tails so far?
    </div>
  );
};
const CHOICES = [T`\dfrac{21}{512}`, T`\dfrac{1}{11}`, T`\dfrac{63}{256}`, T`\dfrac{1}{2}`, T`\dfrac{319}{512}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, color: green ? '#fff' : MUT }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>{' ✓'}</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the lead ladder (lead = tails - heads; tails go up, heads go down) ----------
type Pt = [number, number];
const sk = (p: Pt) => `${p[0]},${p[1]}`;
const ek = (a: Pt, b: Pt) => `${sk(a)}>${sk(b)}`;
const LX = (n: number) => 300 + 135 * n;
const LY = (L: number) => 744 - 54 * L;
const FLOOR = LY(0) + 40; // the floor line sits just under lead 0
const exists = (n: number, L: number) => n >= 0 && L >= 0 && L <= n && (n - L) % 2 === 0;
const SPOTS: Pt[] = [];
for (let n = 0; n <= 10; n++) for (let L = 0; L <= n; L++) if (exists(n, L)) SPOTS.push([n, L]);
// ways to reach each spot without ever dropping below the floor
const VAL: Record<string, number> = { '0,0': 1 };
for (const [n, L] of SPOTS) {
  if (n === 0) continue;
  VAL[sk([n, L])] = (VAL[sk([n - 1, L - 1])] ?? 0) + (VAL[sk([n - 1, L + 1])] ?? 0);
}
const ALL_EDGES: [Pt, Pt][] = [];
for (const [n, L] of SPOTS) {
  if (n === 0) continue;
  if (exists(n - 1, L - 1)) ALL_EDGES.push([[n - 1, L - 1], [n, L]]);
  if (exists(n - 1, L + 1)) ALL_EDGES.push([[n - 1, L + 1], [n, L]]);
}
/** The (up to two) arrows into spot (n, L), all starting at frame t. */
const into = (n: number, L: number, t: number): [string, number][] => {
  const r: [string, number][] = [];
  if (exists(n - 1, L - 1)) r.push([ek([n - 1, L - 1], [n, L]), t]);
  if (exists(n - 1, L + 1)) r.push([ek([n - 1, L + 1], [n, L]), t]);
  return r;
};
/** Every spot / arrow of the first maxN flips visible from frame 0 (static scenes). */
const ALLFILL = (maxN: number): Record<string, number> => Object.fromEntries(SPOTS.filter((p) => p[0] > 0 && p[0] <= maxN).map((p) => [sk(p), -100]));
const ALLEDGES = (maxN: number): Record<string, number> => Object.fromEntries(ALL_EDGES.filter(([, b]) => b[0] <= maxN).map(([a, b]) => [ek(a, b), -100]));

const Edges: React.FC<{ edges: Record<string, number>; op?: number }> = ({ edges, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080}>
      {ALL_EDGES.map(([a, b]) => {
        const st = edges[ek(a, b)];
        if (st === undefined || f < st) return null;
        const p = ease(f, st, 10);
        const x1 = LX(a[0]), y1 = LY(a[1]), x2 = LX(b[0]), y2 = LY(b[1]);
        const len = Math.hypot(x2 - x1, y2 - y1);
        const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
        const sx = x1 + ux * 42, sy = y1 + uy * 42;
        const ex = x2 - ux * 42, ey = y2 - uy * 42;
        const cx = sx + (ex - sx) * p, cy = sy + (ey - sy) * p;
        const col = b[1] > a[1] ? VIO : GRN;
        const px = -uy, py = ux;
        return (
          <g key={ek(a, b)}>
            <line x1={sx} y1={sy} x2={cx} y2={cy} stroke={col} strokeWidth={7} strokeLinecap="round" />
            {p > 0.7 && <polygon points={`${cx},${cy} ${cx - ux * 24 + px * 12},${cy - uy * 24 + py * 12} ${cx - ux * 24 - px * 12},${cy - uy * 24 - py * 12}`} fill={col} />}
          </g>
        );
      })}
    </svg>
  );
};

/** A heads arrow from (n, 0) that pokes into the red band and turns red with an X. */
const Poke: React.FC<{ n: number; start: number; xAt: number; end?: number }> = ({ n, start, xAt, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const x1 = LX(n), y1 = LY(0);
  const ux = 0.928, uy = 0.371; // one column right, one row down
  const sx = x1 + ux * 42, sy = y1 + uy * 42;
  const ex = sx + ux * 56 * p, ey = sy + uy * 56 * p;
  const bad = f >= xAt;
  const col = bad ? RED : GRN;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
        <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={col} strokeWidth={7} strokeLinecap="round" />
      </svg>
      {bad && <div style={{ position: 'absolute', left: ex + 6, top: ey - 22, fontSize: 56, fontWeight: 900, color: RED, lineHeight: 1, transform: `scale(${pop(f, xAt)})`, opacity: 1 - ease(f, end - 7, 7) }}>✗</div>}
    </>
  );
};

type LadderProps = {
  maxN?: number; hdr?: number; spots?: number; floor?: number;
  fill?: Record<string, number>; edges?: Record<string, number>; edgeOp?: number;
  hl?: [Pt, number, number][]; bandText?: string; opacity?: number;
};
const Ladder: React.FC<LadderProps> = ({ maxN = 10, hdr = -100, spots = -100, floor = -100, fill = {}, edges = {}, edgeOp = 1, hl = [], bandText = 'heads ahead', opacity = 1 }) => {
  const f = useCurrentFrame();
  const wipe = ease(f, floor, 16);
  const band = ease(f, floor + 10, 12);
  const right = LX(maxN) + 40;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      {/* headers + row labels */}
      <div style={{ position: 'absolute', left: LX(0) - 100, top: 104, width: 200, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, hdr, 10), whiteSpace: 'nowrap' }}>flip</div>
      {Array.from({ length: maxN }, (_, k) => k + 1).map((n) => (
        <div key={`h${n}`} style={{ position: 'absolute', left: LX(n) - 60, top: 104, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, hdr, 10), whiteSpace: 'nowrap' }}>
          {n}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 30, top: 104, width: 190, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, hdr + 4, 10), whiteSpace: 'nowrap' }}>lead</div>
      {Array.from({ length: maxN + 1 }, (_, L) => L).map((L) => (
        <div key={`r${L}`} style={{ position: 'absolute', left: 130, top: LY(L) - 30, width: 90, textAlign: 'right', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, hdr + 4, 10), whiteSpace: 'nowrap' }}>
          {L}
        </div>
      ))}
      {/* red band + floor */}
      <div style={{ position: 'absolute', left: 262, top: FLOOR + 3, width: (right - 262) * wipe, height: 58, background: 'rgba(239,67,67,0.14)', borderRadius: 8, opacity: band, overflow: 'hidden' }} />
      <div style={{ position: 'absolute', left: (262 + right) / 2 - 200, top: FLOOR + 3, width: 400, textAlign: 'center', fontSize: 48, fontWeight: 800, color: RED, lineHeight: '58px', opacity: band * wipe, whiteSpace: 'nowrap' }}>{bandText}</div>
      <div style={{ position: 'absolute', left: 262, top: FLOOR - 3, width: (right - 262) * wipe, height: 6, borderRadius: 3, background: '#333' }} />
      <Edges edges={edges} op={edgeOp} />
      {/* spots */}
      {SPOTS.filter((p) => p[0] <= maxN).map((p) => {
        const key = sk(p);
        const fillAt = fill[key];
        const filled = fillAt !== undefined && f >= fillAt;
        const s = filled ? pop(f, fillAt) : 1;
        const isStart = p[0] === 0;
        return (
          <div key={key} style={{ position: 'absolute', left: LX(p[0]) - 38, top: LY(p[1]) - 38, width: 76, height: 76, boxSizing: 'border-box', borderRadius: '50%',
            background: filled ? 'rgba(123,97,255,0.13)' : isStart ? '#333' : '#fff', border: `5px solid ${filled ? VIO : isStart ? '#333' : '#cfd4e2'}`,
            color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1,
            opacity: ease(f, spots, 10), transform: `scale(${Math.min(1.15, s)})` }}>
            {filled && !isStart ? VAL[key] : ''}
          </div>
        );
      })}
      {hl.map(([p, a, b], i) => (f >= a && f < b ? (
        <div key={i} style={{ position: 'absolute', left: LX(p[0]) - 50, top: LY(p[1]) - 50, width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', border: `8px solid ${AMB}`, opacity: ease(f, a, 6) * (1 - ease(f, b - 8, 8)), transform: `scale(${0.8 + 0.2 * ease(f, a, 8)})` }} />
      ) : null))}
    </div>
  );
};
/** The sum being said, in the empty upper-left of the ladder: one equation at a time. */
const Readout: React.FC<{ parts: Part[]; end: number; y?: number }> = ({ parts, end, y = 205 }) => <EqSplit x={290} y={y} parts={parts} size={64} end={end} gap={10} />;

// ---------- scenes ----------
const FACES10: Face[] = ['T', 'T', 'H', 'H', 'H', 'T', 'T', 'T', 'H', 'T'];

const Intro: SceneComponent = ({ scene }) => (
  <>
    {FACES10.map((t, i) => <CoinC key={i} x={357 + 134 * i} y={420} d={110} t={t} start={-100} />)}
    <Label x={700} y={560} start={wd(scene, 0, 'tails')} size={72} color={VIO}>tails 6</Label>
    <Label x={1220} y={560} start={wd(scene, 0, 'heads', 0)} size={72} color={GRN}>heads 4</Label>
    <Chip x={960} y={190} center start={wd(scene, 0, 'was')} color={VIO} size={64}>Was heads ever in front?</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const d = 110 - 36 * k, gap = 24 - 8 * k, W2 = 10 * d + 9 * gap;
  const cy = 420 - 270 * k;
  const pulses = [wd(scene, 3, 'twenty-one'), wd(scene, 3, 'one'), wd(scene, 3, 'sixty-three'), wd(scene, 4, 'one'), wd(scene, 4, 'three')];
  return (
    <>
      <Coins x={960 - W2 / 2} y={cy} d={d} gap={gap} faces={FACES10} starts={FACES10.map(() => -100)} />
      <QCard x={60} y={235} w={1800} sz={50} start={18} m1={wd(scene, 1, 'ten')} m2={wd(scene, 2, 'after')} m3={wd(scene, 2, 'at')} />
      <ChoiceRow x={120} y={480} size={56} start={20} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wd(scene, 0, 'flip');
  const h1 = wd(scene, 0, 'against');
  const tie = wd(scene, 1, 'tie');
  const pull = wd(scene, 1, 'pull');
  const heads = f >= pull ? 2 : f >= h1 ? 1 : 0;
  const tails = f >= t1 ? 1 : 0;
  const isTie = f >= tie && f < pull;
  const edge = f >= pull ? RED : isTie ? OK : C.line;
  const num = (v: number, col: string, key: string) => (
    <div key={key} style={{ textAlign: 'center', width: 320 }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: col }}>{key}</div>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1.05, color: col }}>{v}</div>
    </div>
  );
  return (
    <>
      <Label x={120} y={150} center={false} start={0} size={60}>What we track</Label>
      <div style={{ position: 'absolute', left: 120, top: 250, width: 700, height: 300, boxSizing: 'border-box', background: C.card, border: `8px solid ${edge}`, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-around', ...fadeUp(f, wd(scene, 0, 'score'), 10) }}>
        {num(heads, GRN, 'Heads')}
        <div style={{ fontSize: 100, fontWeight: 900, color: MUT }}>|</div>
        {num(tails, VIO, 'Tails')}
      </div>
      <Coins x={140} y={640} d={110} gap={30} faces={['T', 'H', 'H']} starts={[t1, h1, pull]} glow={{ 2: [RED, pull + 6] }} />
      <Chip x={1000} y={300} start={tie} color={OK} soft size={60}>tie: OK</Chip>
      <Chip x={1000} y={430} start={wd(scene, 1, 'never')} color={RED} soft size={60}>heads ahead: never</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={600} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Setup: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const below = wd(scene, 3, 'below'), above = wd(scene, 3, 'above');
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={300} center size={96} parts={[[T`2^{10}`, wd(scene, 0, 'two')], [T`= 1024`, wd(scene, 0, 'twenty-four')]]} />
        <Label x={960} y={470} start={wd(scene, 0, 'all')} size={56} color={C.ink}>orders, all equally likely</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={960} y={200} center start={wd(scene, 1, 'lead')} color={VIO} soft size={64}><Tex tex={T`\text{lead} = \text{tails} - \text{heads}`} size={64} color={VIO} /></Chip>
        <CoinC x={640} y={520} d={150} t="T" start={wd(scene, 1, 'tails', 1)} />
        <Label x={640} y={620} start={wd(scene, 1, 'one', 0)} size={72} color={VIO}>+1 ↑</Label>
        <CoinC x={1280} y={520} d={150} t="H" start={wd(scene, 1, 'heads', 1)} />
        <Label x={1280} y={620} start={wd(scene, 1, 'one', 1)} size={72} color={GRN}>−1 ↓</Label>
      </Win>
      <Win from={L3 - 4}>
        <Ladder hdr={wd(scene, 2, 'lead', 0)} spots={wd(scene, 2, 'drop')} floor={wd(scene, 2, 'zero')} hl={[[[3, 1], L4 + 2, INF]]}
          edges={{ [ek([2, 0], [3, 1])]: below, [ek([2, 2], [3, 1])]: above }} />
        <Label x={300} y={190} center={false} start={below} size={52} color={VIO}>from below: tails ↑</Label>
        <Label x={300} y={270} center={false} start={above} size={52} color={GRN}>from above: heads ↓</Label>
      </Win>
    </>
  );
};

const LadderScene: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const fill: Record<string, number> = {
    '1,1': w(0, 'one', 1), '2,0': w(0, 'one', 3), '2,2': w(0, 'one', 3) + 4,
    '3,1': w(2, 'two'), '3,3': w(2, 'one', 3),
    '4,0': w(3, 'two', 0), '4,2': w(3, 'three'), '4,4': w(3, 'one', 1),
    '5,1': w(4, 'five', 1), '5,3': w(4, 'four'), '5,5': w(4, 'one', 2),
    '6,0': w(5, 'five', 0), '6,2': w(5, 'nine'), '6,4': w(6, 'five'), '6,6': w(6, 'one', 1),
  };
  const E = (a: Pt, b: Pt, t: number): [string, number] => [ek(a, b), t];
  const edges: Record<string, number> = Object.fromEntries([
    E([0, 0], [1, 1], w(0, 'tails')),
    E([1, 1], [2, 0], w(0, 'zero')), E([1, 1], [2, 2], w(0, 'lead', 2)),
    E([2, 0], [3, 1], w(1, 'only')), E([2, 2], [3, 1], w(2, 'lead', 0)), E([2, 2], [3, 3], w(2, 'lead', 1)),
    E([3, 1], [4, 0], w(3, 'zero')), E([3, 1], [4, 2], w(3, 'lead', 1)), E([3, 3], [4, 2], w(3, 'lead', 1)), E([3, 3], [4, 4], w(3, 'lead', 2)),
    E([4, 0], [5, 1], w(4, 'lead', 0)), E([4, 2], [5, 1], w(4, 'lead', 0)), E([4, 2], [5, 3], w(4, 'lead', 1)), E([4, 4], [5, 3], w(4, 'lead', 1)), E([4, 4], [5, 5], w(4, 'lead', 2)),
    E([5, 1], [6, 0], w(5, 'zero')), E([5, 1], [6, 2], w(5, 'lead', 1)), E([5, 3], [6, 2], w(5, 'lead', 1)),
    E([5, 3], [6, 4], at(scene, 6)), E([5, 5], [6, 4], at(scene, 6)), E([5, 5], [6, 6], w(6, 'lead', 1)),
  ]);
  const ring = (p: Pt, t: number): [Pt, number, number] => [p, t, t + 36];
  const hl: [Pt, number, number][] = [
    ring([1, 1], w(0, 'lead', 0)), ring([2, 0], w(0, 'lead', 1)), ring([2, 2], w(0, 'lead', 2)),
    ring([3, 1], at(scene, 2)), ring([3, 3], w(2, 'lead', 1)),
    ring([4, 0], w(3, 'lead', 0)), ring([4, 2], w(3, 'lead', 1)), ring([4, 4], w(3, 'lead', 2)),
    ring([5, 1], w(4, 'lead', 0)), ring([5, 3], w(4, 'lead', 1)), ring([5, 5], w(4, 'lead', 2)),
    ring([6, 0], w(5, 'lead', 0)), ring([6, 2], w(5, 'lead', 1)),
    ring([6, 4], at(scene, 6)), ring([6, 6], w(6, 'lead', 1)),
  ];
  const sumEnd = (t: number) => t + 30;
  return (
    <>
      <Ladder fill={fill} edges={edges} hl={hl} />
      {/* heads arrows that would fall below the floor */}
      <Poke n={0} start={w(0, 'must')} xAt={w(0, 'be')} />
      <Poke n={2} start={w(1, 'heads')} xAt={w(1, 'below')} />
      <Poke n={4} start={w(4, 'five') + 4} xAt={w(4, 'five') + 18} end={w(4, 'lead', 0) + 20} />
      <Readout parts={[[T`1`, w(2, 'one', 1)], [T`+`, w(2, 'plus')], [T`1`, w(2, 'one', 2)], [T`= 2`, w(2, 'two')]]} end={sumEnd(w(2, 'two'))} />
      <Readout parts={[[T`2`, w(3, 'two', 2)], [T`+`, w(3, 'plus')], [T`1`, w(3, 'one', 0)], [T`= 3`, w(3, 'three')]]} end={sumEnd(w(3, 'three'))} />
      <Readout parts={[[T`2`, w(4, 'two')], [T`+`, w(4, 'plus', 0)], [T`3`, w(4, 'three', 0)], [T`= 5`, w(4, 'five', 1)]]} end={sumEnd(w(4, 'five', 1))} />
      <Readout parts={[[T`3`, w(4, 'three', 2)], [T`+`, w(4, 'plus', 1)], [T`1`, w(4, 'one', 1)], [T`= 4`, w(4, 'four')]]} end={sumEnd(w(4, 'four'))} />
      <Readout parts={[[T`5`, w(5, 'five', 1)], [T`+`, w(5, 'plus')], [T`4`, w(5, 'four')], [T`= 9`, w(5, 'nine')]]} end={sumEnd(w(5, 'nine'))} />
      <Readout parts={[[T`4`, w(6, 'four', 1)], [T`+`, w(6, 'plus')], [T`1`, w(6, 'one', 0)], [T`= 5`, w(6, 'five')]]} end={sumEnd(w(6, 'five'))} />
    </>
  );
};

const Ladder2Scene: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const specs: [number, number, number, string, number][] = [
    [7, 1, 0, 'fourteen', 0], [7, 3, 0, 'fourteen', 1], [7, 5, 0, 'six', 0], [7, 7, 0, 'one', 0],
    [8, 0, 1, 'fourteen', 0], [8, 2, 1, 'twenty-eight', 0], [8, 4, 1, 'twenty', 0], [8, 6, 1, 'seven', 0], [8, 8, 1, 'one', 0],
    [9, 1, 2, 'forty-two', 0], [9, 3, 2, 'forty-eight', 0], [9, 5, 2, 'twenty-seven', 0], [9, 7, 2, 'eight', 0], [9, 9, 2, 'one', 0],
    [10, 0, 3, 'forty-two', 0], [10, 2, 3, 'ninety', 0], [10, 4, 4, 'seventy-five', 0], [10, 6, 4, 'thirty-five', 0],
    [10, 8, 5, 'nine', 0], [10, 10, 5, 'one', 1],
  ];
  const fill: Record<string, number> = ALLFILL(6);
  let edgeList: [string, number][] = Object.entries(ALLEDGES(6));
  const hl: [Pt, number, number][] = [];
  for (const [n, L, line, word, nth] of specs) {
    const t = w(line, word, nth);
    fill[sk([n, L])] = t;
    edgeList = edgeList.concat(into(n, L, t));
    hl.push([[n, L], t, t + 36]);
  }
  const s = (t: number) => t + 36;
  return (
    <>
      <Ladder fill={fill} edges={Object.fromEntries(edgeList)} hl={hl} />
      <Readout parts={[[T`42`, w(3, 'forty-two', 1)], [T`+`, w(3, 'plus')], [T`48`, w(3, 'forty-eight')], [T`= 90`, w(3, 'ninety')]]} end={s(w(3, 'ninety'))} />
      <Readout parts={[[T`48`, w(4, 'forty-eight')], [T`+`, w(4, 'plus', 0)], [T`27`, w(4, 'twenty-seven', 0)], [T`= 75`, w(4, 'seventy-five')]]} end={s(w(4, 'seventy-five'))} />
      <Readout parts={[[T`27`, w(4, 'twenty-seven', 1)], [T`+`, w(4, 'plus', 1)], [T`8`, w(4, 'eight')], [T`= 35`, w(4, 'thirty-five')]]} end={s(w(4, 'thirty-five'))} />
      <Readout parts={[[T`8`, w(5, 'eight', 1)], [T`+`, w(5, 'plus')], [T`1`, w(5, 'one', 0)], [T`= 9`, w(5, 'nine')]]} end={s(w(5, 'nine'))} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 2);
  const col = ease(f, wd(scene, 0, 'forty-two'), 12);
  const dim = 1 - ease(f, L2, 14);
  const gb = wd(scene, 2, 'fifty-six');
  const a = (word: string, nth = 0) => wd(scene, 0, word, nth);
  return (
    <>
      <Ladder fill={ALLFILL(10)} edges={ALLEDGES(10)} edgeOp={0.35} opacity={dim} />
      <div style={{ position: 'absolute', left: LX(10) - 64, top: LY(10) - 46, width: 128, height: LY(0) - LY(10) + 100, boxSizing: 'border-box', border: `7px solid ${OK}`, borderRadius: 30, opacity: col * (1 - ease(f, L2, 10)) }} />
      <EqSplit x={290} y={205} parts={[[T`42`, a('forty-two')], [T`+`, a('ninety')], [T`90`, a('ninety')], [T`+`, a('seventy-five')], [T`75`, a('seventy-five')], [T`+`, a('thirty-five')], [T`35`, a('thirty-five')], [T`+`, a('nine')], [T`9`, a('nine')], [T`+`, a('one')], [T`1`, a('one')], [T`= 252`, a('fifty-two')]]} gap={8} />
      <Chip x={290} y={290} start={a('good')} color={OK} soft size={48}>good orders</Chip>
      <EqSplit x={290} y={400} parts={[[T`\dfrac{252}{1024}`, wd(scene, 1, 'fifty-two')], [T`=`, wd(scene, 1, 'simplifies')]]} />
      <Slot x={570} y={410} w={170} h={120} start={wd(scene, 1, 'simplifies')} end={gb} />
      <EqSplit x={575} y={400} parts={[[T`\dfrac{63}{256}`, gb]]} lastColor={OK} />
      <ChoiceRow x={100} y={640} size={56} start={L2} greenAt={gb} />
      <Confetti x={1560} y={430} start={gb} seed={5} />
      <Badge x={1560} y={430} value="63/256" start={gb} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the bad orders, then swap ----------
/** A coin that turns over from face `a` to face `b` at frame `at` (appears at `start`). */
const FlipCoin: React.FC<{ x: number; y: number; d: number; a: Face; b: Face; start: number; at: number }> = ({ x, y, d, a, b, start, at: t }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, t, 12);
  const face = p < 0.5 ? a : b;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: face === 'H' ? GRN : VIO, border: '5px solid rgba(255,255,255,0.55)',
      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${pop(f, start)}) scaleX(${Math.abs(Math.cos(Math.PI * p))})`, boxShadow: '0 4px 10px rgba(30,40,80,0.15)' }}>
      {face}
    </div>
  );
};
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color: string }> = ({ x1, x2, y, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} v 18 H ${x2} v -18`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const ROWA: Face[] = Array.from('THHTTTHTHT', (c): Face => (c === 'H' ? 'H' : 'T'));
const ROWB: Face[] = ROWA.map((c, i): Face => (i < 3 ? c : c === 'H' ? 'T' : 'H'));

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const d = 64, gap = 8, RX = 900, step = d + gap;
  const cxr = (i: number) => RX + d / 2 + i * step;
  const YA = 270, YB = 490;
  const cutX = RX + 3 * step - 4;
  const rows: [string, number][] = [['6 heads (6 of 10 flips): 210', w(1, 'ten')], ['7 heads (7 of 10 flips): 120', w(1, 'twenty')], ['8 heads (8 of 10 flips): 45', w(2, 'forty-five')], ['9 heads (9 of 10 flips): 10', w(2, 'ten', 0)], ['10 heads (10 of 10 flips): 1', w(2, 'one')]];
  const slide = ease(f, w(6, 'first'), 26); // the swapped row goes into card 1
  const slideA = ease(f, w(6, 'back'), 26); // its partner goes into card 2
  return (
    <>
      <Win from={0} to={L(9)}>
        {/* the two kinds of bad orders */}
        <Card x={60} y={150} w={800} h={300} start={w(0, 'first')} color={VIO} />
        <Label x={90} y={174} center={false} start={w(0, 'first')} size={56} color={VIO}>1st kind</Label>
        <Chip x={380} y={168} start={w(0, 'six')} color={VIO} soft size={48}>6 or more heads</Chip>
        <Label x={90} y={270} center={false} start={w(0, 'heads', 0)} size={48}>heads finishes ahead</Label>
        <Label x={640} y={258} center={false} start={w(2, 'eighty-six')} size={72} weight={900} color={VIO}>386</Label>
        <Card x={60} y={500} w={800} h={280} start={w(3, 'second')} color={VIO} />
        <Label x={90} y={510} center={false} start={w(3, 'second')} size={56} color={VIO}>2nd kind</Label>
        <Label x={90} y={571} center={false} w={540} start={w(3, 'heads', 0)} size={48}>heads leads, but doesn't finish ahead</Label>
        <Label x={660} y={590} center={false} start={w(7, 'eighty-six')} size={72} weight={900} color={VIO}>386</Label>
        {/* the working area, flip by flip */}
        <Win from={0} to={L(1)}>
          <Chip x={900} y={300} start={w(0, 'bad')} color={RED} soft size={52}>count the bad orders</Chip>
        </Win>
        <Win from={L(1)} to={L(3)}>
          {rows.map(([t, s], k) => <Label key={k} x={900} y={170 + 68 * k} center={false} start={s} size={56}>{t}</Label>)}
          <EqSplit x={900} y={540} size={56} parts={[[T`210 + 120 + 45 + 10 + 1`, w(2, 'together')], [T`= 386`, w(2, 'eighty-six')]]} />
        </Win>
        {/* the swap */}
        <Win from={L(4)}>
          <div style={{ position: 'absolute', inset: 0, transform: `translate(${-810 * slideA}px, ${466 * slideA}px)` }}>
            {ROWA.map((t, i) => <CoinC key={`a${i}`} x={cxr(i)} y={YA} d={d} t={t} start={w(4, 'stop') + 2 * i} glow={i === 2 && f >= w(4, 'leads') ? RED : undefined} />)}
          </div>
          <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(4, 'moment'), 10) * (1 - ease(f, w(6, 'first') - 10, 10)) }} width={1920} height={1080}>
            <line x1={cutX} y1={215} x2={cutX} y2={YB + 55} stroke={AMB} strokeWidth={6} strokeDasharray="12 10" />
          </svg>
          <Label x={1180} y={150} start={w(4, 'leads')} end={L(5)} size={52} color={RED}>heads leads by 1 here</Label>
          <Bracket x1={cxr(3) - d / 2} x2={cxr(9) + d / 2} y={YA + d / 2 + 12} start={w(5, 'later')} end={w(6, 'first')} color={VIO} />
          <Label x={1364} y={YA + d / 2 + 38} start={w(5, 'tails', 0)} end={w(6, 'first')} size={52} color={VIO}>5 tails, 2 heads</Label>
          <Bracket x1={cxr(3) - d / 2} x2={cxr(9) + d / 2} y={YB + d / 2 + 12} start={w(5, 'swapped')} end={w(6, 'first')} color={GRN} />
          <Label x={1364} y={YB + d / 2 + 38} start={w(5, 'swapped')} end={w(6, 'first')} size={52} color={GRN}>5 heads, 2 tails</Label>
          {/* the new row; in line 6 it slides into the first card */}
          <div style={{ position: 'absolute', inset: 0, transform: `translate(${-810 * slide}px, ${-115 * slide}px)` }}>
            {ROWB.map((t, i) => (i < 3
              ? <CoinC key={`b${i}`} x={cxr(i)} y={YB} d={d} t={t} start={w(4, 'now')} />
              : <FlipCoin key={`b${i}`} x={cxr(i)} y={YB} d={d} a={ROWA[i]} b={t} start={w(4, 'now')} at={w(4, 'heads', 1) + 4 * (i - 3)} />))}
          </div>
        </Win>
        <Label x={460} y={436} start={w(6, 'back')} size={56} color={VIO}>⇅</Label>
        <Win from={L(7)} to={L(8)}>
          <Chip x={900} y={330} start={w(7, 'pair')} color={OK} soft size={56}>pair up, one to one</Chip>
        </Win>
        <Win from={L(8)}>
          <EqSplit x={900} y={420} parts={[[T`1024`, w(8, 'twenty-four')], [T`-`, w(8, 'minus')], [T`386`, w(8, 'groups')], [T`-`, w(8, 'groups')], [T`386`, w(8, 'eighty-six')], [T`= 252`, w(8, 'fifty-two')]]} gap={10} lastColor={OK} />
          <Chip x={900} y={560} start={w(8, 'same')} color={OK} soft size={56}>✓ same answer</Chip>
        </Win>
      </Win>
      <Win from={L(9)}>
        <Label x={960} y={260} start={w(9, 'when')} size={72} weight={900}>When to use it</Label>
        <Chip x={960} y={420} center start={w(9, 'many')} color={VIO} soft size={60}>many flips</Chip>
        <Chip x={960} y={560} center start={w(9, 'long')} color={VIO} soft size={60}>a long ladder</Chip>
      </Win>
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const hdr = (letter: string, tex: string, s: number, e: number) => (
    <Chip x={150} y={176} start={s} end={e} color={RED} size={56} tall><span>{letter}</span><Tex tex={tex} size={56} color="#fff" /></Chip>
  );
  const d = 64, gap = 8;
  const bars = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1];
  const BY = 640;
  const grow = ease(f, w(6, 'five'), 26);
  const keptBox = wd(scene, 5, 'one', 1);
  return (
    <>
      {/* D: 1/2 */}
      <Card x={100} y={165} w={1700} h={650} start={0} end={L(1)} />
      {hdr('D', T`\dfrac{1}{2}`, w(0, 'two'), L(1))}
      <Label x={560} y={225} center={false} start={w(0, 'checked')} end={L(1)} size={52} color={RED}>only checked flip 1</Label>
      <CoinC x={210} y={400} d={110} t="T" start={w(0, 'flip')} end={L(1)} />
      <Label x={300} y={372} center={false} start={w(0, 'flip')} end={L(1)} size={52} color={VIO}>flip 1 OK</Label>
      <Coins x={150} y={600} d={100} gap={24} faces={['T', 'H', 'H']} starts={[w(0, 'heads'), w(0, 'still'), w(0, 'sneak')]} end={L(1)} glow={{ 2: [RED, w(0, 'sneak')] }} />
      <Label x={640} y={575} center={false} start={w(0, 'sneak')} end={L(1)} size={52} color={RED}>heads sneaks ahead</Label>
      <Label x={640} y={650} center={false} start={w(0, 'ahead')} end={L(1)} size={52} color={RED}>2 heads, 1 tail</Label>
      <EqSplit x={1000} y={330} end={L(1)} parts={[[W('starts with T:'), w(0, 'checked')], [T`\dfrac{512}{1024} = \dfrac{1}{2}`, w(0, 'one', 1)]]} />
      {/* E: 319/512 */}
      <Card x={100} y={165} w={1700} h={650} start={L(1)} end={L(3)} />
      {hdr('E', T`\dfrac{319}{512}`, w(1, 'twelve'), L(3))}
      <Label x={640} y={225} center={false} start={w(1, 'checked')} end={L(3)} size={52} color={RED}>only checked the final score</Label>
      <Win from={L(1)} to={L(2)}>
        <Coins x={150} y={420} d={d} gap={gap} faces={FACES10} starts={FACES10.map(() => w(1, 'only'))} />
        <div style={{ position: 'absolute', left: 130, top: 370, width: 750, height: 100, boxSizing: 'border-box', borderRadius: 20, background: '#cfd4e2', opacity: ease(f, w(1, 'checked'), 10), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: C.ink }}>earlier flips hidden</div>
        <Chip x={950} y={395} start={w(1, 'final')} color={OK} soft size={52}>final: heads ≤ tails ✓</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Label x={150} y={350} center={false} start={w(2, 'five')} size={56}>5 heads or fewer:</Label>
        <Chip x={150} y={440} start={w(2, 'thirty-eight')} color={OK} soft size={56}>638 orders</Chip>
        <Chip x={150} y={560} start={w(2, 'eighty-six')} color={RED} soft size={56}>386 of them: heads led earlier ✗</Chip>
      </Win>
      {/* A: 21/512 */}
      <Card x={100} y={165} w={1700} h={650} start={L(3)} end={L(5)} />
      {hdr('A', T`\dfrac{21}{512}`, w(3, 'twelve'), L(5))}
      <Label x={640} y={225} center={false} start={w(3, 'must')} end={L(4)} size={52} color={RED}>must finish 5 to 5?</Label>
      <Win from={L(4)} to={L(5)}>
        <Label x={150} y={345} center={false} start={w(4, 'lead')} size={52}>flip 10 · lead 0</Label>
        <div style={{ position: 'absolute', left: 150, top: 435, width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', border: `5px solid ${VIO}`, background: 'rgba(123,97,255,0.13)', color: C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, w(4, 'forty-two'), 8), transform: `scale(${pop(f, w(4, 'forty-two'))})` }}>42</div>
        <EqSplit x={300} y={415} color={RED} parts={[[T`\dfrac{42}{1024} = \dfrac{21}{512}`, w(4, 'orders')]]} />
        <Coins x={150} y={650} d={d} gap={gap} faces={['T', 'T', 'T', 'T', 'T', 'T', 'T', 'T', 'T', 'T']} starts={FACES10.map((_, i) => w(4, 'tails') + 3 * i)} />
        <Label x={150} y={715} center={false} start={w(4, 'front')} size={52} color={OK}>tails in front: also good</Label>
      </Win>
      {/* B: 1/11 */}
      <Card x={100} y={165} w={1700} h={650} start={L(5)} />
      {hdr('B', T`\dfrac{1}{11}`, w(5, 'eleven', 0), INF)}
      <Label x={960} y={725} start={w(5, 'head')} size={52} color={MUT}>number of heads in 10 flips</Label>
      {bars.map((v, k) => {
        const h = 120 + (Math.max(8, (v / 252) * 300) - 120) * grow;
        const on = wd(scene, 5, 'eleven', 1) + 2 * k;
        const kept = k === 5 && f >= keptBox;
        const hot = grow > 0 && (k === 5 || k === 0);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 223 + 134 * k, top: BY - h, width: 120, height: h, boxSizing: 'border-box', borderRadius: 12, background: hot ? VIO : kept ? AMB : grow > 0 ? 'rgba(123,97,255,0.30)' : '#e4e7f4', border: `4px solid ${hot ? VIO : kept ? AMB : '#cfd4e2'}`, opacity: ease(f, on, 8) }} />
            <div style={{ position: 'absolute', left: 223 + 134 * k, top: BY + 8, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, on, 8) }}>{k}</div>
          </div>
        );
      })}
      <Label x={223 + 134 * 5 + 60} y={BY - 300 - 70} start={w(6, 'fifty-two')} size={56} weight={900} color={VIO}>252</Label>
      <Label x={223 + 60} y={BY - 90} start={w(6, 'one', 0)} size={56} weight={900} color={VIO}>1</Label>
      <Label x={960} y={290} start={w(5, 'equally')} end={L(6)} size={56} color={RED}>all equally likely?</Label>
      <Strike x={700} y={335} w={520} start={w(5, 'likely')} end={L(6)} dashed />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; y: number; m1?: number; m2?: number }> = ({ w, sz, y, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A fair coin is flipped {mk(m1, '6 times')}. What is the probability that after every flip, heads is ahead by {mk(m2, 'at most 1')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1800} sz={56} y={290} m1={wd(scene, 0, 'six')} m2={wd(scene, 0, 'one')} />
    <Chip x={300} y={560} start={wd(scene, 0, 'one')} color={OK} soft size={56}>ahead by 1: OK</Chip>
    <Chip x={1000} y={560} start={wd(scene, 0, 'two')} color={RED} soft size={56}>ahead by 2: never</Chip>
    <Label x={960} y={690} start={wd(scene, 1, 'probability')} size={120} weight={900} color={VIO}>?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1240} sz={52} y={260} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const end = lineEnd(scene, 3);
  const fill: Record<string, number> = {};
  const edges: Record<string, number> = {};
  Object.keys(ALLFILL(7)).forEach((k, i) => { fill[k] = L1 + 2 + Math.floor(i / 2) * 3; });
  Object.keys(ALLEDGES(7)).forEach((k, i) => { edges[k] = L1 + 2 + Math.floor(i / 3) * 3; });
  const tokenOn = w(0, 'start');
  return (
    <>
      <Ladder maxN={7} bandText="heads ahead by 2" hdr={4} spots={4} floor={6} fill={fill} edges={edges} edgeOp={0.5} hl={[[[1, 1], w(1, 'one'), w(1, 'six')], [[1, 1], w(0, 'lead', 1), L1]]} />
      {/* the head start: the walk begins at lead 1, the ladder's flip 1 spot */}
      <div style={{ position: 'absolute', left: LX(1) - 24, top: LY(1) - 24, width: 48, height: 48, boxSizing: 'border-box', borderRadius: '50%', background: VIO, border: '5px solid #fff', opacity: ease(f, tokenOn, 8) * (1 - ease(f, L1, 8)), transform: `scale(${pop(f, tokenOn)})` }} />
      <Win from={0} to={L1}>
        <Chip x={300} y={190} start={w(0, 'tails')} color={VIO} soft size={52}>tails: +1 head start</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <Bracket x1={LX(1)} x2={LX(7)} y={290} start={w(1, 'six')} color={VIO} />
        <Label x={LX(4)} y={215} start={w(1, 'flips')} size={56} color={VIO}>6 more flips</Label>
      </Win>
      <div style={{ position: 'absolute', left: LX(7) - 64, top: LY(7) - 54, width: 128, height: LY(1) - LY(7) + 108, boxSizing: 'border-box', border: `7px solid ${OK}`, borderRadius: 30, opacity: ease(f, w(1, 'column'), 12) }} />
      <EqSplit x={290} y={160} size={64} gap={10} parts={[[T`14`, w(2, 'fourteen', 0)], [T`+`, w(2, 'plus', 0)], [T`14`, w(2, 'fourteen', 1)], [T`+`, w(2, 'plus', 1)], [T`6`, w(2, 'six')], [T`+`, w(2, 'plus', 2)], [T`1`, w(2, 'one')], [T`= 35`, w(2, 'thirty-five')]]} />
      <EqSplit x={290} y={242} size={64} parts={[[T`2^{6}`, w(2, 'two')], [T`= 64`, w(2, 'sixty-four')]]} />
      <Slot x={290} y={374} w={170} h={120} start={w(2, 'so')} end={w(3, 'sixty-four')} />
      <EqSplit x={295} y={364} parts={[[T`\dfrac{35}{64}`, w(3, 'sixty-four')]]} lastColor={OK} />
      <Confetti x={1640} y={330} start={w(3, 'sixty-four')} seed={9} />
      <Badge x={1640} y={330} value="35/64" start={w(3, 'sixty-four')} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const iconAt = wd(scene, 0, 'track');
  const pts = [0, 1, 2, 1, 2, 3, 2, 1, 0].map((v, i) => `${i * 52},${220 - v * 52}`).join(' ');
  return (
    <>
      <Label x={120} y={240} center={false} start={wd(scene, 0, 'track')} end={L2} size={72} weight={900}>Track one running number</Label>
      <Label x={120} y={350} center={false} start={wd(scene, 0, 'keep')} end={L2} size={60} color={GRN}>never drop below the floor</Label>
      <svg style={{ position: 'absolute', left: 1300, top: 480, opacity: ease(f, iconAt, 12) * (1 - ease(f, L2 - 8, 8)) }} width={460} height={300} viewBox="-20 0 460 300">
        <rect x={-20} y={226} width={460} height={50} fill="rgba(239,67,67,0.14)" rx={8} />
        <line x1={-20} y1={220} x2={440} y2={220} stroke="#333" strokeWidth={6} />
        <polyline points={pts} fill="none" stroke={VIO} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <Label x={120} y={260} center={false} start={wd(scene, 1, 'add')} end={L3} size={72} weight={900} color={VIO}>Add up the last column</Label>
      <Label x={120} y={370} center={false} start={wd(scene, 1, 'divide')} end={L3} size={64}>÷ all the orders</Label>
      <Label x={120} y={260} center={false} start={wd(scene, 2, 'long')} end={wd(scene, 2, 'happy')} size={64} weight={800}>long ladder? swap after the first slip</Label>
      <SignOff start={wd(scene, 2, 'happy')} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-ladder': LadderScene,
  'sol1-ladder2': Ladder2Scene,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the first coins T T H H, then a coin that is still "?", over a tails | heads scoreboard. No answer, no ladder.
const THUMB_COINS: Face[] = ['T', 'T', 'H', 'H', '?'];
export const Thumb: React.FC = () => {
  const d = 108, gap = 12;
  const coin = (t: Face, i: number) => (
    <div key={i} style={{ width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: t === 'H' ? GRN : t === 'T' ? VIO : '#d5d9e6', border: '5px solid rgba(255,255,255,0.55)', color: t === '?' ? MUT : '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }}>{t}</div>
  );
  const side = (label: string, col: string) => (
    <div style={{ textAlign: 'center', width: 250 }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: col }}>{label}</div>
      <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1.05, color: col }}>?</div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Can Tails', <span key="u" style={{ color: RED }}>Survive?</span>]}>
      <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56 }}>
        <div style={{ display: 'flex', gap }}>{THUMB_COINS.map((t, i) => coin(t, i))}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', width: 600, height: 230, boxSizing: 'border-box', background: C.card, border: `8px solid ${C.line}`, borderRadius: 32 }}>
          {side('tails', VIO)}
          <div style={{ fontSize: 100, fontWeight: 900, color: MUT }}>|</div>
          {side('heads', GRN)}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
