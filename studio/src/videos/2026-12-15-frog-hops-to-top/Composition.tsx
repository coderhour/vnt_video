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

export const SLUG = '2026-12-15-frog-hops-to-top';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const LILY = 'rgba(12, 194, 129, 0.15)';
type Pt = [number, number];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the aligned words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const X = vc('x');
const Y = vc('y');
const Z = vc('z');

// ---------- solids (cube and prism): shared drawing ----------
type Spec = {
  V: Record<string, Pt>;
  bottom: string[];
  top: string[];
  edges: [string, string][];
  hidden: string[];
  off: Record<string, Pt>;
};
const CUBE: Spec = {
  V: { A: [520, 760], B: [880, 760], C: [1040, 640], D: [680, 640], E: [520, 400], F: [880, 400], G: [1040, 280], H: [680, 280] },
  bottom: ['A', 'B', 'C', 'D'],
  top: ['E', 'F', 'G', 'H'],
  edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['E', 'F'], ['F', 'G'], ['G', 'H'], ['H', 'E'], ['A', 'E'], ['B', 'F'], ['C', 'G'], ['D', 'H']],
  hidden: ['CD', 'AD', 'DH'],
  off: { A: [-54, 38], B: [54, 40], C: [64, 0], D: [-52, -38], E: [-64, -8], F: [52, 42], G: [58, -40], H: [-46, -48] },
};
const PRISM: Spec = {
  V: { A: [560, 760], B: [960, 780], C: [820, 640], D: [560, 400], E: [960, 420], F: [820, 280] },
  bottom: ['A', 'B', 'C'],
  top: ['D', 'E', 'F'],
  edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['D', 'E'], ['E', 'F'], ['F', 'D'], ['A', 'D'], ['B', 'E'], ['C', 'F']],
  hidden: ['AC', 'BC', 'CF'],
  off: { A: [-54, 38], B: [54, 40], C: [60, -30], D: [-60, -14], E: [60, -14], F: [0, -62] },
};
const mkP = (spec: Spec, ax: number, ay: number, s: number) => (v: string): Pt => [ax + (spec.V[v][0] - spec.V.A[0]) * s, ay + (spec.V[v][1] - spec.V.A[1]) * s];
type PF = (v: string) => Pt;
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pts = (P: PF, vs: string[]) => vs.map((v) => P(v).join(',')).join(' ');

const SvgLayer: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080}>{children}</svg>
);

const Solid: React.FC<{
  spec: Spec; P: PF; botGlow?: number; botEnd?: number; topGlow?: number; topEnd?: number; opacity?: number; labelAt?: Record<string, number>;
  drawFrom?: number; dimAt?: number; keep?: string[]; labelsOff?: boolean; sp?: number;
}> = ({ spec, P, botGlow = INF, botEnd = INF, topGlow = INF, topEnd = INF, opacity = 1, labelAt = {}, drawFrom, dimAt = INF, keep = [], labelsOff = false, sp = 1 }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.72 * ease(f, dimAt, 10);
  const key = (a: string, b: string) => [a, b].sort().join('');
  const lf = Math.max(sp, 0.75);
  return (
    <SvgLayer opacity={opacity}>
      <g opacity={dim}>
        <polygon points={pts(P, spec.bottom)} fill="#eceff5" opacity={0.85} />
        <polygon points={pts(P, spec.top)} fill={LILY} />
        {f >= botGlow && <polygon points={pts(P, spec.bottom)} fill="rgba(141,154,179,0.28)" stroke={MET} strokeWidth={10} strokeLinejoin="round" opacity={ease(f, botGlow, 10) * (1 - ease(f, botEnd, 10))} />}
        {f >= topGlow && <polygon points={pts(P, spec.top)} fill="rgba(12,194,129,0.28)" stroke={GRN} strokeWidth={10} strokeLinejoin="round" opacity={ease(f, topGlow, 10) * (1 - ease(f, topEnd, 10))} />}
        {spec.edges.map(([a, b], i) => {
          const hid = spec.hidden.includes(key(a, b));
          const p = drawFrom === undefined ? 1 : ease(f, drawFrom + i * 5, 14);
          const A_ = P(a);
          const B_ = lerp(A_, P(b), p);
          return <line key={i} x1={A_[0]} y1={A_[1]} x2={B_[0]} y2={B_[1]} stroke={hid ? '#9aa1b4' : C.ink} strokeWidth={5} strokeLinecap="round" strokeDasharray={hid ? '12 11' : undefined} />;
        })}
      </g>
      {!labelsOff && Object.keys(spec.V).map((v) => {
        const at0 = labelAt[v] ?? 0;
        if (f < at0) return null;
        const [x, y] = P(v);
        const o = spec.off[v];
        const k = keep.includes(v) ? 1 : dim;
        return (
          <g key={v} opacity={k} transform={`translate(${x + o[0] * lf},${y + o[1] * lf}) scale(${Math.min(1, pop(f, at0))})`}>
            <circle r={29} fill="#fff" stroke="#cfd4e2" strokeWidth={3} />
            <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={48} fontWeight={900} fill={C.ink}>{v}</text>
          </g>
        );
      })}
    </SvgLayer>
  );
};

const FrogDraw: React.FC<{ x: number; y: number; sc?: number; op?: number }> = ({ x, y, sc = 1, op = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${sc})`} opacity={op}>
    <circle r={27} fill={GRN} stroke="#fff" strokeWidth={5} />
    <circle cx={-11} cy={-13} r={9} fill="#fff" />
    <circle cx={11} cy={-13} r={9} fill="#fff" />
    <circle cx={-11} cy={-12} r={4} fill={C.ink} />
    <circle cx={11} cy={-12} r={4} fill={C.ink} />
    <path d="M -10 8 Q 0 17 10 8" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);
type Leg = { to: string; start: number; dur?: number };
const FrogPath: React.FC<{ P: PF; from: string; legs?: Leg[]; sc?: number; start?: number; end?: number; hop?: number }> = ({ P, from, legs = [], sc = 1, start = 0, end = INF, hop = 46 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let cur = from;
  let pos = P(from);
  for (const l of legs) {
    const d = l.dur ?? 12;
    if (f >= l.start + d) { cur = l.to; pos = P(l.to); continue; }
    if (f >= l.start) {
      const t = ease(f, l.start, d);
      const p = lerp(P(cur), P(l.to), t);
      pos = [p[0], p[1] - Math.sin(Math.PI * t) * hop * Math.max(sc, 0.6)];
    }
    break;
  }
  return <SvgLayer opacity={ease(f, start, 6) * (1 - ease(f, end - 6, 6))}><FrogDraw x={pos[0]} y={pos[1] - 4} sc={sc} /></SvgLayer>;
};

/** A thick colored edge a→b (optionally with a head), drawn in from `start`, gone at `end`. */
const Ar: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; w?: number; sh?: number; head?: boolean; dash?: string; op?: number }> = ({ a, b, color, start, end = INF, w = 10, sh = 34, head = true, dash, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const p = ease(f, start, 12);
  const s0: Pt = [a[0] + ux * sh, a[1] + uy * sh];
  const e0: Pt = [b[0] - ux * sh, b[1] - uy * sh];
  const e: Pt = lerp(s0, e0, p);
  const hs = 24;
  return (
    <SvgLayer opacity={op * ease(f, start, 6) * (1 - ease(f, end - 7, 7))}>
      <line x1={s0[0]} y1={s0[1]} x2={e[0] - (head ? ux * 8 : 0)} y2={e[1] - (head ? uy * 8 : 0)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      {head && <polygon points={`${e[0]},${e[1]} ${e[0] - ux * hs - uy * hs * 0.6},${e[1] - uy * hs + ux * hs * 0.6} ${e[0] - ux * hs + uy * hs * 0.6},${e[1] - uy * hs - ux * hs * 0.6}`} fill={color} />}
    </SvgLayer>
  );
};
const EdgeHL: React.FC<{ P: PF; a: string; b: string; color: string; start: number; end?: number; w?: number; head?: boolean; sh?: number; dash?: string }> = ({ P, a, b, color, start, end, w, head = true, sh, dash }) => (
  <Ar a={P(a)} b={P(b)} color={color} start={start} end={end} w={w} head={head} sh={sh} dash={dash} />
);
const Ring: React.FC<{ p: Pt; r?: number; color?: string; start: number; end?: number; pulse?: boolean; w?: number }> = ({ p, r = 42, color = GRN, start, end = INF, pulse = false, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = pulse ? 1 + 0.12 * Math.sin((f - start) / 4) : 1;
  return (
    <SvgLayer opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      <circle cx={p[0]} cy={p[1]} r={r * k} fill="none" stroke={color} strokeWidth={w} />
    </SvgLayer>
  );
};
const PolyHL: React.FC<{ pts: Pt[]; fill: string; stroke: string; start: number; end?: number }> = ({ pts: ps, fill, stroke, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <SvgLayer opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))}>
      <polygon points={ps.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={6} strokeLinejoin="round" strokeDasharray="14 8" />
    </SvgLayer>
  );
};
/** A dot that slides between two points and back (the mirror flick). */
const Swap: React.FC<{ a: Pt; b: Pt; start: number; back: number; end?: number }> = ({ a, b, start, back, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = ease(f, start + 8, 16) * (1 - ease(f, back, 16));
  const p1 = lerp(a, b, t);
  const p2 = lerp(b, a, t);
  const o = ease(f, start, 6) * (1 - ease(f, end - 7, 7));
  return (
    <SvgLayer opacity={o}>
      <circle cx={p1[0]} cy={p1[1]} r={20} fill={VIO} stroke="#fff" strokeWidth={4} />
      <circle cx={p2[0]} cy={p2[1]} r={20} fill={AMB} stroke="#fff" strokeWidth={4} />
    </SvgLayer>
  );
};

// ---------- html bits ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
/** A tag on a vertex: a violet letter (italic) / a value, placed at P(v)+off. */
const VTag: React.FC<{ p: Pt; off?: Pt; start: number; end?: number; children: React.ReactNode; color?: string; size?: number; glow?: number }> = ({ p, off = [0, 0], start, end = INF, children, color = VIO, size = 56, glow = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= glow ? 1 + 0.12 * Math.sin((f - glow) / 4) : 1;
  return (
    <div style={{ position: 'absolute', left: p[0] + off[0], top: p[1] + off[1], transform: `translate(-50%,-50%) scale(${pop(f, start) * g})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), minWidth: 80, height: 80, padding: '0 14px', boxSizing: 'border-box', borderRadius: 999, background: '#fff', border: `5px solid ${color}`, color, fontSize: size, fontWeight: 900, fontStyle: typeof children === 'string' && children.length === 1 ? 'italic' : 'normal', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: `0 4px 14px rgba(30,40,80,0.12)${g > 1 ? `, 0 0 24px ${color}` : ''}` }}>
      {children}
    </div>
  );
};
const WTag: React.FC<{ p: Pt; off?: Pt; start: number; end?: number; win?: boolean; children: React.ReactNode }> = ({ p, off = [0, 0], start, end, win = false, children }) => (
  <Chip x={p[0] + off[0]} y={p[1] + off[1]} center start={start} end={end} color={win ? OK : MET} size={48}>{children}</Chip>
);

// ---------- equations ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame; the whole row can slide from y to y2 at `mv`. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; y2?: number; mv?: number; glow?: number; labels?: (string | null)[] }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, y2, mv = INF, glow = INF, labels,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const yy = y2 === undefined ? y : y + (y2 - y) * ease(f, mv, 18);
  const gl = f >= glow;
  return (
    <div style={{ position: 'absolute', left: x, top: yy, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'flex-start', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7), ...(gl ? { background: 'rgba(245,159,10,0.16)', outline: `5px solid ${AMB}`, borderRadius: 22, padding: '2px 16px', margin: '-2px -16px' } : {}) }}>
      {parts.map(([t, s], i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <span style={{ fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
          </span>
          {labels && labels[i] && <span style={{ fontSize: 48, fontWeight: 900, color: '#fff', background: VIO, borderRadius: 999, padding: '0 22px', marginTop: 16 }}>{labels[i]}</span>}
        </div>
      ))}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 40, padding: '10px 44px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{children}</div>
  );
};

// ---------- question card and the five fraction chips (no letters: A–H are the cube's corners) ----------
const V_: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontWeight: 900 }}>{children}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const Q = (s: number, tex: string) => <Tex tex={tex} size={s} />;
const N = (s: number, tex: string, p: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={s} />{p}</span>;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 118, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.2, ...fadeUp(f, 0, 8) }}>
      A cube has {mk(m1, <>bottom face {Q(sz, 'ABCD')}</>)} and {mk(m2, <>top face {Q(sz, 'EFGH')}</>)}, with vertical edges {Q(sz, T`\overline{AE}`)}, {Q(sz, T`\overline{BF}`)}, {Q(sz, T`\overline{CG}`)}, and {Q(sz, T`\overline{DH}`)}. A frog starts at vertex {Q(sz, 'A')} and each second {mk(m3, <>jumps to one of its {Q(sz, '3')} neighboring vertices</>)} chosen uniformly at random. The frog {mk(m4, <>stops as soon as it lands on any vertex of the top face {Q(sz, 'EFGH')}</>)}. What is the probability that it {mk(m5, <>stops at vertex {Q(sz, 'G')}</>)}?
    </div>
  );
};
const CH = [T`\dfrac{2}{27}`, T`\dfrac{2}{15}`, T`\dfrac{1}{5}`, T`\dfrac{1}{4}`, T`\dfrac{7}{15}`];
const ChoiceRow: React.FC<{ x: number; y: number; shown?: number[]; greenAt?: number; faintFrom?: number; end?: number; faint?: number }> = ({ x, y, shown = [0, 0, 0, 0, 0], greenAt = INF, faintFrom = 0, end = INF, faint = 0.4 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, faintFrom, 8) * (1 - ease(f, end - 7, 7)) }}>
      {CH.map((c, i) => {
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - shown[i]) / 24)));
        const on = f >= shown[i];
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', opacity: on ? 1 : faint, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <Tex tex={c} size={56} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- placements ----------
const PQ = mkP(CUBE, 150, 730, 0.85); // question / asked
const PS = mkP(CUBE, 250, 690, 0.75); // solution 1
const PT = mkP(CUBE, 120, 660, 0.6); // traps
const PI = mkP(CUBE, 520, 760, 1); // intro
const QL = [T`2`, T`2`];
void QL;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hop = wf(scene, 0, 'hops');
  const gp = PI('G');
  const on = wf(scene, 0, 'on top');
  const odds = wf(scene, 0, 'your');
  return (
    <>
      <Solid spec={CUBE} P={PI} topGlow={on} />
      <FrogPath P={PI} from="A" legs={[{ to: 'B', start: hop, dur: 12 }, { to: 'C', start: hop + 18, dur: 12 }]} />
      <Ring p={gp} r={46} start={on} pulse />
      <Label x={gp[0]} y={gp[1] - 150} start={on + 6} size={96} color={GRN} weight={900}>?</Label>
      <div style={{ position: 'absolute', left: 1180, top: 420, opacity: ease(f, odds, 10), transform: `scale(${0.9 + 0.1 * ease(f, odds, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '10px 44px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        Your odds for <span style={{ color: GRN }}>G</span>?
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const P = mkP(CUBE, 520 + (150 - 520) * k, 760 + (730 - 760) * k, 1 - 0.15 * k);
  const sp = 1 - 0.15 * k;
  const shown = [wf(scene, 4, 'two over twenty-seven'), wf(scene, 4, 'two over fifteen'), wf(scene, 4, 'one over five'), wf(scene, 4, 'one over four'), wf(scene, 4, 'seven over fifteen')];
  const startF = wf(scene, 2, 'starts');
  const L3 = at(scene, 2);
  const edges = wf(scene, 2, 'three edges');
  const g = P('G');
  return (
    <>
      <Solid spec={CUBE} P={P} sp={sp} botGlow={wf(scene, 1, 'bottom face')} botEnd={at(scene, 2)} topGlow={wf(scene, 1, 'top face', 0, 0, 0)} topEnd={at(scene, 4)} />
      <FrogPath P={P} from="C" legs={[{ to: 'A', start: startF, dur: 16 }]} sc={sp} />
      <EdgeHL P={P} a="A" b="B" color={AMB} start={edges} end={edges + 50} head={false} />
      <EdgeHL P={P} a="A" b="D" color={AMB} start={edges + 4} end={edges + 54} head={false} />
      <EdgeHL P={P} a="A" b="E" color={AMB} start={edges + 8} end={edges + 58} head={false} />
      <Chip x={PQ('A')[0] + 190} y={PQ('A')[1] + 66} center start={wf(scene, 2, 'three')} end={at(scene, 3)} color={AMB} soft size={52}>3 edges</Chip>
      <Ring p={g} r={40} start={wf(scene, 3, 'stops', 0, 0, 1)} />
      <QCard x={720} w={1140} sz={48} m1={wf(scene, 1, 'bottom face')} m2={wf(scene, 1, 'top face')} m3={wf(scene, 2, 'along one')} m4={wf(scene, 3, 'stops')} m5={wf(scene, 3, 'it stops at')} />
      <ChoiceRow x={720} y={690} faintFrom={6} shown={shown} />
    </>
  );
};

// ---------- asked ----------
const PAIRS: [string, string, string][] = [['A', 'E', AMB], ['B', 'F', BLU], ['C', 'G', GRN], ['D', 'H', VIO]];
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const names = ['e over a', 'f over b', 'g over c', 'h over d'];
  return (
    <>
      <Solid spec={CUBE} P={PQ} sp={0.85} dimAt={L2} keep={['C', 'G']} />
      <FrogPath P={PQ} from="A" sc={0.85} />
      {PAIRS.map(([a, b, col], i) => (
        <EdgeHL key={a} P={PQ} a={a} b={b} color={col} start={wf(scene, 0, names[i])} end={i === 2 ? L2 : L2} />
      ))}
      {PAIRS.map(([a, b, col], i) => (
        <Chip key={a} x={820} y={190 + i * 110} start={wf(scene, 0, names[i])} end={L2} color={col} size={60}>{b} over {a}</Chip>
      ))}
      <EdgeHL P={PQ} a="C" b="G" color={GRN} start={L2 + 2} w={16} sh={30} />
      <Chip x={820} y={260} start={wf(scene, 1, 'only way')} color={GRN} size={56}>only way into G: up from C</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const P = mkP(CUBE, 1285, 780, 0.45);
  return (
    <>
      <QCard w={1160} sz={48} />
      <ChoiceRow x={60} y={690} shown={[0, 0, 0, 0, 0]} />
      <Solid spec={CUBE} P={P} sp={0.5} />
      <FrogPath P={P} from="A" sc={0.72} />
      <Countdown scene={scene} seconds={5} x={1700} y={400} tick={TICK} />
    </>
  );
};

// ---------- solution 1: setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const P = PS;
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const t3 = wf(scene, 0, 'three');
  const swapAt = wf(scene, 2, 'swaps');
  const keepAt = wf(scene, 2, 'keeps');
  const yAt = wf(scene, 2, 'call', 0, 0, 0);
  const winAt = wf(scene, 1, 'ending at');
  const lose = [P('E'), P('F'), P('H')];
  const loseOff: Pt[] = [[-70, -86], [-34, -82], [0, -102]];
  return (
    <>
      <Solid spec={CUBE} P={P} sp={0.75} />
      <FrogPath P={P} from="A" sc={0.75} />
      {/* L1: three jumps from A */}
      <EdgeHL P={P} a="A" b="B" color={MET} start={wf(scene, 0, 'two along')} end={L2} />
      <EdgeHL P={P} a="A" b="D" color={MET} start={wf(scene, 0, 'two along', 0, 8)} end={L2} />
      <EdgeHL P={P} a="A" b="E" color={OK} start={wf(scene, 0, 'straight up')} end={L2} />
      <Chip x={1000} y={170} start={t3} end={L2} color={AMB} soft>3 choices</Chip>
      <Chip x={1000} y={270} start={wf(scene, 0, 'two along')} end={L2} color={MET} soft>2 along the bottom</Chip>
      <Chip x={1000} y={370} start={wf(scene, 0, 'straight up')} end={L2} color={OK} soft>straight up</Chip>
      <Chip x={1000} y={470} start={wf(scene, 0, 'ends it')} end={L2} color={OK}>ends it</Chip>
      {/* L2: the tags */}
      <Label x={1000} y={170} center={false} start={wf(scene, 1, 'chance of')} end={L3} size={56} color={C.ink}>chance of ending at G</Label>
      <VTag p={P('A')} off={[8, 90]} start={wf(scene, 1, 'x')}>x</VTag>
      <VTag p={P('C')} off={[104, 44]} start={wf(scene, 1, 'z')}>z</VTag>
      <WTag p={P('G')} off={[120, 22]} start={winAt} end={L3} win>win</WTag>
      {lose.map((p, i) => <WTag key={i} p={p} off={loseOff[i]} start={winAt + 8 + i * 6} end={L3}>lose</WTag>)}
      {/* L3: mirror */}
      <PolyHL pts={[P('A'), P('C'), P('G'), P('E')]} fill="rgba(123,97,255,0.2)" stroke={VIO} start={wf(scene, 2, 'mirror')} />
      <Swap a={P('B')} b={P('D')} start={swapAt} back={swapAt + 36} end={yAt} />
      <Chip x={P('G')[0] + 170} y={P('G')[1] + 76} center start={keepAt} color={OK} soft size={48}>G stays ✓</Chip>
      <VTag p={P('B')} off={[0, 90]} start={yAt}>y</VTag>
      <VTag p={P('D')} off={[60, -62]} start={yAt + 4}>y</VTag>
      <Label x={1000} y={270} center={false} start={wf(scene, 2, 'share')} size={56} color={VIO}>B and D share one chance</Label>
    </>
  );
};

// ---------- solution 1: equations ----------
const Eqs: SceneComponent = ({ scene }) => {
  const P = PS;
  const L = (i: number) => at(scene, i);
  const RX = 900;
  const fin = lineEnd(scene, 6);
  const e = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const y5 = e(4, 'one over five');
  const bOff: Pt = [0, 90];
  const dOff: Pt = [60, -62];
  const sd = P('A');
  void sd;
  return (
    <>
      <Solid spec={CUBE} P={P} sp={0.75} />
      <FrogPath P={P} from="A" sc={0.75} />
      <VTag p={P('A')} off={[8, 90]} start={0}>x</VTag>
      <VTag p={P('C')} off={[104, 44]} start={0}>z</VTag>
      <VTag p={P('B')} off={bOff} start={0} end={y5}>y</VTag>
      <VTag p={P('D')} off={dOff} start={0} end={y5}>y</VTag>
      <VTag p={P('B')} off={bOff} start={y5} size={50}>1/5</VTag>
      <VTag p={P('D')} off={dOff} start={y5} size={50}>1/5</VTag>
      {/* L1: from A */}
      <EdgeHL P={P} a="A" b="E" color={MET} start={e(0, 'up')} end={L(1)} />
      <WTag p={P('E')} off={[-70, -86]} start={e(0, 'loses')} end={L(1)}>loses</WTag>
      <EdgeHL P={P} a="A" b="B" color={VIO} start={e(0, 'b or d')} end={L(1)} />
      <EdgeHL P={P} a="A" b="D" color={VIO} start={e(0, 'b or d', 0, 6)} end={L(1)} />
      <Chip x={P('A')[0] + 230} y={P('A')[1] + 92} center start={e(0, 'two over three')} end={L(1)} color={VIO} soft size={52}>B or D: 2/3</Chip>
      <EqSplit x={RX} y={120} end={L(4)} parts={[[T`${X} =`, e(0, 'so x')], [T`\dfrac{2}{3}`, e(0, 'two over three', 0, 0, 1)], [T`${Y}`, e(0, 'times y')]]} />
      {/* L2: from C */}
      <EdgeHL P={P} a="C" b="G" color={OK} start={e(1, 'up to g')} end={L(2)} />
      <WTag p={P('G')} off={[120, 22]} start={e(1, 'wins')} end={L(2)} win>wins</WTag>
      <Chip x={P('C')[0] + 56} y={P('C')[1] - 130} center start={e(1, 'one over three')} end={L(2)} color={OK} soft size={52}>1/3</Chip>
      <EdgeHL P={P} a="C" b="B" color={VIO} start={e(1, 'b or d')} end={L(2)} />
      <EdgeHL P={P} a="C" b="D" color={VIO} start={e(1, 'b or d', 0, 6)} end={L(2)} />
      <Chip x={P('C')[0] + 150} y={P('C')[1] + 130} center start={e(1, 'so z')} end={L(2)} color={VIO} soft size={52}>B or D: 2/3</Chip>
      <EqSplit x={RX} y={295} end={L(4)} parts={[[T`${Z} =`, e(1, 'so z')], [T`\dfrac{1}{3}`, e(1, 'is one over three')], [T`+ \dfrac{2}{3}${Y}`, e(1, 'plus')]]} />
      {/* L3: from B */}
      <EdgeHL P={P} a="B" b="F" color={MET} start={e(2, 'f')} end={L(3)} />
      <EdgeHL P={P} a="B" b="A" color={VIO} start={e(2, 'a and c')} end={L(3)} />
      <EdgeHL P={P} a="B" b="C" color={VIO} start={e(2, 'a and c', 0, 8)} end={L(3)} />
      <Chip x={P('B')[0] + 200} y={P('B')[1] + 96} center start={e(2, 'each one')} end={L(3)} color={VIO} soft size={52}>each 1/3</Chip>
      <WTag p={P('F')} off={[-34, -82]} start={e(2, 'f loses')} end={L(3)}>loses</WTag>
      <EqSplit x={RX} y={470} end={L(4)} parts={[[T`${Y} =`, e(2, 'so y')], [T`\dfrac{${X}}{3}`, e(2, 'x over three')], [T`+ \dfrac{${Z}}{3}`, e(2, 'plus')]]} />
      {/* L4: substitute */}
      <EqSplit x={RX} y={655} end={L(4)} parts={[[T`${Y} =`, e(3, 'y equals')], [T`\dfrac{2}{9}${Y}`, e(3, 'two over nine')], [T`+ \dfrac{1}{9}`, e(3, 'plus one')], [T`+ \dfrac{2}{9}${Y}`, e(3, 'plus two')]]} />
      {/* L5 */}
      <EqSplit x={RX} y={130} parts={[[T`9${Y} = 4${Y} + 1`, e(4, 'nine y')]]} />
      <EqSplit x={RX} y={225} parts={[[T`5${Y} = 1`, e(4, 'so five')]]} />
      <EqSplit x={RX} y={320} parts={[[T`${Y} =`, e(4, 'and y is')], [T`\dfrac{1}{5}`, y5]]} />
      {/* L6, L7 */}
      <EqSplit x={RX} y={500} parts={[[T`${X} =`, e(5, 'so its')], [T`\dfrac{2}{3} \times \dfrac{1}{5}`, e(5, 'two over three')]]} />
      <EqSplit x={RX + 400} y={500} parts={[[T`= \dfrac{2}{15}`, e(6, 'two')]]} lastColor={OK} />
      <ChoiceRow x={RX} y={690} faintFrom={L(5)} greenAt={fin} faint={0.45} />
      <Confetti x={1560} y={420} start={fin} seed={4} />
      <Chime start={fin} />
    </>
  );
};

// ---------- solution 2: hops on the bottom square ----------
const SQ: Record<string, Pt> = { A: [300, 700], B: [620, 700], C: [620, 380], D: [300, 380] };
const SQO: Record<string, Pt> = { A: [-54, 38], B: [54, 38], C: [54, -38], D: [-54, -38] };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const e = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const k = ease(f, 6, 40);
  const Q_ = (v: string): Pt => lerp(PS(v), SQ[v], k);
  const hop1 = e(1, 'moves', 0, 0);
  const hop2 = L(2) + 4;
  const fin = lineEnd(scene, 8);
  const terms = [T`\dfrac{2}{27}`, T`+\ \dfrac{2}{27} \times \dfrac{4}{9}`, T`+\ \dfrac{2}{27} \times \left(\dfrac{4}{9}\right)^2`, T`+\ \cdots`];
  const tStart = [e(5, 'each'), e(5, 'pair'), e(5, 'multiplies'), e(5, 'add')];
  const ghostO = 0.5;
  void ghostO;
  return (
    <>
      <Solid spec={CUBE} P={PS} sp={0.75} opacity={1 - ease(f, 0, 24)} />
      <SvgLayer opacity={ease(f, 8, 10)}>
        <polygon points={['A', 'B', 'C', 'D'].map((v) => Q_(v).join(',')).join(' ')} fill="#eceff5" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        {['A', 'B', 'C', 'D'].map((v) => {
          const p = Q_(v);
          const o = SQO[v];
          const sc = 0.75 + 0.25 * k;
          return (
            <g key={v} transform={`translate(${p[0] + o[0] * sc},${p[1] + o[1] * sc})`}>
              <circle r={29} fill="#fff" stroke="#cfd4e2" strokeWidth={3} />
              <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={48} fontWeight={900} fill={C.ink}>{v}</text>
            </g>
          );
        })}
      </SvgLayer>
      {/* frog and ghosts on the square (own P so it follows the morph) */}
      <FrogPath P={(v) => Q_(v)} from="A" legs={[{ to: 'B', start: hop1, dur: 14 }]} end={hop2} />
      <GhostFrog p={SQ.D} start={hop1 + 14} end={hop2} />
      <GhostFrog p={SQ.A} start={hop2 + 14} end={L(3)} />
      <GhostFrog p={SQ.C} start={hop2 + 14} end={L(3)} />
      <Chip x={900} y={200} start={e(1, 'odd')} end={L(3)} color={AMB} soft size={56}>odd → B or D</Chip>
      <Chip x={900} y={320} start={e(2, 'even')} end={L(3)} color={VIO} soft size={56}>even → A or C</Chip>
      <Chip x={900} y={440} start={e(2, 'equally')} end={L(3)} color={VIO} size={56}>equally likely</Chip>
      <Chip x={900} y={560} start={e(2, 'from two hops')} end={L(3)} color={OK} size={56}>from 2 hops on</Chip>
      {/* L4 */}
      <Ring p={SQ.C} r={34} start={L(3) + 4} color={OK} />
      <Ar a={SQ.C} b={[620, 250]} color={OK} start={e(3, 'jump')} w={14} sh={44} />
      <div style={{ position: 'absolute', left: SQ.C[0] - 36, top: 168, width: 72, height: 72, borderRadius: '50%', background: OK, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, e(3, 'jump'), 8) }}>G</div>
      <Label x={1000} y={200} center={false} start={e(3, 'even')} end={L(4)} size={56}>even number of hops</Label>
      <Label x={1000} y={290} center={false} start={e(3, 'at least')} end={L(4)} size={56}><span style={{ color: VIO }}>at least 2</span></Label>
      <Label x={1000} y={380} center={false} start={e(3, 'then')} end={L(4)} size={56} color={OK}>then up from C</Label>
      {/* L5 */}
      <EqSplit x={900} y={150} end={L(5)} size={56}
        parts={[[T`\left(\dfrac{2}{3}\right)^2`, e(4, 'two over three')], [T`\times \dfrac{1}{3}`, e(4, 'times one over three')], [T`\times \dfrac{1}{2}`, e(4, 'times one over two')], [T`= \dfrac{2}{27}`, e(4, "that's")]]}
        labels={['2 hops', 'up', 'at C', null]} lastColor={OK} />
      {/* L6 */}
      {terms.map((t, i) => (
        <EqSplit key={i} x={900} y={130 + i * 145} end={L(6)} size={56} parts={[[t, tStart[i]]]} />
      ))}
      {[0, 1].map((i) => (
        <Chip key={i} x={1560} y={225 + i * 145} start={tStart[i + 1]} end={L(6)} color={VIO} soft size={52}>×4/9</Chip>
      ))}
      {/* L7 */}
      <EqSplit x={900} y={130} end={INF} size={56} parts={[[T`\text{sum} =`, e(6, 'sum')], [T`\dfrac{2}{27}`, e(6, 'two over twenty-seven')], [T`\div \left(1 - \dfrac{4}{9}\right)`, e(6, 'divided by')]]} />
      <EqSplit x={900} y={285} end={L(7)} size={56} parts={[[T`1 - \dfrac{4}{9} =`, e(6, 'which is')], [T`\dfrac{5}{9}`, e(6, 'five over nine')]]} />
      {/* L8, L9 */}
      <EqSplit x={900} y={460} size={56} parts={[[T`\dfrac{2}{27} \times \dfrac{9}{5}`, e(7, 'two over twenty-seven')]]} />
      <EqSplit x={1180} y={460} size={56} parts={[[T`= \dfrac{2}{15}`, e(8, 'two')]]} lastColor={OK} />
      <Badge x={1620} y={790} start={fin} end={L(9)}>same answer</Badge>
      <Confetti x={1620} y={770} start={fin} seed={7} />
      <Chime start={fin} />
      {/* L10 */}
      <Card x={880} y={640} w={1000} h={200} start={L(9)} color={VIO} />
      <Label x={910} y={650} center={false} w={940} start={e(9, 'when would')} size={50} color={VIO}>When to use it</Label>
      <Label x={910} y={712} center={false} w={940} start={e(9, 'the walk')} size={48} color={C.ink}>the walk swings back and forth (odd / even), with one steady exit chance</Label>
    </>
  );
};
const GhostFrog: React.FC<{ p: Pt; start: number; end?: number }> = ({ p, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <SvgLayer opacity={0.5 * ease(f, start, 8)}><FrogDraw x={p[0]} y={p[1] - 4} /></SvgLayer>;
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const e = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const P = PT;
  const hdr = (label: string, s: number, en: number) => (
    <Chip x={720} y={170} start={s} end={en} color={RED} size={64}>{label}</Chip>
  );
  const cx = 720;
  const chips: [string, string][] = [['E', '7/15'], ['F', '1/5'], ['H', '1/5'], ['G', '2/15']];
  const l5 = [e(4, 'top corners'), e(4, 'top corners', 0, 6), e(4, 'top corners', 0, 12), e(4, 'top corners', 0, 18)];
  const l6 = [e(5, 'e gets'), e(5, 'f and'), e(5, 'h', 0, 0, 0), e(5, 'g two')];
  void l6;
  return (
    <>
      <Solid spec={CUBE} P={P} sp={0.6} />
      <FrogPath P={P} from="A" sc={0.7} />
      <Card x={680} y={125} w={1200} h={610} start={0} />
      <Label x={1280} y={380} start={0} end={L(1)} size={96} weight={900} color={RED}>Wrong answers</Label>
      {hdr('2/27', L(1), L(2))}
      {hdr('1/5', L(2), L(3))}
      {hdr('7/15', L(3), L(4))}
      {hdr('1/4', L(4), L(5))}
      {/* 2/27 */}
      <EdgeHL P={P} a="A" b="B" color={AMB} start={e(1, 'a b c')} end={L(2)} w={9} />
      <EdgeHL P={P} a="B" b="C" color={AMB} start={e(1, 'a b c', 0, 10)} end={L(2)} w={9} />
      <EdgeHL P={P} a="C" b="G" color={AMB} start={e(1, 'a b c', 0, 20)} end={L(2)} w={9} />
      <EdgeHL P={P} a="A" b="D" color={VIO} start={e(1, 'a d c')} end={L(2)} w={9} />
      <EdgeHL P={P} a="D" b="C" color={VIO} start={e(1, 'a d c', 0, 10)} end={L(2)} w={9} />
      <EdgeHL P={P} a="C" b="G" color={VIO} start={e(1, 'a d c', 0, 20)} end={L(2)} w={9} dash="4 14" />
      <EqSplit x={cx} y={330} end={L(2)} size={56} parts={[[T`2\ \text{shortest trips}`, e(1, 'the two')], [T`\rightarrow \dfrac{2}{27}`, e(1, 'two over twenty-seven', 0, 40)]]} />
      <Chip x={cx} y={520} start={e(1, 'longer')} end={L(2)} color={AMB} soft size={52}>longer trips count too!</Chip>
      <Ar a={P('A')} b={P('B')} color={RED} start={e(1, 'longer')} end={L(2)} w={6} dash="4 12" head={false} sh={-30} />
      {/* 1/5 */}
      <Ring p={P('B')} r={28} start={e(2, 'from b')} end={L(3)} color={VIO} pulse />
      <Ring p={P('F')} r={28} start={e(2, 'stop at f')} end={L(3)} color={GRN} pulse />
      <VTag p={P('B')} off={[112, 14]} start={e(2, 'called')} end={L(3)}>y</VTag>
      <Label x={cx} y={330} center={false} w={1120} start={e(2, 'chance from')} end={L(3)} size={56} color={VIO}>chance from B</Label>
      <Label x={cx} y={430} center={false} w={1120} start={e(2, 'also')} end={L(3)} size={56} color={GRN}>= chance to stop at F</Label>
      <Chip x={cx} y={560} start={e(2, 'right')} end={L(3)} color={AMB} soft size={52}>right work, wrong spot</Chip>
      {/* 7/15 */}
      <Ring p={P('C')} r={28} start={e(3, 'from c')} end={L(4)} color={VIO} pulse />
      <Ring p={P('E')} r={28} start={e(3, 'stop at e')} end={L(4)} color={GRN} pulse />
      <VTag p={P('C')} off={[112, 48]} start={e(3, 'z')} end={L(4)}>z</VTag>
      <Label x={cx} y={330} center={false} w={1120} start={e(3, 'chance from')} end={L(4)} size={56} color={VIO}>chance from C</Label>
      <Label x={cx} y={430} center={false} w={1120} start={e(3, 'also')} end={L(4)} size={56} color={GRN}>= chance to stop at E</Label>
      <Chip x={cx} y={560} start={e(3, 'right above')} end={L(4)} color={AMB} soft size={52}>E is right above the start</Chip>
      {/* 1/4 */}
      {['E', 'F', 'G', 'H'].map((v, i) => (
        <Ring key={v} p={P(v)} r={28} start={l5[i]} end={L(5)} color={AMB} />
      ))}
      {['E', 'F', 'G', 'H'].map((v, i) => (
        <Chip key={v} x={cx + 20 + i * 280} y={330} start={l5[i]} end={L(5)} color={AMB} soft size={56}>{v}: 1/4</Chip>
      ))}
      {['E', 'F', 'G', 'H'].map((v, i) => (
        <Strike key={v} x={cx + 10 + i * 280} y={372} w={250} start={e(4, "aren't")} end={L(5)} />
      ))}
      <Label x={cx} y={520} center={false} start={e(4, "aren't")} end={L(5)} size={56} color={RED}>not equally likely</Label>
      {/* L6 */}
      {chips.map(([v, t], i) => (
        <Chip key={v} x={cx + 20 + i * 280} y={300} start={[e(5, 'e gets'), e(5, 'f and'), e(5, 'one over five'), e(5, 'g two')][i]} color={v === 'G' ? OK : VIO} soft size={56}>{v}: {t}</Chip>
      ))}
      <EqSplit x={cx + 10} y={450} size={56} parts={[[T`\dfrac{7}{15} + \dfrac{1}{5} + \dfrac{1}{5} + \dfrac{2}{15} =`, e(5, 'together')], [T`1`, e(5, 'one', 0, 0, 1)]]} lastColor={OK} />
      <Ring p={P('G')} r={28} start={e(5, 'g two')} color={OK} />
      <Ring p={P('E')} r={28} start={e(5, 'e gets')} color={VIO} />
      <Ring p={P('F')} r={28} start={e(5, 'f and')} color={VIO} />
      <Ring p={P('H')} r={28} start={e(5, 'f and', 0, 20)} color={VIO} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED }} />;
};

// ---------- variant: triangular prism ----------
const PV = mkP(PRISM, 460, 760, 1);
const VarQ: React.FC<{ x: number; y: number; w: number; sz: number; start?: number }> = ({ x, y, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.3, ...fadeUp(f, start, 10) }}>
      Same frog, on a triangular prism: bottom {N(sz, 'ABC', ',')} top {N(sz, 'DEF', ',')} with {Q(sz, 'D')} above {N(sz, 'A', ',')} {Q(sz, 'E')} above {N(sz, 'B', ',')} {Q(sz, 'F')} above {N(sz, 'C', '.')} The frog starts at {Q(sz, 'A')} and stops when it lands on the top. What is the chance it stops at <V_>E</V_>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const P = PV;
  const e = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const lab: Record<string, number> = { A: e(0, 'a b c'), B: e(0, 'a b c', 1), C: e(0, 'a b c', 2), D: e(0, 'd e f'), E: e(0, 'd e f', 1), F: e(0, 'd e f', 2) };
  const up = [['A', 'D', 'd'], ['B', 'E', 'e'], ['C', 'F', 'f']] as const;
  const cols = [AMB, BLU, VIO];
  return (
    <>
      <Solid spec={PRISM} P={P} sp={1} drawFrom={4} labelAt={lab} />
      <FrogPath P={P} from="A" start={e(1, 'frog')} />
      {up.map(([a, b, p], i) => (
        <Ar key={a} a={P(a)} b={P(b)} color={cols[i]} start={e(1, p)} end={at(scene, 2)} sh={44} w={9} />
      ))}
      {up.map(([a, b, p], i) => (
        <Chip key={b} x={1080 + i * 262} y={700} start={e(1, p)} end={at(scene, 2)} color={cols[i]} soft size={48}>{b} over {a}</Chip>
      ))}
      <VarQ x={1080} y={150} w={780} sz={48} start={e(0, 'your turn')} />
      <Ring p={P('E')} r={44} start={e(2, 'stops', 0, 0)} color={GRN} pulse />
      <Chip x={P('E')[0] + 105} y={P('E')[1] - 90} center start={e(2, 'chance')} color={GRN} size={56}>chance?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const P = mkP(PRISM, 220, 700, 0.62);
  return (
    <>
      <VarQ x={520} y={140} w={960} sz={48} />
      <Solid spec={PRISM} P={P} sp={0.62} />
      <FrogPath P={P} from="A" sc={0.8} />
      <Countdown scene={scene} seconds={5} x={1700} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const PA = mkP(PRISM, 240, 680, 0.75);
const VarAnswer: SceneComponent = ({ scene }) => {
  const P = PA;
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const e = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const fin = lineEnd(scene, 5);
  const RX = 900;
  const midDF = mid(P('D'), P('F'));
  const midAC = mid(P('A'), P('C'));
  const swap = e(0, 'swaps');
  const xAt = e(0, 'x');
  const yAt = e(0, 'y');
  void f;
  return (
    <>
      <Solid spec={PRISM} P={P} sp={0.75} />
      <FrogPath P={P} from="A" sc={0.75} />
      <PolyHL pts={[P('B'), P('E'), midDF, midAC]} fill="rgba(123,97,255,0.2)" stroke={VIO} start={e(0, 'mirror')} />
      <Swap a={P('A')} b={P('C')} start={swap} back={swap + 36} end={xAt} />
      <VTag p={P('A')} off={[-4, 92]} start={xAt}>x</VTag>
      <VTag p={P('C')} off={[108, 36]} start={xAt + 4}>x</VTag>
      <VTag p={P('B')} off={[10, 94]} start={yAt}>y</VTag>
      {/* L2 */}
      <EdgeHL P={P} a="A" b="B" color={VIO} start={e(1, 'b')} end={L(2)} />
      <EdgeHL P={P} a="A" b="C" color={VIO} start={e(1, 'c')} end={L(2)} />
      <EdgeHL P={P} a="A" b="D" color={MET} start={e(1, 'and d')} end={L(2)} />
      <Chip x={P('A')[0] + 160} y={P('A')[1] + 86} center start={e(1, 'each one')} end={L(2)} color={VIO} soft size={48}>1/3 each</Chip>
      <WTag p={P('D')} off={[-60, -66]} start={e(1, 'loses')} end={L(2)}>loses</WTag>
      <EqSplit x={RX} y={130} parts={[[T`${X} =`, e(1, 'so x')], [T`\dfrac{${Y}}{3}`, e(1, 'y over three')], [T`+ \dfrac{${X}}{3}`, e(1, 'plus x')]]} />
      {/* L3 */}
      <EqSplit x={RX} y={290} glow={e(3, 'which')} parts={[[T`\dfrac{2}{3}${X} = \dfrac{${Y}}{3}`, e(2, 'two over three')]]} />
      <EqSplit x={RX} y={450} parts={[[T`${Y} =`, e(2, 'so y')], [T`2${X}`, e(2, 'twice')]]} />
      {/* L4 */}
      <EdgeHL P={P} a="B" b="E" color={OK} start={e(3, 'up')} end={L(4)} />
      <WTag p={P('E')} off={[110, -72]} start={e(3, 'wins')} end={L(4)} win>wins</WTag>
      <Chip x={P('B')[0] + 100} y={P('B')[1] - 130} center start={e(3, 'one over three')} end={L(4)} color={OK} soft size={52}>1/3</Chip>
      <EdgeHL P={P} a="B" b="A" color={VIO} start={e(3, 'then')} end={L(4)} />
      <EdgeHL P={P} a="B" b="C" color={VIO} start={e(3, 'then', 0, 8)} end={L(4)} />
      <EqSplit x={RX + 520} y={130} parts={[[T`${Y} =`, e(3, 'one over three')], [T`\dfrac{1}{3}`, e(3, 'one over three')], [T`+ \dfrac{2}{3}${X}`, e(3, 'then two')]]} />
      {/* L5 */}
      <EqSplit x={RX + 520} y={290} parts={[[T`${Y} =`, e(4, 'so y')], [T`\dfrac{1}{3}`, e(4, 'one over three')], [T`+ \dfrac{${Y}}{3}`, e(4, 'plus y')]]} />
      <EqSplit x={RX + 520} y={450} parts={[[T`${Y} =`, e(4, 'then y')], [T`\dfrac{1}{2}`, e(4, 'one over two')]]} />
      <Chip x={RX + 520} y={600} start={e(4, 'x is half')} end={fin} color={VIO} soft size={52}>x = half of y</Chip>
      <Badge x={RX + 700} y={740} start={fin}><Tex tex={T`x = \dfrac{1}{4}`} size={64} color="#fff" /></Badge>
      <Confetti x={RX + 700} y={720} start={fin} seed={9} />
      <Chime start={fin} />
    </>
  );
};

// ---------- recap ----------
const PR = mkP(CUBE, 220, 720, 0.75);
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const e = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const P = PR;
  const ruleAt = e(1, 'average');
  const sm: Pt[] = [[-64, -78], [-20, -92], [0, -108]];
  return (
    <>
      <Solid spec={CUBE} P={P} sp={0.75} />
      <PolyHL pts={[P('A'), P('C'), P('G'), P('E')]} fill="rgba(123,97,255,0.2)" stroke={VIO} start={e(0, 'mirror')} end={L(1)} />
      <Label x={1350} y={230} start={e(0, 'spot')} end={L(1)} size={64} weight={900}>Spot the twin corners</Label>
      <Label x={1350} y={340} start={e(0, 'a mirror')} end={L(1)} size={56} weight={800} color={VIO}>a mirror gives them</Label>
      <Label x={1350} y={420} start={e(0, 'share')} end={L(1)} size={56} weight={800} color={VIO}>one shared chance</Label>
      <Label x={1350} y={190} start={e(1, 'write')} size={64} weight={900} color={GRN} end={L(2) + 400}>One rule per corner</Label>
      <Label x={1350} y={290} start={e(1, 'its chance')} size={52} end={L(2) + 400}>its chance = the average</Label>
      <Label x={1350} y={370} start={e(1, 'of its three')} size={52} end={L(2) + 400}>of its 3 neighbors' chances</Label>
      <Chip x={1100} y={500} start={ruleAt} color={OK} size={52}>win = 1</Chip>
      <Chip x={1100} y={600} start={ruleAt + 8} color={MET} size={52}>lose = 0</Chip>
      <VTag p={P('G')} off={[104, 30]} start={ruleAt} color={OK}>1</VTag>
      <VTag p={P('E')} off={sm[0]} start={ruleAt + 8} color={MET}>0</VTag>
      <VTag p={P('F')} off={[50, -74]} start={ruleAt + 14} color={MET}>0</VTag>
      <VTag p={P('H')} off={[-6, -100]} start={ruleAt + 20} color={MET}>0</VTag>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you on the next jump!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-eqs': Eqs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the lily-pad cube, the frog hopping A to B to C, a "?" ring on G. No answer, no choices.
export const Thumb: React.FC = () => {
  const P = mkP(CUBE, 100, 540, 0.8);
  const a = P('A');
  const b = P('B');
  const c = P('C');
  const g = P('G');
  const arc = (p: Pt, q: Pt, h: number) => `M ${p[0]} ${p[1]} Q ${(p[0] + q[0]) / 2} ${Math.min(p[1], q[1]) - h} ${q[0]} ${q[1]}`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Hop, Hop,', <span key="u" style={{ color: RED }}>Up?</span>]}>
      <div style={{ position: 'relative', width: 700, height: 600 }}>
        <svg width={700} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
          <g transform="translate(0,10)">
            <polygon points={pts(P, CUBE.bottom)} fill="#eceff5" />
            <polygon points={pts(P, CUBE.top)} fill="rgba(12,194,129,0.3)" />
            {CUBE.edges.map(([p, q], i) => {
              const hid = CUBE.hidden.includes([p, q].sort().join(''));
              return <line key={i} x1={P(p)[0]} y1={P(p)[1]} x2={P(q)[0]} y2={P(q)[1]} stroke={hid ? '#9aa1b4' : C.ink} strokeWidth={9} strokeLinecap="round" strokeDasharray={hid ? '16 14' : undefined} />;
            })}
            <path d={arc(a, b, 80)} stroke={AMB} strokeWidth={9} fill="none" strokeDasharray="4 18" strokeLinecap="round" />
            <path d={arc(b, c, 80)} stroke={AMB} strokeWidth={9} fill="none" strokeDasharray="4 18" strokeLinecap="round" />
            <circle cx={g[0]} cy={g[1]} r={50} fill="rgba(255,255,255,0.7)" stroke={GRN} strokeWidth={11} />
            <text x={g[0]} y={g[1] + 2} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill={GRN}>?</text>
            <FrogDraw x={a[0]} y={a[1] - 6} sc={1.8} />
            <g transform={`translate(${g[0] + 88},${g[1] + 8})`}>
              <circle r={36} fill="#fff" stroke="#cfd4e2" strokeWidth={4} />
              <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={56} fontWeight={900} fill={C.ink}>G</text>
            </g>
          </g>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
