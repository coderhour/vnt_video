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
import WORDS from './words.json';

export const SLUG = '2026-12-24-pentagon-two-shapes-outside';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const MUT = '#8d9ab3';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const deg = (x: string | number) => T`${x}^\circ`;

// ---------- geometry (px on the 1920x1080 frame; OFF-SCALE on purpose: the drawn BFH is about 35 degrees) ----------
type V = [number, number];
const A: V = [300, 590], B: V = [542, 590], Cc: V = [590, 352], D: V = [421, 212], E: V = [252, 352], F: V = [421, 832], G: V = [828, 401], H: V = [780, 638];
const PTS: V[] = [A, B, Cc, D, E];
const SQP: V[] = [B, Cc, G, H];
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
/** Same weight and padding before and after the highlight, so the card never reflows. */
const mk = (on: number, children: React.ReactNode) => <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>;

// ---------- the shared figure ----------
const PT: Record<string, V> = { A, B, C: Cc, D, E, F, G, H };
/** label offsets in SCREEN px from each point (scaled by 1/zoom in the figure) */
const OFF: Record<string, V> = { A: [-52, 24], B: [24, 46], C: [50, -26], D: [0, -54], E: [-54, -14], F: [-56, -14], G: [54, -20], H: [52, 40] };
const Labels: React.FC<{ show?: string; o?: number }> = ({ show = 'ABCDEFGH', o = 1 }) => {
  const u = useU();
  return (
    <>
      {show.split('').map((n) => <ST key={n} x={PT[n][0] + OFF[n][0] * u} y={PT[n][1] + OFF[n][1] * u} color={INK} start={-100} o={o}>{n}</ST>)}
    </>
  );
};
/** The figures are off-scale on purpose: say so, in every scene that shows one. */
const NoScale: React.FC<{ at: V }> = ({ at: p }) => <ST x={p[0]} y={p[1]} color="#6b7385" start={-100} anchor="start" italic>Not drawn to scale</ST>;
type FigP = {
  note?: V;
  z?: number; rx?: number; ry?: number; tx?: number; ty?: number;
  pent?: number; tri?: number; sq?: number; fh?: number; labels?: string; lab?: number;
  pticks?: number; parcs?: number; children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ z = 1, rx = 0, ry = 0, tx = 0, ty = 0, pent = 1, tri = 1, sq = 1, fh = 1, labels = 'ABCDEFGH', lab = 1, pticks = 0, parcs = 0, note = [510, 815], children }) => (
  <FigCtx.Provider value={1 / z}>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${tx} ${ty}) scale(${z}) translate(${-rx} ${-ry})`}>
        <polygon points={pstr(PTS)} fill="#fff" fillOpacity={pent} stroke={INK} strokeOpacity={pent} strokeWidth={4} strokeLinejoin="round" />
        <polygon points={pstr([A, B, F])} fill={VIO} fillOpacity={0.12 * tri} stroke={VIO} strokeOpacity={tri} strokeWidth={5} strokeLinejoin="round" />
        <polygon points={pstr(SQP)} fill={AMB} fillOpacity={0.12 * sq} stroke={AMB} strokeOpacity={sq} strokeWidth={5} strokeLinejoin="round" />
        <line x1={F[0]} y1={F[1]} x2={H[0]} y2={H[1]} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={fh} />
        {parcs > 0.001 && PTS.map((p, i) => {
          const pr = PTS[(i + 4) % 5], nx = PTS[(i + 1) % 5];
          return <path key={i} d={arcD(p, dirDeg(p, pr), dirDeg(p, nx), 42)} fill="none" stroke={MUT} strokeWidth={6} strokeLinecap="round" opacity={parcs} />;
        })}
        {pticks > 0.001 && PTS.map((p, i) => <Tick key={i} p={p} q={PTS[(i + 1) % 5]} n={2} color={INK} o={pticks} len={20} w={5} />)}
        {children}
        <Labels show={labels} o={lab} />
        <NoScale at={note} />
      </g>
    </svg>
  </FigCtx.Provider>
);
const Scr: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const pulse = (f: number, s: number, d = 45) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
/** A shape or segment that glows when `s` is reached. */
const Glow: React.FC<{ pts: V[]; s: number; color?: string; line?: boolean }> = ({ pts, s, color = GRN, line }) => {
  const f = useCurrentFrame();
  const p = pulse(f, s);
  if (p < 0.01) return null;
  return line
    ? <line x1={pts[0][0]} y1={pts[0][1]} x2={pts[1][0]} y2={pts[1][1]} stroke={color} strokeWidth={6 + 12 * p} strokeLinecap="round" opacity={0.75 * p} />
    : <polygon points={pstr(pts)} fill={color} fillOpacity={0.28 * p} stroke={color} strokeWidth={8 * p} strokeLinejoin="round" />;
};
/** The target arc at F (BFH). */
const Target: React.FC<{ labels?: [string, number, string?][]; start?: number; end?: number; boost?: number }> = ({ labels = [['?', 0]], start = 0, end = INF, boost = 0 }) => {
  const u = useU();
  return <Ang v={F} a={B} b={H} r={55 + 14 * boost} color={GRN} fill={0.25 + 0.2 * boost} labels={labels} lr={u > 1 ? 140 : 104} s={1.25} start={start} end={end} />;
};

// ---------- question card and the choice chips (no letters: A-H name the points) ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 980, y = 160, w = 890, start = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const K = (t: string) => <Tex tex={t} size={48} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      {K('ABCDE')} is a {mk(m1, 'regular pentagon')}. {mk(m2, <>Equilateral triangle {K('ABF')}</>)} and {mk(m3, <>square {K('BCGH')}</>)} are drawn outside it, as shown. What is the measure of {mk(m4, K(T`\angle BFH`))}?
    </div>
  );
};
const CHOICES = ['24°', '36°', '39°', '51°', '102°'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number; end?: number }> = ({ x, y, start = 0, pulses = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 900, border: `4px solid ${green ? OK : p > 0.05 ? VIO : '#e3e6ee'}`,
            transform: `scale(${gp * (1 + 0.12 * p)})`, boxShadow: green ? '0 8px 24px rgba(33,196,93,0.35)' : '0 4px 14px rgba(30,40,80,0.07)' }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro / question / asked / try1 ----------
const Intro: SceneComponent = () => (
  <>
    <Fig><Target /></Fig>
    <QCard start={100} />
    <ChoiceRow x={980} y={570} start={150} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ch = [wf(scene, 3, 'twenty-four'), wf(scene, 3, 'thirty-six'), wf(scene, 3, 'thirty-nine'), wf(scene, 3, 'fifty-one'), wf(scene, 3, 'one', 0, 0)];
  const tA = wf(scene, 3, 'angle');
  return (
    <>
      <Fig>
        <Glow pts={PTS} s={wf(scene, 0, 'pentagon')} color={INK} />
        <Glow pts={[A, B, F]} s={wf(scene, 1, 'triangle')} color={VIO} />
        <Glow pts={SQP} s={wf(scene, 2, 'square')} color={AMB} />
        <Glow pts={[F, H]} s={wf(scene, 2, 'joined')} color={GRN} line />
        <Target boost={pulse(f, tA)} />
      </Fig>
      <QCard start={-100} m1={wf(scene, 0, 'regular')} m2={wf(scene, 1, 'equilateral')} m3={wf(scene, 2, 'square')} m4={tA} />
      <ChoiceRow x={980} y={570} start={-100} pulses={ch} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig pticks={ease(f, wf(scene, 0, 'five', 0, 0) + 10, 12)} parcs={ease(f, wf(scene, 0, 'five', 0, 1), 12)}>
        <Target boost={pulse(f, wf(scene, 1, 'angle'))} />
        <Glow pts={[F, B]} s={wf(scene, 1, 'f', 0, 1)} color={GRN} line />
        <Glow pts={[F, H]} s={wf(scene, 1, 'f', 0, 2)} color={GRN} line />
      </Fig>
      <QCard start={-100} />
      <ChoiceRow x={980} y={570} start={-100} />
      <Label x={980} y={675} start={wf(scene, 0, 'regular')} size={48}><span style={{ color: INK, fontWeight: 900 }}>Regular:</span> {f >= wf(scene, 0, 'five') ? '5 equal sides' : ''}{f >= wf(scene, 0, 'five', 0, 1) ? ', 5 equal corners' : ''}</Label>
      <Label x={980} y={750} start={wf(scene, 1, 'we')} size={48}><span style={{ color: GRN, fontWeight: 900 }}>Goal:</span> ∠BFH, from FB to FH</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig z={0.62} rx={566} ry={522} tx={308} ty={450} note={[175, 910]}><Target /></Fig>
    <QCard x={560} y={150} w={780} start={-100} />
    <ChoiceRow x={560} y={625} start={-100} />
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} label={<span style={{ fontSize: 56 }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></span>} />
  </>
);

// ---------- solution 1: around corner B ----------
/** Walker + turn arrows outside every corner of a polygon (verts in walking order). */
const Turns: React.FC<{ verts: V[]; t0: number; seg: number; fade?: number }> = ({ verts, t0, seg, fade = 0 }) => {
  const f = useCurrentFrame();
  const n = verts.length;
  const t = Math.min(n, Math.max(0, (f - t0) / seg));
  const k = Math.min(n - 1, Math.floor(t));
  const wp = mix(verts[k], verts[(k + 1) % n], t - k);
  return (
    <>
      {verts.map((_, jj) => {
        const j = jj + 1, v = verts[j % n], din = unit(verts[j - 1], v), dout = unit(v, verts[(j + 1) % n]);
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
      {f >= t0 - 8 && f < t0 + seg * n + 20 && <circle cx={wp[0]} cy={wp[1]} r={17} fill={AMB} stroke="#fff" strokeWidth={5} opacity={op(f, t0 - 8, t0 + seg * n + 20)} />}
    </>
  );
};
const Pie: React.FC<{ cx: number; cy: number; r: number; n: number; start: number }> = ({ cx, cy, r, n, start }) => {
  const f = useCurrentFrame();
  return (
    <Scr>
      {Array.from({ length: n }, (_, i) => {
        const o = ease(f, start + 4 + i * 9, 8);
        const a1 = -90 + i * (360 / n);
        return <path key={i} d={wedgeD([cx, cy], a1, a1 + 360 / n, r)} fill={i % 2 ? GRN : VIO} fillOpacity={0.55 * o} stroke="#fff" strokeWidth={5} opacity={o} />;
      })}
    </Scr>
  );
};

const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'walk'), seg = 9.4;
  const L2 = at(scene, 1);
  const gather = 0.7 * ease(f, L2 + 40, 20);
  const nTurn = [1, 2, 3, 4, 5].filter((j) => f >= t0 + seg * j - 6).length;
  const showB = wf(scene, 2, 'straight'), s72 = wf(scene, 2, 'seventy-two'), lab108 = wf(scene, 2, 'one', 0, 1);
  const cornerLab: V[] = [[358, 552], [488, 500], [502, 387], [421, 307], [340, 387]];
  return (
    <>
      <Fig tri={0.15} sq={0.15} fh={0.15} labels="ABCDE">
        <Turns verts={PTS} t0={t0} seg={seg} fade={gather} />
        <line x1={B[0]} y1={B[1]} x2={B[0] + 170} y2={B[1]} stroke={MUT} strokeWidth={5} strokeDasharray="4 10" strokeLinecap="round" opacity={ease(f, showB, 10)} />
        <Ang v={B} a={polar(B, 0, 100)} b={Cc} r={70} color={GRN} fill={0.28} labels={[['72°', s72, GRN]]} lr={118} start={showB} noarc ldx={26} />
        <Ang v={B} a={A} b={Cc} r={70} color={VIO} fill={0.25} start={lab108 - 10} noarc />
        {cornerLab.map((p, i) => <ST key={i} x={p[0]} y={p[1]} color={VIO} start={lab108 + i * 4}>108°</ST>)}
      </Fig>
      <Label x={980} y={150} start={t0} size={64} weight={900} color={GRN}>turns: {nTurn}</Label>
      <EqSplit x={980} y={260} parts={[[T`\text{one full trip} =`, wf(scene, 1, 'full')], [T`360^\circ`, wf(scene, 1, 'three')]]} />
      <EqSplit x={980} y={360} parts={[[T`360^\circ \div 5 =`, wf(scene, 1, 'so')], [T`72^\circ`, wf(scene, 1, 'seventy-two')]]} />
      <Pie cx={1740} cy={340} r={96} n={5} start={wf(scene, 1, 'full')} />
      <EqSplit x={980} y={500} parts={[[T`180^\circ\;-`, wf(scene, 2, 'one')], [T`72^\circ =`, s72], [T`108^\circ`, lab108]]} />
      <Chip x={980} y={620} start={wf(scene, 2, 'straight')} color={VIO} soft>a straight line</Chip>
    </>
  );
};

/** The four sectors around B. Pentagon grey, square amber, triangle violet, gap green. */
const RW = 140;
const GAPC = GRN;
const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s108 = wf(scene, 1, 'one'), s90 = wf(scene, 1, 'ninety'), s60 = wf(scene, 2, 'sixty'), sgap = wf(scene, 3, 'gap'), s102 = wf(scene, 3, 'one');
  const ring = ease(f, wf(scene, 0, 'around'), 40);
  return (
    <>
      <Fig>
        <circle cx={B[0]} cy={B[1]} r={RW + 8} fill="none" stroke={GRN} strokeWidth={6} strokeDasharray={`${ring * 931} 931`} transform={`rotate(-90 ${B[0]} ${B[1]})`} opacity={0.8} />
        <Ang v={B} a={A} b={Cc} r={RW} color={MUT} fill={0.3} labels={[['108°', s108, INK]]} lr={92} start={s108} noarc />
        <Ang v={B} a={Cc} b={H} r={RW} color={AMB} fill={0.3} labels={[['90°', s90, INK]]} lr={100} start={s90} noarc />
        <Ang v={B} a={F} b={A} r={RW} color={VIO} fill={0.3} labels={[['60°', s60, INK]]} lr={112} start={s60} noarc />
        <Ang v={B} a={H} b={F} r={RW} color={GAPC} fill={0.3} labels={[['?', sgap, GAPC], ['102°', s102, GAPC]]} lr={108} ldx={-8} start={sgap} noarc s={1} />
      </Fig>
      <EqSplit x={1000} y={160} parts={[[T`\text{full turn} =`, wf(scene, 0, 'full')], [T`360^\circ`, wf(scene, 0, 'three')]]} />
      <EqSplit x={1000} y={260} parts={[[T`\text{pentagon:}`, wf(scene, 1, 'pentagon')], [T`108^\circ`, s108]]} />
      <EqSplit x={1000} y={345} parts={[[T`\text{square:}`, wf(scene, 1, 'square')], [T`90^\circ`, s90]]} />
      <EqSplit x={1000} y={430} parts={[[T`\text{triangle:}`, wf(scene, 2, 'triangle')], [T`60^\circ`, s60]]} />
      <EqSplit x={1370} y={430} parts={[[T`(180^\circ \div 3)`, wf(scene, 2, 'one')]]} />
      <EqSplit x={1000} y={550} parts={[[T`108^\circ + 90^\circ + 60^\circ =`, wf(scene, 3, 'together')], [T`258^\circ`, wf(scene, 3, 'fifty-eight')]]} />
      <EqSplit x={1000} y={650} parts={[[T`360^\circ - 258^\circ =`, sgap], [T`102^\circ`, s102]]} />
    </>
  );
};

const Iso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const tkF = wf(scene, 1, 'f'), tkA = wf(scene, 1, 'a'), tkC = wf(scene, 1, 'c'), tkH = wf(scene, 1, 'h');
  const isoS = wf(scene, 2, 'isosceles');
  const arcF = wf(scene, 2, 'f', 0, 1), arcH = wf(scene, 2, 'h', 0, 1);
  const tk = (p: V, q: V, s: number) => <Tick p={p} q={q} color={VIO} o={ease(f, s, 8)} len={20} w={6} t={0.35} />;
  return (
    <>
      <Fig>
        <Ang v={B} a={H} b={F} r={RW} color={GAPC} fill={0.2} labels={[['102°', 0, GAPC], ['', L5, GAPC]]} lr={108} ldx={-8} noarc />
        <polygon points={pstr([B, F, H])} fill={GRN} fillOpacity={0.14 * ease(f, isoS, 12)} />
        <Glow pts={[A, B]} s={wf(scene, 0, 'triangle')} color={VIO} line />
        <Glow pts={[B, Cc]} s={wf(scene, 0, 'square')} color={AMB} line />
        {tk(B, F, tkF)}{tk(B, A, tkA)}{tk(B, Cc, tkC)}{tk(B, H, tkH)}
        <Ang v={F} a={B} b={H} r={60} color={GRN} fill={0.25} labels={[['?', arcF, GRN], ['39°', L5, OK]]} lr={f >= L5 ? 165 : 104} start={arcF} s={f >= L5 ? 1 : 1.25} />
        <Ang v={H} a={B} b={F} r={60} color={GRN} fill={0.25} labels={[['?', arcH, GRN], ['39°', L5, OK]]} lr={f >= L5 ? 112 : 104} ldy={f >= L5 ? 6 : 0} start={arcH} s={f >= L5 ? 1 : 1.25} />
      </Fig>
      <Label x={1000} y={155} start={wf(scene, 0, 'triangle')} color={VIO}>AB: shared with the triangle</Label>
      <Label x={1000} y={225} start={wf(scene, 0, 'square')} color="#b86e00">BC: shared with the square</Label>
      <EqSplit x={1000} y={320} parts={[['BF', tkF], ['= BA', tkA], ['= BC', tkC], ['= BH', tkH]]} />
      <Chip x={1000} y={410} start={isoS} color={GRN} soft>isosceles</Chip>
      <EqSplit x={1000} y={510} parts={[[T`180^\circ\;-`, wf(scene, 3, 'one')], [T`102^\circ =`, wf(scene, 3, 'one', 0, 1) - 2], [T`78^\circ`, wf(scene, 3, 'seventy-eight')]]} />
      <EqSplit x={1000} y={610} parts={[[T`78^\circ \div 2 =`, wf(scene, 3, 'split')]]} />
      <AnsBox x={1310} y={604} start={wf(scene, 3, 'split')} fillAt={L5} value="39°" w={200} />
      <ChoiceRow x={1000} y={725} start={-100} greenAt={L5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: the triangle FBH alone, drawn true to scale ----------
const TB: V = [560, 250], TF: V = [233.6, 514.3], TH: V = [886.4, 514.3], TM: V = [560, 514.3];
const TL: Record<string, V> = { B: [0, -54], F: [-54, 8], H: [54, 8] };
const HalfTri: React.FC<{ dx?: number; fold?: number; mirror?: number; halves?: number; dots?: boolean; children?: React.ReactNode; tint?: number; letters?: string }> = ({ dx = 0, fold, mirror = 0, halves = 0, dots = true, children, tint = 0.12, letters = 'BFH' }) => (
  <FigCtx.Provider value={1}>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${dx} 0)`}>
        <defs><clipPath id="hl"><rect x={0} y={0} width={560} height={1080} /></clipPath><clipPath id="hr"><rect x={560} y={0} width={1360} height={1080} /></clipPath></defs>
        {fold === undefined ? (
          <polygon points={pstr([TB, TF, TH])} fill={GRN} fillOpacity={tint} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        ) : (
          <>
            <g clipPath="url(#hr)"><polygon points={pstr([TB, TF, TH])} fill={GRN} fillOpacity={tint} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
            <g transform={`translate(560 0) scale(${fold} 1) translate(-560 0)`}><g clipPath="url(#hl)"><polygon points={pstr([TB, TF, TH])} fill={AMB} fillOpacity={0.3} stroke={AMB} strokeWidth={5} strokeLinejoin="round" /></g></g>
          </>
        )}
        {mirror > 0.01 && <line x1={TB[0]} y1={TB[1]} x2={TM[0]} y2={TB[1] + (TM[1] - TB[1]) * mirror} stroke={MUT} strokeWidth={5} strokeDasharray="14 10" />}
        {children}
        {dots && letters.split('').map((n) => <ST key={n} x={(n === 'B' ? TB : n === 'F' ? TF : TH)[0] + TL[n][0]} y={(n === 'B' ? TB : n === 'F' ? TF : TH)[1] + TL[n][1]} color={INK}>{n}</ST>)}
        {halves > 0 && <ST x={TM[0]} y={TM[1] + 54} color={INK} o={halves}>M</ST>}
      </g>
    </svg>
  </FigCtx.Provider>
);
const sqMark = (c: V, a: V, b: V, s = 34, color = INK, o = 1) => {
  const ua = unit(c, a), ub = unit(c, b);
  const p1 = [c[0] + ua[0] * s, c[1] + ua[1] * s], p2 = [c[0] + (ua[0] + ub[0]) * s, c[1] + (ua[1] + ub[1]) * s], p3 = [c[0] + ub[0] * s, c[1] + ub[1] * s];
  return <polyline points={`${p1} ${p2} ${p3}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const mid = wf(scene, 0, 'middle'), mir = wf(scene, 1, 'mirror');
  const s51 = wf(scene, 2, 'fifty-one'), s39 = L5;
  const fS = mir + 6;
  const sx = f < fS ? 1 : f < fS + 22 ? interpolate(f, [fS, fS + 22], [1, -1], clamp) : f < fS + 46 ? -1 : interpolate(f, [fS + 46, fS + 68], [-1, 1], clamp);
  const folding = f >= fS && f < fS + 68;
  const tkF = wf(scene, 1, 'b', 0, 0) + 12, tkH = wf(scene, 1, 'b', 0, 1) + 12;
  const tk = (p: V, q: V, s: number) => <Tick p={p} q={q} color={VIO} o={ease(f, s, 8)} len={22} w={6} />;
  const right = wf(scene, 3, 'right');
  return (
    <>
      <HalfTri dx={0} fold={folding ? sx : undefined} mirror={ease(f, wf(scene, 0, 'line'), 36)} halves={ease(f, mid, 10)}>
        {tk(TB, TF, tkF)}{tk(TB, TH, tkH)}
        {f >= wf(scene, 1, 'square') && sqMark(TM, TB, TH, 34, INK, ease(f, wf(scene, 1, 'square'), 8))}
        <polygon points={pstr([TF, TB, TM])} fill={AMB} fillOpacity={0.2 * ease(f, right, 12)} />
        <Ang v={TB} a={TF} b={TM} r={90} color={GRN} fill={0.3} labels={[['51°', s51, INK]]} lr={150} start={s51} ldx={-10} noarc />
        <Ang v={TB} a={TM} b={TH} r={90} color={GRN} fill={0.3} labels={[['51°', s51, INK]]} lr={150} start={s51} ldx={10} noarc />
        <Ang v={TF} a={TB} b={TM} r={70} color={GRN} fill={0.3} labels={[['?', right + 80, GRN], ['39°', s39, OK]]} lr={160} start={right + 80} s={1.15} />
      </HalfTri>
      <Label x={1000} y={160} start={mid}>M: the middle of FH</Label>
      <EqSplit x={1000} y={245} parts={[['BF', tkF], ['= BH', tkH]]} />
      <EqSplit x={1000} y={345} parts={[[T`102^\circ \div 2 =`, wf(scene, 2, 'one')], [T`51^\circ`, s51]]} />
      <EqSplit x={1000} y={445} parts={[[T`90^\circ\;-`, wf(scene, 3, 'ninety')], [T`51^\circ =`, wf(scene, 3, 'fifty-one')]]} />
      <AnsBox x={1385} y={439} start={wf(scene, 3, 'fifty-one')} fillAt={L5} value="39°" w={200} />
      <ChoiceRow x={1000} y={580} start={-100} greenAt={L5} />
      <Chip x={1000} y={700} start={wf(scene, 5, 'when')} color={VIO} soft>when? right triangles</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ v: string; s: number; e: number; strike?: number }> = ({ v, s, e, strike = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <div style={{ position: 'absolute', left: 930, top: 170, opacity: ease(f, s, 8) * (1 - ease(f, e - 8, 8)), transform: `scale(${pop(f, s)})`, transformOrigin: '0 50%' }}>
      <div style={{ position: 'relative', display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900 }}>
        {v}
        {f >= strike && <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, background: '#fff', borderRadius: 4, transform: 'rotate(-6deg)', opacity: ease(f, strike, 6) }} />}
      </div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const t1 = [L(0), L(1)], t2 = [L(1), L(2)], t3 = [L(2), L(5)], t4 = [L(5), INF];
  const TX = 930; // the 132 row needs the width
  const w = (a: number[], c: React.ReactNode) => <Win from={a[0]} to={a[1]}>{c}</Win>;
  const s108 = wf(scene, 3, 'one', 0, 1);
  const top = wf(scene, 4, 'gap');
  const topC = f >= top ? OK : RED;
  return (
    <>
      {/* 51: half triangle, 51 at B, arrow to F */}
      {w(t1, <>
        <HalfTri dx={-60} mirror={1} halves={1}>
          <Ang v={TB} a={TF} b={TM} r={90} color={RED} fill={0.25} labels={[['51°', wf(scene, 0, 'fifty-one'), RED]]} lr={150} start={wf(scene, 0, 'fifty-one')} noarc ldx={-10} />
          <g opacity={ease(f, wf(scene, 0, 'angle'), 10)}><line x1={452} y1={420} x2={392} y2={452} stroke={RED} strokeWidth={6} strokeLinecap="round" /><polygon points="372,463 402,466 388,440" fill={RED} /></g>
          <Ang v={TF} a={TB} b={TM} r={60} color={GRN} fill={0.2} labels={[['?', wf(scene, 0, 'angle'), GRN]]} lr={120} start={wf(scene, 0, 'angle')} s={1.15} />
        </HalfTri>
      </>)}
      {/* 102: the gap at B */}
      {w(t2, <>
        <Fig>
          <Ang v={B} a={H} b={F} r={RW} color={RED} fill={0.25} labels={[['102°', wf(scene, 1, 'one'), RED]]} lr={108} ldx={-8} start={wf(scene, 1, 'whole') - 20} noarc />
        </Fig>
      </>)}
      {/* 36: pentagon corner as the top angle */}
      {w(t3, <>
        <HalfTri dx={-60}>
          <Ang v={TB} a={TF} b={TH} r={80} color={topC} fill={0.28} labels={[['108°', s108, RED], ['gap', top, OK]]} lr={150} start={wf(scene, 2, 'top') } noarc />
          <Ang v={TF} a={TB} b={TH} r={60} color={GRN} fill={0.2} labels={[['?', wf(scene, 2, 'top'), GRN]]} lr={120} start={wf(scene, 2, 'top')} s={1.15} />
        </HalfTri>
      </>)}
      {/* 24: square corner counted as 60 */}
      {w(t4, <>
        <Fig>
          <Ang v={B} a={A} b={Cc} r={RW} color={MUT} fill={0.3} labels={[['108°', wf(scene, 6, 'makes'), INK]]} lr={92} start={wf(scene, 5, 'sixty') - 30} noarc />
          <Ang v={B} a={F} b={A} r={RW} color={VIO} fill={0.3} labels={[['60°', wf(scene, 5, 'sixty') - 30, INK]]} lr={112} start={wf(scene, 5, 'sixty') - 30} noarc />
          <Ang v={B} a={Cc} b={H} r={RW} color={f >= wf(scene, 6, 'ninety') ? OK : RED} fill={0.3} labels={[['60°', wf(scene, 5, 'sixty'), RED], ['90°', wf(scene, 6, 'ninety'), OK]]} lr={100} start={wf(scene, 5, 'sixty')} noarc />
        </Fig>
      </>)}
      <TrapHead v="51°" s={t1[0]} e={t1[1]} strike={wf(scene, 0, 'not')} />
      <TrapHead v="102°" s={t2[0]} e={t2[1]} strike={wf(scene, 1, 'not')} />
      <TrapHead v="36°" s={t3[0]} e={t3[1]} strike={wf(scene, 4, 'not')} />
      <TrapHead v="24°" s={t4[0]} e={INF} strike={wf(scene, 6, 'but')} />
      <Win from={t1[0]} to={t1[1]}>
        <EqSplit x={TX} y={290} parts={[[T`102^\circ \div 2 =`, wf(scene, 0, 'one')], [T`51^\circ`, wf(scene, 0, 'one') + 8]]} />
        <Label x={TX} y={420} start={wf(scene, 0, "that's")} size={48}>an angle at B, not at F</Label>
      </Win>
      <Win from={t2[0]} to={t2[1]}>
        <Label x={TX} y={290} start={wf(scene, 1, 'whole')} size={48}>the whole gap at B</Label>
        <Label x={TX} y={380} start={wf(scene, 1, 'step')} size={48} color={MUT}>a step on the way</Label>
      </Win>
      <Win from={t3[0]} to={t3[1]}>
        <Label x={TX} y={290} start={wf(scene, 2, "pentagon's")} size={48}>top angle = pentagon corner?</Label>
        <EqSplit x={TX} y={400} parts={[[T`180^\circ - 108^\circ =`, wf(scene, 3, 'one')], [T`72^\circ`, wf(scene, 3, 'seventy-two')]]} color={RED} />
        <EqSplit x={TX} y={500} parts={[[T`72^\circ \div 2 =`, wf(scene, 3, 'half')], [T`36^\circ`, wf(scene, 3, 'thirty-six')]]} color={RED} />
        <Label x={TX} y={620} start={top} size={48} color={OK}>the top angle is the gap at B</Label>
      </Win>
      <Win from={t4[0]}>
        <Label x={TX} y={290} start={wf(scene, 5, 'counted')} size={48}>square corner = 60°?</Label>
        <EqSplit x={TX} y={380} parts={[[T`360^\circ - 108^\circ - 60^\circ - 60^\circ =`, wf(scene, 6, 'makes')], [T`132^\circ`, wf(scene, 6, 'one')]]} color={RED} />
        <EqSplit x={TX} y={470} parts={[[T`180^\circ - 132^\circ =`, wf(scene, 6, 'half')], [T`48^\circ`, wf(scene, 6, 'forty-eight')]]} color={RED} />
        <EqSplit x={TX} y={560} parts={[[T`48^\circ \div 2 =`, wf(scene, 6, 'forty-eight') + 10], [T`24^\circ`, wf(scene, 6, 'twenty-four', 0, 0)]]} color={RED} />
        <Label x={TX} y={680} start={wf(scene, 6, 'but')} size={48} color={OK}>a square corner is{f >= wf(scene, 6, 'ninety') ? ' 90°' : ''}</Label>
      </Win>
    </>
  );
};

// ---------- variant: a hexagon in the middle ----------
const VA: V = [1212, 577], VB: V = [1435, 577], VC: V = [1547, 423], VD: V = [1435, 268], VE: V = [1212, 268], VF: V = [1100, 423], VG: V = [1323, 732], VI: V = [1628, 667], VH: V = [1740, 512];
const VPT: Record<string, V> = { A: VA, B: VB, C: VC, D: VD, E: VE, F: VF, G: VG, H: VH, I: VI };
const VOFF: Record<string, V> = { A: [-32, 45], B: [-36, -36], C: [58, -12], D: [32, -45], E: [-32, -45], F: [-58, 0], G: [0, 54], H: [54, -14], I: [10, 54] };
const HEX: V[] = [VA, VB, VC, VD, VE, VF];
const VarFig: React.FC<{ dx?: number; children?: React.ReactNode }> = ({ dx = 0, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <g transform={`translate(${dx} 0)`}>
      <polygon points={pstr(HEX)} fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={pstr([VA, VB, VG])} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={pstr([VB, VC, VH, VI])} fill={AMB} fillOpacity={0.12} stroke={AMB} strokeWidth={5} strokeLinejoin="round" />
      <line x1={VG[0]} y1={VG[1]} x2={VI[0]} y2={VI[1]} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {children}
      {Object.keys(VPT).map((n) => <ST key={n} x={VPT[n][0] + VOFF[n][0]} y={VPT[n][1] + VOFF[n][1]} color={INK} start={-100}>{n}</ST>)}
      <NoScale at={[1370, 805]} />
    </g>
  </svg>
);
const VQ: React.FC<{ w: number; x?: number; y?: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ w, x = 60, y = 140, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const K = (t: string) => <Tex tex={t} size={48} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      {K('ABCDEF')} is a {mk(m1, 'regular hexagon')}. {mk(m2, <>Equilateral triangle {K('ABG')} and square {K('BCHI')}</>)} are drawn outside it. What is {mk(m3, K(T`\angle BGI`))} in degrees?
    </div>
  );
};
const VTarget: React.FC<{ labels?: [string, number, string?][]; start?: number }> = ({ labels = [['?', 0]], start = 0 }) => (
  <Ang v={VG} a={VB} b={VI} r={55} color={AMB} fill={0.25} labels={labels} lr={104} start={start} s={1.25} />
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarFig><VTarget /></VarFig>
    <VQ w={900} start={-100} m1={wf(scene, 0, 'hexagon')} m2={wf(scene, 1, 'equilateral')} m3={wf(scene, 2, 'angle')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig dx={-355}><VTarget /></VarFig>
    <VQ x={40} w={600} start={-100} />
    <Countdown scene={scene} seconds={5} x={1680} y={600} tick={TICK} label={<span style={{ fontSize: 56 }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></span>} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const t0 = wf(scene, 0, 'turn'), seg = 8;
  const sx = wf(scene, 0, 'sixty'), s120 = wf(scene, 0, 'one');
  const tk = wf(scene, 1, 'take');
  const R = 80;
  const gapS = wf(scene, 1, 'ninety', 0, 1);
  const g90 = f >= L5 ? OK : AMB;
  const tkT = (p: V, q: V, s: number) => <Tick p={p} q={q} color={VIO} o={ease(f, s, 8)} len={18} w={6} t={0.3} />;
  return (
    <>
      <VarFig>
        <Turns verts={HEX} t0={t0} seg={seg} fade={ease(f, tk - 20, 20)} />
        <Ang v={VB} a={VA} b={VC} r={R} color={MUT} fill={0.3} start={wf(scene, 1, 'one')} noarc />
        <Ang v={VB} a={VG} b={VA} r={R} color={VIO} fill={0.3} start={wf(scene, 1, 'sixty')} noarc />
        <Ang v={VB} a={VC} b={VI} r={R} color={AMB} fill={0.3} start={wf(scene, 1, 'ninety')} noarc />
        <Ang v={VB} a={VI} b={VG} r={R} color={GRN} fill={0.3} start={gapS} noarc />
        {f >= wf(scene, 2, 'square') && sqMark(VB, VI, VG, 34, INK, ease(f, wf(scene, 2, 'square'), 8))}
        {tkT(VB, VG, wf(scene, 2, 'b', 0, 0) + 10)}{tkT(VB, VI, wf(scene, 2, 'i') + 4)}
        <Ang v={VG} a={VB} b={VI} r={55} color={g90} fill={0.3} labels={[['?', 0, AMB], ['45°', L5, OK]]} lr={f >= L5 ? 135 : 105} ldy={f >= L5 ? 6 : 0} s={f >= L5 ? 1 : 1.15} />
        <Ang v={VI} a={VB} b={VG} r={55} color={g90} fill={0.3} labels={[['?', wf(scene, 3, 'two') + 20, AMB], ['', L5, OK]]} lr={100} start={wf(scene, 3, 'two') + 20} s={1.15} />
      </VarFig>
      <VQ w={900} start={-100} />
      <EqSplit x={60} y={480} parts={[[T`360^\circ \div 6 =`, wf(scene, 0, 'sixty') - 10], [T`60^\circ`, sx]]} end={tk} />
      <EqSplit x={60} y={570} parts={[[T`180^\circ - 60^\circ =`, wf(scene, 0, 'so')], [T`120^\circ`, s120]]} end={tk} />
      <EqSplit x={60} y={480} parts={[[T`360^\circ`, tk], [T`-\;120^\circ`, wf(scene, 1, 'one')], [T`-\;60^\circ`, wf(scene, 1, 'sixty')], [T`-\;90^\circ`, wf(scene, 1, 'ninety')], [T`=\;90^\circ`, gapS]]} />
      <EqSplit x={60} y={570} parts={[[T`180^\circ - 90^\circ =`, wf(scene, 3, 'share')], [T`90^\circ`, wf(scene, 3, 'ninety')]]} />
      <EqSplit x={60} y={660} parts={[[T`90^\circ \div 2 =`, wf(scene, 3, 'each')]]} />
      <AnsBox x={370} y={654} start={wf(scene, 3, 'each')} fillAt={L5} value="45°" w={200} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const wedge = [[0, 108, MUT], [108, 198, AMB], [198, 258, VIO], [258, 360, GRN]] as const;
  const gs = wf(scene, 0, 'gap');
  return (
    <>
      <Scr>
        {wedge.map(([a, b, col], i) => {
          const o = ease(f, wf(scene, 0, 'make') + i * 6, 8) * (1 - ease(f, L2 - 6, 6));
          const grow = i === 3 ? pulse(f, gs, 40) * 10 : 0;
          return <path key={i} d={wedgeD([420, 470], -90 + a, -90 + b, 150 + grow)} fill={col} fillOpacity={0.6 * o} stroke="#fff" strokeWidth={6} opacity={o} />;
        })}
      </Scr>
      <Label x={700} y={290} start={wf(scene, 0, 'angles')} end={L2} w={1100} size={64} weight={900}>Angles around a shared corner make one full turn.</Label>
      <Label x={700} y={540} start={gs} end={L2} size={72} weight={900} color={GRN}>So find the gap!</Label>
      <Chip x={380} y={250} start={wf(scene, 1, 'two')} end={INF} color={VIO} soft size={60}>two equal sides</Chip>
      <Label x={380} y={400} start={wf(scene, 1, 'base')} w={1300} size={64} weight={900}>equal base angles</Label>
      <Eq x={380} y={520} start={wf(scene, 1, 'one')} tex={T`\dfrac{180^\circ - \text{gap}}{2}`} size={72} />
      <Win from={wf(scene, 1, 'two')} to={at(scene, 2)}>
        <HalfTri dx={800} dots={false}>
          <Tick p={TB} q={TF} /><Tick p={TB} q={TH} />
          <Ang v={TB} a={TF} b={TH} r={80} color={GRN} fill={0.3} labels={[['gap', wf(scene, 1, 'gap')]]} lr={118} noarc />
          <Ang v={TF} a={TB} b={TH} r={80} color={VIO} fill={0.3} start={wf(scene, 1, 'base')} />
          <Ang v={TH} a={TB} b={TF} r={80} color={VIO} fill={0.3} start={wf(scene, 1, 'base')} />
        </HalfTri>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you next time!" />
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure with a teal "?" at F. No answer, no values, no ticks.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Tip to', <span key="u" style={{ color: RED }}>Tip</span>]}>
    <svg width={610} height={660} viewBox="165 105 760 820">
      <polygon points={pstr(PTS)} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <polygon points={pstr([A, B, F])} fill={VIO} fillOpacity={0.18} stroke={VIO} strokeWidth={10} strokeLinejoin="round" />
      <polygon points={pstr(SQP)} fill={AMB} fillOpacity={0.18} stroke={AMB} strokeWidth={10} strokeLinejoin="round" />
      <line x1={F[0]} y1={F[1]} x2={H[0]} y2={H[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={wedgeD(F, dirDeg(F, B), dirDeg(F, H), 95)} fill={GRN} fillOpacity={0.5} stroke={GRN} strokeWidth={10} strokeLinejoin="round" />
      <text x={F[0] + 115} y={F[1] - 117} fontSize={84} fontWeight={900} fill={GRN} stroke="#fff" strokeWidth={12} paintOrder="stroke" textAnchor="middle" dominantBaseline="central">?</text>
      {Object.keys(PT).map((n) => <text key={n} x={PT[n][0] + OFF[n][0] * 1.15} y={PT[n][1] + OFF[n][1] * 1.15} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">{n}</text>)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
