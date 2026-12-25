import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-exactly-three-standing';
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

/** Scene-relative frame of a spoken phrase in line i, estimated from its character position (no word timings for this video). */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const text = l.text.toLowerCase();
  let idx = -1;
  for (let k = 0, from = 0; k <= nth; k++) {
    idx = text.indexOf(phrase.toLowerCase(), from);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
    from = idx + 1;
  }
  return l.from + Math.round(l.frames * (0.05 + 0.85 * (idx / text.length))) + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const W = (t: string) => <span>{t}</span>;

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
const CH = [5, 6, 10, 20, 21];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      The {mk(m1, <>2 × 7 board</>)} shown is covered with {mk(m2, <>1 × 2 dominoes</>)}, with no gaps or overlaps. How many coverings use {mk(m3, <>exactly 3 standing (vertical) dominoes</>)}?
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

/** A row of equal slots (the pieces in a line). fills[k] = [frame, tone] colours slot k. */
const SLX = 470, SLW = 180, SLP = 200;
const Slots: React.FC<{ n: number; x0: number; y: number; start: number; end?: number; fills?: ([number, 'g' | 'v'] | null)[] }> = ({ n, x0, y, start, end = INF, fills = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {Array.from({ length: n }, (_, k) => {
        const fl = fills[k];
        const on = !!fl && f >= fl[0];
        const v = fl?.[1] === 'v';
        return (
          <div key={k} style={{ position: 'absolute', left: x0 + k * SLP, top: y, width: SLW, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${on ? (v ? VIO : GRN) : C.line}`, background: on ? (v ? 'rgba(123,97,255,0.22)' : GRN) : '#fff', transform: `scale(${on && fl ? 0.94 + 0.06 * Math.min(1, pop(f, fl[0])) : 1})` }} />
        );
      })}
    </div>
  );
};
const slotC = (x0: number, k: number) => x0 + k * SLP + SLW / 2;
/** Small piece chips S / B centred at (cx, y). */
const MiniS: React.FC<{ cx: number; y: number; start: number; end?: number }> = ({ cx, y, start, end }) => <Pc kind="S" x={cx - 25} y={y} c={50} col={0} start={start} end={end} drop={false} />;
const MiniB: React.FC<{ cx: number; y: number; start: number; end?: number }> = ({ cx, y, start, end }) => <Pc kind="B" x={cx - 47.5} y={y} c={50} col={0} start={start} end={end} drop={false} />;

// ---------- intro ----------
const Hover: React.FC<{ x: number; y: number; k: number; start: number }> = ({ x, y, k, start }) => {
  const f = useCurrentFrame();
  return <Pc kind="S" x={x} y={y + 14 * Math.sin(f / 9 + k * 2.1)} c={120} col={0} start={start} drop={false} />;
};
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Grid x={540} y={430} c={120} n={7} start={-10} />
    {[1, 3, 5].map((c, k) => (
      <Hover key={k} x={540 + c * 120} y={150} k={k} start={wf(scene, 0, 'three dominoes', k * 10)} />
    ))}
    <Chip x={1520} y={470} start={wf(scene, 0, 'where')} color={AMB} size={96}>?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'five'), wf(scene, 3, 'six'), wf(scene, 3, 'ten'), wf(scene, 3, 'twenty,'), wf(scene, 3, 'twenty-one')];
  return (
    <>
      <Grid x={560} y={420} c={80} n={7} />
      <QCard y={150} w={1800} sz={48} m1={wf(scene, 1, 'two by seven')} m2={wf(scene, 1, 'one by two')} m3={wf(scene, 2, 'exactly three')} />
      <ChoiceRow x={150} y={660} size={56} pulses={pulses} start={at(scene, 3) - 4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const X = 624, Y = 520, c = 96;
  const stand = wf(scene, 0, 'standing');
  const lying = wf(scene, 0, 'lying');
  const lock = wf(scene, 1, 'exactly three');
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={395} size={48} />
      <Grid x={X} y={Y} c={c} n={7} />
      <Win from={0} to={L2}>
        <Pc kind="S" x={X} y={Y} c={c} col={1} start={wf(scene, 0, 'one whole column', -20)} />
        <Pc kind="L" x={X} y={Y} c={c} col={4} r={0} start={wf(scene, 0, 'two squares')} />
        <Label x={X + 1.5 * c} y={Y + 2 * c + 8} start={stand + 6} size={48} color={GRN}>standing</Label>
        <Label x={X + 5 * c} y={Y + 2 * c + 8} start={lying + 6} size={48} color={VIO}>lying</Label>
      </Win>
      <Win from={L2}>
        {[0, 3, 6].map((k, i) => (
          <Pc key={k} kind="S" x={X} y={Y} c={c} col={k} start={lock + i * 8} />
        ))}
        <Chip x={1330} y={580} start={lock} color={GRN} size={46}>standing: exactly 3</Chip>
        <Label x={960} y={Y + 2 * c + 20} start={wf(scene, 1, 'all the others')} size={52} color={VIO}>all the others: flat</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} sz={48} y={140} />
    <ChoiceRow x={60} y={470} size={48} />
    <Grid x={140} y={610} c={64} n={7} />
    <Countdown scene={scene} seconds={5} x={1560} y={596} tick={TICK} />
  </>
);

// ---------- solution 1: blocks ----------
const BX = 610, BY = 250, BC = 100;
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const then = wf(scene, 0, 'then');
  const stk = wf(scene, 1, 'stacked pair');
  const pulse = (s: number, d = 40) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
  const gs = wf(scene, 0, 'stand under');
  const t = f - gs;
  const gy = t < 0 ? -80 : t < 10 ? -80 + 8 * t : t < 22 ? 0 - (t - 10) * 6.7 : -80;
  const gOp = t < 0 ? 0 : t < 6 ? t / 6 : t < 22 ? 1 : Math.max(0, 1 - (t - 22) / 10);
  const seqStarts = [wf(scene, 2, 'that block'), wf(scene, 2, 'standing domino'), wf(scene, 2, 'the same thing'), wf(scene, 2, 'repeats'), wf(scene, 2, 'all the way')];
  const swp = ease(f, wf(scene, 2, 'the same thing'), 70);
  return (
    <>
      <Grid x={BX} y={BY} c={BC} n={7} />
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
        <Seq x={BX} y={BY} c={BC} seq="BSSBS" starts={seqStarts} />
      </Win>
      {f >= wf(scene, 2, 'the same thing') && f < L4 + 30 && (
        <div style={{ position: 'absolute', left: BX, top: BY - 48, width: 7 * BC * swp, height: 12, borderRadius: 6, background: AMB, opacity: 1 - ease(f, L4, 20) }}>
          <div style={{ position: 'absolute', right: -10, top: -14, width: 0, height: 0, borderTop: '20px solid transparent', borderBottom: '20px solid transparent', borderLeft: `30px solid ${AMB}` }} />
        </div>
      )}
      <Pc kind="S" x={BX - 20} y={560} c={BC} col={0} start={wf(scene, 3, 'one column')} />
      <Label x={BX + 90} y={620} start={wf(scene, 3, 'one column', 4)} size={52} color={GRN} center={false} weight={900}>1 column</Label>
      <Pc kind="B" x={BX + 520} y={560} c={BC} col={0} start={wf(scene, 3, 'two columns')} />
      <Label x={BX + 740} y={620} start={wf(scene, 3, 'two columns', 4)} size={52} color={VIO} center={false} weight={900}>2 columns</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const CBX = 610, CBY = 190, CBC = 100;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const end = lineEnd(scene, 7);
  const pickV = w(3, 'choose two');
  const pickG = w(3, 'take the rest');
  const fills: ([number, 'g' | 'v'] | null)[] = [[pickG, 'g'], [pickV, 'v'], [pickG + 4, 'g'], [pickV + 6, 'v'], [pickG + 8, 'g']];
  const sw = w(5, 'swap');
  const e = ease(f, sw, 34);
  const xa = slotC(SLX, 1), xb = slotC(SLX, 3);
  const PY = 355;
  return (
    <>
      <Grid x={CBX} y={CBY} c={CBC} n={7} end={L3} />
      <Win from={0} to={L3}>
        {[0, 1, 2].map((k) => (
          <Pc key={k} kind="S" x={CBX} y={CBY} c={CBC} col={k} start={w(0, 'three standing', 6 * k)} />
        ))}
        <div style={{ position: 'absolute', left: CBX + 3 * CBC - 6, top: CBY - 6, width: 4 * CBC + 12, height: 2 * CBC + 12, boxSizing: 'border-box', border: `5px dashed ${AMB}`, borderRadius: 16, opacity: ease(f, w(0, 'leaves'), 10) }} />
        <Pc kind="B" x={CBX} y={CBY} c={CBC} col={3} start={w(1, 'each block')} />
        <Pc kind="B" x={CBX} y={CBY} c={CBC} col={5} start={w(1, 'two blocks')} />
        <Label x={CBX + 5 * CBC} y={CBY + 2 * CBC + 14} start={w(1, 'two blocks')} size={52} color={VIO} weight={900}>2 blocks</Label>
      </Win>
      <EqSplit x={960} y={470} center end={L3} parts={[[T`7 - 3 =`, w(0, 'seven minus')], [T`4`, w(0, 'leaves')]]} />
      {[0, 1, 2].map((k) => <MiniS key={k} cx={740 + k * 110} y={190} start={w(2, 'three standing')} end={L4} />)}
      {[3, 4].map((k) => <MiniB key={k} cx={740 + k * 110} y={190} start={w(2, 'two blocks')} end={L4} />)}
      <Slots n={5} x0={SLX} y={340} start={w(2, 'five pieces', -6)} fills={fills} />
      <Label x={960} y={490} start={w(4, 'first block')} end={L6} size={48} color={MET}>1st block: 5 spots · 2nd: 4 left</Label>
      <Win from={L6}>
        <Pc kind="B" x={xa - 54 + (xb - xa) * e} y={PY - 40 * Math.sin(Math.PI * e)} c={60} col={0} start={L6} drop={false} />
        <Pc kind="B" x={xb - 54 + (xa - xb) * e} y={PY + 40 * Math.sin(Math.PI * e)} c={60} col={0} start={L6} drop={false} />
        <Chip x={960} y={478} center start={w(5, 'same covering')} end={L7} color={AMB} size={46}>same covering</Chip>
      </Win>
      <EqSplit x={960} y={580} center parts={[[T`5 \times 4 =`, w(4, 'five times four')], [T`20`, w(4, 'is twenty')]]} />
      <EqSplit x={960} y={665} center parts={[[T`20 \div 2 =`, w(6, 'cut twenty')], [T`10`, w(7, 'ten coverings')]]} lastColor={OK} />
      <ChoiceRow x={300} y={770} size={52} start={L8} greenAt={w(7, 'choice c')} />
      <Confetti x={1640} y={650} start={end} seed={4} />
      <Badge x={1640} y={650} value="10" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const G = [430, 890, 1350]; // gap centres
const THUMBS = ['SSSBB', 'SSBSB', 'SSBBS', 'SBSSB', 'SBSBS', 'SBBSS', 'BSSSB', 'BSSBS', 'BSBSS', 'BBSSS'];
const Sol2: SceneComponent = ({ scene }) => {
  const [L5, L6, L7, L8] = [at(scene, 4), at(scene, 5), at(scene, 6), at(scene, 7)];
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const BY2 = 290, C2 = 80, SY = 130;
  return (
    <>
      <Win from={0} to={L8}>
        <Pc kind="B" x={580} y={BY2} c={C2} col={0} start={w(0, 'two blocks')} />
        <Pc kind="B" x={1040} y={BY2} c={C2} col={0} start={w(0, 'two blocks', 12)} />
        {G.map((x, k) => (
          <Caret key={k} x={x} y={BY2 + 2 * C2 + 10} start={w(1, 'three gaps') + k * 8} num={k + 1} numAt={w(1, 'left of') + k * 24} />
        ))}
        {[0, 1, 2].map((k) => (
          <Pc key={k} kind="S" x={0} y={SY} c={C2} col={6.5 + 2 * k} start={w(2, 'three standing') + k * 6} drop={false} end={w(3, 'all three')} />
        ))}
        {[0, 1, 2].map((k) => (
          <Pc key={k} kind="S" x={0} y={BY2} c={C2} col={3.875 + k} start={w(3, 'all three')} drop={false}
            moves={[[w(3, 'three gaps to pick', 10), 9.625 + k], [w(3, 'so three ways', -4), 15.375 + k]]} end={L5} />
        ))}
        <EqSplit x={100} y={600} parts={[[W('3 together'), w(3, 'all three')], [T`\to 3`, w(3, 'so three ways')]]} size={64} />
        <Win from={L5} to={L6}>
          <Pc kind="S" x={350} y={BY2} c={C2} col={0} start={w(4, 'two in one')} drop={false} />
          <Pc kind="S" x={430} y={BY2} c={C2} col={0} start={w(4, 'two in one', 8)} drop={false} />
          <Pc kind="S" x={1310} y={BY2} c={C2} col={0} start={w(4, 'another')} drop={false} />
        </Win>
        <EqSplit x={100} y={680} parts={[[W('pair + single'), w(4, 'three choices')], [T`3 \times 2 = 6`, w(4, 'six ways')]]} size={64} />
        {G.map((x, k) => (
          <Pc key={k} kind="S" x={x - 40} y={BY2} c={C2} col={0} start={w(5, 'one in each') + k * 8} end={L7} />
        ))}
        <EqSplit x={100} y={760} parts={[[W('one in each'), w(5, 'one in each')], [T`\to 1`, w(5, 'just one way')]]} size={64} />
        <EqSplit x={1250} y={640} parts={[[T`3 + 6 + 1 =`, w(6, 'three plus six')], [T`10`, w(6, 'is ten')]]} size={72} lastColor={OK} />
        <Chip x={1450} y={760} start={w(6, 'matches')} color={OK} size={52}>✓ matches</Chip>
      </Win>
      <Win from={L8}>
        {THUMBS.map((s, k) => {
          const x = 335 + (k % 5) * 250, y = 270 + Math.floor(k / 5) * 130;
          return (
            <div key={k}>
              <Grid x={x} y={y} c={34} n={7} start={L8 + k * 4} />
              <Seq x={x} y={y} c={34} seq={s} starts={s.split('').map(() => L8 + k * 4 + 2)} drop={false} />
            </div>
          );
        })}
        <Label x={960} y={560} start={w(7, 'picture every')} size={56} color={VIO} weight={900}>all 10 coverings</Label>
      </Win>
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
  const [L1, L2, L3, L4] = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3)];
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const X1 = 50, X2 = 970, Y1 = 130, Y2 = 490;
  return (
    <>
      <TrapCard x={X1} y={Y1} start={L1} next={L2} head="E · 21" text="every covering, 'exactly' ignored">
        <Chip x={X1 + 24} y={Y1 + 200} start={w(0, 'ignores')} color={AMB} size={48}>all coverings</Chip>
      </TrapCard>
      <TrapCard x={X2} y={Y1} start={L2} next={L3} head="D · 20" text="forgot to cut in half">
        <Chip x={X2 + 24} y={Y1 + 200} start={w(1, 'forgot')} color={MET} soft size={48} pad={18}>5 × 4 = 20</Chip>
        <Chip x={X2 + 380} y={Y1 + 200} start={w(1, 'counted each')} color={AMB} size={48} pad={18}>÷ 2 skipped</Chip>
      </TrapCard>
      <TrapCard x={X1} y={Y2} start={L3} next={L4} head="A · 5" text="stopped at the spots in the line">
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k} style={{ position: 'absolute', left: X1 + 24 + k * 90, top: Y2 + 200, width: 76, height: 76, borderRadius: 16, border: `4px solid ${MET}`, background: '#fff' }} />
        ))}
        <Chip x={X1 + 500} y={Y2 + 205} start={w(2, 'stopped')} color={AMB} size={48}>5 spots</Chip>
      </TrapCard>
      <TrapCard x={X2} y={Y2} start={L4} next={INF} head="B · 6" text="five standing, one block left">
        <Grid x={X2 + 24} y={Y2 + 190} c={44} n={7} start={w(3, 'five standing')} />
        <Seq x={X2 + 24} y={Y2 + 190} c={44} seq="SSSSSB" starts={[0, 1, 2, 3, 4, 5].map((k) => w(3, 'five standing') + k * 3)} drop={false} />
        <Chip x={X2 + 24 + 7 * 44 + 40} y={Y2 + 205} start={w(3, 'six spots')} color={AMB} size={48}>6 spots</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={170} start={wf(scene, 0, 'two by eight')} size={100} weight={900} color={VIO}>2 × 8</Label>
    <Grid x={672} y={330} c={72} n={8} start={4} />
    <Card x={300} y={560} w={1320} h={150} start={at(scene, 1)} color={GRN} />
    <Label x={960} y={600} start={wf(scene, 1, 'exactly four')} size={56} weight={900}>exactly 4 standing dominoes</Label>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={640} y={170} start={0} size={100} weight={900} color={VIO}>2 × 8</Label>
    <Grid x={100} y={330} c={64} n={8} />
    <Label x={356} y={500} start={0} size={52} weight={800}>standing: 4</Label>
    <Countdown scene={scene} seconds={5} x={1500} y={596} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const end = lineEnd(scene, 4);
  const pickV = w(2, 'two of the six');
  const fills: ([number, 'g' | 'v'] | null)[] = [[pickV + 4, 'g'], [pickV, 'v'], [pickV + 8, 'g'], [pickV + 6, 'v'], [pickV + 12, 'g'], [pickV + 16, 'g']];
  return (
    <>
      <Grid x={560} y={170} c={100} n={8} end={L2} />
      <Win from={0} to={L2}>
        {[0, 1, 2, 3].map((k) => (
          <Pc key={k} kind="S" x={560} y={170} c={100} col={k} start={w(0, 'four standing', 8 * k)} />
        ))}
        <Pc kind="B" x={560} y={170} c={100} col={4} start={w(0, 'two blocks')} />
        <Pc kind="B" x={560} y={170} c={100} col={6} start={w(0, 'two blocks', 10)} />
      </Win>
      <EqSplit x={960} y={430} center end={L2} parts={[[T`8 - 4 =`, w(0, 'four standing')], [T`4`, w(0, 'other four')]]} />
      {[0, 1, 2, 3].map((k) => <MiniS key={k} cx={730 + k * 100} y={190} start={w(1, 'four standing', 6 * k)} />)}
      {[4, 5].map((k) => <MiniB key={k} cx={730 + k * 100 + 20} y={190} start={w(1, 'two blocks', (k - 4) * 8)} />)}
      <Slots n={6} x0={400} y={340} start={w(1, 'six pieces', -6)} fills={fills} />
      <EqSplit x={960} y={520} center parts={[[T`6 \times 5 =`, w(2, 'six times five')], [T`30`, w(2, 'is thirty')]]} />
      <EqSplit x={960} y={620} center parts={[[T`30 \div 2 =`, w(3, 'cut thirty')], [T`15`, w(4, 'fifteen')]]} lastColor={OK} />
      <Confetti x={1640} y={640} start={end} seed={7} />
      <Badge x={1640} y={640} value="15" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, off = 0) => wf(scene, i, p, off);
  return (
    <>
      <Card x={160} y={190} w={1600} h={500} start={0} color={VIO} end={L2 + 400} />
      <Label x={960} y={225} start={w(0, 'glue')} end={L2 + 400} size={56} weight={900} w={1500}>Glue lying dominoes into blocks.</Label>
      <Label x={960} y={320} start={w(0, 'choose')} end={L2 + 400} size={56} weight={900} color={GRN} w={1500}>Choose the spots for the blocks.</Label>
      <Slots n={5} x0={SLX} y={450} start={w(0, 'glue')} end={L2 + 400} fills={[[w(0, 'choose'), 'g'], [w(0, 'choose', 6), 'v'], [w(0, 'choose', 10), 'g'], [w(0, 'choose', 14), 'v'], [w(0, 'choose', 18), 'g']]} />
      <SignOff start={at(scene, 1, 0.1)} text="Happy stacking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-blocks': Blocks,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the empty 2x7 board with three standing dominoes above it. No blocks, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Ways?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 400 }}>
      <Grid x={20} y={200} c={88} n={7} start={-30} />
      {[1, 3, 5].map((c) => (
        <Pc key={c} kind="S" x={20} y={14} c={88} col={c} start={-30} drop={false} />
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
