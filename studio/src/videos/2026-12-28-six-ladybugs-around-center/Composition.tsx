import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, Poly, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-six-ladybugs-around-center';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TAU = Math.PI * 2;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = C.muted;
const GREY = '#a3a9b8';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws when the phrase is not in the line. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const mix = (a: number, b: number, k: number, n: number) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1));

// ---------- circle geometry ----------
type Circ = { cx: number; cy: number; R: number };
const MAIN: Circ = { cx: 560, cy: 470, R: 290 };
const PAUSEC: Circ = { cx: 740, cy: 550, R: 210 };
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

// ---------- point sets (turns, clockwise from the top; checked in verify.py) ----------
const HIT = [0.03, 0.12, 0.3, 0.52, 0.66, 0.9];
const MISS = [0.05, 0.11, 0.2, 0.27, 0.36, 0.44];
const CROWD = [0.0, 0.07, 0.16, 0.24, 0.33, 0.41];
const LINES = [0.03, 0.12, 0.2, 0.29, 0.37, 0.46];
const LINES2 = [0.06, 0.1, 0.22, 0.35, 0.41, 0.49];
const FLIP_HIT = [0.03, 0.62, 0.2, 0.79, 0.37, 0.96];
const FLIP_MISS = [0.2, 0.29, 0.37, 0.46, 0.53, 0.62];
const OCT = [0.02, 0.13, 0.25, 0.34, 0.49, 0.61, 0.78, 0.9];
const OCT_CROWD = [0.02, 0.09, 0.17, 0.24, 0.31, 0.38, 0.44, 0.49];
const ENDS12 = [...LINES, ...LINES.map((t) => t + 0.5)].sort((a, b) => a - b);

const vis = (f: number, start: number, end = INF, d = 10) => ease(f, start, d) * (1 - ease(f, end - 7, 7));

// ---------- SVG pieces ----------
const CircleBase: React.FC<{ c?: Circ; fill?: string; stroke?: string; width?: number }> = ({ c = MAIN, fill = '#fff', stroke = C.ink, width = 8 }) => (
  <circle cx={c.cx} cy={c.cy} r={c.R} fill={fill} stroke={stroke} strokeWidth={width} />
);

const CenterDot: React.FC<{ c?: Circ; r?: number; pulse?: number; color?: string }> = ({ c = MAIN, r = 10, pulse, color = C.ink }) => {
  const f = useCurrentFrame();
  const pl = pulse !== undefined && f >= pulse ? Math.sin(Math.PI * Math.min(1, (f - pulse) / 30)) : 0;
  return (
    <g>
      {pl > 0 && <circle cx={c.cx} cy={c.cy} r={r + 10 + 36 * pl} fill="none" stroke={color} strokeWidth={7} opacity={0.7} />}
      <circle cx={c.cx} cy={c.cy} r={r} fill={color} stroke="#fff" strokeWidth={3} />
    </g>
  );
};

const Dot: React.FC<{ c?: Circ; t: number; color?: string; start: number; end?: number; r?: number; drop?: boolean; pulse?: number }> = ({ c = MAIN, t, color = VIO, start, end = INF, r = 16, drop = false, pulse }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 6);
  if (o <= 0) return null;
  const s = pop(f, start);
  const p = cp(c, t, drop ? (1 - Math.min(1, s)) * 90 : 0);
  const pl = pulse !== undefined && f >= pulse ? Math.sin(Math.PI * Math.min(1, (f - pulse) / 24)) : 0;
  return (
    <g opacity={o}>
      {pl > 0 && <circle cx={p[0]} cy={p[1]} r={r + 8 + 24 * pl} fill="none" stroke={color} strokeWidth={7} opacity={0.8} />}
      <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, s)} fill={color} stroke="#fff" strokeWidth={c.R < 200 ? 3 : 4} />
    </g>
  );
};

const ArcLine: React.FC<{ c?: Circ; t1: number; t2: number; color: string; width?: number; start: number; end?: number; dr?: number; dash?: string; dur?: number; opacity?: number }> = ({ c = MAIN, t1, t2, color, width = 14, start, end = INF, dr = 0, dash, dur = 24, opacity = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 6) * opacity;
  if (o <= 0) return null;
  return <path d={arcPath(c, t1, t2, dr)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={dash ? undefined : 1} strokeDasharray={dash ?? 1} strokeDashoffset={dash ? 0 : 1 - ease(f, start, dur)} opacity={o} />;
};

const SectorFill: React.FC<{ c?: Circ; t1: number; t2: number; color: string; start: number; end?: number; fillOpacity?: number }> = ({ c = MAIN, t1, t2, color, start, end = INF, fillOpacity = 0.2 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <path d={sectorPath(c, t1, t2)} fill={color} fillOpacity={fillOpacity} />
      <path d={sectorPath(c, t1, t2)} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" opacity={0.7} />
    </g>
  );
};

/** Polygon through the points in circle order (never crosses itself). */
const Hex: React.FC<{ c?: Circ; ts: number[]; start: number; end?: number; color?: string; width?: number; dur?: number; tint?: string }> = ({ c = MAIN, ts, start, end = INF, color = C.ink, width = 8, dur = 30, tint }) => {
  const f = useCurrentFrame();
  const pts = [...ts].sort((a, b) => a - b).map((t) => cp(c, t));
  return <Poly pts={pts} progress={ease(f, start, dur)} color={color} width={width} opacity={vis(f, start, end, 4)} fill={tint} fillOpacity={0.14} />;
};

/** A straight segment between two circle points that draws itself. */
const Seg: React.FC<{ c?: Circ; t1: number; t2: number; color: string; width?: number; start: number; end?: number; dur?: number }> = ({ c = MAIN, t1, t2, color, width = 12, start, end = INF, dur = 20 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 6);
  if (o <= 0) return null;
  const a = cp(c, t1);
  const b = cp(c, t2);
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, dur)} opacity={o} />;
};

const ArcArrow: React.FC<{ c?: Circ; t1: number; t2: number; color: string; start: number; dur?: number; dr?: number; end?: number }> = ({ c = MAIN, t1, t2, color, start, dur = 40, dr = 0, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 6);
  if (o <= 0) return null;
  const te = t1 + (t2 - t1) * ease(f, start, dur);
  const e = cp(c, te, dr);
  const tx = Math.cos(TAU * te);
  const ty = Math.sin(TAU * te);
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

/** A line through the centre: both ends on the circle, drawn from the top end. */
const ThruLine: React.FC<{ c?: Circ; a: number; start: number; end?: number; color?: string; width?: number; dur?: number; opacity?: number }> = ({ c = MAIN, a, start, end = INF, color = GREY, width = 6, dur = 18, opacity = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 4) * opacity;
  if (o <= 0) return null;
  const p = cp(c, a);
  const q = cp(c, a + 0.5);
  return <path d={`M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`} stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, dur)} opacity={o} />;
};

/** Ring glow on a circle point. */
const Glow: React.FC<{ c?: Circ; t: number; start: number; end?: number; color?: string; r?: number }> = ({ c = MAIN, t, start, end = INF, color = '#f59f0a', r = 30 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8);
  if (o <= 0) return null;
  const p = cp(c, t);
  return <circle cx={p[0]} cy={p[1]} r={r + 4 * Math.sin((f - start) / 4)} fill="none" stroke={color} strokeWidth={8} opacity={o} />;
};

const SIX = [GRN, VIO, '#f59f0a', '#0ea5e9', '#ec4899', '#7c4a21'];
/** The crowd with point k in the lead (each point keeps its colour in all six pictures). */
const Mini: React.FC<{ c: Circ; base: number; start: number; k: number }> = ({ c, base, start, k }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <circle cx={c.cx} cy={c.cy} r={c.R} fill="#fff" stroke={C.ink} strokeWidth={6} />
      <path d={sectorPath(c, base, base + 0.5)} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={4} />
      {CROWD.map((t, i) => {
        const p = cp(c, base + t);
        return <circle key={i} cx={p[0]} cy={p[1]} r={(i === 0 ? 16 : 10) * pop(f, start + 6 + i * 3)} fill={SIX[(k + i) % 6]} stroke={i === 0 ? C.ink : '#fff'} strokeWidth={i === 0 ? 5 : 3} />;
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
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

type Part = [string, number, number?];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a result shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, hide], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        if (hide !== undefined && f >= hide) return null;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={Math.max(56, size)} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>
      {children}
    </div>
  );
};

/** Rounded chip / pill. */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; bg: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, w, bg, size = 48, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, minWidth: w, height: 66, padding: w ? 0 : '0 28px', boxSizing: 'border-box', borderRadius: 999, background: soft ? '#fff' : bg, border: soft ? `4px solid ${bg}` : 'none', color: soft ? bg : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', transform: `${center ? 'translateX(-50%) ' : ''}scale(${pop(f, start)})`, opacity: vis(f, start, end, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** Red strike through a wrong idea. */
const Strike: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={RED} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

/** A row of empty slots that fill with 1/2 (times signs between) and, optionally, a result. */
const Prod: React.FC<{ x: number; y: number; slotsAt: number; fills: number[]; tight?: boolean; result?: { tex: string; at: number }; end?: number }> = ({ x, y, slotsAt, fills, tight = false, result, end = INF }) => {
  const f = useCurrentFrame();
  if (f < slotsAt || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: tight ? 4 : 10, opacity: vis(f, slotsAt, end), whiteSpace: 'nowrap' }}>
      {fills.map((s, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: tight ? 4 : 10 }}>
          {i > 0 && <span style={{ fontSize: 48, fontWeight: 900, color: MUT, opacity: ease(f, s, 8) }}>×</span>}
          <div style={{ width: tight ? 84 : 96, height: 160, boxSizing: 'border-box', borderRadius: 18, border: `5px ${f >= s ? 'solid' : 'dashed'} ${f >= s ? GRN : GREY}`, background: f >= s ? 'rgba(12,194,129,0.12)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {f >= s && (
              <span style={{ opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>
                <Tex tex={T`\dfrac{1}{2}`} size={56} />
              </span>
            )}
          </div>
        </div>
      ))}
      {result && f >= result.at && (
        <span style={{ marginLeft: 8, opacity: ease(f, result.at, 8), transform: `translateY(${(1 - ease(f, result.at, 10)) * 14}px)` }}>
          <Tex tex={result.tex} size={60} />
        </span>
      )}
    </div>
  );
};

// ---------- question card + choices ----------
const CHOICE_TEX = [T`\dfrac{3}{16}`, T`\dfrac{1}{2}`, T`\dfrac{11}{16}`, T`\dfrac{3}{4}`, T`\dfrac{13}{16}`];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; ok?: { i: number; at: number } }> = ({ x, y, start, pulse, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
      {CHOICE_TEX.map((c, i) => {
        const pl = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 14))) : 0;
        const good = ok && ok.i === i && f >= ok.at;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? OK : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '16px 12px', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * pl})` }}>
            <span style={{ color: good ? '#fff' : MUT, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={good ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const CHOICE_Y = 545;
const QCard: React.FC<{ start?: number; mark1?: number; mark2?: number }> = ({ start = 0, mark1, mark2 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const M = (on: number | undefined, children: React.ReactNode) => (on !== undefined ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 130, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '18px 30px', fontSize: 48, fontWeight: 600, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      Six points are chosen {M(mark1, 'independently and uniformly at random')} on a circle. What is the probability that {M(mark2, 'the center of the circle lies inside the hexagon')} whose vertices are the six points?
    </div>
  );
};

/** The figure shown with the question: hoop, hexagon through the points, centre dot. */
const Fig: React.FC<{ c?: Circ; ts?: number[]; start?: number; tint?: string; hexColor?: string; fill?: string }> = ({ c = MAIN, ts = HIT, start = 0, tint, hexColor = C.ink, fill = '#fff' }) => {
  const small = c.R < 200;
  return (
    <Stage>
      <CircleBase c={c} fill={fill} width={small ? 6 : 8} />
      <Hex c={c} ts={ts} start={start} dur={20} color={hexColor} width={small ? 5 : 8} tint={tint} />
      <CenterDot c={c} r={small ? 7 : 10} />
      {ts.map((t, i) => (
        <Dot key={i} c={c} t={t} r={small ? 9 : 16} start={start + i * 3} />
      ))}
    </Stage>
  );
};

// ---------- scene: intro ----------
const Bug: React.FC<{ t: number; start: number }> = ({ t, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  const p = cp(MAIN, t, (1 - Math.min(1, s)) * 120);
  const rot = (TAU * t * 180) / Math.PI;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot}) scale(${Math.min(1.15, s)})`}>
      <ellipse cx={0} cy={0} rx={19} ry={24} fill={RED} stroke="#fff" strokeWidth={4} />
      <line x1={0} y1={-24} x2={0} y2={24} stroke={C.ink} strokeWidth={3} />
      <circle cx={-9} cy={-6} r={4} fill={C.ink} />
      <circle cx={9} cy={6} r={4} fill={C.ink} />
      <circle cx={0} cy={-27} r={7} fill={C.ink} />
    </g>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const land = w(0, 'land');
  return (
    <>
      <Stage>
        <CircleBase fill="#e0f2fe" stroke="#38bdf8" width={16} />
        <Hex ts={HIT} start={w(1, 'hexagon')} dur={40} width={9} />
        <CenterDot pulse={w(1, 'center')} />
        {HIT.map((t, i) => (
          <Bug key={i} t={t} start={land + i * 6} />
        ))}
      </Stage>
      <Label x={1000} y={250} size={84} weight={900} start={w(0, 'six')}>6 random points</Label>
      <Label x={1000} y={360} size={56} weight={700} color={MUT} start={w(1, 'hexagon')}>join them: a hexagon</Label>
      <Label x={1000} y={470} size={72} weight={900} color={VIO} start={w(1, 'center')}>{'Center inside?'}</Label>
      <Label x={640} y={455} size={96} weight={900} color={VIO} start={w(1, 'center', 6)}>?</Label>
    </>
  );
};

// ---------- scene: question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const f = useCurrentFrame();
  const fill = f < 12 ? '#e0f2fe' : '#fff';
  const pulses = [w(4, 'three'), w(4, 'one over'), w(4, 'eleven'), w(5, 'three'), w(5, 'thirteen')];
  return (
    <>
      <Fig fill={fill} start={8} />
      <QCard start={w(1, "here's")} mark1={w(2, 'independent')} mark2={w(3, 'center')} />
      <ChoiceRow x={1000} y={CHOICE_Y} start={(i) => 120 + i * 8} pulse={(i) => pulses[i]} />
    </>
  );
};

// ---------- scene: asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const cut = w(1, 'left');
  const j0 = w(0, 'join');
  const j1 = w(0, 'hexagon', -6);
  const sorted = [...HIT].sort((a, b) => a - b);
  return (
    <>
      <Stage>
        <CircleBase />
        <CenterDot />
        {sorted.map((t, i) => (
          <Seg key={i} t1={t} t2={sorted[(i + 1) % 6]} color={C.ink} width={8} start={mix(j0, j1, i, 6)} end={cut} dur={14} />
        ))}
        {HIT.map((t, i) => (
          <Dot key={i} t={t} start={0} end={cut} />
        ))}
        <Hex ts={HIT} start={w(1, 'inside')} end={cut} tint={OK} color={OK} width={9} dur={4} />
        <Hex ts={MISS} start={cut} tint={RED} color={RED} width={9} dur={6} />
        {MISS.map((t, i) => (
          <Dot key={i} t={t} start={cut + i * 2} />
        ))}
      </Stage>
      <Label x={1000} y={250} size={72} weight={900} start={w(0, 'we')}>6 random points</Label>
      <Label x={1000} y={345} size={56} weight={700} color={MUT} start={w(0, 'order')}>join them in order</Label>
      <Label x={1000} y={450} size={72} weight={900} color={OK} start={w(1, 'inside')} end={cut}>center inside</Label>
      <Label x={1000} y={450} size={72} weight={900} color={RED} start={cut}>center left out</Label>
      <Chip x={1000} y={600} bg={VIO} soft size={52} start={w(1, 'want')}>{'Goal: P(center inside) = ?'}</Chip>
    </>
  );
};

// ---------- scenes: pauses ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard start={0} />
    <ChoiceRow x={1000} y={CHOICE_Y} start={() => 0} />
    <Fig c={PAUSEC} ts={HIT} start={0} />
    <Countdown scene={scene} seconds={5} x={270} y={560} tick={TICK} />
  </>
);

// ---------- scene: sol1-half ----------
const SolHalf: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const s1 = w(1, 'look');
  const s2 = w(2, 'if');
  const s3 = w(3, 'if');
  const s4 = w(4, 'so');
  const s5 = w(5, 'what');
  const f = useCurrentFrame();
  const g = f >= s1 && f < s2 ? 0.65 + 0.35 * Math.sin((f - s1) / 3) : 1;
  const OP: Circ = { cx: 1440, cy: 570, R: 120 };
  return (
    <>
      {/* L0: a miss */}
      <Win from={0} to={s1}>
        <Fig ts={MISS} start={2} tint={RED} hexColor={RED} />
        <Chip x={1000} y={200} bg={RED} size={56} start={w(0, 'miss')}>miss</Chip>
        <Label x={1000} y={300} size={52} weight={700} color={MUT} start={w(0, 'flip')}>flip the question</Label>
      </Win>
      {/* L1-L2: a side of the hit hexagon and its empty arc */}
      <Win from={s1} to={s3}>
        <Stage>
          <CircleBase />
          <Hex ts={HIT} start={s1} dur={4} />
          <CenterDot pulse={w(2, 'center')} color={GRN} />
          <Seg t1={0.3} t2={0.52} color={f >= s2 ? OK : '#f59f0a'} width={14} start={w(1, 'side')} dur={14} />
          <ArcLine t1={0.3} t2={0.52} color={f >= s2 ? OK : '#f59f0a'} width={16} start={w(1, 'empty')} dur={30} opacity={g} />
          {HIT.map((t, i) => (
            <Dot key={i} t={t} start={s1} />
          ))}
        </Stage>
        <Label x={1000} y={200} size={60} weight={900} color="#c27a00" start={w(1, 'cuts')} end={s2}>side + empty arc</Label>
        <Label x={1000} y={200} size={60} weight={900} color={OK} start={w(2, 'less')}>less than half</Label>
        <Label x={1000} y={300} size={52} weight={800} color={OK} start={w(2, 'inside')}>center stays inside</Label>
      </Win>
      {/* L3: a side whose arc is more than half */}
      <Win from={s3} to={s4}>
        <Stage>
          <CircleBase />
          <Hex ts={MISS} start={s3} dur={4} />
          <CenterDot pulse={w(3, 'center')} color={RED} />
          <Seg t1={0.44} t2={1.05} color={RED} width={14} start={w(3, 'one')} dur={14} />
          <ArcLine t1={0.44} t2={1.05} color={RED} width={16} start={w(3, 'empty')} dur={34} />
          {MISS.map((t, i) => (
            <Dot key={i} t={t} start={s3} />
          ))}
        </Stage>
        <Label x={1000} y={200} size={60} weight={900} color={RED} start={w(3, 'more')}>more than half</Label>
        <Label x={1000} y={300} size={52} weight={800} color={RED} start={w(3, 'cuts')}>center cut off</Label>
      </Win>
      {/* L4-L5: a miss = all six in one half */}
      <Win from={s4}>
        <Stage>
          <CircleBase />
          <SectorFill t1={0} t2={0.5} color={RED} start={w(4, 'one')} fillOpacity={0.14} />
          <Hex ts={MISS} start={s4} dur={4} />
          <CenterDot />
          {MISS.map((t, i) => (
            <Dot key={i} t={t} start={s4} />
          ))}
        </Stage>
        <Chip x={1000} y={200} bg={RED} soft size={52} start={w(4, 'all')}>{'miss = all 6 in one half'}</Chip>
        <Stage>
          <circle cx={OP.cx} cy={OP.cy} r={OP.R} fill="#fff" stroke={C.ink} strokeWidth={6} opacity={ease(f, s5 + 10, 12)} />
          {f >= s5 + 10 && (
            <g opacity={ease(f, s5 + 10, 12)}>
              <path d={`M ${cp(OP, 0.1)[0]} ${cp(OP, 0.1)[1]} L ${cp(OP, 0.6)[0]} ${cp(OP, 0.6)[1]}`} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              <circle cx={OP.cx} cy={OP.cy} r={10} fill={C.ink} />
              <circle cx={cp(OP, 0.1)[0]} cy={cp(OP, 0.1)[1]} r={14} fill={VIO} stroke="#fff" strokeWidth={4} />
              <circle cx={cp(OP, 0.6)[0]} cy={cp(OP, 0.6)[1]} r={14} fill={VIO} stroke="#fff" strokeWidth={4} />
            </g>
          )}
        </Stage>
        <Label x={OP.cx} y={OP.cy + OP.R + 24} size={52} weight={900} color={MUT} center start={w(5, 'zero', -20)}>chance 0</Label>
        <Label x={OP.cx} y={OP.cy - OP.R - 74} size={48} weight={800} color={MUT} center start={w(5, 'exactly')}>exactly half</Label>
      </Win>
    </>
  );
};

// ---------- scene: sol1-leader ----------
const MINI_BASE = [0.05, 0.22, 0.38, 0.58, 0.74, 0.9];
const MINI_C: Circ[] = MINI_BASE.map((_, k) => ({ cx: 1130 + (k % 3) * 310, cy: k < 3 ? 520 : 725, R: 88 }));
const SolLeader: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const lead = w(1, 'leader', 0, 1);
  const half = [0.07, 0.16, 0.24, 0.33, 0.41];
  const dropAt = [w(3, 'one', 0, 1), ...half.slice(1).map((_, k) => mix(w(4, 'multiply'), w(4, 'times', -10), k, 4))];
  const fills = [w(3, 'two'), ...dropAt.slice(1).map((d) => d + 8)];
  const lp = cp(MAIN, 0, -0);
  return (
    <>
      <Stage>
        <CircleBase />
        <CenterDot />
      </Stage>
      <Eq x={1000} y={120} start={w(0, 'how')} tex={T`P(\text{all 6 in one half}) =\; ?`} size={56} />
      {/* L0-L1: the crowd, the arrow across the empty side, the leader */}
      <Win from={0} to={L(2)}>
        <Stage>
          {CROWD.map((t, i) => (
            <Dot key={i} t={t} color={i === 0 ? GRN : VIO} start={w(0, 'crowd') + i * 4} />
          ))}
          <ArcArrow t1={0.41} t2={1.0} color="#f59f0a" start={w(1, 'going')} dur={40} dr={-26} end={L(2)} />
          <Dot t={0} color={GRN} start={w(0, 'crowd')} pulse={lead} />
        </Stage>
        <Chip x={lp[0] + 220} y={lp[1] - 62} bg={GRN} size={48} center start={lead}>leader</Chip>
      </Win>
      {/* L2-L5: the green point leads; the others must land in its half */}
      <Win from={L(2)} to={L(6)}>
        <Stage>
          <SectorFill t1={0} t2={0.5} color={GRN} start={w(2, 'next')} />
          <Dot t={0} color={GRN} start={w(2, 'green')} />
          <Dot t={half[0]} start={dropAt[0]} drop />
          {half.slice(1).map((t, i) => (
            <Dot key={t} t={t} start={dropAt[i + 1]} drop />
          ))}
        </Stage>
        {half.map((t, i) => (
          <Label key={t} x={cp(MAIN, t, 62)[0] + 6} y={cp(MAIN, t, 62)[1] - 28} size={48} weight={900} color={GRN} center start={i === 0 ? w(3, 'two', 6) : dropAt[i] + 10} end={L(6)}>
            1/2
          </Label>
        ))}
      </Win>
      <Prod x={1000} y={250} slotsAt={w(3, 'five')} fills={fills} end={w(8, 'six', 0, 1)} result={{ tex: T`= \dfrac{1}{32}`, at: w(4, 'thirty') }} />
      <EqSplit x={1000} y={250} parts={[[T`6 \times \dfrac{1}{32}`, w(8, 'six', 0, 1)]]} color={GRN} />
      {/* six leader pictures */}
      <Stage>
        {MINI_C.map((c, k) => (
          <Mini key={k} k={k} c={c} base={MINI_BASE[k]} start={mix(w(5, 'any'), w(5, 'leader'), k, 6)} />
        ))}
      </Stage>
      {MINI_C.map((c, k) => (
        <Chip key={k} x={c.cx} y={c.cy - 33} w={140} bg={GRN} size={48} center start={mix(w(8, 'cases'), w(8, 'add'), k, 6)}>
          1/32
        </Chip>
      ))}
      {/* L6-L7: one big empty gap, exactly one leader */}
      <Win from={L(6)}>
        <Stage>
          <ArcLine t1={0.41} t2={1.0} color="#fff" width={14} start={w(6, 'big')} dur={1} />
          <ArcLine t1={0.41} t2={1.0} color={GREY} width={12} dash="22 24" start={w(6, 'big')} dr={0} />
          {CROWD.map((t, i) => (
            <Dot key={i} t={t} color={i === 0 ? GRN : VIO} start={L(6)} />
          ))}
          <ArcArrow t1={0.41} t2={1.0} color="#f59f0a" start={w(7, 'only')} dur={46} dr={-26} />
          <Dot t={0} color={GRN} start={0} pulse={w(7, 'one', 0, 1)} />
        </Stage>
        <Label x={MAIN.cx} y={365} size={52} weight={900} color={GREY} center start={w(6, 'gap')}>big empty gap</Label>
        <Label x={MAIN.cx} y={500} size={48} weight={900} color={GRN} center start={w(7, 'exactly')}>exactly one leader</Label>
      </Win>
    </>
  );
};

// ---------- scene: sol1-answer ----------
const Bar: React.FC<{ x: number; y: number; showAt: number; redAt: number; greenAt: number[] }> = ({ x, y, showAt, redAt, greenAt }) => {
  const f = useCurrentFrame();
  if (f < showAt) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 4, opacity: ease(f, showAt, 10) }}>
      {range(16).map((i) => {
        const red = i < 3 && f >= redAt;
        const green = i >= 3 && f >= greenAt[i - 3];
        return <div key={i} style={{ width: 50, height: 74, borderRadius: 8, background: red ? RED : green ? OK : '#e8eaf1', border: '3px solid #fff', boxSizing: 'border-box' }} />;
      })}
    </div>
  );
};
const SolAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const thirteen = w(3, 'thirteen');
  return (
    <>
      <Win from={0} to={thirteen}>
        <Fig ts={CROWD} start={2} tint={RED} hexColor={RED} />
      </Win>
      <Win from={thirteen}>
        <Fig ts={HIT} start={thirteen} tint={OK} hexColor={OK} />
      </Win>
      <EqSplit x={1000} y={130} end={L(2)} color={C.ink} lastColor={RED} parts={[[T`\dfrac{6}{32}`, w(0, 'six')], [T`= \dfrac{3}{16}`, w(0, 'three')]]} />
      <Chip x={1320} y={170} bg={RED} size={52} start={w(0, 'miss')} end={L(2)}>miss</Chip>
      <Bar x={1000} y={330} showAt={w(1, 'but')} redAt={w(1, 'miss')} greenAt={range(13).map((i) => thirteen + i * 2)} />
      <Label x={1000} y={420} size={48} weight={900} color={RED} start={w(1, 'miss')} end={L(3)}>miss</Label>
      <EqSplit x={1000} y={130} color={C.ink} lastColor={OK} parts={[[T`\dfrac{16}{16}`, w(2, 'sixteen')], [T`{} -  \dfrac{3}{16}`, w(2, 'three')], [T`=\; ?`, w(2, 'probability'), thirteen], [T`= \dfrac{13}{16}`, thirteen]]} end={INF} />
      <ChoiceRow x={1000} y={600} start={(i) => w(2, 'take') + i * 6} ok={{ i: 4, at: thirteen }} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- scene: sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const jump = w(8, 'same');
  const lines = f >= jump ? LINES2 : LINES;
  const one = LINES[2];
  const flip = w(1, 'flip');
  const land = w(1, 'point');
  const coinSpin = f >= flip && f < land ? Math.abs(Math.cos((f - flip) * 0.45)) : 1;
  const coinText = f >= land ? 'H' : '';
  const win = Math.max(0, Math.min(11, Math.floor((f - w(6, 'row')) / 6)));
  const inWindow = (idx: number) => (idx - win + 12) % 12 < 6;
  const stepping = f >= w(6, 'row') && f < L(7);
  const ghostAt = w(5, 'half');
  return (
    <>
      <Stage>
        <CircleBase />
        {/* L4-L5 half: the six chosen ends in a row */}
        <SectorFill t1={0.16} t2={0.66} color={RED} start={w(4, 'fit')} end={w(6, 'there')} fillOpacity={0.14} />
        <Hex ts={FLIP_HIT} start={w(3, 'each')} end={w(4, 'when')} tint={OK} color={OK} width={9} dur={40} />
        <Hex ts={FLIP_MISS} start={w(4, 'fit')} end={w(6, 'there')} tint={RED} color={RED} width={9} dur={30} />
        <Hex ts={FLIP_HIT} start={w(7, 'center')} end={w(8, 'same')} tint={OK} color={OK} width={9} dur={30} />
        {/* the six lines through the center */}
        {lines.map((a, i) => {
          const isOne = i === 2 && f >= w(1, 'each') && f < w(3, 'six');
          const dim = f >= w(1, 'each') && f < w(3, 'six') && !isOne ? 0.14 : 1;
          return <ThruLine key={`${f >= jump ? 'b' : 'a'}${i}`} a={a} start={f >= jump ? jump + i * 2 : mix(w(0, 'draw'), w(0, 'center'), i, 6)} color={isOne ? '#f59f0a' : GREY} width={isOne ? 9 : 6} opacity={dim} dur={f >= jump ? 8 : 18} />;
        })}
        <CenterDot />
        {/* L1-L2: one line, a coin, one end gets the point */}
        <Glow t={one} start={w(1, 'two')} end={w(3, 'six')} />
        <Glow t={one + 0.5} start={w(1, 'two')} end={w(3, 'six')} />
        <Dot t={one} start={land} end={w(3, 'six')} />
        {/* L3: all six coins land */}
        {FLIP_HIT.map((t, i) => (
          <Dot key={`h${i}`} t={t} start={mix(w(3, 'six', 8), w(3, 'ways'), i, 6)} end={w(4, 'when')} drop />
        ))}
        {FLIP_HIT.map((t, i) => (
          <Dot key={`c${i}`} t={t} start={w(7, 'center')} end={jump} />
        ))}
        {/* L4-L5: six ends in a row (a miss) */}
        {FLIP_MISS.map((t, i) => (
          <Dot key={`m${i}`} t={t} color={RED} start={w(4, 'six', 0) + i * 3} end={w(6, 'there')} />
        ))}
        {FLIP_MISS.map((t, i) => (
          <Glow key={`g${i}`} t={t} color="#f59f0a" r={26} start={mix(w(5, 'just'), w(5, 'each'), i, 6)} end={w(6, 'there')} />
        ))}
        {LINES.map((a, i) => {
          const other = FLIP_MISS.includes(a) ? a + 0.5 : a;
          const ghost = ((other % 1) + 1) % 1;
          return <GhostEnd key={i} t={ghost} start={ghostAt + i * 3} end={w(6, 'there')} />;
        })}
        {/* L6: twelve ends, a window of six steps round */}
        {ENDS12.map((t, idx) => (
          <Dot key={`e${idx}`} t={t} r={14} color={stepping && inWindow(idx) ? RED : '#8d9ab3'} start={w(6, 'twelve')} end={w(7, 'sixty')} />
        ))}
        {stepping && (
          <SectorFill t1={ENDS12[win] - 0.012} t2={ENDS12[win] - 0.012 + 0.5 + 0.0} color={RED} start={w(6, 'row')} end={L(7)} fillOpacity={0.1} />
        )}
      </Stage>
      {/* right panel */}
      <Label x={1000} y={150} size={60} weight={900} start={w(0, 'six')} end={w(1, 'each')}>6 random lines</Label>
      <Label x={1000} y={150} size={60} weight={900} start={w(1, 'each')} end={w(2, 'is')}>one line, two ends</Label>
      {f >= w(1, 'flip') && f < w(3, 'six') && (
        <div style={{ position: 'absolute', left: 1010, top: 270, width: 140, height: 140, borderRadius: 999, background: '#f59f0a', border: '8px solid #fff', boxShadow: '0 6px 20px rgba(30,40,80,0.2)', transform: `scaleY(${Math.max(0.08, coinSpin)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: '#fff' }}>
          {coinText}
        </div>
      )}
      <Label x={1000} y={450} size={56} weight={900} color={GRN} start={w(1, 'flip')} end={w(3, 'six')}>flip a coin</Label>
      <Label x={1000} y={540} size={56} weight={900} color={VIO} start={w(2, 'likely')} end={w(3, 'six')}>equally likely ends</Label>
      <EqSplit x={1000} y={210} parts={range(6).map((i): Part => [i === 0 ? '2' : T`{} \times 2`, mix(w(3, 'two'), w(3, 'each'), i, 6)])} end={w(4, 'when')} />
      <EqSplit x={1000} y={360} parts={[[T`= 2^6`, w(3, 'sixth')], [T`= 64`, w(3, 'sixty')]]} end={w(4, 'when')} />
      <Chip x={1000} y={560} bg={OK} size={52} start={w(3, 'all')} end={w(4, 'when')}>all equally likely</Chip>
      <Chip x={1000} y={200} bg={RED} size={56} start={w(4, 'miss')} end={w(6, 'there')}>miss</Chip>
      <Label x={1000} y={300} size={52} weight={800} color={RED} start={w(4, 'fit')} end={w(6, 'there')}>6 points in one half</Label>
      <Label x={1000} y={410} size={52} weight={800} color="#c27a00" start={w(5, 'just')} end={w(6, 'there')}>1 end of each line</Label>
      <Chip x={1000} y={510} bg="#c27a00" soft size={52} start={w(5, 'row')} end={w(6, 'there')}>6 ends in a row</Chip>
      <Label x={1000} y={160} size={56} weight={800} color={MUT} start={w(6, 'twelve')} end={w(7, 'sixty')}>12 ends</Label>
      <Chip x={1000} y={260} bg={RED} size={56} start={w(6, 'row')} end={w(6, 'misses')}>{`misses so far: ${Math.min(12, win + 1)}`}</Chip>
      <Chip x={1000} y={260} bg={RED} size={56} start={w(6, 'misses')} end={w(7, 'sixty')}>12 misses</Chip>
      <EqSplit x={1000} y={200} parts={[[T`64`, w(7, 'sixty')], [T`{} -  12`, w(7, 'twelve')], [T`= 52`, w(7, 'fifty')]]} lastColor={OK} end={w(8, 'fifty')} />
      <EqSplit x={1000} y={200} parts={[[T`\dfrac{52}{64}`, w(8, 'fifty')], [T`= \dfrac{13}{16}`, w(8, 'thirteen')]]} lastColor={OK} />
      <Chip x={1000} y={400} bg={VIO} soft size={52} start={jump}>any 6 lines: 12 misses</Chip>
      <Chip x={1000} y={560} bg={GRN} soft size={52} start={w(9, 'twin')}>equal twins? flip coins</Chip>
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};
const GhostEnd: React.FC<{ t: number; start: number; end: number }> = ({ t, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8);
  if (o <= 0) return null;
  const p = cp(MAIN, t);
  return <circle cx={p[0]} cy={p[1]} r={13} fill="#fff" stroke="#8d9ab3" strokeWidth={5} opacity={o} />;
};

// ---------- scene: traps ----------
const TCirc: React.FC<{ c: Circ; ts: number[]; half?: boolean; tri?: boolean; start: number }> = ({ c, ts, half = false, tri = false, start }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start, 12)}>
      <circle cx={c.cx} cy={c.cy} r={c.R} fill="#fff" stroke={C.ink} strokeWidth={5} />
      {half && <path d={sectorPath(c, 0, 0.5)} fill={RED} fillOpacity={0.2} stroke={RED} strokeWidth={4} />}
      {tri && <polygon points={ts.map((t) => cp(c, t).join(',')).join(' ')} fill={RED} fillOpacity={0.15} stroke={RED} strokeWidth={5} strokeLinejoin="round" />}
      <circle cx={c.cx} cy={c.cy} r={7} fill={C.ink} />
      {ts.map((t) => {
        const p = cp(c, t);
        return <circle key={t} cx={p[0]} cy={p[1]} r={8} fill={tri ? RED : VIO} />;
      })}
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = 890;
  const H = 340;
  const pos = { A: [60, 120], C: [970, 120], B: [60, 480], D: [970, 480] } as const;
  const cC: Circ = { cx: pos.C[0] + 810, cy: pos.C[1] + 76, R: 54 };
  const cB: Circ = { cx: pos.B[0] + 810, cy: pos.B[1] + 76, R: 54 };
  const cD: Circ = { cx: pos.D[0] + 810, cy: pos.D[1] + 76, R: 54 };
  const tag = (k: 'A' | 'B' | 'C' | 'D', label: string, start: number, ls: number) => (
    <>
      <Chip x={pos[k][0] + 28} y={pos[k][1] + 24} w={70} bg={RED} size={48} start={start}>{k}</Chip>
      <Label x={pos[k][0] + 118} y={pos[k][1] + 30} size={48} weight={900} color={RED} start={ls}>{label}</Label>
    </>
  );
  const cards = L(5);
  return (
    <>
      <Win from={0} to={cards}>
        <Card x={pos.A[0]} y={pos.A[1]} w={W} h={H} start={0} />
        <Card x={pos.C[0]} y={pos.C[1]} w={W} h={H} start={L(1)} />
        <Card x={pos.B[0]} y={pos.B[1]} w={W} h={H} start={L(3)} />
        <Card x={pos.D[0]} y={pos.D[1]} w={W} h={H} start={L(4)} />
        {/* A */}
        {tag('A', "that's the MISS", 0, w(0, 'miss'))}
        <Eq x={pos.A[0] + 34} y={pos.A[1] + 150} start={w(0, 'three')} tex={T`\text{miss} = \dfrac{3}{16}`} size={64} color={RED} />
        <Strike x1={pos.A[0] + 24} y1={pos.A[1] + 20} x2={pos.A[0] + 104} y2={pos.A[1] + 90} start={w(0, 'forget')} />
        {/* C */}
        {tag('C', 'five points, not six', L(1), w(1, 'five'))}
        <Eq x={pos.C[0] + 34} y={pos.C[1] + 150} start={w(2, 'five', 0, 1)} tex={T`5 \times \dfrac{1}{16} = \dfrac{5}{16}`} size={56} color={RED} />
        <Eq x={pos.C[0] + 475} y={pos.C[1] + 150} start={w(2, 'that')} tex={T`1 - \dfrac{5}{16} = \dfrac{11}{16}`} size={56} color={RED} />
        <Stage>
          <TCirc c={cC} ts={[0.06, 0.15, 0.24, 0.33, 0.42]} half start={w(1, 'five')} />
        </Stage>
        <Strike x1={pos.C[0] + 24} y1={pos.C[1] + 20} x2={pos.C[0] + 104} y2={pos.C[1] + 90} start={w(2, 'that', 30)} />
        {/* B */}
        {tag('B', 'only four points', L(3), w(3, 'four'))}
        <Eq x={pos.B[0] + 34} y={pos.B[1] + 150} start={w(3, 'four', 0, 1)} tex={T`4 \times \dfrac{1}{8} = \dfrac{1}{2}`} size={56} color={RED} />
        <Eq x={pos.B[0] + 475} y={pos.B[1] + 150} start={w(3, 'eight', 12)} tex={T`1 - \dfrac{1}{2} = \dfrac{1}{2}`} size={56} color={RED} />
        <Stage>
          <TCirc c={cB} ts={[0.08, 0.2, 0.32, 0.44]} half start={w(3, 'four')} />
        </Stage>
        <Strike x1={pos.B[0] + 24} y1={pos.B[1] + 20} x2={pos.B[0] + 104} y2={pos.B[1] + 90} start={w(3, 'eight', 30)} />
        {/* D */}
        {tag('D', "a triangle's miss", L(4), w(4, 'triangle'))}
        <Eq x={pos.D[0] + 34} y={pos.D[1] + 150} start={w(4, 'three', 0, 1)} tex={T`3 \times \dfrac{1}{4} = \dfrac{3}{4}`} size={56} color={RED} />
        <Stage>
          <TCirc c={cD} ts={[0.05, 0.2, 0.4]} tri start={w(4, 'triangle')} />
        </Stage>
        <Strike x1={pos.D[0] + 24} y1={pos.D[1] + 20} x2={pos.D[0] + 104} y2={pos.D[1] + 90} start={w(4, 'four', 10, 1)} />
      </Win>
      {/* L5 */}
      <Win from={cards}>
        <Label x={300} y={230} size={72} weight={900} start={w(5, 'how')}>1. How many points?</Label>
        <Label x={300} y={400} size={72} weight={900} start={w(5, 'do')}>2. Hit or miss?</Label>
        <Tick x={180} y={235} start={w(5, 'how', 20)} size={72} />
        <Tick x={180} y={405} start={w(5, 'miss', 6)} size={72} />
      </Win>
    </>
  );
};

// ---------- scenes: variant ----------
const VarCard: React.FC<{ scene: Scene; small?: boolean }> = ({ scene, small = false }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const p = ease(f, 0, 14);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 150, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 34px', fontSize: 52, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      Eight points are chosen at random on a circle. What is the probability that <Mark on={small ? 0 : w(1, 'center')}>the center lies inside the octagon</Mark>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  return (
    <>
      <Stage>
        <CircleBase />
        <Hex ts={OCT} start={w(0, 'octagon')} dur={40} />
        <CenterDot pulse={w(1, 'center')} />
        {OCT.map((t, i) => (
          <Dot key={i} t={t} start={mix(w(0, 'eight'), w(0, 'circle'), i, 8)} drop />
        ))}
      </Stage>
      <VarCard scene={scene} />
      <Label x={640} y={455} size={96} weight={900} color={VIO} start={w(1, 'center', 6)}>?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard scene={scene} small />
    <Fig c={PAUSEC} ts={OCT} start={0} />
    <Countdown scene={scene} seconds={5} x={270} y={560} tick={TICK} />
  </>
);

// ---------- scene: variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const all = w(0, 'all');
  const sevens = range(7).map((i) => mix(w(1, 'seven'), w(1, 'half'), i, 7));
  const hit = w(3, 'take');
  return (
    <>
      <Win from={0} to={all}>
        <Fig ts={OCT} start={0} />
      </Win>
      <Win from={all} to={hit}>
        <Stage>
          <CircleBase />
          <SectorFill t1={OCT_CROWD[0]} t2={OCT_CROWD[0] + 0.5} color={GRN} start={w(0, 'half')} fillOpacity={0.14} />
          <CenterDot />
          {OCT_CROWD.map((t, i) => (
            <Dot key={i} t={t} color={i === 0 ? GRN : VIO} start={i === 0 ? w(0, 'eight') : mix(w(0, 'eight'), w(0, 'one'), i - 1, 7)} drop={i > 0} />
          ))}
        </Stage>
      </Win>
      <Win from={hit}>
        <Fig ts={OCT} start={hit} tint={OK} hexColor={OK} />
      </Win>
      <Chip x={1000} y={130} bg={RED} soft size={52} start={all} end={L(2)}>{'miss = all 8 in one half'}</Chip>
      <Prod x={1000} y={240} slotsAt={w(1, 'the', 4)} fills={sevens} tight end={L(2)} />
      <EqSplit x={1000} y={440} parts={[[T`= \dfrac{1}{128}`, w(1, 'over')]]} end={L(2)} />
      <EqSplit x={1000} y={200} parts={[[T`8 \times \dfrac{1}{128}`, w(2, 'eight')], [T`= \dfrac{8}{128}`, w(2, 'eight', 0, 1)], [T`= \dfrac{1}{16}`, w(2, 'sixteen')]]} end={L(3)} />
      <EqSplit x={1000} y={200} lastColor={OK} parts={[[T`1 - \dfrac{1}{16}`, w(3, 'take')], [T`=\; ?`, w(3, 'probability'), w(4, 'fifteen')], [T`= \dfrac{15}{16}`, w(4, 'fifteen')]]} />
      <Label x={1000} y={400} size={56} weight={900} color={OK} start={w(4, 'fifteen')}>the center is inside</Label>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- scene: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  return (
    <>
      <Stage>
        <CircleBase />
        <SectorFill t1={0} t2={0.5} color={GRN} start={w(0, 'points')} fillOpacity={0.14} />
        <CenterDot />
        {CROWD.map((t, i) => (
          <Dot key={i} t={t} color={i === 0 ? GRN : VIO} start={i * 3} pulse={i === 0 ? w(0, 'leads') : undefined} />
        ))}
      </Stage>
      <Chip x={MAIN.cx + 220} y={108} bg={GRN} size={48} center start={w(0, 'exactly')}>leader</Chip>
      <Label x={1000} y={200} size={64} weight={900} color={GRN} start={w(0, 'exactly')}>exactly one leads</Label>
      <Eq x={1000} y={330} start={w(1, 'find')} tex={T`\text{chance one point leads}`} size={56} color={GRN} />
      <Eq x={1000} y={440} start={w(1, 'add')} tex={T`\times \text{ number of points}`} size={56} color={VIO} />
      <Eq x={1000} y={550} start={w(1, 'miss')} tex={T`= \text{miss}`} size={56} color={RED} />
      <SignOff start={at(scene, 2, 0.1)} text="Try the variant again!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-half': SolHalf,
  'sol1-leader': SolLeader,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hoop with six points and the hexagon, a big "?" on the center. No answer.
export const Thumb: React.FC = () => {
  const c: Circ = { cx: 330, cy: 330, R: 250 };
  const pts = [...HIT].sort((a, b) => a - b).map((t) => cp(c, t));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Trapped', <span key="t" style={{ color: RED }}>Inside?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: 660, height: 660 }}>
          <circle cx={c.cx} cy={c.cy} r={c.R} fill="#e0f2fe" stroke="#38bdf8" strokeWidth={18} />
          <polygon points={pts.map((q) => q.join(',')).join(' ')} fill={VIO} fillOpacity={0.12} stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
          {pts.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={24} fill={RED} stroke="#fff" strokeWidth={6} />
          ))}
          <circle cx={c.cx} cy={c.cy} r={52} fill={VIO} stroke="#fff" strokeWidth={8} />
          <text x={c.cx} y={c.cy + 2} fontSize={80} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
