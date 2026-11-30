import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-polygon-angle-ratio';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // corner
const OK = C.green;
const VIO = C.violet; // turn
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). Tokens are whitespace-separated, hyphens kept. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string, color?: string) => <span style={color ? { color } : undefined}>{t}</span>;

// ---------- building blocks ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; glow?: boolean }> = ({ x, y, w, h, start, end = INF, color = RED, glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: glow ? `0 0 34px ${color}` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`, optionally dimming to `dim` from `dimAt`. */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; dim?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, dim = 0.35, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - (1 - dim) * ease(f, dimAt, 10));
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

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string }> = ({ x, y, start, end = INF, size = 60, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: p }} width={size} height={size} viewBox="0 0 60 60">
      <path d="M8 8 L52 52 M52 8 L8 52" stroke={color} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

const VArrow: React.FC<{ x: number; y: number; len: number; up: boolean; color: string; start: number; end?: number }> = ({ x, y, len, up, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const y0 = up ? y + len : y;
  const y1 = y0 + (up ? -len : len) * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={x} y1={y0} x2={x} y2={y1 + (up ? 10 : -10)} stroke={color} strokeWidth={12} strokeLinecap="round" opacity={p} />
      <polygon points={`${x},${y1} ${x - 26},${y1 + (up ? 40 : -40)} ${x + 26},${y1 + (up ? 40 : -40)}`} fill={color} opacity={p} />
    </svg>
  );
};

// ---------- geometry ----------
type Geo = { cx: number; cy: number; R: number; n: number; rot: number };
type Pt = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const vertex = (g: Geo, k: number): Pt => {
  const a = rad(g.rot + (360 * (((k % g.n) + g.n) % g.n)) / g.n);
  return [g.cx + g.R * Math.cos(a), g.cy + g.R * Math.sin(a)];
};
const ang = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const shortD = (a1: number, a2: number) => {
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return d;
};
const arcD = (v: Pt, r: number, a1: number, a2: number) => {
  const d = shortD(a1, a2);
  return `M${v[0] + r * Math.cos(a1)},${v[1] + r * Math.sin(a1)} A${r},${r} 0 0 ${d > 0 ? 1 : 0} ${v[0] + r * Math.cos(a2)},${v[1] + r * Math.sin(a2)}`;
};
const sectD = (r: number, a1: number, a2: number, v: Pt = [0, 0]) => {
  const d = shortD(a1, a2);
  return `M${v[0]},${v[1]} L${v[0] + r * Math.cos(a1)},${v[1] + r * Math.sin(a1)} A${r},${r} 0 0 ${d > 0 ? 1 : 0} ${v[0] + r * Math.cos(a2)},${v[1] + r * Math.sin(a2)} Z`;
};
const vinfo = (g: Geo, k: number) => {
  const v = vertex(g, k), p = vertex(g, k - 1), q = vertex(g, k + 1);
  return { v, aN: ang(v, q), aP: ang(v, p), aE: ang(p, v) };
};
const rotFor = (n: number) => (n === 4 ? 45 : n === 6 ? 0 : n === 8 ? 22.5 : -90);
const geo = (n: number, cx: number, cy: number, R: number): Geo => ({ cx, cy, R, n, rot: rotFor(n) });
const SVG: React.FC<{ children: React.ReactNode; op?: number }> = ({ children, op = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080}>{children}</svg>
);

const Poly: React.FC<{ g: Geo; start?: number; end?: number; fill?: string; stroke?: string; sw?: number; dash?: string; op?: number; scale?: number }> = ({
  g, start = 0, end = INF, fill = '#fff', stroke = '#9aa3b8', sw = 8, dash, op = 1, scale = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * op;
  const pts = range(g.n).map((k) => vertex(g, k).join(',')).join(' ');
  return (
    <SVG op={o}>
      <g transform={`translate(${g.cx} ${g.cy}) scale(${scale}) translate(${-g.cx} ${-g.cy})`}>
        <polygon points={pts} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} />
      </g>
    </SVG>
  );
};

const Ticks: React.FC<{ g: Geo; start: number; end?: number }> = ({ g, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <SVG op={ease(f, start, 10)}>
      {range(g.n).map((k) => {
        const a = vertex(g, k), b = vertex(g, k + 1);
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        const nx = -(b[1] - a[1]), ny = b[0] - a[0];
        const l = Math.hypot(nx, ny);
        const ux = nx / l, uy = ny / l;
        return <line key={k} x1={mx - ux * 18} y1={my - uy * 18} x2={mx + ux * 18} y2={my + uy * 18} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
      })}
    </SVG>
  );
};

/** Corner (green) / turn (purple) wedges and the dashed extension at one vertex of a polygon. */
const Vmark: React.FC<{ g: Geo; k: number; corner?: number; turn?: number; ext?: number; rc?: number; rt?: number; extLen?: number; end?: number; pulse?: number }> = ({
  g, k, corner = INF, turn = INF, ext = INF, rc: rC = 60, rt: rT = 70, extLen = 150, end = INF, pulse = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const { v, aN, aP, aE } = vinfo(g, k);
  const fade = 1 - ease(f, end - 7, 7);
  const pl = pulse < INF ? Math.sin(Math.PI * clamp01((f - pulse) / 26)) : 0;
  const cs = ease(f, corner, 10), ts = ease(f, turn, 10), es = ease(f, ext, 10);
  return (
    <SVG op={fade}>
      {es > 0 && <line x1={v[0]} y1={v[1]} x2={v[0] + extLen * es * Math.cos(aE)} y2={v[1] + extLen * es * Math.sin(aE)} stroke={MET} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />}
      {ts > 0 && (
        <g opacity={ts}>
          <path d={sectD(rT, aE, aN, v)} fill="rgba(123,97,255,0.2)" />
          <path d={arcD(v, rT, aE, aN)} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        </g>
      )}
      {cs > 0 && (
        <g opacity={cs}>
          <path d={sectD(rC, aN, aP, v)} fill={`rgba(12,194,129,${0.22 + 0.3 * pl})`} />
          <path d={arcD(v, rC, aN, aP)} fill="none" stroke={GRN} strokeWidth={10 + 8 * pl} strokeLinecap="round" />
        </g>
      )}
    </SVG>
  );
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Bisector position at radius r from vertex k (kind 'corner' = inside, 'turn' = outside). */
const bisect = (g: Geo, k: number, kind: 'corner' | 'turn', r: number): Pt => {
  const { v, aN, aP, aE } = vinfo(g, k);
  const [a1, a2] = kind === 'corner' ? [aN, aP] : [aE, aN];
  const m = a1 + shortD(a1, a2) / 2;
  return [v[0] + r * Math.cos(m), v[1] + r * Math.sin(m)];
};

/** A small regular-polygon icon. */
const Icon: React.FC<{ n: number; x: number; y: number; r?: number; start?: number; end?: number; color?: string; fill?: string; op?: number }> = ({ n, x, y, r = 34, start = 0, end = INF, color = '#9aa3b8', fill = '#fff', op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  return <Poly g={geo(n, x, y, r)} start={start} end={end} stroke={color} fill={fill} sw={7} op={op} scale={p} />;
};

// ---------- question card and choices ----------
const CHOICES = ['10', '18', '24', '42', '48'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; ratio?: '3:4' | '2:3' }> = ({ x = 60, y = 130, w, sz, m = [], ratio = '3:4' }) => {
  const f = useCurrentFrame();
  const [m1 = INF, m2 = INF, m3 = INF, m4 = INF] = m;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The interior angles of two {mk(m1, 'regular polygons')} are in the {mk(m2, <>ratio <Tex tex={ratio} size={sz} /></>)}. What is the {mk(m3, 'greatest number of sides')} the polygon with {mk(m4, 'the larger angle')} can have?
    </div>
  );
};
type Hl = [number, number, number, string]; // choice index, from, to, colour
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; hl?: Hl[]; strikes?: [number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, hl = [], strikes = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const h = hl.find(([k, a, b]) => k === i && f >= a && f < b);
        const st = strikes.find(([k, a]) => k === i && f >= a);
        const border = green ? OK : h ? h[3] : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${border}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{LETTERS[i]}</span>
            {c}
            {green ? ' ✓' : ''}
            {st && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)', opacity: ease(f, st[1], 8) }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the hook figures: square, hexagon, a "?" polygon ----------
const SQ: Geo = { cx: 620, cy: 430, R: 260 / Math.SQRT2, n: 4, rot: 45 };
const HX: Geo = { cx: 1240, cy: 430, R: 170, n: 6, rot: 0 };
const G16: Geo = { cx: 1650, cy: 430, R: 150, n: 16, rot: -90 };
const Figs: React.FC<{ arcs?: [number, number]; chip?: number; labels?: [number, number]; g16?: number; g16End?: number; ticks?: number; all?: number; pulse?: number; p0?: number }> = ({
  arcs, chip = INF, labels, g16 = INF, g16End = INF, ticks = INF, all = INF, pulse = INF, p0 = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Poly g={SQ} start={p0} />
      <Poly g={HX} start={p0} />
      {arcs && <Vmark g={SQ} k={0} corner={arcs[0]} rc={70} />}
      {arcs && <Vmark g={HX} k={1} corner={arcs[1]} rc={60} />}
      {all < INF && range(4).map((k) => <Vmark key={`s${k}`} g={SQ} k={k} corner={all} rc={52} pulse={pulse} />)}
      {all < INF && range(6).map((k) => <Vmark key={`h${k}`} g={HX} k={k} corner={all} rc={46} pulse={pulse} />)}
      {ticks < INF && <Ticks g={SQ} start={ticks} />}
      {ticks < INF && <Ticks g={HX} start={ticks} />}
      <Poly g={G16} start={g16} end={g16End} fill="rgba(123,97,255,0.05)" stroke="#c9bff8" dash="16 14" sw={7} />
      {f >= g16 && f < g16End && (
        <div style={{ position: 'absolute', left: G16.cx - 100, top: G16.cy - 80, width: 200, textAlign: 'center', fontSize: 150, fontWeight: 900, color: '#c9bff8', opacity: ease(f, g16 + 8, 10) * (1 - ease(f, g16End - 7, 7)) }}>?</div>
      )}
      {chip < INF && (
        <div style={{ position: 'absolute', left: 930, top: 430, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * ease(f, chip, 12)})`, opacity: ease(f, chip, 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>¾</div>
      )}
      {labels && <Label x={SQ.cx} y={600} start={labels[0]} size={56} color={C.muted}>square</Label>}
      {labels && <Label x={HX.cx} y={600} start={labels[1]} size={56} color={C.muted}>hexagon</Label>}
    </>
  );
};
const FigGroup: React.FC<{ k: number; to: Pt; s: number; children: React.ReactNode }> = ({ k, to, s, children }) => (
  <div style={{ position: 'absolute', inset: 0, transformOrigin: '930px 430px', transform: `translate(${(to[0] - 930) * k}px, ${(to[1] - 430) * k}px) scale(${1 - (1 - s) * k})` }}>{children}</div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Figs p0={-10} arcs={[wf(scene, 0, 'corner'), wf(scene, 0, "hexagon's")]} chip={wf(scene, 0, 'three')} labels={[wf(scene, 0, "square's"), wf(scene, 0, "hexagon's")]} g16={wf(scene, 0, 'biggest')} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'ten'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty-four'), wf(scene, 3, 'forty-two'), wf(scene, 3, 'forty-eight')];
  return (
    <>
      <FigGroup k={k} to={[960, 190]} s={0.5}>
        <Figs arcs={[0, 0]} chip={0} g16={-100} g16End={14} />
      </FigGroup>
      <QCard y={290} w={1800} sz={50} m={[wf(scene, 1, 'regular'), wf(scene, 1, 'ratio'), wf(scene, 2, 'greatest'), wf(scene, 2, 'larger')]} />
      <ChoiceRow x={100} y={580} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const eq = wf(scene, 0, 'equal');
  const cor = wf(scene, 0, 'corners');
  const bar = (n: number, y: number, start: number, color: string, label: string) => (
    <>
      <Label x={740} y={y - 4} center={false} start={start} size={52} color={color}>{label}</Label>
      {range(n).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 1130 + i * 124, top: y, width: 112, height: 70, borderRadius: 14, background: color, opacity: ease(f, start + i * 5, 8), transform: `scaleX(${ease(f, start + i * 5, 10)})`, transformOrigin: '0 50%' }} />
      ))}
    </>
  );
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={385} size={48} />
      <FigGroup k={1} to={[430, 690]} s={0.6}>
        <Figs all={cor} pulse={cor + 4} ticks={eq} chip={0} />
      </FigGroup>
      <Chip x={740} y={560} start={wf(scene, 0, 'interior', 0, 4)} end={L2} color={GRN} soft size={48}>interior angle = corner inside</Chip>
      {bar(3, 540, wf(scene, 1, 'three'), '#0cc281', 'small corner')}
      {bar(4, 640, wf(scene, 1, 'four'), '#08a56c', 'big corner')}
      <Chip x={740} y={735} start={wf(scene, 1, 'we')} color={AMB} soft size={48}>goal: most sides for the 4-part polygon</Chip>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; ratio?: '3:4' | '2:3'; choices?: boolean }> = ({ scene, ratio = '3:4', choices = true }) => (
  <>
    {!choices && <Chip x={60} y={118} start={0} color={GRN} size={48}>Your turn!</Chip>}
    <QCard w={1240} sz={48} y={choices ? 130 : 200} ratio={ratio} />
    {choices && <ChoiceRow x={60} y={470} size={48} />}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} ratio="2:3" choices={false} />;

// ---------- solution 1: corners and turns ----------
const PENT: Geo = { cx: 640, cy: 470, R: 200, n: 5, rot: -90 };
const Turns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  // line 1: walk a pentagon
  const w0 = wf(scene, 0, 'walk'), w1 = wf(scene, 0, 'the turns', 0, -6);
  const p = clamp01((f - w0) / (w1 - w0)) * 5;
  const seg = Math.min(4, Math.floor(p)), tt = p - seg;
  const a = vertex(PENT, seg), b = vertex(PENT, seg + 1);
  const pos: Pt = [a[0] + (b[0] - a[0]) * tt, a[1] + (b[1] - a[1]) * tt];
  const head = ang(a, b);
  const arrive = (j: number) => w0 + ((j + 1) / 5) * (w1 - w0); // arc j sits at vertex (j+1) % 5
  const fly = wf(scene, 0, 'add');
  const PC: Pt = [PENT.cx, PENT.cy];
  const flyP = ease(f, fly, 30); // the pentagon shrinks to its centre, the turn wedges stay on its corners
  const turnLabel = wf(scene, 0, 'turn');
  const full = wf(scene, 0, 'sixty');
  const SR = 90;
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L2}>
        <Poly g={PENT} scale={1 - flyP} />
        <SVG>
          {f >= w0 && f < fly + 40 && (
            <g transform={`translate(${pos[0]} ${pos[1]}) rotate(${(head * 180) / Math.PI})`} opacity={1 - ease(f, fly, 10)}>
              <polygon points="26,0 -16,-20 -16,20" fill={C.ink} />
            </g>
          )}
          {range(5).map((j) => {
            const vi = vinfo(PENT, (j + 1) % 5);
            const t0 = arrive(j);
            if (f < t0) return null;
            const aN = vi.aN, aE = vi.aE;
            const e = flyP;
            const px = vi.v[0] + (PC[0] - vi.v[0]) * e, py = vi.v[1] + (PC[1] - vi.v[1]) * e;
            const sc = 1 + 0.4 * e;
            return (
              <g key={j} opacity={ease(f, t0, 8)} transform={`translate(${px} ${py}) scale(${sc})`}>
                <path d={sectD(SR, aE, aN)} fill="rgba(123,97,255,0.28)" stroke="#fff" strokeWidth={2} />
                <path d={arcD([0, 0], SR, aE, aN)} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" />
              </g>
            );
          })}
        </SVG>
        <Chip x={PC[0]} y={215} center start={turnLabel} color={VIO} soft size={48}>turns</Chip>
        <Label x={PC[0]} y={PC[1] - 45} start={full} size={72} weight={900} color={C.ink}>360°</Label>
      </Win>
      {/* L2 */}
      <EqSplit x={100} y={230} parts={[[T`\text{turn} =`, wf(scene, 1, 'each')], [T`\dfrac{360}{n}`, wf(scene, 1, 'three')]]} size={84} lastColor={VIO} end={L3} />
      <Poly g={{ ...PENT, cx: 1360, cy: 400 }} start={L2} end={L3} />
      {(() => {
        const g2: Geo = { ...PENT, cx: 1360, cy: 400 };
        const cl = bisect(g2, 2, 'corner', 125), tl = bisect(g2, 2, 'turn', 160);
        const ext = wf(scene, 1, 'straight', 0, -10);
        return (
          <>
            <Vmark g={g2} k={2} ext={wf(scene, 1, 'each', 0, 4)} corner={wf(scene, 1, 'corner')} turn={wf(scene, 1, 'turn', 0, 0, 1)} rc={80} rt={95} extLen={190} end={L3} />
            <Label x={cl[0] - 75} y={cl[1] - 30} start={wf(scene, 1, 'corner')} end={L3} size={48} color={GRN}>corner</Label>
            <Label x={tl[0] - 20} y={tl[1] - 10} start={wf(scene, 1, 'turn', 0, 0, 1)} end={L3} size={48} color={VIO}>turn</Label>
            <Label x={vertex(g2, 2)[0] + 40} y={650} start={ext + 12} end={L3} size={48} color={MET} center={false}>straight line</Label>
            <Label x={g2.cx} y={g2.cy - 110} start={wf(scene, 1, 'n')} end={L3} size={56} color={VIO}><span style={{ fontStyle: 'italic' }}>n</span> sides</Label>
          </>
        );
      })()}
      <EqSplit x={100} y={470} size={72} end={L3} parts={[
        [W('corner', GRN), wf(scene, 1, 'corner')],
        [W('+'), wf(scene, 1, 'plus')],
        [W('turn', VIO), wf(scene, 1, 'turn', 0, 0, 1)],
        [W('= straight line'), wf(scene, 1, 'straight')],
      ]} />
      {/* L3 */}
      {(() => {
        const sq: Geo = { cx: 420, cy: 400, R: 260 / Math.SQRT2, n: 4, rot: 45 };
        const hx: Geo = { cx: 1380, cy: 400, R: 170, n: 6, rot: 0 };
        const s0 = wf(scene, 2, 'square'), h0 = wf(scene, 2, 'hexagon');
        return (
          <>
            <Poly g={sq} start={L3} />
            <Poly g={hx} start={L3} />
            <Vmark g={sq} k={0} ext={s0} turn={wf(scene, 2, 'turn')} corner={wf(scene, 2, 'corner')} rc={70} rt={80} extLen={130} />
            <Vmark g={hx} k={1} ext={h0} turn={wf(scene, 2, 'turn', 0, 0, 1)} corner={wf(scene, 2, 'corner', 0, 0, 1)} rc={60} rt={80} extLen={130} />
            <Label x={sq.cx} y={680} start={wf(scene, 2, 'ninety')} size={54} color={VIO}>turn 90°</Label>
            <Label x={sq.cx} y={745} start={wf(scene, 2, 'ninety', 0, 0, 1)} size={54} color={GRN}>corner 90°</Label>
            <Label x={hx.cx} y={680} start={wf(scene, 2, 'sixty')} size={54} color={VIO}>turn 60°</Label>
            <Label x={hx.cx} y={745} start={wf(scene, 2, 'one hundred twenty')} size={54} color={GRN}>corner 120°</Label>
            <Chip x={900} y={170} center start={wf(scene, 2, 'three')} color={AMB} soft size={52}><Tex tex={T`90 : 120 = 3 : 4`} size={56} color={AMB} /></Chip>
          </>
        );
      })()}
    </>
  );
};

// ---------- solution 1: the limit ----------
const Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const AP: Pt = [1300, 700];
  const th0 = wf(scene, 0, 'big', 0, 0, 1) - 4, th1 = wf(scene, 0, 'under') + 24;
  const th = interpolate(f, [th0, th1], [12, 166], clamp);
  const pa = rad(-th);
  const oct = geo(8, 1400, 470, 150);
  const octK = 0;
  const oc = vinfo(oct, octK);
  const ol = bisect(oct, octK, 'corner', 100);
  const pop3 = [wf(scene, 2, 'three'), wf(scene, 2, 'three', 0, 7), wf(scene, 2, 'three', 0, 14), wf(scene, 2, 'seven', 0, -8), wf(scene, 2, 'seven')];
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L2}>
        <EqSplit x={100} y={190} size={64} parts={[[W('small corner ='), wf(scene, 0, 'small')], [T`\dfrac{3}{4} \times`, wf(scene, 0, 'three')], [W('big corner', GRN), wf(scene, 0, 'big')]]} />
        <SVG>
          <line x1={AP[0] - 340} y1={AP[1]} x2={AP[0] + 340} y2={AP[1]} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          <path d={`M${AP[0] - 300},${AP[1]} A300,300 0 0 1 ${AP[0] + 300},${AP[1]}`} fill="none" stroke="#d3d8e6" strokeWidth={6} strokeDasharray="10 12" />
          {f >= th0 && (
            <g opacity={ease(f, th0, 8)}>
              <path d={`M${AP[0]},${AP[1]} L${AP[0] + 280},${AP[1]} A280,280 0 0 0 ${AP[0] + 280 * Math.cos(pa)},${AP[1] + 280 * Math.sin(pa)} Z`} fill="rgba(12,194,129,0.25)" />
              <path d={`M${AP[0] + 280},${AP[1]} A280,280 0 0 0 ${AP[0] + 280 * Math.cos(pa)},${AP[1] + 280 * Math.sin(pa)}`} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
              <line x1={AP[0]} y1={AP[1]} x2={AP[0] + 330 * Math.cos(pa)} y2={AP[1] + 330 * Math.sin(pa)} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            </g>
          )}
        </SVG>
        <Eq x={AP[0]} y={300} center start={wf(scene, 0, 'under')} size={60} tex={T`\text{big corner} < 180^\circ`} color={GRN} />
      </Win>
      {/* L2 */}
      <EqSplit x={100} y={250} size={76} end={L3} parts={[[T`\dfrac{3}{4} \times 180 =`, wf(scene, 1, 'three')], [T`135`, wf(scene, 1, 'thirty-five')]]} lastColor={GRN} />
      <Poly g={oct} start={wf(scene, 1, 'an')} end={L3} />
      <Vmark g={oct} k={octK} corner={wf(scene, 1, 'corner')} rc={75} end={L3} />
      <Label x={oct.cx - 40} y={oct.cy - 35} start={wf(scene, 1, 'corner')} end={L3} size={56} color={GRN} weight={900}>135°</Label>
      <Label x={oct.cx} y={680} start={wf(scene, 1, "octagon's")} end={L3} size={56} color={MET}>octagon</Label>
      {/* L3 */}
      <EqSplit x={100} y={230} size={68} parts={[[W('small polygon:'), at(scene, 2) + 6], [W('fewer than'), wf(scene, 2, 'fewer')], [T`8`, wf(scene, 2, 'eight')], [W('sides'), wf(scene, 2, 'sides')]]} />
      {range(5).map((i) => (
        <div key={i}>
          <Icon n={i + 3} x={360 + i * 300} y={540} r={85} start={pop3[i]} color={VIO} />
          <Label x={360 + i * 300} y={650} start={pop3[i]} size={64} weight={900}>{String(i + 3)}</Label>
        </div>
      ))}
    </>
  );
};

// ---------- the table (shared by sol1-table and sol1-seven) ----------
const COLX = [250, 560, 940, 1300, 1660];
const ROWH = (r: number) => (r === 4 ? 130 : 66);
const rowY = (r: number) => 215 + 70 * r + (r === 4 ? 12 : 0);
const rowC = (r: number) => rowY(r) + ROWH(r) / 2;
const TEND = 637;
type Row = { n: number; c: string; b: string; t: string; s: string };
const ROWS: Row[] = [
  { n: 3, c: '60', b: '80', t: '100', s: T`360 \div 100` },
  { n: 4, c: '90', b: '120', t: '60', s: '6' },
  { n: 5, c: '108', b: '144', t: '36', s: '10' },
  { n: 6, c: '120', b: '160', t: '20', s: '18' },
  { n: 7, c: T`900/7`, b: T`1200/7`, t: T`60/7`, s: '42' },
];
const COLC = [GRN, GRN, GRN, VIO, C.ink];
const Cell: React.FC<{ col: number; row: number; tex: string; start: number; color?: string; size?: number; dx?: number; op?: number; end?: number }> = ({ col, row, tex, start, color, size = 56, dx = 0, op = 1, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: COLX[col] + dx, top: rowC(row), transform: `translate(-50%,-50%) scale(${Math.min(1.08, p)})`, opacity: ease(f, start, 6) * op, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color ?? COLC[col]} />
    </div>
  );
};
const TRow: React.FC<{ r: number; iconAt: number; cells: number[]; tint?: [string, number]; sizeFrac?: number; op?: number; sidesColor?: string }> = ({ r, iconAt, cells, tint, op = 1, sidesColor }) => {
  const f = useCurrentFrame();
  const row = ROWS[r];
  const big = row.n === 7;
  return (
    <>
      {tint && f >= tint[1] && <div style={{ position: 'absolute', left: 90, top: rowY(r) + 2, width: 1740, height: ROWH(r) - 4, borderRadius: 20, background: tint[0], opacity: ease(f, tint[1], 10) }} />}
      <Icon n={row.n} x={COLX[0] - 60} y={rowC(r)} r={32} start={iconAt} color={VIO} op={op} />
      <Label x={COLX[0] + 20} y={rowC(r) - 34} start={iconAt} center={false} size={56} weight={900} color={C.ink}>{String(row.n)}</Label>
      {[row.c, row.b, row.t, row.s].map((tx, i) => (
        <Cell key={i} col={i + 1} row={r} tex={tx} start={cells[i]} size={big ? 56 : 56} op={op} color={i === 3 ? sidesColor : undefined} />
      ))}
    </>
  );
};
const THead: React.FC<{ starts: number[]; chip: number }> = ({ starts, chip }) => {
  const heads = ['small', 'corner', 'big corner', 'big turn', '360 ÷ turn'];
  const cols = [GRN, GRN, GRN, VIO, C.ink];
  return (
    <>
      {heads.map((h, i) => (
        <Label key={i} x={COLX[i] - (i === 0 ? 0 : 0)} y={142} start={starts[i]} size={48} weight={900} color={i === 0 ? C.ink : cols[i]}>{h}</Label>
      ))}
      <Chip x={722} y={140} center start={chip} color={AMB} soft size={48}>× 4⁄3</Chip>
    </>
  );
};

const TableScene: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const ic = range(5).map((i) => wf(scene, 0, 'small', 0, 6 + i * 6, 0));
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const G = 'rgba(33,196,93,0.13)';
  return (
    <>
      <THead starts={[w(0, 'small'), w(0, 'corner', 0), w(0, 'four'), w(0, 'big'), w(0, 'turn') + 12]} chip={w(0, 'four')} />
      <TRow r={0} iconAt={ic[0]} cells={[w(1, 'sixty'), w(1, 'eighty'), w(1, 'one', 0, 0), w(1, 'three')]} tint={['rgba(239,67,67,0.1)', w(1, "isn't")]} />
      <Cross x={COLX[4] + 190} y={rowC(0)} start={w(1, "isn't")} />
      <Label x={COLX[4]} y={rowC(1) - 34} start={w(1, 'whole')} end={L3} size={48} color={RED}>not whole</Label>
      <TRow r={1} iconAt={ic[1]} cells={[w(2, 'ninety'), w(2, 'one', 0, 0), w(2, 'sixty', 0, 0), w(2, 'six')]} tint={[G, w(2, 'six')]} />
      <Icon n={6} x={COLX[4] + 100} y={rowC(1)} r={26} start={w(2, 'hexagon')} color={VIO} />
      <TRow r={2} iconAt={ic[2]} cells={[w(3, 'one', 0, 0), w(3, 'forty-four'), w(3, 'thirty-six'), w(3, 'ten')]} tint={[G, w(3, 'ten')]} />
      <TRow r={3} iconAt={ic[3]} cells={[w(4, 'one', 0, 0), w(4, 'sixty', 0, 0), w(4, 'twenty', 0, 1), w(4, 'eighteen')]} tint={[G, w(4, 'eighteen')]} />
      <Icon n={7} x={COLX[0] - 60} y={rowC(4)} r={32} start={ic[4]} color={VIO} />
      <Label x={COLX[0] + 20} y={rowC(4) - 34} start={ic[4]} center={false} size={56} weight={900}>7</Label>
    </>
  );
};

const Seven: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const end5 = lineEnd(scene, 4);
  const G = 'rgba(33,196,93,0.13)';
  const hot = w(0, 'seven');
  const f = useCurrentFrame();
  return (
    <>
      <THead starts={[0, 0, 0, 0, 0]} chip={0} />
      {range(4).map((r) => (
        <TRow key={r} r={r} iconAt={0} cells={[0, 0, 0, 0]} op={0.55} tint={r === 0 ? ['rgba(239,67,67,0.1)', 0] : [G, 0]} sidesColor={r === 0 ? MET : undefined} />
      ))}
      {/* heptagon row */}
      {f >= hot && <div style={{ position: 'absolute', left: 90, top: rowY(4) + 2, width: 1740, height: ROWH(4) - 4, borderRadius: 20, border: `5px solid ${AMB}`, background: 'rgba(245,159,10,0.1)', boxSizing: 'border-box', opacity: ease(f, hot, 10) }} />}
      <Icon n={7} x={COLX[0] - 60} y={rowC(4)} r={32} start={0} color={VIO} />
      <Label x={COLX[0] + 20} y={rowC(4) - 34} start={0} center={false} size={56} weight={900}>7</Label>
      <Cell col={1} row={4} tex={ROWS[4].c} start={w(1, 'nine')} />
      <Cell col={2} row={4} tex={ROWS[4].b} start={w(2, 'twelve')} />
      <Cell col={3} row={4} tex={ROWS[4].t} start={w(2, 'sixty')} />
      <Cell col={4} row={4} tex="?" start={w(3, 'greatest')} end={L5} color={AMB} />
      <Cell col={4} row={4} tex="42" start={L5} color={OK} size={72} />
      {/* L1: arrows down the table */}
      <VArrow x={COLX[1] - 95} y={rowY(0)} len={TEND - rowY(0) - 10} up={false} color={GRN} start={w(0, 'small', 0, 0) + 8} end={L2} />
      <VArrow x={COLX[3] - 95} y={rowY(0)} len={TEND - rowY(0) - 10} up={false} color={VIO} start={w(0, 'smaller')} end={L2} />
      <VArrow x={1450} y={rowY(0)} len={TEND - rowY(0) - 10} up={false} color={C.ink} start={w(0, 'more')} end={L2} />
      <Label x={COLX[1] - 95} y={TEND + 20} start={w(0, 'small', 0, 0) + 8} end={L2} size={48} color={GRN}>bigger</Label>
      <Label x={COLX[3] - 95} y={TEND + 20} start={w(0, 'smaller')} end={L2} size={48} color={VIO}>smaller</Label>
      <Label x={1450} y={TEND + 20} start={w(0, 'more')} end={L2} size={48} color={C.ink}>more</Label>
      {/* L2: corner */}
      <EqSplit x={100} y={664} size={60} end={L3} parts={[[T`180 -`, w(1, 'one')], [T`\dfrac{360}{7}`, w(1, 'three')], [T`= \dfrac{900}{7}`, w(1, 'nine')]]} lastColor={GRN} />
      {/* L3: big corner, big turn */}
      <EqSplit x={100} y={664} size={60} end={w(2, 'so')} parts={[[T`\dfrac{4}{3} \times \dfrac{900}{7} =`, w(2, 'four')], [T`\dfrac{1200}{7}`, w(2, 'twelve')]]} lastColor={GRN} />
      <EqSplit x={100} y={664} size={60} end={L4} parts={[[T`180 - \dfrac{1200}{7} =`, w(2, 'so')], [T`\dfrac{60}{7}`, w(2, 'sixty')]]} lastColor={VIO} />
      {/* L4 */}
      <EqSplit x={100} y={664} size={60} end={L5} parts={[[T`360 \div \dfrac{60}{7} =`, w(3, 'three')], [T`?`, w(3, 'greatest')]]} lastColor={AMB} />
      {/* L5 */}
      <Win from={L5} to={L6}>
        <Confetti x={1500} y={720} start={end5} seed={7} />
        <Badge x={1500} y={720} value="42" start={L5} />
      </Win>
      <Chime start={end5} />
      <ChoiceRow x={100} y={760} size={48} start={L5} greenAt={L5 + 4} />
      {/* L6 */}
      <EqSplit x={100} y={664} size={64} parts={[[T`360 \div 60 =`, w(5, 'three')], [T`6`, w(5, 'six')]]} lastColor={GRN} end={INF} />
      <EqSplit x={880} y={664} size={64} parts={[[T`6 \times 7 =`, w(5, 'six', 0, 1)], [T`42`, w(5, 'forty-two')]]} lastColor={OK} />
      <Label x={1560} y={665} center start={w(5, 'choice')} size={56} color={OK} weight={900}>Choice D</Label>
      <div style={{ display: 'none' }}>{L6}</div>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const ga = geo(5, 270, 290, 95), gb = geo(12, 270, 590, 110);
  const aSides = (
    <span style={{ fontWeight: 900 }}>
      <span style={{ color: VIO, fontStyle: 'italic' }}>a</span> sides
    </span>
  );
  const bSides = (
    <span style={{ fontWeight: 900 }}>
      <span style={{ color: VIO, fontStyle: 'italic' }}>b</span> sides
    </span>
  );
  return (
    <>
      <Poly g={ga} start={w(0, 'small')} stroke={GRN} />
      <Poly g={gb} start={w(0, 'big')} stroke={VIO} />
      <Label x={270} y={410} start={w(0, 'a')} size={56}>{aSides}</Label>
      <Label x={270} y={725} start={w(0, 'b')} size={56}>{bSides}</Label>
      {/* L2 */}
      <Win from={0} to={L4}>
        <EqSplit x={640} y={170} size={56} parts={[[T`4\left(180 - \dfrac{360}{a}\right)`, w(1, 'four')], [T`= 3\left(180 - \dfrac{360}{b}\right)`, w(1, 'three', 0, 1)]]} />
        <EqSplit x={640} y={375} size={56} parts={[[T`4 - \dfrac{8}{a} = 3 - \dfrac{6}{b}`, w(2, 'tidy')]]} />
        <EqSplit x={640} y={560} size={56} parts={[[T`1 =`, w(2, 'one', 0, 1)], [T`\dfrac{8}{a}`, w(2, 'eight')], [T`- \dfrac{6}{b}`, w(2, 'minus')]]} />
        <Chip x={1620} y={390} center start={w(2, 'by')} color={AMB} soft size={48}>÷ 180</Chip>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L6} dimAt={L5}>
        <EqSplit x={640} y={190} size={56} parts={[[T`ab = 8b - 6a`, w(3, 'b')]]} />
        <EqSplit x={640} y={320} size={56} parts={[[T`8b - ab - 6a = 0`, w(3, 'then')]]} />
        <Chip x={1600} y={325} center start={w(3, 'forty-eight')} color={VIO} size={48}>+ 48</Chip>
        <EqSplit x={640} y={450} size={56} parts={[[T`8b - ab - 6a + 48 = 48`, w(3, 'both')]]} />
      </Win>
      {/* L5 */}
      <div style={{ display: 'none' }}>{L3}</div>
      <Win from={L5} to={L6}>
        <div style={{ position: 'absolute', left: 620, top: 580, width: 1180, height: 150, borderRadius: 28, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.1)' }} />
        <EqSplit x={680} y={600} size={84} parts={[[T`(8 - a)`, w(4, 'eight')], [T`(b + 6)`, w(4, 'b')], [T`= 48`, w(4, 'equals')]]} />
      </Win>
      {/* L6 / L7 */}
      <Eq x={640} y={185} start={L6} size={72} tex={T`(8 - a)(b + 6) = 48`} />
      <Win from={L6} to={L7}>
        <Chip x={640} y={310} start={w(5, 'factor')} color={AMB} soft size={48}><Tex tex={T`1 \times 48`} size={56} color={AMB} /></Chip>
        <EqSplit x={640} y={430} size={64} parts={[[T`b + 6 = 48 \to b =`, w(5, 'b', 0, 1)], [T`42`, w(5, 'forty-two')]]} lastColor={OK} />
        <EqSplit x={640} y={560} size={64} parts={[[T`8 - a = 1 \to a =`, w(5, 'and')], [T`7`, w(5, 'seven')]]} />
      </Win>
      <Win from={L7}>
        <EqSplit x={640} y={310} size={64} parts={[[T`1 \times 48`, w(6, 'one')], [T`\to b = 42`, w(6, 'one') + 4]]} />
        <EqSplit x={640} y={440} size={64} parts={[[T`2 \times 24`, w(6, 'two')], [T`\to b = 18`, w(6, 'two') + 4]]} />
        <Label x={640} y={560} start={w(6, 'and')} center={false} size={72} color={MET}>…</Label>
        <Label x={640} y={650} start={w(6, 'and') + 6} center={false} size={72} color={MET}>…</Label>
        <Chip x={1320} y={330} start={w(6, 'every')} color={VIO} soft size={48}>every pair at once</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const oct = geo(8, 330, 560, 110);
  const flat = w(4, 'flat');
  const f = useCurrentFrame();
  return (
    <>
      <ChoiceRow x={560} y={118} size={52}
        hl={[[4, 0, L2, RED], [2, L2, L3, RED], [1, L3, INF, AMB], [0, L3, INF, AMB], [3, L4, INF, OK]]}
        strikes={[[4, w(0, 'not', 0, 0)], [2, w(1, 'forgot')]]} />
      {/* L1: 48 */}
      <Card x={100} y={270} w={1720} h={540} start={0} end={L3} />
      <EqSplit x={160} y={290} end={L2} size={72} parts={[[T`(8 - a)(b + 6) =`, 0], [rc('48'), w(0, 'forty-eight')]]} />
      <EqSplit x={160} y={430} end={L2} size={64} parts={[[T`b + 6 = 48`, w(0, 'b plus six')]]} />
      <Chip x={560} y={430} start={0} end={L2} color={AMB} soft size={48}><Tex tex={T`1 \times 48`} size={56} color={AMB} /></Chip>
      <Eq x={160} y={555} start={w(0, 'not')} end={L2} size={64} color={RED} tex={T`48 = b + 6 \text{, not } b`} />
      <EqSplit x={160} y={670} end={L2} size={64} parts={[[T`b = 48 - 6 =`, w(0, 'take')], [T`42`, w(0, 'six', 0, 1)]]} lastColor={OK} />
      {/* L2: 24 */}
      <EqSplit x={160} y={290} end={L3} size={64} parts={[[T`8 - a = 2`, w(1, 'two')]]} />
      <EqSplit x={160} y={410} end={L3} size={64} parts={[[T`b + 6 = 24`, w(1, 'twenty-four', 0, 1)]]} />
      <Eq x={160} y={535} start={w(1, 'forgot')} end={L3} size={64} color={RED} tex={T`24 = b + 6 \text{, not } b`} />
      <EqSplit x={160} y={655} end={L3} size={64} parts={[[T`b = 24 - 6 =`, w(1, 'take')], [T`18`, w(1, 'six')]]} lastColor={OK} />
      {/* L3: the real partners */}
      <Card x={100} y={270} w={1720} h={540} start={L3} end={L5} color="#cfd4e2" />
      <Icon n={6} x={230} y={350} r={55} start={w(2, 'hexagon')} color={VIO} end={L5} />
      <EqSplit x={330} y={305} end={L5} size={64} parts={[[W('hexagon'), w(2, 'hexagon')], [T`\to 18`, w(2, 'eighteen', 0, 1)]]} />
      <Icon n={5} x={230} y={490} r={55} start={w(2, 'pentagon')} color={VIO} end={L5} />
      <EqSplit x={330} y={445} end={L5} size={64} parts={[[W('pentagon'), w(2, 'pentagon')], [T`\to 10`, w(2, 'ten', 0, 1)]]} />
      {/* L4: stopped too early, heptagon */}
      {f >= w(3, 'cut') && f < L5 && (
        <>
          <div style={{ position: 'absolute', left: 560, top: 198, width: 360, height: 8, borderRadius: 4, background: AMB, opacity: ease(f, w(3, 'cut'), 10) }} />
          <Label x={740} y={214} start={w(3, 'cut')} end={L5} size={48} color={AMB}>stopped too early</Label>
        </>
      )}
      <Card x={160} y={575} w={1600} h={210} start={w(3, 'seven')} end={L5} color={OK} glow />
      <Icon n={7} x={260} y={680} r={55} start={w(3, 'seven')} color={VIO} end={L5} />
      <EqSplit x={360} y={635} end={L5} size={64} parts={[[W('heptagon'), w(3, 'seven')], [T`\to`, w(3, 'gives')], [T`42`, w(3, 'more')]]} lastColor={OK} />
      {/* L5: octagon */}
      <Card x={100} y={270} w={1720} h={540} start={L5} />
      <Icon n={8} x={330} y={560} r={110} start={L5} color={VIO} />
      <EqSplit x={640} y={290} size={72} lastColor={RED} parts={[[T`\dfrac{4}{3} \times 135 =`, w(4, 'its')], [T`180`, w(4, 'one hundred eighty')]]} />
      {f >= flat && (
        <SVG>
          <line x1={760} y1={600} x2={760 + 1000 * ease(f, flat, 16)} y2={600} stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </SVG>
      )}
      <Cross x={1700} y={470} start={w(4, 'not')} size={90} />
      <Label x={1260} y={660} start={w(4, 'not')} size={64} color={RED} weight={900}>not a polygon</Label>
      <div style={{ display: 'none' }}>{String(oct.n)}</div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={128} start={0} color={GRN} size={48}>Your turn!</Chip>
    <QCard w={1800} sz={54} y={270} ratio="2:3" m={[wf(scene, 0, 'regular'), wf(scene, 0, 'ratio'), wf(scene, 1, 'greatest'), wf(scene, 1, 'larger')]} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const hx = geo(6, 1280, 480, 110), pg = geo(5, 1630, 480, 110);
  const V: Pt = [1350, 650];
  const aB = rad(-18);
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={100} y={230} size={68} parts={[[T`\text{small corner} <`, w(0, 'small')], [T`\dfrac{2}{3} \times 180`, w(0, 'two')], [T`= 120`, w(0, 'twenty')]]} lastColor={GRN} />
        <Poly g={hx} start={w(0, "hexagon's")} />
        <Vmark g={hx} k={1} corner={(w(0, "hexagon's") + 4)} rc={60} />
        <Label x={hx.cx} y={620} start={(w(0, "hexagon's") + 4)} size={56} color={GRN} weight={900}>120°</Label>
        <Poly g={pg} start={w(1, 'pentagon')} />
        <Vmark g={pg} k={2} corner={w(1, 'corner')} rc={60} />
        <Label x={pg.cx} y={620} start={w(1, 'eight')} size={56} color={GRN} weight={900}>108°</Label>
      </Win>
      <Win from={L3}>
        <EqSplit x={100} y={200} size={64} parts={[[T`\dfrac{3}{2} \times 108 =`, w(2, 'three')], [T`162`, w(2, 'sixty-two')]]} lastColor={GRN} />
        <EqSplit x={100} y={370} size={64} parts={[[T`\text{turn} = 180 - 162 =`, w(2, 'turn')], [T`18`, w(2, 'eighteen')]]} lastColor={VIO} />
        <EqSplit x={100} y={510} end={L4} size={64} parts={[[T`360 \div 18 =`, w(2, 'three', 0, 1)], [T`?`, w(2, 'gives')]]} lastColor={AMB} />
        <EqSplit x={100} y={510} size={72} parts={[[T`360 \div 18 =`, L4], [T`20`, L4 + 6]]} lastColor={OK} />
        <SVG>
          <line x1={V[0] - 420} y1={V[1]} x2={V[0] + 430} y2={V[1]} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          <line x1={V[0]} y1={V[1]} x2={V[0] + 470 * Math.cos(aB)} y2={V[1] + 470 * Math.sin(aB)} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <line x1={V[0] - 420} y1={V[1]} x2={V[0]} y2={V[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {f >= w(2, 'sixty-two') && <path d={arcD(V, 130, Math.PI, aB)} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" opacity={ease(f, w(2, 'sixty-two'), 10)} />}
          {f >= w(2, 'turn') && <path d={arcD(V, 250, 0, aB)} fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={ease(f, w(2, 'turn'), 10)} />}
        </SVG>
        <Label x={V[0] - 60} y={V[1] - 210} start={w(2, 'sixty-two')} size={56} color={GRN} weight={900}>162°</Label>
        <Label x={V[0] + 200} y={V[1] + 24} start={w(2, 'eighteen')} size={56} color={VIO} weight={900} center={false}>18°</Label>
      </Win>
      <Confetti x={1560} y={330} start={end} seed={9} />
      <Badge x={1560} y={330} value="20" start={L4 + 4} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const wedge = (V: Pt, turnDeg: number, start: number, dimOp = 1) => {
    const aB = rad(-turnDeg);
    return (
      <SVG op={dimOp}>
        <WedgeSvg V={V} aB={aB} start={start} />
      </SVG>
    );
  };
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={190} center size={72} parts={[[W('corner', GRN), w(0, 'corner')], [W('+'), w(0, 'plus')], [W('turn', VIO), w(0, 'turn')], [T`= 180`, w(0, 'one')]]} />
        {wedge([560, 700], 40, w(0, 'corner'))}
        {wedge([1360, 700], 14, w(0, 'smaller'))}
        <Chip x={560} y={290} center start={w(0, 'smaller') - 40} color={VIO} soft size={48}>big turn</Chip>
        <Chip x={1360} y={290} center start={w(0, 'smaller')} color={VIO} soft size={48}>smaller turn</Chip>
        <Chip x={1360} y={400} center start={w(0, 'more')} color={GRN} size={56}>more sides →</Chip>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Chip x={110} y={380} start={w(1, 'ratio')} color={AMB} soft size={52}>ratio</Chip>
        <Label x={380} y={385} center={false} start={w(1, 'whole-number')} size={56} color={MET}>→</Label>
        <Chip x={470} y={380} start={w(1, 'whole-number')} color={GRN} soft size={52}>whole-number sides</Chip>
        <Label x={1130} y={385} center={false} start={w(1, 'push')} size={56} color={MET}>→</Label>
        <Chip x={1220} y={380} start={w(1, 'push')} color={VIO} soft size={52}>push small one up</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Hunt for another 3 : 4 pair. Have a great day!" />
    </>
  );
};
const WedgeSvg: React.FC<{ V: Pt; aB: number; start: number }> = ({ V, aB, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const e = ease(f, start, 14);
  return (
    <g opacity={e}>
      <line x1={V[0] - 360} y1={V[1]} x2={V[0] + 360} y2={V[1]} stroke={MET} strokeWidth={8} strokeLinecap="round" />
      <line x1={V[0]} y1={V[1]} x2={V[0] + 380 * Math.cos(aB)} y2={V[1] + 380 * Math.sin(aB)} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <path d={arcD(V, 120, Math.PI, aB)} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
      <path d={arcD(V, 230, 0, aB)} fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-turn': Turns,
  'sol1-limit': Limit,
  'sol1-table': TableScene,
  'sol1-seven': Seven,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): square + hexagon with a 3 : 4 chip, a big "?" polygon. No answer, no choices.
const ThumbPoly: React.FC<{ n: number; cx: number; cy: number; R: number; rot: number; fill: string; stroke: string; sw?: number; dash?: string }> = ({ n, cx, cy, R, rot, fill, stroke, sw = 9, dash }) => (
  <polygon points={range(n).map((k) => vertex({ cx, cy, R, n, rot }, k).join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} />
);
export const Thumb: React.FC = () => {
  const sq: Geo = { cx: 105, cy: 120, R: 95 / Math.SQRT2 * 1.0, n: 4, rot: 45 };
  const hx: Geo = { cx: 545, cy: 120, R: 98, n: 6, rot: 0 };
  const arc = (g: Geo, k: number, r: number) => {
    const { v, aN, aP } = vinfo(g, k);
    return <path d={arcD(v, r, aN, aP)} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" />;
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Biggest', <span key="u" style={{ color: RED }}>Partner?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} viewBox="0 0 660 600">
          <ThumbPoly n={4} cx={sq.cx} cy={sq.cy} R={120} rot={45} fill="#fff" stroke="#9aa3b8" />
          <ThumbPoly n={6} cx={hx.cx} cy={hx.cy} R={98} rot={0} fill="#fff" stroke="#9aa3b8" />
          {arc({ cx: 105, cy: 120, R: 120, n: 4, rot: 45 }, 0, 50)}
          {arc(hx, 1, 44)}
          <path d="M330 220 L330 290 M300 262 L330 292 L360 262" stroke={MET} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <ThumbPoly n={16} cx={330} cy={440} R={150} rot={-90} fill="rgba(123,97,255,0.08)" stroke="#c9bff8" dash="18 14" sw={9} />
          <text x={330} y={495} fontSize={170} fontWeight={900} fill="#c9bff8" textAnchor="middle" fontFamily="inherit">?</text>
        </svg>
        <div style={{ position: 'absolute', left: 330, top: 120, transform: 'translate(-50%,-50%)', background: AMB, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>3 : 4</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
