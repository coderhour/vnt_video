import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-threes-and-fives-one-way';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#64748b';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of `w` in line i (words.json = whisper word times, snapped to the WAV's pauses). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let n = 0;
  for (const [t, fr] of ws) {
    if (t === w && n++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${w}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginLeft: typeof t === 'string' && t.startsWith('{}') ? -14 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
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

// ---------- number tiles ----------
const SC: Record<number, string> = { 2: AMB, 3: TEAL, 5: VIO };
const SW = 110;
/** One number tile (3 teal, 5 purple, 2 amber), top-left at (x, y); `sc` scales it (keep sc >= 0.75 so the digit stays >= 48 px). */
const Tile: React.FC<{ x: number; y: number; v: number; sc?: number; start?: number; end?: number; spin?: number }> = ({ x, y, v, sc = 1, start = 0, end = INF, spin }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.08, pop(f, start));
  const rot = spin === undefined ? 0 : 360 * ease(f, spin, 26);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: SW, height: SW, transformOrigin: '0 0', transform: `scale(${sc * p})` }}>
      <div style={{ width: SW, height: SW, boxSizing: 'border-box', background: SC[v], borderRadius: 22, boxShadow: '0 5px 14px rgba(30,40,80,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 72, fontWeight: 900, lineHeight: 1, transform: `rotateY(${rot}deg)` }}>
        {v}
      </div>
    </div>
  );
};
/** A row of tiles (values `vs`), popping one every `gap` frames from `start`. */
const Tiles: React.FC<{ x: number; y: number; vs: number[]; start: number; end?: number; gap?: number; sc?: number; spin?: number }> = ({ x, y, vs, start, end = INF, gap = 4, sc = 0.75, spin }) => (
  <>
    {vs.map((v, i) => (
      <Tile key={i} x={x + i * (SW * sc + 8)} y={y} v={v} sc={sc} start={start + i * gap} end={end} spin={spin} />
    ))}
  </>
);

/** A row of small number boxes; `marks` turn single values red / ringed (and struck out) between frames. */
const TW = 67;
type NMark = { v: number; from: number; to?: number; color: string; strike?: boolean };
const NumRow: React.FC<{ x: number; y: number; vals: number[]; starts: number[]; marks?: NMark[]; opacity?: number }> = ({ x, y, vals, starts, marks = [], opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity }}>
      {vals.map((v, i) => {
        const s = starts[i];
        if (f < s) return null;
        const m = marks.find((q) => q.v === v && f >= q.from && f < (q.to ?? INF));
        const col = m ? m.color : '#cfd4e2';
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * TW, top: y, width: TW - 2, height: 62, boxSizing: 'border-box', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, background: m ? `${col}26` : '#fff', border: `3px solid ${col}`, color: m ? col : C.ink, opacity: ease(f, s, 6), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>
            {v}
            {m?.strike && <div style={{ position: 'absolute', left: -4, right: -4, top: 28, height: 6, background: RED, borderRadius: 3, transform: `scaleX(${ease(f, m.from, 8)})` }} />}
          </div>
        );
      })}
    </div>
  );
};

type Dot = { n: number; b: number; at: number };
type Kind = 'green' | 'red' | 'dim' | 'box' | 'dash' | 'gray' | 'dgreen';
type Fx = { n: number; at: number; to?: number; kind: Kind };
const DOTCOL = [TEAL, VIO, AMB, MET];
const dotCol = (b: number) => DOTCOL[Math.min(b, 3)];
const cellsOf = (b: number, N = 30) => {
  const a: number[] = [];
  for (let n = 5 * b; n <= N; n += 3) if (n >= 1) a.push(n);
  return a;
};
/** Dots of layer b: the first ones on the given spoken frames, the rest stepping from `rest` every `step` frames. */
const sched = (b: number, spoken: number[], rest: number, step: number, N = 30): Dot[] =>
  cellsOf(b, N).map((n, i) => ({ n, b, at: i < spoken.length ? spoken[i] : rest + (i - spoken.length) * step }));
const fixed = (bs: number[], N = 30): Dot[] => bs.flatMap((b) => cellsOf(b, N).map((n) => ({ n, b, at: -999 })));
const ways = (n: number, a = 3, c = 5) => {
  let k = 0;
  for (let j = 0; j * c <= n; j++) if ((n - j * c) % a === 0) k++;
  return k;
};
const cellRC = (n: number, cols = 10) => [Math.floor((n - 1) / cols), (n - 1) % cols];

const Chart: React.FC<{ x: number; y: number; cw: number; ch: number; rows?: number; N?: number; start?: number; end?: number; dots?: Dot[]; fx?: Fx[]; dsz?: number }> = ({
  x, y, cw, ch, rows = 3, N = 30, start = 0, end = INF, dots = [], fx = [], dsz = 18,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cols = 10;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: N }, (_, k) => {
        const n = k + 1;
        const [row, col] = cellRC(n, cols);
        const my = dots.filter((d) => d.n === n && f >= d.at).sort((a, b) => a.at - b.at);
        let bg = my.length === 0 ? '#fff' : '#eef0f3';
        let border = `3px solid #dfe3ec`;
        let op = ease(f, start + row * 5 + col * 0.6, 8);
        let sc = 1;
        for (const e of fx.filter((q) => q.n === n && f >= q.at && f < (q.to ?? INF)).sort((a, b) => a.at - b.at)) {
          const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - e.at) / 16)));
          if (e.kind === 'box') border = `5px solid ${AMB}`;
          if (e.kind === 'green') { border = `5px solid ${OK}`; bg = 'rgba(33,196,93,0.28)'; sc = 1 + 0.12 * pl; }
          if (e.kind === 'red') { border = `5px solid ${RED}`; bg = 'rgba(239,67,67,0.16)'; sc = 1 + 0.12 * pl; }
          if (e.kind === 'dash') { border = `4px dashed ${MET}`; bg = 'rgba(255,255,255,0.4)'; }
          if (e.kind === 'dgreen') { border = `5px dashed ${OK}`; bg = 'rgba(33,196,93,0.10)'; }
          if (e.kind === 'gray') { bg = '#d9dde6'; border = `3px solid #c3c9d6`; sc = 1 + 0.08 * pl; }
          if (e.kind === 'dim') op *= 0.25;
        }
        return (
          <div key={n} style={{ position: 'absolute', left: x + col * cw + 3, top: y + row * ch + 3, width: cw - 6, height: ch - 6, boxSizing: 'border-box', background: bg, border, borderRadius: 12, opacity: op, transform: `scale(${sc})` }}>
            <span style={{ position: 'absolute', left: 6, top: 0, fontSize: 48, fontWeight: 800, lineHeight: 1.15, color: C.ink }}>{n}</span>
            {my.map((d, i) => (
              <span key={i} style={{ position: 'absolute', left: 8 + i * (dsz + 4), bottom: 7, width: dsz, height: dsz, borderRadius: '50%', background: dotCol(d.b), transform: `scale(${Math.min(1.2, pop(f, d.at))})` }} />
            ))}
          </div>
        );
      })}
    </div>
  );
};
const chartCenter = (n: number, x: number, y: number, cw: number, ch: number) => {
  const [row, col] = cellRC(n);
  return [x + col * cw + cw / 2, y + row * ch + ch / 2];
};

const Legend: React.FC<{ rows: [string, number, number][]; x?: number; y?: number; end?: number }> = ({ rows, x = 1540, y = 215, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {rows.map(([label, b, s], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y + i * 70, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `translateX(${(1 - ease(f, s, 10)) * 20}px)` }}>
          <span style={{ width: 30, height: 30, borderRadius: '50%', background: dotCol(b), display: 'inline-block' }} />
          {label}
        </div>
      ))}
    </div>
  );
};


// ---------- the table (x = threes across, y = fives down) ----------
const TBX = 420, TBY = 300, TCW = 180, TCH = 120;
const ROWTINT = ['rgba(12,194,129,0.10)', 'rgba(123,97,255,0.10)', 'rgba(245,159,10,0.12)'];
const Table: React.FC<{
  rows: number[][]; heads: number[]; rowHeads: number[]; cellAt: number[][]; sums: number[]; sumAt: number[]; start: number; paleZero?: number;
}> = ({ rows, heads, rowHeads, cellAt, sums, sumAt, start, paleZero = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {heads.map((h, c) => (
        <Label key={c} x={TBX + c * TCW + TCW / 2} y={TBY - 70} center start={h} size={48} color={C.muted}>x = {c}</Label>
      ))}
      {rowHeads.map((h, r) => (
        <Label key={r} x={TBX - 20} y={TBY + r * TCH + 30} start={h} size={48} color={C.muted} w={0}>
          <span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>y = {r}</span>
        </Label>
      ))}
      {rows.map((row, r) =>
        row.map((v, c) => {
          const pale = r === 0 && c === 0 && f >= paleZero;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: TBX + c * TCW + 3, top: TBY + r * TCH + 3, width: TCW - 6, height: TCH - 6, boxSizing: 'border-box', borderRadius: 14, border: '3px solid #dfe3ec', background: ROWTINT[r], display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 10) * (pale ? 0.35 : 1) }}>
              <span style={{ fontSize: 64, fontWeight: 900, color: C.ink, opacity: ease(f, cellAt[r][c], 6), transform: `scale(${Math.min(1.12, pop(f, cellAt[r][c]))})` }}>{v}</span>
            </div>
          );
        }),
      )}
      {sums.map((sv, r) => (
        <Label key={r} x={TBX + 5 * TCW + 50} y={TBY + r * TCH + 24} start={sumAt[r]} size={64} weight={900} color={OK}>sum {sv}</Label>
      ))}
    </>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; dim?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8), opacity: ease(f, 0, 8) * dim }}>
      What is the {mk(m3, 'sum')} of all positive integers n for which {mk(m1, <Tex tex={T`3x + 5y = n`} size={sz + 8} />)} has {mk(m2, 'exactly one solution in nonnegative integers')}?
    </div>
  );
};
const CHOICES = ['150', '155', '160', '165', '177'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; vertical?: boolean; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, vertical = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: vertical ? 12 : 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', alignSelf: 'flex-start', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene: s }) => (
  <>
    <Tile x={575} y={200} v={3} sc={1.4} start={wd(s, 0, 'threes')} />
    <Eq x={765} y={192} start={wd(s, 0, 'fives')} tex={T`+`} size={110} />
    <Tile x={905} y={200} v={5} sc={1.4} start={wd(s, 0, 'fives')} />
    <Eq x={1115} y={190} start={wd(s, 0, 'eight')} tex={T`= 8`} size={120} />
    <Chip x={960} y={520} center start={wd(s, 0, 'only')} color={TEAL} soft size={60}>only one way with 3s and 5s</Chip>
    <Chip x={960} y={680} center start={wd(s, 0, 'other')} color={VIO} size={64}>other totals: ?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene: s }) => {
  const pulses = ['hundred', 'hundred', 'hundred', 'hundred', 'hundred'].map((w, i) => wd(s, 4, w, i));
  return (
    <>
      <QCard x={60} y={140} w={1800} sz={52} m1={wd(s, 1, 'three')} m2={wd(s, 2, 'exactly')} m3={wd(s, 3, 'sum')} />
      <ChoiceRow x={60} y={400} size={56} pulses={pulses} />
      <Eq x={960} y={560} center start={wd(s, 1, 'three')} tex={T`\textcolor{#0cc281}{3x} + \textcolor{#7b61ff}{5y} = n`} size={110} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <QCard w={1800} sz={48} y={130} dim={0.85} />
    <ChoiceRow x={60} y={340} size={48} />
    <Eq x={60} y={450} start={wd(s, 0, 'zero')} tex={T`0,\; 1,\; 2,\; \ldots`} size={64} />
    <Tile x={60} y={560} v={3} sc={0.75} start={wd(s, 0, 'x')} />
    <Label x={170} y={578} start={wd(s, 0, 'x')} size={48}>x = how many 3s</Label>
    <Tile x={60} y={680} v={5} sc={0.75} start={wd(s, 0, 'y')} />
    <Label x={170} y={698} start={wd(s, 0, 'y')} size={48}>y = how many 5s</Label>
    <Eq x={1000} y={450} start={wd(s, 1, 'pair')} tex={T`(x,\, y)`} size={72} />
    <Chip x={1000} y={560} start={wd(s, 1, 'zero')} color={OK} soft size={48}>0 is allowed</Chip>
    <Eq x={1000} y={650} start={wd(s, 2, 'pair')} tex={T`8 \to (1,\, 1)`} size={64} />
    <Chip x={1380} y={650} start={wd(s, 2, 'pair')} color={OK} size={48}>one pair: counts</Chip>
    <Label x={1000} y={760} start={wd(s, 2, "can't")} size={48} color={RED}>no pair: doesn't count</Label>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={480} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: dot the chart ----------
const CX = 300, CY = 200, CW = 120, CH = 140;
const LAST = 30;
// the chart's dot layers must reproduce the true number of pairs of every cell
for (let n = 1; n <= LAST; n++) {
  let k = 0;
  for (let b = 0; b <= 6; b++) if (cellsOf(b, LAST).includes(n)) k++;
  if (k !== ways(n)) throw new Error(`chart layers disagree with pairs at ${n}`);
}
const SINGLES = [3, 5, 6, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 22];

/** Left-margin tag of the current layer: "5 x b" and "3 x any". */
const LayerTag: React.FC<{ b: string; y: number; start: number; end?: number }> = ({ b, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tile x={40} y={y} v={5} sc={0.75} start={start} />
      <div style={{ position: 'absolute', left: 140, top: y + 8, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>× {b}</div>
      <Tile x={40} y={y + 112} v={3} sc={0.75} start={start + 4} />
      <div style={{ position: 'absolute', left: 140, top: y + 120, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>× any</div>
    </div>
  );
};

const Sol1First: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const d0 = sched(0, [wd(s, 1, 'three'), wd(s, 1, 'six'), wd(s, 1, 'nine')], wd(s, 1, 'so'), 4, LAST);
  const d1 = sched(1, [wd(s, 2, 'five', 1), wd(s, 2, 'eight'), wd(s, 2, 'eleven')], wd(s, 2, 'so'), 2, LAST);
  const d2 = sched(2, [wd(s, 3, 'ten'), wd(s, 3, 'thirteen'), wd(s, 3, 'sixteen')], wd(s, 3, 'so'), 2, LAST);
  const sw = wd(s, 4, 'no');
  const fx: Fx[] = [
    { n: 1, at: wd(s, 4, 'one'), kind: 'dash' }, { n: 2, at: wd(s, 4, 'two', 1), kind: 'dash' },
    { n: 4, at: wd(s, 4, 'four'), kind: 'dash' }, { n: 7, at: wd(s, 4, 'seven'), kind: 'dash' },
  ];
  const sp = ease(f, sw, 50);
  return (
    <>
      <Chart x={CX} y={CY} cw={CW} ch={CH} N={LAST} dsz={24} start={wd(s, 0, 'chart')} dots={[...d0, ...d1, ...d2]} fx={fx} />
      <Legend rows={[['0 fives', 0, wd(s, 1, 'zero')], ['1 five', 1, wd(s, 2, 'one')], ['2 fives', 2, wd(s, 3, 'two')]]} />
      <LayerTag b="0" y={215} start={wd(s, 1, 'zero')} end={L(2)} />
      <LayerTag b="1" y={215} start={L(2)} end={L(3)} />
      <LayerTag b="2" y={215} start={L(3)} end={L(4)} />
      <Chip x={CX} y={700} start={wd(s, 0, 'dot')} end={sw} color={TEAL} soft size={48}>1 dot = 1 pair</Chip>
      {f >= sw && f < sw + 70 && (
        <div style={{ position: 'absolute', left: CX, top: CY, width: 10 * CW, height: 3 * CH, overflow: 'hidden', borderRadius: 12, pointerEvents: 'none', opacity: 1 - ease(f, sw + 56, 14) }}>
          <div style={{ position: 'absolute', top: 0, height: '100%', width: 200, left: -200 + sp * (10 * CW + 200), background: 'linear-gradient(90deg, rgba(123,97,255,0), rgba(123,97,255,0.4), rgba(123,97,255,0))' }} />
        </div>
      )}
      <Chip x={CX} y={700} start={sw} end={wd(s, 4, 'only')} color={MET} soft size={48}>no cell has 2 dots</Chip>
      <Chip x={CX} y={700} start={wd(s, 4, 'only')} color={MET} soft size={48}>empty: can't be made</Chip>
    </>
  );
};

const Sol1Second: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const d3 = sched(3, [wd(s, 0, 'fifteen'), wd(s, 0, 'eighteen'), wd(s, 0, 'twenty-one')], wd(s, 0, 'so'), 3, LAST);
  const d4 = sched(4, [wd(s, 1, 'twenty')], wd(s, 1, 'twenty', 0, 3), 2, LAST);
  const d5 = sched(5, [wd(s, 1, 'twenty-five')], wd(s, 1, 'twenty-five', 0, 3), 3, LAST);
  const d6 = sched(6, [wd(s, 2, 'thirty')], 0, 3, LAST);
  const dots = [...fixed([0, 1, 2], LAST), ...d3, ...d4, ...d5, ...d6];
  const fx: Fx[] = [1, 2, 4, 7].map((n) => ({ n, at: -999, kind: 'dash' as Kind }));
  [28, 29, 30].forEach((n) => fx.push({ n, at: wd(s, 3, ['twenty-eight', 'twenty-nine', 'thirty'][n - 28]), kind: 'box' }));
  // strip under the chart: the box of 28-30 steps +3, again, and again
  const SY = 650, CWD = 110;
  const cell = (n: number, x: number, start: number, dashed: boolean) => (
    <Win key={n} from={start}>
      <div style={{ position: 'absolute', left: x, top: SY, width: CWD - 6, height: 80, boxSizing: 'border-box', borderRadius: 12, border: dashed ? `4px dashed ${MET}` : `5px solid ${AMB}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800 }}>{n}</div>
    </Win>
  );
  const g2 = wd(s, 4, 'next'), g3 = wd(s, 4, 'repeat');
  return (
    <>
      <Chart x={CX} y={CY} cw={CW} ch={CH} N={LAST} dsz={24} start={-100} dots={dots} fx={fx} />
      <Legend end={L(4)} rows={[['0 fives', 0, -99], ['1 five', 1, -99], ['2 fives', 2, -99], ['3 fives', 3, wd(s, 0, 'three')], ['4 fives', 3, wd(s, 1, 'four')], ['5 fives', 3, wd(s, 1, 'five')], ['6 fives', 3, wd(s, 2, 'six')]]} />
      <LayerTag b="3" y={215} start={wd(s, 0, 'three')} end={L(1)} />
      <LayerTag b="4" y={215} start={wd(s, 1, 'four')} end={L(2)} />
      <LayerTag b="5" y={485} start={wd(s, 1, 'five')} end={L(2)} />
      <LayerTag b="6" y={215} start={wd(s, 2, 'six')} end={L(3)} />
      <Chip x={CX} y={700} start={wd(s, 0, 'second')} end={L(1)} color={MET} soft size={48}>a second dot</Chip>
      <Chip x={CX} y={700} start={wd(s, 2, 'already')} end={L(3)} color={MET} soft size={48}>already 2 dots</Chip>
      {/* L4: one more three for each pair keeps every pair, so no new single */}
      {[28, 29, 30].map((n, i) => cell(n, 300 + i * CWD, wd(s, 4, 'add'), false))}
      <Label x={660} y={660} start={wd(s, 4, 'add')} size={56} weight={900} color={VIO}>+3 →</Label>
      {[31, 32, 33].map((n, i) => cell(n, 840 + i * CWD, g2 - 4, true))}
      <Label x={1190} y={660} start={g3} size={56} weight={900} color={VIO}>+3 →</Label>
      {[34, 35, 36].map((n, i) => cell(n, 1370 + i * CWD, g3 + 4, true))}
      <Label x={1710} y={660} start={wd(s, 4, 'forever')} size={64} weight={900}>…</Label>
      <Chip x={840} y={750} start={g2} color={MET} soft size={48}>2 or more dots</Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Sol1Sum: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const dots = fixed([0, 1, 2, 3, 4, 5, 6], LAST);
  const fx: Fx[] = [1, 2, 4, 7].map((n) => ({ n, at: -999, kind: 'dash' as Kind }));
  const first = [wd(s, 0, 'three'), wd(s, 0, 'five'), wd(s, 0, 'six'), wd(s, 0, 'eight'), wd(s, 0, 'nine')];
  [3, 5, 6, 8, 9].forEach((n, i) => fx.push({ n, at: first[i], kind: 'green' }));
  const tn = wd(s, 0, 'ten');
  [10, 11, 12, 13, 14].forEach((n, i) => fx.push({ n, at: i === 4 ? wd(s, 0, 'fourteen') : tn + i * 5, kind: 'green' }));
  [16, 17, 19, 22].forEach((n, i) => fx.push({ n, at: wd(s, 1, ['sixteen', 'seventeen', 'nineteen', 'twenty-two'][i]), kind: 'green' }));
  for (let n = 1; n <= LAST; n++) if (!SINGLES.includes(n) && ![1, 2, 4, 7].includes(n)) fx.push({ n, at: wd(s, 1, 'no'), kind: 'dim' });
  const end = lineEnd(s, 6);
  const mid = wd(s, 3, 'twelve');
  return (
    <>
      <Chart x={CX} y={CY} cw={CW} ch={CH} N={LAST} dsz={24} start={-100} dots={dots} fx={fx} />
      <EqSplit x={CX} y={630} size={56} end={L(5)} parts={[[T`3`, wd(s, 2, 'three')], [T`{}+ 5`, wd(s, 2, 'five')], [T`{}+ 6`, wd(s, 2, 'six')], [T`{}+ 8`, wd(s, 2, 'eight')], [T`{}+ 9`, wd(s, 2, 'nine')], [T`= 31`, wd(s, 2, 'thirty-one')]]} />
      <EqSplit x={CX} y={695} size={56} end={L(5)} parts={[[<MidSum key="m" on={mid} />, wd(s, 3, 'ten')], [T`= 5 \times 12`, wd(s, 3, 'five', 1)], [T`= 60`, wd(s, 3, 'sixty')]]} />
      <EqSplit x={CX} y={760} size={56} end={L(5)} parts={[[T`16`, wd(s, 4, 'sixteen')], [T`{}+ 17`, wd(s, 4, 'seventeen')], [T`{}+ 19`, wd(s, 4, 'nineteen')], [T`{}+ 22`, wd(s, 4, 'twenty-two')], [T`= 74`, wd(s, 4, 'seventy-four')]]} />
      <EqSplit x={CX} y={700} size={72} parts={[[T`31`, wd(s, 5, 'thirty-one')], [T`{}+ 60`, wd(s, 5, 'sixty')], [T`{}+ 74`, wd(s, 5, 'seventy-four')], [<Result key="r" at={L(6)} />, wd(s, 5, 'makes')]]} />
      <ChoiceRow x={1560} y={225} size={48} start={L(5)} vertical greenAt={L(6)} />
      <Confetti x={1700} y={420} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};
const MidSum: React.FC<{ on: number }> = ({ on }) => {
  const f = useCurrentFrame();
  return <Tex tex={f >= on ? T`10 + 11 + \textcolor{#7b61ff}{\mathbf{12}} + 13 + 14` : T`10 + 11 + 12 + 13 + 14`} size={56} />;
};
const Result: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  return f >= a ? <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.12, pop(f, a))})` }}><Tex tex={T`= 165`} size={84} color={OK} /></span> : <Tex tex={T`= \; ?`} size={72} />;
};

// ---------- solution 2: the swap, then the table ----------
const XL = 400;
const Sol2Swap: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const sw = wd(s, 1, 'swap');
  return (
    <>
      <Chart x={CX} y={CY} cw={CW} ch={CH} N={LAST} dsz={24} start={-100} end={wd(s, 0, 'five')} dots={fixed([0, 1, 2, 3, 4, 5, 6], LAST)} fx={[{ n: 15, at: wd(s, 0, 'fifteen'), kind: 'box' }]} />
      <Win from={0} to={L(2)}>
        <Tiles x={XL} y={190} vs={[3, 3, 3, 3, 3]} start={wd(s, 0, 'five')} spin={sw} />
        <EqSplit x={XL} y={310} parts={[[T`3 + 3 + 3 + 3 + 3 =`, wd(s, 0, 'threes')], [T`15`, wd(s, 0, 'fifteen', 1)]]} size={56} lastColor={OK} />
        <Tiles x={XL} y={450} vs={[5, 5, 5]} start={wd(s, 0, 'three')} spin={sw} />
        <EqSplit x={XL} y={570} parts={[[T`5 + 5 + 5 =`, wd(s, 0, 'fives')], [T`15`, wd(s, 0, 'fifteen', 1)]]} size={56} lastColor={OK} />
        <Eq x={XL + 600} y={385} start={sw} tex={T`\rightleftarrows`} size={90} color={VIO} />
        <Chip x={XL} y={700} start={wd(s, 1, 'same')} color={OK} soft size={48}>same total, a new pair</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Tiles x={XL} y={200} vs={[5]} start={wd(s, 2, 'one')} />
        <Eq x={XL + 150} y={196} start={wd(s, 2, 'five')} tex={T`= 5`} size={64} />
        <Label x={XL + 400} y={210} start={wd(s, 2, "can't")} size={48} color={RED}>not a multiple of 3</Label>
        <Tiles x={XL} y={360} vs={[5, 5]} start={wd(s, 2, 'two')} />
        <Eq x={XL + 240} y={356} start={wd(s, 2, 'ten')} tex={T`= 10`} size={64} />
        <Label x={XL + 520} y={370} start={wd(s, 2, "can't")} size={48} color={RED}>not a multiple of 3</Label>
        <Label x={XL} y={560} start={wd(s, 2, 'threes')} size={52} color={MET}>threes can't make 5 or 10</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Label x={XL} y={190} start={wd(s, 3, 'pairs')} size={56} weight={900}>same total, two pairs:</Label>
        <Tiles x={XL} y={300} vs={[5, 5, 5]} start={wd(s, 3, 'three')} />
        <Eq x={XL + 330} y={300} start={wd(s, 3, 'swaps')} tex={T`\rightleftarrows`} size={90} color={VIO} />
        <Tiles x={XL + 470} y={300} vs={[3, 3, 3, 3, 3]} start={wd(s, 3, 'five')} />
        <Label x={XL} y={470} start={wd(s, 3, 'always')} size={52} color={VIO}>always differ by swaps</Label>
      </Win>
      <Win from={L(4)}>
        <Box x={XL - 40} y={190} w={1100} h={500} start={wd(s, 4, 'exactly')} color={OK} />
        <Label x={XL} y={215} start={wd(s, 4, 'exactly')} size={56} weight={900} color={OK}>exactly one pair</Label>
        <Eq x={XL} y={305} start={wd(s, 4, 'no')} tex={T`\Longleftrightarrow \text{ no swap}`} size={60} color={VIO} />
        <Eq x={XL} y={430} start={wd(s, 4, 'fewer')} tex={T`x < 5`} size={72} />
        <Label x={XL + 280} y={455} start={wd(s, 4, 'threes')} size={48} color={MET}>fewer than five 3s</Label>
        <Eq x={XL} y={550} start={wd(s, 4, 'fewer', 1)} tex={T`y < 3`} size={72} />
        <Label x={XL + 280} y={575} start={wd(s, 4, 'fives')} size={48} color={MET}>fewer than three 5s</Label>
      </Win>
    </>
  );
};

const Sol2Table: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const rows = [[0, 3, 6, 9, 12], [5, 8, 11, 14, 17], [10, 13, 16, 19, 22]];
  const z = wd(s, 0, 'zero');
  const cellAt = [
    [wd(s, 1, 'zero'), wd(s, 1, 'three'), wd(s, 1, 'six'), wd(s, 1, 'nine'), wd(s, 1, 'twelve')],
    [wd(s, 3, 'five', 2), wd(s, 3, 'eight'), wd(s, 3, 'eleven'), wd(s, 3, 'fourteen'), wd(s, 3, 'seventeen')],
    [wd(s, 4, 'ten'), wd(s, 4, 'thirteen'), wd(s, 4, 'sixteen'), wd(s, 4, 'nineteen'), wd(s, 4, 'twenty-two')],
  ];
  return (
    <>
      <Table rows={rows} start={wd(s, 0, "let's")} heads={[z, z + 7, z + 14, z + 21, wd(s, 0, 'four')]} rowHeads={[wd(s, 0, 'zero', 1), wd(s, 0, 'one'), wd(s, 0, 'two')]}
        cellAt={cellAt} sums={[30, 55, 80]} sumAt={[wd(s, 1, 'thirty'), wd(s, 3, 'fifty-five'), wd(s, 4, 'eighty')]} paleZero={wd(s, 2, 'positive')} />
      <Chip x={TBX} y={690} start={wd(s, 2, 'nothing')} end={L(3)} color={MET} soft size={48}>0 adds +0 to the sum</Chip>
      <Chip x={1615} y={TBY + TCH + 20} start={wd(s, 3, 'adds')} color={VIO} size={48}>+5 each</Chip>
      <Chip x={1615} y={TBY + 2 * TCH + 20} start={wd(s, 4, 'another')} color={VIO} size={48}>+5 each</Chip>
      <EqSplit x={TBX} y={675} size={60} parts={[[T`30`, wd(s, 5, 'thirty')], [T`{}+ 55`, wd(s, 5, 'fifty-five')], [T`{}+ 80`, wd(s, 5, 'eighty')], [T`{}= 165`, wd(s, 5, 'sixty-five')]]} lastColor={OK} />
      <Chip x={1110} y={680} start={wd(s, 6, 'bigger')} color={VIO} soft size={48}>big numbers: use the table</Chip>
      <div style={{ display: 'none' }}>{L(0)}</div>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const TABS: [string, string, number, number][] = [['A', '150', L(2), L(3)], ['B', '155', 0, L(1)], ['C', '160', L(1), L(2)], ['E', '177', L(3), INF]];
  const starts = SINGLES.map((_, i) => 4 + i * 2);
  const marks: NMark[] = [
    { v: 10, from: wd(s, 0, 'ten'), to: L(1), color: RED },
    { v: 5, from: wd(s, 1, 'five'), to: L(2), color: RED },
    { v: 5, from: wd(s, 2, 'both'), to: L(3), color: RED }, { v: 10, from: wd(s, 2, 'both'), to: L(3), color: RED },
    { v: 12, from: wd(s, 3, 'twelve'), color: AMB },
  ];
  return (
    <>
      {TABS.map(([l, v, a, b], i) => {
        const on = f >= a && f < b;
        return (
          <div key={l} style={{ position: 'absolute', left: 60 + i * 250, top: 140, background: on ? RED : '#fff', color: on ? '#fff' : C.ink, border: `4px solid ${RED}`, borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: on ? 1 : 0.4, transform: `scale(${on ? 1 + 0.05 * ease(f, a, 8) : 1})` }}>
            {l} {v}
          </div>
        );
      })}
      <NumRow x={60} y={240} vals={SINGLES} starts={starts} marks={marks} opacity={0.55} />
      <Box x={60} y={335} w={1800} h={480} start={0} color={RED} />
      {/* B */}
      <Win from={0} to={L(1)}>
        <EqSplit x={110} y={360} size={72} parts={[[T`155`, wd(s, 0, 'fifty-five')], [T`= 165 - 10`, wd(s, 0, 'left')]]} />
        <Eq x={110} y={575} start={wd(s, 0, 'two')} tex={T`3 \times 0 + 5 \times 2 = 10`} size={64} />
        <Chip x={110} y={690} start={wd(s, 0, 'zero')} color={RED} soft size={52}>pair (x, y) = (0, 2)</Chip>
        <Label x={110} y={490} start={wd(s, 0, "but")} size={48} color={RED}>but 10 has exactly one pair:</Label>
      </Win>
      {/* C */}
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={110} y={360} size={72} parts={[[T`160`, wd(s, 1, 'sixty')], [T`= 165 - 5`, wd(s, 1, 'left')]]} />
        <Eq x={110} y={575} start={wd(s, 1, 'one', 1)} tex={T`3 \times 0 + 5 \times 1 = 5`} size={64} />
        <Chip x={110} y={690} start={wd(s, 1, 'zero')} color={RED} soft size={52}>pair (x, y) = (0, 1)</Chip>
        <Label x={110} y={490} start={wd(s, 1, "that's")} size={48} color={RED}>but 5 has exactly one pair:</Label>
      </Win>
      {/* A */}
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={110} y={360} size={72} parts={[[T`150`, wd(s, 2, 'fifty')], [T`= 165 - 5 - 10`, wd(s, 2, 'both')]]} />
        <Chip x={110} y={500} start={wd(s, 2, 'remember')} color={RED} soft size={56}>x can be 0</Chip>
        <Label x={110} y={620} start={wd(s, 2, 'both')} size={48} color={RED} w={1600}>both 5 and 10 use zero threes</Label>
      </Win>
      {/* E */}
      <Win from={L(3)}>
        <EqSplit x={110} y={360} size={72} parts={[[T`177`, wd(s, 3, 'seventy-seven')], [T`= 165 + 12`, wd(s, 3, 'twelve')]]} />
        <Chip x={1050} y={365} start={wd(s, 3, 'second')} color={RED} soft size={52}>12 counted twice</Chip>
        <Label x={110} y={500} start={wd(s, 4, 'twelve')} size={48} color={MET}>from the 3s:</Label>
        <NumRow x={560} y={495} vals={[3, 6, 9, 12]} starts={[wd(s, 4, 'multiple'), wd(s, 4, 'multiple', 0, 6), wd(s, 4, 'multiple', 0, 12), wd(s, 4, 'multiple', 0, 18)]} marks={[{ v: 12, from: wd(s, 4, 'between'), color: AMB }]} />
        <Label x={110} y={620} start={wd(s, 4, 'between')} size={48} color={MET}>from 10 to 14:</Label>
        <NumRow x={560} y={615} vals={[10, 11, 12, 13, 14]} starts={[0, 1, 2, 3, 4].map((i) => wd(s, 4, 'between') + i * 6)} marks={[{ v: 12, from: wd(s, 4, 'between', 0, 14), to: wd(s, 4, 'count'), color: AMB }, { v: 12, from: wd(s, 4, 'count'), color: RED, strike: true }]} />
        <Chip x={1050} y={600} start={wd(s, 4, 'count')} color={OK} soft size={52}>count 12 once</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <Tile x={700} y={190} v={2} sc={1.6} start={wd(s, 0, 'two')} />
    <Tile x={1020} y={190} v={5} sc={1.6} start={wd(s, 0, 'five')} />
    <Eq x={960} y={450} center start={wd(s, 0, 'equals')} tex={T`2x + 5y = n`} size={96} />
    <Chip x={960} y={640} center start={wd(s, 1, 'exactly')} color={TEAL} soft size={56}>sum of all n with exactly one solution?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 170, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.45 }}>
      What is the sum of all positive integers n for which <Tex tex={T`2x + 5y = n`} size={56} /> has exactly one solution in nonnegative integers?
    </div>
    <Tile x={100} y={520} v={2} sc={1} />
    <Tile x={260} y={520} v={5} sc={1} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const rows = [[0, 2, 4, 6, 8], [5, 7, 9, 11, 13]];
  const z = wd(s, 2, 'zero');
  const cellAt = [
    [wd(s, 2, 'zero'), wd(s, 2, 'two'), wd(s, 2, 'four'), wd(s, 2, 'six'), wd(s, 2, 'eight')],
    [wd(s, 3, 'five', 1), wd(s, 3, 'seven'), wd(s, 3, 'nine'), wd(s, 3, 'eleven'), wd(s, 3, 'thirteen')],
  ];
  const end = lineEnd(s, 5);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Tiles x={XL} y={190} vs={[2, 2, 2, 2, 2]} start={wd(s, 0, 'twos')} />
        <EqSplit x={XL} y={310} parts={[[T`2 + 2 + 2 + 2 + 2 =`, wd(s, 0, 'twos')], [T`10`, wd(s, 0, 'ten')]]} size={56} lastColor={OK} />
        <Tiles x={XL} y={450} vs={[5, 5]} start={wd(s, 0, 'fives')} />
        <EqSplit x={XL} y={570} parts={[[T`5 + 5 =`, wd(s, 0, 'fives')], [T`10`, wd(s, 0, 'ten')]]} size={56} lastColor={OK} />
        <Eq x={XL + 600} y={385} start={wd(s, 0, 'both')} tex={T`\rightleftarrows`} size={90} color={VIO} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={XL} y={200} start={wd(s, 1, 'no')} size={56} weight={900} color={OK}>no swap possible</Label>
        <Eq x={XL} y={320} start={wd(s, 1, 'fewer')} tex={T`x < 5`} size={72} />
        <Label x={XL + 280} y={345} start={wd(s, 1, 'twos')} size={48} color={MET}>fewer than five 2s</Label>
        <Eq x={XL} y={440} start={wd(s, 1, 'fewer', 1)} tex={T`y < 2`} size={72} />
        <Label x={XL + 280} y={465} start={wd(s, 1, 'fives')} size={48} color={MET}>fewer than two 5s</Label>
      </Win>
      <Win from={L(2)}>
        <Table rows={rows} start={L(2)} heads={[z, z + 7, z + 14, z + 21, z + 28]} rowHeads={[wd(s, 2, 'no'), wd(s, 3, 'one')]}
          cellAt={cellAt} sums={[20, 45]} sumAt={[wd(s, 2, 'twenty'), wd(s, 3, 'forty-five')]} paleZero={L(3)} />
        <EqSplit x={TBX} y={610} size={72} parts={[[T`20`, wd(s, 4, 'twenty')], [T`{}+ 45`, wd(s, 4, 'forty-five')], [<VarResult key="r" at={L(5)} />, wd(s, 4, 'makes')]]} />
      </Win>
      <Chip x={1100} y={625} start={L(5)} color={OK} size={64}>65 ✓</Chip>
      <Confetti x={1250} y={700} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};
const VarResult: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  return f >= a ? <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.12, pop(f, a))})` }}><Tex tex={T`= 65`} size={84} color={OK} /></span> : <Tex tex={T`= \; ?`} size={72} />;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <Label x={960} y={190} center start={wd(s, 0, 'two')} size={60} weight={900}>Same total, two pairs: they differ by swaps</Label>
    <Tiles x={500} y={380} vs={[3, 3, 3, 3, 3]} start={wd(s, 0, 'five')} />
    <Eq x={980} y={375} start={wd(s, 0, 'for')} tex={T`\rightleftarrows`} size={90} color={VIO} />
    <Tiles x={1140} y={380} vs={[5, 5, 5]} start={wd(s, 0, 'three')} />
    <Label x={960} y={590} center start={wd(s, 1, 'exactly')} size={60} weight={900} color={OK}>Exactly one pair:</Label>
    <EqSplit x={960} y={690} center size={60} parts={[[W('can be made'), wd(s, 1, 'can')], [W('+ nothing to swap'), wd(s, 1, 'when')]]} />
    <SignOff start={at(s, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': Sol1First,
  'sol1-second': Sol1Second,
  'sol1-sum': Sol1Sum,
  'sol2-swap': Sol2Swap,
  'sol2-table': Sol2Table,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a few 3 tiles and 5 tiles feeding a big "n = ?" box. No answer, no choices.
const MiniStrip: React.FC<{ v: number; n: number }> = ({ v, n }) => (
  <div style={{ display: 'flex', gap: 10 }}>
    {Array.from({ length: n }, (_, i) => (
      <div key={i} style={{ width: 104, height: 104, background: SC[v], borderRadius: 22, boxShadow: '0 4px 10px rgba(30,40,80,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 70, fontWeight: 900 }}>{v}</div>
    ))}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which Totals', <span key="u" style={{ color: RED }}>Count?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
      <MiniStrip v={3} n={4} />
      <MiniStrip v={5} n={3} />
      <div style={{ fontSize: 120, fontWeight: 900, color: C.ink, background: '#fff', border: `8px solid ${AMB}`, borderRadius: 36, padding: '4px 48px', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>n = ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
