import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-twelve-gon-isosceles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLUE = '#3b82f6';
const CYAN = '#0ea5b7';
const MAG = '#e14ba0';
const MAGS = ['#e14ba0', '#b83280', '#f06292', '#9d2463', '#d6649f'];
const INK = C.ink;
const MET = '#8d9ab3';
const PC = [GRN, VIO, AMB, BLUE, CYAN, '#f97316', '#64748b']; // pair at 1..7 steps

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] || []).flatMap(([w, fr]) => w.split('-').map((x) => [x, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- geometry ----------
type G = { n: number; cx: number; cy: number; r: number };
const ang = (g: G, k: number) => ((-90 + (360 / g.n) * k) * Math.PI) / 180;
const P = (g: G, k: number, rad?: number): [number, number] => {
  const r = rad ?? g.r;
  return [g.cx + r * Math.cos(ang(g, k)), g.cy + r * Math.sin(ang(g, k))];
};
const md = (g: G, k: number) => ((k % g.n) + g.n) % g.n;
const pul = (f: number, s: number, d = 26) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

type Dot = { fill?: string; r?: number; ring?: string };
/** The circumcircle, the regular polygon, its corner dots (and optional tick marks on every edge). */
const Fig: React.FC<{ g: G; ring?: number; edgeTicks?: number; dot?: (k: number) => Dot }> = ({ g, ring = INF, edgeTicks = INF, dot }) => {
  const f = useCurrentFrame();
  const rp = ring >= INF ? 0 : ease(f, ring, 20);
  const pts = range(g.n).map((k) => P(g, k));
  return (
    <g>
      <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#cfd4e2" strokeWidth={3} />
      {rp > 0 && <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke={GRN} strokeWidth={4 + 4 * rp} opacity={rp} />}
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="rgba(255,255,255,0.7)" stroke="#c3c8d6" strokeWidth={5} strokeLinejoin="round" />
      {range(g.n).map((k) => {
        if (f < edgeTicks + k * 5) return null;
        const [x1, y1] = pts[k];
        const [x2, y2] = pts[(k + 1) % g.n];
        const [a, b, c, d] = tickSeg(x1, y1, x2, y2, 26);
        return <line key={k} x1={a} y1={b} x2={c} y2={d} stroke="#6b7280" strokeWidth={6} strokeLinecap="round" opacity={ease(f, edgeTicks + k * 5, 8)} />;
      })}
      {range(g.n).map((k) => {
        const d = dot ? dot(k) : {};
        return (
          <g key={k}>
            {d.ring && <circle cx={pts[k][0]} cy={pts[k][1]} r={(d.r ?? 9) + 11} fill="none" stroke={d.ring} strokeWidth={5} />}
            <circle cx={pts[k][0]} cy={pts[k][1]} r={d.r ?? 9} fill={d.fill ?? INK} />
          </g>
        );
      })}
    </g>
  );
};

/** A short tick across the middle of the segment (x1,y1)-(x2,y2). */
const tickSeg = (x1: number, y1: number, x2: number, y2: number, len: number): [number, number, number, number] => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * (len / 2);
  const ny = (dx / L) * (len / 2);
  return [mx - nx, my - ny, mx + nx, my + ny];
};

/** A triangle on three corner indices. `ticks` = pairs of positions in `v` whose side gets a tick mark. */
const Tri: React.FC<{ g: G; v: number[]; color: string; start: number; end?: number; op?: number; ticks?: [number, number][]; sw?: number; fillA?: number; snap?: boolean }> = ({
  g, v, color, start, end = INF, op = 1, ticks = [], sw = 7, fillA = 0.14, snap = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = snap ? op : ease(f, start, 10) * (1 - ease(f, end - 6, 6)) * op; // snap: fast steps (a fade would hide them)
  const p = v.map((k) => P(g, k));
  return (
    <g opacity={o}>
      <polygon points={p.map((q) => q.join(',')).join(' ')} fill={color} fillOpacity={fillA} stroke={color} strokeWidth={sw} strokeLinejoin="round" />
      {ticks.map(([a, b], i) => {
        const [x1, y1, x2, y2] = tickSeg(p[a][0], p[a][1], p[b][0], p[b][1], 30);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  );
};

const SText: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({
  x, y, start, end = INF, color = INK, size = 48, anchor = 'middle', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fill={color} opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} style={{ fontSize: size, fontWeight: 900 }}>
      {children}
    </text>
  );
};
/** Text just outside corner k. */
const Tag: React.FC<{ g: G; k: number; start: number; end?: number; color?: string; d?: number; children: React.ReactNode }> = ({ g, k, start, end, color = GRN, d = 56, children }) => {
  const [x, y] = P(g, k, g.r + d);
  return <SText x={x} y={y} start={start} end={end} color={color}>{children}</SText>;
};
/** A numbered circle just outside corner k. */
const NumTag: React.FC<{ g: G; k: number; start: number; color: string; d?: number; children: React.ReactNode }> = ({ g, k, start, color, d = 62, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x, y] = P(g, k, g.r + d);
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1.1, pop(f, start))})`}>
      <circle r={34} fill={color} />
      <text textAnchor="middle" dominantBaseline="central" fill="#fff" style={{ fontSize: 48, fontWeight: 900 }}>{children}</text>
    </g>
  );
};

/** An arc along the circle from corner a clockwise to corner b (drawn progressively). */
const Arc: React.FC<{ g: G; a: number; b: number; rad: number; color: string; start: number; dur?: number; end?: number; w?: number; head?: boolean }> = ({
  g, a, b, rad, color, start, dur = 18, end = INF, w = 9, head = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const span = ((((b - a) % g.n) + g.n) % g.n) * ((2 * Math.PI) / g.n);
  const th0 = ang(g, a);
  const th1 = th0 + span;
  const x0 = g.cx + rad * Math.cos(th0);
  const y0 = g.cy + rad * Math.sin(th0);
  const x1 = g.cx + rad * Math.cos(th1);
  const y1 = g.cy + rad * Math.sin(th1);
  const p = ease(f, start, dur);
  const tx = -Math.sin(th1);
  const ty = Math.cos(th1);
  const nx = Math.cos(th1);
  const ny = Math.sin(th1);
  const hp = [[x1 + tx * 20, y1 + ty * 20], [x1 - tx * 4 + nx * 15, y1 - ty * 4 + ny * 15], [x1 - tx * 4 - nx * 15, y1 - ty * 4 - ny * 15]];
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={`M ${x0} ${y0} A ${rad} ${rad} 0 ${span > Math.PI ? 1 : 0} 1 ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {head && p > 0.95 && <polygon points={hp.map((q) => q.join(',')).join(' ')} fill={color} />}
    </g>
  );
};

/** A curved double arrow between two points (mirror pair). */
const Mirror: React.FC<{ a: [number, number]; b: [number, number]; c: [number, number]; color: string; start: number; end?: number }> = ({ a, b, c, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const head = (p: [number, number], q: [number, number]) => {
    const dx = p[0] - q[0];
    const dy = p[1] - q[1];
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L;
    const uy = dy / L;
    return [[p[0] + ux * 4, p[1] + uy * 4], [p[0] - ux * 22 - uy * 13, p[1] - uy * 22 + ux * 13], [p[0] - ux * 22 + uy * 13, p[1] - uy * 22 - ux * 13]];
  };
  return (
    <g opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))}>
      <path d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
      <polygon points={head(a, c).map((q) => q.join(',')).join(' ')} fill={color} />
      <polygon points={head(b, c).map((q) => q.join(',')).join(' ')} fill={color} />
    </g>
  );
};

// ---------- HTML building blocks ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.22, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7))}}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * dim;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const card: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700, lineHeight: 1.38 };
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m2?: number; m3?: number }> = ({ x, y, w, sz = 48, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card, left: x, top: y, width: w, fontSize: sz, ...fadeUp(f, 0, 8) }}>
      How many {mk(m3, 'isosceles triangles (including equilateral ones)')} have all three vertices among the vertices of a {mk(m2, 'regular 12-sided polygon')}?
    </div>
  );
};
const CHOICES = ['48', '52', '56', '60', '64'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pul(f, pulses[i]);
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const G12: G = { n: 12, cx: 480, cy: 440, r: 230 };
const G15: G = { n: 15, cx: 480, cy: 440, r: 230 };
const EQ12 = [[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7, 11]];
const TICKS3: [number, number][] = [[0, 1], [1, 2], [2, 0]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { n: 12, cx: 960, cy: 420, r: 280 };
  const t2 = wf(scene, 0, 'two matching');
  const ip = ease(f, t2, 12);
  const t0 = wf(scene, 0, 'three');
  return (
    <>
      <Svg>
        <Fig g={g} dot={(k) => { const j = [0, 4, 9].indexOf(k); if (j < 0 || f < t0 + j * 8) return {}; return { fill: VIO, r: 14 + 6 * pul(f, t0 + j * 8) }; }} />
        <g opacity={ip} transform="translate(585 728)">
          <polygon points="60,6 8,84 112,84" fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
          <line x1="22" y1="36" x2="40" y2="48" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
          <line x1="80" y1="48" x2="98" y2="36" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
        </g>
      </Svg>
      <Chip x={730} y={734} start={t2} color={VIO} soft size={56}>2 matching sides?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { n: 12, cx: 960 - 480 * k, cy: 420 + 10 * k, r: 280 - 50 * k };
  const pulses = ['forty eight', 'fifty two', 'fifty six', 'sixty', 'sixty four'].map((p) => wf(scene, 3, p));
  return (
    <>
      <Svg><Fig g={g} /></Svg>
      <QCard x={880} y={150} w={1000} m2={wf(scene, 1, 'regular')} m3={wf(scene, 2, 'isosceles')} />
      <ChoiceRow x={880} y={610} size={52} start={0} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g: G = { n: 12, cx: 480, cy: 450, r: 250 };
  return (
    <>
      <Svg><Fig g={g} ring={wf(scene, 0, 'one circle')} edgeTicks={wf(scene, 0, 'same length')} /></Svg>
      <Label x={900} y={170} start={0} size={52} color={C.muted}>What we know</Label>
      <Label x={900} y={250} w={960} start={wf(scene, 0, 'regular')} size={52}><span style={{ color: GRN }}>Regular:</span> all sides equal, all corners on one circle</Label>
      <Label x={900} y={460} w={960} start={wf(scene, 1, 'isosceles')} size={52}><span style={{ color: VIO }}>Isosceles:</span> at least 2 equal sides</Label>
      <Label x={900} y={600} w={960} start={wf(scene, 1, 'equilateral')} size={52}><span style={{ color: MAG }}>Equilateral</span> (all 3 equal) counts too</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={{ n: 12, cx: 320, cy: 440, r: 230 }} /></Svg>
    <QCard x={620} y={108} w={1260} />
    <ChoiceRow x={620} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1660} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: count from the top corner ----------
const Apex: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const L = (i: number) => at(scene, i);
  const rot = wf(scene, 7, 'twelve corners');
  const rotEnd = wf(scene, 7, 'sixty');
  const top = f < rot ? 0 : Math.min(11, Math.floor(((f - rot) / (rotEnd - rot)) * 12));
  const t2 = wf(scene, 1, 'the top');
  const axis = wf(scene, 2, 'through the center');
  const stepT = [wf(scene, 6, 'one step'), wf(scene, 6, 'two steps'), wf(scene, 6, 'three'), wf(scene, 6, 'four'), wf(scene, 6, 'five steps')];
  const pulseT = [0, 16, 32, 48, 64].map((d) => wf(scene, 4, 'same distance') + d);
  const fanOp = (j: number) => (f >= L(7) ? 0.65 : f >= stepT[j] && (j === 4 || f < stepT[j + 1]) ? 1 : 0.35);
  const m = (k: number) => md(g, k);
  const alone = wf(scene, 2, 'alone');
  return (
    <>
      <Svg>
        <Fig
          g={g}
          dot={(k) => {
            if (f < t2) return {};
            if (k === top) return { fill: GRN, r: 14 };
            if (f >= rot && k < top) return { fill: '#9fe6c9', r: 10 };
            const s = Math.min(k, 12 - k);
            if (k === 6 && f >= alone && f < L(6)) return { fill: VIO, r: 11, ring: MET };
            if (f >= L(4) && f < L(6)) { const p = s < 6 ? pul(f, pulseT[s - 1]) : 0; if (p > 0.02) return { fill: PC[s - 1], r: 9 + 7 * p }; }
            if (s < 6 && f >= stepT[s - 1] && f < rot && top === 0) return { fill: PC[s - 1], r: 11 };
            return { fill: VIO, r: 9 };
          }}
        />
        {f >= axis && f < L(6) && (
          <g opacity={ease(f, axis, 10) * (1 - ease(f, L(6) - 8, 8))}>
            <line x1={g.cx} y1={P(g, 0)[1]} x2={g.cx} y2={P(g, 6)[1]} stroke={GRN} strokeWidth={4} strokeDasharray="14 12" />
          </g>
        )}
        <Mirror a={P(g, 1)} b={P(g, 11)} c={[g.cx, g.cy - 110]} color={MET} start={wf(scene, 3, 'pair up')} end={L(4)} />
        <Mirror a={P(g, 2)} b={P(g, 10)} c={[g.cx, g.cy + 20]} color={MET} start={wf(scene, 3, 'mirror images')} end={L(4)} />
        <Tri g={g} v={[0, 1, 11]} color={GRN} start={wf(scene, 4, 'pair makes')} end={L(6)} ticks={[[0, 1], [0, 2]]} />
        {[1, 2, 3, 4, 5].map((s, j) => (
          <Tri key={s} g={g} v={[top, m(top + s), m(top - s)]} color={PC[j]} start={stepT[j]} op={fanOp(j)} sw={f >= L(7) ? 5 : 7} fillA={0.09} />
        ))}
        <Tag g={g} k={top} start={t2} d={52}>top</Tag>
        {/* panel icon: the generic isosceles triangle */}
        <g opacity={ease(f, wf(scene, 0, 'isosceles'), 12) * (1 - ease(f, L(1) - 8, 8))}>
          <polygon points="1100,185 990,345 1210,345" fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
          <line x1="1030" y1="255" x2="1052" y2="272" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
          <line x1="1148" y1="272" x2="1170" y2="255" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Svg>
      <Label x={1130} y={150} start={wf(scene, 0, 'top corner')} end={L(1)} color={GRN} size={52} weight={900}>top</Label>
      <Label x={1240} y={240} start={wf(scene, 0, 'two equal')} end={L(1)} size={52}>2 equal sides</Label>
      <Label x={g.cx} y={710} center start={alone} end={L(6)} size={48} color={C.muted} weight={900}>no partner</Label>
      <Chip x={900} y={190} start={wf(scene, 1, 'eleven')} color={VIO} soft size={52}>11 others</Chip>
      <Chip x={1300} y={190} start={wf(scene, 3, 'ten')} color={GRN} soft size={52}>10 pair up</Chip>
      <Eq x={900} y={330} start={wf(scene, 4, 'same distance')} tex={T`\text{same distance}\iff\text{mirror pair}`} size={56} />
      {['1 step', '2 steps', '3 steps', '4 steps', '5 steps'].map((t, j) => (
        <Chip key={t} x={900 + (j % 3) * 300} y={440 + Math.floor(j / 3) * 95} start={stepT[j]} color={PC[j]} size={52}>{t}</Chip>
      ))}
      <EqSplit x={900} y={645} size={60} parts={[[T`5\ \text{pairs}`, wf(scene, 6, 'five pairs')], [T`{\to}\ 5\ \text{triangles}`, wf(scene, 7, 'triangles')]]} />
      <Label x={g.cx} y={710} center start={rot} size={72} color={GRN} weight={900}>×{top + 1}</Label>
      <EqSplit x={900} y={742} size={72} parts={[[T`12 \times 5 =`, wf(scene, 7, 'twelve times')], [T`60`, rotEnd]]} />
    </>
  );
};

// ---------- solution 1: repeats ----------
const Repeats: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const L = (i: number) => at(scene, i);
  const hopT = wf(scene, 2, 'four steps');
  const s1 = wf(scene, 3, 'one corner');
  const s2 = wf(scene, 3, 'new one');
  const s3 = s2 + 16;
  const land = wf(scene, 3, 'lands');
  const starts = [L(1) + 4, s1, s2, s3, land];
  const count = wf(scene, 3, 'four in all');
  const tops = wf(scene, 4, 'three times');
  const flash = pul(f, land);
  const end = lineEnd(scene, 7);
  return (
    <>
      <Svg>
        <Fig g={g} dot={(k) => (k === 0 && f < L(1) ? { fill: GRN, r: 14 } : {})} />
        <Tri g={g} v={[0, 2, 10]} color={VIO} start={wf(scene, 0, 'triangle with')} end={L(1)} ticks={[[0, 1], [0, 2]]} />
        <Tag g={g} k={0} start={wf(scene, 0, 'one top')} end={L(1)}>top</Tag>
        {starts.map((s, j) => (
          <g key={j}>
            <Tri g={g} v={EQ12[j % 4]} color={MAG} start={s} end={j < 4 ? starts[j + 1] : INF} ticks={TICKS3} snap={j > 0} />
            {j < 4 && <Tri g={g} v={EQ12[j]} color={MAGS[j]} start={starts[j + 1]} op={0.22} sw={4} fillA={0.05} />}
          </g>
        ))}
        {flash > 0 && <polygon points={[0, 4, 8].map((k) => P(g, k).join(',')).join(' ')} fill="none" stroke={MAG} strokeWidth={8 + 18 * flash} opacity={0.5 * flash} strokeLinejoin="round" />}
        {[0, 4, 8].map((a, j) => (
          <g key={a}>
            <Arc g={g} a={a} b={a + 4} rad={g.r + 24} color={MAG} start={hopT + j * 14} dur={14} end={L(3)} head />
            <SText x={P(g, a + 2, g.r + 80)[0]} y={P(g, a + 2, g.r + 80)[1]} start={hopT + 8 + j * 14} end={L(3)} color={MAG}>+4</SText>
          </g>
        ))}
        {[0, 4, 8].map((k, j) => (
          <Tag key={k} g={g} k={k} start={tops + j * 7} color={MAG}>top</Tag>
        ))}
      </Svg>
      <EqSplit x={900} y={185} end={L(1)} size={56} parts={[[T`\text{exactly 2 equal sides}`, wf(scene, 0, 'exactly')], [T`{\to}\ 1\ \text{top}`, wf(scene, 0, 'one top')]]} />
      <EqSplit x={900} y={275} end={L(1)} size={56} parts={[[T`\to \text{counted once}`, wf(scene, 0, 'counted once')]]} />
      <Label x={900} y={185} start={wf(scene, 1, 'any of')} end={L(2)} size={52}><span style={{ color: MAG }}>Equilateral:</span> any corner can be top</Label>
      <EqSplit x={900} y={185} end={L(4)} size={60} parts={[[T`4 + 4 + 4 = 12`, hopT]]} />
      <Chip x={900} y={285} start={count} end={L(4)} color={MAG} soft size={52}>4 equilateral triangles</Chip>
      <EqSplit x={900} y={185} size={64} parts={[[W('4 equilateral triangles'), L(4)]]} />
      <Chip x={900} y={285} start={wf(scene, 4, 'should count once')} color={VIO} soft size={52}>should be 1</Chip>
      <Chip x={1290} y={285} start={wf(scene, 4, 'two extra')} color={AMB} soft size={52}>2 extra</Chip>
      <EqSplit x={900} y={400} size={64} parts={[[T`4 \times{}`, wf(scene, 5, 'four')], [T`2 =`, wf(scene, 5, 'two')], [T`8`, wf(scene, 5, 'eight')], [W('extra'), wf(scene, 5, 'extra counts')]]} />
      <EqSplit x={900} y={520} size={72} parts={[[T`60`, 0], [T`{}- 8 =`, wf(scene, 6, 'minus')], [T`52`, L(7)]]} lastColor={OK} />
      <Label x={1010} y={534} start={0} end={L(6)} size={52} color={C.muted}>counted so far</Label>
      <ChoiceRow x={900} y={730} size={52} greenAt={L(7)} />
      <Confetti x={1560} y={540} start={L(7)} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by shape ----------
const SHAPES: { color: string; v: number[]; label: string }[] = [
  { color: GRN, v: [0, 1, 2], label: '1, 1, 10' },
  { color: VIO, v: [0, 2, 4], label: '2, 2, 8' },
  { color: BLUE, v: [0, 3, 6], label: '3, 3, 6' },
  { color: MAG, v: [0, 4, 8], label: '4, 4, 4' },
  { color: AMB, v: [0, 5, 10], label: '5, 5, 2' },
];
const cardPos = (i: number): [number, number] => [900 + (i % 3) * 332, 150 + Math.floor(i / 3) * 345];
const ShapeCard: React.FC<{ i: number; start: number; counter: [string, number] }> = ({ i, start, counter }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const c = SHAPES[i];
  const [x, y] = cardPos(i);
  const g: G = { n: 12, cx: x + 158, cy: y + 92, r: 72 };
  const pts = range(12).map((k) => P(g, k));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 316, height: 325, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${c.color}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Svg>
        <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#e1e4ee" strokeWidth={3} />
        <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#c3c8d6" strokeWidth={4} />
        <polygon points={c.v.map((k) => P(g, k).join(',')).join(' ')} fill={c.color} fillOpacity={0.18} stroke={c.color} strokeWidth={6} strokeLinejoin="round" />
        {pts.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={4} fill={INK} />)}
      </Svg>
      <div style={{ position: 'absolute', left: x, width: 316, textAlign: 'center', top: y + 175, fontSize: 56, fontWeight: 900, color: c.color, whiteSpace: 'nowrap' }}>{c.label}</div>
      {f >= counter[1] && (
        <div style={{ position: 'absolute', left: x, width: 316, textAlign: 'center', top: y + 245, fontSize: 56, fontWeight: 900, color: INK, transform: `scale(${Math.min(1.1, pop(f, counter[1]))})` }}>{counter[0]}</div>
      )}
    </div>
  );
};

/** One triangle moving one corner at a time around the polygon; earlier spots stay as faint ghosts. */
const Spin: React.FC<{ g: G; base: number[]; starts: number[]; color: string; end?: number }> = ({ g, base, starts, color, end = INF }) => (
  <>
    {starts.map((s, j) => {
      const v = base.map((k) => md(g, k + j));
      const nxt = j + 1 < starts.length ? starts[j + 1] : end;
      return (
        <g key={j}>
          <Tri g={g} v={v} color={color} start={s} end={nxt} snap />
          {nxt < end && <Tri g={g} v={v} color={color} start={nxt} end={end} op={0.14} sw={4} fillA={0.03} />}
        </g>
      );
    })}
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const L = (i: number) => at(scene, i);
  const w0 = wf(scene, 0, 'three corners');
  const bands: [number, number, string, number, number][] = [[0, 1, GRN, w0, 16], [1, 2, GRN, w0 + 16, 16], [2, 12, VIO, w0 + 32, 50]];
  const a1 = wf(scene, 5, 'spin');
  const b1 = wf(scene, 5, 'spots');
  const spin1 = range(12).map((j) => a1 + Math.round((j * (b1 - a1)) / 11));
  const e0 = wf(scene, 6, 'equilateral');
  const e1 = wf(scene, 6, 'only');
  const spin3 = [e0, e0 + 18, e0 + 36, e1];
  const cardStart = ['one one ten', 'two two eight', 'three three six', 'four four four', 'five five two'].map((p) => wf(scene, 3, p));
  const unev = wf(scene, 6, 'uneven');
  const counters: [string, number][] = [['×12', b1 + 6], ['×12', unev], ['×12', unev + 6], ['×4', wf(scene, 6, 'only four')], ['×12', unev + 12]];
  const end = lineEnd(scene, 7);
  const cur1 = spin1.filter((s) => f >= s).length;
  const cur3 = spin3.filter((s) => f >= s).length;
  const ghost = wf(scene, 4, 'two gaps');
  const [gx, gy] = cardPos(5);
  return (
    <>
      <Win from={0} to={L(7)}>
        <Svg>
          <Fig g={g} />
          <Tri g={g} v={[0, 1, 2]} color={GRN} start={0} end={a1} ticks={f >= wf(scene, 1, 'two sides') ? [[0, 1], [1, 2]] : []} />
          {bands.map(([a, b, col, s, d], i) => (
            <Arc key={i} g={g} a={a} b={b} rad={g.r + 26} color={col} start={s} dur={d} end={L(3)} />
          ))}
          <Spin g={g} base={[0, 1, 2]} starts={spin1} color={GRN} end={e0} />
          <Spin g={g} base={[0, 4, 8]} starts={spin3} color={MAG} />
        </Svg>
        <Label x={g.cx} y={705} center start={spin1[0]} end={e0} size={72} color={GRN} weight={900}>×{Math.max(1, cur1)}</Label>
        <Label x={g.cx} y={705} center start={spin3[0]} size={72} color={MAG} weight={900}>×{Math.max(1, cur3)}</Label>
        <Label x={g.cx} y={785} center start={wf(scene, 6, 'four spots')} size={48} color={C.muted}>then it repeats</Label>
      </Win>
      <Chip x={900} y={190} start={wf(scene, 0, 'gaps')} end={L(1)} color={VIO} soft size={56}>3 gaps · 12 edges</Chip>
      <EqSplit x={900} y={190} end={L(3)} size={60} parts={[[T`\text{gaps add to}`, wf(scene, 1, 'add')], [T`12`, wf(scene, 1, 'twelve')]]} />
      <EqSplit x={900} y={300} end={L(3)} size={56} parts={[[T`2\ \text{equal sides}\iff 2\ \text{equal gaps}`, wf(scene, 1, 'two sides')]]} />
      <Label x={900} y={384} start={wf(scene, 1, 'gaps are equal')} end={L(3)} size={48} color={C.muted} weight={700}>same gap, same side length</Label>
      <EqSplit x={900} y={480} end={L(3)} size={56} parts={[[T`\textcolor{#0cc281}{\text{equal}} + \textcolor{#0cc281}{\text{equal}} + \textcolor{#7b61ff}{\text{third}} = 12`, wf(scene, 2, 'two equal')]]} />
      {SHAPES.map((_, i) => <ShapeCard key={i} i={i} start={cardStart[i]} counter={counters[i]} />)}
      <Win from={ghost}>
        <div style={{ position: 'absolute', left: gx, top: gy, width: 316, height: 325, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${MET}`, background: 'rgba(255,255,255,0.6)' }} />
        <Label x={gx + 158} y={gy + 110} center start={ghost} size={60} color={MET} weight={900}>6, 6, ?</Label>
        <Label x={gx + 158} y={gy + 210} center start={wf(scene, 4, 'nothing')} size={48} color={C.muted}>nothing left</Label>
        <Strike x={gx + 50} y={gy + 148} w={216} start={wf(scene, 4, 'stops')} />
      </Win>
      <EqSplit x={120} y={230} size={72} parts={[[T`4 \times 12 =`, wf(scene, 7, 'four shapes')], [T`48`, wf(scene, 7, 'forty eight')]]} />
      <EqSplit x={120} y={370} size={72} parts={[[T`48 + 4 =`, wf(scene, 7, 'plus')], [T`52`, wf(scene, 7, 'fifty two')]]} lastColor={OK} />
      <Win from={at(scene, 8, 0.15)}>
        <div style={{ ...card, left: 100, top: 530, width: 740, fontSize: 54, border: `5px solid ${GRN}`, color: C.ink }}>
          <span style={{ color: GRN, fontWeight: 900 }}>Use it for:</span> a list you can check shape by shape
        </div>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; v0: number; v1: number; head: string; strike: number; children: React.ReactNode }> = ({ x, y, start, v0, v1, head, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = f >= v0 && f < v1 ? 1 : 0.45;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * dim }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Chip x={x + 28} y={y + 12} start={start} color={RED} soft size={52}>{head}</Chip>
      <Strike x={x + 22} y={y + 48} w={200} start={strike} />
      {children}
    </div>
  );
};
const MiniTri: React.FC<{ x: number; y: number; r: number; start: number; end?: number; color?: string }> = ({ x, y, r, start, end = INF, color = MAG }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = [0, 1, 2].map((i) => [x + r * Math.cos((-Math.PI / 2) + (i * 2 * Math.PI) / 3), y + r * Math.sin((-Math.PI / 2) + (i * 2 * Math.PI) / 3)]);
  return (
    <Svg>
      <g opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
        <polygon points={p.map((q) => q.join(',')).join(' ')} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={6} strokeLinejoin="round" />
      </g>
    </Svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const X = [60, 980];
  const Y = [150, 500];
  return (
    <>
      {/* D 60 */}
      <TCard x={X[0]} y={Y[0]} start={0} v0={0} v1={L(1)} head="D  60" strike={wf(scene, 0, 'no fixing') + 20}>
        <EqSplit x={X[0] + 30} y={Y[0] + 110} size={60} parts={[[T`12 \times 5 = 60`, wf(scene, 0, 'sixty')]]} />
        <Label x={X[0] + 500} y={Y[0] + 122} start={wf(scene, 0, 'no fixing')} color={RED} size={52}>no fixing</Label>
        <MiniTri x={X[0] + 100} y={Y[0] + 255} r={62} start={wf(scene, 0, 'equilateral')} />
        <Label x={X[0] + 200} y={Y[0] + 228} start={wf(scene, 0, 'three times')} color={MAG} size={64} weight={900}>×3</Label>
      </TCard>
      {/* C 56 */}
      <TCard x={X[1]} y={Y[0]} start={L(1)} v0={L(1)} v1={L(2)} head="C  56" strike={wf(scene, 1, 'but each') + 10}>
        <EqSplit x={X[1] + 30} y={Y[0] + 110} size={60} parts={[[T`60 - 4 =`, wf(scene, 1, 'takes away')], [T`56`, wf(scene, 1, 'only once')]]} />
        <Label x={X[1] + 30} y={Y[0] + 225} w={820} start={wf(scene, 1, 'two extra')} color={C.ink} size={50}>each: <span style={{ color: GRN }}>2 extra copies, not 1</span></Label>
      </TCard>
      {/* A 48 */}
      <TCard x={X[0]} y={Y[1]} start={L(2)} v0={L(2)} v1={L(4)} head="A  48" strike={wf(scene, 3, 'count') + 10}>
        <EqSplit x={X[0] + 30} y={Y[1] + 110} size={60} parts={[[T`60 - 12 =`, wf(scene, 2, 'minus')], [T`48`, wf(scene, 2, 'twelve') + 8]]} />
        <Label x={X[0] + 530} y={Y[1] + 122} start={wf(scene, 2, 'all three')} size={48} color={C.muted}>3 counts × 4</Label>
        {[0, 1, 2, 3].map((j) => (
          <MiniTri key={j} x={X[0] + 80 + j * 100} y={Y[1] + 225} r={40} start={wf(scene, 2, 'equilateral') + j * 4} end={wf(scene, 3, 'completely') + 14} color={MAGS[j]} />
        ))}
        <Label x={X[0] + 30} y={Y[1] + 255} start={wf(scene, 3, 'equilateral')} size={52} color={OK} weight={900}>Equilateral counts!</Label>
      </TCard>
      {/* E 64 */}
      <TCard x={X[1]} y={Y[1]} start={L(4)} v0={L(4)} v1={INF} head="E  64" strike={wf(scene, 5, 'four times') + 12}>
        <EqSplit x={X[1] + 30} y={Y[1] + 105} size={60} parts={[[T`60 + 4 =`, wf(scene, 4, 'adds')], [T`64`, wf(scene, 4, 'sixty', 0, 0, 1)]]} />
        <Label x={X[1] + 30} y={Y[1] + 190} start={wf(scene, 5, 'inside')} size={50}>already in: <span style={{ color: MAG }}>×3 each</span></Label>
        <Label x={X[1] + 30} y={Y[1] + 254} start={wf(scene, 5, 'four times')} color={RED} size={56} weight={900}>now ×4 each</Label>
        {[0, 1, 2, 3].map((j) => (
          <MiniTri key={j} x={X[1] + 520 + j * 90} y={Y[1] + 278} r={36} start={wf(scene, 5, 'inside')} color={MAGS[j]} />
        ))}
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { n: 15, cx: 480, cy: 470, r: 270 };
  return (
    <>
      <Svg><Fig g={g} dot={(k) => { const p = pul(f, 6 + k * 10); return p > 0.02 ? { fill: VIO, r: 9 + 7 * p } : {}; }} /></Svg>
      <Chip x={900} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ ...card, left: 900, top: 260, width: 980, fontSize: 56, ...fadeUp(f, 10, 10) }}>
        How many {mk(wf(scene, 1, 'isosceles'), 'isosceles')} triangles have {mk(wf(scene, 1, 'all three'), 'all 3 corners')} among the corners of a {mk(wf(scene, 0, 'regular'), 'regular 15-sided polygon')}?<br />(Equilateral ones count.)
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={{ n: 15, cx: 440, cy: 450, r: 250 }} /></Svg>
    <div style={{ ...card, left: 790, top: 130, width: 1090, fontSize: 48 }}>How many isosceles triangles have all 3 corners among the corners of a regular 15-sided polygon? (Equilateral ones count.)</div>
    <Countdown scene={scene} seconds={5} x={1335} y={650} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G15;
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t0 = w(0, 'top');
  const ax = w(0, 'none sits');
  const pairT = range(7).map((j) => w(1, 'pair up') + j * 6);
  const hopT = w(2, 'jumps');
  const s0 = w(2, 'five spots');
  const s1 = w(2, 'counted');
  const slide = range(5).map((j) => s0 + Math.round((j * (s1 - s0)) / 4));
  const spots = slide.filter((s) => f >= s).length;
  const end = lineEnd(scene, 4);
  const [mx, my] = P(g, 7.5, g.r * Math.cos(Math.PI / 15));
  return (
    <>
      <Svg>
        <Fig
          g={g}
          dot={(k) => {
            if (f < t0 || f >= L(2)) return {};
            if (k === 0) return { fill: GRN, r: 14 };
            return { fill: VIO, r: 9 };
          }}
        />
        {f >= ax && f < L(2) && (
          <g opacity={ease(f, ax, 10) * (1 - ease(f, L(2) - 8, 8))}>
            <line x1={g.cx} y1={P(g, 0)[1]} x2={mx} y2={my} stroke={GRN} strokeWidth={4} strokeDasharray="14 12" />
            <circle cx={mx} cy={my} r={14} fill="none" stroke={AMB} strokeWidth={5} />
          </g>
        )}
        {range(7).map((j) => (
          <g key={j} opacity={f >= pairT[j] && f < L(2) ? ease(f, pairT[j], 8) : 0}>
            <line x1={P(g, j + 1)[0]} y1={P(g, j + 1)[1]} x2={P(g, 14 - j)[0]} y2={P(g, 14 - j)[1]} stroke={PC[j]} strokeWidth={7} strokeLinecap="round" />
          </g>
        ))}
        <Tag g={g} k={0} start={t0} end={L(2)} d={52}>top</Tag>
        <Tri g={g} v={[0, 5, 10]} color={MAG} start={L(2) + 4} end={slide[0]} ticks={TICKS3} />
        <Spin g={g} base={[0, 5, 10]} starts={slide} color={MAG} />
        {[0, 5, 10].map((a, j) => (
          <g key={a}>
            <Arc g={g} a={a} b={a + 5} rad={g.r + 24} color={MAG} start={hopT + j * 12} dur={12} end={slide[0]} head />
            <SText x={P(g, a + 2.5, g.r + 76)[0]} y={P(g, a + 2.5, g.r + 76)[1]} start={hopT + 8 + j * 12} end={slide[0]} color={MAG}>+5</SText>
          </g>
        ))}
      </Svg>
      <Label x={g.cx} y={705} center start={ax} end={L(2)} size={48} color={C.muted} weight={900}>no corner here</Label>
      <Label x={g.cx} y={720} center start={slide[0]} size={72} color={MAG} weight={900}>×{Math.max(1, spots)}</Label>
      <Chip x={900} y={185} start={w(0, 'fourteen')} color={GRN} size={52}>14 left</Chip>
      <EqSplit x={900} y={290} size={60} parts={[[T`14`, w(1, 'fourteen')], [T`{\to}\ 7\ \text{pairs}`, w(1, 'seven')]]} />
      <EqSplit x={900} y={390} size={64} parts={[[T`15 \times 7 =`, w(1, 'fifteen')], [T`105`, w(1, 'hundred')]]} />
      <EqSplit x={900} y={495} size={64} parts={[[W('5 equilateral,'), s0], [W('each counted 3 times'), w(2, 'each counted')]]} />
      <EqSplit x={900} y={590} size={64} parts={[[T`5 \times 2 =`, w(3, 'two extra')], [T`10`, w(3, 'ten')], [W('extra'), w(3, 'in all')]]} />
      <EqSplit x={900} y={700} size={72} parts={[[T`105 -{}`, w(3, 'hundred')], [T`10 =`, w(3, 'ten', 0, 0, 1)], [T`95`, L(4)]]} lastColor={OK} />
      <Badge x={1660} y={715} value="95" start={L(4)} />
      <Confetti x={1660} y={715} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { n: 12, cx: 480, cy: 450, r: 230 };
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const clock = wf(scene, 2, 'twelve numbers');
  const spin = wf(scene, 2, 'spin');
  return (
    <>
      <Svg>
        <Fig g={g} dot={(k) => (k === 0 && f < L2 ? { fill: GRN, r: 14 } : f >= L2 && f < L3 && [0, 4, 8].includes(k) ? { fill: MAG, r: 13 } : {})} />
        {[1, 2, 3, 4, 5].map((s, j) => (
          <Tri key={s} g={g} v={[0, md(g, s), md(g, -s)]} color={PC[j]} start={wf(scene, 0, 'count') + j * 6} end={L2} op={0.75} sw={6} fillA={0.09} />
        ))}
        <Tag g={g} k={0} start={wf(scene, 0, 'top')} end={L2}>top</Tag>
        <Tri g={g} v={[0, 4, 8]} color={MAG} start={L2 + 4} end={L3} ticks={TICKS3} />
        {[0, 4, 8].map((k, j) => (
          <Tag key={k} g={g} k={k} start={wf(scene, 1, 'three') + j * 4} end={L3} color={MAG}>top</Tag>
        ))}
        {range(12).map((k) => (
          <Tag key={k} g={g} k={k} start={clock + k * 3} color={INK} d={50}>{k || 12}</Tag>
        ))}
        <Spin g={g} base={[0, 3, 7]} starts={[0, 1, 2, 3].map((j) => spin + j * 12)} color={VIO} />
      </Svg>
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 880, top: 250, width: 1000, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, padding: '20px 40px', fontSize: 64, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, wf(scene, 0, 'count'), 12) }}>
          Count each isosceles triangle from its <span style={{ color: GRN }}>top corner</span>.
        </div>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <div style={{ position: 'absolute', left: 880, top: 230, width: 1000, boxSizing: 'border-box', background: '#fff', border: `6px solid ${MAG}`, borderRadius: 30, padding: '20px 40px', fontSize: 60, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, wf(scene, 1, 'fix'), 12) }}>
          <span style={{ color: MAG }}>Fix</span> shapes with more than one top. An equilateral triangle has three!
        </div>
      </Win>
      <SignOff start={wf(scene, 2, 'see you')} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-apex': Apex,
  'sol1-repeats': Repeats,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the 12-gon with ONE isosceles triangle. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { n: 12, cx: 330, cy: 300, r: 250 };
  const pts = range(12).map((k) => P(g, k));
  const tv = [0, 2, 10].map((k) => P(g, k));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which Sides', <span key="u" style={{ color: VIO }}>Match?</span>]}>
      <svg width={660} height={620} viewBox="0 -10 660 620">
        <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#cfd4e2" strokeWidth={5} />
        <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="#fff" stroke="#c3c8d6" strokeWidth={8} strokeLinejoin="round" />
        <polygon points={tv.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.16} stroke={VIO} strokeWidth={14} strokeLinejoin="round" />
        {pts.map((p, k) => (
          <circle key={k} cx={p[0]} cy={p[1]} r={16} fill={INK} style={{ filter: 'drop-shadow(0 0 8px rgba(123,97,255,0.9))' }} />
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
