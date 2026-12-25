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

export const SLUG = '2026-12-24-stamps-5-7-twice';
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

/** A run of numbers that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; color?: string }> = ({ x, y, items, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: 56, fontWeight: 900, color }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6) }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
  );
};

// ---------- stamps ----------
const SC: Record<number, string> = { 4: TEAL, 5: TEAL, 7: VIO, 9: VIO };
const SW = 110, SH = 130;
/** One stamp, top-left at (x, y); `sc` scales it (keep sc >= 0.75 so the "5¢" stays >= 48 px). */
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
const INKDOT = '#1f2a44';
const DOTCOL = [TEAL, VIO, AMB, '#2563eb', '#ec4899', INKDOT];
const dotCol = (b: number) => DOTCOL[Math.min(b, 5)];
const cellsOf = (b: number, N = 50) => {
  const a: number[] = [];
  for (let n = 7 * b; n <= N; n += 5) if (n >= 1) a.push(n);
  return a;
};
/** Dots of layer b: the first ones on the given spoken frames, the rest stepping from `rest` every `step` frames. */
const sched = (b: number, spoken: number[], rest: number, step: number, N = 50): Dot[] =>
  cellsOf(b, N).map((n, i) => ({ n, b, at: i < spoken.length ? spoken[i] : rest + (i - spoken.length) * step }));
const fixed = (bs: number[], N = 50): Dot[] => bs.flatMap((b) => cellsOf(b, N).map((n) => ({ n, b, at: -999 })));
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
        let bg = my.length < 2 ? '#fff' : 'rgba(33,196,93,0.28)';
        let border = my.length < 2 ? `3px solid #dfe3ec` : `5px solid ${OK}`;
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
            <span style={{ position: 'absolute', ...(cw < 100 ? { left: 0, right: 0, textAlign: 'center' as const } : { left: 6 }), top: 0, fontSize: 48, fontWeight: 800, lineHeight: cw < 100 && dots.length ? 0.95 : 1.15, color: C.ink }}>{n}</span>
            {my.map((d, i) => (
              <span key={i} style={{ position: 'absolute', left: cw < 100 ? `calc(50% + ${i * (dsz + 4) - (my.length * (dsz + 4) - 4) / 2}px)` : 8 + i * (dsz + 4), bottom: cw < 100 ? 3 : 7, width: dsz, height: dsz, borderRadius: '50%', background: dotCol(d.b), transform: `scale(${Math.min(1.2, pop(f, d.at))})` }} />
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

/** Left-margin tag of the current layer: "7¢ x b" and "5¢ + fives". */
const LayerTag: React.FC<{ b: string; y: number; start: number; end?: number }> = ({ b, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Stamp x={40} y={y} v={7} sc={0.75} start={start} />
      <div style={{ position: 'absolute', left: 140, top: y + 20, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>× {b}</div>
      <Stamp x={40} y={y + 112} v={5} sc={0.75} start={start + 4} />
      <div style={{ position: 'absolute', left: 140, top: y + 132, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>× any</div>
    </div>
  );
};

/** A row of number tiles lo..hi, popping on given frames; `reds` turn red. */
const TW = 67;
const Tiles: React.FC<{ x: number; y: number; lo: number; hi: number; starts: number[]; reds?: Record<number, number>; greens?: Record<number, number>; hues?: Record<number, [number, string]>; end?: number }> = ({ x, y, lo, hi, starts, reds = {}, greens = {}, hues = {}, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: hi - lo + 1 }, (_, i) => {
        const v = lo + i;
        const s = starts[i];
        if (f < s) return null;
        const red = reds[v] !== undefined && f >= reds[v];
        const green = greens[v] !== undefined && f >= greens[v];
        const hue = hues[v] !== undefined && f >= hues[v][0] ? hues[v][1] : undefined;
        return (
          <div key={v} style={{ position: 'absolute', left: x + i * TW, top: y, width: TW - 2, height: 62, boxSizing: 'border-box', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, background: red ? 'rgba(239,67,67,0.16)' : green ? OK : hue ?? '#fff', border: `3px solid ${red ? RED : green ? OK : hue ?? '#cfd4e2'}`, color: red ? RED : green || hue ? '#fff' : C.ink, opacity: ease(f, s, 6), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>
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
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; dim?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8), opacity: ease(f, 0, 8) * dim }}>
      Using {mk(m1, 'only 5-cent and 7-cent stamps')}, for how many of the amounts {mk(m2, '1, 2, 3, …, 50')} cents are there {mk(m3, 'exactly two different combinations')} of stamps?
    </div>
  );
};
const CHOICES = ['6', '7', '8', '12', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; vertical?: boolean; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, vertical = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: vertical ? 12 : 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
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
    <Stamp x={760 - SW} y={430 - SH} v={5} sc={2} />
    <Stamp x={1160 - SW} y={430 - SH} v={7} sc={2} />
    <Chip x={960} y={640} center start={wd(s, 0, 'exactly')} color={TEAL} soft size={64}>exactly 2 ways?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['six', 'seven', 'eight', 'twelve', 'fifteen'].map((w) => wd(s, 3, w));
  const sc = 2 - 1.25 * k;
  const ax = 760 + (100 - 760) * k, bx = 1160 + (210 - 1160) * k;
  const cy = 430 + (190 - 430) * k;
  return (
    <>
      <Stamp x={ax - (SW * sc) / 2} y={cy - (SH * sc) / 2} v={5} sc={sc} />
      <Stamp x={bx - (SW * sc) / 2} y={cy - (SH * sc) / 2} v={7} sc={sc} />
      <QCard x={300} y={140} w={1560} sz={50} m1={wd(s, 1, 'only')} m2={wd(s, 2, 'one')} m3={wd(s, 2, 'exactly')} />
      <Chip x={300} y={440} start={wd(s, 1, 'as')} color={TEAL} soft size={48}>as many as you like</Chip>
      <ChoiceRow x={300} y={620} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <QCard w={1800} sz={48} y={130} dim={0.85} />
    <ChoiceRow x={60} y={385} size={48} />
    <Label x={60} y={490} w={900} start={wd(s, 0, 'just')} size={48}>combination = how many 5s +<br />how many 7s</Label>
    <Stamps x={60} y={640} vs={[5, 7]} start={wd(s, 0, 'fives')} />
    <Label x={290} y={665} start={wd(s, 0, 'order')} size={64} weight={900}>=</Label>
    <Stamps x={360} y={640} vs={[7, 5]} start={wd(s, 0, 'order', 0, 6)} />
    <Label x={600} y={675} start={wd(s, 0, 'matter')} size={48} color={MET}>same</Label>
    <Eq x={1100} y={490} start={wd(s, 1, 'twelve')} tex={T`12 = 5 + 7`} size={64} />
    <Chip x={1100} y={600} start={wd(s, 1, 'only')} color={MET} soft size={48}>1 combination</Chip>
    <Chip x={1100} y={720} start={wd(s, 1, "doesn't")} color={MET} size={48}>→ doesn't count</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={540} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: dot the chart ----------
const CX = 300, CY = 200, CW = 120, CH = 104;
const LEG: [string, number][] = [['0 sevens', 0], ['1 seven', 1], ['2 sevens', 2], ['3 sevens', 3], ['4 sevens', 4], ['5–7 sevens', 5]];
const Sol1First: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const d0 = sched(0, [], wd(s, 1, 'every'), 4);
  const d1 = sched(1, [wd(s, 2, 'seven', 1), wd(s, 2, 'twelve'), wd(s, 2, 'seventeen')], wd(s, 2, 'so'), 3);
  const d2 = sched(2, [wd(s, 3, 'fourteen'), wd(s, 3, 'nineteen')], wd(s, 3, 'so'), 3);
  const d3 = sched(3, [wd(s, 4, 'twenty-one')], wd(s, 4, 'twenty-one', 0, 4), 3);
  const d4 = sched(4, [wd(s, 4, 'twenty-eight')], wd(s, 4, 'keep'), 4);
  const at_ = [wd(s, 1, 'zero'), wd(s, 2, 'one'), wd(s, 3, 'two'), wd(s, 4, 'three'), wd(s, 4, 'four')];
  const sw = wd(s, 5, 'look');
  const sp = ease(f, sw, 50);
  return (
    <>
      <Chart x={CX} y={CY} cw={CW} ch={CH} dsz={24} start={wd(s, 0, 'chart')} dots={[...d0, ...d1, ...d2, ...d3, ...d4]} />
      <Legend rows={at_.map((a, i): [string, number, number] => [LEG[i][0], LEG[i][1], a])} />
      <LayerTag b="0" y={215} start={at_[0]} end={L(2)} />
      <LayerTag b="1" y={215} start={L(2)} end={L(3)} />
      <LayerTag b="2" y={215} start={L(3)} end={L(4)} />
      <LayerTag b="3" y={215} start={at_[3]} end={at_[4]} />
      <LayerTag b="4" y={215} start={at_[4]} end={L(5)} />
      <Chip x={CX} y={742} start={wd(s, 0, 'dot')} end={L(5)} color={TEAL} soft size={48}>1 dot = 1 combination</Chip>
      {f >= sw && f < sw + 70 && (
        <div style={{ position: 'absolute', left: CX, top: CY, width: 10 * CW, height: 5 * CH, overflow: 'hidden', borderRadius: 12, pointerEvents: 'none', opacity: 1 - ease(f, sw + 56, 14) }}>
          <div style={{ position: 'absolute', top: 0, height: '100%', width: 200, left: -200 + sp * (10 * CW + 200), background: 'linear-gradient(90deg, rgba(33,196,93,0), rgba(33,196,93,0.45), rgba(33,196,93,0))' }} />
        </div>
      )}
      <Chip x={CX} y={742} start={wd(s, 5, 'dots')} color={MET} soft size={48}>1 dot at most</Chip>
    </>
  );
};

const TWO = [35, 40, 42, 45, 47, 49, 50];
const Sol1Second: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const d5 = sched(5, ['thirty-five', 'forty', 'forty-five', 'fifty'].map((w) => wd(s, 0, w)), 0, 1);
  const d6 = sched(6, [wd(s, 1, 'forty-two'), wd(s, 1, 'forty-seven')], 0, 1);
  const d7 = sched(7, [wd(s, 2, 'forty-nine')], 0, 1);
  const dots = [...fixed([0, 1, 2, 3, 4]), ...d5, ...d6, ...d7];
  const dimAt = wd(s, 3, 'two');
  const fx: Fx[] = Array.from({ length: 50 }, (_, i) => i + 1).filter((n) => !TWO.includes(n)).map((n) => ({ n, at: dimAt, kind: 'dim' as Kind }));
  const five = wd(s, 0, 'five'), six = wd(s, 1, 'six'), seven = wd(s, 2, 'seven'), eight = wd(s, 2, 'eight');
  const sum = L(4);
  const end = lineEnd(s, 5);
  const tag = (t: string, start: number) => (
    <span style={{ opacity: ease(f, start, 8), background: INKDOT, color: '#fff', borderRadius: 999, padding: '2px 18px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</span>
  );
  return (
    <>
      <Chart x={CX} y={CY} cw={CW} ch={CH} dsz={24} start={-100} dots={dots} fx={fx} />
      <Legend end={L(5)} rows={LEG.map(([l, b]): [string, number, number] => [l, b, b === 5 ? wd(s, 0, 'sevens') : -99])} />
      <LayerTag b="5" y={215} start={five} end={L(1)} />
      <LayerTag b="6" y={215} start={six} end={L(2)} />
      <LayerTag b="7" y={215} start={seven} end={L(3)} />
      <Chip x={CX} y={742} start={wd(s, 0, 'second')} end={L(2)} color={OK} soft size={48}>2 dots!</Chip>
      <Chip x={CX} y={742} start={eight} end={L(3)} color={RED} soft size={48}>8 sevens = 56 &gt; 50, too much</Chip>
      <Chip x={CX} y={742} start={wd(s, 3, 'three')} end={sum} color={MET} soft size={48}>no amount has 3 dots</Chip>
      {f >= sum && (
        <div style={{ position: 'absolute', left: CX, top: 742, display: 'flex', alignItems: 'center', gap: 18, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ opacity: ease(f, wd(s, 4, 'four'), 8) }}>4</span>{tag('5 sevens', wd(s, 4, 'four'))}
          <span style={{ opacity: ease(f, wd(s, 4, 'two'), 8) }}>+ 2</span>{tag('6 sevens', wd(s, 4, 'two'))}
          <span style={{ opacity: ease(f, wd(s, 4, 'one'), 8) }}>+ 1</span>{tag('7 sevens', wd(s, 4, 'one'))}
          <span style={{ opacity: ease(f, L(5), 8), color: OK }}>= 7</span>
        </div>
      )}
      <ChoiceRow x={1600} y={230} size={56} start={L(5)} vertical greenAt={L(5)} />
      <Confetti x={1700} y={420} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the 35-cent swap ----------
const MX = 1040, MY = 220, MW = 80, MH = 80;
const Sol2: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const sw = wd(s, 1, 'swap');
  const TX = 424, TY = 745;
  const starts = Array.from({ length: 16 }, (_, i) => wd(s, 5, 'zero', 0, i * 1.5));
  const made = ['zero', 'five', 'seven', 'ten', 'twelve', 'fourteen', 'fifteen'];
  const greens: Record<number, number> = {};
  [0, 5, 7, 10, 12, 14, 15].forEach((v, i) => (greens[v] = wd(s, 6, made[i])));
  const fx: Fx[] = [];
  for (let n = 1; n <= 34; n++) fx.push({ n, at: wd(s, 5, 'below'), kind: 'dim' });
  for (let n = 35; n <= 50; n++) fx.push({ n, at: wd(s, 5, 'from'), kind: 'box' });
  const flights = [0, 5, 7, 10, 12, 14, 15].map((v, i) => {
    const start = wd(s, 7, 'add', 0, i * 10);
    fx.push({ n: v + 35, at: start + 24, kind: 'green' });
    const [x0, y0] = tileC(v, 0, TX, TY);
    const [x1, y1] = chartCenter(v + 35, MX, MY, MW, MH);
    return <Fly key={v} x0={x0} y0={y0} x1={x1} y1={y1} start={start} label="+35" />;
  });
  return (
    <>
      {/* L1: the finished chart, 35 ringed, until the stamps come */}
      <Chart x={360} y={CY} cw={CW} ch={CH} dsz={24} start={-100} end={wd(s, 0, 'seven')} dots={fixed([0, 1, 2, 3, 4, 5, 6, 7])} fx={[{ n: 35, at: wd(s, 0, 'thirty-five'), kind: 'box' }]} />
      {/* L1-L2: the two 35s */}
      <Win from={0} to={wd(s, 2, 'no')}>
        <Stamps x={400} y={210} vs={[5, 5, 5, 5, 5, 5, 5]} start={wd(s, 0, 'seven')} spin={Array(7).fill(sw)} />
        <Eq x={1100} y={225} start={wd(s, 0, 'thirty-five', 1)} tex={T`= 35`} size={72} color={OK} />
        <Stamps x={400} y={480} vs={[7, 7, 7, 7, 7]} start={wd(s, 0, 'five')} spin={Array(5).fill(sw)} />
        <Eq x={1100} y={495} start={wd(s, 0, 'thirty-five', 1)} tex={T`= 35`} size={72} color={OK} />
        <Eq x={680} y={345} start={sw} tex={T`\rightleftarrows`} size={90} color={VIO} />
        <Chip x={400} y={700} start={wd(s, 1, 'same')} color={OK} soft size={48}>same amount, new combination</Chip>
      </Win>
      {/* L3: no smaller swap */}
      <Win from={wd(s, 2, 'no')} to={L(3)}>
        {(['seven', 'fourteen', 'twenty-one', 'twenty-eight'] as const).map((w, i) => (
          <div key={w}>
            <Label x={300} y={210 + i * 140} start={wd(s, 2, w)} size={64} weight={900}>{['1 seven = 7', '2 sevens = 14', '3 sevens = 21', '4 sevens = 28'][i]}</Label>
            <Chip x={900} y={205 + i * 140} start={wd(s, 2, "can't", 0, i * 4)} color={RED} soft size={52}>not a multiple of 5</Chip>
          </div>
        ))}
      </Win>
      {/* L4 on: rule card */}
      <Box x={60} y={180} w={940} h={260} start={wd(s, 3, 'rule')} color={OK} />
      <Label x={90} y={195} start={wd(s, 3, 'second')} size={56} weight={900} color={OK}>2nd combination</Label>
      <Eq x={90} y={262} start={wd(s, 3, 'exactly')} tex={T`\Longleftrightarrow`} size={60} color={VIO} />
      <EqSplit x={90} y={340} size={56} parts={[[W('amount −'), wd(s, 3, 'exactly')], [W('35'), wd(s, 3, 'thirty-five')], [W('can be made'), wd(s, 3, 'can')]]} />
      <Chip x={60} y={480} start={wd(s, 4, 'seventy')} end={L(8)} color={MET} soft size={48}>3rd needs 35 + 35 = 70 &gt; 50</Chip>
      <Label x={60} y={716} start={wd(s, 5, 'from')} end={L(8)} size={48}>amount − 35:</Label>
      <Win from={L(5)} to={L(8)}>
        <Tiles x={TX} y={TY - 31} lo={0} hi={15} starts={starts} greens={greens} />
      </Win>
      <Chip x={60} y={590} start={wd(s, 6, 'zero')} end={L(7)} color={OK} soft size={48}>0 = no stamps ✓</Chip>
      <Chip x={60} y={590} start={wd(s, 7, 'seven')} end={L(8)} color={OK} size={56}>7 again</Chip>
      <Chip x={60} y={600} start={wd(s, 8, 'chart')} color={VIO} size={56}>chart too long? use the swap</Chip>
      <Chart x={MX} y={MY} cw={MW} ch={MH} start={wd(s, 5, 'below', 0, -12)} dsz={12} fx={fx} />
      {flights}
    </>
  );
};

// ---------- traps ----------
const TABS = [['A', '6'], ['C', '8'], ['D', '12'], ['E', '15']];
const EMPTY = [1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23];
/** A number for a written list; `circle` rings it red. */
const Num: React.FC<{ x: number; y: number; v: string; start: number; circle?: number; end?: number; toX?: number; toY?: number; move?: number }> = ({ x, y, v, start, circle = INF, end = INF, toX, toY, move = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = toX === undefined ? 0 : ease(f, move, 24);
  return (
    <div style={{ position: 'absolute', left: x + ((toX ?? x) - x) * p, top: y + ((toY ?? y) - y) * p, width: 96, height: 96, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${f >= circle ? RED : 'transparent'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 8) * (toX === undefined ? 1 : 1 - ease(f, move + 22, 8)), color: C.ink }}>{v}</div>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const cases = [[0, L(2)], [L(2), L(4)], [L(4), L(6)], [L(6), INF]];
  const fx: Fx[] = [];
  // A
  [40, 42, 45, 47, 49, 50].forEach((n) => fx.push({ n, at: wd(s, 0, 'forgot'), to: L(2), kind: 'green' }));
  fx.push({ n: 35, at: wd(s, 0, 'thirty-five'), to: L(1), kind: 'red' });
  fx.push({ n: 35, at: wd(s, 1, 'two'), to: L(2), kind: 'green' });
  // C
  TWO.forEach((n) => fx.push({ n, at: wd(s, 3, 'once'), to: L(4), kind: 'green' }));
  // D
  EMPTY.forEach((n, i) => fx.push({ n, at: wd(s, 4, 'empty', 0, i * 3), to: L(6), kind: 'red' }));
  // E
  for (let n = 36; n <= 50; n++) fx.push({ n, at: wd(s, 6, 'every'), to: L(7), kind: 'box' });
  fx.push({ n: 36, at: wd(s, 7, 'thirty-six'), kind: 'red' });
  const fives = wd(s, 2, 'counted'), ringA = wd(s, 2, 'thirty-five'), ringB = wd(s, 2, 'sevens'), row2 = wd(s, 2, 'twice'), merge = wd(s, 3, 'counts');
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
      <Chart x={MX} y={MY} cw={MW} ch={MH} start={0} dsz={12} fx={fx} dots={f >= L(4) ? fixed([0, 1, 2, 3, 4, 5, 6, 7]) : []} />
      {/* A */}
      <Win from={0} to={L(1)}>
        <Label x={95} y={270} start={0} size={64} weight={900} color={RED}>count = 6</Label>
        <Label x={95} y={380} start={wd(s, 0, 'zero')} size={48}>amount − 35: 0 left out</Label>
        <Tiles x={240} y={490} lo={0} hi={7} starts={Array(8).fill(wd(s, 0, 'forgot'))} reds={{ 0: wd(s, 0, 'zero') }} greens={{ 5: wd(s, 0, 'counts'), 7: wd(s, 0, 'counts') }} />
        <Tiles x={240} y={580} lo={8} hi={15} starts={Array(8).fill(wd(s, 0, 'forgot'))} greens={{ 10: wd(s, 0, 'counts'), 12: wd(s, 0, 'counts'), 14: wd(s, 0, 'counts'), 15: wd(s, 0, 'counts') }} />
        <Label x={95} y={700} start={wd(s, 0, 'thirty-five')} size={52} color={RED}>35 itself is missing</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={95} y={270} start={L(1)} size={64} weight={900} color={OK}>35 = two ways</Label>
        <Stamps x={95} y={390} vs={[5, 5, 5, 5, 5, 5, 5]} start={wd(s, 1, 'seven')} gap={3} />
        <Stamps x={95} y={540} vs={[7, 7, 7, 7, 7]} start={wd(s, 1, 'five')} gap={3} />
        <Chip x={95} y={710} start={wd(s, 1, 'two')} color={OK} soft size={52}>35 counts!</Chip>
      </Win>
      {/* C */}
      <Win from={L(2)} to={L(4)}>
        <Label x={95} y={270} start={L(2)} size={64} weight={900} color={RED} end={merge}>count = 8</Label>
        <Label x={95} y={270} start={merge} size={64} weight={900} color={OK}>35 counts once</Label>
        <Label x={95} y={410} start={fives} size={48} color={MET}>fives</Label>
        {['35', '40', '45', '50'].map((v, i) => <Num key={v} x={330 + i * 130} y={390} v={v} start={fives + i * 4} circle={v === '35' ? ringA : INF} />)}
        <Label x={95} y={550} start={row2} size={48} color={MET}>sevens</Label>
        <Num x={330} y={530} v="35" start={row2} circle={ringB} toX={330} toY={390} move={merge} />
        {['42', '49'].map((v, i) => <Num key={v} x={460 + i * 130} y={530} v={v} start={row2 + 4 + i * 4} />)}
        <Label x={95} y={690} start={row2} size={48} color={MET}>and</Label>
        <Num x={330} y={670} v="47" start={row2 + 14} />
      </Win>
      {/* D */}
      <Win from={L(4)} to={L(6)}>
        <Label x={95} y={270} start={L(4)} size={64} weight={900} color={RED}>count = 12</Label>
        <Label x={95} y={390} start={wd(s, 4, 'empty')} size={48}>the empty cells:</Label>
        {EMPTY.map((n, i) => <Num key={n} x={110 + (i % 6) * 135} y={470 + Math.floor(i / 6) * 105} v={`${n}`} start={wd(s, 4, 'empty', 0, i * 3)} />)}
        <Chip x={95} y={715} start={wd(s, 5, 'zero')} color={RED} soft size={52}>0 combinations</Chip>
      </Win>
      {/* E */}
      <Win from={L(6)} to={INF}>
        <Label x={95} y={270} start={L(6)} size={64} weight={900} color={RED}>count = 15</Label>
        <Label x={95} y={390} start={wd(s, 6, 'every')} size={48}>every amount after 35?</Label>
        <Eq x={95} y={500} start={wd(s, 7, 'take')} tex={T`36 - 35 = 1`} size={72} />
        <Chip x={95} y={680} start={wd(s, 7, "can't")} color={RED} soft size={52}>1 cent can't be made</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <Stamp x={760 - SW} y={430 - SH} v={4} sc={2} start={wd(s, 0, 'four')} />
    <Stamp x={1160 - SW} y={430 - SH} v={9} sc={2} start={wd(s, 0, 'nine')} />
    <Label x={960} y={600} center start={wd(s, 0, 'amounts')} size={72} weight={900}>amounts 1 to 60</Label>
    <Chip x={960} y={720} center start={wd(s, 1, 'exactly')} color={TEAL} soft size={60}>exactly two combinations: how many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 170, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Using only 4-cent and 9-cent stamps, for how many of the amounts 1, 2, 3, …, 60 cents are there exactly two different combinations of stamps?
    </div>
    <Stamp x={100} y={560} v={4} sc={1} />
    <Stamp x={260} y={560} v={9} sc={1} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const TX = 122, TY = 300;
  const starts = Array.from({ length: 25 }, (_, i) => wd(s, 1, 'zero', 0, i));
  const rows: { label: string; line: number; vals: number[]; words: string[]; col: string; count: string; countAt: number }[] = [
    { label: '0 nines', line: 2, vals: [0, 4, 8, 12, 16, 20, 24], words: ['zero', 'four', 'eight'], col: TEAL, count: '→ 7', countAt: wd(s, 2, 'seven') },
    { label: '1 nine', line: 3, vals: [9, 13, 17, 21], words: ['nine', 'thirteen', 'seventeen', 'twenty-one'], col: VIO, count: '→ 4', countAt: wd(s, 3, 'four') },
    { label: '2 nines', line: 4, vals: [18, 22], words: ['eighteen', 'twenty-two'], col: AMB, count: '→ 2', countAt: wd(s, 4, 'two', 1) },
  ];
  const times = (r: (typeof rows)[number]) => r.vals.map((_, i) => {
    if (r.label === '1 nine') return wd(s, 3, r.words[i], i === 0 ? 1 : 0);
    if (i < r.words.length) return wd(s, r.line, r.words[i]);
    return wd(s, 2, 'so', 0, (i - 3) * 4);
  });
  const hues: Record<number, [number, string]> = {};
  rows.forEach((r) => times(r).forEach((t, i) => (hues[r.vals[i]] = [t, r.col])));
  const end = lineEnd(s, 6);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Stamps x={300} y={240} vs={Array(9).fill(4)} start={wd(s, 0, 'nine')} gap={3} />
        <Eq x={1200} y={255} start={wd(s, 0, 'thirty-six')} tex={T`= 36`} size={72} color={OK} />
        <Stamps x={300} y={500} vs={Array(4).fill(9)} start={wd(s, 0, 'four')} />
        <Eq x={1200} y={515} start={wd(s, 0, 'thirty-six')} tex={T`= 36`} size={72} color={OK} />
      </Win>
      <Chip x={960} y={160} center start={wd(s, 1, 'seventy-two')} color={RED} soft size={56}>36 + 36 = 72 &gt; 60, too much</Chip>
      <Tiles x={TX} y={TY} lo={0} hi={24} starts={starts} hues={hues} />
      {rows.map((r, k) => {
        const t = times(r);
        const y = 420 + k * 105;
        return (
          <div key={r.label}>
            <Label x={122} y={y + 8} start={t[0]} size={56} weight={900} color={r.col}>{r.label}:</Label>
            <Seq x={400} y={y + 8} color={r.col} items={r.vals.map((v, i): [string, number] => [`${v}`, t[i]])} />
            <Label x={1250} y={y + 8} start={r.countAt} size={56} weight={900} color={r.col}>{r.count}</Label>
          </div>
        );
      })}
      <EqSplit x={122} y={750} size={72} parts={[[T`7`, wd(s, 5, 'seven')], [T`+ \; 4`, wd(s, 5, 'four')], [T`+ \; 2`, wd(s, 5, 'two')], [T`= 13`, L(6)]]} lastColor={OK} />
      <Chip x={1440} y={740} center start={L(6)} color={OK} size={64}>13 amounts</Chip>
      <Confetti x={1440} y={700} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <Label x={960} y={160} center w={1700} start={wd(s, 0, 'two')} size={60} weight={900}>Two ways to make one amount differ by swaps</Label>
    <Win from={0} to={at(s, 2)}>
      <Stamps x={160} y={330} vs={[5, 5, 5, 5, 5, 5, 5]} start={wd(s, 0, 'seven')} gap={3} />
      <Eq x={900} y={325} start={wd(s, 0, 'for')} tex={T`\rightleftarrows`} size={90} color={VIO} />
      <Stamps x={1150} y={330} vs={[7, 7, 7, 7, 7]} start={wd(s, 0, 'five')} gap={3} />
      <Box x={260} y={530} w={1400} h={220} start={wd(s, 1, 'room')} color={OK} />
      <EqSplit x={960} y={560} center size={60} parts={[[W('one swap away'), wd(s, 1, 'one')], [W('→'), wd(s, 1, 'take')]]} />
      <EqSplit x={960} y={650} center size={60} color={OK} parts={[[W('count what can still be made'), wd(s, 1, 'count')]]} />
    </Win>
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): an envelope with one 5¢ and one 7¢ stamp and a "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Double', <span key="u" style={{ color: RED }}>Postage?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 20, top: 70, width: 620, height: 440, boxSizing: 'border-box', background: '#fff', border: '6px solid #cfd4e2', borderRadius: 28, boxShadow: '0 12px 30px rgba(30,40,80,0.15)' }}>
        <svg width="608" height="428" viewBox="0 0 608 428"><path d="M0 0 L304 210 L608 0" fill="none" stroke="#cfd4e2" strokeWidth="6" /></svg>
      </div>
      <Stamp x={70} y={220} v={5} sc={1.9} start={-99} />
      <Stamp x={380} y={220} v={7} sc={1.9} start={-99} />
      <div style={{ position: 'absolute', left: 265, top: 10, background: AMB, color: '#fff', borderRadius: 999, width: 130, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-6deg)' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
