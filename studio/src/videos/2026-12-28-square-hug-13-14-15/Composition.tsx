import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-square-hug-13-14-15';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = '#333333';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json); throws if it is not there. */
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
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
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

// ---------- generic building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Text centred on (x, y): figure labels. */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; bg?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, bg, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.08, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${p})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), background: bg, borderRadius: 14, padding: bg ? '4px 12px' : 0 }}>{children}</div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- geometry: squares on the sides of a triangle (figure px, y down; brief.md) ----------
type Pt = [number, number];
/** T = B, C, A; S = squares on BC, CA, AB; G = gaps at B, C, A; H = hexagon corners in order; J = the three dashed joins. */
type Geo = { T: Pt[]; S: Pt[][]; G: Pt[][]; H: Pt[]; J: [Pt, Pt][] };
const mkGeo = (tri: Pt[], H: Pt[]): Geo => {
  const [B, Cc, A] = tri;
  return {
    T: tri,
    S: [[B, Cc, H[1], H[0]], [Cc, A, H[3], H[2]], [A, B, H[5], H[4]]],
    G: [[B, H[5], H[0]], [Cc, H[1], H[2]], [A, H[3], H[4]]],
    H,
    J: [[H[1], H[2]], [H[3], H[4]], [H[5], H[0]]],
  };
};
const MAIN = mkGeo([[834, 523], [1086, 523], [924, 307]], [[834, 775], [1086, 775], [1302, 361], [1140, 145], [708, 217], [618, 433]]);
const VAR = mkGeo([[834, 471], [1086, 471], [960, 303]], [[834, 723], [1086, 723], [1254, 345], [1128, 177], [792, 177], [666, 345]]);
const [PB, PC, PA] = MAIN.T;
const [GB, GC, GA] = MAIN.G;
const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');
const cen = (a: Pt[]): Pt => [a.reduce((s, p) => s + p[0], 0) / a.length, a.reduce((s, p) => s + p[1], 0) / a.length];
const FOOT: Pt = [924, 523]; // foot of the height from A on BC (5 | 9)
const FB: Pt = [834, 433]; // foot of gap B's height on the stretched base (above B)
const FC: Pt = [1086, 361]; // foot of gap C's height (above C)
const ANG_B = (Math.atan2(216, 90) * 180) / Math.PI; // the triangle's angle at B, 67.38 degrees (never printed)

type View = { tx: number; ty: number; k: number };
/** View that puts figure point (ax, ay) at stage (sx, sy). */
const VA = (ax: number, ay: number, sx: number, sy: number, k: number): View => ({ tx: sx - k * ax, ty: sy - k * ay, k });
const VC = (cx: number, cy: number, k: number): View => VA(960, 460, cx, cy, k);
const lerpV = (a: View, b: View, t: number): View => ({ tx: a.tx + (b.tx - a.tx) * t, ty: a.ty + (b.ty - a.ty) * t, k: a.k + (b.k - a.k) * t });
const pj = (v: View, x: number, y: number): Pt => [v.tx + v.k * x, v.ty + v.k * y];

type Fill = number | 'red' | null;
type FigProps = {
  geo?: Geo; tri?: Fill; sq?: readonly (number | null)[]; gap?: readonly Fill[]; hexAt?: number; hexHi?: number; dim?: number; sqOp?: number; sqAt?: number[]; noJoins?: boolean; bold?: number[];
};
/** Figure content in figure coordinates; k only sets stroke widths. */
const FigBody: React.FC<FigProps & { k: number }> = ({ k, geo = MAIN, tri = null, sq: sqf = [null, null, null], gap = [null, null, null], hexAt = INF, hexHi = INF, dim = 1, sqOp = 1, sqAt, noJoins = false, bold = [] }) => {
  const f = useCurrentFrame();
  const sw = 3.6 / k;
  const dash = `${16 / k} ${10 / k}`;
  const pulse = f >= hexAt && f < hexAt + 56 ? Math.sin((Math.PI * (f - hexAt)) / 28) : 0;
  const hi = ease(f, hexHi, 10);
  const P = geo.T;
  return (
    <g opacity={dim}>
      <g opacity={sqOp}>
        {geo.S.map((s, i) => (
          <g key={i} opacity={sqAt ? ease(f, sqAt[i], 12) : 1}>
            <polygon points={pts(s)} fill={TEAL} fillOpacity={0.15} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
            {sqf[i] !== null && <polygon points={pts(s)} fill={TEAL} fillOpacity={0.3 * ease(f, sqf[i] as number, 12)} />}
          </g>
        ))}
      </g>
      {tri !== null && tri !== 'red' && <polygon points={pts(P)} fill={VIO} fillOpacity={0.25 * ease(f, tri, 12)} />}
      {geo.G.map((g, i) => {
        const v = gap[i];
        if (v === null) return null;
        if (v === 'red') return <polygon key={i} points={pts(g)} fill={RED} fillOpacity={0.08} stroke={RED} strokeWidth={sw * 1.3} strokeDasharray={dash} strokeLinejoin="round" />;
        return <polygon key={i} points={pts(g)} fill={AMB} fillOpacity={0.45 * ease(f, v, 12)} />;
      })}
      <polygon points={pts(P)} fill="none" stroke={tri === 'red' ? RED : INK} strokeWidth={sw * (tri === 'red' ? 1.4 : 1)} strokeDasharray={tri === 'red' ? dash : undefined} strokeLinejoin="round" />
      {!noJoins && geo.J.map(([a, b], i) => (
        <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={sw} strokeDasharray={dash} />
      ))}
      {(pulse > 0 || hi > 0) && (
        <polygon points={pts(geo.H)} fill="none" stroke={hi > 0 ? OK : VIO} strokeWidth={sw * (1 + 1.6 * Math.max(pulse, hi))} strokeLinejoin="round" opacity={0.85 * Math.max(pulse, hi)} />
      )}
      {bold.map((j) => {
        const a = P[j];
        const b = P[(j + 1) % 3];
        return <line key={j} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={sw * 2.4} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Figure on the stage (1920 x 1080 svg), optionally clipped to a rectangle [x, y, w, h]; children are in figure coordinates. */
const Fig: React.FC<FigProps & { v: View; clip?: [number, number, number, number]; children?: React.ReactNode }> = ({ v, clip, children, ...p }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, ...(clip ? { clipPath: `inset(${clip[1]}px ${1920 - clip[0] - clip[2]}px ${1080 - clip[1] - clip[3]}px ${clip[0]}px)` } : {}) }}>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(${v.tx},${v.ty}) scale(${v.k})`}>
        <FigBody k={v.k} {...p} />
        {children}
      </g>
    </svg>
  </div>
);

/** A pie wedge at (cx, cy) in figure coordinates; angles are math degrees (y up), a0 < a1. */
const Wedge: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; start: number; k: number; op?: number; end?: number }> = ({ c, r, a0, a1, color, start, k, op = 0.35, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const rad = (a: number) => (a * Math.PI) / 180;
  const e = a0 + (a1 - a0) * p;
  const x0 = c[0] + r * Math.cos(rad(a0)), y0 = c[1] - r * Math.sin(rad(a0));
  const x1 = c[0] + r * Math.cos(rad(e)), y1 = c[1] - r * Math.sin(rad(e));
  const large = Math.abs(e - a0) > 180 ? 1 : 0;
  return <path d={`M ${c[0]} ${c[1]} L ${x0} ${y0} A ${r} ${r} 0 ${large} 0 ${x1} ${y1} Z`} fill={color} fillOpacity={op} stroke={color} strokeWidth={2.5 / k} />;
};
const polar = (c: Pt, r: number, a: number): Pt => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] - r * Math.sin((a * Math.PI) / 180)];

/** Arc arrow about c from math angle a0 to a1 (a1 < a0 = clockwise on screen). */
const TurnArrow: React.FC<{ c: Pt; r: number; a0: number; a1: number; start: number; k: number; color?: string; end?: number }> = ({ c, r, a0, a1, start, k, color = VIO, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 22);
  const e = a0 + (a1 - a0) * p;
  const [x0, y0] = polar(c, r, a0);
  const [x1, y1] = polar(c, r, e);
  const ccw = a1 > a0;
  const large = Math.abs(e - a0) > 180 ? 1 : 0;
  const th = (e * Math.PI) / 180;
  const sgn = ccw ? 1 : -1;
  const tx = -Math.sin(th) * -sgn, ty = -Math.cos(th) * sgn; // tangent on screen (y down)
  const hl = 26 / k, hw = 15 / k;
  const nx = -ty, ny = tx;
  return (
    <g opacity={ease(f, start, 8)}>
      <path d={`M ${x0} ${y0} A ${r} ${r} 0 ${large} ${ccw ? 0 : 1} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={6 / k} strokeLinecap="round" />
      <polygon points={`${x1 + tx * hl},${y1 + ty * hl} ${x1 + nx * hw},${y1 + ny * hw} ${x1 - nx * hw},${y1 - ny * hw}`} fill={color} />
    </g>
  );
};

const Dots: React.FC<{ v: View; at: Pt[]; start: number; color?: string; r?: number; dur?: number }> = ({ v, at: ps, start, color = RED, r = 14, dur = 40 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const o = Math.sin((Math.PI * (f - start)) / dur);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {ps.map((p, i) => <circle key={i} cx={v.tx + v.k * p[0]} cy={v.ty + v.k * p[1]} r={r * (0.6 + 0.8 * o)} fill={color} opacity={o} />)}
    </svg>
  );
};

/** Polygon outline that pulses once (figure coordinates). */
const Pulse: React.FC<{ poly: Pt[]; start: number; k: number; color?: string; dur?: number }> = ({ poly, start, k, color = VIO, dur = 26 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const o = Math.sin((Math.PI * (f - start)) / dur);
  return <polygon points={pts(poly)} fill={color} fillOpacity={0.25 * o} stroke={color} strokeWidth={(3.6 / k) * (1 + 2 * o)} strokeLinejoin="round" />;
};
/** A polygon that fades in (figure coordinates). */
const Poly: React.FC<{ poly: Pt[]; start: number; k: number; color?: string; fill?: number; w?: number; end?: number }> = ({ poly, start, k, color = AMB, fill = 0.5, w = 1.4, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts(poly)} fill={color} fillOpacity={fill * ease(f, start, 12)} stroke={INK} strokeWidth={(3.6 / k) * w} strokeLinejoin="round" opacity={ease(f, start, 10)} />;
};
/** A line that draws itself from a to b. */
const Seg: React.FC<{ a: Pt; b: Pt; start: number; k: number; color?: string; w?: number; dashed?: boolean; dur?: number; end?: number }> = ({ a, b, start, k, color = VIO, w = 1, dashed = false, dur = 16, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={(3.6 / k) * w} strokeLinecap="round" strokeDasharray={dashed ? `${14 / k} ${9 / k}` : undefined} />;
};
const Ring: React.FC<{ c: Pt; r: number; start: number; k: number; color?: string; end?: number; dashed?: boolean }> = ({ c, r, start, k, color = INK, end = INF, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={3.6 / k} strokeDasharray={dashed ? `${12 / k} ${8 / k}` : undefined} opacity={ease(f, start, 10)} />;
};
const RightMark: React.FC<{ c: Pt; d1: Pt; d2: Pt; s: number; start: number; k: number; color?: string; end?: number }> = ({ c, d1, d2, s, start, k, color = INK, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a: Pt = [c[0] + d1[0] * s, c[1] + d1[1] * s], b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s], d: Pt = [c[0] + d2[0] * s, c[1] + d2[1] * s];
  return <polyline points={pts([a, b, d])} fill="none" stroke={color} strokeWidth={3.2 / k} opacity={ease(f, start, 8)} />;
};

// ---------- question card and choices ----------
/** Highlight at a constant weight, so the card never re-wraps while it is read. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(useCurrentFrame(), on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
);
const mk = (on: number, children: React.ReactNode) => <Hl on={on}>{children}</Hl>;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 120, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Triangle ABC has AB = 13, BC = 14 and CA = 15.')} A square is drawn {mk(m2, 'outside the triangle on each side')}. The {mk(m3, 'six corners of the squares that are not corners of the triangle')} are joined in order to make a hexagon, as shown. {mk(m4, 'What is the area of the hexagon?')}
    </div>
  );
};
const CHOICES = ['590', '674', '842', '926', '1010'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 20)) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- views ----------
const FQ = VC(1500, 430, 0.78); // question / asked figure (right of the card)
const FP = VC(1240, 430, 0.58); // pause figure
const MV = VC(620, 470, 1); // solution figure (left; equations on the right, x >= 1000)
const ALL0 = { tri: 0, sq: [0, 0, 0], gap: [0, 0, 0] } as const;

/** Vertex letters inside the figure (figure coordinates, at view v). */
const LETTERS: [string, Pt][] = [['A', [924, 262]], ['B', [878, 499]], ['C', [1040, 499]]];
const Letters: React.FC<{ v: View; start: number; end?: number; only?: string }> = ({ v, start, end = INF, only = 'ABC' }) => (
  <>
    {LETTERS.filter(([t]) => only.includes(t)).map(([t, p]) => {
      const [x, y] = pj(v, p[0], p[1]);
      return <Tag key={t} x={x} y={y} start={start} end={end} color={INK} size={48}>{t}</Tag>;
    })}
  </>
);
/** Side lengths just outside the triangle (sides BC, CA, AB), a fixed distance in px at any scale. */
const SideNums: React.FC<{ v: View; geo?: Geo; nums?: [string, string, string]; starts?: number[] }> = ({ v, geo = MAIN, nums = ['14', '15', '13'], starts = [0, 0, 0] }) => (
  <>
    {nums.map((t, i) => {
      const [a, b] = [geo.T[i], geo.T[(i + 1) % 3]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [x, y] = pj(v, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      return <Tag key={i} x={x - ((b[1] - a[1]) / len) * 44} y={y + ((b[0] - a[0]) / len) * 40} start={starts[i]} color={VIO} size={48}>{t}</Tag>;
    })}
  </>
);
/** A, B, C outside the triangle, in the gaps, with the side lengths: the question's figure. */
const QLabels: React.FC<{ v: View }> = ({ v }) => (
  <>
    {([['B', PB, -26, 30], ['C', PC, 28, 20], ['A', PA, 0, -40]] as [string, Pt, number, number][]).map(([t, p, dx, dy]) => (
      <Tag key={t} x={pj(v, ...p)[0] + dx} y={pj(v, ...p)[1] + dy} start={-30} size={48}>{t}</Tag>
    ))}
    <SideNums v={v} starts={[-30, -30, -30]} />
  </>
);
const tagAt = (v: View, p: Pt, dx = 0, dy = 0): Pt => { const q = pj(v, p[0], p[1]); return [q[0] + dx, q[1] + dy]; };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const hx = wf(scene, 0, 'hexagon');
  const v = VC(960, 470, 1);
  return (
    <>
      <Fig v={v} hexAt={hx} />
      <QLabels v={v} />
      <Chip x={1390} y={380} start={hx + 6} color={VIO} size={96}>?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = lerpV(VC(960, 470, 1), FQ, ease(f, 0, 26));
  const [n13, n14, n15] = sq(scene, 1, 'thirteen fourteen fifteen');
  const sqAt = wf(scene, 2, 'square');
  const corners = wf(scene, 3, 'six outer');
  const k = FQ.k;
  const pulses = [wf(scene, 4, 'five'), wf(scene, 4, 'six'), wf(scene, 4, 'eight'), wf(scene, 4, 'nine'), wf(scene, 4, 'thousand')];
  return (
    <>
      <Fig v={v}>
        <Seg a={PA} b={PB} start={n13} k={k} w={2.6} dur={14} />
        <Seg a={PB} b={PC} start={n14} k={k} w={2.6} dur={14} />
        <Seg a={PC} b={PA} start={n15} k={k} w={2.6} dur={14} />
        {MAIN.S.map((s, i) => <Pulse key={i} poly={s} start={sqAt + i * 12} k={k} color={TEAL} dur={30} />)}
        {MAIN.J.map(([a, b], i) => <Seg key={i} a={a} b={b} start={wf(scene, 3, 'joined') + i * 8} k={k} w={1.6} dashed dur={14} />)}
      </Fig>
      <QLabels v={v} />
      <Dots v={v} at={MAIN.H} start={corners} />
      <QCard w={1060} m1={at(scene, 1)} m2={at(scene, 2)} m3={corners} m4={wf(scene, 3, 'what is')} />
      <ChoiceRow x={60} y={730} size={50} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const k = FQ.k;
  const s0 = wf(scene, 0, 'each square');
  const goal = wf(scene, 1, 'whole hexagon');
  const sides: [Pt, Pt, Pt[]][] = [[PB, PC, MAIN.S[0]], [PC, PA, MAIN.S[1]], [PA, PB, MAIN.S[2]]];
  return (
    <>
      <QCard w={1060} />
      <Fig v={FQ} hexHi={goal}>
        {sides.map(([a, b, s], i) => (
          <g key={i}>
            <Seg a={a} b={b} start={s0 + i * 22} k={k} w={2.6} dur={12} />
            <Pulse poly={s} start={s0 + i * 22 + 6} k={k} color={TEAL} dur={30} />
          </g>
        ))}
      </Fig>
      <QLabels v={FQ} />
      <Chip x={60} y={625} start={goal} color={OK} size={52}>Goal: the area inside</Chip>
      <ChoiceRow x={60} y={730} size={50} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={960} />
    <Fig v={FP} />
    <QLabels v={FP} />
    <ChoiceRow x={60} y={730} size={48} />
    <Countdown scene={scene} seconds={5} x={1675} y={470} tick={TICK} />
  </>
);

// ---------- solution 1: pieces ----------
const Pieces: SceneComponent = ({ scene }) => {
  const k = MV.k;
  const cut = wf(scene, 0, 'cut');
  const t = wf(scene, 1, 'triangle');
  const sqs = wf(scene, 1, 'three squares');
  const g = wf(scene, 1, 'three gaps');
  const [a169, a196] = [wf(scene, 2, 'sixty'), wf(scene, 2, 'ninety')];
  const [q13, q14] = [wf(scene, 2, 'thirteen'), wf(scene, 2, 'fourteen')];
  const q15 = wf(scene, 3, 'fifteen');
  const a225 = wf(scene, 3, 'twenty');
  const sum = wf(scene, 3, 'together');
  const a590 = wf(scene, 3, 'ninety', 0, 0, 0);
  const sqc: Pt[] = MAIN.S.map(cen);
  const gc = cen(GA);
  const [gx, gy] = pj(MV, gc[0], gc[1]);
  const num = (i: number, s: number, txt: string) => {
    const [x, y] = pj(MV, sqc[i][0], sqc[i][1]);
    return <Tag key={txt} x={x} y={y} start={s} size={72} color={INK}>{txt}</Tag>;
  };
  return (
    <>
      <Fig v={MV} tri={t} sq={[sqs, sqs + 8, sqs + 16]} gap={[g, g + 10, g + 20]} hexHi={cut}>
        <Pulse poly={MAIN.T} start={t} k={k} color={VIO} dur={22} />
        {MAIN.S.map((s, i) => <Pulse key={i} poly={s} start={sqs + i * 8} k={k} color={TEAL} dur={22} />)}
        {MAIN.G.map((s, i) => <Pulse key={i} poly={s} start={g + i * 10} k={k} color={AMB} dur={22} />)}
      </Fig>
      <Tag x={gx} y={gy} start={g + 20} color="#a35f00" size={60}>gap</Tag>
      {num(2, a169, '169')}
      {num(0, a196, '196')}
      {num(1, a225, '225')}
      <EqSplit x={1020} y={250} parts={[[T`13^2 =`, q13], [T`169`, a169]]} />
      <EqSplit x={1020} y={350} parts={[[T`14^2 =`, q14], [T`196`, a196]]} />
      <EqSplit x={1020} y={450} parts={[[T`15^2 =`, q15], [T`225`, a225]]} />
      <EqSplit x={1020} y={590} parts={[[T`169 + 196 + 225 =`, sum], [T`590`, a590]]} lastColor={TEAL} />
    </>
  );
};

const Center: SceneComponent = ({ scene }) => {
  const k = MV.k;
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const h = wf(scene, 0, 'draw');
  const [t12, f5, , , f9] = sq(scene, 1, 'twelve five twelve thirteen nine twelve');
  const left = wf(scene, 1, 'left');
  const right = wf(scene, 1, 'right');
  const [fourteen] = sq(scene, 2, 'fourteen');
  const eq = wf(scene, 3, 'one half');
  const res = wf(scene, 3, 'eighty');
  const [x12, y12] = tagAt(MV, [962, 434]);
  const [x5, y5] = tagAt(MV, [879, 552]);
  const [x9, y9] = tagAt(MV, [1005, 552]);
  const [x84, y84] = tagAt(MV, [976, 462]);
  return (
    <>
      <Fig v={MV} {...ALL0}>
        <Seg a={PA} b={FOOT} start={h} k={k} w={1.8} dashed />
        <RightMark c={FOOT} d1={[1, 0]} d2={[0, -1]} s={24} start={h + 14} k={k} />
        <Pulse poly={[PB, FOOT, PA]} start={left} k={k} color={VIO} dur={36} />
        <Pulse poly={[FOOT, PC, PA]} start={right} k={k} color={AMB} dur={36} />
      </Fig>
      <Letters v={MV} start={0} />
      <Tag x={x12} y={y12} start={t12} color={VIO} size={48} end={L3}>12</Tag>
      <Tag x={x5} y={y5} start={f5} color={VIO} size={52}>5</Tag>
      <Tag x={x9} y={y9} start={f9} color={VIO} size={52}>9</Tag>
      <Chip x={1020} y={250} start={f5} color={VIO} soft size={52}>left: 5, 12, 13</Chip>
      <Chip x={1020} y={350} start={f9} color={AMB} soft size={52}>right: 9, 12, 15</Chip>
      <EqSplit x={1020} y={470} parts={[[T`5 + 9 =`, L2], [T`14`, fourteen]]} />
      <EqSplit x={1020} y={590} parts={[[T`\dfrac12 \times 14 \times 12 =`, eq], [T`84`, res]]} lastColor={TEAL} />
      <Tag x={x84} y={y84} start={res} color={VIO} size={56}>84</Tag>
    </>
  );
};

// ---------- solution 1: the gap's angle at B ----------
const AZ = VA(834, 523, 540, 500, 1.9);
const Angle: SceneComponent = ({ scene }) => {
  const v = AZ;
  const k = v.k;
  const four = wf(scene, 0, 'four');
  const [wTri, wSq, , wGap] = sq(scene, 0, "triangle's square corners gap's");
  const around = wf(scene, 1, 'three hundred sixty');
  const twoSq = wf(scene, 1, 'two square');
  const e180 = wf(scene, 1, 'one hundred eighty', 2);
  const g1 = wf(scene, 2, "gap's");
  const t1 = wf(scene, 2, "triangle's");
  const x180 = wf(scene, 2, 'one hundred eighty', 2);
  const lab = (a: number, tx: string, s: number, col: string) => {
    const p = polar(PB, 103, a);
    const [x, y] = pj(v, p[0], p[1]);
    return <Tag x={x} y={y} start={s} color={col} size={56}>{tx}</Tag>;
  };
  return (
    <>
      <Fig v={v} {...ALL0} clip={[40, 130, 940, 700]}>
        <Ring c={PB} r={24} start={0} k={k} color={RED} end={four} />
        <Wedge c={PB} r={70} a0={0} a1={ANG_B} color={VIO} start={wTri} k={k} />
        <Wedge c={PB} r={70} a0={ANG_B} a1={ANG_B + 90} color={TEAL} start={four + 8} k={k} />
        <Wedge c={PB} r={70} a0={270} a1={360} color={TEAL} start={four + 14} k={k} />
        <Wedge c={PB} r={70} a0={ANG_B + 90} a1={270} color={AMB} start={wGap} k={k} />
        <Ring c={PB} r={131} start={around} k={k} color={INK} dashed />
      </Fig>
      <Tag x={pj(v, ...polar(PB, 42, 30))[0]} y={pj(v, ...polar(PB, 42, 30))[1]} start={-30} size={52}>B</Tag>
      {lab(ANG_B + 45, '90°', twoSq, TEAL)}
      {lab(315, '90°', twoSq + 8, TEAL)}
      <Chip x={1020} y={140} start={wTri} color={VIO} soft size={48}>triangle's angle</Chip>
      <Chip x={1020} y={240} start={wSq} color={TEAL} soft size={48}>two square corners</Chip>
      <Chip x={1020} y={340} start={wGap} color={AMB} soft size={48}>gap's angle</Chip>
      <Chip x={1020} y={440} start={around} color={INK} soft size={52}>all the way around: 360°</Chip>
      <EqSplit x={1020} y={550} parts={[[T`90^\circ + 90^\circ =`, twoSq], [T`180^\circ`, e180]]} size={64} lastColor={TEAL} />
      <EqSplit x={1020} y={645} parts={[[<span key="g" style={{ color: AMB }}>gap's angle</span>, g1], [<span key="p">+</span>, t1 - 6], [<span key="t" style={{ color: VIO }}>triangle's angle</span>, t1]]} size={64} />
      <EqSplit x={1020} y={735} parts={[[T`= 180^\circ`, x180]]} size={64} lastColor={VIO} />
    </>
  );
};

// ---------- solution 1: close-up of gap B ----------
const GV = VC(500, 480, 1.08);
const Gap: SceneComponent = ({ scene }) => {
  const k = GV.k;
  const L4 = at(scene, 4);
  const [p14, p13] = sq(scene, 0, 'fourteen thirteen');
  const base = wf(scene, 0, 'fourteen', 0, 0, 1);
  const stretch = wf(scene, 1, 'stretch');
  const aTri = wf(scene, 1, "triangle's");
  const aOut = wf(scene, 1, 'outside');
  const ht = wf(scene, 2, 'height');
  const glow = wf(scene, 2, 'thirteen');
  const copy = wf(scene, 3, 'copy');
  const twelve = wf(scene, 3, 'twelve', 0, 0, 1);
  const half = wf(scene, 4, 'one half');
  const r84 = wf(scene, 4, 'eighty');
  const five = wf(scene, 3, 'five');
  const g = (x: number, y: number) => ({ x: pj(GV, x, y)[0], y: pj(GV, x, y)[1] });
  // the middle triangle's left piece (5, 12, 13) turns about B onto the gap's right triangle
  const rot = ease(useCurrentFrame(), copy + 6, 28);
  return (
    <>
      <Fig v={GV} {...ALL0} dim={0.3}>
        <Poly poly={GB} start={2} k={k} fill={0.55} />
        <Seg a={PB} b={[834, 775]} start={base} k={k} w={2.6} />
        <Seg a={PB} b={FB} start={stretch} k={k} w={1.4} dashed dur={22} />
        <g transform={`rotate(${-90 * rot} ${PB[0]} ${PB[1]})`}>
          <Poly poly={[PB, FOOT, PA]} start={copy} k={k} color={VIO} fill={0.4} />
        </g>
        <Wedge c={PB} r={46} a0={0} a1={ANG_B} color={VIO} start={aTri} k={k} />
        <Wedge c={PB} r={46} a0={90} a1={ANG_B + 90} color={VIO} start={aOut} k={k} />
        <Seg a={GB[1]} b={FB} start={ht} k={k} w={1.8} />
        <RightMark c={FB} d1={[-1, 0]} d2={[0, 1]} s={24} start={ht + 12} k={k} />
        <Seg a={PB} b={GB[1]} start={glow} k={k} w={3} color={OK} end={glow + 50} dur={10} />
      </Fig>
      <Tag {...g(860, 556)} start={-30} size={52}>B</Tag>
      <Tag {...g(876, 670)} start={p14} color={VIO} size={56}>14</Tag>
      <Tag {...g(722, 513)} start={p13} color={INK} size={56}>13</Tag>
      <Tag {...g(860, 464)} start={five} color={VIO} size={48} bg="#fff">5</Tag>
      <Tag {...g(726, 400)} start={twelve} color={VIO} size={56}>12</Tag>
      <Tag {...g(777, 584)} start={r84} color={INK} size={64}>84</Tag>
      <Chip x={1200} y={250} start={base} end={L4} color={VIO} soft size={52}>base 14</Chip>
      <Chip x={1200} y={354} start={aOut} end={L4} color={VIO} soft size={52}>same angle</Chip>
      <Chip x={1200} y={458} start={glow} end={L4} color={OK} soft size={52}>long side 13</Chip>
      <Chip x={1200} y={562} start={copy} end={L4} color={VIO} soft size={48}>copy of 5, 12, 13</Chip>
      <EqSplit x={1200} y={340} parts={[[T`\dfrac12 \times 14 \times 12 =`, half], [T`84`, r84]]} lastColor={TEAL} />
    </>
  );
};

// ---------- solution 1: the other two gaps ----------
const Others: SceneComponent = ({ scene }) => {
  const k = MV.k;
  const L1 = at(scene, 1);
  const w9 = wf(scene, 0, 'nine');
  const r84c = wf(scene, 0, 'eighty');
  const base15 = wf(scene, 1, 'fifteen');
  const same = wf(scene, 2, 'heights');
  const a180 = wf(scene, 2, 'one hundred eighty', 2);
  const r84a = wf(scene, 2, 'eighty', 0, 0, 1);
  // heights to the base of 15: gap A's apex (708, 217) and B, to the lines through A and (1140, 145) / through A and C
  const hA: [Pt, Pt] = [GA[2], [829, 378.3]];
  const hT: [Pt, Pt] = [PB, [995.3, 402]];
  const t = (p: Pt, dx = 0, dy = 0) => tagAt(MV, p, dx, dy);
  const [x84g, y84g] = t([1142, 556]);
  const [x84a, y84a] = t([866, 229]);
  const [x84b, y84b] = t([777, 566]);
  const [x84t, y84t] = t([985, 479]);
  return (
    <>
      <Fig v={MV} {...ALL0}>
        <Poly poly={GC} start={wf(scene, 0, 'gap')} k={k} fill={0.2} end={L1} />
        <Seg a={PC} b={GC[1]} start={wf(scene, 0, 'fourteen')} k={k} w={2.6} end={L1} />
        <Seg a={PC} b={FC} start={wf(scene, 0, 'works')} k={k} w={1.4} dashed dur={20} end={L1} />
        <Seg a={GC[2]} b={FC} start={wf(scene, 0, 'base')} k={k} w={1.8} end={L1} />
        <RightMark c={FC} d1={[-1, 0]} d2={[0, 1]} s={24} start={wf(scene, 0, 'base') + 12} k={k} end={L1} />
        <Seg a={PA} b={GA[1]} start={base15} k={k} w={3} dur={12} />
        <Seg a={PC} b={PA} start={base15 + 10} k={k} w={3} dur={12} />
        <Poly poly={[hA[0], hA[1], PA]} start={same} k={k} color={OK} fill={0.35} w={0.6} />
        <Poly poly={[hT[0], hT[1], PA]} start={same + 10} k={k} color={OK} fill={0.35} w={0.6} />
        <Seg a={hA[0]} b={hA[1]} start={same} k={k} w={1.8} dashed color={OK} />
        <Seg a={hT[0]} b={hT[1]} start={same + 10} k={k} w={1.8} dashed color={OK} />
        <Seg a={PA} b={hA[1]} start={a180} k={k} w={1.6} dashed dur={16} />
        <RightMark c={hA[1]} d1={[0.8, -0.6]} d2={[-0.6, -0.8]} s={20} start={same + 14} k={k} />
        <RightMark c={hT[1]} d1={[-0.6, -0.8]} d2={[-0.8, 0.6]} s={20} start={same + 24} k={k} />
      </Fig>
      <Letters v={MV} start={0} only={'AC'} />
      <Letters v={MV} start={0} only={'B'} end={same} />
      <Tag x={t([1046, 660])[0]} y={t([1046, 660])[1]} start={wf(scene, 0, 'fourteen')} end={L1} color={VIO} size={52}>14</Tag>
      <Tag x={t([1112, 445])[0]} y={t([1112, 445])[1]} start={w9} end={L1} color={VIO} size={52}>9</Tag>
      <Tag x={t([1194, 325])[0]} y={t([1194, 325])[1]} start={wf(scene, 0, 'twelve')} end={L1} color={VIO} size={52}>12</Tag>
      <Tag x={x84g} y={y84g} start={r84c} color={INK} size={60}>84</Tag>
      <Tag x={x84b} y={y84b} start={0} color={INK} size={60}>84</Tag>
      <Tag x={x84t} y={y84t} start={0} color={VIO} size={52}>84</Tag>
      <Tag x={t([1008, 198])[0]} y={t([1008, 198])[1]} start={base15} color={VIO} size={52}>15</Tag>
      <Tag x={t([1036, 372])[0]} y={t([1036, 372])[1]} start={base15 + 10} color={VIO} size={52}>15</Tag>
      <Tag x={x84a} y={y84a} start={r84a} color={INK} size={60}>84</Tag>
      <Chip x={1020} y={250} start={wf(scene, 0, 'copy')} end={base15} color={AMB} soft size={48}>copy of the 9, 12, 15 triangle</Chip>
      <EqSplit x={1020} y={380} end={base15} parts={[[T`\dfrac12 \times 14 \times 12 =`, r84c - 24], [T`84`, r84c]]} lastColor={TEAL} />
      <Chip x={1020} y={250} start={base15} color={VIO} soft size={52}>both have base 15</Chip>
      <Chip x={1020} y={458} start={same} color={OK} soft size={52}>same height: equal areas</Chip>
      <Chip x={1020} y={354} start={a180} color={VIO} soft size={52}>2 angles at A add to 180°</Chip>
    </>
  );
};

// ---------- solution 1: total ----------
const TV = VC(420, 420, 0.7);
const Total: SceneComponent = ({ scene }) => {
  const k = TV.k;
  const L2 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const s590 = wf(scene, 0, 'ninety');
  const t0 = wf(scene, 0, 'eighty');
  const tiles = [t0, t0 + 8, t0 + 16, t0 + 24];
  const gp = wf(scene, 0, 'three gaps');
  const tile = (txt: string, col: string, s: number, key: number) => (
    <span key={key} style={{ background: col, color: '#fff', borderRadius: 18, padding: '4px 22px', fontSize: 64, fontWeight: 900 }}>{txt}</span>
  );
  const [e1, e2] = [wf(scene, 1, 'four'), wf(scene, 1, 'thirty')];
  const e3 = wf(scene, 1, 'five');
  const q = sq(scene, 1, 'is', 'plus')[0];
  return (
    <>
      <Fig v={TV} {...ALL0}>
        <Pulse poly={MAIN.T} start={gp - 40} k={k} color={VIO} dur={20} />
        <Pulse poly={GB} start={gp} k={k} color={AMB} dur={20} />
        <Pulse poly={GC} start={gp + 22} k={k} color={AMB} dur={20} />
        <Pulse poly={GA} start={gp + 44} k={k} color={AMB} dur={20} />
      </Fig>
      <EqSplit x={800} y={230} parts={[[tile('590', TEAL, 0, 0), s590], [<span key="p1" style={{ fontSize: 56 }}>+</span>, tiles[0] - 6], [tile('84', VIO, 0, 1), tiles[0]], [<span key="p2" style={{ fontSize: 56 }}>+</span>, tiles[1] - 6], [tile('84', AMB, 0, 2), tiles[1]], [<span key="p3" style={{ fontSize: 56 }}>+</span>, tiles[2] - 6], [tile('84', AMB, 0, 3), tiles[2]], [<span key="p4" style={{ fontSize: 56 }}>+</span>, tiles[3] - 6], [tile('84', AMB, 0, 4), tiles[3]]]} />
      <EqSplit x={800} y={390} end={L2} parts={[[T`4 \times 84 =`, e1], [T`336`, e2]]} size={64} lastColor={TEAL} />
      <EqSplit x={800} y={520} end={L2} parts={[[T`590 + 336 =`, e3], [T`?`, q]]} size={64} lastColor={VIO} />
      <EqSplit x={800} y={520} parts={[[T`590 + 336 =`, L2], [T`926`, wf(scene, 2, 'nine')]]} size={96} lastColor={OK} />
      <ChoiceRow x={60} y={730} size={50} start={L2} greenAt={end} />
      <Confetti x={1500} y={420} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: a quarter turn ----------
const Sol2: SceneComponent = ({ scene }) => {
  const k = MV.k;
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const grab = wf(scene, 0, 'quarter');
  const turn = wf(scene, 2, 'thirteen');
  const rot = ease(f, L2, 40);
  const mini = wf(scene, 1, 'quarter');
  const mr = ease(f, mini + 10, 40);
  const pill = wf(scene, 7, 'when');
  const e926 = wf(scene, 6, 'nine');
  const gx = (rot * 90);
  const [x14a, y14a] = tagAt(MV, [642, 556]);
  const [x14b, y14b] = tagAt(MV, [960, 556]);
  const mo: Pt = [1200, 640], mp: Pt = [1420, 640], mq: Pt = [1200, 420];
  const mAng = ((1 - mr) * Math.PI) / 2;
  const mTip: Pt = [mo[0] + 220 * Math.cos(mAng), mo[1] - 220 * Math.sin(mAng)];
  return (
    <>
      <Fig v={MV} tri={0} gap={[null, wf(scene, 5, 'other'), wf(scene, 5, 'other') + 14]} sqOp={1 - 0.7 * ease(f, grab, 20)}>
        <polygon points={pts(GB)} fill="none" stroke={AMB} strokeWidth={3 / k} strokeDasharray={`${12 / k} ${8 / k}`} opacity={f >= grab && f < L4 ? 1 : 0} />
        <g transform={`rotate(${gx} ${PB[0]} ${PB[1]})`} opacity={ease(f, wf(scene, 0, 'grab') - 10, 12)}>
          <polygon points={pts(GB)} fill={AMB} fillOpacity={0.5} stroke={INK} strokeWidth={3.6 / k} strokeLinejoin="round" />
        </g>
        <TurnArrow c={PB} r={110} a0={260} a1={165} start={grab + 10} k={k} end={L3} />
        <Seg a={PB} b={GB[1]} start={turn} k={k} w={3} color={OK} end={L3} dur={8} />
        <Seg a={PB} b={PA} start={turn + 14} k={k} w={3} color={OK} end={L3} dur={8} />
        <RightMark c={PB} d1={[0, 1]} d2={[1, 0]} s={26} start={wf(scene, 3, 'right')} k={k} />
        <Seg a={PB} b={[582, 523]} start={wf(scene, 3, 'straight')} k={k} w={3} color={VIO} dur={14} />
        <Seg a={PA} b={FOOT} start={L5} k={k} w={1.6} dashed color={OK} />
        <TurnArrow c={PC} r={90} a0={270} a1={360} start={wf(scene, 5, 'other')} k={k} />
        <TurnArrow c={PA} r={90} a0={40} a1={130} start={wf(scene, 5, 'other') + 14} k={k} />
      </Fig>
      <Letters v={MV} start={-30} />
      <Tag x={x14a} y={y14a} start={L4 + 20} end={L6} color={INK} size={52}>14</Tag>
      <Tag x={x14b} y={y14b} start={L4 + 30} end={L6} color={VIO} size={52}>14</Tag>
      <Win from={0} to={L1}>
        <Chip x={1020} y={250} start={grab} color={VIO} size={52}>quarter turn around B</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={pts([mo, mp, [mp[0], mq[1]], mq])} fill={TEAL} fillOpacity={0.15} stroke={INK} strokeWidth={5} />
          <line x1={mo[0]} y1={mo[1]} x2={mTip[0]} y2={mTip[1]} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
        </svg>
        <Label x={1020} y={250} center={false} size={52} start={mini} color={VIO}>equal sides, right angle</Label>
        <Label x={1020} y={330} center={false} size={52} start={mini + 20} color={VIO}>a quarter turn: one onto the next</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={1020} y={250} start={turn} color={OK} size={52}>13 lands on BA</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={1020} y={250} start={wf(scene, 3, 'right')} color={VIO} soft size={52}>14 was at a right angle to BC</Chip>
        <Chip x={1020} y={350} start={wf(scene, 3, 'straight')} color={VIO} size={52}>now in line with BC</Chip>
      </Win>
      <Win from={L4} to={L5}>
        <Chip x={1020} y={250} start={wf(scene, 4, 'base')} color={VIO} soft size={52}>both: base 14</Chip>
        <Chip x={1020} y={350} start={wf(scene, 4, 'share')} color={AMB} soft size={52}>shared top point A</Chip>
      </Win>
      <Win from={L5} to={L6}>
        <Label x={1020} y={250} center={false} w={800} size={56} start={wf(scene, 5, 'same')} color={OK}>same base, same height</Label>
        <Chip x={1020} y={400} start={wf(scene, 5, 'same', 0, 0, 2)} color={OK} size={56}>same area!</Chip>
      </Win>
      <Win from={L6}>
        <EqSplit x={1020} y={250} parts={[[T`590 + 4 \times 84 =`, L6 + 4], [T`926`, e926]]} size={64} lastColor={OK} />
      </Win>
      <Chip x={1020} y={420} start={pill} color={VIO} size={52}>When to use it</Chip>
      <Label x={1020} y={540} center={false} w={820} size={52} start={wf(scene, 7, 'share')}>two squares share a corner</Label>
      <Label x={1020} y={620} center={false} w={820} size={52} start={wf(scene, 7, 'compare')}>you want to compare areas fast</Label>
    </>
  );
};

// ---------- traps ----------
const TF = VC(1480, 490, 0.62);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const hdr = (letter: string, num: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{letter}<span>{num}</span></Chip>
  );
  const mini = (s: number, e: number, props: FigProps, note?: string) => (
    <Win from={s} to={e}>
      <Fig v={TF} {...props} />
      {note && <Label x={1480} y={725} size={50} color={RED} start={s + 20}>{note}</Label>}
    </Win>
  );
  const tile = (txt: string, col: string, key: number, x: number, s: number, bad = false) => (
    <div key={key} style={{ position: 'absolute', left: x, top: 580, opacity: ease(f, s, 8) }}>
      <span style={{ background: bad ? '#fff' : col, color: bad ? RED : '#fff', border: bad ? `5px dashed ${RED}` : 'none', borderRadius: 18, padding: '4px 20px', fontSize: 56, fontWeight: 900 }}>{txt}</span>
    </div>
  );
  const threeGaps = [GB, GC, GA].map((g, i) => {
    const sc = 0.65;
    const ox = [300, 780, 1240][i];
    const oy = 702;
    const bx = Math.min(...g.map((p) => p[0])), by = Math.min(...g.map((p) => p[1]));
    const ph = Math.max(...g.map((p) => p[1])) - by;
    const poly = g.map((p): Pt => [ox + (p[0] - bx) * sc, oy - ph * sc + (p[1] - by) * sc]);
    return { poly, cx: cen(poly)[0], cy: oy + 55 };
  });
  const L4s = L(4);
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A ', '590', 0, L(1))}
      {hdr('B ', '674', wf(scene, 1, 'choice b'), L(2))}
      {hdr('C ', '842', wf(scene, 2, 'choice c'), L(3))}
      {hdr('E ', '1010', wf(scene, 3, 'choice e'), L4s)}
      {mini(0, L(1), { tri: 'red', sq: [0, 0, 0], gap: ['red', 'red', 'red'] }, 'only the squares')}
      <Chip x={150} y={330} start={wf(scene, 0, 'only')} end={L(1)} color={AMB} soft size={52}>only the 3 squares</Chip>
      <EqSplit x={150} y={450} end={L(1)} parts={[[T`169 + 196 + 225 = 590`, wf(scene, 0, 'squares')]]} />
      {mini(L(1), L(2), { tri: 0, sq: [0, 0, 0], gap: ['red', 'red', 'red'] }, 'the 3 gaps are missing')}
      <Chip x={150} y={330} start={wf(scene, 1, 'forgets')} end={L(2)} color={AMB} soft size={52}>forgot: the 3 gaps</Chip>
      <EqSplit x={150} y={450} end={L(2)} parts={[[T`590 + 84 = 674`, wf(scene, 1, 'adds')]]} />
      {mini(L(2), L(3), { tri: 'red', sq: [0, 0, 0], gap: [0, 0, 0] }, 'no middle triangle')}
      <Chip x={150} y={330} start={wf(scene, 2, 'forgets')} end={L(3)} color={AMB} soft size={52}>forgot: the middle triangle</Chip>
      <EqSplit x={150} y={450} end={L(3)} parts={[[T`590 + 3 \times 84 = 842`, wf(scene, 2, 'gaps')]]} />
      {mini(L(3), L4s, { tri: 0, sq: [0, 0, 0], gap: [0, 0, 0] })}
      <Chip x={150} y={330} start={wf(scene, 3, 'five')} end={L4s} color={AMB} soft size={52}>5 triangles of 84, not 4</Chip>
      <EqSplit x={150} y={450} end={L4s} parts={[[T`590 + 5 \times 84 = 1010`, wf(scene, 3, 'counted')]]} color={RED} />
      <Win from={L(3)} to={L4s}>
        {[VIO, AMB, AMB, AMB].map((c, i) => tile('84', c, i, 150 + i * 150, wf(scene, 3, 'five') + i * 5))}
        {tile('84', RED, 4, 750, wf(scene, 3, 'instead'), true)}
        <Strike x={740} y={612} w={130} start={wf(scene, 3, 'four', 0, 0, 1)} />
      </Win>
      <Win from={L4s} to={INF}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {threeGaps.map((g, i) => <polygon key={i} points={pts(g.poly)} fill={AMB} fillOpacity={0.5 * ease(f, wf(scene, 4, 'three gaps') + i * 8, 10)} stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={ease(f, wf(scene, 4, 'three gaps') + i * 8, 10)} />)}
        </svg>
        {threeGaps.map((g, i) => <Tag key={i} x={g.cx} y={g.cy} start={wf(scene, 4, 'all') + i * 8} color={INK} size={64}>84</Tag>)}
        <Chip x={150} y={200} start={L4s + 4} color={VIO} size={56}>One more trap</Chip>
        <Chip x={150} y={330} start={wf(scene, 4, 'different')} color={AMB} soft size={52}>different shapes, same area</Chip>
      </Win>
    </>
  );
};

// ---------- variant: triangle 5, 5, 6 ----------
const VQ = VA(960, 450, 960, 450, 1);
const Variant: SceneComponent = ({ scene }) => {
  const k = VQ.k;
  const s = wf(scene, 0, 'square');
  const j = wf(scene, 1, 'join');
  const [n5a, n5b, n6] = sq(scene, 0, 'five five six');
  return (
    <>
      <Chip x={60} y={175} start={0} color={TEAL} size={56}>Your turn!</Chip>
      <Fig v={VQ} geo={VAR} sqAt={[s, s + 14, s + 28]} noJoins>
        {VAR.J.map(([a, b], i) => <Seg key={i} a={a} b={b} start={j + 20 + i * 8} k={k} w={1.4} dashed dur={14} color={INK} />)}
      </Fig>
      <SideNums v={VQ} geo={VAR} nums={['6', '5', '5']} starts={[n6, n5b, n5a]} />
      <Dots v={VQ} at={VAR.H} start={wf(scene, 1, 'six outer')} />
      <Chip x={1330} y={380} start={wf(scene, 1, 'what is')} color={VIO} size={96}>?</Chip>
    </>
  );
};

const V2 = VA(960, 450, 700, 688, 0.55);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={155} start={0} color={TEAL} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1300, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      A triangle has sides 5, 5 and 6, with a square built outward on each side. The 6 outer corners make a hexagon. What is its area?
    </div>
    <Fig v={V2} geo={VAR} />
    <SideNums v={V2} geo={VAR} nums={['6', '5', '5']} starts={[-30, -30, -30]} />
    <Countdown scene={scene} seconds={5} x={1650} y={490} tick={TICK} />
  </>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const VAV = VA(960, 450, 520, 470, 0.85);
const VarAnswer: SceneComponent = ({ scene }) => {
  const k = VAV.k;
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const [q25a, q25b, q36, e86] = sq(scene, 0, 'twenty twenty thirty eighty');
  const [h3a, h3b, , , , h4] = sq(scene, 1, 'three three three four five four');
  const half = wf(scene, 2, 'one half');
  const r12 = wf(scene, 2, 'twelve');
  const gapT = wf(scene, 2, 'each');
  const g12 = wf(scene, 2, 'twelve', 0, 0, 1);
  const f48 = wf(scene, 3, 'forty');
  const s86 = wf(scene, 3, 'eighty');
  const r134 = wf(scene, 4, 'thirty');
  const c = VAR.S.map(cen);
  const gcs: Pt[] = [[792, 506], [1128, 506], [960, 217]];
  const t = (p: Pt, dx = 0, dy = 0) => tagAt(VAV, p, dx, dy);
  return (
    <>
      <Fig v={VAV} geo={VAR} tri={half} sq={[0, 0, 0]} gap={[gapT, gapT + 8, gapT + 16]}>
        <Seg a={[960, 303]} b={[960, 471]} start={wf(scene, 1, 'height')} k={k} w={1.6} dashed end={r12} />
        <RightMark c={[960, 471]} d1={[-1, 0]} d2={[0, -1]} s={18} start={wf(scene, 1, 'height') + 12} k={k} end={r12} />
      </Fig>
      <Tag x={t(c[2])[0]} y={t(c[2])[1]} start={q25a} end={e86 + 90} color={INK} size={64}>25</Tag>
      <Tag x={t(c[1])[0]} y={t(c[1])[1]} start={q25b} end={e86 + 90} color={INK} size={64}>25</Tag>
      <Tag x={t(c[0])[0]} y={t(c[0])[1]} start={q36} end={e86 + 90} color={INK} size={64}>36</Tag>
      <Tag x={t([897, 495])[0]} y={t([897, 495])[1]} start={h3a} end={half} color={VIO} size={52}>3</Tag>
      <Tag x={t([1023, 495])[0]} y={t([1023, 495])[1]} start={h3b} end={half} color={VIO} size={52}>3</Tag>
      <Tag x={t([990, 390])[0]} y={t([990, 390])[1]} start={h4} end={half} color={VIO} size={52}>4</Tag>
      {gcs.map((p, i) => <Tag key={i} x={t(p)[0]} y={t(p)[1]} start={g12 + i * 6} color={INK} size={52}>12</Tag>)}
      <Tag x={t([960, 430])[0]} y={t([960, 430])[1]} start={r12} color={VIO} size={52}>12</Tag>
      <EqSplit x={880} y={250} end={L2} parts={[[T`25 + 25 + 36 =`, q36], [T`86`, e86]]} lastColor={TEAL} />
      <Chip x={880} y={380} start={wf(scene, 1, 'five')} end={L2} color={VIO} soft size={52}>3, 4, 5 fits: height 4</Chip>
      <EqSplit x={880} y={250} end={L3} parts={[[T`\dfrac12 \times 6 \times 4 =`, half], [T`12`, r12]]} lastColor={AMB} />
      <EqSplit x={880} y={250} parts={[[T`4 \times 12 =`, wf(scene, 3, 'four')], [T`48`, f48]]} lastColor={AMB} end={at(scene, 4)} />
      <EqSplit x={880} y={400} end={at(scene, 4)} parts={[[T`86 + 48 =`, s86], [T`?`, wf(scene, 3, 'area')]]} lastColor={VIO} />
      <EqSplit x={880} y={400} parts={[[T`86 + 48 =`, at(scene, 4)], [T`134`, r134]]} size={72} lastColor={OK} />
      <Badge x={1580} y={720} value="134" start={end} />
      <Confetti x={1580} y={720} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const RV = VC(430, 480, 0.62);
  const k = RV.k;
  const g = wf(scene, 0, 'gap');
  return (
    <>
      <Fig v={RV} tri={g - 30} sq={[0, 0, 0]} gap={[g, g + 8, g + 16]}>
        <Pulse poly={MAIN.T} start={wf(scene, 0, 'triangle')} k={k} color={VIO} dur={30} />
        {MAIN.G.map((p, i) => <Pulse key={i} poly={p} start={g + 20 + i * 12} k={k} color={AMB} dur={26} />)}
      </Fig>
      <Label x={800} y={250} center={false} w={1000} start={wf(scene, 0, 'each')} end={L1} size={60} weight={900}>Each gap = the middle triangle</Label>
      <Label x={800} y={400} center={false} w={1000} start={wf(scene, 0, 'same')} end={L1} size={56} weight={800} color={VIO}>equal areas</Label>
      <Label x={800} y={260} center={false} w={1000} start={L1} size={64} weight={900} color={TEAL}>3 squares + 4 × triangle</Label>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pieces': Pieces,
  'sol1-center': Center,
  'sol1-angle': Angle,
  'sol1-gap': Gap,
  'sol1-others': Others,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with side lengths and a "?". No gap shading, no height, no 84, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Measure This', <span key="u" style={{ color: RED }}>Hexagon</span>]}>
    <svg width={640} height={597} viewBox="594 130 732 683">
      <FigBody k={0.87} sq={[null, null, null]} gap={[null, null, null]} />
      <polygon points={pts(MAIN.H)} fill="none" stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
      {([['13', [838, 398]], ['14', [960, 492]], ['15', [1045, 385]]] as [string, Pt][]).map(([t, p]) => <text key={t} x={p[0]} y={p[1] + 18} textAnchor="middle" fontSize={52} fontWeight={900} fill={VIO} fontFamily="inherit">{t}</text>)}
      <text x={960} y={685} textAnchor="middle" fontSize={190} fontWeight={900} fill={VIO} fontFamily="inherit">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
