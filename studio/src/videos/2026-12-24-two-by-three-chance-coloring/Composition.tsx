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

export const SLUG = '2026-12-24-two-by-three-chance-coloring';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red; // error red: traps and strikes only, never a square fill
const MET = '#6b7488';
const INK = '#333333';

// puzzle colors (fixed everywhere); the puzzle's red is pinker than the error red, its green duller than the success green
type Col = 'R' | 'B' | 'G';
const PC: Record<Col, string> = { R: '#e8505b', B: '#3b82f6', G: '#2fb36b' };

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.split('-')) if (p) out.push([p, fr]);
  return out;
};
/** Scene-relative frame of a spoken phrase in line i. */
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
/** Frame near the end of line i's audio (answer chimes), for lines whose word timing is a single burst. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- the squares ----------
type Fill = [Col, number, number?];
type CellProps = {
  x: number; y: number; s: number; fills?: Fill[]; q?: number; pulse?: number; ring?: string; ringAt?: number; ringEnd?: number; dim?: number;
  dash?: boolean; label?: React.ReactNode; labelAt?: number; labelColor?: string; labelRedAt?: number; start?: number; end?: number;
};
const Cell: React.FC<CellProps> = ({ x, y, s, fills = [], q, pulse, ring, ringAt = 0, ringEnd = INF, dim = 1, dash = false, label, labelAt = 0, labelColor = C.ink, labelRedAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const act = [...fills].reverse().find(([, a, b = INF]) => f >= a && f < b);
  const bg = act ? PC[act[0]] : '#fff';
  const p = act ? 0.8 + 0.2 * Math.min(1.1, pop(f, act[1])) : 1;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  const fs = Math.max(48, Math.round(s * 0.42));
  const showRing = ring && f >= ringAt && f < ringEnd;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s >= 100 ? 16 : 10, background: bg, border: `${s >= 100 ? 5 : 3}px ${dash ? 'dashed' : 'solid'} ${INK}`,
      boxShadow: `${showRing ? `0 0 0 8px ${ring}, ` : ''}${act ? 'inset 0 0 0 3px rgba(255,255,255,0.75)' : 'none'}`.replace(/, none$/, ''),
      opacity: dim * ease(f, start, 8), transform: `scale(${p * (1 + 0.1 * pl)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: act ? '#fff' : MET }}>
      {act ? act[0] : q !== undefined && f >= q ? '?' : label !== undefined && f >= labelAt ? <span style={{ color: f >= labelRedAt ? RED : labelColor }}>{label}</span> : null}
    </div>
  );
};

/** A rows×cols board; `cell(r, c)` gives each square's props (x, y, s are filled in). */
const Grid: React.FC<{ cx: number; top: number; s: number; cols?: number; rows?: number; gap?: number; cell: (r: number, c: number) => Partial<CellProps> }> = ({ cx, top, s, cols = 3, rows = 2, gap = 8, cell }) => {
  const w = cols * s + (cols - 1) * gap;
  const x0 = cx - w / 2;
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(<Cell key={`${r}-${c}`} x={x0 + c * (s + gap)} y={top + r * (s + gap)} s={s} {...cell(r, c)} />);
  return <>{out}</>;
};

/** A two-square column (top over bottom) that pops in; optional ring, dashed outline, shake, red ✗, dimming. */
const MCol: React.FC<{ x: number; y: number; s: number; top: Col; bot: Col; start: number; end?: number; ring?: [string, number, number?]; dash?: boolean; shake?: number; cross?: number; dim?: [number, number] }> = ({
  x, y, s, top, bot, start, end = INF, ring, dash, shake, cross, dim,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sh = shake !== undefined && f >= shake && f < shake + 22 ? Math.sin((f - shake) * 1.7) * 12 : 0;
  const dv = dim && f >= dim[0] ? dim[1] : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: 2 * s + 8, opacity: ease(f, start, 8) * dv * (1 - ease(f, end - 7, 7)), transform: `translateX(${sh}px) scale(${Math.min(1.05, pop(f, start))})` }}>
      {ring && f >= ring[1] && (ring[2] === undefined || f < ring[2]) && <div style={{ position: 'absolute', left: -14, top: -14, right: -14, bottom: -14, border: `8px solid ${ring[0]}`, borderRadius: 22, boxSizing: 'border-box' }} />}
      <Cell x={0} y={0} s={s} fills={[[top, -99]]} dash={dash} />
      <Cell x={0} y={s + 8} s={s} fills={[[bot, -99]]} dash={dash} />
      {cross !== undefined && f >= cross && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: s, height: 2 * s + 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: RED, transform: `scale(${Math.min(1.1, pop(f, cross))})`, textShadow: '0 0 6px #fff, 0 0 6px #fff' }}>✗</div>
      )}
    </div>
  );
};

/** A colour swatch, optionally struck out by a dark line. */
const Sw: React.FC<{ x: number; y: number; c: Col; start: number; end?: number; s?: number; strike?: number }> = ({ x, y, c, start, end = INF, s = 66, strike }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, opacity: (strike !== undefined && f >= strike ? 0.5 : 1) * (1 - ease(f, end - 7, 7)) }}>
      <Cell x={0} y={0} s={s} fills={[[c, start]]} />
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: s / 2 - 5, width: (s + 12) * ease(f, strike, 10), height: 10, borderRadius: 5, background: INK, transform: 'rotate(-35deg)', transformOrigin: '50% 50%' }} />}
    </div>
  );
};
/** A centred run of swatches. */
const SwRow: React.FC<{ cx: number; y: number; items: [Col, number, number?][]; end?: number; s?: number }> = ({ cx, y, items, end = INF, s = 66 }) => {
  const total = items.length * s + (items.length - 1) * 8;
  return <>{items.map(([c, st, sk], i) => <Sw key={i} x={cx - total / 2 + i * (s + 8)} y={y} c={c} start={st} strike={sk} end={end} s={s} />)}</>;
};

/** A neighbour-must-differ badge. */
const Neq: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 42, top: y - 42, width: 84, height: 84, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>≠</div>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = [[1, 27], [2, 27], [1, 9], [4, 27], [2, 9]];
const fr = (n: number | string, d: number | string) => T`\dfrac{${n}}{${d}}`;
/** Highlight sweep that keeps the font weight, so the card's lines never re-wrap. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Each square of a <Hl on={m1}>2 × 3 grid</Hl> is colored red, blue or green <Hl on={m2}>at random, each equally likely</Hl>. What is the probability that no two squares that <Hl on={m3}>share a side</Hl> are the same color?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map(([n, d], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 14)) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={fr(n, d)} size={size} color={green ? '#fff' : C.ink} />
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** A 2-row board with one chance under each column. `fill(c)` = [top, bottom, from, to?]; blank squares show "?". */
type ColFill = [Col, Col, number, number?];
const ChBoard: React.FC<{ cx: number; top: number; s: number; cols?: number; fill?: (c: number) => ColFill[]; q?: boolean; dimCol?: number; ringCol?: number; ringColor?: string; fracs?: ([string, number, string?] | null)[]; size?: number }> = ({
  cx, top, s, cols = 3, fill = () => [], q = true, dimCol, ringCol, ringColor = VIO, fracs = [], size = 64,
}) => {
  const x0 = cx - (cols * s + (cols - 1) * 8) / 2;
  return (
    <>
      <Grid cx={cx} top={top} s={s} cols={cols} cell={(r, c) => ({ q: q ? 0 : undefined, dim: c === dimCol ? 0.25 : 1, fills: fill(c).map(([a, b, from, to]): Fill => [r === 0 ? a : b, from, to]) })} />
      {ringCol !== undefined && <div style={{ position: 'absolute', left: x0 + ringCol * (s + 8) - 12, top: top - 12, width: s + 24, height: 2 * s + 32, border: `7px solid ${ringColor}`, borderRadius: 24, boxSizing: 'border-box' }} />}
      {fracs.map((z, c) => z && <Eq key={c} center x={x0 + c * (s + 8) + s / 2} y={top + 2 * s + 32} start={z[1]} tex={z[0]} size={size} color={z[2] ?? C.ink} />)}
    </>
  );
};

/** Three equal sectors and a pointer that spins between two frames: each color equally likely. */
const Spinner: React.FC<{ x: number; y: number; r: number; start: number; spin: number; stop: number }> = ({ x, y, r, start, spin, stop }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = (deg: number, k = r) => `${x + k * Math.sin((deg * Math.PI) / 180)},${y - k * Math.cos((deg * Math.PI) / 180)}`;
  const ang = 60 + 840 * ease(f, spin, stop - spin);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }} width={1920} height={1080}>
      {(['R', 'B', 'G'] as Col[]).map((c, i) => <path key={c} d={`M${x},${y} L${p(i * 120)} A${r},${r} 0 0 1 ${p(i * 120 + 120)} Z`} fill={PC[c]} stroke={INK} strokeWidth={4} />)}
      <line x1={x} y1={y} x2={p(ang, r * 0.75).split(',')[0]} y2={p(ang, r * 0.75).split(',')[1]} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      <circle cx={x} cy={y} r={12} fill={INK} />
    </svg>
  );
};

// =====================================================================================
// intro: a random fill (row, column, color); neighbors match in two places, so it is not a good coloring
const RANDOM: [number, number, Col][] = [[0, 1, 'B'], [1, 2, 'B'], [0, 0, 'R'], [1, 1, 'R'], [0, 2, 'B'], [1, 0, 'G']];
const Intro: SceneComponent = ({ scene }) => {
  const clear = wf(scene, 0, 'chance');
  return (
    <Grid cx={960} top={230} s={200} cell={(r, c) => {
      const k = RANDOM.findIndex(([a, b]) => a === r && b === c);
      return { fills: [[RANDOM[k][2], 4 + k * 8, clear + k * 3]], q: clear + k * 3 };
    }} />
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const rows = wf(scene, 1, 'two rows') - 12, cols = wf(scene, 1, 'three columns');
  const pulses = [wf(scene, 4, 'one over twenty seven'), wf(scene, 4, 'two over twenty seven'), wf(scene, 4, 'one over nine'), wf(scene, 4, 'four over twenty seven'), wf(scene, 4, 'two over nine')];
  const sw = [wf(scene, 2, 'red'), wf(scene, 2, 'blue'), wf(scene, 2, 'green')];
  const rnd = wf(scene, 2, 'at random'), eq = wf(scene, 2, 'equally likely');
  return (
    <>
      <Grid cx={960 - 600 * k} top={230 - 60 * k} s={200 - 70 * k} cell={(r, c) => ({ q: f < 30 ? 0 : undefined, pulse: f < cols ? rows + r * 11 : cols + c * 6 })} />
      <Neq x={360 - 69} y={170 + 65} start={wf(scene, 3, 'share a side')} />
      <QCard x={700} y={150} w={1170} m1={wf(scene, 1, 'two by three')} m2={rnd} m3={wf(scene, 3, 'share a side')} />
      <ChoiceRow x={700} y={510} pulses={pulses} />
      {(['R', 'B', 'G'] as Col[]).map((c, i) => <Sw key={c} x={218 + i * 100} y={480} s={84} c={c} start={sw[i]} />)}
      <Spinner x={360} y={690} r={95} start={rnd} spin={rnd} stop={eq + 30} />
      <Label x={490} y={700} center={false} start={eq} size={52}>each equally likely</Label>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const CX = 330, TOP = 400, S = 130;
  const x0 = CX - 203;
  const dia = wf(scene, 1, 'may match');
  return (
    <>
      <QCard x={60} y={130} w={1800} />
      <Grid cx={CX} top={TOP} s={S} cell={() => ({})} />
      <Neq x={x0 + S + 4} y={TOP + S / 2} start={wf(scene, 0, 'side by side')} />
      <Neq x={x0 + S / 2} y={TOP + S + 4} start={wf(scene, 0, 'stacked')} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <AskedLine x1={x0 + 2 * S + 8 - 46} y1={TOP + S - 46} x2={x0 + 2 * S + 16 + 46} y2={TOP + S + 8 + 46} start={dia} />
      </svg>
      <Label x={CX} y={690} start={dia} size={52} color={MET}>may match</Label>
      <Chip x={660} y={378} start={wf(scene, 0, 'side by side')} color={VIO} soft size={48}>Side neighbors: different colors</Chip>
      <Chip x={660} y={472} start={wf(scene, 1, 'corner')} color={VIO} soft size={48}>Corner touch: OK</Chip>
      <Chip x={660} y={566} start={wf(scene, 1, 'all three colors')} color={VIO} soft size={48}>Not all 3 colors needed</Chip>
      <ChoiceRow x={660} y={672} />
    </>
  );
};
const AskedLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={MET} strokeWidth={10} strokeDasharray="22 16" strokeLinecap="round" />;
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1260} />
    <ChoiceRow x={60} y={460} />
    <Grid cx={270} top={635} s={92} cell={() => ({})} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1All: SceneComponent = ({ scene }) => {
  const six = wf(scene, 0, 'six squares'), three = wf(scene, 0, 'three colors'), pw = wf(scene, 0, 'to the sixth');
  const L1 = at(scene, 1);
  return (
    <>
      <Grid cx={430} top={250} s={180} cell={(r, c) => ({ pulse: six + (r * 3 + c) * 4, label: '3', labelAt: three + (r * 3 + c) * 5, labelColor: VIO })} />
      <EqSplit x={870} y={240} size={72} parts={[[T`3 \times 3 \times 3 \times 3 \times 3 \times 3`, three + 30], [T`{}= 3^{6}`, pw]]} />
      <EqSplit x={870} y={370} size={72} parts={[[T`3^{6} ={}`, L1], [T`729`, wf(scene, 1, 'seven hundred')]]} lastColor={VIO} />
      <Chip x={1240} y={372} start={wf(scene, 1, 'equally likely')} color={VIO} soft size={48}>all equally likely</Chip>
      <Eq x={870} y={520} start={wf(scene, 1, 'count the good')} tex={T`\dfrac{\text{good colorings}}{729}`} size={84} />
    </>
  );
};

const PAIRS6: [Col, Col][] = [['R', 'B'], ['R', 'G'], ['B', 'R'], ['B', 'G'], ['G', 'R'], ['G', 'B']];

const Sol1First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const sweep = [wf(scene, 0, 'one column'), wf(scene, 0, 'a time'), wf(scene, 0, 'left to right')];
  /** The board with its column numbers and a box around column `on`. */
  const board = (cx: number, top: number, s: number, on: number) => {
    const colX = (i: number) => cx + (i - 1) * (s + 8) - s / 2;
    return (
      <>
        <Grid cx={cx} top={top} s={s} cell={() => ({})} />
        {[0, 1, 2].map((i) => <Label key={i} x={colX(i) + s / 2} y={top + 2 * s + 22} start={0} size={52} color={MET}>{i + 1}</Label>)}
        {on >= 0 && <div style={{ position: 'absolute', left: colX(on) - 8, top: top - 8, width: s + 16, height: 2 * s + 24, border: `7px solid ${VIO}`, borderRadius: 18, boxSizing: 'border-box' }} />}
      </>
    );
  };
  const t1 = wf(scene, 1, 'can be', 1), t2 = wf(scene, 1, 'the three'), t3 = wf(scene, 1, 'colors') + 4;
  const three = wf(scene, 1, 'any of');
  const mul = wf(scene, 2, 'three times two');
  const two = wf(scene, 2, 'two choices');
  return (
    <>
      <Win to={L1}>{board(960, 220, 200, sweep.filter((s) => f >= s).length - 1)}</Win>
      <Win from={L1}>{board(293, 150, 110, 0)}</Win>
      {/* the big first column */}
      {f >= L1 && <Cell x={615} y={250} s={170} start={L1} fills={[['R', t1, t2], ['B', t2, t3], ['G', t3, L2], ['R', L2]]} />}
      <Cell x={615} y={428} s={170} start={L1} />
      <SwRow cx={955} y={290} s={90} items={[['R', three], ['B', three + 8], ['G', three + 16]]} />
      <Label x={1180} y={290} start={wf(scene, 1, 'the three', 1)} size={72} color={VIO} center={false} weight={900}>3</Label>
      <SwRow cx={904} y={468} s={90} items={[['B', two + 4], ['G', two + 12]]} />
      <Label x={1180} y={468} start={two} size={72} color={VIO} center={false} weight={900}>2</Label>
      <EqSplit x={1420} y={372} size={72} parts={[[T`3 \times 2 ={}`, mul], [T`6`, wf(scene, 2, 'six ways')]]} lastColor={OK} />
      {PAIRS6.map(([a, b], i) => <MCol key={i} x={1100 + i * 100} y={640} s={80} top={a} bot={b} start={mul + i * 7} />)}
    </>
  );
};

const Sol1Next: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const nxt = wf(scene, 0, 'next column');
  const red = wf(scene, 1, 'red'), blue = wf(scene, 1, 'blue');
  const p1 = wf(scene, 5, 'blue over red'), p2 = wf(scene, 5, 'blue over green'), p3 = wf(scene, 5, 'green over red');
  const gg = wf(scene, 4, 'green over green');
  const cand = wf(scene, 4, 'two times two');
  const CAND: [Col, Col][] = [['B', 'R'], ['B', 'G'], ['G', 'R'], ['G', 'G']];
  return (
    <>
      <Cell x={435} y={250} s={170} fills={[['R', red]]} />
      <Cell x={435} y={428} s={170} fills={[['B', blue]]} />
      <Cell x={675} y={250} s={170} q={nxt} ring={VIO} ringAt={nxt} ringEnd={L3} fills={[['B', p1, p2], ['B', p2, p3], ['G', p3]]} />
      <Cell x={675} y={428} s={170} q={nxt} ring={VIO} ringAt={f < L2 ? nxt : L3} ringEnd={L4} fills={[['R', p1, p2], ['G', p2, p3], ['R', p3]]} />
      {/* the six first columns (L0), fading when column 1 becomes red over blue */}
      {PAIRS6.map(([a, b], i) => <MCol key={i} x={1000 + i * 120} y={270} s={80} top={a} bot={b} start={4 + i * 4} end={red + 6} ring={i === 0 ? [VIO, L1] : undefined} />)}
      <SwRow cx={1030} y={290} items={[['R', wf(scene, 2, 'next to red', 2), wf(scene, 2, 'so')], ['B', wf(scene, 2, 'blue')], ['G', wf(scene, 2, 'green')]]} end={L4} s={90} />
      <SwRow cx={1030} y={468} items={[['B', wf(scene, 3, 'blue'), wf(scene, 3, 'so')], ['R', wf(scene, 3, 'red')], ['G', wf(scene, 3, 'green')]]} end={L4} s={90} />
      {CAND.map(([a, b], i) => (
        <MCol key={i} x={1000 + i * 170} y={270} s={100} top={a} bot={b} start={cand + i * 8}
          shake={i === 3 ? gg : undefined} cross={i === 3 ? wf(scene, 4, 'breaks') : undefined}
          dim={i === 3 ? [wf(scene, 4, 'breaks') + 14, 0.45] : undefined}
          ring={i < 3 ? [OK, [p1, p2, p3][i]] : undefined} />
      ))}
      <EqSplit x={1000} y={540} size={72} parts={[[T`2 \times 2 ={}`, cand], [T`4`, wf(scene, 4, 'four')]]} end={L5} />
      <Chip x={1000} y={640} start={wf(scene, 5, 'three')} color={OK} size={72}>3 fit</Chip>
    </>
  );
};

const Sol1Always: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const swap = wf(scene, 0, 'any other');
  const fits: [Col, Col][] = [['G', 'B'], ['G', 'R'], ['R', 'B']]; // next to blue over green
  const opt: [Col, Col][] = [['R', 'B'], ['R', 'G'], ['G', 'B']]; // next to blue over red
  const three = wf(scene, 1, 'three more');
  return (
    <>
      <Win from={0} to={L1}>
        <Cell x={435} y={250} s={170} fills={[['R', -99, swap], ['B', swap]]} />
        <Cell x={435} y={428} s={170} fills={[['B', -99, swap], ['G', swap]]} />
        {fits.map(([a, b], i) => <MCol key={i} x={800 + i * 170} y={270} s={100} top={a} bot={b} start={wf(scene, 0, 'and only') + i * 8} />)}
        <Chip x={800} y={540} start={wf(scene, 0, 'three')} color={OK} size={72}>always 3</Chip>
      </Win>
      <Win from={L1}>
        <Grid cx={600} top={230} s={150} cell={(r, c) => {
          if (c === 0) return { fills: [[r === 0 ? 'R' : 'B', -99]] };
          if (c === 1) return { fills: [[r === 0 ? 'B' : 'R', -99]] };
          return { ring: VIO, ringAt: wf(scene, 1, 'third column') };
        }} />
        <Label x={758} y={130} start={three} size={72} color={VIO} weight={900}>3</Label>
        {opt.map(([a, b], i) => <MCol key={i} x={1000 + i * 170} y={270} s={100} top={a} bot={b} start={three + 4 + i * 8} />)}
      </Win>
    </>
  );
};

const GOOD: [Col, Col][] = [['R', 'B'], ['B', 'R'], ['R', 'G'], ['G', 'B'], ['B', 'R']]; // the first 3 (or all 5) columns are a good coloring
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = [wf(scene, 0, 'six'), wf(scene, 0, 'times three'), wf(scene, 0, 'times three', 0, 0, 1)];
  const L2 = at(scene, 2);
  return (
    <>
      <ChoiceRow x={480} y={132} greenAt={L2 + 2} />
      <ChBoard cx={420} top={320} s={150} fill={(c) => [[...GOOD[c], -99]]} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 420 - 233 + i * 158, top: 660, width: 150, height: 92, boxSizing: 'border-box', border: `5px solid ${VIO}`, borderRadius: 20, background: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, cols[i], 8), transform: `scale(${Math.min(1.1, pop(f, cols[i]))})` }}>{['6', '× 3', '× 3'][i]}</div>
      ))}
      <EqSplit x={840} y={330} size={80} parts={[[T`6`, cols[0]], [T`{}\times 3`, cols[1]], [T`{}\times 3`, cols[2]], [T`{}= 54`, wf(scene, 0, 'fifty four')]]} />
      <EqSplit x={840} y={500} size={84} parts={[[fr(54, 729), wf(scene, 0, 'out of')], [T`=`, wf(scene, 1, 'by twenty seven')], [fr(T`54 \div 27`, T`729 \div 27`), wf(scene, 1, 'by twenty seven')], [T`=`, wf(scene, 1, 'the probability')], [fr(2, 27), L2 + 2]]} lastColor={OK} />
      <Confetti x={1620} y={420} start={L2 + 2} seed={7} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2 ----------
const CS: Col[] = ['R', 'B', 'G'];
const PAIRS9: [Col, Col][] = CS.flatMap((a) => CS.map((b): [Col, Col] => [a, b]));
const fits = ([a, b]: [Col, Col], prev?: [Col, Col]) => a !== b && (!prev || (a !== prev[0] && b !== prev[1]));
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const tray = wf(scene, 1, 'three times three');
  const k6 = wf(scene, 2, 'six of'), k3 = wf(scene, 3, 'just three'), k3b = wf(scene, 4, 'the same');
  const c1 = wf(scene, 3, 'next to');
  const third = [wf(scene, 2, 'two over three'), wf(scene, 3, 'one over three'), wf(scene, 4, 'one over three')];
  const keep = (p: [Col, Col]) => (f >= k3b ? fits(p, GOOD[1]) : f >= L4 ? true : f >= k3 ? fits(p, GOOD[0]) : f >= L3 ? true : f >= k6 ? fits(p) : true);
  const ringCol = f >= L5 ? undefined : f >= L4 ? 2 : f >= L3 ? 1 : f >= L1 ? 0 : undefined;
  const pr = [wf(scene, 5, 'two over three'), wf(scene, 5, 'times one over three'), wf(scene, 5, 'times one over three', 0, 0, 1)];
  return (
    <>
      <ChBoard cx={440} top={150} s={130} ringCol={ringCol} fill={(c) => [[...GOOD[c], [c1, L4, L5][c]]]}
        fracs={[[fr(2, 3), third[0]], [fr(1, 3), third[1]], [fr(1, 3), third[2]]]} />
      {PAIRS9.map((p, i) => (
        <MCol key={i} x={920 + (i % 3) * 120} y={160 + Math.floor(i / 3) * 172} s={68} top={p[0]} bot={p[1]} start={tray + i * 4}
          dim={[0, keep(p) ? 1 : 0.18]} ring={keep(p) && f >= k6 && !(f >= L3 && f < k3) && !(f >= L4 && f < k3b) ? [OK, 0] : undefined} />
      ))}
      <EqSplit x={1330} y={160} size={68} parts={[[T`3 \times 3 ={}`, tray], [T`9`, wf(scene, 1, 'nine')], [<span key="p">pairs</span>, wf(scene, 1, 'nine')]]} />
      <EqSplit x={1330} y={284} size={64} parts={[[fr(6, 9), wf(scene, 2, 'nine')], [T`=`, third[0]], [fr(2, 3), third[0]]]} />
      <EqSplit x={1330} y={480} size={64} parts={[[fr(3, 9), wf(scene, 3, 'nine pairs')], [T`=`, third[1]], [fr(1, 3), third[1]]]} />
      <EqSplit x={110} y={650} size={72} parts={[[fr(2, 3), pr[0]], [T`\times`, pr[1]], [fr(1, 3), pr[1]], [T`\times`, pr[2]], [fr(1, 3), pr[2]], [T`=`, at(scene, 6)], [fr(2, 27), at(scene, 6) + 2]]} lastColor={f >= at(scene, 6) ? OK : undefined} />
      <Chime start={lineEnd(scene, 6)} />
      <Chip x={920} y={730} start={wf(scene, 7, 'every new step')} color={VIO} size={52}>Same chance at every new step</Chip>
    </>
  );
};

// ---------- traps ----------
const red = (s: string) => T`\textcolor{${RED}}{${s}}`;
const TCARDS: [string, [number, number], number][] = [['E', [2, 9], 0], ['C', [1, 9], 1], ['A', [1, 27], 3], ['D', [4, 27], 5]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number) => at(scene, i);
  const L1 = a(1), L3 = a(3), L5 = a(5);
  const B = { cx: 400, top: 145, s: 130 };
  const x0 = B.cx - 203;
  const starts = [wf(scene, 0, 'choice e'), L1, L3, L5];
  const stop = wf(scene, 0, 'stopped'), two = wf(scene, 0, 'two columns');
  const skip = wf(scene, 1, 'skipped'), c1 = wf(scene, 1, 'one over three'), c2 = wf(scene, 1, 'one over three', 0, 0, 1);
  const match = wf(scene, 2, 'match each other'), own = wf(scene, 2, 'own chance');
  const a1 = wf(scene, 3, 'one over three'), six = wf(scene, 4, 'six pairs');
  const ins = wf(scene, 5, 'fine inside'), last = wf(scene, 5, 'last column'), beside = wf(scene, 6, 'beside it');
  const Note: React.FC<{ y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = (p) => <Label x={700} w={560} center={false} size={56} weight={900} {...p} />;
  return (
    <>
      {TCARDS.map(([l, [n, d]], i) => (
        <Chip key={l} x={1330} y={130 + i * 175} start={starts[i]} color={RED} soft size={56}>
          <span style={{ color: VIO }}>{l}</span> <Tex tex={fr(n, d)} size={56} color={C.ink} /> <span>✗</span>
        </Chip>
      ))}
      {/* E: stopped after two columns */}
      <Win to={L1}>
        <ChBoard {...B} dimCol={f >= two ? 2 : undefined} fill={(c) => (c < 2 ? [[...GOOD[c], stop + c * 10]] : [])} fracs={[[fr(2, 3), stop], [fr(1, 3), stop + 10], null]} />
        <Note y={260} start={two} color={RED}>Column 3 is missing</Note>
        <EqSplit x={150} y={625} size={72} parts={[[fr(2, 3), stop], [T`\times`, stop + 10], [fr(1, 3), stop + 10], [T`=`, two], [fr(2, 9), two]]} />
      </Win>
      {/* C: first column skipped */}
      <Win from={L1} to={L3}>
        <ChBoard {...B} dimCol={f >= skip && f < a(2) ? 0 : undefined} fill={(c) => (c === 0 ? [['R', 'R', match]] : [])} fracs={[[fr(2, 3), own, OK], [fr(1, 3), c1], [fr(1, 3), c2]]} ringCol={f >= match ? 0 : undefined} ringColor={RED} />
        {f >= match && <div style={{ position: 'absolute', left: x0, top: B.top, width: B.s, height: 2 * B.s + 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: RED, transform: `scale(${Math.min(1.1, pop(f, match + 6))})`, textShadow: '0 0 8px #fff, 0 0 8px #fff, 0 0 8px #fff' }}>✗</div>}
        <Note y={260} start={skip} end={a(2)} color={RED}>Column 1 is skipped</Note>
        <Note y={260} start={own}>Column 1 needs its own chance</Note>
        <EqSplit x={150} y={625} size={72} parts={[[fr(1, 3), c1], [T`\times`, c2], [fr(1, 3), c2], [T`=`, c2 + 14], [fr(1, 9), c2 + 14]]} />
      </Win>
      {/* A: first column given 1/3 as well */}
      <Win from={L3} to={L5}>
        <ChBoard {...B} ringCol={f >= wf(scene, 3, 'first column') ? 0 : undefined} fracs={[[fr(1, 3), a1, RED], [fr(1, 3), L3 + 8], [fr(1, 3), L3 + 8]]} />
        <Note y={200} start={wf(scene, 4, 'nothing stands')}>Nothing to its left</Note>
        <Note y={330} start={six}>6 of 9 pairs work,<br /><span style={{ color: RED, opacity: ease(f, wf(scene, 4, 'not three'), 8) }}>not 3 of 9</span></Note>
        <EqSplit x={150} y={625} size={72} parts={[[red(fr(1, 3)), a1], [T`\times`, a1 + 8], [fr(1, 3), a1 + 8], [T`\times`, a1 + 8], [fr(1, 3), a1 + 8], [T`=`, a1 + 20], [fr(1, 27), a1 + 20]]} />
      </Win>
      {/* D: last column only fine inside; its top blue touches column 2's blue */}
      <Win from={L5}>
        <ChBoard {...B} fill={(c) => [c < 2 ? [...GOOD[c], -99] : ['B', 'G', ins]]} ringCol={f >= last && f < beside ? 2 : undefined} fracs={[[fr(2, 3), L5 + 8], [fr(1, 3), L5 + 8], [fr(2, 3), ins, RED]]} />
        {f >= beside && <div style={{ position: 'absolute', left: x0 + 2 * 138 - 14, top: B.top - 8, width: 20, height: B.s + 16, borderRadius: 10, background: RED, boxShadow: '0 0 0 6px #fff, 0 0 30px 12px rgba(239,67,67,0.6)', opacity: ease(f, beside, 8) }} />}
        <Note y={260} start={wf(scene, 6, 'six pairs')} end={beside}>6 of 9 pairs<br />are fine inside</Note>
        <Note y={200} start={beside} color={RED}>Blue touches blue</Note>
        <Note y={330} start={wf(scene, 6, 'only three')}>3 of 9 pairs work,<br /><span style={{ color: RED }}>not 6 of 9</span></Note>
        <EqSplit x={150} y={625} size={72} parts={[[fr(2, 3), last], [T`\times`, last], [fr(1, 3), last], [T`\times`, ins], [red(fr(2, 3)), ins], [T`=`, ins + 14], [fr(4, 27), ins + 14]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VBody: React.FC<{ same: number; grid: number; ask: number }> = ({ same, grid, ask }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={135} start={0} color={VIO} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 250, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, ask, 10) }}>
        Each square is red, blue or green at random, each equally likely. What is the probability that no two squares that share a side are the same color?
      </div>
      <Grid cx={360} top={600} s={110} cols={5} cell={() => ({ start: grid })} />
      <Label x={720} y={620} center={false} start={grid} size={60} color={VIO}>2 × 5 grid</Label>
      {CS.map((c, i) => <Sw key={c} x={720 + i * 100} y={730} s={84} c={c} start={same + i * 6} />)}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VBody same={wf(scene, 0, 'same three')} grid={wf(scene, 0, 'the grid')} ask={wf(scene, 0, 'same rule')} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VBody same={-99} grid={-99} ask={-99} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const c1 = wf(scene, 0, 'first column'), four = wf(scene, 0, 'four new'), third = wf(scene, 0, 'one over three');
  return (
    <>
      <ChBoard cx={490} top={140} s={130} cols={5} fill={(c) => [[...GOOD[c], c === 0 ? c1 : four + (c - 1) * 9]]}
        fracs={[0, 1, 2, 3, 4].map((c) => (c === 0 ? [fr(2, 3), wf(scene, 0, 'two over three')] : [fr(1, 3), third + (c - 1) * 5]))} />
      <EqSplit x={930} y={230} size={72} parts={[[T`3 \times 3 \times 3 \times 3 \times 3`, wf(scene, 1, 'five threes')], [T`{}= 243`, wf(scene, 1, 'two hundred')]]} />
      <EqSplit x={150} y={620} size={76} parts={[[fr(T`2 \times 1 \times 1 \times 1 \times 1`, 243), wf(scene, 1, 'so the answer')], [T`=`, wf(scene, 1, 'the answer')], [fr(2, 243), L2 + 2]]} lastColor={OK} />
      <Confetti x={1400} y={560} start={L2 + 2} seed={11} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const slot = [wf(scene, 0, 'one column'), wf(scene, 0, 'at a time'), wf(scene, 0, 'time') + 12];
  const cnt = wf(scene, 0, 'count the good'), div = wf(scene, 0, 'then divide');
  return (
    <>
      <Win to={L1 + 20}>
        <Card x={160} y={150} w={1600} h={250} start={cnt} color={VIO} />
        <Label x={960} y={180} start={cnt} size={64} weight={900}>Count the good colorings, one column at a time.</Label>
        <Label x={960} y={290} start={div} size={60} color={VIO}>Then divide by all the colorings.</Label>
        <ChBoard cx={560} top={460} s={150} q={false} fill={(c) => [[...GOOD[c], slot[c]]]} />
        <Eq x={1050} y={510} start={div} tex={T`\dfrac{\text{good}}{\text{all}}`} size={110} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Good luck!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': Sol1All,
  'sol1-first': Sol1First,
  'sol1-next': Sol1Next,
  'sol1-always': Sol1Always,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 2×3 board, two squares colored, and a die. No number, no fraction.
export const Thumb: React.FC = () => {
  const s = 150;
  const fill: (Col | null)[] = ['R', 'B', null, null, null, null];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Pure', <span key="l" style={{ color: RED }}>Luck?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 540 }}>
        {fill.map((c, i) => (
          <div key={i} style={{ position: 'absolute', left: (i % 3) * (s + 10), top: 40 + Math.floor(i / 3) * (s + 10), width: s, height: s, boxSizing: 'border-box', background: c ? PC[c] : '#fff', border: `7px solid ${INK}`, borderRadius: 22, color: c ? '#fff' : MET, fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c ?? '?'}</div>
        ))}
        <svg style={{ position: 'absolute', left: 446, top: 316 }} width={220} height={220} viewBox="-110 -110 220 220">
          <g transform="rotate(14)">
            <rect x={-80} y={-80} width={160} height={160} rx={30} fill="#fff" stroke={INK} strokeWidth={8} />
            {[[-42, -42], [42, -42], [0, 0], [-42, 42], [42, 42]].map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={15} fill={VIO} />)}
          </g>
        </svg>
      </div>
    </ThumbFrame>
  );
};
