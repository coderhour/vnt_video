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

export const SLUG = '2026-12-01-stamps-one-combo';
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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

// ---------- stamps ----------
const SC: Record<number, string> = { 3: TEAL, 4: AMB, 5: VIO };
const SW = 110, SH = 130;
/** One stamp, top-left at (x, y); `sc` scales it (keep sc >= 0.75 so the "3¢" stays >= 48 px). */
const Stamp: React.FC<{ x: number; y: number; v: number; sc?: number; start?: number; end?: number; spin?: number; ghost?: boolean }> = ({ x, y, v, sc = 1, start = 0, end = INF, spin, ghost = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.08, pop(f, start));
  const rot = spin === undefined ? 0 : 360 * ease(f, spin, 26);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: SW, height: SH, transformOrigin: '0 0', transform: `scale(${sc * p})`, opacity: ghost ? 0.35 : 1 }}>
      <div style={{ width: SW, height: SH, boxSizing: 'border-box', background: SC[v], borderRadius: 10, boxShadow: '0 5px 14px rgba(30,40,80,0.2)', padding: 9, transform: `rotateY(${rot}deg)` }}>
        <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', border: '4px dashed rgba(255,255,255,0.9)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 64, fontWeight: 900, lineHeight: 1 }}>
          {v}¢
        </div>
      </div>
    </div>
  );
};
/** A row of stamps (values `vs`), popping one every `gap` frames from `start`. */
const Stamps: React.FC<{ x: number; y: number; vs: number[]; start: number; end?: number; gap?: number; sc?: number; spin?: number[] }> = ({ x, y, vs, start, end = INF, gap = 4, sc = 0.75, spin }) => (
  <>
    {vs.map((v, i) => (
      <Stamp key={i} x={x + i * (SW * sc + 8)} y={y} v={v} sc={sc} start={start + i * gap} end={end} spin={spin ? spin[i] : undefined} />
    ))}
  </>
);
const stampW = (n: number, sc = 0.75) => n * (SW * sc + 8) - 8;

// ---------- the number chart ----------
type Dot = { n: number; b: number; at: number };
type Kind = 'green' | 'red' | 'dim' | 'box' | 'dash' | 'gray' | 'dgreen';
type Fx = { n: number; at: number; to?: number; kind: Kind };
const DOTCOL = [TEAL, VIO, AMB, MET];
const dotCol = (b: number) => DOTCOL[Math.min(b, 3)];
const cellsOf = (b: number, N = 50) => {
  const a: number[] = [];
  for (let n = 5 * b; n <= N; n += 3) if (n >= 1) a.push(n);
  return a;
};
/** Dots of layer b: the first ones on the given spoken frames, the rest stepping from `rest` every `step` frames. */
const sched = (b: number, spoken: number[], rest: number, step: number, N = 50): Dot[] =>
  cellsOf(b, N).map((n, i) => ({ n, b, at: i < spoken.length ? spoken[i] : rest + (i - spoken.length) * step }));
const fixed = (bs: number[], N = 50): Dot[] => bs.flatMap((b) => cellsOf(b, N).map((n) => ({ n, b, at: -999 })));
const ways = (n: number, a = 3, c = 5) => {
  let k = 0;
  for (let j = 0; j * c <= n; j++) if ((n - j * c) % a === 0) k++;
  return k;
};
const cellRC = (n: number, cols = 10) => [Math.floor((n - 1) / cols), (n - 1) % cols];

const Chart: React.FC<{ x: number; y: number; cw: number; ch: number; rows?: number; N?: number; start?: number; end?: number; dots?: Dot[]; fx?: Fx[]; dsz?: number }> = ({
  x, y, cw, ch, rows = 5, N = 50, start = 0, end = INF, dots = [], fx = [], dsz = 18,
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
        let bg = my.length === 0 ? '#fff' : my.length === 1 ? '#e8f8f0' : '#eef0f3';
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

/** Left-margin tag of the current layer: "5¢ x b" and "3¢ + threes". */
const LayerTag: React.FC<{ b: string; y: number; start: number; end?: number }> = ({ b, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Stamp x={40} y={y} v={5} sc={0.75} start={start} />
      <div style={{ position: 'absolute', left: 140, top: y + 20, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>× {b}</div>
      <Stamp x={40} y={y + 112} v={3} sc={0.75} start={start + 4} />
      <div style={{ position: 'absolute', left: 140, top: y + 132, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>+ 3s</div>
    </div>
  );
};

/** A row of number tiles lo..hi, popping on given frames; `reds` turn red. */
const TW = 67;
const Tiles: React.FC<{ x: number; y: number; lo: number; hi: number; starts: number[]; reds?: Record<number, number>; end?: number }> = ({ x, y, lo, hi, starts, reds = {}, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: hi - lo + 1 }, (_, i) => {
        const v = lo + i;
        const s = starts[i];
        if (f < s) return null;
        const red = reds[v] !== undefined && f >= reds[v];
        return (
          <div key={v} style={{ position: 'absolute', left: x + i * TW, top: y, width: TW - 2, height: 62, boxSizing: 'border-box', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, background: red ? 'rgba(239,67,67,0.16)' : '#fff', border: `3px solid ${red ? RED : '#cfd4e2'}`, color: red ? RED : C.ink, opacity: ease(f, s, 6), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>
            {v}
          </div>
        );
      })}
    </div>
  );
};
const tileC = (v: number, lo: number, x: number, y: number) => [x + (v - lo) * TW + (TW - 2) / 2, y + 31];

/** A "+k" token flying from (x0,y0) to (x1,y1), gone on arrival. */
const Fly: React.FC<{ x0: number; y0: number; x1: number; y1: number; start: number; dur?: number; label: string }> = ({ x0, y0, x1, y1, start, dur = 24, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur + 4) return null;
  const p = ease(f, start, dur);
  return (
    <div style={{ position: 'absolute', left: x0 + (x1 - x0) * p, top: y0 + (y1 - y0) * p - 28 - 40 * Math.sin(Math.PI * p), transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: 1 - ease(f, start + dur - 2, 6), boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }}>
      {label}
    </div>
  );
};

// ---------- question card and choices ----------
const PROMPT = 'Using only 3-cent and 5-cent stamps, for how many of the amounts 1, 2, 3, …, 50 cents is there exactly one combination of stamps that makes the amount?';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; dim?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8), opacity: ease(f, 0, 8) * dim }}>
      Using {mk(m1, 'only 3-cent and 5-cent stamps')}, for how many of the amounts {mk(m2, '1, 2, 3, …, 50')} cents is there {mk(m3, 'exactly one combination')} of stamps that makes the amount?
    </div>
  );
};
const CHOICES = ['10', '12', '14', '16', '46'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; vertical?: boolean; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, vertical = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: vertical ? 12 : 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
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
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stamp x={760 - SW} y={430 - SH} v={3} sc={2} />
      <Stamp x={1160 - SW} y={430 - SH} v={5} sc={2} />
      <Chip x={960} y={170} center start={0} color={VIO} size={64}>Lucia</Chip>
      <Chip x={960} y={640} center start={wd(s, 0, 'amounts')} color={TEAL} soft size={64}>only one way?</Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['ten', 'twelve', 'fourteen', 'sixteen', 'forty-six'].map((w) => wd(s, 3, w));
  const sc = 2 - 1.25 * k;
  const ax = 760 + (100 - 760) * k, bx = 1160 + (210 - 1160) * k;
  const cy = 430 + (190 - 430) * k;
  return (
    <>
      <Stamp x={ax - (SW * sc) / 2} y={cy - (SH * sc) / 2} v={3} sc={sc} />
      <Stamp x={bx - (SW * sc) / 2} y={cy - (SH * sc) / 2} v={5} sc={sc} />
      <QCard x={300} y={140} w={1560} sz={50} m1={wd(s, 1, 'three-cent')} m2={wd(s, 2, 'one')} m3={wd(s, 2, 'exactly')} />
      <Chip x={300} y={420} start={wd(s, 1, 'as')} color={TEAL} soft size={48}>as many as you like</Chip>
      <ChoiceRow x={300} y={620} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene: s }) => {
  const L2 = at(s, 1);
  return (
    <>
      <QCard w={1800} sz={48} y={130} dim={0.85} />
      <ChoiceRow x={60} y={385} size={48} />
      <Label x={60} y={490} w={880} start={wd(s, 0, 'just')} size={48}>combination: (# of 3s, # of 5s)</Label>
      <Stamps x={60} y={640} vs={[3, 5]} start={wd(s, 0, 'threes')} />
      <Label x={290} y={665} start={wd(s, 0, 'order')} size={64} weight={900}>=</Label>
      <Stamps x={360} y={640} vs={[5, 3]} start={wd(s, 0, 'order', 0, 6)} />
      <Label x={60} y={770} start={wd(s, 0, 'matter')} size={48} color={MET}>order doesn't matter</Label>
      <Eq x={1000} y={490} start={wd(s, 1, 'eight')} tex={T`8 = 3 + 5`} size={64} />
      <Chip x={1000} y={590} start={wd(s, 1, 'only')} color={OK} size={48}>only combination</Chip>
      <Label x={1000} y={710} w={860} start={wd(s, 1, 'amounts')} size={48} color={MET}>can't be made → 0 combinations → doesn't count</Label>
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={490} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: dot the chart ----------
const CX = 300, CY = 200, CW = 120, CH = 110;
const Sol1First: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const d0 = sched(0, [], wd(s, 1, 'multiple'), 4);
  const d1 = sched(1, [wd(s, 2, 'five', 1), wd(s, 2, 'eight'), wd(s, 2, 'eleven')], wd(s, 2, 'so'), 2);
  const d2 = sched(2, [wd(s, 3, 'ten'), wd(s, 3, 'thirteen'), wd(s, 3, 'sixteen')], wd(s, 3, 'so'), 2);
  const sw = wd(s, 4, 'no');
  const fx: Fx[] = [
    { n: 1, at: wd(s, 4, 'one'), kind: 'dash' }, { n: 2, at: wd(s, 4, 'two'), kind: 'dash' },
    { n: 4, at: wd(s, 4, 'four'), kind: 'dash' }, { n: 7, at: wd(s, 4, 'seven'), kind: 'dash' },
  ];
  const sp = ease(f, sw, 50);
  return (
    <>
      <Chart x={CX} y={CY} cw={CW} ch={CH} dsz={24} start={wd(s, 0, 'chart')} dots={[...d0, ...d1, ...d2]} fx={fx} />
      <Legend rows={[['0 fives', 0, wd(s, 1, 'zero')], ['1 five', 1, wd(s, 2, 'one')], ['2 fives', 2, wd(s, 3, 'two')]]} />
      <LayerTag b="0" y={215} start={wd(s, 1, 'zero')} end={L(2)} />
      <LayerTag b="1" y={215} start={L(2)} end={L(3)} />
      <LayerTag b="2" y={215} start={L(3)} end={L(4)} />
      <Chip x={CX} y={765} start={wd(s, 0, 'dot')} end={L(4)} color={TEAL} soft size={48}>1 dot = 1 combination</Chip>
      {f >= sw && f < sw + 70 && (
        <div style={{ position: 'absolute', left: CX, top: CY, width: 10 * CW, height: 5 * CH, overflow: 'hidden', borderRadius: 12, pointerEvents: 'none', opacity: 1 - ease(f, sw + 56, 14) }}>
          <div style={{ position: 'absolute', top: 0, height: '100%', width: 200, left: -200 + sp * (10 * CW + 200), background: 'linear-gradient(90deg, rgba(33,196,93,0), rgba(33,196,93,0.45), rgba(33,196,93,0))' }} />
        </div>
      )}
      <Chip x={CX} y={765} start={sw} end={wd(s, 4, 'only')} color={OK} soft size={48}>one dot each</Chip>
      <Chip x={CX} y={765} start={wd(s, 4, 'only')} color={MET} soft size={48}>can't be made</Chip>
    </>
  );
};

const Sol1Second: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const d3 = sched(3, [wd(s, 0, 'fifteen'), wd(s, 0, 'eighteen'), wd(s, 0, 'twenty-one')], wd(s, 0, 'so'), 3);
  const d4 = sched(4, [wd(s, 1, 'twenty')], wd(s, 1, 'twenty', 0, 3), 2);
  const d5 = sched(5, [wd(s, 1, 'twenty-five')], wd(s, 1, 'twenty-five', 0, 3), 3);
  const a = wd(s, 2, 'land');
  const hi: Dot[] = [];
  const startsHi = [a, a + 18, a + 36, a + 48, a + 54];
  for (let b = 6; b <= 10; b++) hi.push(...sched(b, [], startsHi[b - 6], 3));
  const dots = [...fixed([0, 1, 2]), ...d3, ...d4, ...d5, ...hi];
  const singles = [3, 5, 6, 8, 9, 10, 11, 12, 13, 14];
  const sAt = [wd(s, 3, 'three'), wd(s, 3, 'five'), wd(s, 3, 'six'), wd(s, 3, 'eight'), wd(s, 3, 'nine'), wd(s, 3, 'ten'), wd(s, 3, 'ten', 0, 5), wd(s, 3, 'ten', 0, 10), wd(s, 3, 'ten', 0, 15), wd(s, 3, 'fourteen')];
  const fx: Fx[] = [1, 2, 4, 7].map((n) => ({ n, at: -999, kind: 'dash' as Kind }));
  singles.forEach((n, i) => fx.push({ n, at: sAt[i], kind: 'green' }));
  [16, 17, 19, 22].forEach((n, i) => fx.push({ n, at: wd(s, 4, ['sixteen', 'seventeen', 'nineteen', 'twenty-two'][i]), kind: 'green' }));
  for (let n = 15; n <= 50; n++) if (![16, 17, 19, 22].includes(n)) fx.push({ n, at: wd(s, 4, 'every'), kind: 'dim' });
  const end = lineEnd(s, 6);
  return (
    <>
      <Chart x={CX} y={CY} cw={CW} ch={CH} dsz={24} start={-100} dots={dots} fx={fx} />
      <Legend end={L(5)} rows={[['0 fives', 0, -99], ['1 five', 1, -99], ['2 fives', 2, -99], ['3 fives', 3, wd(s, 0, 'three')], ['4 fives', 3, wd(s, 1, 'four')], ['5 fives', 3, wd(s, 1, 'five')], ['6+ fives', 3, wd(s, 2, 'six')]]} />
      <LayerTag b="3" y={215} start={wd(s, 0, 'three')} end={L(1)} />
      <LayerTag b="4" y={215} start={wd(s, 1, 'four')} end={L(2)} />
      <LayerTag b="5" y={485} start={wd(s, 1, 'five')} end={L(2)} />
      <LayerTag b="6+" y={215} start={wd(s, 2, 'six')} end={L(3)} />
      <Chip x={CX} y={765} start={wd(s, 0, 'second')} end={L(1)} color={MET} soft size={48}>2 dots</Chip>
      <Chip x={CX} y={765} start={wd(s, 2, 'already')} end={L(3)} color={MET} soft size={48}>already 2 dots</Chip>
      <EqSplit x={CX} y={755} parts={[[T`10`, wd(s, 5, 'ten')], [W('small'), wd(s, 5, 'small')], [T`+ \; 4`, wd(s, 5, 'these')], [T`= 14`, L(6)]]} size={64} end={INF} />
      <ChoiceRow x={1560} y={225} size={48} start={L(5)} vertical greenAt={L(6)} />
      <Confetti x={1700} y={420} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the 15-cent swap ----------
const MX = 1040, MY = 220, MW = 80, MH = 80;
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const XL = 400;
  const small = [3, 5, 6, 8, 9, 10, 11, 12, 13, 14];
  const fx: Fx[] = [];
  for (let n = 1; n <= 14; n++) fx.push({ n, at: wd(s, 4, 'below'), to: L(5), kind: 'box' });
  small.forEach((n, i) => fx.push({ n, at: wd(s, 4, 'we', 0, 4 + i * 4), kind: 'green' }));
  for (let n = 15; n <= 29; n++) fx.push({ n, at: wd(s, 5, 'fifteen'), to: L(7), kind: 'box' });
  [16, 17, 19, 22].forEach((n, i) => fx.push({ n, at: wd(s, 6, ['sixteen', 'seventeen', 'nineteen', 'twenty-two'][i]), kind: 'green' }));
  for (let n = 30; n <= 50; n++) { fx.push({ n, at: wd(s, 7, 'thirty'), kind: 'box' }); fx.push({ n, at: wd(s, 7, 'no'), kind: 'gray' }); }
  const TX = 24, TY = 600;
  const tileStarts = Array.from({ length: 15 }, (_, i) => wd(s, 5, 'zero', 0, i * 1.5));
  const reds: Record<number, number> = { 1: wd(s, 6, 'one'), 2: wd(s, 6, 'two'), 4: wd(s, 6, 'four'), 7: wd(s, 6, 'seven') };
  const flights = [1, 2, 4, 7].map((v, i) => {
    const land = wd(s, 6, ['sixteen', 'seventeen', 'nineteen', 'twenty-two'][i]);
    const [x0, y0] = tileC(v, 0, TX, TY);
    const [x1, y1] = chartCenter(v + 15, MX, MY, MW, MH);
    return <Fly key={v} x0={x0} y0={y0} x1={x1} y1={y1} start={land - 24} label="+15" />;
  });
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L(2)}>
        <Stamps x={XL} y={190} vs={[3, 3, 3, 3, 3]} start={wd(s, 0, 'five')} spin={[wd(s, 1, 'swap'), wd(s, 1, 'swap'), wd(s, 1, 'swap'), wd(s, 1, 'swap'), wd(s, 1, 'swap')].map((v) => v + L(1) - L(1))} />
        <EqSplit x={XL} y={310} parts={[[T`3 + 3 + 3 + 3 + 3 =`, wd(s, 0, 'threes')], [T`15`, wd(s, 0, 'fifteen')]]} size={56} lastColor={OK} />
        <Stamps x={XL} y={450} vs={[5, 5, 5]} start={wd(s, 0, 'three', 0)} spin={[wd(s, 1, 'swap'), wd(s, 1, 'swap'), wd(s, 1, 'swap')]} />
        <EqSplit x={XL} y={570} parts={[[T`5 + 5 + 5 =`, wd(s, 0, 'fives')], [T`15`, wd(s, 0, 'fifteen')]]} size={56} lastColor={OK} />
        <Eq x={XL + 600} y={385} start={wd(s, 1, 'swap')} tex={T`\rightleftarrows`} size={90} color={VIO} />
        <Chip x={XL} y={700} start={wd(s, 1, 'same')} color={OK} soft size={48}>same amount, new combination</Chip>
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <Label x={XL} y={190} start={wd(s, 2, 'two')} size={56} weight={900}>2 combinations</Label>
        <Label x={XL} y={670} start={wd(s, 2, 'swaps')} size={52} color={VIO}>→ differ by 3 fives, 6 fives, …</Label>
        <Label x={XL} y={420} start={wd(s, 2, 'five')} size={52}>an extra</Label>
        <Chip x={XL + 220} y={410} start={wd(s, 2, 'five')} color={MET} soft size={52}>5¢</Chip>
        <Label x={XL + 400} y={420} start={wd(s, 2, 'or')} size={52}>or</Label>
        <Chip x={XL + 470} y={410} start={wd(s, 2, 'ten')} color={MET} soft size={52}>10¢</Chip>
        <Label x={XL} y={510} start={wd(s, 2, 'ten')} size={48} color={MET}>4 fives = 15 + 5, 5 fives = 15 + 10</Label>
        <Label x={XL} y={590} start={wd(s, 2, "can't")} size={52} color={RED}>can't be paid in 3s</Label>
      </Win>
      {/* L4 on: rule card */}
      <Box x={60} y={180} w={940} h={260} start={wd(s, 3, 'rule')} color={OK} />
      <Label x={90} y={195} start={wd(s, 3, 'second')} size={56} weight={900} color={OK}>2nd combination</Label>
      <Eq x={90} y={262} start={wd(s, 3, 'exactly')} tex={T`\Longleftrightarrow`} size={60} color={VIO} />
      <EqSplit x={90} y={335} size={56} parts={[[W('amount −'), wd(s, 3, 'when')], [W('15'), wd(s, 3, 'fifteen')], [W('can be made'), wd(s, 3, 'can')]]} />
      {/* L5 */}
      <Win from={L(4)} to={L(5)}>
        <Chip x={60} y={470} start={wd(s, 4, 'nothing')} color={MET} soft size={48}>nothing to swap</Chip>
        <EqSplit x={60} y={580} size={52} parts={[[W('10 makeable'), wd(s, 4, 'ten')], [W('→ all singles'), wd(s, 4, 'singles')]]} />
      </Win>
      {/* L6-L7 */}
      <Win from={L(5)} to={L(7)}>
        <Label x={60} y={475} start={wd(s, 5, 'less')} size={48}>amount − 15:</Label>
        <Tiles x={TX} y={TY - 40} lo={0} hi={14} starts={tileStarts} reds={reds} />
        <Chip x={60} y={680} start={wd(s, 5, 'zero', 1)} color={OK} soft size={48}>0 = no stamps ✓</Chip>
        <Label x={60} y={760} start={wd(s, 6, 'only')} w={940} size={48} color={RED}>can't be made: 1, 2, 4, 7</Label>
      </Win>
      {/* L8 */}
      <Win from={L(7)} to={L(8)}>
        <Chip x={60} y={470} start={wd(s, 7, 'less')} color={MET} soft size={48}>amount − 15 ≥ 15</Chip>
        <Label x={60} y={570} w={940} start={wd(s, 7, 'every', 0)} size={48}>every amount from 8 up can be made</Label>
        <Eq x={60} y={680} start={wd(s, 7, 'eight')} tex={T`8,\; 9,\; 10,\; 11,\; \ldots`} size={60} />
        <Label x={60} y={770} start={wd(s, 7, 'no')} size={52} color={MET}>no singles</Label>
      </Win>
      {/* L9 */}
      <Label x={MX} y={650} start={wd(s, 8, 'when')} size={56} weight={900} color={VIO}>When to use it</Label>
      <EqSplit x={MX} y={735} size={52} parts={[[W('long lists:'), wd(s, 8, 'long')], [W('up to 500'), wd(s, 8, 'hundred')], [W('→ still 14'), wd(s, 8, 'fourteen')]]} />
      <Chart x={MX} y={MY} cw={MW} ch={MH} start={wd(s, 4, 'below')} dsz={12} fx={fx} />
      {flights.map((fl, i) => <div key={i}>{fl}</div>)}
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- traps ----------
const TABS = [['A', '10'], ['E', '46'], ['B', '12'], ['D', '16']];
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const cases = [[0, L(2)], [L(2), L(4)], [L(4), L(6)], [L(6), INF]];
  const fx: Fx[] = [];
  // A
  for (let n = 1; n <= 14; n++) fx.push({ n, at: wd(s, 0, 'amounts'), to: L(2), kind: 'box' });
  [16, 17, 19, 22].forEach((n, i) => fx.push({ n, at: wd(s, 1, ['sixteen', 'seventeen', 'nineteen', 'twenty-two'][i]), to: L(2), kind: 'green' }));
  // E
  const mk_ = Array.from({ length: 50 }, (_, i) => i + 1).filter((n) => ways(n) > 0);
  mk_.forEach((n) => fx.push({ n, at: wd(s, 2, 'every'), to: L(3), kind: 'box' }));
  [1, 2, 4, 7].forEach((n) => fx.push({ n, at: wd(s, 2, "can't"), to: L(4), kind: 'dash' }));
  fx.push({ n: 15, at: wd(s, 3, 'fifteen'), to: L(4), kind: 'red' });
  for (let n = 1; n <= 50; n++) if (ways(n) >= 2) fx.push({ n, at: wd(s, 3, 'thirty-two'), to: L(4), kind: 'gray' });
  // B
  fx.push({ n: 18, at: wd(s, 4, 'eighteen'), to: L(6), kind: 'box' });
  [16, 17].forEach((n, i) => fx.push({ n, at: wd(s, 5, ['sixteen', 'seventeen'][i]), to: L(6), kind: 'green' }));
  [19, 22].forEach((n, i) => fx.push({ n, at: wd(s, 5, ['nineteen', 'twenty-two'][i]), to: L(6), kind: 'red' }));
  // D
  [15, 18].forEach((n, i) => {
    fx.push({ n, at: wd(s, 6, 'missed'), to: wd(s, 6, 'fifteen', 0, i * 32), kind: 'dgreen' });
    fx.push({ n, at: wd(s, 6, 'fifteen', 0, i * 32), kind: 'gray' });
  });
  const stopBar = (n: number, start: number, end: number) => {
    const [row, col] = cellRC(n);
    return f >= start && f < end ? (
      <div style={{ position: 'absolute', left: MX + (col + 1) * MW - 5, top: MY + row * MH, width: 10, height: MH, background: RED, borderRadius: 5, transform: `scaleY(${ease(f, start, 8)})` }} />
    ) : null;
  };
  const stopTag = (n: number, start: number, end: number) => {
    const [, col] = cellRC(n);
    return (
      <Chip x={MX + (col + 1) * MW} y={MY - 70} center start={start} end={end} color={RED} size={48}>stop</Chip>
    );
  };
  return (
    <>
      {TABS.map(([l, v], i) => {
        const [a, b] = cases[i];
        const on = f >= a && f < b;
        return (
          <div key={l} style={{ position: 'absolute', left: 60 + i * 235, top: 140, background: on ? RED : '#fff', color: on ? '#fff' : C.ink, border: `4px solid ${RED}`, borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: on ? 1 : 0.4, transform: `scale(${on ? 1 + 0.05 * ease(f, a, 8) : 1})` }}>
            {l} {v}
          </div>
        );
      })}
      <Box x={60} y={235} w={940} h={600} start={0} color={RED} />
      <Chart x={MX} y={MY} cw={MW} ch={MH} start={0} dsz={12} fx={fx} />
      {stopBar(14, wd(s, 0, 'stopping'), L(2))}
      {stopTag(14, wd(s, 0, 'stopping'), L(2))}
      {stopBar(18, wd(s, 4, 'stopped'), L(6))}
      {stopTag(18, wd(s, 4, 'stopped'), L(6))}
      {/* A */}
      <Win from={0} to={L(2)}>
        <Label x={95} y={270} start={0} size={64} weight={900} color={RED}>count = 10</Label>
        <Label x={95} y={370} start={wd(s, 0, 'amounts')} size={48} w={860}>checked only the amounts 1 to 14</Label>
        <Label x={95} y={520} start={wd(s, 1, 'sixteen')} size={48} w={860} color={OK}>16, 17, 19, 22 are singles too</Label>
        <Label x={95} y={650} start={wd(s, 1, 'fifteen')} size={48} w={860} color={RED}>15 less can't be made</Label>
      </Win>
      {/* E */}
      <Win from={L(2)} to={L(4)}>
        <Label x={95} y={270} start={wd(s, 2, 'every')} size={48} w={860}>makeable: at least one way</Label>
        <Eq x={95} y={355} start={wd(s, 2, 'fifty')} tex={T`50 - 4 = 46`} size={64} />
        <Label x={95} y={470} start={wd(s, 3, 'fifteen')} size={48}>15¢:</Label>
        <Label x={330} y={470} start={wd(s, 3, 'two')} size={48} color={RED}>2 combinations</Label>
        <Stamps x={95} y={540} vs={[3, 3, 3, 3, 3]} start={wd(s, 3, 'combinations')} gap={3} />
        <Stamps x={590} y={540} vs={[5, 5, 5]} start={wd(s, 3, 'combinations', 0, 10)} gap={3} />
        <Label x={95} y={665} w={860} start={wd(s, 3, 'thirty-two')} size={52} color={MET}>32 amounts: 2 or more</Label>
        <Chip x={95} y={745} start={wd(s, 3, 'exactly')} color={RED} soft size={48}>makeable ≠ exactly one</Chip>
      </Win>
      {/* B */}
      <Win from={L(4)} to={L(6)}>
        <Label x={95} y={270} start={wd(s, 4, 'eighteen')} size={52}>18¢:</Label>
        <Label x={300} y={270} start={wd(s, 4, 'two')} size={52} color={RED}>2 combinations</Label>
        <Stamps x={95} y={350} vs={[3, 3, 3, 3, 3, 3]} start={wd(s, 4, 'combinations')} gap={3} />
        <Stamps x={95} y={465} vs={[3, 5, 5, 5]} start={wd(s, 4, 'combinations', 0, 12)} gap={3} />
        <EqSplit x={95} y={600} size={64} parts={[[T`10 +`, wd(s, 5, 'ten')], [T`2 =`, wd(s, 5, 'sixteen')], [T`12`, wd(s, 5, 'seventeen')]]} />
        <Label x={95} y={710} start={wd(s, 5, 'misses')} size={52} color={RED}>missed: 19 and 22</Label>
      </Win>
      {/* D */}
      <Win from={L(6)} to={INF}>
        <Eq x={95} y={270} start={wd(s, 6, 'sixteen')} tex={T`14 + 2 = 16`} size={64} />
        <Label x={95} y={385} start={wd(s, 6, 'missed')} size={48} color={OK}>15 and 18 marked single?</Label>
        <Label x={95} y={470} start={wd(s, 6, 'fifteen')} size={48}>15¢</Label>
        <Stamps x={220} y={455} vs={[3, 3, 3, 3, 3]} start={wd(s, 6, 'fifteen')} gap={3} />
        <Stamps x={700} y={455} vs={[5, 5, 5]} start={wd(s, 6, 'fifteen', 0, 12)} gap={3} />
        <Label x={95} y={625} start={wd(s, 6, 'eighteen')} size={48}>18¢</Label>
        <Stamps x={220} y={600} vs={[3, 3, 3, 3, 3, 3]} start={wd(s, 6, 'eighteen')} gap={3} />
        <Stamps x={220} y={715} vs={[3, 5, 5, 5]} start={wd(s, 6, 'eighteen', 0, 12)} gap={3} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <Stamp x={560 - SW} y={330 - SH} v={3} sc={2} start={wd(s, 0, 'three')} />
    <Stamp x={1000 - SW} y={330 - SH} v={4} sc={2} start={wd(s, 0, 'four')} />
    <Label x={960} y={470} center start={wd(s, 0, 'amounts')} size={72} weight={900}>amounts 1 to 40</Label>
    <Chip x={960} y={640} center start={wd(s, 1, 'exactly')} color={TEAL} soft size={60}>exactly one combination: how many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 170, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Using only 3-cent and 4-cent stamps, for how many of the amounts 1, 2, 3, …, 40 cents is there exactly one combination of stamps?
    </div>
    <Stamp x={100} y={480} v={3} sc={1} />
    <Stamp x={260} y={480} v={4} sc={1} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const VY = 220;
  const sin = [3, 4, 6, 7, 8, 9, 10, 11];
  const sinAt = ['three', 'four', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'].map((w) => wd(s, 1, w));
  const fx: Fx[] = [];
  sin.forEach((n, i) => fx.push({ n, at: sinAt[i], kind: 'green' }));
  for (let n = 12; n <= 23; n++) fx.push({ n, at: wd(s, 2, 'twelve'), to: L(3), kind: 'box' });
  [13, 14, 17].forEach((n, i) => fx.push({ n, at: wd(s, 3, ['thirteen', 'fourteen', 'seventeen'][i]), kind: 'green' }));
  for (let n = 24; n <= 40; n++) fx.push({ n, at: wd(s, 3, 'twenty-four'), kind: 'gray' });
  const TX = 24, TY = 600;
  const tileStarts = Array.from({ length: 12 }, (_, i) => wd(s, 2, 'zero', 0, i * 1.5));
  const reds: Record<number, number> = { 1: wd(s, 2, 'one'), 2: wd(s, 2, 'two'), 5: wd(s, 2, 'five') };
  const flights = [1, 2, 5].map((v, i) => {
    const land = wd(s, 3, ['thirteen', 'fourteen', 'seventeen'][i]);
    const [x0, y0] = tileC(v, 0, TX, TY);
    const [x1, y1] = chartCenter(v + 12, MX, VY, MW, MH);
    return <Fly key={v} x0={x0} y0={y0} x1={x1} y1={y1} start={land - 24} label="+12" />;
  });
  const end = lineEnd(s, 5);
  return (
    <>
      <Chart x={MX} y={VY} cw={MW} ch={MH} rows={4} N={40} start={0} dsz={12} fx={fx} />
      <Win from={0} to={L(2)}>
        <Stamps x={100} y={200} vs={[3, 3, 3, 3]} start={wd(s, 0, 'four')} />
        <EqSplit x={100} y={320} size={56} parts={[[T`3 + 3 + 3 + 3 =`, wd(s, 0, 'threes')], [T`12`, wd(s, 0, 'twelve')]]} lastColor={OK} />
        <Stamps x={100} y={420} vs={[4, 4, 4]} start={wd(s, 0, 'three')} />
        <EqSplit x={100} y={540} size={56} parts={[[T`4 + 4 + 4 =`, wd(s, 0, 'fours')], [T`12`, wd(s, 0, 'twelve')]]} lastColor={OK} />
      </Win>
      <Chip x={MX} y={570} start={wd(s, 1, 'singles')} color={OK} size={52}>8 singles</Chip>
      <Win from={L(2)} to={INF}>
        <Label x={60} y={475} start={wd(s, 2, 'less')} size={48}>amount − 12:</Label>
        <Tiles x={TX} y={TY - 40} lo={0} hi={11} starts={tileStarts} reds={reds} />
      </Win>
      {flights.map((fl, i) => <div key={i}>{fl}</div>)}
      <Chip x={1560} y={570} start={wd(s, 3, 'none')} color={MET} soft size={48}>none</Chip>
      <EqSplit x={60} y={720} size={72} parts={[[T`8 + 3`, wd(s, 4, 'eight')], [T`= 11`, L(5)]]} lastColor={OK} />
      <Chip x={1440} y={705} center start={L(5)} color={OK} size={72}>11 amounts</Chip>
      <Confetti x={1440} y={700} start={end} seed={7} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <Label x={960} y={190} center w={1700} start={wd(s, 0, 'two')} size={60} weight={900}>Two ways to make one amount differ by swaps</Label>
    <Stamps x={560} y={420} vs={[3, 3, 3, 3, 3]} start={wd(s, 0, 'five')} />
    <Eq x={1020} y={415} start={wd(s, 0, 'for')} tex={T`\rightleftarrows`} size={90} color={VIO} />
    <Stamps x={1180} y={420} vs={[5, 5, 5]} start={wd(s, 0, 'three', 0)} />
    <EqSplit x={960} y={620} center size={60} parts={[[W('A makeable amount is a single'), wd(s, 1, 'single')], [W('exactly when'), wd(s, 1, 'exactly')]]} />
    <EqSplit x={960} y={720} center size={60} parts={[[W('amount −'), wd(s, 1, 'when')], [W('15'), wd(s, 1, 'fifteen')], [W("can't be made"), wd(s, 1, "can't")]]} />
    <SignOff start={at(s, 2, 0.1)} text="Happy mailing!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': Sol1First,
  'sol1-second': Sol1Second,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two stamps and "15 = five 3s vs three 5s ?". No answer, no choices.
const MiniStrip: React.FC<{ v: number; n: number }> = ({ v, n }) => (
  <div style={{ display: 'flex', gap: 8 }}>
    {Array.from({ length: n }, (_, i) => (
      <div key={i} style={{ width: 96, height: 112, boxSizing: 'border-box', background: SC[v], borderRadius: 10, padding: 7, boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }}>
        <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', border: '4px dashed rgba(255,255,255,0.9)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900 }}>{v}¢</div>
      </div>
    ))}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Pay It', <span key="u" style={{ color: RED }}>Twice?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <MiniStrip v={3} n={5} />
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-6deg)' }}>?</div>
      <MiniStrip v={5} n={3} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
