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

export const SLUG = '2026-12-21-standing-dominoes-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // standing domino
const VIO = C.violet; // lying domino / block
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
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

// ---------- generic building blocks ----------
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX (size px); nodes are plain text (0.78 x size px). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 62, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, marginLeft: typeof t !== 'string' && String((t as React.ReactElement<{ children?: string }>)?.props?.children ?? '').startsWith(',') ? -14 : 0, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, pad = 28, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: `6px ${pad}px`, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * dim;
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

// ---------- the domino board ----------
const Grid: React.FC<{ x: number; y: number; c: number; n: number; start?: number; end?: number; opacity?: number }> = ({ x, y, c, n, start = 0, end = INF, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: n * c, height: 2 * c, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * opacity }}>
      {Array.from({ length: 2 * n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: (i % n) * c, top: Math.floor(i / n) * c, width: c, height: c, boxSizing: 'border-box', border: '2px solid #333', background: '#f3f4f8' }} />
      ))}
    </div>
  );
};

type Tone = 'n' | 'red' | 'ghost' | 'grey';
/** One piece on a board whose top-left is (x, y) with cell c. S standing (1 column), B block (2x2), L lying (2x1, row r). */
const Pc: React.FC<{ kind: 'S' | 'B' | 'L'; x: number; y: number; c: number; col: number; start: number; end?: number; col0?: number; slideAt?: number; moves?: [number, number][]; tone?: Tone; drop?: boolean; r?: number; glow?: number }> = ({
  kind, x, y, c, col, start, end = INF, col0, slideAt = 0, moves, tone = 'n', drop = true, r = 0, glow = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, 12);
  let cc = col0 === undefined ? col : col0 + (col - col0) * ease(f, slideAt, 16);
  if (moves) for (const [mf, mc] of moves) cc += (mc - cc) * ease(f, mf, 16);
  const px = x + cc * c;
  const py = y + (drop ? (1 - e) * -60 : 0) + (kind === 'L' ? r * c : 0);
  const op = e * (1 - ease(f, end - 7, 7)) * (tone === 'ghost' ? 0.3 : tone === 'grey' ? 0.5 : 1);
  const fill = tone === 'red' ? RED : tone === 'grey' ? '#aeb4c2' : kind === 'S' ? GRN : VIO;
  const rad = Math.max(6, c * 0.18);
  if (kind === 'S') {
    return <div style={{ position: 'absolute', left: px + c * 0.08, top: py + c * 0.08, width: c * 0.84, height: 2 * c * 0.92, borderRadius: rad, background: fill, opacity: op, boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }} />;
  }
  if (kind === 'L') {
    return <div style={{ position: 'absolute', left: px + c * 0.08, top: py + c * 0.08, width: 2 * c * 0.92, height: c * 0.84, borderRadius: rad, background: fill, opacity: op, boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }} />;
  }
  return (
    <div style={{ position: 'absolute', left: px + c * 0.05, top: py + c * 0.05, width: 2 * c * 0.9, height: 2 * c * 0.9, boxSizing: 'border-box', borderRadius: rad + 4, border: `${Math.max(3, c * 0.06)}px solid ${tone === 'red' ? RED : 'rgba(123,97,255,0.38)'}`, padding: c * 0.06, display: 'flex', flexDirection: 'column', gap: Math.max(3, c * 0.05), opacity: op,
      boxShadow: glow > 0 ? `0 0 ${14 + 16 * glow}px ${VIO}` : '0 3px 8px rgba(30,40,80,0.12)', background: 'rgba(123,97,255,0.08)' }}>
      <div style={{ flex: 1, background: fill, borderRadius: rad * 0.7 }} />
      <div style={{ flex: 1, background: fill, borderRadius: rad * 0.7 }} />
    </div>
  );
};

/** A string of S / B pieces laid left to right from column 0. */
const Seq: React.FC<{ x: number; y: number; c: number; seq: string; starts: number[]; end?: number; tone?: Tone; drop?: boolean; glow?: number }> = ({ x, y, c, seq, starts, end = INF, tone = 'n', drop = true, glow = 0 }) => {
  let col = 0;
  return (
    <>
      {seq.split('').map((k, i) => {
        const cc = col;
        col += k === 'S' ? 1 : 2;
        return <Pc key={i} kind={k as 'S' | 'B'} x={x} y={y} c={c} col={cc} start={starts[i]} end={end} tone={tone} drop={drop} glow={glow} />;
      })}
    </>
  );
};

const Caret: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; num?: number; numAt?: number; tag?: string; tagAt?: number; fill?: boolean }> = ({
  x, y, start, end = INF, color = AMB, num, numAt = 0, tag, tagAt = 0, fill = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x - 18, top: y, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderBottom: `32px solid ${color}`, filter: fill ? 'drop-shadow(0 0 6px rgba(245,159,10,0.8))' : 'none' }} />
      {num !== undefined && f >= numAt && <div style={{ position: 'absolute', left: x - 40, top: y + 34, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: AMB, opacity: ease(f, numAt, 6) }}>{num}</div>}
      {tag && f >= tagAt && <div style={{ position: 'absolute', left: x - 80, top: y + 34, width: 160, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, tagAt, 8) }}>{tag}</div>}
    </div>
  );
};

// ---------- question card and choices ----------
const CH = [10, 11, 12, 13, 89];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      The {mk(m1, <>2 × 10 board</>)} shown is covered with {mk(m2, <>1 × 2 dominoes</>)}, with no gaps or overlaps. How many coverings have {mk(m3, <>no two standing (vertical) dominoes side by side</>)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- case table (sol1-cases and variant-answer) ----------
const RowBg: React.FC<{ x: number; y: number; w: number; start: number; end?: number; lit?: boolean }> = ({ x, y, w, start, end = INF, lit = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 76, borderRadius: 20, boxSizing: 'border-box', background: lit ? 'rgba(33,196,93,0.12)' : '#fff', border: `3px solid ${lit ? OK : C.line}`, opacity: ease(f, start, 10) }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rule = wf(scene, 0, 'which rule');
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - rule) / 40)));
  return (
    <>
      <Grid x={480} y={400} c={96} n={10} start={-10} />
      <div style={{ position: 'absolute', left: 1080, top: 190, background: RED, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(239,67,67,0.35)', ...fadeUp(f, wf(scene, 0, 'eighty-nine'), 10) }}>
        Shirley: 89
        <span style={{ marginLeft: 22, display: 'inline-block', width: 72, height: 72, lineHeight: '72px', textAlign: 'center', borderRadius: '50%', background: '#fff', color: RED, fontSize: 56 }}>?</span>
      </div>
      <Chip x={960} y={690} center start={rule} color={VIO} soft size={60}>
        <span style={{ display: 'inline-block', transform: `scale(${1 + 0.12 * pulse})` }}>rule?</span>
      </Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const c = 96 - 24 * k;
  const pulses = [wf(scene, 3, 'ten'), wf(scene, 3, 'eleven'), wf(scene, 3, 'twelve'), wf(scene, 3, 'thirteen'), wf(scene, 3, 'eighty-nine')];
  return (
    <>
      <Grid x={480 + 120 * k} y={400 - 250 * k} c={c} n={10} />
      <QCard y={330} w={1800} sz={50} m1={wf(scene, 1, 'two by ten')} m2={wf(scene, 1, 'one by two')} m3={wf(scene, 2, 'no two standing')} />
      <ChoiceRow x={150} y={650} size={56} pulses={pulses} start={6} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const X = 600, Y = 520, c = 72;
  const adj = wf(scene, 1, 'two standing');
  const never = wf(scene, 1, 'never');
  const cols = wf(scene, 1, 'columns');
  const stand = wf(scene, 0, 'standing');
  const lying = wf(scene, 0, 'lying');
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={395} size={48} />
      <Grid x={X} y={Y} c={c} n={10} />
      <Win from={0} to={L2}>
        <Pc kind="S" x={X} y={Y} c={c} col={1} start={wf(scene, 0, 'one whole column', 0, -20)} />
        <Pc kind="L" x={X} y={Y} c={c} col={4} r={0} start={wf(scene, 0, 'two squares')} />
        <Label x={X + 1.5 * c} y={Y + 2 * c + 8} start={stand + 6} size={48} color={GRN}>standing</Label>
        <Label x={X + 5 * c} y={Y + 2 * c + 8} start={lying + 6} size={48} color={VIO}>lying</Label>
      </Win>
      <Win from={L2}>
        <Pc kind="S" x={X} y={Y} c={c} col={1} start={adj} />
        <Pc kind="S" x={X} y={Y} c={c} col={2} start={adj + 10} />
        <Label x={960} y={Y + 2 * c + 20} start={never} size={52} color={RED}>✗ side by side: not allowed</Label>
        <Pc kind="S" x={X} y={Y} c={c} col={6} start={cols + 6} />
        <Pc kind="S" x={X} y={Y} c={c} col={8} start={cols + 12} />
        <Label x={960} y={760} start={cols + 20} size={52} color={OK}>✓ a gap of one column: allowed</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} sz={48} y={140} />
    <ChoiceRow x={60} y={470} size={48} />
    <Grid x={140} y={610} c={64} n={10} />
    <Countdown scene={scene} seconds={5} x={1560} y={596} tick={TICK} />
  </>
);

// ---------- solution 1: blocks ----------
const BX = 560, BY = 250, BC = 80;
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const then = wf(scene, 0, 'then');
  const stk = wf(scene, 1, 'stacked pair');
  const pulse = (s: number, d = 40) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
  // ghost standing domino bouncing off in column 1 (line 1)
  const gs = wf(scene, 0, 'stand');
  const t = f - gs;
  const gy = t < 0 ? -80 : t < 10 ? -80 + 8 * t : t < 22 ? 0 - (t - 10) * 6.7 : -80;
  const gOp = t < 0 ? 0 : t < 6 ? t / 6 : t < 22 ? 1 : Math.max(0, 1 - (t - 22) / 10);
  const seqStarts = [wf(scene, 2, 'block'), wf(scene, 2, 'standing'), wf(scene, 2, 'the same thing'), wf(scene, 2, 'repeats'), wf(scene, 2, 'all the way'), wf(scene, 2, 'across')];
  const swp = ease(f, wf(scene, 2, 'the same thing'), 78);
  return (
    <>
      <Grid x={BX} y={BY} c={BC} n={10} />
      <Win from={0} to={L3}>
        <div style={{ position: 'absolute', left: BX - 8, top: BY - 8, width: 2 * BC + 16, height: 2 * BC + 16, boxSizing: 'border-box', border: `5px dashed ${AMB}`, borderRadius: 18, opacity: ease(f, 0, 12) }} />
      </Win>
      <Win from={0} to={L2}>
        <Pc kind="L" x={BX} y={BY} c={BC} col={0} r={0} start={wf(scene, 0, 'covers')} />
        {f >= then && f < gs && <div style={{ position: 'absolute', left: BX + 4, top: BY + BC + 4, width: BC - 8, height: BC - 8, borderRadius: 10, border: `6px solid ${AMB}`, opacity: 0.3 + 0.7 * pulse(then, 30) }} />}
        <div style={{ position: 'absolute', left: BX + BC * 0.08, top: BY + BC * 0.08 + gy, width: BC * 0.84, height: 2 * BC * 0.92, borderRadius: 14, background: RED, opacity: gOp * 0.75, border: `4px solid ${RED}` }} />
      </Win>
      <Win from={L2} to={L3}>
        <Pc kind="L" x={BX} y={BY} c={BC} col={0} r={0} start={0} drop={false} />
        <Pc kind="L" x={BX} y={BY} c={BC} col={0} r={1} start={wf(scene, 1, 'lies')} />
        <div style={{ position: 'absolute', left: BX - 4, top: BY - 4, width: 2 * BC + 8, height: 2 * BC + 8, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${VIO}`, boxShadow: `0 0 ${10 + 30 * pulse(stk, 50)}px ${VIO}`, opacity: ease(f, stk, 10) }} />
        <Label x={BX + BC} y={BY + 2 * BC + 30} start={wf(scene, 1, 'two by two')} size={56} color={VIO} weight={900}>block = 2 × 2</Label>
      </Win>
      <Win from={L3}>
        <Seq x={BX} y={BY} c={BC} seq="BSBBSB" starts={seqStarts} />
      </Win>
      {f >= wf(scene, 2, 'the same thing') && f < L4 + 30 && (
        <div style={{ position: 'absolute', left: BX, top: BY - 48, width: 10 * BC * swp, height: 12, borderRadius: 6, background: AMB, opacity: 1 - ease(f, L4, 20) }}>
          <div style={{ position: 'absolute', right: -10, top: -14, width: 0, height: 0, borderTop: '20px solid transparent', borderBottom: '20px solid transparent', borderLeft: `30px solid ${AMB}` }} />
        </div>
      )}
      {/* alphabet */}
      <Pc kind="S" x={BX - 20} y={540} c={BC} col={0} start={wf(scene, 3, 'one column')} />
      <Label x={BX + 80} y={580} start={wf(scene, 3, 'one column', 0, 4)} size={52} color={GRN} center={false} weight={900}>1 column</Label>
      <Pc kind="B" x={BX + 560} y={540} c={BC} col={0} start={wf(scene, 3, 'two columns')} />
      <Label x={BX + 760} y={580} start={wf(scene, 3, 'two columns', 0, 4)} size={52} color={VIO} center={false} weight={900}>2 columns</Label>
    </>
  );
};

// ---------- solution 1: cases ----------
const CX = 60, CY = 330, CC = 64; // board
const TX = 760, TW = 1120; // table
const RYk = (k: number) => 170 + k * 84;
const CaseRows: React.FC<{ x: number; w: number; labelX: number; noteX: number; resX: number; rows: { label: string; at: number }[]; ry?: (k: number) => number }> = ({ x, w, labelX, rows, ry = RYk }) => (
  <>
    {rows.map((r, k) => (
      <div key={k}>
        <RowBg x={x} y={ry(k)} w={w} start={r.at} />
        <Label x={labelX} y={ry(k) + 8} center={false} start={r.at + 2} size={52} color={VIO} weight={900}>{r.label}</Label>
      </div>
    ))}
  </>
);
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const [L2, L3, L4, L5, L6, L7, L8, L9, L10] = [A(1), A(2), A(3), A(4), A(5), A(6), A(7), A(8), A(9)];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const NX = TX + 270, RX = TX + TW - 270;
  const end = lineEnd(scene, 9);
  const col = (k: number) => CX + k * CC;
  const gA = w(2, 'between');
  const gB = w(2, 'or at', 0, 14);
  // L7 zig-zag
  const zz = sq(scene, 6, 'stand block stand block stand block stand');
  const rowY = RYk;
  return (
    <>
      <Grid x={CX} y={CY} c={CC} n={10} end={L3} />
      <Grid x={CX} y={CY} c={CC} n={8} start={L3} end={gA} />
      <Grid x={CX} y={CY} c={CC} n={10} start={gA} end={L4} />
      <Grid x={CX} y={CY} c={CC} n={8} start={L4} end={L6} />
      <Grid x={CX} y={CY} c={CC} n={10} start={L6} end={L9} />
      {/* table rows (label / note / result) */}
      <CaseRows x={TX} w={TW} labelX={TX + 24} noteX={NX} resX={RX} rows={[
        { label: '5 blocks', at: w(0, 'five blocks') },
        { label: '4 blocks', at: w(1, 'four blocks') },
        { label: '3 blocks', at: w(5, 'three blocks') },
        { label: '2 blocks', at: w(7, 'two blocks') },
      ]} />
      {/* L1: 5 blocks */}
      <Win from={0} to={L2}>
        <Seq x={CX} y={CY} c={CC} seq="BBBBB" starts={[0, 1, 2, 3, 4].map((k) => w(0, 'fill', 0, k * 7))} />
        <Label x={CX + 5 * CC} y={CY + 2 * CC + 14} start={w(0, 'ten columns')} size={52} color={MET}>10 columns</Label>
      </Win>
      <Label x={RX} y={rowY(0) + 6} center={false} start={w(0, 'one covering', 0, -4)} size={56} color={OK} weight={900}>1</Label>
      {/* L2: S B B S B B */}
      <Win from={L2} to={L3}>
        <Seq x={CX} y={CY} c={CC} seq="SBBSBB" starts={[w(1, 'two standing'), w(1, 'four blocks fill', 0, 6), w(1, 'four blocks fill', 0, 14), w(1, 'standing dominoes', 0, 14), w(1, 'four blocks fill', 0, 22), w(1, 'eight', 0, 6)]} />
      </Win>
      <EqSplit x={NX} y={rowY(1) + 4} end={L4} parts={[[W('8 columns'), w(1, 'eight')], [W('+ 2 standing'), w(1, 'two standing')]]} />
      {/* L3-L5: 4 blocks, 5 gaps */}
      <Win from={L3} to={L6}>
        {[0, 1, 2, 3].map((k) => (
          <Pc key={k} kind="B" x={CX} y={CY} c={CC} col={2 * k} start={L3 + 6 + k * 5} moves={[[gA, k ? 2 * k + 1 : 0], [gB, 2 * k + 1], [L4 + 4, 2 * k]]} />
        ))}
        <Pc kind="S" x={CX} y={CY} c={CC} col={2} start={gA + 8} end={gB - 4} />
        <Pc kind="S" x={CX} y={CY} c={CC} col={0} start={gB + 8} end={L4 + 2} />
        {[0, 1, 2, 3, 4].map((k) => (
          <Caret key={k} x={col(2 * k)} y={CY + 2 * CC + 6} start={L4 + 8 + k * 3} num={k + 1} numAt={w(3, 'four blocks', 0, 18) + k * 7} />
        ))}
      </Win>
      <EqSplit x={NX} y={rowY(1) + 4} parts={[[W('5 gaps'), w(3, 'five')], [W(', pick 2'), w(3, 'two')]]} end={L5 + 400} />
      <EqSplit x={60} y={572} end={L6} parts={[[T`5 \times 4 =`, w(4, 'five times four')], [T`20`, w(4, 'twenty')]]} />
      <Label x={480} y={584} start={w(4, 'five times four')} end={L6} size={48} color={MET} center={false}>1st: 5 · 2nd: 4 left</Label>
      <EqSplit x={60} y={645} end={L6} parts={[[T`20 \div 2 =`, w(4, 'over two')], [T`10`, w(4, 'ten')]]} lastColor={OK} />
      <Label x={RX} y={rowY(1) + 6} center={false} start={w(4, 'ten ways')} size={56} color={OK} weight={900}>10</Label>
      {/* L6: 3 blocks, 4 gaps, 4 waiting */}
      <Win from={L6} to={L7}>
        <Seq x={CX} y={CY} c={CC} seq="BBB" starts={[L6 + 2, L6 + 6, L6 + 10]} />
        {[0, 1, 2, 3].map((k) => (
          <Pc key={k} kind="S" x={CX} y={CY - 150} c={CC} col={2 * k} start={w(5, 'standing dominoes', 0, 2) + k * 5} drop={false} />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <Caret key={k} x={col(2 * k)} y={CY + 2 * CC + 6} start={w(5, 'gaps', 0, -6) + k * 3} />
        ))}
      </Win>
      <EqSplit x={NX} y={rowY(2) + 4} end={L8 + 400} parts={[[W('4 standing'), w(5, 'four standing')], [W(', 4 gaps'), w(5, 'four gaps')]]} />
      {/* L7: zig-zag */}
      <Win from={L7} to={L8}>
        <Pc kind="S" x={CX} y={CY} c={CC} col={0} start={zz[0]} />
        <Pc kind="B" x={CX} y={CY} c={CC} col={1} start={zz[1]} />
        <Pc kind="S" x={CX} y={CY} c={CC} col={3} start={zz[2]} />
        <Pc kind="B" x={CX} y={CY} c={CC} col={4} start={zz[3]} />
        <Pc kind="S" x={CX} y={CY} c={CC} col={6} start={zz[4]} />
        <Pc kind="B" x={CX} y={CY} c={CC} col={7} start={zz[5]} />
        <Pc kind="S" x={CX} y={CY} c={CC} col={9} start={zz[6]} />
      </Win>
      <Label x={RX} y={rowY(2) + 6} center={false} start={w(6, 'one way')} size={56} color={OK} weight={900}>1</Label>
      {/* L8: 2 blocks, 3 gaps, 6 waiting */}
      <Win from={L8} to={L9}>
        <Pc kind="B" x={CX} y={CY} c={CC} col={1} col0={0} slideAt={w(7, 'three gaps', 0, 6)} start={L8 + 2} drop={false} />
        <Pc kind="B" x={CX} y={CY} c={CC} col={4} col0={2} slideAt={w(7, 'three gaps', 0, 6)} start={L8 + 6} drop={false} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Pc key={k} kind="S" x={CX} y={CY - 150} c={CC} col={k * 1.4} start={w(7, 'six standing', 0, 4) + k * 4} end={k < 3 ? w(7, 'three gaps', 0, 14) + k * 10 : INF} tone={k >= 3 && f >= w(7, 'no room') ? 'red' : 'n'} drop={false} />
        ))}
        {[0, 3, 6].map((cc, k) => (
          <Pc key={'d' + k} kind="S" x={CX} y={CY} c={CC} col={cc} start={w(7, 'three gaps', 0, 14) + k * 10} />
        ))}
        {[0, 1, 2].map((k) => (
          <Caret key={k} x={col(2 * k)} y={CY + 2 * CC + 6} start={w(7, 'three gaps', 0, -6) + k * 3} end={w(7, 'three gaps', 0, 14)} />
        ))}
      </Win>
      <EqSplit x={NX} y={rowY(3) + 4} parts={[[W('6 standing'), w(7, 'six standing')], [W(', 3 gaps'), w(7, 'three gaps')]]} end={L9 + 400} />
      <Label x={RX} y={rowY(3) + 6} center={false} start={w(7, 'no room')} size={52} color={RED} weight={900}>no room</Label>
      <Label x={TX + 24} y={rowY(4) + 6} center={false} start={w(7, 'fewer blocks')} size={52} color={MET} weight={800}>fewer blocks: worse</Label>
      {/* L9-L10: total */}
      <EqSplit x={960} y={610} center size={84} parts={[['1', w(8, 'one')], ['+', w(8, 'plus')], ['10', w(8, 'ten')], ['+', w(8, 'plus', 0, 0, 1)], ['1', w(8, 'one', 0, 0, 1)], ['= 12', L10 + 2]]} lastColor={OK} />
      <ChoiceRow x={300} y={750} size={52} greenAt={w(9, 'choice c', 1)} />
      <Confetti x={1720} y={700} start={end} seed={4} />
      <Badge x={1720} y={700} value="12" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: growing table ----------
const SX = 520, SP = 128, SW = 120;
const cx = (n: number) => SX + (n - 1) * SP + SW / 2;
const HY = 200, VY = 296;
const A_TABLE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 5, 8: 7, 9: 9, 10: 12 };
const Cell: React.FC<{ n: number; row: 0 | 1; start: number; glow?: boolean; shown?: boolean }> = ({ n, row, start, glow = false }) => {
  const f = useCurrentFrame();
  const y = row === 0 ? HY : VY;
  const val = row === 0 ? n : A_TABLE[n];
  return (
    <div style={{ position: 'absolute', left: SX + (n - 1) * SP, top: y, width: SW, height: row === 0 ? 80 : 90, boxSizing: 'border-box', borderRadius: 16, background: row === 0 ? '#eef0f7' : '#fff', border: `4px solid ${glow ? OK : C.line}`, boxShadow: glow ? `0 0 ${14 + 10 * Math.sin(f / 6)}px ${OK}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: glow ? OK : C.ink }}>
      <span style={{ opacity: ease(f, start, 8), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, start))})` }}>{f >= start ? val : ''}</span>
    </div>
  );
};
const Arc: React.FC<{ from: number; to: number; start: number; color: string; end?: number }> = ({ from, to, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = cx(from), x2 = cx(to), top = HY - 12;
  const h = 30 + Math.abs(x2 - x1) * 0.2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <path d={`M ${x1} ${top} Q ${(x1 + x2) / 2} ${top - h * 1.6} ${x2} ${top}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - ease(f, start, 14))} />
      <circle cx={x2} cy={top} r={10} fill={color} />
    </svg>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const [L2, L3, L4, L5, L6, L7, L8, L9, L10] = [A(1), A(2), A(3), A(4), A(5), A(6), A(7), A(8), A(9)] as number[];
  void L2; void L3;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tbl = w(0, 'table');
  const l7 = sq(scene, 7, 'four one one two five two one three six two two four');
  const l8 = sq(scene, 8, 'seven three two five eight four three seven nine five four nine');
  const sOf = (...xs: number[]) => xs;
  void sOf;
  const SMALL = 34;
  const PY1 = 404, PY2 = 482;
  const mini = (n: number, y: number, seq: string, st: number, tone: Tone = 'n', end = INF) => (
    <>
      <Grid x={SX + (n - 1) * SP + 20} y={y} c={SMALL} n={seq === 'S' ? 1 : seq === 'B' ? 2 : 3} start={st} end={end} />
      <Seq x={SX + (n - 1) * SP + 20} y={y} c={SMALL} seq={seq} starts={seq.split('').map(() => st + 2)} tone={tone} drop={false} end={end} />
    </>
  );
  const SY = 600, SC = 56, SXX = 360; // leftmost strip
  return (
    <>
      <Label x={60} y={HY + 14} center={false} start={tbl} size={52} weight={900}>width</Label>
      <Label x={60} y={VY + 18} center={false} start={tbl} size={52} weight={900}>good coverings</Label>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <div key={n} style={{ opacity: ease(f, tbl + n, 8) }}>
          <Cell n={n} row={0} start={[INF, w(1, 'one'), w(2, 'two'), w(3, 'three'), l7[0], l7[4], l7[8], l8[0], l8[4], l8[8], w(9, 'ten')][n] ?? INF} />
          <Cell n={n} row={1} glow={n === 10 && f >= w(9, 'twelve')} start={[INF, w(1, 'one', 0, 0, 1), w(2, 'one'), w(3, 'two'), l7[3], l7[7], l7[11], l8[3], l8[7], l8[11], w(9, 'twelve')][n] ?? INF} />
        </div>
      ))}
      {/* pictures under the first three cells */}
      {mini(1, PY1, 'S', w(1, 'standing'))}
      {mini(2, PY1, 'B', w(2, 'block'))}
      <Win from={w(2, 'two standing')} to={INF}>
        <Grid x={SX + SP + 20} y={PY2} c={SMALL} n={2} />
        <Pc kind="S" x={SX + SP + 20} y={PY2} c={SMALL} col={0} start={w(2, 'two standing')} tone="ghost" drop={false} />
        <Pc kind="S" x={SX + SP + 20} y={PY2} c={SMALL} col={1} start={w(2, 'two standing', 0, 4)} tone="ghost" drop={false} />
        <div style={{ position: 'absolute', left: SX + SP + 20 + 2 * SMALL + 10, top: PY2 - 6, fontSize: 56, fontWeight: 900, color: RED }}>✗</div>
      </Win>
      {mini(3, PY1, 'SB', w(3, 'stand then'))}
      {mini(3, PY2, 'BS', w(3, 'block then'))}
      {/* L5: leftmost = block */}
      <Win from={w(4, 'look at')} to={L6}>
        <Grid x={SXX} y={SY} c={SC} n={12} />
        <Pc kind="B" x={SXX} y={SY} c={SC} col={0} start={w(4, 'a block')} glow={0.5} />
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(4, 'two columns'), 10) }} width={1920} height={1080}>
          <path d={`M ${SXX + 2 * SC + 6} ${SY + 2 * SC + 22} v 14 H ${SXX + 12 * SC - 6} v -14`} stroke={MET} strokeWidth={6} fill="none" />
        </svg>
        <Label x={SXX + 7 * SC} y={SY + 2 * SC + 44} start={w(4, 'two columns')} size={48} color={C.muted}>2 columns shorter</Label>
      </Win>
      {/* L6: leftmost = standing, block forced */}
      <Win from={L6} to={L7}>
        <Grid x={SXX} y={SY} c={SC} n={12} />
        <Pc kind="S" x={SXX} y={SY} c={SC} col={0} start={w(5, 'standing')} />
        <Pc kind="B" x={SXX} y={SY} c={SC} col={1} start={w(5, 'a block must')} glow={0.8} />
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(5, 'three columns'), 10) }} width={1920} height={1080}>
          <path d={`M ${SXX + 3 * SC + 6} ${SY + 2 * SC + 22} v 14 H ${SXX + 12 * SC - 6} v -14`} stroke={MET} strokeWidth={6} fill="none" />
        </svg>
        <Label x={SXX + 7.5 * SC} y={SY + 2 * SC + 44} start={w(5, 'three columns')} size={48} color={C.muted}>3 columns shorter</Label>
      </Win>
      {/* L7: the rule */}
      <Win from={L7} to={L8}>
        <Card x={300} y={560} w={1320} h={260} start={L7} color={VIO} />
        <EqSplit x={360} y={590} parts={[[W('count ='), w(6, 'count')], [<span key="a" style={{ color: VIO }}>(count</span>, w(6, 'count', 0, 0, 1)], [<span key="b" style={{ color: VIO }}>2</span>, w(6, 'two')], [<span key="c" style={{ color: VIO }}>widths back)</span>, w(6, 'widths')]]} />
        <EqSplit x={360} y={690} parts={[[W('+'), w(6, 'plus')], [<span key="a" style={{ color: GRN }}>(count</span>, w(6, 'count', 0, 0, 2)], [<span key="b" style={{ color: GRN }}>3</span>, w(6, 'three')], [<span key="c" style={{ color: GRN }}>widths back)</span>, w(6, 'widths', 0, 0, 1)]]} />
      </Win>
      {/* L8-L9: fill widths */}
      {[0, 1, 2].map((k) => {
        const n = 4 + k;
        const eqY = 590;
        const ex = 150 + k * 560;
        const parts = (a: number, b: number, _hs: number, es: number, rs: number): Part[] => [[T`${a} + ${b} =`, es], [`${A_TABLE[n]}`, rs]];
        return (
          <div key={n}>
            <Arc from={n - 2} to={n} start={l7[k * 4 + 1] - 6} end={L9} color={VIO} />
            <Arc from={n - 3} to={n} start={l7[k * 4 + 2] - 2} end={L9} color={GRN} />
            <EqSplit x={ex} y={eqY} end={L9} parts={parts(A_TABLE[n - 2], A_TABLE[n - 3], 0, l7[k * 4 + 1] - 2, l7[k * 4 + 3])} />
          </div>
        );
      })}
      {[0, 1, 2].map((k) => {
        const n = 7 + k;
        const ex = 150 + k * 560;
        return (
          <div key={n}>
            <Arc from={n - 2} to={n} start={l8[k * 4 + 1] - 6} end={L10} color={VIO} />
            <Arc from={n - 3} to={n} start={l8[k * 4 + 2] - 2} end={L10} color={GRN} />
            <EqSplit x={ex} y={590} end={L10} parts={[[T`${A_TABLE[n - 2]} + ${A_TABLE[n - 3]} =`, l8[k * 4 + 1] - 2], [`${A_TABLE[n]}`, l8[k * 4 + 3]]]} />
          </div>
        );
      })}
      {/* L10: width 10 */}
      <Arc from={8} to={10} start={w(9, 'seven')} color={VIO} />
      <Arc from={7} to={10} start={w(9, 'five', 0, -4)} color={GRN} />
      <EqSplit x={560} y={590} parts={[[T`7 + 5 =`, w(9, 'seven', 0, -4)], [T`12`, w(9, 'twelve')]]} lastColor={OK} />
      <Chip x={960} y={720} center start={w(9, 'when')} color={GRN} size={56}>Best for long boards</Chip>
    </>
  );
};

// ---------- traps ----------
const TCW = 900, TCH = 340;
const TrapCard: React.FC<{ x: number; y: number; start: number; next: number; head: string; text: string; children?: React.ReactNode }> = ({ x, y, start, next, head, text, children }) => {
  const f = useCurrentFrame();
  const dim = f >= next ? 0.4 : 1;
  return (
    <Win from={start} dim={dim}>
      <Card x={x} y={y} w={TCW} h={TCH} start={start - 1} color={RED} />
      <Chip x={x + 24} y={y + 18} start={start} color={RED} size={56}>{head}</Chip>
      <Label x={x + 28} y={y + 108} center={false} start={start + 6} size={48} weight={700} color={C.ink}>{text}</Label>
      {children}
    </Win>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const A = (i: number) => at(scene, i);
  const [L1, L2, L3, L4] = [A(0), A(1), A(2), A(3)];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const X1 = 50, X2 = 970, Y1 = 130, Y2 = 490;
  const chips = (x: number, y: number, st: number) => (
    <>
      <Chip x={x + 24} y={y + 200} start={st} color={OK} size={48} pad={18}>4 blocks → 10</Chip>
      <Chip x={x + 520} y={y + 200} start={st} color={MET} soft size={48} pad={18}>other cases</Chip>
    </>
  );
  const SZ = 40;
  return (
    <>
      <TrapCard x={X1} y={Y1} start={L1} next={L2} head="E · 89" text="rule ignored, every covering" />
      <TrapCard x={X2} y={Y1} start={L2} next={L3} head="A · 10" text="only the case with 2 standing">
        {chips(X2, Y1, w(1, 'two standing'))}
      </TrapCard>
      <TrapCard x={X1} y={Y2} start={L3} next={L4} head="B · 11" text="forgot the all-blocks board">
        <Grid x={X1 + 24} y={Y2 + 190} c={48} n={10} start={w(2, 'no standing')} />
        <Seq x={X1 + 24} y={Y2 + 190} c={48} seq="BBBBB" starts={[0, 1, 2, 3, 4].map((k) => w(2, 'no standing') + k * 3)} tone="grey" drop={false} />
        <Chip x={X1 + 520} y={Y2 + 205} start={w(2, 'at all')} color={AMB} size={48}>forgotten</Chip>
      </TrapCard>
      <TrapCard x={X2} y={Y2} start={L4} next={INF} head="D · 13" text="zig-zag counted twice">
        <Grid x={X2 + 24} y={Y2 + 170} c={SZ} n={10} start={w(3, 'zig-zag')} />
        <Seq x={X2 + 24} y={Y2 + 170} c={SZ} seq="SBSBSBS" starts={[0, 1, 2, 3, 4, 5, 6].map((k) => w(3, 'zig-zag') + k * 2)} drop={false} />
        <Grid x={X2 + 24 + 440} y={Y2 + 170} c={SZ} n={10} start={w(3, 'once from')} />
        <div style={{ position: 'absolute', left: X2 + 24 + 440, top: Y2 + 170, width: 10 * SZ, height: 2 * SZ, transform: 'scaleX(-1)' }}>
          <Seq x={0} y={0} c={SZ} seq="SBSBSBS" starts={[0, 1, 2, 3, 4, 5, 6].map((k) => w(3, 'once from') + k * 2)} drop={false} />
        </div>
        <Chip x={X2 + 24} y={Y2 + 258} start={w(3, 'each end', 0, 4)} color={AMB} size={48}>same covering!</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VX = 564, VYY = 330, VC = 72;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={960} y={170} start={wf(scene, 0, 'two by eleven')} size={100} weight={900} color={VIO}>2 × 11</Label>
      <Grid x={VX} y={VYY} c={VC} n={11} start={4} />
      <Card x={300} y={560} w={1320} h={150} start={at(scene, 1)} color={GRN} />
      <Label x={960} y={600} start={wf(scene, 1, 'no two')} size={56} weight={900}>no two standing dominoes side by side</Label>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={640} y={170} start={0} size={100} weight={900} color={VIO}>2 × 11</Label>
    <Grid x={100} y={330} c={64} n={11} />
    <Label x={452} y={500} start={0} size={52} weight={800}>no two standing side by side</Label>
    <Countdown scene={scene} seconds={5} x={1500} y={596} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VBX = 40, VBY = 330, VBC = 64;
const VTX = 800, VTW = 1080;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const [L2, L3, L4, L5, L6, L7] = [A(1), A(2), A(3), A(4), A(5), A(6)];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const NX = VTX + 250, RX = VTX + VTW - 250;
  const end = lineEnd(scene, 6);
  const col = (k: number) => VBX + k * VBC;
  const hopY = VBY - 150;
  // line 2: the slide with ghosts
  const slideT = [0, 1, 2, 3, 4, 5].map((k) => w(1, 'it fits', 0, k * 14));
  const cnt = slideT.filter((s) => f >= s).length;
  return (
    <>
      <Grid x={VBX} y={VBY} c={VBC} n={11} />
      <CaseRows x={VTX} w={VTW} labelX={VTX + 24} noteX={NX} resX={RX} rows={[
        { label: '5 blocks', at: w(1, 'five blocks') },
        { label: '4 blocks', at: w(2, 'four blocks') },
        { label: '3 blocks', at: w(4, 'three blocks') },
      ]} />
      {/* L1 */}
      <Win from={0} to={L2}>
        <Seq x={VBX} y={VBY} c={VBC} seq="BBBBB" starts={[0, 1, 2, 3, 4].map((k) => w(0, 'blocks') + k * 4)} tone="ghost" />
        <div style={{ position: 'absolute', left: col(10) + 4, top: VBY + 4, width: VBC - 8, height: 2 * VBC - 8, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 12, opacity: ease(f, w(0, 'fill'), 10) }} />
      </Win>
      <Chip x={VBX + 5.5 * VBC} y={VBY + 2 * VBC + 20} center start={0} end={L2} color={AMB} size={56}>11 is odd</Chip>
      {/* L2: 5 blocks, 6 gaps, one standing slides */}
      <Win from={L2} to={L3}>
        <Seq x={VBX} y={VBY} c={VBC} seq="BBBBB" starts={[0, 1, 2, 3, 4].map((k) => L2 + 2 + k * 3)} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Caret key={k} x={col(2 * k)} y={VBY + 2 * VBC + 6} start={w(1, 'five blocks', 0, 30) + k * 3} />
        ))}
        {slideT.map((s, k) => (
          <Pc key={k} kind="S" x={VBX} y={hopY} c={VBC} col={2 * k} start={s} end={k < 5 ? slideT[k + 1] : INF} drop={false} />
        ))}
        {slideT.slice(0, 5).map((s, k) => (
          <Pc key={'g' + k} kind="S" x={VBX} y={hopY} c={VBC} col={2 * k} start={slideT[k + 1]} tone="ghost" drop={false} />
        ))}
        <Label x={VBX + 5.5 * VBC} y={VBY + 2 * VBC + 50} start={slideT[0]} size={72} weight={900} color={OK}>×{cnt}</Label>
      </Win>
      <EqSplit x={NX} y={RYk(0) + 4} end={L3 + 400} parts={[[W('1 standing'), w(1, 'one')], [W(', 6 gaps'), w(1, 'six', 0, 0, 0)]]} />
      <Label x={RX} y={RYk(0) + 6} center={false} start={w(1, 'six ways')} size={56} color={OK} weight={900}>6</Label>
      {/* L3-L4: 4 blocks, 5 gaps, 3 standing */}
      <Win from={L3} to={L5}>
        <Seq x={VBX} y={VBY} c={VBC} seq="BBBB" starts={[0, 1, 2, 3].map((k) => L3 + 4 + k * 4)} />
        {[0, 1, 2, 3, 4].map((k) => (
          <Caret key={k} x={col(2 * k)} y={VBY + 2 * VBC + 6} start={w(2, 'five gaps', 0, -4) + k * 3}
            fill={k % 2 === 0 && f >= w(2, 'pick')} tag={k % 2 === 1 ? 'empty' : undefined} tagAt={w(3, 'empty')} />
        ))}
        {[0, 1, 2].map((k) => (
          <Pc key={k} kind="S" x={VBX} y={hopY} c={VBC} col={k * 1.6} start={w(2, 'three standing', 0, 2) + k * 5} drop={false} />
        ))}
      </Win>
      <EqSplit x={NX} y={RYk(1) + 4} end={L4} parts={[[W('3 standing'), w(2, 'three standing')], [W(', 5 gaps'), w(2, 'five gaps')]]} />
      <EqSplit x={NX} y={RYk(1) + 4} parts={[[W('pick 2 empty of 5'), w(3, 'two gaps', 0, -4)]]} />
      <Label x={RX} y={RYk(1) + 6} center={false} start={w(3, 'ten ways')} size={56} color={OK} weight={900}>10</Label>
      {/* L5: 3 blocks, 4 gaps, 5 standing */}
      <Win from={L5} to={L6}>
        <Seq x={VBX} y={VBY} c={VBC} seq="BBB" starts={[0, 1, 2].map((k) => L5 + 2 + k * 4)} />
        {[0, 1, 2, 3].map((k) => (
          <Caret key={k} x={col(2 * k)} y={VBY + 2 * VBC + 6} start={w(4, 'four gaps', 0, -4) + k * 3} />
        ))}
        {[0, 1, 2, 3, 4].map((k) => (
          <Pc key={k} kind="S" x={VBX} y={hopY} c={VBC} col={k * 1.3} start={w(4, 'five standing') + k * 4} tone={k === 4 && f >= w(4, 'no room') ? 'red' : 'n'} drop={false} />
        ))}
      </Win>
      <EqSplit x={NX} y={RYk(2) + 4} parts={[[W('5 standing'), w(4, 'five standing')], [W(', 4 gaps'), w(4, 'four gaps')]]} />
      <Label x={RX} y={RYk(2) + 6} center={false} start={w(4, 'no room')} size={52} color={RED} weight={900}>no room</Label>
      {/* L6-L7 */}
      <EqSplit x={960} y={560} center size={84} parts={[[W('2 × 11 board:'), w(5, 'two by eleven')], ['6', w(5, 'six')], ['+', w(5, 'plus')], ['10', w(5, 'ten')], ['= 16', L7 + 2]]} lastColor={OK} />
      <Confetti x={1720} y={720} start={end} seed={7} />
      <Badge x={1720} y={720} value="16" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={160} y={190} w={1600} h={470} start={0} color={VIO} end={L2 + 400} />
      <Label x={960} y={230} start={wf(scene, 0, 'glue')} end={L2 + 400} size={56} weight={900} w={1500}>Glue pieces that must come in pairs into blocks.</Label>
      <Label x={960} y={340} start={wf(scene, 0, 'give')} end={L2 + 400} size={56} weight={900} color={GRN} w={1500}>Give each single piece its own gap.</Label>
      <div style={{ position: 'absolute', left: 0, top: 0 }}>
        <Grid x={560} y={470} c={64} n={10} start={wf(scene, 0, 'then')} end={L2 + 400} />
        <Seq x={560} y={470} c={64} seq="SBSBSBS" starts={[0, 1, 2, 3, 4, 5, 6].map((k) => wf(scene, 0, 'then') + 6 + k * 6)} end={L2 + 400} />
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Happy tiling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-blocks': Blocks,
  'sol1-cases': Cases,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 2x10 board with a few dominoes. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Think', "It's", <span key="u" style={{ color: RED }}>89?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 400 }}>
      <Grid x={0} y={140} c={66} n={10} start={-30} />
      <Pc kind="S" x={0} y={140} c={66} col={0} start={-30} drop={false} />
      <Pc kind="B" x={0} y={140} c={66} col={1} start={-30} drop={false} />
      <Pc kind="S" x={0} y={140} c={66} col={3} start={-30} drop={false} />
      <div style={{ position: 'absolute', left: 290, top: 0, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 80, fontWeight: 900, transform: 'rotate(-4deg)' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
