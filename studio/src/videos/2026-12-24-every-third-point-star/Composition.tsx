import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-every-third-point-star';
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
const INK = C.ink;
const GREY = '#cfd4e2';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const NORM: Words = {};
for (const [k, v] of Object.entries(WORDS as unknown as Words)) {
  if (k.endsWith(':segs')) continue;
  NORM[k] = v.flatMap(([w, fr]) =>
    w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean).map((t) => [t, fr] as [string, number]),
  );
}
const WS = (s: Scene, i: number) => NORM[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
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

const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const W = (t: string) => <span>{t}</span>;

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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.86), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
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

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Big: React.FC<{ x: number; y: number; start: number; value: string; sub?: string }> = ({ x, y, start, value, sub }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 260, top: y - 150, width: 520, textAlign: 'center', transform: `scale(${s})` }}>
      <div style={{ display: 'inline-block', background: OK, color: '#fff', borderRadius: 60, padding: '10px 56px', fontSize: 150, fontWeight: 900, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      {sub && <div style={{ fontSize: 96, fontWeight: 900, color: OK, marginTop: 10 }}>{sub}</div>}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- geometry (d = degrees clockwise from the top of the circle) ----------
const FC: [number, number] = [560, 465];
const FR = 310;
const DARK_AMB = '#d98200';
const LAV = '#cfc6ff';
const rad = (d: number) => (d * Math.PI) / 180;
const pd = (d: number, cx = FC[0], cy = FC[1], R = FR): [number, number] => [cx + R * Math.sin(rad(d)), cy - R * Math.cos(rad(d))];
const arcD = (d0: number, d1: number, cx = FC[0], cy = FC[1], R = FR) => {
  const [x0, y0] = pd(d0, cx, cy, R);
  const [x1, y1] = pd(d1, cx, cy, R);
  return `M ${x0} ${y0} A ${R} ${R} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};
const Svg: React.FC<{ children: React.ReactNode; w?: number; h?: number }> = ({ children, w = 1920, h = 1080 }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);
/** SVG text with a page-coloured halo, so lines behind it stay readable. */
const Halo: React.FC<{ x: number; y: number; size?: number; color: string; o?: number; children: React.ReactNode }> = ({ x, y, size = 52, color, o = 1, children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} stroke={C.bg} strokeWidth={14} strokeLinejoin="round" paintOrder="stroke" textAnchor="middle" dominantBaseline="central" opacity={o}>{children}</text>
);

type Geo = { cx?: number; cy?: number; R?: number };

/** A thick coloured piece of the circle that draws itself clockwise from d0 to d1. */
const Seg: React.FC<Geo & { d0: number; d1: number; start: number; end?: number; color: string; sw?: number; dur?: number }> = ({ cx, cy, R, d0, d1, start, end = INF, color, sw = 18, dur = 14 }) => {
  const f = useCurrentFrame();
  if (f <= start || f >= end) return null;
  return <Svg><path d={arcD(d0, d0 + (d1 - d0) * ease(f, start, dur), cx, cy, R)} fill="none" stroke={color} strokeWidth={sw} opacity={1 - ease(f, end - 7, 7)} /></Svg>;
};

/** Counted steps: hop j goes from d0 + j·step to d0 + (j + 1)·step outside the circle, its number at the landing point. */
const Hops: React.FC<Geo & { d0: number; step: number; ats: number[]; end?: number; color?: string; lsz?: number; nums?: boolean; off?: number }> = ({
  cx = FC[0], cy = FC[1], R = FR, d0, step, ats, end = INF, color = VIO, lsz = 48, nums = true, off = 48,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 7, 7)}>
        {ats.map((s, j) => {
          if (f < s) return null;
          const a = d0 + j * step;
          const p0 = pd(a, cx, cy, R + 14);
          const p1 = pd(a + step, cx, cy, R + 14);
          const m = pd(a + step / 2, cx, cy, (R + 14) / Math.cos(rad(step / 2)) + 34);
          const n = pd(a + step, cx, cy, R + off);
          const t = pd(a + step, cx, cy, R - 16);
          const t2 = pd(a + step, cx, cy, R + 14);
          return (
            <g key={j}>
              <path d={`M ${p0[0]} ${p0[1]} Q ${m[0]} ${m[1]} ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, s, 8)} />
              <line x1={t[0]} y1={t[1]} x2={t2[0]} y2={t2[1]} stroke={color} strokeWidth={8} strokeLinecap="round" opacity={ease(f, s + 5, 4)} />
              {nums && <Halo x={n[0]} y={n[1]} size={lsz} color={color} o={ease(f, s + 4, 6)}>{j + 1}</Halo>}
            </g>
          );
        })}
      </g>
    </Svg>
  );
};

type Ch = { a: number; b: number; at: number; dur?: number; color?: string; sw?: number };
/** ALL n lines i → i + k (a star with a common factor is several separate shapes, never one pencil path). */
const lines = (n: number, k: number, t0: number, dt: number, dur: number, color: string, sw = 6): Ch[] =>
  Array.from({ length: n }, (_, j) => ({ a: j, b: j + k, at: t0 + j * dt, dur, color, sw }));

/** n equally spaced points on a circle with chords drawn on at their own frames. */
const Star: React.FC<Geo & { n: number; chords?: Ch[]; dotsAt?: number; dotStep?: number; dotR?: number; only?: number[]; ring?: boolean; start?: number; end?: number }> = ({
  n, cx = FC[0], cy = FC[1], R = FR, ring = true, chords = [], dotsAt = INF, dotStep = 0, dotR = 13, only, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = (i: number) => pd((360 / n) * i, cx, cy, R);
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 7, 7)}>
        {ring && <circle cx={cx} cy={cy} r={R} fill="none" stroke={GREY} strokeWidth={4} />}
        {chords.map((c, j) => {
          const p = Math.max(0, Math.min(1, (f - c.at) / (c.dur ?? 12)));
          if (p <= 0) return null;
          const [x1, y1] = P(c.a);
          const [x2, y2] = P(c.b);
          return <line key={j} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={c.color ?? GRN} strokeWidth={c.sw ?? 6} strokeLinecap="round" />;
        })}
        {(only ?? Array.from({ length: n }, (_, i) => i)).map((i, j) => {
          const s = dotsAt + j * dotStep;
          if (f < s) return null;
          const [x, y] = P(i);
          return <circle key={i} cx={x} cy={y} r={dotR * Math.min(1, pop(f, s))} fill="#fff" stroke={INK} strokeWidth={4} />;
        })}
      </g>
    </Svg>
  );
};

/** One tip at the top of the circle: two lines to the ends of the far arc. The tip is drawn `t` degrees wide. */
const TipFig: React.FC<Geo & { t: number; start?: number; end?: number; label?: string; labelAt?: number; arcAt?: number; endsAt?: number; ring?: boolean; lsz?: number; w?: number; h?: number }> = ({
  cx = FC[0], cy = FC[1], R = FR, t, start = 0, end = INF, label, labelAt = INF, arcAt = INF, endsAt = INF, ring = true, lsz = 56, w = 1920, h = 1080,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P0 = pd(0, cx, cy, R);
  const Ea = pd(180 + t, cx, cy, R);
  const Eb = pd(180 - t, cx, cy, R);
  const r = Math.max(56, R * 0.3);
  const m = (s: number) => [P0[0] + s * r * Math.sin(rad(t / 2)), P0[1] + r * Math.cos(rad(t / 2))];
  return (
    <Svg w={w} h={h}>
      <g opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
        {ring && <circle cx={cx} cy={cy} r={R} fill="none" stroke={GREY} strokeWidth={4} />}
        {f >= arcAt && <path d={arcD(180 - t, 180 - t + 2 * t * ease(f, arcAt, 16) + 0.01, cx, cy, R)} fill="none" stroke={GRN} strokeWidth={18} />}
        {[Ea, Eb].map((E, i) => <line key={i} x1={P0[0]} y1={P0[1]} x2={E[0]} y2={E[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
        <path d={`M ${P0[0]} ${P0[1]} L ${m(-1)[0]} ${m(-1)[1]} A ${r} ${r} 0 0 0 ${m(1)[0]} ${m(1)[1]} Z`} fill="rgba(245,159,10,0.35)" stroke={AMB} strokeWidth={5} />
        <circle cx={P0[0]} cy={P0[1]} r={13} fill={INK} />
        {f >= endsAt && [Ea, Eb].map((E, i) => <circle key={i} cx={E[0]} cy={E[1]} r={14 * Math.min(1, pop(f, endsAt))} fill="#fff" stroke={INK} strokeWidth={5} />)}
        {f >= labelAt && label && <Halo x={P0[0]} y={P0[1] + Math.max(r + lsz * 0.62, (0.95 * lsz) / Math.tan(rad(t / 2)) + 0.4 * lsz)} size={lsz} color={DARK_AMB} o={ease(f, labelAt, 8)}>{label}</Halo>}
      </g>
    </Svg>
  );
};

/** The pencil: its point is at (x, y) and it points along `ang` (radians, screen axes). */
const Pencil: React.FC<{ x: number; y: number; ang: number }> = ({ x, y, ang }) => (
  <g transform={`translate(${x} ${y}) rotate(${(ang * 180) / Math.PI + 180}) scale(0.7)`}>
    <polygon points="0,0 34,-14 34,14" fill="#f2c9a0" stroke={INK} strokeWidth={3} />
    <polygon points="0,0 12,-5 12,5" fill={INK} />
    <rect x={34} y={-14} width={90} height={28} fill={AMB} stroke={INK} strokeWidth={3} />
    <rect x={124} y={-14} width={20} height={28} fill="#e8eaf1" stroke={INK} strokeWidth={3} />
    <rect x={144} y={-14} width={22} height={28} rx={8} fill={RED} stroke={INK} strokeWidth={3} />
  </g>
);

/** Pencil draws point 0 → k, then swings there onto the next line (n points, step k). */
const PencilSwing: React.FC<Geo & { n: number; k: number; draw: [number, number]; swing: number; label: string; labelAt: number; pencilEnd?: number; end?: number }> = ({ cx, cy, R, n, k, draw, swing, label, labelAt, pencilEnd = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < draw[0] || f >= end) return null;
  const st = (360 / n) * k;
  const A = pd(0, cx, cy, R), B = pd(st, cx, cy, R), D = pd(2 * st, cx, cy, R);
  const u = ease(f, draw[0], draw[1] - draw[0]);
  const a0 = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const a1 = a0 + rad(st); // same line spun by k steps, so the swing is k steps
  const a = a0 + (a1 - a0) * ease(f, swing, 26);
  const r = 84;
  const q = (ang: number, s = r) => [B[0] + s * Math.cos(ang), B[1] + s * Math.sin(ang)];
  const on = f > swing;
  const lp = q(a0 + 0.3 * (a1 - a0), r + 70);
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 7, 7)}>
        <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * u} y2={A[1] + (B[1] - A[1]) * u} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
        {on && <line x1={B[0]} y1={B[1]} x2={q(a0, 118)[0]} y2={q(a0, 118)[1]} stroke={INK} strokeWidth={5} strokeDasharray="12 10" opacity={ease(f, swing, 8)} />}
        {on && <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={ease(f, swing + 22, 10)} />}
        {on && <path d={`M ${q(a0)[0]} ${q(a0)[1]} A ${r} ${r} 0 0 1 ${q(a)[0]} ${q(a)[1]}`} fill="none" stroke={AMB} strokeWidth={11} strokeLinecap="round" />}
        <g opacity={1 - ease(f, pencilEnd - 8, 8)}><Pencil x={A[0] + (B[0] - A[0]) * u} y={A[1] + (B[1] - A[1]) * u} ang={a} /></g>
        {f >= labelAt && <Halo x={lp[0]} y={lp[1]} size={52} color={DARK_AMB} o={ease(f, labelAt, 8)}>{label}</Halo>}
      </g>
    </Svg>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['5', '8', '10', '12', '15'];
const QCard: React.FC<{ at?: number; ms?: number[] }> = ({ at: s = -50, ms = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  const m = (i: number, children: React.ReactNode) => (f < ms[i] ? <span>{children}</span> : <Mark on={ms[i]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 50, top: 130, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, s, 8) }}>
      Some points are equally spaced around a circle. Each point is joined to the two points that are {m(0, 'three steps away')} from it around the circle, making a star. Each tip angle of the star is {m(1, '72°')}. {m(2, 'How many points')} are there?
    </div>
  );
};
const ChoiceRow: React.FC<{ x?: number; y?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x = 50, y = 710, pulses = [], greenAt = INF, start = -50 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.08, Math.max(0.9, pop(f, greenAt))) : 1)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro: a short piece of a much bigger circle, fading at both ends (nothing to count) ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = { cx: 960, cy: 1330, R: 900 };
  const S = 9.5;
  const p = (i: number) => pd(i * S, G.cx, G.cy, G.R);
  const t1 = wf(scene, 0, 'draw'), t2 = wf(scene, 0, 'repeat');
  const h1 = [wf(scene, 0, 'jump'), wf(scene, 0, 'three') + 6, wf(scene, 0, 'steps') + 8];
  const u = f < t2 ? -3 + 3 * ease(f, t1, 20) : 3 * ease(f, t2 + 18, 20);
  const seg = u < 0 ? [p(-3), p(0), (u + 3) / 3] as const : [p(0), p(3), u / 3] as const;
  const x = seg[0][0] + (seg[1][0] - seg[0][0]) * seg[2];
  const y = seg[0][1] + (seg[1][1] - seg[0][1]) * seg[2];
  const ang = Math.atan2(seg[1][1] - seg[0][1], seg[1][0] - seg[0][0]);
  const ln = (a: [number, number], bx: number, by: number) => <line x1={a[0]} y1={a[1]} x2={bx} y2={by} stroke={GRN} strokeWidth={9} strokeLinecap="round" />;
  const fade = (i: number) => [1, 1, 1, 1, 0.45, 0.18][Math.abs(i)];
  return (
    <>
      <Svg>
        {Array.from({ length: 10 }, (_, j) => j - 5).map((i) => (
          <path key={i} d={arcD(i * S, (i + 1) * S, G.cx, G.cy, G.R)} fill="none" stroke={GREY} strokeWidth={6} opacity={Math.min(fade(i), fade(i + 1))} />
        ))}
        {f >= t1 && (u < 0 ? ln(p(-3), x, y) : ln(p(-3), p(0)[0], p(0)[1]))}
        {u > 0 && ln(p(0), x, y)}
        {Array.from({ length: 11 }, (_, j) => j - 5).map((i) => <circle key={i} cx={p(i)[0]} cy={p(i)[1]} r={18} fill="#fff" stroke={INK} strokeWidth={5} opacity={fade(i)} />)}
        <Pencil x={x} y={y} ang={ang} />
      </Svg>
      <Hops {...G} d0={-3 * S} step={S} ats={h1} lsz={64} off={78} />
      <Hops {...G} d0={0} step={S} ats={[t2, t2 + 6, t2 + 12]} lsz={64} off={78} />
      <Chip x={960} y={680} center start={wf(scene, 0, 'dots')} color={VIO} size={72}>How many dots?</Chip>
    </>
  );
};

// ---------- question ----------
const QF = { cx: 1430, cy: 470, R: 300 };
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard at={0} ms={[wf(scene, 2, 'three steps'), wf(scene, 3, 'seventy two'), wf(scene, 3, 'how many')]} />
    <ChoiceRow start={4} pulses={['five', 'eight', 'ten', 'twelve', 'fifteen'].map((n) => wf(scene, 4, n))} />
    <TipFig {...QF} t={55} label="72°" labelAt={0} lsz={72} />
  </>
);

// ---------- asked: the 7-point example ----------
const AF = { cx: 1430, cy: 395, R: 215 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = 360 / 7;
  const three = wf(scene, 0, 'three steps');
  const each = wf(scene, 0, 'each way');
  const draw = wf(scene, 0, 'draw');
  const same = wf(scene, 1, 'same');
  const all = lines(7, 3, 0, 0, 14, GRN);
  // from the top: 0 → 3 and 4 → 0 first, the other five in line 2
  const chords = all.map((c) => (c.a === 0 ? { ...c, at: draw } : c.a === 4 ? { a: 7, b: 4, at: draw + 14, dur: 14, color: GRN, sw: 6 } : { ...c, at: same + [0, 0, 12, 24, 0, 36, 48][c.a] }));
  const goal = wf(scene, 2, 'goal');
  return (
    <>
      <QCard />
      <ChoiceRow />
      <div style={{ opacity: 1 - 0.6 * ease(f, goal, 12) }}>
        <Star n={7} {...AF} dotsAt={wf(scene, 0, 'seven')} dotStep={2} chords={chords} />
        <Hops {...AF} d0={0} step={st} ats={[three, three + 6, three + 12]} end={same} />
        <Hops {...AF} d0={0} step={-st} ats={[each, each + 6, each + 12]} end={same} color={DARK_AMB} />
      </div>
      <Chip x={1430} y={632} center start={wf(scene, 2, 'every tip')} color={DARK_AMB} soft size={52}>Goal: every tip = 72°</Chip>
      <Chip x={1430} y={730} center start={wf(scene, 2, 'number')} color={VIO} soft size={52}>How many points?</Chip>
    </>
  );
};

const PF = { cx: 1190, cy: 455, R: 195 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow />
    <TipFig {...PF} t={55} start={-20} label="72°" labelAt={-20} />
    <Countdown scene={scene} seconds={5} x={1620} y={455} tick={TICK} />
  </>
);

// ---------- solution 1: half the far arc ----------
const SideLabels: React.FC<{ before: number; after: number; end: number }> = ({ before, after, end }) => (
  <>
    <Label x={150} y={615} center start={before} end={end} size={48} color={VIO}><div style={{ textAlign: 'center' }}>3 steps<br />before</div></Label>
    <Label x={960} y={615} center start={after} end={end} size={48} color={VIO}><div style={{ textAlign: 'center' }}>3 steps<br />after</div></Label>
  </>
);
const RX = 1040;
const Arc1: SceneComponent = ({ scene }) => {
  const opens = wf(scene, 3, 'opens');
  const a144 = wf(scene, 3, 'one hundred');
  return (
    <>
      <TipFig t={72} start={-30} label="72°" labelAt={-20} endsAt={wf(scene, 0, 'points')} arcAt={wf(scene, 1, 'arc')} />
      <SideLabels before={wf(scene, 0, 'before')} after={wf(scene, 0, 'after')} end={at(scene, 2)} />
      <Label x={FC[0]} y={690} center start={wf(scene, 1, 'far side')} end={a144} size={52} color={GRN}>far arc</Label>
      <Label x={FC[0]} y={684} center start={a144} size={60} weight={900} color={GRN}>144°</Label>
      <Chip x={RX} y={160} start={wf(scene, 2, 'inscribed')} color={VIO} size={52}>inscribed angle rule</Chip>
      <EqSplit x={RX} y={280} size={60} parts={[[W('angle'), wf(scene, 2, 'an angle')], [T`= \dfrac{1}{2} \times`, wf(scene, 2, 'half')], [W('far arc'), wf(scene, 2, 'arc')]]} />
      <EqSplit x={RX} y={450} size={60} parts={[[W('tip'), wf(scene, 3, 'seventy two degree')], [T`= 72^\circ`, wf(scene, 3, 'seventy two degree')]]} />
      <EqSplit x={RX} y={550} size={60} parts={[[W('far arc'), opens], [T`= 2 \times 72^\circ =`, opens], [T`144^\circ`, a144]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: count the steps ----------
const FIFTHS = [108, 180, 252, 324, 396]; // start angles: two pieces make the far arc (108° → 252°)
const FCOL = [GRN, BLU, AMB, VIO, '#ef6fae'];
const Count: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const five = w(0, 'five pieces');
  const two = w(1, 'takes two');
  const left = w(1, 'and three fifths');
  const r1 = w(2, 'three steps'), r2 = w(2, 'three on');
  const ten = w(6, 'ten');
  const step = w(7, 'each step');
  const four = w(7, 'or four');
  return (
    <>
      <Star n={10} start={-30} end={ten} />
      <Seg d0={108} d1={252} start={-30} end={five + 21} color={GRN} />
      {/* L1: five equal pieces; L2: two of them are the far arc */}
      {FIFTHS.map((d, j) => <Seg key={j} d0={d + 0.8} d1={d + 71.2} start={five + j * 7} end={j < 2 ? two + 8 : left + 8} color={FCOL[j]} />)}
      {FIFTHS.map((d, j) => <Seg key={j} d0={d + 0.8} d1={d + 71.2} start={j < 2 ? two : left} end={ten} color={j < 2 ? GRN : LAV} dur={8} />)}
      <TipFig t={72} ring={false} start={-30} end={ten} label="72°" labelAt={-20} endsAt={-20} />
      <Label x={FC[0]} y={684} center start={w(1, 'two fifths')} end={ten} size={56} weight={900} color={GRN}>2/5</Label>
      <Win from={0} to={L(3)}>
        <EqSplit x={RX} y={150} size={60} parts={[[T`360^\circ`, w(0, 'three hundred')], [T`= 5 \times 72^\circ`, five]]} />
        <EqSplit x={RX} y={245} size={60} parts={[[W('far arc'), w(1, 'far arc')], [T`= \dfrac{2}{5}`, w(1, 'two fifths')]]} lastColor={GRN} />
        <EqSplit x={RX} y={425} size={60} parts={[[W('the rest'), left], [T`= \dfrac{3}{5}`, left]]} lastColor={VIO} />
        <EqSplit x={RX} y={615} size={60} parts={[[T`3`, r1], [T`+\ 3`, r2], [T`= 6 \text{ steps}`, w(2, 'six steps')]]} lastColor={VIO} />
      </Win>
      <Hops d0={0} step={36} ats={[r1, r1 + 9, r1 + 18]} end={ten} />
      <Hops d0={0} step={-36} ats={[r2, r2 + 9, r2 + 18]} end={ten} />
      {/* L4-L6 */}
      <Win from={L(3)} to={ten}>
        <EqSplit x={RX} y={150} size={60} parts={[[T`\dfrac{3}{5} \text{ of the circle}`, w(3, 'three fifths')], [T`= 6 \text{ steps}`, w(3, 'three fifths')]]} />
        <EqSplit x={RX} y={330} size={60} parts={[[T`\dfrac{1}{5} \text{ of the circle}`, w(3, 'one fifth')], [T`= 2 \text{ steps}`, w(3, 'two steps')]]} lastColor={VIO} />
        <EqSplit x={RX} y={520} size={60} parts={[[W('whole circle'), w(4, 'whole circle')], [T`= 5 \times 2 \text{ steps}`, w(4, 'five times')]]} lastColor={VIO} />
        <Chip x={RX} y={630} start={w(5, 'as many')} color={GRN} size={56}>points = steps</Chip>
      </Win>
      <Star n={10} ring={false} start={w(5, 'points')} end={ten} dotsAt={w(5, 'points')} dotStep={3} only={[0, 1, 2, 3, 9, 8, 7]} />
      {/* L7: the answer */}
      <Star n={10} start={ten} dotsAt={ten - 20} chords={lines(10, 3, ten + 2, 4, 12, INK, 6)} />
      <Win from={ten} to={L(7)}>
        <Big x={1440} y={330} start={ten} value="10" sub="points" />
      </Win>
      <ChoiceRow x={990} y={740} start={ten} greenAt={w(6, 'choice')} />
      <Chime start={lineEnd(scene, 6)} />
      {/* L8-L9: the check */}
      <Hops d0={0} step={36} ats={[step]} color={VIO} nums={false} end={w(7, 'far arc')} />
      <Seg d0={108} d1={252} start={w(7, 'far arc')} color={GRN} />
      <Hops d0={108} step={36} ats={[0, 7, 14, 21].map((k) => four + k)} color={GRN} />
      <TipFig t={72} ring={false} start={w(8, 'half')} label="72°" labelAt={w(8, 'seventy two')} />
      <EqSplit x={RX} y={150} size={60} parts={[[W('1 step'), step], [T`= 360^\circ \div 10 =`, step + 6], [T`36^\circ`, w(7, 'thirty six')]]} lastColor={VIO} />
      <EqSplit x={RX} y={260} size={60} parts={[[W('far arc'), w(7, 'far arc')], [T`= 10 - 6 =`, w(7, 'ten minus')], [T`4 \text{ steps}`, w(7, 'four steps')]]} lastColor={GRN} />
      <EqSplit x={RX} y={400} size={60} parts={[[T`4 \times 36^\circ =`, w(8, 'four')], [T`144^\circ`, w(8, 'one hundred')]]} lastColor={GRN} />
      <EqSplit x={RX} y={510} size={60} parts={[[W('half of 144°'), w(8, 'half')], [T`= 72^\circ`, w(8, 'seventy two')], [<span key="c" style={{ color: OK }}>✓</span>, w(8, 'fits')]]} />
    </>
  );
};

// ---------- solution 2: follow the pencil ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const spun = w(2, 'spun around');
  const s = 108 * ease(f, spun, 40);
  const A = pd(0), B = pd(108);
  const st = w(2, 'three steps');
  const next = w(2, 'new line'); // 108° stays ≥ 2 s
  const when = w(5, 'one'); // so does "= 10 points"
  return (
    <>
      <Star n={10} dotsAt={-20} chords={lines(10, 3, -20, 0, 1, '#dfe3ee')} />
      <PencilSwing n={10} k={3} draw={[w(0, 'trace'), L(1) - 24]} swing={w(1, 'swings')} label="108°" labelAt={w(1, 'one hundred', 0, 0, 1)} end={next + 8} />
      {/* L3: the line itself turns about the centre, three steps */}
      <Win from={L(2)}>
        <Svg>
          <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
          {f >= w(2, 'new line') && (
            <g transform={`rotate(${s} ${FC[0]} ${FC[1]})`}>
              <path d={`M ${A[0]} ${A[1]} L ${FC[0]} ${FC[1]} L ${B[0]} ${B[1]}`} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={4} strokeDasharray="12 10" />
              <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
            </g>
          )}
          <circle cx={FC[0]} cy={FC[1]} r={12} fill={INK} opacity={ease(f, w(2, 'line before'), 8)} />
        </Svg>
      </Win>
      <Hops d0={0} step={36} ats={[st, st + 8, st + 16]} />
      <Win from={L(1)} to={next}>
        <EqSplit x={RX} y={200} size={64} parts={[[W('swing'), w(1, 'swings')], [T`= 180^\circ - 72^\circ`, w(1, 'minus')]]} />
        <EqSplit x={RX} y={310} size={64} parts={[[W('swing'), w(1, 'one hundred', 0, 0, 1)], [T`= 108^\circ`, w(1, 'one hundred', 0, 0, 1)]]} lastColor={DARK_AMB} />
      </Win>
      <Win from={next} to={when}>
        <Label x={RX} y={150} start={next} size={56}>next line = same line,</Label>
        <Label x={RX} y={225} start={spun} size={56} color={VIO}>spun by 3 steps</Label>
        <EqSplit x={RX} y={360} size={60} parts={[[T`3 \text{ steps}`, w(3, 'three steps', 0, 0, 1)], [T`= 108^\circ`, w(3, 'one hundred')]]} />
        <EqSplit x={RX} y={460} size={60} parts={[[T`1 \text{ step}`, w(3, 'one step')], [T`= 36^\circ`, w(3, 'thirty six')]]} lastColor={VIO} />
        <EqSplit x={RX} y={580} size={60} parts={[[T`360^\circ \div 36^\circ`, w(4, 'thirty six')], [T`= 10`, w(4, 'ten')], [W('points'), w(4, 'ten')]]} />
      </Win>
      <Win from={when}>
        <Chip x={RX} y={220} start={when} color={VIO} size={56}>When to use it</Chip>
        <Label x={RX} y={350} start={w(5, 'every line')} size={54}>every line = the same jump</Label>
        <Label x={RX} y={440} start={w(5, 'every swing')} size={54} color={GRN}>every swing matches</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ items: { v: string; from: number; to: number }[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        if (f < it.from) return null;
        const active = f < it.to;
        return (
          <div key={i} style={{ position: 'absolute', left: RX + i * 200, top: 130, width: 176, textAlign: 'center', borderRadius: 24, padding: '6px 0', fontSize: 60, fontWeight: 900, background: active ? RED : '#fff', color: active ? '#fff' : RED, border: `5px solid ${RED}`, opacity: (active ? 1 : 0.4) * ease(f, it.from, 8), transform: `scale(${pop(f, it.from)})` }}>
            {it.v}
          </div>
        );
      })}
    </>
  );
};
/** The true star of a wrong choice: n points, step three, its far arc and its real tip. */
const TrapStar: React.FC<{ n: number; dots: number; draw: number; arc: number; tip: number }> = ({ n, dots, draw, arc, tip }) => {
  const st = 360 / n;
  const t = Math.abs(180 - 3 * st);
  return (
    <>
      <Star n={n} dotsAt={dots} chords={lines(n, 3, draw, 3, 12, '#9aa3b5', 5)} />
      <Seg d0={3 * st} d1={(n - 3) * st} start={arc} color={GRN} />
      <TipFig t={t} ring={false} start={tip} label={`${t}°`} labelAt={tip} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const one = w(1, 'three steps'), other = w(1, 'two steps');
  // each card stays until the next one is named, so its result is up ≥ 2 s
  const five = w(1, 'five points'), e15 = w(3, 'fifteen'), nine = w(4, 'leave'), b8 = w(5, 'eight'), d12 = w(6, 'twelve');
  return (
    <>
      <TrapHead items={[
        { v: 'A 5', from: w(0, 'five'), to: e15 },
        { v: 'E 15', from: e15, to: b8 },
        { v: 'B 8', from: b8, to: d12 },
        { v: 'D 12', from: d12, to: INF },
      ]} />
      {/* A 5 */}
      <Win from={0} to={e15}>
        <TrapStar n={5} dots={w(0, 'five')} draw={L(2)} arc={INF} tip={w(2, 'thirty six')} />
        <Seg d0={0} d1={72} start={w(0, 'as if')} end={five} color={AMB} />
        <Hops d0={0} step={72} ats={[one, one + 7, one + 14]} />
        <Hops d0={0} step={-72} ats={[other, other + 7]} color={DARK_AMB} off={-52} />
      </Win>
      <Win from={0} to={five}>
        <EqSplit x={RX} y={290} size={60} parts={[[T`360 \div 72`, w(0, 'three hundred')], [T`= 5`, w(0, 'seventy two')]]} />
        <Label x={RX} y={410} start={w(0, 'as if')} size={56} color={RED}>one tip = one step?</Label>
        <Strike x={RX - 10} y={440} w={530} start={w(0, 'a tip')} />
      </Win>
      <Win from={five} to={e15}>
        <Label x={RX} y={290} start={five} size={56}>With 5 points:</Label>
        <Label x={RX} y={380} start={one} size={56} color={VIO}>3 steps one way</Label>
        <Label x={RX} y={460} start={other} size={56} color={DARK_AMB}>= 2 steps the other way</Label>
        <EqSplit x={RX} y={590} size={64} parts={[[W('tip'), w(2, 'its tips')], [T`= 36^\circ`, w(2, 'thirty six')], [T`\neq 72^\circ`, w(2, 'thirty six') + 8]]} lastColor={RED} />
      </Win>
      {/* E 15 */}
      <Win from={e15} to={nine}>
        <TipFig t={72} start={0} label="72°" labelAt={0} arcAt={0} endsAt={0} />
        <Hops d0={0} step={36} ats={[0, 5, 10].map((k) => w(3, 'six steps') + k)} />
        <Hops d0={0} step={-36} ats={[0, 5, 10].map((k) => w(3, 'six steps') + 15 + k)} />
        <EqSplit x={RX} y={255} size={60} parts={[[T`6 \text{ steps} =`, w(3, 'six steps')], [T`\dfrac{2}{5}\ ?`, w(3, 'two fifths')]]} color={RED} />
        <Strike x={RX - 10} y={327} w={430} start={w(3, "they're")} />
        <Label x={RX} y={432} start={w(3, 'two fifths') + 6} size={54} color={RED}>→ 1 fifth = 3, 5 × 3 = 15</Label>
        <EqSplit x={RX} y={530} size={60} parts={[[T`6 \text{ steps} =`, w(3, "they're")], [T`\dfrac{3}{5}`, w(3, 'three fifths')]]} lastColor={VIO} />
      </Win>
      <Win from={nine} to={b8}>
        <TrapStar n={15} dots={nine} draw={nine + 8} arc={w(4, 'far arc')} tip={w(4, 'one hundred')} />
        <EqSplit x={RX} y={290} size={60} parts={[[W('far arc'), w(4, 'nine')], [T`= 15 - 6 = 9 \text{ steps}`, w(4, 'nine')]]} />
        <EqSplit x={RX} y={400} size={60} parts={[[W('1 step'), w(4, 'each step')], [T`= 24^\circ`, w(4, 'twenty four')]]} />
        <EqSplit x={RX} y={510} size={60} parts={[[W('tip'), w(4, 'tips')], [T`= \dfrac{1}{2} \times 9 \times 24^\circ`, w(4, 'tips')]]} />
        <EqSplit x={RX} y={660} size={64} parts={[[W('tip'), w(4, 'one hundred')], [T`= 108^\circ`, w(4, 'one hundred')], [T`\neq 72^\circ`, w(4, 'eight') + 8]]} lastColor={RED} />
      </Win>
      {/* B 8 */}
      <Win from={b8} to={d12}>
        <TrapStar n={8} dots={b8} draw={b8 + 8} arc={w(5, 'two steps')} tip={w(5, 'forty five', 0, 0, 1)} />
        <EqSplit x={RX} y={290} size={60} parts={[[W('far arc'), w(5, 'leaves')], [T`= 8 - 6 = 2 \text{ steps}`, w(5, 'two steps')]]} />
        <EqSplit x={RX} y={400} size={60} parts={[[W('far arc'), w(5, 'far arc')], [T`= 2 \times 45^\circ =`, w(5, 'far arc')], [T`90^\circ`, w(5, 'ninety')]]} lastColor={GRN} />
        <EqSplit x={RX} y={530} size={64} parts={[[W('tip'), w(5, 'tips')], [T`= 45^\circ`, w(5, 'forty five', 0, 0, 1)], [T`\neq 72^\circ`, w(5, 'forty five', 0, 8, 1)]]} lastColor={RED} />
      </Win>
      {/* D 12 */}
      <Win from={d12}>
        <TrapStar n={12} dots={d12} draw={d12 + 8} arc={w(6, 'six steps')} tip={w(6, 'ninety')} />
        <EqSplit x={RX} y={290} size={60} parts={[[W('far arc'), w(6, 'leaves')], [T`= 12 - 6 = 6 \text{ steps}`, w(6, 'six steps')]]} />
        <EqSplit x={RX} y={400} size={60} parts={[[W('far arc'), w(6, 'half the circle')], [W('= half the circle'), w(6, 'half the circle')]]} />
        <EqSplit x={RX} y={530} size={64} parts={[[W('tip'), w(6, 'tips')], [T`= 90^\circ`, w(6, 'ninety')], [T`\neq 72^\circ`, w(6, 'degrees')]]} lastColor={RED} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarText: React.FC<{ cues: [number, number, number] }> = ({ cues }) => (
  <>
    <Chip x={60} y={140} start={-30} color={GRN} size={56}>Your turn!</Chip>
    <Label x={60} y={290} start={cues[0]} size={56}>Join points <span style={{ color: VIO }}>FOUR</span> steps apart.</Label>
    <Label x={60} y={390} start={cues[1]} size={56}>Each tip is <span style={{ color: DARK_AMB }}>120°</span>.</Label>
    <Label x={60} y={490} start={cues[2]} size={56}>How many points?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const t = wf(scene, 1, 'one hundred');
  return (
    <>
      <VarText cues={[wf(scene, 0, 'join'), t, wf(scene, 1, 'how many')]} />
      <TipFig {...QF} t={100} start={-20} label="120°" labelAt={t} lsz={72} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarText cues={[-30, -30, -30]} />
    <TipFig {...PF} t={100} start={-20} label="120°" labelAt={-20} />
    <Countdown scene={scene} seconds={5} x={1620} y={455} tick={TICK} />
  </>
);

const VF = { cx: 560, cy: 500, R: 310 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const ans = w(4, 'twenty four');
  const sides = w(2, 'four steps');
  const swing = w(5, 'swing');
  return (
    <>
      <Star n={24} {...VF} start={-30} end={ans} />
      <Label x={VF.cx} y={720} center start={w(0, 'two hundred')} end={ans} size={60} weight={900} color={GRN}>240°</Label>
      <Seg {...VF} d0={-60} d1={60} start={w(1, 'one third')} end={ans} color={LAV} />
      <TipFig {...VF} t={120} ring={false} start={-30} end={ans} label="120°" labelAt={-20} endsAt={-20} arcAt={w(0, 'far arc')} />
      <Hops {...VF} d0={0} step={15} ats={[0, 6, 12, 18].map((k) => sides + k)} end={ans} />
      <Hops {...VF} d0={0} step={-15} ats={[0, 6, 12, 18].map((k) => w(2, 'each side') + k)} end={ans} />
      <Win from={0} to={ans}>
        <EqSplit x={RX} y={150} size={60} parts={[[W('far arc'), w(0, 'far arc')], [T`= 2 \times 120^\circ =`, w(0, 'far arc')], [T`240^\circ`, w(0, 'two hundred')]]} lastColor={GRN} />
        <EqSplit x={RX} y={235} size={60} parts={[[W('far arc'), w(1, 'two thirds')], [T`= \dfrac{2}{3}`, w(1, 'two thirds')]]} lastColor={GRN} />
        <EqSplit x={RX} y={410} size={60} parts={[[W('the rest'), w(1, 'one third')], [T`= \dfrac{1}{3}`, w(1, 'one third')]]} lastColor={VIO} />
        <EqSplit x={RX} y={580} size={60} parts={[[T`4 + 4`, w(2, 'each side')], [T`= 8 \text{ steps}`, w(2, 'eight steps')]]} lastColor={VIO} />
        <EqSplit x={RX} y={680} size={60} parts={[[W('whole circle'), w(3, 'whole circle')], [T`= 3 \times 8 \text{ steps}`, w(3, 'three times')]]} />
      </Win>
      {/* all 24 lines i → i + 4 (they make four hexagons, so no single pencil path) */}
      <Star n={24} {...VF} start={ans} end={swing - 6} dotsAt={ans - 20} dotR={10} chords={lines(24, 4, ans + 2, 1, 14, INK, 4)} />
      <Star n={24} {...VF} start={swing - 6} dotsAt={-20} dotR={10} chords={lines(24, 4, -20, 0, 1, '#dfe3ee', 4)} />
      <PencilSwing {...VF} n={24} k={4} draw={[L(5), swing - 2]} swing={swing} label="60°" labelAt={w(5, 'sixty')} pencilEnd={w(5, 'four steps')} />
      <Hops {...VF} d0={0} step={15} ats={[0, 5, 10, 15].map((k) => w(5, 'four steps') + k)} />
      <Big x={1440} y={280} start={ans} value="24" sub="points" />
      <Chime start={lineEnd(scene, 4)} />
      <EqSplit x={RX} y={520} size={60} parts={[[W('swing'), swing], [T`= 180^\circ - 120^\circ =`, swing], [T`60^\circ`, w(5, 'sixty')]]} lastColor={DARK_AMB} />
      <EqSplit x={RX} y={615} size={60} parts={[[W('1 step'), w(5, 'one step')], [T`= 60^\circ \div 4 =`, w(5, 'one step')], [T`15^\circ`, w(5, 'fifteen')]]} lastColor={VIO} />
      <EqSplit x={RX} y={710} size={60} parts={[[T`24 \times 15^\circ`, w(5, 'twenty four')], [T`= 360^\circ`, w(5, 'three hundred')], [<span key="c" style={{ color: OK }}>✓</span>, w(5, 'three hundred') + 8]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2);
  const s = w(1, 'steps'), b = w(1, 'both sides');
  return (
    <>
      <Win from={0} to={L3}>
        <TipFig t={72} start={0} label="tip" labelAt={w(0, 'tip angle')} endsAt={0} arcAt={w(0, 'far arc')} />
        <Label x={FC[0]} y={690} center start={w(0, 'far arc')} size={52} color={GRN}>far arc</Label>
        <Hops d0={0} step={36} ats={[s, s + 6, s + 12]} />
        <Hops d0={0} step={-36} ats={[b, b + 6, b + 12]} />
        <EqSplit x={RX} y={170} size={64} parts={[[W('tip'), w(0, 'tip angle')], [T`= \dfrac{1}{2} \times`, w(0, 'half')], [W('far arc'), w(0, 'far arc')]]} />
        <Label x={RX} y={340} start={w(0, 'turn that')} size={56} color={C.muted}>turn the arc into</Label>
        <Chip x={RX} y={425} start={w(0, 'fraction')} color={GRN} size={56}>a fraction of the circle</Chip>
        <Label x={RX} y={570} start={s} size={56} color={VIO}>both sides fill the rest</Label>
        <Label x={RX} y={655} start={w(1, 'how many')} size={56} color={VIO}>→ number of points</Label>
      </Win>
      <Star n={10} cx={960} start={L3} dotsAt={w(2, 'ten')} dotStep={2} chords={lines(10, 3, w(2, 'jump'), 3, 12, GRN)} />
      <SignOff start={w(2, 'happy')} text="Happy drawing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-arc': Arc1,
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

// YouTube thumbnail (`<slug>-thumb`): one off-scale tip on a fading arc with three hops. No whole star, no count, no choices.
export const Thumb: React.FC = () => {
  const G = { cx: 315, cy: 345, R: 230 };
  const st = 125 / 3; // the 55° tip's own three steps
  const P = (d: number) => pd(d, G.cx, G.cy, G.R);
  const seg = (d0: number, d1: number, o: number) => <path key={d0} d={arcD(d0, d1, G.cx, G.cy, G.R)} fill="none" stroke={GREY} strokeWidth={8} opacity={o} />;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Jump 3.', <span key="r" style={{ color: RED }}>Repeat.</span>]}>
      <div style={{ position: 'relative', width: 680, height: 640 }}>
        <Svg w={680} h={640}>
          <defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stopColor={INK} /><stop offset="1" stopColor={INK} stopOpacity={0} /></linearGradient></defs>
          {[seg(0, 125, 1), seg(125, 140, 0.6), seg(140, 155, 0.25), seg(-20, 0, 0.6), seg(-40, -20, 0.25)]}
          <line x1={P(0)[0]} y1={P(0)[1]} x2={P(-125)[0]} y2={P(-125)[1]} stroke="url(#fade)" strokeWidth={12} strokeLinecap="round" />
          <line x1={P(0)[0]} y1={P(0)[1]} x2={P(125)[0]} y2={P(125)[1]} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
          <path d={`M ${P(0)[0]} ${P(0)[1]} l ${-110 * Math.sin(rad(27.5))} ${110 * Math.cos(rad(27.5))} A 110 110 0 0 0 ${P(0)[0] + 110 * Math.sin(rad(27.5))} ${P(0)[1] + 110 * Math.cos(rad(27.5))} Z`} fill="rgba(245,159,10,0.35)" stroke={AMB} strokeWidth={7} />
          <Halo x={G.cx + 8} y={P(0)[1] + 215} size={92} color={DARK_AMB}>72°</Halo>
        </Svg>
        <Hops {...G} d0={0} step={st} ats={[-30, -30, -30]} lsz={84} off={76} />
        <Svg w={680} h={640}>
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={P(i * st)[0]} cy={P(i * st)[1]} r={19} fill="#fff" stroke={INK} strokeWidth={7} />)}
        </Svg>
      </div>
    </ThumbFrame>
  );
};
