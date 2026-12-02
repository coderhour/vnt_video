import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-biggest-tile-four';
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

type Words = Record<string, [string, number][]>;
const WCACHE: Record<string, [string, number][]> = {};
/** Spoken words of a line with their frames; hyphenated words ("twenty-five") are split into separate words. */
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  if (!WCACHE[key]) {
    const out: [string, number][] = [];
    for (const [w, fr] of (WORDS as unknown as Words)[key]) for (const p of w.split('-')) out.push([p, fr]);
    WCACHE[key] = out;
  }
  return WCACHE[key];
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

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

// ---------- the tiled rectangle: a 16 x 8 rectangle (u px per unit), 4-unit tiles that can merge into two 8-unit tiles ----------
const TiledRect: React.FC<{ x: number; y: number; u: number; merge?: number; start?: number; end?: number; pulseAt?: number }> = ({ x, y, u, merge = 0, start = -100, end = INF, pulseAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const small = 4 * u;
  const big = 8 * u;
  const pl = pulseAt < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt) / 22))) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 16 * u, height: 8 * u, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${1 + 0.04 * pl})` }}>
      {Array.from({ length: 8 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: (k % 4) * small, top: Math.floor(k / 4) * small, width: small, height: small, boxSizing: 'border-box', background: 'rgba(12,194,129,0.25)', border: `${Math.max(2, u / 8)}px solid ${GRN}`, opacity: 1 - merge }} />
      ))}
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: k * big, top: 0, width: big, height: big, boxSizing: 'border-box', background: 'rgba(123,97,255,0.14)', border: `${Math.max(3, u / 5)}px solid ${VIO}`, opacity: merge, transform: `scale(${0.96 + 0.04 * merge})` }} />
      ))}
    </div>
  );
};

// ---------- the 5 x 5 grid of (x, y) cells ----------
type G = { n: number; cell: number; gx: number; gy: number };
const G5: G = { n: 5, cell: 110, gx: 1000, gy: 225 };
const G6: G = { n: 6, cell: 88, gx: 1000, gy: 225 };
const ccx = (g: G, y: number) => g.gx + (y - 1) * g.cell + g.cell / 2;
const ccy = (g: G, x: number) => g.gy + (x - 1) * g.cell + g.cell / 2;

const GridBase: React.FC<{ g: G; start?: number; end?: number }> = ({ g, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const nums = Array.from({ length: g.n }, (_, k) => k + 1);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {nums.map((x) => nums.map((y) => (
        <div key={`${x}-${y}`} style={{ position: 'absolute', left: g.gx + (y - 1) * g.cell + 3, top: g.gy + (x - 1) * g.cell + 3, width: g.cell - 6, height: g.cell - 6, boxSizing: 'border-box', borderRadius: 14, background: y < x ? '#e9ebf1' : '#fff', border: y < x ? '3px solid #e9ebf1' : '3px solid #cfd4e2' }} />
      )))}
      {nums.map((k) => (
        <div key={`c${k}`} style={{ position: 'absolute', left: ccx(g, k) - 40, top: g.gy - 62, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO }}>{k}</div>
      ))}
      {nums.map((k) => (
        <div key={`r${k}`} style={{ position: 'absolute', left: g.gx - 90, top: ccy(g, k) - 32, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO }}>{k}</div>
      ))}
      <div style={{ position: 'absolute', left: g.gx - 90, top: g.gy - 62, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: MET, fontStyle: 'italic' }}>x</div>
      <div style={{ position: 'absolute', left: g.gx + g.n * g.cell + 14, top: g.gy - 62, fontSize: 52, fontWeight: 900, color: MET, fontStyle: 'italic' }}>y</div>
    </div>
  );
};

type Kind = 'green' | 'red' | 'lit' | 'mir' | 'ring' | 'dim';
const Cell: React.FC<{ g: G; x: number; y: number; start: number; end?: number; kind: Kind; pulse?: boolean }> = ({ g, x, y, start, end = INF, kind, pulse = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.08, pop(f, start));
  const pl = pulse ? 1 + 0.14 * Math.abs(Math.sin((f - start) / 5)) * (1 - ease(f, start + 20, 20)) : 1;
  const st: Record<Kind, { bg: string; bd: string; col: string; t: string }> = {
    green: { bg: OK, bd: OK, col: '#fff', t: '✓' },
    red: { bg: '#fde4e4', bd: RED, col: RED, t: '✗' },
    lit: { bg: 'rgba(123,97,255,0.32)', bd: VIO, col: VIO, t: '' },
    mir: { bg: 'rgba(33,196,93,0.22)', bd: OK, col: OK, t: '' },
    ring: { bg: 'transparent', bd: AMB, col: AMB, t: '' },
    dim: { bg: '#c9cdd8', bd: '#c9cdd8', col: '#fff', t: '' },
  };
  const s = st[kind];
  return (
    <div style={{ position: 'absolute', left: g.gx + (y - 1) * g.cell + 3, top: g.gy + (x - 1) * g.cell + 3, width: g.cell - 6, height: g.cell - 6, boxSizing: 'border-box', borderRadius: 14, background: s.bg, border: `${kind === 'ring' ? 8 : 4}px solid ${s.bd}`, color: s.col, fontSize: Math.min(60, g.cell * 0.55), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 6), transform: `scale(${Math.min(1, p) * pl})` }}>
      {s.t}
    </div>
  );
};
/** Cells that all appear together (or staggered by `gap` frames). */
const Cells: React.FC<{ g: G; list: [number, number][]; start: number | number[]; kind: Kind; end?: number; pulse?: boolean }> = ({ g, list, start, kind, end = INF, pulse }) => (
  <>
    {list.map(([x, y], k) => <Cell key={`${x}-${y}`} g={g} x={x} y={y} kind={kind} end={end} pulse={pulse} start={typeof start === 'number' ? start : start[k]} />)}
  </>
);
/** Number that pops under/next to the grid. */
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = OK, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 50, top: y, width: 100, textAlign: 'center', fontSize: 60, fontWeight: 900, color, transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{children}</div>;
};

const UP: [number, number][] = [1, 2, 3, 4, 5].flatMap((x) => [1, 2, 3, 4, 5].filter((y) => y >= x).map((y) => [x, y] as [number, number]));
const ALL: [number, number][] = [1, 2, 3, 4, 5].flatMap((x) => [1, 2, 3, 4, 5].map((y) => [x, y] as [number, number]));
const LOW: [number, number][] = ALL.filter(([x, y]) => y < x);
const GOOD: [number, number][] = [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 5], [3, 4], [3, 5], [4, 5]];
const MIX: [number, number][] = GOOD.filter(([x, y]) => x !== y);
const MIRROR: [number, number][] = MIX.map(([x, y]) => [y, x]);

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many pairs of whole numbers <Tex tex={T`(a, b)`} size={sz} /> with <span style={{ whiteSpace: 'nowrap' }}>{mk(m2, <Tex tex={T`a \le b \le 20`} size={sz} />)}</span> have this property: {mk(m3, <>the largest square tile with a whole-number side that covers an <Tex tex="a" size={sz} /> by <Tex tex="b" size={sz} /> rectangle exactly has side <Tex tex="4" size={sz} /></>)}?
    </div>
  );
};
const CHOICES = ['9', '10', '15', '19', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 14px', fontSize: Math.max(48, size), fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mult = wf(scene, 0, 'multiples of four', 2);
  const merge = ease(f, wf(scene, 0, "isn't four"), 22);
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - wf(scene, 0, 'multiples of')) / 24)));
  const lab = (extra: React.CSSProperties) => ({ position: 'absolute' as const, fontSize: 80, fontWeight: 900, color: VIO, transform: `scale(${1 + 0.25 * pl})`, ...extra });
  return (
    <>
      <TiledRect x={720} y={300} u={30} merge={merge} />
      <div style={lab({ left: 600, top: 385, width: 90, textAlign: 'center' })}>8</div>
      <div style={lab({ left: 720, top: 200, width: 480, textAlign: 'center' })}>16</div>
      <Chip x={960} y={580} center start={mult} end={wf(scene, 0, "isn't four")} color={GRN} soft size={56}>4 × 4 tiles</Chip>
      <Chip x={960} y={580} center start={wf(scene, 0, "isn't four")} color={VIO} size={56}>2 tiles</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'nine'), wf(scene, 3, 'ten'), wf(scene, 3, 'fifteen'), wf(scene, 3, 'nineteen'), wf(scene, 3, 'twenty-five')];
  return (
    <>
      <TiledRect x={720 + 840 * k} y={300 - 130 * k} u={30 - 15 * k} merge={1} />
      <QCard w={1440} sz={48} y={150} m2={wf(scene, 1, 'a at most b')} m3={wf(scene, 2, 'the largest')} />
      <ChoiceRow x={60} y={520} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = wf(scene, 0, 'divides both');
  const RW = 560, RH = 320, RX = 120, RY = 270, TS = 80;
  const h = ease(f, sl, 50);
  const v = ease(f, sl + 55, 50);
  const nh = Math.floor(h * 6);
  const nv = Math.min(2, Math.floor(v * 3));
  const tile = (left: number, top: number, key: string, ghost: boolean, col: string) => (
    <div key={key} style={{ position: 'absolute', left, top, width: TS, height: TS, boxSizing: 'border-box', background: ghost ? 'rgba(123,97,255,0.10)' : 'rgba(123,97,255,0.45)', border: `4px solid ${col}`, borderRadius: 6 }} />
  );
  return (
    <>
      <div style={{ position: 'absolute', left: RX, top: RY, width: RW, height: RH, boxSizing: 'border-box', border: `6px solid ${GRN}`, background: 'rgba(12,194,129,0.08)', borderRadius: 8 }} />
      <Label x={RX - 60} y={RY + RH / 2 - 35} start={wf(scene, 0, 'both a')} size={64} color={VIO}><V>a</V></Label>
      <Label x={RX + RW / 2} y={RY - 80} start={wf(scene, 0, 'and b')} size={64} color={VIO}><V>b</V></Label>
      {f >= sl && (
        <>
          {Array.from({ length: nh }, (_, k) => tile(RX + k * TS, RY, `g${k}`, true, 'rgba(123,97,255,0.5)'))}
          {tile(RX + h * (RW - TS), RY, 'mh', false, VIO)}
          {Array.from({ length: nv }, (_, k) => tile(RX, RY + (k + 1) * TS, `v${k}`, true, 'rgba(123,97,255,0.5)'))}
          {f >= sl + 55 && tile(RX, RY + v * (RH - TS), 'mv', false, VIO)}
        </>
      )}
      <Chip x={820} y={290} start={wf(scene, 0, 'both a')} color={VIO} soft size={52}>side divides a</Chip>
      <Chip x={820} y={400} start={wf(scene, 0, 'and b')} color={VIO} soft size={52}>side divides b</Chip>
      <EqSplit x={820} y={540} parts={[[T`\text{largest tile} = \text{GCF}(a, b)`, wf(scene, 1, 'greatest common factor')]]} />
      <EqSplit x={820} y={660} parts={[[T`\text{GCF}(a, b) = 4`, wf(scene, 1, 'exactly four')]]} color={GRN} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <TiledRect x={140} y={650} u={14} merge={1} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: shrink by four ----------
const Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const mt = sq(scene, 1, 'four eight twelve sixteen twenty', 'up to twenty');
  const px = (v: number) => 160 + v * 80;
  const NY = 360;
  const lineP = ease(f, L2, 20);
  const xAt = wf(scene, 2, 'four times x');
  const yAt = wf(scene, 2, 'four times y');
  return (
    <>
      <Chip x={100} y={300} start={wf(scene, 0, 'must divide')} end={L2} color={GRN} soft size={64}>4 divides a</Chip>
      <Chip x={100} y={410} start={wf(scene, 0, 'both sides')} end={L2} color={GRN} soft size={64}>4 divides b</Chip>
      {f >= L2 && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <div style={{ position: 'absolute', left: 160, top: NY - 4, width: 1600 * lineP, height: 8, borderRadius: 4, background: MET }} />
          {Array.from({ length: 21 }, (_, v) => (
            <div key={v} style={{ position: 'absolute', left: px(v) - 2, top: NY - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(v) - 160 <= 1600 * lineP ? 1 : 0 }} />
          ))}
          {[4, 8, 12, 16, 20].map((v, i) => (
            <div key={v}>
              <div style={{ position: 'absolute', left: px(v) - 20, top: NY - 20, width: 40, height: 40, borderRadius: '50%', background: OK, transform: `scale(${Math.min(1.1, pop(f, mt[i]))})`, boxShadow: '0 4px 12px rgba(33,196,93,0.4)' }} />
              <div style={{ position: 'absolute', left: px(v) - 60, top: NY + 30, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: OK, opacity: ease(f, mt[i], 8) }}>{v}</div>
            </div>
          ))}
        </div>
      )}
      <Chip x={960} y={180} center start={wf(scene, 1, 'five of them')} color={GRN} size={56}>5 of them</Chip>
      <EqSplit x={160} y={540} parts={[[T`a = 4x`, xAt]]} />
      <EqSplit x={160} y={650} parts={[[T`b = 4y`, yAt]]} />
      <EqSplit x={1000} y={540} parts={[[T`x \le y`, wf(scene, 2, 'x at most y')]]} />
      <EqSplit x={1000} y={650} parts={[[T`1 \le`, wf(scene, 2, 'one to five')], [T`x, y \le`, wf(scene, 2, 'one to five') + 10], [T`5`, wf(scene, 2, 'five')]]} />
    </>
  );
};

// ---------- solution 1: the catch ----------
const Catch: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const f = useCurrentFrame();
  const mergeAt = wf(scene, 2, 'tile of side');
  const merge = ease(f, mergeAt, 22);
  const even = wf(scene, 1, 'both are even');
  return (
    <>
      <Chip x={100} y={190} start={wf(scene, 0, 'share a factor')} end={L4} color={RED} size={52}>shared factor → bigger tile</Chip>
      <TiledRect x={170} y={410} u={30} merge={merge} start={at(scene, 1)} end={L4} />
      <Label x={110} y={490} start={wf(scene, 1, 'eight by')} end={L4} size={72} color={VIO}>8</Label>
      <Label x={410} y={325} start={wf(scene, 1, 'by sixteen', 1)} end={L4} size={72} color={VIO}>16</Label>
      <Win from={0} to={L4}>
        <EqSplit x={780} y={400} parts={[[T`x = 2`, wf(scene, 1, 'x is two')]]} />
        <Chip x={1010} y={400} start={even} color={GRN} soft size={52}>even</Chip>
        <EqSplit x={780} y={520} parts={[[T`y = 4`, wf(scene, 1, 'y is four')]]} />
        <Chip x={1010} y={520} start={even} color={GRN} soft size={52}>even</Chip>
      </Win>
      <Chip x={780} y={640} start={wf(scene, 2, 'two of them')} end={L4} color={VIO} size={56}>2 tiles</Chip>
      <Chip x={150} y={720} start={wf(scene, 2, "four isn't")} end={L4} color={RED} size={56}>4 isn't the largest</Chip>
      {/* L4 */}
      <Label x={100} y={300} center={false} w={800} start={wf(scene, 3, 'share no factor')} size={60} color={GRN}><V>x</V> and <V>y</V> share no factor</Label>
      <Label x={100} y={380} center={false} start={wf(scene, 3, 'except one', 1)} size={60} color={GRN}>except 1</Label>
      <GridBase g={G5} start={wf(scene, 3, 'make a list')} />
    </>
  );
};

// ---------- solution 1: the list ----------
const RowTag: React.FC<{ x: number; start: number; v: string }> = ({ x, start, v }) => <Tag x={1625} y={ccy(G5, x) - 36} start={start}>{v}</Tag>;
const List: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 6);
  const r1 = sq(scene, 0, 'one two three four five', 'can be');
  const r2 = sq(scene, 1, 'two four three five', "can't be");
  const r3 = sq(scene, 2, 'three four five', "can't be");
  const sum = sq(scene, 5, 'five two two one');
  const real = [wf(scene, 7, 'four by four'), wf(scene, 7, 'four by eight'), wf(scene, 7, 'and so on'), wf(scene, 7, 'sixteen by twenty')];
  return (
    <>
      <GridBase g={G5} />
      {/* L1 */}
      {[1, 2, 3, 4, 5].map((y, k) => <Cell key={`a${y}`} g={G5} x={1} y={y} kind="green" start={r1[k]} />)}
      <RowTag x={1} start={wf(scene, 0, 'five pairs')} v="5" />
      {/* L2 */}
      <Cell g={G5} x={2} y={2} kind="red" start={r2[0]} />
      <Cell g={G5} x={2} y={4} kind="red" start={r2[1]} />
      <Cell g={G5} x={2} y={3} kind="green" start={r2[2]} />
      <Cell g={G5} x={2} y={5} kind="green" start={r2[3]} />
      <RowTag x={2} start={wf(scene, 1, 'two pairs')} v="2" />
      {/* L3 */}
      <Cell g={G5} x={3} y={3} kind="red" start={wf(scene, 2, 'be three', 1)} />
      <Cell g={G5} x={3} y={4} kind="green" start={r3[1]} />
      <Cell g={G5} x={3} y={5} kind="green" start={r3[2]} />
      <RowTag x={3} start={wf(scene, 2, 'two more')} v="2" />
      {/* L4 */}
      <Cell g={G5} x={4} y={4} kind="red" start={wf(scene, 3, 'only')} />
      <Cell g={G5} x={4} y={5} kind="green" start={wf(scene, 3, 'equals five', 1)} />
      <RowTag x={4} start={wf(scene, 3, 'one pair')} v="1" />
      {/* L5 */}
      <Cell g={G5} x={5} y={5} kind="red" start={wf(scene, 4, 'share a five', 2)} />
      <RowTag x={5} start={wf(scene, 4, 'no pairs')} v="0" />
      {/* L6-L7 */}
      <EqSplit x={100} y={300} size={72} parts={[[T`5`, sum[0]], [T`{}+ 2`, sum[1]], [T`{}+ 2`, sum[2]], [T`{}+ 1`, sum[3]], [T`= 10`, at(scene, 6)]]} lastColor={OK} />
      <ChoiceRow x={100} y={720} size={48} greenAt={end} />
      <Chime start={end} />
      {/* L8 */}
      <Chip x={100} y={500} start={real[0]} color={GRN} soft size={56}>4×4</Chip>
      <Chip x={290} y={500} start={real[1]} color={GRN} soft size={56}>4×8</Chip>
      <Chip x={480} y={500} start={real[2]} color={GRN} soft size={56}>…</Chip>
      <Chip x={620} y={500} start={real[3]} color={GRN} soft size={56}>16×20</Chip>
      <Cell g={G5} x={1} y={1} kind="ring" start={real[0]} />
      <Cell g={G5} x={1} y={2} kind="ring" start={real[1]} />
      <Cell g={G5} x={4} y={5} kind="ring" start={real[3]} />
    </>
  );
};

// ---------- solution 2: count by the bigger number ----------
const Sol2: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 6);
  const L8 = at(scene, 7);
  const tagY = G5.gy + 5 * G5.cell + 2;
  const c = (y: number) => ccx(G5, y);
  const l2 = wf(scene, 1, 'equals one', 1);
  const l3 = sq(scene, 2, 'one two', 'three');
  const l4 = sq(scene, 3, 'one three', 'work');
  const t5 = sq(scene, 4, 'one four', 'prime');
  const l5 = [0, 1, 2, 3].map((k) => Math.round(t5[0] + ((t5[1] - t5[0]) * k) / 3));
  const sum = sq(scene, 5, 'one one two two four');
  return (
    <>
      <GridBase g={G5} />
      <Chip x={100} y={400} start={wf(scene, 0, 'fix the')} end={L8} color={VIO} size={60}>fix <i>y</i></Chip>
      {/* L2 */}
      <Cell g={G5} x={1} y={1} kind="green" start={l2} />
      <Cell g={G5} x={1} y={2} kind="green" start={l2 + 6} />
      <Tag x={c(1)} y={tagY} start={wf(scene, 1, 'one pair')}>1</Tag>
      <Tag x={c(2)} y={tagY} start={wf(scene, 1, 'one pair') + 8}>1</Tag>
      {/* L3 */}
      <Cell g={G5} x={1} y={3} kind="green" start={l3[0]} />
      <Cell g={G5} x={2} y={3} kind="green" start={l3[1]} />
      <Tag x={c(3)} y={tagY} start={wf(scene, 2, 'two pairs')}>2</Tag>
      {/* L4 */}
      <Cell g={G5} x={1} y={4} kind="green" start={l4[0]} />
      <Cell g={G5} x={3} y={4} kind="green" start={l4[1]} />
      <Tag x={c(4)} y={tagY} start={wf(scene, 3, 'two pairs')}>2</Tag>
      {/* L5 */}
      {[1, 2, 3, 4].map((x, k) => <Cell key={x} g={G5} x={x} y={5} kind="green" start={l5[k]} />)}
      <Label x={110} y={530} center={false} start={wf(scene, 4, 'prime')} end={at(scene, 5)} size={52} color={VIO}>5 is prime</Label>
      <Tag x={c(5)} y={tagY} start={wf(scene, 4, 'four pairs')}>4</Tag>
      {/* L6-L7 */}
      <EqSplit x={100} y={190} size={72} parts={[[T`1`, sum[0]], [T`{}+ 1`, sum[1]], [T`{}+ 2`, sum[2]], [T`{}+ 2`, sum[3]], [T`{}+ 4`, sum[4]]]} />
      <EqSplit x={100} y={290} size={72} parts={[[T`= 10`, at(scene, 6)]]} lastColor={OK} />
      <ChoiceRow x={100} y={720} size={48} greenAt={end} />
      <Chime start={end} />
      {/* L8 */}
      <Card x={80} y={500} w={820} h={190} start={L8} color={VIO} />
      <Label x={110} y={520} center={false} start={wf(scene, 7, 'the limit')} size={60} weight={900} color={VIO}>Bigger limit?</Label>
      <Label x={110} y={600} center={false} start={wf(scene, 7, 'each column')} size={60} weight={900}>Count each column.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const hdr = (val: string, s: number, e: number) => <Chip x={110} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const merge = ease(f, wf(scene, 1, 'bigger tile'), 22);
  const mixAt = wf(scene, 4, 'mixed pair');
  const gAt = wf(scene, 3, 'factor check');
  const mAt = wf(scene, 3, 'both orders');
  const left = wf(scene, 5, 'left out');
  const eqAt = wf(scene, 5, 'can equal');
  return (
    <>
      <Card x={60} y={140} w={1800} h={690} start={0} />
      <GridBase g={G5} />
      {hdr('15', wf(scene, 0, 'fifteen'), L(2))}
      {hdr('25', wf(scene, 2, 'twenty-five'), L(3))}
      {hdr('19', wf(scene, 3, 'nineteen'), L(5))}
      {hdr('9', wf(scene, 5, 'nine'), INF)}
      {/* 15: every x <= y */}
      <Cells g={G5} list={UP} start={wf(scene, 0, 'every pair')} kind="lit" end={L(2)} />
      <Eq x={110} y={310} start={wf(scene, 0, 'x at most y')} end={L(1)} tex={T`x \le y`} />
      <Label x={110} y={420} center={false} start={wf(scene, 0, 'skips')} end={L(1)} size={52} color={RED}>no factor check</Label>
      {/* 15, L2: 8 x 16 */}
      <Label x={110} y={310} center={false} start={wf(scene, 1, 'eight by sixteen')} end={L(2)} size={56} color={VIO}>8 × 16</Label>
      <TiledRect x={110} y={400} u={15} merge={merge} start={wf(scene, 1, 'eight by sixteen')} end={L(2)} />
      <Cell g={G5} x={2} y={4} kind="red" start={wf(scene, 1, 'eight by sixteen')} end={L(2)} pulse />
      <Label x={110} y={540} center={false} start={wf(scene, 1, 'bigger tile')} end={L(2)} size={52} color={RED}>has a bigger tile</Label>
      {/* 25 */}
      <Cells g={G5} list={ALL} start={wf(scene, 2, 'all five times five')} kind="lit" end={L(3)} />
      <Eq x={110} y={310} start={wf(scene, 2, 'five times five')} end={L(3)} tex={T`5 \times 5`} />
      <Cells g={G5} list={LOW} start={wf(scene, 2, 'a must be')} kind="red" end={L(3)} pulse />
      <Eq x={110} y={420} start={wf(scene, 2, 'at most b')} end={L(3)} tex={T`a \le b`} />
      {/* 19 */}
      <Cells g={G5} list={GOOD} start={gAt} kind="green" end={L(5)} />
      <Label x={110} y={310} center={false} start={gAt} end={L(4)} size={52} color={OK}>with the factor check</Label>
      <Cells g={G5} list={MIRROR} start={mAt} kind="mir" end={L(5)} />
      <Label x={110} y={420} center={false} start={mAt} end={L(4)} size={52} color={RED}>both orders</Label>
      {/* L5: 9 x 2 + 1 */}
      <Label x={110} y={310} center={false} start={mixAt} end={L(5)} size={52} color={OK}>mixed pair: twice</Label>
      <Label x={110} y={400} center={false} start={wf(scene, 4, 'four by four')} end={L(5)} size={52} color={AMB}>4 × 4: once</Label>
      <Cell g={G5} x={1} y={1} kind="ring" start={wf(scene, 4, 'four by four')} end={L(5)} />
      <EqSplit x={110} y={520} end={L(5)} parts={[[T`9`, wf(scene, 4, 'nine')], [T`{}\times 2`, wf(scene, 4, 'times two')], [T`{}+ 1`, wf(scene, 4, 'plus one')], [T`= 19`, wf(scene, 4, 'plus one', 1, 22)]]} lastColor={RED} />
      {/* L6: 9 */}
      <Cells g={G5} list={MIX} start={L(5)} kind="green" />
      <Cell g={G5} x={1} y={1} kind="dim" start={left} end={eqAt} />
      <Cell g={G5} x={1} y={1} kind="green" start={eqAt} />
      <EqSplit x={110} y={310} parts={[[T`a = b`, eqAt], [W('is allowed'), eqAt + 8]]} lastColor={OK} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <EqSplit x={120} y={330} size={84} parts={[[W('Largest tile side'), wf(scene, 0, 'largest tile')], [T`3`, wf(scene, 0, 'side three', 1)]]} />
    <EqSplit x={120} y={470} size={84} parts={[[T`a \le b \le`, wf(scene, 0, 'a at most b')], [T`18`, wf(scene, 0, 'eighteen')]]} />
    <EqSplit x={120} y={610} size={84} parts={[[W('How many pairs?'), wf(scene, 1, 'how many')]]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <EqSplit x={120} y={330} size={84} parts={[[W('Largest tile side'), 0], [T`3`, 0]]} />
    <EqSplit x={120} y={470} size={84} parts={[[T`a \le b \le`, 0], [T`18`, 0]]} />
    <EqSplit x={120} y={610} size={84} parts={[[W('How many pairs?'), 0]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const L2 = at(scene, 1);
  const tagY = G6.gy + 6 * G6.cell + 2;
  const cnt = sq(scene, 1, 'one one two two four', 'gives');
  const six = sq(scene, 1, 'one five', 'only');
  const sum = sq(scene, 2, 'one one two two four two');
  const col = (y: number) => ccx(G6, y);
  const cellsOf: [number, number][][] = [[[1, 1]], [[1, 2]], [[1, 3], [2, 3]], [[1, 4], [3, 4]], [[1, 5], [2, 5], [3, 5], [4, 5]]];
  return (
    <>
      <EqSplit x={100} y={230} parts={[[T`a = 3x`, wf(scene, 0, 'divide by three')]]} />
      <EqSplit x={100} y={330} parts={[[T`b = 3y`, wf(scene, 0, 'divide by three', 2)]]} />
      <EqSplit x={100} y={440} parts={[[T`x \le y \le`, wf(scene, 0, 'x is at most')], [T`6`, wf(scene, 0, 'at most six', 2)]]} />
      <GridBase g={G6} start={L2} />
      {cellsOf.map((cs, k) => <Cells key={k} g={G6} list={cs} start={cnt[k]} kind="green" />)}
      {[1, 1, 2, 2, 4].map((n, k) => <Tag key={k} x={col(k + 1)} y={tagY} start={cnt[k]}>{n}</Tag>)}
      <Cells g={G6} list={[[2, 6], [3, 6], [4, 6]]} start={six[0] - 6} kind="red" />
      <Cell g={G6} x={1} y={6} kind="green" start={six[0]} />
      <Cell g={G6} x={5} y={6} kind="green" start={six[1]} />
      <Tag x={col(6)} y={tagY} start={wf(scene, 1, 'so two', 1)}>2</Tag>
      <EqSplit x={100} y={600} size={58} parts={[[T`1`, sum[0]], [T`{}+ 1`, sum[1]], [T`{}+ 2`, sum[2]], [T`{}+ 2`, sum[3]], [T`{}+ 4`, sum[4]], [T`{}+ 2`, sum[5]]]} />
      <EqSplit x={100} y={690} size={58} parts={[[T`= 12`, at(scene, 3)]]} lastColor={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'largest tile')} end={L2} size={72} weight={900}>largest tile</Label>
      <Label x={960} y={340} start={wf(scene, 0, 'greatest common')} end={L2} size={72} weight={900} color={GRN}>= GCF of the two sides</Label>
      <Label x={960} y={260} start={wf(scene, 1, 'divide both')} end={L3 + 400} size={72} weight={900} color={GRN}>Divide by the GCF</Label>
      <Label x={960} y={370} start={wf(scene, 1, 'share no factor')} end={L3 + 400} size={60} weight={800}>what's left shares no factor</Label>
      <Chip x={960} y={510} center start={wf(scene, 1, 'count those')} end={L3 + 400} color={VIO} soft size={62}>count those pairs</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy tiling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-shrink': Shrink,
  'sol1-catch': Catch,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 8 x 16 rectangle with its 4-grid and a big "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Not Every', <span key="c" style={{ color: RED }}>Multiple!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 320 }}>
      <TiledRect x={0} y={0} u={40} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 280, fontWeight: 900, color: VIO, textShadow: '0 0 0 #fff, 6px 6px 0 #fff, -6px -6px 0 #fff, 6px -6px 0 #fff, -6px 6px 0 #fff' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
