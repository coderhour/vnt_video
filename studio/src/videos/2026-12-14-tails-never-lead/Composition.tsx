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

export const SLUG = '2026-12-14-tails-never-lead';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: tall ? 30 : 999, padding: tall ? '4px 40px' : '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 90 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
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
      Lia flips a fair coin {mk(m1, '6 times')}. What is the probability that {mk(m2, 'at no moment')} has she flipped {mk(m3, 'more tails than heads')} so far?
    </div>
  );
};
const CHOICES = [T`\dfrac{1}{4}`, T`\dfrac{5}{16}`, T`\dfrac{11}{32}`, T`\dfrac{3}{8}`, T`\dfrac{1}{2}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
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

// ---------- the lead ladder ----------
type Pt = [number, number];
const sk = (p: Pt) => `${p[0]},${p[1]}`;
const ek = (a: Pt, b: Pt) => `${sk(a)}>${sk(b)}`;
const LX = (n: number) => 360 + 200 * n;
const LY = (L: number) => 760 - 88 * L;
const exists = (n: number, L: number) => n >= 0 && L >= 0 && L <= n && (n - L) % 2 === 0;
const SPOTS: Pt[] = [];
for (let n = 0; n <= 6; n++) for (let L = 0; L <= n; L++) if (exists(n, L)) SPOTS.push([n, L]);
const VAL: Record<string, number> = { '0,0': 1, '1,1': 1, '2,0': 1, '2,2': 1, '3,1': 2, '3,3': 1, '4,0': 2, '4,2': 3, '4,4': 1, '5,1': 5, '5,3': 4, '5,5': 1, '6,0': 5, '6,2': 9, '6,4': 5, '6,6': 1 };
const ALL_EDGES: [Pt, Pt][] = [];
for (const [n, L] of SPOTS) {
  if (n === 0) continue;
  if (exists(n - 1, L - 1)) ALL_EDGES.push([[n - 1, L - 1], [n, L]]);
  if (exists(n - 1, L + 1)) ALL_EDGES.push([[n - 1, L + 1], [n, L]]);
}
/** Every spot / edge visible from frame 0 (static scenes). */
const ALLFILL = (skip: string[] = []): Record<string, number> => Object.fromEntries(SPOTS.filter((p) => p[0] > 0 && !skip.includes(sk(p))).map((p) => [sk(p), -100]));
const ALLEDGES = (): Record<string, number> => Object.fromEntries(ALL_EDGES.map(([a, b]) => [ek(a, b), -100]));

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
        const col = b[1] > a[1] ? GRN : VIO;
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

/** A tails arrow from (n, 0) that pokes into the red band and turns red with an X. */
const Poke: React.FC<{ n: number; start: number; xAt: number; end?: number }> = ({ n, start, xAt, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const x1 = LX(n), y1 = LY(0);
  const ux = 0.915, uy = 0.403;
  const sx = x1 + ux * 42, sy = y1 + uy * 42;
  const ex = sx + ux * 56 * p, ey = sy + uy * 56 * p;
  const bad = f >= xAt;
  const col = bad ? RED : VIO;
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
  hdr?: number; spots?: number; floor?: number;
  fill?: Record<string, number>; edges?: Record<string, number>; edgeOp?: number;
  hl?: [Pt, number, number][]; bandText?: string; green?: string[]; slide?: [number, number]; opacity?: number; dimBelow?: boolean;
};
const Ladder: React.FC<LadderProps> = ({ hdr = -100, spots = -100, floor = -100, fill = {}, edges = {}, edgeOp = 1, hl = [], bandText = 'tails ahead', green = [], slide, opacity = 1, dimBelow = false }) => {
  const f = useCurrentFrame();
  const fl = slide ? ease(f, slide[0], slide[1]) : 0; // floor height in lead units
  const fy = LY(fl);
  const wipe = ease(f, floor, 16);
  const band = ease(f, floor + 10, 12);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      {/* headers + row labels */}
      {[0, 1, 2, 3, 4, 5, 6].map((n) => (
        <div key={`h${n}`} style={{ position: 'absolute', left: LX(n) - 100, top: 138, width: 200, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, hdr, 10), whiteSpace: 'nowrap' }}>
          {n === 0 ? 'start' : `flip ${n}`}
        </div>
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((L) => (
        <div key={`r${L}`} style={{ position: 'absolute', left: 90, top: LY(L) - 30, width: 220, textAlign: 'right', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, hdr + 4, 10), whiteSpace: 'nowrap' }}>
          lead {L}
        </div>
      ))}
      {/* red band + floor */}
      <div style={{ position: 'absolute', left: 330, top: fy + 16, width: 1270 * wipe, height: 62, background: 'rgba(239,67,67,0.14)', borderRadius: 8, opacity: band, overflow: 'hidden' }} />
      <div style={{ position: 'absolute', left: 660 - 150, top: fy + 16, width: 300, textAlign: 'center', fontSize: 48, fontWeight: 800, color: RED, lineHeight: '62px', opacity: band * wipe, whiteSpace: 'nowrap' }}>{bandText}</div>
      <div style={{ position: 'absolute', left: 330, top: fy - 3, width: 1270 * wipe, height: 6, borderRadius: 3, background: '#333' }} />
      <Edges edges={edges} op={edgeOp} />
      {/* spots */}
      {SPOTS.map((p) => {
        const key = sk(p);
        const fillAt = fill[key];
        const filled = fillAt !== undefined && f >= fillAt;
        const isGreen = green.includes(key) && filled;
        const below = dimBelow && p[1] < fl - 0.01;
        const s = filled ? pop(f, fillAt) : 1;
        const isStart = p[0] === 0;
        return (
          <div key={key} style={{ position: 'absolute', left: LX(p[0]) - 36, top: LY(p[1]) - 36, width: 72, height: 72, boxSizing: 'border-box', borderRadius: '50%',
            background: isGreen ? GRN : filled ? 'rgba(12,194,129,0.20)' : isStart ? '#333' : '#fff', border: `5px solid ${filled ? GRN : isStart ? '#333' : '#cfd4e2'}`,
            color: isGreen ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1,
            opacity: ease(f, spots, 10) * (below ? 0.22 : 1), transform: `scale(${Math.min(1.15, s)})` }}>
            {filled && !isStart ? VAL[key] : ''}
          </div>
        );
      })}
      {hl.map(([p, a, b], i) => (f >= a && f < b ? (
        <div key={i} style={{ position: 'absolute', left: LX(p[0]) - 48, top: LY(p[1]) - 48, width: 96, height: 96, boxSizing: 'border-box', borderRadius: '50%', border: `8px solid ${AMB}`, opacity: ease(f, a, 6) * (1 - ease(f, b - 8, 8)), transform: `scale(${0.8 + 0.2 * ease(f, a, 8)})` }} />
      ) : null))}
    </div>
  );
};
/** "a + b" floating beside a spot, then fading. */
const Sum: React.FC<{ n: number; L: number; parts: Part[]; end: number }> = ({ n, L, parts, end }) => (
  <EqSplit x={LX(n) + 46} y={LY(L) - 40} parts={parts} size={60} end={end} gap={8} />
);

// ---------- scenes ----------
const COIN_FACES: Face[] = ['H', 'H', 'H', 'T', 'T', 'T'];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = 130, gap = 28, W = 6 * d + 5 * gap, x0 = 960 - W / 2, cy = 420;
  const chips = ['1–0', '2–0', '3–0', '3–1', '3–2', '3–3'];
  const cst = [14, 28, 42, 62, 80, 98];
  const br = wd(scene, 0, 'tails');
  const never = wd(scene, 0, 'never');
  return (
    <>
      <Coins x={x0} y={cy} d={d} gap={gap} faces={COIN_FACES} starts={[0, 0, 0, 0, 0, 0]} />
      {chips.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + d / 2 + i * (d + gap) - 70, top: cy + d / 2 + 22, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap', ...fadeUp(f, cst[i], 8) }}>{c}</div>
      ))}
      {/* violet bracket over the three tails */}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, br, 10) }} width={1920} height={1080}>
        <path d={`M ${x0 + 3 * (d + gap)} ${cy - d / 2 - 12} v -26 H ${x0 + W} v 26`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Chip x={960} y={640} center start={never} color={GRN} soft size={56}>never behind</Chip>
      <Chip x={960} y={170} center start={wd(scene, 0, 'how')} color={VIO} size={72}>How?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const d = 130 - 36 * k, gap = 28 - 8 * k, W = 6 * d + 5 * gap;
  const cy = 420 - 270 * k;
  const pulses = [wd(scene, 3, 'four'), wd(scene, 3, 'sixteen'), wd(scene, 3, 'thirty-two'), wd(scene, 3, 'eight'), wd(scene, 3, 'two')];
  return (
    <>
      <Coins x={960 - W / 2} y={cy} d={d} gap={gap} faces={COIN_FACES} starts={[-100, -100, -100, -100, -100, -100]} />
      <QCard x={60} y={235} w={1800} sz={50} start={18} m1={wd(scene, 1, 'fair')} m2={wd(scene, 2, 'at')} m3={wd(scene, 2, 'more')} />
      <ChoiceRow x={120} y={480} size={56} start={20} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = wd(scene, 0, 'heads');
  const t1 = wd(scene, 0, 'tails');
  const t2 = wd(scene, 1, 'pull');
  const tie = wd(scene, 1, 'tie');
  const heads = f >= h ? 1 : 0;
  const tails = f >= t2 ? 2 : f >= t1 ? 1 : 0;
  const isTie = f >= tie && f < t2;
  const behind = f >= t2;
  const edge = behind ? RED : isTie ? OK : C.line;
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
      <Coins x={140} y={640} d={110} gap={30} faces={['H', 'T', 'T']} starts={[h, t1, t2]} glow={{ 2: [RED, t2 + 6] }} />
      <Chip x={1000} y={300} start={tie} color={OK} soft size={60}>tie ✓ OK</Chip>
      <Chip x={1000} y={430} start={wd(scene, 1, 'tails')} color={RED} soft size={60}>tails ahead ✗ never</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={620} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const ScaleLine: React.FC<{ a: [number, number]; b: [number, number]; start: number; color: string }> = ({ a, b, start, color }) => {
  const f = useCurrentFrame();
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={3} strokeDasharray="10 8" opacity={ease(f, start, 10)} />;
};

// ---------- solution 1 ----------
const Setup: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const below = wd(scene, 3, 'below'), above = wd(scene, 3, 'above');
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={300} center size={96} parts={[[T`2^{6}`, wd(scene, 0, 'two')], [T`= 64`, wd(scene, 0, 'sixty-four')]]} />
        <Label x={960} y={470} start={wd(scene, 0, 'all')} size={56} color={C.ink}>orders, all equally likely</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={960} y={200} center start={wd(scene, 1, 'lead')} color={VIO} soft size={64}><Tex tex={T`\text{lead} = \text{heads} - \text{tails}`} size={64} color={VIO} /></Chip>
        <CoinC x={640} y={520} d={150} t="H" start={wd(scene, 1, 'lifts')} />
        <Label x={640} y={620} start={wd(scene, 1, 'one', 0)} size={72} color={GRN}>+1</Label>
        <CoinC x={1280} y={520} d={150} t="T" start={wd(scene, 1, 'drops')} />
        <Label x={1280} y={620} start={wd(scene, 1, 'one', 1)} size={72} color={VIO}>−1</Label>
      </Win>
      <Win from={L3 - 4}>
        <Ladder hdr={wd(scene, 2, 'lead', 0)} spots={wd(scene, 2, 'drop')} floor={wd(scene, 2, 'zero')} hl={[[[3, 1], L4 + 2, INF]]}
          edges={{ [ek([2, 0], [3, 1])]: below, [ek([2, 2], [3, 1])]: above }} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <ScaleLine a={[905, 268]} b={[856, 717]} start={below} color={GRN} />
          <ScaleLine a={[845, 348]} b={[856, 678]} start={above} color={VIO} />
        </svg>
        <Label x={360} y={235} center={false} start={below} size={52} color={GRN}>from below (heads ↑)</Label>
        <Label x={360} y={315} center={false} start={above} size={52} color={VIO}>from above (tails ↓)</Label>
      </Win>
    </>
  );
};

const LadderScene: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const fill: Record<string, number> = {
    '1,1': w(0, 'one', 2), '2,0': w(0, 'one', 3), '2,2': w(0, 'one', 3) + 4,
    '3,1': w(2, 'two'), '3,3': w(2, 'one', 3),
    '4,0': w(3, 'two', 0), '4,2': w(3, 'three'), '4,4': w(3, 'one', 1),
    '5,1': w(4, 'five', 1), '5,3': w(4, 'four'), '5,5': w(4, 'one', 2),
    '6,0': w(5, 'five', 0), '6,2': w(5, 'nine'), '6,4': w(6, 'five'), '6,6': w(6, 'one', 1),
  };
  const E = (a: Pt, b: Pt, t: number): [string, number] => [ek(a, b), t];
  const edges: Record<string, number> = Object.fromEntries([
    E([0, 0], [1, 1], w(0, 'heads')),
    E([1, 1], [2, 0], w(0, 'flip', 1)), E([1, 1], [2, 2], w(0, 'flip', 1)),
    E([2, 0], [3, 1], w(1, 'only')), E([2, 2], [3, 1], w(2, 'lead', 0)), E([2, 2], [3, 3], w(2, 'lead', 1)),
    E([3, 1], [4, 0], w(3, 'zero')), E([3, 1], [4, 2], w(3, 'lead', 1)), E([3, 3], [4, 2], w(3, 'lead', 1)), E([3, 3], [4, 4], w(3, 'lead', 2)),
    E([4, 0], [5, 1], w(4, 'lead', 0)), E([4, 2], [5, 1], w(4, 'lead', 0)), E([4, 2], [5, 3], w(4, 'lead', 1)), E([4, 4], [5, 3], w(4, 'lead', 1)), E([4, 4], [5, 5], w(4, 'lead', 2)),
    E([5, 1], [6, 0], w(5, 'zero')), E([5, 1], [6, 2], w(5, 'lead', 1)), E([5, 3], [6, 2], w(5, 'lead', 1)),
    E([5, 3], [6, 4], at(scene, 6)), E([5, 5], [6, 4], at(scene, 6)), E([5, 5], [6, 6], w(6, 'lead', 1)),
  ]);
  const hl: [Pt, number, number][] = [
    [[1, 1], w(0, 'lead', 0), w(0, 'lead', 0) + 36], [[2, 0], w(0, 'lead', 1), w(0, 'lead', 1) + 36], [[2, 2], w(0, 'lead', 2), w(0, 'lead', 2) + 36],
    [[3, 1], at(scene, 2), at(scene, 2) + 40], [[3, 3], w(2, 'lead', 1), w(2, 'lead', 1) + 36],
    [[4, 0], w(3, 'lead', 0), w(3, 'lead', 0) + 36], [[4, 2], w(3, 'lead', 1), w(3, 'lead', 1) + 36], [[4, 4], w(3, 'lead', 2), w(3, 'lead', 2) + 36],
    [[5, 1], w(4, 'lead', 0), w(4, 'lead', 0) + 36], [[5, 3], w(4, 'lead', 1), w(4, 'lead', 1) + 36], [[5, 5], w(4, 'lead', 2), w(4, 'lead', 2) + 36],
    [[6, 0], w(5, 'lead', 0), w(5, 'lead', 0) + 36], [[6, 2], w(5, 'lead', 1), w(5, 'lead', 1) + 36],
    [[6, 4], at(scene, 6), at(scene, 6) + 36], [[6, 6], w(6, 'lead', 1), w(6, 'lead', 1) + 36],
  ];
  const sumEnd = (t: number) => t + 30;
  return (
    <>
      <Ladder fill={fill} edges={edges} hl={hl} />
      {/* tails arrows that would fall below the floor */}
      <Poke n={0} start={w(0, 'must')} xAt={w(0, 'be')} />
      <Poke n={2} start={w(1, 'tails')} xAt={w(1, 'below')} />
      <Poke n={4} start={w(4, 'five') + 4} xAt={w(4, 'five') + 18} end={w(4, 'lead', 0) + 20} />
      <Sum n={3} L={1} parts={[[T`1`, w(2, 'one', 1)], [T`+`, w(2, 'plus')], [T`1`, w(2, 'one', 2)]]} end={sumEnd(w(2, 'two'))} />
      <Sum n={4} L={2} parts={[[T`2`, w(3, 'two', 2)], [T`+`, w(3, 'plus')], [T`1`, w(3, 'one', 0)]]} end={sumEnd(w(3, 'three'))} />
      <Sum n={5} L={1} parts={[[T`2`, w(4, 'two')], [T`+`, w(4, 'plus', 0)], [T`3`, w(4, 'three', 0)]]} end={sumEnd(w(4, 'five', 1))} />
      <Sum n={5} L={3} parts={[[T`3`, w(4, 'three', 2)], [T`+`, w(4, 'plus', 1)], [T`1`, w(4, 'one', 1)]]} end={sumEnd(w(4, 'four'))} />
      <Sum n={6} L={2} parts={[[T`5`, w(5, 'five', 1)], [T`+`, w(5, 'plus')], [T`4`, w(5, 'four')]]} end={sumEnd(w(5, 'nine'))} />
      <Sum n={6} L={4} parts={[[T`4`, w(6, 'four', 1)], [T`+`, w(6, 'plus')], [T`1`, w(6, 'one', 0)]]} end={sumEnd(w(6, 'five'))} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const col = ease(f, wd(scene, 0, 'column'), 12);
  const dim = 1 - 0.9 * ease(f, L2, 14);
  const gb = wd(scene, 2, 'sixteen');
  return (
    <>
      <Ladder fill={ALLFILL(['0,0'])} edges={ALLEDGES()} edgeOp={0.35} opacity={dim} spots={-100} hdr={-100} floor={-100} />
      <div style={{ position: 'absolute', left: LX(6) - 64, top: 196, width: 128, height: 610, boxSizing: 'border-box', border: `7px solid ${OK}`, borderRadius: 30, opacity: col * (1 - ease(f, L2, 10)) }} />
      <EqSplit x={360} y={215} parts={[[T`5`, wd(scene, 0, 'five', 0)], [T`+`, wd(scene, 0, 'plus', 0)], [T`9`, wd(scene, 0, 'nine')], [T`+`, wd(scene, 0, 'plus', 1)], [T`5`, wd(scene, 0, 'five', 1)], [T`+`, wd(scene, 0, 'plus', 2)], [T`1`, wd(scene, 0, 'one')], [T`= 20`, wd(scene, 0, 'twenty')]]} />
      <Chip x={1000} y={205} start={wd(scene, 0, 'good')} color={OK} soft size={48}>good orders</Chip>
      <EqSplit x={360} y={340} parts={[[T`\dfrac{20}{64}`, wd(scene, 1, 'twenty')], [T`=`, wd(scene, 1, 'simplifies')]]} />
      <Slot x={545} y={345} w={130} h={110} start={wd(scene, 1, 'simplifies')} end={L3 + 6} />
      <EqSplit x={555} y={340} parts={[[T`\dfrac{5}{16}`, L3 + 6]]} lastColor={OK} />
      <ChoiceRow x={100} y={640} size={56} start={L2} greenAt={gb} />
      <Confetti x={1500} y={430} start={gb} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the bad orders ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const d = 76, gap = 12;
  const SX = 290;
  const r1 = 215, r2 = 320, r3a = 425, r3b = 515;
  const lab1 = w(1, 'one', 0), lab3 = w(1, 'three'), lab5 = w(1, 'five');
  const slots = (y: number, from: number, faces: Face[], starts: number[], end?: number) => (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => <CoinC key={`s${i}`} x={SX + d / 2 + i * (d + gap)} y={y + d / 2} d={d} t="_" start={from} end={starts[i] === undefined ? end : Math.min(starts[i], end ?? INF)} />)}
      {faces.map((t, i) => <CoinC key={`c${i}`} x={SX + d / 2 + i * (d + gap)} y={y + d / 2} d={d} t={t} start={starts[i]} end={end} />)}
    </>
  );
  const L9 = L(8);
  return (
    <>
      <Win from={0} to={L9}>
        <EqSplit x={80} y={135} parts={[[W('bad = tails pulls ahead'), w(0, 'bad', 1)], [W('(the first time, right after a tie)'), w(0, 'right')]]} size={60} gap={20} />
        {/* row labels */}
        <Chip x={60} y={r1 + 2} start={lab1} color={VIO} soft size={48}>flip 1</Chip>
        <Chip x={60} y={r2 + 2} start={lab3} color={VIO} soft size={48}>flip 3</Chip>
        <Chip x={60} y={(r3a + r3b) / 2 + 2} start={lab5} color={VIO} soft size={48}>flip 5</Chip>
        <Card x={1380} y={215} w={480} h={210} start={w(1, 'ties')} color={VIO} />
        <Label x={1410} y={235} center={false} w={420} start={w(1, 'ties')} size={48} weight={800}>ties only after an even number of flips</Label>
        {/* flip 1 */}
        {slots(r1, lab1, ['T', '?', '?', '?', '?', '?'], [w(2, 'tails'), w(2, 'five', 0) + 0, w(2, 'five', 0) + 6, w(2, 'five', 0) + 12, w(2, 'five', 0) + 18, w(2, 'five', 0) + 24])}
        <EqSplit x={850} y={r1 - 10} parts={[[T`2^{5}`, w(2, 'two')], [T`= 32`, w(2, 'thirty-two')]]} />
        {/* flip 3 */}
        {slots(r2, lab3, ['H', 'T', 'T', '?', '?', '?'], [w(3, 'heads'), w(3, 'tails', 0), w(3, 'tails', 1), w(3, 'free'), w(3, 'free') + 6, w(3, 'free') + 12])}
        <EqSplit x={850} y={r2 - 10} parts={[[T`2`, w(3, 'two', 0)], [T`\times 2`, w(3, 'two', 1)], [T`\times 2`, w(3, 'two', 2)], [T`= 8`, w(3, 'eight')]]} />
        {/* flip 5: two strips */}
        {slots(r3a, lab5, ['H', 'T', 'H', 'T', 'T', '?'], [w(4, 'heads', 0), w(4, 'tails', 0), w(4, 'heads', 1), w(4, 'tails', 1), w(5, 'tails'), w(5, 'free')])}
        {slots(r3b, lab5, ['H', 'H', 'T', 'T', 'T', '?'], [w(4, 'heads', 2), w(4, 'heads', 3), w(4, 'tails', 2), w(4, 'tails', 3), w(5, 'tails') + 4, w(5, 'free') + 4])}
        <Chip x={850} y={r3a + 40} start={w(4, 'safe')} end={L(5)} color={OK} soft size={48}>a safe tie first</Chip>
        <EqSplit x={850} y={r3a + 50} parts={[[T`2`, w(5, 'two', 0)], [T`\times 2`, w(5, 'times')], [T`= 4`, w(5, 'four')]]} />
        {/* the total */}
        <Chip x={80} y={620} start={w(6, 'bad')} end={L9} color={RED} size={48}>bad</Chip>
        <EqSplit x={300} y={600} color={RED} parts={[[T`32`, w(6, 'thirty-two')], [T`+`, w(6, 'plus', 0)], [T`8`, w(6, 'eight')], [T`+`, w(6, 'plus', 1)], [T`4`, w(6, 'four')], [T`= 44`, w(6, 'forty-four')]]} />
        <Chip x={80} y={725} start={w(7, 'sixty-four')} color={OK} size={48}>good</Chip>
        <EqSplit x={300} y={705} lastColor={OK} parts={[[T`64`, w(7, 'sixty-four')], [T`-`, w(7, 'minus')], [T`44`, w(7, 'forty-four')], [T`= 20`, w(7, 'twenty')]]} />
        <Chip x={1000} y={720} start={w(7, 'same')} color={OK} soft size={48}>✓ same answer</Chip>
      </Win>
      <Win from={L9}>
        <Label x={960} y={260} start={w(8, 'when')} size={72} weight={900}>When to use it</Label>
        <Chip x={960} y={420} center start={w(8, 'bad', 0)} color={RED} soft size={60}>the bad orders break early</Chip>
        <Chip x={960} y={560} center start={w(8, 'rest')} color={OK} soft size={60}>and the rest is free</Chip>
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};
const W = (t: string) => <span>{t}</span>;

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const hdr = (tex: string, s: number, e: number) => (
    <>
      <Chip x={150} y={175} start={s} end={e} color={RED} size={60} tall><Tex tex={tex} size={60} color="#fff" /></Chip>
    </>
  );
  const d = 76, gap = 12;
  const strip = (x: number, y: number, faces: Face[], starts: number[], end: number, glow?: Record<number, [string, number]>) => (
    <Coins x={x} y={y + d / 2} d={d} gap={gap} faces={faces} starts={starts} end={end} glow={glow} />
  );
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {/* 1/2 */}
      {hdr(T`\dfrac{1}{2}`, w(0, 'two'), L(1))}
      <Label x={450} y={205} center={false} start={w(0, 'checked')} end={L(1)} size={52} color={RED}>only checked flip 1</Label>
      <CoinC x={210} y={400} d={110} t="H" start={w(0, 'flip', 0)} end={L(1)} />
      <Label x={300} y={372} center={false} start={w(0, 'flip', 0)} end={L(1)} size={52} color={GRN}>first flip OK</Label>
      {strip(150, 500, ['H', 'T', 'T'], [w(0, 'tails'), w(0, 'tails') + 8, w(0, 'sneak')], L(1), { 2: [RED, w(0, 'sneak')] })}
      <Label x={560} y={525} center={false} start={w(0, 'sneak')} end={L(1)} size={52} color={RED}>tails sneaks ahead</Label>
      <Label x={380} y={605} start={w(0, 'ahead')} end={L(1)} size={52} color={RED}>1–2</Label>
      {/* 3/8 */}
      {hdr(T`\dfrac{3}{8}`, w(1, 'eight'), L(3))}
      <Chip x={470} y={205} start={w(1, 'missed')} end={L(3)} color={RED} soft size={52}>missed flip 5</Chip>
      <Chip x={150} y={340} start={w(1, 'you')} end={L(3)} color={VIO} soft size={52}>flip 1</Chip>
      <Chip x={150} y={440} start={w(1, 'you') + 6} end={L(3)} color={VIO} soft size={52}>flip 3</Chip>
      <Chip x={150} y={540} start={w(1, 'missed')} end={L(3)} color={MUT} soft size={52}>flip 5</Chip>
      <Strike x={130} y={575} w={230} start={w(1, 'five')} end={L(3)} dashed />
      <Label x={400} y={545} center={false} start={w(1, 'five')} end={L(3)} size={52} color={RED}>missed</Label>
      <EqSplit x={900} y={340} end={L(3)} parts={[[T`32 + 8 =`, w(2, 'bad')], [T`40`, w(2, 'forty')]]} />
      <EqSplit x={900} y={480} end={L(3)} color={RED} parts={[[T`\dfrac{24}{64}`, w(2, 'twenty-four')], [T`= \dfrac{3}{8}`, w(2, 'three')]]} />
      {/* 11/32 */}
      {hdr(T`\dfrac{11}{32}`, w(3, 'thirty-two'), L(5))}
      <Label x={640} y={205} center={false} start={w(3, 'forgot')} end={L(5)} size={52} color={RED}>forgot flip 6</Label>
      {strip(150, 350, ['H', 'T', 'H', 'T', 'T', '?'], [w(3, 'if'), w(3, 'if'), w(3, 'if'), w(3, 'if'), w(3, 'if'), w(3, 'if')], L(5))}
      {strip(150, 460, ['H', 'H', 'T', 'T', 'T', '?'], [w(3, 'if') + 4, w(3, 'if') + 4, w(3, 'if') + 4, w(3, 'if') + 4, w(3, 'if') + 4, w(3, 'if') + 4], L(5))}
      <Label x={150 + 5 * (d + gap) + 10} y={350 + 4} center={false} start={w(3, 'forgot')} end={L(5)} size={64} color={RED}>✗</Label>
      <Label x={150 + 5 * (d + gap) + 10} y={460 + 4} center={false} start={w(3, 'forgot') + 4} end={L(5)} size={64} color={RED}>✗</Label>
      <Label x={150} y={590} center={false} start={w(3, 'free')} end={L(5)} size={52} color={RED}>flip 6 is still free</Label>
      <EqSplit x={900} y={360} end={L(5)} color={RED} parts={[[W('2 bad,'), w(4, 'two')], [W('not 4'), w(4, 'not')]]} />
      <EqSplit x={900} y={470} end={L(5)} color={RED} parts={[[T`\dfrac{22}{64}`, w(4, 'twenty-two')], [T`= \dfrac{11}{32}`, w(4, 'eleven')]]} />
      {/* 1/4 */}
      {hdr(T`\dfrac{1}{4}`, w(5, 'four'), INF)}
      <Label x={450} y={205} center={false} start={w(5, 'end')} end={L(6)} size={52} color={RED}>must end 3 heads, 3 tails</Label>
      {strip(150, 350, ['H', 'H', 'T', 'T', 'H', 'T'], [w(5, 'end'), w(5, 'end') + 4, w(5, 'end') + 8, w(5, 'end') + 12, w(5, 'end') + 16, w(5, 'end') + 20], L(6))}
      {/* L7a: 20 tied orders */}
      <Win from={L(6)} to={L(7)}>
        <Coins x={420} y={330} d={90} gap={24} faces={['H', 'H', 'H', 'T', 'T', 'T']} starts={[w(6, 'three'), w(6, 'three') + 6, w(6, 'three') + 12, w(6, 'three') + 18, w(6, 'three') + 24, w(6, 'three') + 30]} />
        <Label x={330} y={470} center={false} start={w(6, 'orders')} size={56} color={C.ink}>3 of the 6 flips are heads</Label>
        <EqSplit x={330} y={600} size={64} parts={[[T`\text{tied orders} = 20`, w(6, 'twenty')]]} />
      </Win>
      {/* L7b: 5 of them stay safe */}
      <Win from={L(7)} to={L(8)}>
        <Label x={330} y={200} center={false} start={L(7)} size={56} color={C.ink}>flip 6 · lead 0 on the ladder</Label>
        <div style={{ position: 'absolute', left: 300, top: 400, width: 72, height: 72, boxSizing: 'border-box', borderRadius: '50%', border: `5px solid ${GRN}`, background: 'rgba(12,194,129,0.2)', color: C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, w(7, 'five'), 8), transform: `scale(${pop(f, w(7, 'five'))})` }}>5</div>
        <Label x={420} y={400} center={false} start={w(7, 'five')} size={64} color={GRN}>→</Label>
        <EqSplit x={560} y={380} color={RED} size={72} parts={[[T`\dfrac{5}{20} = \dfrac{1}{4}`, w(7, 'one')]]} />
      </Win>
      <Label x={150} y={350} center={false} start={w(8, "doesn't")} size={52} color={OK}>ends ahead: also good</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; y: number; m1?: number; m2?: number }> = ({ w, sz, y, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Lia flips a fair coin 6 times. {mk(m1, 'After EVERY flip, heads must be strictly ahead')} ({mk(m2, "ties don't count")}). Probability?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1800} sz={56} y={290} m1={wd(scene, 0, 'strictly')} m2={wd(scene, 1, 'ties')} />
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
  const L2 = at(scene, 1);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const end = lineEnd(scene, 3);
  const dim = 1 - 0.88 * ease(f, L2, 14);
  const fill: Record<string, number> = { '1,1': w(0, 'heads') + 6 };
  const edges: Record<string, number> = { [ek([0, 0], [1, 1])]: w(0, 'heads') };
  const sl = w(0, 'lead');
  return (
    <>
      <Ladder fill={fill} edges={edges} green={['1,1']} slide={[sl, 28]} opacity={dim} dimBelow bandText="not ahead" />
      <Chip x={330} y={560} start={w(0, 'floor')} end={L2 + 45} color={OK} soft size={52}>new floor</Chip>
      {/* five slots under a bracket */}
      <Win from={L2}>
        <Coins x={960 - (5 * 90 + 4 * 24) / 2} y={250} d={90} gap={24} faces={['_', '_', '_', '_', '_']} starts={[w(1, 'five', 0), w(1, 'five', 0) + 4, w(1, 'five', 0) + 8, w(1, 'five', 0) + 12, w(1, 'five', 0) + 16]} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d="M 680 325 v 18 H 1240 v -18" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, w(1, 'flips'), 10)} />
        </svg>
        <Label x={960} y={350} start={w(1, 'flips')} size={56} color={VIO}>5 flips left</Label>
        <Card x={100} y={450} w={780} h={310} start={w(1, 'same')} color={VIO} dashed />
        <Label x={130} y={470} center={false} w={720} start={w(1, 'same')} size={48}>same count as the flip 5 column</Label>
        {[[5, 'five', 0], [4, 'four', 0], [1, 'one', 0]].map(([v, word], k) => (
          <div key={k} style={{ position: 'absolute', left: 190 + k * 220, top: 640, width: 96, height: 96, boxSizing: 'border-box', borderRadius: '50%', border: `5px solid ${GRN}`, background: 'rgba(12,194,129,0.2)', color: C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: ease(f, w(2, word as string, 0), 6), transform: `scale(${pop(f, w(2, word as string, 0))})` }}>
            {v}
          </div>
        ))}
        <EqSplit x={980} y={470} parts={[[T`5`, w(2, 'five')], [T`+`, w(2, 'plus', 0)], [T`4`, w(2, 'four')], [T`+`, w(2, 'plus', 1)], [T`1`, w(2, 'one')], [T`= 10`, w(2, 'ten')]]} />
        <EqSplit x={980} y={600} parts={[[T`\dfrac{10}{64}`, w(2, 'sixty-four')], [T`=`, w(2, 'simplifies')]]} />
        <Slot x={1260} y={605} w={130} h={110} start={w(2, 'simplifies')} end={at(scene, 3) + 4} />
        <EqSplit x={1270} y={600} parts={[[T`\dfrac{5}{32}`, at(scene, 3) + 4]]} lastColor={OK} />
        <Confetti x={1640} y={330} start={w(3, 'thirty-two')} seed={9} />
        <Badge x={1640} y={330} value="5/32" start={w(3, 'thirty-two')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const iconAt = wd(scene, 0, 'track');
  const pts = [0, 1, 2, 1, 2, 1, 0].map((v, i) => `${i * 70},${220 - v * 62}`).join(' ');
  return (
    <>
      <Label x={120} y={240} center={false} start={wd(scene, 0, 'track')} end={L2} size={72} weight={900}>Track one running number</Label>
      <Label x={120} y={350} center={false} start={wd(scene, 0, 'keep')} end={L2} size={60} color={GRN}>keep only paths that never drop below the floor</Label>
      <svg style={{ position: 'absolute', left: 1300, top: 480, opacity: ease(f, iconAt, 12) * (1 - ease(f, L2 - 8, 8)) }} width={460} height={300} viewBox="-20 0 460 300">
        <rect x={-20} y={226} width={460} height={50} fill="rgba(239,67,67,0.14)" rx={8} />
        <line x1={-20} y1={220} x2={440} y2={220} stroke="#333" strokeWidth={6} />
        <polyline points={pts} fill="none" stroke={GRN} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <Label x={120} y={260} center={false} start={wd(scene, 1, 'add')} end={L3 + 400} size={72} weight={900} color={GRN}>Add the last column</Label>
      <Label x={120} y={370} center={false} start={wd(scene, 1, 'divide')} end={L3 + 400} size={64}>÷ all the orders</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Picture the ladder and its floor. Happy flipping!" />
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
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the coin row H H H T T T under the mountain line of the lead. No answer, no choices.
export const Thumb: React.FC = () => {
  const d = 92, gap = 10;
  const cx = (i: number) => d / 2 + i * (d + gap);
  const lead = [1, 2, 3, 2, 1, 0];
  const FY = 270, U = 78;
  const pts: [number, number][] = [[cx(0) - 36, FY], ...lead.map((v, i): [number, number] => [cx(i), FY - v * U])];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Can Heads', <span key="u">Hold <span style={{ color: RED }}>On?</span></span>]}>
      <div style={{ position: 'relative', width: 640, height: 480 }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={640} height={340}>
          <rect x={cx(0) - 36} y={FY + 10} width={cx(5) - cx(0) + 56} height={34} rx={8} fill="rgba(239,67,67,0.16)" />
          <line x1={cx(0) - 36} y1={FY} x2={cx(5) + 20} y2={FY} stroke="#333" strokeWidth={8} strokeLinecap="round" />
          {pts.slice(1).map((p, i) => (
            <line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={p[0]} y2={p[1]} stroke={p[1] < pts[i][1] ? GRN : VIO} strokeWidth={12} strokeLinecap="round" />
          ))}
          {pts.slice(1).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={11} fill="#fff" stroke={p[1] < pts[i][1] ? GRN : VIO} strokeWidth={6} />)}
        </svg>
        <div style={{ position: 'absolute', left: 0, top: 340, display: 'flex', gap }}>
          {COIN_FACES.map((t, i) => (
            <div key={i} style={{ width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: t === 'H' ? GRN : VIO, border: '5px solid rgba(255,255,255,0.55)', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }}>{t}</div>
          ))}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
