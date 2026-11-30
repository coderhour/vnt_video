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

export const SLUG = '2026-11-29-no-block-twice';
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
const STREET = '#c9ccd1';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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

// ---------- the street grid ----------
type G = { ox: number; oy: number; s: number };
const MAIN: G = { ox: 300, oy: 800, s: 1 };
const INTRO_G: G = { ox: 636, oy: 660, s: 1.2 };
const gx = (g: G, x: number) => g.ox + 180 * g.s * x;
const gy = (g: G, y: number) => g.oy - 180 * g.s * y;
const lerpG = (a: G, b: G, k: number): G => ({ ox: a.ox + (b.ox - a.ox) * k, oy: a.oy + (b.oy - a.oy) * k, s: a.s + (b.s - a.s) * k });

type E = [number, number, 'R' | 'U']; // block from corner (x, y) going right or up
const eps = (g: G, e: E) => {
  const [x, y, d] = e;
  const x1 = gx(g, x), y1 = gy(g, y);
  const x2 = d === 'R' ? gx(g, x + 1) : x1;
  const y2 = d === 'U' ? gy(g, y + 1) : y1;
  return { x1, y1, x2, y2, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 };
};
/** Blocks of a route that starts at corner `from`. */
const blocksOf = (route: string, from: [number, number] = [0, 0]): E[] => {
  let [x, y] = from;
  return route.split('').map((c) => {
    const e: E = [x, y, c as 'R' | 'U'];
    if (c === 'R') x++; else y++;
    return e;
  });
};
const cornersOf = (route: string, from: [number, number] = [0, 0]) => {
  let [x, y] = from;
  const p: [number, number][] = [[x, y]];
  for (const c of route) {
    if (c === 'R') x++; else y++;
    p.push([x, y]);
  }
  return p;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const Streets: React.FC<{ g: G; w?: number; dot?: number; labels?: boolean; lsz?: number; o?: number }> = ({ g, w = 10, dot = 12, labels = true, lsz = 56, o = 1 }) => {
  const es: E[] = [];
  for (let y = 0; y <= 2; y++) for (let x = 0; x < 3; x++) es.push([x, y, 'R']);
  for (let x = 0; x <= 3; x++) for (let y = 0; y < 2; y++) es.push([x, y, 'U']);
  return (
    <g opacity={o}>
      {es.map((e, i) => {
        const p = eps(g, e);
        return <line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke={STREET} strokeWidth={w} strokeLinecap="round" />;
      })}
      {dot > 0 && range(4).flatMap((x) => range(3).map((y) => <circle key={`${x}${y}`} cx={gx(g, x)} cy={gy(g, y)} r={dot} fill="#b4b8c0" />))}
      {labels && (
        <>
          <text x={gx(g, 0) - 24} y={gy(g, 0) + lsz * 0.95} fontSize={lsz} fontWeight={900} fill={C.ink} textAnchor="end">A</text>
          <text x={gx(g, 3) + 24} y={gy(g, 2) - lsz * 0.45} fontSize={lsz} fontWeight={900} fill={C.ink}>B</text>
        </>
      )}
    </g>
  );
};

const Head: React.FC<{ x: number; y: number; ang: number; size: number; color: string }> = ({ x, y, ang, size, color }) => (
  <polygon points={`${size},0 ${-size * 0.7},${-size * 0.85} ${-size * 0.7},${size * 0.85}`} fill="#fff" stroke={color} strokeWidth={3} strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${ang})`} />
);

/** A route drawn block by block (`rev`: from the far end). `arrow`: 1 = travelling A→B (right/up), -1 = B→A (left/down); `flipAt` turns -1 into 1. */
const Route: React.FC<{
  g: G; route: string; color: string; from?: [number, number]; start?: number; step?: number; dur?: number; off?: number; w?: number; o?: number;
  end?: number; rev?: boolean; arrow?: 1 | -1; flipAt?: number; upTo?: number;
}> = ({ g, route, color, from = [0, 0], start = 0, step = 14, dur = 12, off = 0, w = 14, o = 1, end = INF, rev = false, arrow, flipAt = INF, upTo }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bl = blocksOf(route, from);
  const n = bl.length;
  const last = upTo ?? n;
  const fade = 1 - ease(f, end - 8, 8);
  return (
    <g opacity={o * fade} transform={`translate(${off} ${-off})`}>
      {bl.slice(0, last).map((e, i) => {
        const j = rev ? n - 1 - i : i;
        const p = ease(f, start + j * step, dur);
        if (p <= 0) return null;
        const q = eps(g, e);
        const [ax, ay, bx, by] = rev ? [q.x2, q.y2, q.x1, q.y1] : [q.x1, q.y1, q.x2, q.y2];
        return <line key={i} x1={ax} y1={ay} x2={ax + (bx - ax) * p} y2={ay + (by - ay) * p} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
      {arrow !== undefined && bl.slice(0, last).map((e, i) => {
        const j = rev ? n - 1 - i : i;
        const p = ease(f, start + j * step + dur * 0.6, 8);
        if (p <= 0) return null;
        const q = eps(g, e);
        const base = e[2] === 'R' ? 0 : -90;
        const rot = base + (arrow === -1 ? 180 * (1 - ease(f, flipAt, 14)) : 0);
        return <g key={`a${i}`} opacity={p}><Head x={q.mx} y={q.my} ang={rot} size={w * 1.25} color={color} /></g>;
      })}
    </g>
  );
};

/** Halo on one block (a pulse when `pulse`). */
const Glow: React.FC<{ g: G; e: E; color: string; start: number; end?: number; w?: number; pulse?: boolean }> = ({ g, e, color, start, end = INF, w = 30, pulse = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = eps(g, e);
  const a = ease(f, start, 8) * (1 - ease(f, end - 8, 8)) * (pulse ? 0.35 + 0.35 * Math.abs(Math.sin((f - start) / 6)) : 0.5);
  return <line x1={q.x1} y1={q.y1} x2={q.x2} y2={q.y2} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={a} />;
};

/** A red cross on one block. */
const Cross: React.FC<{ g: G; e: E; start: number; end?: number; r?: number; color?: string }> = ({ g, e, start, end = INF, r = 18, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = eps(g, e);
  const p = pop(f, start);
  return (
    <g transform={`translate(${q.mx} ${q.my}) scale(${Math.min(1.15, p)})`} opacity={1 - ease(f, end - 6, 6)} stroke={color} strokeWidth={9} strokeLinecap="round">
      <line x1={-r} y1={-r} x2={r} y2={r} />
      <line x1={-r} y1={r} x2={r} y2={-r} />
    </g>
  );
};

const Ring: React.FC<{ x: number; y: number; r: number; color: string; start: number; end?: number }> = ({ x, y, r, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return <circle cx={x} cy={y} r={r * (1.5 - 0.5 * p)} fill="none" stroke={color} strokeWidth={8} opacity={p * (1 - ease(f, end - 8, 8))} />;
};

/** The roadwork barrier on the closed block (corners (1,1)-(1,2)). */
const CLOSED: E = [1, 1, 'U'];
const Barrier: React.FC<{ g: G; start: number }> = ({ g, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const q = eps(g, CLOSED);
  const p = ease(f, start, 12);
  return (
    <g opacity={p}>
      <line x1={q.x1} y1={q.y1} x2={q.x2} y2={q.y2} stroke={RED} strokeWidth={14} strokeDasharray="16 12" strokeLinecap="butt" />
      <g transform={`translate(${q.mx} ${q.my}) scale(${0.6 + 0.4 * pop(f, start)})`}>
        <line x1={-34} y1={14} x2={-42} y2={46} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <line x1={34} y1={14} x2={42} y2={46} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <rect x={-52} y={-16} width={104} height={32} rx={8} fill="#fff" stroke={RED} strokeWidth={5} />
        {[-36, -12, 12, 36].map((x) => <line key={x} x1={x - 7} y1={13} x2={x + 7} y2={-13} stroke={RED} strokeWidth={9} />)}
      </g>
    </g>
  );
};

// ---------- mini grids and count bubbles ----------
const MW = 108, MH = 72; // mini grid, 36 px per block
const Mini: React.FC<{
  x: number; y: number; route: string; color: string; start?: number; recolor?: [number, string]; ring?: [number, string];
  strike?: number; tick?: number; dim?: number; end?: number;
}> = ({ x, y, route, color, start = 0, recolor, ring, strike, tick, dim = 1, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g: G = { ox: x, oy: y + MH, s: 0.2 };
  const col = recolor && f >= recolor[0] ? recolor[1] : color;
  const rp = ring && f >= ring[0] ? pop(f, ring[0]) : 0;
  const sp = strike !== undefined && f >= strike ? ease(f, strike, 8) : 0;
  return (
    <g opacity={ease(f, start, 8) * dim * (1 - ease(f, end - 7, 7))}>
      <rect x={x - 12} y={y - 12} width={MW + 24} height={MH + 24} rx={14} fill="#fff" stroke={rp > 0 ? ring![1] : '#dfe3ec'} strokeWidth={rp > 0 ? 6 : 2} />
      <Streets g={g} w={4} dot={0} labels={false} />
      <Route g={g} route={route} color={col} start={-100} step={0} dur={1} w={8} />
      {sp > 0 && (
        <g stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={sp}>
          <line x1={x - 4} y1={y - 4} x2={x + MW + 4} y2={y + MH + 4} />
          <line x1={x - 4} y1={y + MH + 4} x2={x + MW + 4} y2={y - 4} />
        </g>
      )}
      {tick !== undefined && f >= tick && (
        <g transform={`translate(${x + MW + 2} ${y - 2}) scale(${Math.min(1.1, pop(f, tick))})`}>
          <circle r={19} fill={OK} />
          <path d="M-9 0 L-3 7 L10 -7" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

const Bubble: React.FC<{ x: number; y: number; value: number; vAt?: number; glow?: [number, number]; start?: number }> = ({ x, y, value, vAt = INF, glow, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const has = f >= vAt;
  const gl = glow && f >= glow[0] && f < glow[1] ? 0.5 + 0.5 * Math.abs(Math.sin((f - glow[0]) / 6)) : 0;
  return (
    <g opacity={ease(f, start, 8)}>
      {gl > 0 && <circle cx={x} cy={y} r={42} fill="none" stroke={AMB} strokeWidth={8} opacity={gl} />}
      <circle cx={x} cy={y} r={32} fill={has ? OK : '#fff'} stroke={has ? OK : '#c4c9d6'} strokeWidth={4} strokeDasharray={has ? undefined : '8 6'} transform={has ? `translate(${x} ${y}) scale(${Math.min(1.15, pop(f, vAt))}) translate(${-x} ${-y})` : undefined} />
      {has && <text x={x} y={y + 2} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{value}</text>}
    </g>
  );
};

// the ten routes out, in the order of the lesson (counts match the spoken ones)
const ROW1 = ['UURRR', 'URURR', 'URRUR', 'URRRU'];
const ROW2 = ['RRRUU', 'RRURU', 'RURRU', 'RRUUR', 'RUURR', 'RURUR'];
const ALL = [...ROW1, ...ROW2];
const COUNTS = [3, 3, 2, 2, 3, 3, 2, 1, 1, 0];
const MX = (i: number) => 1020 + 140 * (i < 4 ? i : i - 4);
const MY = (i: number) => (i < 4 ? 310 : 480);
const BX = (i: number) => MX(i) + MW / 2;
const BY = (i: number) => MY(i) + MH + 54;

// ---------- text building blocks ----------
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
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; o?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, o = 1, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * o, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** Same as Win for svg content. */
const SWin: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <g opacity={ease(f, from, 10) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Leo walks {mk(m1, <>from <V>A</V> to <V>B</V> and then back to <V>A</V></>)}. Going, he moves only {mk(m2, 'right or up')}; coming back, only {mk(m3, 'left or down')}. {mk(m4, 'He never walks along the same block of street twice.')} How many different round trips can he make?
    </div>
  );
};
const CHOICES = ['10', '20', '40', '90', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF, gap = 22 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, w = 860, size = 50, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 32, padding: '10px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, color: C.ink, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = INTRO_G;
  const far = wf(scene, 0, 'one path'), back = wf(scene, 0, 'home on'), nev = wf(scene, 0, 'not one block'), rep = wf(scene, 0, 'twice');
  const bp = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - far) / 26)));
  const ap = ease(f, back, 34);
  const mid = eps(g, [1, 1, 'R']);
  const bob = Math.sin(f / 7) * 5;
  const x0 = gx(g, 0), y0 = gy(g, 0), x1 = gx(g, 3), y1 = gy(g, 2);
  const path = `M ${x0 - 50} ${y0 - 30} Q ${x0 - 90} ${y1 - 130} ${x1 + 10} ${y1 - 70}`;
  return (
    <>
      <Svg>
        <Streets g={g} w={12} dot={14} lsz={64} />
        <circle cx={x0} cy={y0 + bob * 0.4} r={22} fill={GRN} stroke="#fff" strokeWidth={5} />
        <circle cx={x1} cy={y1} r={26 + 18 * bp} fill="none" stroke={OK} strokeWidth={9} opacity={bp} />
        <path d={path} pathLength={1} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ap} opacity={ap > 0 ? 1 : 0} />
        {ap > 0.92 && <Head x={x1 + 10} y={y1 - 70} ang={50} size={22} color={VIO} />}
        {ap > 0.1 && <Head x={x0 - 50} y={y0 - 30} ang={96} size={22} color={VIO} />}
        <Glow g={g} e={[1, 1, 'R']} color={RED} start={nev} end={nev + 70} w={40} pulse />
        <Cross g={g} e={[1, 1, 'R']} start={rep} r={22} />
      </Svg>
      <Chip x={mid.mx} y={mid.my - 130} center start={rep + 4} color={RED} size={52}>twice</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = lerpG(INTRO_G, MAIN, ease(f, 0, 26));
  const pulses = [wf(scene, 3, 'ten'), wf(scene, 3, 'twenty'), wf(scene, 3, 'forty'), wf(scene, 3, 'ninety'), wf(scene, 3, 'one hundred')];
  return (
    <>
      <Svg><Streets g={g} w={10 + 2 * (1 - ease(f, 0, 26))} /></Svg>
      <QCard x={1000} y={140} w={860} m1={wf(scene, 1, 'from')} m2={wf(scene, 1, 'right or up')} m3={wf(scene, 2, 'left or down')} m4={wf(scene, 2, 'never')} />
      <ChoiceRow x={1000} y={720} size={52} gap={14} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const mid = wf(scene, 1, 'meet'), cor = wf(scene, 1, 'corner'), sh = wf(scene, 1, 'share');
  const c11 = [gx(MAIN, 1), gy(MAIN, 1)];
  const b1 = eps(MAIN, [0, 0, 'R']);
  return (
    <>
      <Svg>
        <Streets g={MAIN} />
        <Glow g={MAIN} e={[0, 0, 'R']} color={GRN} start={wf(scene, 0, 'one piece')} w={34} />
        {/* the demo: two strokes meeting at a corner (ok), then two on one block (no) */}
        <Route g={MAIN} route="R" from={[0, 1]} color={GRN} start={mid} end={sh - 14} step={0} dur={14} off={0} />
        <Route g={MAIN} route="U" from={[1, 0]} color={VIO} start={mid + 6} end={sh - 14} step={0} dur={14} />
        <Ring x={c11[0]} y={c11[1]} r={34} color={OK} start={cor} end={sh - 14} />
        <Route g={MAIN} route="U" from={[2, 0]} color={GRN} start={sh} step={0} dur={14} off={7} />
        <Route g={MAIN} route="U" from={[2, 0]} color={VIO} start={sh + 4} step={0} dur={14} off={-7} />
        <Cross g={MAIN} e={[2, 0, 'U']} start={sh + 16} r={20} />
      </Svg>
      <QCard x={1000} y={140} w={860} />
      <ChoiceRow x={1000} y={720} size={52} gap={14} />
      <Chip x={b1.mx} y={b1.my - 150} center start={wf(scene, 0, 'one piece')} end={at(scene, 1)} color={GRN} soft size={48}>1 block</Chip>
      <Chip x={60} y={200} start={cor} end={sh - 14} color={OK} size={52}>corner: OK ✓</Chip>
      <Chip x={60} y={200} start={sh + 8} color={RED} size={52}>same block: no ✕</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const g: G = { ox: 1010, oy: 770, s: 0.55 };
  return (
    <>
      <QCard w={1240} y={125} />
      <ChoiceRow x={60} y={500} size={52} />
      <Svg><Streets g={g} w={7} dot={8} lsz={48} /></Svg>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: flip the way home ----------
const Flip: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const f = useCurrentFrame();
  const slotsAt = wf(scene, 1, 'five moves');
  const upAt = wf(scene, 1, 'go up');
  const route1 = wf(scene, 0, 'each route out');
  const minis = wf(scene, 1, 'gives');
  const flip = wf(scene, 2, 'goes right');
  return (
    <>
      <Svg>
        <Streets g={MAIN} />
        <Route g={MAIN} route="RRRUU" color={GRN} start={route1} step={16} end={L2} />
        {/* L3: the way home, walked backwards, then the arrows flip */}
        <Route g={MAIN} route="UURRR" color={VIO} start={wf(scene, 2, 'way home')} step={9} rev arrow={-1} flipAt={flip} />
        {/* the five move slots */}
        {range(5).map((i) => {
          const isU = i === 1 || i === 3;
          const x = 1000 + i * 112;
          const shown = f >= upAt + (isU ? 0 : 12);
          return (
            <g key={i} opacity={ease(f, slotsAt, 10) * (1 - ease(f, L3, 8))}>
              <rect x={x} y={160} width={96} height={96} rx={18} fill="#fff" stroke={shown ? (isU ? VIO : GRN) : '#c4c9d6'} strokeWidth={5} strokeDasharray={shown ? undefined : '10 8'} />
              {shown && <text x={x + 48} y={210} fontSize={60} fontWeight={900} fill={isU ? VIO : GRN} textAnchor="middle" dominantBaseline="central">{isU ? 'U' : 'R'}</text>}
            </g>
          );
        })}
        {ALL.map((r, i) => (
          <Mini key={r} x={MX(i)} y={MY(i)} route={r} color={GRN} start={minis + i * 4}
            recolor={i === 0 ? [wf(scene, 3, 'one of'), VIO] : undefined} ring={i === 0 ? [wf(scene, 3, 'one of'), VIO] : undefined} />
        ))}
      </Svg>
      <Chip x={1000} y={180} start={wf(scene, 0, 'five')} end={L2} color={GRN} soft size={52}>5 blocks</Chip>
      <Chip x={1000} y={280} start={wf(scene, 0, 'three')} end={L2} color={GRN} soft size={52}>3 rights</Chip>
      <Chip x={1000} y={380} start={wf(scene, 0, 'two')} end={L2} color={VIO} soft size={52}>2 ups</Chip>
      <Label x={1590} y={335} start={wf(scene, 1, 'ten')} color={GRN} size={52} weight={900} center={false}>10 routes</Label>
      <Pill x={1000} y={128} start={wf(scene, 2, 'right')} end={L4 + 200} color={VIO} size={48}>way home, backwards =<br />a right-and-up route</Pill>
    </>
  );
};

// ---------- solution 1: count the ways home ----------
const LISTBX = (i: number) => ({ x: BX(i), y: BY(i) });
const List: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const g = MAIN;
  const cross = wf(scene, 0, 'cross');
  const homes = ['UURRR', 'URURR', 'URRUR'];
  const homeAt = [wf(scene, 2, 'only three'), wf(scene, 2, 'only three', 0, 16), wf(scene, 2, 'only three', 0, 32)];
  const allBlocks = blocksOf('RRRUU');
  const zig = blocksOf('RURUR');
  const bubbleAt: Record<number, number> = {
    4: wf(scene, 2, 'three ways'),
    9: wf(scene, 3, 'zero'),
    0: wf(scene, 4, 'three'), 1: wf(scene, 4, 'three', 0, 0, 1), 2: wf(scene, 4, 'two'), 3: wf(scene, 4, 'two', 0, 0, 1),
    5: wf(scene, 5, 'three', 0, 0, 1), 6: wf(scene, 5, 'two'), 7: wf(scene, 5, 'one'), 8: wf(scene, 5, 'one', 0, 0, 1),
  };
  const sumAt = wf(scene, 6, 'add');
  // L5-L6: windows in which route k is shown with its ways home (partners from verify.py)
  const S = [wf(scene, 4, 'three', 0, -8), wf(scene, 4, 'three', 0, -8, 1), wf(scene, 4, 'two', 0, -8), wf(scene, 4, 'two', 0, -8, 1),
    wf(scene, 5, 'three', 0, -8), wf(scene, 5, 'three', 0, -8, 1), wf(scene, 5, 'two', 0, -8), wf(scene, 5, 'one', 0, -8), wf(scene, 5, 'one', 0, -8, 1), wf(scene, 5, 'zero', 0, -8)];
  const E = [...S.slice(1), L(6)]; // route k stays up until the next count is spoken
  const PART = [[6, 5, 4], [6, 5, 4], [5, 4], [8, 7], [0, 1, 2], [0, 1, 2], [0, 1], [3], [3], []];
  const end8 = lineEnd(scene, 7);
  const tryAt = wf(scene, 3, 'blocks');
  return (
    <>
      <Svg>
        <SWin from={0} to={L(6) + 10}><Streets g={g} /></SWin>
        {/* L1-L2 */}
        <Route g={g} route="RRRUU" color={GRN} start={wf(scene, 0, 'along')} step={14} end={L(3)} off={6} />
        {allBlocks.map((e, i) => <Cross key={i} g={g} e={e} start={cross + i * 10} end={L(3)} />)}
        <Glow g={g} e={[0, 0, 'U']} color={GRN} start={wf(scene, 1, 'leave')} end={L(2)} />
        <Glow g={g} e={[2, 2, 'R']} color={GRN} start={wf(scene, 1, 'reach')} end={L(2)} />
        {/* L3: the three homes, one at a time */}
        {homes.map((r, k) => (
          <g key={r} opacity={k < 2 ? 1 - 0.65 * ease(f, homeAt[k + 1], 10) : 1}>
            <Route g={g} route={r} color={VIO} start={homeAt[k]} step={4} off={-6} end={L(3)} />
          </g>
        ))}
        {/* L4: the zigzag */}
        <Route g={g} route="RURUR" color={GRN} start={wf(scene, 3, 'right')} step={12} off={6} end={L(4)} />
        {zig.map((e, i) => <Cross key={`z${i}`} g={g} e={e} start={wf(scene, 3, 'blocks') + 2 + i * 7} end={L(4)} />)}
        <Route g={g} route="UURRR" color={VIO} start={tryAt + 10} step={9} off={-6} end={L(4)} upTo={5} />
        {/* L5-L6: each route out in green with its ways home as purple ghosts, held until the next count */}
        {ALL.map((r, k) => (
          <g key={`w${k}`}>
            <Route g={g} route={r} color={GRN} start={S[k]} step={0} dur={7} off={6} end={E[k]} />
            {PART[k].map((p) => <Route key={p} g={g} route={ALL[p]} color={VIO} start={S[k] + 3} step={0} dur={7} off={-6} o={0.45} end={E[k]} />)}
          </g>
        ))}
        {/* the ten routes and their count bubbles */}
        {ALL.map((r, i) => {
          let ring: [number, string] | undefined;
          if (i < 3 && f >= homeAt[i] && f < L(3)) ring = [homeAt[i], VIO];
          else if (i === 4 && f >= wf(scene, 0, 'take') && f < L(3)) ring = [wf(scene, 0, 'take'), GRN];
          else if (i === 9 && f >= wf(scene, 3, 'right') && f < L(4)) ring = [wf(scene, 3, 'right'), GRN];
          else {
            for (let k = 0; k < 10; k++) {
              if (f < S[k] || f >= E[k]) continue;
              if (k === i) ring = [S[k], GRN];
              else if (PART[k].includes(i)) ring = [S[k], VIO];
            }
          }
          return <Mini key={r} x={MX(i)} y={MY(i)} route={r} color={GRN} ring={ring} />;
        })}
        {ALL.map((_, i) => {
          const v = bubbleAt[i];
          const glow: [number, number] | undefined = i === 4 ? [wf(scene, 5, 'three'), wf(scene, 5, 'three') + 40] : i === 9 ? [wf(scene, 5, 'zero'), wf(scene, 5, 'zero') + 40] : undefined;
          const all: [number, number] = [sumAt + i * 3, L(7)];
          return <Bubble key={i} x={BX(i)} y={BY(i)} value={COUNTS[i]} vAt={v ?? INF} glow={f >= all[0] && f < all[1] ? all : glow} />;
        })}
        {/* the plus signs between the bubbles (L7) */}
        {ALL.map((_, i) => (i === 3 || i === 9 ? null : (
          <text key={`p${i}`} x={BX(i) + 70} y={BY(i) + 2} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={ease(f, wf(scene, 6, 'add') + 10 + i * 2, 8)}>+</text>
        )))}
      </Svg>
      <Chip x={1000} y={180} start={wf(scene, 0, 'five')} end={L(1)} color={RED} soft size={52}>5 blocks crossed</Chip>
      <Label x={60} y={620} w={240} center={false} start={wf(scene, 1, 'leave')} end={L(2)} color={GRN} size={48}>leave A going up</Label>
      <Label x={300} y={290} w={500} start={wf(scene, 1, 'reach')} end={L(2)} color={GRN} size={48}>reach B along the top street</Label>
      <Chip x={1000} y={180} start={wf(scene, 2, 'three ways')} end={L(3)} color={VIO} soft size={52}>3 ways home</Chip>
      <Chip x={1000} y={180} start={wf(scene, 3, 'zero')} end={L(4)} color={RED} soft size={52}>0 ways home</Chip>
      <Label x={1590} y={180} start={wf(scene, 4, 'four')} end={L(5)} color={C.ink} size={52} weight={900} center={false}>4 routes</Label>
      <Label x={1590} y={180} start={wf(scene, 5, 'six')} end={L(6)} color={C.ink} size={52} weight={900} center={false}>6 routes</Label>
      <Label x={1000} y={180} start={wf(scene, 6, 'ten')} end={L(7)} color={C.ink} size={52} weight={900} center={false}>all ten counts</Label>
      <EqSplit x={100} y={665} size={56} parts={[[T`3+3+2+2+3+3+2+1+1+0=`, sumAt + 14], [T`20`, wf(scene, 7, 'twenty')]]} lastColor={OK} />
      <ChoiceRow x={100} y={760} size={50} gap={12} start={wf(scene, 6, 'round trips')} greenAt={end8} />
      <Confetti x={250} y={780} start={end8} seed={20} />
      <Chime start={end8} />
    </>
  );
};

// ---------- solution 2: split at the corners ----------
const TX = (j: number) => 1200 + 150 * j;
const TY = (i: number) => 340 + 100 * i;
const UP3 = ['UURRR', 'URURR', 'URRUR'];
const RT3 = ['RURRU', 'RRURU', 'RRRUU'];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const g = MAIN;
  const A = [gx(g, 0), gy(g, 0)], B = [gx(g, 3), gy(g, 2)];
  const stubG = wf(scene, 1, 'each');
  const stubV = wf(scene, 1, 'own');
  const t5 = wf(scene, 4, 'three times');
  const x6 = wf(scene, 6, 'shares');
  const two8 = wf(scene, 8, 'so two');
  const cs = wf(scene, 4, 'three choices'); // L5: the three slots for the extra up
  const tint = wf(scene, 5, 'top half'), tintB = wf(scene, 5, 'bottom half'), midSt = wf(scene, 6, 'middle street');
  const gx0 = gx(g, 0), gx3 = gx(g, 3), gy0 = gy(g, 0), gy1 = gy(g, 1), gy2 = gy(g, 2);
  return (
    <>
      <Svg>
        <Streets g={g} />
        {/* L1: corner A */}
        <Ring x={A[0]} y={A[1]} r={50} color={AMB} start={wf(scene, 0, 'corner')} end={L(2)} />
        <Glow g={g} e={[0, 0, 'R']} color={GRN} start={wf(scene, 0, 'going right')} end={L(2)} />
        <Glow g={g} e={[0, 0, 'U']} color={VIO} start={wf(scene, 0, 'going up')} end={L(2)} />
        {/* L2-L5: the stubs at A and B */}
        <Route g={g} route="R" color={GRN} start={stubG} step={0} dur={14} end={L(6)} off={0} />
        <Route g={g} route="U" color={VIO} start={stubV} step={0} dur={14} end={L(6)} />
        <Ring x={B[0]} y={B[1]} r={50} color={AMB} start={wf(scene, 1, 'corner')} end={L(3)} />
        <Glow g={g} e={[2, 2, 'R']} color={AMB} start={wf(scene, 1, 'works')} end={L(3)} />
        <Glow g={g} e={[3, 1, 'U']} color={AMB} start={wf(scene, 1, 'works', 0, 6)} end={L(3)} />
        <Route g={g} route="R" from={[2, 2]} color={VIO} start={wf(scene, 3, 'ends')} step={0} dur={14} end={L(5)} />
        <Route g={g} route="U" from={[3, 1]} color={GRN} start={wf(scene, 3, 'ends', 0, 0, 1)} step={0} dur={14} end={L(5)} />
        {/* L6: the clashing pair */}
        <SWin from={tint} to={L(6)}><rect x={gx0 - 20} y={gy2 - 8} width={gx3 - gx0 + 40} height={gy1 - gy2 + 8} rx={14} fill={VIO} opacity={0.15} /></SWin>
        <SWin from={tintB} to={L(6)}><rect x={gx0 - 20} y={gy1} width={gx3 - gx0 + 40} height={gy0 - gy1 + 8} rx={14} fill={OK} opacity={0.15} /></SWin>
        {f >= midSt && f < wf(scene, 6, 'one pair') && (
          <line x1={gx0 - 10} y1={gy1} x2={gx3 + 10} y2={gy1} stroke={AMB} strokeWidth={26} strokeLinecap="round" opacity={0.35 + 0.35 * Math.abs(Math.sin((f - midSt) / 6))} />
        )}
        <Route g={g} route="URRUR" color={VIO} start={wf(scene, 6, 'one pair')} step={8} off={-6} end={L(7)} />
        <Route g={g} route="RURRU" color={GRN} start={wf(scene, 6, 'one pair', 0, 4)} step={8} off={6} end={L(7)} />
        <Glow g={g} e={[1, 1, 'R']} color={RED} start={x6} end={L(7)} w={40} pulse />
        {/* L7-L8: case 2 */}
        <Route g={g} route="URRRU" color={VIO} start={wf(scene, 7, 'must')} step={11} off={-6} end={L(9) + 0} />
        <Route g={g} route="RURUR" color={GRN} start={wf(scene, 8, 'zigzag')} step={5} off={6} end={two8 - 4} />
        <Glow g={g} e={[1, 1, 'R']} color={RED} start={wf(scene, 8, 'shares')} end={two8 - 4} w={40} pulse />
        <Route g={g} route="RUURR" color={GRN} start={two8} step={4} off={6} end={two8 + 40} />
        <Route g={g} route="RRUUR" color={GRN} start={two8 + 26} step={4} off={6} end={L(9)} />
        {/* L11: the corner blocks */}
        {([[0, 0, 'R'], [0, 0, 'U'], [2, 2, 'R'], [3, 1, 'U']] as E[]).map((e, i) => (
          <Glow key={i} g={g} e={e} color={AMB} start={wf(scene, 11, 'corner') + i * 3} w={34} />
        ))}
        {/* panel: case 1 table */}
        <SWin from={wf(scene, 4, 'middle')} to={L(7) + 90}>
          {UP3.map((r, j) => <Mini key={r} x={TX(j)} y={240} route={r} color={VIO} start={cs + j * 6} />)}
          {RT3.map((r, i) => <Mini key={r} x={1030} y={TY(i)} route={r} color={GRN} start={cs + 20 + i * 4} />)}
          {range(3).map((j) => {
            const u = ease(f, cs + j * 6, 10);
            return (
              <g key={`s${j}`} opacity={ease(f, wf(scene, 4, 'middle'), 10)}>
                <rect x={1240 + 100 * j} y={136} width={84} height={84} rx={16} fill="#fff" stroke={u > 0 ? VIO : '#c4c9d6'} strokeWidth={5} strokeDasharray={u > 0 ? undefined : '10 8'} />
                {u > 0 && <text x={1282 + 100 * j} y={178 + (1 - u) * -30} opacity={u} fontSize={56} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">U</text>}
              </g>
            );
          })}
          {range(3).flatMap((i) => range(3).map((j) => (
            <g key={`${i}${j}`} opacity={ease(f, t5 + (i * 3 + j) * 3, 8)}>
              <rect x={TX(j)} y={TY(i)} width={MW} height={MH} rx={14} fill="#fff" stroke="#dfe3ec" strokeWidth={3} />
              <circle cx={TX(j) + MW / 2} cy={TY(i) + MH / 2} r={20} fill={i === 0 && j === 2 && f >= x6 ? RED : GRN} opacity={i === 0 && j === 2 && f >= x6 ? 0.25 : 1} />
            </g>
          )))}
          {f >= x6 && (
            <g transform={`translate(${TX(2) + MW / 2} ${TY(0) + MH / 2}) scale(${Math.min(1.15, pop(f, x6 + 6))})`} stroke={RED} strokeWidth={10} strokeLinecap="round">
              <line x1={-22} y1={-22} x2={22} y2={22} /><line x1={-22} y1={22} x2={22} y2={-22} />
            </g>
          )}
        </SWin>
        {/* panel: case 2 */}
        <SWin from={L(7)} to={L(9)}>
          <Mini x={1030} y={330} route="URRRU" color={VIO} start={wf(scene, 7, 'up-first')} />
        </SWin>
        <SWin from={L(8)} to={L(9)}>
          {['RUURR', 'RRUUR', 'RURUR'].map((r, i) => (
            <Mini key={r} x={1030 + 150 * i} y={480} route={r} color={GRN} start={wf(scene, 8, 'three', 0, i * 4)} strike={i === 2 ? wf(scene, 8, 'shares', 0, 16) : undefined} tick={i < 2 ? two8 + i * 26 + 22 : undefined} />
          ))}
        </SWin>
        {/* L9: swap */}
        <SWin from={L(9)} to={L(11)}>
          <g opacity={ease(f, wf(scene, 9, 'either'), 10)} fontSize={50} fontWeight={800}>
            {[0, 1].map((k) => {
              const sw = f >= wf(scene, 9, 'be the trip', 0, 6);
              const lab = (k === 0) !== sw ? 'goes out' : 'comes home';
              const x = k === 0 ? 1000 : 1440;
              const col = k === 0 ? GRN : VIO;
              return (
                <g key={k}>
                  <rect x={x} y={330} width={330} height={84} rx={42} fill="#fff" stroke={col} strokeWidth={6} />
                  <text x={x + 165} y={374} textAnchor="middle" dominantBaseline="central" fill={col} fontSize={50} fontWeight={900}>{lab}</text>
                </g>
              );
            })}
            <text x={1385} y={372} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={C.ink}>⇄</text>
          </g>
        </SWin>
      </Svg>
      {/* L1 */}
      <Chip x={1000} y={200} start={wf(scene, 0, 'two blocks')} end={L(1)} color={AMB} soft size={52}>2 blocks</Chip>
      <Label x={395} y={690} start={wf(scene, 0, 'going right')} end={L(2)} color={GRN} size={52} weight={900}>right</Label>
      <Label x={165} y={650} start={wf(scene, 0, 'going up')} end={L(2)} color={VIO} size={52} weight={900} center={false}>up</Label>
      {/* L3 */}
      <Pill x={1000} y={170} w={640} start={wf(scene, 2, 'up')} end={L(3)} color={VIO}>up-first route</Pill>
      <Pill x={1000} y={270} w={640} start={wf(scene, 2, 'right')} end={L(3)} color={GRN}>right-first route</Pill>
      {/* L4 */}
      <Chip x={1000} y={150} start={wf(scene, 3, 'case')} end={L(7) + 90} color={GRN} size={52}>Case 1</Chip>
      <Pill x={1000} y={250} w={700} start={wf(scene, 3, 'ends')} end={L(4)} color={VIO}>up-first route ends →</Pill>
      <Pill x={1000} y={350} w={700} start={wf(scene, 3, 'right-first')} end={L(4)} color={GRN}>right-first route ends ↑</Pill>
      {/* L5-L6 */}
      <EqSplit x={1000} y={655} size={56} parts={[[T`3 \times 3 =`, t5], [T`9`, wf(scene, 4, 'nine')]]} end={L(7) + 90} />
      <EqSplit x={1000} y={735} size={56} parts={[[T`9 - 1 =`, wf(scene, 6, 'one pair')], [T`8`, wf(scene, 6, 'eight')]]} lastColor={OK} end={L(7) + 90} />
      <Label x={1480} y={660} start={x6} end={L(7)} color={RED} size={48} weight={900} center={false}>shared block</Label>
      {/* L7-L8 */}
      <Chip x={1000} y={150} start={wf(scene, 7, 'case')} end={L(9)} color={VIO} size={52}>Case 2</Chip>
      <Pill x={1000} y={235} w={700} start={wf(scene, 7, 'ends')} end={L(9)} color={VIO}>up-first route ends ↑</Pill>
      <Label x={1200} y={346} start={wf(scene, 7, 'must')} end={L(9)} color={VIO} size={48} weight={900} center={false}>only this route</Label>
      <Label x={1500} y={500} start={wf(scene, 8, 'three choices')} end={L(9)} color={GRN} size={52} weight={900} center={false} w={380}>3 choices</Label>
      <Chip x={1000} y={620} start={wf(scene, 8, 'two')} end={L(9)} color={OK} size={52}>2 work</Chip>
      {/* L9-L10 */}
      <EqSplit x={1000} y={180} size={64} parts={[[T`8 + 2 =`, wf(scene, 9, 'eight')], [W('10 pairs'), wf(scene, 9, 'ten')]]} end={L(11)} />
      <Chip x={1000} y={470} start={wf(scene, 9, 'double')} end={L(11)} color={GRN} size={64}>× 2</Chip>
      <EqSplit x={1000} y={590} size={72} parts={[[T`10 \times 2 =`, L(10)], [T`20`, wf(scene, 10, 'twenty')]]} lastColor={OK} end={L(11)} />
      {/* L11 */}
      <Chip x={1000} y={190} start={wf(scene, 11, 'when')} color={AMB} size={52}>When to use it</Chip>
      <Pill x={1000} y={300} start={wf(scene, 11, 'every')} color={AMB}>Every route must pass through the same few corner blocks</Pill>
    </>
  );
};

// ---------- traps ----------
const G2: G = { ox: 1230, oy: 740, s: 0.85 };
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  // the four headers: 10 (lines 1-2), 100 (3), 90 (4-5), 40 (6)
  const H: [string, number, number, number, number][] = [
    ['10', 150, 0, 0, L(2)],
    ['100', 300, L(2), L(2), L(3)],
    ['90', 520, L(3), L(3), L(5)],
    ['40', 680, L(5), L(5), INF],
  ];
  const act = (a: number, b: number) => (f >= a && f < b ? 1 : 0.3);
  return (
    <>
      <Card x={100} y={165} w={1720} h={650} start={0} />
      {H.map(([v, x, s, a, b]) => (
        <Chip key={v} x={x} y={185} start={s === 0 ? wf(scene, 0, 'ten') : s} color={RED} size={60} o={act(a, b)}>{v}</Chip>
      ))}
      {/* 10 (1) */}
      <Svg>
        {ALL.map((r, i) => <Mini key={r} x={170 + 150 * (i % 5)} y={340 + 110 * Math.floor(i / 5)} route={r} color={GRN} start={wf(scene, 0, 'routes out') + i * 3} end={L(1)} />)}
        <SWin from={L(2)} to={L(5)}>
          <Streets g={G2} w={8} dot={9} lsz={52} />
        </SWin>
        <Route g={G2} route="RRRUU" color={GRN} start={wf(scene, 2, 'even')} step={5} off={7} w={12} end={L(3)} />
        <Route g={G2} route="RRRUU" color={VIO} start={wf(scene, 2, 'even', 0, 4)} step={5} off={-7} w={12} end={L(3)} />
        {blocksOf('RRRUU').map((e, i) => <Glow key={i} g={G2} e={e} color={RED} start={wf(scene, 2, 'share') + i * 4} end={L(3)} w={26} pulse />)}
        <Route g={G2} route="RRRUU" color={GRN} start={L(4) + 4} step={5} off={7} w={12} end={L(5)} />
        <Route g={G2} route="RURRU" color={VIO} start={L(4) + 10} step={5} off={-7} w={12} end={L(5)} />
        <Glow g={G2} e={[0, 0, 'R']} color={RED} start={wf(scene, 4, 'share')} end={L(5)} w={30} pulse />
        <Cross g={G2} e={[0, 0, 'R']} start={wf(scene, 4, 'share', 0, 8)} end={L(5)} r={16} />
      </Svg>
      <Chip x={170} y={590} start={wf(scene, 0, 'ways')} end={L(1)} color={RED} soft size={56}>ways home?</Chip>
      {/* 10 (2) */}
      <EqSplit x={170} y={340} size={72} parts={[[W('10 pairs'), L(1) + 4]]} end={L(2)} />
      <EqSplit x={170} y={460} size={72} parts={[[T`\times 2`, wf(scene, 1, 'counted', 0, 10)]]} end={L(2)} color={MET} />
      <Strike x={165} y={505} w={140} start={wf(scene, 1, 'without')} end={L(2)} />
      <Label x={170} y={590} start={wf(scene, 1, 'without')} end={L(2)} color={RED} size={48} center={false}>which route goes out? not chosen</Label>
      {/* 100 */}
      <EqSplit x={170} y={340} size={72} parts={[[T`10 \times 10 = 100`, L(2) + 4]]} end={L(3)} />
      <Label x={170} y={470} start={wf(scene, 2, 'even')} end={L(3)} color={RED} size={48} center={false} w={900}>the same route home shares every block</Label>
      {/* 90 */}
      <Chip x={170} y={340} start={wf(scene, 3, 'only')} end={L(4)} color={AMB} soft size={52}>only bans the same route</Chip>
      <EqSplit x={170} y={460} size={72} parts={[[T`10 \times 9 = 90`, wf(scene, 3, 'ten')]]} end={L(5)} />
      <Label x={170} y={340} start={wf(scene, 4, 'share')} end={L(5)} color={RED} size={48} center={false} w={900}>both start on the same first block</Label>
      {/* 40 */}
      <EqSplit x={170} y={340} size={72} parts={[[T`10 \times 2`, wf(scene, 5, 'doubling')], [T`\times 2`, wf(scene, 5, 'twice')], [T`= 40`, wf(scene, 5, 'twice', 0, 8)]]} />
      <Strike x={432} y={382} w={118} start={wf(scene, 6, 'same choice')} />
      <Chip x={170} y={470} start={wf(scene, 6, 'same choice')} color={AMB} soft size={52}>same choice</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const closed = wf(scene, 0, 'marked');
  return (
    <>
      <Svg>
        <Streets g={MAIN} />
        <Barrier g={MAIN} start={closed} />
      </Svg>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Label x={480} y={368} start={wf(scene, 0, 'closed')} color={RED} size={52} weight={900}>closed</Label>
      <Chip x={1000} y={260} start={wf(scene, 0, 'same grid')} color={VIO} soft size={52}>same grid, same rules</Chip>
      <Chip x={1000} y={420} start={wf(scene, 1, 'how many')} color={GRN} size={64}>How many round trips?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={60} y={250} start={0} center={false} size={52} weight={800} w={1700}>Same grid, same rules, one block closed. How many round trips?</Label>
    <Svg>
      <Streets g={MAIN} />
      <Barrier g={MAIN} start={0} />
    </Svg>
    <Label x={480} y={368} start={0} color={RED} size={52} weight={900}>closed</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const g = MAIN;
  const end = lineEnd(scene, 5);
  const t2 = wf(scene, 1, 'two times');
  const x3 = wf(scene, 2, 'shares');
  const UPV = UP3;
  return (
    <>
      <Svg>
        <Streets g={g} />
        <Barrier g={g} start={0} />
        {/* L1: the up-first route that runs up the closed block */}
        <Route g={g} route="URURR" color={VIO} start={wf(scene, 0, 'uses')} step={9} off={-6} end={L(1)} />
        <Glow g={g} e={CLOSED} color={RED} start={wf(scene, 0, 'closed')} end={L(1)} w={40} pulse />
        {/* L3 */}
        <Route g={g} route="URRUR" color={VIO} start={L(2) + 2} step={8} off={-6} end={L(3)} />
        <Route g={g} route="RURRU" color={GRN} start={L(2) + 6} step={8} off={6} end={L(3)} />
        <Glow g={g} e={[1, 1, 'R']} color={RED} start={wf(scene, 2, 'middle')} end={L(3)} w={40} pulse />
        {/* L4 */}
        <Route g={g} route="URRRU" color={VIO} start={L(3) + 2} step={10} off={-6} end={L(4)} />
        <Route g={g} route="RUURR" color={GRN} start={wf(scene, 3, 'uses')} step={9} off={6} end={L(4)} />
        <Glow g={g} e={CLOSED} color={RED} start={wf(scene, 3, 'closed')} end={L(4)} w={40} pulse />
        {/* the case 1 table */}
        <SWin from={0} to={L(3)}>
          {UPV.map((r, j) => (
            <Mini key={r} x={TX(j)} y={240} route={r} color={VIO} start={wf(scene, 0, 'up-first')} strike={j === 1 ? wf(scene, 0, 'closed') : undefined} />
          ))}
          {RT3.map((r, i) => <Mini key={r} x={1030} y={TY(i)} route={r} color={GRN} start={wf(scene, 1, 'right-first', 0, i * 6)} tick={wf(scene, 1, 'work', 0, i * 4)} />)}
          {range(3).flatMap((i) => [0, 2].map((j) => (
            <g key={`${i}${j}`} opacity={ease(f, t2 + i * 4 + (j / 2) * 2, 8)}>
              <rect x={TX(j)} y={TY(i)} width={MW} height={MH} rx={14} fill="#fff" stroke="#dfe3ec" strokeWidth={3} />
              <circle cx={TX(j) + MW / 2} cy={TY(i) + MH / 2} r={20} fill={i === 0 && j === 2 && f >= x3 ? RED : GRN} opacity={i === 0 && j === 2 && f >= x3 ? 0.25 : 1} />
            </g>
          )))}
          {f >= x3 && (
            <g transform={`translate(${TX(2) + MW / 2} ${TY(0) + MH / 2}) scale(${Math.min(1.15, pop(f, x3 + 6))})`} stroke={RED} strokeWidth={10} strokeLinecap="round">
              <line x1={-22} y1={-22} x2={22} y2={22} /><line x1={-22} y1={22} x2={22} y2={-22} />
            </g>
          )}
        </SWin>
        {/* case 2 */}
        <SWin from={L(3)} to={L(4)}>
          <Mini x={1030} y={330} route="URRRU" color={VIO} start={wf(scene, 3, 'case')} />
          <Mini x={1030} y={480} route="RUURR" color={GRN} start={wf(scene, 3, 'good')} strike={wf(scene, 3, 'closed')} />
          <Mini x={1180} y={480} route="RRUUR" color={GRN} start={wf(scene, 3, 'good', 0, 6)} />
        </SWin>
      </Svg>
      <Chip x={1000} y={150} start={wf(scene, 0, 'case')} end={L(3)} color={GRN} size={52}>Case 1</Chip>
      <Label x={1000} y={256} start={wf(scene, 0, 'two')} end={L(1)} color={C.ink} size={52} weight={900} center={false}>2 left</Label>
      <EqSplit x={1000} y={655} size={56} parts={[[T`2 \times 3 =`, t2], [W('6 pairs'), wf(scene, 1, 'six')]]} end={L(3)} />
      <EqSplit x={1000} y={735} size={56} parts={[[T`6 - 1 =`, wf(scene, 2, 'one')], [T`5`, wf(scene, 2, 'five')]]} lastColor={OK} end={L(3)} />
      <Chip x={1000} y={150} start={wf(scene, 3, 'case')} end={L(4)} color={VIO} size={52}>Case 2</Chip>
      <Chip x={1000} y={620} start={wf(scene, 3, 'one pair')} end={L(4)} color={OK} size={52}>1 pair</Chip>
      <EqSplit x={1000} y={200} size={64} parts={[[T`5 + 1 =`, wf(scene, 4, 'five')], [W('6 pairs'), wf(scene, 4, 'six')]]} />
      <EqSplit x={1000} y={320} size={64} parts={[[T`6 \times 2 =`, wf(scene, 4, 'two')], [T`12`, wf(scene, 5, 'twelve')]]} lastColor={OK} />
      <Chip x={1000} y={470} start={end} color={OK} size={64}>12 round trips</Chip>
      <Confetti x={1400} y={500} start={end} seed={12} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const g: G = { ox: 760, oy: 650, s: 0.62 };
  const flip = wf(scene, 0, 'becomes');
  return (
    <>
      <Label x={960} y={160} start={0} end={L2} size={64} weight={900}>The big idea</Label>
      <Label x={960} y={250} start={wf(scene, 0, 'walk')} end={L2} size={60} weight={900} color={VIO}>Walk the way home backwards</Label>
      <Svg>
        <SWin from={wf(scene, 0, 'walk')} to={L2}>
          <Streets g={g} w={8} dot={9} lsz={48} />
          <Route g={g} route="UURRR" color={VIO} start={wf(scene, 0, 'way home')} step={8} rev arrow={-1} flipAt={flip} w={12} />
        </SWin>
      </Svg>
      <Chip x={960} y={745} center start={flip} end={L2} color={GRN} size={56}>it is a second route out</Chip>
      <Label x={960} y={260} start={wf(scene, 1, 'count')} end={L3 + 400} size={70} weight={900} color={GRN}>Count pairs that share no block</Label>
      <Label x={960} y={400} start={wf(scene, 1, 'split')} end={L3 + 400} size={70} weight={900} color={VIO}>Split the cases at the corners</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the walk!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flip': Flip,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): one route out, a different way home. No answer, no counts, no choices.
const TG: G = { ox: 90, oy: 440, s: 0.9 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Home a', <span key="u" style={{ color: RED }}>New Way?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      <Streets g={TG} w={12} dot={13} lsz={64} />
      <Route g={TG} route="RRRUU" color={GRN} start={-100} step={0} dur={1} w={22} off={9} />
      <Route g={TG} route="UURRR" color={VIO} start={-100} step={0} dur={1} w={22} off={-9} rev arrow={-1} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
