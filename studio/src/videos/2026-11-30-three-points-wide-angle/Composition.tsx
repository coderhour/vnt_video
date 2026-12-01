import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, Poly, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-three-points-wide-angle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TAU = Math.PI * 2;
const GRN = C.primary;
const GRN_S = 'rgba(12, 194, 129, 0.18)';
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = C.muted;
const GREY = '#a3a9b8';
const KCOL: Record<string, string> = { A: GRN, B: VIO, C: AMB };

// ---------- circle geometry ----------
type Circ = { cx: number; cy: number; R: number };
const MAIN: Circ = { cx: 560, cy: 470, R: 290 };
const SMALL: Circ = { cx: 420, cy: 440, R: 220 };
/** A point at turn t (clockwise from the top). */
const cp = (c: Circ, t: number, dr = 0): Pt => [c.cx + (c.R + dr) * Math.sin(TAU * t), c.cy - (c.R + dr) * Math.cos(TAU * t)];
const arcPath = (c: Circ, t1: number, t2: number, dr = 0) => {
  const a = cp(c, t1, dr);
  const b = cp(c, t2, dr);
  return `M ${a[0]} ${a[1]} A ${c.R + dr} ${c.R + dr} 0 ${Math.abs(t2 - t1) > 0.5 ? 1 : 0} ${t2 >= t1 ? 1 : 0} ${b[0]} ${b[1]}`;
};
const sectorPath = (c: Circ, t1: number, t2: number) => {
  const a = cp(c, t1);
  return `M ${c.cx} ${c.cy} L ${a[0]} ${a[1]} ${arcPath(c, t1, t2).replace(/^M [\d. -]+ A/, 'A')} Z`;
};
const dir = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
/** Wedge + arc between the rays v→p1 and v→p2 (the interior angle, always the smaller one). */
const angPath = (v: Pt, p1: Pt, p2: Pt, r: number, wedge: boolean) => {
  const a1 = dir(v, p1);
  let d = dir(v, p2) - a1;
  while (d > Math.PI) d -= TAU;
  while (d <= -Math.PI) d += TAU;
  const q1 = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const q2 = [v[0] + r * Math.cos(a1 + d), v[1] + r * Math.sin(a1 + d)];
  const arc = `A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${q2[0]} ${q2[1]}`;
  return wedge ? `M ${v[0]} ${v[1]} L ${q1[0]} ${q1[1]} ${arc} Z` : `M ${q1[0]} ${q1[1]} ${arc}`;
};
const bisector = (v: Pt, p1: Pt, p2: Pt): Pt => {
  const a = dir(v, p1);
  const b = dir(v, p2);
  const x = Math.cos(a) + Math.cos(b);
  const y = Math.sin(a) + Math.sin(b);
  const n = Math.hypot(x, y) || 1;
  return [x / n, y / n];
};

const vis = (f: number, start: number, end = INF, d = 10) => ease(f, start, d) * (1 - ease(f, end - 7, 7));

// ---------- SVG pieces ----------
const CircleBase: React.FC<{ c: Circ; fill?: string; stroke?: string; width?: number; start?: number; end?: number }> = ({ c, fill = '#fff', stroke = C.ink, width = 8, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  return <circle cx={c.cx} cy={c.cy} r={c.R} fill={fill} stroke={stroke} strokeWidth={width} opacity={vis(f, start, end)} />;
};

const Dot: React.FC<{ c: Circ; t: number; k?: string; color?: string; start: number; end?: number; r?: number; lr?: number; lstart?: number; size?: number; drop?: boolean; pulse?: number }> = ({ c, t, k, color, start, end = INF, r = 14, lr = 42, lstart, size = 48, drop = false, pulse }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 6);
  if (o <= 0) return null;
  const col = color ?? (k ? KCOL[k] : C.ink);
  const s = pop(f, start);
  const dd = drop ? (1 - Math.min(1, s)) * 90 : 0;
  const p = cp(c, t, dd);
  const lp = cp(c, t, lr);
  const ls = lstart ?? start;
  const pl = pulse !== undefined && f >= pulse ? Math.sin(Math.PI * Math.min(1, (f - pulse) / 24)) : 0;
  return (
    <g opacity={o}>
      {pl > 0 && <circle cx={p[0]} cy={p[1]} r={r + 8 + 24 * pl} fill="none" stroke={col} strokeWidth={7} opacity={0.8} />}
      <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, s)} fill={col} stroke="#fff" strokeWidth={4} />
      {k && (
        <text x={lp[0]} y={lp[1]} fontSize={size} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="central" opacity={ease(f, ls, 8)}>
          {k}
        </text>
      )}
    </g>
  );
};

const ArcLine: React.FC<{ c: Circ; t1: number; t2: number; color: string; width?: number; start: number; end?: number; dr?: number; dash?: string; dur?: number; opacity?: number }> = ({ c, t1, t2, color, width = 14, start, end = INF, dr = 0, dash, dur = 24, opacity = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 6) * opacity;
  if (o <= 0) return null;
  const prog = ease(f, start, dur);
  return <path d={arcPath(c, t1, t2, dr)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={dash ?? 1} strokeDashoffset={dash ? 0 : 1 - prog} opacity={o} />;
};

const SectorFill: React.FC<{ c: Circ; t1: number; t2: number; color: string; start: number; end?: number; fillOpacity?: number; edge?: boolean }> = ({ c, t1, t2, color, start, end = INF, fillOpacity = 0.2, edge = true }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <path d={sectorPath(c, t1, t2)} fill={color} fillOpacity={fillOpacity} />
      {edge && <path d={sectorPath(c, t1, t2)} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" opacity={0.7} />}
    </g>
  );
};

const Tri: React.FC<{ c: Circ; ts: number[]; start: number; end?: number; color?: string; width?: number; dur?: number; opacity?: number }> = ({ c, ts, start, end = INF, color = C.ink, width = 8, dur = 26, opacity = 1 }) => {
  const f = useCurrentFrame();
  return <Poly pts={ts.map((t) => cp(c, t))} progress={ease(f, start, dur)} color={color} width={width} opacity={vis(f, start, end, 4) * opacity} />;
};

const Ang: React.FC<{ c: Circ; ts: [number, number, number]; r?: number; color?: string; start: number; end?: number }> = ({ c, ts, r = 54, color = VIO, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10);
  if (o <= 0) return null;
  const v = cp(c, ts[0]);
  const p1 = cp(c, ts[1]);
  const p2 = cp(c, ts[2]);
  return (
    <g opacity={o}>
      <path d={angPath(v, p1, p2, r, true)} fill={color} fillOpacity={0.28} />
      <path d={angPath(v, p1, p2, r, false)} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};
/** Point `d` px from the vertex ts[0] along the bisector of its angle. */
const angLabelPos = (c: Circ, ts: [number, number, number], d: number): Pt => {
  const v = cp(c, ts[0]);
  const b = bisector(v, cp(c, ts[1]), cp(c, ts[2]));
  return [v[0] + b[0] * d, v[1] + b[1] * d];
};

const ArcArrow: React.FC<{ c: Circ; t1: number; t2: number; color: string; start: number; dur?: number; dr?: number; end?: number }> = ({ c, t1, t2, color, start, dur = 40, dr = 0, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 6);
  if (o <= 0) return null;
  const p = ease(f, start, dur);
  const te = t1 + (t2 - t1) * p;
  const e = cp(c, te, dr);
  const th = TAU * te; // clockwise tangent
  const tx = Math.cos(th);
  const ty = Math.sin(th);
  const h = 26;
  const pts = [
    [e[0] + tx * h, e[1] + ty * h],
    [e[0] - tx * 4 - ty * h * 0.8, e[1] - ty * 4 + tx * h * 0.8],
    [e[0] - tx * 4 + ty * h * 0.8, e[1] - ty * 4 - tx * h * 0.8],
  ];
  return (
    <g opacity={o}>
      <path d={arcPath(c, t1, te, dr)} fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" />
      <polygon points={pts.map((q) => q.join(',')).join(' ')} fill={color} />
    </g>
  );
};

const Mini: React.FC<{ c: Circ; pts: [string, number][]; sector?: [number, number, string]; start: number; dotR?: number; lr?: number }> = ({ c, pts, sector, start, dotR = 10, lr = 38 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <circle cx={c.cx} cy={c.cy} r={c.R} fill="#fff" stroke={C.ink} strokeWidth={6} />
      {sector && <path d={sectorPath(c, sector[0], sector[1])} fill={sector[2]} fillOpacity={0.28} stroke={sector[2]} strokeWidth={4} />}
      {pts.map(([k, t], i) => {
        const p = cp(c, t);
        const lp = cp(c, t, lr);
        return (
          <g key={k}>
            <circle cx={p[0]} cy={p[1]} r={dotR * pop(f, start + 6 + i * 4)} fill={KCOL[k]} stroke="#fff" strokeWidth={3} />
            <text x={lp[0]} y={lp[1]} fontSize={48} fontWeight={900} fill={KCOL[k]} textAnchor="middle" dominantBaseline="central">
              {k}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ---------- HTML building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: vis(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>
      {children}
    </div>
  );
};

/** Rounded chip / pill. */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; bg: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, w, bg, size = 48, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, minWidth: w, height: 66, padding: w ? 0 : '0 28px', boxSizing: 'border-box', borderRadius: 999, background: soft ? '#fff' : bg, border: soft ? `4px solid ${bg}` : 'none', color: soft ? bg : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `${center ? 'translateX(-50%) ' : ''}scale(${s})`, opacity: vis(f, start, end, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end, 8) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = OK, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Empty answer box that fills with `value` (TeX) at `fill`. */
const AnswerBox: React.FC<{ x: number; y: number; start: number; end?: number; fill: number; value: string; label: string }> = ({ x, y, start, end = INF, fill, value, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, fill);
  const done = f >= fill;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: vis(f, start, end), whiteSpace: 'nowrap' }}>
      <Tex tex={label} size={64} />
      <div style={{ width: 200, height: 170, boxSizing: 'border-box', border: `7px solid ${done ? OK : VIO}`, borderRadius: 20, background: done ? OK : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: done ? `scale(${0.85 + 0.15 * s})` : undefined }}>
        {done && <Tex tex={value} size={54} color="#fff" />}
      </div>
    </div>
  );
};

/** Key fact card: angle = 1/2 x arc across. */
const FactCard: React.FC<{ x: number; y: number; w?: number; start: number; end?: number }> = ({ x, y, w = 860, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 28, padding: '22px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p * (1 - ease(f, end - 7, 7)), transform: `translateX(${(1 - p) * 80}px)` }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: GRN, marginBottom: 6 }}>Key fact</div>
      <Tex tex={T`\text{angle} = \dfrac{1}{2} \times \text{arc across}`} size={60} />
    </div>
  );
};

// ---------- question card + choices ----------
const CHOICE_TEX = [T`\dfrac{1}{9}`, T`\dfrac{2}{9}`, T`\dfrac{1}{3}`, T`\dfrac{2}{3}`, T`\dfrac{3}{4}`];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; ok?: { i: number; at: number } }> = ({ x, y, start, pulse, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CHOICE_TEX.map((c, i) => {
        const pl = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 14))) : 0;
        const good = ok && ok.i === i && f >= ok.at;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? OK : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * pl})` }}>
            <span style={{ color: good ? '#fff' : MUT, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={good ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ start?: number; markAt?: number }> = ({ start = 0, markAt }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const M = (children: React.ReactNode) => (markAt !== undefined ? <Mark on={markAt}>{children}</Mark> : <>{children}</>);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 130, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 34px', fontSize: 44, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      Three points are chosen at random on a circle, each independently and uniformly. What is the probability that the triangle with these three corners has an {M('angle greater than 120°')}?
    </div>
  );
};

// ---------- scene: intro ----------
const SET1 = [0.05, 0.4, 0.72];
const SET2 = [0.02, 0.12, 0.27];
const TOWEL = [GRN, VIO, AMB];
const Towel: React.FC<{ c: Circ; t: number; color: string; start: number; end?: number }> = ({ c, t, color, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 4);
  if (o <= 0) return null;
  const p = cp(c, t);
  const rot = (TAU * t * 180) / Math.PI;
  const s = pop(f, start);
  return (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) rotate(${rot}) scale(${Math.min(1.15, s)})`}>
      <rect x={-34} y={-22} width={68} height={44} rx={9} fill={color} stroke="#fff" strokeWidth={4} />
      <line x1={-18} y1={-22} x2={-18} y2={22} stroke="#fff" strokeWidth={3} opacity={0.7} />
      <line x1={18} y1={-22} x2={18} y2={22} stroke="#fff" strokeWidth={3} opacity={0.7} />
    </g>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cut = L(1, 0.55);
  const c = MAIN;
  const mid = cp(c, SET2[1]);
  const lp = angLabelPos(c, [SET2[1], SET2[0], SET2[2]], 120);
  return (
    <>
      <Stage>
        <circle cx={c.cx} cy={c.cy} r={c.R} fill="#e0f2fe" stroke="#38bdf8" strokeWidth={10} />
        <Tri c={c} ts={SET1} start={L(1, 0.05)} end={cut} color="#6b4f2a" width={9} dur={34} />
        {SET1.map((t, i) => (
          <Towel key={i} c={c} t={t} color={TOWEL[i]} start={L(0, 0.2 + i * 0.25)} end={cut} />
        ))}
        <Tri c={c} ts={SET2} start={cut} color="#6b4f2a" width={9} dur={6} />
        {SET2.map((t, i) => (
          <Towel key={i} c={c} t={t} color={TOWEL[i]} start={cut + i * 3} />
        ))}
        <Ang c={c} ts={[SET2[1], SET2[0], SET2[2]]} r={56} start={L(1, 0.7)} />
      </Stage>
      <Label x={lp[0] - 24} y={lp[1] - 55} size={110} weight={900} color={VIO} start={L(1, 0.75)}>?</Label>
      <Label x={1010} y={330} size={84} weight={900} start={L(1, 0.6)}>How often?</Label>
      <Label x={1010} y={440} size={52} weight={800} color={MUT} start={L(1, 0.7)}>a super flat triangle</Label>
      <div style={{ display: 'none' }}>{f + mid[0]}</div>
    </>
  );
};

// ---------- scene: question ----------
const QPTS: [string, number][] = [['A', 0.05], ['B', 0.4], ['C', 0.72]];
const MainFig: React.FC<{ pts?: [string, number][]; start?: number; tri?: boolean; fill?: string; labels?: boolean }> = ({ pts = QPTS, start = 0, tri = true, fill = '#fff', labels = true }) => (
  <Stage>
    <CircleBase c={MAIN} fill={fill} start={0} />
    {tri && <Tri c={MAIN} ts={pts.map((p) => p[1])} start={start} dur={20} />}
    {pts.map(([k, t], i) => (
      <Dot key={k} c={MAIN} t={t} k={labels ? k : undefined} color={labels ? undefined : C.ink} start={start + i * 4} />
    ))}
  </Stage>
);
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fill = f < 12 ? '#e0f2fe' : '#fff';
  return (
    <>
      <MainFig start={0} fill={fill} />
      <QCard start={L(0, 0.25)} markAt={L(3, 0.45)} />
      <ChoiceRow x={1000} y={570} start={(i) => L(4, 0.05) + i * 8} pulse={(i) => (i < 3 ? L(4, 0.1 + i * 0.28) : L(5, 0.1 + (i - 3) * 0.3))} />
    </>
  );
};

// ---------- scene: asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ts: [number, number, number] = [0.05, 0.4, 0.72];
  const glow = f >= L(0, 0.2) && f < L(1, 0.05) ? 0.5 + 0.5 * Math.sin((f - L(0, 0.2)) / 4) : 0;
  const lpA = cp(MAIN, 0.05);
  const lp: Pt = [lpA[0] + 175, lpA[1] - 40];
  return (
    <>
      <MainFig />
      <Stage>
        {glow > 0 && <Poly pts={ts.map((t) => cp(MAIN, t))} color={AMB} width={8 + 8 * glow} opacity={0.5 + 0.5 * glow} />}
        <Ang c={MAIN} ts={ts} r={64} start={L(1, 0.5)} />
      </Stage>
      <Label x={lp[0]} y={lp[1] - 30} size={56} weight={900} color={VIO} center start={L(1, 0.6)}>{'> 120°?'}</Label>
      <Label x={1000} y={250} size={64} weight={900} start={L(0, 0.2)}>3 random points</Label>
      <Label x={1000} y={345} size={56} weight={700} color={MUT} start={L(0, 0.5)}>join them: a triangle</Label>
      <Chip x={1000} y={520} bg={VIO} soft size={52} start={L(1, 0.55)}>
        {'Goal: P(some angle > 120°)'}
      </Chip>
    </>
  );
};

// ---------- scene: try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard start={0} />
    <ChoiceRow x={1000} y={570} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={500} y={560} tick={TICK} />
  </>
);

// ---------- scene: sol1-arc ----------
const AT = { A: 0, B: 0.88, C: 0.2 };
const SolArc: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const c = MAIN;
  const tsA: [number, number, number] = [AT.A, AT.B, AT.C];
  const flash = f >= L(0, 0.35) && f < L(1) ? 0.6 + 0.4 * Math.sin((f - L(0, 0.35)) / 3) : 1;
  const sq: [number, number, number] = [0.42, 0.3, 0.55];
  return (
    <>
      <Win from={0} to={L(6)}>
        <Stage>
          <CircleBase c={c} />
          <SectorFill c={c} t1={0.875} t2={0.875 + 1 / 3} color={GRN} start={L(5, 0.2)} end={L(6)} />
          <ArcLine c={c} t1={AT.C} t2={AT.B} color={GRN} width={16} start={L(0, 0.4)} end={L(4)} opacity={flash} dur={36} />
          <ArcLine c={c} t1={AT.B} t2={AT.C + 1} color={AMB} width={16} start={L(4, 0.1)} end={L(6)} dur={24} />
          <Tri c={c} ts={[AT.A, AT.B, AT.C]} start={L(0, 0.05)} dur={20} />
          <Ang c={c} ts={tsA} r={58} start={L(0, 0.3)} />
          <Dot c={c} t={AT.A} k="A" start={0} />
          <Dot c={c} t={AT.B} k="B" start={4} />
          <Dot c={c} t={AT.C} k="C" start={8} />
        </Stage>
        <Label x={c.cx} y={590} size={52} weight={900} color={GRN} center start={L(2, 0.5)} end={L(4)}>arc BC</Label>
        <Label x={1000} y={160} size={64} weight={900} color={VIO} start={L(0, 0.3)} end={L(1)}>{'angle → arc'}</Label>
      </Win>
      <FactCard x={1000} y={135} start={L(1, 0.15)} end={L(6)} />
      <Eq x={990} y={440} start={L(3, 0.25)} end={L(6)} tex={T`\angle A > 120^\circ \;\iff\; \text{arc } BC > 240^\circ`} size={48} />
      <Win from={L(4)} to={L(6)}>
        <Eq x={990} y={545} start={L(4, 0.45)} tex={T`\text{rest of circle (holding A)} < 120^\circ`} size={48} color={AMB} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Eq x={990} y={640} start={L(5, 0.35)} tex={T`120^\circ = \dfrac{1}{3} \text{ of the circle}`} size={56} color={GRN} />
      </Win>
      <Win from={L(6)}>
        <Stage>
          <CircleBase c={c} />
          <SectorFill c={c} t1={0.28} t2={0.28 + 1 / 3} color={GRN} start={L(6, 0.1)} fillOpacity={0.14} />
          <Tri c={c} ts={[0.3, 0.42, 0.55]} start={L(6, 0.35)} dur={22} />
          <Dot c={c} t={0.3} color={C.ink} start={L(6, 0.1)} />
          <Dot c={c} t={0.42} color={C.ink} start={L(6, 0.2)} />
          <Dot c={c} t={0.55} color={C.ink} start={L(6, 0.3)} />
          <Ang c={c} ts={sq} r={56} start={L(6, 0.6)} />
        </Stage>
        <Eq x={990} y={200} start={L(6, 0.25)} tex={T`\text{3 points in a third} \Rightarrow \text{wide angle}`} size={48} />
      </Win>
    </>
  );
};

// ---------- scene: sol1-leader ----------
const CROWD: [string, number][] = [['A', 0.1], ['B', 0.22], ['C', 0.31]];
const MINI_Y = 600;
const MINI_R = 95;
const MA: Circ = { cx: 1100, cy: MINI_Y, R: MINI_R };
const MB: Circ = { cx: 1425, cy: MINI_Y, R: MINI_R };
const MC: Circ = { cx: 1760, cy: MINI_Y, R: MINI_R };
const SolLeader: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const c = MAIN;
  const lead = L(1, 0.7);
  return (
    <>
      <Stage>
        <CircleBase c={c} />
      </Stage>
      <Eq x={1000} y={108} start={L(0, 0.25)} tex={T`P(\text{all three in one third}) = ?`} size={56} />
      {/* crowd phase (lines 0-1) */}
      <Win from={0} to={L(2)}>
        <Stage>
          {CROWD.map(([k, t], i) => (
            <Dot key={k} c={c} t={t} k={k} color={C.ink} start={L(0, 0.5 + i * 0.1)} lstart={L(1, 0)} />
          ))}
          <ArcArrow c={c} t1={0.8} t2={1.1} color={AMB} start={L(1, 0.3)} dur={30} dr={-26} end={L(2)} />
          <Dot c={c} t={0.1} k="A" start={L(0, 0.5)} lstart={L(1, 0)} pulse={lead} />
        </Stage>
        <Chip x={920} y={250} w={190} bg={GRN} size={44} center start={lead}>leader</Chip>
      </Win>
      {/* A leads (lines 2-5) */}
      <Win from={L(2)} to={L(6)}>
        <Stage>
          <SectorFill c={c} t1={0} t2={1 / 3} color={GRN} start={L(2, 0.1)} />
          <Dot c={c} t={0} k="A" start={L(2, 0.05)} />
          <Dot c={c} t={0.12} k="B" start={L(2, 0.5)} drop />
          <Dot c={c} t={0.25} k="C" start={L(3, 0.45)} drop />
        </Stage>
        <Chip x={cp(c, 0.12, -85)[0]} y={cp(c, 0.12, -85)[1] - 33} w={130} bg={GRN} size={48} center start={L(3, 0.05)}>1/3</Chip>
        <Chip x={cp(c, 0.25, -105)[0]} y={cp(c, 0.25, -105)[1] - 33} w={130} bg={GRN} size={48} center start={L(3, 0.75)}>1/3</Chip>
      </Win>
      <Eq x={1000} y={215} start={L(4, 0.5)} end={L(8, 0.5)} tex={T`\dfrac{1}{3} \times \dfrac{1}{3} = \dfrac{1}{9}`} size={64} />
      <Label x={1480} y={245} size={52} weight={900} color={GRN} start={L(4, 0.6)} end={L(8, 0.5)}>A leads</Label>
      {/* gap phase (lines 6-10) */}
      <Win from={L(6)}>
        <Stage>
          {CROWD.map(([k, t], i) => (
            <Dot key={k} c={c} t={t} k={k} color={C.ink} start={L(6, i * 0.05)} />
          ))}
          <ArcLine c={c} t1={0.31} t2={1.1} color={GREY} width={12} dash="22 18" start={L(6, 0.35)} />
          <ArcArrow c={c} t1={0.31} t2={1.1} color={AMB} start={L(7, 0.1)} dur={46} dr={-26} />
          <Dot c={c} t={0.1} k="A" color={C.ink} start={0} pulse={L(7, 0.72)} />
        </Stage>
        <Label x={c.cx} y={400} size={52} weight={900} color={GREY} center start={L(6, 0.45)}>big empty gap</Label>
        <Label x={c.cx} y={480} size={52} weight={900} color={GRN} center start={L(7, 0.7)}>exactly one leader</Label>
      </Win>
      {/* the three leader pictures */}
      <Label x={MA.cx} y={385} size={48} weight={900} color={GRN} center start={L(5, 0.05)}>A leads</Label>
      <Label x={MB.cx} y={385} size={48} weight={900} color={VIO} center start={L(5, 0.5)}>B leads</Label>
      <Label x={MC.cx} y={385} size={48} weight={900} color={AMB} center start={L(5, 0.75)}>C leads</Label>
      <Stage>
        <Mini c={MA} pts={[['A', 0], ['B', 0.12], ['C', 0.22]]} sector={[0, 1 / 3, GRN]} start={L(5, 0.05)} />
        <Mini c={MB} pts={[['B', 0.5], ['C', 0.6], ['A', 0.8]]} sector={[0.5, 0.5 + 1 / 3, VIO]} start={L(5, 0.5)} />
        <Mini c={MC} pts={[['C', 0.4], ['A', 0.55], ['B', 0.7]]} sector={[0.4, 0.4 + 1 / 3, AMB]} start={L(5, 0.75)} />
      </Stage>
      {[MA, MB, MC].map((m, i) => (
        <Chip key={i} x={m.cx} y={m.cy - 33} w={120} bg={[GRN, VIO, AMB][i]} size={44} center start={L(8, 0.15 + i * 0.12)}>1/9</Chip>
      ))}
      <Eq x={1000} y={215} start={L(8, 0.55)} end={L(9, 0.3)} tex={T`3 \times \dfrac{1}{9}`} size={72} />
      <AnswerBox x={1000} y={205} start={L(9, 0.4)} fill={L(10, 0.25)} value={T`\dfrac{1}{3}`} label={T`P =`} />
      <Chip x={1480} y={255} w={250} bg={OK} size={46} start={L(10, 0.6)}>Choice C ✓</Chip>
      <Chime start={Math.min(scene.frames - 20, L(10, 0.85))} />
    </>
  );
};

// ---------- scene: sol2 ----------
const SQ = { x0: 1100, y0: 200, s: 600 };
const sqx = (x: number) => SQ.x0 + SQ.s * x;
const sqy = (y: number) => SQ.y0 + SQ.s - SQ.s * y;
const REG_A: Pt[][] = [[[1100, 600], [1300, 600], [1300, 800], [1100, 800]]];
const REG_B: Pt[][] = [[[1500, 400], [1500, 200], [1700, 200]], [[1500, 800], [1700, 800], [1700, 600]]];
const REG_C: Pt[][] = [[[1500, 400], [1700, 400], [1700, 200]], [[1100, 400], [1100, 200], [1300, 200]]];
const Region: React.FC<{ polys: Pt[][]; color: string; start: number; end?: number; opacity?: number }> = ({ polys, color, start, end = INF, opacity = 0.4 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {polys.map((p, i) => (
        <path key={i} d={`M ${p.map((q) => q.join(' ')).join(' L ')} Z`} fill={color} fillOpacity={opacity} stroke={color} strokeWidth={5} strokeLinejoin="round" />
      ))}
    </g>
  );
};
const SPRINKLE: Pt[] = (() => {
  const r = mulberry32(11);
  return Array.from({ length: 120 }, () => [1110 + r() * 580, 210 + r() * 580] as Pt);
})();
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const c = SMALL;
  const spin = 0.3 * (1 - ease(f, L(0, 0.2), 60));
  // example (x, y) = (B, C) positions, cut at the line where each example is used
  const ex = f < L(6, 0.05) ? [0.2, 0.1] : f < L(8, 0.05) ? [0.8, 0.9] : [0.1, 0.8];
  const bT = f < L(0, 0.2) + 60 ? 0.2 + spin : ex[0];
  const cT = f < L(0, 0.2) + 60 ? 0.1 + spin : ex[1];
  const aT = spin;
  const dot: Pt = [sqx(ex[0]), sqy(ex[1])];
  const sqShow = ease(f, L(2, 0.35), 14);
  return (
    <>
      <Stage>
        <CircleBase c={c} />
        {/* first third (A leads example) */}
        <SectorFill c={c} t1={0} t2={1 / 3} color={GRN} start={L(5, 0.25)} end={L(6, 0.05)} fillOpacity={0.16} />
        <SectorFill c={c} t1={ex[0] === 0.8 ? 0.8 : 0.8} t2={0.8 + 1 / 3} color={VIO} start={L(6, 0.1)} end={L(8, 0.05)} fillOpacity={0.16} />
        <SectorFill c={c} t1={0.8} t2={0.8 + 1 / 3} color={AMB} start={L(8, 0.1)} fillOpacity={0.16} />
        <ArcLine c={c} t1={0} t2={0.2} color={VIO} width={14} start={L(1, 0.35)} end={L(5)} dur={26} />
        <ArcLine c={c} t1={0} t2={0.1} color={AMB} width={14} dr={-26} start={L(2, 0.3)} end={L(5)} dur={20} />
        <Dot c={c} t={aT} k="A" start={0} lr={44} />
        <Dot c={c} t={bT} k="B" start={4} lr={44} />
        <Dot c={c} t={cT} k="C" start={8} lr={44} />
      </Stage>
      <Label x={355} y={262} size={48} weight={800} color={MUT} center start={L(1, 0.15)} end={L(5)}>{'0, 1'}</Label>
      <Label x={cp(c, 0.12, -65)[0] + 10} y={cp(c, 0.12, -65)[1] - 24} size={48} weight={900} color={VIO} center start={L(1, 0.5)} end={L(5)}>x</Label>
      <Label x={cp(c, 0.04, -75)[0] - 18} y={cp(c, 0.04, -75)[1] - 4} size={48} weight={900} color={AMB} center start={L(2, 0.4)} end={L(5)}>y</Label>
      {/* the square */}
      <Stage>
        <g opacity={sqShow}>
          <rect x={SQ.x0} y={SQ.y0} width={SQ.s} height={SQ.s} fill="#fff" stroke={C.ink} strokeWidth={7} />
          {SPRINKLE.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={6} fill={C.ink} opacity={0.28 * ease(f, L(3, 0.25) + i * 0.4, 6) * (1 - ease(f, L(5), 10))} />
          ))}
        </g>
        <g opacity={vis(f, L(4, 0.2), INF, 12)}>
          {[1300, 1500].map((x) => <line key={x} x1={x} y1={200} x2={x} y2={800} stroke={C.ink} strokeWidth={4} opacity={0.5} />)}
          {[400, 600].map((y) => <line key={y} x1={1100} y1={y} x2={1700} y2={y} stroke={C.ink} strokeWidth={4} opacity={0.5} />)}
        </g>
        <Region polys={[[[1500, 200], [1700, 200], [1700, 800], [1500, 800]]]} color={VIO} start={L(6, 0.3)} end={L(7)} opacity={0.12} />
        <Region polys={REG_A} color={GRN} start={L(5, 0.15)} />
        <Region polys={REG_B} color={VIO} start={L(7, 0.15)} />
        <Region polys={REG_C} color={AMB} start={L(8, 0.15)} />
        {f >= L(2, 0.4) && (
          <g opacity={sqShow}>
            <circle cx={dot[0]} cy={dot[1]} r={13 * Math.min(1.2, pop(f, L(2, 0.4)))} fill={C.ink} stroke="#fff" strokeWidth={4} />
          </g>
        )}
      </Stage>
      <Win from={L(2, 0.3)}>
        <Label x={1400} y={135} size={48} weight={900} color={MUT} center start={L(2, 0.5)}>{'1 × 1 square'}</Label>
        <Label x={1100} y={135} size={48} weight={900} color={AMB} center start={L(2, 0.5)}>y (C)</Label>
        <Label x={1755} y={806} size={48} weight={900} color={VIO} start={L(2, 0.5)}>x (B)</Label>
        <Label x={1088} y={806} size={48} weight={800} color={MUT} center start={L(1, 0.4)}>0</Label>
        <Label x={1700} y={806} size={48} weight={800} color={MUT} center start={L(1, 0.4)}>1</Label>
        <Label x={1300} y={806} size={48} weight={800} color={MUT} center start={L(4, 0.5)}>1/3</Label>
        <Label x={1088 - 60} y={575} size={48} weight={800} color={MUT} center start={L(4, 0.5)}>1/3</Label>
        <Label x={1500} y={806} size={48} weight={800} color={MUT} center start={L(6, 0.3)}>2/3</Label>
        <Label x={1088 - 60} y={375} size={48} weight={800} color={MUT} center start={L(8, 0.0)}>2/3</Label>
      </Win>
      <Label x={1200} y={625} size={48} weight={900} color="#0a8a5c" center start={L(5, 0.35)}>A leads</Label>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g opacity={ease(f, L(7, 0.3), 10)}><line x1={1712} y1={660} x2={1680} y2={715} stroke={VIO} strokeWidth={5} /></g>
        <g opacity={ease(f, L(8, 0.3), 10)}><line x1={1712} y1={325} x2={1672} y2={345} stroke="#c27a00" strokeWidth={5} /></g>
      </svg>
      <Label x={1565} y={225} size={48} weight={900} color={VIO} center start={L(7, 0.3)}>B</Label>
      <Label x={1650} y={700} size={48} weight={900} color={VIO} center start={L(7, 0.3)}>B</Label>
      <Label x={1712} y={620} size={48} weight={900} color={VIO} start={L(7, 0.3)}>B leads</Label>
      <Label x={1150} y={225} size={48} weight={900} color="#c27a00" center start={L(8, 0.3)}>C</Label>
      <Label x={1635} y={305} size={48} weight={900} color="#c27a00" center start={L(8, 0.3)}>C</Label>
      <Label x={1712} y={285} size={48} weight={900} color="#c27a00" start={L(8, 0.3)}>C leads</Label>
      <Label x={420} y={700} size={52} weight={900} color={VIO} center start={L(3, 0.5)} end={L(9)}>chance = area</Label>
      <Label x={420} y={765} size={52} weight={900} color={GRN} center start={L(4, 0.6)} end={L(9)}>{'each cell = 1/9'}</Label>
      <Win from={L(9)} to={L(10)}>
        <Eq x={60} y={700} start={L(9, 0.3)} tex={T`1 + \dfrac12 + \dfrac12 + \dfrac12 + \dfrac12 = 3 \text{ cells}`} size={52} />
      </Win>
      <Win from={L(10)} to={L(11)}>
        <Eq x={60} y={690} start={L(10, 0.2)} tex={T`\dfrac{3}{9} = \dfrac{1}{3}`} size={52} color={OK} />
        <Label x={400} y={722} size={52} weight={900} color={OK} start={L(10, 0.6)}>same answer!</Label>
      </Win>
      <Chip x={60} y={720} bg={VIO} soft size={44} start={L(11, 0.55)}>{'Two random things → a square → area'}</Chip>
    </>
  );
};

// ---------- scene: traps ----------
const MiniSquare: React.FC<{ x: number; y: number; s: number; regs: { polys: [number, number][][]; color: string }[]; start: number }> = ({ x, y, s, regs, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const m = (p: [number, number]) => `${x + p[0] * s},${y + (1 - p[1]) * s}`;
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={s} height={s} fill="#fff" stroke={C.ink} strokeWidth={4} />
      {regs.map((r, i) =>
        r.polys.map((p, j) => <polygon key={`${i}-${j}`} points={p.map(m).join(' ')} fill={r.color} fillOpacity={0.55} />),
      )}
      {[1 / 3, 2 / 3].map((u) => (
        <g key={u}>
          <line x1={x + u * s} y1={y} x2={x + u * s} y2={y + s} stroke={C.ink} strokeWidth={1.5} opacity={0.4} />
          <line x1={x} y1={y + u * s} x2={x + s} y2={y + u * s} stroke={C.ink} strokeWidth={1.5} opacity={0.4} />
        </g>
      ))}
    </g>
  );
};
const U_A: [number, number][][] = [[[0, 0], [1 / 3, 0], [1 / 3, 1 / 3], [0, 1 / 3]]];
const U_B: [number, number][][] = [[[2 / 3, 2 / 3], [2 / 3, 1], [1, 1]], [[2 / 3, 0], [1, 0], [1, 1 / 3]]];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = 780;
  const H = 330;
  const pos = { A: [60, 130], B: [880, 130], D: [60, 490], E: [880, 490] } as const;
  const tag = (k: string, label: string, start: number) => (
    <>
      <Chip x={pos[k as 'A'][0] + 28} y={pos[k as 'A'][1] + 24} w={64} bg={RED} size={44} start={start}>{k}</Chip>
      <Label x={pos[k as 'A'][0] + 110} y={pos[k as 'A'][1] + 30} size={48} weight={900} color={RED} start={start + 6}>{label}</Label>
    </>
  );
  const e = { cx: pos.E[0] + 700, cy: pos.E[1] + 95, R: 52 };
  return (
    <>
      <Card x={pos.A[0]} y={pos.A[1]} w={W} h={H} start={0} />
      <Card x={pos.B[0]} y={pos.B[1]} w={W} h={H} start={L(1)} />
      <Card x={pos.D[0]} y={pos.D[1]} w={W} h={H} start={L(2)} />
      <Card x={pos.E[0]} y={pos.E[1]} w={W} h={H} start={L(4)} />
      <Card x={1700} y={130} w={180} h={450} start={0} color={OK} />
      <Label x={1790} y={170} size={64} weight={900} color={OK} center start={0.3 * 30}>C</Label>
      <Eq x={1790} y={290} start={14} tex={T`\dfrac{1}{3}`} size={64} color={OK} center />
      <Tick x={1758} y={485} start={20} size={64} />
      {/* A */}
      {tag('A', 'just one leader (A)', 0)}
      <Eq x={pos.A[0] + 40} y={pos.A[1] + 115} start={L(0, 0.4)} tex={T`\dfrac{1}{9}`} size={72} color={RED} />
      <Stage>
        <MiniSquare x={pos.A[0] + 560} y={pos.A[1] + 110} s={190} regs={[{ polys: U_A, color: GRN }]} start={L(0, 0.55)} />
      </Stage>
      {/* B */}
      {tag('B', 'only two leaders', L(1))}
      <Eq x={pos.B[0] + 40} y={pos.B[1] + 135} start={L(1, 0.45)} tex={T`\dfrac{2}{9} = \dfrac{1}{9} + \dfrac{1}{9}`} size={64} color={RED} />
      <Stage>
        <MiniSquare x={pos.B[0] + 590} y={pos.B[1] + 110} s={160} regs={[{ polys: U_A, color: GRN }, { polys: U_B, color: VIO }]} start={L(1, 0.6)} />
      </Stage>
      {/* D */}
      {tag('D', 'NO angle > 120°', L(2))}
      <Eq x={pos.D[0] + 40} y={pos.D[1] + 135} start={L(3, 0.4)} tex={T`\dfrac{2}{3} = 1 - \dfrac{1}{3}`} size={64} color={RED} />
      {/* E */}
      {tag('E', 'angle > 90°', L(4))}
      <Stage>
        <g opacity={ease(useCurrentFrame(), L(4, 0.5), 12)}>
          <circle cx={e.cx} cy={e.cy} r={e.R} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <path d={sectorPath(e, 0, 0.5)} fill={RED} fillOpacity={0.22} stroke={RED} strokeWidth={4} />
          {[0.12, 0.26, 0.39].map((t) => {
            const p = cp(e, t, -20);
            return <circle key={t} cx={p[0]} cy={p[1]} r={7} fill={RED} />;
          })}
        </g>
      </Stage>
      <Label x={e.cx - 105} y={e.cy - 28} size={48} weight={900} color={RED} center start={L(5, 0.15)}>half</Label>
      <Eq x={pos.E[0] + 30} y={pos.E[1] + 145} start={L(5, 0.45)} tex={T`\dfrac{3}{4} = 3 \times \dfrac{1}{2} \times \dfrac{1}{2}`} size={56} color={RED} />
    </>
  );
};

// ---------- scene: variant ----------
const VARPTS: [string, number][] = [['A', 0.15], ['B', 0.45], ['C', 0.8]];
const VarCard: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p = ease(f, 0, 14);
  return (
    <>
      <MainFig pts={VARPTS} labels={false} />
      <div style={{ position: 'absolute', left: 1000, top: 150, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 34px', fontSize: 52, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
        Three random points on a circle. <Mark on={L(1, 0.55)}>{'P(an angle > 135°)'}</Mark>?
      </div>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VarCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard scene={scene} />
    <Countdown scene={scene} seconds={5} x={1440} y={645} tick={TICK} />
  </>
);

// ---------- scene: variant-answer ----------
const VA = [0.05, 0.12, 0.2];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const c = MAIN;
  return (
    <>
      <Stage>
        <CircleBase c={c} />
        <SectorFill c={c} t1={0.03} t2={0.28} color={GRN} start={L(1, 0.35)} />
        <ArcLine c={c} t1={VA[2]} t2={VA[0] + 1} color={GRN} width={16} start={L(0, 0.3)} end={L(1, 0.2)} dur={36} />
        <Tri c={c} ts={VA} start={L(0, 0.05)} dur={20} />
        <Ang c={c} ts={[VA[1], VA[0], VA[2]]} r={54} start={L(0, 0.4)} end={L(1, 0.2)} />
        {VA.map((t, i) => (
          <Dot key={i} c={c} t={t} color={C.ink} start={i * 4} />
        ))}
      </Stage>
      <Eq x={990} y={150} start={L(0, 0.3)} tex={T`\angle > 135^\circ \;\iff\; \text{arc across} > 270^\circ`} size={48} />
      <Eq x={1000} y={265} start={L(1, 0.45)} tex={T`\text{crowd} < 90^\circ = \dfrac{1}{4} \text{ of the circle}`} size={52} color={GRN} />
      <Eq x={1000} y={400} start={L(2, 0.5)} tex={T`\dfrac{1}{4} \times \dfrac{1}{4} = \dfrac{1}{16}`} size={60} />
      <Label x={1520} y={420} size={50} weight={900} color={GRN} start={L(2, 0.6)}>A leads</Label>
      <AnswerBox x={1000} y={590} start={L(3, 0.45)} fill={L(4, 0.35)} value={T`\dfrac{3}{16}`} label={T`3 \times \dfrac{1}{16} =`} />
      <Chime start={Math.min(scene.frames - 20, L(4, 0.85))} />
    </>
  );
};

// ---------- scene: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const c = MAIN;
  const ts: [number, number, number] = [AT.A, AT.B, AT.C];
  return (
    <>
      <Stage>
        <CircleBase c={c} />
        <ArcLine c={c} t1={AT.C} t2={AT.B} color={GRN} width={16} start={L(0, 0.3)} dur={30} />
        <Tri c={c} ts={ts} start={4} dur={20} />
        <Ang c={c} ts={ts} r={58} start={L(0, 0.2)} />
        <Dot c={c} t={AT.A} k="A" start={0} />
        <Dot c={c} t={AT.B} k="B" start={4} />
        <Dot c={c} t={AT.C} k="C" start={8} />
      </Stage>
      <FactCard x={1000} y={200} start={L(0, 0.2)} />
      <Win from={L(1)}>
        <div style={{ position: 'absolute', left: 1000, top: 540, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, L(1, 0.15), 12) }}>
          <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: 50, fontWeight: 900 }}>angle rule</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: MUT }}>→</div>
          <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: 50, fontWeight: 900 }}>where points land</div>
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-arc': SolArc,
  'sol1-leader': SolLeader,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a flat triangle on a circle with a wide-angle mark. No answer, no degrees.
export const Thumb: React.FC = () => {
  const c: Circ = { cx: 330, cy: 330, R: 250 };
  const ts: [number, number, number] = [0.15, 0.0, 0.30];
  const v = cp(c, ts[0]);
  const p1 = cp(c, ts[1]);
  const p2 = cp(c, ts[2]);
  const lp = angLabelPos(c, ts, 215);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Super', <span key="t" style={{ color: VIO }}>Flat</span>, 'Triangle?']}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: 660, height: 660 }}>
          <circle cx={c.cx} cy={c.cy} r={c.R} fill="#fff" stroke={C.ink} strokeWidth={10} />
          <polygon points={[v, p1, p2].map((q) => q.join(',')).join(' ')} fill={VIO} fillOpacity={0.12} stroke={C.ink} strokeWidth={14} strokeLinejoin="round" />
          <path d={angPath(v, p1, p2, 56, true)} fill={VIO} fillOpacity={0.35} />
          <path d={angPath(v, p1, p2, 56, false)} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          {ts.map((t, i) => {
            const p = cp(c, t);
            return <circle key={i} cx={p[0]} cy={p[1]} r={24} fill={[VIO, GRN, AMB][i]} stroke="#fff" strokeWidth={6} />;
          })}
        </svg>
        <div style={{ position: 'absolute', left: lp[0], top: lp[1], transform: 'translate(-50%, -50%)', fontSize: 130, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
