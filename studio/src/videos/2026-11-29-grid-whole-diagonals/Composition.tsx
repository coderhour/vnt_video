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

export const SLUG = '2026-11-29-grid-whole-diagonals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // teal
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GRID = '#333333';
const NEU = '#e8eaf1';
const GREY = '#9aa3b5';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (words.json: whisper words snapped to the WAV's pauses). */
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
const steps = (n: number, t0: number, t1: number) => range(n).map((k) => Math.round(t0 + (n > 1 ? (k * (t1 - t0)) / (n - 1) : 0)));


// ---------- text building blocks ----------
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
/** Parts of one row on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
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

/** A KaTeX piece that gets a red strike through it from `at`. */
const Struck: React.FC<{ tex: string; at: number; size?: number }> = ({ tex, at: a, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <Tex tex={tex} size={size} color={f >= a ? RED : C.ink} />
      <span style={{ position: 'absolute', left: -6, top: '52%', width: `${ease(f, a, 12) * 112}%`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />
    </span>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Two crossing bars (a cross mark) centred on x, y, in HTML. */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string }> = ({ x, y, start, end = INF, size = 56, color = GREY }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 8);
  return (
    <svg width={size} height={size} style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: p * (1 - ease(f, end - 7, 7)) }}>
      <line x1={6} y1={6} x2={size - 6} y2={size - 6} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <line x1={size - 6} y1={6} x2={6} y2={size - 6} stroke={color} strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the grid ----------
const GridFig: React.FC<{ x: number; y: number; cell: number; cols?: number; rows?: number; start?: number; end?: number; children?: React.ReactNode }> = ({
  x, y, cell, cols = 8, rows = 6, start = 0, end = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = cols * cell;
  const h = rows * cell;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <rect x={0} y={0} width={w} height={h} fill="#fbfcff" />
        {range(cols + 1).map((i) => <line key={`v${i}`} x1={i * cell} y1={0} x2={i * cell} y2={h} stroke={GRID} strokeWidth={i === 0 || i === cols ? 4 : 3} opacity={i === 0 || i === cols ? 1 : 0.4} />)}
        {range(rows + 1).map((i) => <line key={`h${i}`} x1={0} y1={i * cell} x2={w} y2={i * cell} stroke={GRID} strokeWidth={i === 0 || i === rows ? 4 : 3} opacity={i === 0 || i === rows ? 1 : 0.4} />)}
        {children}
      </svg>
    </div>
  );
};

/** A rectangle on grid points (gx, gy, w, h in cells), drawn inside a GridFig's svg. */
const Rc: React.FC<{ c: number; gx: number; gy: number; w: number; h: number; color: string; start: number; end?: number; fill?: number; dash?: boolean; sw?: number }> = ({
  c, gx, gy, w, h, color, start, end = INF, fill = 0.14, dash = false, sw = 8,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 6, 6));
  return <rect x={gx * c} y={gy * c} width={w * c} height={h * c} fill={color} fillOpacity={fill * o} stroke={color} strokeWidth={sw} strokeDasharray={dash ? '16 11' : undefined} strokeOpacity={o} />;
};
/** The lower-left half of a rectangle: one of the two right triangles. */
const Half: React.FC<{ c: number; gx: number; gy: number; w: number; h: number; color: string; start: number; end?: number }> = ({ c, gx, gy, w, h, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 6, 6));
  const p = [[gx, gy], [gx, gy + h], [gx + w, gy + h]].map(([a, b]) => `${a * c},${b * c}`).join(' ');
  return <polygon points={p} fill={color} fillOpacity={0.4 * o} />;
};
/** A dashed diagonal from the top-left to the bottom-right corner, drawn corner to corner. */
const Dg: React.FC<{ c: number; gx: number; gy: number; w: number; h: number; color: string; start: number; end?: number; dur?: number; sw?: number }> = ({
  c, gx, gy, w, h, color, start, end = INF, dur = 20, sw = 7,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={gx * c} y1={gy * c} x2={(gx + w * p) * c} y2={(gy + h * p) * c} stroke={color} strokeWidth={sw} strokeDasharray="16 11" strokeLinecap="round" opacity={1 - ease(f, end - 6, 6)} />;
};
/** One shape stepping from grid point to grid point (never in between), leaving faint ghosts. */
const Steps: React.FC<{ c: number; pos: [number, number][]; w: number; h: number; color: string; times: number[]; end?: number }> = ({ c, pos, w, h, color, times, end = INF }) => {
  const f = useCurrentFrame();
  if (f < times[0] || f >= end) return null;
  let cur = 0;
  times.forEach((t, k) => { if (f >= t) cur = k; });
  const o = 1 - ease(f, end - 6, 6);
  return (
    <>
      {pos.slice(0, cur).map(([gx, gy], k) => (
        <rect key={k} x={gx * c} y={gy * c} width={w * c} height={h * c} fill={color} fillOpacity={0.12 * o} />
      ))}
      <rect x={pos[cur][0] * c} y={pos[cur][1] * c} width={w * c} height={h * c} fill={color} fillOpacity={0.2 * o} stroke={color} strokeWidth={8} strokeOpacity={o} />
    </>
  );
};
const across = (n: number, y = 0): [number, number][] => range(n).map((k) => [k, y]);
const down = (n: number, x = 0): [number, number][] => range(n).map((k) => [x, k]);

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The figure is a grid of unit squares, {mk(m1, '8 across and 6 down')}. How many {mk(m2, 'rectangles with sides on the grid lines')} have a {mk(m3, 'diagonal whose length is a whole number')}?
    </div>
  );
};
const CHOICES = ['19', '21', '38', '39', '40'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- square-number tiles ----------
const SQ = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100];
const Tiles: React.FC<{ vals: number[]; x: number; y: number; tw: number; th: number; gap: number; size: number; starts: number[]; green?: Record<number, number>; xs?: Record<number, number>; start?: number; end?: number }> = ({
  vals, x, y, tw, th, gap, size, starts, green = {}, xs = {}, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: 1 - ease(f, end - 7, 7) }}>
      {vals.map((v, i) => {
        if (f < starts[i]) return null;
        const g = green[i] !== undefined && f >= green[i];
        const gp = g ? Math.min(1.12, pop(f, green[i])) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: i * (tw + gap), top: 0, width: tw, height: th, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
            background: g ? OK : NEU, color: g ? '#fff' : C.ink, border: `5px solid ${g ? OK : '#cfd4e2'}`, opacity: ease(f, starts[i], 8) * (xs[i] !== undefined && f >= xs[i] && !g ? 0.55 : 1), transform: `scale(${gp})` }}>
            {v}
            {xs[i] !== undefined && !g && <Cross x={tw / 2} y={th / 2} start={xs[i]} size={64} />}
          </div>
        );
      })}
    </div>
  );
};

/** A right triangle with legs a (across) and b (up), unit px, labels fading in at their words. */
const Tri: React.FC<{ x: number; y: number; a: number; b: number; u: number; start: number; end?: number; labs: [number, number, number] }> = ({ x, y, a, b, u, start, end = INF, labs }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W = a * u;
  const H = b * u;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const lab = (t: string, at_: number, left: number, top: number) => (
    <div style={{ position: 'absolute', left, top, fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, at_, 8) }}>{t}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: H, opacity: o }}>
      <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <polygon points={`0,${H} ${W},${H} 0,0`} fill={VIO} fillOpacity={0.16} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
        <polyline points={`0,${H - 26} 26,${H - 26} 26,${H}`} fill="none" stroke={VIO} strokeWidth={5} />
      </svg>
      {lab(String(b), labs[0], -62, H / 2 - 32)}
      {lab(String(a), labs[1], W / 2 - 20, H + 6)}
      {lab(String(Math.round(Math.hypot(a, b))), labs[2], W / 2 + 14, H / 2 - 74)}
    </div>
  );
};

const ruler = (f: number) => 30 * Math.sin(f / 9);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = 90;
  const gx0 = 600;
  const gy0 = 180;
  const A: [number, number] = [gx0 + 1 * c, gy0 + 1 * c];
  const Bp: [number, number] = [gx0 + 4 * c, gy0 + 3 * c];
  const ang = (Math.atan2(Bp[1] - A[1], Bp[0] - A[0]) * 180) / Math.PI;
  const len = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]);
  const mid = [(A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2];
  const rs = wf(scene, 0, 'corner-to-corner', 0, 10);
  const dgAt = wf(scene, 0, 'corner-to-corner');
  return (
    <>
      <GridFig x={gx0} y={gy0} cell={c}>
        <Rc c={c} gx={1} gy={1} w={3} h={2} color={VIO} start={wf(scene, 0, 'rectangle')} />
        <Dg c={c} gx={1} gy={1} w={3} h={2} color={GRID} start={dgAt} dur={26} />
      </GridFig>
      {f >= rs && (
        <div style={{ position: 'absolute', left: mid[0] - len / 2 + 30 + ruler(f), top: mid[1] - 80, width: len, height: 46, transform: `rotate(${ang}deg)`, opacity: ease(f, rs, 10), borderRadius: 8, background: '#f7e3a1', border: '3px solid #c9a227',
          backgroundImage: 'repeating-linear-gradient(to right, #8a6d1a 0 3px, transparent 3px 30px)', backgroundSize: '100% 46%', backgroundRepeat: 'no-repeat', backgroundPosition: 'bottom' }} />
      )}
      {f >= dgAt + 22 && (
        <div style={{ position: 'absolute', left: mid[0] + 8, top: mid[1] + 10, width: 80, height: 80, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, dgAt + 22)})`, boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>?</div>
      )}
      <Chip x={960} y={745} center start={wf(scene, 0, 'guess')} color={VIO} size={60}>How many?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const c = 90 - 30 * k;
  const pulses = CHOICES.map((_, i) => wf(scene, 3, ['nineteen', 'twenty-one', 'thirty-eight', 'thirty-nine', 'forty'][i]));
  return (
    <>
      <GridFig x={600 - 480 * k} y={180 + 90 * k} cell={c}>
        <Rc c={c} gx={1} gy={1} w={3} h={2} color={VIO} start={0} end={22} />
      </GridFig>
      <Label x={360} y={205} start={wf(scene, 1, 'eight')} size={52} color={GRN}>8</Label>
      <Label x={52} y={420} start={wf(scene, 1, 'six')} size={52} color={GRN}>6</Label>
      <QCard x={700} y={190} w={1160} m1={wf(scene, 1, 'eight across')} m2={wf(scene, 2, 'rectangles')} m3={wf(scene, 2, 'diagonal')} />
      <ChoiceRow x={700} y={610} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const c = 48;
  const gx = 200;
  const gy = 540;
  const little = wf(scene, 0, 'little square');
  const up = wf(scene, 0, 'up to');
  const whole = wf(scene, 0, 'whole grid');
  const L1 = at(scene, 1);
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={410} size={48} />
      <GridFig x={gx} y={gy} cell={c} start={little - 10}>
        <Rc c={c} gx={0} gy={0} w={1} h={1} color={AMB} start={little} end={up} fill={0.3} />
        <Rc c={c} gx={0} gy={0} w={8} h={6} color={AMB} start={whole} end={L1} fill={0.12} />
        <Rc c={c} gx={1} gy={1} w={3} h={2} color={VIO} start={wf(scene, 1, 'diagonal')} />
        <Dg c={c} gx={1} gy={1} w={3} h={2} color={GRID} start={wf(scene, 1, 'corner')} dur={30} />
      </GridFig>
      <Chip x={700} y={620} start={wf(scene, 1, 'whole number')} color={VIO} soft size={56}>whole number?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={170} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: hunt with square numbers ----------
const Squares: SceneComponent = ({ scene }) => {
  const c = 50;
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => at(scene, i));
  const px = 640;
  const tileAt = (name: string, nth = 0) => wf(scene, 3, name, 0, 0, nth);
  const starts = [tileAt('one'), tileAt('four'), tileAt('nine'), tileAt('sixteen'), tileAt('twenty-five'), tileAt('thirty-six'), tileAt('forty-nine'), tileAt('sixty-four'), tileAt('eighty-one'), tileAt('one hundred', 1)];
  starts[0] = wf(scene, 3, 'one', 0, 0, 1);
  const gY = 640;
  const xsAt = wf(scene, 8, 'sixty-four');
  const xs: Record<number, number> = { 6: wf(scene, 8, 'none') };
  [0, 1, 2, 3, 5, 7, 8].forEach((idx, j) => { xs[idx] = xsAt + j * 6; });
  const hundred5 = wf(scene, 6, 'one hundred');
  return (
    <>
      {/* the small grid: sample rectangle, whole-grid outline, then a 2 x 2 square */}
      <GridFig x={100} y={200} cell={c}>
        <Rc c={c} gx={1} gy={1} w={3} h={2} color={VIO} start={4} end={L[2]} />
        <Dg c={c} gx={1} gy={1} w={3} h={2} color={GRID} start={wf(scene, 0, 'diagonal')} end={L[2]} dur={20} sw={6} />
        <Half c={c} gx={1} gy={1} w={3} h={2} color={VIO} start={wf(scene, 0, 'two right')} end={L[2]} />
        <Rc c={c} gx={0} gy={0} w={8} h={6} color={AMB} start={wf(scene, 2, 'rectangle')} end={L[4]} fill={0.12} />
        <Rc c={c} gx={1} gy={1} w={2} h={2} color={RED} start={wf(scene, 9, 'square shape')} />
        <Dg c={c} gx={1} gy={1} w={2} h={2} color={GRID} start={wf(scene, 9, 'diagonal')} dur={20} sw={6} />
      </GridFig>
      {/* L1 */}
      <Label x={px} y={205} start={wf(scene, 0, 'two right')} end={L[1]} center={false} color={VIO}>2 right triangles</Label>
      {/* L2 */}
      <Label x={px} y={205} start={wf(scene, 1, 'pythagoras')} end={L[3]} center={false} color={VIO}>Pythagoras</Label>
      <EqSplit x={px} y={275} end={L[3]} parts={[[T`\text{width}^2`, wf(scene, 1, 'width')], [T`+\ \text{height}^2`, wf(scene, 1, 'height')], [T`=\ \text{diagonal}^2`, wf(scene, 1, 'equals')]]} />
      {/* L3 */}
      <EqSplit x={px} y={400} end={L[3]} parts={[[T`8^2 + 6^2`, wf(scene, 2, 'eight')], [T`=\ 64 + 36`, wf(scene, 2, 'sixty-four')], [T`=\ 100`, wf(scene, 2, 'one hundred')]]} />
      <EqSplit x={px} y={485} end={L[3]} parts={[[T`\text{diagonal}\ \le`, wf(scene, 2, 'diagonal')], [T`10`, wf(scene, 2, 'ten')]]} />
      {/* L4-L9: the strip */}
      <Tiles vals={SQ} x={156} y={gY} tw={150} th={110} gap={12} size={56} starts={starts} green={{ 4: L[5], 9: L[6] }} xs={xs} start={L[3]} end={L[9] + 2000} />
      {/* L5 */}
      <Chip x={960} y={520} center start={wf(scene, 4, 'two smaller squares')} end={L[5]} color={VIO} soft size={52}>= two smaller squares added?</Chip>
      {/* L6 */}
      <EqSplit x={px} y={250} end={L[6]} parts={[[T`25`, wf(scene, 5, 'twenty-five')], [T`=\ 9`, wf(scene, 5, 'nine')], [T`+\ 16`, wf(scene, 5, 'sixteen')]]} />
      <Tri x={1330} y={230} a={4} b={3} u={44} start={wf(scene, 5, 'sides')} end={L[6]} labs={[wf(scene, 5, 'three'), wf(scene, 5, 'four'), wf(scene, 5, 'five')]} />
      {/* L7 */}
      <EqSplit x={px} y={250} end={L[7]} parts={[[T`100`, hundred5], [T`=\ 36`, wf(scene, 6, 'thirty-six')], [T`+\ 64`, wf(scene, 6, 'sixty-four')]]} />
      <Tri x={1230} y={210} a={8} b={6} u={32} start={wf(scene, 6, 'sides')} end={L[7]} labs={[wf(scene, 6, 'six'), wf(scene, 6, 'eight'), wf(scene, 6, 'ten')]} />
      {/* L8 */}
      <EqSplit x={px} y={230} end={L[8]} parts={[[T`49\ -`, wf(scene, 7, 'forty-nine')], [T`(1, 4, 9, 16, 25, 36)`, wf(scene, 7, 'smaller')]]} />
      <EqSplit x={px} y={335} end={L[8]} parts={[
        [T`\rightarrow\ 48,`, wf(scene, 7, 'forty-eight')], [T`45,`, wf(scene, 7, 'forty-five')], [T`40,`, wf(scene, 7, 'forty', 0, 0, 0)],
        [T`33,`, wf(scene, 7, 'thirty-three')], [T`24,`, wf(scene, 7, 'twenty-four')], [T`13`, wf(scene, 7, 'thirteen')]]} />
      {/* L9 */}
      <Chip x={px} y={250} start={wf(scene, 8, 'two side pairs')} end={L[9]} color={GRN} soft size={56}>only 3 &amp; 4, and 6 &amp; 8</Chip>
      {/* L10 */}
      <Chip x={px} y={250} start={wf(scene, 9, 'never')} color={RED} size={60}>never whole</Chip>
    </>
  );
};

// ---------- solution 1: turn each pair ----------
const Turn: SceneComponent = ({ scene }) => {
  const c = 60;
  const L1 = at(scene, 1);
  const t3 = wf(scene, 0, 'three wide');
  const t4 = wf(scene, 0, 'four wide');
  const w8 = wf(scene, 1, 'eight wide');
  const w6 = wf(scene, 1, 'six wide');
  return (
    <>
      <GridFig x={120} y={260} cell={c}>
        <Rc c={c} gx={0} gy={0} w={3} h={4} color={GRN} start={t3} end={t4} />
        <Rc c={c} gx={0} gy={0} w={3} h={4} color={GRN} start={t4} end={L1} fill={0.04} sw={4} />
        <Rc c={c} gx={4} gy={0} w={4} h={3} color={VIO} start={t4} end={L1} />
        <Rc c={c} gx={0} gy={0} w={8} h={6} color={AMB} start={w8} fill={0.18} />
        <Rc c={c} gx={0} gy={0} w={6} h={8} color={RED} start={w6} dash fill={0.05} sw={7} />
      </GridFig>
      <Cross x={120 + 3 * c} y={260 + 7 * c} start={w6 + 8} size={72} color={RED} />
      <Chip x={720} y={260} start={t3} color={GRN} soft size={52}>3 wide × 4 tall ✓</Chip>
      <Chip x={720} y={355} start={t4} color={VIO} soft size={52}>4 wide × 3 tall ✓</Chip>
      <Chip x={720} y={470} start={w8} color={AMB} soft size={52}>8 wide × 6 tall ✓</Chip>
      <Chip x={720} y={565} start={w6} color={RED} soft size={52}>6 wide × 8 tall ✗</Chip>
      <Chip x={720} y={655} start={wf(scene, 1, 'six down')} color={RED} size={52}>only 6 down</Chip>
    </>
  );
};

// ---------- solution 1: count the spots ----------
const Count: SceneComponent = ({ scene }) => {
  const c = 60;
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const px = 700;
  const aS = wf(scene, 1, 'across', 0, 4);
  const dS = wf(scene, 1, 'down');
  const a2S = wf(scene, 3, 'four-wide', 0, 6);
  const d2S = wf(scene, 4, 'down', 0, 4);
  const done = lineEnd(scene, 6);
  return (
    <>
      <GridFig x={120} y={230} cell={c}>
        <Rc c={c} gx={0} gy={0} w={3} h={4} color={GRN} start={wf(scene, 0, 'three-wide')} end={aS} />
        <Steps c={c} pos={across(6)} w={3} h={4} color={GRN} times={steps(6, aS, wf(scene, 1, 'six spots'))} end={dS} />
        <Steps c={c} pos={down(3)} w={3} h={4} color={GRN} times={steps(3, dS, wf(scene, 1, 'three spots'))} end={L[3]} />
        <Rc c={c} gx={0} gy={0} w={4} h={3} color={VIO} start={a2S - 12} end={a2S} />
        <Steps c={c} pos={across(5)} w={4} h={3} color={VIO} times={steps(5, a2S, wf(scene, 3, 'five spots'))} end={d2S} />
        <Steps c={c} pos={down(4)} w={4} h={3} color={VIO} times={steps(4, d2S, wf(scene, 4, 'four spots'))} end={L[5]} />
        <Rc c={c} gx={0} gy={0} w={8} h={6} color={AMB} start={wf(scene, 5, 'whole grid')} end={L[6]} fill={0.2} />
      </GridFig>
      <Chip x={px} y={205} start={wf(scene, 0, 'three-wide')} end={L[3]} color={GRN} soft size={52}>3 wide × 4 tall</Chip>
      <Chip x={px} y={205} start={wf(scene, 3, 'four-wide')} end={L[5]} color={VIO} soft size={52}>4 wide × 3 tall</Chip>
      {/* L2 */}
      <EqSplit x={px} y={300} end={L[3]} parts={[[T`\text{across:}`, wf(scene, 1, 'across')], [T`8`, wf(scene, 1, 'eight')], [T`-\ 3`, wf(scene, 1, 'three')], [T`+\ 1`, wf(scene, 1, 'one')], [T`=\ 6`, wf(scene, 1, 'six spots')]]} />
      <EqSplit x={px} y={385} end={L[3]} parts={[[T`\text{down:}`, dS], [T`6`, wf(scene, 1, 'six', 0, 0, 1)], [T`-\ 4`, wf(scene, 1, 'four')], [T`+\ 1`, wf(scene, 1, 'one', 0, 0, 1)], [T`=\ 3`, wf(scene, 1, 'three spots')]]} />
      {/* L3 */}
      <EqSplit x={px} y={480} parts={[[T`6`, wf(scene, 2, 'six')], [T`\times\ 3`, wf(scene, 2, 'three')], [T`=\ 18`, wf(scene, 2, 'eighteen')]]} color={GRN} />
      {/* L4 and L5 */}
      <EqSplit x={px} y={300} end={L[5]} parts={[[T`\text{across:}`, wf(scene, 3, 'eight')], [T`8`, wf(scene, 3, 'eight')], [T`-\ 4`, wf(scene, 3, 'four')], [T`+\ 1`, wf(scene, 3, 'one', 0, 0, 1)], [T`=\ 5`, wf(scene, 3, 'five')]]} />
      <EqSplit x={px} y={385} end={L[5]} parts={[[T`\text{down:}`, d2S], [T`6`, wf(scene, 4, 'six')], [T`-\ 3`, wf(scene, 4, 'three')], [T`+\ 1`, wf(scene, 4, 'one')], [T`=\ 4`, wf(scene, 4, 'four', 0, 0, 0)]]} />
      <EqSplit x={px} y={570} parts={[[T`5`, wf(scene, 4, 'five')], [T`\times\ 4`, wf(scene, 4, 'four', 0, 0, 1)], [T`=\ 20`, wf(scene, 4, 'twenty')]]} color={VIO} />
      {/* L6 */}
      <EqSplit x={px} y={300} parts={[[T`\text{whole grid:}`, wf(scene, 5, 'whole grid')], [T`1`, wf(scene, 5, 'once')]]} color={AMB} />
      <EqSplit x={px} y={660} lastColor={OK} parts={[[T`18`, wf(scene, 5, 'eighteen')], [T`+\ 20`, wf(scene, 5, 'twenty')], [T`+\ 1`, wf(scene, 5, 'one')], [T`=`, wf(scene, 5, 'gives')], [T`\mathbf{39}`, wf(scene, 6, 'thirty-nine')]]} />
      {/* L7 */}
      <ChoiceRow x={700} y={755} size={48} start={L[6]} greenAt={wf(scene, 6, 'thirty-nine')} />
      <Confetti x={1500} y={560} start={wf(scene, 6, 'thirty-nine')} seed={39} />
      <Chime start={done} />
    </>
  );
};

// ---------- solution 2: famous right triangles ----------
const TriCard: React.FC<{ x: number; y: number; a: number; b: number; c3: number; color: string; starts: [number, number, number]; cardAt: number; mult?: [string, number]; tag?: [string, number] }> = ({
  x, y, a, b, c3, color, starts, cardAt, mult, tag,
}) => {
  const f = useCurrentFrame();
  if (f < cardAt) return null;
  const u = 100 / Math.max(a, b);
  const nums = [Math.min(a, b), Math.max(a, b), c3];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 780, height: 250, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, cardAt, 8), transform: `scale(${0.96 + 0.04 * ease(f, cardAt, 10)})` }}>
      <svg width={150} height={150} style={{ position: 'absolute', left: 40, top: 50 }}>
        <polygon points={`0,${b * u + 20} ${a * u},${b * u + 20} 0,${20}`} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: 230, top: 28, display: 'flex', gap: 16, fontSize: 72, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
        {nums.map((n, i) => (
          <span key={i} style={{ opacity: ease(f, starts[i], 8), transform: `translateY(${(1 - ease(f, starts[i], 10)) * 12}px)` }}>{n}{i < 2 ? <span style={{ color: C.muted, marginLeft: 16 }}>·</span> : null}</span>
        ))}
      </div>
      {mult && f >= mult[1] && (
        <div style={{ position: 'absolute', right: 28, top: 26, background: color, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, mult[1])})` }}>{mult[0]}</div>
      )}
      {tag && f >= tag[1] && (
        <div style={{ position: 'absolute', left: 230, top: 150, fontSize: 50, fontWeight: 900, color, opacity: ease(f, tag[1], 8), whiteSpace: 'nowrap' }}>{tag[0]}</div>
      )}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => (
  <>
    <TriCard x={100} y={190} a={4} b={3} c3={5} color={OK} cardAt={wf(scene, 0, 'three four five')} starts={[wf(scene, 0, 'three four five'), wf(scene, 0, 'three four five', 1), wf(scene, 0, 'three four five', 2)]} />
    <TriCard x={1040} y={190} a={8} b={6} c3={10} color={OK} cardAt={wf(scene, 1, 'double')} mult={['× 2', wf(scene, 1, 'double')]} starts={[wf(scene, 1, 'six'), wf(scene, 1, 'eight'), wf(scene, 1, 'ten')]} />
    <TriCard x={100} y={470} a={12} b={9} c3={15} color={RED} cardAt={wf(scene, 1, 'triple')} mult={['× 3', wf(scene, 1, 'triple')]} starts={[wf(scene, 1, 'nine'), wf(scene, 1, 'twelve'), wf(scene, 1, 'fifteen')]} tag={['9 > 8: too wide', wf(scene, 1, 'too wide')]} />
    <TriCard x={1040} y={470} a={12} b={5} c3={13} color={RED} cardAt={wf(scene, 2, 'five twelve thirteen')} starts={[wf(scene, 2, 'five twelve thirteen'), wf(scene, 2, 'five twelve thirteen', 1), wf(scene, 2, 'five twelve thirteen', 2)]} tag={['12: too long', wf(scene, 2, 'too long')]} />
    <Chip x={100} y={745} start={wf(scene, 3, 'pick')} color={GRN} size={54}>Know your triangles? Fast!</Chip>
    <Chip x={980} y={745} start={wf(scene, 3, 'safety net')} color={VIO} soft size={50}>safety net: the square list</Chip>
  </>
);

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; dimAt: number; children: React.ReactNode }> = ({ x, y, start, dimAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 310, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - 0.55 * ease(f, dimAt, 12)), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {children}
    </div>
  );
};
const Head: React.FC<{ letter: string; value: string; start: number; strike: number }> = ({ letter, value, start, strike }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 28, top: 18, display: 'flex', alignItems: 'center', gap: 16, fontSize: 64, fontWeight: 900, opacity: ease(f, start, 8) }}>
      <span style={{ background: RED, color: '#fff', borderRadius: 14, padding: '0 22px' }}>{letter}</span>
      <span style={{ position: 'relative' }}>
        {value}
        <span style={{ position: 'absolute', left: -8, top: '52%', width: `${ease(f, strike, 12) * 118}%`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />
      </span>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = (i: number) => lineEnd(scene, i) - 8;
  const mc = 24;
  const fx = 640;
  const fy = 70;
  const pos = [[50, 190], [970, 190], [50, 520], [970, 520]];
  return (
    <>
      {/* C 38 */}
      <TCard x={pos[0][0]} y={pos[0][1]} start={L[0]} dimAt={L[1]}>
        <Head letter="C" value="38" start={wf(scene, 0, 'thirty-eight')} strike={end(0)} />
        <EqSplit x={28} y={130} parts={[[T`18`, wf(scene, 0, 'eighteen')], [T`+\ 20`, wf(scene, 0, 'twenty')], [T`=\ 38`, wf(scene, 0, 'twenty', 0, 14)]]} color={RED} />
        <GridFig x={fx} y={fy} cell={mc} start={wf(scene, 0, 'whole grid')}>
          <Rc c={mc} gx={0} gy={0} w={8} h={6} color={OK} start={wf(scene, 0, 'whole grid')} fill={0.2} sw={6} />
          <Dg c={mc} gx={0} gy={0} w={8} h={6} color={OK} start={wf(scene, 0, 'diagonal')} dur={20} sw={6} />
        </GridFig>
        <Label x={fx + 96} y={fy - 52} start={wf(scene, 0, 'ten')} size={52} color={OK}>10</Label>
        <Chip x={fx - 120} y={225} start={wf(scene, 0, 'forgot')} color={OK} size={50}>forgot me!</Chip>
      </TCard>
      {/* A 19 */}
      <TCard x={pos[1][0]} y={pos[1][1]} start={L[1]} dimAt={L[2]}>
        <Head letter="A" value="19" start={wf(scene, 1, 'nineteen')} strike={end(1)} />
        <EqSplit x={28} y={130} parts={[[T`18`, wf(scene, 1, 'eighteen')], [T`+\ 1`, wf(scene, 1, 'one')], [T`=\ 19`, wf(scene, 1, 'one', 0, 14)]]} color={RED} />
        <GridFig x={fx} y={fy} cell={mc} start={wf(scene, 1, 'missed')}>
          <Rc c={mc} gx={0} gy={0} w={4} h={3} color={OK} start={wf(scene, 1, 'four-wide')} fill={0.3} sw={6} />
        </GridFig>
        <Label x={28} y={225} start={wf(scene, 1, 'three-tall')} center={false} size={50} color={OK}>4 wide × 3 tall</Label>
        <Chip x={fx - 30} y={225} start={wf(scene, 1, 'missed')} color={OK} size={50}>missed</Chip>
      </TCard>
      {/* B 21 */}
      <TCard x={pos[2][0]} y={pos[2][1]} start={L[2]} dimAt={L[3]}>
        <Head letter="B" value="21" start={wf(scene, 2, 'twenty-one')} strike={end(2)} />
        <EqSplit x={28} y={130} parts={[[T`20`, wf(scene, 2, 'twenty')], [T`+\ 1`, wf(scene, 2, 'one')], [T`=\ 21`, wf(scene, 2, 'one', 0, 14)]]} color={RED} />
        <GridFig x={fx} y={fy} cell={mc} start={wf(scene, 2, 'missing')}>
          <Rc c={mc} gx={0} gy={0} w={3} h={4} color={OK} start={wf(scene, 2, 'three-wide')} fill={0.3} sw={6} />
        </GridFig>
        <Label x={28} y={225} start={wf(scene, 2, 'four-tall')} center={false} size={50} color={OK}>3 wide × 4 tall</Label>
        <Chip x={fx - 30} y={225} start={wf(scene, 2, 'missing')} color={OK} size={50}>missed</Chip>
      </TCard>
      {/* E 40 */}
      <TCard x={pos[3][0]} y={pos[3][1]} start={L[3]} dimAt={INF}>
        <Head letter="E" value="40" start={wf(scene, 3, 'forty')} strike={end(4)} />
        <EqSplit x={28} y={98} size={56} parts={[[T`18 + 20 + 1`, wf(scene, 3, 'counted')], [T`+`, wf(scene, 3, 'counted')], [<Struck key="s" tex={T`1`} at={wf(scene, 4, 'one single')} />, wf(scene, 3, 'counted')], [T`=\ 40`, wf(scene, 3, 'counted', 0, 10)]]} />
        <Label x={28} y={170} start={wf(scene, 3, 'eight by six')} center={false} size={50} color={AMB}>8 wide × 6 tall</Label>
        <Label x={28} y={222} start={wf(scene, 3, 'six by eight')} center={false} size={50} color={RED}>6 wide × 8 tall</Label>
        <GridFig x={700} y={120} cell={18} start={wf(scene, 3, 'whole grid')}>
          <Rc c={18} gx={0} gy={0} w={8} h={6} color={AMB} start={wf(scene, 3, 'eight by six')} fill={0.2} sw={6} />
          <Rc c={18} gx={0} gy={0} w={6} h={8} color={RED} start={wf(scene, 4, 'six wide')} dash fill={0.08} sw={5} />
        </GridFig>
        <Cross x={700 + 54} y={120 + 7.4 * 18} start={wf(scene, 4, 'doesn\'t')} size={32} color={RED} />
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const c = 70;
  const gx = 715;
  const gy = 270;
  return (
    <>
      <GridFig x={gx} y={gy} cell={c} cols={7} rows={5} start={wf(scene, 0, 'grid')} />
      <Label x={gx + 245} y={gy - 70} start={wf(scene, 0, 'seven')} size={56} color={GRN}>7</Label>
      <Label x={gx - 55} y={gy + 140} start={wf(scene, 0, 'five')} size={56} color={GRN}>5</Label>
      <Chip x={960} y={680} center start={wf(scene, 1, 'how many')} color={VIO} size={64}>How many?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 170, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      A grid of unit squares is 7 across and 5 down. How many rectangles on its lines have a whole-number diagonal?
    </div>
    <GridFig x={140} y={500} cell={56} cols={7} rows={5} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const c = 60;
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const px = 640;
  const a1 = wf(scene, 2, 'three wide', 0, 8);
  const d1 = wf(scene, 2, 'two down');
  const a2 = wf(scene, 3, 'four wide', 0, 8);
  const d2 = wf(scene, 3, 'three down');
  const tv = [1, 4, 9, 16, 25, 36, 49, 64];
  const xs: Record<number, number> = {};
  [0, 1, 2, 3, 5, 6, 7].forEach((idx, j) => { xs[idx] = wf(scene, 1, 'only') + 8 + j * 5; });
  return (
    <>
      <GridFig x={100} y={230} cell={c} cols={7} rows={5}>
        <Rc c={c} gx={0} gy={0} w={3} h={4} color={GRN} start={a1 - 10} end={a1} />
        <Steps c={c} pos={across(5)} w={3} h={4} color={GRN} times={steps(5, a1, wf(scene, 2, 'five spots'))} end={d1} />
        <Steps c={c} pos={down(2)} w={3} h={4} color={GRN} times={steps(2, d1, d1 + 18)} end={L[3]} />
        <Rc c={c} gx={0} gy={0} w={4} h={3} color={VIO} start={a2 - 10} end={a2} />
        <Steps c={c} pos={across(4)} w={4} h={3} color={VIO} times={steps(4, a2, wf(scene, 3, 'four spots'))} end={d2} />
        <Steps c={c} pos={down(3)} w={4} h={3} color={VIO} times={steps(3, d2, d2 + 26)} end={L[4]} />
      </GridFig>
      {/* L1 */}
      <EqSplit x={px} y={215} end={L[2]} parts={[[T`7^2`, wf(scene, 0, 'seven')], [T`+\ 5^2`, wf(scene, 0, 'five')], [T`=\ 74`, wf(scene, 0, 'seventy-four')]]} />
      <EqSplit x={px} y={305} end={L[2]} parts={[[T`\text{diagonal}^2\ \le`, wf(scene, 0, 'diagonal')], [T`74`, wf(scene, 0, 'seventy-four')]]} />
      {/* L2 */}
      <EqSplit x={px} y={405} end={L[2]} parts={[[T`74`, wf(scene, 1, "that's")], [T`<\ 81`, wf(scene, 1, 'eighty-one')]]} />
      <Tiles vals={tv} x={150} y={600} tw={130} th={104} gap={10} size={52} starts={tv.map(() => wf(scene, 1, 'under'))} green={{ 4: wf(scene, 1, 'twenty-five') }} xs={xs} end={L[2]} />
      <TriCardMini x={1300} y={215} start={wf(scene, 1, 'six')} end={L[2]} t={[wf(scene, 1, 'six'), wf(scene, 1, 'eight'), wf(scene, 1, 'ten')]} tag={wf(scene, 1, "can't fit")} />
      {/* L3 */}
      <Chip x={px} y={215} start={a1 - 6} end={L[3]} color={GRN} soft size={52}>3 wide × 4 tall</Chip>
      <Label x={px} y={305} start={wf(scene, 2, 'five spots')} end={L[3]} center={false} size={52} color={GRN}>5 across</Label>
      <Label x={px + 280} y={305} start={d1} end={L[3]} center={false} size={52} color={GRN}>2 down</Label>
      <EqSplit x={px} y={515} color={GRN} parts={[[T`5`, wf(scene, 2, 'five', 0, 0, 1)], [T`\times\ 2`, wf(scene, 2, 'two', 0, 0, 1)], [T`=\ 10`, wf(scene, 2, 'ten')]]} />
      {/* L4 */}
      <Chip x={px} y={215} start={a2 - 6} end={L[4]} color={VIO} soft size={52}>4 wide × 3 tall</Chip>
      <Label x={px} y={305} start={wf(scene, 3, 'four spots')} end={L[4]} center={false} size={52} color={VIO}>4 across</Label>
      <Label x={px + 280} y={305} start={d2} end={L[4]} center={false} size={52} color={VIO}>3 down</Label>
      <EqSplit x={px} y={610} color={VIO} parts={[[T`4`, wf(scene, 3, 'four', 0, 0, 2)], [T`\times\ 3`, wf(scene, 3, 'three', 0, 0, 2)], [T`=\ 12`, wf(scene, 3, 'twelve')]]} />
      {/* L5, L6 */}
      <EqSplit x={px} y={715} lastColor={OK} parts={[[T`10`, wf(scene, 4, 'ten')], [T`+\ 12\ =`, wf(scene, 4, 'twelve')], [T`\mathbf{22}`, wf(scene, 5, 'twenty-two')]]} />
      <Badge x={1560} y={470} value="22" start={wf(scene, 5, 'twenty-two')} />
      <Label x={1560} y={612} start={wf(scene, 5, 'rectangles')} size={56} color={OK}>rectangles</Label>
      <Confetti x={1560} y={470} start={wf(scene, 5, 'twenty-two')} seed={22} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};
const TriCardMini: React.FC<{ x: number; y: number; start: number; end: number; t: [number, number, number]; tag: number }> = ({ x, y, start, end, t, tag }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const nums = [6, 8, 10];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 560, height: 230, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 36, top: 22, display: 'flex', gap: 16, fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>
        {nums.map((n, i) => <span key={i} style={{ opacity: ease(f, t[i], 8) }}>{n}{i < 2 ? <span style={{ color: C.muted, marginLeft: 16 }}>·</span> : null}</span>)}
      </div>
      <div style={{ position: 'absolute', left: 36, top: 130, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, tag, 8), whiteSpace: 'nowrap' }}>won't fit</div>
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  return (
    <>
      <Eq x={960} y={290} center start={wf(scene, 0, 'width')} end={L2} size={70} tex={T`\text{width}^2 + \text{height}^2 = \text{a square number}`} />
      <Chip x={400} y={430} center start={wf(scene, 1, 'find')} end={L3 + 400} color={GRN} size={52}>find side pairs</Chip>
      <Chip x={960} y={430} center start={wf(scene, 1, 'turn')} end={L3 + 400} color={VIO} size={52}>turn both ways</Chip>
      <Chip x={1520} y={430} center start={wf(scene, 1, 'count')} end={L3 + 400} color={AMB} size={52}>count the spots</Chip>
      <Label x={680} y={436} start={wf(scene, 1, 'turn')} end={L3 + 400} size={56} color={C.muted}>→</Label>
      <Label x={1230} y={436} start={wf(scene, 1, 'count')} end={L3 + 400} size={56} color={C.muted}>→</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep measuring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-squares': Squares,
  'sol1-turn': Turn,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the grid with the sample rectangle and a "?" diagonal. No answer, no choices.
export const Thumb: React.FC = () => {
  const c = 78;
  const w = 8 * c;
  const h = 6 * c;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Corner to', <span key="u" style={{ color: RED }}>Corner?</span>]}>
      <div style={{ position: 'relative', width: w, height: h }}>
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <rect x={0} y={0} width={w} height={h} fill="#fff" />
          {range(9).map((i) => <line key={`v${i}`} x1={i * c} y1={0} x2={i * c} y2={h} stroke={GRID} strokeWidth={i === 0 || i === 8 ? 6 : 4} opacity={i === 0 || i === 8 ? 1 : 0.4} />)}
          {range(7).map((i) => <line key={`h${i}`} x1={0} y1={i * c} x2={w} y2={i * c} stroke={GRID} strokeWidth={i === 0 || i === 6 ? 6 : 4} opacity={i === 0 || i === 6 ? 1 : 0.4} />)}
          <rect x={c} y={c} width={3 * c} height={2 * c} fill={VIO} fillOpacity={0.18} stroke={VIO} strokeWidth={10} />
          <line x1={c} y1={c} x2={4 * c} y2={3 * c} stroke={GRID} strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" />
          <circle cx={2.5 * c} cy={2 * c} r={44} fill={AMB} stroke="#fff" strokeWidth={6} />
          <text x={2.5 * c} y={2 * c + 2} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
