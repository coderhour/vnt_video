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

export const SLUG = '2026-12-14-hexagon-wide-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const X = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const TEAL = '#0cc281';
const RED = C.red;
const MET = '#8d9ab3';
const INK = '#333333';
const HEXFILL = '#eceff6';
const TINT = ['rgba(123,97,255,0.14)', 'rgba(60,131,246,0.14)'];

type Pt = [number, number];
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `skip` = which word of the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order. */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
const NAMES = ['P', 'Q', 'R', 'S', 'T', 'U'];
/** Regular n-gon, vertex 0 on the left, then clockwise on screen (y down). */
const HX = (cx: number, cy: number, r: number, n = 6): Pt[] =>
  Array.from({ length: n }, (_, k) => {
    const a = Math.PI + (2 * Math.PI * k) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as Pt;
  });
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const rad = (d: number) => (d * Math.PI) / 180;
const dir = (d: number): Pt => [Math.cos(rad(d)), Math.sin(rad(d))];
const pstr = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');
const vis = (f: number, start: number, end = INF, d = 8) => (f < start ? 0 : ease(f, start, d) * (1 - ease(f, end - d, d)));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Shape: React.FC<{ pts: Pt[]; start?: number; end?: number; fill?: string; stroke?: string; sw?: number; dash?: string; op?: number }> = ({
  pts, start = 0, end = INF, fill = 'none', stroke = 'none', sw = 5, dash, op = 1,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end) * op;
  if (o <= 0) return null;
  return <polygon points={pstr(pts)} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />;
};

const Ln: React.FC<{ a: Pt; b: Pt; start?: number; end?: number; dur?: number; color?: string; w?: number; dash?: string; ext?: number; op?: number }> = ({
  a, b, start = 0, end = INF, dur = 16, color = MET, w = 5, dash, ext = 0, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const p = ease(f, start, dur);
  const e: Pt = [a[0] + u[0] * (L + ext) * p, a[1] + u[1] * (L + ext) * p];
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op * (1 - ease(f, end - 8, 8))} />;
};

/** Sector at vertex v between screen angles a0..a1 (degrees), radius rho. */
const Sec: React.FC<{ v: Pt; a0: number; a1: number; rho: number; fill: string; start?: number; end?: number; stroke?: string; op?: number }> = ({
  v, a0, a1, rho, fill, start = 0, end = INF, stroke = 'none', op = 1,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end) * op;
  if (o <= 0) return null;
  const p0 = dir(a0), p1 = dir(a1);
  const d = `M ${v[0]} ${v[1]} L ${v[0] + rho * p0[0]} ${v[1] + rho * p0[1]} A ${rho} ${rho} 0 0 ${a1 > a0 ? 1 : 0} ${v[0] + rho * p1[0]} ${v[1] + rho * p1[1]} Z`;
  return <path d={d} fill={fill} stroke={stroke} strokeWidth={4} opacity={o} />;
};

/** Right-angle square at v, along screen angles d1 and d2. */
const RightBox: React.FC<{ v: Pt; d1: number; d2: number; s?: number; color?: string; start?: number; end?: number; x?: boolean }> = ({
  v, d1, d2, s = 44, color = TEAL, start = 0, end = INF, x = false,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const a = dir(d1), b = dir(d2);
  const p: Pt[] = [v, [v[0] + a[0] * s, v[1] + a[1] * s], [v[0] + (a[0] + b[0]) * s, v[1] + (a[1] + b[1]) * s], [v[0] + b[0] * s, v[1] + b[1] * s]];
  return (
    <g opacity={o}>
      <polygon points={pstr(p)} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={5} strokeLinejoin="round" />
      {x && <path d={`M ${v[0] - 10} ${v[1] - 10} L ${v[0] + s * 1.0} ${v[1] + s * 1.0} M ${v[0] + s * 1.0} ${v[1] - 10} L ${v[0] - 10} ${v[1] + s * 1.0}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />}
    </g>
  );
};

const Tick: React.FC<{ a: Pt; b: Pt; start?: number; end?: number; color?: string; n?: number; t?: number }> = ({ a, b, start = 0, end = INF, color = INK, n = 1, t = 0.5 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const m: Pt = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const nrm: Pt = [-u[1], u[0]];
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, k) => {
        const c: Pt = [m[0] + u[0] * (k - (n - 1) / 2) * 14, m[1] + u[1] * (k - (n - 1) / 2) * 14];
        return <line key={k} x1={c[0] - nrm[0] * 18} y1={c[1] - nrm[1] * 18} x2={c[0] + nrm[0] * 18} y2={c[1] + nrm[1] * 18} stroke={color} strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Ring: React.FC<{ p: Pt; start: number; color?: string; r?: number; end?: number }> = ({ p, start, color = VIO, r = 22, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.sin(Math.PI * Math.min(1, (f - start) / 26));
  return <circle cx={p[0]} cy={p[1]} r={r + 14 * k} fill="none" stroke={color} strokeWidth={6} opacity={0.35 + 0.65 * k} />;
};

const Dots: React.FC<{ pts: Pt[]; color?: string; r?: number; pulse?: number }> = ({ pts, color = INK, r = 9, pulse = INF }) => {
  const f = useCurrentFrame();
  const k = f >= pulse ? Math.sin(Math.PI * Math.min(1, (f - pulse) / 28)) : 0;
  return <>{pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={r + 8 * k} fill={k > 0.05 ? VIO : color} />)}</>;
};

/** A hexagon (or any polygon) body. */
const Body: React.FC<{ pts: Pt[]; sw?: number; start?: number; fill?: string }> = ({ pts, sw = 5, start = 0, fill = HEXFILL }) => (
  <Shape pts={pts} start={start} fill={fill} stroke={INK} sw={sw} />
);

// ---------- html building blocks ----------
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; bg?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, bg = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, textAlign: w ? 'center' : undefined, fontSize: size, fontWeight: weight, color,
      background: bg ? 'rgba(255,255,255,0.88)' : undefined, borderRadius: 14, padding: bg ? '0 10px' : undefined, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Corner letters P..U (or none), just outside each corner. */
const Corners: React.FC<{ pts: Pt[]; cx: number; cy: number; names?: string[]; off?: number; start?: number; end?: number }> = ({ pts, cx, cy, names = NAMES, off = 52, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {pts.map((p, k) => {
        const dx = p[0] - cx, dy = p[1] - cy, L = Math.hypot(dx, dy);
        const x = p[0] + (dx / L) * off, y = p[1] + (dy / L) * off;
        return <div key={k} style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, lineHeight: '60px', textAlign: 'center', fontSize: 48, fontWeight: 900, color: INK, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{names[k]}</div>;
      })}
    </>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 1 ? 120 : 140, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- question card + choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      How many triangles with vertices among the {mk(m1, '6 vertices of a regular hexagon')} have {mk(m2, 'an angle greater than 90°')}?
    </div>
  );
};
const CH = ['A 2', 'B 6', 'C 8', 'D 12', 'E 14'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- mini triangle-in-hexagon icons (bins) ----------
const Mini: React.FC<{ cx: number; cy: number; tri: number[]; color: string; start: number; n?: number; r?: number; marks?: boolean }> = ({ cx, cy, tri, color, start, n = 6, r = 33, marks = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const hp = HX(0, 0, r, n);
  const tp = tri.map((i) => hp[i]);
  const s = Math.min(1, pop(f, start));
  return (
    <g transform={`translate(${cx},${cy + (1 - ease(f, start, 8)) * -30}) scale(${s})`} opacity={ease(f, start, 6)}>
      <polygon points={pstr(hp)} fill="#fff" stroke="#b8bfd0" strokeWidth={3} />
      <polygon points={pstr(tp)} fill={color} fillOpacity={0.35} stroke={color} strokeWidth={4} strokeLinejoin="round" />
      {marks && tp.map((p, i) => {
        const a = tp[(i + 1) % 3], b = tp[(i + 2) % 3];
        const a0 = (Math.atan2(a[1] - p[1], a[0] - p[0]) * 180) / Math.PI, a1 = (Math.atan2(b[1] - p[1], b[0] - p[0]) * 180) / Math.PI;
        const lo = Math.min(a0, a1), hi = Math.max(a0, a1);
        const [s0, s1] = hi - lo > 180 ? [hi, lo + 360] : [lo, hi];
        const p0 = dir(s0), p1 = dir(s1);
        return <path key={i} d={`M ${p[0]} ${p[1]} L ${p[0] + 12 * p0[0]} ${p[1] + 12 * p0[1]} A 12 12 0 0 1 ${p[0] + 12 * p1[0]} ${p[1] + 12 * p1[1]} Z`} fill={color} fillOpacity={0.7} />;
      })}
    </g>
  );
};

// ---------- shared figure: the hexagon on the left of every solution scene ----------
const H6 = HX(560, 450, 300);
const [P, Q, R, S, T, U] = H6;
const HEXC: Pt = [560, 450];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const pts = HX(960, 430, 320);
  const tri = [pts[0], pts[2], pts[3]];
  return (
    <>
      <Svg>
        <Body pts={pts} />
        <Shape pts={tri} start={wf(scene, 0, 'triangles')} fill="rgba(141,154,179,0.18)" stroke={MET} sw={5} dash="14 10" op={0.8} />
        <Dots pts={pts} />
      </Svg>
      <Corners pts={pts} cx={960} cy={430} />
      <Chip x={60} y={140} start={wf(scene, 0, 'juno')} color={VIO} soft size={48}>Juno</Chip>
      <Chip x={1430} y={290} start={wf(scene, 0, 'twenty')} color={VIO} size={56}>20 triangles?</Chip>
      <Chip x={1430} y={470} start={wf(scene, 0, 'wide')} color={C.amber} size={56}>Wide angle?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cx = 960 - 400 * k, cy = 430 - 30 * k, r = 320 - 60 * k;
  const pts = HX(cx, cy, r);
  const pulses = [wf(scene, 3, 'two'), wf(scene, 3, 'six'), wf(scene, 3, 'eight'), wf(scene, 3, 'twelve'), wf(scene, 3, 'fourteen')];
  return (
    <>
      <Svg>
        <Body pts={pts} />
        <Dots pts={pts} pulse={wf(scene, 1, 'six corners')} />
      </Svg>
      <Corners pts={pts} cx={cx} cy={cy} />
      <QCard x={1000} y={150} w={860} m1={wf(scene, 1, 'six corners')} m2={wf(scene, 2, 'an angle')} />
      <ChoiceRow x={1000} y={560} pulses={pulses} gap={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const pts = HX(440, 470, 250);
  const f = useCurrentFrame();
  const tSq = wf(scene, 0, 'square corner');
  const tOb = wf(scene, 0, 'obtuse');
  const tEx = wf(scene, 1, 'exactly');
  const sq0: Pt = [980, 600];
  return (
    <>
      <Svg>
        <Body pts={pts} />
        <Dots pts={pts} />
        {/* icons: square corner (teal) and a wider angle (violet) */}
        <g opacity={ease(f, tSq, 10)}>
          <line x1={sq0[0]} y1={sq0[1]} x2={sq0[0]} y2={sq0[1] - 150} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1={sq0[0]} y1={sq0[1]} x2={sq0[0] + 160} y2={sq0[1]} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </g>
        <RightBox v={[sq0[0], sq0[1]]} d1={-90} d2={0} s={52} start={tSq} />
        <RightBox v={[sq0[0], sq0[1]]} d1={-90} d2={0} s={52} start={tEx} x />
        <g opacity={ease(f, tOb, 10)}>
          <line x1={1400} y1={600} x2={1400 + 160} y2={600} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1={1400} y1={600} x2={1400 + 150 * Math.cos(rad(-125))} y2={600 + 150 * Math.sin(rad(-125))} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </g>
        <Sec v={[1400, 600]} a0={-125} a1={0} rho={70} fill="rgba(123,97,255,0.35)" start={tOb} stroke={VIO} />
      </Svg>
      <Corners pts={pts} cx={440} cy={470} />
      <Eq x={880} y={170} start={wf(scene, 0, 'greater than')} tex={X`\text{angle} > 90^\circ`} size={64} color={VIO} />
      <Eq x={880} y={262} start={wf(scene, 0, 'wider')} tex={X`=\ \text{wider than a square corner}`} size={56} />
      <Eq x={880} y={354} start={tOb} tex={X`=\ \text{obtuse}`} size={56} color={VIO} />
      <Label x={980} y={680} center={false} start={tSq} size={48} color={TEAL}>square corner</Label>
      <Label x={1400} y={680} center={false} start={tOb} size={48} color={VIO}>obtuse</Label>
      <Label x={880} y={750} center={false} start={tEx + 20} size={56} weight={900}>exactly 90° does <span style={{ color: RED }}>NOT</span> count</Label>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => {
  const pts = HX(270, 520, 180);
  return (
    <>
      <Svg>
        <Body pts={pts} />
        <Dots pts={pts} r={7} />
      </Svg>
      <Corners pts={pts} cx={270} cy={520} off={44} />
      <QCard x={560} y={170} w={800} />
      <ChoiceRow x={560} y={560} gap={10} />
      <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
    </>
  );
};

// ---------- the fan of slices at P (hexagon) ----------
const SLICE = [-60, -30, 0, 30, 60];
const SLC: Pt[] = [[430, 280], [492, 388], [492, 512], [430, 620]]; // slice label centres (radius 240 from P)
const Fan: React.FC<{ tints?: number; diags?: number[]; dstart?: number[] }> = ({ tints = INF, diags = [0, 0, 0], dstart }) => {
  const ds = dstart ?? diags;
  return (
    <>
      {[0, 1, 2, 3].map((k) => <Sec key={k} v={P} a0={SLICE[k]} a1={SLICE[k + 1]} rho={260} fill={TINT[k % 2]} start={tints} />)}
      <Ln a={P} b={R} start={ds[0]} color={MET} w={6} />
      <Ln a={P} b={S} start={ds[1]} color={MET} w={6} />
      <Ln a={P} b={T} start={ds[2]} color={MET} w={6} />
    </>
  );
};
const ThirtyLabels: React.FC<{ starts: number[]; end?: number }> = ({ starts, end = INF }) => (
  <>{SLC.map((c, k) => <Label key={k} x={c[0]} y={c[1] - 28} start={starts[k]} end={end} color={VIO}>30°</Label>)}</>
);

// ---------- solution 1: slice one corner ----------
const Slices: SceneComponent = ({ scene }) => {
  const [d1, d2, d3] = sq(scene, 1, 'draw three diagonals');
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const t4 = wf(scene, 1, 'four');
  const t30 = wf(scene, 3, 'thirty');
  return (
    <>
      <Svg>
        <Body pts={H6} />
        <Sec v={P} a0={-60} a1={60} rho={130} fill="rgba(123,97,255,0.28)" start={wf(scene, 0, 'measures')} end={t4} />
        <Fan tints={t4} dstart={[d1, d2, d3]} />
        <Shape pts={[P, Q, R]} start={L3} end={L5} fill="rgba(123,97,255,0.12)" stroke={VIO} sw={6} />
        <Tick a={P} b={Q} start={wf(scene, 2, 'equal')} end={L5} color={VIO} />
        <Tick a={Q} b={R} start={wf(scene, 2, 'equal')} end={L5} color={VIO} t={0.28} />
        <Shape pts={[P, U, T]} start={L5} end={L6} fill="rgba(123,97,255,0.12)" stroke={VIO} sw={6} />
        <Tick a={P} b={U} start={L5} end={L6} color={VIO} />
        <Tick a={U} b={T} start={L5} end={L6} color={VIO} />
        <Sec v={P} a0={-30} a1={30} rho={200} fill="rgba(245,159,10,0.28)" start={wf(scene, 5, 'sixty')} end={wf(scene, 5, 'halves')} />
        <Ln a={P} b={S} start={wf(scene, 5, 'mirror')} dur={20} color={C.amber} w={8} dash="18 12" />
        <Dots pts={H6} />
      </Svg>
      <Corners pts={H6} cx={560} cy={450} />
      <Label x={430} y={422} start={wf(scene, 0, 'one hundred twenty')} end={L2} color={VIO} bg>120°</Label>
      <Label x={462} y={249} start={wf(scene, 2, 'one hundred twenty')} end={L4} color={VIO} bg>120°</Label>
      <Label x={565} y={201} start={t30} end={L5 + 60} color={VIO}>30°</Label>
      <ThirtyLabels starts={[t30, wf(scene, 5, 'halves', 0, 4), wf(scene, 5, 'halves', 0, 4), wf(scene, 4, 'thirty')]} />
      <Label x={390} y={420} start={wf(scene, 5, 'sixty')} end={wf(scene, 5, 'halves')} color={C.amber} bg>60°</Label>
      <Label x={895} y={540} center={false} start={wf(scene, 5, 'mirror')} color={C.amber}>mirror line</Label>
      <EqSplit x={1000} y={185} parts={[[X`\text{hexagon corner} =`, wf(scene, 0, 'measures')], [X`120^\circ`, wf(scene, 0, 'one hundred twenty')]]} lastColor={VIO} />
      <EqSplit x={1000} y={270} parts={[[X`3 \text{ diagonals}`, wf(scene, 1, 'three')], [X`\to 4 \text{ slices}`, t4]]} />
      <EqSplit x={1000} y={370} parts={[[X`180^\circ - 120^\circ =`, wf(scene, 3, 'eighty')], [X`60^\circ`, wf(scene, 3, 'sixty')]]} />
      <EqSplit x={1000} y={455} parts={[[X`60^\circ =`, wf(scene, 3, 'left')], [X`30^\circ + 30^\circ`, t30]]} />
      <EqSplit x={1000} y={640} parts={[[X`120^\circ - 30^\circ - 30^\circ =`, wf(scene, 5, 'leaves')], [X`60^\circ`, wf(scene, 5, 'sixty')]]} lastColor={C.amber} />
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t30, t60, t90] = [wf(scene, 0, 'thirty'), wf(scene, 0, 'sixty'), wf(scene, 0, 'ninety')];
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const nb = wf(scene, 1, 'neighbors');
  return (
    <>
      <Svg>
        <Body pts={H6} />
        <Fan />
        <Sec v={P} a0={-60} a1={30} rho={150} fill="rgba(12,194,129,0.25)" start={t90} end={L2} />
        <RightBox v={P} d1={-60} d2={30} s={80} start={t90} end={L2} />
        <Ln a={P} b={Q} start={wf(scene, 1, 'four')} color={VIO} w={13} />
        <Ln a={P} b={U} start={wf(scene, 1, 'four')} color={VIO} w={13} />
        <Ring p={Q} start={nb} />
        <Ring p={U} start={nb} />
        <Shape pts={[U, P, Q]} start={wf(scene, 2, 'triangle')} fill="rgba(123,97,255,0.38)" stroke={VIO} sw={7} />
        <Dots pts={H6} />
      </Svg>
      <Corners pts={H6} cx={560} cy={450} />
      <ThirtyLabels starts={[t30 - 6, t30 - 6, t30 - 6, t30 - 6]} end={L3} />
      <Label x={345} y={400} start={wf(scene, 2, 'one hundred twenty')} color={VIO} bg>120°</Label>
      <EqSplit x={1000} y={185} parts={[[X`2 \text{ slices} =`, wf(scene, 0, 'two slices')], [X`60^\circ`, t60]]} />
      <EqSplit x={1000} y={270} parts={[[X`3 \text{ slices} =`, wf(scene, 0, 'three')], [X`90^\circ`, t90]]} lastColor={TEAL} />
      <EqSplit x={1000} y={370} parts={[[X`4 \text{ slices} =`, wf(scene, 1, 'four')], [X`120^\circ > 90^\circ`, wf(scene, 1, 'beat')]]} lastColor={VIO} />
      <Label x={1000} y={480} center={false} start={nb} color={VIO} w={820}>the 2 corners next to P</Label>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const t0 = wf(scene, 0, 'every');
  const step = Math.floor((L2 - 14 - t0) / 6);
  const f = useCurrentFrame();
  const ghost = f >= L3 ? 0.85 : 0.4;
  const six = wf(scene, 3, 'six');
  const end = lineEnd(scene, 3);
  const tri = (k: number): Pt[] => [H6[(k + 5) % 6], H6[k], H6[(k + 1) % 6]];
  return (
    <>
      <Svg>
        <Body pts={H6} />
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const s = t0 + k * step;
          return (
            <g key={k}>
              <Shape pts={tri(k)} start={s} fill={VIO} stroke="none" op={0.4 * (1 - ease(f, s + step * 0.9, 10))} />
              <Shape pts={tri(k)} start={s} stroke={VIO} sw={5} op={ghost} />
              <Ring p={H6[k]} start={s} end={s + step + 10} r={20} />
            </g>
          );
        })}
        <Dots pts={H6} />
      </Svg>
      <Corners pts={H6} cx={560} cy={450} />
      <Win from={L2} to={L4}>
        <EqSplit x={1000} y={230} parts={[[X`2 \text{ angles} > 90^\circ`, wf(scene, 1, 'two')]]} />
        <EqSplit x={1000} y={315} parts={[[X`\text{sum} > 180^\circ`, wf(scene, 1, 'one hundred eighty')]]} />
        <Chip x={1000} y={410} start={wf(scene, 1, 'none')} color={RED} size={52}>✗ impossible</Chip>
      </Win>
      <ChoiceRow x={1000} y={650} greenAt={wf(scene, 3, 'choice')} />
      <Confetti x={1400} y={400} start={wf(scene, 3, 'choice')} seed={6} />
      <Badge x={1400} y={400} value="6" start={six} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by sides ----------
const BX = [1000, 1300, 1600];
const BCOL = [VIO, TEAL, MET];
const BTITLE = ['2 sides', '1 side', '0 sides'];
const binXY = (b: number, k: number): Pt => [BX[b] + 53 + (k % 3) * 82, 258 + Math.floor(k / 3) * 82];
const triOfCorner = (k: number) => [(k + 5) % 6, k, (k + 1) % 6];
const RECTS = [[0, 1, 3, 4], [1, 2, 4, 5], [2, 3, 5, 0]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const tSort = wf(scene, 0, 'sort');
  const tSides = wf(scene, 0, 'sides');
  const sw = 5 + 7 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tSides) / 26)));
  const binAt = [L(3), L(4), L(8)];
  const [pA, pB] = [wf(scene, 3, 'like'), wf(scene, 3, 'one')];
  const [pE] = [wf(scene, 3, 'six')];
  const st = (pE - 6 - pB) / 5;
  // L4 minis: six, one per middle corner (P,Q,R first, then the others)
  const minis2 = [1, 2, 3, 4, 5, 0].map((k, i) => ({ k, s: i === 0 ? pA + 10 : Math.round(pB + 8 + (i - 1) * st) }));
  // L8 rectangles + their 12 right triangles
  const rs = wf(scene, 7, 'three rectangles');
  const rstep = Math.floor((wf(scene, 7, 'that\'s') - rs - 6) / 3);
  const minis1: { tri: number[]; s: number }[] = [];
  RECTS.forEach((r, ri) => {
    [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].forEach((t, ti) => minis1.push({ tri: t.map((j) => r[j]), s: rs + ri * rstep + 10 + ti * 4 }));
  });
  const eqEnd = L(10);
  const pq = [Q, P, S, T] as Pt[]; // P, Q, S, T order: P(0) Q(1) S(3) T(4)
  const PQST: Pt[] = [P, Q, S, T];
  void pq;
  const mid5 = mid(Q, T);
  return (
    <>
      <Svg>
        <Body pts={H6} sw={sw} />
        {/* L3: triangle PQR */}
        <Shape pts={[P, Q, R]} start={wf(scene, 2, 'each')} end={L(3)} fill="rgba(123,97,255,0.15)" stroke={VIO} sw={5} />
        {/* L4 */}
        <Shape pts={[P, Q, R]} start={L(3)} end={L(4)} fill="rgba(123,97,255,0.3)" stroke={VIO} sw={6} />
        <Ln a={P} b={Q} start={wf(scene, 3, 'hexagon')} end={L(4)} color={VIO} w={13} />
        <Ln a={Q} b={R} start={wf(scene, 3, 'hexagon')} end={L(4)} color={VIO} w={13} />
        {/* L5 */}
        <Shape pts={[P, Q, S]} start={L(4)} end={L(5)} fill="rgba(12,194,129,0.25)" stroke={TEAL} sw={6} />
        <Ln a={P} b={Q} start={wf(scene, 4, 'side')} end={L(5)} color={TEAL} w={13} />
        <Shape pts={PQST} start={wf(scene, 4, 'add')} end={L(6)} stroke={TEAL} sw={6} dash="16 10" />
        {/* L6 */}
        <Shape pts={PQST} start={wf(scene, 5, 'rectangle')} end={L(6)} fill="rgba(12,194,129,0.2)" />
        <Shape pts={PQST} start={L(5)} end={L(6)} stroke={TEAL} sw={6} dash="16 10" />
        <Ln a={P} b={S} start={wf(scene, 5, 'diagonals')} end={L(6)} color={TEAL} w={7} />
        <Ln a={Q} b={T} start={wf(scene, 5, 'diagonals', 0, 14)} end={L(6)} color={TEAL} w={7} />
        <Tick a={P} b={HEXC} start={wf(scene, 5, 'equal')} end={L(6)} color={TEAL} />
        <Tick a={HEXC} b={S} start={wf(scene, 5, 'equal')} end={L(6)} color={TEAL} />
        <Tick a={Q} b={mid5} start={wf(scene, 5, 'equal')} end={L(6)} color={TEAL} n={2} />
        <Tick a={mid5} b={T} start={wf(scene, 5, 'equal')} end={L(6)} color={TEAL} n={2} />
        <Ring p={HEXC} start={wf(scene, 5, 'crossing')} end={L(6)} color={TEAL} />
        <RightBox v={P} d1={-60} d2={30} s={36} start={wf(scene, 5, 'rectangle')} end={L(6)} />
        <RightBox v={Q} d1={30} d2={120} s={36} start={wf(scene, 5, 'rectangle')} end={L(6)} />
        <RightBox v={S} d1={120} d2={210} s={36} start={wf(scene, 5, 'rectangle')} end={L(6)} />
        <RightBox v={T} d1={210} d2={300} s={36} start={wf(scene, 5, 'rectangle')} end={L(6)} />
        {/* L7 */}
        <Shape pts={[P, Q, S]} start={L(6)} end={L(7)} fill="rgba(12,194,129,0.2)" stroke={TEAL} sw={7} />
        <RightBox v={Q} d1={30} d2={120} s={44} start={wf(scene, 6, 'right')} end={L(7)} />
        {/* L8: rectangles flash in turn */}
        {RECTS.map((r, ri) => {
          const s = rs + ri * rstep;
          return <Shape key={ri} pts={r.map((i) => H6[i])} start={s} end={s + rstep} fill="rgba(12,194,129,0.28)" stroke={TEAL} sw={6} />;
        })}
        {/* L9 */}
        <Shape pts={[P, R, T]} start={wf(scene, 8, 'like')} end={wf(scene, 8, 'two')} fill="rgba(141,154,179,0.3)" stroke="#5f6b85" sw={6} />
        <Shape pts={[Q, S, U]} start={wf(scene, 8, 'two')} end={L(9)} fill="rgba(141,154,179,0.3)" stroke="#5f6b85" sw={6} />
        {[[0, -30, 30, 0], [2, 90, 150, 0], [4, -150, -90, 0], [1, 30, 90, 1], [3, 150, 210, 1], [5, -90, -30, 1]].map(([k, a0, a1, w]) => <Sec key={k} v={H6[k]} a0={a0} a1={a1} rho={60} fill="rgba(95,107,133,0.45)" start={w ? wf(scene, 8, 'two') : wf(scene, 8, 'like') + 10} end={w ? L(9) : wf(scene, 8, 'two')} />)}
        <Dots pts={H6} />
        {/* bins */}
        {BX.map((x, b) => {
          const s = binAt[b];
          const glow = b === 0 && f >= wf(scene, 9, 'obtuse');
          return (
            <g key={b}>
              <rect x={x} y={210} width={270} height={350} rx={22} fill="#fff" stroke={BCOL[b]} strokeWidth={glow ? 10 : 5} opacity={vis(f, s)} />
              {glow && <rect x={x - 6} y={204} width={282} height={362} rx={26} fill="none" stroke={VIO} strokeWidth={4} opacity={0.5} />}
            </g>
          );
        })}
        {minis2.map((m, i) => { const [x, y] = binXY(0, i); return <Mini key={'a' + i} cx={x} cy={y} tri={triOfCorner(m.k)} color={VIO} start={m.s} />; })}
        {minis1.map((m, i) => { const [x, y] = binXY(1, i); return <Mini key={'b' + i} cx={x} cy={y} tri={m.tri} color={TEAL} start={m.s} />; })}
        <Mini cx={binXY(2, 0)[0]} cy={binXY(2, 0)[1]} tri={[0, 2, 4]} color="#5f6b85" start={wf(scene, 8, 'like') + 16} marks />
        <Mini cx={binXY(2, 1)[0]} cy={binXY(2, 1)[1]} tri={[1, 3, 5]} color="#5f6b85" start={wf(scene, 8, 'equilateral')} marks />
      </Svg>
      <Corners pts={H6} cx={560} cy={450} />
      {/* bin headers */}
      {BTITLE.map((t, b) => (
        <Chip key={b} x={BX[b] + 135} y={136} center start={tSort + b * 8} color={BCOL[b]} size={48}>{t}</Chip>
      ))}
      {/* L2 / L3 */}
      <Win from={wf(scene, 1, 'six choices')} to={L(3)}>
        <EqSplit x={1000} y={290} parts={[[X`6`, wf(scene, 1, 'six choices')], [X`\times 5`, wf(scene, 1, 'five')], [X`\times 4`, wf(scene, 1, 'four')], [X`= 120`, wf(scene, 1, 'one hundred twenty')]]} />
        <Label x={1000} y={375} center={false} start={wf(scene, 1, 'orders')} color={C.muted}>orders</Label>
        <EqSplit x={1000} y={445} parts={[[X`3 \times 2 \times 1`, wf(scene, 2, 'each')], [X`= 6`, wf(scene, 2, 'six', 0, 0, 0)]]} />
        {['PQR', 'PRQ', 'QPR', 'QRP', 'RPQ', 'RQP'].map((o, i) => (
          <Label key={o} x={1000 + (i % 3) * 190} y={530 + Math.floor(i / 3) * 62} center={false} start={wf(scene, 2, 'orders') + i * 4} size={48} color={VIO}>{o}</Label>
        ))}
        <EqSplit x={1000} y={680} parts={[[X`120 \div 6 =`, wf(scene, 2, 'one hundred twenty')], [X`20`, wf(scene, 2, 'twenty triangles')]]} lastColor={OK} />
      </Win>
      {/* counts under bins */}
      <Label x={BX[0] + 135} y={564} start={wf(scene, 3, 'six')} size={60} weight={900} color={VIO}>6</Label>
      <Label x={BX[1] + 135} y={564} start={wf(scene, 7, 'twelve')} size={60} weight={900} color={TEAL}>12</Label>
      <Label x={BX[2] + 135} y={564} start={wf(scene, 8, 'two')} size={60} weight={900} color="#5f6b85">2</Label>
      <Chip x={560} y={500} center start={wf(scene, 6, 'exactly')} end={L(7)} color={TEAL} soft size={48}>= 90°, not wide</Chip>
      <Label x={560} y={545} start={wf(scene, 5, 'rectangle')} end={L(6)} size={48} color={TEAL} bg>rectangle</Label>
      <Label x={610} y={422} start={wf(scene, 8, 'equilateral')} end={L(9)} size={48} color="#5f6b85" bg>60°</Label>
      {/* L8 row / L10 row / L11 pill */}
      <EqSplit x={1000} y={730} end={L(9)} parts={[[X`3 \times 4`, wf(scene, 7, 'four')], [X`= 12`, wf(scene, 7, 'twelve')]]} lastColor={TEAL} />
      <EqSplit x={1000} y={730} end={eqEnd} parts={[[X`6`, wf(scene, 9, 'six')], [X`+ 12`, wf(scene, 9, 'twelve')], [X`+ 2`, wf(scene, 9, 'two')], [X`= 20 \checkmark`, wf(scene, 9, 'twenty')]]} lastColor={OK} />
      <Chip x={BX[0] + 135} y={630} center start={wf(scene, 9, 'obtuse')} end={L(10)} color={VIO} size={48}>wide</Chip>
      <Chip x={1000} y={638} start={L(10)} color={VIO} size={48}>When to use it</Chip>
      <Chip x={1000} y={710} start={wf(scene, 10, 'proof')} color={VIO} soft size={48}>Want proof no case is missed</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; end: number; head: string; children: React.ReactNode }> = ({ x, y, start, end, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = f >= end ? 0.38 : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 850, height: 310, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim, transform: `translateY(${(1 - ease(f, start, 10)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 30, top: 14, fontSize: 60, fontWeight: 900, color: RED }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const bin = (x: number, y: number, label: string, col: string, start: number, on = true) => (
    <Chip x={x} y={y} start={start} color={col} soft={!on} size={48}>{label}</Chip>
  );
  const sub = (i: number, phrase: string, nth = 0) => wf(scene, i, phrase, 0, 0, nth);
  return (
    <>
      <TrapCard x={50} y={150} start={0} end={L(1)} head="D 12">
        {bin(260, 24, '1 side: 12', TEAL, sub(0, 'twelve', 1))}
        <div style={{ position: 'absolute', left: 30, top: 150, width: 780, fontSize: 52, fontWeight: 800, color: RED, opacity: ease(f, sub(0, 'right'), 8) }}>90° is not &gt; 90°</div>
      </TrapCard>
      <TrapCard x={1020} y={150} start={L(1)} end={L(2)} head="E 14">
        {bin(190, 24, '1 side: 12', TEAL, sub(1, 'twelve'))}
        {bin(490, 24, '0 sides: 2', MET, sub(1, 'two'))}
        <div style={{ position: 'absolute', left: 30, top: 130, whiteSpace: 'nowrap', opacity: ease(f, sub(1, 'two'), 8) }}><Tex tex={X`12 + 2 = 14`} size={64} color={INK} /></div>
        <div style={{ position: 'absolute', left: 30, top: 225, width: 780, fontSize: 52, fontWeight: 800, color: RED, opacity: ease(f, sub(1, 'wide'), 8) }}>these have NO wide angle</div>
      </TrapCard>
      <TrapCard x={50} y={490} start={L(2)} end={L(3)} head="C 8">
        <div style={{ position: 'absolute', left: 30, top: 110, whiteSpace: 'nowrap', opacity: ease(f, sub(2, 'twenty'), 8) }}><Tex tex={X`20 - 12 = 8`} size={64} color={INK} /></div>
        <div style={{ position: 'absolute', left: 30, top: 215, width: 780, fontSize: 52, fontWeight: 800, color: RED, opacity: ease(f, sub(2, 'ones'), 8) }}>forgot the equilateral ones</div>
      </TrapCard>
      <TrapCard x={1020} y={490} start={L(3)} end={INF} head="A 2">
        {bin(260, 24, '0 sides: 2', MET, sub(3, 'two'))}
        <div style={{ position: 'absolute', left: 30, top: 130, width: 780, fontSize: 52, fontWeight: 800, color: RED, opacity: ease(f, sub(3, 'ninety'), 8) }}>every angle &lt; 90°: 60°, 60°, 60°</div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const OCT = HX(960, 430, 300, 8);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Body pts={OCT} />
      <Dots pts={OCT} r={11} />
    </Svg>
    <Chip x={1380} y={380} start={wf(scene, 0, 'eight corners')} color={VIO} size={56}>8 corners</Chip>
    <div style={{ position: 'absolute', left: 50, top: 240 }}>
      <VCard start={wf(scene, 1, 'how')} />
    </div>
  </>
);
const VCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ width: 560, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 10) }}>
      How many triangles have an angle &gt; 90°?
    </div>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const pts = HX(380, 480, 230, 8);
  return (
    <>
      <Svg>
        <Body pts={pts} />
        <Dots pts={pts} r={9} />
      </Svg>
      <div style={{ position: 'absolute', left: 740, top: 190, width: 640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35 }}>
        8 corners of a regular octagon: how many triangles have an angle &gt; 90°?
      </div>
      <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const O8 = HX(560, 450, 300, 8);
const O_START = O8[0];
const OSL = [-67.5, -45, -22.5, 0, 22.5, 45, 67.5];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 5);
  const dsum = sq(scene, 0, 'five diagonals six');
  void dsum;
  const d0 = wf(scene, 0, 'diagonals');
  const dEnd = wf(scene, 0, 'six', 0, -30);
  const dst = (dEnd - d0) / 4;
  const dstart = [0, 1, 2, 3, 4].map((i) => Math.round(d0 + i * dst));
  const neigh1 = O8[1], neigh7 = O8[7];
  const three = wf(scene, 4, 'three');
  const lbl = (i: number): Pt => {
    const a = (OSL[i] + OSL[i + 1]) / 2;
    return [O_START[0] + 270 * Math.cos(rad(a)), O_START[1] + 270 * Math.sin(rad(a))];
  };
  void lbl;
  return (
    <>
      <Svg>
        <Body pts={O8} />
        <Sec v={O_START} a0={-67.5} a1={67.5} rho={90} fill="rgba(123,97,255,0.28)" start={wf(scene, 0, 'one hundred thirty-five')} />
        {[0, 1, 2, 3, 4].map((i) => <Ln key={i} a={O_START} b={O8[i + 2]} start={dstart[i]} dur={14} color={MET} w={6} />)}
        {/* L3: both neighbours = 6 slices */}
        <Shape pts={[neigh1, O_START, neigh7]} start={wf(scene, 2, 'six', 0, 0, 1)} end={L(3)} fill="rgba(123,97,255,0.3)" stroke={VIO} sw={7} />
        {/* L4: the two 5-slice triangles */}
        <Shape pts={[O_START, O8[1], O8[6]]} start={wf(scene, 3, 'five')} end={wf(scene, 3, 'two', 0, 0, 1) - 20} fill="rgba(123,97,255,0.2)" stroke={VIO} sw={7} />
        <Shape pts={[O_START, O8[7], O8[2]]} start={wf(scene, 3, 'two', 0, 0, 1) - 20} end={L(4)} fill="rgba(123,97,255,0.2)" stroke={VIO} sw={7} />
        <Dots pts={O8} r={10} />
      </Svg>
      <Label x={O_START[0] + 70} y={O_START[1] - 100} start={wf(scene, 0, 'one hundred thirty-five')} end={dstart[0]} color={VIO} bg>135°</Label>
      <Eq x={1000} y={185} start={wf(scene, 0, 'five diagonals')} tex={X`5 \text{ diagonals} \to 6 \text{ slices}`} size={56} end={L(1)} />
      <Win from={L(1)} to={INF}>
        <EqSplit x={1000} y={185} parts={[[X`135^\circ \div 6 =`, wf(scene, 1, 'each')], [X`22.5^\circ`, wf(scene, 1, 'twenty-two')]]} lastColor={VIO} />
        <EqSplit x={1000} y={270} parts={[[X`4 \times 22.5^\circ =`, wf(scene, 1, 'four')], [X`90^\circ`, wf(scene, 1, 'ninety')]]} lastColor={TEAL} />
      </Win>
      <Label x={1000} y={380} center={false} start={wf(scene, 2, 'wide')} color={VIO} size={56} weight={900}>wide: 5 or 6 slices</Label>
      <Chip x={1000} y={470} start={wf(scene, 3, 'two', 0, 0, 1)} color={VIO} size={52}>2 ways</Chip>
      <Win from={L(4)} to={INF}>
        <EqSplit x={1000} y={560} parts={[[X`1 + 2 =`, wf(scene, 4, 'each')], [X`3 \text{ per corner}`, three]]} />
        <EqSplit x={1000} y={645} parts={[[X`8 \text{ corners}`, wf(scene, 4, 'eight')], [X`\times 3 =`, wf(scene, 4, 'three each')], [X`24`, wf(scene, 5, 'twenty-four')]]} lastColor={OK} />
      </Win>
      <Confetti x={1700} y={330} start={end - 6} seed={9} />
      <Badge x={1700} y={330} value="24" start={wf(scene, 5, 'twenty-four')} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const pts = HX(480, 440, 220);
  return (
    <>
      <Svg>
        <Win2 from={wf(scene, 0, 'polygon')} to={L2}>
          <Body pts={pts} />
          {[1, 2, 3, 4].map((i) => <Ln key={i} a={pts[0]} b={pts[i + 1 > 5 ? 5 : i + 1]} start={wf(scene, 0, 'diagonals')} color={MET} w={6} />)}
          {[0, 1, 2, 3].map((k) => <Sec key={k} v={pts[0]} a0={SLICE[k]} a1={SLICE[k + 1]} rho={150} fill={TINT[k % 2]} start={wf(scene, 0, 'equal')} />)}
        </Win2>
      </Svg>
      <Label x={1250} y={220} center start={wf(scene, 0, 'diagonals')} end={L2} size={64} weight={900} w={1100}>Diagonals from one corner cut a regular polygon into EQUAL slices</Label>
      <Label x={1250} y={250} center start={wf(scene, 1, 'count')} end={L3 + 400} size={64} weight={900} color={VIO} w={1100}>Count slices → size each angle</Label>
      <Label x={1250} y={400} center start={wf(scene, 1, 'give')} end={L3 + 400} size={60} weight={800} w={1100}>One wide triangle ↔ its wide corner</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};
const Win2: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  return <g opacity={vis(f, from, to, 10)}>{children}</g>;
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-slices': Slices,
  'sol1-rule': Rule,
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

// YouTube thumbnail (`<slug>-thumb`): the hexagon with two neutral triangles and a "?". No answer, no choices, no slices.
export const Thumb: React.FC = () => {
  const cx = 330, cy = 300, r = 250;
  const pts = HX(cx, cy, r);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Find the', <span key="u" style={{ color: RED, fontSize: 84, whiteSpace: 'nowrap' }}>Wide Ones</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={560} viewBox="0 0 660 560" style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={pstr(pts)} fill={HEXFILL} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <polygon points={pstr([pts[0], pts[2], pts[3]])} fill="rgba(123,97,255,0.2)" stroke={VIO} strokeWidth={10} strokeLinejoin="round" />
          <polygon points={pstr([pts[1], pts[4], pts[5]])} fill="rgba(245,159,10,0.2)" stroke={C.amber} strokeWidth={10} strokeLinejoin="round" />
          {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={13} fill={INK} />)}
        </svg>
        <div style={{ position: 'absolute', left: pts[1][0] - 60, top: pts[1][1] - 110, width: 120, height: 120, borderRadius: '50%', background: RED, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
