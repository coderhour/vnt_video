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

export const SLUG = '2026-12-14-pentagon-angle-at-f';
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

// ---------- geometry (px on the 1920x1080 frame; F is drawn OFF-SCALE on purpose) ----------
type V = [number, number];
const A: V = [370, 760], B: V = [670, 760], Cc: V = [762.7, 474.7], D: V = [520, 298.3], E: V = [277.3, 474.7], F: V = [520, 526];
const O: V = [520, 553.5];
const PTS: V[] = [A, B, Cc, D, E];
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

const Geo: React.FC<{ pent?: number; tri?: number; segs?: number; fd?: number; tint?: boolean }> = ({ pent = 1, tri = 1, segs = 1, fd, tint }) => (
  <>
    <polygon points={pstr(PTS)} fill={tint ? 'none' : '#fff'} fillOpacity={pent} stroke={tint ? AMB : INK} strokeOpacity={pent} strokeWidth={tint ? 6 : 4} strokeLinejoin="round" />
    <polygon points={pstr([A, B, F])} fill={tint ? AMB : VIO} fillOpacity={(tint ? 0.2 : 0.12) * tri} stroke={tint ? AMB : VIO} strokeOpacity={tri} strokeWidth={5} strokeLinejoin="round" />
    <line x1={F[0]} y1={F[1]} x2={Cc[0]} y2={Cc[1]} stroke={tint ? AMB : INK} strokeWidth={5} strokeLinecap="round" opacity={segs} />
    <line x1={F[0]} y1={F[1]} x2={D[0]} y2={D[1]} stroke={tint ? AMB : INK} strokeWidth={5} strokeLinecap="round" opacity={fd ?? segs} />
  </>
);

const Labels: React.FC<{ show?: string; o?: number; fo?: number }> = ({ show = 'ABCDEF', o = 1, fo }) => {
  const u = useU();
  const names: [string, V][] = [['A', A], ['B', B], ['C', Cc], ['D', D], ['E', E]];
  return (
    <>
      {names.filter(([n]) => show.includes(n)).map(([n, p]) => {
        const d = unit(O, p);
        return <ST key={n} x={p[0] + d[0] * 50 * u} y={p[1] + d[1] * 50 * u} color={INK} o={o}>{n}</ST>;
      })}
      {show.includes('F') && <ST x={F[0] - 28 * u} y={F[1] + 12 * u} anchor="end" color={INK} o={fo ?? o}>F</ST>}
    </>
  );
};

type FigP = {
  z?: number; rx?: number; ry?: number; tx?: number; ty?: number;
  pent?: number; tri?: number; segs?: number; fd?: number; labels?: string; lab?: number; flab?: number;
  clipY?: number; fold?: number; // scaleX of the folded left half (undefined = no fold)
  ticks?: number; pticks?: number; parcs?: number;
  children?: React.ReactNode;
};
/** The shared pentagon + triangle figure. Overlays (children) are in figure coordinates. */
const Fig: React.FC<FigP> = ({ z = 1, rx = 520, ry = 530, tx = 520, ty = 530, pent = 1, tri = 1, segs = 1, fd, labels = 'ABCDEF', lab = 1, flab, fold, clipY, ticks = 0, pticks = 0, parcs = 0, children }) => (
  <FigCtx.Provider value={1 / z}>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <clipPath id="cR"><rect x={520} y={0} width={1500} height={1080} /></clipPath>
        <clipPath id="cS"><rect x={0} y={0} width={1920} height={clipY ?? 1080} /></clipPath>
        <clipPath id="cL"><rect x={-500} y={0} width={1020} height={1080} /></clipPath>
      </defs>
      <g clipPath="url(#cS)"><g transform={`translate(${tx} ${ty}) scale(${z}) translate(${-rx} ${-ry})`}>
        {fold === undefined ? (
          <Geo pent={pent} tri={tri} segs={segs} fd={fd} />
        ) : (
          <>
            <g clipPath="url(#cR)"><Geo pent={pent} tri={tri} segs={segs} fd={fd} /></g>
            <g transform={`translate(520 0) scale(${fold} 1) translate(-520 0)`}><g clipPath="url(#cL)"><Geo tint /></g></g>
          </>
        )}
        {/* pentagon side ticks (double) and equal corner arcs */}
        {parcs > 0.001 && PTS.map((p, i) => {
          const pr = PTS[(i + 4) % 5], nx = PTS[(i + 1) % 5];
          return <path key={i} d={arcD(p, dirDeg(p, pr), dirDeg(p, nx), 42)} fill="none" stroke={MUT} strokeWidth={6} strokeLinecap="round" opacity={parcs} />;
        })}
        {pticks > 0.001 && PTS.map((p, i) => <Tick key={i} p={p} q={PTS[(i + 1) % 5]} t={i === 0 ? 0.8 : 0.5} n={2} color={INK} o={pticks} len={20} w={5} />)}
        {ticks > 0.001 && (
          <>
            <Tick p={A} q={B} t={i0} color={VIO} o={ticks} />
            <Tick p={B} q={F} color={VIO} o={ticks} />
            <Tick p={F} q={A} color={VIO} o={ticks} />
          </>
        )}
        {children}
        <Labels show={labels} o={lab} fo={flab} />
      </g></g>
    </svg>
  </FigCtx.Provider>
);
const i0 = 0.28; // where the triangle's tick sits on AB (the pentagon's double tick takes the middle)

/** Screen-space SVG layer (pie icons etc). */
const Scr: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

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
const QuillTag: React.FC<{ x: number; y: number; start: number; end?: number; mark?: 'x' }> = ({ x, y, start, end = INF, mark }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `4px dashed ${MUT}`, borderRadius: 999, padding: '4px 26px 4px 18px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 12}px)` }}>
      <Corner90 />
      Quill: square corner?
      {mark === 'x' && <span style={{ color: RED, fontWeight: 900 }}>✗</span>}
    </div>
  );
};

// ---------- question card and the choice chips (no letters: A-E name the points) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 980, y = 310, w, start = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const K = (t: string) => <Tex tex={t} size={48} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      {K('ABCDE')} is a {mk(m1, 'regular pentagon')}. Point {K('F')} inside it makes {mk(m2, <>triangle {K('ABF')} equilateral</>)}. What is the measure of {mk(m3, K(T`\angle CFD`))}?
    </div>
  );
};
const CHOICES = ['66°', '72°', '78°', '84°', '96°'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number; end?: number }> = ({ x, y, start = 0, pulses = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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

/** The CFD target arc at F. */
const Target: React.FC<{ labels?: [string, number, string?][]; start?: number; end?: number; o?: number; fill?: number }> = ({ labels = [['?', 0]], start = 0, end = INF, o = 1, fill = 0.22 }) => (
  <Ang v={F} a={Cc} b={D} r={55} color={AMB} fill={fill} labels={labels} lr={104} s={1.25} start={start} end={end} o={o} italic={labels[0][0] === 'x'} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const sq = wf(scene, 0, 'square');
  return (
    <>
      <Fig><Target /></Fig>
      <QuillTag x={980} y={118} start={sq} />
      <Chip x={980} y={212} start={wf(scene, 0, 'bigger')} color={GRN} soft>bigger</Chip>
      <Chip x={1230} y={212} start={wf(scene, 0, 'smaller')} color={VIO} soft>smaller</Chip>
      <Chip x={1520} y={212} start={wf(scene, 0, 'smaller') + 15} color={AMB}>Guess first!</Chip>
      <QCard w={900} start={100} />
      <ChoiceRow x={980} y={650} start={150} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eq = wf(scene, 1, 'equilateral');
  const ch = ['sixty-six', 'seventy-two', 'seventy-eight', 'eighty-four', 'ninety-six'].map((w) => wf(scene, 2, w));
  return (
    <>
      <Fig ticks={ease(f, eq, 10)}><Target /></Fig>
      <QCard w={900} start={-100} m1={wf(scene, 0, 'regular')} m2={wf(scene, 1, 'triangle')} m3={wf(scene, 2, 'angle')} />
      <ChoiceRow x={980} y={650} start={-100} pulses={ch} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reg = wf(scene, 0, 'regular'), eqs = wf(scene, 0, 'equilateral');
  const goal = wf(scene, 1, 'we');
  const pulse = (s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 40)));
  const gf = wf(scene, 1, 'between');
  return (
    <>
      <Fig ticks={1} pticks={ease(f, wf(scene, 0, 'five', 0, 0) + 10, 12)} parcs={ease(f, wf(scene, 0, 'five', 0, 1), 12)}>
        <Target />
        {f >= gf && (
          <>
            <line x1={F[0]} y1={F[1]} x2={Cc[0]} y2={Cc[1]} stroke={AMB} strokeWidth={5 + 9 * pulse(gf)} strokeLinecap="round" opacity={0.9} />
            <line x1={F[0]} y1={F[1]} x2={D[0]} y2={D[1]} stroke={AMB} strokeWidth={5 + 9 * pulse(wf(scene, 1, 'f', 0, 2))} strokeLinecap="round" opacity={0.9} />
          </>
        )}
      </Fig>
      <Label x={980} y={150} start={0} size={56} weight={900} color={GRN}>What we know</Label>
      <Label x={980} y={240} start={reg} w={860} size={48}><span style={{ color: INK, fontWeight: 900 }}>Regular:</span> 5 equal sides, 5 equal corners</Label>
      <Label x={980} y={400} start={eqs} w={900} size={48}><span style={{ color: VIO, fontWeight: 900 }}>Equilateral:</span> 3 equal sides</Label>
      <Label x={980} y={560} start={goal} w={900} size={48}><span style={{ color: AMB, fontWeight: 900 }}>Goal:</span> ∠CFD, the angle between FC and FD</Label>
      <Win from={wf(scene, 1, 'square')}>
        <div style={{ position: 'absolute', left: 980, top: 700, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800 }}>
          <Corner90 size={64} /> <span style={{ color: MUT }}>square corner?</span>
        </div>
      </Win>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig z={0.65} tx={300} ty={470}><Target /></Fig>
    <QCard x={560} y={190} w={780} start={-100} />
    <ChoiceRow x={560} y={600} start={-100} />
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} label={<span style={{ fontSize: 56 }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></span>} />
  </>
);

// ---------- solution 1: a full turn ----------
const VERT: V[] = [A, B, Cc, D, E, A];
const WALK_T0 = 96, WALK_SEG = 14.4;
const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // walker position along the outline
  const t = Math.min(5, Math.max(0, (f - WALK_T0) / WALK_SEG));
  const k = Math.min(4, Math.floor(t));
  const wp = mix(VERT[k], VERT[k + 1], t - k);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const tri = 0.15 + 0.0 * f;
  const turns = [1, 2, 3, 4, 5].map((j) => {
    const v = VERT[j], din = unit(VERT[j - 1], v), dout = unit(v, j < 5 ? VERT[j + 1] : B);
    return { j, v, din, dout, arr: WALK_T0 + WALK_SEG * j };
  });
  const gather = ease(f, L2 + 40, 20);
  const pieStart = wf(scene, 1, 'full');
  const wedges = [0, 1, 2, 3, 4];
  const bB = turns[0];
  const ext = (j: number) => { const g = turns[j - 1]; return [dirDeg([0, 0], g.din), dirDeg([0, 0], g.dout)] as [number, number]; };
  const showB = wf(scene, 2, 'corner');
  const cornerLab = [A, B, Cc, D, E].map((p) => mix(p, O, 95 / Math.hypot(O[0] - p[0], O[1] - p[1])));
  const lab108 = wf(scene, 2, 'one', 0, 1);
  return (
    <>
      <Fig tri={tri} segs={0.15} labels="ABCDE" flab={0} >
        {turns.map(({ j, v, din, dout, arr }) => {
          const [a1, a2] = ext(j);
          const d = dlt(a1, a2);
          const p2 = polar(v, a1 + d, 52);
          const tang = a1 + d + (d > 0 ? 90 : -90);
          const tip = polar(p2, tang, 16);
          const bl = polar(p2, tang + 90, 11), br = polar(p2, tang - 90, 11);
          const o = op(f, arr - 6) * (1 - 0.7 * gather);
          return (
            <g key={j} opacity={o}>
              <line x1={v[0]} y1={v[1]} x2={v[0] + din[0] * 95} y2={v[1] + din[1] * 95} stroke={MUT} strokeWidth={4} strokeDasharray="4 9" strokeLinecap="round" />
              <path d={arcD(v, a1, a1 + d, 52)} fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" />
              <polygon points={`${tip[0]},${tip[1]} ${bl[0]},${bl[1]} ${br[0]},${br[1]}`} fill={GRN} />
            </g>
          );
        })}
        {f >= WALK_T0 - 8 && f < WALK_T0 + WALK_SEG * 5 + 20 && <circle cx={wp[0]} cy={wp[1]} r={17} fill={AMB} stroke="#fff" strokeWidth={5} opacity={op(f, WALK_T0 - 8, WALK_T0 + WALK_SEG * 5 + 20)} />}
        {/* corner B: straight line = exterior + interior */}
        <Ang v={B} a={polar(B, 0, 100)} b={polar(B, -72, 100)} r={70} color={GRN} fill={0.28} labels={[['72°', showB + 30, GRN]]} lr={118} start={showB + 24} noarc ldx={26} s={1} />
        <Ang v={B} a={A} b={Cc} r={70} color={VIO} fill={0.25} start={showB + 40} noarc />
        {cornerLab.map((p, i) => <ST key={i} x={p[0]} y={p[1]} color={VIO} start={lab108 + i * 4} s={1}>108°</ST>)}
      </Fig>
      {/* right panel */}
      <Label x={980} y={150} start={wf(scene, 0, 'five')} size={64} weight={900} color={GRN}>turns: 5</Label>
      <EqSplit x={980} y={260} parts={[[T`\text{one full trip} =`, wf(scene, 1, 'full')], [T`360^\circ`, wf(scene, 1, 'three')]]} />
      <EqSplit x={980} y={360} parts={[[T`360^\circ \div 5 =`, wf(scene, 1, 'so')], [T`72^\circ`, wf(scene, 1, 'seventy-two')]]} />
      <Scr>
        {wedges.map((i) => {
          const s = pieStart + 4 + i * 9;
          const a1 = -90 + i * 72, a2 = a1 + 72;
          const o = ease(f, s, 8);
          return <path key={i} d={wedgeD([1740, 340], a1, a2, 96)} fill={i % 2 ? GRN : VIO} fillOpacity={0.55 * o} stroke="#fff" strokeWidth={5} opacity={o} />;
        })}
      </Scr>
      <EqSplit x={980} y={500} parts={[[T`180^\circ -`, wf(scene, 2, 'one')], [T`72^\circ =`, wf(scene, 2, 'seventy-two')], [T`108^\circ`, lab108]]} end={INF} />
      <Chip x={980} y={620} start={wf(scene, 2, 'straight')} color={VIO} soft>a straight line</Chip>
    </>
  );
};

const Iso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = 0.15 + 0.85 * ease(f, 0, 14);
  const s60 = wf(scene, 0, 'sixty'), s108 = wf(scene, 0, 'one'), s48 = wf(scene, 0, 'forty-eight');
  const g = (a: number, b: number) => (f >= a && f < b ? 1 : 0);
  const bf = wf(scene, 1, 'f'), ba = wf(scene, 1, 'a'), bc = wf(scene, 1, 'c');
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const isoS = wf(scene, 2, 'triangle');
  const q = (start: number) => [['?', start] as [string, number]];
  const s66 = wf(scene, 3, 'sixty-six');
  const lines = (a: V, b: V, on: number) => (on ? <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={0.55} /> : null);
  return (
    <>
      <Fig tri={tri} fd={0.35} labels="ABCDEF">
        {f >= L3 && <polygon points={pstr([B, F, Cc])} fill={GRN} fillOpacity={0.18 * ease(f, isoS, 12)} />}
        {/* L1: B's corner splits */}
        <Ang v={B} a={A} b={F} r={90} color={VIO} fill={0.28} labels={[['60°', s60]]} lr={130} start={s60} s={1} />
        <Ang v={B} a={F} b={Cc} r={90} color={GRN} fill={0.28} labels={[['48°', s48]]} lr={132} start={s48} end={L3 + 40} s={1} />
        {lines(B, F, g(bf, ba))}{lines(B, A, g(ba, bc))}{lines(B, Cc, bc && f >= bc && f < L3 ? 1 : 0)}
        <Tick p={B} q={F} color={VIO} o={ease(f, bf, 8)} />
        <Tick p={B} q={A} t={0.75} color={VIO} o={ease(f, ba, 8)} />
        <Tick p={B} q={Cc} color={VIO} o={ease(f, bc, 8)} />
        {/* L3/L4: the two equal angles */}
        <Ang v={F} a={B} b={Cc} r={50} color={GRN} labels={[['?', L3 + 70], ['66°', s66]]} lr={95} start={L3 + 60} s={1} ldx={0} />
        <Ang v={Cc} a={B} b={F} r={50} color={GRN} labels={[['?', L3 + 70], ['66°', s66]]} lr={90} start={L3 + 60} s={1} ldx={-26} />
        <ST x={640} y={548} color={GRN} start={L3 + 74} end={s66} s={1}>=</ST>
      </Fig>
      <EqSplit x={980} y={160} parts={[[T`108^\circ - 60^\circ =`, s108], [T`48^\circ`, s48]]} />
      <EqSplit x={980} y={250} parts={[[T`BF`, bf], [T`= BA`, ba], [T`= BC`, bc]]} />
      <Chip x={980} y={350} start={isoS} color={GRN}>isosceles</Chip>
      <EqSplit x={980} y={470} parts={[[T`180^\circ -`, at(scene, 3)], [T`48^\circ =`, wf(scene, 3, 'forty-eight')], [T`132^\circ`, wf(scene, 3, 'thirty-two', 0)]]} />
      <EqSplit x={980} y={570} parts={[[T`132^\circ \div 2 =`, wf(scene, 3, 'each')], [T`66^\circ`, s66]]} />
    </>
  );
};

// ---------- solution 1: the mirror and the full turn ----------
const WEDGES: { a: V; b: V; color: string; label: string; italic?: boolean }[] = [
  { a: A, b: B, color: VIO, label: '60°' },
  { a: B, b: Cc, color: GRN, label: '66°' },
  { a: Cc, b: D, color: AMB, label: 'x', italic: true },
  { a: D, b: E, color: AMB, label: 'x', italic: true },
  { a: E, b: A, color: GRN, label: '66°' },
];
const WLAB: (V | undefined)[] = [[520, 655], [645, 590], undefined, undefined, [395, 590]];
const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  // fold: line 1 draws the mirror line, the left half flips over it and back
  const lineS = wf(scene, 0, 'line');
  const foldS = wf(scene, 0, 'through') + 8;
  const backS = wf(scene, 1, 'and', 0, 0) + 40; // hold folded through "A lands on B, E lands on C"
  const sx = f < foldS ? 1 : f < backS ? interpolate(f, [foldS, foldS + 24], [1, -1], clamp) : interpolate(f, [backS, backS + 24], [-1, 1], clamp);
  const folding = f >= foldS && f < backS + 24;
  const mirror = ease(f, lineS, 24);
  const pieS = wf(scene, 2, 'full');
  const dim = ease(f, wf(scene, 3, 'take'), 12);
  const pulse = (s: number) => 0.55 + 0.45 * Math.sin(((f - s) / 12) * Math.PI);
  const ansAt = at(scene, 5);
  const wS = wedgeStart(scene);
  const a84 = f >= L6;
  return (
    <>
      <Fig fold={folding ? sx : undefined} ticks={folding ? 0 : 1} labels="ABCDE">
        {mirror > 0.01 && <line x1={520} y1={D[1] - 30 * (1 - mirror)} x2={520} y2={D[1] + (760 - D[1]) * mirror} stroke={MUT} strokeWidth={5} strokeDasharray="14 10" />}
        {/* L2: A<->B, E<->C pairs */}
        {[[A, B, wf(scene, 1, 'b')], [E, Cc, wf(scene, 1, 'c')]].map(([p, q, s], i) => {
          const ss = s as number;
          const o = f >= ss && f < ss + 40 ? Math.sin(Math.PI * (f - ss) / 40) : 0;
          return o > 0.01 ? <g key={i} opacity={o}><circle cx={(p as V)[0]} cy={(p as V)[1]} r={26} fill="none" stroke={AMB} strokeWidth={8} /><circle cx={(q as V)[0]} cy={(q as V)[1]} r={26} fill="none" stroke={AMB} strokeWidth={8} /></g> : null;
        })}
        {/* L2: the mirrored 66 */}
        <Ang v={F} a={A} b={E} r={60} color={GRN} labels={[['66°', wf(scene, 1, 'sixty-six')]]} lr={122} start={wf(scene, 1, 'angle')} end={wS} fill={0.2} />
        {/* L3 on: five wedges at F */}
        {WEDGES.map((w, i) => {
          const s = wS + i * 12;
          const wDim = (i === 0 || i === 1 || i === 4 ? 1 - 0.7 * dim : 1) * (f >= L7 && i !== 2 ? 0 : 1);
          const amber = i === 2 || i === 3;
          const lab: [string, number, string?][] = i === 2 ? [['x', s], [a84 ? '84°' : 'x', L6, OK]] : i === 3 ? [['x', s], ['84°', L6, OK]] : [[w.label, s]];
          return (
            <Ang key={i} v={F} a={w.a} b={w.b} r={135} color={a84 && amber ? OK : w.color} fill={0.38} labels={lab} lr={108} at={WLAB[i]} start={s} o={wDim * (amber ? (f >= L5 && f < L6 ? pulse(L5) : 1) : 1)} noarc s={1.1} italic={false} />
          );
        })}
        <ST x={520} y={566} color={INK} halo="#f6f7fb" hw={10}>F</ST>
        {/* L7: the square corner on top of angle CFD */}
        {f >= L7 && (
          <g opacity={ease(f, L7, 10)}>
            <path d={`M${F[0]} ${F[1] - 150} L${F[0]} ${F[1]} L${F[0] + 150} ${F[1]}`} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 9" strokeLinecap="round" />
            <path d={`M${F[0]} ${F[1] - 34} L${F[0] + 34} ${F[1] - 34} L${F[0] + 34} ${F[1]}`} fill="none" stroke={RED} strokeWidth={5} />
            <ST x={F[0] + 105} y={F[1] + 50} color={RED} start={wf(scene, 6, 'smaller') - 30} s={1}>90°</ST>
          </g>
        )}
      </Fig>
      {/* flash labels during the fold */}
      <Chip x={980} y={250} start={wf(scene, 1, 'b')} end={wf(scene, 1, 'c') + 40} color={AMB}>A lands on B</Chip>
      <Chip x={980} y={340} start={wf(scene, 1, 'c')} end={wf(scene, 1, 'c') + 70} color={AMB}>E lands on C</Chip>
      {/* the pie legend */}
      <Scr>
        {[0, 1, 2, 3, 4].map((i) => {
          const a1 = -90 + [0, 65, 134, 212, 290][i], a2 = -90 + [65, 134, 212, 290, 360][i];
          const o = ease(f, pieS + 6 + i * 8, 8) * (i === 0 || i === 1 || i === 4 ? 1 - 0.6 * dim : 1);
          const col = WEDGES[i].color;
          return <path key={i} d={wedgeD([1750, 390], a1, a2, 100)} fill={col} fillOpacity={0.6 * o} stroke="#fff" strokeWidth={5} opacity={o} />;
        })}
      </Scr>
      <ChoiceRow x={980} y={150} start={0} greenAt={L6} />
      <Label x={1700} y={510} start={wf(scene, 2, 'three')} size={48} weight={900}>360°</Label>
      <EqSplit x={980} y={290} parts={[[T`60^\circ \;+`, wf(scene, 3, 'sixty')], [T`66^\circ \;+`, wf(scene, 3, 'sixty-six')], [T`66^\circ \;=`, wf(scene, 3, 'sixty-six', 0, 1)], [T`192^\circ`, wf(scene, 3, 'ninety-two')]]} end={L7} />
      <EqSplit x={980} y={385} parts={[[T`360^\circ - 192^\circ =`, wf(scene, 3, 'leaving')], [T`168^\circ`, wf(scene, 3, 'sixty-eight')]]} end={L7} />
      <EqSplit x={980} y={500} parts={[[T`168^\circ \div 2 =`, wf(scene, 4, 'half')]]} end={L7} />
      <Win from={0} to={L7}><AnsBox x={1400} y={494} start={wf(scene, 4, 'half')} fillAt={L6} value="84°" /></Win>
      {/* L7 */}
      <EqSplit x={980} y={290} parts={[[T`90^\circ - 84^\circ =`, wf(scene, 6, 'six')], [T`6^\circ`, wf(scene, 6, 'six')]]} />
      <QuillTag x={980} y={400} start={wf(scene, 6, 'not')} mark="x" />
      <Chip x={980} y={520} start={wf(scene, 6, 'smaller')} color={RED} soft>smaller</Chip>
      <Chime start={lineEnd(scene, 5) + L6} />
    </>
  );
};
const wedgeStart = (scene: Scene) => wf(scene, 2, 'around');

// ---------- solution 2: triangle FCD ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zs = wf(scene, 0, 'zoom');
  const e = ease(f, zs, 36);
  const z = 1 + 0.4 * e;
  const rx = 520 + 80 * e, ry = 530 - 97 * e;
  const tx = 520 - 40 * e, ty = 530 - 30 * e;
  const dimv = 1 - 0.85 * e;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const s66 = wf(scene, 1, 'sixty-six'), s42 = wf(scene, 1, 'forty-two'), s54 = wf(scene, 2, 'fifty-four');
  const ans = L5;
  return (
    <>
      <Fig clipY={860} z={z} rx={rx} ry={ry} tx={tx} ty={ty} pent={dimv} tri={dimv * 0.7} segs={1} fd={1} labels="CDF" lab={1} >
        <polygon points={pstr([F, Cc, D])} fill={AMB} fillOpacity={0.2 * e} stroke={INK} strokeOpacity={e} strokeWidth={6} strokeLinejoin="round" />
        {/* at C */}
        <Ang v={Cc} a={B} b={F} r={70} color={GRN} fill={0.3} labels={[['66°', s66]]} lr={118} start={wf(scene, 1, 'angle')} s={1} />
        <Ang v={Cc} a={F} b={D} r={70} color={AMB} fill={0.3} labels={[['42°', s42]]} lr={118} start={s42} end={L5} s={1} />
        {/* at D */}
        <path d={`M520 ${D[1]} L520 ${F[1] + 40}`} stroke={MUT} strokeWidth={5} strokeDasharray="12 9" opacity={ease(f, L3, 12)} />
        <Ang v={D} a={Cc} b={F} r={70} color={AMB} fill={0.3} labels={[['54°', s54]]} lr={118} start={L3 + 40} end={L5} s={1} />
        <Ang v={F} a={Cc} b={D} r={55} color={OK} fill={0.25} labels={[['84°', ans, OK]]} lr={104} start={ans} s={1.1} />
      </Fig>
      <EqSplit x={980} y={160} parts={[[T`108^\circ -`, wf(scene, 1, 'one')], [T`66^\circ =`, s66], [T`42^\circ`, s42]]} />
      <EqSplit x={980} y={250} parts={[[T`108^\circ \div 2 =`, wf(scene, 2, 'one')], [T`54^\circ`, s54]]} />
      <EqSplit x={980} y={345} parts={[[W('triangle:'), wf(scene, 3, 'triangle\'s')], [T`180^\circ`, wf(scene, 3, 'one')]]} />
      <EqSplit x={980} y={430} parts={[[T`42^\circ \;+`, wf(scene, 3, 'forty-two')], [T`54^\circ \;=`, wf(scene, 3, 'fifty-four')], [T`96^\circ`, wf(scene, 3, 'you'), MUT]]} />
      <EqSplit x={980} y={515} parts={[[T`180^\circ - 96^\circ =`, wf(scene, 3, 'get')]]} />
      <AnsBox x={1450} y={508} start={wf(scene, 3, 'get')} fillAt={L5} value="84°" />
      <Win from={wf(scene, 5, 'when')}>
        <div style={{ position: 'absolute', left: 980, top: 630, width: 880, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '12px 36px', fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
          <span style={{ color: VIO }}>When to use it:</span> your angle sits in a triangle whose other angles you can find
        </div>
      </Win>
      <Chime start={lineEnd(scene, 4) + L5} />
    </>
  );
};
const W = (t: string) => <span>{t}</span>;

// ---------- traps ----------
const TCARD_Y = [130, 308, 486, 664];
const TCARD_H = 160;
const TrapCard: React.FC<{ i: number; head: string; start: number; focus: [number, number]; children?: React.ReactNode }> = ({ i, head, start, focus, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= focus[0] && f < focus[1];
  return (
    <div style={{ position: 'absolute', left: 980, top: TCARD_Y[i], width: 880, height: TCARD_H, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (on ? 1 : 0.4), display: 'flex', alignItems: 'center', gap: 28, padding: '0 28px' }}>
      <div style={{ fontSize: 72, fontWeight: 900, color: RED, minWidth: 170 }}>{head}</div>
      <div style={{ flex: 1, position: 'relative', height: '100%' }}>{children}</div>
    </div>
  );
};
const InCard: React.FC<{ y: number; start: number; end?: number; color?: string; strike?: number; children: React.ReactNode }> = ({ y, start, end = INF, color = INK, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color, opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 10}px)`, textDecoration: strike !== undefined && f >= strike ? 'line-through' : 'none', textDecorationThickness: 6 }}>{children}</div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const end = scene.frames;
  const s = (i: number, p: string, sk = 0, n = 0) => wf(scene, i, p, sk, n);
  const fr = (a: number, b: number): [number, number] => [a, b];
  const big = polar(F, 0, 0);
  void big;
  const L1 = L(0), L2 = L(1), L3 = L(2), L4 = L(3), L5 = L(4), L6 = L(5), L7 = L(6);
  const bars = f >= L7;
  return (
    <>
      <Fig tx={470} ty={530} ticks={1} labels="ABCDEF">
        {/* 66: BFC */}
        <Ang v={F} a={B} b={Cc} r={80} color={GRN} fill={0.35} labels={[['66°', s(0, 'sixty-six')]]} lr={118} start={L1 + 4} end={L2} s={1} />
        {/* 72: centre O and its spokes */}
        {f >= L2 && f < L4 && PTS.map((p, i) => <line key={i} x1={O[0]} y1={O[1]} x2={p[0]} y2={p[1]} stroke={MUT} strokeWidth={3.5} strokeDasharray="8 8" opacity={ease(f, s(1, 'center') - 10, 10)} />)}
        {f >= L2 && f < L4 && <circle cx={O[0]} cy={O[1]} r={9} fill={MUT} opacity={ease(f, s(1, 'center') - 10, 10)} />}
        <Ang v={O} a={Cc} b={D} r={95} color={MUT} fill={0.2} labels={[['72°', s(1, 'seventy-two'), MUT]]} lr={150} start={s(1, 'three')} end={L4} s={1} />
        {f >= L3 && f < L4 && (
          <g opacity={ease(f, L3 + 10, 10)}>
            <line x1={O[0] + 40} y1={O[1]} x2={O[0] + 40} y2={F[1] + 6} stroke={VIO} strokeWidth={6} />
            <polygon points={`${O[0] + 40},${F[1] - 8} ${O[0] + 28},${F[1] + 12} ${O[0] + 52},${F[1] + 12}`} fill={VIO} />
          </g>
        )}
        <Ang v={F} a={Cc} b={D} r={120} color={AMB} fill={ease(f, L3 + 20, 10) * 0.3} noarc start={L3} end={L4} />
        {/* 78 */}
        <Ang v={Cc} a={F} b={D} r={60} color={RED} labels={[['48°', s(3, 'forty-eight', 0, 0), RED]]} lr={88} start={s(3, 'copied') + 10} end={L5} s={1} ldx={-6} />
        <Ang v={D} a={Cc} b={F} r={60} color={RED} labels={[['54°', s(3, 'fifty-four'), RED]]} lr={105} start={s(3, 'fifty-four') - 6} end={L5} s={1} />
        <Ang v={Cc} a={F} b={D} r={60} color={OK} labels={[['42°', s(4, 'forty-two'), OK]]} lr={88} start={s(4, 'forty-two') - 4} end={L6} s={1} ldx={-6} />
        <Ang v={D} a={Cc} b={F} r={60} color={OK} labels={[['54°', L5 + 20, OK]]} lr={105} start={L5 + 20} end={L6} s={1} noarc />
        {/* 96 */}
        {f >= L6 && (
          <>
            <Ang v={Cc} a={F} b={D} r={60} color={RED} labels={[['42°', s(5, 'forty-two'), RED]]} lr={88} start={s(5, 'forty-two') - 4} s={1} ldx={-6} o={bars ? 0.35 : 1} />
            <Ang v={D} a={Cc} b={F} r={60} color={RED} labels={[['42°', s(5, 'forty-two'), RED]]} lr={105} start={s(5, 'forty-two') - 4} end={s(6, 'fifty-four') - 2} s={1} />
            <Tick p={F} q={Cc} t={0.3} color={RED} o={ease(f, s(5, 'equaled') + 0, 8)} n={1} />
            <Tick p={F} q={D} t={0.8} color={RED} o={ease(f, s(5, 'equaled') + 0, 8)} n={1} />
            <ST x={450} y={450} color={RED} start={L6 + 6} s={1}>96°</ST>
            {bars && <Ang v={D} a={Cc} b={F} r={60} color={OK} labels={[['54°', s(6, 'fifty-four'), OK]]} lr={105} start={s(6, 'fifty-four')} s={1} noarc />}
          </>
        )}
      </Fig>
      {/* bars FC / FD (L7) */}
      <Win from={L7 + 20}>
        <div style={{ position: 'absolute', left: 60, top: 130, width: 248, height: 52, borderRadius: 14, background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 14 }}>FC</div>
        <div style={{ position: 'absolute', left: 60, top: 200, width: 228, height: 52, borderRadius: 14, background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 14 }}>FD</div>
      </Win>
      {/* the four cards */}
      <TrapCard i={0} head="66°" start={0} focus={fr(L1, L2)}>
        <InCard y={34} start={s(0, 'angle')}>∠BFC, not ∠CFD</InCard>
      </TrapCard>
      <TrapCard i={1} head="72°" start={0} focus={fr(L2, L4)}>
        <Eq x={0} y={4} start={s(1, 'three')} tex={T`360^\circ \div 5 = 72^\circ`} color={RED} />
        <InCard y={84} start={s(2, 'higher') + L3 - 0}>F is higher: wider</InCard>
      </TrapCard>
      <TrapCard i={2} head="78°" start={0} focus={fr(L4, L6)}>
        <Eq x={0} y={4} start={s(3, 'one') } tex={T`180^\circ - 48^\circ - 54^\circ = 78^\circ`} color={RED} size={48} />
        <InCard y={84} start={L5 + 4}>
          at C: <span style={{ color: RED, textDecoration: 'line-through', textDecorationThickness: 6 }}>48°</span> <span style={{ color: OK }}>42°</span>
        </InCard>
      </TrapCard>
      <TrapCard i={3} head="96°" start={0} focus={fr(L6, end)}>
        <InCard y={4} start={s(5, 'equaled')} color={RED}><span style={{ textDecoration: bars ? 'line-through' : 'none', textDecorationThickness: 6 }}>FC = FD</span></InCard>
        <InCard y={84} start={s(5, 'forty-two')} color={RED} end={L7}>42° at C and at D</InCard>
        <InCard y={84} start={L7 + s(6, 'shorter') - L7 - 0} color={OK}>FD shorter, so D = 54°</InCard>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const SQ: Record<string, V> = { A: [1100, 800], B: [1460, 800], C: [1460, 440], D: [1100, 440], E: [1280, 488.2] };
const VarFig: React.FC<{ dx?: number; ticks?: number; fold?: number; children?: React.ReactNode; lab?: number }> = ({ dx = 0, ticks = 0, fold, children }) => {
  const { A: a, B: b, C: c, D: d, E: e } = SQ;
  const Gv = (tint?: boolean) => (
    <>
      <polygon points={pstr([a, b, c, d])} fill={tint ? 'none' : '#fff'} stroke={tint ? AMB : INK} strokeWidth={tint ? 6 : 4} strokeLinejoin="round" />
      <polygon points={pstr([a, b, e])} fill={tint ? AMB : VIO} fillOpacity={tint ? 0.2 : 0.12} stroke={tint ? AMB : VIO} strokeWidth={5} strokeLinejoin="round" />
      <line x1={e[0]} y1={e[1]} x2={c[0]} y2={c[1]} stroke={tint ? AMB : INK} strokeWidth={5} strokeLinecap="round" />
      <line x1={e[0]} y1={e[1]} x2={d[0]} y2={d[1]} stroke={tint ? AMB : INK} strokeWidth={5} strokeLinecap="round" />
    </>
  );
  return (
    <FigCtx.Provider value={1}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <clipPath id="vR"><rect x={1280} y={0} width={900} height={1080} /></clipPath>
          <clipPath id="vL"><rect x={0} y={0} width={1280} height={1080} /></clipPath>
        </defs>
        <g transform={`translate(${dx} 0)`}>
          {fold === undefined ? Gv() : (
            <>
              <g clipPath="url(#vR)">{Gv()}</g>
              <g transform={`translate(1280 0) scale(${fold} 1) translate(-1280 0)`}><g clipPath="url(#vL)">{Gv(true)}</g></g>
            </>
          )}
          {ticks > 0.01 && (
            <>
              <Tick p={a} q={b} color={VIO} o={ticks} />
              <Tick p={b} q={e} color={VIO} o={ticks} />
              <Tick p={e} q={a} color={VIO} o={ticks} />
            </>
          )}
          {children}
          <ST x={a[0] - 42} y={a[1]}>A</ST>
          <ST x={b[0] + 42} y={b[1]}>B</ST>
          <ST x={c[0] + 42} y={c[1] - 4}>C</ST>
          <ST x={d[0] - 42} y={d[1] - 4}>D</ST>
          <ST x={e[0] + 4} y={e[1] + 50}>E</ST>
        </g>
      </svg>
    </FigCtx.Provider>
  );
};
const VQ: React.FC<{ w: number; m1?: number; m2?: number; start?: number }> = ({ w, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const K = (t: string) => <Tex tex={t} size={48} />;
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      {K('ABCD')} is a square, and {mk(m1, <>triangle {K('ABE')} is equilateral</>)}, with {K('E')} inside. What is {mk(m2, K(T`\angle CED`))} in degrees?
    </div>
  );
};
const CED_O = (s: number, label: [string, number, string?][] = [['?', 0]]) => (
  <Ang v={SQ.E} a={SQ.C} b={SQ.D} r={42} color={AMB} fill={0.22} labels={label} lr={0} start={s} s={1.2} ldy={-6} />
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = wf(scene, 0, 'equilateral');
  return (
    <>
      <VarFig ticks={ease(f, e, 10)}>
        <Ang v={SQ.E} a={SQ.C} b={SQ.D} r={30} color={AMB} fill={0.25} labels={[['?', wf(scene, 1, 'angle')]]} at={[1280, 392]} start={wf(scene, 1, 'angle')} s={1.2} />
      </VarFig>
      <VQ w={900} m1={wf(scene, 0, 'triangle')} m2={wf(scene, 1, 'angle')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig dx={-230}>
      <Ang v={SQ.E} a={SQ.C} b={SQ.D} r={30} color={AMB} fill={0.25} labels={[['?', 0]]} at={[1280, 392]} s={1.2} />
    </VarFig>
    <VQ w={700} start={-100} />
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} label={<span style={{ fontSize: 56 }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></span>} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const { A: a, B: b, C: c, D: d, E: e } = SQ;
  const s90 = wf(scene, 0, 'ninety'), s60 = wf(scene, 0, 'sixty'), s30 = wf(scene, 0, 'thirty');
  const s150 = wf(scene, 1, 'one'), s75 = wf(scene, 1, 'seventy-five');
  const foldS = L3 + 16;
  const sx = f < foldS ? 1 : f < foldS + 24 ? interpolate(f, [foldS, foldS + 24], [1, -1], clamp) : f < foldS + 50 ? -1 : interpolate(f, [foldS + 50, foldS + 74], [-1, 1], clamp);
  const folding = f >= foldS && f < foldS + 74;
  const s75b = wf(scene, 2, 'seventy-five');
  const wS = wf(scene, 3, 'around') + 10;
  const w = (a1: V, b1: V, i: number, col: string, label: string, lc?: string) => (
    <Ang v={e} a={a1} b={b1} r={96} color={col} fill={0.4} labels={[[label, wS + i * 14, lc]]} lr={112} start={wS + i * 14} noarc s={1} />
  );
  const ans = f >= L5;
  return (
    <>
      <VarFig fold={folding ? sx : undefined} ticks={folding ? 0 : 1}>
        {/* L1 at B */}
        <Ang v={b} a={a} b={e} r={85} color={VIO} fill={0.3} labels={[['60°', s60]]} lr={120} start={s60} end={L4} s={1} />
        <Ang v={b} a={e} b={c} r={85} color={GRN} fill={0.3} labels={[['30°', s30, GRN]]} at={[1560, 700]} start={s30} end={L4} s={1} />
        {/* L2 */}
        <polygon points={pstr([e, b, c])} fill={GRN} fillOpacity={0.12 * ease(f, L2 + 20, 12)} />
        <Tick p={b} q={e} color={GRN} o={ease(f, L2 + 30, 8)} n={2} />
        <Tick p={b} q={c} color={GRN} o={ease(f, L2 + 30, 8)} n={2} />
        <Ang v={e} a={b} b={c} r={44} color={GRN} labels={[['75°', s75]]} at={[1395, 565]} start={s75} end={L4} s={1} />
        <Ang v={c} a={b} b={e} r={44} color={GRN} labels={[['75°', s75]]} at={[1555, 520]} start={s75} end={L4} s={1} />
        {/* L3: mirror line */}
        <line x1={1280} y1={e[1] - 40 * ease(f, L3, 14)} x2={1280} y2={e[1] + (a[1] - e[1]) * ease(f, L3, 20)} stroke={MUT} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, L3, 10) * (1 - ease(f, L4 + 100, 10))} />
        <Ang v={e} a={a} b={d} r={44} color={GRN} labels={[['75°', s75b]]} at={[1165, 565]} start={s75b - 4} end={L4} s={1} />
        {/* L4: the turn at E */}
        {w(a, b, 0, VIO, '60°')}
        {w(b, c, 1, GRN, '75°')}
        {w(d, a, 2, GRN, '75°')}
        <Ang v={e} a={c} b={d} r={96} color={ans ? OK : AMB} fill={0.35} labels={[['?', wS + 3 * 14, AMB], ['150°', L5, OK]]} at={[1280, 395]} start={wS + 3 * 14} noarc s={1} />
      </VarFig>
      <VQ w={900} start={-100} />
      <EqSplit x={60} y={430} parts={[[T`90^\circ - 60^\circ =`, s90 + 74], [T`30^\circ`, s30]]} end={L2 + 20} />
      <EqSplit x={60} y={430} parts={[[T`180^\circ - 30^\circ =`, s150], [T`150^\circ`, s150]]} end={L4} />
      <EqSplit x={60} y={530} parts={[[T`150^\circ \div 2 =`, s150 + 6], [T`75^\circ`, s75]]} end={L4} />
      <EqSplit x={60} y={430} parts={[[T`360^\circ - 60^\circ - 75^\circ - 75^\circ =`, wf(scene, 3, 'three')]]} />
      <AnsBox x={60} y={510} start={wf(scene, 3, 'three')} fillAt={L5} value="150°" w={220} />
      <Chime start={lineEnd(scene, 4) + L5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const pS = wf(scene, 0, 'angles');
  return (
    <>
      <Scr>
        {[0, 1, 2, 3, 4].map((i) => {
          const o = ease(f, wf(scene, 0, 'make') + i * 5, 8) * (1 - ease(f, L2 - 6, 6));
          return <path key={i} d={wedgeD([420, 450], -90 + i * 72, -90 + (i + 1) * 72, 150)} fill={WEDGES[i].color} fillOpacity={0.6 * o} stroke="#fff" strokeWidth={6} opacity={o} />;
        })}
      </Scr>
      <Label x={700} y={290} start={pS} end={L2} w={1100} size={64} weight={900}>Angles around a point make a full turn:</Label>
      <Label x={700} y={440} start={wf(scene, 0, 'three')} end={L2} size={96} weight={900} color={GRN}>360°</Label>
      <Chip x={380} y={250} start={wf(scene, 1, 'find')} end={L3 + 400} color={GRN} soft size={60}>1. Find the angles you can</Chip>
      <Chip x={380} y={390} start={wf(scene, 1, 'take')} end={L3 + 400} color={VIO} soft size={60}>2. Take them away</Chip>
      <Chip x={380} y={530} start={wf(scene, 1, 'let')} end={L3 + 400} color={AMB} soft size={60}>3. Let the mirror split the rest</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy angle chasing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-corner': Corner,
  'sol1-iso': Iso,
  'sol1-turn': Turn,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure, amber "?" and the dashed square corner. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Quill's", <span key="u" style={{ color: RED }}>Right Angle?</span>]}>
    <svg width={640} height={640} viewBox="215 200 620 650">
      <polygon points={pstr(PTS)} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <polygon points={pstr([A, B, F])} fill={VIO} fillOpacity={0.18} stroke={VIO} strokeWidth={10} strokeLinejoin="round" />
      <line x1={F[0]} y1={F[1]} x2={Cc[0]} y2={Cc[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={F[0]} y1={F[1]} x2={D[0]} y2={D[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={wedgeD(F, dirDeg(F, Cc), dirDeg(F, D), 105)} fill={AMB} fillOpacity={0.5} stroke={AMB} strokeWidth={10} />
      <text x={F[0] + 70} y={F[1] - 96} fontSize={120} fontWeight={900} fill={AMB} stroke="#fff" strokeWidth={12} paintOrder="stroke" textAnchor="middle" dominantBaseline="central">?</text>
      <path d={`M${F[0] + 46} ${F[1] - 46} L${F[0] + 46} ${F[1]} M${F[0]} ${F[1] - 46} L${F[0] + 46} ${F[1] - 46}`} fill="none" stroke={MUT} strokeWidth={8} />
      <line x1={F[0]} y1={F[1]} x2={F[0] + 215} y2={F[1]} stroke={MUT} strokeWidth={9} strokeDasharray="18 13" strokeLinecap="round" />
      {(['A', 'B', 'C', 'D', 'E'] as const).map((n, i) => {
        const p = PTS[i], d = unit(O, p);
        return <text key={n} x={p[0] + d[0] * 52} y={p[1] + d[1] * 52} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">{n}</text>;
      })}
      <text x={F[0] - 34} y={F[1] + 8} fontSize={64} fontWeight={900} fill={INK} textAnchor="end" dominantBaseline="central">F</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
