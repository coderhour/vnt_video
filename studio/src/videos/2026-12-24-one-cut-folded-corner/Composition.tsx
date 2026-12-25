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

export const SLUG = '2026-12-24-one-cut-folded-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = '#1f2937';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p): [string, number] => [p, fr]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

// ---------- building blocks ----------
type Part = [string, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, w, children,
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const PURP = 'rgba(123, 97, 255, 0.35)';
const GFILL = 'rgba(12, 194, 129, 0.22)';

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
/** An SVG group that fades in at `from` and out at `to`. */
const Fade: React.FC<{ from?: number; to?: number; max?: number; children: React.ReactNode }> = ({ from = -100, to = INF, max = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <g opacity={ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * max}>{children}</g>;
};

const SText: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; anchor?: 'middle' | 'start'; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 56, color = INK, anchor = 'middle', end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y + (1 - ease(f, start, 10)) * 12} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))}>{children}</text>;
};

// ---------- the folded square (gx right, gy UP from the fold corner; px y is DOWN). Folds: left and bottom. ----------
type Geo = { ox: number; oy: number; u: number; n: number };
type P = [number, number];
const GA: Geo = { ox: 160, oy: 820, u: 110, n: 6 };
const GP: Geo = { ox: 118, oy: 600, u: 60, n: 6 };
const GV: Geo = { ox: 160, oy: 820, u: 80, n: 8 };
const GX = (g: Geo, x: number) => g.ox + g.u * x;
const GY = (g: Geo, y: number) => g.oy - g.u * y;
const poly = (g: Geo, pts: P[]) => pts.map(([a, b]) => `${GX(g, a)},${GY(g, b)}`).join(' ');
const CUT: [P, P] = [[0, 2], [4, 6]];
const TRI: P[] = [[0, 2], [0, 6], [4, 6]];
const REST: P[] = [[0, 2], [4, 6], [6, 6], [6, 0], [0, 0]];
const VCUT: [P, P] = [[6, 8], [8, 3]];
const VTRI: P[] = [[6, 8], [8, 8], [8, 3]];
const VREST: P[] = [[0, 0], [0, 8], [6, 8], [8, 3], [8, 0]];

const CutLine: React.FC<{ g: Geo; seg: [P, P]; start?: number; dur?: number; w?: number }> = ({ g, seg, start = -100, dur = 1, w = 10 }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0) return null;
  const [[a, b], [c, d]] = seg;
  return <line x1={GX(g, a)} y1={GY(g, b)} x2={GX(g, a + (c - a) * p)} y2={GY(g, b + (d - b) * p)} stroke={INK} strokeWidth={w} strokeLinecap="round" />;
};

const Sheet: React.FC<{ g: Geo; pulse?: number[]; tags?: boolean; size?: number }> = ({ g, pulse = [], tags = true, size = 52 }) => {
  const f = useCurrentFrame();
  const L = g.u * g.n;
  const pw = pulse.reduce((a, s) => a + Math.sin(Math.PI * clamp01((f - s) / 34)), 0);
  return (
    <g>
      <rect x={g.ox} y={g.oy - L} width={L} height={L} fill="#fff" stroke="#94a3b8" strokeWidth={4} />
      <line x1={g.ox} y1={g.oy - L} x2={g.ox} y2={g.oy} stroke={VIO} strokeWidth={7 + 8 * pw} strokeDasharray="16 10" />
      <line x1={g.ox} y1={g.oy} x2={g.ox + L} y2={g.oy} stroke={VIO} strokeWidth={7 + 8 * pw} strokeDasharray="16 10" />
      {tags && <text transform={`translate(${g.ox - 22},${g.oy - L * 0.62}) rotate(-90)`} textAnchor="middle" fontSize={size} fontWeight={800} fill={VIO}>fold</text>}
      {tags && <text x={g.ox + L * 0.78} y={g.oy - 20} textAnchor="middle" fontSize={size} fontWeight={800} fill={VIO}>fold</text>}
    </g>
  );
};

/** "2" up the left side and "4" along the top, each with its bracket. */
const Lengths: React.FC<{ g: Geo; two?: number; four?: number; size?: number }> = ({ g, two = -100, four = -100, size = 60 }) => {
  const top = g.oy - g.u * g.n;
  return (
    <g>
      <Fade from={two}>
        <path d={`M ${g.ox - 8},${g.oy} h -16 V ${GY(g, 2)} h 16`} fill="none" stroke={INK} strokeWidth={5} />
        <text x={g.ox - 56} y={GY(g, 1) + size * 0.35} textAnchor="middle" fontSize={size} fontWeight={900} fill={INK}>2</text>
      </Fade>
      <Fade from={four}>
        <path d={`M ${g.ox},${top - 8} v -14 H ${GX(g, 4)} v 14`} fill="none" stroke={INK} strokeWidth={5} />
        <text x={GX(g, 2)} y={top < 200 ? top + size : top - 32} textAnchor="middle" fontSize={size} fontWeight={900} fill={INK}>4</text>
      </Fade>
    </g>
  );
};
const FigA: React.FC<{ g?: Geo; size?: number; w?: number }> = ({ g = GA, size = 60, w = 10 }) => (
  <g>
    <Sheet g={g} size={Math.max(48, size - 8)} />
    <CutLine g={g} seg={CUT} w={w} />
    <Lengths g={g} size={size} />
  </g>
);

/** Small scissors, blades pointing along +x. */
const Scissors: React.FC<{ x: number; y: number; angle: number; snip?: number; s?: number }> = ({ x, y, angle, snip = 0, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${angle}) scale(${s})`}>
    {[1, -1].map((k) => (
      <g key={k} transform={`rotate(${k * (8 + 10 * snip)})`}>
        <path d="M 0,0 L 62,0" stroke="#64748b" strokeWidth={11} strokeLinecap="round" />
        <path d={`M 0,0 L -40,${-k * 14}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        <circle cx={-56} cy={-k * 22} r={18} fill="none" stroke={RED} strokeWidth={10} />
      </g>
    ))}
    <circle r={6} fill={INK} />
  </g>
);

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 910, y = 130, w = 960, start = -100, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.24, ...fadeUp(f, start, 16) }}>
      A 12 by 12 square of paper is {mk(m1, 'folded in half and then in half again')} to make the 6 by 6 square shown, with the folds along {mk(m2, 'its left and bottom sides')}. A {mk(m3, 'straight cut')} is made through all the layers, from a point 2 up the left side to a point 4 along the top side. {mk(m4, 'After unfolding')}, how many pieces are there?
    </div>
  );
};
const CH = ['2', '3', '4', '5', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, start = -100, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 14) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * clamp01((f - pulses[i]) / 26));
        const green = i === 1 && f >= greenAt;
        const gp = green ? Math.max(1, Math.min(1.12, pop(f, greenAt))) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- fold-in-half animation: full sheet side S with top-left (x, y). The BOTTOM half folds up, then the LEFT half
// folds over to the right, so the top-right quarter stays; it then grows x2 (about the top-right corner) into the figure. ----------
const FoldSheet: React.FC<{ x: number; y: number; S: number; show: number; f1: number; f2: number; grow: number; end: number }> = ({ x, y, S, show, f1, f2, grow, end }) => {
  const f = useCurrentFrame();
  if (f < show || f >= end) return null;
  const h = S / 2;
  const xm = x + h;
  const ym = y + h;
  const ky = 1 - 2 * ease(f, f1, 26);
  const kx = 1 - 2 * ease(f, f2, 26);
  const sc = 1 + ease(f, grow, 18);
  const quad = (x0: number, y0: number, back: boolean) => <rect x={x0} y={y0} width={h} height={h} fill={back ? '#e9e6ff' : '#fff'} stroke="#94a3b8" strokeWidth={3} />;
  const fx = `translate(${xm},0) scale(${kx},1) translate(${-xm},0)`;
  const fy = `translate(0,${ym}) scale(1,${ky}) translate(0,${-ym})`;
  return (
    <Svg>
      <g opacity={ease(f, show, 8) * (1 - ease(f, end - 8, 8))} transform={`translate(${x + S},${y}) scale(${sc}) translate(${-(x + S)},${-y})`}>
        {quad(xm, y, false)}
        <g transform={fy}>{quad(xm, ym, ky < 0)}</g>
        <g transform={fx}>{quad(x, y, kx < 0)}</g>
        <g transform={`${fx} ${fy}`}>{quad(x, ym, kx * ky < 0)}</g>
      </g>
    </Svg>
  );
};

// ---------- the open 12 x 12 sheet: 60 px per unit, center (960, 470) ----------
const GB: Geo = { ox: 960, oy: 470, u: 60, n: 6 };
const around = (sx: number, sy: number, cx = 960, cy = 470) => `translate(${cx},${cy}) scale(${sx},${sy}) translate(${-cx},${-cy})`;
const Q: [number, number][] = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
/** The top and bottom triangles and the one large piece of the open sheet. */
const TOP = '720,110 1200,110 960,350';
const BOT = '720,830 1200,830 960,590';
const BIG = '600,110 720,110 960,350 1200,110 1320,110 1320,830 1200,830 960,590 720,830 600,830';
/** The open sheet a little smaller, clear of the chapter pill and the caption. */
const FIT = 'translate(960,474) scale(0.94) translate(-960,-470)';
const Folds: React.FC<{ color?: string; w?: number }> = ({ color = VIO, w = 6 }) => (
  <g>
    <line x1={960} y1={110} x2={960} y2={830} stroke={color} strokeWidth={w} strokeDasharray="16 10" />
    <line x1={600} y1={470} x2={1320} y2={470} stroke={color} strokeWidth={w} strokeDasharray="16 10" />
  </g>
);
/** One layer (quarter): the small triangle and the rest, optionally pushed away from the center by dx/dy. */
const Layer: React.FC<{ sx: number; sy: number; gap?: number; tri?: string; rest?: string }> = ({ sx, sy, gap = 0, tri = PURP, rest = '#fff' }) => (
  <g>
    <polygon points={poly(GB, REST)} transform={around(sx, sy)} fill={rest} stroke="#94a3b8" strokeWidth={2} />
    <g transform={`translate(${sx * gap * 0.4},${-sy * gap * 0.95})`}>
      <polygon points={poly(GB, TRI)} transform={around(sx, sy)} fill={tri} stroke={VIO} strokeWidth={3} />
    </g>
  </g>
);

/** A small right triangle (legs `a`), right angle at (x, y), opening in the direction (dx, 1). */
const Tri: React.FC<{ x: number; y: number; a: number; dx: number }> = ({ x, y, a, dx }) => (
  <polygon points={`${x},${y} ${x + dx * a},${y} ${x},${y + a}`} fill={PURP} stroke={VIO} strokeWidth={4} strokeLinejoin="round" />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snip = wf(scene, 0, 'snip');
  const open = wf(scene, 0, 'open');
  const how = wf(scene, 0, 'how');
  const p = clamp01((f - snip) / (open - snip));
  const x = 160 + 440 * p, y = 600 - 440 * p;
  return (
    <>
      <Svg>
        <Sheet g={GA} pulse={[wf(scene, 0, 'fold'), wf(scene, 0, 'twice')]} />
        <Lengths g={GA} />
        <line x1={160} y1={600} x2={600} y2={160} stroke="#94a3b8" strokeWidth={6} strokeDasharray="14 12" />
        <CutLine g={GA} seg={CUT} start={snip} dur={open - snip} />
        <Scissors x={x} y={y} angle={-45} snip={p < 1 ? Math.abs(Math.sin(f / 4)) : 0} s={1.3} />
      </Svg>
      <Chip x={1350} y={420} center start={how} color={AMB} size={96}>How many?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const [t12a, t12b] = sq(scene, 1, 'twelve twelve');
  const f1 = wf(scene, 1, 'folded');
  const f2 = wf(scene, 1, 'then');
  const figBack = L3 + 22;
  const figOp = f < L2 ? 1 - ease(f, L2 - 8, 8) : ease(f, figBack, 8);
  const cutAt = wf(scene, 3, 'cut');
  const pulses = ['two', 'three', 'four', 'five', 'eight'].map((t) => wf(scene, 4, t));
  return (
    <>
      <Svg>
        <g opacity={figOp}>
          <Sheet g={GA} tags={f < L2 || f >= L3} pulse={[wf(scene, 2, 'left'), wf(scene, 2, 'bottom')]} />
          {f < L2 && <><CutLine g={GA} seg={CUT} /><Lengths g={GA} /></>}
          {f >= L2 && <><CutLine g={GA} seg={CUT} start={cutAt} dur={40} /><Lengths g={GA} two={wf(scene, 3, 'two')} four={wf(scene, 3, 'four')} /></>}
        </g>
      </Svg>
      <FoldSheet x={160} y={160} S={660} show={L2 - 6} f1={f1} f2={f2} grow={L3} end={figBack + 6} />
      <Label x={490} y={82} start={t12a} end={f1 + 10}>12</Label>
      <Label x={96} y={456} start={t12b} end={f1 + 10}>12</Label>
      <QCard m1={wf(scene, 1, 'folded in half')} m2={wf(scene, 2, 'left and bottom')} m3={wf(scene, 3, 'straight cut')} m4={wf(scene, 4, 'after unfolding')} />
      <ChoiceRow x={910} y={750} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Edges: React.FC<{ g: Geo; at: number; topAt?: number }> = ({ g, at: a, topAt = 0.79 }) => {
  const L = g.u * g.n;
  return (
    <Fade from={a}>
      <line x1={g.ox} y1={g.oy - L} x2={g.ox + L} y2={g.oy - L} stroke="#94a3b8" strokeWidth={14} />
      <line x1={g.ox + L} y1={g.oy - L} x2={g.ox + L} y2={g.oy} stroke="#94a3b8" strokeWidth={14} />
      <text x={g.ox + L * topAt} y={g.oy - L + 118} textAnchor="middle" fontSize={50} fontWeight={800} fill="#64748b">open edge</text>
      <text transform={`translate(${g.ox + L + 46},${g.oy - L * 0.62}) rotate(-90)`} textAnchor="middle" fontSize={50} fontWeight={800} fill="#64748b">open edge</text>
    </Fade>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <FigA />
      <Fade from={wf(scene, 0, 'left')}>
        <line x1={160} y1={160} x2={160} y2={820} stroke={VIO} strokeWidth={16} />
      </Fade>
      <Fade from={wf(scene, 0, 'bottom')}>
        <line x1={160} y1={820} x2={820} y2={820} stroke={VIO} strokeWidth={16} />
      </Fade>
      <Edges g={GA} at={wf(scene, 0, 'top')} />
    </Svg>
    <QCard />
    <ChoiceRow x={910} y={750} />
  </>
);

// ---------- try1 (pause) ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><FigA g={GP} size={56} w={8} /></Svg>
    <QCard x={505} y={130} w={920} />
    <ChoiceRow x={520} y={750} />
    <Countdown scene={scene} seconds={5} x={1656} y={598} tick={TICK} />
  </>
);

// ---------- solution 1: layers ----------
const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L = (i: number) => at(scene, i);
  const fill = w(2, 'triangle');
  const four = w(3, 'four small');
  return (
    <>
      <Svg>
        <Fade from={w(0, 'stack') - 20}>
          {[3, 2, 1].map((k) => <rect key={k} x={GA.ox + 8 * k} y={GA.oy - 660 + 8 * k} width={660} height={660} fill="#fff" stroke="#94a3b8" strokeWidth={3} />)}
        </Fade>
        <Sheet g={GA} />
        <Fade from={fill}><polygon points={poly(GA, TRI)} fill={PURP} /></Fade>
        <CutLine g={GA} seg={CUT} />
        <Lengths g={GA} />
        {[0, 1, 2, 3].map((k) => (
          <Fade key={k} from={four + k * 8}>
            <g transform={`translate(0,${(1 - ease(f, four + k * 8, 14)) * -60})`}><Tri x={960 + k * 225} y={470} a={180} dx={1} /></g>
          </Fade>
        ))}
      </Svg>
      <Label x={1360} y={220} start={w(0, 'layers')} end={L(1)} size={200} color={VIO}>?</Label>
      <Chip x={960} y={270} start={w(1, 'two')} end={fill} color={GRN} soft size={64}>1 fold → 2 layers</Chip>
      <Chip x={960} y={420} start={w(1, 'four')} end={fill} color={GRN} size={64}>2 folds → 4 layers</Chip>
      <Chip x={960} y={300} start={fill} end={L(3)} color={VIO} soft size={60}>one triangle in every layer</Chip>
      <Label x={1360} y={200} start={w(3, 'apart')} size={200} color={AMB}>?</Label>
    </>
  );
};

// ---------- solution 1: which folds does the triangle touch ----------
const Touch: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L3 = at(scene, 2);
  return (
    <>
      <Svg>
        <Sheet g={GA} />
        <polygon points={poly(GA, TRI)} fill={PURP} />
        <CutLine g={GA} seg={CUT} />
        <Lengths g={GA} />
        <Fade from={w(0, 'one of its sides')}>
          <line x1={160} y1={160} x2={160} y2={600} stroke={AMB} strokeWidth={18} strokeLinecap="round" />
        </Fade>
        <Fade from={w(2, 'bottom')}>
          <line x1={160} y1={820} x2={820} y2={820} stroke="#94a3b8" strokeWidth={16} />
        </Fade>
        <Fade from={w(2, 'two')}>
          <path d="M 230,604 h 50 M 255,604 V 812 M 230,812 h 50" fill="none" stroke={RED} strokeWidth={8} />
          <text x={320} y={735} fontSize={80} fontWeight={900} fill={RED} textAnchor="middle">2</text>
        </Fade>
      </Svg>
      <Label x={940} y={240} center={false} start={w(0, 'left')} end={w(2, 'bottom')} size={64} color={AMB}>one side is on the left fold</Label>
      <Chip x={940} y={400} start={w(1, 'still joined')} end={w(2, 'bottom')} color={GRN} size={72}>fold = still joined</Chip>
      <Chip x={940} y={550} start={w(1, 'still joined') + 12} end={w(2, 'bottom')} color={VIO} soft size={64}>a fold isn’t a cut</Chip>
      <Label x={940} y={330} center={false} start={w(2, 'bottom')} size={64}>bottom fold:</Label>
      <Chip x={940} y={460} start={w(2, 'never')} color={VIO} soft size={72}>never touched</Chip>
    </>
  );
};

// ---------- solution 1: unfold ----------
const Unfold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L = (i: number) => at(scene, i);
  const o1 = w(0, 'open'), o2 = w(2, 'open');
  const kx = 1 - 2 * ease(f, o1, 36), ky = 1 - 2 * ease(f, o2, 36);
  const join = w(1, 'join');
  const gap = 34 * (1 - ease(f, join, 20));
  const g1 = w(0, 'left');
  const x = w(3, 'nothing');
  return (
    <>
      <Svg>
        <g transform={FIT}>
        <rect x={600} y={110} width={720} height={720} fill="none" stroke="#b8bfce" strokeWidth={4} strokeDasharray="12 10" />
        <Layer sx={1} sy={1} />
        {f >= o1 && <Layer sx={kx} sy={1} />}
        {f >= o2 && <><Layer sx={1} sy={ky} /><Layer sx={kx} sy={ky} /></>}
        <Folds />
        <Fade from={g1} to={o2}><line x1={960} y1={110} x2={960} y2={470} stroke={AMB} strokeWidth={14} strokeLinecap="round" /></Fade>
        <Fade from={w(2, 'bottom')} to={x}><line x1={600} y1={470} x2={1320} y2={470} stroke={AMB} strokeWidth={14} strokeLinecap="round" /></Fade>
        </g>
        {/* L2: the four small triangles pair up */}
        <Fade from={L(1)} to={L(2)}>
          {[260, 500].map((y) => (
            <g key={y}>
              <Tri x={1620 - gap} y={y} a={160} dx={-1} />
              <Tri x={1620 + gap} y={y} a={160} dx={1} />
            </g>
          ))}
        </Fade>
        <g transform={FIT}>
        <Fade from={x}>
          <polygon points={TOP} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <polygon points={BOT} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <line x1={960} y1={362} x2={960} y2={578} stroke={RED} strokeWidth={8} strokeDasharray="14 12" />
          <path d="M 930,440 L 990,500 M 990,440 L 930,500" stroke={RED} strokeWidth={14} strokeLinecap="round" />
        </Fade>
        </g>
      </Svg>
      <Label x={330} y={400} start={g1} end={L(1)} size={64} color={VIO}>open the<br />left fold</Label>
      <Label x={1610} y={700} start={w(1, 'two bigger')} end={L(2)} size={60} color={VIO}>2 bigger triangles</Label>
      <Label x={330} y={400} start={w(2, 'bottom')} end={L(3)} size={64} color={VIO}>open the<br />bottom fold</Label>
      <Label x={1600} y={200} start={w(2, 'top')} size={72} color={VIO}>top</Label>
      <Label x={1600} y={660} start={w(2, 'other')} size={72} color={VIO}>bottom</Label>
      <Chip x={1600} y={430} center start={w(3, 'separate')} color={RED} soft size={64}>not joined</Chip>
    </>
  );
};

// ---------- solution 1: the rest ----------
const Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L = (i: number) => at(scene, i);
  const join = w(1, 'open into');
  const gap = 36 * (1 - ease(f, join, 24));
  const end = lineEnd(scene, 3);
  return (
    <>
      <Svg>
        <Fade to={L(1) + 8}>
          <Sheet g={GA} />
          <polygon points={poly(GA, TRI)} fill={PURP} />
          <Fade from={w(0, 'rest')}><polygon points={poly(GA, REST)} fill={GFILL} /></Fade>
          <CutLine g={GA} seg={CUT} />
          <Lengths g={GA} />
          <Fade from={w(0, 'left')}><line x1={160} y1={600} x2={160} y2={820} stroke={AMB} strokeWidth={18} strokeLinecap="round" /></Fade>
          <Fade from={w(0, 'bottom')}><line x1={160} y1={820} x2={820} y2={820} stroke={AMB} strokeWidth={18} strokeLinecap="round" /></Fade>
        </Fade>
        <Fade from={L(1)}>
          <g transform={`translate(-240,0) ${FIT}`}>
            {Q.map(([sx, sy]) => (
              <g key={`${sx}${sy}`} transform={`translate(${sx * gap},${-sy * gap * 0.15})`}>
                <polygon points={poly(GB, REST)} transform={around(sx, sy)} fill={GFILL} />
              </g>
            ))}
            <polygon points={TOP} fill={PURP} stroke={VIO} strokeWidth={4} />
            <polygon points={BOT} fill={PURP} stroke={VIO} strokeWidth={4} />
            <Fade from={join + 20}><polygon points={BIG} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></Fade>
            <Folds />
          </g>
        </Fade>
      </Svg>
      <Label x={940} y={330} center={false} start={w(0, 'left')} end={L(1)} size={64} color={AMB}>touches both folds</Label>
      <Label x={1150} y={180} center={false} start={w(2, 'two')} size={68}>2 triangles</Label>
      <Label x={1150} y={290} center={false} start={w(2, 'large')} size={68} color={GRN}>+ 1 large piece</Label>
      <Label x={1150} y={400} center={false} start={w(2, 'makes')} size={68}>=</Label>
      <Chip x={1240} y={395} start={w(3, 'three')} color={OK} size={76}>3 pieces</Chip>
      <ChoiceRow x={1160} y={620} start={at(scene, 4)} greenAt={w(4, 'b')} />
      <Confetti x={1400} y={520} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: draw the open sheet ----------
const Stroke: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; dur?: number }> = ({ x1, y1, x2, y2, start, dur = 24 }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0) return null;
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={INK} strokeWidth={10} strokeLinecap="round" />;
};
const Open: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L = (i: number) => at(scene, i);
  const [t12a, t12b] = sq(scene, 0, 'twelve twelve');
  const loose1 = w(3, 'loose'), loose2 = w(4, 'loose');
  const up = -18 * ease(f, loose1, 20), down = 18 * ease(f, loose2, 20);
  const whole = w(6, 'whole');
  return (
    <>
      <Svg>
        <g transform={FIT}>
        <rect x={600} y={110} width={720} height={720} fill="#fff" stroke="#94a3b8" strokeWidth={4} />
        <Fade from={w(0, 'sheet')}><Folds color="#b8a9ff" /></Fade>
        <Fade from={whole}><polygon points={BIG} fill={GFILL} stroke={INK} strokeWidth={4} /></Fade>
        {/* gaps left behind by the loose triangles */}
        <Fade from={loose1}><polygon points={TOP} fill={C.bg} /></Fade>
        <Fade from={loose2}><polygon points={BOT} fill={C.bg} /></Fade>
        <Fade from={loose1}>
          <g transform={`translate(0,${up})`}><polygon points={TOP} fill={PURP} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
        </Fade>
        <Fade from={loose2}>
          <g transform={`translate(0,${down})`}><polygon points={BOT} fill={PURP} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
        </Fade>
        <Fade to={loose1}>
          <Stroke x1={960} y1={350} x2={1200} y2={110} start={w(2, 'climbs')} />
          <Stroke x1={960} y1={350} x2={720} y2={110} start={w(3, 'mirror')} />
        </Fade>
        <Fade to={loose2}>
          <Stroke x1={960} y1={590} x2={1200} y2={830} start={w(4, 'mirror')} />
          <Stroke x1={960} y1={590} x2={720} y2={830} start={w(4, 'mirror') + 10} />
        </Fade>
        <Fade from={w(2, 'two')} to={whole}>
          <path d="M 938,350 h -26 M 925,350 V 470 M 938,470 h -26" fill="none" stroke={RED} strokeWidth={7} />
          <text x={882} y={430} fontSize={60} fontWeight={900} fill={RED} textAnchor="middle">2</text>
        </Fade>
        <Fade from={w(5, 'below')} to={whole}>
          <path d="M 938,470 h -26 M 925,470 V 590 M 938,590 h -26" fill="none" stroke={RED} strokeWidth={7} />
          <text x={882} y={550} fontSize={60} fontWeight={900} fill={RED} textAnchor="middle">2</text>
        </Fade>
        <Fade from={w(1, 'center')}><circle cx={960} cy={470} r={16} fill={AMB} stroke="#fff" strokeWidth={4} /></Fade>
        </g>
      </Svg>
      <Label x={960} y={58} start={t12a} end={L(1)}>12</Label>
      <Label x={565} y={440} start={t12b} end={L(1)}>12</Label>
      <Label x={1360} y={440} center={false} start={w(1, 'center')} end={L(2)} color={AMB} size={64}>center</Label>
      <Label x={90} y={420} center={false} start={w(3, 'letter v')} end={whole} size={72} color={VIO}>a letter V</Label>
      <Label x={1360} y={400} center={false} w={500} start={w(5, 'never meet')} end={whole} size={64} color={GRN}>the cuts never meet</Label>
      <Chip x={1420} y={170} start={w(6, 'top')} color={VIO} soft size={72}>top</Chip>
      <Chip x={1420} y={690} start={w(6, 'bottom')} color={VIO} soft size={72}>bottom</Chip>
      <Chip x={1420} y={430} start={w(6, 'bow', 1)} color={GRN} soft size={72}>bow tie</Chip>
      <Chip x={90} y={400} start={w(7, 'three')} color={OK} size={76}>3 pieces</Chip>
      <Chip x={90} y={560} start={w(8, 'every fold')} color={VIO} size={60}>fold = mirror</Chip>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- traps ----------
const TagChip: React.FC<{ letter: string; val: string; start: number; end?: number; strike: number }> = ({ letter, val, start, end = INF, strike }) => (
  <>
    <Chip x={110} y={150} start={start} end={end} color={RED} soft size={68}>{letter} · {val}</Chip>
    <Strike x={105} y={200} w={250} start={strike} end={end} />
  </>
);
const SMALL = 'translate(960,470) scale(0.9) translate(-960,-470)';
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L = (i: number) => at(scene, i);
  const snap = w(1, 'left');
  const gap = 36 * (1 - ease(f, snap, 24));
  const gA: Geo = { ox: 200, oy: 800, u: 80, n: 6 };
  const cutApart = w(5, 'folds');
  const spread = 26 * ease(f, cutApart, 24);
  return (
    <>
      {/* D: four loose triangles */}
      <TagChip letter="D" val="5" start={w(0, 'd')} end={L(2)} strike={snap} />
      <Svg>
        <Fade from={w(0, 'counts')} to={L(2)}>
          <g transform={SMALL}>
          {Q.map(([sx, sy]) => <Layer key={`${sx}${sy}`} sx={sx} sy={sy} gap={gap} rest={GFILL} />)}
          <Fade from={snap}><Folds color={AMB} w={8} /></Fade>
          </g>
        </Fade>
      </Svg>
      <EqSplit x={1420} y={380} size={84} end={snap} parts={[[T`4`, w(0, 'four')], [T`{}+1`, w(0, 'plus')], [T`{}=5`, w(0, 'large')]]} />
      <Chip x={1400} y={540} start={w(1, 'they')} end={L(2)} color={GRN} size={64}>they pair up</Chip>
      {/* A: never unfolded */}
      <TagChip letter="A" val="2" start={w(2, 'a')} end={L(3)} strike={w(2, 'never unfolded') + 16} />
      <Svg>
        <Fade from={L(2)} to={L(3)}>
          <Sheet g={gA} />
          <polygon points={poly(gA, TRI)} fill={PURP} />
          <polygon points={poly(gA, REST)} fill={GFILL} />
          <CutLine g={gA} seg={CUT} />
        </Fade>
      </Svg>
      <EqSplit x={900} y={300} size={84} end={L(3)} parts={[[T`1`, w(2, 'one')], [T`{}+1`, w(2, 'and')], [T`{}=2`, w(2, 'and') + 8]]} />
      <Chip x={900} y={480} start={w(2, 'never unfolded')} end={L(3)} color={RED} soft size={64}>still folded!</Chip>
      {/* C: one per layer */}
      <TagChip letter="C" val="4" start={w(3, 'c')} end={L(4)} strike={w(3, 'counted') + 24} />
      <Svg>
        <Fade from={L(3)} to={L(4)}>
          {[0, 1, 2, 3].map((k) => (
            <Fade key={k} from={w(3, 'c') + 14 + k * 7}>
              <rect x={200 + k * 400} y={370} width={300} height={300} fill="#fff" stroke="#94a3b8" strokeWidth={4} />
              <text x={350 + k * 400} y={545} textAnchor="middle" fontSize={60} fontWeight={900} fill={VIO}>layer {k + 1}</text>
            </Fade>
          ))}
        </Fade>
      </Svg>
      <Label x={960} y={730} start={w(3, 'counted') + 24} end={L(4)} size={72} color={RED}>a layer is not a piece</Label>
      {/* E: everything comes apart */}
      <TagChip letter="E" val="8" start={w(4, 'e')} strike={w(5, 'well')} />
      <Svg>
        <Fade from={L(4)}>
          <g transform={SMALL}>
          {Q.map(([sx, sy]) => (
            <g key={`${sx}${sy}`} transform={`translate(${sx * spread},${-sy * spread})`}><Layer sx={sx} sy={sy} rest={GFILL} /></g>
          ))}
          <Fade to={cutApart}><Folds /></Fade>
          <Fade from={cutApart}><Folds color={RED} w={8} /></Fade>
          </g>
        </Fade>
      </Svg>
      <EqSplit x={1420} y={300} size={84} parts={[[T`4`, w(4, 'four')], [T`{}\times 2`, w(4, 'two')], [T`{}=8`, w(4, 'each')]]} />
      <Label x={1620} y={480} w={440} start={cutApart} size={60} color={RED}>only if the folds were cut</Label>
    </>
  );
};

// ---------- variant ----------
const VFig: React.FC<{ cutAt?: number; six?: number; three?: number; tags?: boolean }> = ({ cutAt = -100, six = -100, three = -100, tags = true }) => (
  <g>
    <Sheet g={GV} tags={tags} />
    <CutLine g={GV} seg={VCUT} start={cutAt} dur={30} />
    <Fade from={six}>
      <path d="M 160,172 v -14 M 160,158 H 640 v 14" fill="none" stroke={INK} strokeWidth={5} />
      <text x={400} y={242} textAnchor="middle" fontSize={60} fontWeight={900} fill={INK}>6</text>
    </Fade>
    <Fade from={three}>
      <path d="M 808,580 h 16 V 820 h -16" fill="none" stroke={INK} strokeWidth={5} />
      <text x={862} y={720} textAnchor="middle" fontSize={60} fontWeight={900} fill={INK}>3</text>
    </Fade>
  </g>
);
const VCard: React.FC<{ a?: number; b?: number; c?: number; top?: number }> = ({ a = -100, b = -100, c = -100, top = 260 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 900, top, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, a, 14) }}>
      A 16 by 16 sheet is folded the same way into an 8 by 8 square.
      <span style={{ opacity: ease(f, b, 10) }}> A straight cut goes from 6 along the top side to 3 up the right side.</span>
      <span style={{ opacity: ease(f, c, 10), fontWeight: 900 }}> After unfolding, how many pieces?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const [t16a, t16b] = sq(scene, 0, 'sixteen sixteen');
  const f1 = w(0, 'folded');
  const f2 = w(0, 'same way');
  const grow = w(0, 'into');
  const figBack = grow + 22;
  return (
    <>
      <Svg>
        <Fade from={figBack}><VFig cutAt={w(1, 'cut')} six={w(1, 'six')} three={w(1, 'three')} /></Fade>
      </Svg>
      <FoldSheet x={160} y={180} S={640} show={0} f1={f1} f2={f2} grow={grow} end={figBack + 6} />
      <Label x={480} y={113} start={t16a} end={f1 + 10}>16</Label>
      <Label x={96} y={466} start={t16b} end={f1 + 10}>16</Label>
      <Label x={940} y={140} center={false} start={0} size={72} weight={900} color={GRN}>Your turn!</Label>
      <VCard a={w(0, 'sixteen')} b={w(1, 'cut')} c={w(2, 'after')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg><VFig /></Svg>
    <VCard top={100} />
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '1390px 660px', transform: 'scale(0.8)' }}>
      <Countdown scene={scene} seconds={5} x={1390} y={646} tick={TICK} />
    </div>
  </>
);
const GW: Geo = { ox: 960, oy: 470, u: 45, n: 8 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L = (i: number) => at(scene, i);
  const off = 28 * ease(f, w(1, 'fall off'), 24);
  const green = w(2, 'one large');
  const end = lineEnd(scene, 3);
  return (
    <>
      <Svg>
        <Fade to={L(1) + 8}>
          <VFig />
          <Fade from={w(0, 'triangle')}><polygon points={poly(GV, VTRI)} fill={PURP} /></Fade>
          <CutLine g={GV} seg={VCUT} />
          <Edges g={GV} at={w(0, 'top')} topAt={0.53} />
        </Fade>
        <Fade from={L(1)}>
          <g transform={FIT}>
          <rect x={600} y={110} width={720} height={720} fill="none" stroke="#b8bfce" strokeWidth={4} strokeDasharray="12 10" />
          {Q.map(([sx, sy]) => (
            <g key={`${sx}${sy}`}>
              <polygon points={poly(GW, VREST)} transform={around(sx, sy)} fill="#fff" />
              <Fade from={green}><polygon points={poly(GW, VREST)} transform={around(sx, sy)} fill={GFILL} /></Fade>
              <g transform={`translate(${sx * off},${-sy * off * 0.6})`}>
                <polygon points={poly(GW, VTRI)} transform={around(sx, sy)} fill={PURP} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              </g>
            </g>
          ))}
          <Folds />
          </g>
        </Fade>
      </Svg>
      <Label x={940} y={340} center={false} start={w(0, 'none')} end={L(1)} size={72} color={RED}>touches no fold</Label>
      <Label x={1400} y={250} center={false} start={w(1, 'four')} size={68} color={VIO}>4 triangles</Label>
      <Label x={1400} y={360} center={false} start={green} size={68} color={GRN}>1 large piece</Label>
      <EqSplit x={1400} y={470} size={84} parts={[[T`4`, w(2, 'four plus')], [T`{}+1`, w(2, 'plus')], [T`{}=`, w(2, 'makes')]]} />
      <Chip x={1400} y={600} start={w(3, 'five')} color={OK} size={76}>5 pieces</Chip>
      <Confetti x={1500} y={620} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Svg>
        <Fade from={wf(scene, 0, 'cut')} to={L2}>
          {[3, 2, 1, 0].map((k) => <rect key={k} x={780 + 24 * k} y={430 + 24 * k} width={300} height={300} fill="#fff" stroke="#94a3b8" strokeWidth={4} />)}
          <polygon points="780,630 780,430 980,430" fill={PURP} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </Fade>
        <Fade from={wf(scene, 1, 'joined')} to={L3}>
          <g transform="translate(960,590) scale(0.55) translate(-960,-470)">
            <polygon points={BIG} fill={GFILL} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            <Folds />
          </g>
        </Fade>
      </Svg>
      <Label x={960} y={180} start={wf(scene, 0, 'cut')} end={L2} size={72} weight={900}>One cut through a stack</Label>
      <Label x={960} y={280} start={wf(scene, 0, 'one copy')} end={L2} size={72} weight={900} color={VIO}>= one copy per layer</Label>
      <Label x={960} y={180} start={wf(scene, 1, 'joined')} end={L3} size={72} weight={900}>Joined by a crease</Label>
      <Label x={960} y={280} start={wf(scene, 1, 'together')} end={L3} size={72} weight={900} color={VIO}>→ one piece</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the surprise!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-layers': Layers,
  'sol1-touch': Touch,
  'sol1-unfold': Unfold,
  'sol1-rest': Rest,
  'sol2-open': Open,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the folded square with its straight cut. No count, no open sheet, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What Falls', <span key="n" style={{ color: RED }}>Out?</span>]}>
    <svg width={640} height={640} viewBox="30 40 830 830">
      <Sheet g={GA} size={72} />
      <CutLine g={GA} seg={CUT} w={16} />
      <Lengths g={GA} size={80} />
      <Scissors x={380} y={380} angle={-45} s={1.7} />
    </svg>
  </ThumbFrame>
);
export type { Scene };
