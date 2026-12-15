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

export const SLUG = '2026-12-14-tile-square-frame';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = C.red;
const MET = '#8d9ab3';

// ---------- word timing (words.json, relative to each line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, f] of raw) for (const p of w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean)) out.push([p, f]);
  return out;
};
/** Scene-relative frame of a spoken phrase in line i. `skip` = which word of the phrase, `nth` = which occurrence. */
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- small building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts of a row on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- cells, tiles, frames ----------
type P = { x: number; y: number; s: number };
type Tile = { cells: number[]; t: number; end?: number; drop?: boolean };
const R3: [number, number][] = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0]];
const R4: [number, number][] = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0]];
const ringP = (R: [number, number][], ox: number, oy: number, c: number): P[] => R.map(([r, k]) => ({ x: ox + k * c, y: oy + r * c, s: c }));
const stripP = (n: number, ox: number, oy: number, c: number): P[] => range(n).map((i) => ({ x: ox + i * c, y: oy, s: c }));
const lerpP = (a: P, b: P, p: number): P => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, s: a.s + (b.s - a.s) * p });
/** Ring cells with the cells listed in `order` moved toward strip cell k (p = 0 ring, 1 strip). */
const unroll = (ring: P[], order: number[], strip: P[], p: number): P[] =>
  ring.map((c, i) => { const k = order.indexOf(i); return k < 0 ? c : lerpP(c, strip[k], p); });

const TileView: React.FC<{ cells: P[]; t: Tile }> = ({ cells, t }) => {
  const f = useCurrentFrame();
  if (f < t.t || (t.end !== undefined && f >= t.end)) return null;
  const cs = t.cells.map((i) => cells[i]);
  const s = cs[0].s;
  const x0 = Math.min(...cs.map((c) => c.x)), y0 = Math.min(...cs.map((c) => c.y));
  const x1 = Math.max(...cs.map((c) => c.x + c.s)), y1 = Math.max(...cs.map((c) => c.y + c.s));
  const ins = Math.max(2, s * 0.045);
  const dom = t.cells.length === 2;
  const drop = t.drop ? (1 - ease(f, t.t, 14)) * -90 : 0;
  return (
    <div style={{ position: 'absolute', left: x0 + ins, top: y0 + ins + drop, width: x1 - x0 - 2 * ins, height: y1 - y0 - 2 * ins, boxSizing: 'border-box', borderRadius: s * 0.2,
      background: dom ? '#efebff' : '#e6f9f2', border: `${Math.max(2, s * 0.04)}px solid ${dom ? VIO : GRN}`, opacity: ease(f, t.t, 5) * (t.end !== undefined ? 1 - ease(f, t.end - 7, 7) : 1), transform: `scale(${Math.min(1.08, pop(f, t.t))})`, boxShadow: '0 3px 8px rgba(30,40,80,0.12)' }} />
  );
};

/** A set of unit cells with optional tiles. pulse/glow/bad/gone map a cell index to a frame. */
const Cells: React.FC<{ cells: P[]; tiles?: Tile[]; start?: number; stagger?: number; end?: number; o?: number; pulse?: Record<number, number>; glow?: Record<number, [number, number]>;
  bad?: Record<number, number>; gone?: Record<number, number>; edge?: string[]; label?: Record<number, [string, number, number]> }> = ({
  cells, tiles = [], start = 0, stagger = 0, end = INF, o = 1, pulse = {}, glow = {}, bad = {}, gone = {}, edge = [], label = {},
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o * (1 - ease(f, end - 7, 7)) }}>
      {cells.map((c, i) => {
        const a = ease(f, start + i * stagger, 8) * (gone[i] !== undefined ? 1 - ease(f, gone[i], 10) : 1);
        if (a <= 0.01) return null;
        const pu = pulse[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 24)));
        const g = glow[i] !== undefined && f >= glow[i][0] && f < glow[i][1];
        const bd = bad[i] !== undefined && f >= bad[i];
        const bw = Math.max(3, c.s * 0.04);
        const lb = label[i] && f >= label[i][1] && f < label[i][2] ? label[i][0] : null;
        return (
          <div key={i} style={{ position: 'absolute', left: c.x, top: c.y, width: c.s, height: c.s, boxSizing: 'border-box', borderRadius: c.s * 0.1, opacity: a,
            background: bd ? 'rgba(239,67,67,0.22)' : g ? 'rgba(245,165,36,0.28)' : '#fff', border: `${bw}px solid ${bd ? RED : g || pu > 0.05 ? AMB : edge[i] ?? '#bcc3d4'}`,
            transform: `scale(${1 + 0.12 * pu})`, boxShadow: g ? `0 0 26px ${AMB}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, c.s * 0.6), fontWeight: 900, color: AMB }}>
            {lb}
          </div>
        );
      })}
      {tiles.map((t, i) => <TileView key={i} cells={cells} t={t} />)}
    </div>
  );
};

/** The crossed-out hole (grey with an X). */
const Hole: React.FC<{ x: number; y: number; w: number; h?: number; o?: number; flash?: number; q?: boolean; cross?: boolean }> = ({ x, y, w, h = w, o = 1, flash = INF, q = false, cross = true }) => {
  const f = useCurrentFrame();
  const pu = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash) / 30)));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#bdbdbd', border: `${Math.max(3, w * 0.03)}px solid #9a9a9a`, borderRadius: w * 0.06, opacity: o, transform: `scale(${1 + 0.14 * pu})`, boxShadow: pu > 0.05 ? `0 0 30px ${AMB}` : 'none' }}>
      {cross && <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}>
        <line x1={14} y1={14} x2={86} y2={86} stroke="#7a7a7a" strokeWidth={4} vectorEffect="non-scaling-stroke" />
        <line x1={86} y1={14} x2={14} y2={86} stroke="#7a7a7a" strokeWidth={4} vectorEffect="non-scaling-stroke" />
      </svg>}
      {q && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: w * 0.7, fontWeight: 900, color: VIO }}>?</div>}
    </div>
  );
};
const ringHole = (cells: P[], o = 1, flash = INF) => <Hole x={cells[0].x + cells[0].s} y={cells[0].y + cells[0].s} w={cells[0].s} o={o} flash={flash} />;

/** The amber seam bar on the shared border of two neighbouring cells. */
const Seam: React.FC<{ a: P; b: P; start: number; end?: number; thick?: number; grey?: number }> = ({ a, b, start, end = INF, thick = 14, grey = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const horiz = a.y === b.y; // neighbours side by side -> a vertical bar
  const s = a.s;
  const style: React.CSSProperties = horiz
    ? { left: Math.max(a.x, b.x) - thick / 2, top: a.y + s * 0.08, width: thick, height: s * 0.84 * ease(f, start, 10) }
    : { left: a.x + s * 0.08, top: Math.max(a.y, b.y) - thick / 2, width: s * 0.84 * ease(f, start, 10), height: thick };
  return <div style={{ position: 'absolute', borderRadius: thick, background: f >= grey ? MET : AMB, boxShadow: f >= grey ? 'none' : '0 2px 8px rgba(0,0,0,0.25)', opacity: (1 - ease(f, (end === INF ? INF : end - 7), 7)) * (f >= grey ? 0.9 : 1), ...style }} />;
};
const Scissors: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={80} height={80} viewBox="0 0 80 80" style={{ position: 'absolute', left: x - 40, top: y - 40, opacity: ease(f, start, 8), transform: `rotate(${(1 - ease(f, start, 16)) * 40}deg)` }}>
      <circle cx={22} cy={64} r={10} fill="none" stroke={C.ink} strokeWidth={5} />
      <circle cx={58} cy={64} r={10} fill="none" stroke={C.ink} strokeWidth={5} />
      <line x1={28} y1={56} x2={52} y2={10} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <line x1={52} y1={56} x2={28} y2={10} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

// ---------- question card, choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, 0, 8) }}>
      A square frame is made of {mk(m1, '8 unit squares around an empty center')}, as shown. The crossed-out center is not part of the frame. The frame is covered with {mk(m2, '1×1 tiles and 1×2 tiles')}, with no gaps or overlaps. {mk(m3, 'Tiles of the same size look alike.')} In how many ways can this be done?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; m?: number }> = ({ x, y, w, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, 0, 8) }}>
      A square frame of 12 unit squares around a 2×2 hole. Same tiles (1×1 and 1×2), same rules. {mk(m, 'In how many ways can it be tiled?')}
    </div>
  );
};
const CHOICES = ['34', '42', '47', '55', '81'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells = ringP(R3, 735, 190, 150);
  const bob = (k: number) => Math.sin(f / 14 + k) * 8;
  return (
    <>
      <Cells cells={cells} />
      {ringHole(cells)}
      <div style={{ position: 'absolute', left: 1260, top: 230, display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, 0, 12) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 60, fontWeight: 900 }}>Dina</div>
        <div style={{ width: 96, height: 96, borderRadius: 20, background: '#fff', border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: VIO }}>?</div>
      </div>
      <div style={{ position: 'absolute', left: 470, top: 260 + bob(0), width: 100, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `4px dashed ${GRN}`, background: 'rgba(12,194,129,0.08)', opacity: ease(f, 0, 12) }} />
      <div style={{ position: 'absolute', left: 420, top: 440 + bob(2), width: 200, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `4px dashed ${VIO}`, background: 'rgba(123,97,255,0.08)', opacity: ease(f, 0, 12) }} />
      <Chip x={960} y={710} center start={2} color={VIO} size={64}>Can you beat Dina?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cells = ringP(R3, 735 - 575 * k, 190 + 20 * k, 150);
  const p0 = wf(scene, 1, 'eight unit squares');
  const pulse: Record<number, number> = {};
  range(8).forEach((i) => { pulse[i] = p0 + i * 6; });
  const pulses = [wf(scene, 3, 'thirty four'), wf(scene, 3, 'forty two'), wf(scene, 3, 'forty seven'), wf(scene, 3, 'fifty five'), wf(scene, 3, 'eighty one')];
  return (
    <>
      <Cells cells={cells} pulse={pulse} />
      {ringHole(cells)}
      <QCard x={700} y={140} w={1160} m1={p0} m2={wf(scene, 2, 'one by one')} m3={wf(scene, 2, 'same-size')} />
      <ChoiceRow x={700} y={680} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells = ringP(R3, 160, 210, 150);
  const ctr = cells.map((c) => [c.x + c.s / 2, c.y + c.s / 2]);
  const a0 = wf(scene, 0, 'each');
  const prog = ease(f, a0, 70);
  const path = ctr.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ') + ` L${ctr[0][0]} ${ctr[0][1]}`;
  const d1 = wf(scene, 1, 'dominoes');
  return (
    <>
      <Cells cells={cells} tiles={[{ cells: [0, 1], t: d1, end: d1 + 70, drop: true }]} />
      {ringHole(cells, 1, wf(scene, 0, 'crossed-out'))}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: f >= a0 ? 1 : 0 }}>
        <path d={path} pathLength={1} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - prog} opacity={0.85} />
        <polygon points={`${ctr[0][0]},${ctr[0][1] + 22} ${ctr[0][0] - 20},${ctr[0][1] + 52} ${ctr[0][0] + 20},${ctr[0][1] + 52}`} fill={VIO} opacity={ease(f, a0 + 62, 8)} />
      </svg>
      <Label x={700} y={160} center={false} start={0} size={56} weight={900} color={GRN}>What we know</Label>
      <Label x={700} y={260} center={false} w={1160} start={a0}>8 squares in a loop: each touches 2 others</Label>
      <Label x={700} y={420} center={false} w={1160} start={wf(scene, 1, 'same-size')}>Same-size tiles look alike → only <span style={{ color: VIO }}>WHERE</span> the dominoes go matters</Label>
      <ChoiceRow x={160} y={720} start={0} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const cells = ringP(R3, 70, 170, 90);
  return (
    <>
      <Cells cells={cells} />
      {ringHole(cells)}
      <QCard x={400} y={140} w={1000} />
      <ChoiceRow x={400} y={745} />
      <Countdown scene={scene} seconds={5} x={1630} y={540} tick={TICK} />
    </>
  );
};

// ---------- solution 1: warm up on a strip ----------
const STRIP_COUNT = [1, 2, 3, 5, 8, 13, 21, 34];
const RY = (i: number) => 190 + i * 78;
const Strips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L5 = at(scene, 4);
  const sh = ease(f, 0, 30);
  const hero = ringP(R3, 735, 190, 150), mini = ringP(R3, 1680, 115, 60);
  const cells = hero.map((c, i) => lerpP(c, mini[i], sh));
  const slide = ease(f, 0, 30);
  const cnt = (n: number, at_: number) => <Label x={640} y={RY(n - 1) - 4} center={false} start={at_} size={64} weight={900} color={GRN}>{STRIP_COUNT[n - 1]}</Label>;
  const sRow = (n: number, y: number, startF: number, tiles: Tile[] = []) => <Cells cells={stripP(n, 120, y + 11, 56)} tiles={tiles} start={startF} stagger={2} />;
  const r5 = wf(scene, 5, 'eight'), r6 = wf(scene, 5, 'thirteen'), r7 = wf(scene, 5, 'twenty one'), r8 = wf(scene, 5, 'thirty four');
  const four = stripP(4, 1580, 530, 60), three = stripP(3, 1580, 690, 60);
  return (
    <>
      <Cells cells={cells} />
      {ringHole(cells)}
      <Cells cells={stripP(8, 120, 400, 90).map((c) => ({ ...c, x: c.x - 900 * (1 - slide) }))} end={wf(scene, 1, 'one square') - 4} />
      {/* L2: rows 1 and 2 */}
      {sRow(1, RY(0), wf(scene, 1, 'one square'), [{ cells: [0], t: wf(scene, 1, 'has one') }])}
      {cnt(1, wf(scene, 1, 'has one', 1))}
      <Cells cells={stripP(2, 120, RY(1) + 11, 56)} tiles={[{ cells: [0], t: wf(scene, 1, 'two singles') }, { cells: [1], t: wf(scene, 1, 'two singles') + 4 }]} start={wf(scene, 1, 'of two')} />
      <Cells cells={stripP(2, 290, RY(1) + 11, 56)} tiles={[{ cells: [0, 1], t: wf(scene, 1, 'one domino') }]} start={wf(scene, 1, 'one domino') - 6} />
      {cnt(2, wf(scene, 1, 'has two', 1))}
      {/* L3-L4: the last tile */}
      <Win from={wf(scene, 2, 'last')} to={L5}>
        <Cells cells={stripP(5, 1180, 380, 100)} glow={{ 4: [wf(scene, 2, 'last'), INF] }} />
        <Chip x={1150} y={520} start={wf(scene, 2, 'single')} color={GRN} soft size={48}>last = single</Chip>
        <Chip x={1150} y={680} start={wf(scene, 2, 'domino')} color={VIO} soft size={48}>last = domino</Chip>
        <Cells cells={four} start={wf(scene, 3, 'single')} stagger={3} />
        <Label x={1580} y={598} center={false} start={wf(scene, 3, 'shorter')}>1 shorter</Label>
        <Cells cells={three} start={wf(scene, 3, 'domino')} stagger={3} />
        <Label x={1580} y={758} center={false} start={wf(scene, 3, 'shorter', 0, 0, 1)}>2 shorter</Label>
      </Win>
      {/* L5: the rule */}
      <Label x={1150} y={350} center={false} w={700} start={wf(scene, 4, 'each count')}>Each count = the 2 before it, added</Label>
      <EqSplit x={1150} y={530} parts={[[T`2 + 1 =`, wf(scene, 4, 'two plus one')], [T`3`, wf(scene, 4, 'is three')]]} lastColor={GRN} />
      <EqSplit x={1150} y={640} parts={[[T`3 + 2 =`, wf(scene, 4, 'three plus two')], [T`5`, wf(scene, 4, 'is five')]]} lastColor={GRN} />
      {sRow(3, RY(2), wf(scene, 4, 'is three'))}
      {cnt(3, wf(scene, 4, 'is three'))}
      {sRow(4, RY(3), wf(scene, 4, 'is five'))}
      {cnt(4, wf(scene, 4, 'is five'))}
      {/* L6: rows 5-8 */}
      <Card x={100} y={RY(7) - 4} w={780} h={80} start={wf(scene, 5, 'strip')} color={AMB} />
      {sRow(5, RY(4), r5)}{cnt(5, r5)}
      {sRow(6, RY(5), r6)}{cnt(6, r6)}
      {sRow(7, RY(6), r7)}{cnt(7, r7)}
      {sRow(8, RY(7), r8)}{cnt(8, r8)}
    </>
  );
};

// ---------- solution 1: corner cases ----------
const SLOT = { y: 195, c: 90 };
const SX = [150, 640, 1130];
const STR = { y: 490, c: 54 };
const CASES = [
  { tile: [0], order: [1, 2, 3, 4, 5, 6, 7], sx: 96, n: 7 },
  { tile: [0, 1], order: [2, 3, 4, 5, 6, 7], sx: 613, n: 6 },
  { tile: [0, 7], order: [1, 2, 3, 4, 5, 6], sx: 1103, n: 6 },
];
const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [at(scene, 1), at(scene, 3), at(scene, 5)];
  const end7 = lineEnd(scene, 7);
  const tileAt = [wf(scene, 1, 'single'), wf(scene, 3, 'domino'), wf(scene, 5, 'domino')];
  const unrollAt = [wf(scene, 1, 'take it away'), wf(scene, 3, 'six'), wf(scene, 5, 'again')];
  const countAt = [wf(scene, 2, 'twenty one'), wf(scene, 4, 'thirteen'), wf(scene, 5, 'thirteen')];
  const countTxt = ['21', '13', '13'];
  return (
    <>
      {/* strip-count lookup */}
      {['6 → 13', '7 → 21', '8 → 34'].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 1650, top: 190 + i * 76, fontSize: 52, fontWeight: 900, color: MET, whiteSpace: 'nowrap', opacity: ease(f, 0, 10) }}>{t}</div>
      ))}
      {CASES.map((cs, k) => {
        const slot = ringP(R3, SX[k], SLOT.y, SLOT.c);
        let base = slot;
        if (k === 0) {
          const hero = ringP(R3, 735, 190, 150);
          const sh = ease(f, L[0], 30);
          base = hero.map((c, i) => lerpP(c, slot[i], sh));
        }
        const p = ease(f, unrollAt[k], 40);
        const cells = unroll(base, cs.order, stripP(cs.n, cs.sx, STR.y, STR.c), p);
        const o = k === 0 ? 1 : ease(f, L[k], 10);
        const first = k === 0;
        return (
          <div key={k}>
            <Cells cells={cells} o={o} tiles={[{ cells: cs.tile, t: tileAt[k] }]}
              glow={first ? { 0: [wf(scene, 0, 'top left'), L[0]] } : {}} label={first ? { 0: ['?', wf(scene, 0, 'top left'), L[0]] } : {}} />
            {ringHole(cells, o * (1 - ease(f, unrollAt[k], 20)))}
            <Cells cells={ringP(R3, SX[k] + 270, 100, 40)} tiles={[{ cells: cs.tile, t: unrollAt[k] }]} start={unrollAt[k]} o={0.35} />
            <Hole x={SX[k] + 310} y={140} w={40} o={0.35 * ease(f, unrollAt[k], 10)} />
            <Label x={SX[k] + 135} y={130} start={first ? L[0] : wf(scene, k === 1 ? 3 : 5, 'case')} size={52} weight={900} color={VIO}>Case {k + 1}</Label>
            <Label x={SX[k] + 135} y={548} start={countAt[k]} size={72} weight={900} color={GRN}>{countTxt[k]}</Label>
          </div>
        );
      })}
      {/* brace and sum */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 6, 'add'), 10) }}>
        <path d="M150 645 L150 662 L1400 662 L1400 645 M775 662 L775 676" fill="none" stroke={MET} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <EqSplit x={775} y={676} center size={64} parts={[
        [T`21`, wf(scene, 6, 'twenty one')], [T`{}+ 13`, wf(scene, 6, 'thirteen')], [T`{}+ 13`, wf(scene, 6, 'thirteen', 0, 0, 1)], [T`= 47`, at(scene, 7) + 2],
      ]} lastColor={OK} />
      <ChoiceRow x={300} y={790} start={at(scene, 7)} greenAt={wf(scene, 7, 'choice')} />
      <Confetti x={1700} y={600} start={at(scene, 7) + 2} seed={4} />
      <Badge x={1700} y={600} value="47" start={at(scene, 7) + 2} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 5);
  const hero = ringP(R3, 300, 190, 150);
  const b1 = ringP(R3, 900, 250, 60), s1 = stripP(8, 1200, 300, 80);
  const b2 = ringP(R3, 900, 570, 60), s2 = stripP(6, 1200, 620, 80);
  const u1 = wf(scene, 2, 'opens'), u2 = wf(scene, 3, 'leaving');
  const c1 = unroll(b1, [1, 2, 3, 4, 5, 6, 7, 0], s1, ease(f, u1, 40));
  const c2 = unroll(b2, [2, 3, 4, 5, 6, 7], s2, ease(f, u2, 40));
  return (
    <>
      <Win from={0} to={L6}>
        <Cells cells={hero} />
        {ringHole(hero)}
        <Seam a={hero[0]} b={hero[1]} start={wf(scene, 0, 'snip')} />
        <Scissors x={420} y={165} start={wf(scene, 0, 'snip')} />
        <Label x={900} y={175} center={false} start={wf(scene, 1, 'no tile')}>nothing crosses the seam</Label>
        <Label x={900} y={495} center={false} start={wf(scene, 1, 'one domino')}>a domino crosses the seam</Label>
        {/* branch 1 */}
        <Cells cells={c1} start={wf(scene, 2, 'no tile')} />
        {ringHole(c1, ease(f, wf(scene, 2, 'no tile'), 8) * (1 - ease(f, u1, 20)))}
        <Seam a={c1[0]} b={c1[1]} start={wf(scene, 2, 'no tile')} end={u1 + 10} thick={8} />
        <Label x={1200} y={395} center={false} start={wf(scene, 2, 'thirty four')} size={72} weight={900} color={GRN}>34</Label>
        {/* branch 2 */}
        <Cells cells={b2} start={wf(scene, 3, 'a domino')} o={0.35} />
        <Hole x={b2[0].x + 60} y={b2[0].y + 60} w={60} o={0.35 * ease(f, wf(scene, 3, 'a domino'), 8)} />
        <Seam a={b2[0]} b={b2[1]} start={wf(scene, 3, 'across')} thick={8} />
        <Cells cells={c2} start={wf(scene, 3, 'a domino')} tiles={[{ cells: [0, 1], t: wf(scene, 3, 'across'), drop: true }]} />
        {ringHole(c2, ease(f, wf(scene, 3, 'a domino'), 8) * (1 - ease(f, u2, 20)))}
        <Label x={1200} y={715} center={false} start={wf(scene, 3, 'thirteen')} size={72} weight={900} color={GRN}>13</Label>
        <EqSplit x={300} y={690} size={72} parts={[[T`34`, wf(scene, 4, 'thirty four')], [T`{}+ 13`, wf(scene, 4, 'thirteen')], [T`= 47`, wf(scene, 4, 'forty seven')]]} lastColor={OK} />
      </Win>
      {/* L6: compare */}
      <Card x={280} y={250} w={640} h={330} start={L6} color={MET} />
      <Card x={1000} y={250} w={640} h={330} start={L6} color={OK} />
      <Label x={600} y={290} start={L6 + 6} size={56}>Solution 1</Label>
      <Label x={1320} y={290} start={L6 + 6} size={56}>Solution 2</Label>
      <Label x={600} y={390} start={wf(scene, 5, 'three')} size={110} weight={900} color={MET}>3 cases</Label>
      <Label x={1320} y={390} start={wf(scene, 5, 'two')} size={110} weight={900} color={OK}>2 cases</Label>
    </>
  );
};

// ---------- traps ----------
const sideCells = (X0: number, Y0: number, c: number, pull: number): { cells: P[]; edge: string[]; corners: number[] } => {
  const cells: P[] = [], edge: string[] = [], corners: number[] = [];
  const cols = [GRN, VIO, '#3c83f6', AMB];
  const sides = [
    range(3).map((k) => [0, k, 0, -pull]),
    range(3).map((k) => [k, 2, pull, 0]),
    range(3).map((k) => [2, k, 0, pull]),
    range(3).map((k) => [k, 0, -pull, 0]),
  ];
  sides.forEach((sd, si) => sd.forEach(([r, k, dx, dy], j) => {
    if (j !== 1) corners.push(cells.length);
    cells.push({ x: X0 + k * c + dx, y: Y0 + r * c + dy, s: c });
    edge.push(cols[si]);
  }));
  return { cells, edge, corners };
};
const ringSeams = (cells: P[], starts: number[], keep: number, greyAt: number) =>
  range(8).map((i) => <Seam key={i} a={cells[i]} b={cells[(i + 1) % 8]} start={starts[i]} grey={i === keep ? INF : greyAt} thick={12} />);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  // T1/T2: strip of 8 curling back into the frame
  const curl = L(1) + 8;
  const ring = ringP(R3, 950, 300, 100), str = stripP(8, 900, 330, 90);
  const tc = unroll(ring, [1, 2, 3, 4, 5, 6, 7, 0], str, 1 - ease(f, curl, 36));
  // T3/T4
  const r3 = ringP(R3, 150, 300, 70), s7 = stripP(7, 450, 360, 80);
  const dAt = wf(scene, 2, 'domino');
  // T5/T6
  const sd = sideCells(1150, 330, 70, 80);
  const cornerPulse: Record<number, number> = {};
  sd.corners.forEach((i) => { cornerPulse[i] = wf(scene, 5, 'corner'); });
  // T7/T8
  const r7 = ringP(R3, 1000, 260, 100), s6 = stripP(6, 1340, 400, 70);
  const seamAt = range(8).map((i) => wf(scene, 6, 'lone', 0, i * 4));
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A 34', wf(scene, 0, 'thirty four'), L(2))}
      {hdr('D 55', wf(scene, 2, 'fifty five'), L(4))}
      {hdr('E 81', wf(scene, 4, 'eighty one'), L(6))}
      {hdr('B 42', wf(scene, 6, 'forty two'), INF)}
      {/* T1-T2 */}
      <Win from={0} to={L(2)}>
        <Cells cells={tc} start={wf(scene, 0, 'straight')} tiles={[{ cells: [0, 1], t: wf(scene, 1, 'domino'), drop: true }]} />
        {ringHole(tc, ease(f, curl + 24, 14))}
        <Seam a={ring[0]} b={ring[1]} start={curl + 36} thick={12} />
        <Label x={150} y={310} center={false} w={650} start={wf(scene, 0, 'treats')}>Treats the frame as a straight strip of 8</Label>
        <Label x={900} y={450} center={false} start={wf(scene, 0, 'thirty four')} size={96} weight={900} color={RED} end={curl}>34</Label>
        <Label x={1330} y={400} center={false} start={wf(scene, 1, 'wrap')} size={56} weight={900} color={AMB}>wraps around!</Label>
        <Strike x={140} y={226} w={230} start={wf(scene, 1, 'wrap') + 10} />
      </Win>
      {/* T3-T4 */}
      <Win from={L(2)} to={L(4)}>
        <Cells cells={r3} tiles={[{ cells: [0, 1], t: dAt, drop: true }]} glow={{ 0: [wf(scene, 3, 'each side'), INF], 1: [wf(scene, 3, 'each side'), INF] }} />
        {ringHole(r3)}
        <Seam a={r3[0]} b={r3[1]} start={dAt + 12} thick={10} />
        <Cells cells={s7} start={wf(scene, 2, 'seven')} stagger={3} bad={{ 6: wf(scene, 3, 'only') }} gone={{ 6: wf(scene, 3, 'six', 0, 8) }} />
        <Label x={450} y={460} center={false} start={wf(scene, 2, 'seven')} color={MET}>strip of 7?</Label>
        <Label x={450} y={540} center={false} start={wf(scene, 3, 'six', 0, 8)} color={OK}>6 left</Label>
        <Strike x={450} y={478} w={220} start={wf(scene, 3, 'only')} />
        <EqSplit x={150} y={640} size={72} color={RED} parts={[[T`34`, wf(scene, 2, 'thirty four')], [T`{}+ 21`, wf(scene, 2, 'twenty one')], [T`= 55`, wf(scene, 2, 'twenty one')]]} />
        <Strike x={140} y={226} w={230} start={wf(scene, 3, 'left')} />
      </Win>
      {/* T5-T6 */}
      <Win from={L(4)} to={L(6)}>
        <Cells cells={sd.cells} edge={sd.edge} start={wf(scene, 4, 'tiled')} stagger={2} pulse={cornerPulse} />
        <Label x={1255} y={185} start={wf(scene, 4, 'three ways')} size={48} color={MET}>3 ways</Label>
        <Label x={1550} y={430} center={false} start={wf(scene, 4, 'three ways', 0, 8)} color={MET}>3 ways</Label>
        <Label x={1255} y={640} start={wf(scene, 4, 'three ways', 0, 16)} color={MET}>3 ways</Label>
        <Label x={975} y={430} start={wf(scene, 4, 'three ways', 0, 24)} color={MET}>3 ways</Label>
        <EqSplit x={150} y={320} size={72} color={RED} parts={[[T`3 \times 3`, wf(scene, 5, 'three times')], [T`{}\times 3`, wf(scene, 5, 'times three', 1)], [T`{}\times 3`, wf(scene, 5, 'times three', 1, 0, 1)], [T`= 81`, wf(scene, 5, 'eighty one')]]} />
        <Label x={150} y={470} center={false} w={650} start={wf(scene, 5, 'counted')} color={AMB}>each corner is counted twice</Label>
        <Strike x={140} y={226} w={230} start={wf(scene, 5, 'twice')} />
      </Win>
      {/* T7-T8 */}
      <Win from={L(6)} to={INF}>
        <Cells cells={r7} tiles={[{ cells: [0, 1], t: wf(scene, 7, 'cut'), drop: true }]} />
        {ringHole(r7)}
        {ringSeams(r7, seamAt, 0, wf(scene, 7, 'seven'))}
        <Label x={1340} y={330} center={false} start={wf(scene, 7, 'seven')} size={48} color={MET}>already in 34</Label>
        <EqSplit x={150} y={320} size={72} color={RED} parts={[[T`34`, wf(scene, 6, 'adds')], [T`{}+ 8`, wf(scene, 6, 'eight')], [T`= 42`, wf(scene, 6, 'thirty four', 0, 12)]]} />
        <Cells cells={s6} start={wf(scene, 7, 'cut', 0, 14)} stagger={3} />
        <Label x={1340} y={500} center={false} start={wf(scene, 7, 'cut', 0, 14)} color={MET}>strip of 6</Label>
        <Label x={1340} y={600} center={false} start={wf(scene, 7, 'thirteen')} size={72} weight={900} color={OK}>13, <span style={{ color: RED }}>not 1</span></Label>
        <Strike x={140} y={226} w={230} start={wf(scene, 7, 'thirteen')} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const cells = ringP(R4, 300, 200, 110);
  const p0 = wf(scene, 0, 'twelve');
  const pulse: Record<number, number> = {};
  const stride = Math.max(2, Math.min(5, (scene.lines[0].from + scene.lines[0].frames - 12 - 24 - p0) / 11));
  range(12).forEach((i) => { pulse[i] = p0 + i * stride; });
  return (
    <>
      <Cells cells={cells} pulse={pulse} stagger={3} />
      <Hole x={410} y={310} w={220} />
      <VCard x={850} y={220} w={1010} m={wf(scene, 1, 'in how')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const cells = ringP(R4, 90, 200, 80);
  return (
    <>
      <Cells cells={cells} />
      <Hole x={170} y={280} w={160} />
      <VCard x={470} y={200} w={940} />
      <Countdown scene={scene} seconds={5} x={1630} y={540} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const rows: [string, number][] = [
    ['7 → 21', wf(scene, 1, 'keep')], ['8 → 34', wf(scene, 1, 'keep')], ['9 → 55', wf(scene, 1, 'fifty five')],
    ['10 → 89', wf(scene, 1, 'eighty nine')], ['11 → 144', wf(scene, 1, 'forty four')],
  ];
  const ring = ringP(R4, 100, 200, 80);
  const ord1 = range(11).map((i) => i + 1);
  const u1 = wf(scene, 0, 'leaves');
  const c1 = unroll(ring, ord1, stripP(11, 520, 330, 64), ease(f, u1, 44));
  const mA = ringP(R4, 100, 190, 60), mB = ringP(R4, 100, 480, 60);
  const uA = wf(scene, 2, 'leaves');
  const cA = unroll(mA, range(10).map((i) => i + 2), stripP(10, 420, 270, 56), ease(f, uA, 40));
  const cB = unroll(mB, range(10).map((i) => i + 1), stripP(10, 420, 560, 56), ease(f, uA, 40));
  return (
    <>
      {/* strip table (from line 2 on) */}
      {rows.map(([t, s], i) => (
        <Label key={i} x={1400} y={190 + i * 80} center={false} start={s} size={56} weight={900} color={i < 2 ? MET : GRN}>{t}</Label>
      ))}
      <Win from={0} to={L3}>
        <Cells cells={c1} tiles={[{ cells: [0], t: wf(scene, 0, 'single') }]} glow={{ 0: [wf(scene, 0, 'corner'), L3] }} />
        <Hole x={ring[0].x + 80} y={ring[0].y + 80} w={160} o={1 - ease(f, u1, 20)} />
        <Label x={872} y={420} start={wf(scene, 0, 'eleven')} size={56} color={GRN}>strip of 11</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Cells cells={mA} o={0.35} />
        <Hole x={mA[0].x + 60} y={mA[0].y + 60} w={120} o={0.35} />
        <Seam a={mA[0]} b={mA[1]} start={wf(scene, 2, 'domino')} thick={8} />
        <Cells cells={mB} o={0.35} />
        <Hole x={mB[0].x + 60} y={mB[0].y + 60} w={120} o={0.35} />
        <Seam a={mB[0]} b={mB[11]} start={wf(scene, 2, 'below')} thick={8} />
        <Cells cells={cA} tiles={[{ cells: [0, 1], t: wf(scene, 2, 'domino') }]} />
        <Hole x={mA[0].x + 60} y={mA[0].y + 60} w={120} o={1 - ease(f, uA, 20)} />
        <Cells cells={cB} tiles={[{ cells: [0, 11], t: wf(scene, 2, 'below') }]} />
        <Hole x={mB[0].x + 60} y={mB[0].y + 60} w={120} o={1 - ease(f, uA, 20)} />
        <Label x={1020} y={250} center={false} start={wf(scene, 2, 'eighty nine')} size={72} weight={900} color={GRN}>89</Label>
        <Label x={1020} y={540} center={false} start={wf(scene, 2, 'eighty nine', 0, 14)} size={72} weight={900} color={GRN}>89</Label>
      </Win>
      <EqSplit x={160} y={400} size={84} parts={[
        [T`144`, wf(scene, 3, 'forty four')], [T`{}+ 89`, wf(scene, 3, 'eighty nine')], [T`{}+ 89`, wf(scene, 3, 'eighty nine', 0, 0, 1)], [T`= 322`, at(scene, 4)],
      ]} lastColor={OK} />
      <Confetti x={1650} y={730} start={end} seed={9} />
      <Badge x={1650} y={730} value="322" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const ring = ringP(R3, 200, 200, 130), str = stripP(8, 700, 300, 100);
  const a = wf(scene, 0, 'loop'), b = wf(scene, 0, 'ends');
  const bb = Math.min(b, scene.lines[0].from + 0.85 * scene.lines[0].frames - 30);
  const p = ease(f, a, 30) * (1 - ease(f, bb, 30));
  const cells = unroll(ring, [1, 2, 3, 4, 5, 6, 7, 0], str, p);
  return (
    <>
      <Cells cells={cells} />
      {ringHole(cells, 1 - Math.min(1, p * 4))}
      <Label x={960} y={640} start={wf(scene, 0, 'loop')} end={L2} size={64} weight={900}>A loop is a strip with its ends joined</Label>
      <Chip x={900} y={190} start={wf(scene, 1, 'pick')} end={L3 + 400} color={VIO} soft size={52}>Pick one spot</Chip>
      <Chip x={900} y={330} start={wf(scene, 1, 'split')} end={L3 + 400} color={GRN} soft size={52}>split into cases</Chip>
      <Chip x={900} y={470} start={wf(scene, 1, 'each')} end={L3 + 400} color={OK} soft size={52}>each case is a straight strip</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you around the loop!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-strip': Strips,
  'sol1-corner': Corner,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the square frame with a half-done tiling and a "?" in the hole. No answer, no choices.
export const Thumb: React.FC = () => {
  const c = 150, ox = 30, oy = 55;
  const cells = ringP(R3, ox, oy, c);
  const box = (x: number, y: number, w: number, h: number, dom: boolean) => (
    <div style={{ position: 'absolute', left: x + 7, top: y + 7, width: w - 14, height: h - 14, boxSizing: 'border-box', borderRadius: 28, background: dom ? '#efebff' : '#e6f9f2', border: `7px solid ${dom ? VIO : GRN}` }} />
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="d" style={{ color: VIO }}>Dina</span>, 'Missed', 'Some!']}>
      <div style={{ position: 'relative', width: 3 * c + 60, height: 3 * c + 110 }}>
        {cells.map((p, i) => (
          <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, width: c, height: c, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: '6px solid #bcc3d4' }} />
        ))}
        {box(cells[0].x, cells[0].y, 2 * c, c, true)}
        {box(cells[2].x, cells[2].y, c, c, false)}
        <Hole x={ox + c} y={oy + c} w={c} q cross={false} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
