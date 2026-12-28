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

export const SLUG = '2026-12-28-fifteen-corners-pick-three';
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
const MAGS = ['#e14ba0', '#b83280', '#f06292'];
const INK = C.ink;
const MET = '#8d9ab3';
const PC = [GRN, VIO, AMB, BLUE, CYAN, '#65a30d', '#f97316', '#0f766e']; // pair at 1..8 steps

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
const Tri: React.FC<{ g: G; v: number[]; color: string; start: number; end?: number; op?: number; ticks?: [number, number][]; sw?: number; fillA?: number }> = ({
  g, v, color, start, end = INF, op = 1, ticks = [], sw = 7, fillA = 0.14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 6, 6)) * op;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 92 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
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
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m2, 'Three of the 15 corners')} of a {mk(m1, 'regular 15-sided polygon')} are chosen. For how many of the choices is the triangle with these corners {mk(m3, 'isosceles')}? ({mk(m4, 'Equilateral triangles count as isosceles.')})
    </div>
  );
};
const CHOICES = ['90', '95', '100', '105', '210'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pul(f, pulses[i]);
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const G15: G = { n: 15, cx: 480, cy: 450, r: 240 };
const G18: G = { n: 18, cx: 480, cy: 440, r: 230 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { n: 15, cx: 960, cy: 400, r: 270 };
  const t2 = wf(scene, 0, 'two sides');
  const ip = ease(f, t2, 12);
  return (
    <>
      <Svg>
        <Fig g={g} dot={(k) => { const p = pul(f, 6 + k * 9); return p > 0.02 ? { fill: VIO, r: 9 + 9 * p } : {}; }} />
        <g opacity={ip} transform="translate(655 713)">
          <polygon points="60,6 8,84 112,84" fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
          <line x1="22" y1="36" x2="40" y2="48" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
          <line x1="80" y1="48" x2="98" y2="36" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
        </g>
      </Svg>
      <Chip x={800} y={715} start={t2} color={VIO} soft size={56}>2 sides match?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { n: 15, cx: 960 - 480 * k, cy: 440 - 10 * k, r: 280 - 50 * k };
  const pulses = [wf(scene, 4, 'ninety'), wf(scene, 4, 'ninety five'), wf(scene, 4, 'one hundred'), wf(scene, 4, 'one hundred five'), wf(scene, 4, 'two hundred ten')];
  return (
    <>
      <Svg><Fig g={g} /></Svg>
      <QCard x={860} y={140} w={1020} m1={wf(scene, 1, 'regular')} m2={wf(scene, 2, 'three corners')} m3={wf(scene, 2, 'isosceles')} m4={wf(scene, 3, 'equilateral')} />
      <ChoiceRow x={860} y={690} size={48} start={0} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g: G = { n: 15, cx: 480, cy: 450, r: 250 };
  return (
    <>
      <Svg><Fig g={g} ring={wf(scene, 0, 'one circle')} edgeTicks={wf(scene, 0, 'same length')} /></Svg>
      <Label x={900} y={150} start={0} size={56} weight={900}>How many isosceles triangles?</Label>
      <Label x={900} y={250} w={960} start={wf(scene, 0, 'regular')} size={52}><span style={{ color: GRN }}>Regular:</span> all sides equal, all corners on one circle</Label>
      <Label x={900} y={430} w={960} start={wf(scene, 1, 'isosceles')} size={52}><span style={{ color: VIO }}>Isosceles:</span> at least 2 equal sides</Label>
      <Label x={900} y={550} w={960} start={wf(scene, 1, 'equilateral')} size={52}><span style={{ color: MAG }}>Equilateral</span> (all 3 equal) counts too</Label>
      <ChoiceRow x={900} y={720} size={48} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={160} />
    <Svg><Fig g={{ n: 15, cx: 230, cy: 660, r: 155 }} /></Svg>
    <ChoiceRow x={440} y={615} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: count from the top corner ----------
const Apex: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G15;
  const L = (i: number) => at(scene, i);
  const rot = wf(scene, 7, 'fifteen corners');
  const walkEnd = wf(scene, 7, 'one hundred');
  const per = Math.max(3, Math.floor((walkEnd - rot) / 15));
  const top = f < rot ? 0 : Math.min(14, Math.floor((f - rot) / per));
  const t2 = wf(scene, 1, 'the top');
  const a5 = wf(scene, 5, 'all the way');
  const b5 = wf(scene, 5, 'seven steps');
  const stepT = [wf(scene, 5, 'one step'), wf(scene, 5, 'two steps'), wf(scene, 5, 'three steps'), a5, a5 + Math.round((b5 - a5) / 3), a5 + Math.round((2 * (b5 - a5)) / 3), b5];
  const curStep = Math.max(1, stepT.filter((s) => f >= s).length);
  const pulseT = range(7).map((j) => wf(scene, 4, 'same distance') + j * 14);
  const fanOp = (j: number) => (f >= L(6) ? 0.4 : f >= stepT[j] && (j === 6 || f < stepT[j + 1]) ? 1 : 0.22);
  const m = (k: number) => md(g, k);
  const chipX = [890, 1110, 1350, 1640];
  return (
    <>
      <Svg>
        <Fig
          g={g}
          dot={(k) => {
            if (f < t2) return {};
            if (k === top) return { fill: GRN, r: 14 };
            if (f >= rot && k < top) return { fill: '#9fe6c9', r: 10 };
            const s = Math.min(k, 15 - k);
            if (f >= L(4) && f < stepT[0] && s >= 1) { const p = pul(f, pulseT[s - 1]); if (p > 0.02) return { fill: PC[s - 1], r: 9 + 9 * p }; }
            if (f >= stepT[s - 1] && f < rot && top === 0) return { fill: PC[s - 1], r: 11 };
            return { fill: VIO, r: 9 };
          }}
        />
        {/* axis + mirror arrows */}
        {f >= wf(scene, 2, 'across the line') && f < rot && (
          <g opacity={ease(f, wf(scene, 2, 'across the line'), 10) * (1 - ease(f, rot - 8, 8))}>
            <line x1={g.cx} y1={P(g, 0)[1]} x2={g.cx} y2={g.cy + g.r + 8} stroke={GRN} strokeWidth={4} strokeDasharray="14 12" />
          </g>
        )}
        <Mirror a={P(g, 1)} b={P(g, 14)} c={[g.cx, P(g, 1)[1] + 70]} color={MET} start={wf(scene, 2, 'mirror images')} end={L(3)} />
        <Mirror a={P(g, 2)} b={P(g, 13)} c={[g.cx, P(g, 2)[1] + 70]} color={MET} start={wf(scene, 2, 'mirror images') + 14} end={L(3)} />
        <Tri g={g} v={[0, 1, 14]} color={GRN} start={wf(scene, 3, 'each pair makes')} end={L(5) + 12} ticks={[[0, 1], [0, 2]]} />
        {range(7).map((j) => (
          <Tri key={j} g={g} v={[top, m(top + j + 1), m(top - j - 1)]} color={PC[j]} start={stepT[j]} op={fanOp(j)} sw={f >= L(6) ? 4 : 7} fillA={f >= L(6) ? 0.05 : 0.14} />
        ))}
        <Tag g={g} k={top} start={t2} d={52}>top</Tag>
        {/* panel icon: the generic isosceles triangle */}
        <g opacity={ease(f, wf(scene, 0, 'isosceles'), 12)}>
          <polygon points="1100,185 990,345 1210,345" fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
          <line x1="1030" y1="255" x2="1052" y2="272" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
          <line x1="1148" y1="272" x2="1170" y2="255" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Svg>
      <Label x={1130} y={150} start={wf(scene, 0, 'top corner')} color={GRN} size={52} weight={900}>top</Label>
      <Label x={1240} y={240} start={wf(scene, 0, 'two equal')} size={52}>2 equal sides</Label>
      <Chip x={900} y={400} start={wf(scene, 1, 'other fourteen')} end={L(4)} color={VIO} soft size={52}>the other 14 corners</Chip>
      <Eq x={900} y={395} start={wf(scene, 4, 'same distance')} end={L(5)} tex={T`\text{same distance}\iff\text{mirror pair}`} size={56} />
      {[0, 1, 2].map((j) => (
        <Chip key={j} x={chipX[j]} y={400} start={stepT[j]} color={PC[j]} size={48}>{j + 1} {j === 0 ? 'step' : 'steps'}</Chip>
      ))}
      <Label x={1585} y={400} start={stepT[3]} size={52}>…</Label>
      <Chip x={chipX[3]} y={400} start={stepT[3]} color={PC[Math.min(6, curStep - 1)]} size={48}>{curStep} steps</Chip>
      <EqSplit x={900} y={505} size={60} parts={[[T`14 \div 2 =`, wf(scene, 6, 'two in each')], [T`7\ \text{pairs}`, wf(scene, 6, 'seven pairs')]]} />
      <EqSplit x={900} y={600} size={60} parts={[[T`\to 7\ \text{triangles for this top}`, wf(scene, 6, 'seven triangles')]]} />
      <Label x={g.cx} y={705} center start={rot} size={72} color={GRN} weight={900}>×{top + 1}</Label>
      <EqSplit x={900} y={705} size={72} parts={[[T`15 \times 7 =`, wf(scene, 7, 'fifteen times')], [T`105`, wf(scene, 7, 'one hundred')]]} color={C.ink} />
    </>
  );
};

// ---------- solution 1: repeats ----------
const Repeats: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G15;
  const L = (i: number) => at(scene, i);
  const eq5 = [[0, 5, 10], [1, 6, 11], [2, 7, 12], [3, 8, 13], [4, 9, 14]];
  const t5 = [wf(scene, 1, 'triangle'), ...[0, 1, 2, 3].map((j) => wf(scene, 3, 'every corner') + j * 16)];
  const hops = [L(2) + 6, L(2) + 22, L(2) + 38];
  const tally = [L(4) + 20, L(4) + 32, L(4) + 44];
  const end = lineEnd(scene, 7);
  return (
    <>
      <Svg>
        <Fig g={g} dot={(k) => (k === 0 && f < L(1) ? { fill: GRN, r: 14 } : {})} />
        <Tri g={g} v={[0, 2, 13]} color={VIO} start={wf(scene, 0, 'triangle with')} end={L(1) + 8} ticks={[[0, 1], [0, 2]]} />
        <Tag g={g} k={0} start={wf(scene, 0, 'one top')} end={L(1)}>top</Tag>
        {eq5.map((v, j) => (
          <Tri key={j} g={g} v={v} color={MAGS[j % 3]} start={t5[j]} op={f >= L(4) && j > 0 ? 0.14 : 1} ticks={j === 0 ? [[0, 1], [1, 2], [2, 0]] : []} />
        ))}
        {[0, 5, 10].map((a, j) => (
          <g key={a}>
            <Arc g={g} a={a} b={a + 5} rad={g.r + 24} color={MAG} start={hops[j]} dur={16} end={L(3)} head />
            <SText x={P(g, a + 2.5, g.r + 80)[0]} y={P(g, a + 2.5, g.r + 80)[1]} start={hops[j] + 8} end={L(3)} color={MAG}>+5</SText>
          </g>
        ))}
        {[0, 5, 10].map((k, j) => (
          <NumTag key={k} g={g} k={k} start={tally[j]} color={MAG} d={52}>{j + 1}</NumTag>
        ))}
      </Svg>
      <EqSplit x={900} y={185} end={L(1)} size={56} parts={[[T`\text{exactly 2 equal sides}`, wf(scene, 0, 'exactly')], [T`\to 1\ \text{top}`, wf(scene, 0, 'one top')]]} />
      <EqSplit x={900} y={275} end={L(1)} size={56} parts={[[T`\to \text{counted once}`, wf(scene, 0, 'counted once')]]} />
      <Label x={900} y={185} start={wf(scene, 1, 'three equal')} end={L(3)} size={50}>3 equal sides: any corner can be the top</Label>
      <EqSplit x={900} y={285} end={L(3)} size={60} parts={[[T`5 + 5 + 5 = 15`, wf(scene, 2, 'three jumps')]]} />
      <EqSplit x={900} y={185} size={60} parts={[[T`15 \div 3 =`, wf(scene, 3, 'three in each')], [T`5\ \text{triangles}`, wf(scene, 3, 'five triangles')]]} />
      <Chip x={900} y={285} start={wf(scene, 4, 'count once')} color={VIO} soft size={52}>should be 1</Chip>
      <Chip x={1290} y={285} start={wf(scene, 4, 'two extra')} color={AMB} soft size={52}>2 extra</Chip>
      <EqSplit x={900} y={400} size={64} parts={[[T`5\;\times`, wf(scene, 5, 'five')], [T`2 =`, wf(scene, 5, 'two')], [T`10`, wf(scene, 5, 'ten')], [W('extra'), wf(scene, 5, 'extra counts')]]} />
      <EqSplit x={900} y={520} size={72} parts={[[T`105`, wf(scene, 6, 'one hundred five')], [T`\;-\;10 =`, wf(scene, 6, 'minus')], [T`95`, L(7)]]} lastColor={OK} />
      <ChoiceRow x={880} y={730} size={48} greenAt={L(7)} />
      <Confetti x={1560} y={540} start={L(7)} seed={7} />
      <Chime start={end} />
    </>
  );
};

/** One triangle moving one corner at a time around the polygon; earlier spots stay as faint ghosts. `showEnd` = frame the whole thing fades. */
const Spin: React.FC<{ g: G; base: number[]; starts: number[]; color: string; end?: number }> = ({ g, base, starts, color, end = INF }) => (
  <>
    {starts.map((s, j) => {
      const v = base.map((k) => md(g, k + j));
      const nxt = j + 1 < starts.length ? starts[j + 1] : end;
      return (
        <g key={j}>
          <Tri g={g} v={v} color={color} start={s} end={nxt} />
          {nxt < INF && <Tri g={g} v={v} color={color} start={nxt} end={end} op={0.16} sw={4} fillA={0.05} />}
        </g>
      );
    })}
  </>
);

// ---------- solution 2: sort by shape ----------
const CW = 235;
const CH = 290;
type Card = { a: number; x: number; y: number; color: string; start: number; recolor?: [number, string]; dim?: [number, number] };
const CARD_COL = [GRN, VIO, AMB, BLUE, MET, CYAN, '#f97316'];
const cardXY = (i: number): [number, number] => (i < 4 ? [900 + i * 247, 140] : [900 + (i - 4) * 247, 440]);
const ShapeCard: React.FC<{ c: Card; counter?: [string, number] }> = ({ c, counter }) => {
  const f = useCurrentFrame();
  if (f < c.start) return null;
  const col = c.recolor && f >= c.recolor[0] ? c.recolor[1] : c.color;
  const dim = c.dim && f >= c.dim[0] && f < c.dim[1] ? 0.35 : 1;
  const g: G = { n: 15, cx: c.x + CW / 2, cy: c.y + 95, r: 70 };
  const pts = range(15).map((k) => P(g, k));
  const tp = [0, c.a, 2 * c.a].map((k) => P(g, k));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, c.start, 10) * dim }}>
      <div style={{ position: 'absolute', left: c.x, top: c.y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${col}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Svg>
        <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#e1e4ee" strokeWidth={3} />
        <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#c3c8d6" strokeWidth={4} />
        <polygon points={tp.map((p) => p.join(',')).join(' ')} fill={col} fillOpacity={0.18} stroke={col} strokeWidth={6} strokeLinejoin="round" />
        {pts.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={4} fill={INK} />)}
      </Svg>
      <div style={{ position: 'absolute', left: c.x, width: CW, top: c.y + 170, textAlign: 'center', fontSize: 48, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{`${c.a}, ${c.a}, ${15 - 2 * c.a}`}</div>
      {counter && f >= counter[1] && (
        <div style={{ position: 'absolute', left: c.x, width: CW, top: c.y + 222, textAlign: 'center', fontSize: 52, fontWeight: 900, color: INK, transform: `scale(${Math.min(1.1, pop(f, counter[1]))})` }}>{counter[0]}</div>
      )}
    </div>
  );
};

const GS: G = { n: 15, cx: 380, cy: 320, r: 160 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GS;
  const L = (i: number) => at(scene, i);
  const w0 = wf(scene, 0, 'go around');
  const s1a = wf(scene, 5, 'start');
  const s1b = lineEnd(scene, 5);
  const spin1 = range(15).map((j) => s1a + Math.round((j * (s1b - s1a)) / 14));
  const t0 = wf(scene, 7, 'repeats');
  const spin3 = [0, 14, 28, 42, 56].map((d) => t0 + d);
  const bandEnd = spin1[0] + 4;
  const bands: [number, number, string, number, number][] = [[0, 4, GRN, w0, 28], [4, 11, VIO, w0 + 28, 36], [11, 15, GRN, w0 + 64, 28]];
  const c4 = wf(scene, 4, 'seven shapes');
  const cards: Card[] = range(7).map((i) => {
    const [x, y] = cardXY(i);
    const c: Card = { a: i + 1, x, y, color: CARD_COL[i], start: c4 + i * 7 };
    if (i === 4) { c.recolor = [wf(scene, 4, 'five five five'), MAG]; c.dim = [wf(scene, 5, 'other six'), L(7)]; }
    return c;
  });
  const unevenT = wf(scene, 6, 'fifteen spots');
  const cnt = (i: number): [string, number] | undefined => (i === 4 ? ['×5', wf(scene, 7, 'five spots')] : ['×15', unevenT + (i > 4 ? i - 1 : i) * 6]);
  const end = lineEnd(scene, 8);
  const cur1 = spin1.filter((s) => f >= s).length;
  const cur3 = Math.min(5, spin3.filter((s) => f >= s).length);
  const t1 = wf(scene, 3, 'one');
  const t7 = wf(scene, 3, 'seven');
  return (
    <>
      <Svg>
        <Fig g={g} />
        <Tri g={g} v={[11, 0, 4]} color={GRN} start={0} end={spin1[0] + 6} ticks={f >= wf(scene, 1, 'two sides') ? [[1, 2], [1, 0]] : []} />
        {bands.map(([a, b, col, s, d], i) => (
          <Arc key={i} g={g} a={a} b={b} rad={g.r + 26} color={col} start={s} dur={d} end={bandEnd} />
        ))}
        <Spin g={g} base={[11, 0, 4]} starts={spin1} color={GRN} end={L(7)} />
        {spin1.map((s, j) => (
          <Arc key={j} g={g} a={md(g, 4 + j)} b={md(g, 11 + j)} rad={g.r + 26} color={VIO} start={s} dur={3} end={j + 1 < 15 ? spin1[j + 1] : L(7)} />
        ))}
        <Spin g={g} base={[0, 5, 10]} starts={spin3} color={MAG} />
      </Svg>
      <Label x={g.cx} y={500} center start={spin1[0]} end={L(7)} size={64} color={GRN} weight={900}>×{Math.max(1, cur1)}</Label>
      <Label x={g.cx} y={500} center start={spin3[0]} size={64} color={MAG} weight={900}>×{Math.max(1, cur3)}</Label>
      <Label x={g.cx} y={570} center start={wf(scene, 7, 'only')} size={48} color={C.muted}>lands on itself</Label>
      <Chip x={900} y={190} start={wf(scene, 0, 'gaps')} end={L(1)} color={VIO} soft size={56}>3 gaps</Chip>
      <EqSplit x={900} y={190} end={L(3)} size={60} parts={[[T`\text{gaps add to}`, wf(scene, 1, 'add')], [T`15`, wf(scene, 1, 'fifteen')]]} />
      <EqSplit x={900} y={300} end={L(3)} size={56} parts={[[T`2\ \text{equal sides}\iff 2\ \text{equal gaps}`, wf(scene, 1, 'two sides')]]} />
      <Label x={900} y={384} start={wf(scene, 1, 'gaps are equal')} end={L(3)} size={48} color={C.muted} weight={700}>same steps apart, same side length</Label>
      <EqSplit x={900} y={480} end={L(3)} size={56} parts={[[T`\textcolor{#0cc281}{\text{equal}} + \textcolor{#0cc281}{\text{equal}} + \textcolor{#7b61ff}{\text{third}} = 15`, wf(scene, 2, 'two equal')]]} />
      {range(8).map((j) => {
        const t = j < 7 ? t1 + Math.round((j * (t7 - t1)) / 6) : wf(scene, 3, 'eight');
        return (
          <Win key={j} from={t} to={L(4)}>
            <div style={{ position: 'absolute', left: 900 + j * 105, top: 290, width: 84, height: 84, borderRadius: '50%', boxSizing: 'border-box', border: `5px solid ${j < 7 ? PC[j] : RED}`, background: j < 7 ? PC[j] : '#fff', color: j < 7 ? '#fff' : RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{j + 1}</div>
          </Win>
        );
      })}
      <Strike x={900 + 7 * 105 - 8} y={330} w={100} start={wf(scene, 3, 'too many')} end={L(4)} />
      <EqSplit x={900} y={430} end={L(4)} size={64} parts={[[T`8 + 8 = 16`, wf(scene, 3, 'two gaps')], [T`> 15`, wf(scene, 3, 'too many')]]} />
      {cards.map((c, i) => <ShapeCard key={i} c={c} counter={cnt(i)} />)}
      <EqSplit x={60} y={645} size={72} parts={[[T`6 \times 15 =`, wf(scene, 6, 'six times')], [T`90`, wf(scene, 6, 'ninety')]]} />
      <EqSplit x={60} y={735} size={72} parts={[[T`90 + 5 =`, wf(scene, 8, 'ninety')], [T`95`, wf(scene, 8, 'ninety five')]]} lastColor={OK} />
      <Chip x={1390} y={752} center start={at(scene, 9, 0.15)} color={GRN} size={48}>a list you can check shape by shape</Chip>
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
      <Chip x={x + 28} y={y + 16} start={start} color={RED} soft size={48}>{head}</Chip>
      <Strike x={x + 22} y={y + 57} w={200} start={strike} />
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
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const X = [60, 980];
  const Y = [150, 500];
  const gm: G = { n: 15, cx: X[1] + 100, cy: Y[1] + 255, r: 60 };
  const mp = range(15).map((k) => P(gm, k));
  const e0 = wf(scene, 6, 'two corners');
  return (
    <>
      {/* D 105 */}
      <TCard x={X[0]} y={Y[0]} start={0} v0={0} v1={L(1)} head="D  105" strike={wf(scene, 0, 'each equilateral') + 20}>
        <EqSplit x={X[0] + 30} y={Y[0] + 110} size={60} parts={[[T`15 \times 7 =`, wf(scene, 0, 'one hundred five')], [T`105`, wf(scene, 0, 'one hundred five') + 8]]} />
        <Label x={X[0] + 520} y={Y[0] + 122} start={wf(scene, 0, 'no fixing')} color={RED} size={52}>no fixing</Label>
        <MiniTri x={X[0] + 100} y={Y[0] + 255} r={62} start={wf(scene, 0, 'equilateral')} />
        <Label x={X[0] + 200} y={Y[0] + 228} start={wf(scene, 0, 'three times')} color={MAG} size={64} weight={900}>×3</Label>
      </TCard>
      {/* C 100 */}
      <TCard x={X[1]} y={Y[0]} start={L(1)} v0={L(1)} v1={L(3)} head="C  100" strike={wf(scene, 2, 'but each') + 10}>
        <EqSplit x={X[1] + 30} y={Y[0] + 110} size={60} parts={[[T`105 - 5 =`, wf(scene, 1, 'one hundred')], [T`100`, wf(scene, 1, 'one hundred') + 10]]} />
        <Label x={X[1] + 30} y={Y[0] + 225} w={820} start={wf(scene, 2, 'two extra')} color={C.ink} size={50}>each: <span style={{ color: GRN }}>2 extra copies, not 1</span></Label>
      </TCard>
      {/* A 90 */}
      <TCard x={X[0]} y={Y[1]} start={L(3)} v0={L(3)} v1={L(5)} head="A  90" strike={wf(scene, 4, 'but') + 10}>
        <EqSplit x={X[0] + 30} y={Y[1] + 104} size={60} parts={[[T`95 - 5 =`, wf(scene, 3, 'ninety')], [T`90`, wf(scene, 3, 'ninety') + 10]]} />
        <Label x={X[0] + 30} y={Y[1] + 184} start={wf(scene, 3, 'left')} end={L(4)} size={48} color={C.muted}>leave out the equilateral ones</Label>
        {[0, 1, 2, 3, 4].map((j) => (
          <MiniTri key={j} x={X[0] + 90 + j * 110} y={Y[1] + 275} r={38} start={wf(scene, 3, 'equilateral')} end={wf(scene, 3, 'completely') + 14} color={MAGS[j % 3]} />
        ))}
        <Label x={X[0] + 30} y={Y[1] + 215} start={wf(scene, 4, 'equilateral')} size={52} color={OK} weight={900}>Equilateral counts!</Label>
      </TCard>
      {/* E 210 */}
      <TCard x={X[1]} y={Y[1]} start={L(5)} v0={L(5)} v1={INF} head="E  210" strike={L(6) + 6}>
        <EqSplit x={X[1] + 30} y={Y[1] + 104} size={60} parts={[[T`210 =`, wf(scene, 5, 'two hundred')], [T`15 \times 14`, wf(scene, 5, 'fifteen')]]} />
        {f >= e0 && (
          <Svg>
            <g opacity={ease(f, e0, 10)}>
              <polygon points={mp.map((p) => p.join(',')).join(' ')} fill="none" stroke="#c3c8d6" strokeWidth={4} />
              <polygon points={[0, 3, 12].map((k) => P(gm, k).join(',')).join(' ')} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
              {mp.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={4} fill={INK} />)}
            </g>
          </Svg>
        )}
        <Label x={X[1] + 210} y={Y[1] + 200} start={e0} color={C.ink} size={48}>left, right</Label>
        <Label x={X[1] + 210} y={Y[1] + 262} start={e0 + 24} color={C.ink} size={48}>right, left</Label>
        <Label x={X[1] + 500} y={Y[1] + 228} start={wf(scene, 6, 'same triangle')} color={VIO} size={52} weight={900}>same triangle</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { n: 18, cx: 480, cy: 470, r: 270 };
  return (
    <>
      <Svg><Fig g={g} dot={(k) => { const p = pul(f, 6 + k * 10); return p > 0.02 ? { fill: VIO, r: 9 + 9 * p } : {}; }} /></Svg>
      <Chip x={900} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 900, top: 260, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, wf(scene, 0, 'regular'), 10) }}>
        Regular 18-sided polygon: how many {mk(wf(scene, 1, 'isosceles'), 'isosceles')} triangles? (Equilateral counts.)
      </div>
      <Chip x={900} y={600} start={wf(scene, 1, 'all three')} color={VIO} soft size={52}>all 3 corners on the 18</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g: G = { n: 18, cx: 440, cy: 470, r: 230 };
  return (
    <>
      <Svg><Fig g={g} /></Svg>
      <div style={{ position: 'absolute', left: 860, top: 124, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
        3 corners of a regular 18-sided polygon: how many of the triangles are isosceles? (Equilateral counts.)
      </div>
      <Countdown scene={scene} seconds={5} x={1360} y={630} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G18;
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t0 = w(0, 'top');
  const pairT = range(8).map((j) => w(1, 'other sixteen') + 4 + j * 8);
  const rot0 = w(2, 'eighteen');
  const rot1 = w(2, 'one hundred');
  const top = f < rot0 ? 0 : Math.min(17, Math.floor(((f - rot0) / Math.max(1, rot1 - rot0 + 8)) * 18));
  const e0 = w(3, 'equilateral');
  const e1 = w(3, 'six of them');
  const eqT = [e0, e1, e1 + 6, e1 + 12, e1 + 18, e1 + 24];
  const hop0 = w(3, 'six steps');
  const end = lineEnd(scene, 5);
  return (
    <>
      <Svg>
        <Fig
          g={g}
          dot={(k) => {
            if (f < t0 || f >= L(3)) return {};
            if (k === top) return { fill: GRN, r: 14 };
            if (f >= rot0 && k < top) return { fill: '#9fe6c9', r: 10 };
            if (k === 9 && f >= w(0, 'across') && f < L(2) + 1) return { fill: VIO, r: 9, ring: AMB };
            return { fill: VIO, r: 9 };
          }}
        />
        {f >= w(1, 'straight') && f < L(2) && (
          <g opacity={ease(f, w(1, 'straight'), 10) * (1 - ease(f, L(2) - 8, 8))}>
            <line x1={g.cx} y1={P(g, 0)[1]} x2={g.cx} y2={P(g, 9)[1]} stroke={GRN} strokeWidth={4} strokeDasharray="14 12" />
          </g>
        )}
        {range(8).map((j) => (
          <g key={j} opacity={f >= pairT[j] && f < rot0 ? ease(f, pairT[j], 8) * (1 - ease(f, rot0 - 8, 8)) : 0}>
            <line x1={P(g, j + 1)[0]} y1={P(g, j + 1)[1]} x2={P(g, 17 - j)[0]} y2={P(g, 17 - j)[1]} stroke={PC[j]} strokeWidth={7} strokeLinecap="round" />
          </g>
        ))}
        <Tag g={g} k={top} start={t0} end={L(3)} d={52}>top</Tag>
        {range(6).map((j) => (
          <Tri key={j} g={g} v={[j, j + 6, j + 12]} color={MAGS[j % 3]} start={eqT[j]} op={j > 0 && f >= L(4) ? 0.18 : 1} ticks={j === 0 ? [[0, 1], [1, 2], [2, 0]] : []} sw={6} />
        ))}
        {[0, 6, 12].map((a, j) => (
          <g key={a}>
            <Arc g={g} a={a} b={a + 6} rad={g.r + 24} color={MAG} start={hop0 + j * 14} dur={14} end={eqT[1] + 6} head />
            <SText x={P(g, a + 3, g.r + 80)[0]} y={P(g, a + 3, g.r + 80)[1]} start={hop0 + 8 + j * 14} end={eqT[1] + 6} color={MAG}>+6</SText>
          </g>
        ))}
      </Svg>
      <Tag2 g={g} k={9} start={w(1, 'no mirror')} end={L(2)}>no partner</Tag2>
      <Label x={g.cx} y={730} center start={rot0} end={L(3)} size={72} color={GRN} weight={900}>×{top + 1}</Label>
      <Chip x={900} y={190} start={w(0, 'seventeen')} color={GRN} size={52}>17 left</Chip>
      <EqSplit x={900} y={290} size={60} parts={[[T`16 \div 2 =`, w(1, 'sixteen')], [T`8\ \text{pairs}`, w(1, 'eight pairs')]]} />
      <EqSplit x={900} y={390} size={64} parts={[[T`18 \times 8 =`, rot0], [T`144`, rot1]]} />
      <EqSplit x={900} y={490} size={64} parts={[[W('6 equilateral,'), w(3, 'six of them')], [W('each counted 3 times'), w(3, 'each counted')]]} />
      <EqSplit x={900} y={590} size={64} parts={[[T`6 \times 2 =`, w(4, 'two extra')], [T`12`, w(4, 'twelve')], [W('extra'), w(4, 'in all')]]} />
      <EqSplit x={900} y={700} size={72} parts={[[T`144\;-`, w(4, 'one hundred')], [T`12 =`, w(4, 'twelve', 0, 0, 1)], [T`132`, L(5)]]} lastColor={OK} />
      <Badge x={1660} y={690} value="132" start={L(5)} />
      <Label x={1660} y={800} center start={L(5) + 16} size={48} color={OK} weight={900}>triangles</Label>
      <Confetti x={1660} y={690} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};
/** Grey label under corner k (HTML, outside the SVG). */
const Tag2: React.FC<{ g: G; k: number; start: number; end?: number; children: React.ReactNode }> = ({ g, k, start, end, children }) => {
  const [x, y] = P(g, k, g.r + 40);
  return <Label x={x} y={y} center start={start} end={end} size={48} color={C.muted} weight={900}>{children}</Label>;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { n: 15, cx: 480, cy: 450, r: 220 };
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  return (
    <>
      <Svg>
        <Fig g={g} dot={(k) => (k === 0 && f < L2 ? { fill: GRN, r: 14 } : f >= L2 && [0, 5, 10].includes(k) ? { fill: MAG, r: 13 } : {})} />
        {range(7).map((j) => (
          <Tri key={j} g={g} v={[0, md(g, j + 1), md(g, -(j + 1))]} color={PC[j]} start={wf(scene, 0, 'count') + j * 6} end={L2} op={0.6} sw={5} fillA={0.06} />
        ))}
        <Tag g={g} k={0} start={wf(scene, 0, 'top')} end={L2}>top</Tag>
        <Tri g={g} v={[0, 5, 10]} color={MAG} start={L2 + 4} ticks={[[0, 1], [1, 2], [2, 0]]} />
        {[0, 5, 10].map((k, j) => (
          <Tag key={k} g={g} k={k} start={wf(scene, 1, 'three') + j * 4} color={MAG}>top</Tag>
        ))}
      </Svg>
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 880, top: 250, width: 1000, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, padding: '20px 40px', fontSize: 64, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, wf(scene, 0, 'count'), 12) }}>
          Count each isosceles triangle from its <span style={{ color: GRN }}>top corner</span>.
        </div>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <div style={{ position: 'absolute', left: 880, top: 230, width: 1000, boxSizing: 'border-box', background: '#fff', border: `6px solid ${MAG}`, borderRadius: 30, padding: '20px 40px', fontSize: 60, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, wf(scene, 1, 'fix'), 12) }}>
          <span style={{ color: MAG }}>Fix</span> shapes with more than one top: equilateral has 3!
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 15-gon with ONE isosceles triangle (0-6-9). No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { n: 15, cx: 330, cy: 300, r: 250 };
  const pts = range(15).map((k) => P(g, k));
  const tv = [0, 6, 9].map((k) => P(g, k));
  const tk = (a: number, b: number) => tickSeg(tv[a][0], tv[a][1], tv[b][0], tv[b][1], 44);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Do Two Sides', <span key="u" style={{ color: RED }}>Match?</span>]}>
      <svg width={660} height={620} viewBox="0 -10 660 620">
        <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#cfd4e2" strokeWidth={5} />
        <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="#fff" stroke="#c3c8d6" strokeWidth={8} strokeLinejoin="round" />
        <polygon points={tv.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.16} stroke={VIO} strokeWidth={14} strokeLinejoin="round" />
        {[[0, 1], [0, 2]].map(([a, b], i) => {
          const [x1, y1, x2, y2] = tk(a, b);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={VIO} strokeWidth={12} strokeLinecap="round" />;
        })}
        {pts.map((p, k) => (
          <circle key={k} cx={p[0]} cy={p[1]} r={17} fill={INK} style={{ filter: 'drop-shadow(0 0 8px rgba(123,97,255,0.9))' }} />
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
