import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nora-skips-fours';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const AMB = '#f5a524';
const MET = '#8d9ab3';
const INK = C.ink;
const rg = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase isn't there. */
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

const W = (t: string) => <span>{t}</span>;
const bTex = (n: string | number) => T`\textcolor{#3c83f6}{${n}}`;
const aTex = (n: string | number) => T`\textcolor{#f5a524}{${n}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A red bar across a wrong chip or factor. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 8), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** A factor chip: a 2 (blue) or a 5 (amber) circle. `x`, `y` = its top-left. */
const Fac: React.FC<{ x: number; y: number; start: number; end?: number; t?: '2' | '5'; dim?: boolean; ring?: boolean }> = ({ x, y, start, end = INF, t = '2', dim = false, ring = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = t === '2' ? BLU : AMB;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 96, height: 96, borderRadius: '50%', boxSizing: 'border-box', background: dim ? '#d9dde8' : col, color: '#fff', border: ring ? `7px dashed ${RED}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
      transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 12px rgba(30,40,80,0.16)' }}>{t}</div>
  );
};
const CX = 300; // left of the first chip in a chip row
const CS = 120; // chip spacing
/** A row of factor chips, chip i appearing at starts[i]. */
const FacRow: React.FC<{ y: number; t: '2' | '5'; starts: number[]; end?: number; dimFrom?: [number, number][]; ringAt?: number[] }> = ({ y, t, starts, end = INF, dimFrom = [], ringAt = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {starts.map((s, i) => {
        const d = dimFrom.find(([k]) => k === i);
        return <Fac key={i} x={CX + i * CS} y={y} start={s} end={end} t={t} dim={!!d && f >= d[1]} ring={ringAt[i] !== undefined && f >= ringAt[i]} />;
      })}
    </>
  );
};
/** Green bars joining a 2 chip row (above) to a 5 chip row (below). */
const Bars: React.FC<{ y1: number; y2: number; starts: number[]; end?: number }> = ({ y1, y2, starts, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {starts.map((s, i) => f >= s && f < end && (
        <div key={i} style={{ position: 'absolute', left: CX + i * CS + 43, top: y1 + 96, width: 10, height: (y2 - y1 - 96) * ease(f, s, 8), borderRadius: 5, background: OK }} />
      ))}
    </>
  );
};

/** "zeros = [ ]", the box fills with `val` at `fill`. */
const ZeroBox: React.FC<{ x: number; y: number; start: number; fill?: number; val: string; end?: number }> = ({ x, y, start, fill = INF, val, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = f >= fill;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ fontSize: 64, fontWeight: 900, color: INK }}>zeros =</span>
      <div style={{ width: 120, height: 110, boxSizing: 'border-box', borderRadius: 20, border: on ? 'none' : `6px dashed ${MET}`, background: on ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, transform: `scale(${on ? Math.min(1.12, pop(f, fill)) : 1})` }}>{on ? val : ''}</div>
    </div>
  );
};

// ---------- the number tiles ----------
type Lit = ['b' | 'a', number, number?];
type TS = { grey?: number; lit?: Lit[]; pulse?: number; shake?: number };
const LITC = { b: ['rgba(60,131,246,0.26)', BLU], a: ['rgba(245,165,36,0.32)', AMB] } as const;
type TG = { n: number; per: number; x0: number; y0: number; sx: number; sy: number; tw: number; th: number };
const BIG = { per: 10, x0: 110, sx: 170, sy: 106, tw: 150, th: 92 };
const SMALL = { per: 10, x0: 60, sx: 118, sy: 92, tw: 104, th: 80 };
const WIDE = { per: 15, x0: 75, sx: 118, sy: 106, tw: 108, th: 92 };
const WIDE_Q = { per: 15, x0: 75, sx: 118, sy: 96, tw: 108, th: 84 };

const Tiles: React.FC<TG & { y0: number; start?: number; st?: Record<number, TS>; end?: number }> = ({ n, per, x0, y0, sx, sy, tw, th, start = -99, st = {}, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const ang = (-Math.atan2(th, tw) * 180) / Math.PI;
  const len = Math.hypot(tw, th) - 10;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {rg(1, n).map((k) => {
        const s = st[k] ?? {};
        const vis = ease(f, start + k * 1.0, 8);
        if (vis <= 0) return null;
        const grey = s.grey !== undefined && f >= s.grey;
        const on = (s.lit ?? []).filter(([, a, u]) => f >= a && (u === undefined || f < u));
        const lit = on.length ? LITC[on[on.length - 1][0]] : null;
        const pv = s.pulse !== undefined && f >= s.pulse && f < s.pulse + 26 ? Math.sin((Math.PI * (f - s.pulse)) / 26) : 0;
        const dx = s.shake !== undefined && f >= s.shake && f < s.shake + 26 ? Math.sin((f - s.shake) * 1.1) * 14 * (1 - (f - s.shake) / 26) : 0;
        const x = x0 + ((k - 1) % per) * sx, y = y0 + Math.floor((k - 1) / per) * sy;
        return (
          <div key={k} style={{ position: 'absolute', left: x + dx, top: y, width: tw, height: th, boxSizing: 'border-box', borderRadius: 16, opacity: vis, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900,
            color: grey ? '#aab1c2' : INK, background: grey ? '#eceef3' : lit ? lit[0] : '#fff', border: `5px solid ${pv > 0.05 ? RED : grey ? '#d3d7e2' : lit ? lit[1] : '#cfd4e2'}`,
            transform: `scale(${1 + 0.18 * pv})`, boxShadow: pv > 0.05 ? `0 0 ${24 * pv}px ${RED}` : '0 3px 8px rgba(30,40,80,0.08)' }}>
            {k}
            {grey && <div style={{ position: 'absolute', left: tw / 2 - len / 2 - 5, top: th / 2 - 8, width: len * ease(f, s.grey ?? 0, 8), height: 6, borderRadius: 3, background: '#b4bbcb', transform: `rotate(${ang}deg)`, transformOrigin: `${len / 2}px 50%` }} />}
          </div>
        );
      })}
    </div>
  );
};
/** Multiples of 4 up to N greyed from frame `at`, plus extra per-tile styles. */
const g4 = (N: number, at = -99, extra: Record<number, TS> = {}) => {
  const o: Record<number, TS> = {};
  for (let k = 4; k <= N; k += 4) o[k] = { grey: at };
  for (const [k, v] of Object.entries(extra)) o[+k] = { ...o[+k], ...v };
  return o;
};

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; name?: string; pron?: string; to?: number; start?: number }> = ({ x = 60, y = 140, w, sz, name = 'Nora', pron = 'her', to = 30, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {name} multiplies all the whole numbers from 1 to {to} except the multiples of 4. How many zeros are at the end of {pron} product?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['4', '5', '6', '7', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const ITEMS = ['1', '×', '2', '×', '3', '×', '4', '×', '5', '×', '6', '×', '7', '×', '…'];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tOut = wf(scene, 0, 'multiple');
  const tSlide = tOut + 16;
  const tEnd = wf(scene, 0, 'end');
  return (
    <>
      <Label x={960} y={250} start={wf(scene, 0, 'nora')} size={64} color={VIO}>Nora's product</Label>
      {ITEMS.map((t, j) => {
        const out = j === 6 || j === 7;
        const o = out ? ease(f, tOut, 14) : 0;
        const shift = j >= 8 ? 160 * ease(f, tSlide, 16) : 0;
        const vis = ease(f, 6 + j * 2, 8);
        const num = j % 2 === 0 && j < 14;
        return (
          <div key={j} style={{ position: 'absolute', left: 140 + j * 80 - shift, top: 340 - 130 * o, width: 80, textAlign: 'center', fontSize: 84, fontWeight: 900,
            color: j === 6 ? RED : num ? INK : MET, opacity: vis * (1 - o), transform: `rotate(${o * (j === 6 ? -40 : 30)}deg) scale(${j === 6 ? 1 + 0.3 * Math.sin(Math.PI * Math.min(1, o)) : 1})` }}>{t}</div>
        );
      })}
      <Label x={1230} y={340} center={false} start={tEnd} size={84} weight={900} color={VIO}>= …???</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['four', 'five', 'six', 'seven', 'eight'].map((w) => wf(scene, 3, w));
  const g = wf(scene, 1, 'multiples');
  const st = g4(30, -99);
  for (let k = 4, i = 0; k <= 28; k += 4, i++) st[k] = { grey: g + i * 5 };
  return (
    <>
      <QCard w={1800} sz={50} />
      <Tiles n={30} {...BIG} y0={335} sy={100} th={86} start={wf(scene, 1, 'whole')} st={st} />
      <Label x={960} y={628} start={wf(scene, 2, 'zeros')} size={52} color={VIO}>zeros at the end = ?</Label>
      <ChoiceRow x={120} y={716} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const p = ['four', 'eight', 'twelve', 'sixteen', 'twenty', 'twenty four', 'twenty eight'].map((w) => wf(scene, 0, w));
  const st = g4(30, -99);
  [4, 8, 12, 16, 20, 24, 28].forEach((k, i) => { st[k] = { grey: -99, pulse: p[i] }; });
  const bx = (i: number, dashed: boolean) => (
    <div key={i} style={{ position: 'absolute', left: 200 + i * 80, top: 636, width: 64, height: 64, boxSizing: 'border-box', borderRadius: 12, background: '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${dashed ? OK : '#b4bbcb'}`, }} />
  );
  return (
    <>
      <QCard w={1800} sz={50} />
      <Tiles n={30} {...BIG} y0={335} sy={100} th={86} st={st} />
      <Win from={L2} to={INF}>
        {rg(0, 5).map((i) => bx(i, false))}
        <Label x={682} y={622} center={false} start={L2} size={64} color={MET}>…</Label>
        {rg(7, 9).map((i) => bx(i, true))}
      </Win>
      <Label x={1010} y={634} center={false} start={wf(scene, 1, 'very')} size={52} color={OK}>← end zeros?</Label>
      <ChoiceRow x={120} y={716} size={52} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={48} />
    <Tiles n={30} {...SMALL} y0={420} st={g4(30)} />
    <ChoiceRow x={60} y={716} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: twos ----------
const TY = 150;
const Twos: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), slotEnd = wf(scene, 3, 'even');
  const two = wf(scene, 3, 'two'), six = wf(scene, 3, 'six'), ten = wf(scene, 3, 'ten'), thirty = wf(scene, 3, 'thirty');
  const mid = rg(0, 3).map((i) => wf(scene, 3, 'and', 0, 3 + i * 7));
  const lit = (at: number): TS => ({ lit: [['b', at]] });
  const st = g4(30, -99, { 2: lit(two), 6: lit(six), 10: lit(ten), 14: lit(mid[0]), 18: lit(mid[1]), 22: lit(mid[2]), 26: lit(mid[3]), 30: lit(thirty) });
  const t8 = wf(scene, 3, 'eight');
  const ch = rg(0, 7).map((i) => wf(scene, 4, 'brings', 0, i * 7));
  return (
    <>
      <Tiles n={30} {...BIG} y0={TY} st={st} />
      <Label x={960} y={500} start={wf(scene, 0, 'where')} end={at(scene, 1)} size={60} color={VIO}>Where do end zeros come from?</Label>
      {/* L2: a zero is a ten, and a ten is 2 x 5 */}
      <EqSplit x={960} y={480} center end={L2} size={62} parts={[[W('one end zero = one factor of 10'), wf(scene, 1, 'zero')]]} />
      <EqSplit x={960} y={580} center end={L2 + 100} size={72} parts={[[T`10 =`, wf(scene, 1, 'ten', 0, 0, 1)], [bTex(2), wf(scene, 1, 'two')], [T`\times`, wf(scene, 1, 'times')], [aTex(5), wf(scene, 1, 'five')]]} />
      {/* L3: the pair slot */}
      <Win from={wf(scene, 2, 'pair')} to={slotEnd}>
        <div style={{ position: 'absolute', left: 340, top: 680, width: 406, height: 132, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${OK}` }} />
      </Win>
      <Fac x={370} y={698} start={wf(scene, 2, 'two', 0, 0, 0)} end={slotEnd} t="2" />
      <Label x={543} y={706} start={wf(scene, 2, 'two', 0, 0, 0)} end={slotEnd} size={64}>+</Label>
      <Fac x={620} y={698} start={wf(scene, 2, 'five')} end={slotEnd} t="5" />
      <Label x={800} y={706} center={false} start={wf(scene, 2, 'five', 0, 24)} end={slotEnd} size={60} color={OK}>→ one zero</Label>
      {/* L4/L5: the twos */}
      <Label x={960} y={500} start={t8} size={64} color={BLU}>8 numbers</Label>
      {ch.map((s, i) => <Fac key={i} x={CX + i * CS} y={600} start={s} t="2" />)}
      <Label x={960} y={720} start={wf(scene, 4, 'eight')} size={64} color={BLU}>8 twos</Label>
    </>
  );
};

// ---------- solution 1: fives ----------
const BY = 545, AY = 685;
const Fives: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const t5 = wf(scene, 0, 'are five', 1), t10 = wf(scene, 0, 'ten'), t15 = wf(scene, 0, 'fifteen'), t25 = wf(scene, 0, 'twenty five'), t30 = wf(scene, 0, 'thirty');
  const a = (at: number): TS => ({ lit: [['a', at]] });
  const st = g4(30, -99, { 5: a(t5), 10: a(t10), 15: a(t15), 25: a(t25), 30: a(t30), 20: { grey: -99, shake: wf(scene, 1, 'twenty') } });
  const e25 = [wf(scene, 2, 'twenty five'), wf(scene, 2, 'five', 0, 0, 1), wf(scene, 2, 'times'), wf(scene, 2, 'five', 0, 0, 2)];
  const am = [...rg(0, 4).map((i) => wf(scene, 3, 'five numbers', 0, i * 6)), wf(scene, 3, 'double')];
  const bl = rg(0, 7).map((i) => wf(scene, 3, 'enough', 0, 10 + i * 4));
  const br = rg(0, 5).map((i) => wf(scene, 4, 'ten', 0, i * 5));
  const six = wf(scene, 5, 'six');
  const one = wf(scene, 3, 'one'); // the two 5s stay until "one of them counts double"
  return (
    <>
      <Tiles n={30} {...BIG} y0={TY} st={st} />
      <Label x={960} y={470} start={wf(scene, 0, 'multiples')} end={L1} size={52} color={AMB}>multiples of 5</Label>
      <EqSplit x={1500} y={480} center end={e25[1]} size={64} parts={[[T`20 = 4 \times 5`, wf(scene, 1, 'multiple')]]} />
      <EqSplit x={960} y={470} center end={one} size={72} parts={[[T`25 =`, e25[0]], [aTex(5), e25[1]], [T`\times`, e25[2]], [aTex(5), e25[3]]]} />
      <Fac x={870} y={600} start={wf(scene, 2, 'two')} end={one} t="5" />
      <Fac x={990} y={600} start={wf(scene, 2, 'fives')} end={one} t="5" />
      <Chip x={865} y={466} center start={one} end={wf(scene, 3, 'enough')} color={VIO} size={52}>×2</Chip>
      <FacRow y={AY} t="5" starts={am} />
      <FacRow y={BY} t="2" starts={bl} dimFrom={[[6, wf(scene, 5, 'zeros')], [7, wf(scene, 5, 'zeros')]]} />
      <Bars y1={BY} y2={AY} starts={br} />
      <ZeroBox x={1380} y={590} start={wf(scene, 4, 'get')} fill={six} val="6" />
      <Chip x={1400} y={720} start={wf(scene, 5, 'choice')} color={OK} size={52}>Choice C ✓</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const fv = [5, 10, 15, 20, 25, 30];
  const l5 = wf(scene, 1, 'five', 0, 0, 0);
  const g = wf(scene, 2, 'multiples');
  const st = g4(30, g);
  Object.keys(st).forEach((k, i) => { st[+k] = { grey: g + i * 6 }; });
  fv.forEach((k, i) => { st[k] = { ...st[k], lit: [['a', l5 + i * 5]] }; });
  st[20] = { ...st[20], pulse: wf(scene, 2, 'twenty') };
  const eight = wf(scene, 4, 'eight');
  const bl = rg(0, 7).map((i) => eight + i * 3);
  const am = rg(0, 5).map((i) => wf(scene, 4, 'six', 0, i * 3));
  const br = rg(0, 5).map((i) => wf(scene, 5, 'pairs', 0, i * 6));
  const end6 = L[6] + 45;
  return (
    <>
      <Tiles n={30} {...BIG} y0={TY} st={st} />
      <Chip x={865} y={466} center start={wf(scene, 1, 'extra')} end={L[2]} color={VIO} size={52}>+1</Chip>
      <EqSplit x={960} y={560} center end={L[3]} size={80} parts={[[T`6`, wf(scene, 1, 'six')], [T`{}+ 1`, wf(scene, 1, 'extra')], [T`{}= 7`, wf(scene, 1, 'seven')]]} />
      <EqSplit x={960} y={680} center end={L[3] + 40} size={64} parts={[[T`20 =`, wf(scene, 2, 'twenty')], [T`4 \times{}`, wf(scene, 2, 'has')], [aTex(5), wf(scene, 2, 'five')]]} />
      <Chip x={1240} y={674} start={wf(scene, 2, 'just')} end={L[3] + 40} color={RED} size={52}>−1 five</Chip>
      <EqSplit x={960} y={560} center end={L[4] + 72} size={80} parts={[[T`7 - 1 =`, wf(scene, 3, 'seven')], [T`6`, wf(scene, 3, 'six')]]} />
      <Win from={eight - 4} to={end6}>
        <FacRow y={BY} t="2" starts={bl} />
        <FacRow y={AY} t="5" starts={am} />
        <Bars y1={BY} y2={AY} starts={br} />
      </Win>
      <Win from={wf(scene, 5, 'zeros') - 4} to={end6}>
        <div style={{ position: 'absolute', left: 1650 - 75, top: 615 - 75, width: 150, height: 150, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900 }}>6</div>
      </Win>
      <Chip x={960} y={620} center start={wf(scene, 6, 'only')} color={VIO} soft size={52}>When only a few skipped numbers matter</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const hdr = (l: string, v: string, a: number, b: number, e: number, s: number) => (
    <>
      <Chip x={150} y={156} start={a} end={e} color={RED} size={56}>{l}</Chip>
      <Chip x={290} y={152} start={b} end={e} color={INK} soft size={56}>{v}</Chip>
      <Strike x={296} y={203} w={84} start={s} end={e} />
    </>
  );
  const box = (x: number, y: number, t: string, s: number, e: number, lit: boolean) => (
    <Win key={t} from={s} to={e}>
      <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 92, boxSizing: 'border-box', borderRadius: 16, background: lit ? LITC.a[0] : '#fff', border: `5px solid ${lit ? AMB : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>{t}</div>
    </Win>
  );
  const a0 = wf(scene, 0, 'five of');
  const ax = ['5', '10', '15', '25', '30'];
  const bl0 = rg(0, 7).map((i) => wf(scene, 0, 'and', 0, i * 2));
  const bl3 = rg(0, 7).map((i) => wf(scene, 3, 'twos', 0, i * 5));
  const bl4 = rg(0, 7).map((i) => wf(scene, 4, 'six', 0, i * 4));
  const am4 = rg(0, 5).map((i) => wf(scene, 4, 'six', 0, 6 + i * 4));
  const br4 = rg(0, 5).map((i) => wf(scene, 4, 'find', 0, i * 5));
  const am2 = rg(0, 5).map((i) => wf(scene, 2, 'get', 0, i * 4));
  const e0 = INF;
  // a card stays until the next choice's letter is said
  const eA = wf(scene, 1, 'b'), eB = wf(scene, 2, 'd'), eD = wf(scene, 3, 'e');
  return (
    <>
      <Card x={100} y={130} w={1720} h={690} start={0} />
      {hdr('A', '4', wf(scene, 0, 'choice'), wf(scene, 0, 'four'), eA, wf(scene, 0, 'too'))}
      {hdr('B', '5', eA, wf(scene, 1, 'five'), eB, wf(scene, 1, 'forgets'))}
      {hdr('D', '7', eB, wf(scene, 2, 'seven'), eD, wf(scene, 2, 'what'))}
      {hdr('E', '8', eD, wf(scene, 3, 'eight'), e0, wf(scene, 3, 'counts'))}
      {/* A 4 */}
      {ax.map((t, i) => box(230 + i * 190, 290, t, a0 + i * 12, eA, true))}
      <Label x={1190} y={312} center={false} start={wf(scene, 0, 'bring')} end={eA} size={52}>5 numbers bring a 5</Label>
      <FacRow y={470} t="2" starts={bl0} end={eA} />
      {/* B 5 */}
      <EqSplit x={960} y={330} center end={eB} size={76} parts={[[aTex(5), wf(scene, 1, 'forgets')], [T`\times`, wf(scene, 1, 'second')], [aTex(5), wf(scene, 1, 'five', 0, 0, 1)], [T`= 25`, wf(scene, 1, 'twenty five')]]} />
      <Fac x={854} y={500} start={wf(scene, 1, 'forgets')} end={eB} t="5" />
      <Fac x={974} y={500} start={wf(scene, 1, 'second')} end={eB} t="5" />
      <Strike x={962} y={552} w={120} start={wf(scene, 1, 'inside')} end={eB} />
      {/* D 7 */}
      <EqSplit x={960} y={250} center end={eD} size={72} parts={[[T`6 + 1 = 7`, wf(scene, 2, 'seven')]]} />
      <FacRow y={420} t="5" starts={am2} end={eD} />
      <Fac x={CX + 6 * CS} y={420} start={wf(scene, 2, 'twenty')} end={eD} t="5" ring />
      <Win from={wf(scene, 2, 'twenty')} to={eD}>
        <div style={{ position: 'absolute', left: 1150, top: 424, width: 150, height: 92, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `5px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>20</div>
      </Win>
      <Label x={1225} y={540} start={wf(scene, 2, 'twenty')} end={eD} size={52} color={RED}>20 put back</Label>
      {/* E 8 */}
      <FacRow y={330} t="2" starts={bl3} end={L4} />
      <Fac x={640} y={520} start={wf(scene, 3, 'without')} end={L4} t="2" />
      <Fac x={780} y={520} start={wf(scene, 3, 'five')} end={L4} t="5" dim />
      <Label x={930} y={532} center={false} start={wf(scene, 3, 'without')} end={L4} size={56} color={RED}>no pair, no zero</Label>
      {/* the other eight: six pairs, two left */}
      <FacRow y={300} t="2" starts={bl4} end={e0} />
      <FacRow y={440} t="5" starts={am4} end={e0} />
      <Bars y1={300} y2={440} starts={br4} end={e0} />
      <Win from={wf(scene, 4, 'other')} to={e0}>
        {[6, 7].map((i) => <div key={i} style={{ position: 'absolute', left: CX + i * CS - 6, top: 294, width: 108, height: 108, borderRadius: '50%', boxSizing: 'border-box', border: `6px dashed ${RED}` }} />)}
      </Win>
      <Label x={1128} y={450} start={wf(scene, 4, 'left over')} end={e0} size={52} color={RED}>left over</Label>
      <Label x={960} y={620} start={wf(scene, 4, 'add')} end={e0} size={60} color={RED}>they add no zeros</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = wf(scene, 0, 'except');
  const st: Record<number, TS> = {};
  for (let k = 4, i = 0; k <= 44; k += 4, i++) st[k] = { grey: g + 8 + i * 4 };
  return (
    <>
      <Chip x={60} y={128} start={0} color={GRN} size={56}>Your turn!</Chip>
      <QCard x={60} y={240} w={1800} sz={50} name="Omar" pron="his" to={45} start={wf(scene, 0, 'omar')} />
      <Tiles n={45} {...WIDE_Q} y0={450} start={wf(scene, 0, 'numbers')} st={st} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={1600} y={150} center start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={140} w={1240} sz={48} name="Omar" pron="his" to={45} />
    <Tiles n={45} {...SMALL} y0={400} sy={86} th={74} st={g4(45)} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const mid = rg(0, 6).map((i) => wf(scene, 0, 'and', 0, 5 + i * 4));
  const bT = [wf(scene, 0, 'two'), wf(scene, 0, 'six'), wf(scene, 0, 'ten'), ...mid, wf(scene, 0, 'forty two')];
  const aT = [wf(scene, 1, 'five'), wf(scene, 1, 'ten'), wf(scene, 1, 'fifteen'), wf(scene, 1, 'twenty five'), wf(scene, 1, 'thirty'), wf(scene, 1, 'thirty five'), wf(scene, 1, 'forty five')];
  const st = g4(45, -99);
  [2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42].forEach((k, i) => { st[k] = { ...st[k], lit: [['b', bT[i], L1]] }; });
  [5, 10, 15, 25, 30, 35, 45].forEach((k, i) => { st[k] = { ...st[k], lit: [...(st[k]?.lit ?? []), ['a', aT[i]]] }; });
  st[20] = { grey: -99, pulse: wf(scene, 1, 'twenty', 0, 0, 1) };
  st[40] = { grey: -99, pulse: wf(scene, 1, 'forty', 0, 0, 1) };
  return (
    <>
      <Tiles n={45} {...WIDE} y0={TY} st={st} />
      <Label x={960} y={500} start={wf(scene, 0, 'eleven')} end={L1} size={72} color={BLU}>11 twos</Label>
      <EqSplit x={960} y={490} center end={L3} size={72} parts={[[W('7 numbers'), wf(scene, 2, 'seven')], [W('+ 1 extra'), wf(scene, 2, 'one', 0, 0, 0)]]} />
      <Chip x={960} y={600} center start={wf(scene, 2, 'eleven')} end={L3} color={BLU} soft size={52}>11 twos are enough</Chip>
      <ZeroBox x={640} y={700} start={wf(scene, 2, 'get')} fill={L3} val="8" />
      <Confetti x={960} y={760} start={L3} seed={8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Win from={wf(scene, 0, 'each')} to={L1}>
        <div style={{ position: 'absolute', left: 560, top: 300, width: 828, height: 150, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${OK}` }} />
      </Win>
      <Fac x={620} y={327} start={wf(scene, 0, 'two')} end={L1} t="2" />
      <Label x={793} y={335} start={wf(scene, 0, 'two')} end={L1} size={64}>+</Label>
      <Fac x={870} y={327} start={wf(scene, 0, 'five')} end={L1} t="5" />
      <Label x={1010} y={336} center={false} start={wf(scene, 0, 'five', 0, 12)} end={L1} size={60} color={OK}>→ one zero</Label>
      <Label x={960} y={540} start={wf(scene, 0, 'smaller')} end={L1} size={64} color={VIO}>count both, take the smaller</Label>
      <Win from={L1} to={L2}>
        <div style={{ position: 'absolute', left: 323, top: 250, width: 150, height: 92, boxSizing: 'border-box', borderRadius: 16, background: LITC.a[0], border: `5px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>25</div>
      </Win>
      <Fac x={290} y={380} start={wf(scene, 1, 'two')} end={L2} t="5" />
      <Fac x={410} y={380} start={wf(scene, 1, 'fives')} end={L2} t="5" />
      <Win from={wf(scene, 1, 'for fives')} to={L2}>
        <div style={{ position: 'absolute', left: 1100, top: 250, width: 150, height: 92, boxSizing: 'border-box', borderRadius: 16, background: '#eceef3', border: '5px solid #d3d7e2', color: '#aab1c2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>
          20
          <div style={{ position: 'absolute', left: 5, top: 38, width: 130, height: 6, borderRadius: 3, background: '#b4bbcb', transform: 'rotate(-32deg)' }} />
        </div>
      </Win>
      <Label x={1175} y={380} start={wf(scene, 1, 'for fives')} end={L2} size={56} color={RED}>skipped</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Hunt for tens!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-twos': Twos,
  'sol1-fives': Fives,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): tiles 1-12 with 4, 8, 12 slashed, the product ending in "…???". No pair, no zeros counted, no answer.
const ThumbTile: React.FC<{ k: number }> = ({ k }) => {
  const g = k % 4 === 0;
  return (
    <div style={{ position: 'relative', width: 92, height: 92, boxSizing: 'border-box', borderRadius: 16, background: g ? '#eceef3' : '#fff', border: `5px solid ${g ? '#d3d7e2' : '#cfd4e2'}`, color: g ? '#aab1c2' : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900 }}>
      {k}
      {g && <div style={{ position: 'absolute', left: -14, top: 38, width: 110, height: 7, borderRadius: 4, background: RED, transform: 'rotate(-45deg)' }} />}
    </div>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Nora', 'Skips', <span key="u" style={{ color: RED }}>Fours</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 40, alignItems: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 92px)', gap: 18 }}>
        {rg(1, 12).map((k) => <ThumbTile key={k} k={k} />)}
      </div>
      <div style={{ fontSize: 110, fontWeight: 900, color: VIO }}>= …???</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
