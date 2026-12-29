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

export const SLUG = '2026-12-24-point-over-slanted-mirror';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const MET = '#8d9ab3';
const BLU = C.blue;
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- geometry helpers ----------
type Pt = [number, number];
type Gd = { ox: number; oy: number; u: number; nx: number; ny: number };
const G1: Gd = { ox: 300, oy: 790, u: 90, nx: 7, ny: 7 };
const G2: Gd = { ox: 260, oy: 790, u: 75, nx: 10, ny: 8 };
const gp = (g: Gd, x: number, y: number): Pt => [g.ox + x * g.u, g.oy - y * g.u];
const rng = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const HALO = { paintOrder: 'stroke', stroke: '#f6f7fb', strokeWidth: 10, strokeLinejoin: 'round' } as const;

const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>{children}</svg>
);

const Grid: React.FC<{ g: Gd; o?: number }> = ({ g, o = 1 }) => (
  <Svg o={o}>
    {rng(0, g.nx).map((i) => { const [x1, y1] = gp(g, i, 0), [x2, y2] = gp(g, i, g.ny); return <line key={`v${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i === 0 ? '#9aa3b5' : '#dfe3ee'} strokeWidth={i === 0 ? 5 : 2.5} />; })}
    {rng(0, g.ny).map((j) => { const [x1, y1] = gp(g, 0, j), [x2, y2] = gp(g, g.nx, j); return <line key={`h${j}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={j === 0 ? '#9aa3b5' : '#dfe3ee'} strokeWidth={j === 0 ? 5 : 2.5} />; })}
    {rng(0, g.nx).map((i) => <text key={`xl${i}`} x={gp(g, i, 0)[0]} y={g.oy + 26} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={INK} opacity={0.7}>{i}</text>)}
    {rng(1, g.ny).map((j) => <text key={`yl${j}`} x={g.ox - 18} y={gp(g, 0, j)[1]} textAnchor="end" dominantBaseline="central" fontSize={48} fontWeight={800} fill={INK} opacity={0.7}>{j}</text>)}
  </Svg>
);

/** A glassy violet mirror line with a moving shine; `flash` = frames where it lights up green. */
const Mirror: React.FC<{ a: Pt; b: Pt; flash?: number[]; o?: number }> = ({ a, b, flash = [], o = 1 }) => {
  const f = useCurrentFrame();
  const fl = Math.max(0, ...flash.map((s) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 36)))));
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={32} strokeLinecap="round" opacity={0.14} />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={0.85} />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8} strokeDasharray="36 150" strokeDashoffset={-((f * 3) % 186)} />
      {fl > 0.02 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={OK} strokeWidth={14 + 14 * fl} strokeLinecap="round" opacity={0.6 * fl} />}
    </g>
  );
};

const Arr: React.FC<{ a: Pt; b: Pt; start: number; dur?: number; color?: string; w?: number; dash?: string; o?: number; end?: number; gap?: number }> = ({
  a: a0, b: b0, start, dur = 16, color = GRN, w = 8, dash, o = 1, end = INF, gap = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const L = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
  const d: Pt = [(b0[0] - a0[0]) / L, (b0[1] - a0[1]) / L];
  const a: Pt = [a0[0] + d[0] * gap, a0[1] + d[1] * gap], b: Pt = [b0[0] - d[0] * gap, b0[1] - d[1] * gap]; // gap = stop at the edge of the dots
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const n: Pt = [-d[1], d[0]];
  const h = 26;
  return (
    <g opacity={o * (1 - ease(f, end - 7, 7))}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      {p > 0.9 && <polygon points={`${b[0]},${b[1]} ${b[0] - d[0] * h + n[0] * h * 0.5},${b[1] - d[1] * h + n[1] * h * 0.5} ${b[0] - d[0] * h - n[0] * h * 0.5},${b[1] - d[1] * h - n[1] * h * 0.5}`} fill={color} />}
    </g>
  );
};

const PD: React.FC<{ p: Pt; start: number; color: string; r?: number; o?: number; rings?: number[] }> = ({ p, start, color, r = 20, o = 1, rings = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1.15, pop(f, start));
  return (
    <g opacity={o}>
      {rings.map((rs, i) => { const t = (f - rs) / 26; return t >= 0 && t <= 1 ? <circle key={i} cx={p[0]} cy={p[1]} r={r + t * 46} fill="none" stroke={color} strokeWidth={6} opacity={1 - t} /> : null; })}
      <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={5} />
    </g>
  );
};

const RA: React.FC<{ p: Pt; u1: Pt; u2: Pt; start: number; k?: number; color?: string; end?: number }> = ({ p, u1, u2, start, k = 34, color = RED, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n1 = Math.hypot(...u1), n2 = Math.hypot(...u2);
  const a: Pt = [(u1[0] / n1) * k, (u1[1] / n1) * k], b: Pt = [(u2[0] / n2) * k, (u2[1] / n2) * k];
  return <polyline points={`${p[0] + a[0]},${p[1] + a[1]} ${p[0] + a[0] + b[0]},${p[1] + a[1] + b[1]} ${p[0] + b[0]},${p[1] + b[1]}`} fill="none" stroke={color} strokeWidth={6} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

// ---------- question card, choices ----------
const CH = ['(1, 4)', '(1, 6)', '(2, 5)', '(3, 4)', '(3, 6)'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, start = 6, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      Point {mk(m1, '(5, 2)')} is reflected across the line {mk(m2, <Tex tex="y = x + 1" size={sz} />)}. {mk(m3, 'Where does it land?')}
    </div>
  );
};
const Chips: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 12 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the off-scale sketch (no grid, not to scale) ----------
const Sketch: React.FC<{ tx: number; ty: number; start?: number; ray?: number; tag: Pt; q?: { at: Pt; start: number; size: number } }> = ({ tx, ty, start = 0, ray, tag, q }) => {
  const f = useCurrentFrame();
  const dot: Pt = [1060 + tx, 620 + ty];
  const pulse = 1 + 0.08 * Math.sin(f / 6);
  return (
    <Svg o={ease(f, start, 10)}>
      <Mirror a={[560 + tx, 640 + ty]} b={[1160 + tx, 340 + ty]} />
      {ray !== undefined && <line x1={dot[0]} y1={dot[1]} x2={968 + tx} y2={436 + ty} stroke={GRN} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" opacity={0.55 * ease(f, ray, 10)} />}
      <circle cx={dot[0]} cy={dot[1]} r={22} fill={GRN} stroke="#fff" strokeWidth={5} />
      <text x={dot[0] + 36} y={dot[1] + 6} dominantBaseline="central" fontSize={52} fontWeight={900} fill={INK} {...HALO}>(5, 2)</text>
      <text x={tag[0]} y={tag[1]} dominantBaseline="central" fontSize={48} fontWeight={700} fontStyle="italic" fill="#6b7385">not to scale</text>
      {q && f >= q.start && <text x={q.at[0]} y={q.at[1]} textAnchor="middle" dominantBaseline="central" fontSize={q.size * pulse} fontWeight={900} fill={VIO} opacity={ease(f, q.start, 8)}>?</text>}
    </Svg>
  );
};
const QL: Pt = [-380, 130]; // sketch offset when it sits under the question card

// ---------- scenes: opening ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tq = wf(scene, 0, 'where');
  const s = 1 + 0.07 * Math.sin(f / 6);
  return (
    <>
      <Sketch tx={0} ty={0} start={2} ray={wf(scene, 0, 'slanted')} tag={[800, 760]} />
      {f >= tq && (
        <div style={{ position: 'absolute', left: 1460, top: 200, width: 200, height: 200, borderRadius: '50%', background: 'rgba(123,97,255,0.14)', border: `6px solid ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s * Math.min(1, pop(f, tq))})` }}>?</div>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'one'), wf(scene, 3, 'one', 0, 0, 1), wf(scene, 3, 'two'), wf(scene, 3, 'three'), wf(scene, 3, 'three', 0, 0, 1)];
  return (
    <>
      <QCard x={60} y={140} w={1800} sz={48} m1={wf(scene, 1, 'five')} m2={wf(scene, 1, 'y equals')} m3={wf(scene, 2, 'where')} />
      <Chips x={60} y={330} size={52} pulses={pulses} />
      <Sketch tx={QL[0]} ty={QL[1]} start={wf(scene, 1, 'reflected')} tag={[120, 480]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const stair: Pt[] = [[1040, 740], [1200, 740], [1200, 580]];
  const tAcross = wf(scene, 1, 'across'), tUp = wf(scene, 1, 'up');
  return (
    <>
      <QCard x={60} y={140} w={1800} sz={48} start={0} />
      <Chips x={60} y={330} size={52} start={0} />
      <Sketch tx={QL[0]} ty={QL[1]} start={0} tag={[120, 480]} q={{ at: [470, 550], start: wf(scene, 2, 'other'), size: 100 }} />
      <EqSplit x={1000} y={470} size={64} parts={[[T`\mathrm{height}`, wf(scene, 0, 'height')], [T`= \mathrm{across} + 1`, wf(scene, 0, 'one', 0, 0, 1)]]} end={at(scene, 1) + 4} />
      <Svg>
        <Arr a={stair[0]} b={stair[1]} start={tAcross} color={GRN} w={10} />
        <Arr a={stair[1]} b={stair[2]} start={tUp} color={VIO} w={10} />
      </Svg>
      <Label x={1120} y={760} start={tAcross} size={52} color={GRN}>1 across</Label>
      <Label x={1232} y={640} start={tUp} size={52} color={VIO} center={false}>1 up</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} sz={48} start={0} />
    <Chips x={60} y={330} size={48} start={0} />
    <Sketch tx={QL[0]} ty={QL[1]} start={0} tag={[120, 480]} q={{ at: [470, 550], start: 0, size: 100 }} />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const MirrorLabel: React.FC<{ x: number; y: number; tex: string; start?: number }> = ({ x, y, tex, start = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 10) }}><Tex tex={tex} size={56} color={VIO} /></div>;
};
const P1: Pt[] = [[5, 2], [4, 3], [3, 4], [2, 5], [1, 6]].map(([x, y]) => gp(G1, x, y));
const MA = gp(G1, 0, 1), MB = gp(G1, 6, 7);

/** The generic walk-in / walk-out picture (right panel in solution 1, centre in the recap). */
const Schem: React.FC<{ c: Pt; a1: number; a2: number; ticks: number; ra: number; end?: number; mid?: number }> = ({ c, a1, a2, ticks, ra, end = INF, mid = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const d = 0.7071, L = 220;
  const S: Pt = [c[0] + L * d, c[1] + L * d], E: Pt = [c[0] - L * d, c[1] - L * d];
  const m1: Pt = [c[0] + 250 * d, c[1] - 250 * d], m2: Pt = [c[0] - 250 * d, c[1] + 250 * d];
  const tk = (p: Pt, s: number) => f >= s && <line x1={p[0] - 16} y1={p[1] + 16} x2={p[0] + 16} y2={p[1] - 16} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={ease(f, s, 8)} />;
  return (
    <Svg o={1 - ease(f, end - 7, 7)}>
      <Mirror a={m2} b={m1} />
      <circle cx={S[0]} cy={S[1]} r={16} fill="#fff" stroke={GRN} strokeWidth={7} opacity={ease(f, a1 - 6, 8)} />
      <Arr a={S} b={c} start={a1} dur={20} color={GRN} w={8} dash="3 16" />
      <Arr a={c} b={E} start={a2} dur={20} color={GRN} w={8} dash="18 12" />
      {tk([(S[0] + c[0]) / 2, (S[1] + c[1]) / 2], ticks)}
      {tk([(E[0] + c[0]) / 2, (E[1] + c[1]) / 2], ticks)}
      <RA p={c} u1={[-1, -1]} u2={[1, -1]} start={ra} k={30} />
      {f >= mid && <><circle cx={c[0]} cy={c[1]} r={26 * Math.min(1.1, pop(f, mid))} fill={OK} stroke="#fff" strokeWidth={5} /><path d={`M ${c[0] - 12} ${c[1]} l 8 9 l 17 -19`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></>}
    </Svg>
  );
};

const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, 0, 18);
  const L3 = at(scene, 2);
  const sq1 = [gp(G1, 1, 2), gp(G1, 2, 2), gp(G1, 2, 3), gp(G1, 1, 3)];
  const tAcross = wf(scene, 2, 'across'), tUp = wf(scene, 2, 'up'), tDiag = wf(scene, 2, 'diagonal'), tSq = wf(scene, 2, 'grid square');
  const tOther = wf(scene, 3, 'other diagonal');
  const ctr: Pt = [(sq1[0][0] + sq1[2][0]) / 2, (sq1[0][1] + sq1[2][1]) / 2];
  const tPt = wf(scene, 3, 'our');
  return (
    <>
      <Grid g={G1} o={g} />
      <Svg o={g}><Mirror a={MA} b={MB} /></Svg>
      <MirrorLabel x={420} y={705} tex="y = x + 1" />
      <Schem c={[1450, 470]} a1={wf(scene, 0, 'straight')} a2={wf(scene, 0, 'then')} ticks={wf(scene, 0, 'same')} ra={wf(scene, 1, 'right angle')} end={L3} />
      <Svg>
        {f >= tSq && <polygon points={sq1.map((p) => p.join(',')).join(' ')} fill="rgba(123,97,255,0.14)" opacity={ease(f, tSq, 8)} />}
        <Arr a={sq1[0]} b={sq1[1]} start={tAcross} dur={10} color={GRN} w={10} />
        <Arr a={sq1[1]} b={sq1[2]} start={tUp} dur={10} color={GRN} w={10} />
        <Arr a={sq1[0]} b={sq1[2]} start={tDiag} dur={12} color={VIO} w={14} />
        <Arr a={sq1[1]} b={sq1[3]} start={tOther} dur={12} color={OK} w={12} />
        <RA p={ctr} u1={[1, -1]} u2={[-1, -1]} start={wf(scene, 3, 'right angle')} k={22} />
        <PD p={P1[0]} start={tPt} color={GRN} r={22} rings={[wf(scene, 3, 'point')]} />
        <Arr a={P1[0]} b={P1[1]} start={wf(scene, 3, 'step')} dur={20} color={GRN} w={8} />
      </Svg>
      <EqSplit x={1450} y={330} center size={72} parts={[[W('1 across,'), tAcross - 10], [W('1 up'), tUp - 6]]} end={at(scene, 3)} />
      <EqSplit x={1060} y={200} size={72} color={GRN} parts={[[W('1 left,'), wf(scene, 3, 'one left')], [W('1 up'), wf(scene, 3, 'one up')]]} />
    </>
  );
};

const Land: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const e4 = lineEnd(scene, 4);
  const t1 = wf(scene, 0, 'takes');
  const tChoice = wf(scene, 4, 'choice b');
  return (
    <>
      <Grid g={G1} />
      <Svg><Mirror a={MA} b={MB} flash={[wf(scene, 1, 'on the mirror')]} /></Svg>
      <MirrorLabel x={420} y={705} tex="y = x + 1" />
      <Svg>
        <Arr a={P1[0]} b={P1[1]} start={t1} dur={22} gap={27} />
        <Arr a={P1[1]} b={P1[2]} start={wf(scene, 1, 'second step', 1)} dur={26} gap={27} />
        <Arr a={P1[2]} b={P1[3]} start={wf(scene, 3, 'first')} dur={24} gap={27} />
        <Arr a={P1[3]} b={P1[4]} start={L[4]} dur={12} gap={27} />
        <PD p={P1[0]} start={-30} color={GRN} r={22} />
        <PD p={P1[1]} start={t1 + 22} color={GRN} />
        <PD p={P1[2]} start={wf(scene, 1, 'three four')} color={VIO} r={24} />
        <PD p={P1[3]} start={wf(scene, 3, 'two five', 1)} color={GRN} />
        <PD p={P1[4]} start={wf(scene, 4, 'one six', 1)} color={OK} r={28} rings={[wf(scene, 4, 'one six', 1), wf(scene, 4, 'one six', 1) + 20]} />
      </Svg>
      <EqSplit x={1060} y={200} size={72} color={GRN} parts={[[W('1 left,'), -30], [W('1 up'), -30]]} end={L[2]} />
      <EqSplit x={1060} y={320} size={62} parts={[[W('(5, 2)'), wf(scene, 0, 'five two')], [W('→ (4, 3)'), wf(scene, 0, 'four three')], [W('→ (3, 4)'), wf(scene, 1, 'three four')]]} />
      <EqSplit x={1060} y={410} size={62} parts={[[W('→ (2, 5)'), wf(scene, 3, 'two five')], [W('→ (1, 6)'), wf(scene, 4, 'one six')]]} />
      <EqSplit x={1060} y={520} size={72} parts={[[T`3`, wf(scene, 0, 'three', 0, 0, 1)], [T`\ne`, wf(scene, 0, "isn't")], [T`4 + 1`, wf(scene, 0, 'one', 0, 0, 1)]]} end={L[1]} />
      <EqSplit x={1060} y={520} size={72} parts={[[T`4`, wf(scene, 1, 'four', 0, 0, 1)], [T`=`, wf(scene, 1, 'is')], [T`3 + 1`, wf(scene, 1, 'one')]]} end={L[2]} />
      <Win from={L[2]} to={L[4]}>
        <Chip x={1060} y={520} start={wf(scene, 2, 'two')} color={GRN} soft size={56}>2 steps there</Chip>
        <Chip x={1060} y={640} start={wf(scene, 2, 'two more')} color={VIO} soft size={56}>2 steps past</Chip>
      </Win>
      <Chip x={1060} y={560} start={tChoice} color={OK} size={64}>B (1, 6) ✓</Chip>
      <Confetti x={P1[4][0]} y={P1[4][1]} start={e4} seed={5} />
      <Chime start={e4} />
    </>
  );
};

// ---------- solution 2 ----------
const FadedPath: React.FC = () => (
  <>
    {[0, 1, 2, 3].map((i) => <Arr key={i} a={P1[i]} b={P1[i + 1]} start={-30} dur={1} gap={22} o={0.22} />)}
    {[1, 2, 3, 4].map((i) => <PD key={i} p={P1[i]} start={-30} color={GRN} r={18} o={0.25} />)}
  </>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const top = gp(G1, 5, 6), bot = gp(G1, 5, 2);
  const left = gp(G1, 1, 6);
  const tHalf = wf(scene, 3, 'halfway');
  const stubEnd: Pt = [top[0] - 110, top[1]];
  const tSw = wf(scene, 4, 'becomes');
  const tCard = wf(scene, 5, 'when');
  const sw = ease(f, tSw, 40);
  const th = ((270 - 90 * sw) * Math.PI) / 180;
  const R = 360;
  const tip: Pt = [top[0] + R * Math.cos(th), top[1] - R * Math.sin(th)];
  const arc = (r: number, a0: number, a1: number) => {
    const p0: Pt = [top[0] + r * Math.cos((a0 * Math.PI) / 180), top[1] - r * Math.sin((a0 * Math.PI) / 180)];
    const p1: Pt = [top[0] + r * Math.cos((a1 * Math.PI) / 180), top[1] - r * Math.sin((a1 * Math.PI) / 180)];
    return `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${a1 > a0 ? 0 : 1} ${p1[0]} ${p1[1]}`;
  };
  return (
    <>
      <Grid g={G1} />
      <Svg><Mirror a={MA} b={MB} /></Svg>
      <MirrorLabel x={420} y={705} tex="y = x + 1" />
      <Svg>
        <FadedPath />
        <PD p={bot} start={-30} color={GRN} r={22} />
        <Arr a={bot} b={top} start={wf(scene, 0, 'straight above')} dur={36} color={GRN} w={8} dash="14 12" />
        <PD p={top} start={wf(scene, 1, 'spot')} color={VIO} r={22} />
        {f >= L[2] && f < L[3] && <path d={`M 780 ${top[1] + 2} L 806 ${top[1] + 2} L 806 ${bot[1] - 2} L 780 ${bot[1] - 2}`} fill="none" stroke={GRN} strokeWidth={7} opacity={ease(f, L[2], 8) * (1 - ease(f, L[3] - 7, 7))} />}
        {f >= tHalf && (
          <g opacity={ease(f, tHalf, 10)}>
            <line x1={top[0]} y1={top[1]} x2={stubEnd[0]} y2={stubEnd[1]} stroke={MET} strokeWidth={7} strokeLinecap="round" />
            <path d={arc(75, 225, 270)} fill="none" stroke={GRN} strokeWidth={8} />
            <path d={arc(75, 180, 225)} fill="none" stroke={GRN} strokeWidth={8} />
          </g>
        )}
        {f >= tHalf && <>
          <text x={692} y={389} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={GRN} opacity={ease(f, tHalf, 10)} {...HALO}>45°</text>
          <text x={611} y={307} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={GRN} opacity={ease(f, tHalf, 10)} {...HALO}>45°</text>
        </>}
        {f >= tSw && (
          <>
            <path d={arc(R, 270, 270 - 90 * sw)} fill="none" stroke={GRN} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" opacity={0.7} />
            <line x1={top[0]} y1={top[1]} x2={tip[0]} y2={tip[1]} stroke={OK} strokeWidth={12} strokeLinecap="round" opacity={f >= tSw ? 1 : 0} />
            <circle cx={tip[0]} cy={tip[1]} r={24} fill={OK} stroke="#fff" strokeWidth={5} />
          </>
        )}
        <PD p={left} start={tSw + 42} color={OK} r={28} rings={[tSw + 42]} />
      </Svg>
      <Label x={660} y={195} start={wf(scene, 3, 'flat')} end={L[4]} size={48} color={INK}>flat</Label>
      <Label x={775} y={328} start={wf(scene, 3, 'upright')} end={L[4]} size={48} color={INK} center={false}>upright</Label>
      <Label x={820} y={430} start={wf(scene, 2, 'four')} end={L[3]} size={52} color={GRN} center={false}>4 down</Label>
      <EqSplit x={1060} y={320} size={72} parts={[[T`5`, wf(scene, 1, 'five')], [T`+ 1`, wf(scene, 1, "mirror's")], [T`= 6`, wf(scene, 1, 'six')]]} end={L[2]} />
      <EqSplit x={1060} y={430} size={62} parts={[[W('the spot'), wf(scene, 1, 'spot')], [W('(5, 6)'), wf(scene, 1, 'five six')]]} end={L[3]} />
      <EqSplit x={1060} y={320} size={72} parts={[[W('4 down'), wf(scene, 4, 'four')], [W('→'), tSw], [W('4 left'), wf(scene, 4, 'four', 0, 0, 1)]]} end={tCard} />
      <EqSplit x={1060} y={430} size={62} parts={[[W('(5, 6)'), wf(scene, 4, 'five six')], [W('→ (1, 6)'), wf(scene, 4, 'one six')]]} end={tCard} />
      <Card x={1060} y={300} w={780} h={300} start={tCard} color={GRN} />
      <Label x={1450} y={330} start={wf(scene, 5, 'mirror')} size={56} weight={800}>Mirror: 1 up per 1 across</Label>
      <Label x={1450} y={420} start={wf(scene, 5, 'one')} size={60} weight={900} color={GRN}>down → left</Label>
      <Label x={1450} y={500} start={wf(scene, 5, 'every')} size={60} weight={900} color={GRN}>up → right</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const pD = gp(G1, 3, 4), pC = gp(G1, 2, 5), pA = gp(G1, 1, 4), pH = gp(G1, 3, 3), pE = gp(G1, 3, 6);
  const p0 = P1[0], p6 = P1[4];
  const dirM: Pt = [0.7071, -0.7071], dirE: Pt = [-0.447, -0.894];
  const meet = gp(G1, 11 / 3, 14 / 3);
  const tD = wf(scene, 0, 'three four'), tC = wf(scene, 1, 'two five'), tA = wf(scene, 3, 'one four'), tH = wf(scene, 4, 'three three', 1), tE = wf(scene, 5, 'three six');
  // each line's result holds until the next line needs the space (>= 2 s on screen)
  const [E1, E2, E3, E4, E5] = [tC - 4, wf(scene, 2, 'one higher') - 4, tA - 4, wf(scene, 4, 'halfway') - 4, tE - 4];
  const tRA = wf(scene, 5, 'right angle');
  return (
    <>
      <Grid g={G1} />
      <Svg>
        <Mirror a={MA} b={MB} />
        <PD p={p0} start={-30} color={GRN} r={22} />
        <Arr a={p0} b={pD} gap={28} start={wf(scene, 0, 'where')} dur={26} color={RED} w={7} dash="12 10" end={E1} />
        <Arr a={pD} b={p6} gap={28} start={wf(scene, 0, 'halfway')} dur={22} color={GRN} w={7} dash="4 14" end={E1} />
        <circle cx={p6[0]} cy={p6[1]} r={20} fill="none" stroke={GRN} strokeWidth={6} strokeDasharray="5 8" opacity={ease(useCurrentFrame(), wf(scene, 0, 'halfway') + 18, 8) * (1 - ease(useCurrentFrame(), E1 - 7, 7))} />
        <PD p={pD} start={tD} color={RED} r={24} />
        <Arr a={gp(G1, 0, 0)} b={gp(G1, 7, 7)} start={wf(scene, 1, 'y equals x')} dur={30} color={BLU} w={6} dash="16 12" end={E3} />
        <PD p={pC} start={tC} color={RED} r={24} />
        <Arr a={gp(G1, 6, 6)} b={gp(G1, 6, 7)} start={wf(scene, 2, 'one higher')} dur={14} color={VIO} w={9} end={E3} />
        <Arr a={pC} b={p6} gap={28} start={wf(scene, 2, 'one step')} dur={20} color={GRN} w={7} dash="4 14" end={E3} />
        <PD p={pA} start={tA} color={RED} r={24} />
        <Arr a={pC} b={pA} gap={28} start={wf(scene, 3, 'swapped')} dur={20} color={RED} w={7} dash="12 10" end={E4} />
        <Arr a={p0} b={pA} gap={28} start={wf(scene, 4, 'halfway')} dur={24} color={RED} w={7} dash="12 10" end={E5} />
        <PD p={pH} start={tH} color={MET} r={22} rings={[tH]} />
        <PD p={pE} start={tE} color={RED} r={24} />
        <Arr a={p0} b={pE} gap={28} start={wf(scene, 5, 'two left')} dur={30} color={RED} w={7} dash="12 10" />
        <RA p={meet} u1={dirM} u2={dirE} start={tRA} k={44} color={RED} />
        {useCurrentFrame() >= tRA && <path d={`M ${meet[0] - 12} ${meet[1] - 47} l 24 24 m 0 -24 l -24 24`} stroke={RED} strokeWidth={8} strokeLinecap="round" fill="none" opacity={ease(useCurrentFrame(), tRA + 8, 8)} />}
      </Svg>
      <MirrorLabel x={420} y={705} tex="y = x + 1" />
      {/* line 1: D, halfway */}
      <Win from={0} to={E1}>
        <Chip x={1060} y={300} start={tD} color={RED} soft size={60}>D (3, 4)</Chip>
        <Chip x={1060} y={430} start={wf(scene, 0, 'only')} color={RED} size={60}>only halfway</Chip>
      </Win>
      {/* line 2: C swaps */}
      <Win from={L[1]} to={E2}>
        <Chip x={1060} y={300} start={tC} color={RED} soft size={60}>C (2, 5)</Chip>
        <EqSplit x={1060} y={430} size={64} parts={[[T`(5, 2)`, wf(scene, 1, 'swaps')], [T`\to`, wf(scene, 1, 'the')], [T`(2, 5)`, wf(scene, 1, 'numbers')]]} />
        <Label x={1060} y={550} center={false} start={wf(scene, 1, 'y equals x')} size={56} color={BLU}>mirror y = x</Label>
      </Win>
      {/* line 3: one higher */}
      <Win from={L[2]} to={E3}>
        <Chip x={1060} y={300} start={wf(scene, 2, 'one higher')} color={VIO} soft size={60}>mirror is 1 higher</Chip>
        <Chip x={1060} y={430} start={wf(scene, 2, 'one step')} color={GRN} soft size={60}>1 more step</Chip>
      </Win>
      {/* line 4: A */}
      <Win from={L[3]} to={E4}>
        <Chip x={1060} y={300} start={tA} color={RED} soft size={60}>A (1, 4)</Chip>
        <Chip x={1060} y={430} start={wf(scene, 3, 'took')} color={RED} soft size={60}>−1, −1</Chip>
      </Win>
      {/* line 5: test */}
      <Win from={L[4]} to={E5}>
        <Chip x={1060} y={300} start={tH} color={MET} soft size={60}>halfway (3, 3)</Chip>
        <EqSplit x={1060} y={430} size={72} parts={[[T`3 \ne 3 + 1`, wf(scene, 4, 'not')]]} />
      </Win>
      {/* line 6: E */}
      <Win from={L[5]} to={INF}>
        <Chip x={1060} y={300} start={tE} color={RED} soft size={60}>E (3, 6)</Chip>
        <EqSplit x={1060} y={430} size={64} parts={[[W('2 left,'), wf(scene, 5, 'two left')], [W('4 up'), wf(scene, 5, 'four up')]]} />
        <Chip x={1060} y={550} start={tRA} color={RED} size={60}>not a right angle</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Card x={120} y={270} w={1680} h={440} start={0} color="#cfd4e2" />
    <EqSplit x={180} y={310} size={72} parts={[[W('Reflect the point'), wf(scene, 0, 'reflect')], [T`(3, 7)`, wf(scene, 0, 'three seven')]]} />
    <EqSplit x={180} y={430} size={72} parts={[[W('across the line'), wf(scene, 0, 'across')], [T`y = x - 2`, wf(scene, 0, 'y equals x minus two')]]} />
    <Label x={180} y={570} center={false} start={wf(scene, 1, 'where')} size={64} weight={900} color={VIO}>Where does it land?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Card x={60} y={260} w={1240} h={400} start={0} color="#cfd4e2" />
    <EqSplit x={100} y={290} size={64} parts={[[W('Reflect the point'), 0], [T`(3, 7)`, 0]]} />
    <EqSplit x={100} y={400} size={64} parts={[[W('across the line'), 0], [T`y = x - 2`, 0]]} />
    <Label x={100} y={520} center={false} start={0} size={56} weight={900} color={VIO}>Where does it land?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const g = ease(useCurrentFrame(), 0, 14);
  const v = (x: number, y: number) => gp(G2, x, y);
  const [p37, p46, p55, p64, p73, p82, p91] = [v(3, 7), v(4, 6), v(5, 5), v(6, 4), v(7, 3), v(8, 2), v(9, 1)];
  const w2 = sq(scene, 2, 'four six five five six four');
  const e4 = lineEnd(scene, 4);
  const t73 = wf(scene, 3, 'seven three'), t82 = wf(scene, 3, 'eight two');
  return (
    <>
      <Grid g={G2} o={g} />
      <Svg o={g}><Mirror a={v(2, 0)} b={v(10, 8)} flash={[wf(scene, 2, 'on the mirror')]} /></Svg>
      <MirrorLabel x={570} y={195} tex="y = x - 2" />
      <Svg>
        <PD p={p37} start={wf(scene, 0, 'our point')} color={GRN} r={20} rings={[wf(scene, 0, 'our point')]} />
        <Arr a={p37} b={p46} gap={24} start={wf(scene, 1, 'one right')} dur={22} />
        <Arr a={p46} b={p55} gap={24} start={w2[1] + 6} dur={18} />
        <Arr a={p55} b={p64} gap={24} start={w2[3] + 6} dur={18} />
        <Arr a={p64} b={p73} gap={24} start={wf(scene, 3, 'take')} dur={26} />
        <Arr a={p73} b={p82} gap={24} start={t82 - 20} dur={20} />
        <Arr a={p82} b={p91} gap={24} start={L[4]} dur={12} />
        <PD p={p46} start={wf(scene, 1, 'one right') + 20} color={GRN} r={17} rings={[w2[1]]} />
        <PD p={p55} start={w2[3]} color={GRN} r={17} />
        <PD p={p64} start={w2[5]} color={VIO} r={21} />
        <PD p={p73} start={t73} color={GRN} r={17} />
        <PD p={p82} start={t82} color={GRN} r={17} />
        <PD p={p91} start={L[4] + 10} color={OK} r={26} rings={[L[4] + 10, L[4] + 30]} />
      </Svg>
      <EqSplit x={1060} y={300} size={64} parts={[[T`\mathrm{height}`, wf(scene, 0, 'height')], [T`= \mathrm{across} - 2`, wf(scene, 0, 'two')]]} end={L[1]} />
      <EqSplit x={1060} y={420} size={62} parts={[[W('1 right,'), wf(scene, 1, 'one right')], [W('1 down'), wf(scene, 1, 'one down')]]} end={wf(scene, 2, 'four', 0, 0, 2) - 4} />
      <EqSplit x={1060} y={300} size={62} parts={[[W('(3, 7)'), L[2]], [W('→ (4, 6)'), w2[0]], [W('→ (5, 5)'), w2[2]], [W('→ (6, 4)'), w2[4]]]} end={L[3]} />
      <EqSplit x={1060} y={420} size={72} parts={[[T`4`, wf(scene, 2, 'four', 0, 0, 2)], [T`=`, wf(scene, 2, 'is')], [T`6 - 2`, wf(scene, 2, 'two')]]} end={L[3]} />
      <Win from={L[3]} to={L[4]}>
        <Chip x={1060} y={300} start={wf(scene, 3, 'three')} color={GRN} soft size={56}>3 steps there</Chip>
        <Chip x={1060} y={420} start={wf(scene, 3, 'three', 0, 0, 1)} color={VIO} soft size={56}>3 steps past</Chip>
        <EqSplit x={1060} y={550} size={62} parts={[[W('(7, 3)'), t73], [W('→ (8, 2)'), t82]]} />
      </Win>
      <Chip x={1060} y={400} start={wf(scene, 4, 'nine one')} color={OK} size={90}>(9, 1) ✓</Chip>
      <Confetti x={p91[0]} y={p91[1]} start={e4} seed={11} />
      <Chime start={e4} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const c: Pt = [960, 500];
  return (
    <>
      <Schem c={c} a1={wf(scene, 0, 'walk')} a2={wf(scene, 0, 'then')} ticks={wf(scene, 0, 'same distance')} ra={wf(scene, 0, 'right angle')} mid={wf(scene, 1, 'halfway')} end={L2 + 400} />
      <Label x={1090} y={470} center={false} start={wf(scene, 0, 'right angle')} end={L2 + 400} size={52} color={RED}>right angle</Label>
      <Label x={700} y={470} start={wf(scene, 0, 'same distance')} end={L2 + 400} size={52} color={GRN}>same distance</Label>
      <Chip x={960} y={715} center start={wf(scene, 1, 'on')} end={L2 + 400} color={OK} size={56}>halfway point = on the mirror</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-walk': Walk,
  'sol1-land': Land,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale sketch, a slanted glassy mirror, the dot and a big "?". No grid, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="f" style={{ color: RED }}>Flip</span>, 'This', 'Point']}>
    <svg width={640} height={560} viewBox="0 0 640 560">
      <line x1={50} y1={430} x2={590} y2={190} stroke={VIO} strokeWidth={50} strokeLinecap="round" opacity={0.16} />
      <line x1={50} y1={430} x2={590} y2={190} stroke={VIO} strokeWidth={26} strokeLinecap="round" opacity={0.9} />
      <line x1={80} y1={417} x2={300} y2={319} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      <circle cx={450} cy={440} r={34} fill={GRN} stroke="#fff" strokeWidth={7} />
      <text x={450} y={520} textAnchor="middle" fontSize={60} fontWeight={900} fill={INK}>(5, 2)</text>
      <text x={200} y={190} textAnchor="middle" dominantBaseline="central" fontSize={230} fontWeight={900} fill={RED}>?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
