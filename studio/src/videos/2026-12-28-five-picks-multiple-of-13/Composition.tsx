import { Fragment as Frag } from 'react';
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

export const SLUG = '2026-12-28-five-picks-multiple-of-13';

const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#8d9ab3';
const PAGE_BG = '#c9cfdd';
type P = [number, number];

const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i. `skip` = which word of the phrase, `nth` = which occurrence. Throws if absent. */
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
/** Frames of a run of spoken words in order. */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 60, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={Math.max(56, size)} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; center?: boolean; soft?: boolean; size?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, center = false, soft = false, size = 50, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: '50% 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Box: React.FC<{ x: number; y: number; w?: number; h?: number; tex: string; start: number; end?: number; color?: string; dashed?: boolean; size?: number }> = ({ x, y, w = 420, h = 110, tex, start, end = INF, color = GRN, dashed = false, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color === GREY ? GREY : C.ink} />
    </div>
  );
};

/** Number tile centred at (x, y). */
const Tile: React.FC<{ x: number; y: number; n: number | string; size?: number; col?: string; solid?: boolean; ring?: boolean }> = ({ x, y, n, size = 90, col: c0, solid = false, ring = false }) => {
  const c = c0 ?? GREY;
  const on = solid && c0;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: on ? c : '#fff', border: `5px solid ${c}`, color: on ? '#fff' : c0 ? c : C.ink,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, Math.round(size * 0.55)), fontWeight: 900, boxShadow: ring ? `0 0 0 8px ${c}55` : '0 3px 10px rgba(30,40,80,0.08)' }}>
      {n}
    </div>
  );
};

// ---------- clock ----------
const rowX = (i: number, n = 12, pitch = 130) => 960 - ((n - 1) * pitch) / 2 + i * pitch;
const rowOf = (n: number, y: number, pitch = 130): P[] => Array.from({ length: n }, (_, i) => [rowX(i, n, pitch), y]);
const spotPos = (i: number, n: number, cx: number, cy: number, R: number): P => [cx + R * Math.sin((2 * Math.PI * i) / n), cy - R * Math.cos((2 * Math.PI * i) / n)];

type St = 'off' | 'on' | 'ghost' | 'vio' | 'vioSoft' | 'ok';
const Spot: React.FC<{ x: number; y: number; n: number | string; size?: number; st?: St; o?: number; s?: number }> = ({ x, y, n, size = 84, st = 'off', o = 1, s = 1 }) => {
  const bg = st === 'on' ? GRN : st === 'vio' ? VIO : st === 'ok' ? OK : st === 'vioSoft' ? 'rgba(123,97,255,0.16)' : '#fff';
  const bd = st === 'on' ? GRN : st === 'vio' || st === 'vioSoft' ? VIO : st === 'ok' ? OK : PAGE_BG;
  const fg = st === 'on' || st === 'vio' || st === 'ok' ? '#fff' : st === 'vioSoft' ? VIO : st === 'ghost' ? GREY : C.ink;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: bg, border: `5px ${st === 'ghost' ? 'dashed' : 'solid'} ${st === 'ghost' ? GREY : bd}`, color: fg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: o, transform: `scale(${s})`, boxShadow: st === 'ghost' ? 'none' : '0 3px 10px rgba(30,40,80,0.10)' }}>
      {n}
    </div>
  );
};

type SpotSt = { st?: St; o?: number; s?: number } | null;
/** n-spot clock: faint ring + spots. `spots(i)` gives each spot's style (null = not drawn). */
const Clock: React.FC<{ n?: number; cx: number; cy: number; R: number; size?: number; spots: (i: number) => SpotSt; start?: number; end?: number }> = ({ n = 13, cx, cy, R, size = 84, spots, start = -20, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={8} />
      </svg>
      {range(n).map((i) => {
        const sp = spots(i);
        if (!sp) return null;
        const [x, y] = spotPos(i, n, cx, cy, R);
        return <Spot key={i} x={x} y={y} n={i} size={size} st={sp.st} o={sp.o} s={sp.s} />;
      })}
    </div>
  );
};

/** Lit dots on a set of spots, with an optional one-step slide ALONG THE ARC (clockwise) at `slide`. */
const Dots: React.FC<{ set: number[]; n?: number; cx: number; cy: number; R: number; size?: number; start: number; end?: number; slide?: number; dur?: number; col?: St; tags?: boolean }> = ({
  set, n = 13, cx, cy, R, size = 84, start, end = INF, slide, dur = 26, col = 'on', tags = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  const p = slide === undefined ? 0 : ease(f, slide, dur);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {set.map((s) => {
        const a = (2 * Math.PI * (s + p)) / n;
        const x = cx + R * Math.sin(a), y = cy - R * Math.cos(a);
        const [tx, ty] = [cx + (R + 72) * Math.sin(a), cy - (R + 72) * Math.cos(a)];
        return (
          <Frag key={s}>
            <Spot x={x} y={y} n={p < 0.5 ? s : (s + 1) % n} size={size} st={col} />
            {tags && p > 0.05 && <div style={{ position: 'absolute', left: tx - 60, top: ty - 30, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, (slide ?? 0) + 6, 8) }}>+1</div>}
          </Frag>
        );
      })}
    </div>
  );
};

const CX = 560, CY = 470, CR = 285;
const Clock13: React.FC<{ spots: (i: number) => SpotSt; start?: number; end?: number }> = ({ spots, start, end }) => <Clock cx={CX} cy={CY} R={CR} spots={spots} start={start} end={end} />;
const Lit13: React.FC<Omit<React.ComponentProps<typeof Dots>, 'cx' | 'cy' | 'R'>> = (p) => <Dots cx={CX} cy={CY} R={CR} {...p} />;

/** Arc arrow around a circle, clockwise, drawing itself on. */
const ArcArrow: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; start: number; end?: number; color?: string; dur?: number; w?: number }> = ({ cx, cy, r, a0, a1, start, end = INF, color = VIO, dur = 24, w = 10 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const a = a0 + (a1 - a0) * p;
  const pt = (t: number): P => [cx + r * Math.sin(t), cy - r * Math.cos(t)];
  const [sx, sy] = pt(a0), [ex, ey] = pt(a);
  const large = a - a0 > Math.PI ? 1 : 0;
  const tx = Math.cos(a), ty = Math.sin(a);
  const head = (s: number) => {
    const c = Math.cos(s), sn = Math.sin(s);
    const bx = -(tx * c - ty * sn), by = -(tx * sn + ty * c);
    return `${ex + 32 * bx} ${ey + 32 * by}`;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 8, 8) }} width={1920} height={1080}>
      <g stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey}`} />
        {p > 0.15 && <path d={`M ${head(0.5)} L ${ex} ${ey} L ${head(-0.5)}`} />}
      </g>
    </svg>
  );
};
const ang = (i: number, n = 13) => (2 * Math.PI * i) / n;

const CHOICES = ['39', '44', '55', '60', '99'];
/** The five choice chips. `start(i)` = when chip i appears, `read(i)` = when it is read aloud (glow), `hit` = when D turns green. */
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; read?: (i: number) => number; hit?: number; size?: number }> = ({ y, start, read, hit, size = 60 }) => {
  const f = useCurrentFrame();
  const xs = [260, 610, 960, 1310, 1660];
  return (
    <>
      {CHOICES.map((c, i) => {
        const s = start(i);
        if (f < s) return null;
        const p = pop(f, s);
        const glow = read && f >= read(i) ? 1 - ease(f, read(i) + 8, 36) : 0;
        const win = hit !== undefined && f >= hit;
        const right = win && i === 3;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 150, top: y, width: 300, boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, background: right ? OK : '#fff', color: right ? '#fff' : C.ink,
            border: `6px solid ${right ? OK : glow > 0.05 ? VIO : C.line}`, borderRadius: 26, padding: '12px 0', fontSize: size, fontWeight: 900, opacity: win && !right ? 0.4 : 1, transform: `scale(${p * (1 + 0.12 * glow + (right ? 0.1 * pop(f, hit!) : 0))})`, boxShadow: glow > 0.05 ? `0 0 0 ${8 * glow}px ${VIO}44` : '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: right ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            {c}
            {right && <span>{'\u2713'}</span>}
          </div>
        );
      })}
    </>
  );
};

/** 13 remainder bins. vals[i] = text inside (null = empty). */
const Bins: React.FC<{ y: number; start: number; end?: number; vals: (string | null)[]; st: (i: number) => 'ok' | 'grey' | 'empty'; h?: number }> = ({ y, start, end = INF, vals, st, h = 220 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(13).map((i) => {
        const x = 960 + (i - 6) * 134;
        const s = st(i);
        const t = start + 4 + i * 2;
        return (
          <Frag key={i}>
            <div style={{ position: 'absolute', left: x - 56, top: y, width: 112, height: h, boxSizing: 'border-box', borderRadius: 18, background: s === 'ok' ? OK : s === 'grey' ? '#eef0f6' : '#fff', border: `5px ${s === 'empty' ? 'dashed' : 'solid'} ${s === 'ok' ? OK : s === 'grey' ? GREY : PAGE_BG}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: s === 'ok' ? '#fff' : GREY, transform: `scale(${pop(f, t)})`, transformOrigin: '50% 100%' }}>{vals[i]}</div>
            <div style={{ position: 'absolute', left: x - 56, top: y + h + 8, width: 112, textAlign: 'center', fontSize: 48, fontWeight: 900, color: s === 'ok' ? OK : C.ink }}>{i}</div>
          </Frag>
        );
      })}
    </div>
  );
};

/** 13 piles with stacked bars: `bars(i)` = [neutral, green, purple] heights in px. */
const Piles: React.FC<{ y: number; start: number; end?: number; h: number; bars: (i: number) => [number, number, number] }> = ({ y, start, end = INF, h, bars }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(13).map((i) => {
        const x = 960 + (i - 6) * 134;
        const [n, g, v] = bars(i);
        return (
          <Frag key={i}>
            <div style={{ position: 'absolute', left: x - 56, top: y, width: 112, height: h, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${PAGE_BG}`, background: '#fff', overflow: 'hidden', display: 'flex', flexDirection: 'column-reverse' }}>
              <div style={{ height: g, background: GRN }} />
              <div style={{ height: v, background: VIO }} />
              <div style={{ height: n, background: '#b9c4dd' }} />
            </div>
            <div style={{ position: 'absolute', left: x - 56, top: y + h + 8, width: 112, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>{i}</div>
          </Frag>
        );
      })}
    </div>
  );
};

const Sticky: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; w?: number }> = ({ x, y, start, end = INF, children, w = 520 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, boxSizing: 'border-box', transform: `scale(${pop(f, start)}) rotate(-2deg)`, background: '#f1f2f6', border: `4px dashed ${GREY}`, borderRadius: 20, padding: '10px 24px', fontSize: 48, fontWeight: 800, color: GREY, textAlign: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {children}
    </div>
  );
};

const ChordLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={OK} strokeWidth={9} strokeLinecap="round" />;
};

/** The question, one line, for the pause cards and `asked` (choices go underneath). */
const QLine: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <Label x={960} y={y} start={start} w={1800} size={50} weight={800}>How many 5-element subsets of <Tex tex={T`\{1,2,\dots,12\}`} size={50} /> sum to a multiple of 13?</Label>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QLine y={130} start={-14} />
    <ChoiceRow y={225} start={() => -10} size={52} />
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={130} start={-14} w={1800} size={50} weight={800}>How many 4-element subsets of <Tex tex={T`\{1,2,\dots,10\}`} size={50} /> sum to a multiple of 11?</Label>
    {rowOf(10, 262, 130).map(([x, y], i) => <Tile key={i} x={x} y={y} n={i + 1} size={100} />)}
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);

// ---------- scenes ----------
/** The full question + choices. `m1` / `m2` = highlight frames, `read(i)` = when choice i is read. */
const QCard: React.FC<{ m1?: number; m2?: number; read?: (i: number) => number }> = ({ m1 = 1e6, m2 = 1e6, read }) => (
  <>
    {rowOf(12, 170).map(([x, y], i) => <Tile key={i} x={x} y={y} n={i + 1} />)}
    <Label x={960} y={290} start={-20} w={1640} size={64} weight={800}>
      How many <Mark on={m1}><b style={{ fontWeight: 800 }}>5-element</b></Mark> subsets of <Tex tex={T`\{1,2,3,\dots,12\}`} size={64} /> have a sum that is a <Mark on={m2}><b style={{ fontWeight: 800 }}>multiple of 13</b></Mark>?
    </Label>
    <ChoiceRow y={600} start={() => -60} read={read} />
  </>
);

const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win to={a(1, 0)}>
        <Label x={960} y={105} start={wf(scene, 0, 'seven')} size={110} weight={900}>792 sets</Label>
        <Bins y={300} start={2} vals={range(13).map(() => null)} st={() => 'empty'} h={200} />
        <Eq x={960} y={630} start={wf(scene, 0, 'never')} tex={T`792\div13`} size={90} center />
        <Label x={960} y={760} start={wf(scene, 0, 'comes')} size={64} color={RED} weight={900}>not a whole number</Label>
      </Win>
      <Win from={a(1, 0)} to={wf(scene, 1, 'different', 0, 12)}>
        <Clock13 start={a(1, 0.02)} spots={(i) => (i === 0 ? null : { st: 'off' })} />
        <Label x={1380} y={230} start={wf(scene, 1, 'pile')} size={300} color={GREY} weight={900}>?</Label>
        <Label x={1380} y={600} start={wf(scene, 1, 'which')} size={72} weight={900}>which pile?</Label>
      </Win>
      <Win from={wf(scene, 1, 'different', 0, 11)}><QCard /></Win>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const reads = [wf(scene, 2, 'thirty nine'), wf(scene, 2, 'forty four'), wf(scene, 2, 'fifty five'), wf(scene, 3, 'sixty'), wf(scene, 3, 'ninety nine')];
  return <QCard m1={wf(scene, 1, 'five element')} m2={wf(scene, 1, 'multiple')} read={(i) => reads[i]} />;
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const picks = [1, 2, 4, 7, 9];
  const lift = sq(scene, 0, 'pick five different numbers from');
  const tp = rowOf(12, 530);
  const nx = (v: number) => 300 + ((v - 15) * 1320) / 35;
  const [t15, t50] = [wf(scene, 1, 'fifteen'), wf(scene, 1, 'fifty')];
  const [t26, t39] = [wf(scene, 1, 'twenty six'), wf(scene, 1, 'thirty nine')];
  return (
    <>
      <QLine y={130} start={-14} />
      <ChoiceRow y={215} start={() => -10} size={52} />
      <Win to={a(1, 0)}>
        {tp.map(([x, y], i) => {
          const k = picks.indexOf(i + 1);
          const t = k < 0 ? INF : lift[1] + k * 9;
          const up = ease(f, t, 12);
          return <Tile key={i} x={x} y={y - 100 * up} n={i + 1} size={100} col={k >= 0 && f >= t ? VIO : undefined} solid={k >= 0 && f >= t} />;
        })}
        <Eq x={960} y={640} start={lift[0] + 40} tex={T`\{1,2,4,7,9\}`} size={72} center color={VIO} />
        <Label x={960} y={760} start={wf(scene, 0, 'order')} size={56} color={GREY}>order doesn&rsquo;t matter</Label>
      </Win>
      <Win from={a(1, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={nx(15)} y1={600} x2={nx(50)} y2={600} stroke={PAGE_BG} strokeWidth={10} strokeLinecap="round" />
          {([[15, t15, GRN], [26, t26, VIO], [39, t39, VIO], [50, t50, GRN]] as [number, number, string][]).map(([v, t, c]) => f >= t && <circle key={v} cx={nx(v)} cy={600} r={16} fill={c} />)}
        </svg>
        <Label x={nx(15)} y={520} start={t15} size={56} weight={900} color={GRN}>sum 15</Label>
        <Label x={nx(50)} y={520} start={t50} size={56} weight={900} color={GRN}>sum 50</Label>
        <Label x={nx(26)} y={520} start={t26} size={56} weight={900} color={VIO}>sum 26</Label>
        <Label x={nx(39)} y={520} start={t39} size={56} weight={900} color={VIO}>sum 39</Label>
        <Eq x={100} y={660} start={t15} tex={T`1+2+3+4+5=15`} size={56} />
        <Eq x={960} y={660} start={t50} tex={T`8+9+10+11+12=50`} size={56} />
        <Label x={960} y={780} start={wf(scene, 1, 'smallest')} size={56} color={GREY}>possible sums</Label>
      </Win>
    </>
  );
};

// -- Solution 1
const SolClock: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'numbers');
  const tz = wf(scene, 1, 'zero');
  const z = ease(f, tz, 14);
  return (
    <>
      <Clock13
        start={wf(scene, 0, 'clock')-60}
        spots={(i) => {
          if (i === 0) return f < wf(scene, 0, 'thirteen') ? null : f < tz ? { st: 'ghost' } : null;
          const t = t0 + i * 5;
          return { st: 'off', o: ease(f, t, 8), s: pop(f, t) };
        }}
      />
      {f >= tz && <Spot x={CX} y={CY - CR} n={0} st="ok" s={pop(f, tz)} o={z} />}
      <Box x={1440} y={220} w={720} h={120} tex={T`\{0,1,2,\dots,12\}`} start={wf(scene, 1, 'add')} color={VIO} size={60} />
      <Box x={1440} y={420} w={800} h={110} tex={T`+\,0\ \text{never changes a sum}`} start={wf(scene, 2, 'never')} color={GRN} size={56} />
      <Sticky x={1440} y={560} start={wf(scene, 2, 'take')} w={700}>take 0 out at the end</Sticky>
    </>
  );
};

const EX = [1, 2, 4, 7, 9];
const SolShift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const slide = wf(scene, 1, 'shift');
  const showA = wf(scene, 3, 'twelve');
  return (
    <>
      <Clock13 spots={() => ({ st: 'off' })} />
      <ArcArrow cx={CX} cy={CY} r={CR + 53} a0={ang(0.3)} a1={ang(3.6)} start={wf(scene, 0, 'shift')} end={a(1, 0)} />
      <Label x={1380} y={300} start={wf(scene, 0, 'moving')} end={a(1, 0)} size={64} color={VIO} weight={900}>one step clockwise</Label>
      <Lit13 set={EX} start={wf(scene, 1, 'take')} end={showA} slide={slide} tags={f >= wf(scene, 2, 'each')} />
      <EqSplit x={975} y={190} parts={[[T`\{1,2,4,7,9\}`, wf(scene, 1, 'nine')], [T`\to`, slide], [T`\{2,3,5,8,10\}`, wf(scene, 1, 'ten')]]} size={56} end={showA} />
      <EqSplit x={1010} y={340} parts={[[T`1+2+4+7+9=23`, wf(scene, 2, 'twenty three')]]} size={64} end={showA} />
      <Label x={1130} y={430} start={wf(scene, 2, 'grew')} end={showA} size={64} color={VIO} weight={900} center={false}>{'\u2193'} +5</Label>
      <EqSplit x={1010} y={530} parts={[[T`2+3+5+8+10=28`, wf(scene, 2, 'twenty eight')]]} size={64} end={showA} />
      <Win from={showA} to={a(4, 0)}>
        <Lit13 set={[12]} start={showA} slide={wf(scene, 3, 'wraps')} dur={26} col="on" />
        <Eq x={1300} y={200} start={wf(scene, 3, 'wraps')} tex={T`12\to0`} size={80} center />
        <Eq x={1300} y={330} start={wf(scene, 3, 'think')} tex={col(VIO, T`\text{think }13`)} size={64} center />
        <Eq x={1300} y={450} start={wf(scene, 3, 'thirteen')} tex={T`13\equiv0`} size={80} center />
        <Label x={1300} y={590} start={wf(scene, 3, 'remainders')} size={64} color={OK} weight={900}>same remainder</Label>
      </Win>
      <Win from={a(4, 0)}>
        <Card x={1000} y={170} w={860} h={500} start={wf(scene, 4, 'with')} color={VIO} />
        <div style={{ position: 'absolute', left: 1000, top: 200, width: 860, textAlign: 'center', ...fadeUp(f, wf(scene, 4, 'with')) }}>
          <div style={{ fontSize: 48, fontWeight: 900, color: VIO, letterSpacing: 2 }}>THE RULE</div>
          <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.25, marginTop: 14 }}>
            <Tex tex={T`k`} size={72} /> numbers
          </div>
          <div style={{ fontSize: 100, fontWeight: 900, color: VIO, lineHeight: 1, opacity: ease(f, wf(scene, 4, 'each'), 10) }}>{'\u21D2'}</div>
          <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.25, padding: '0 20px', opacity: ease(f, wf(scene, 4, 'each'), 10) }}>each shift adds <span style={{ color: VIO }}>k</span> to the remainder</div>
        </div>
      </Win>
    </>
  );
};

const MARK = [10, 2, 7, 12, 4, 9, 1, 6, 11, 3, 8, 0, 5]; // remainder of shift j of {1,2,4,7,9}
const RX = 1440, RY = 450, RR = 205;
const SolCycle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tm0 = wf(scene, 1, 'watch');
  const tj0 = wf(scene, 2, 'lands');
  const tEleven = wf(scene, 2, 'eleventh');
  const jumpAt = (k: number) => (k === 0 ? tm0 : tj0 + (k - 1) * 7);
  const kmax = MARK.reduce((acc, _, k) => (f >= jumpAt(k) ? k : acc), -1);
  const cur = f >= tEleven ? 11 : kmax;
  const shift = Math.max(0, cur);
  return (
    <>
      <Win to={a(3, 0)}>
        <Clock13 spots={() => ({ st: 'off' })} />
        <Lit13 set={EX.map((s) => (s + shift) % 13)} start={0} />
        <ArcArrow cx={CX} cy={CY} r={CR + 53} a0={ang(0.3)} a1={ang(0.3) + 2 * Math.PI * 0.97} start={wf(scene, 0, 'thirteen')} end={a(1, 0)} dur={50} />
        <Label x={1380} y={300} start={wf(scene, 0, 'every')} end={a(1, 0)} size={64} color={VIO} weight={900}>13 shifts: back home</Label>
        <Label x={CX} y={CY - 32} start={tEleven} size={64} color={VIO} weight={900}>shift 11</Label>
        <Eq x={RX} y={730} start={wf(scene, 2, 'remainder zero', 1)} tex={col(OK, T`0+2+5+7+12=26\ \checkmark`)} size={56} center />

        <Clock n={13} cx={RX} cy={RY} R={RR} size={80} start={wf(scene, 1, 'five')} spots={(i) => {
          const k = MARK.indexOf(i);
          if (kmax < 0) return { st: 'off' };
          if (k === cur) return { st: i === 0 && f >= tEleven ? 'ok' : 'vio', s: 1 + 0.18 * (1 - ease(f, jumpAt(k), 10)) };
          return k <= kmax ? { st: 'vioSoft' } : { st: 'off' };
        }} />
        <Label x={RX} y={RY - RR - 115} start={wf(scene, 1, 'remainder')} size={48} color={VIO} weight={900}>remainder of the sum</Label>
        <Label x={RX} y={RY - 40} start={wf(scene, 1, 'five')} size={72} color={VIO} weight={900}>+5</Label>
        <Eq x={RX} y={730} start={tm0} end={tj0 + 10} tex={T`23=13+10`} size={64} center />
      </Win>
      <Win from={a(3, 0)} to={a(5, 0)}>
        <Eq x={960} y={230} start={wf(scene, 3, 'jumps')} tex={T`j<13\text{ jumps of }k:\ \ j\times k=13,\,26,\,39,\dots?`} size={60} center />
        <Eq x={960} y={420} start={wf(scene, 4, 'prime')} tex={col(VIO, T`13\text{ is prime}`)} size={80} center />
        <Eq x={960} y={560} start={wf(scene, 4, 'any')} tex={T`j<13,\ k<13:\ \text{neither has a factor }13`} size={64} center />
        <Eq x={960} y={700} start={wf(scene, 4, 'size')} tex={col(RED, T`\Rightarrow\ \text{never home early}`)} size={64} center />
      </Win>
      <Win from={a(5, 0)}>
        {MARK.map((m, k) => {
          const [x, y] = spotPos(k, 13, 560, 470, 270);
          const z = m === 0 && f > wf(scene, 5, 'remainder');
          const t = a(5, 0.03 + k * 0.02);
          return <Spot key={k} x={x} y={y} n={m} size={88} st={z ? 'ok' : 'vioSoft'} s={pop(f, t) * (z ? 1.2 : 1)} o={ease(f, t, 6)} />;
        })}
        <Label x={560} y={410} start={a(5, 0.2)} w={330} size={48} color={GREY}>remainders in one cycle</Label>
        <Label x={1380} y={300} start={wf(scene, 5, 'thirteen')} size={72} weight={900}>13 subsets</Label>
        <Label x={1380} y={430} start={wf(scene, 5, 'exactly')} size={64} weight={900} color={OK}>exactly 1 with remainder 0</Label>
      </Win>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 1010;
  const ring = wf(scene, 2, 'uses');
  const t2 = sq(scene, 2, 'zero two five seven twelve');
  return (
    <>
      <Clock13 spots={() => ({ st: 'off' })} />
      {f >= t2[0] && [0, 2, 5, 7, 12].map((s, k) => {
        const [x, y] = spotPos(s, 13, CX, CY, CR);
        return f >= t2[k] ? <Spot key={s} x={x} y={y} n={s} st="on" s={pop(f, t2[k])} /> : null;
      })}
      {f >= ring && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={CX} cy={CY - CR} r={56} fill="none" stroke={RED} strokeWidth={9} opacity={ease(f, ring, 10)} />
        </svg>
      )}
      <EqSplit x={X} y={150} parts={[[T`\dbinom{13}{5}`, wf(scene, 0, 'choose')], [T`=1287`, wf(scene, 0, 'one thousand')]]} size={80} end={wf(scene, 1, 'divide')} />
      <Label x={X + 330} y={400} start={wf(scene, 1, 'one')} size={56} color={GREY}>1 in every 13: remainder 0</Label>
      <EqSplit x={X} y={150} parts={[[T`1287\div13`, wf(scene, 1, 'divide')], [col(OK, T`=99`), wf(scene, 1, 'ninety nine')]]} size={80} />
      <Label x={X + 330} y={280} start={wf(scene, 1, 'good')} size={56} color={OK} weight={900}>good sets, zero allowed</Label>
      <Label x={X + 330} y={620} start={wf(scene, 2, "isn't")} size={72} color={RED} weight={900}>0 is not allowed</Label>
    </>
  );
};

const RUNG_X = [360, 760, 1160, 1560];
const Rungs: React.FC<{ start: number; times: number[]; vals: number[]; hotAt: number }> = ({ start, times, vals, hotAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {RUNG_X.map((x, i) => {
        const t = times[i];
        const shown = f >= t;
        const s = start + i * 5;
        if (f < s) return null;
        const isHot = i === 3 && f >= hotAt;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 170, top: 235, width: 340, height: 150, boxSizing: 'border-box', background: isHot ? OK : '#fff', border: `6px solid ${isHot ? OK : shown ? GRN : PAGE_BG}`, borderRadius: 26, transform: `scale(${pop(f, s)})`, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', paddingTop: 6 }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: isHot ? '#fff' : GREY, lineHeight: 1.2 }}>size {i + 2}</div>
            <div style={{ fontSize: 76, fontWeight: 900, color: isHot ? '#fff' : shown ? C.ink : GREY, lineHeight: 1.1, transform: `scale(${shown ? pop(f, t) : 1})` }}>{shown ? vals[i] : '?'}</div>
          </div>
        );
      })}
    </>
  );
};

const SolClimb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const hit = lineEnd(scene, 5);
  const tv: number[] = [wf(scene, 2, 'six pairs'), wf(scene, 3, 'sixteen'), wf(scene, 4, 'thirty nine'), wf(scene, 5, 'sixty')];
  const CCX = 520, CCY = 620, CRR = 172;
  const tc = [wf(scene, 2, 'twelve'), wf(scene, 2, 'eleven'), a(2, 0.65), a(2, 0.69), a(2, 0.73), wf(scene, 2, 'seven')];
  const big = (rowY: number, l: number, p: Part[], end?: number) => <EqSplit key={`${l}-${rowY}`} x={560} y={rowY} parts={p} size={72} end={end} />;
  return (
    <>
      <Win to={a(1, 0)}>
        <Clock13 spots={() => ({ st: 'off' })} />
        <Lit13 set={[0, 2, 5, 7, 12]} start={0} />
        <EqSplit x={1000} y={150} parts={[[T`\{0,2,5,7,12\}`, wf(scene, 0, 'each')]]} size={60} />
        <EqSplit x={1000} y={240} parts={[[T`=0+\{2,5,7,12\}`, wf(scene, 0, 'zero', 0, 0, 1)]]} size={60} />
        <Label x={1425} y={350} start={wf(scene, 0, 'remove')} size={56} color={GREY}>the 99 good sets</Label>
        <div style={{ position: 'absolute', left: 1000, top: 430, width: 850, height: 90, display: 'flex', borderRadius: 20, overflow: 'hidden', border: `5px solid ${PAGE_BG}`, opacity: ease(f, wf(scene, 0, 'use'), 10) }}>
          <div style={{ width: 560, background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>skip 0</div>
          <div style={{ width: 290, background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 0, 'four'), 10) }}>use 0: ?</div>
        </div>
      </Win>
      <Win from={a(1, 0)}>
        <Rungs start={wf(scene, 1, 'need')} times={tv} vals={[6, 16, 39, 60]} hotAt={hit} />
        <Eq x={960} y={135} start={wf(scene, 1, 'count')} tex={T`\text{good}(k)=\text{with }0-\text{good}(k{-}1)`} size={56} center />
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        <Eq x={960} y={480} start={wf(scene, 1, 'need')} tex={T`\text{size }5=99-\text{size }4`} size={80} center />
        <Eq x={960} y={640} start={wf(scene, 1, 'size')} tex={col(VIO, T`\text{size }4=(\text{with }0)-\text{size }3`)} size={72} center />
      </Win>
      <Win from={a(2, 0)} to={a(3, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {range(6).map((j) => {
            const [x1, y1] = spotPos(j + 1, 13, CCX, CCY, CRR), [x2, y2] = spotPos(12 - j, 13, CCX, CCY, CRR);
            return <ChordLine key={j} x1={x1} y1={y1} x2={x2} y2={y2} start={tc[j]} />;
          })}
        </svg>
        <Clock n={13} cx={CCX} cy={CCY} R={CRR} size={72} spots={(i) => (i === 0 ? null : { st: 'off' })} start={a(2, 0)} />
        {['1+12', '2+11', '3+10', '4+9', '5+8', '6+7'].map((q, j) => <Eq key={q} x={1000} y={420 + j * 70} start={tc[j]} tex={`${q}=13`} size={56} />)}
        <Label x={1625} y={450} start={tv[0]} size={72} color={OK} weight={900}>6 pairs</Label>
        <Label x={1625} y={600} start={wf(scene, 2, 'thirteen')} w={460} size={48} color={GREY}>a pair adds to at most 23, so only 13 works</Label>
      </Win>
      <Win from={a(3, 0)} to={a(4, 0)}>
        {big(395, 3, [[T`\dbinom{13}{3}`, wf(scene, 3, 'three')], [T`=286`, wf(scene, 3, 'two hundred eighty six')]])}
        {big(620, 3, [[T`286\div13`, wf(scene, 3, 'over')], [T`=22`, wf(scene, 3, 'twenty two')]])}
        {big(730, 3, [[T`22-6`, wf(scene, 3, 'minus')], [col(OK, T`=16`), tv[1]]])}
      </Win>
      <Win from={a(4, 0)} to={a(5, 0)}>
        {big(395, 4, [[T`\dbinom{13}{4}`, wf(scene, 4, 'four')], [T`=715`, wf(scene, 4, 'seven hundred fifteen')]])}
        {big(620, 4, [[T`715\div13`, wf(scene, 4, 'over')], [T`=55`, wf(scene, 4, 'fifty five')]])}
        {big(730, 4, [[T`55-16`, wf(scene, 4, 'minus')], [col(OK, T`=39`), tv[2]]])}
      </Win>
      <Win from={a(5, 0)}>
        <EqSplit x={960} y={470} center parts={[[T`99-39`, wf(scene, 5, 'ninety nine')], [col(OK, T`=60`), tv[3]]]} size={110} />
        <ChoiceRow y={640} start={() => wf(scene, 5, 'choice')} hit={hit} />
        <Confetti x={960} y={560} start={hit} seed={7} />
      </Win>
      <Chime start={hit} />
    </>
  );
};

// -- Solution 2
const H = 260;
const Sol2Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tLevel = wf(scene, 1, 'all');
  const tSplit = wf(scene, 2, 'two');
  const tIf = wf(scene, 4, 'if');
  const lv = ease(f, tLevel, 16), sp = ease(f, tSplit, 18);
  const bars = (): [number, number, number] => [H * lv * (1 - sp), 0.6 * H * lv * sp, 0.4 * H * lv * sp];
  const BY = 300;
  const BX = [380, 560, 1080, 1260];
  const bar = (x: number, g: number, v: number, t: number) => (
    <div key={x} style={{ position: 'absolute', left: x - 56, top: BY + 20 + 260 - g - v, width: 112, height: g + v, borderRadius: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column', opacity: ease(f, t, 10), boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      <div style={{ height: v, background: VIO }} />
      <div style={{ height: g, background: GRN }} />
    </div>
  );
  return (
    <>
      <Label x={960} y={150} start={wf(scene, 0, 'thirteen')} end={a(1, 0)} size={56}>13 piles, one for each remainder</Label>
      <Bins y={BY} start={a(0, 0.02)} end={tLevel} vals={range(13).map(() => null)} st={() => 'empty'} h={H} />
      <Piles y={BY} start={tLevel - 2} end={tIf} h={H} bars={bars} />
      <Label x={960} y={150} start={wf(scene, 1, 'tie')} end={tIf} size={64} color={OK} weight={900}>zero allowed: all tie</Label>
      <Box x={500} y={720} w={860} h={90} tex={T`\text{skip }0`} start={wf(scene, 2, 'skip')} end={wf(scene, 3, 'skipping')} color={GRN} size={56} />
      <Box x={1420} y={720} w={860} h={90} tex={T`\text{use }0`} start={wf(scene, 2, 'use')} end={wf(scene, 3, 'using')} color={VIO} size={56} />
      <Box x={500} y={720} w={860} h={90} tex={T`\text{skip }0:\ \text{size }k\text{ from }1..12`} start={wf(scene, 3, 'skipping')} end={tIf} color={GRN} size={56} />
      <Box x={1420} y={720} w={860} h={90} tex={T`\text{use }0:\ \text{size }k{-}1\text{ from }1..12`} start={wf(scene, 3, 'using')} end={tIf} color={VIO} size={56} />
      <Win from={tIf}>
        <Label x={960} y={150} start={tIf} size={52} color={GREY}>not to scale</Label>
        <Label x={1500} y={BY + 40} start={tIf} size={56} color={VIO} weight={900} center={false}>use 0</Label>
        <Label x={1500} y={BY + 190} start={tIf} size={56} color={GRN} weight={900} center={false}>skip 0</Label>
        <Label x={470} y={BY - 40} start={tIf} size={56} weight={900}>size k</Label>
        <Label x={1170} y={BY - 40} start={wf(scene, 4, "it's")} size={56} weight={900}>size k + 1</Label>
        {bar(BX[0], 120, 130, tIf)}
        {bar(BX[1], 150, 100, tIf)}
        <Label x={BX[0]} y={BY + 292} start={tIf} size={48}>pile 1</Label>
        <Label x={BX[1]} y={BY + 292} start={tIf} size={48}>pile 0</Label>
        <Label x={470} y={BY + 360} start={wf(scene, 4, 'ahead')} size={56} color={OK} weight={900}>pile 0: ahead by one</Label>
        {bar(BX[2], 130, 120, wf(scene, 4, "it's"))}
        {bar(BX[3], 100, 150, wf(scene, 4, "it's"))}
        <Label x={BX[2]} y={BY + 292} start={wf(scene, 4, "it's")} size={48}>pile 1</Label>
        <Label x={BX[3]} y={BY + 292} start={wf(scene, 4, "it's")} size={48}>pile 0</Label>
        <Label x={1170} y={BY + 360} start={wf(scene, 4, 'behind')} size={56} color={RED} weight={900}>pile 0: behind by one</Label>
      </Win>
    </>
  );
};

const StripBox: React.FC<{ k: number; start: number; sign?: { t: number; v: '+1' | '\u22121' }; y: number; x: number }> = ({ k, start, sign, y, x }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = sign && f >= sign.t;
  const c = !on ? PAGE_BG : sign!.v === '+1' ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x - 125, top: y - 85, width: 250, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${c}`, borderRadius: 26, textAlign: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', paddingTop: 8 }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: GREY, lineHeight: 1.2 }}>size {k}</div>
      <div style={{ fontSize: 84, fontWeight: 900, color: c, lineHeight: 1.1, opacity: on ? ease(f, sign!.t, 8) : 0 }}>{sign?.v}</div>
    </div>
  );
};

const Sol2Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const sx = (k: number) => 960 + (k - 2.5) * 290;
  const sizeT = [wf(scene, 0, 'size zero'), ...['size one', 'size two', 'size three', 'size four', 'size five'].map((n) => wf(scene, 1, n))];
  const signT = [wf(scene, 0, 'ahead'), ...sq(scene, 1, 'behind ahead behind ahead behind')];
  // size one is "behind" (value -1)? Size 1 has no good subset: zero pile is behind by one. Order of speech: behind(1) ahead(2) behind(3) ahead(4) behind(5).
  const signV: ('+1' | '\u22121')[] = ['+1', '\u22121', '+1', '\u22121', '+1', '\u22121'];
  const tg = wf(scene, 2, 'one more');
  const gp = ease(f, tg, 22);
  const zx = 960 - 6 * 134;
  const tw = wf(scene, 4, 'when', 0, 0, 1);
  const t61 = wf(scene, 3, 'sixty one');
  const t60 = wf(scene, 3, 'sixty', 0, 0, 1);
  return (
    <>
      <Win to={a(2, 0)}>
        {range(6).map((k) => <StripBox key={k} k={k} x={sx(k)} y={240} start={sizeT[k]} sign={{ t: signT[k], v: signV[k] }} />)}
        <Eq x={960} y={500} start={wf(scene, 0, 'sum')} end={a(1, 0)} tex={T`\varnothing:\ \text{sum }0`} size={80} center />
        <Label x={960} y={650} start={wf(scene, 0, 'zero pile')} end={a(1, 0)} size={56} color={OK} weight={900}>the zero pile is ahead by one</Label>
        <Label x={960} y={450} start={a(1, 0.02)} size={56} weight={900}>zero pile: <span style={{ color: OK }}>+1 ahead</span>, <span style={{ color: RED }}>{'\u2212'}1 behind</span></Label>
        <Label x={960} y={580} start={wf(scene, 1, 'size two')} size={56} color={GREY}>one size up: ahead and behind swap</Label>
      </Win>
      <Win from={a(2, 0)} to={tw}>
        <EqSplit x={960} y={95} center parts={[[T`\dbinom{12}{5}`, wf(scene, 2, 'twelve')], [T`=792`, wf(scene, 2, 'seven hundred ninety two')]]} size={72} end={a(3, 0)} />
        <Chip x={1600} y={160} start={a(2, 0.02)} end={a(3, 0)} color={RED} soft center>size 5: {'\u2212'}1</Chip>
        <Bins y={380} start={a(2, 0.02)} vals={range(13).map((i) => (f >= t61 ? (i === 0 ? (f >= t60 ? '60' : null) : '61') : null))} st={(i) => (i === 0 ? 'ok' : 'grey')} h={180} />
        {f >= tg && f < a(3, 0) && (
          <div style={{ position: 'absolute', left: zx - 50, top: 270 + 130 * gp, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 20, border: '5px dashed #fff', color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tg, 6) }}>+1</div>
        )}
        <Eq x={960} y={690} start={wf(scene, 2, 'would')} end={a(3, 0)} tex={T`792+1=793`} size={80} center />
        <EqSplit x={960} y={130} center parts={[[T`793\div13`, wf(scene, 3, 'over')], [T`=61`, t61]]} size={72} end={tw} />
        <EqSplit x={960} y={230} center parts={[[T`61-1`, wf(scene, 3, 'short')], [col(OK, T`=60`), t60]]} size={72} end={tw} />
        <Eq x={960} y={700} start={wf(scene, 3, 'again')} end={tw} tex={T`60+12\times61=792`} size={64} center color={GREY} />
        {f >= a(3, 0) && <div style={{ position: 'absolute', left: zx - 56, top: 300, width: 112, height: 70, boxSizing: 'border-box', borderRadius: 16, border: `5px dashed ${OK}`, color: OK, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, a(3, 0), 8) }}>+1</div>}
      </Win>
      <Win from={tw}>
        <Chip x={960} y={300} start={tw} color={VIO} soft center size={64}>one size only? use the piles</Chip>
        <Label x={960} y={520} start={wf(scene, 4, 'without')} size={64} color={GREY}>no climb through sizes 2, 3 and 4</Label>
      </Win>
    </>
  );
};

// -- Traps
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; head: string; big: string; strike?: boolean }> = ({ x, y, w, h, start, end = INF, head, big, strike = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, overflow: 'hidden', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ background: RED, color: '#fff', fontSize: 48, fontWeight: 900, padding: '8px 0', textAlign: 'center' }}>{head}</div>
      <div style={{ textAlign: 'center', fontSize: 130, fontWeight: 900, color: RED, lineHeight: 1.3, position: 'relative' }}>
        {big}
        {strike && <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h}><line x1={w * 0.25} y1={150} x2={w * 0.25 + (w * 0.5) * ease(f, start + 12, 12)} y2={20} stroke={RED} strokeWidth={14} strokeLinecap="round" /></svg>}
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t0 = wf(scene, 0, 'zero');
  return (
    <>
      <Win to={a(1, 0)}>
        <TrapCard x={480} y={160} w={560} h={250} start={wf(scene, 0, 'ninety nine')} head="Choice E" big="99" strike />
        <Eq x={1000} y={170} start={wf(scene, 0, 'what')} tex={T`1287\div13=99`} size={72} />
        <Label x={1000} y={280} start={t0} size={52} color={RED} weight={900} center={false}>zero left in the set</Label>
        {rowOf(13, 520, 120).map(([x, y], i) => <Tile key={i} x={x} y={y} n={i} size={90} col={i === 0 && f >= t0 ? RED : undefined} ring={i === 0 && f >= t0} />)}
        <Label x={960} y={660} start={wf(scene, 0, 'starts')} size={64} weight={900} color={GREY}>the question starts at 1</Label>
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        <TrapCard x={480} y={160} w={560} h={250} start={wf(scene, 1, 'thirty nine')} head="Choice A" big="39" strike />
        <Box x={1360} y={230} w={700} h={110} tex={T`\text{size }4:\ 39`} start={wf(scene, 1, 'four')} color={GRN} />
        <Box x={1360} y={390} w={700} h={110} tex={T`\text{size }5:\ ?`} start={wf(scene, 1, 'stopping')} color={GREY} dashed />
        <Label x={960} y={600} start={wf(scene, 1, 'stopping')} size={72} color={RED} weight={900}>one step too early</Label>
      </Win>
      <Win from={a(2, 0)} to={a(3, 0)}>
        <TrapCard x={480} y={160} w={560} h={250} start={wf(scene, 2, 'fifty five')} head="Choice C" big="55" strike />
        <Eq x={1000} y={170} start={wf(scene, 2, 'sets')} tex={T`715\div13=55`} size={72} />
        <Label x={960} y={560} start={wf(scene, 2, 'zero')} size={64} color={RED} weight={900}>sets of 4, zero allowed</Label>
      </Win>
      <Win from={a(3, 0)} to={a(4, 0)}>
        <TrapCard x={480} y={160} w={560} h={250} start={wf(scene, 3, 'forty four')} head="Choice B" big="44" strike />
        <Eq x={1000} y={170} start={wf(scene, 3, 'took')} tex={T`99-55=44`} size={72} />
        <Label x={960} y={560} start={wf(scene, 3, 'all')} size={64} color={RED} weight={900}>took away too much</Label>
      </Win>
      <Win from={a(4, 0)}>
        <EqSplit x={960} y={200} center parts={[[T`55`, wf(scene, 4, 'sixteen')], [T`=39+{}`, wf(scene, 4, 'sixteen', 0, 6)], [col(RED, T`16`), wf(scene, 4, 'sixteen', 0, 12)]]} size={130} />
        <Label x={1040} y={400} start={wf(scene, 4, 'already')} size={64} color={RED} weight={900}>already have 0</Label>
        <Chip x={960} y={560} start={wf(scene, 4, "can't")} color={RED} soft center size={72}>{'{0, 0, \u2026}'}</Chip>
        {f >= wf(scene, 4, 'twice') && (
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <line x1={770} y1={660} x2={770 + 380 * ease(f, wf(scene, 4, 'twice'), 12)} y2={660 - 100 * ease(f, wf(scene, 4, 'twice'), 12)} stroke={RED} strokeWidth={14} strokeLinecap="round" />
          </svg>
        )}
      </Win>
    </>
  );
};

// -- Variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (p: string) => ease(f, wf(scene, 0, p), 12);
  return (
    <>
      <Clock n={11} cx={CX} cy={CY} R={260} size={80} start={wf(scene, 0, 'one', 0, 0, 0)} spots={(i) => (i === 0 ? null : { st: 'off' })} />
      <Card x={1000} y={290} w={840} h={370} start={0} color={VIO} />
      <div style={{ position: 'absolute', left: 1040, top: 325, width: 760, fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        <span style={{ opacity: t('how') }}>How many </span>
        <span style={{ opacity: t('four') }}><Mark on={wf(scene, 0, 'four element')}>4-element</Mark> subsets </span>
        <span style={{ opacity: t('of') }}>of <Tex tex={T`\{1,2,\dots,10\}`} size={56} /> </span>
        <span style={{ opacity: t('have') }}>have a sum that is a <Mark on={wf(scene, 0, 'multiple')}>multiple of 11</Mark>?</span>
      </div>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const hit = lineEnd(scene, 2);
  const VC = [CX, CY, 250] as const;
  const [vx, vy, vr] = VC;
  const chords = [wf(scene, 0, 'good'), wf(scene, 0, 'good', 0, 10), wf(scene, 0, 'good', 0, 20), wf(scene, 0, 'good', 0, 30), wf(scene, 0, 'good', 0, 40)];
  const tq = wf(scene, 3, 'size');
  const tz = wf(scene, 0, 'zero');
  return (
    <>
      <Win to={a(1, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {range(5).map((j) => {
            const [x1, y1] = spotPos(j + 1, 11, vx, vy, vr), [x2, y2] = spotPos(10 - j, 11, vx, vy, vr);
            return <ChordLine key={j} x1={x1} y1={y1} x2={x2} y2={y2} start={chords[j]} />;
          })}
        </svg>
        <Clock n={11} cx={vx} cy={vy} R={vr} size={80} start={0} spots={(i) => (i === 0 ? (f >= tz ? { st: 'ok', s: pop(f, tz) } : null) : { st: 'off' })} />
        <Eq x={1000} y={230} start={wf(scene, 0, 'eleven', 0, 0, 1)} tex={T`\text{pairs add to }11`} size={64} />
        <Eq x={1000} y={340} start={chords[0]} tex={T`1+10,\ 2+9,\ \dots,\ 5+6`} size={56} color={GREY} />
        <Chip x={1400} y={500} start={wf(scene, 0, 'five', 0, 0, 0)} color={OK} center size={96}>5 pairs</Chip>
      </Win>
      <Win from={a(1, 0)} to={tq}>
        <Box x={1400} y={210} w={560} tex={T`\text{size }2:\ 5`} start={a(1, 0)} />
        <Box x={1400} y={360} w={560} tex={T`\text{size }3:\ 10`} start={wf(scene, 1, 'ten')} />
        <Box x={1400} y={510} w={560} tex={T`\text{size }4:\ 20`} start={wf(scene, 2, 'twenty')} color={OK} />
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        <EqSplit x={420} y={135} parts={[[T`\dbinom{11}{3}`, wf(scene, 1, 'three')], [T`=165`, wf(scene, 1, 'one hundred sixty five')]]} size={72} />
        <EqSplit x={420} y={370} parts={[[T`165\div11`, wf(scene, 1, 'over')], [T`=15`, wf(scene, 1, 'fifteen')]]} size={72} />
        <EqSplit x={420} y={490} parts={[[T`15-5`, wf(scene, 1, 'minus')], [col(OK, T`=10`), wf(scene, 1, 'ten')]]} size={72} />
      </Win>
      <Win from={a(2, 0)} to={tq}>
        <EqSplit x={420} y={135} parts={[[T`\dbinom{11}{4}`, wf(scene, 2, 'four')], [T`=330`, wf(scene, 2, 'three hundred thirty')]]} size={72} />
        <EqSplit x={420} y={370} parts={[[T`330\div11`, wf(scene, 2, 'over')], [T`=30`, wf(scene, 2, 'thirty', 0, 0, 1)]]} size={72} />
        <EqSplit x={420} y={490} parts={[[T`30-10`, wf(scene, 2, 'minus')], [col(OK, T`=20`), wf(scene, 2, 'twenty')]]} size={72} />
        <Box x={960} y={720} w={560} h={130} tex={col(OK, T`\text{answer }20`)} start={wf(scene, 2, 'twenty')} color={OK} size={64} />
        <Confetti x={960} y={690} start={hit} seed={11} />
      </Win>
      <Chime start={hit} />
      <Win from={tq} to={a(4, 0)}>
        {range(5).map((k) => <StripBox key={k} k={k} x={960 + (k - 2) * 300} y={300} start={tq + k * 5} sign={{ t: k === 4 ? wf(scene, 3, 'ahead') : tq + k * 5 + 6, v: k % 2 === 0 ? '+1' : '\u22121' }} />)}
        <Label x={960} y={530} start={wf(scene, 3, 'zero')} size={64} color={OK} weight={900}>size 4: the zero pile is ahead by one</Label>
      </Win>
      <Win from={a(4, 0)}>
        <EqSplit x={960} y={110} center parts={[[T`\dbinom{10}{4}=210`, wf(scene, 4, 'two hundred ten')]]} size={72} />
        <EqSplit x={960} y={335} center parts={[[T`(210-1)`, wf(scene, 4, 'minus')], [T`{}\div11`, wf(scene, 4, 'over')], [T`=19`, wf(scene, 4, 'nineteen')]]} size={72} />
        <EqSplit x={960} y={460} center parts={[[T`19+1`, wf(scene, 4, 'one', 0, 0, 1)], [col(OK, T`=20\ \checkmark`), wf(scene, 4, 'twenty')]]} size={80} />
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win to={a(1, 0)}>
        <Clock13 spots={() => ({ st: 'off' })} />
        <Lit13 set={EX} start={wf(scene, 0, 'let')} slide={wf(scene, 0, 'shifting')} />
        <Card x={1000} y={170} w={860} h={430} start={wf(scene, 0, 'let')} color={VIO} />
        <div style={{ position: 'absolute', left: 1030, top: 200, width: 800, textAlign: 'center', ...fadeUp(f, wf(scene, 0, 'let')) }}>
          <div style={{ fontSize: 48, fontWeight: 900, color: VIO, letterSpacing: 2 }}>KEY IDEA</div>
          <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.2, marginTop: 20 }}>Let zero in: shift around a <span style={{ color: VIO }}>prime</span> clock.</div>
          <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.25, marginTop: 24, opacity: ease(f, wf(scene, 0, 'makes'), 12) }}>
            <span style={{ color: GRN }}>All the remainders tie.</span>
          </div>
        </div>
      </Win>
      <Win from={a(1, 0)}>
        <Chip x={960} y={200} start={wf(scene, 1, 'take')} color={VIO} soft center size={72}>zero out</Chip>
        <Eq x={960} y={400} start={wf(scene, 1, 'using')} tex={T`\text{good}(k)=\text{with }0-\text{good}(k{-}1)`} size={64} center />
        <Label x={960} y={560} start={wf(scene, 1, 'smaller')} size={64} weight={900} color={OK}>one size smaller</Label>
      </Win>
      <SignOff start={a(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-clock': SolClock,
  'sol1-shift': SolShift,
  'sol1-cycle': SolCycle,
  'sol1-count': SolCount,
  'sol1-climb': SolClimb,
  'sol2-rule': Sol2Rule,
  'sol2-flip': Sol2Flip,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): tiles 1..12 with a real good set (2, 3, 5, 7, 9: sum 26) lit. No answer, no choices.
export const Thumb: React.FC = () => {
  const lit = [2, 3, 5, 7, 9];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Luck or', <span key="a" style={{ color: RED }}>Pattern?</span>]}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 96px)', gap: 16 }}>
        {range(12).map((i) => {
          const on = lit.includes(i + 1);
          return (
            <div key={i} style={{ width: 96, height: 96, boxSizing: 'border-box', borderRadius: 20, background: on ? GRN : '#fff', border: `6px solid ${on ? GRN : '#c9cfdd'}`, color: on ? '#fff' : C.ink, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          );
        })}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
