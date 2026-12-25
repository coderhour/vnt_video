import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-firewood-four-logs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const W = (t: string) => <span>{t}</span>;
void W;

/** Frame (scene-relative) of line i, a fraction t into it. */
const lf = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just after the voice stops in line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + s.lines[i].frames - 8);

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const G: React.FC<{ start: number; end?: number; dur?: number; children: React.ReactNode }> = ({ start, end = INF, dur = 10, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <g opacity={ease(f, start, dur) * (1 - ease(f, end - 7, 7))}>{children}</g>;
};
const Dot: React.FC<{ p: V2; start: number; end?: number; r?: number; color?: string }> = ({ p, start, end = INF, r = 11, color = C.violet }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * pop(f, start)} fill={color} stroke="#fff" strokeWidth={3} opacity={1 - ease(f, end - 7, 7)} />;
};
const Seg: React.FC<{ a: V2; b: V2; start: number; end?: number; color?: string; w?: number; dash?: string; dur?: number }> = ({ a, b, start, end = INF, color = DARK, w = 6, dash, dur = 18 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const q: V2 = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} data-len={len} />;
};
/** Number label in the figure (svg text with a white halo). */
const Num: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 50, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={color} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" opacity={ease(f, start, 6) * (1 - ease(f, end - 7, 7))} transform={`translate(${x},${y}) scale(${s}) translate(${-x},${-y})`}>
      {children}
    </text>
  );
};
/** A curved hop arrow over/under two points. */
const Hop: React.FC<{ a: V2; b: V2; start: number; end?: number; lift?: number; color?: string }> = ({ a, b, start, end = INF, lift = 70, color = C.violet }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18), L0 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const mx = (a[0] + b[0]) / 2 + ((b[1] - a[1]) / L0) * lift, my = (a[1] + b[1]) / 2 - ((b[0] - a[0]) / L0) * lift;
  const ang = (Math.atan2(b[1] - my, b[0] - mx) * 180) / Math.PI;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={`M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`} pathLength={1} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeDasharray={`${p} 1.01`} />
      <path d={`M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`} pathLength={1} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${p} 1.01`} />
      {p > 0.92 && <polygon points="0,0 -26,-14 -26,14" fill={color} transform={`translate(${b[0]},${b[1]}) rotate(${ang})`} />}
    </g>
  );
};
const RightAngle: React.FC<{ p: V2; dx: number; dy: number; start: number; end?: number; s?: number }> = ({ p, dx, dy, start, end = INF, s = 26 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={`M${p[0] + dx * s} ${p[1]} L${p[0] + dx * s} ${p[1] + dy * s} L${p[0]} ${p[1] + dy * s}`} fill="none" stroke={DARK} strokeWidth={5} opacity={ease(f, start, 8)} />;
};
// ---------- geometry: logs in a square (px, y down, 34 px = 1 cm for the main bundle; to scale on purpose) ----------
type V2 = [number, number];
const WOOD = '#ecc995';
const BARK = '#8b5a2b';
const RING = '#c99a5e';
const BAND = '#0cc281';
const DARK = '#444b5c';
type Layout = { r: number; n: number; ox: number; oy: number; step: number; logs: V2[]; cx: (i: number) => number; cy: (j: number) => number };
const mk = (r: number, n: number, ox: number, oy: number): Layout => {
  const step = 2 * r;
  const logs: V2[] = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) logs.push([ox + i * step, oy + j * step]);
  return { r, n, ox, oy, step, logs, cx: (i) => ox + i * step, cy: (j) => oy + j * step };
};
const MAIN = mk(170, 2, 330, 280);
const VAR = mk(110, 3, 270, 220);
type Piece = { d: string; kind: 's' | 'a'; len: number; c: V2 };
/** Band pieces clockwise from the top-left: top, TR bend, right, BR bend, bottom, BL bend, left, TL bend. */
const pieces = (L: Layout): Piece[] => {
  const { r, ox, oy, step, n } = L;
  const x0 = ox, x1 = ox + (n - 1) * step, y0 = oy, y1 = oy + (n - 1) * step;
  const s = (a: V2, b: V2): Piece => ({ d: `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`, kind: 's', len: Math.hypot(b[0] - a[0], b[1] - a[1]), c: a });
  const a = (c: V2, p: V2, q: V2): Piece => ({ d: `M${p[0]} ${p[1]} A${r} ${r} 0 0 1 ${q[0]} ${q[1]}`, kind: 'a', len: (r * Math.PI) / 2, c });
  return [
    s([x0, y0 - r], [x1, y0 - r]), a([x1, y0], [x1, y0 - r], [x1 + r, y0]),
    s([x1 + r, y0], [x1 + r, y1]), a([x1, y1], [x1 + r, y1], [x1, y1 + r]),
    s([x1, y1 + r], [x0, y1 + r]), a([x0, y1], [x0, y1 + r], [x0 - r, y1]),
    s([x0 - r, y1], [x0 - r, y0]), a([x0, y0], [x0 - r, y0], [x0, y0 - r]),
  ];
};
const polar = (c: V2, r: number, a: number): V2 => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180)];
const wedge = (c: V2, r: number, a: number, b: number) => {
  const p = polar(c, r, a), q = polar(c, r, b);
  return `M${c[0]} ${c[1]} L${p[0]} ${p[1]} A${r} ${r} 0 0 1 ${q[0]} ${q[1]} Z`;
};
const LogDisc: React.FC<{ c: V2; r: number; sw?: number }> = ({ c, r, sw = 6 }) => (
  <g>
    <circle cx={c[0]} cy={c[1]} r={r} fill={WOOD} stroke={BARK} strokeWidth={sw} />
    <circle cx={c[0]} cy={c[1]} r={r * 0.72} fill="none" stroke={RING} strokeWidth={sw * 0.6} opacity={0.75} />
    <circle cx={c[0]} cy={c[1]} r={r * 0.45} fill="none" stroke={RING} strokeWidth={sw * 0.6} opacity={0.75} />
  </g>
);

type FigProps = {
  L?: Layout; tx?: number; ty?: number; k?: number; start?: number; end?: number;
  drop?: number; band?: number | null; bandDur?: number; bandGlow?: number; arcColor?: number; dim?: { sides: number[]; at: number; end?: number };
  children?: React.ReactNode;
};
/** Logs + band (+ overlays in figure coordinates as children). */
const Fig: React.FC<FigProps> = ({ L = MAIN, tx = 0, ty = 30, k = 1, start = 0, end = INF, drop, band = 0, bandDur = 30, bandGlow, arcColor, dim, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = pieces(L), tot = P.reduce((a, p) => a + p.len, 0);
  const bg = bandGlow === undefined ? 0 : Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - bandGlow) / 50))));
  const bp = band === null ? 0 : ease(f, band, bandDur);
  let acc = 0;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <g transform={`translate(${tx},${ty}) scale(${k})`}>
        {L.logs.map((c, i) => {
          const d = drop === undefined ? 1 : ease(f, drop + i * 6, 16);
          return <g key={i} transform={`translate(0,${-(1 - d) * 420})`} opacity={d}><LogDisc c={c} r={L.r} /></g>;
        })}
        {band !== null && P.map((p, i) => {
          const a = acc / tot, b = (acc + p.len) / tot;
          acc += p.len;
          const q = Math.max(0, Math.min(1, (bp - a) / (b - a)));
          if (q <= 0) return null;
          const bend = arcColor !== undefined && f >= arcColor && p.kind === 'a';
          const dimmed = dim && f >= dim.at && f < (dim.end ?? INF) && dim.sides.includes(i);
          return <path key={i} d={p.d} pathLength={1} fill="none" stroke={bend ? VIO : BAND} strokeWidth={14 + 8 * bg} strokeLinecap="butt" strokeDasharray={`${q} 1.01`} opacity={dimmed ? 0.22 : 1} />;
        })}
        {children}
      </g>
    </svg>
  );
};
/** A thick pulse over one band piece (figure coordinates). */
const Hi: React.FC<{ d: string; start: number; end?: number; color?: string; w?: number }> = ({ d, start, end = INF, color = '#ffd166', w = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="butt" opacity={0.65 * ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
/** The four bends slide onto one circle at g and close it. */
const ArcsToCircle: React.FC<{ L?: Layout; g: V2; start: number; dur?: number; end?: number }> = ({ L = MAIN, g, start, dur = 60, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start - 8 || f >= end) return null;
  const P = pieces(L).filter((p) => p.kind === 'a');
  const t = ease(f, start, dur);
  return (
    <g opacity={ease(f, start - 8, 8) * (1 - ease(f, end - 7, 7))}>
      <circle cx={g[0]} cy={g[1]} r={L.r} fill="none" stroke={RING} strokeWidth={4} strokeDasharray="10 10" />
      {P.map((p, i) => <path key={i} d={p.d} fill="none" stroke={VIO} strokeWidth={14} transform={`translate(${t * (g[0] - p.c[0])},${t * (g[1] - p.c[1])})`} />)}
    </g>
  );
};

const PROMPT_MAIN = <>Four round logs, each with a radius of <b>5 cm</b>, are held together by a tight band, as shown. Each log touches two others, and their centers form a square. How long is the band?</>;
const PROMPT_VAR = <>Nine round logs, each with a radius of <b>4 cm</b>, are lined up in three rows of three, each touching its neighbors. A tight band goes around all nine. How long is the band?</>;
const Prompt: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; variant?: boolean }> = ({ x, y, w, size = 44, start = 0, variant = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      {variant ? PROMPT_VAR : PROMPT_MAIN}
    </div>
  );
};
const CH = [T`20+10\pi`, T`40+5\pi`, T`40+10\pi`, T`40+20\pi`, T`80+10\pi`];
const ChoiceChip: React.FC<{ x: number; y: number; i: number; start: number; size?: number; tick?: number }> = ({ x, y, i, start, size = 44, tick }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const good = tick !== undefined && f >= tick;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', display: 'flex', alignItems: 'center', gap: 14, background: good ? C.green : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>
      <span style={{ color: good ? '#fff' : C.muted, fontSize: size * 0.72 }}>{'ABCDE'[i]}</span>
      <Tex tex={CH[i]} size={size} color={good ? '#fff' : C.ink} />
      {good && <span style={{ fontSize: size, fontWeight: 900 }}>{'\u2713'}</span>}
    </div>
  );
};
const chipPos = (y: number, x0 = 900, dx = 320): V2[] => [[x0, y], [x0 + dx, y], [x0 + 2 * dx, y], [x0, y + 100], [x0 + dx, y + 100]];
const AllChoices: React.FC<{ y: number; starts: number[]; size?: number; tick?: number; x0?: number; dx?: number }> = ({ y, starts, size = 44, tick, x0, dx }) => (
  <>{chipPos(y, x0, dx).map((p, i) => <ChoiceChip key={i} x={p[0]} y={p[1]} i={i} start={starts[i]} size={size} tick={i === 2 ? tick : undefined} />)}</>
);
const Pulse = (f: number, s: number) => 1 + 0.22 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s - 12) / 30))));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig tx={200} drop={0} band={at(scene, 0, 0.45)} bandDur={36} />
      <div style={{ position: 'absolute', left: 1350, top: 330, fontSize: 280, fontWeight: 900, color: C.violet, opacity: ease(f, at(scene, 0, 0.7), 10), transform: `scale(${pop(f, at(scene, 0, 0.7))})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lab = l(1, 0.4);
  const c = MAIN.logs[0], a = polar(c, 170, -135);
  const sq = [MAIN.logs[0], MAIN.logs[1], MAIN.logs[3], MAIN.logs[2], MAIN.logs[0]];
  return (
    <>
      <Fig band={0} bandGlow={l(2, 0.55)}>
        <Seg a={c} b={a} start={lab} color={C.violet} w={8} dur={10} />
        <G start={lab}>
          <g transform={`translate(${c[0] + 18},${c[1] - 62}) scale(${Pulse(f, lab)})`}>
            <text fontSize={52} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.violet} stroke="#fff" strokeWidth={9} paintOrder="stroke">5 cm</text>
          </g>
        </G>
        {f >= l(2, 0.1) && f < l(2, 0.55) + 40 && (
          <polyline points={sq.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.violet} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, l(2, 0.1), 10) * (1 - ease(f, l(2, 0.55), 40))} />
        )}
      </Fig>
      <Prompt x={900} y={110} w={960} start={l(1, 0.05)} />
      <AllChoices y={540} starts={[l(3, 0.18), l(3, 0.5), l(3, 0.8), l(4, 0.1), l(4, 0.55)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fact = (y: number, s: number, children: React.ReactNode, color: string) => (
    <div style={{ position: 'absolute', left: 930, top: y, opacity: ease(f, s, 10), transform: `translateX(${(1 - ease(f, s, 12)) * 40}px)`, background: C.card, border: `5px solid ${color}`, borderRadius: 26, padding: '14px 32px', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
  const glow = (q: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, q))));
  return (
    <>
      <Fig band={0} arcColor={l(1, 0.35)}>
        {MAIN.logs.map((c, i) => {
          const g = glow((f - l(0, 0.1 + 0.15 * i)) / 40);
          return g > 0 ? <circle key={i} cx={c[0]} cy={c[1]} r={170} fill={`rgba(123,97,255,${0.3 * g})`} stroke={C.violet} strokeWidth={10 * g} strokeOpacity={g} /> : null;
        })}
      </Fig>
      {fact(190, l(0, 0.1), <>4 logs · radius <b>5 cm</b></>, C.violet)}
      {fact(320, l(0, 0.5), <>touching · centers form a square</>, C.violet)}
      {fact(480, l(1, 0.1), <><span style={{ color: BAND }}>straight</span> + <span style={{ color: VIO }}>bending</span> parts</>, C.primary)}
      {fact(610, l(1, 0.5), <>goal: the band's length</>, C.primary)}
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <Prompt x={60} y={110} w={1180} size={46} variant={variant} />
    {!variant && CH.map((_, i) => <ChoiceChip key={i} x={470 + (i % 3) * 290} y={520 + Math.floor(i / 3) * 110} i={i} start={0} size={44} />)}
    {variant ? <Fig L={VAR} tx={20} ty={390} k={0.5} /> : <Fig tx={20} ty={390} k={0.5} />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1: straight parts ----------
const Sol1Straight: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const [A, B, Cc, D] = MAIN.logs;
  const P = pieces(MAIN);
  const top: V2 = [330, 110], topR: V2 = [670, 110];
  return (
    <>
      <Fig band={0} arcColor={0}>
        <Hi d={P[0].d} start={l(0, 0.5)} end={l(1, 0.1)} />
        <Seg a={A} b={top} start={l(1, 0.35)} color={DARK} w={7} />
        <Seg a={B} b={topR} start={l(1, 0.5)} color={DARK} w={7} />
        <RightAngle p={top} dx={1} dy={1} start={l(1, 0.7)} s={30} />
        <RightAngle p={topR} dx={-1} dy={1} start={l(1, 0.75)} s={30} />
        <G start={l(2, 0.05)}>
          <rect x={330} y={110} width={340} height={170} fill="rgba(123,97,255,0.16)" stroke={C.violet} strokeWidth={4} />
        </G>
        <Num x={365} y={195} start={l(2, 0.15)} color={C.violet}>5</Num>
        <Num x={635} y={195} start={l(2, 0.3)} color={C.violet}>5</Num>
        <Seg a={A} b={B} start={l(3, 0.15)} color={C.violet} w={7} dash="14 10" />
        <Num x={500} y={345} start={l(3, 0.5)} color={C.violet}>10</Num>
        <Hi d={P[0].d} start={l(4, 0.2)} end={l(4, 0.5)} />
        <Hi d={P[2].d} start={l(4, 0.3)} end={l(4, 0.6)} />
        <Hi d={P[4].d} start={l(4, 0.4)} end={l(4, 0.7)} />
        <Hi d={P[6].d} start={l(4, 0.5)} end={l(4, 0.8)} />
      </Fig>
      <EqSplit x={960} y={200} parts={[[T`5+5`, l(3, 0.35)], [T`=10`, l(3, 0.7)]]} size={76} lastColor={C.violet} />
      <EqSplit x={960} y={420} parts={[[T`4\times10`, l(4, 0.55)], [T`=40`, l(4, 0.85)]]} size={76} lastColor={GRN} />
      <Label x={960} y={300} center={false} start={l(3, 0.9)} size={44} color={C.muted}>one side: center to center</Label>
    </>
  );
};

// ---------- solution 1: bends ----------
const Sol1Bends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const c = MAIN.logs[0];
  const quads: [number, number, string][] = [[0, 90, '#7b61ff'], [-90, 0, '#0cc281'], [90, 180, '#0cc281']];
  const bend = polar(c, 100, -135);
  const label: V2[] = [polar(c, 80, 45), polar(c, 80, -45), polar(c, 80, 135)];
  return (
    <>
      <Fig band={0} arcColor={0}>
        <G start={l(0, 0.3)} end={l(1, 0.05)}>
          <circle cx={c[0]} cy={c[1]} r={110} fill="none" stroke={C.violet} strokeWidth={9} />
        </G>
        <Num x={c[0]} y={c[1]} start={l(0, 0.6)} end={l(1, 0.05)} color={C.violet} size={56}>360°</Num>
        <G start={l(1, 0.05)} end={l(3, 0.05)}><rect x={330} y={280} width={340} height={340} fill="rgba(123,97,255,0.12)" stroke={C.violet} strokeWidth={5} /></G>
        <G start={l(1, 0.4)} end={l(3, 0.05)}><rect x={330} y={110} width={340} height={170} fill="rgba(12,194,129,0.14)" stroke={GRN} strokeWidth={5} /></G>
        <G start={l(1, 0.7)} end={l(3, 0.05)}><rect x={160} y={280} width={170} height={340} fill="rgba(12,194,129,0.14)" stroke={GRN} strokeWidth={5} /></G>
        {quads.map(([a, b, col], i) => (
          <G key={i} start={l(1, 0.1 + 0.3 * i)} end={l(3, 0.05)}>
            <path d={wedge(c, 130, a, b)} fill={col} fillOpacity={0.28} stroke={col} strokeWidth={4} />
          </G>
        ))}
        {label.map((p, i) => <Num key={i} x={p[0]} y={p[1]} start={l(1, 0.15 + 0.3 * i)} end={l(3, 0.05)} color={DARK} size={48}>90°</Num>)}
        <G start={l(2, 0.35)} end={l(3, 0.05)}>
          <path d={wedge(c, 130, 180, 270)} fill={AMB} fillOpacity={0.4} stroke={AMB} strokeWidth={5} />
        </G>
        <Num x={bend[0]} y={bend[1]} start={l(2, 0.6)} end={l(3, 0.05)} color={DARK} size={48}>90°</Num>
        <ArcsToCircle g={[1480, 560]} start={l(3, 0.1)} dur={70} end={l(4, 0.1)} />
      </Fig>
      <EqSplit x={960} y={200} parts={[[T`3\times90`, l(2, 0.05)], [T`=270`, l(2, 0.2)]]} size={72} end={l(3)} lastColor={C.violet} />
      <EqSplit x={960} y={320} parts={[[T`360-270`, l(2, 0.4)], [T`=90`, l(2, 0.6)]]} size={72} end={l(3)} lastColor={AMB} />
      <Chip x={1380} y={450} center start={l(2, 0.75)} end={l(3)} color={AMB} size={48} soft>a quarter circle</Chip>
      <Chip x={1480} y={290} center start={l(3, 0.5)} end={l(4, 0.1)} color={VIO} size={48} soft>4 quarters = 1 circle</Chip>
      <EqSplit x={960} y={160} parts={[[T`2\times\pi\times5`, l(3, 0.55)], [T`=10\pi`, l(3, 0.85)]]} size={76} end={l(4, 0.1)} lastColor={VIO} />
      <Win from={l(4, 0.3)}>
        <Chip x={1050} y={560} start={l(4, 0.3)} color={GRN} size={64}>40</Chip>
        <Chip x={1330} y={560} start={l(4, 0.5)} color={VIO} size={64}><Tex tex={T`10\pi`} size={64} color="#fff" /></Chip>
      </Win>
      <Win from={l(4, 0.3)}>
        <div style={{ position: 'absolute', left: 940, top: 700, width: 840, height: 120, boxSizing: 'border-box', border: `6px dashed ${f >= l(5, 0.3) ? C.green : C.muted}`, borderRadius: 26, background: f >= l(5, 0.3) ? 'rgba(33,196,93,0.10)' : 'transparent' }} />
      </Win>
      <Eq x={1360} y={703} start={l(5, 0.3)} tex={T`40+10\pi`} size={80} center color={C.green} />
      {f >= l(5, 0) && <AllChoices y={100} x0={870} dx={290} starts={[l(5, 0.02), l(5, 0.04), l(5, 0.06), l(5, 0.08), l(5, 0.1)]} size={44} tick={l(5, 0.55)} />}
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: round off a box ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = pieces(MAIN);
  const boxOn = f >= l(1, 0.5);
  const cr = 1760, cy0 = 250, u = 40; // inset: the top right corner of the box, 40 px = 1 cm
  return (
    <>
      <Fig band={0} arcColor={0}>
        <G start={l(0, 0.3)}>
          <rect x={160} y={110} width={680} height={680} fill="none" stroke={DARK} strokeWidth={boxOn ? 10 : 7} strokeDasharray="18 12" />
        </G>
        <Seg a={[880, 110]} b={[880, 790]} start={l(1, 0.1)} end={l(3)} color={C.violet} w={7} />
        <Seg a={[860, 110]} b={[900, 110]} start={l(1, 0.1)} end={l(3)} color={C.violet} w={7} dur={6} />
        <Seg a={[860, 790]} b={[900, 790]} start={l(1, 0.1)} end={l(3)} color={C.violet} w={7} dur={6} />
        <Num x={925} y={450} start={l(1, 0.25)} end={l(3)} color={C.violet} size={56}>20</Num>
        <G start={l(2, 0.05)} end={l(4)}>
          <circle cx={840} cy={110} r={44} fill="none" stroke={RED} strokeWidth={7} />
        </G>
        {[0, 1, 2, 3].map((i) => <Hi key={i} d={P[1 + 2 * i].d} start={l(4, 0.2 + 0.1 * i)} end={l(4, 0.75)} color={VIO} />)}
      </Fig>
      <Win from={l(2, 0.05)} to={l(4)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M${cr - 5 * u} ${cy0} L${cr} ${cy0} L${cr} ${cy0 + 5 * u} A${5 * u} ${5 * u} 0 0 0 ${cr - 5 * u} ${cy0} Z`} fill="rgba(239,67,67,0.18)" />
          <path d={`M${cr - 5 * u} ${cy0 + 5 * u} L${cr - 5 * u} ${cy0}`} stroke={C.muted} strokeWidth={4} strokeDasharray="8 8" />
          <path d={`M${cr - 5 * u} ${cy0 + 5 * u} L${cr} ${cy0 + 5 * u}`} stroke={C.muted} strokeWidth={4} strokeDasharray="8 8" />
          <path d={`M${cr} ${cy0 + 5 * u} A${5 * u} ${5 * u} 0 0 0 ${cr - 5 * u} ${cy0}`} fill="none" stroke={VIO} strokeWidth={12} />
          <path d={`M${cr - 5 * u - 80} ${cy0} L${cr} ${cy0} L${cr} ${cy0 + 5 * u + 80}`} fill="none" stroke={DARK} strokeWidth={8} strokeDasharray="18 12" />
          <text x={cr - 2.5 * u} y={cy0 - 38} fontSize={52} fontWeight={900} textAnchor="middle" fill={C.violet} stroke="#fff" strokeWidth={9} paintOrder="stroke" opacity={ease(f, l(2, 0.45), 8)}>5</text>
          <text x={cr + 42} y={cy0 + 2.5 * u} fontSize={52} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.violet} stroke="#fff" strokeWidth={9} paintOrder="stroke" opacity={ease(f, l(2, 0.6), 8)}>5</text>
        </svg>
      </Win>
      <EqSplit x={980} y={130} parts={[[T`10+10`, l(1, 0.15)], [T`=20`, l(1, 0.35)]]} size={72} lastColor={C.violet} />
      <EqSplit x={980} y={250} parts={[[T`4\times20`, l(1, 0.55)], [T`=80`, l(1, 0.85)]]} size={72} lastColor={C.violet} />
      <EqSplit x={980} y={370} parts={[[T`4\times10`, l(3, 0.15)], [T`=40`, l(3, 0.35)]]} size={72} lastColor={RED} />
      <EqSplit x={980} y={490} parts={[[T`80-40`, l(3, 0.55)], [T`=40`, l(3, 0.8)]]} size={72} lastColor={GRN} />
      <EqSplit x={980} y={590} parts={[[T`10\pi`, l(4, 0.5)]]} size={72} lastColor={VIO} color={VIO} />
      <Label x={1230} y={610} start={l(4, 0.3)} size={44} color={VIO} center={false}>4 quarter circles</Label>
      <Win from={l(4, 0.9)}>
        <div style={{ position: 'absolute', left: 940, top: 700, width: 840, height: 120, boxSizing: 'border-box', border: `6px dashed ${f >= l(5, 0.3) ? C.green : C.muted}`, borderRadius: 26, background: f >= l(5, 0.3) ? 'rgba(33,196,93,0.10)' : 'transparent' }} />
      </Win>
      <Eq x={1360} y={703} start={l(5, 0.3)} tex={T`40+10\pi`} size={80} center color={C.green} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const card = (from: number, to: number, ch: number, body: React.ReactNode) => (
    <>
      <Card x={900} y={110} w={960} h={700} start={from} end={to} />
      <Win from={from + 6} to={to}>
        <div style={{ position: 'absolute', left: 940, top: 135, display: 'flex', gap: 18, alignItems: 'center', fontSize: 54, fontWeight: 900, color: RED }}>
          <span>Choice {'ABCDE'[ch]}</span><Tex tex={CH[ch]} size={54} color={RED} />
        </div>
        {body}
      </Win>
    </>
  );
  const disc = (x: number, y: number, r: number) => <svg key={`${x}${y}`} width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><LogDisc c={[x, y]} r={r} sw={5} /></svg>;
  return (
    <>
      <Fig band={0} arcColor={0} dim={{ sides: [2, 6], at: l(0, 0.5), end: l(1) }} />
      {card(l(0), l(1), 0, (
        <>
          <Label x={1380} y={290} start={l(0, 0.2)} size={46} color={C.ink}>only 2 straight parts</Label>
          <EqSplit x={1380} y={400} center parts={[[T`2\times10`, l(0, 0.4)], [T`=20`, l(0, 0.6)]]} size={72} lastColor={RED} />
          <Label x={1380} y={560} start={l(0, 0.75)} size={48} color={RED}>2 sides are missing!</Label>
        </>
      ))}
      {card(l(1), l(2), 1, (
        <>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d="M1130 510 A100 100 0 0 1 1330 510 Z" fill={WOOD} stroke={BARK} strokeWidth={6} opacity={ease(f, l(1, 0.2), 8)} />
            <g opacity={ease(f, l(1, 0.5), 8)}><LogDisc c={[1600, 460]} r={100} sw={5} /></g>
          </svg>
          <Label x={1230} y={600} start={l(1, 0.35)} size={50} color={RED}>half a circle</Label>
          <Label x={1600} y={600} start={l(1, 0.6)} size={50} color={GRN}>a whole circle</Label>
          <Label x={1380} y={700} start={l(1, 0.75)} size={46} color={C.ink}>4 quarters = a whole one</Label>
        </>
      ))}
      {card(l(2), l(3), 3, (
        <>
          {disc(1200, 480, 100)}{disc(1560, 480, 100)}
          <Label x={1380} y={620} start={l(2, 0.3)} size={50} color={RED}>2 circles</Label>
          <Strike x={1440} y={470} w={240} start={l(2, 0.55)} />
          <Label x={1380} y={715} start={l(2, 0.7)} size={46} color={C.ink}>4 quarters = just 1</Label>
        </>
      ))}
      {card(l(3), l(5), 4, (
        <>
          {disc(1230, 440, 90)}{disc(1410, 440, 90)}
          <Label x={1320} y={255} start={l(3, 0.3)} size={46} color={RED}>2 whole logs per side</Label>
          <EqSplit x={1100} y={700} parts={[[T`4\times20`, l(3, 0.6)], [T`=80`, l(3, 0.85)]]} size={72} lastColor={RED} />
          <Win from={l(4, 0.1)}>
            <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
              <line x1={1230} y1={440} x2={1410} y2={440} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
              <line x1={1140} y1={560} x2={1500} y2={560} stroke={RED} strokeWidth={8} />
            </svg>
          </Win>
          <Num2 x={1320} y={395} start={l(4, 0.3)} color={GRN}>10</Num2>
          <Num2 x={1320} y={610} start={l(4, 0.2)} color={RED}>20</Num2>
        </>
      ))}
    </>
  );
};
const Num2: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
    <Num x={x} y={y} start={start} color={color} size={56}>{children}</Num>
  </svg>
);

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lab = l(1, 0.15);
  const c = VAR.logs[0], a = polar(c, 110, -45);
  return (
    <>
      <Fig L={VAR} drop={0} band={l(1, 0.2)} bandDur={30} bandGlow={l(1, 0.6)}>
        <Seg a={c} b={a} start={lab} color={C.violet} w={8} dur={10} />
        <G start={lab}>
          <g transform={`translate(${a[0] + 70},${a[1] + 14}) scale(${Pulse(f, lab)})`}>
            <text fontSize={52} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.violet} stroke="#fff" strokeWidth={9} paintOrder="stroke">4 cm</text>
          </g>
        </G>
      </Fig>
      <Chip x={1320} y={230} center start={l(0, 0.5)} color={C.violet} size={54} soft>9 logs · 3 rows of 3</Chip>
      <Chip x={1320} y={360} center start={l(1, 0.1)} color={C.violet} size={54} soft>radius 4 cm</Chip>
      <div style={{ position: 'absolute', left: 1230, top: 450, fontSize: 240, fontWeight: 900, color: C.violet, opacity: ease(f, l(1, 0.7), 10), transform: `scale(${pop(f, l(1, 0.7))})` }}>?</div>
    </>
  );
};

// ---------- variant answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const row: V2[] = [VAR.logs[0], VAR.logs[1], VAR.logs[2]];
  return (
    <>
      <Fig L={VAR} band={0} arcColor={0}>
        {row.map((p, i) => <Dot key={i} p={p} start={l(0, 0.15)} />)}
        {[0, 1].map((i) => <Hop key={i} a={row[i]} b={row[i + 1]} start={l(0, 0.35 + 0.25 * i)} lift={-70} />)}
        <Num x={490} y={290} start={l(0, 0.6)} color={C.violet} size={50}>2 jumps</Num>
      </Fig>
      <EqSplit x={960} y={200} parts={[[T`4+4`, l(1, 0.1)], [T`=8`, l(1, 0.25)]]} size={72} lastColor={C.violet} />
      <EqSplit x={960} y={320} parts={[[T`2\times8`, l(1, 0.4)], [T`=16`, l(1, 0.55)]]} size={72} lastColor={GRN} />
      <EqSplit x={960} y={440} parts={[[T`4\times16`, l(1, 0.7)], [T`=64`, l(1, 0.9)]]} size={72} lastColor={GRN} />
      <EqSplit x={960} y={570} parts={[[T`2\times\pi\times4`, l(2, 0.3)], [T`=8\pi`, l(2, 0.7)]]} size={72} lastColor={VIO} />
      <Win from={l(2, 0.85)}>
        <div style={{ position: 'absolute', left: 940, top: 700, width: 840, height: 120, boxSizing: 'border-box', border: `6px dashed ${f >= l(3, 0.3) ? C.green : C.muted}`, borderRadius: 26, background: f >= l(3, 0.3) ? 'rgba(33,196,93,0.10)' : 'transparent' }} />
      </Win>
      <Eq x={1360} y={703} start={l(3, 0.3)} tex={T`64+8\pi`} size={80} center color={C.green} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const [A, B, Cc, D] = MAIN.logs;
  const sides: [V2, V2][] = [[A, B], [B, D], [D, Cc], [Cc, A]];
  return (
    <>
      <Fig band={0} arcColor={0}>
        {sides.map(([p, q], i) => <Seg key={i} a={p} b={q} start={l(0, 0.15 + 0.15 * i)} end={l(1)} color={DARK} w={7} dash="14 10" />)}
        <ArcsToCircle g={[1480, 600]} start={l(1, 0.2)} dur={70} end={l(2)} />
      </Fig>
      <Chip x={1380} y={220} center start={l(0, 0.1)} end={l(2)} color={BAND} size={50} soft>straight: center to center</Chip>
      <Chip x={1380} y={330} center start={l(1, 0.1)} end={l(2)} color={VIO} size={50} soft>bends: one full circle</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Stay warm!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-straight': Sol1Straight,
  'sol1-bends': Sol1Bends,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four log ends and the band, radius label, no centers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Wrap the', <span key="s" style={{ color: C.red }}>Firewood</span>]}>
    <svg width={660} height={660} viewBox="120 90 740 740">
      {MAIN.logs.map((c, i) => <LogDisc key={i} c={c} r={170} sw={7} />)}
      {pieces(MAIN).map((p, i) => <path key={i} d={p.d} fill="none" stroke={BAND} strokeWidth={22} />)}
      <line x1={330} y1={280} x2={210} y2={160} stroke={C.violet} strokeWidth={10} strokeLinecap="round" />
      <text x={348} y={218} fontSize={72} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.violet} stroke="#fff" strokeWidth={12} paintOrder="stroke">5 cm</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
