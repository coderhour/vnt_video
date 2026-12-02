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

export const SLUG = '2026-12-01-factor-record-setters';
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
const NEU = '#e8eaf1';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, t] of raw) for (const p of w.split('-')) out.push([p, t]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frames of a run of spoken words in order. */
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

// ---------- factor data ----------
const MAXN = 180;
const DA: number[] = [0];
for (let n = 1; n <= MAXN; n++) {
  let c = 0;
  for (let k = 1; k <= n; k++) if (n % k === 0) c++;
  DA.push(c);
}
type Kind = 'rec' | 'tie' | 'low';
const KA: Kind[] = ['low'];
{
  let best = 0;
  for (let n = 1; n <= MAXN; n++) {
    KA.push(DA[n] > best ? 'rec' : DA[n] === best ? 'tie' : 'low');
    best = Math.max(best, DA[n]);
  }
}
const KC: Record<Kind, string> = { rec: OK, tie: AMB, low: MET };
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const REC60 = range(1, 60).filter((n) => KA[n] === 'rec'); // 1 2 4 6 12 24 36 48 60

// ---------- building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, pad = '8px 28px', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: pad, fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

// ---------- scoreboard (number strip) ----------
const Board: React.FC<{ cx: number; y: number; scale?: number; hi?: string; ats?: number[]; end?: number }> = ({ cx, y, scale = 1, hi = '60', ats = [0, 0, 0, 0, 0], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const tiles = ['1', '2', '3', '…', hi];
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 10, transformOrigin: '50% 0', transform: `translateX(-50%) scale(${scale})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {tiles.map((t, i) =>
        t === '…' ? (
          <div key={i} style={{ width: 100, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: MET, opacity: ease(f, ats[i], 8) }}>…</div>
        ) : (
          <div key={i} style={{ minWidth: 140, height: 170, boxSizing: 'border-box', padding: '0 26px', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, background: NEU, color: C.ink, border: '6px solid #cfd4e2', opacity: ease(f, ats[i], 8), transform: `scale(${Math.min(1.04, pop(f, ats[i]))})` }}>
            {t}
          </div>
        ),
      )}
    </div>
  );
};

const NewRecord: React.FC<{ x: number; y: number; start: number; size?: number; center?: boolean }> = ({ x, y, start, size = 64, center = true }) => (
  <Chip x={x} y={y} start={start} center={center} color={AMB} soft size={size}>New record? <span style={{ background: AMB, color: '#fff', borderRadius: 14, padding: '0 22px' }}>?</span></Chip>
);

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y = 140, w, sz, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      How many whole numbers <Tex tex="n" size={sz} /> from 1 to 60 {mk(m1, 'have more positive factors than every smaller positive whole number')}? {mk(m2, <>(Count <Tex tex="n = 1" size={sz} />.)</>)}
    </div>
  );
};
const CHOICES = ['8', '9', '10', '12', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; focus?: [number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, focus }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let fi = -1;
  if (focus) for (const [fr, idx] of focus) if (f >= fr) fi = idx;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const red = focus && i === fi;
        const dim = focus ? (red ? 1 : 0.35) : 1;
        return (
          <div key={i} style={{ position: 'relative', opacity: dim, background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : red ? RED : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- skyline ----------
type BarSpec = { n: number; at: number };
type Tag = { n: number; at: number; text: string; color?: string; lvl?: number };
type AxL = { n: number; at: number; color?: string; end?: number; dx?: number; dy?: number };

/** High score at frame f from steps [frame, k] (ascending): smoothed k, target k, step frame. */
const hsAt = (f: number, steps: [number, number][]) => {
  let prev = 0, cur = 0, t = -1e9;
  for (const [fr, k] of steps) if (f >= fr) { prev = cur; cur = k; t = fr; }
  return { k: prev + (cur - prev) * ease(f, t, 14), cur, t };
};

const Sky: React.FC<{
  cx: (n: number) => number; bw: number; k?: number; base?: number; x0: number; x1: number; axisAt?: number;
  bars: BarSpec[]; axis?: AxL[]; tags?: Tag[]; hs?: [number, number][]; dimAt?: number; dimTo?: number; kindOf?: (n: number) => Kind; end?: number;
}> = ({ cx, bw, k = 44, base = 780, x0, x1, axisAt = 0, bars, axis = [], tags = [], hs = [], dimAt = INF, dimTo = 0.15, kindOf = (n) => KA[n], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const h = hsAt(f, hs);
  const dim = ease(f, dimAt, 20);
  const dimOf = (n: number) => (kindOf(n) === 'rec' ? 1 : 1 - (1 - dimTo) * dim);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: base, width: (x1 - x0) * ease(f, axisAt, 20), height: 6, borderRadius: 3, background: MET }} />
      {h.cur > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={x0} x2={x1} y1={base - h.k * k} y2={base - h.k * k} stroke={OK} strokeWidth={5} strokeDasharray="18 12" opacity={ease(f, h.t, 8)} />
        </svg>
      )}
      {bars.map(({ n, at: a }) => {
        const p = ease(f, a, 14);
        if (f < a) return null;
        return <div key={n} style={{ position: 'absolute', left: cx(n) - bw / 2, top: base - DA[n] * k * p, width: bw, height: DA[n] * k * p, background: KC[kindOf(n)], borderRadius: `${Math.min(8, bw / 2)}px ${Math.min(8, bw / 2)}px 0 0`, opacity: dimOf(n) }} />;
      })}
      {tags.map(({ n, at: a, text, color = C.ink, lvl = 0 }, i) => {
        if (f < a) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: cx(n) - 90, top: base - DA[n] * k - 58 - lvl * 56, width: 180, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color, opacity: ease(f, a, 8) * dimOf(n), transform: `scale(${Math.min(1.15, pop(f, a))})` }}>{text}</div>
        );
      })}
      {axis.map(({ n, at: a, color = C.ink, end: e = INF, dx = 0, dy = 0 }, i) => (
        f < a || f >= e ? null : <div key={i} style={{ position: 'absolute', left: cx(n) - 60 + dx, top: base + 10 + dy, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, letterSpacing: -4, color, opacity: ease(f, a, 8) * dimOf(n) }}>{n}</div>
      ))}
    </div>
  );
};

const HsPanel: React.FC<{ steps: [number, number][]; start: number; pulses?: number[]; end?: number }> = ({ steps, start, pulses = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = hsAt(f, steps);
  let s = 1 + 0.16 * (1 - ease(f, h.t, 14)) * (h.cur > 0 ? 1 : 0);
  for (const p of pulses) s = Math.max(s, 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 22))));
  return (
    <div style={{ position: 'absolute', left: 60, top: 128, display: 'flex', alignItems: 'center', gap: 20, background: '#fff', border: `5px solid ${OK}`, borderRadius: 26, padding: '6px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${s})`, transformOrigin: '0 50%' }}>
      <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>High score</span>
      <span style={{ fontSize: 64, lineHeight: 1.05, fontWeight: 900, color: OK, minWidth: 70, textAlign: 'center' }}>{h.cur > 0 ? h.cur : '–'}</span>
    </div>
  );
};

const Legend: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 700, top: 142, display: 'flex', gap: 34, alignItems: 'center', fontSize: 48, fontWeight: 800, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {([['record', OK], ['tie', AMB], ['lower', MET]] as [string, string][]).map(([t, c]) => (
        <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 34, height: 34, borderRadius: 8, background: c, display: 'inline-block' }} />{t}
        </span>
      ))}
    </div>
  );
};

/** A factor-pair chip like 1 × 12. */
const Pair: React.FC<{ x: number; y: number; start: number; end?: number; t: string; glow?: number }> = ({ x, y, start, end = INF, t, glow = INF }) => {
  const f = useCurrentFrame();
  const g = f >= glow ? 1 : 0;
  return <Chip x={x} y={y} start={start} end={end} color={g ? AMB : VIO} soft size={48} pad="6px 22px">{t}</Chip>;
};

// zoomed axis for 1..12, compressed axis for 1..60
const cz = (n: number) => 190 + (n - 1) * 135;
const c60 = (n: number) => 60 + (n - 1) * 30 + 12;
const c180 = (n: number) => 100 + (n - 1) * 9.33;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ats = [wf(scene, 0, 'from'), wf(scene, 0, 'from', 0, 5), wf(scene, 0, 'from', 0, 10), wf(scene, 0, 'one', 0, 6), wf(scene, 0, 'sixty')];
  const nr = wf(scene, 0, 'record');
  return (
    <>
      <Card x={440} y={150} w={1040} h={570} start={0} color="#cfd4e2" />
      <Label x={960} y={185} start={wf(scene, 0, 'jada')} size={64} weight={900}>Jada's factor scoreboard</Label>
      <Board cx={960} y={300} ats={ats} />
      <div style={{ opacity: ease(f, nr, 8) }}>
        <NewRecord x={960} y={555} start={nr} />
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['eight', 'nine', 'ten', 'twelve', 'sixteen'].map((w) => wf(scene, 2, w));
  return (
    <>
      <Board cx={960 + 600 * k} y={330 - 205 * k} scale={1 - 0.5 * k} />
      <NewRecord x={1110} y={118} start={24} size={48} center />
      <QCard y={250} w={1800} sz={52} start={14} m1={wf(scene, 1, 'have more')} m2={wf(scene, 2, 'the number one')} />
      <ChoiceRow x={60} y={560} size={56} start={20} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={130} />
    <ChoiceRow x={60} y={340} size={48} />
    <Label x={60} y={455} center={false} size={56} weight={900} color={VIO} start={wf(scene, 0, 'high score')}>What we know</Label>
    <Chip x={60} y={545} start={wf(scene, 0, 'each')} color={GRN} soft size={52}><span style={{ color: AMB }}>★</span> score of a number = how many factors it has</Chip>
    <Chip x={60} y={645} start={wf(scene, 1, 'counts')} color={GRN} soft size={52}><span style={{ color: AMB }}>★</span> counts only if it BEATS every earlier score</Chip>
    <Chip x={1090} y={745} start={wf(scene, 1, 'tie')} color={AMB} soft size={50}>tie = not enough</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the table, 1..12 ----------
const Sol1Start: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const at12 = L(1, 'twelve is');
  const L3 = at(scene, 3);
  const bars: BarSpec[] = [
    { n: 1, at: L(3, 'one has') }, { n: 2, at: L(3, 'two has') }, { n: 3, at: L(3, 'three only') },
    { n: 4, at: L(4, 'four has') }, { n: 5, at: L(4, 'five drops') }, { n: 6, at: L(4, 'six has') },
    ...range(7, 11).map((n) => ({ n, at: L(5, 'seven to eleven') + (n - 7) * 2 })),
    { n: 12, at: L(6, 'jumps') },
  ];
  const axis: AxL[] = [
    { n: 1, at: L(3, 'one has') }, { n: 2, at: L(3, 'two has') }, { n: 3, at: L(3, 'three only') },
    { n: 4, at: L(4, 'four has') }, { n: 5, at: L(4, 'five drops') }, { n: 6, at: L(4, 'six has') },
    { n: 7, at: L(5, 'seven to eleven') }, { n: 11, at: L(5, 'eleven') }, { n: 8, at: L(5, 'eight') }, { n: 10, at: L(5, 'ten') },
    { n: 12, at: L(6, 'twelve') },
  ];
  const tags: Tag[] = [
    { n: 1, at: L(3, 'one factor'), text: '1' }, { n: 1, at: L(3, 'a record'), text: '★', color: OK, lvl: 1 },
    { n: 2, at: L(3, 'has two'), text: '2' }, { n: 2, at: L(3, 'new record'), text: '★', color: OK, lvl: 1 },
    { n: 3, at: L(3, 'ties'), text: '2 tie', color: AMB },
    { n: 4, at: L(4, 'three factors'), text: '3' }, { n: 4, at: L(4, 'record'), text: '★', color: OK, lvl: 1 },
    { n: 5, at: L(4, 'back to two', 2), text: '2', color: C.muted },
    { n: 6, at: L(4, 'has four', 1), text: '4' }, { n: 6, at: L(4, 'record', 0, 0, 1), text: '★', color: OK, lvl: 1 },
    { n: 8, at: L(5, 'only'), text: '4 tie', color: AMB }, { n: 10, at: L(5, 'only'), text: '4 tie', color: AMB },
    { n: 12, at: L(6, 'six factors', 0), text: '6' }, { n: 12, at: L(6, 'record'), text: '★', color: OK, lvl: 1 },
  ];
  const hs: [number, number][] = [[L(3, 'one factor'), 1], [L(3, 'new record'), 2], [L(4, 'three factors', 0, 6), 3], [L(4, 'has four', 1), 4], [L(6, 'six factors'), 6]];
  const pairs = ['1 × 12', '2 × 6', '3 × 4'];
  const pt = [L(1, 'one times twelve'), L(1, 'two times six'), L(1, 'three times four')];
  const facs = ['1', '2', '3', '4', '6', '12'];
  return (
    <>
      <Sky cx={cz} bw={90} x0={100} x1={1800} axisAt={L(0, 'factor counts')} bars={bars} axis={axis} tags={tags} hs={hs} />
      <HsPanel steps={hs} start={L(0, 'high score')} />
      <Legend start={L(3, 'one has')} />
      {/* L2: factor pairs of 12 */}
      <Label x={960} y={225} start={at12} end={L3} size={60} weight={900}>Factors of 12</Label>
      {pairs.map((t, i) => <Pair key={i} x={[420, 800, 1180][i]} y={330} start={pt[i]} end={L3} t={t} />)}
      {/* L3 */}
      <EqSplit x={960} y={450} center size={72} end={L3} parts={[[T`3 \text{ pairs}`, L(2, 'three')], [T`\rightarrow \; 6 \text{ factors}`, L(2, 'six')]]} lastColor={GRN} />
      {facs.map((t, i) => (
        <Chip key={i} x={960 + (i - 2.5) * 120} y={580} center start={L(2, 'factors') + i * 3} end={L3} color={GRN} soft size={48} pad="4px 20px">{t}</Chip>
      ))}
    </>
  );
};

// ---------- solution 1: climbing to 60 ----------
const Sol1Climb: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const stag = (a: number, b: number, t: number) => range(a, b).map((n) => ({ n, at: t + (n - a) }));
  const bars: BarSpec[] = [
    ...range(1, 12).map((n) => ({ n, at: -100 })),
    ...stag(13, 23, L(0, 'thirteen')),
    { n: 24, at: L(2, 'eight') + 2 }, ...stag(25, 35, L(2, 'thirty')),
    { n: 36, at: L(3, 'nine') - 6 },
    ...stag(37, 47, L(4, 'forty')), { n: 48, at: L(4, 'forty eight') },
    ...stag(49, 59, L(5, 'fifty four')), { n: 60, at: L(6, "that's") + 2 },
  ];
  const axis: AxL[] = [
    { n: 13, at: L(0, 'thirteen') }, { n: 23, at: L(0, 'twenty three'), end: L3, dx: 14 }, { n: 16, at: L(0, 'sixteen has'), dx: -8 },
    { n: 18, at: L(0, 'eighteen') }, { n: 20, at: L(0, 'twenty only'), dx: 8 },
    { n: 24, at: L(2, 'eight') }, { n: 30, at: L(2, 'thirty') }, { n: 36, at: L(3, 'thirty six') },
    { n: 40, at: L(4, 'forty'), dx: -14 }, { n: 42, at: L(4, 'forty two'), dx: 14 }, { n: 48, at: L(4, 'forty eight') },
    { n: 54, at: L(5, 'fifty four'), dx: -14 }, { n: 56, at: L(5, 'fifty six'), dx: 14 }, { n: 60, at: L(6, "that's") },
  ];
  const tags: Tag[] = [
    { n: 12, at: -100, text: '★', color: OK },
    { n: 16, at: L(0, 'sixteen has five', 2), text: '5', color: C.muted },
    { n: 24, at: L(2, 'eight'), text: '8' }, { n: 24, at: L(2, 'record'), text: '★', color: OK, lvl: 1 },
    { n: 36, at: L(3, 'nine'), text: '9' }, { n: 36, at: L(3, 'record'), text: '★', color: OK, lvl: 1 },
    { n: 40, at: L(4, 'reach eight', 1), text: '8', color: C.muted }, { n: 42, at: L(4, 'reach eight', 1), text: '8', color: C.muted },
    { n: 48, at: L(4, 'ten'), text: '10' }, { n: 48, at: L(4, 'ten', 0, 12), text: '★', color: OK, lvl: 1 },
    { n: 54, at: L(5, 'have eight', 1), text: '8', color: C.muted }, { n: 56, at: L(5, 'have eight', 1), text: '8', color: C.muted },
    { n: 60, at: L(6, 'twelve'), text: '12' }, { n: 60, at: L(6, 'biggest'), text: '★', color: OK, lvl: 1 },
  ];
  const hs: [number, number][] = [[-100, 6], [L(2, 'record'), 8], [L(3, 'nine factors'), 9], [L(4, 'ten'), 10], [L(6, 'twelve'), 12]];
  const p24 = ['1 × 24', '2 × 12', '3 × 8', '4 × 6'];
  const t24 = [L(1, 'one and twenty four'), L(1, 'two and twelve'), L(1, 'three and eight'), L(1, 'four and six')];
  const p36 = ['1 × 36', '2 × 18', '3 × 12', '4 × 9', '6 × 6'];
  const p48 = ['1 × 48', '2 × 24', '3 × 16', '4 × 12', '6 × 8'];
  const p60 = ['1 × 60', '2 × 30', '3 × 20', '4 × 15', '5 × 12', '6 × 10'];
  const t60 = sq(scene, 5, 'one two three four five six', 'pairs');
  const w36 = [0, 1, 2, 3, 4].map((i) => L(3, 'five pairs') + i * 8);
  return (
    <>
      <Sky cx={c60} bw={24} x0={40} x1={1880} axisAt={-100} bars={bars} axis={axis} tags={tags} hs={hs} />
      <HsPanel steps={hs} start={-100} pulses={[L(0, 'beats')]} />
      <Legend start={-100} />
      {/* L2: 24 */}
      {p24.map((t, i) => <Pair key={i} x={[160, 470, 780, 1090][i]} y={300} start={t24[i]} end={L3} t={t} />)}
      {/* L4: 36 */}
      {p36.map((t, i) => <Pair key={i} x={40 + i * 205} y={232} start={w36[i]} end={L5} t={t} glow={i === 4 ? L(3, 'six times six') : INF} />)}
      {/* L5: 48 */}
      {p48.map((t, i) => <Pair key={i} x={40 + i * 205} y={232} start={L(4, 'five pairs') + i * 7} end={L6} t={t} />)}
      <Label x={40} y={318} center={false} size={48} color={AMB} start={L(3, 'counts only')} end={L5}>6 × 6 counts once</Label>
      {/* L6: 60 */}
      {p60.map((t, i) => <Pair key={i} x={40 + (i % 3) * 210} y={232 + Math.floor(i / 3) * 84} start={t60[i]} end={L7} t={t} />)}
    </>
  );
};

// ---------- solution 1: count the record setters ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const bars = range(1, 60).map((n) => ({ n, at: -100 }));
  const names = ['one', 'two', 'four', 'six', 'twelve', 'twenty four', 'thirty six', 'forty eight', 'sixty'];
  const axis: AxL[] = REC60.map((n, i) => ({ n, at: L(0, names[i]), color: OK, dx: n === 1 ? -16 : n === 2 ? 16 : 0 }));
  const tags: Tag[] = REC60.filter((n) => n >= 12).map((n) => ({ n, at: -100, text: '★', color: OK }));
  const end = lineEnd(scene, 1);
  const f = useCurrentFrame();
  const nine = L(1, 'nine');
  return (
    <>
      <Sky cx={c60} bw={24} x0={40} x1={1880} axisAt={-100} bars={bars} axis={axis} tags={tags} hs={[[-100, 12]]} dimAt={L(0, 'count')} />
      {/* each record bar lights up as it is named */}
      {REC60.map((n, i) => {
        const t = L(0, names[i]);
        if (f < t) return null;
        const p = pop(f, t);
        return <div key={n} style={{ position: 'absolute', left: c60(n) - 22, top: 780 - DA[n] * 44 - 8, width: 44, height: DA[n] * 44 + 8, borderRadius: 10, border: `5px solid ${OK}`, boxSizing: 'border-box', transform: `scale(${Math.min(1.1, p)})`, transformOrigin: '50% 100%', opacity: ease(f, t, 6) }} />;
      })}
      <Label x={60} y={128} center={false} size={88} weight={900} color={OK} start={nine}>9 record setters</Label>
      <ChoiceRow x={800} y={140} size={48} start={L(1, 'choice')} greenAt={end} />
      <Confetti x={1400} y={300} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: flip the question ----------
const Cell: React.FC<{ x: number; y: number; w: number; h: number; items: [number, string][]; color?: string; ring?: number }> = ({ x, y, w, h, items, color = C.ink, ring = INF }) => {
  const f = useCurrentFrame();
  let txt: string | null = null, t0 = 0;
  for (const [fr, s] of items) if (f >= fr) { txt = s; t0 = fr; }
  const r = f >= ring ? pop(f, ring) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color, background: '#fff', border: `3px solid ${C.line}`, borderRadius: 14 }}>
      <span style={{ opacity: txt ? ease(f, t0, 8) : 0 }}>{txt ?? ''}</span>
      {r > 0 && <div style={{ position: 'absolute', inset: -6, border: `6px solid ${OK}`, borderRadius: 20, transform: `scale(${Math.min(1.06, r)})`, opacity: Math.min(1, r) }} />}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L8 = at(scene, 7);
  const k3 = sq(scene, 2, 'one one two two three four four six');
  const rowY = (i: number) => 215 + i * 68;
  const LX = 70, LW = 470, RX = 550, RW = 400, RH = 62;
  const left: [number, string][][] = [
    [[k3[0], '1']], [[k3[2], '2']], [[k3[4], '3']], [[k3[6], '4']],
    [[L(3, 'five'), '5'], [L(3, 'six'), '5, 6']],
    [[L(4, 'seven'), '7'], [L(4, 'eight'), '7, 8']],
    [[L(4, 'nine'), '9']], [[L(4, 'ten'), '10']],
    [[L(4, 'eleven'), '11'], [L(4, 'twelve'), '11, 12']],
  ];
  const right: [number, string][][] = [
    [[k3[1], '1']], [[k3[3], '2']], [[k3[5], '4']], [[k3[7], '6']],
    [[L(3, 'twelve'), '12']], [[L(4, 'twenty four'), '24']], [[L(4, 'thirty six'), '36']], [[L(4, 'forty eight'), '48']], [[L(4, 'sixty'), '60']],
  ];
  // mini skyline (L6/L7)
  const mcx = (n: number) => 1050 + (n - 1) * 13.4;
  const MB = 760, MK = 30;
  const t6 = L(5, 'each');
  const land = REC60.map((_, i) => L(5, 'beats') + i * 11);
  const ringT = REC60.map((_, i) => L(6, 'every') + i * 6);
  const title = L(0, 'flip');
  return (
    <>
      <Label x={960} y={380} start={title} end={L2 + 20} size={140} weight={900} color={VIO}>Flip it!</Label>
      <Win from={L2} to={L8}>
        <Label x={LX + LW / 2} y={133} start={L2} size={48} color={C.muted}>at least <i>k</i> factors</Label>
        <Label x={RX + RW / 2} y={133} start={L2} size={48} color={C.muted}>smallest number</Label>
        {left.map((it, i) => <Cell key={`l${i}`} x={LX} y={rowY(i)} w={LW} h={RH} items={it} color={VIO} />)}
        {right.map((it, i) => <Cell key={`r${i}`} x={RX} y={rowY(i)} w={RW} h={RH} items={it} color={GRN} ring={i < 9 ? ringT[i] : INF} />)}
        <Label x={990} y={rowY(4) + 6} center={false} size={48} color={C.muted} start={L(3, 'sixteen')} end={t6}>16 comes later</Label>
      </Win>
      {/* L6: arrows into a mini skyline */}
      <Win from={t6} to={L8}>
        <div style={{ position: 'absolute', left: 1030, top: MB, width: 830, height: 5, background: MET, borderRadius: 3 }} />
        {range(1, 60).map((n) => {
          const ri = REC60.indexOf(n);
          const lit = ri >= 0 && f >= land[ri];
          return <div key={n} style={{ position: 'absolute', left: mcx(n) - 4.5, top: MB - DA[n] * MK, width: 9, height: DA[n] * MK, borderRadius: '4px 4px 0 0', background: lit ? OK : MET, opacity: lit ? 1 : 0.45 }} />;
        })}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {REC60.map((n, i) => {
            const x1 = RX + RW + 6, y1 = rowY(i) + RH / 2;
            const x2 = mcx(n), y2 = MB - DA[n] * MK - 10;
            const p = ease(f, land[i] - 14, 12) * (1 - ease(f, land[i] + 14, 10));
            if (p <= 0.01) return null;
            const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
            const a = Math.atan2(y2 - y1, x2 - x1);
            return (
              <g key={n} stroke={OK} strokeWidth={6} fill={OK} opacity={p}>
                <line x1={x1} y1={y1} x2={ex} y2={ey} />
                <polygon points={`${ex},${ey} ${ex - 22 * Math.cos(a - 0.45)},${ey - 22 * Math.sin(a - 0.45)} ${ex - 22 * Math.cos(a + 0.45)},${ey - 22 * Math.sin(a + 0.45)}`} />
              </g>
            );
          })}
        </svg>
      </Win>
      {/* L8: when to use it */}
      <Card x={300} y={190} w={1320} h={520} start={L8} color={VIO} />
      <Label x={960} y={235} start={L8 + 8} size={64} weight={900}>When to use it</Label>
      <Label x={960} y={375} start={L(7, 'range')} size={60} weight={900} color={VIO}>the range is big</Label>
      <Label x={960} y={500} start={L(7, 'checking')} size={60} weight={900} color={GRN}>{"don't check every number"}</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const hdr = (val: string, s: number, e: number) => <Chip x={110} y={240} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const nA = [2, 4, 6, 12, 24, 36, 48, 60];
  const nC = [1, 2, 4, 6, 12, 24, 36, 48, 60];
  const f = useCurrentFrame();
  const slot = (i: number) => (i < 5 ? i : i + 1);
  const sx = (i: number) => 120 + slot(i) * 112 + (slot(i) >= 5 ? 20 : 0) + (slot(i) >= 6 ? 20 : 0);
  const x16 = 120 + 5 * 112 + 20;
  return (
    <>
      <ChoiceRow x={60} y={125} size={48} focus={[[0, 0], [L2, 3], [L3, 2], [L5, 4]]} />
      <Card x={90} y={225} w={1740} h={590} start={0} />
      {hdr('A  8', L(0, 'eight'), L2)}
      {hdr('D  12', L(2, 'twelve'), L3)}
      {hdr('C  10', L(3, 'ten'), L5)}
      {hdr('E  16', L(5, 'sixteen'), INF)}
      {/* A: leave out 1 */}
      {nA.map((n, i) => <Chip key={n} x={120 + (i + 1) * 130} y={400} start={L(0, 'leave out') + i * 3} end={L2} color={VIO} soft size={52} pad="4px 18px">{n}</Chip>)}
      <Chip x={120} y={400} start={L(0, 'the number one')} end={L1} color={RED} soft size={52} pad="4px 18px">1</Chip>
      <Strike x={112} y={436} w={74} start={L(0, 'the number one', 0, 12)} end={L1} />
      <Chip x={120} y={520} start={L(0, 'leave out', 0, 24)} end={L1 + 20} color={RED} size={52}>only 8</Chip>
      <Chip x={120} y={400} start={L1} end={L2} color={OK} size={52} pad="4px 18px">1</Chip>
      <Label x={120} y={520} center={false} size={50} color={C.ink} start={L(1, "aren't any")} end={L2}>nothing is smaller than 1</Label>
      <Chip x={120} y={620} start={L(1, 'count it')} end={L2} color={OK} size={56}>1 counts!</Chip>
      {/* D: 12 is the top score */}
      <div style={{ position: 'absolute', left: 190, top: 730 - 12 * 30, width: 90, height: 12 * 30, background: OK, borderRadius: '10px 10px 0 0', opacity: ease(f, L(2, 'sixty'), 10) * (f >= L2 && f < L3 ? 1 : 0) }} />
      <Label x={235} y={736} size={52} weight={900} start={L(2, 'sixty')} end={L3}>60</Label>
      <Chip x={340} y={360} start={L(2, 'twelve')} end={L3} color={OK} size={56}>12 factors</Chip>
      <Chip x={340} y={500} start={L(2, 'top score')} end={L3} color={RED} soft size={52}>top score ≠ number of records</Chip>
      {/* C: ten */}
      {nC.map((n, i) => <Chip key={n} x={sx(i)} y={400} start={L(3, 'every new score') + i * 3} end={L5} color={VIO} soft size={52} pad="4px 14px">{n}</Chip>)}
      <Chip x={x16} y={400} start={L(3, 'higher ones')} end={L4} color={RED} soft size={52} pad="4px 14px">+1</Chip>
      <Chip x={x16} y={400} start={L4} end={L5} color={RED} soft size={52} pad="4px 14px">16</Chip>
      <Strike x={x16 - 8} y={436} w={90} start={L(4, 'no record')} end={L5} />
      <Label x={1560} y={400} center={false} size={56} weight={900} color={RED} start={L(3, 'ten')} end={L5}>= 10</Label>
      <EqSplit x={120} y={540} end={L5} parts={[[T`16 \rightarrow 5 \text{ factors}`, L(4, 'five')]]} />
      <EqSplit x={120} y={640} end={L5} parts={[[T`12 \rightarrow 6 \text{ factors}`, L(4, 'six')]]} />
      <Label x={680} y={640} center={false} size={52} weight={800} color={AMB} start={L(4, 'already')} end={L5}>← 12 came first</Label>
      {/* E: sixteen */}
      <Chip x={500} y={240} start={L(5, 'too many')} color={RED} soft size={56}>too many</Chip>
      <Label x={120} y={400} center={false} size={56} weight={800} start={L(5, 'ties counted')} >ties count too?</Label>
      <EqSplit x={120} y={500} parts={[[T`3 \text{ ties } 2`, L(5, 'tying two')]]} />
      <EqSplit x={120} y={620} size={80} parts={[[T`\rightarrow \; \text{only}`, L(5, 'only reach')], [T`15`, L(5, 'fifteen')]]} lastColor={RED} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const last = wf(scene, 0, 'one hundred eighty', 2);
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Label x={960} y={200} start={4} size={64} weight={900}>Same puzzle, up to 180</Label>
      <Board cx={960} y={320} hi="180" ats={[wf(scene, 0, 'from'), wf(scene, 0, 'from', 0, 6), wf(scene, 0, 'from', 0, 12), wf(scene, 0, 'from', 0, 18), last]} />
      <NewRecord x={960} y={560} start={wf(scene, 1, 'record')} />
      <Chip x={960} y={700} center start={wf(scene, 1, 'how many')} color={GRN} size={64}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={640} y={300} scale={0.85} hi="180" ats={[0, 0, 0, 0, 0]} />
    <NewRecord x={640} y={520} start={0} size={56} />
    <Label x={640} y={650} start={4} size={56} weight={900}>How many up to 180?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const recT = L(0, 'nine records');
  const bars: BarSpec[] = [
    ...REC60.map((n, i) => ({ n, at: recT + i * 2 })),
    ...[72, 84, 90, 96, 108].map((n, i) => ({ n, at: L(1, ['seventy two', 'eighty four', 'ninety', 'ninety six', 'one hundred eight'][i]) })),
    { n: 120, at: L(2, 'has sixteen', 0, -4) }, { n: 168, at: L(2, 'sixty eight') },
    { n: 180, at: L(3, 'eighty') + 2 },
  ];
  const axis: AxL[] = [
    { n: 60, at: L(0, 'beat sixty', 1), color: OK }, { n: 180, at: L(3, 'eighty'), color: OK },
    { n: 120, at: L(2, 'one hundred twenty') + 4, color: OK }, { n: 168, at: L(2, 'sixty eight'), color: AMB },
  ];
  const tags: Tag[] = [
    { n: 72, at: L(1, 'seventy two'), text: '72', color: AMB }, { n: 84, at: L(1, 'eighty four'), text: '84', color: AMB, lvl: 1 },
    { n: 90, at: L(1, 'ninety'), text: '90', color: AMB }, { n: 96, at: L(1, 'ninety six'), text: '96', color: AMB, lvl: 1 }, { n: 108, at: L(1, 'one hundred eight'), text: '108', color: AMB, lvl: 1 },
    { n: 120, at: L(2, 'sixteen'), text: '16' }, { n: 120, at: L(2, 'record'), text: '★', color: OK, lvl: 1 },
    { n: 168, at: L(2, 'ties'), text: '16 tie', color: AMB },
    { n: 180, at: L(3, 'eighteen'), text: '18' }, { n: 180, at: L(3, 'record'), text: '★', color: OK, lvl: 1 },
  ];
  const hs: [number, number][] = [[L(0, 'twelve'), 12], [L(2, 'sixteen'), 16], [L(3, 'eighteen'), 18]];
  return (
    <>
      <Sky cx={c180} bw={6} k={30} x0={80} x1={1800} axisAt={0} bars={bars} axis={axis} tags={tags} hs={hs} />
      <HsPanel steps={hs} start={L(0, 'twelve')} />
      <Label x={1010} y={130} start={recT} end={L2} size={60} weight={900}>9 records so far</Label>
      <Chip x={1010} y={215} center start={L(0, 'more than')} end={L2} color={VIO} soft size={52}>need more than 12</Chip>
      <Label x={1010} y={130} start={L(1, 'nobody')} end={L3} size={60} weight={900} color={AMB}>up to 119: only ties</Label>
      <Label x={c180(140)} y={190} start={L(2, 'seventy nine')} end={L4} size={48} color={C.muted}>up to 179</Label>
      <EqSplit x={100} y={300} size={90} parts={[[T`9 + 2`, L(3, 'nine records')], [T`= 11`, L5]]} lastColor={OK} />
      <Win from={L5} to={INF}>
        <Chip x={780} y={134} center start={L5} color={OK} size={72}>11 records</Chip>
      </Win>
      <Confetti x={1000} y={420} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={240} y={170} w={1440} h={500} start={0} color={GRN} />
      <Label x={960} y={235} start={L(0, 'climb')} end={L2 + 400} size={72} weight={900} color={GRN}>Climb the list with a high score</Label>
      <Label x={960} y={380} start={L(0, 'count')} end={L2 + 400} size={64} weight={800}>Count only the numbers</Label>
      <Chip x={960} y={510} center start={L(0, 'beat')} end={L2 + 400} color={VIO} size={72}>that BEAT it</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy record hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': Sol1Start,
  'sol1-climb': Sol1Climb,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the first 24 factor-count bars, a high-score line and a few gold "?" bars. No answer, no choices.
export const Thumb: React.FC = () => {
  const K = 40, BW = 20, P = 26, H0 = 440;
  const GOLD = '#f5b50a';
  const glow = [4, 6, 12, 24];
  const q = [6, 12];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['New High', <span key="u" style={{ color: RED }}>Score?</span>]}>
      <div style={{ position: 'relative', width: 680, height: 560 }}>
        <svg width={680} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={10} x2={660} y1={H0 - 8 * K} y2={H0 - 8 * K} stroke={OK} strokeWidth={6} strokeDasharray="20 12" />
          {range(1, 24).map((n) => {
            const g = glow.includes(n);
            return <rect key={n} x={30 + (n - 1) * P} y={H0 - DA[n] * K} width={BW} height={DA[n] * K} rx={5} fill={g ? GOLD : '#aeb6c8'} stroke={g ? '#ffe28a' : 'none'} strokeWidth={g ? 5 : 0} />;
          })}
          <line x1={10} x2={660} y1={H0} y2={H0} stroke={MET} strokeWidth={6} />
        </svg>
        {q.map((n) => (
          <div key={n} style={{ position: 'absolute', left: 30 + (n - 1) * P - 20, top: H0 - DA[n] * K - 74, width: 60, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GOLD }}>?</div>
        ))}
        <div style={{ position: 'absolute', left: 14, top: H0 + 14, fontSize: 52, fontWeight: 900, color: C.ink }}>1</div>
        <div style={{ position: 'absolute', left: 560, top: H0 + 14, fontSize: 52, fontWeight: 900, color: C.ink }}>…</div>
      </div>
    </ThumbFrame>
  );
};
