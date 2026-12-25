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

export const SLUG = '2026-12-24-octagon-isosceles';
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
const MAG = '#e14ba0';
const INK = C.ink;
const MET = '#8d9ab3';
const PC = [GRN, VIO, AMB]; // pair at 1..3 steps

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
type G = { n: number; cx: number; cy: number; r: number; off?: number };
const ang = (g: G, k: number) => ((-90 + (g.off ?? 0) + (360 / g.n) * k) * Math.PI) / 180;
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 20, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m2?: number; m3?: number }> = ({ x, y, w, sz = 48, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m3, 'isosceles triangles')} have all three vertices among the vertices of a {mk(m2, 'regular octagon')}?
    </div>
  );
};
const CHOICES = ['8', '16', '24', '32', '56'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pul(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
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

// ---------- small figures ----------
const pts = (g: G, v: number[]) => v.map((k) => P(g, k).join(',')).join(' ');
/** A stop sign: red octagon, white inner edge, no text. */
const StopSign: React.FC<{ g: G; op?: number }> = ({ g, op = 1 }) => (
  <g opacity={op}>
    <polygon points={pts({ ...g, r: g.r + 16 }, range(8))} fill="#d92f2f" strokeLinejoin="round" />
    <polygon points={pts({ ...g, r: g.r - 6 }, range(8))} fill="none" stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
  </g>
);
/** Generic isosceles triangle with two tick marks, apex at (x, y). Not on any polygon. */
const IsoIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <polygon points="0,0 -110,160 110,160" fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
    <line x1="-70" y1="70" x2="-48" y2="87" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
    <line x1="48" y1="87" x2="70" y2="70" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
  </g>
);
/** Generic equilateral triangle (three tick marks) with "top" tags at the given frames. Not on any polygon. */
const EquiIcon: React.FC<{ cx: number; cy: number; r: number; start: number; end?: number; tops: number[] }> = ({ cx, cy, r, start, end = INF, tops }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g: G = { n: 3, cx, cy, r };
  const p = [0, 1, 2].map((k) => P(g, k));
  return (
    <Svg>
      <g opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
        <polygon points={pts(g, [0, 1, 2])} fill={MAG} fillOpacity={0.16} stroke={MAG} strokeWidth={7} strokeLinejoin="round" />
        {[0, 1, 2].map((i) => {
          const [a, b] = [p[i], p[(i + 1) % 3]];
          const [x1, y1, x2, y2] = tickSeg(a[0], a[1], b[0], b[1], 30);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MAG} strokeWidth={7} strokeLinecap="round" />;
        })}
        {tops.map((t, k) => {
          const [x, y] = P(g, k, r + 52);
          return <SText key={k} x={x + (k === 1 ? 20 : k === 2 ? -20 : 0)} y={y} start={t} color={MAG}>top</SText>;
        })}
      </g>
    </Svg>
  );
};
/** Small octagon for cards: chords/triangle drawn on top. */
const Mini: React.FC<{ cx: number; cy: number; r: number; tri?: number[]; color?: string; dashed?: boolean; lit?: boolean }> = ({ cx, cy, r, tri, color = VIO, dashed = false, lit = true }) => {
  const g: G = { n: 8, cx, cy, r };
  return (
    <g>
      <polygon points={pts(g, range(8))} fill="#fff" stroke="#c3c8d6" strokeWidth={4} strokeLinejoin="round" />
      {tri && <polygon points={pts(g, tri)} fill={color} fillOpacity={lit ? 0.2 : 0} stroke={lit ? color : MET} strokeWidth={6} strokeDasharray={dashed ? '10 9' : undefined} strokeLinejoin="round" />}
      {range(8).map((k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={5} fill={INK} />)}
    </g>
  );
};
const Fade: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <g opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>{children}</g>;
};
/** Grey label under corner k (HTML, outside the SVG). */
const Tag2: React.FC<{ g: G; k: number; start: number; end?: number; children: React.ReactNode }> = ({ g, k, start, end, children }) => {
  const [x, y] = P(g, k, g.r + 34);
  return <Label x={x} y={y} center start={start} end={end} size={48} color={C.muted} weight={900}>{children}</Label>;
};

const G8: G = { n: 8, cx: 480, cy: 440, r: 230 };
const G6: G = { n: 6, cx: 480, cy: 440, r: 230 };

// ---------- intro ----------
const SIGN: G = { n: 8, cx: 960, cy: 410, r: 260, off: 22.5 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wf(scene, 0, 'isosceles');
  return (
    <>
      <Svg>
        <StopSign g={SIGN} />
        {range(8).map((k) => {
          const p = pul(f, 6 + k * 13);
          const [x, y] = P(SIGN, k, SIGN.r + 16);
          return <circle key={k} cx={x} cy={y} r={11 + 11 * p} fill={p > 0.02 ? VIO : INK} />;
        })}
        <g opacity={ease(f, t, 12)}><IsoIcon x={720} y={722} s={0.55} /></g>
      </Svg>
      <Chip x={820} y={722} start={t} color={VIO} soft size={56}>isosceles?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { n: 8, cx: 960 - 480 * k, cy: 410 + 30 * k, r: 260 - 30 * k, off: 22.5 * (1 - k) };
  const pulses = [wf(scene, 3, 'eight'), wf(scene, 3, 'sixteen'), wf(scene, 3, 'twenty four'), wf(scene, 3, 'thirty two'), wf(scene, 3, 'fifty six')];
  return (
    <>
      <Svg>
        <Fig g={g} />
        {k < 1 && <StopSign g={g} op={1 - k} />}
      </Svg>
      <QCard x={880} y={170} w={1000} sz={52} m2={wf(scene, 1, 'regular')} m3={wf(scene, 2, 'isosceles')} />
      <ChoiceRow x={880} y={590} size={52} start={0} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g: G = { n: 8, cx: 440, cy: 450, r: 250 };
  return (
    <>
      <Svg><Fig g={g} ring={wf(scene, 0, 'one circle')} edgeTicks={wf(scene, 0, 'same length')} /></Svg>
      <QCard x={840} y={150} w={1040} />
      <Label x={840} y={410} start={wf(scene, 0, 'regular')} size={50}><span style={{ color: GRN }}>Regular:</span> equal sides, corners on one circle</Label>
      <Label x={840} y={500} start={wf(scene, 1, 'isosceles')} size={50}><span style={{ color: VIO }}>Isosceles:</span> at least 2 equal sides</Label>
      <Label x={840} y={590} start={wf(scene, 1, 'equilateral')} size={50}><span style={{ color: MAG }}>Equilateral</span> (all 3 equal) counts too</Label>
      <ChoiceRow x={840} y={710} size={48} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={{ n: 8, cx: 300, cy: 450, r: 220 }} edgeTicks={-100} /></Svg>
    <QCard x={590} y={150} w={780} sz={48} />
    <ChoiceRow x={590} y={540} size={52} />
    <Countdown scene={scene} seconds={5} x={1660} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: count from the top corner ----------
const Apex: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G8;
  const L = (i: number) => at(scene, i);
  const rot = wf(scene, 7, 'eight corners');
  const top = f < rot ? 0 : Math.min(7, Math.floor((f - rot) / 6));
  const t2 = wf(scene, 1, 'the top');
  const lone = wf(scene, 2, 'straight across');
  const axis = wf(scene, 2, 'line from');
  const stepT = [wf(scene, 6, 'one step'), wf(scene, 6, 'two steps'), wf(scene, 6, 'three steps')];
  const fanOp = (j: number) => (f >= L(7) ? 0.65 : f >= stepT[j] && (j === 2 || f < stepT[j + 1]) ? 1 : 0.35);
  const m = (k: number) => md(g, k);
  return (
    <>
      <Svg>
        <Fig
          g={g}
          dot={(k) => {
            if (f < t2) return {};
            if (k === top) return { fill: GRN, r: 14 };
            if (f >= rot) return k < top ? { fill: '#9fe6c9', r: 10 } : { fill: VIO, r: 9 };
            if (k === 4) return f >= lone ? { fill: MET, r: 11, ring: MET } : { fill: VIO, r: 9 };
            const s = Math.min(k, 8 - k);
            if (s >= 1 && f >= stepT[s - 1]) return { fill: PC[s - 1], r: 11 };
            return { fill: VIO, r: 9 };
          }}
        />
        {f >= axis && f < rot && (
          <g opacity={ease(f, axis, 10) * (1 - ease(f, rot - 8, 8))}>
            <line x1={g.cx} y1={P(g, 0)[1]} x2={g.cx} y2={P(g, 4)[1]} stroke={GRN} strokeWidth={4} strokeDasharray="14 12" />
          </g>
        )}
        <Mirror a={P(g, 1)} b={P(g, 7)} c={[g.cx, g.cy - 100]} color={MET} start={wf(scene, 3, 'mirror images')} end={L(4)} />
        <Mirror a={P(g, 2)} b={P(g, 6)} c={[g.cx, g.cy + 60]} color={MET} start={wf(scene, 3, 'mirror images') + 14} end={L(4)} />
        <Mirror a={P(g, 3)} b={P(g, 5)} c={[g.cx, g.cy + 220]} color={MET} start={wf(scene, 3, 'mirror images') + 28} end={L(4)} />
        <Tri g={g} v={[0, 1, 7]} color={GRN} start={wf(scene, 4, 'each pair makes')} end={L(6) + 8} ticks={[[0, 1], [0, 2]]} />
        {[1, 2, 3].map((s, j) => (
          <Tri key={s} g={g} v={[top, m(top + s), m(top - s)]} color={PC[j]} start={stepT[j]} op={fanOp(j)} />
        ))}
        <Tag g={g} k={top} start={t2} d={52}>top</Tag>
        <g opacity={ease(f, wf(scene, 0, 'isosceles'), 12)}><IsoIcon x={1100} y={185} /></g>
      </Svg>
      <Tag2 g={g} k={4} start={lone} end={rot}>no partner</Tag2>
      <Label x={1130} y={150} start={wf(scene, 0, 'top corner')} color={GRN} size={52} weight={900}>top</Label>
      <Label x={1240} y={240} start={wf(scene, 0, 'two equal')} size={52}>2 equal sides</Label>
      <Chip x={900} y={400} start={wf(scene, 1, 'other seven')} end={L(5)} color={VIO} soft size={52}>7 others</Chip>
      <Chip x={1220} y={400} start={wf(scene, 3, 'six')} end={L(5)} color={GRN} soft size={52}>6 left</Chip>
      <Eq x={900} y={395} start={wf(scene, 5, 'same distance')} tex={T`\text{same distance}\iff\text{mirror pair}`} size={56} />
      {[1, 2, 3].map((s, j) => (
        <Chip key={s} x={[900, 1150, 1420][j]} y={500} start={stepT[j]} color={PC[j]} size={52}>{s} {s === 1 ? 'step' : 'steps'}</Chip>
      ))}
      <EqSplit x={900} y={620} size={64} parts={[[T`3\ \text{pairs}`, wf(scene, 6, "that's three pairs")]]} />
      <Label x={g.cx} y={760} center start={rot} size={72} color={GRN} weight={900}>×{top + 1}</Label>
      <Chip x={900} y={730} start={wf(scene, 7, 'three triangles')} color={GRN} soft size={52}>3 triangles per top</Chip>
      <Chip x={1540} y={730} start={rot} color={VIO} soft size={52}>8 tops</Chip>
    </>
  );
};

// ---------- solution 1: repeats ----------
const HOPS2 = [0, 2, 4];
const HOPS3 = [0, 3, 6];
const Repeats: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G8;
  const L = (i: number) => at(scene, i);
  const t2 = wf(scene, 3, 'jumps of');
  const t3 = wf(scene, 3, 'jumps of', 0, 0, 1);
  const short = wf(scene, 3, 'too short');
  const far = wf(scene, 3, 'too far');
  const any = wf(scene, 1, 'any');
  const end = lineEnd(scene, 5);
  return (
    <>
      <Svg>
        <Fig g={g} dot={(k) => (k === 0 && (f < L(1) || f >= t2) && f < L(4) ? { fill: GRN, r: 14 } : {})} />
        <Tri g={g} v={[0, 2, 6]} color={VIO} start={wf(scene, 0, 'triangle with')} end={L(1) + 8} ticks={[[0, 1], [0, 2]]} />
        <Tag g={g} k={0} start={wf(scene, 0, 'one top')} end={L(1)}>top</Tag>
        {HOPS2.map((a, j) => (
          <g key={a}>
            <Arc g={g} a={a} b={a + 2} rad={g.r + 24} color={BLUE} start={t2 + j * 9} dur={12} end={t3} head />
            <SText x={P(g, a + 1, g.r + 74)[0]} y={P(g, a + 1, g.r + 74)[1]} start={t2 + j * 9 + 6} end={t3} color={BLUE}>+2</SText>
          </g>
        ))}
        <Arc g={g} a={6} b={8} rad={g.r + 24} color={AMB} start={short} dur={12} end={t3} w={16} />
        {HOPS3.map((a, j) => (
          <g key={a}>
            <Arc g={g} a={a} b={a + 3} rad={g.r + (j === 2 ? 40 : 24)} color={j === 2 ? RED : MAG} start={t3 + j * 9} dur={14} end={L(4)} head />
            <SText x={P(g, a + 1.5, g.r + 90)[0]} y={P(g, a + 1.5, g.r + 90)[1]} start={t3 + j * 9 + 6} end={L(4)} color={j === 2 ? RED : MAG}>+3</SText>
          </g>
        ))}
      </Svg>
      <EqSplit x={900} y={185} end={L(1)} size={56} parts={[[T`\text{exactly 2 equal sides}`, wf(scene, 0, 'exactly')], [T`\to 1\ \text{top}`, wf(scene, 0, 'one top')]]} />
      <EqSplit x={900} y={275} end={L(1)} size={56} parts={[[T`\to \text{counted once}`, wf(scene, 0, 'counted once')]]} />
      <EquiIcon cx={1180} cy={340} r={130} start={L(1)} end={L(3)} tops={[any, any + 18, any + 36]} />
      <Label x={1460} y={290} start={wf(scene, 2, 'three times')} end={L(3)} size={96} color={MAG} weight={900}>×3?</Label>
      <Chip x={900} y={530} start={wf(scene, 2, 'equal jumps')} end={L(3)} color={VIO} soft size={52}>3 equal jumps = 8 edges?</Chip>
      <Chip x={900} y={190} start={short} end={L(4)} color={AMB} soft size={56}>jumps of 2 → 6: too short</Chip>
      <Chip x={900} y={310} start={far} end={L(4)} color={RED} soft size={56}>jumps of 3 → 9: too far</Chip>
      <Chip x={900} y={430} start={wf(scene, 3, 'none fits')} color={MAG} size={56}>0 equilateral</Chip>
      <EqSplit x={900} y={570} size={80} parts={[[T`8 \times 3 =`, wf(scene, 4, 'eight times')], [T`24`, L(5)]]} lastColor={f >= L(5) ? OK : undefined} />
      <ChoiceRow x={900} y={730} size={52} greenAt={L(5)} />
      <Confetti x={1400} y={600} start={L(5)} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by shape ----------
type Card = { x: number; y: number; color: string; v: number[]; label: string; start: number };
const ShapeCard: React.FC<{ c: Card; counter: [string, number] }> = ({ c, counter }) => {
  const f = useCurrentFrame();
  if (f < c.start) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, c.start, 10) }}>
      <div style={{ position: 'absolute', left: c.x, top: c.y, width: 460, height: 270, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${c.color}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Svg><Mini cx={c.x + 120} cy={c.y + 135} r={92} tri={c.v} color={c.color} /></Svg>
      <div style={{ position: 'absolute', left: c.x + 240, top: c.y + 56, fontSize: 60, fontWeight: 900, color: c.color, whiteSpace: 'nowrap' }}>{c.label}</div>
      {f >= counter[1] && (
        <div style={{ position: 'absolute', left: c.x + 240, top: c.y + 148, fontSize: 60, fontWeight: 900, color: INK, transform: `scale(${Math.min(1.1, pop(f, counter[1]))})`, transformOrigin: '0 50%' }}>{counter[0]}</div>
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
          <Tri g={g} v={v} color={color} start={s} end={nxt} />
          {nxt < end && <Tri g={g} v={v} color={color} start={nxt} end={end} op={0.16} sw={4} fillA={0.05} />}
        </g>
      );
    })}
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G8;
  const L = (i: number) => at(scene, i);
  const w0 = wf(scene, 0, 'going around');
  const bands: [number, number, string, number, string][] = [[0, 1, GRN, w0, '1'], [1, 2, GRN, w0 + 16, '1'], [2, 0, VIO, w0 + 32, '6']];
  const s0 = wf(scene, 5, 'spin');
  const s1 = wf(scene, 5, 'eight different');
  const spin = range(8).map((j) => s0 + Math.round((j * (s1 - s0)) / 7));
  const cards: Card[] = [
    { x: 900, y: 160, color: GRN, v: [0, 1, 2], label: '1, 1, 6', start: wf(scene, 3, 'one one') },
    { x: 1400, y: 160, color: VIO, v: [0, 2, 4], label: '2, 2, 4', start: wf(scene, 3, 'two two') },
    { x: 900, y: 450, color: BLUE, v: [0, 3, 6], label: '3, 3, 2', start: wf(scene, 3, 'three three') },
  ];
  const ghost = wf(scene, 4, 'two gaps');
  const cur = spin.filter((s) => f >= s).length;
  const end = lineEnd(scene, 6);
  return (
    <>
      <Win from={0} to={L(6)}>
        <Svg>
          <Fig g={g} />
          <Tri g={g} v={[0, 1, 2]} color={GRN} start={0} end={s0} ticks={f >= wf(scene, 1, 'two sides') ? [[0, 1], [1, 2]] : []} />
          {bands.map(([a, b, col, s, t], i) => (
            <g key={i}>
              <Arc g={g} a={a} b={b} rad={g.r + 26} color={col} start={s} dur={16} end={L(3)} />
              <SText x={P(g, i === 2 ? 5 : i + 0.5, g.r + 74)[0]} y={P(g, i === 2 ? 5 : i + 0.5, g.r + 74)[1]} start={s + 10} end={L(3)} color={col} size={56}>{t}</SText>
            </g>
          ))}
          <Spin g={g} base={[0, 1, 2]} starts={spin} color={GRN} end={L(6)} />
        </Svg>
        <Label x={g.cx} y={730} center start={spin[0]} size={72} color={GRN} weight={900}>×{Math.max(1, cur)}</Label>
      </Win>
      <Chip x={900} y={190} start={wf(scene, 0, 'into three gaps')} end={L(1)} color={VIO} soft size={56}>3 gaps · 8 edges</Chip>
      <EqSplit x={900} y={190} end={L(3)} size={60} parts={[[T`\text{gaps add to}`, wf(scene, 1, 'add')], [T`8`, wf(scene, 1, 'eight')]]} />
      <EqSplit x={900} y={310} end={L(3)} size={56} parts={[[T`2\ \text{equal sides}\iff 2\ \text{equal gaps}`, wf(scene, 1, 'two sides')]]} />
      <EqSplit x={900} y={480} end={L(3)} size={56} parts={[[T`\textcolor{#0cc281}{\text{equal}} + \textcolor{#0cc281}{\text{equal}} + \textcolor{#7b61ff}{\text{third}} = 8`, wf(scene, 2, 'two equal')]]} />
      {cards.map((c, i) => (
        <ShapeCard key={i} c={c} counter={['×8', i === 0 ? spin[7] : wf(scene, 6, 'other two') + (i - 1) * 8]} />
      ))}
      <Win from={ghost}>
        <div style={{ position: 'absolute', left: 1400, top: 450, width: 460, height: 270, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${MET}`, color: MET, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>4, 4, ?</div>
        <Strike x={1490} y={580} w={280} start={wf(scene, 4, 'nothing')} />
      </Win>
      <EqSplit x={160} y={380} size={96} parts={[[T`3 \times 8 =`, wf(scene, 6, 'three shapes')], [T`24`, wf(scene, 6, 'twenty four')]]} lastColor={OK} />
      <Chip x={960} y={755} center start={wf(scene, 7, 'list')} color={GRN} size={54}>Use it for: a list you can check shape by shape</Chip>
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
      <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 335, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Chip x={x + 28} y={y + 22} start={start} color={RED} soft size={56}>{head}</Chip>
      <Strike x={x + 22} y={y + 58} w={220} start={strike} />
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const X = [60, 980];
  const Y = [135, 485];
  const lone = wf(scene, 3, 'straight across');
  const big = wf(scene, 6, 'gaps of');
  const dg: G = { n: 8, cx: X[0] + 160, cy: Y[1] + 224, r: 82 };
  const eg: G = { n: 8, cx: X[1] + 170, cy: Y[1] + 220, r: 80 };
  const steps = (card: number, y: number, t: number, lit: number[]) => (
    <Svg>
      <Fade start={t}>
        {[1, 2, 3].map((s, j) => (
          <Mini key={s} cx={X[card] + 160 + j * 270} cy={y + 195} r={66} tri={[0, s, 8 - s]} color={PC[j]} lit={lit.includes(s)} dashed={!lit.includes(s)} />
        ))}
      </Fade>
    </Svg>
  );
  return (
    <>
      {/* B 16 */}
      <TCard x={X[0]} y={Y[0]} start={0} v0={0} v1={L(1)} head="B  16" strike={wf(scene, 0, 'eight times') + 20}>
        <EqSplit x={X[0] + 320} y={Y[0] + 24} size={60} parts={[[T`8 \times 2 = 16`, wf(scene, 0, 'eight times')]]} />
        {steps(0, Y[0], wf(scene, 0, 'two of'), [1, 2])}
        <Label x={X[0] + 700} y={Y[0] + 264} center start={wf(scene, 0, 'three step')} color={RED} size={48}>missed</Label>
      </TCard>
      {/* A 8 */}
      <TCard x={X[1]} y={Y[0]} start={L(1)} v0={L(1)} v1={L(2)} head="A  8" strike={wf(scene, 1, 'neighbors')}>
        <EqSplit x={X[1] + 320} y={Y[0] + 24} size={60} parts={[[T`8 \times 1 = 8`, wf(scene, 1, 'one triangle')]]} />
        {steps(1, Y[0], wf(scene, 1, 'one triangle'), [1])}
        <Label x={X[1] + 30} y={Y[0] + 264} start={wf(scene, 1, 'neighbors')} size={48}>only this one</Label>
      </TCard>
      {/* D 32 */}
      <TCard x={X[0]} y={Y[1]} start={L(2)} v0={L(2)} v1={L(4)} head="D  32" strike={wf(scene, 3, 'seven corners') + 14}>
        <EqSplit x={X[0] + 320} y={Y[1] + 24} size={60} parts={[[T`8 \times 4 = 32`, wf(scene, 2, 'eight times')]]} />
        <Svg>
          <Fade start={wf(scene, 2, 'four pairs')}>
            <Mini cx={dg.cx} cy={dg.cy} r={dg.r} />
            {[1, 2, 3].map((s, j) => (
              <line key={s} x1={P(dg, s)[0]} y1={P(dg, s)[1]} x2={P(dg, 8 - s)[0]} y2={P(dg, 8 - s)[1]} stroke={PC[j]} strokeWidth={6} />
            ))}
            <circle cx={P(dg, 0)[0]} cy={P(dg, 0)[1]} r={11} fill={GRN} />
            {f >= lone && <circle cx={P(dg, 4)[0]} cy={P(dg, 4)[1]} r={14 + 8 * pul(f, lone)} fill="none" stroke={RED} strokeWidth={6} />}
          </Fade>
        </Svg>
        <Label x={X[0] + 310} y={Y[1] + 115} start={lone} color={RED} size={50}>across: no partner</Label>
        <Label x={X[0] + 310} y={Y[1] + 192} w={540} start={wf(scene, 3, 'seven corners')} size={50}>7 corners:<br />3 pairs + 1 alone</Label>
      </TCard>
      {/* E 56 */}
      <TCard x={X[1]} y={Y[1]} start={L(4)} v0={L(4)} v1={INF} head="E  56" strike={wf(scene, 6, "doesn't")}>
        <Label x={X[1] + 320} y={Y[1] + 32} start={wf(scene, 4, 'every triangle')} size={52}>every triangle</Label>
        <EqSplit x={X[1] + 30} y={Y[1] + 120} size={60} end={big} parts={[[T`8 \times 7 \times 6`, wf(scene, 5, 'eight times')], [T`\div\, 6`, wf(scene, 5, 'divide')], [T`= 56`, wf(scene, 5, 'by six') + 8]]} />
        <Svg>
          <Fade start={big}>
            <Mini cx={eg.cx} cy={eg.cy} r={eg.r} tri={[0, 1, 3]} color={RED} />
          </Fade>
        </Svg>
        <Label x={X[1] + 320} y={Y[1] + 145} start={big} size={52}>gaps 1, 2, 5</Label>
        <Label x={X[1] + 320} y={Y[1] + 235} start={wf(scene, 6, 'three different')} color={RED} size={52} weight={900}>3 different sides</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz?: number; start?: number; m?: number }> = ({ x, y, w, sz = 56, start = 0, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.35, ...fadeUp(f, start, 10) }}>
      Regular hexagon: how many {mk(m, 'isosceles')} triangles?{sz > 50 ? <br /> : ' '}(Equilateral counts.)
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const g: G = { n: 6, cx: 480, cy: 460, r: 260 };
  const f = useCurrentFrame();
  return (
    <>
      <Svg><Fig g={g} dot={(k) => { const p = pul(f, wf(scene, 0, 'hexagon') + k * 10); return p > 0.02 ? { fill: VIO, r: 9 + 9 * p } : {}; }} /></Svg>
      <Chip x={900} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={900} y={290} w={980} start={wf(scene, 0, 'regular')} m={wf(scene, 1, 'isosceles')} />
      <Chip x={900} y={620} start={wf(scene, 1, 'all three')} color={VIO} soft size={52}>all 3 corners on the 6</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={G6} /></Svg>
    <VCard x={820} y={140} w={1060} sz={48} />
    <Countdown scene={scene} seconds={5} x={1360} y={605} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G6;
  const L = (i: number) => at(scene, i);
  const t0 = wf(scene, 0, 'top');
  const lone = wf(scene, 1, 'straight across');
  const pairT = [wf(scene, 1, 'other four'), wf(scene, 1, 'two pairs')];
  const fanT = wf(scene, 2, 'two triangles');
  const hop = wf(scene, 3, 'three jumps');
  const eqT = wf(scene, 3, 'equilateral');
  const slide = wf(scene, 4, 'slide') + 8;
  const end = lineEnd(scene, 6);
  return (
    <>
      <Svg>
        <Fig
          g={g}
          dot={(k) => {
            if (f < t0 || f >= L(3)) return {};
            if (k === 0) return { fill: GRN, r: 14 };
            if (k === 3 && f >= lone) return { fill: MET, r: 11, ring: MET };
            return { fill: VIO, r: 9 };
          }}
        />
        {f >= lone && f < L(2) && (
          <g opacity={ease(f, lone, 10) * (1 - ease(f, L(2) - 8, 8))}>
            <line x1={g.cx} y1={P(g, 0)[1]} x2={g.cx} y2={P(g, 3)[1]} stroke={GRN} strokeWidth={4} strokeDasharray="14 12" />
          </g>
        )}
        {[1, 2].map((s, j) => (
          <Fade key={s} start={pairT[j]} end={L(2)}>
            <line x1={P(g, s)[0]} y1={P(g, s)[1]} x2={P(g, 6 - s)[0]} y2={P(g, 6 - s)[1]} stroke={PC[j]} strokeWidth={7} strokeLinecap="round" />
          </Fade>
        ))}
        <Tag g={g} k={0} start={t0} end={L(3)} d={52}>top</Tag>
        {[1, 2].map((s, j) => (
          <Tri key={s} g={g} v={[0, s, 6 - s]} color={PC[j]} start={fanT + j * 6} end={L(3)} ticks={[[0, 1], [0, 2]]} />
        ))}
        {[0, 2, 4].map((a, j) => (
          <g key={a}>
            <Arc g={g} a={a} b={a + 2} rad={g.r + 24} color={MAG} start={hop + j * 10} dur={12} end={L(4)} head />
            <SText x={P(g, a + 1, g.r + 80)[0]} y={P(g, a + 1, g.r + 80)[1]} start={hop + j * 10 + 6} end={L(4)} color={MAG}>+2</SText>
          </g>
        ))}
        <Tri g={g} v={[0, 2, 4]} color={MAG} start={eqT} end={slide} ticks={[[0, 1], [1, 2], [2, 0]]} />
        <Tri g={g} v={[0, 2, 4]} color={MAG} start={slide} op={0.25} sw={5} fillA={0.05} />
        <Tri g={g} v={[1, 3, 5]} color={'#b83280'} start={slide} ticks={[[0, 1], [1, 2], [2, 0]]} />
      </Svg>
      <Tag2 g={g} k={3} start={wf(scene, 1, 'no mirror')} end={L(2)}>no partner</Tag2>
      <Chip x={900} y={180} start={wf(scene, 0, 'five')} color={GRN} size={52}>5 left</Chip>
      <Chip x={1180} y={180} start={wf(scene, 1, 'two pairs')} color={VIO} soft size={52}>2 pairs</Chip>
      <EqSplit x={900} y={300} size={72} parts={[[T`6 \times 2 =`, wf(scene, 2, 'six times')], [T`12`, wf(scene, 2, 'twelve')]]} />
      <EqSplit x={900} y={430} size={64} parts={[[T`2\ \text{equilateral},`, wf(scene, 4, 'each')], [T`\text{each}\ \times 3`, wf(scene, 4, 'three times')]]} />
      <EqSplit x={900} y={540} size={64} parts={[[T`2 \times 2 =`, wf(scene, 4, 'two extra')], [T`4\ \text{extra}`, wf(scene, 4, 'four in')]]} />
      <EqSplit x={900} y={670} size={80} parts={[[T`12 - 4 =`, wf(scene, 5, 'twelve')], [T`8`, L(6)]]} lastColor={OK} />
      <Badge x={1660} y={660} value="8" start={L(6)} />
      <Label x={1660} y={790} center start={L(6) + 8} size={52} color={OK} weight={900}>triangles</Label>
      <Confetti x={1660} y={660} start={L(6)} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { n: 8, cx: 480, cy: 450, r: 220 };
  const sign: G = { ...g, cx: 960, r: 260, off: 22.5 };
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Svg>
          <Fig g={g} dot={(k) => (k === 0 ? { fill: GRN, r: 14 } : {})} />
          {[1, 2, 3].map((s, j) => (
            <Tri key={s} g={g} v={[0, s, 8 - s]} color={PC[j]} start={wf(scene, 0, 'count') + j * 6} op={0.75} sw={6} />
          ))}
          <Tag g={g} k={0} start={wf(scene, 0, 'top')}>top</Tag>
        </Svg>
        <div style={{ position: 'absolute', left: 880, top: 300, width: 1000, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, padding: '20px 40px', fontSize: 64, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, wf(scene, 0, 'count'), 12) }}>
          Count each isosceles triangle from its <span style={{ color: GRN }}>top corner</span>.
        </div>
      </Win>
      <EquiIcon cx={480} cy={480} r={220} start={L2} end={L3} tops={[0, 1, 2].map((j) => wf(scene, 1, 'three') + j * 6 - 20)} />
      <Win from={L2} to={L3}>
        <div style={{ position: 'absolute', left: 880, top: 300, width: 1000, boxSizing: 'border-box', background: '#fff', border: `6px solid ${MAG}`, borderRadius: 30, padding: '20px 40px', fontSize: 60, fontWeight: 900, lineHeight: 1.3 }}>
          <span style={{ color: MAG }}>Check for</span> shapes with more than one top: equilateral has three!
        </div>
      </Win>
      <Win from={L3}>
        <Svg>
          <StopSign g={sign} />
          <Tri g={sign} v={[0, 2, 5]} color="#fff" start={wf(scene, 2, 'look')} fillA={0.25} sw={9} />
        </Svg>
      </Win>
      <SignOff start={wf(scene, 2, 'hiding', 0, 24)} text="Stay curious!" />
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

// YouTube thumbnail: the octagon with ONE isosceles triangle. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { n: 8, cx: 330, cy: 300, r: 250 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Stop-Sign', <span key="u" style={{ color: VIO }}>Puzzle</span>]}>
      <svg width={660} height={620} viewBox="0 -10 660 620">
        <polygon points={pts(g, range(8))} fill="#fff" stroke="#d92f2f" strokeWidth={18} strokeLinejoin="round" />
        <polygon points={pts(g, [0, 2, 6])} fill={VIO} fillOpacity={0.16} stroke={VIO} strokeWidth={14} strokeLinejoin="round" />
        {range(8).map((k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={17} fill={INK} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
