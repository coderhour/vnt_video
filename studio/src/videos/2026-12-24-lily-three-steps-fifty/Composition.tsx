import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-lily-three-steps-fifty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json, from the WAV). A word that is not there throws. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span>{children}</span>
    </div>
  );
};

/** A boxed note (may wrap onto two lines). */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; size?: number; fill?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, w, size = 48, fill = '#fff', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', transform: `scale(${pop(f, start)})`, transformOrigin: '0 0', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: fill, color, border: `5px solid ${color}`, borderRadius: 24, padding: '6px 14px', fontSize: size, lineHeight: 1.15, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Opacity keyframes [[frame, opacity], ...] for a group. */
const Fade: React.FC<{ pts: [number, number][]; children: React.ReactNode }> = ({ pts, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, pts.map((p) => p[0]), pts.map((p) => p[1]), clamp);
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const AnsBadge: React.FC<{ x: number; y: number; value: string; unit: string; start: number }> = ({ x, y, value, unit, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 150, width: 300, height: 300, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 170, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1 }}>{unit}</div>
    </div>
  );
};

// ---------- the step cards and the chain: start -> card -> card -> card -> end ----------
const OP: Record<string, { t: string; c: string }> = {
  A: { t: '+4', c: GRN },
  M: { t: '×3', c: VIO },
  S: { t: '−1', c: AMB },
  P: { t: '+6', c: GRN },
  Q: { t: '−6', c: AMB },
  D: { t: '×2', c: VIO },
  '?': { t: '?', c: MET },
};

type Dims = { x0: number; nw: number; cw: number; gap: number; h: number; fs: number; cfs: number; afs: number };
const BIG: Dims = { x0: 70, nw: 140, cw: 140, gap: 48, h: 140, fs: 56, cfs: 64, afs: 56 };
const MID: Dims = { ...BIG, x0: 326 }; // BIG, centered on the frame
const TIGHT: Dims = { x0: 90, nw: 110, cw: 130, gap: 40, h: 84, fs: 52, cfs: 56, afs: 48 };
const MINI: Dims = { x0: 60, nw: 130, cw: 130, gap: 44, h: 80, fs: 52, cfs: 56, afs: 48 };

/** A box value; fractions are stacked tighter than KaTeX's own \\dfrac, so they keep clear of the box border. */
const Val: React.FC<{ v: string; size: number }> = ({ v, size }) => {
  const m = v.match(/^\\dfrac\{(.+)\}\{(.+)\}$/);
  if (!m) return <Tex tex={v} size={size} />;
  const slot = { height: size * 0.86, display: 'flex', alignItems: 'center' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
      <div style={slot}><Tex tex={m[1]} size={size} /></div>
      <div style={{ width: size * 1.2, height: 4, background: C.ink }} />
      <div style={slot}><Tex tex={m[2]} size={size} /></div>
    </div>
  );
};

type NS = { v: string; at: number; tint?: string };
type Swap = { at: number; a: number; b: number };
type RowProps = {
  y: number; ops: string[]; nodes?: (NS | undefined)[]; at?: number; end?: number; d?: Dims; flip?: number;
  swaps?: Swap[]; cardAt?: number[]; ring?: { card: number; at: number; color?: string }; glow?: number; showEmpty?: boolean;
};
/** One chain. Node k (0 = start … 3 = end) shows a KaTeX value from its frame; arrows turn right-to-left at `flip`. */
const Row: React.FC<RowProps> = ({ y, ops, nodes = [], at = 0, end = INF, d = BIG, flip = INF, swaps = [], cardAt = [], ring, glow, showEmpty = true }) => {
  const f = useCurrentFrame();
  if (f < at || f >= end) return null;
  const widths = [d.nw, d.cw, d.nw, d.cw, d.nw, d.cw, d.nw];
  const xs: number[] = [];
  let cur = d.x0;
  widths.forEach((w) => { xs.push(cur); cur += w + d.gap; });
  const op = ease(f, at, 8) * (1 - ease(f, end - 7, 7));
  // card positions in slot units, with swaps
  const slots = [0, 1, 2];
  const pos = [0, 1, 2];
  swaps.forEach((s) => {
    const ca = slots.indexOf(s.a);
    const cb = slots.indexOf(s.b);
    const e = ease(f, s.at, 16);
    pos[ca] += (s.b - s.a) * e;
    pos[cb] += (s.a - s.b) * e;
    slots[ca] = s.b;
    slots[cb] = s.a;
  });
  const slotStep = xs[3] - xs[1];
  const flipped = f >= flip;
  const top = y - d.h / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      {glow !== undefined && f >= glow && (
        <div style={{ position: 'absolute', left: d.x0 - 22, top: top - 18, width: cur - d.gap - d.x0 + 44, height: d.h + 36, boxSizing: 'border-box', borderRadius: 40, border: `6px solid ${VIO}`, background: 'rgba(123,97,255,0.07)', opacity: ease(f, glow, 10) }} />
      )}
      {[0, 1, 2, 3, 4, 5].map((g) => (
        <div key={g} style={{ position: 'absolute', left: xs[g] + widths[g], top, width: d.gap, height: d.h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d.afs, fontWeight: 900, color: MET }}>
          {flipped ? '←' : '→'}
        </div>
      ))}
      {[0, 1, 2, 3].map((k) => {
        const n = nodes[k];
        const shown = n !== undefined && f >= n.at;
        if (!shown && !showEmpty) return null;
        const q = shown && n!.v === '?';
        return (
          <div key={k} style={{ position: 'absolute', left: xs[2 * k], top, width: d.nw, height: d.h, boxSizing: 'border-box', borderRadius: 24, background: shown ? '#fff' : 'rgba(255,255,255,0.55)', border: `${shown ? 6 : 4}px ${q ? 'dashed' : 'solid'} ${shown ? (n!.tint ?? (q ? VIO : '#b7bdcf')) : '#dfe3ee'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: q ? VIO : C.ink, whiteSpace: 'nowrap', transform: shown ? `scale(${Math.min(1.06, pop(f, n!.at))})` : undefined,
            boxShadow: shown ? '0 4px 14px rgba(30,40,80,0.10)' : undefined }}>
            {shown && (q ? <span style={{ fontSize: d.cfs + 10, fontWeight: 900 }}>?</span> : <Val v={n!.v} size={d.fs} />)}
          </div>
        );
      })}
      {ops.map((o, j) => {
        const ca = cardAt[j] ?? at;
        if (f < ca) return null;
        const spec = OP[o];
        const x = xs[1] + pos[j] * slotStep;
        const rg = ring && ring.card === j && f >= ring.at;
        return (
          <div key={j} style={{ position: 'absolute', left: x, top, width: d.cw, height: d.h, boxSizing: 'border-box', borderRadius: 24, background: o === '?' ? '#fff' : spec.c, color: o === '?' ? MET : '#fff', border: o === '?' ? `5px dashed ${MET}` : 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d.cfs, fontWeight: 900, transform: `scale(${Math.min(1.08, pop(f, ca))})`,
            boxShadow: rg ? `0 0 0 10px ${ring!.color ?? 'rgba(245,159,10,0.5)'}, 0 4px 14px rgba(30,40,80,0.12)` : '0 4px 14px rgba(30,40,80,0.12)' }}>
            {spec.t}
          </div>
        );
      })}
    </div>
  );
};

/** Just the step cards side by side. */
const Cards: React.FC<{ x: number; y: number; ops: string[]; start: number; end?: number; swap?: number; gap?: number }> = ({ x, y, ops, start, end = INF, swap, gap = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = 150;
  const e = swap === undefined ? 0 : ease(f, swap, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {ops.map((o, j) => {
        let p = j;
        if (swap !== undefined && ops.length === 2) p = j === 0 ? e : 1 - e;
        return (
          <div key={j} style={{ position: 'absolute', left: x + p * (w + gap), top: y, width: w, height: 100, borderRadius: 24, background: OP[o].c, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{OP[o].t}</div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five choices ----------
const QTEXT = (m: number[]) => {
  const k = (i: number, children: React.ReactNode) => (m[i] === undefined || m[i] >= INF ? <span key={i}>{children}</span> : <Mark key={i} on={m[i]}>{children}</Mark>);
  return (
    <>
      Lily {k(0, 'starts with a number')}. She {k(1, 'adds 4, multiplies by 3, and subtracts 1')}, {m.length > 0 && <br />}doing {k(2, 'each step once in some order she chooses')}. She {k(3, 'ends with 50')}. The starting number {k(4, 'does not have to be a whole number')}. {k(5, 'How many different starting numbers are possible?')}
    </>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; marks?: number[]; variant?: boolean; dim?: number }> = ({ x = 60, y = 130, w, sz, marks = [], variant = false, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8), opacity: ease(f, 0, 8) * dim }}>
      {variant ? (
        <>Sam takes a number. He adds 6, subtracts 6, and doubles, once each, in any order. He ends with 40. How many different starting numbers are possible?</>
      ) : QTEXT(marks)}
    </div>
  );
};
const CHOICES = ['1', '2', '3', '4', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; dim?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: (1 - ease(f, end - 7, 7)) * dim, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const FR = (a: number | string, b: number | string) => String.raw`\dfrac{${a}}{${b}}`;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (word: string) => wd(scene, 0, word);
  return (
    <>
      <Row y={400} d={MID} ops={['?', '?', '?']} nodes={[{ v: '?', at: 4 }, undefined, undefined, { v: '50', at: w('fifty') }]} at={0} />
      <Chip x={960} y={560} center start={w('started')} color={VIO} soft size={80}>start = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const m0 = wd(scene, 1, 'starts');
  const [adds, mult, subs] = sq(scene, 2, 'adds multiplies subtracts');
  const marks = [m0, adds, wd(scene, 2, 'doing'), wd(scene, 3, 'ends'), wd(scene, 3, 'does'), wd(scene, 4, 'how')];
  const pulses = sq(scene, 4, 'one two three four six');
  return (
    <>
      <QCard w={1800} sz={48} y={130} marks={marks} />
      <Row y={522} ops={['A', 'M', 'S']} at={m0} cardAt={[adds, mult, subs]} nodes={[{ v: '?', at: m0 }, undefined, undefined, { v: '50', at: wd(scene, 3, 'fifty') }]}
        swaps={[{ at: wd(scene, 2, 'some'), a: 0, b: 2 }]} />
      <Chip x={100} y={618} start={wd(scene, 3, 'whole')} color={GRN} soft size={52}>fractions are OK</Chip>
      <ChoiceRow x={60} y={735} size={54} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [know, , order, , want] = sq(scene, 0, 'know end but order we want');
  return (
    <>
      <QCard w={1800} sz={48} dim={0.5} />
      <ChoiceRow x={60} y={450} size={48} dim={0.5} />
      <Row y={625} ops={['A', 'M', 'S']} nodes={[{ v: '?', at: 0 }, undefined, undefined, { v: '50', at: know }]} at={0} />
      <Chip x={100} y={715} start={order} color={AMB} soft size={52}>order = ?</Chip>
      <Chip x={720} y={715} start={want} color={VIO} soft size={52}>every start that works</Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={620} size={48} />
    <Row y={780} ops={['A', 'M', 'S']} nodes={[{ v: '?', at: 0 }, undefined, undefined, { v: '50', at: 0 }]} at={0} d={MINI} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: work backward ----------
const ORDERS = ['MAS', 'MSA', 'ASM', 'SAM', 'AMS', 'SMA'];
const SolUndo: SceneComponent = ({ scene }) => {
  const [three, two, one, six] = sq(scene, 0, 'three two one six');
  const fifty = wd(scene, 1, 'fifty');
  const back = wd(scene, 1, 'backward');
  const ys = [225, 325, 453, 553, 681, 781];
  const [add, take, divide] = sq(scene, 2, 'add take divide');
  return (
    <>
      <Eq x={1230} y={140} size={60} parts={[[String.raw`3`, three], [String.raw`{}\times 2`, two], [String.raw`{}\times 1`, one], [String.raw`{}= 6\text{ orders}`, six]]} />
      <Cards x={705} y={360} ops={['A', 'M', 'S']} start={0} end={six - 4} />
      {ORDERS.map((o, i) => (
        <Row key={o} y={ys[i]} ops={o.split('')} d={TIGHT} at={six - 4 + i * 5} flip={back} nodes={[undefined, undefined, undefined, { v: '50', at: fifty }]} />
      ))}
      <Chip x={1230} y={360} start={add} color={AMB} soft size={52}>−1 → undo: +1</Chip>
      <Chip x={1230} y={480} start={take} color={GRN} soft size={52}>+4 → undo: −4</Chip>
      <Chip x={1230} y={600} start={divide} color={VIO} soft size={52}>×3 → undo: ÷3</Chip>
    </>
  );
};

const SolEnds: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 2);
  const swap = w(1, 'swap');
  return (
    <>
      <Fade pts={[[L2, 1], [L2 + 15, 0.45]]}>
        <Row y={205} ops={['M', 'A', 'S']} at={0} flip={-1} ring={{ card: 0, at: w(0, 'first') }} nodes={[{ v: FR(47, 3), at: w(1, 'forty-seven'), tint: GRN }, { v: '47', at: w(0, 'forty-seven') }, undefined, { v: '50', at: 0 }]} />
        <Row y={357} ops={['M', 'A', 'S']} at={swap} flip={-1} swaps={[{ at: swap + 8, a: 1, b: 2 }]} nodes={[{ v: FR(47, 3), at: w(1, 'share'), tint: GRN }, undefined, undefined, { v: '50', at: swap }]} />
        <Eq x={1365} y={245} size={56} parts={[['50', w(0, 'fifty')], ['{}+1', w(0, 'plus')], ['{}-4', w(0, 'minus')], ['{}=47', w(0, 'forty-seven')]]} />
      </Fade>
      <Row y={535} ops={['A', 'S', 'M']} at={L2} flip={-1} ring={{ card: 2, at: w(2, 'last') }} nodes={[{ v: FR(41, 3), at: w(3, 'forty-one'), tint: GRN }, undefined, { v: FR(50, 3), at: w(2, 'fifty') }, { v: '50', at: L2 }]} />
      <Row y={687} ops={['A', 'S', 'M']} at={w(3, 'again')} flip={-1} swaps={[{ at: w(3, 'again') + 8, a: 0, b: 1 }]} nodes={[{ v: FR(41, 3), at: w(3, 'start'), tint: GRN }, undefined, { v: FR(50, 3), at: w(3, 'again') }, { v: '50', at: w(3, 'again') }]} />
      <Eq x={1370} y={535} size={56} parts={[[FR(50, 3), w(3, 'plus')], ['{}-' + FR(9, 3), w(3, 'nine')], ['{}=' + FR(41, 3), w(3, 'forty-one')]]} />
    </>
  );
};

const SolMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const [t13, t39, f41, f47, f49] = [w(4, 'thirteen'), w(4, 'thirty-nine', 0), w(4, 'forty-one'), w(4, 'forty-seven'), w(4, 'forty-nine')];
  const mid = w(0, 'middle');
  const end = lineEnd(scene, 5);
  const boxes: [string, number, string][] = [['', 0, ''], [FR(41, 3), f41, ''], [FR(47, 3), f47, ''], [FR(49, 3), f49, '']];
  const bx = [130, 450, 770, 1090];
  return (
    <>
      <Row y={225} ops={['A', 'M', 'S']} at={0} flip={-1} glow={mid} ring={{ card: 1, at: w(3, 'between') }}
        nodes={[{ v: '13', at: w(1, 'thirteen'), tint: GRN }, { v: '17', at: w(1, 'seventeen') }, { v: '51', at: w(1, 'fifty-one') }, { v: '50', at: 0 }]} />
      <Row y={415} ops={['S', 'M', 'A']} at={0} flip={-1} glow={mid} ring={{ card: 1, at: w(3, 'between') }}
        nodes={[{ v: FR(49, 3), at: w(2, 'forty-nine'), tint: GRN }, { v: FR(46, 3), at: w(2, 'forty-six', 1) }, { v: '46', at: w(2, 'forty-six', 0) }, { v: '50', at: 0 }]} />
      <Tag x={100} y={525} start={w(3, 'between')} color={AMB} w={1000} size={52}>×3 sits between the other two</Tag>
      {boxes.map(([v, s], i) => {
        const shown = i === 0 ? t13 : s;
        if (f < shown) return null;
        const p = pop(f, shown);
        const content = i === 0 ? (f >= t39 ? FR(39, 3) : '13') : v;
        return (
          <div key={i} style={{ position: 'absolute', left: bx[i], top: 650, width: 270, height: 140, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.06, p)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
            <Val v={content} size={56} />
          </div>
        );
      })}
      <AnsBadge x={1650} y={560} value="4" unit="starts" start={w(5, 'four')} />
      <Confetti x={1650} y={560} start={w(5, 'four')} seed={4} />
      <Chip x={1650} y={740} center start={w(5, 'four') + 10} color={OK} size={56}>Choice D ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: before or after ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L3 = at(scene, 3);
  const trip = w(0, 'tripled');
  const cell = (r: number, c: number, a: string, m: string, b: string, ta: number, tm: number, tb: number) => (
    <Eq key={`${r}${c}`} x={640 + c * 480} y={405 + r * 130} size={64} parts={[[a, ta], [`{}-${m}`, tm], [`{}=${b}`, tb]]} />
  );
  return (
    <>
      <Win to={L3}>
        <Row y={230} ops={['A', 'M', 'S']} at={0} nodes={[{ v: '?', at: 0 }, undefined, undefined, { v: '50', at: 0 }]} />
        {[0, 1, 2].map((k) => (
          <Chip key={k} x={120 + k * 150} y={330} start={trip + k * 8} color={GRN} size={56}>+4</Chip>
        ))}
        <Chip x={100} y={480} start={w(1, 'twelve')} color={GRN} soft size={52}>+4 before ×3: 12</Chip>
        <Chip x={100} y={600} start={w(1, 'four', 1)} color={GRN} soft size={52}>+4 after ×3: 4</Chip>
        <Chip x={1000} y={480} start={w(2, 'three')} color={AMB} soft size={52}>−1 before ×3: −3</Chip>
        <Chip x={1000} y={600} start={w(2, 'one', 1)} color={AMB} soft size={52}>−1 after ×3: −1</Chip>
      </Win>
      <Eq x={100} y={135} size={64} parts={[[String.raw`3\times\text{start}`, w(3, 'three')], [String.raw`{}+\text{extra}`, w(3, 'extra')], ['{}=50', w(3, 'fifty')]]} />
      <Label x={100} y={230} center={false} start={w(3, 'different')} size={52} color={VIO}>different extra → different start</Label>
      <Label x={840} y={310} start={w(4, 'twelve')} size={48} color={AMB}>−1 before: −3</Label>
      <Label x={1320} y={310} start={w(4, 'twelve', 1)} size={48} color={AMB}>−1 after: −1</Label>
      <Label x={100} y={430} center={false} start={w(4, 'twelve')} size={48} color={GRN}>+4 before: 12</Label>
      <Label x={100} y={560} center={false} start={w(5, 'or')} size={48} color={GRN}>+4 after: 4</Label>
      {cell(0, 0, '12', '3', '9', w(4, 'twelve', 0), w(4, 'minus', 0), w(4, 'nine'))}
      {cell(0, 1, '12', '1', '11', w(4, 'twelve', 1), w(4, 'minus', 1), w(4, 'eleven'))}
      {cell(1, 0, '4', '3', '1', w(5, 'four', 0), w(5, 'minus', 0), w(5, 'one', 0))}
      {cell(1, 1, '4', '1', '3', w(5, 'four', 1), w(5, 'minus', 1), w(5, 'three', 1))}
      <Tag x={100} y={690} start={w(5, 'extras')} color={OK} w={640} size={52}>4 extras → 4 starts</Tag>
      <Tag x={780} y={690} start={w(6, 'pick')} color={VIO} w={980} size={52}>Too many orders? Use before / after</Tag>
    </>
  );
};

// ---------- traps ----------
const TRAP_CHIPS: [string, string][] = [['A', '1'], ['B', '2'], ['C', '3'], ['D', '4'], ['E', '6']];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3)];
  const active = f < L[1] ? 4 : f < L[2] ? 2 : f < L[3] ? 1 : 0;
  const struck = [w(3, 'only'), w(2, 'but'), w(1, 'starting'), w(0, 'only')];
  const sIdx = [0, 1, 2, 4];
  const ord = [['×3, +4, −1', '×3, −1, +4'], ['+4, −1, ×3', '−1, +4, ×3'], ['+4, ×3, −1', '−1, ×3, +4']];
  const six = sq(scene, 0, 'six all six');
  const cols = [100, 680, 1260];
  const hdr = ['×3 first', '×3 middle', '×3 last'];
  return (
    <>
      {TRAP_CHIPS.map(([l, v], i) => (
        <div key={l} style={{ position: 'absolute', left: 60 + i * 175, top: 135, width: 160, boxSizing: 'border-box', textAlign: 'center', background: active === i ? '#fff' : C.card, border: `5px solid ${active === i ? RED : 'transparent'}`, borderRadius: 18, padding: '6px 0', fontSize: 52, fontWeight: 900, color: C.ink, opacity: active === i ? 1 : i === 3 ? 0.55 : 0.35, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: C.muted, marginRight: 10 }}>{l}</span>{v}
          {sIdx.includes(i) && active === i && f >= struck[sIdx.indexOf(i)] && <div style={{ position: 'absolute', left: -6, top: 36, width: 172 * ease(f, struck[sIdx.indexOf(i)], 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />}
        </div>
      ))}
      {/* E: six rows, two pairs joined */}
      <Win from={L[0]} to={L[1]}>
        {ord.map((pair, c) => pair.map((t, r) => {
          const s = six[0] + (c * 2 + r) * 6;
          return f >= s ? (
            <div key={`${c}${r}`} style={{ position: 'absolute', left: cols[c], top: 300 + r * 108, width: 520, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `5px solid ${c < 2 && f >= w(0, 'twice') ? RED : '#cfd4e2'}`, borderRadius: 24, padding: '8px 0', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, s)})` }}>{t}</div>
          ) : null;
        }))}
        {[0, 1].map((c) => <Label key={c} x={cols[c] + 260} y={518} start={w(0, 'twice')} size={48} color={RED}>same start</Label>)}
        <Tag x={100} y={620} start={w(0, 'twice')} color={RED} w={1100} size={52}>2 starts counted twice</Tag>
      </Win>
      {/* C: one start per place */}
      <Win from={L[1]} to={L[2]}>
        {hdr.map((t, c) => <Chip key={c} x={cols[c] + 260} y={300} center start={w(1, 'place')} color={VIO} soft size={52}>{t}</Chip>)}
        {[0, 1, 2].map((c) => <Chip key={c} x={cols[c] + 260} y={410} center start={w(1, 'one', 0)} end={c === 1 ? w(1, 'gives') : INF} color={C.muted} soft size={52}>1 start</Chip>)}
        <Chip x={cols[1] + 260} y={410} center start={w(1, 'gives')} color={RED} size={52}>2 starts</Chip>
        <Tag x={100} y={620} start={w(1, 'each')} color={RED} w={1100} size={52}>1 start for each place?</Tag>
      </Win>
      {/* B: the middle was forgotten */}
      <Win from={L[2]} to={L[3]}>
        {hdr.map((t, c) => <Chip key={c} x={cols[c] + 260} y={300} center start={L[2] + 4} color={c === 1 && f >= w(2, 'forgot') ? RED : VIO} soft size={52}>{t}</Chip>)}
        <Chip x={cols[0] + 260} y={410} center start={w(2, 'first')} color={C.muted} soft size={52}>1 start</Chip>
        <Chip x={cols[2] + 260} y={410} center start={w(2, 'last')} color={C.muted} soft size={52}>1 start</Chip>
        <Chip x={cols[1] + 260} y={410} center start={w(2, 'forgot')} color={RED} soft size={52}>forgot it</Chip>
        <Tag x={100} y={620} start={w(2, 'forgot')} color={RED} w={1100} size={52}>left out the middle pair</Tag>
      </Win>
      {/* A: only the whole number */}
      <Win from={L[3]}>
        <Chip x={500} y={284} center start={w(3, 'thirteen')} color={RED} soft size={64}>13</Chip>
        {[FR(41, 3), FR(47, 3), FR(49, 3)].map((t, i) => (
          <Win key={i} from={w(3, 'fractions') + i * 6}>
            <div style={{ position: 'absolute', left: 700 + i * 280, top: 270, width: 240, height: 140, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Val v={t} size={56} /></div>
          </Win>
        ))}
        <Chip x={1100} y={440} center start={w(3, 'allowed')} color={OK} size={52}>fractions are OK ✓</Chip>
        <Tag x={100} y={620} start={w(3, 'kept')} color={RED} w={1100} size={52}>kept only the whole number</Tag>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const [num, adds, subs, dbl] = [wd(scene, 0, 'number'), wd(scene, 0, 'adds'), wd(scene, 0, 'subtracts'), wd(scene, 0, 'doubles')];
  const forty = wd(scene, 1, 'forty');
  return (
    <>
      <Row y={380} d={MID} ops={['P', 'Q', 'D']} at={num} cardAt={[adds, subs, dbl]} nodes={[{ v: '?', at: num }, undefined, undefined, { v: '40', at: forty }]} swaps={[{ at: wd(scene, 0, 'order'), a: 0, b: 2 }]} />
      <Chip x={960} y={550} center start={wd(scene, 1, 'how')} color={GRN} size={72}>How many starts?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} variant />
    <Row y={740} ops={['P', 'Q', 'D']} nodes={[{ v: '?', at: 0 }, undefined, undefined, { v: '40', at: 0 }]} at={0} d={MINI} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const f = useCurrentFrame();
  const [cancel, tw] = [w(0, 'cancel'), w(0, 'twenty')];
  const s1 = sq(scene, 3, 'twenty seventeen twenty-three');
  const end = lineEnd(scene, 4);
  const L4 = at(scene, 4);
  const st: [string, number][] = [['20', s1[0]], ['17', Math.max(s1[1], s1[0] + 16)], ['23', s1[2]]]; // the aligner gave 20 and 17 one frame
  return (
    <>
      <Row y={215} ops={['D', 'P', 'Q']} at={0} flip={-1} nodes={[{ v: '20', at: tw, tint: GRN }, undefined, undefined, { v: '40', at: 0 }]} />
      {f >= cancel && (
        <div style={{ position: 'absolute', left: 622, top: 131, width: 540, height: 168, boxSizing: 'border-box', borderRadius: 36, border: `6px dashed ${RED}`, opacity: ease(f, cancel, 10) }} />
      )}
      <Label x={892} y={303} start={cancel} size={48} color={RED}>+6 and −6 cancel</Label>
      <Eq x={1370} y={180} size={60} parts={[[String.raw`40\div 2`, w(0, 'forty')], ['{}=20', tw]]} />
      <Label x={1370} y={262} center={false} start={tw + 16} size={48} color={VIO}>×2 last: also 20</Label>
      <Row y={440} ops={['P', 'D', 'Q']} at={w(1, 'now')} flip={-1} nodes={[{ v: '17', at: w(1, 'seventeen'), tint: GRN }, { v: '23', at: w(1, 'twenty-three') }, { v: '46', at: w(1, 'forty-six') }, { v: '40', at: w(1, 'now') }]} />
      <Row y={605} ops={['Q', 'D', 'P']} at={w(2, 'subtract')} flip={-1} nodes={[{ v: '23', at: w(2, 'twenty-three'), tint: GRN }, { v: '17', at: w(2, 'seventeen') }, { v: '34', at: w(2, 'thirty-four') }, { v: '40', at: w(2, 'subtract') }]} />
      <Label x={100} y={720} center={false} start={st[0][1]} size={52} color={C.muted}>the starts:</Label>
      {st.map(([v, s], i) => (
        <Chip key={v} x={470 + i * 190} y={702} start={s} color={GRN} soft size={60}>{v}</Chip>
      ))}
      <AnsBadge x={1650} y={505} value="3" unit="starts" start={L4 + 8} />
      <Confetti x={1650} y={505} start={L4 + 8} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wd(scene, 0, 'undo')} end={L2} size={80} weight={900}>Undo every order</Label>
      <Label x={960} y={360} start={wd(scene, 0, 'check')} end={L2} size={72} weight={900} color={GRN}>Same start twice?</Label>
      <Chip x={960} y={500} center start={wd(scene, 0, 'same')} end={L2} color={VIO} soft size={60}>count it once</Chip>
      <Label x={960} y={160} start={wd(scene, 1, 'adding')} end={L3 + 400} size={64} weight={900}>Neighbors can swap</Label>
      <Cards x={567} y={250} ops={['A', 'S']} start={wd(scene, 1, 'adding')} end={L3 + 400} swap={wd(scene, 1, 'swap')} />
      <Chip x={942} y={255} start={wd(scene, 1, 'neighbors')} end={L3 + 400} color={OK} size={56}>same start ✓</Chip>
      <Label x={960} y={460} start={wd(scene, 1, 'multiply')} end={L3 + 400} size={64} weight={900}>Not with ×3 between</Label>
      <Cards x={440} y={560} ops={['A', 'M', 'S']} start={wd(scene, 1, 'multiply')} end={L3 + 400} />
      <Chip x={995} y={565} start={wd(scene, 1, 'between')} end={L3 + 400} color={RED} size={56}>different starts</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy undoing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-undo': SolUndo,
  'sol1-ends': SolEnds,
  'sol1-middle': SolMiddle,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "?" start, the three shuffled step cards, the end box 50. No fractions, no answer, no choices.
const THUMB_CARDS: [string, string, number][] = [['−1', AMB, -6], ['+4', GRN, 4], ['×3', VIO, -3]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where did', 'she', <span key="u" style={{ color: RED }}>START?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <div style={{ position: 'absolute', left: 220, top: 0, width: 200, height: 150, boxSizing: 'border-box', borderRadius: 32, border: `10px dashed ${VIO}`, background: '#fff', color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900 }}>?</div>
      <svg width={640} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 320 165 L 320 225" fill="none" stroke={MET} strokeWidth={12} strokeLinecap="round" />
        <path d="M 292 205 L 320 235 L 348 205" fill="none" stroke={MET} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 320 395 L 320 455" fill="none" stroke={MET} strokeWidth={12} strokeLinecap="round" />
        <path d="M 292 435 L 320 465 L 348 435" fill="none" stroke={MET} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {THUMB_CARDS.map(([t, c, r], i) => (
        <div key={t} style={{ position: 'absolute', left: 20 + i * 205, top: 255, width: 190, height: 130, borderRadius: 28, background: c, color: '#fff', fontSize: 88, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${r}deg)`, boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{t}</div>
      ))}
      <div style={{ position: 'absolute', left: 190, top: 480, width: 260, height: 150, boxSizing: 'border-box', borderRadius: 32, border: `10px solid ${C.ink}`, background: '#fff', color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900 }}>50</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
