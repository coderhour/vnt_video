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

export const SLUG = '2026-12-24-longest-no-prime-streak';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const INK = C.ink;
const STRING = '#c98a4b';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Hop: React.FC<{ x1: number; x2: number; y: number; H: number; start: number; color: string; dur?: number; label?: string; lstart?: number }> = ({ x1, x2, y, H, start, color, dur = 14, label, lstart }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const mx = (x1 + x2) / 2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${x1} ${y} Q ${mx} ${y - H} ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
        {p > 0.92 && <polygon points={`${x2},${y + 2} ${x2 - 13},${y - 20} ${x2 + 13},${y - 20}`} fill={color} />}
      </svg>
      {label && lstart !== undefined && (
        <Label x={mx} y={y - H / 2 - 66} start={lstart} size={52} color={color}>{label}</Label>
      )}
    </>
  );
};

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const lerp = (a: number, b: number, k: number) => Math.round(a + (b - a) * k);

// ---------- number tiles ----------
type Win2 = [number, number?];
type TL = { t: string; at: number; until?: number; c?: string; dy?: number };
type TS = { n: string; x: number; y: number; w: number; h: number; show: number; dim?: number; grn?: number; lit?: Win2; red?: Win2; pulse?: number; labs?: TL[] };
const on = (f: number, w?: Win2) => !!w && f >= w[0] && (w[1] === undefined || f < w[1]);

const Tiles: React.FC<{ tiles: TS[]; end?: number }> = ({ tiles, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {tiles.map((t, i) => {
        const vis = ease(f, t.show, 8);
        if (vis <= 0) return null;
        const d = t.dim === undefined ? 0 : ease(f, t.dim, 10);
        const g = t.grn !== undefined && f >= t.grn;
        const li = on(f, t.lit), rd = on(f, t.red);
        const pl = t.pulse !== undefined && f >= t.pulse && f < t.pulse + 26 ? Math.sin((Math.PI * (f - t.pulse)) / 26) : 0;
        const sc = (1 + 0.14 * pl) * (g ? Math.min(1.1, pop(f, t.grn as number)) : 1);
        const bd = rd ? RED : g ? OK : li ? VIO : pl > 0.05 ? C.amber : '#cfd4e2';
        const bg = g ? OK : rd ? 'rgba(239,67,67,0.10)' : li ? 'rgba(123,97,255,0.26)' : '#fff';
        return (
          <div key={i} style={{ opacity: vis * (1 - 0.72 * d) }}>
            <div style={{ position: 'absolute', left: t.x, top: t.y, width: t.w, height: t.h, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: g ? '#fff' : INK, background: bg, border: `5px solid ${bd}`, transform: `scale(${sc})`, boxShadow: '0 3px 8px rgba(30,40,80,0.08)' }}>{t.n}</div>
            {(t.labs ?? []).filter((l) => f >= l.at && (l.until === undefined || f < l.until)).slice(-1).map((l, k) => (
              <div key={k} style={{ position: 'absolute', left: t.x + t.w / 2, top: t.y + t.h + 6 + (l.dy ?? 0), transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, l.at))})`, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, lineHeight: '56px', color: l.c ?? INK }}>{l.t}</div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

/** The 39 numbers 101..139 (or any lo..hi) in rows of ten. */
const gridXY = (n: number, lo: number, y0: number, rp: number) => ({ x: 110 + ((n - lo) % 10) * 170, y: y0 + Math.floor((n - lo) / 10) * rp });
const gridTiles = (lo: number, hi: number, y0: number, rp: number, show: number, extra: (n: number) => Partial<TS> = () => ({})): TS[] =>
  range(lo, hi).map((n) => ({ n: String(n), ...gridXY(n, lo, y0, rp), w: 160, h: 82, show: show + (n - lo) * 0.8, ...extra(n) }));

/** The strip 113..127: tile left edge. */
const SX = (n: number) => 60 + (n - 113) * 120;
const SY = 480;
const strip = (n: number, show: number, extra: Partial<TS> = {}): TS => ({ n: String(n), x: SX(n), y: SY, w: 112, h: 84, show, ...extra });
/** Blank stepping tiles (no numbers) centred on the given x. */
const blanks = (xs: number[], y: number, show: number): TS[] => xs.map((cx, i) => ({ n: '', x: cx - 80, y, w: 160, h: 84, show: show + i * 4 }));

// ---------- prime post ----------
const Post: React.FC<{ x: number; base: number; start: number; end?: number; text?: string; sw?: number }> = ({ x, base, start, end = INF, text = 'prime', sw = 220 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = Math.min(1.08, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x - 9, top: base - 150, width: 18, height: 150, background: MET, borderRadius: 6 }} />
      <div style={{ position: 'absolute', left: x - 50, top: base - 14, width: 100, height: 14, background: MET, borderRadius: 7 }} />
      <div style={{ position: 'absolute', left: x - sw / 2, top: base - 250, width: sw, height: 100, borderRadius: 22, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${s})`, transformOrigin: '50% 100%', boxShadow: '0 8px 20px rgba(33,196,93,0.30)' }}>{text}</div>
    </div>
  );
};

/** Bracket drawn left to right over a strip. */
const Bracket: React.FC<{ x1: number; x2: number; y: number; a: number; b: number; color?: string; end?: number }> = ({ x1, x2, y, a, b, color = VIO, end = INF }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  const p = ease(f, a, Math.max(10, b - a));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y + 16} L ${x1} ${y} L ${x1 + (x2 - x1) * p} ${y} ${p > 0.98 ? `L ${x2} ${y + 16}` : ''}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the {mk(m4, 'largest number of whole numbers')} {mk(m2, 'in a row')}, all {mk(m1, <>between <Tex tex="100" size={sz} /> and <Tex tex="140" size={sz} /></>)}, {mk(m3, 'none of which is prime')}?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['11', '12', '13', '14', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ textDecoration: f >= a ? 'line-through 4px' : 'none' }}>{children}</span>;
};
const Eq3: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size: number; color?: string }> = ({ x, y, start, end = INF, tex, size, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(-50%, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}><Tex tex={tex} size={size} color={color} /></div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tWalk = wf(scene, 0, 'walk');
  const tPrime = wf(scene, 0, 'prime');
  const sx = (i: number) => 170 + i * 190;
  const p = Math.min(1, Math.max(0, (f - tWalk) / Math.max(40, tPrime - 6 - tWalk)));
  const pos = sx(0) + p * (sx(7) - sx(0));
  const bob = p > 0 && p < 1 ? Math.abs(Math.sin(Math.PI * 7 * p)) * 46 : 0;
  const SY0 = 640;
  return (
    <>
      {range(0, 7).map((i) => (
        <div key={i} style={{ position: 'absolute', left: sx(i) - 75, top: SY0, width: 150, height: 60, borderRadius: '50%', background: '#cfd4e2', opacity: ease(f, 4 + i * 3, 8), boxShadow: '0 6px 0 #b4bbcd' }} />
      ))}
      <div style={{ position: 'absolute', left: pos - 30, top: SY0 - 40 - bob, width: 30, height: 30, borderRadius: '50%', background: GRN, opacity: ease(f, 6, 8) }} />
      <div style={{ position: 'absolute', left: pos + 6, top: SY0 - 40 - bob, width: 30, height: 30, borderRadius: '50%', background: VIO, opacity: ease(f, 6, 8) }} />
      <Post x={1700} base={SY0 + 50} start={tPrime - 8} text="prime?" sw={250} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard y={150} w={1800} sz={52} m1={wf(scene, 1, 'between')} m2={wf(scene, 1, 'row')} m3={wf(scene, 1, 'none')} m4={wf(scene, 2, 'largest')} />
      <ChoiceRow x={60} y={470} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const tP = wf(scene, 0, 'prime');
  return (
    <>
      <QCard y={150} w={1800} sz={48} />
      <ChoiceRow x={60} y={380} size={48} />
      <Win from={0} to={L1}>
        <Post x={300} base={830} start={tP} />
        <Label x={620} y={590} center={false} start={wf(scene, 0, 'exactly')} size={56}>exactly 2 divisors</Label>
        <Label x={620} y={670} center={false} start={wf(scene, 0, 'one and itself')} size={56} color={OK}>1 and itself</Label>
        <Chip x={620} y={750} start={wf(scene, 0, 'breaks')} color={RED} size={52}>a prime breaks the streak</Chip>
      </Win>
      <Tiles tiles={blanks([300, 500, 700, 900, 1100], 600, L1 + 4)} />
      <Label x={1260} y={582} center={false} start={L1 + 10} size={72} weight={900}>…</Label>
      <Chip x={100} y={745} start={wf(scene, 1, 'factor')} color={VIO} soft size={52}>every number: a factor besides 1 and itself</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={570} size={48} />
    <Tiles tiles={blanks([200, 400, 600, 800, 1000], 710, 0)} />
    <Label x={1130} y={691} center={false} start={0} size={72} weight={900}>…</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: find the primes ----------
const Primes: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const t12 = sq(scene, 1, 'twelve');
  const t144 = sq(scene, 1, 'forty four', 'least')[1];
  const ts = sq(scene, 2, 'two three five seven eleven', 'twelve');
  const m = sq(scene, 3, 'two three five', 'multiples');
  const tLeft = sq(scene, 3, 'twelve', 'only')[0];
  const t119 = wf(scene, 4, 'nineteen');
  const t133 = sq(scene, 4, 'three', 'nineteen')[0];
  const t121 = sq(scene, 4, 'twenty one', 'eleven')[1];
  const g5 = sq(scene, 5, 'hundred one hundred three hundred seven hundred nine hundred thirteen', 'primes');
  const g6 = sq(scene, 6, 'twenty seven thirty one thirty seven thirty nine');
  const grn: Record<number, number> = { 101: g5[1], 103: g5[3], 107: g5[5], 109: g5[7], 113: g5[9], 127: g6[1], 131: g6[3], 137: g6[5], 139: g6[7] };
  const dimOf = (n: number): number | undefined => {
    if (n === 119) return t119;
    if (n === 133) return t133;
    if (n === 121) return t121;
    const c = [n % 2 === 0 ? m[0] : INF, n % 3 === 0 ? m[1] : INF, n % 5 === 0 ? m[2] : INF];
    const v = Math.min(...c);
    return v >= INF ? undefined : v;
  };
  const tiles = gridTiles(101, 139, 330, 104, at(scene, 0) + 6, (n) => ({ dim: dimOf(n), grn: grn[n] }));
  return (
    <>
      <Tiles tiles={tiles} />
      <EqSplit x={960} y={205} center end={L[2]} size={68} parts={[[T`12 \times 12 =`, t12[0]], [T`144`, t144]]} lastColor={RED} />
      <Label x={960} y={765} start={t144 + 10} end={L[2]} size={56} color={RED}>past 140: one factor is below 12</Label>
      <Label x={330} y={205} center={false} start={ts[0] - 40} end={L[5]} size={56}>test:</Label>
      {[2, 3, 5, 7, 11].map((v, i) => (
        <Chip key={v} x={530 + i * 180} y={196} start={ts[i]} end={L[5]} color={VIO} soft size={56}>{v}</Chip>
      ))}
      <Label x={960} y={765} start={wf(scene, 2, 'none')} end={L[3]} size={56} color={OK}>none divides it → prime</Label>
      <Chip x={960} y={750} center start={tLeft} end={L[4]} color={GRN} size={56}>12 left</Chip>
      <Label x={330} y={765} start={t119} end={L[5]} size={52}>119 = 7 × 17</Label>
      <Label x={960} y={765} start={t133} end={L[5]} size={52}>133 = 7 × 19</Label>
      <Label x={1560} y={765} start={t121} end={L[5]} size={52}>121 = 11 × 11</Label>
    </>
  );
};

// ---------- solution 1: count the gap ----------
const Count: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const t113 = wf(scene, 0, 'thirteen');
  const t127 = wf(scene, 0, 'twenty seven', 1);
  const a14 = wf(scene, 1, 'fourteen'), a26 = wf(scene, 1, 'twenty six', 1);
  const litT = (n: number) => lerp(a14, a26, (n - 114) / 12);
  const lab0 = wf(scene, 2, 'take'), lab1 = wf(scene, 2, 'from one', 1);
  const labT = (n: number) => lerp(lab0, lab1, (n - 114) / 12);
  const tTh = wf(scene, 4, 'thirteen');
  const tiles: TS[] = [
    strip(113, t113 - 6, { grn: t113 }),
    strip(127, t127 - 6, { grn: t127 }),
    ...range(114, 126).map((n) => strip(n, litT(n) - 8, {
      lit: [litT(n)],
      labs: n === 126 ? [{ t: String(n - 113), at: tTh, c: OK }, { t: '?', at: lab1, until: tTh, c: VIO }] : [{ t: String(n - 113), at: labT(n), c: VIO }],
    })),
  ];
  const tIs = wf(scene, 3, 'is');
  return (
    <>
      <Tiles tiles={tiles} />
      <Chip x={960} y={330} center start={wf(scene, 0, 'widest')} color={VIO} soft size={56}>the widest gap</Chip>
      <Bracket x1={SX(113) + 56} x2={SX(127) + 56} y={440} a={t113} b={t127} />
      <EqSplit x={620} y={650} center end={tTh} size={72} parts={[[T`126 -{}`, wf(scene, 3, 'twenty six', 1)], [T`113 =`, wf(scene, 3, 'thirteen')], [T`?`, tIs]]} />
      <EqSplit x={620} y={650} center size={72} lastColor={OK} parts={[[T`126 - 113 =`, tTh], [T`13`, tTh + 6]]} />
      <Badge x={1500} y={710} value="13" start={tTh + 6} size={140} />
      <Confetti x={1500} y={710} start={tTh + 6} seed={13} />
      <ChoiceRow x={60} y={764} size={52} start={L[3]} greenAt={wf(scene, 4, 'choice')} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: stand on 120 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const tS = wf(scene, 0, 'twenty');
  const c = sq(scene, 1, 'two three four five six');
  const st = sq(scene, 2, 'two three four five six');
  const t119 = wf(scene, 3, 'nineteen'), t121 = wf(scene, 3, 'twenty one', 1);
  const t7 = wf(scene, 4, 'seven');
  const cx = (n: number) => SX(n) + 56;
  const f = useCurrentFrame();
  const tiles: TS[] = [
    strip(120, tS, { lit: [tS] }),
    ...[2, 3, 4, 5, 6].flatMap((s, i) => [120 - s, 120 + s].map((n) => strip(n, st[i], { labs: [{ t: `÷ ${s}`, at: st[i] + 4, c: VIO }] }))),
    strip(119, t119, { pulse: t119 }), strip(121, t121, { pulse: t121 }),
    strip(113, t7, { grn: t7, labs: [{ t: 'prime', at: t7 + 4, c: OK, dy: 56 }] }),
    strip(127, t7 + 6, { grn: t7 + 6, labs: [{ t: 'prime', at: t7 + 10, c: OK, dy: 56 }] }),
  ];
  return (
    <>
      <Tiles tiles={tiles} />
      {/* L0: the streak, then the flag */}
      <Tiles tiles={range(114, 126).map((n) => strip(n, 0, { lit: [0] }))} end={tS + 8} />
      <div style={{ position: 'absolute', left: cx(120) - 6, top: 340, width: 12, height: 130, background: MET, borderRadius: 5, opacity: ease(f, tS, 8) }} />
      <div style={{ position: 'absolute', left: cx(120) + 6, top: 340, width: 0, height: 0, borderTop: '34px solid transparent', borderBottom: '34px solid transparent', borderLeft: `80px solid ${RED}`, opacity: ease(f, tS, 8) }} />
      {/* L1: 120 is a multiple of 2..6 */}
      <Label x={60} y={196} center={false} start={wf(scene, 1, 'multiple')} end={L[2]} size={56}>120 is a multiple of</Label>
      {[2, 3, 4, 5, 6].map((v, i) => <Chip key={v} x={760 + i * 150} y={190} start={c[i]} end={L[2]} color={VIO} soft size={56}>{v}</Chip>)}
      {/* L2: mirrored hops */}
      {[2, 3, 4, 5, 6].flatMap((s, i) => [-s, s].map((d) => (
        <Hop key={d} x1={cx(120)} x2={cx(120 + d)} y={472} H={70 + 50 * s} start={st[i] - 10} color={VIO} />
      )))}
      {/* L3: one step away */}
      <EqSplit x={60} y={700} end={L[5]} size={64} parts={[[T`119 =`, t119], [T`7 \times{}`, wf(scene, 3, 'seven times')], [T`17`, wf(scene, 3, 'seventeen')]]} />
      <EqSplit x={1000} y={700} end={L[5]} size={64} parts={[[T`121 =`, t121], [T`11 \times{}`, wf(scene, 3, 'eleven times')], [T`11`, wf(scene, 3, 'times eleven', 1)]]} />
      {/* L5 */}
      <EqSplit x={960} y={700} center end={wf(scene, 6, 'below')} size={72} lastColor={OK} parts={[[T`6 +{}`, wf(scene, 5, 'six')], [T`6 +{}`, wf(scene, 5, 'six', 0, 0, 1)], [T`1 =`, wf(scene, 5, 'itself')], [T`13`, wf(scene, 5, 'thirteen')]]} />
      {/* L6, L7: no longer streak elsewhere */}
      <EqSplit x={60} y={690} size={64} parts={[[W('below 113:'), wf(scene, 6, 'below')], [W('12 numbers'), wf(scene, 6, 'twelve')]]} />
      <EqSplit x={60} y={775} size={64} parts={[[W('from 101'), sq(scene, 6, 'hundred one', 'starting')[1]]]} />
      <EqSplit x={1000} y={690} size={64} parts={[[W('above 127:'), wf(scene, 7, 'above')], [W('12 numbers'), wf(scene, 7, 'twelve')]]} />
      <EqSplit x={1000} y={775} size={64} parts={[[W('up to 139'), sq(scene, 7, 'thirty nine', 'up')[1]]]} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const hdr = (i: number, l: string, v: string, e: number, struck: number) => (
    <Chip x={150} y={330} start={wf(scene, i, 'choice')} end={e} color={RED} size={56}>
      <Strike at={struck}>{l} · {v}</Strike>
    </Chip>
  );
  const d27 = wf(scene, 0, 'twenty seven', 1), dPr = wf(scene, 0, 'prime');
  const e = wf(scene, 1, 'counts'), eP = wf(scene, 1, 'primes');
  const bT = wf(scene, 2, 'twelve'), bM = wf(scene, 2, 'misses');
  const aT = wf(scene, 3, 'eleven'), aB = wf(scene, 3, 'both');
  const tiles: TS[] = range(113, 127).map((n) => strip(n, 0, {
    grn: n === 113 || n === 127 ? 0 : undefined,
  }));
  // outline windows per tile: D = 114..127, E = 113..127, B = 115..126, A = 115..125
  const reds = (n: number): Win2[] => {
    const w: Win2[] = [];
    if (n >= 114 && n <= 127) w.push([lerp(wf(scene, 0, 'counts'), d27, (n - 114) / 13), L[1]]);
    if (n >= 113 && n <= 127) w.push([lerp(e, eP, (n - 113) / 14), L[2]]);
    if (n >= 115 && n <= 126) w.push([lerp(bT, bM, (n - 115) / 11), L[3]]);
    if (n >= 115 && n <= 125) w.push([lerp(aT, aB, (n - 115) / 10), INF]);
    return w;
  };
  return (
    <>
      <Card x={40} y={290} w={1840} h={540} start={0} />
      <Tiles tiles={tiles} />
      <Rules ws={range(113, 127).map(reds)} />
      {hdr(0, 'D', '14', L[1], dPr)}
      {hdr(1, 'E', '15', L[2], eP)}
      {hdr(2, 'B', '12', L[3], bM)}
      {hdr(3, 'A', '11', INF, aB)}
      <Label x={SX(127) + 38} y={575} start={dPr} end={L[2]} size={48} color={RED}>prime</Label>
      <Label x={SX(113) + 74} y={575} start={eP} end={L[2]} size={48} color={RED}>prime</Label>
      <Label x={SX(114) + 56} y={575} start={bM} end={L[3]} size={48} color={RED}>missed</Label>
      <Label x={SX(114) + 56} y={575} start={aB} size={48} color={RED}>missed</Label>
      <Label x={SX(126) + 56} y={575} start={aB} size={48} color={RED}>missed</Label>
      <EqSplit x={960} y={690} center end={L[3]} size={72} parts={[[T`126 - 114 =`, wf(scene, 2, 'fourteen')], [T`12`, bT]]} />
    </>
  );
};
/** Red outlines over the strip tiles: `ws[k]` = outline windows of tile 113 + k. */
const Rules: React.FC<{ ws: Win2[][] }> = ({ ws }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ws.map((w, k) => (w.some((x) => on(f, x)) ? <div key={k} style={{ position: 'absolute', left: SX(113 + k) - 3, top: SY - 3, width: 118, height: 90, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 18, background: 'rgba(239,67,67,0.08)' }} /> : null))}
    </>
  );
};

// ---------- variant ----------
const VNum: React.FC<{ x1: number; x2: number; y: number; t50: number; t100: number }> = ({ x1, x2, y, t50, t100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x1, top: y, width: (x2 - x1) * ease(f, t50, 24), height: 12, borderRadius: 6, background: VIO }} />
      <Label x={x1} y={y - 90} start={t50} size={72} weight={900} color={VIO}>50</Label>
      <Label x={x2} y={y - 90} start={t100} size={72} weight={900} color={VIO}>100</Label>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Card x={120} y={260} w={1680} h={300} start={0} color="#cfd4e2" />
    <Label x={160} y={280} center={false} start={wf(scene, 0, 'look')} size={60} weight={900} w={1600}>Now between 50 and 100.</Label>
    <Label x={160} y={370} center={false} start={at(scene, 1) + 2} size={56} weight={700} w={1600}>What is the largest number of whole numbers in a row, none of which is prime?</Label>
    <VNum x1={200} x2={1720} y={720} t50={wf(scene, 0, 'fifty')} t100={wf(scene, 0, 'hundred')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Card x={60} y={250} w={1240} h={330} start={0} color="#cfd4e2" />
    <Label x={100} y={270} center={false} start={0} size={52} weight={900} w={1160}>Now between 50 and 100.</Label>
    <Label x={100} y={350} center={false} start={0} size={50} weight={700} w={1160}>What is the largest number of whole numbers in a row, none of which is prime?</Label>
    <VNum x1={160} x2={1240} y={720} t50={0} t100={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const g0 = sq(scene, 0, 'fifty three fifty nine sixty one sixty seven seventy one seventy three seventy nine', 'primes');
  const g1 = sq(scene, 1, 'eighty three eighty nine ninety seven');
  const grn: Record<number, number> = { 53: g0[1], 59: g0[3], 61: g0[5], 67: g0[7], 71: g0[9], 73: g0[11], 79: g0[13], 83: g1[1], 89: g1[3], 97: g1[5] };
  const t91 = sq(scene, 1, 'ninety one', 'watch')[1];
  const a89 = wf(scene, 2, 'eighty nine', 1), a97 = wf(scene, 2, 'ninety seven', 1);
  const l90 = wf(scene, 2, 'ninety to ninety six'), l96 = wf(scene, 2, 'ninety to ninety six', 3);
  const litT = (n: number) => lerp(l90, l96, (n - 90) / 6);
  const tiles = gridTiles(51, 99, 215, 98, at(scene, 0) + 4, (n) => ({
    grn: grn[n],
    pulse: n === 91 ? t91 : n === 89 ? a89 : n === 97 ? a97 : undefined,
    lit: n >= 90 && n <= 96 ? [litT(n)] : undefined,
  }));
  const tS = wf(scene, 4, 'seven');
  return (
    <>
      <Tiles tiles={tiles} />
      <EqSplit x={900} y={735} center end={L[3]} size={64} parts={[[T`91 =`, t91], [T`7 \times 13`, wf(scene, 1, 'seven times thirteen')]]} lastColor={RED} />
      <EqSplit x={620} y={735} center size={64} end={tS} parts={[[T`96 -{}`, wf(scene, 3, 'ninety six')], [T`89 =`, wf(scene, 3, 'eighty nine', 1)], [T`?`, wf(scene, 3, 'gives')]]} />
      <EqSplit x={620} y={735} center size={64} lastColor={OK} parts={[[T`96 - 89 =`, tS], [T`7`, tS + 6]]} />
      <Badge x={1250} y={775} value="7" start={tS + 6} size={110} />
      <Confetti x={1250} y={775} start={tS + 6} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const tA = wf(scene, 0, 'prime'), tB = wf(scene, 0, 'next');
  const tX = wf(scene, 1, 'strictly');
  return (
    <>
      <Tiles tiles={blanks([650, 810, 970, 1130], 616, wf(scene, 0, 'streak')).map((t) => ({ ...t, lit: [tX] }))} />
      <Label x={1290} y={596} center={false} start={wf(scene, 0, 'streak') + 14} size={72} weight={900}>…</Label>
      <Post x={420} base={700} start={tA} />
      <Post x={1560} base={700} start={tB} />
      <Label x={990} y={750} start={tX} size={60} color={VIO}>count only the numbers in between</Label>
      <SignOff start={at(scene, 2, 0.5)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-primes': Primes,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two prime posts and a few blank stones between them. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Dodge', 'the', <span key="p" style={{ color: RED }}>Primes!</span>]}>
    <svg width={660} height={400} viewBox="0 0 660 400">
      {[90, 565].map((x) => (
        <g key={x}>
          <rect x={x - 9} y={150} width={18} height={190} rx={6} fill={MET} />
          <rect x={x - 86} y={50} width={172} height={100} rx={20} fill={OK} />
          <text x={x} y={101} textAnchor="middle" dominantBaseline="central" fontSize={46} fontWeight={900} fill="#fff">prime</text>
        </g>
      ))}
      {[170, 230, 290, 350, 410].map((x, i) => <ellipse key={i} cx={x} cy={318} rx={29} ry={20} fill="#cfd4e2" />)}
      <text x={472} y={302} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={INK}>…</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
