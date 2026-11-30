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

export const SLUG = '2026-11-29-eight-dot-right-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const TEAL = '#14b8a6';
const GREY = '#8d9ab3';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WCACHE: Record<string, [string, number][]> = {};
/** words.json tokens with hyphenated words split ("twenty-four" -> "twenty", "four"). */
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  if (!WCACHE[key]) {
    const out: [string, number][] = [];
    for (const [w, fr] of (WORDS as unknown as Words)[key]) {
      const parts = w.split('-').filter(Boolean);
      parts.forEach((p, k) => out.push([p, fr + k * 9]));
    }
    WCACHE[key] = out;
  }
  return WCACHE[key];
};
/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

// ---------- text helpers ----------
const W = (t: string) => <span>{t}</span>;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const CardBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={GRN} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

// ---------- geometry (px on the 1920x1080 frame; horizontal and vertical spacing are equal: the grid is ON scale) ----------
type P = [number, number];
const U = 200;
const mk = (ox: number, oy = 280, u = U) => (c: number, r: number): P => [ox + u * c, oy + u * r];
const G1 = mk(260, 280); // grid on the left half, notes on the right
const ALL: [number, number][] = [0, 1].flatMap((r) => [0, 1, 2, 3].map((c): [number, number] => [c, r]));
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: P, b: P): P => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** opacity window: in at s, out at e, then `ghost` stays. */
const vis = (f: number, s: number, e = INF, ghost = 0, gone = INF) => {
  const on = ease(f, s, 8);
  const off = ease(f, e - 8, 8);
  return on * (1 - off * (1 - ghost)) * (1 - ease(f, gone - 8, 8));
};

const Dots: React.FC<{ pts: P[]; r?: number; pops?: number }> = ({ pts, r = 14, pops }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={r * (pops === undefined ? 1 : Math.min(1.2, pop(f, pops + i * 3)))} fill="#333333" />
      ))}
    </g>
  );
};
const gridPts = (g: (c: number, r: number) => P, cols = 4): P[] => [0, 1].flatMap((r) => Array.from({ length: cols }, (_, c) => g(c, r)));

const Tri: React.FC<{ pts: P[]; color: string; s: number; e?: number; ghost?: number; gone?: number; fill?: number; w?: number; dash?: boolean }> = ({
  pts, color, s, e = INF, ghost = 0, gone = INF, fill = 0.15, w = 6, dash = false,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e, ghost, gone);
  if (o < 0.01) return null;
  return (
    <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={fill * o} stroke={color} strokeOpacity={o} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash ? '14 12' : undefined} />
  );
};

const Seg: React.FC<{ a: P; b: P; s: number; dur?: number; e?: number; color: string; w?: number; dash?: boolean }> = ({ a, b, s, dur = 14, e = INF, color, w = 6, dash = false }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, e - 8, 8);
  if (f < s || o < 0.01) return null;
  const t = ease(f, s, dur);
  const q = lerp(a, b, t);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeOpacity={o} strokeDasharray={dash ? '14 12' : undefined} />;
};

const Ring: React.FC<{ c: P; color: string; s: number; e?: number; r?: number; pulse?: boolean }> = ({ c, color, s, e = INF, r = 28, pulse = false }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o < 0.01) return null;
  const k = pulse ? 1 + 0.12 * Math.sin((f - s) / 4) : 1;
  return <circle cx={c[0]} cy={c[1]} r={r * k} fill={color} fillOpacity={0.14 * o} stroke={color} strokeOpacity={o} strokeWidth={6} />;
};

/** Square-corner mark at vertex v, between legs toward a and b. */
const RM: React.FC<{ v: P; a: P; b: P; s: number; e?: number; color?: string; size?: number }> = ({ v, a, b, s, e = INF, color = C.ink, size = 28 }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o < 0.01) return null;
  const d1 = unit(v, a), d2 = unit(v, b);
  const p1: P = [v[0] + size * d1[0], v[1] + size * d1[1]];
  const p2: P = [p1[0] + size * d2[0], p1[1] + size * d2[1]];
  const p3: P = [v[0] + size * d2[0], v[1] + size * d2[1]];
  return <polygon points={[v, p1, p2, p3].map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={0.18 * o} stroke={color} strokeOpacity={o} strokeWidth={4} />;
};

const Arc: React.FC<{ d: string; s: number; e?: number; color: string }> = ({ d, s, e = INF, color }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o < 0.01) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={o} />;
};

/** A row of n small slanted-triangle icons (64 px), popping in one by one. */
const SlantRow: React.FC<{ x: number; y: number; start: number; end?: number; n?: number }> = ({ x, y, start, end = INF, n = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n }, (_, k) => (
        <svg key={k} width={64} height={64} viewBox="0 0 160 160" style={{ opacity: ease(f, start + k * 6, 8), transform: `scale(${0.8 + 0.2 * ease(f, start + k * 6, 10)})` }}>
          <polygon points="80,30 20,130 140,130" fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={12} strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
};

const Pencil: React.FC<{ p: P; o: number }> = ({ p, o }) => (
  <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
    <polygon points="0,0 10,-26 46,-62 62,-46 26,-10" fill={AMB} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <polygon points="0,0 10,-26 26,-10" fill="#f3d9b1" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <polygon points="0,0 3,-8 8,-3" fill={C.ink} />
  </g>
);

const Bracket: React.FC<{ a: P; b: P; s: number; e?: number }> = ({ a, b, s, e = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o < 0.01) return null;
  const horizontal = a[1] === b[1];
  const t = 12;
  const d = horizontal
    ? `M ${a[0]} ${a[1] + t} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b[0]} ${b[1] + t}`
    : `M ${a[0] + t} ${a[1]} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b[0] + t} ${b[1]}`;
  return <path d={d} fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

// ---------- question card and choice row ----------
const CHOICES = ['16', '24', '26', '28', '32'];
const mm = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; n?: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({
  x = 60, y = 110, w, sz = 48, n = 4, start = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      A grid has {mm(m1, <>2 rows of {n} dots</>)}, {mm(m2, '1 unit apart')}. How many {mm(m3, 'right triangles')} have {mm(m4, 'all three corners at these dots')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 56, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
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
  const g = mk(660);
  const A = g(0, 1), B = g(2, 1), Cc = g(0, 0);
  const t1 = wf(scene, 0, 'right triangles');
  const p1 = ease(f, t1, 22), p2 = ease(f, t1 + 24, 18), p3 = ease(f, t1 + 44, 22);
  const tip = f < t1 + 24 ? lerp(A, B, p1) : f < t1 + 44 ? lerp(A, Cc, p2) : lerp(Cc, B, p3);
  const q = wf(scene, 0, 'run out');
  return (
    <>
      <Svg>
        <Tri pts={[A, B, Cc]} color={GRN} s={t1 + 66} />
        <Seg a={A} b={B} s={t1} dur={22} color={GRN} />
        <Seg a={A} b={Cc} s={t1 + 24} dur={18} color={GRN} />
        <Seg a={Cc} b={B} s={t1 + 44} dur={22} color={GRN} />
        <RM v={A} a={B} b={Cc} s={t1 + 66} />
        <Dots pts={gridPts(g)} pops={0} />
        {f >= t1 && <Pencil p={tip} o={1 - ease(f, t1 + 66, 10)} />}
      </Svg>
      <Chip x={330} y={380} start={0} color={VIO} soft size={56}>Leo</Chip>
      <div style={{ position: 'absolute', left: 1480, top: 250, fontSize: 220, fontWeight: 900, color: VIO, transform: `scale(${pop(f, q)})`, opacity: ease(f, q, 6) }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const ox = 660 - 400 * k;
  const g = mk(ox);
  const pulses = [wf(scene, 3, 'sixteen'), wf(scene, 3, 'twenty four'), wf(scene, 3, 'twenty six'), wf(scene, 3, 'twenty eight'), wf(scene, 3, 'thirty two')];
  const unitAt = wf(scene, 1, 'one unit apart');
  const L: P[] = [mk(260)(0, 0), mk(260)(1, 0)];
  return (
    <>
      <Svg>
        <Dots pts={gridPts(g)} />
        <Bracket a={[L[0][0], 215]} b={[L[1][0], 215]} s={unitAt} />
        <Bracket a={[200, 280]} b={[200, 480]} s={unitAt + 8} />
      </Svg>
      <Label x={360} y={140} start={unitAt} size={56} color={GREY}>1</Label>
      <Label x={130} y={350} start={unitAt + 8} size={56} color={GREY}>1</Label>
      <QCard x={1000} y={130} w={860} sz={52} start={14} m1={wf(scene, 1, 'two rows of four dots')} m2={unitAt} m3={wf(scene, 2, 'right triangles')} m4={wf(scene, 2, 'all three corners')} />
      <ChoiceRow x={120} y={700} size={56} pulses={pulses} start={14} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const nin = wf(scene, 0, 'ninety');
  const lineAt = wf(scene, 1, 'lie on a line');
  return (
    <>
      <Svg>
        <Dots pts={gridPts(g)} />
        <Seg a={g(0, 0)} b={g(2, 0)} s={lineAt} dur={16} color={RED} w={8} />
      </Svg>
      <Label x={560} y={170} start={wf(scene, 1, 'they don\'t make')} color={RED}>on a line: no triangle</Label>
      <QCard x={980} y={110} w={880} sz={48} />
      <ChoiceRow x={100} y={740} size={48} />
      <Label x={980} y={470} start={0} center={false} color={C.muted} weight={900}>What we know</Label>
      <svg width={80} height={80} viewBox="0 0 80 80" style={{ position: 'absolute', left: 980, top: 545, opacity: ease(f, wf(scene, 0, 'square corner'), 8) }}>
        <polygon points="6,74 6,6 74,74" fill={GRN} fillOpacity={0.15} stroke={GRN} strokeWidth={5} strokeLinejoin="round" />
        <polygon points="6,74 6,40 40,40 40,74" fill="none" stroke={C.ink} strokeWidth={4} transform="translate(0 0) scale(0.55) translate(5 33)" />
      </svg>
      <Label x={1080} y={552} start={wf(scene, 0, 'right triangle')} center={false}>Right triangle:</Label>
      <EqSplit x={980} y={640} parts={[[W('one square corner'), wf(scene, 0, 'one square corner')], [T`= 90^\circ`, nin]]} size={64} />
    </>
  );
};

// ---------- pause 1 ----------
const Pause1: SceneComponent = ({ scene }) => {
  const g = mk(260, 400);
  return (
    <>
      <QCard w={1800} sz={48} y={110} />
      <Svg>
        <Dots pts={gridPts(g)} />
      </Svg>
      <ChoiceRow x={100} y={700} size={48} />
      <Countdown scene={scene} seconds={5} x={1500} y={610} tick={TICK} />
    </>
  );
};

// ---------- solution 1: sort by square corner ----------
const NOTE_X = 1000;
const Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const hop: [number, number][] = [[1, 0], [3, 1], [0, 0], [2, 1], [1, 1], [3, 0], [2, 0], [0, 1]];
  const h0 = wf(scene, 0, 'special');
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const k = Math.min(hop.length - 1, Math.floor((f - h0) / 22));
  const [hc, hr] = hop[Math.max(0, k)];
  const hv = g(hc, hr);
  const dx = hc < 2 ? 1 : -1, dy = hr === 1 ? -1 : 1;
  const hopOn = f >= h0 && f < L3 ? 1 : 0;
  const pulse = 1 + 0.2 * Math.sin((f - h0) / 3);
  const BL = g(0, 1), BR = g(2, 1), TL = g(0, 0);
  return (
    <>
      <Svg>
        <Ring c={BL} color={TEAL} s={wf(scene, 1, 'a pair')} e={INF} />
        <Ring c={BR} color={TEAL} s={wf(scene, 1, 'a pair', 0, 8)} e={INF} />
        <Ring c={TL} color={VIO} s={wf(scene, 1, 'single dot')} e={INF} />
        <Tri pts={[BL, BR, TL]} color={GRN} s={wf(scene, 3, 'so the other')} />
        <Seg a={BL} b={BR} s={wf(scene, 3, 'lies flat')} dur={18} color={GRN} />
        <Seg a={BL} b={TL} s={wf(scene, 3, 'straight up')} dur={18} color={GRN} />
        <Dots pts={gridPts(g)} />
        {hopOn > 0 && (
          <g transform={`translate(${hv[0]} ${hv[1]}) scale(${pulse}) translate(${-hv[0]} ${-hv[1]})`}>
            <RM v={hv} a={[hv[0] + 60 * dx, hv[1]]} b={[hv[0], hv[1] + 60 * dy]} s={h0} size={46} color={VIO} />
          </g>
        )}
        <RM v={BL} a={BR} b={TL} s={L3} size={40} color={VIO} />
      </Svg>
      <Chip x={NOTE_X} y={290} start={wf(scene, 0, 'square corner')} color={GRN} soft>the square corner</Chip>
      <Chip x={NOTE_X} y={410} start={L2 + 10} color={VIO} soft>pair in one row + single dot</Chip>
      <Chip x={NOTE_X} y={530} start={L3 + 6} color={TEAL} soft>corner on a paired dot</Chip>
      <Chip x={NOTE_X} y={650} start={L4 + 40} color={GRN} soft>flat + straight up</Chip>
    </>
  );
};

// ---------- solution 1: case 1 ----------
const Case1: SceneComponent = ({ scene }) => {
  const g = G1;
  const BL = g(0, 1), TL = g(0, 0);
  const lit0 = wf(scene, 0, 'corner');
  const three = wf(scene, 1, 'three options');
  const mates = [1, 2, 3].map((c) => g(c, 1));
  const fixedAt = wf(scene, 1, 'fixed');
  const t24 = wf(scene, 2, 'twenty four');
  return (
    <>
      <Svg>
        {mates.map((m, k) => {
          const s = three + k * 32;
          return (
            <g key={k}>
              <Tri pts={[BL, m, TL]} color={GRN} s={s} e={s + 30} ghost={0.3} w={6} />
              <Ring c={m} color={TEAL} s={s} e={s + 30} />
            </g>
          );
        })}
        <Ring c={TL} color={VIO} s={fixedAt} />
        <RM v={BL} a={mates[0]} b={TL} s={three} size={40} />
        <Dots pts={gridPts(g)} />
        {ALL.map(([c, r], i) => <Ring key={i} c={g(c, r)} color={AMB} s={lit0 + i * 8} e={lit0 + i * 8 + 14} r={30} />)}
        <Ring c={BL} color={VIO} s={wf(scene, 1, 'which dot shares')} r={24} />
      </Svg>
      <Label x={560} y={190} start={fixedAt} color={VIO}>top dot: fixed</Label>
      <EqSplit x={1000} y={280} parts={[[W('corner dot:'), wf(scene, 0, 'which dot')], [T`8`, wf(scene, 0, 'any of the eight', 0, 20)]]} />
      <EqSplit x={1000} y={420} parts={[[T`8 \times 3`, three + 6], [T`= 24`, t24]]} lastColor={OK} />
      <Chip x={1000} y={560} start={t24 + 8} color={OK}>flat-and-upright: 24</Chip>
      <Label x={1000} y={680} start={wf(scene, 2, 'no triangle')} end={INF} center={false} w={860} size={48} color={C.ink}>no triangle has 2 square corners, so no repeats</Label>
    </>
  );
};

// ---------- solution 1: case 2 (single dot as the corner) ----------
const Case2: SceneComponent = ({ scene }) => {
  const g = G1;
  const P0 = g(1, 0);
  const b0 = g(0, 1), b1 = g(1, 1), b2 = g(2, 1), b3 = g(3, 1);
  const s1 = at(scene, 0), s2 = at(scene, 1), s3 = at(scene, 2), s4 = at(scene, 3), s5 = at(scene, 4), s6 = at(scene, 5), s7 = at(scene, 6), s8 = at(scene, 7), s9 = at(scene, 8);
  const drops = wf(scene, 1, 'drops');
  const rightT = wf(scene, 3, 'right');
  const leftT = wf(scene, 3, 'left');
  const [t_top, t_bot, t_four] = sq(scene, 8, 'two two four', 'that');
  const eq45 = wf(scene, 5, 'forty five plus');
  const sqc = wf(scene, 5, 'square corner');
  const arcL = `M ${P0[0]} ${P0[1] + 90} A 90 90 0 0 1 ${P0[0] - 63.6} ${P0[1] + 63.6}`;
  const arcR = `M ${P0[0]} ${P0[1] + 90} A 90 90 0 0 0 ${P0[0] + 63.6} ${P0[1] + 63.6}`;
  const wide = wf(scene, 6, 'two steps');
  return (
    <>
      <Svg>
        {/* L2: already counted */}
        <Tri pts={[P0, b1, b3]} color={GRN} s={drops + 26} e={s3} fill={0.12} />
        <Seg a={P0} b={b1} s={drops} dur={14} e={s3} color={GRN} />
        <RM v={b1} a={P0} b={b3} s={drops + 26} e={s3} size={30} />
        {/* L3: too narrow */}
        <Seg a={P0} b={b2} s={wf(scene, 2, 'both sides')} e={s4} color={RED} />
        <Seg a={P0} b={b3} s={wf(scene, 2, 'both sides', 0, 10)} e={s4} color={RED} />
        <Tri pts={[P0, b2, b3]} color={RED} s={wf(scene, 2, 'the same way')} e={s4} fill={0.2} w={4} />
        {/* L4..L6: the good triangle */}
        <Tri pts={[P0, b0, b2]} color={VIO} s={sqc} e={s7} />
        <Seg a={P0} b={b0} s={leftT} dur={14} e={s7} color={VIO} />
        <Seg a={P0} b={b2} s={rightT} dur={14} e={s7} color={VIO} />
        {/* L5: 45 degrees */}
        <Tri pts={[g(0, 0), g(1, 0), g(1, 1), g(0, 1)]} color={AMB} s={wf(scene, 4, 'one step over')} e={s7} fill={0.12} w={3} />
        <Seg a={P0} b={b1} s={wf(scene, 4, 'one row down')} dur={10} e={s7} color={AMB} w={5} dash />
        <Seg a={P0} b={b0} s={wf(scene, 4, 'diagonal')} dur={12} e={s7} color={AMB} w={9} />
        <Arc d={arcL} s={wf(scene, 4, 'forty five')} e={s7} color={AMB} />
        {/* L6 */}
        <Seg a={P0} b={b2} s={wf(scene, 5, 'one step right')} dur={12} e={s7} color={AMB} w={9} />
        <Arc d={arcR} s={wf(scene, 5, 'one step right', 0, 6)} e={s7} color={AMB} />
        <RM v={P0} a={b0} b={b2} s={sqc} e={s7} size={34} color={VIO} />
        {/* L7: too wide */}
        <Tri pts={[P0, b0, b3]} color={RED} s={wide} e={s8} fill={0.14} />
        <Seg a={P0} b={b3} s={wide} dur={16} e={s8} color={RED} />
        <Bracket a={[b1[0], 640]} b={[b3[0], 640]} s={wide} e={s8} />
        {/* L8 back to the good one */}
        <Tri pts={[P0, b0, b2]} color={VIO} s={s8} e={s9} />
        <RM v={P0} a={b0} b={b2} s={s8} e={s9} size={34} color={VIO} />
        {/* L9 */}
        <Tri pts={[g(1, 0), b0, b2]} color={VIO} s={t_top} e={t_top + 14} ghost={0.1} />
        <Tri pts={[g(2, 0), b1, b3]} color={VIO} s={t_top + 14} e={t_bot} ghost={0.1} />
        <Tri pts={[g(1, 1), g(0, 0), g(2, 0)]} color={VIO} s={t_bot} e={t_bot + 14} ghost={0.1} />
        <Tri pts={[g(2, 1), g(1, 0), g(3, 0)]} color={VIO} s={t_bot + 14} />
        {[[0, 0], [3, 0], [0, 1], [3, 1]].map(([c, r], i) => {
          const v = g(c, r);
          const d = c === 0 ? -1 : 1;
          return <Seg key={i} a={[v[0] + d * 44, v[1]]} b={[v[0] + d * 84, v[1]]} s={wf(scene, 8, 'only')} dur={8} color={GREY} w={7} />;
        })}
        <Ring c={P0} color={VIO} s={s1} e={s2} pulse />
        <Dots pts={gridPts(g)} />
      </Svg>
      <Label x={540} y={170} start={0} end={s2} size={96} color={VIO} weight={900}>?</Label>
      <Chip x={NOTE_X} y={290} start={wf(scene, 0, 'single dot')} end={s3} color={VIO} soft>single dot as the corner?</Chip>
      <Chip x={560} y={545} center start={wf(scene, 1, 'we counted')} end={s3} color={GRN} soft>already counted</Chip>
      <Chip x={560} y={545} center start={wf(scene, 2, 'too narrow')} end={s4} color={RED}>too narrow</Chip>
      <Label x={345} y={300} start={wf(scene, 4, 'forty five')} end={s7} color={AMB} weight={900}>45°</Label>
      <Label x={580} y={300} start={wf(scene, 5, 'one step right', 0, 6)} end={s7} color={AMB} weight={900}>45°</Label>
      <EqSplit x={NOTE_X} y={380} end={s7} parts={[[T`45^\circ + 45^\circ`, eq45], [T`= 90^\circ`, wf(scene, 5, 'ninety')]]} />
      <Label x={660} y={660} start={wide} end={s8} color={GREY} weight={900}>2</Label>
      <Chip x={560} y={545} center start={wf(scene, 6, 'ninety')} end={s8} color={RED}>{'> 90°, too wide'}</Chip>
      <Chip x={NOTE_X} y={290} start={wf(scene, 7, 'one step left')} end={s9} color={VIO} soft>one step left + one step right</Chip>
      <Label x={560} y={545} start={wf(scene, 8, 'only')} color={GREY} size={48}>end dots: no neighbor</Label>
      <SlantRow x={NOTE_X + 20} y={520} start={t_four} />
      <EqSplit x={NOTE_X} y={380} size={80} parts={[[T`2`, t_top], [T`+ 2`, t_bot], [T`= 4`, t_four]]} lastColor={VIO} />
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t24 = wf(scene, 0, 'twenty four');
  const t4 = wf(scene, 0, 'plus four', 1);
  const t28 = wf(scene, 1, 'twenty eight');
  const end = lineEnd(scene, 1);
  const big: React.CSSProperties = { fontSize: 110, fontWeight: 900, borderRadius: 28, padding: '4px 36px', color: '#fff', whiteSpace: 'nowrap' };
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 300, transform: 'translateX(-50%)', display: 'flex', gap: 28, alignItems: 'center' }}>
        <div style={{ ...big, background: OK, opacity: ease(f, t24, 8), transform: `scale(${pop(f, t24)})` }}>24</div>
        <div style={{ fontSize: 110, fontWeight: 900, opacity: ease(f, t4 - 6, 8) }}>+</div>
        <div style={{ ...big, background: VIO, opacity: ease(f, t4, 8), transform: `scale(${pop(f, t4)})` }}>4</div>
        <div style={{ fontSize: 110, fontWeight: 900, opacity: ease(f, t28, 8) }}>=</div>
        <div style={{ ...big, background: OK, opacity: ease(f, t28, 8), transform: `scale(${Math.min(1.15, pop(f, t28))})` }}>28</div>
      </div>
      <ChoiceRow x={120} y={620} size={64} greenAt={t28} />
      <Confetti x={960} y={420} start={t28} seed={28} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: rectangles ----------
const RECT = (g: (c: number, r: number) => P, c1: number, c2: number): P[] => [g(c1, 0), g(c2, 0), g(c2, 1), g(c1, 1)];
const RectCount: React.FC<{ start: number; step: number; n: number; x: number; y: number; end: number }> = ({ start, step, n, x, y, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.min(n, Math.floor((f - start) / step) + 1);
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 900, color: TEAL, whiteSpace: 'nowrap' }}>rectangle {k}</div>;
};
const Sol2: SceneComponent = ({ scene }) => {
  const g = G1;
  const L5 = at(scene, 4);
  const t0 = wf(scene, 1, 'rectangle');
  const [tThree, tTwo, tOne, tSix] = sq(scene, 2, 'three two one six', 'columns');
  const groups: [number, number][][] = [[[0, 1], [0, 2], [0, 3]], [[1, 2], [1, 3]], [[2, 3]]];
  const rb = wf(scene, 2, 'columns');
  const nR = groups.flat().length;
  const rect02 = RECT(g, 0, 2);
  const slanted: P[][] = [
    [g(1, 0), g(0, 1), g(2, 1)], [g(2, 0), g(1, 1), g(3, 1)], [g(1, 1), g(0, 0), g(2, 0)], [g(2, 1), g(1, 0), g(3, 0)],
  ];
  const sl0 = wf(scene, 4, 'four slanted');
  return (
    <>
      <Svg>
        <Tri pts={rect02} color={TEAL} s={wf(scene, 0, 'rectangles')} e={at(scene, 2)} fill={0.1} w={7} />
        {[0, 1, 2, 3].map((k) => {
          const cs: P[] = rect02;
          const tri = cs.filter((_, j) => j !== k);
          const s = t0 + 8 + k * 30;
          return (
            <g key={k}>
              <Tri pts={tri} color={GRN} s={s} e={s + 30} fill={0.18} />
              <Ring c={cs[k]} color={RED} s={s} e={s + 30} r={24} />
            </g>
          );
        })}
        {groups.flat().map(([a, b], k) => {
          const s = rb + k * 22;
          return <Tri key={k} pts={RECT(g, a, b)} color={TEAL} s={s} e={s + 20} ghost={0.12} gone={L5} fill={0.06} w={5} />;
        })}
        {slanted.map((p, k) => <Tri key={k} pts={p} color={VIO} s={sl0 + k * 14} fill={0.05} w={4} />)}
        <Dots pts={gridPts(g)} />
      </Svg>
      <Label x={560} y={560} start={wf(scene, 2, 'four columns')} end={at(scene, 3)} color={TEAL}>pick 2 of 4 columns</Label>
      <RectCount start={rb} step={22} n={nR} x={NOTE_X} y={372} end={at(scene, 3)} />
      <EqSplit x={NOTE_X} y={280} parts={[[T`3`, tThree], [T`+ 2`, tTwo], [T`+ 1`, tOne], [T`= 6`, tSix], [W('rectangles'), tSix]]} lastColor={OK} />
      <EqSplit x={NOTE_X} y={400} parts={[[T`6 \times 4`, wf(scene, 3, 'six times four')], [T`= 24`, wf(scene, 3, 'twenty four')]]} lastColor={OK} />
      <SlantRow x={NOTE_X + 20} y={705} start={wf(scene, 4, 'slanted')} />
      <Tick x={NOTE_X} y={500} start={wf(scene, 3, 'same as before')}>same as before</Tick>
      <EqSplit x={NOTE_X} y={610} parts={[[T`24 + ${vc(4)}`, wf(scene, 4, 'add them')], [T`= 28`, wf(scene, 4, 'twenty eight')]]} lastColor={OK} />
      <Chip x={100} y={660} start={wf(scene, 5, 'bigger grids')} color={TEAL}>Bigger grids: count rectangles fast</Chip>
    </>
  );
};

// ---------- traps ----------
const TRAP_CHIPS: [string, string][] = [['B', '24'], ['C', '26'], ['E', '32'], ['A', '16']];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk(300, 400);
  const starts = [at(scene, 0), at(scene, 2), at(scene, 4), at(scene, 6)];
  const ends = [at(scene, 2), at(scene, 4), at(scene, 6), INF];
  const cur = f >= starts[3] ? 3 : f >= starts[2] ? 2 : f >= starts[1] ? 1 : 0;
  const TOPS = (c: number): P => g(c, 0);
  const slantTop: P[][] = [[g(1, 0), g(0, 1), g(2, 1)], [g(2, 0), g(1, 1), g(3, 1)]];
  const slantBot: P[][] = [[g(1, 1), g(0, 0), g(2, 0)], [g(2, 1), g(1, 0), g(3, 0)]];
  const tNo = wf(scene, 1, 'miss');
  const tC0 = wf(scene, 2, 'slanted');
  const tC = wf(scene, 3, 'twenty four plus two');
  const tFlip = wf(scene, 3, 'flip');
  const tE = wf(scene, 4, 'twenty four plus eight');
  const tEnd = wf(scene, 5, 'end dot');
  const t12 = wf(scene, 7, 'twelve');
  const tLong = wf(scene, 7, 'long');
  const sqPairs = [0, 1, 2];
  const flat1: P[] = [g(0, 1), g(1, 1), g(0, 0)];
  const flat2: P[] = [g(3, 1), g(2, 1), g(3, 0)];
  const RX = 1160;
  return (
    <>
      {TRAP_CHIPS.map(([l, v], i) => (
        <div key={l} style={{ position: 'absolute', left: 430 + i * 270, top: 120, background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: (cur === i ? 1 : 0.3) * ease(f, 0, 10) }}>{l} {v}</div>
      ))}
      {[0, 1, 2, 3].map((i) => <CardBox key={i} x={60} y={215} w={1800} h={620} start={starts[i]} end={ends[i]} />)}
      <Svg>
        {/* B: flat triangles only */}
        <Tri pts={flat1} color={GRN} s={wf(scene, 0, 'flat and upright')} e={ends[0]} />
        <Tri pts={flat2} color={GRN} s={wf(scene, 0, 'flat and upright', 0, 14)} e={ends[0]} />
        {slantTop.map((p, k) => <Tri key={k} pts={p} color={VIO} s={tNo + k * 10} e={ends[0]} fill={0.05} w={4} />)}
        {slantBot.map((p, k) => <Tri key={k} pts={p} color={VIO} s={tNo + 20 + k * 10} e={ends[0]} fill={0.05} w={4} />)}
        {/* C: top pair, then flipped pair */}
        {slantTop.map((p, k) => <Tri key={k} pts={p} color={VIO} s={tC0 + k * 12} e={ends[1]} fill={0.1} w={5} />)}
        {slantBot.map((p, k) => <Tri key={k} pts={p} color={VIO} s={tFlip + k * 12} e={ends[1]} fill={0.1} w={5} />)}
        {/* E: a slanted triangle at every dot */}
        {[...slantTop, ...slantBot].map((p, k) => <Tri key={k} pts={p} color={VIO} s={tE + k * 8} e={ends[2]} fill={0.05} w={4} />)}
        {[[0, 0], [3, 0], [0, 1], [3, 1]].map(([c, r], k) => (
          <Ring key={k} c={g(c, r)} color={AMB} s={tE + 4 * 8 + k * 6} e={ends[2]} r={26} />
        ))}
        {[
          [g(0, 0), [g(0, 0)[0] - 200, g(0, 1)[1]], g(1, 1)],
          [g(3, 0), [g(3, 0)[0] + 200, g(3, 1)[1]], g(2, 1)],
          [g(0, 1), [g(0, 1)[0] - 200, g(0, 0)[1]], g(1, 0)],
          [g(3, 1), [g(3, 1)[0] + 200, g(3, 0)[1]], g(2, 0)],
        ].map((p, k) => <Tri key={`w${k}`} pts={p as P[]} color={RED} s={tE + 40 + k * 6} e={ends[2]} fill={0.04} w={4} dash />)}
        <Seg a={TOPS(0)} b={[TOPS(0)[0] - 200, TOPS(0)[1] + 200]} s={tEnd + 10} dur={14} e={ends[2]} color={RED} dash w={7} />
        {/* A: slanted four + tiny + squares + long thin */}
        {[...slantTop, ...slantBot].map((p, k) => <Tri key={k} pts={p} color={VIO} s={wf(scene, 6, 'slanted four') + k * 8} e={t12} fill={0.07} w={5} />)}
        {sqPairs.map((c) => {
          const corners: P[] = [g(c, 0), g(c + 1, 0), g(c + 1, 1), g(c, 1)];
          return corners.map((_, d) => {
            const s = t12 - 50 + c * 36 + d * 8;
            return <Tri key={`${c}-${d}`} pts={corners.filter((_, j) => j !== d)} color={GRN} s={s} e={s + 12} ghost={0.16} gone={wf(scene, 7, 'plus four')} w={4} />;
          });
        })}
        {[...slantTop, ...slantBot].map((p, k) => <Tri key={k} pts={p} color={VIO} s={wf(scene, 7, 'plus four') + k * 6} e={tLong} ghost={0.35} fill={0.06} w={5} />)}
        <Tri pts={[g(0, 1), g(3, 1), g(0, 0)]} color={GRN} s={tLong} fill={0.14} w={8} />
        <Dots pts={gridPts(g)} />
        <Ring c={g(0, 0)} color={RED} s={tEnd} e={ends[2]} />
      </Svg>
      {/* texts */}
      <EqSplit x={RX} y={300} end={ends[0]} parts={[[T`24`, wf(scene, 0, 'twenty four')], [W('flat-and-upright only'), wf(scene, 0, 'if you stopped')]]} />
      <Chip x={RX} y={420} start={tNo - 2} end={ends[0]} color={VIO} soft>4 slanted: missed</Chip>
      <SlantRow x={RX + 20} y={620} start={tNo + 36} end={ends[0]} />
      <Label x={RX} y={540} start={wf(scene, 1, 'no side')} end={ends[0]} center={false} w={680} color={RED}>no side along the grid</Label>
      <EqSplit x={RX} y={300} end={ends[1]} parts={[[T`26`, wf(scene, 2, 'twenty six')], [T`= 24 + 2`, tC + 4]]} lastColor={RED} />
      <Chip x={RX} y={420} start={tFlip} end={ends[1]} color={VIO} soft>+2 more</Chip>
      <EqSplit x={RX} y={300} end={ends[2]} parts={[[T`24 + 8`, tE + 6], [T`= 32`, wf(scene, 4, 'thirty two')]]} lastColor={RED} />
      <SlantRow x={RX + 20} y={560} start={tE + 36} end={ends[2]} />
      <Label x={RX} y={420} start={tEnd + 12} end={ends[2]} center={false} w={680} color={RED}>no outer neighbor</Label>
      <Strike x={RX - 10} y={346} w={560} start={wf(scene, 5, 'so it')} end={ends[2]} />
      <Chip x={RX} y={300} start={wf(scene, 6, 'tiny')} end={ends[3]} color={GRN} soft>
        <svg width={44} height={44} viewBox="0 0 44 44"><polygon points="4,40 40,40 4,8" fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={5} strokeLinejoin="round" /></svg>
        tiny triangle
      </Chip>
      <EqSplit x={RX} y={420} end={ends[3]} parts={[[T`3 \times 4`, wf(scene, 7, 'four tiny')], [T`= 12`, t12]]} />
      <EqSplit x={RX} y={540} end={ends[3]} parts={[[T`12 + ${vc(4)}`, wf(scene, 7, 'plus four')], [T`= 16`, wf(scene, 7, 'sixteen')]]} lastColor={RED} />
      <Chip x={RX} y={660} start={tLong + 14} end={ends[3]} color={GRN}>counts too!</Chip>
      <Strike x={RX + 270} y={580} w={190} start={tLong + 20} end={ends[3]} />
    </>
  );
};

// ---------- variant ----------
const V7 = mk(180, 480, 180);
const variantPts = (g: (c: number, r: number) => P) => gridPts(g, 7);
const Variant: SceneComponent = ({ scene }) => {
  const g = V7;
  const t7 = wf(scene, 0, 'seven');
  const tu = wf(scene, 0, 'one unit');
  return (
    <>
      <QCard w={1320} sz={48} n={7} y={110} start={wf(scene, 0, 'two rows')} />
      <Svg>
        <Dots pts={variantPts(g)} pops={0} />
        <Bracket a={[g(0, 0)[0], 430]} b={[g(1, 0)[0], 430]} s={tu} />
        <Bracket a={[120, 480]} b={[120, 660]} s={tu + 8} />
      </Svg>
      <Chip x={g(3, 0)[0]} y={350} center start={t7} color={VIO} soft>7 per row</Chip>
      <Label x={g(0, 0)[0] + 90} y={350} start={tu} size={48} color={GREY}>1</Label>
      <Label x={70} y={540} start={tu + 8} size={48} color={GREY}>1</Label>
      <Label x={960} y={740} start={wf(scene, 0, 'how many')} color={VIO} size={64} weight={900}>How many right triangles?</Label>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const g = V7;
  return (
    <>
      <QCard w={1320} sz={48} n={7} y={110} />
      <Svg>
        <Dots pts={variantPts(g)} />
      </Svg>
      <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const V7b = mk(180, 280, 180);
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = V7b;
  const RXV = 1340;
  const end = lineEnd(scene, 4);
  const s2 = at(scene, 1), s3 = at(scene, 2);
  const t14 = wf(scene, 0, 'fourteen');
  const t2nd = wf(scene, 1, 'second');
  const tr = [0, 1, 2, 3, 4].map((k) => t2nd + 12 + k * 18);
  return (
    <>
      <Svg>
        {/* L1: one example straight-sided triangle */}
        <Tri pts={[g(0, 1), g(3, 1), g(0, 0)]} color={GRN} s={wf(scene, 0, 'six others')} e={s2} fill={0.14} />
        <RM v={g(0, 1)} a={g(3, 1)} b={g(0, 0)} s={wf(scene, 0, 'six others')} e={s2} size={28} />
        {/* L2: one slanted triangle, then rings along the 2nd-6th dots */}
        <Tri pts={[g(1, 0), g(0, 1), g(2, 1)]} color={VIO} s={wf(scene, 1, 'slanted')} e={s3} fill={0.14} />
        <RM v={g(1, 0)} a={g(0, 1)} b={g(2, 1)} s={wf(scene, 1, 'slanted')} e={s3} size={28} color={VIO} />
        {[1, 2, 3, 4, 5].map((c, k) => <Ring key={c} c={g(c, 0)} color={VIO} s={tr[k]} />)}
        {[1, 2, 3, 4, 5].map((c, k) => <Ring key={`b${c}`} c={g(c, 1)} color={VIO} s={wf(scene, 2, 'two rows') + k * 6} />)}
        <Dots pts={variantPts(g)} />
      </Svg>
      <Label x={100} y={560} start={t14} center={false} w={1200}>14 dots, each with 6 others in its row</Label>
      <Label x={100} y={680} start={t2nd} center={false} color={VIO}>2nd to 6th dot</Label>
      <Label x={432} y={680} start={wf(scene, 2, 'five per')} center={false} color={VIO}>: 5 per row</Label>
      <EqSplit x={RXV} y={230} size={64} parts={[[T`14 \times 6`, t14 + 4], [T`= 84`, wf(scene, 0, 'eighty four')]]} lastColor={OK} />
      <EqSplit x={RXV} y={350} size={64} parts={[[T`5 \times 2`, wf(scene, 2, 'five per')], [T`= 10`, wf(scene, 2, 'ten')]]} lastColor={VIO} />
      <EqSplit x={RXV} y={470} size={64} parts={[[T`84 + ${vc(10)}`, wf(scene, 3, 'eighty four')]]} />
      <Badge x={1560} y={735} value="94" start={wf(scene, 4, 'ninety four')} />
      <Confetti x={1560} y={735} start={end} seed={94} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const RecapIcon: React.FC<{ kind: 'corner' | 'flat' | 'slant'; x: number; y: number; start: number; end?: number }> = ({ kind, x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <svg width={160} height={160} viewBox="0 0 160 160" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.8 + 0.2 * ease(f, start, 12)})` }}>
      {kind === 'corner' && (
        <>
          <polygon points="20,140 20,20 140,140" fill={GRN} fillOpacity={0.15} stroke={GRN} strokeWidth={7} strokeLinejoin="round" />
          <polygon points="20,140 20,96 64,96 64,140" fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={6} />
        </>
      )}
      {kind === 'flat' && <polygon points="20,140 140,140 20,30" fill={GRN} fillOpacity={0.15} stroke={GRN} strokeWidth={7} strokeLinejoin="round" />}
      {kind === 'slant' && <polygon points="80,30 20,130 140,130" fill={VIO} fillOpacity={0.15} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />}
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <RecapIcon kind="corner" x={180} y={250} start={0} end={L2} />
      <Label x={420} y={240} start={wf(scene, 0, 'pick')} end={L2} center={false} w={1300} size={64} weight={900}>Pick the square corner first,</Label>
      <Label x={420} y={340} start={wf(scene, 0, 'then count')} end={L2} center={false} w={1300} size={64} weight={900} color={GRN}>then count the sides that can leave it</Label>
      <RecapIcon kind="flat" x={300} y={240} start={wf(scene, 1, 'flat and upright')} />
      <Label x={500} y={270} start={wf(scene, 1, 'flat and upright')} end={L3} center={false} size={60} weight={900} color={GRN}>flat + upright: fast</Label>
      <RecapIcon kind="slant" x={300} y={440} start={wf(scene, 1, 'the slanted')} />
      <Label x={500} y={470} start={wf(scene, 1, 'the slanted')} end={L3} center={false} size={60} weight={900} color={VIO}>slanted: separate look</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Test every corner!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-sort': Sort,
  'sol1-case1': Case1,
  'sol1-case2': Case2,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 2x4 dot grid ON scale with one flat-and-upright triangle. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = mk(105, 130, 150);
  const A = g(0, 1), B = g(2, 1), Cc = g(0, 0);
  const m = 34;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Find Them', <span key="u" style={{ color: RED }}>All?</span>]}>
      <svg width={660} height={420} viewBox="0 0 660 420">
        <polygon points={[A, B, Cc].map((p) => p.join(',')).join(' ')} fill={GRN} fillOpacity={0.18} stroke={GRN} strokeWidth={10} strokeLinejoin="round" />
        <polygon points={`${A[0]},${A[1]} ${A[0] + m},${A[1]} ${A[0] + m},${A[1] - m} ${A[0]},${A[1] - m}`} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={6} />
        {gridPts(g).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={20} fill="#333333" />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
