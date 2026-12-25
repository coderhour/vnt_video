import { createContext, useContext } from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-dashed-line-d-to-g';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // teal: the target / uncovered angle
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = '#ef4343';
const INK = C.ink;
const MUT = '#8d9ab3';

/** Line end (answer chimes go here, never over the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- geometry (px on 1920x1080; OFF-SCALE on purpose: the drawn angle ADG is 15.2 deg) ----------
type V = [number, number];
const A: V = [400, 570], B: V = [642, 570], Cc: V = [642, 812], D: V = [400, 812], E: V = [763, 368], F: V = [521, 207], G: V = [279, 368];
const SQ: V[] = [A, B, Cc, D];
const PT: V[] = [A, B, E, F, G];
const PC: V = [521, 417];
const pstr = (ps: V[]) => ps.map((p) => p.join(',')).join(' ');
const polar = (v: V, a: number, r: number): V => [v[0] + r * Math.cos((a * Math.PI) / 180), v[1] + r * Math.sin((a * Math.PI) / 180)];
const dirDeg = (v: V, p: V) => (Math.atan2(p[1] - v[1], p[0] - v[0]) * 180) / Math.PI;
const dlt = (a1: number, a2: number) => ((((a2 - a1) % 360) + 540) % 360) - 180;
const arcD = (v: V, a1: number, a2: number, r: number) => {
  const d = dlt(a1, a2);
  const p1 = polar(v, a1, r), p2 = polar(v, a1 + d, r);
  return `M${p1[0]} ${p1[1]} A${r} ${r} 0 ${Math.abs(d) > 180 ? 1 : 0} ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`;
};
const wedgeD = (v: V, a1: number, a2: number, r: number) => {
  const d = dlt(a1, a2);
  const p1 = polar(v, a1, r), p2 = polar(v, a1 + d, r);
  return `M${v[0]} ${v[1]} L${p1[0]} ${p1[1]} A${r} ${r} 0 ${Math.abs(d) > 180 ? 1 : 0} ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`;
};
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: V, b: V): V => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

const FigCtx = createContext(1);
const useU = () => useContext(FigCtx);
const op = (f: number, start: number, end = INF) => ease(f, start, 10) * (1 - ease(f, end - 7, 7));

/** SVG text with a white halo (≥ 48 px on screen: `s` multiplies 48/z). */
const ST: React.FC<{ x: number; y: number; s?: number; color?: string; start?: number; end?: number; anchor?: 'start' | 'middle' | 'end'; italic?: boolean; o?: number; halo?: string; hw?: number; children: React.ReactNode }> = ({
  x, y, s = 1, color = INK, start = 0, end = INF, anchor = 'middle', italic = false, o = 1, halo = '#fff', hw = 9, children,
}) => {
  const f = useCurrentFrame();
  const u = useU();
  const a = op(f, start, end) * o;
  if (a <= 0.001) return null;
  const p = Math.min(1.08, pop(f, start));
  return (
    <text transform={`translate(${x} ${y}) scale(${p})`} textAnchor={anchor} dominantBaseline="central" fontSize={48 * s * u} fontWeight={900} fontStyle={italic ? 'italic' : 'normal'} fill={color} stroke={halo} strokeWidth={hw * u} paintOrder="stroke" strokeLinejoin="round" opacity={a} style={{ fontFamily: 'inherit' }}>
      {children}
    </text>
  );
};

/** Angle at v between rays to a and b: wedge fill, arc, and a label at the bisector (label list: [text, fromFrame, color?]). */
const Ang: React.FC<{ v: V; a: V; b: V; r?: number; color: string; fill?: number; labels?: [string, number, string?][]; lr?: number; start?: number; end?: number; ldx?: number; ldy?: number; s?: number; sw?: number; o?: number; italic?: boolean; noarc?: boolean; at?: V }> = ({
  v, a, b, r = 55, color, fill = 0, labels = [], lr = 100, start = 0, end = INF, ldx = 0, ldy = 0, s = 1, sw = 7, o = 1, italic = false, noarc = false, at: atp,
}) => {
  const f = useCurrentFrame();
  const a1 = dirDeg(v, a), a2 = dirDeg(v, b);
  const mid = a1 + dlt(a1, a2) / 2;
  const lp = atp ?? polar(v, mid, lr);
  const al = op(f, start, end) * o;
  const cur = [...labels].reverse().find((l) => f >= l[1]);
  return (
    <g>
      {al > 0.001 && fill > 0 && <path d={wedgeD(v, a1, a2, r)} fill={color} fillOpacity={fill * al} />}
      {al > 0.001 && !noarc && <path d={arcD(v, a1, a2, r)} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" opacity={al} />}
      {cur && <ST x={lp[0] + ldx} y={lp[1] + ldy} s={s} color={cur[2] ?? color} start={cur[1]} end={end} italic={italic} o={o}>{cur[0]}</ST>}
    </g>
  );
};

/** n equal tick marks across segment p-q at fraction t. */
const Tick: React.FC<{ p: V; q: V; t?: number; n?: number; color?: string; o?: number; len?: number; w?: number }> = ({ p, q, t = 0.5, n = 1, color = VIO, o = 1, len = 24, w = 6 }) => {
  if (o <= 0.001) return null;
  const m = mix(p, q, t);
  const u = unit(p, q);
  const nx = -u[1], ny = u[0];
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const c: V = [m[0] + u[0] * (i - (n - 1) / 2) * 16, m[1] + u[1] * (i - (n - 1) / 2) * 16];
        return <line key={i} x1={c[0] - nx * len} y1={c[1] - ny * len} x2={c[0] + nx * len} y2={c[1] + ny * len} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------- HTML building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number, string?];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 56, color = INK, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: 800, color: c ?? color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={c ?? color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = INK, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 12}px)` }}>{children}</div>
  );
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
/** Empty answer box (dashed) that fills green at `fillAt`. */
const AnsBox: React.FC<{ x: number; y: number; start: number; fillAt: number; value: string; w?: number }> = ({ x, y, start, fillAt, value, w = 180 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const filled = f >= fillAt;
  const p = filled ? pop(f, fillAt) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900,
      border: filled ? `5px solid ${OK}` : `5px dashed ${MUT}`, background: filled ? OK : '#fff', color: '#fff', opacity: ease(f, start, 8), transform: `scale(${p})`, boxShadow: filled ? '0 10px 28px rgba(33,196,93,0.35)' : 'none' }}>
      {filled ? value : ''}
    </div>
  );
};
/** Dashed square-corner marker icon (a small L with a tiny square). */
const Corner90: React.FC<{ size?: number; color?: string }> = ({ size = 56, color = MUT }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ flex: 'none' }}>
    <path d="M10 6 L10 50 L54 50" fill="none" stroke={color} strokeWidth={5} strokeDasharray="9 7" strokeLinecap="round" />
    <path d="M10 34 L26 34 L26 50" fill="none" stroke={color} strokeWidth={4} />
  </svg>
);

// ---------- the shared figure ----------
const LABELS: Record<string, V> = { A: [350, 548], B: [694, 548], C: [694, 850], D: [350, 852], E: [818, 350], F: [521, 150], G: [226, 350] };
const SIDES: [V, V][] = [[A, B], [B, E], [E, F], [F, G], [G, A], [A, D], [D, Cc], [Cc, B]];
const pulse = (f: number, s: number, dur = 40) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / dur)));
const aD = (v: V, p: V) => dirDeg(v, p);

type FigP = { lpos?: Record<string, V>; z?: number; tx?: number; ty?: number; sq?: number; pent?: number; dash?: number; lab?: number; labels?: string; ticks?: number; arcs?: number; children?: React.ReactNode };
const Fig: React.FC<FigP> = ({ lpos = {}, z = 0.9, tx = 521, ty = 470, sq = 1, pent = 1, dash = 1, lab = 1, labels = 'ABCDEFG', ticks = 0, arcs = 0, children }) => (
  <FigCtx.Provider value={1 / z}>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${tx} ${ty}) scale(${z}) translate(-521 -510)`}>
        <polygon points={pstr(SQ)} fill={AMB} fillOpacity={0.12 * sq} stroke={INK} strokeOpacity={sq} strokeWidth={5} strokeLinejoin="round" />
        <polygon points={pstr(PT)} fill={VIO} fillOpacity={0.08 * pent} stroke={INK} strokeOpacity={pent} strokeWidth={5} strokeLinejoin="round" />
        <line x1={D[0]} y1={D[1]} x2={G[0]} y2={G[1]} stroke={INK} strokeWidth={5} strokeDasharray="16 12" strokeLinecap="round" opacity={dash} />
        {ticks > 0.001 && SIDES.map(([p, q], i) => <Tick key={i} p={p} q={q} color={INK} len={20} w={5} o={Math.min(1, Math.max(0, ticks * 8 - i))} />)}
        {arcs > 0.001 && PT.map((p, i) => <path key={i} d={arcD(p, aD(p, PT[(i + 4) % 5]), aD(p, PT[(i + 1) % 5]), 40)} fill="none" stroke={MUT} strokeWidth={6} strokeLinecap="round" opacity={arcs} />)}
        {arcs > 0.001 && [[B, Cc, A], [Cc, D, B], [D, A, Cc]].map(([p, q, r], i) => <path key={i} d={`M${p[0] + (q[0] - p[0]) * 0.17} ${p[1] + (q[1] - p[1]) * 0.17} L${p[0] + (q[0] - p[0]) * 0.17 + (r[0] - p[0]) * 0.17} ${p[1] + (q[1] - p[1]) * 0.17 + (r[1] - p[1]) * 0.17} L${p[0] + (r[0] - p[0]) * 0.17} ${p[1] + (r[1] - p[1]) * 0.17}`} fill="none" stroke={MUT} strokeWidth={5} opacity={arcs} />)}
        {children}
        {Object.entries({ ...LABELS, ...lpos }).filter(([n]) => labels.includes(n)).map(([n, p]) => <ST key={n} x={p[0]} y={p[1]} o={lab}>{n}</ST>)}
      </g>
    </svg>
  </FigCtx.Provider>
);

/** The target angle at D (between DA and DG), the label on a leader line, and the same at G (`g`). */
const Target: React.FC<{ txt?: string; start?: number; end?: number; color?: string; g?: boolean; o?: number; fill?: number }> = ({ txt = '?', start = 0, end = INF, color = GRN, g, o = 1, fill = 0.35 }) => {
  const f = useCurrentFrame();
  const al = op(f, start, end) * o;
  if (al < 0.001) return null;
  const draw = (v: V, a: V, b: V, lp: V, to: V) => (
    <g key={v[0]}>
      <path d={wedgeD(v, aD(v, a), aD(v, b), 95)} fill={color} fillOpacity={fill * al} />
      <path d={arcD(v, aD(v, a), aD(v, b), 95)} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={al} />
      <line x1={lp[0] + 36} y1={lp[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={4} opacity={al * 0.8} />
      <ST x={lp[0]} y={lp[1]} color={color} s={txt.length > 2 ? 0.9 : 1.25} start={start} end={end} o={o}>{txt}</ST>
    </g>
  );
  return (
    <>
      {draw(D, A, G, [262, 700], polar(D, -97, 100))}
      {g && draw(G, A, D, [212, 480], polar(G, 67, 100))}
    </>
  );
};

const Glow: React.FC<{ pts: V[]; s: number; color?: string; closed?: boolean }> = ({ pts, s, color = AMB, closed = true }) => {
  const f = useCurrentFrame();
  const p = pulse(f, s, 44);
  if (p < 0.01) return null;
  const el = closed ? <polygon points={pstr(pts)} /> : <polyline points={pstr(pts)} />;
  return <g fill="none" stroke={color} strokeWidth={6 + 10 * p} strokeLinejoin="round" strokeLinecap="round" opacity={0.85 * p}>{el}</g>;
};

const Scr: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

/** Turn arrows OUTSIDE each corner of a closed walk `vs` (first = last), with a walker dot. */
const Turns: React.FC<{ vs: V[]; t0: number; seg: number; fade?: number; walker?: boolean }> = ({ vs, t0, seg, fade = 0, walker = true }) => {
  const f = useCurrentFrame();
  const n = vs.length - 1;
  const t = Math.min(n, Math.max(0, (f - t0) / seg));
  const k = Math.min(n - 1, Math.floor(t));
  const wp = mix(vs[k], vs[k + 1], t - k);
  return (
    <g>
      {Array.from({ length: n }, (_, j0) => {
        const j = j0 + 1, v = vs[j];
        const din = unit(vs[j - 1], v), dout = unit(v, j < n ? vs[j + 1] : vs[1]);
        const a1 = dirDeg([0, 0], din), a2 = dirDeg([0, 0], dout), d = dlt(a1, a2);
        const p2 = polar(v, a1 + d, 52), tang = a1 + d + (d > 0 ? 90 : -90);
        const tip = polar(p2, tang, 16), bl = polar(p2, tang + 90, 11), br = polar(p2, tang - 90, 11);
        const o = op(f, t0 + seg * j - 6) * (1 - fade);
        return (
          <g key={j} opacity={o}>
            <line x1={v[0]} y1={v[1]} x2={v[0] + din[0] * 95} y2={v[1] + din[1] * 95} stroke={MUT} strokeWidth={4} strokeDasharray="4 9" strokeLinecap="round" />
            <path d={arcD(v, a1, a1 + d, 52)} fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" />
            <polygon points={`${tip[0]},${tip[1]} ${bl[0]},${bl[1]} ${br[0]},${br[1]}`} fill={GRN} />
          </g>
        );
      })}
      {walker && f >= t0 - 8 && f < t0 + seg * n + 20 && <circle cx={wp[0]} cy={wp[1]} r={17} fill={AMB} stroke="#fff" strokeWidth={5} opacity={op(f, t0 - 8, t0 + seg * n + 20)} />}
    </g>
  );
};

// ---------- question card and the choice chips (no letters: A-G name the points) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const K = (t: string) => <Tex tex={t} size={48} />;
const QCard: React.FC<{ x?: number; y?: number; w: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 1000, y = 130, w, start = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      Square {mk(m1, K('ABCD'))} and regular pentagon {mk(m2, K('ABEFG'))} share side {K('AB')} and lie on opposite sides of it. What is the measure of {mk(m3, K(T`\angle ADG`))}?
    </div>
  );
};
const CHOICES = ['9°', '18°', '27°', '36°', '81°'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; end?: number }> = ({ x, y, start = 0, pulses = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: INK, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 900, border: `4px solid ${p > 0.05 ? VIO : '#e3e6ee'}`, transform: `scale(${1 + 0.12 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{c}</div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig><Target /></Fig>
    <Chip x={60} y={120} start={0} color={MUT} soft size={44}>not to scale</Chip>
    <Label x={1000} y={200} start={at(scene, 0, 0.1)} size={72} weight={900} color={GRN}>Guess the angle!</Label>
    <Chip x={1000} y={340} start={at(scene, 0, 0.35)} color={AMB} soft>one dashed line</Chip>
    <Chip x={1000} y={450} start={at(scene, 0, 0.5)} color={VIO} soft>a square and a pentagon</Chip>
    <Chip x={1000} y={560} start={at(scene, 0, 0.8)} color={GRN}>angle ADG = ?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const ch = [0.55, 0.65, 0.76, 0.86, 0.96].map((t) => at(scene, 2, t));
  return (
    <>
      <Fig>
        <Target />
        <Glow pts={SQ} s={at(scene, 0, 0.35)} />
        <Glow pts={PT} s={at(scene, 0, 0.7)} color={VIO} />
        <Glow pts={[A, B]} s={at(scene, 1, 0.15)} color={GRN} closed={false} />
        <Glow pts={[A, D, Cc, B, E, F, G, A]} s={at(scene, 1, 0.55)} color={MUT} />
      </Fig>
      <Chip x={60} y={120} start={0} color={MUT} soft size={44}>not to scale</Chip>
      <QCard w={880} start={-100} m1={at(scene, 0, 0.3)} m2={at(scene, 0, 0.7)} m3={at(scene, 2, 0.1)} />
      <ChoiceRow x={1000} y={650} start={at(scene, 2, 0.45)} pulses={ch} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gf = at(scene, 1, 0.3);
  return (
    <>
      <Fig ticks={ease(f, at(scene, 0, 0.35), 40)} arcs={ease(f, at(scene, 0, 0.7), 14)}>
        <Target start={at(scene, 1, 0)} />
        <Glow pts={[D, A]} s={gf} color={AMB} closed={false} />
        <Glow pts={[D, G]} s={gf + 20} color={AMB} closed={false} />
      </Fig>
      <Chip x={60} y={120} start={0} color={MUT} soft size={44}>not to scale</Chip>
      <Label x={1000} y={150} start={0} size={56} weight={900} color={GRN}>What we know</Label>
      <Label x={1000} y={250} start={at(scene, 0, 0.1)} w={860}><span style={{ fontWeight: 900 }}>Regular:</span> 5 equal sides, 5 equal corners</Label>
      <Label x={1000} y={450} start={at(scene, 1, 0.05)} w={860}><span style={{ color: GRN, fontWeight: 900 }}>Goal:</span> the angle at D, between DA and DG</Label>
    </>
  );
};

// ---------- try1 / try2 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig z={0.62} tx={330} ty={480}><Target /></Fig>
    <Chip x={60} y={120} start={0} color={MUT} soft size={44}>not to scale</Chip>
    <QCard x={640} y={170} w={780} start={-100} />
    <ChoiceRow x={640} y={590} start={-100} />
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} label={<span style={{ fontSize: 56 }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></span>} />
  </>
);

// ---------- solution 1: around the pentagon ----------
const WALK0 = 80, SEG = 14;
const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const turns = Math.min(5, Math.max(0, Math.floor((f - WALK0) / SEG)));
  const showB = at(scene, 2, 0.25), lab108 = at(scene, 2, 0.75);
  const cl: V[] = [[432, 492], [610, 492], ...[E, F, G].map((p) => mix(p, PC, 100 / Math.hypot(PC[0] - p[0], PC[1] - p[1])))];
  return (
    <>
      <Fig sq={0.15} dash={0.15} labels="ABEFG" lpos={{ B: [690, 612] }}>
        <Turns vs={[A, B, E, F, G, A]} t0={WALK0} seg={SEG} fade={0.7 * ease(f, L1 + 40, 20)} />
        {f >= at(scene, 2, 0.15) && <line x1={B[0]} y1={B[1]} x2={B[0] + 150} y2={B[1]} stroke={MUT} strokeWidth={5} strokeDasharray="4 10" strokeLinecap="round" opacity={ease(f, at(scene, 2, 0.15), 10)} />}
        <Ang v={B} a={[B[0] + 100, B[1]]} b={E} r={70} color={GRN} fill={0.28} labels={[['72°', showB + 20, GRN]]} lr={125} start={showB} noarc s={1} end={lab108} />
        <Ang v={B} a={A} b={E} r={70} color={VIO} fill={0.25} start={showB + 30} noarc end={lab108} />
        {cl.map((p, i) => <ST key={i} x={p[0]} y={p[1]} color={VIO} start={lab108 + i * 4} s={1}>108°</ST>)}
      </Fig>
      <Label x={1000} y={150} start={at(scene, 0, 0.2)} size={64} weight={900} color={GRN}>turns: {turns}</Label>
      <EqSplit x={1000} y={270} parts={[[T`\text{one full trip} =`, at(scene, 1, 0.1)], [T`360^\circ`, at(scene, 1, 0.3)]]} />
      <EqSplit x={1000} y={380} parts={[[T`360^\circ \div 5 =`, at(scene, 1, 0.45)], [T`72^\circ`, at(scene, 1, 0.8)]]} />
      <EqSplit x={1000} y={520} parts={[[T`180^\circ - 72^\circ =`, at(scene, 2, 0.3)], [T`108^\circ`, at(scene, 2, 0.7)]]} />
      <Chip x={1000} y={640} start={at(scene, 2, 0.1)} color={VIO} soft>a straight line</Chip>
    </>
  );
};

// ---------- solution 1: the gap at A ----------
const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const grey = ease(f, L1 + 40, 20);
  const w = (a: V, b: V, r: number, col: string, fillO: number) => <path d={wedgeD(A, aD(A, a), aD(A, b), r)} fill={col} fillOpacity={fillO} />;
  return (
    <>
      <Fig sq={0.5} pent={0.5} dash={0.5} labels="ABDG">
        <circle cx={A[0]} cy={A[1]} r={170} fill="none" stroke={GRN} strokeWidth={7} strokeDasharray="1200" strokeDashoffset={1200 * (1 - ease(f, 6, 36))} />
        {f >= at(scene, 1, 0.1) && <g opacity={ease(f, at(scene, 1, 0.1), 10)}>{w(B, D, 100, AMB, 0.5 - 0.3 * grey)}{w(G, B, 100, VIO, 0.5 - 0.3 * grey)}</g>}
        {f >= at(scene, 1, 0.1) && <ST x={467} y={640} color={MUT} s={1} start={at(scene, 1, 0.1)}>90°</ST>}
        {f >= at(scene, 1, 0.3) && <ST x={457} y={455} color={MUT} s={1} start={at(scene, 1, 0.3)}>108°</ST>}
        {f >= L2 + 8 && <g opacity={ease(f, L2 + 8, 12)}>{w(D, G, 130, GRN, 0.4)}<path d={arcD(A, aD(A, D), aD(A, G), 130)} fill="none" stroke={GRN} strokeWidth={8} /></g>}
        <ST x={185} y={660} color={GRN} start={at(scene, 2, 0.7)} s={1}>162°</ST>
      </Fig>
      <EqSplit x={1000} y={170} parts={[[T`\text{full turn} =`, at(scene, 0, 0.3)], [T`360^\circ`, at(scene, 0, 0.65)]]} />
      <EqSplit x={1000} y={320} parts={[[T`360^\circ - 90^\circ - 108^\circ =`, at(scene, 1, 0.55)], [T`162^\circ`, at(scene, 2, 0.75), GRN]]} />
      <Label x={1000} y={470} start={at(scene, 2, 0.1)} w={860} size={48}>angle <span style={{ color: GRN, fontWeight: 900 }}>DAG</span>: outside both shapes</Label>
    </>
  );
};

// ---------- solution 1: the isosceles triangle ----------
const Iso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const ans = f >= L4;
  const tk = ease(f, at(scene, 0, 0.3), 50);
  return (
    <>
      <Fig ticks={tk} dash={1}>
        <Glow pts={[A, B]} s={at(scene, 0, 0.15)} color={GRN} closed={false} />
        <polygon points={pstr([A, D, G])} fill={GRN} fillOpacity={0.12 * ease(f, L1 + 30, 14)} />
        <Target txt={ans ? '9°' : '?'} g={!ans} color={ans ? OK : AMB} start={L1 + 50} />
      </Fig>
      <EqSplit x={1000} y={150} parts={[[T`AD = AG`, at(scene, 1, 0.1)]]} />
      <Label x={1000} y={250} start={at(scene, 1, 0.45)} w={860}>triangle ADG is isosceles: angles at D and G match</Label>
      <EqSplit x={1000} y={450} parts={[[T`180^\circ - 162^\circ =`, at(scene, 2, 0.1)], [T`18^\circ`, at(scene, 2, 0.75), GRN]]} />
      <Chip x={1000} y={560} start={at(scene, 2, 0.8)} color={GRN} soft>both together</Chip>
      <EqSplit x={1000} y={680} parts={[[T`18^\circ \div 2 =`, at(scene, 3, 0.3)]]} end={INF} />
      <AnsBox x={1330} y={678} start={at(scene, 3, 0.3)} fillAt={L4 + 28} value="9°" w={170} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: cut the triangle in half (drawn taller than true) ----------
const tG: V = [120, 700], tD: V = [880, 700], tA: V = [500, 260], tM: V = [500, 700];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const fs = at(scene, 1, 0.3);
  const sx = f < fs ? 1 : f < fs + 24 ? interpolate(f, [fs, fs + 24], [1, -1], clamp) : f < fs + 50 ? -1 : interpolate(f, [fs + 50, fs + 74], [-1, 1], clamp);
  const folding = f >= fs && f < fs + 74;
  const mline = ease(f, 6, 24);
  const ans = f >= L4 + 20;
  const sh = (p: V, q: V, t: number) => mix(p, q, t);
  return (
    <>
      <Scr>
        <polygon points={pstr([tG, tA, tD])} fill={GRN} fillOpacity={0.1} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <line x1={tA[0]} y1={tA[1]} x2={sh(tA, tM, mline)[0]} y2={sh(tA, tM, mline)[1]} stroke={INK} strokeWidth={5} strokeDasharray="14 10" />
        {folding && <g transform={`translate(500 0) scale(${sx} 1) translate(-500 0)`}><polygon points={pstr([tG, tA, tM])} fill={AMB} fillOpacity={0.35} stroke={AMB} strokeWidth={6} strokeLinejoin="round" /></g>}
        <g opacity={ease(f, at(scene, 1, 0.1), 8)}>
          <Tick p={tA} q={tD} color={VIO} /><Tick p={tA} q={tG} color={VIO} />
        </g>
        <path d={`M${tM[0]} ${tM[1] - 32} L${tM[0] + 32} ${tM[1] - 32} L${tM[0] + 32} ${tM[1]}`} fill="none" stroke={MUT} strokeWidth={5} opacity={ease(f, at(scene, 1, 0.78), 8)} />
        <Ang v={tA} a={tG} b={tM} r={95} color={VIO} fill={0.25} labels={[['81°', at(scene, 2, 0.7)]]} at={[405, 470]} start={at(scene, 2, 0.55)} end={INF} s={1} />
        <Ang v={tA} a={tM} b={tD} r={95} color={VIO} fill={0.25} labels={[['81°', at(scene, 2, 0.7)]]} at={[595, 470]} start={at(scene, 2, 0.55)} end={INF} s={1} />
        <Ang v={tD} a={tM} b={tA} r={80} color={ans ? OK : AMB} fill={0.35} labels={[['?', L3 + 30, AMB], ['9°', L4 + 20, OK]]} at={[740, 640]} start={L3 + 20} s={1} />
        <ST x={500} y={205} start={0}>A</ST>
        <ST x={66} y={722} start={0}>G</ST>
        <ST x={934} y={722} start={0}>D</ST>
        <ST x={500} y={762} start={at(scene, 0, 0.6)}>M</ST>
      </Scr>
      <Chip x={60} y={120} start={0} color={MUT} soft size={44}>not to scale</Chip>
      <EqSplit x={1000} y={170} parts={[[T`162^\circ \div 2 =`, at(scene, 2, 0.35)], [T`81^\circ`, at(scene, 2, 0.7)]]} />
      <EqSplit x={1000} y={330} parts={[[T`90^\circ - 81^\circ =`, at(scene, 3, 0.5)]]} />
      <AnsBox x={1420} y={328} start={at(scene, 3, 0.5)} fillAt={L4 + 20} value="9°" w={170} />
      <Chip x={1000} y={470} start={at(scene, 3, 0.6)} color={VIO} soft>right triangle ADM</Chip>
      <Chip x={1000} y={620} start={at(scene, 5, 0.12)} color={AMB}>When?</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const Card: React.FC<{ from: number; to?: number; title: string; sub: string; children?: React.ReactNode }> = ({ from, to = INF, title, sub, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 970, top: 110, width: 900, height: 690, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `5px solid ${RED}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <Label x={1010} y={130} start={from} size={80} weight={900} color={RED}>{title} ✗</Label>
    <Label x={1010} y={250} start={from + 6} size={48} w={820}>{sub}</Label>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const M: V = [339.5, 590];
  const w36 = f >= L[2] && f < L[4];
  return (
    <>
      <Fig sq={0.6} pent={0.6}>
        {f < L[1] && (
          <g opacity={op(f, L[0] + 6, L[1])}>
            <line x1={A[0]} y1={A[1]} x2={M[0]} y2={M[1]} stroke={MUT} strokeWidth={5} strokeDasharray="12 10" />
            <path d={wedgeD(A, 90, aD(A, M), 100)} fill={RED} fillOpacity={0.4} />
            <ST x={215} y={610} color={RED} s={1}>81°</ST>
            <line x1={268} y1={616} x2={355} y2={626} stroke={RED} strokeWidth={5} />
          </g>
        )}
        <Target txt={f >= L[1] && f < L[2] ? '18°' : '?'} g={f >= L[1] && f < L[2]} color={f >= L[1] && f < L[2] ? RED : GRN} />
        {w36 && <><path d={wedgeD(A, -121, 0, 110)} fill={RED} fillOpacity={0.3} /><ST x={457} y={470} color={RED} s={1}>108°</ST></>}
        {f >= L[4] && f < L[5] && <><path d={wedgeD(A, 90, 239, 130)} fill={OK} fillOpacity={0.35 * pulse(f, L[4] + 10, 60) + 0.15} /><ST x={185} y={590} color={OK} start={at(scene, 4, 0.7)} s={1}>162°</ST></>}
      </Fig>
      <Card from={L[0]} to={L[1]} title="81°" sub="Half of the angle at A. It sits at A, not at D." />
      <Card from={L[1]} to={L[2]} title="18°" sub="Both equal angles together. Split it in half!">
        <Chip x={1010} y={460} start={at(scene, 1, 0.6)} color={OK}>÷ 2</Chip>
      </Card>
      <Card from={L[2]} to={L[5]} title="36°" sub="The pentagon's corner, used as the top angle.">
        <EqSplit x={1010} y={400} parts={[[T`180^\circ - 108^\circ =`, at(scene, 3, 0.1), RED], [T`72^\circ`, at(scene, 3, 0.35), RED]]} />
        <EqSplit x={1010} y={520} parts={[[T`72^\circ \div 2 =`, at(scene, 3, 0.55), RED], [T`36^\circ`, at(scene, 3, 0.85), RED]]} />
        <Label x={1010} y={660} start={at(scene, 4, 0.2)} size={48} color={OK} w={820}>the true top angle is outside both shapes</Label>
      </Card>
      <Card from={L[5]} title="27°" sub="Too big to be one of the two angles.">
        <EqSplit x={1010} y={400} parts={[[T`27^\circ + 27^\circ =`, at(scene, 5, 0.3), RED], [T`54^\circ`, at(scene, 5, 0.5), RED]]} />
        <EqSplit x={1010} y={540} parts={[[T`18^\circ \text{ to share}`, at(scene, 5, 0.85)]]} />
      </Card>
    </>
  );
};

// ---------- the variant: hexagon above AB, pentagon below ----------
const hA: V = [1346, 517], hB: V = [1494, 517], hC: V = [1568, 368], hD: V = [1494, 220], hE: V = [1346, 220], hF: V = [1272, 368];
const pG: V = [1539, 679], pH: V = [1420, 780], pI: V = [1301, 679];
const HEX: V[] = [hA, hB, hC, hD, hE, hF], PEN: V[] = [hA, hB, pG, pH, pI];
const VL: Record<string, V> = { A: [1300, 515], B: [1542, 517], C: [1622, 360], D: [1494, 170], E: [1346, 170], F: [1218, 360], G: [1590, 700], H: [1420, 832], I: [1250, 700] };
const VFig: React.FC<{ ticks?: number; bl?: V; children?: React.ReactNode }> = ({ ticks = 0, bl, children }) => (
  <FigCtx.Provider value={1}>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 30 1920 1080">
      <polygon points={pstr(HEX)} fill={GRN} fillOpacity={0.08} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={pstr(PEN)} fill={VIO} fillOpacity={0.08} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <line x1={hF[0]} y1={hF[1]} x2={pI[0]} y2={pI[1]} stroke={INK} strokeWidth={5} strokeDasharray="16 12" strokeLinecap="round" />
      {ticks > 0.001 && <><Tick p={hA} q={hF} color={VIO} o={ticks} /><Tick p={hA} q={pI} color={VIO} o={ticks} /></>}
      {children}
      {Object.entries(bl ? { ...VL, B: bl } : VL).map(([n, p]) => <ST key={n} x={p[0]} y={p[1]}>{n}</ST>)}
    </svg>
  </FigCtx.Provider>
);
const VQ: React.FC<{ w: number; x?: number; y?: number; start?: number }> = ({ w, x = 60, y = 135, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      Regular hexagon {K('ABCDEF')} and regular pentagon {K('ABGHI')} share side {K('AB')}, on opposite sides of it. What is {K(T`\angle AFI`)}?
    </div>
  );
};
const VTarget: React.FC<{ txt: string; color: string; start?: number; both?: boolean }> = ({ txt, color, start = 0, both }) => {
  const f = useCurrentFrame();
  const al = op(f, start);
  return (
    <g opacity={al}>
      <path d={wedgeD(hF, aD(hF, hA), aD(hF, pI), 80)} fill={color} fillOpacity={0.4} />
      <path d={arcD(hF, aD(hF, hA), aD(hF, pI), 80)} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
      <line x1={1220} y1={500} x2={1296} y2={448} stroke={color} strokeWidth={4} />
      <ST x={1180} y={510} color={color} s={txt.length > 2 ? 0.95 : 1.25}>{txt}</ST>
      {both && <path d={arcD(pI, aD(pI, hF), aD(pI, hA), 70)} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />}
    </g>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VFig><VTarget txt="?" color={AMB} /></VFig>
    <VQ w={1120} start={-100} />
    <Chip x={1600} y={100} start={0} color={MUT} soft size={40}>not to scale</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VFig><VTarget txt="?" color={AMB} /></VFig>
    <VQ w={1120} start={-100} />
    <Chip x={1600} y={100} start={0} color={MUT} soft size={40}>not to scale</Chip>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '560px 650px' }}><Countdown scene={scene} seconds={5} x={560} y={650} tick={TICK} label={<span style={{ fontSize: 56 }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></span>} /></div>
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const ans = f >= L4;
  const w = (a: V, b: V, r: number, col: string) => <path d={wedgeD(hA, aD(hA, a), aD(hA, b), r)} fill={col} fillOpacity={0.4} />;
  return (
    <>
      <VFig ticks={ease(f, at(scene, 3, 0.1), 10)} bl={[1545, 560]}>
        <Turns vs={[...HEX, hA]} t0={at(scene, 0, 0.1)} seg={11} fade={ease(f, L1 - 8, 8)} />
        {f >= L1 + 4 && f < L2 && <g opacity={ease(f, L1 + 4, 10)}>{w(hB, hF, 100, GRN)}{w(hB, pI, 100, VIO)}<ST x={1396} y={436} color={GRN} s={1}>120°</ST><ST x={1408} y={600} color={VIO} s={1}>108°</ST></g>}
        {f >= L2 && <g opacity={ease(f, L2 + 6, 10) * (1 - ease(f, L3, 12))}><path d={wedgeD(hA, aD(hA, pI), aD(hA, hF), 120)} fill={GRN} fillOpacity={0.4} /><ST x={1195} y={560} color={GRN} s={1} start={at(scene, 2, 0.8)} end={L3 + 10}>132°</ST></g>}
        {f >= L3 && <polygon points={pstr([hA, hF, pI])} fill={GRN} fillOpacity={0.12} />}
        {f >= L3 && <VTarget txt={ans ? '24°' : '?'} color={ans ? OK : AMB} start={L3 + 30} both={!ans} />}
      </VFig>
      <EqSplit x={60} y={150} parts={[[T`360^\circ \div 6 =`, at(scene, 0, 0.35)], [T`60^\circ`, at(scene, 0, 0.6)]]} end={at(scene, 1, 0.28)} />
      <EqSplit x={60} y={270} parts={[[T`180^\circ - 60^\circ =`, at(scene, 0, 0.72)], [T`120^\circ`, at(scene, 0, 0.85)]]} end={at(scene, 1, 0.28)} />
      <EqSplit x={60} y={150} parts={[[T`\text{hexagon} = 120^\circ`, at(scene, 1, 0.3)]]} />
      <EqSplit x={60} y={270} parts={[[T`\text{pentagon} = 108^\circ`, at(scene, 1, 0.6)]]} />
      <EqSplit x={60} y={410} parts={[[T`360^\circ - 120^\circ - 108^\circ =`, at(scene, 2, 0.1)], [T`132^\circ`, at(scene, 2, 0.8), GRN]]} />
      <EqSplit x={60} y={540} parts={[[T`180^\circ - 132^\circ =`, at(scene, 3, 0.2)], [T`48^\circ`, at(scene, 3, 0.45), GRN]]} />
      <EqSplit x={60} y={660} parts={[[T`48^\circ \div 2 =`, at(scene, 3, 0.8)]]} />
      <AnsBox x={400} y={658} start={at(scene, 3, 0.8)} fillAt={L4 + 28} value="24°" w={190} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const iso = ease(f, L1 + 10, 14);
  return (
    <>
      <Fig sq={0.7} pent={0.7} ticks={iso}>
        {f < L1 && <g opacity={ease(f, at(scene, 0, 0.2), 10)}>
          <path d={wedgeD(A, 0, 90, 105)} fill={AMB} fillOpacity={0.35} />
          <path d={wedgeD(A, -121, 0, 105)} fill={VIO} fillOpacity={0.3} />
          <path d={wedgeD(A, 90, 239, 130)} fill={GRN} fillOpacity={0.45} />
        </g>}
        {f >= L1 && <polygon points={pstr([A, D, G])} fill={GRN} fillOpacity={0.15 * iso} stroke={GRN} strokeWidth={6} strokeOpacity={iso} strokeLinejoin="round" />}
      </Fig>
      <Label x={1000} y={170} start={at(scene, 0, 0.15)} end={L1} w={860} size={60} weight={900}>Around a point: one full turn</Label>
      <Label x={1000} y={380} start={at(scene, 0, 0.55)} end={L1} w={860} size={56} weight={900} color={GRN}>find the angle no shape covers</Label>
      <Chip x={1000} y={200} start={L1 + 6} end={INF} color={GRN} soft size={56}>equal sides</Chip>
      <Chip x={1000} y={340} start={L1 + 30} color={VIO} soft size={56}>equal angles</Chip>
      <Chip x={1000} y={480} start={at(scene, 1, 0.6)} color={AMB} soft size={56}>split what is left of 180°</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-corner': Corner,
  'sol1-gap': Gap,
  'sol1-iso': Iso,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure, the dashed line and a teal "?" at D. No values, ticks or chips.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Join the', <span key="u" style={{ color: RED }}>Corners</span>]}>
    <svg width={640} height={680} viewBox="150 120 760 820">
      <polygon points={pstr(SQ)} fill={AMB} fillOpacity={0.14} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <polygon points={pstr(PT)} fill={VIO} fillOpacity={0.1} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <line x1={D[0]} y1={D[1]} x2={G[0]} y2={G[1]} stroke={INK} strokeWidth={9} strokeDasharray="22 16" strokeLinecap="round" />
      <path d={wedgeD(D, aD(D, A), aD(D, G), 120)} fill={GRN} fillOpacity={0.5} stroke={GRN} strokeWidth={10} />
      <line x1={296} y1={760} x2={375} y2={725} stroke={GRN} strokeWidth={7} />
      <text x={255} y={764} fontSize={130} fontWeight={900} fill={GRN} stroke="#fff" strokeWidth={12} paintOrder="stroke" textAnchor="middle" dominantBaseline="central">?</text>
      {Object.entries({ ...LABELS, A: [445, 620] as V }).map(([n, p]) => <text key={n} x={p[0]} y={p[1]} fontSize={68} fontWeight={900} fill={INK} stroke="#fff" strokeWidth={10} paintOrder="stroke" textAnchor="middle" dominantBaseline="central">{n}</text>)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
void Corner90;
