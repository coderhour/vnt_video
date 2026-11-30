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

export const SLUG = '2026-11-29-squares-hug-triangle';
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
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frame at a fraction t of line i. */
const lf = (s: Scene, i: number, t: number) => at(s, i, t);

// ---------- generic building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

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

// ---------- the figure (squares hugging a triangle), figure coordinates as in brief.md ----------
type Pt = [number, number];
const P0: Pt = [830, 518], P1: Pt = [1090, 518], P2: Pt = [960, 292];
const SQB: Pt[] = [P0, P1, [1090, 778], [830, 778]];
const SQR: Pt[] = [P1, P2, [1185, 162], [1315, 388]];
const SQL: Pt[] = [P2, P0, [605, 388], [735, 162]];
const G0: Pt[] = [P0, [830, 778], [605, 388]];
const G1: Pt[] = [P1, [1090, 778], [1315, 388]];
const G2: Pt[] = [P2, [735, 162], [1185, 162]];
const SQS = [SQB, SQR, SQL];
const GAPS = [G0, G1, G2];
const HEX: Pt[] = [[830, 778], [1090, 778], [1315, 388], [1185, 162], [735, 162], [605, 388]];
const JOINS: [Pt, Pt][] = [[[1090, 778], [1315, 388]], [[1185, 162], [735, 162]], [[605, 388], [830, 778]]];
const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');

type View = { tx: number; ty: number; k: number };
/** View that puts figure point (960, 470) at stage (cx, cy). */
const VC = (cx: number, cy: number, k: number): View => ({ tx: cx - k * 960, ty: cy - k * 470, k });
/** View that puts figure point (ax, ay) at stage (sx, sy). */
const VA = (ax: number, ay: number, sx: number, sy: number, k: number): View => ({ tx: sx - k * ax, ty: sy - k * ay, k });
const lerpV = (a: View, b: View, t: number): View => ({ tx: a.tx + (b.tx - a.tx) * t, ty: a.ty + (b.ty - a.ty) * t, k: a.k + (b.k - a.k) * t });
const pj = (v: View, x: number, y: number): Pt => [v.tx + v.k * x, v.ty + v.k * y];

type Fill = number | 'red' | null;
type FigProps = {
  tri?: Fill; sq?: (number | null)[]; gap?: Fill[]; hexAt?: number; hexHi?: number; two?: number; q?: number; dim?: number; triHot?: number; bold?: number[];
};
/** Figure content in figure coordinates; k only sets stroke widths and label sizes. */
const FigBody: React.FC<FigProps & { k: number }> = ({ k, tri = null, sq: sqf = [null, null, null], gap = [null, null, null], hexAt = INF, hexHi = INF, two = INF, q = INF, dim = 1, triHot = INF, bold = [] }) => {
  const f = useCurrentFrame();
  const sw = 3.6 / k;
  const dash = `${16 / k} ${10 / k}`;
  const pulse = f >= hexAt && f < hexAt + 56 ? Math.sin((Math.PI * (f - hexAt)) / 28) : 0;
  const hi = ease(f, hexHi, 10);
  return (
    <g opacity={dim}>
      {SQS.map((s, i) => (
        <g key={i}>
          <polygon points={pts(s)} fill={TEAL} fillOpacity={0.15} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          {sqf[i] !== null && <polygon points={pts(s)} fill={TEAL} fillOpacity={0.3 * ease(f, sqf[i] as number, 12)} />}
        </g>
      ))}
      {tri !== null && tri !== 'red' && <polygon points={pts([P0, P1, P2])} fill={VIO} fillOpacity={0.25 * ease(f, tri, 12)} />}
      {GAPS.map((g, i) => {
        const v = gap[i];
        if (v === null) return null;
        if (v === 'red') return <polygon key={i} points={pts(g)} fill={RED} fillOpacity={0.08} stroke={RED} strokeWidth={sw * 1.3} strokeDasharray={dash} strokeLinejoin="round" />;
        return <polygon key={i} points={pts(g)} fill={AMB} fillOpacity={0.45 * ease(f, v, 12)} />;
      })}
      <polygon points={pts([P0, P1, P2])} fill="none" stroke={tri === 'red' ? RED : INK} strokeWidth={sw * (tri === 'red' ? 1.4 : 1)} strokeDasharray={tri === 'red' ? dash : undefined} strokeLinejoin="round" />
      {triHot < INF && <polygon points={pts([P0, P1, P2])} fill="none" stroke={VIO} strokeWidth={sw * 2.2 * ease(f, triHot, 8)} strokeLinejoin="round" />}
      {JOINS.map(([a, b], i) => (
        <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={sw} strokeDasharray={dash} />
      ))}
      {(pulse > 0 || hi > 0) && (
        <polygon points={pts(HEX)} fill="none" stroke={hi > 0 ? OK : VIO} strokeWidth={sw * (1 + 1.6 * Math.max(pulse, hi))} strokeLinejoin="round" opacity={0.85 * Math.max(pulse, hi)} />
      )}
      {bold.map((j) => {
        const a = [P0, P1, P2][j];
        const b = [P0, P1, P2][(j + 1) % 3];
        return <line key={j} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={sw * 2.4} strokeLinecap="round" />;
      })}
      {two < INF && (
        <text x={960} y={518 + 47 / k} textAnchor="middle" fontSize={52 / k} fontWeight={900} fill={INK} opacity={ease(f, two, 8)} fontFamily="inherit">2</text>
      )}
      {q < INF && (
        <text x={960} y={428 + 55 / k} textAnchor="middle" fontSize={160 / k} fontWeight={900} fill={VIO} opacity={ease(f, q, 8)} fontFamily="inherit">?</text>
      )}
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

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 120, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Squares are built {mk(m1, <>outward on the three sides of an equilateral triangle with side length <Tex tex="2" size={sz} /></>)}. The {mk(m2, 'six outer corners')} of the squares are joined to make a hexagon, as shown. {mk(m3, 'What is the area of the hexagon?')}
    </div>
  );
};
const CHOICES = ['12+\\sqrt{3}', '12+2\\sqrt{3}', '12+3\\sqrt{3}', '12+4\\sqrt{3}', '12+7\\sqrt{3}'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; under?: number; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], under = INF, greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const u = f >= under;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 20)) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={u ? c.replace('12+', '\\underline{12+}') : c} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- helpers for scenes ----------
const FQ = VC(420, 545, 0.56); // question / asked figure
const FP = VC(330, 590, 0.46); // pause figure
const MV = VC(700, 470, 1); // solution figure
const ALL0 = { tri: 0, sq: [0, 0, 0], gap: [0, 0, 0] } as const;

/** Polygon outline that pulses once (figure coordinates). */
const Pulse: React.FC<{ poly: Pt[]; start: number; k: number; color?: string; dur?: number }> = ({ poly, start, k, color = VIO, dur = 26 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const o = Math.sin((Math.PI * (f - start)) / dur);
  return <polygon points={pts(poly)} fill={color} fillOpacity={0.25 * o} stroke={color} strokeWidth={(3.6 / k) * (1 + 2 * o)} strokeLinejoin="round" />;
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
const sideMid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** Tick across the middle of side a-b (figure coordinates). */
const Tick: React.FC<{ a: Pt; b: Pt; start: number; k: number }> = ({ a, b, start, k }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = sideMid(a, b);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const nx = (-dy / l) * (16 / k), ny = (dx / l) * (16 / k);
  return <line x1={m[0] - nx} y1={m[1] - ny} x2={m[0] + nx} y2={m[1] + ny} stroke={VIO} strokeWidth={(5 / k) * ease(f, start, 8)} strokeLinecap="round" />;
};
const RightMark: React.FC<{ c: Pt; d1: Pt; d2: Pt; s: number; start: number; k: number; color?: string }> = ({ c, d1, d2, s, start, k, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a: Pt = [c[0] + d1[0] * s, c[1] + d1[1] * s], b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s], d: Pt = [c[0] + d2[0] * s, c[1] + d2[1] * s];
  return <polyline points={pts([a, b, d])} fill="none" stroke={color} strokeWidth={3.2 / k} opacity={ease(f, start, 8)} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const hx = wf(scene, 0, "hexagon's");
  return (
    <>
      <Fig v={VC(960, 470, 1)} two={0} hexAt={hx} />
      <Chip x={1410} y={380} start={hx + 6} color={VIO} size={96}>?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = lerpV(VC(960, 470, 1), FQ, ease(f, 0, 26));
  const pulses = [wf(scene, 3, 'root three'), wf(scene, 3, 'two root three'), wf(scene, 3, 'three root three'), wf(scene, 3, 'four root three'), wf(scene, 3, 'seven root three')];
  const corners = wf(scene, 2, 'six outer');
  return (
    <>
      <Fig v={v} two={0} />
      <Dots v={v} at={HEX} start={corners} />
      <QCard w={1800} m1={wf(scene, 1, 'outward')} m2={corners} m3={wf(scene, 2, 'what is')} />
      <ChoiceRow x={60} y={730} size={50} pulses={pulses} under={wf(scene, 3, 'twelve plus')} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const k = FQ.k;
  const s1 = wf(scene, 0, 'all three sides');
  const s2 = wf(scene, 0, 'three angles');
  const sqs = wf(scene, 1, 'four sides');
  const ra = wf(scene, 1, 'four right');
  const goal = wf(scene, 1, 'whole hexagon');
  return (
    <>
      <QCard w={1800} />
      <Fig v={FQ} two={0} hexHi={goal}>
        <Tick a={P0} b={P1} start={s1} k={k} />
        <Tick a={P1} b={P2} start={s1 + 6} k={k} />
        <Tick a={P2} b={P0} start={s1 + 12} k={k} />
        <Wedge c={P0} r={52} a0={0} a1={60} color={VIO} start={s2} k={k} />
        <Wedge c={P1} r={52} a0={120} a1={180} color={VIO} start={s2 + 8} k={k} />
        <Wedge c={P2} r={52} a0={240} a1={300} color={VIO} start={s2 + 16} k={k} />
        <RightMark c={P0} d1={[1, 0]} d2={[0, 1]} s={40} start={ra} k={k} />
        <RightMark c={P1} d1={[-1, 0]} d2={[0, 1]} s={40} start={ra + 6} k={k} />
        <RightMark c={[1090, 778]} d1={[-1, 0]} d2={[0, -1]} s={40} start={ra + 12} k={k} />
        <RightMark c={[830, 778]} d1={[1, 0]} d2={[0, -1]} s={40} start={ra + 18} k={k} />
      </Fig>
      <Label x={780} y={395} center={false} size={52} start={s1} color={VIO}>equilateral: sides 2, 2, 2</Label>
      <Label x={780} y={465} center={false} size={52} start={s2} color={VIO}>angles 60°, 60°, 60°</Label>
      <Label x={780} y={545} center={false} size={52} start={sqs} color={TEAL}>square: 4 sides of 2, 4 right angles</Label>
      <Chip x={780} y={625} start={goal} color={OK} size={52}>Goal: area of the whole hexagon</Chip>
      <ChoiceRow x={60} y={730} size={50} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} />
    <Fig v={FP} two={0} />
    <ChoiceRow x={60} y={760} size={48} />
    <Countdown scene={scene} seconds={5} x={1650} y={490} tick={TICK} />
  </>
);

// ---------- solution 1: pieces ----------
const Pieces: SceneComponent = ({ scene }) => {
  const k = MV.k;
  const L3 = at(scene, 2);
  const t = wf(scene, 1, 'triangle');
  const sqs = wf(scene, 1, 'three squares');
  const g = wf(scene, 1, 'three gaps');
  const seq: Pt[][] = [[P0, P1, P2], SQB, SQR, SQL, G0, G1, G2];
  const f = useCurrentFrame();
  const sidesAt = wf(scene, 2, 'two sides');
  const both = wf(scene, 2, 'both are two');
  const sq4 = wf(scene, 3, 'four');
  const ctr: Pt[] = [[960, 648], [1137, 340], [783, 340]];
  const [p2x, p2y] = pj(MV, 960, 205);
  void f;
  return (
    <>
      <Fig v={MV} tri={t} sq={[sqs, sqs + 8, sqs + 16]} gap={[g, g + 10, g + 20]}>
        {seq.map((p, i) => <Pulse key={i} poly={p} start={14 + i * 19} k={k} color={i === 0 ? VIO : i < 4 ? TEAL : AMB} dur={22} />)}
        <Seg a={P2} b={[735, 162]} start={sidesAt} k={k} color={VIO} w={2.6} end={INF} />
        <Seg a={P2} b={[1185, 162]} start={sidesAt + 6} k={k} color={VIO} w={2.6} />
      </Fig>
      <Tag x={p2x} y={p2y} start={g + 20} end={L3} color={AMB}>gap</Tag>
      <Tag x={pj(MV, 836, 266)[0]} y={pj(MV, 836, 266)[1]} start={both} color={VIO} size={56}>2</Tag>
      <Tag x={pj(MV, 1084, 266)[0]} y={pj(MV, 1084, 266)[1]} start={both + 8} color={VIO} size={56}>2</Tag>
      {ctr.map((c, i) => <Tag key={i} x={pj(MV, c[0], c[1])[0]} y={pj(MV, c[0], c[1])[1]} start={sq4 + i * 6} size={72}>4</Tag>)}
      <EqSplit x={1150} y={250} parts={[[T`2 \times 2 =`, wf(scene, 3, 'two times two')], [T`4`, sq4]]} />
      <EqSplit x={1150} y={350} parts={[[T`3 \times 4 =`, wf(scene, 3, 'three squares')], [T`12`, wf(scene, 3, 'twelve')]]} lastColor={TEAL} />
    </>
  );
};

const Center: SceneComponent = ({ scene }) => {
  const k = MV.k;
  const h = wf(scene, 0, 'height cuts');
  const oneA = wf(scene, 0, 'one and one');
  const [hx, hy] = pj(MV, 1000, 410);
  const res = wf(scene, 1, 'root three', 0, 0, 2);
  const [cx, cy] = pj(MV, 912, 458);
  return (
    <>
      <Fig v={MV} {...ALL0}>
        <Seg a={P2} b={[960, 518]} start={h} k={k} color={VIO} w={1.6} dashed />
      </Fig>
      <Tag x={pj(MV, 895, 556)[0]} y={pj(MV, 895, 556)[1]} start={oneA} color={VIO} size={56}>1</Tag>
      <Tag x={pj(MV, 1025, 556)[0]} y={pj(MV, 1025, 556)[1]} start={oneA + 14} color={VIO} size={56}>1</Tag>
      <Tag x={hx} y={hy} start={wf(scene, 0, 'height squared')} color={VIO} size={56}>h</Tag>
      <EqSplit x={1150} y={250} parts={[[T`1^2`, wf(scene, 0, 'one squared')], [T`+\,h^2`, wf(scene, 0, 'height squared')], [T`=\,2^2`, wf(scene, 0, 'two squared')]]} />
      <EqSplit x={1150} y={370} parts={[[T`h = \sqrt{3}`, wf(scene, 1, 'height is root three', 2)]]} />
      <EqSplit x={1150} y={490} parts={[[T`\tfrac12 \times 2 \times \sqrt{3} =`, wf(scene, 1, 'one half')], [T`\sqrt{3}`, res]]} lastColor={TEAL} />
      <Tag x={cx} y={cy} start={res} color={VIO} size={56}><Tex tex={T`\sqrt{3}`} size={56} color={VIO} /></Tag>
    </>
  );
};

// ---------- solution 1: the gap's angle ----------
const AZ = VA(1090, 518, 700, 480, 1.7);
const Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = wf(scene, 2, 'one hundred twenty');
  const zs = l3 + 8;
  const v = lerpV(AZ, MV, ease(f, zs, 26));
  const k = v.k;
  const four = wf(scene, 0, 'four angles');
  const [a60, a90, b90] = sq(scene, 1, 'sixty ninety ninety');
  const around = wf(scene, 1, 'three hundred sixty');
  const lab = (a: number, tx: React.ReactNode, s: number, col: string, end = INF) => {
    const p = polar(P1, 128, a);
    const [x, y] = pj(v, p[0], p[1]);
    return <Tag x={x} y={y} start={s} end={end} color={col} size={56}>{tx}</Tag>;
  };
  const q = zs + 22;
  const p0 = pj(v, 758, 530), p1 = pj(v, 1162, 530), p2 = pj(v, 960, 240);
  return (
    <>
      <Fig v={v} {...ALL0} clip={[0, 120, 1140, 740]}>
        <Ring c={P1} r={24} start={wf(scene, 0, 'one corner')} k={k} color={RED} end={zs} />
        <Wedge c={P1} r={95} a0={120} a1={180} color={VIO} start={four} k={k} end={zs + 14} />
        <Wedge c={P1} r={95} a0={30} a1={120} color={TEAL} start={four + 10} k={k} end={zs + 14} />
        <Wedge c={P1} r={95} a0={180} a1={270} color={TEAL} start={four + 20} k={k} end={zs + 14} />
        <Wedge c={P1} r={95} a0={-90} a1={30} color={AMB} start={four + 30} k={k} end={zs + 14} />
        <Ring c={P1} r={150} start={around} k={k} color={INK} end={zs + 8} dashed />
      </Fig>
      {lab(150, '60°', a60, VIO, zs)}
      {lab(75, '90°', a90, TEAL, zs)}
      {lab(225, '90°', b90, TEAL, zs)}
      {lab(-30, '120°', l3, AMB, zs)}
      <Tag x={p0[0]} y={p0[1]} start={q} color={AMB}>120°</Tag>
      <Tag x={p1[0]} y={p1[1]} start={q + 6} color={AMB}>120°</Tag>
      <Tag x={p2[0]} y={p2[1]} start={q + 12} color={AMB}>120°</Tag>
      <Chip x={1150} y={250} start={around} color={INK} soft size={52}>all the way around: 360°</Chip>
      <EqSplit x={1150} y={420} parts={[[T`360^\circ`, wf(scene, 2, 'three hundred sixty')], [T`-\,60^\circ`, wf(scene, 2, 'minus sixty')], [T`-\,90^\circ`, wf(scene, 2, 'minus ninety')], [T`-\,90^\circ`, wf(scene, 2, 'minus ninety', 0, 0, 1)]]} size={56} />
      <EqSplit x={1150} y={530} parts={[[T`=\,120^\circ`, l3]]} size={80} lastColor={AMB} />
    </>
  );
};

// ---------- solution 1: close-up of a gap ----------
const E_: Pt = [1020, 300], F_: Pt = [1740, 300], M_: Pt = [1380, 300], A_: Pt = [1380, 508];
const MINI = VC(420, 470, 0.7);
const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const h = wf(scene, 0, 'height from');
  const sixties = wf(scene, 0, 'sixty and sixty');
  const half = wf(scene, 1, 'each half');
  const jl = wf(scene, 1, 'just like');
  const rot = ease(f, jl, 40);
  const [lA, lB] = [900, 1560];
  const cy = 715;
  const g: Pt = [105, -61]; // centroid of the icon triangle (O at origin)
  const iconTri = pts([[0, 0], [316, 0], [0, -182]]);
  const [tt, ss, nn] = sq(scene, 1, 'thirty sixty ninety');
  const hyp = wf(scene, 1, 'long side two', 2);
  const icon = (cx: number, th0: number, key: string) => (
    <g key={key}>
      <g transform={`translate(${cx},${cy}) rotate(${th0 * (1 - rot)}) translate(${-g[0]},${-g[1]})`}>
        {key === 'a' ? <polygon points={iconTri} fill={AMB} fillOpacity={0.45} /> : null}
        <polygon points={iconTri} fill={VIO} fillOpacity={key === 'a' ? 0.35 : 0.25} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
  );
  const O = (cx: number): Pt => [cx - g[0], cy - g[1]];
  const iconLabels = (cx: number) => {
    const o = O(cx);
    return (
      <>
        <Tag x={o[0] + 316 + 72} y={o[1]} start={tt} color={INK} size={52}>30°</Tag>
        <Tag x={o[0]} y={o[1] - 182 - 40} start={ss} color={INK} size={52}>60°</Tag>
        <Tag x={o[0] - 74} y={o[1]} start={nn} color={INK} size={52}>90°</Tag>
        <Tag x={o[0] + 158 + 38} y={o[1] - 91 - 34} start={hyp} color={VIO} size={56}>2</Tag>
      </>
    );
  };
  const e1 = wf(scene, 3, 'one half');
  const mid = (a: number, b: number) => (a + b) / 2;
  void mid;
  const gp = (c: Pt) => pj(MINI, c[0], c[1]);
  const r3 = wf(scene, 3, 'root three', 0, 0, 1);
  return (
    <>
      <Fig v={MINI} {...ALL0}>
        <Pulse poly={G2} start={4} k={MINI.k} color={VIO} dur={40} />
      </Fig>
      {/* close-up of the top gap */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points={pts([E_, F_, A_])} fill={AMB} fillOpacity={0.45} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {f >= half && f < L3 && <polygon points={pts([E_, M_, A_])} fill={VIO} fillOpacity={0.35 * ease(f, half, 10)} />}
        <Seg a={A_} b={M_} start={h} k={1} color={VIO} w={1.4} dashed />
        <Wedge c={A_} r={96} a0={90} a1={150} color={VIO} start={sixties - 20} k={1} op={0.3} />
        <Wedge c={A_} r={96} a0={30} a1={90} color={TEAL} start={sixties - 20} k={1} op={0.3} />
        {f >= L2 && f < L3 && <polyline points={pts([[1380, 324], [1404, 324], [1404, 300]])} fill="none" stroke={INK} strokeWidth={4} />}
        {f >= wf(scene, 2, 'whole long side', 2) && <line x1={E_[0]} y1={258} x2={F_[0]} y2={258} stroke={INK} strokeWidth={5} opacity={ease(f, wf(scene, 2, 'whole long side', 2), 10)} />}
        <g opacity={f >= L2 && f < L3 ? 1 : 0}>
          <g opacity={ease(f, jl, 10)}>{icon(lA, 180, 'a')}{icon(lB, -90, 'b')}</g>
        </g>
      </svg>
      <Tag x={polar(A_, 150, 120)[0]} y={polar(A_, 150, 120)[1]} start={sixties} end={L3} color={VIO} size={52}>60°</Tag>
      <Tag x={polar(A_, 150, 60)[0]} y={polar(A_, 150, 60)[1]} start={sixties + 12} end={L3} color={TEAL} size={52}>60°</Tag>
      <Win from={L2} to={L3}>
        {iconLabels(lA)}
        {iconLabels(lB)}
        <Tag x={lA + 60} y={815} start={jl + 40} color={INK} size={48}>half of the gap</Tag>
        <Tag x={lB + 60} y={815} start={jl + 40} color={INK} size={48}>half of the middle</Tag>
      </Win>
      <Tag x={1432} y={410} start={wf(scene, 2, 'height is one', 2)} color={VIO} size={60}>1</Tag>
      {f >= wf(scene, 2, 'is root three', 1) && f < L3 + 4000 && <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 2, 'is root three', 1), 8) }}><line x1={1020} y1={300} x2={1380} y2={300} stroke={VIO} strokeWidth={10} /></svg>}
      <Tag x={1200} y={334} start={wf(scene, 2, 'is root three', 1)} color={VIO}><Tex tex={T`\sqrt{3}`} size={60} color={VIO} /></Tag>
      <Tag x={1380} y={206} start={wf(scene, 2, 'two root three')} color={INK}><Tex tex={T`2\sqrt{3}`} size={64} color={INK} /></Tag>
      <EqSplit x={900} y={640} parts={[[T`\tfrac12 \times 2\sqrt{3} \times 1 =`, e1], [T`\sqrt{3}`, r3]]} lastColor={TEAL} size={60} />
      {([[758, 530], [1162, 530], [960, 205]] as Pt[]).map((c, i) => {
        const [x, y] = gp(c);
        return <Tag key={i} x={x} y={y} start={r3 + i * 8} color={VIO} size={48}><Tex tex={T`\sqrt{3}`} size={52} color={VIO} /></Tag>;
      })}
    </>
  );
};

// ---------- solution 1: total ----------
const TV = VC(470, 400, 0.7);
const Total: SceneComponent = ({ scene }) => {
  const k = TV.k;
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const gp = wf(scene, 1, 'three gaps');
  return (
    <>
      <Fig v={TV} {...ALL0}>
        <Pulse poly={G0} start={gp} k={k} color={AMB} dur={20} />
        <Pulse poly={G1} start={gp + 22} k={k} color={AMB} dur={20} />
        <Pulse poly={G2} start={gp + 44} k={k} color={AMB} dur={20} />
      </Fig>
      <EqSplit x={880} y={220} end={L3} size={64} parts={[[T`12`, wf(scene, 0, 'twelve')], [T`+\sqrt{3}`, wf(scene, 0, 'root three')], [T`+\sqrt{3}`, gp + 4], [T`+\sqrt{3}`, gp + 26], [T`+\sqrt{3}`, gp + 48]]} />
      <EqSplit x={880} y={220} size={96} parts={[[T`12 +`, wf(scene, 2, 'twelve')], [T`4\sqrt{3}`, wf(scene, 2, 'four root three')]]} lastColor={OK} />
      <ChoiceRow x={60} y={700} size={50} start={L3} greenAt={end} />
      <Confetti x={1500} y={420} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const k = MV.k;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const U: Pt = [0.8654, 0.5];
  const ray: Pt = [P2[0] + U[0] * 330, P2[1] + U[1] * 330];
  const foot: Pt = [1072, 356.7];
  const hm: Pt = [895, 405];
  const outer = wf(scene, 1, 'just outside');
  const tilt = wf(scene, 2, 'side of two');
  const hts = wf(scene, 2, "gap's height", 1);
  const [x120, y120] = pj(MV, 962, 214);
  const [x60, y60] = pj(MV, 1112, 292);
  const flash = L5;
  const f0 = useCurrentFrame();
  const icon = (x: number, y: number, c: string, i: number, tri: boolean, s: number) => {
    const p = ease(f0, s + i * 8, 10);
    const poly = tri ? pts([[x, y + 62], [x + 70, y + 62], [x + 35, y]]) : pts([[x, y], [x + 62, y], [x + 62, y + 62], [x, y + 62]]);
    return <polygon key={`${tri}${i}`} points={poly} fill={c} fillOpacity={0.45 * p} stroke={INK} strokeWidth={4} opacity={p} />;
  };
  return (
    <>
      <Fig v={MV} tri={0} sq={[null, null, null]} gap={[flash, flash, 0]}>
        <Seg a={[735, 162]} b={P2} start={wf(scene, 0, 'side of two')} k={k} color={VIO} w={2.6} />
        <Seg a={P0} b={P2} start={wf(scene, 3, 'base of two')} k={k} color={VIO} w={2.6} />
        <Seg a={P2} b={ray} start={wf(scene, 0, 'stretch')} k={k} color={VIO} w={1.2} dashed dur={24} />
        <Wedge c={P2} r={70} a0={30} a1={150} color={AMB} start={wf(scene, 1, 'wide corner')} k={k} />
        <Wedge c={P2} r={115} a0={-30} a1={30} color={TEAL} start={outer} k={k} />
        <Seg a={[1185, 162]} b={foot} start={hts} k={k} color={VIO} w={1.6} dashed />
        <Seg a={P1} b={hm} start={hts + 12} k={k} color={VIO} w={1.6} dashed />
        <Seg a={P2} b={[1185, 162]} start={tilt} k={k} color={TEAL} w={2.4} />
        <Seg a={P0} b={P1} start={tilt + 8} k={k} color={TEAL} w={2.4} />
        <Wedge c={P0} r={60} a0={0} a1={60} color={TEAL} start={wf(scene, 2, 'sixty degrees')} k={k} />
      </Fig>
      <Tag x={x120} y={y120} start={wf(scene, 1, 'one hundred twenty')} end={L3} color={AMB} size={48}>120°</Tag>
      <Tag x={x60} y={y60} start={wf(scene, 1, 'is sixty', 1)} end={L3} color={TEAL} size={48}>60°</Tag>
      <Win from={L4} to={L5}>
        <Label x={1150} y={250} center={false} size={56} start={wf(scene, 3, 'base of two')}>base 2 = base 2</Label>
        <Label x={1150} y={350} center={false} size={56} start={wf(scene, 3, 'same height')}>height = height</Label>
        <Chip x={1150} y={460} start={wf(scene, 3, 'every gap')} color={OK} size={52}>gap area = triangle area</Chip>
      </Win>
      <Win from={L5} to={L6}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1, 2].map((i) => icon(1150 + i * 90, 280, TEAL, i, false, wf(scene, 4, 'three squares')))}
          {[0, 1, 2, 3].map((i) => icon(1480 + i * 100, 280, VIO, i, true, wf(scene, 4, 'four copies')))}
        </svg>
        <Label x={1150} y={400} center={false} size={56} start={wf(scene, 4, 'four copies')}>3 squares + 4 triangles</Label>
      </Win>
      <Chip x={1150} y={250} start={L6 + 4} color={VIO} size={52}>When to use it</Chip>
      <Label x={1150} y={360} center={false} w={700} size={52} start={wf(scene, 5, "gap's angle")}>gap angle + triangle angle</Label>
      <EqSplit x={1150} y={540} parts={[[T`120^\circ`, wf(scene, 5, "gap's angle")], [T`+\,60^\circ`, wf(scene, 5, "triangle's angle")], [T`=\,180^\circ`, wf(scene, 5, 'one hundred eighty')]]} lastColor={VIO} />
    </>
  );
};

// ---------- traps ----------
const TF = VC(1480, 505, 0.62);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const hdr = (letter: string, tex: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{letter}<Tex tex={tex} size={60} color="#fff" /></Chip>
  );
  const mini = (s: number, e: number, props: FigProps, note?: string) => (
    <Win from={s} to={e}>
      <Fig v={TF} {...props} />
      {note && <Label x={1480} y={725} size={50} color={RED} start={s + 20}>{note}</Label>}
    </Win>
  );
  const tw = (s: number) => wf(scene, s, 'times'); void tw;
  // E close-up (stage coordinates): the slanted side marked as the height
  const Ee: Pt = [1190, 400], Ff: Pt = [1730, 400], Mm: Pt = [1460, 400], Ap: Pt = [1460, 556];
  const strikeAt = wf(scene, 6, 'slanted');
  const trueAt = wf(scene, 6, 'is one', 1);
  const dimSlant = f >= strikeAt ? 0.3 : 1;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A ', T`12+\sqrt{3}`, 0, L(1))}
      {hdr('C ', T`12+3\sqrt{3}`, wf(scene, 1, 'choice c'), L(3))}
      {hdr('B ', T`12+2\sqrt{3}`, wf(scene, 3, 'choice b'), L(4))}
      {hdr('E ', T`12+7\sqrt{3}`, wf(scene, 4, 'choice e'), INF)}
      {/* A */}
      {mini(0, L(1), { tri: 0, sq: [0, 0, 0], gap: ['red', 'red', 'red'] }, 'the 3 gaps are missing')}
      <Chip x={150} y={330} start={wf(scene, 0, 'forgets')} end={L(1)} color={AMB} soft size={52}>forgot: the 3 gaps</Chip>
      <EqSplit x={150} y={450} end={L(1)} parts={[[T`12 + \sqrt{3}`, wf(scene, 0, 'twelve plus')]]} />
      {/* C, two gaps */}
      {mini(L(1), L(2), { tri: 0, sq: [0, 0, 0], gap: [0, 0, 'red'] })}
      <Chip x={150} y={330} start={wf(scene, 1, 'only two')} end={L(2)} color={AMB} soft size={52}>only 2 of the 3 gaps</Chip>
      <EqSplit x={150} y={450} end={L(2)} parts={[[T`12 + \sqrt{3} + \sqrt{3} + \sqrt{3}`, wf(scene, 1, 'only two')]]} />
      {/* C, no middle */}
      {mini(L(2), L(3), { tri: 'red', sq: [0, 0, 0], gap: [0, 0, 0] })}
      <Chip x={150} y={330} start={wf(scene, 2, 'forgot')} end={L(3)} color={AMB} soft size={52}>forgot: the middle triangle</Chip>
      <EqSplit x={150} y={450} end={L(3)} parts={[[T`12 + 3 \times \sqrt{3}`, wf(scene, 2, 'three gaps')]]} />
      {/* B */}
      {mini(L(3), L(4), { tri: 0, sq: [0, 0, 0], gap: [0, null, null] })}
      <Chip x={150} y={330} start={wf(scene, 3, 'one gap')} end={L(4)} color={AMB} soft size={52}>only 1 gap</Chip>
      <EqSplit x={150} y={450} end={L(4)} parts={[[T`12 + \sqrt{3} + \sqrt{3}`, wf(scene, 3, 'one gap')]]} />
      {/* E */}
      <Win from={L(4)} to={INF}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={pts([Ee, Ff, Ap])} fill={AMB} fillOpacity={0.45} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <line x1={Ap[0]} y1={Ap[1]} x2={Ee[0]} y2={Ee[1]} stroke={RED} strokeWidth={9} strokeDasharray="22 14" opacity={ease(f, wf(scene, 4, 'slanted'), 10) * dimSlant} />
          {f >= trueAt && <line x1={Mm[0]} y1={Mm[1]} x2={Ap[0]} y2={Ap[1] - 4 * 0} stroke={OK} strokeWidth={9} opacity={ease(f, trueAt, 10)} />}
        </svg>
        <Tag x={1296} y={512} start={wf(scene, 4, 'slanted')} color={RED} size={60}>2</Tag>
        <Tag x={1500} y={470} start={trueAt} color={OK} size={64}>1</Tag>
      </Win>
      <Strike x={1262} y={508} w={72} start={strikeAt + 6} />
      <Chip x={150} y={330} start={wf(scene, 4, 'slanted')} end={INF} color={AMB} soft size={52}>slanted side used as height</Chip>
      <EqSplit x={150} y={450} parts={[[T`\tfrac12 \times 2\sqrt{3} \times 2`, wf(scene, 5, 'one half')], [T`=\,2\sqrt{3}`, wf(scene, 5, 'is two root three', 1)]]} end={L(6)} color={RED} />
      <EqSplit x={150} y={560} end={L(6)} parts={[[T`3 \times 2\sqrt{3} = 6\sqrt{3}`, wf(scene, 5, 'three gaps')]]} color={RED} />
      <EqSplit x={150} y={470} parts={[[T`6\sqrt{3} + \sqrt{3} = 7\sqrt{3}`, wf(scene, 6, 'plus root three')]]} color={RED} />
    </>
  );
};

// ---------- variant: squares around a square ----------
type Sq4 = [number, number];
const VSQ: Sq4[] = [[870, 360], [870, 180], [870, 540], [690, 360], [1050, 360]]; // middle, top, bottom, left, right (180 px squares)
const VGAPS: Pt[][] = [
  [[1050, 540], [1230, 540], [1050, 720]],
  [[870, 540], [690, 540], [870, 720]],
  [[870, 360], [690, 360], [870, 180]],
  [[1050, 360], [1230, 360], [1050, 180]],
];
const VJOINS: [Pt, Pt][] = [[[870, 720], [690, 540]], [[690, 360], [870, 180]], [[1050, 180], [1230, 360]], [[1230, 540], [1050, 720]]];
const VOCT: Pt[] = [[870, 720], [1050, 720], [1230, 540], [1230, 360], [1050, 180], [870, 180], [690, 360], [690, 540]];
const VGC: Pt[] = VGAPS.map((g) => [(g[0][0] + g[1][0] + g[2][0]) / 3, (g[0][1] + g[1][1] + g[2][1]) / 3]);
const VA_ = (cx: number, cy: number, k: number): View => VA(960, 450, cx, cy, k);
const VarBody: React.FC<{ k: number; sqAt?: number[]; joinAt?: number; gapAt?: (number | null)[]; two?: number; dim?: number; clip?: boolean }> = ({ k, sqAt = [-100, -100, -100, -100, -100], joinAt = INF, gapAt = [null, null, null, null], two = INF }) => {
  const f = useCurrentFrame();
  const sw = 3.6 / k;
  return (
    <g>
      {VSQ.map(([x, y], i) => {
        const p = ease(f, sqAt[i], 12);
        if (p <= 0) return null;
        return <rect key={i} x={x} y={y} width={180} height={180} fill={TEAL} fillOpacity={0.15} stroke={INK} strokeWidth={sw} opacity={p} strokeLinejoin="round" />;
      })}
      {VGAPS.map((g, i) => (gapAt[i] === null ? null : <polygon key={i} points={pts(g)} fill={AMB} fillOpacity={0.45 * ease(f, gapAt[i] as number, 12)} />))}
      {VJOINS.map(([a, b], i) => (
        <line key={i} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * ease(f, joinAt + i * 6, 14)} y2={a[1] + (b[1] - a[1]) * ease(f, joinAt + i * 6, 14)} stroke={INK} strokeWidth={sw} strokeDasharray={`${16 / k} ${10 / k}`} />
      ))}
      {two < INF && <text x={960} y={540 - 18 / k} textAnchor="middle" fontSize={52 / k} fontWeight={900} fill={INK} opacity={ease(f, two, 8)} fontFamily="inherit">2</text>}
    </g>
  );
};
const VFig: React.FC<{ v: View; clip?: [number, number, number, number]; children?: React.ReactNode } & Omit<React.ComponentProps<typeof VarBody>, 'k'>> = ({ v, clip, children, ...p }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, ...(clip ? { clipPath: `inset(${clip[1]}px ${1920 - clip[0] - clip[2]}px ${1080 - clip[1] - clip[3]}px ${clip[0]}px)` } : {}) }}>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(${v.tx},${v.ty}) scale(${v.k})`}>
        <VarBody k={v.k} {...p} />
        {children}
      </g>
    </svg>
  </div>
);

const Variant: SceneComponent = ({ scene }) => {
  const v = VA_(960, 450, 1);
  const s = wf(scene, 0, 'squares');
  const sqAt = [s, s + 14, s + 22, s + 30, s + 38];
  const j = wf(scene, 1, 'outer corners');
  const [wx, wy] = [1400, 380];
  return (
    <>
      <Chip x={60} y={175} start={0} color={TEAL} size={56}>Your turn!</Chip>
      <VFig v={v} sqAt={sqAt} joinAt={j + 20} two={wf(scene, 0, 'side two', 1)} />
      <Dots v={v} at={VOCT} start={wf(scene, 1, 'eight')} />
      <Chip x={1300} y={560} start={wf(scene, 1, 'eight')} color={RED} soft size={52}>8 outer corners</Chip>
      <Chip x={wx} y={wy} start={wf(scene, 1, 'what is')} color={VIO} size={96}>?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={TEAL} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1300, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Squares on all 4 sides of a square with side <Tex tex="2" size={48} />. The 8 outer corners make an octagon. What is its area?
    </div>
    <VFig v={VA_(340, 650, 0.5)} sqAt={[0, 0, 0, 0, 0]} joinAt={0} two={0} />
    <Countdown scene={scene} seconds={5} x={1650} y={490} tick={TICK} />
  </>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const VAV = VA_(500, 470, 0.85);
const VAZ = VA(1050, 540, 620, 470, 2.2);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const z = ease(f, L2, 18) - ease(f, L3, 18);
  const v = lerpV(VAV, VAZ, z);
  const C0: Pt = [1050, 540];
  const [m90, r90, b90] = sq(scene, 1, 'ninety ninety ninety', 'sixty minus');
  const gapAt = wf(scene, 1, 'leaves ninety', 1);
  const lab = (a: number, tx: string, s: number, col: string) => {
    const p = polar(C0, a === 315 ? 80 : 115, a);
    const [x, y] = pj(v, p[0], p[1]);
    return <Tag x={x} y={y} start={s} end={L3} color={col} size={56}>{tx}</Tag>;
  };
  const ctr: Pt[] = [[960, 450], [960, 270], [960, 630], [780, 450], [1140, 450]];
  const fours = [wf(scene, 0, 'is four', 1), ...[0, 1, 2, 3].map((i) => wf(scene, 0, 'four each') + i * 7)];
  const gapFill = wf(scene, 2, 'right triangle');
  const legs = sq(scene, 2, 'two two', 'legs');
  const g4 = wf(scene, 3, 'four gaps');
  const [t1, t2] = [pj(v, 1140, 574), pj(v, 1090, 640)];
  void L4;
  return (
    <>
      <VFig v={v} sqAt={[-100, -100, -100, -100, -100]} joinAt={-100} gapAt={[gapFill, gapFill + 6, gapFill + 12, gapFill + 18]} clip={[0, 120, 880, 740]}>
        <Wedge c={C0} r={70} a0={90} a1={180} color={TEAL} start={m90} k={v.k} end={L3} />
        <Wedge c={C0} r={70} a0={0} a1={90} color={TEAL} start={r90} k={v.k} end={L3} />
        <Wedge c={C0} r={70} a0={180} a1={270} color={TEAL} start={b90} k={v.k} end={L3} />
        <Wedge c={C0} r={70} a0={270} a1={360} color={AMB} start={gapAt} k={v.k} end={L3} />
        <RightMark c={C0} d1={[1, 0]} d2={[0, 1]} s={32} start={L3 + 20} k={v.k} />
        <RightMark c={[870, 540]} d1={[-1, 0]} d2={[0, 1]} s={32} start={L3 + 26} k={v.k} />
        <RightMark c={[870, 360]} d1={[-1, 0]} d2={[0, -1]} s={32} start={L3 + 32} k={v.k} />
        <RightMark c={[1050, 360]} d1={[1, 0]} d2={[0, -1]} s={32} start={L3 + 38} k={v.k} />
      </VFig>
      {ctr.map((c, i) => {
        const [x, y] = pj(v, c[0], c[1]);
        return <Tag key={i} x={x} y={y} start={fours[i]} end={L2} size={72}>4</Tag>;
      })}
      {lab(135, '90°', m90, TEAL)}
      {lab(45, '90°', r90, TEAL)}
      {lab(225, '90°', b90, TEAL)}
      {lab(315, '90°', gapAt, AMB)}
      <Tag x={t1[0]} y={t1[1]} start={legs[0]} end={L4} color={VIO} size={56}>2</Tag>
      <Tag x={t2[0]} y={t2[1]} start={legs[1]} end={L4} color={VIO} size={56}>2</Tag>
      {VGC.map((c, i) => {
        const [x, y] = pj(v, c[0], c[1] + (i === 0 ? 0 : 0));
        return <Tag key={i} x={x} y={y} start={g4 + i * 7} color={INK} size={64}>2</Tag>;
      })}
      <EqSplit x={920} y={300} end={L2} parts={[[T`4 \times 4 =`, wf(scene, 0, 'four each')], [T`16`, wf(scene, 0, 'sixteen')]]} />
      <EqSplit x={920} y={300} end={L3} parts={[[T`360^\circ`, wf(scene, 1, 'three hundred sixty')], [T`-\,90^\circ`, m90], [T`-\,90^\circ`, r90], [T`-\,90^\circ`, b90], [T`=\,90^\circ`, gapAt]]} size={56} lastColor={AMB} />
      <EqSplit x={920} y={300} end={L4} parts={[[T`\tfrac12 \times 2 \times 2 =`, wf(scene, 2, 'one half')], [T`2`, wf(scene, 2, 'times two two', 2)]]} lastColor={AMB} />
      <EqSplit x={920} y={300} parts={[[T`4 \times 2 =`, g4], [T`8`, wf(scene, 3, 'make eight', 2)]]} lastColor={AMB} />
      <EqSplit x={920} y={420} parts={[[T`4`, wf(scene, 3, 'four plus')], [T`+\,16`, wf(scene, 3, 'sixteen')], [T`+\,8`, wf(scene, 3, 'plus eight', 1)], [T`=\,28`, L5 + 6]]} size={64} lastColor={OK} />
      <Badge x={1580} y={640} value="28" start={end} />
      <Confetti x={1580} y={640} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const RV = VC(430, 480, 0.62);
  const k = RV.k;
  const a = wf(scene, 1, 'around a point');
  return (
    <>
      <Fig v={RV} {...ALL0}>
        <Wedge c={P1} r={110} a0={120} a1={180} color={VIO} start={a} k={k} />
        <Wedge c={P1} r={110} a0={30} a1={120} color={TEAL} start={a + 6} k={k} />
        <Wedge c={P1} r={110} a0={180} a1={270} color={TEAL} start={a + 12} k={k} />
        <Wedge c={P1} r={110} a0={-90} a1={30} color={AMB} start={a + 18} k={k} />
      </Fig>
      <Label x={800} y={250} center={false} start={wf(scene, 0, 'cut it')} end={L2} size={64} weight={900}>Cut it into known pieces</Label>
      <Label x={800} y={370} center={false} w={1000} start={wf(scene, 0, 'get each')} end={L2} size={56} weight={800} color={VIO}>Get each gap from two sides and the angle between them</Label>
      <Label x={800} y={260} center={false} w={1000} start={wf(scene, 1, 'angles around')} end={L3 + 400} size={64} weight={900} color={TEAL}>Angles around a point add up to 360°</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun crafting!" />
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
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with a "?" in the hexagon. No gap shading, no √3, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Join the', <span key="u" style={{ color: RED }}>Corners?</span>]}>
    <svg width={660} height={577} viewBox="585 142 750 656">
      <FigBody k={0.8} tri={null} sq={[null, null, null]} gap={[null, null, null]} two={-100} q={-100} />
      <polygon points={pts(HEX).split(' ').join(' ')} fill="none" stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
    </svg>
  </ThumbFrame>
);

export type { Scene };
