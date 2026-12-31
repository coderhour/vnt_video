import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-product-sum-both-24';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame of the word at token index k of line i. */
const wi = (s: Scene, i: number, k: number, off = 0) => s.lines[i].from + WS(s, i)[k][1] + off;
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string, sz = 60) => <span style={{ fontSize: sz, fontWeight: 800 }}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A red cross drawn with two bars (no font dependency). */
const Cross: React.FC<{ x: number; y: number; size: number; start: number; end?: number; color?: string }> = ({ x, y, size, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: ease(f, start, 5) * (1 - ease(f, end - 7, 7)) }}>
      <path d="M18 18 L82 82 M82 18 L18 82" stroke={color} strokeWidth={16} strokeLinecap="round" />
    </svg>
  );
};
/** A green tick drawn as a path. */
const TickMark: React.FC<{ x: number; y: number; size: number; start: number; end?: number; color?: string }> = ({ x, y, size, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: ease(f, start, 5) * (1 - ease(f, end - 7, 7)) }}>
      <path d="M15 55 L40 80 L86 24" stroke={color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

// ---------- digit tiles: 1s are small and grey, digits > 1 are green ----------
const TG = 8;
const TileBox: React.FC<{ left: number; top: number; d: string; size?: number; opacity?: number; scale?: number; ring?: string | null; rot?: number }> = ({
  left, top, d, size = 64, opacity = 1, scale = 1, ring = null, rot = 0,
}) => {
  const one = d === '1';
  const blank = d === '_';
  const q = d === '?';
  const zero = d === '0';
  const s = one ? size * 0.82 : size;
  const off = (size - s) / 2;
  const col = zero ? '#9aa1b2' : GRN;
  return (
    <div style={{ position: 'absolute', left: left + off, top: top + off, width: s, height: s, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.72), fontWeight: 900, opacity, transform: `scale(${scale}) rotate(${rot}deg)`,
      background: one ? '#eef0f5' : blank ? '#f7f8fb' : q ? 'rgba(12,194,129,0.10)' : zero ? '#e8eaf1' : 'rgba(12,194,129,0.16)',
      color: one ? '#8b92a6' : zero ? '#9aa1b2' : q ? GRN : '#079463',
      border: ring ? `6px solid ${ring}` : one ? '4px solid #cfd4e2' : blank ? '4px dashed #cfd4e2' : q ? `4px dashed ${col}` : `5px solid ${col}`,
      boxShadow: ring ? `0 0 14px ${ring}` : 'none' }}>
      {blank ? '' : d}
    </div>
  );
};

type RowProps = {
  x: number; y: number; ds: string; start: number | ((i: number) => number); end?: number; size?: number; gap?: number; gg?: number;
  op?: (i: number, f: number) => number; ring?: (i: number, f: number) => string | null; dx?: (i: number, f: number) => number; dig?: (i: number, f: number) => string;
};
const slotPos = (x: number, i: number, size: number, gap: number, gg: number) => x + i * (size + gap) + (gg ? Math.floor(i / 5) * gg : 0);
/** A row of tiles; each pops at its own frame. `gg` = extra gap after every fifth tile. */
const TileRow: React.FC<RowProps> = ({ x, y, ds, start, end = INF, size = 64, gap = TG, gg = 0, op, ring, dx, dig }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const out = 1 - ease(f, end - 7, 7);
  return (
    <>
      {ds.split('').map((d0, i) => {
        const s = typeof start === 'function' ? start(i) : start;
        if (f < s) return null;
        const o = (op ? op(i, f) : 1) * out;
        if (o <= 0.01) return null;
        return <TileBox key={i} left={slotPos(x, i, size, gap, gg) + (dx ? dx(i, f) : 0)} top={y} size={size} d={dig ? dig(i, f) : d0} opacity={o * ease(f, s, 5)} scale={Math.min(1.08, pop(f, s))} ring={ring ? ring(i, f) : null} />;
      })}
    </>
  );
};

/** One tile moving through keyframes [frame, x, y]; pops in at the first keyframe. */
const Mover: React.FC<{ kf: [number, number, number][]; d?: string; size?: number; end?: number }> = ({ kf, d = '1', size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < kf[0][0] || f >= end) return null;
  const fr: number[] = [];
  kf.forEach(([t], i) => fr.push(i === 0 ? t : Math.max(t, fr[i - 1] + 1)));
  const opt = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  const xx = interpolate(f, fr, kf.map((k) => k[1]), opt);
  const yy = interpolate(f, fr, kf.map((k) => k[2]), opt);
  return <TileBox left={xx} top={yy} d={d} size={size} scale={Math.min(1.08, pop(f, kf[0][0]))} opacity={ease(f, kf[0][0], 5) * (1 - ease(f, end - 7, 7))} />;
};

// ---------- the table: digits > 1 | sum | 1s needed | digits in all ----------
type Cell = [string, number, string?][]; // states: the latest one that has started is shown
type TRow = { ds: string; slot: number; start: number; end?: number; cells?: (Cell | null)[]; dim?: boolean; strike?: number };
const CX = [90, 690, 1060, 1530];
const Tbl: React.FC<{ y0: number; pitch: number; rows: TRow[]; hdr?: number; tile?: number; hdrEnd?: number }> = ({ y0, pitch, rows, hdr = 0, tile = 62, hdrEnd = INF }) => {
  const f = useCurrentFrame();
  const heads = ['digits > 1', 'sum', '1s needed', 'digits in all'];
  const hy = y0 - 96;
  const ho = ease(f, hdr, 10) * (1 - ease(f, hdrEnd - 7, 7));
  return (
    <>
      {heads.map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: CX[i], top: hy, transform: i === 0 ? 'none' : 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: i === 3 ? VIO : C.muted, opacity: ho }}>{h}</div>
      ))}
      <div style={{ position: 'absolute', left: 80, top: y0 - 22, width: 1760, height: 6, borderRadius: 3, background: '#cfd4e2', opacity: ho }} />
      {rows.map((r, k) => {
        const y = y0 + r.slot * pitch;
        const ro = f < r.start ? 0 : ease(f, r.start, 8) * (r.end === undefined ? 1 : 1 - ease(f, r.end - 7, 7)) * (r.dim ? 0.4 : 1);
        return (
          <div key={k}>
            <TileRow x={CX[0]} y={y} ds={r.ds} start={r.start} end={r.end ?? INF} size={tile} op={() => (r.dim ? 0.4 : 1)} />
            {r.strike !== undefined && <Strike x={CX[0] - 10} y={y + tile / 2 - 5} w={r.ds.length * (tile + TG) + 20} start={r.strike} end={r.end} />}
            {(r.cells ?? []).map((c, j) => {
              if (!c || ro <= 0) return null;
              const st = [...c].reverse().find(([, s]) => f >= s);
              if (!st) return null;
              return (
                <div key={j} style={{ position: 'absolute', left: CX[j + 1], top: y + tile / 2 - 34, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 58, fontWeight: 900, color: st[2] ?? INK, opacity: ro * ease(f, st[1], 6) }}>{st[0]}</div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const QMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <QMark on={on}>{children}</QMark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; pad?: string }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, pad = '16px 44px' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: pad, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The {mk(m2, 'smallest positive whole number')} whose {mk(m1, 'digits multiply to 24 and add up to 24')} has {mk(m3, 'how many digits')}?
    </div>
  );
};
const CHOICES = ['12', '14', '15', '16', '18'];
const ChoiceRow: React.FC<{ y: number; size: number; x?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ y, size, x = 960, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 1000, top: y, width: 2000, display: 'flex', justifyContent: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 2 && f >= greenAt;
          const gp = green ? pop(f, greenAt) : 1;
          return (
            <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, display: 'flex', gap: 14 }}>
              <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
              <span>{c}{green ? ' ✓' : ''}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Blurred row of tiles whose ends fade out: its length can't be counted. */
const Mystery: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  const ds = '11211311118411121131';
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, height: 100, opacity: ease(f, start, 14), filter: 'blur(14px)', WebkitMaskImage: 'linear-gradient(90deg, transparent 8%, #000 30%, #000 70%, transparent 92%)', maskImage: 'linear-gradient(90deg, transparent 8%, #000 30%, #000 70%, transparent 92%)' }}>
      <TileRow x={-40} y={0} ds={ds} start={0} gap={14} size={86} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mul = wf(scene, 0, 'multiply');
  const add = wf(scene, 0, 'add');
  const wh = wf(scene, 0, 'what');
  return (
    <>
      <Chip x={960} y={190} center start={mul} color={GRN} size={64}>digits multiply: 24</Chip>
      <Chip x={960} y={330} center start={add} color={VIO} size={64}>digits add: 24</Chip>
      <Mystery y={520} start={wh - 4} />
      <Label x={960} y={650} size={150} weight={900} color={VIO} start={wh}>?</Label>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 3, 'twelve fourteen fifteen sixteen eighteen');
  return (
    <>
      <QCard x={160 - 100 * k} y={220 + 40 * k} w={1600 + 200 * k} sz={64 - 12 * k} pad={`${24 - 8 * k}px ${56 - 12 * k}px`} m1={wf(scene, 1, 'multiply')} m2={wf(scene, 2, 'smallest')} m3={wf(scene, 2, 'how')} />
      <ChoiceRow y={560} size={60} start={12} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t = wf(scene, 0, 'two');
  const a = sq(scene, 0, 'two times two times six twenty-four', 'twenty-six');
  const works = wf(scene, 0, 'works');
  const b = sq(scene, 1, 'two plus two plus six ten');
  const fails = wf(scene, 1, 'fails');
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow y={345} size={48} />
      <TileRow x={150} y={480} ds="226" start={(i) => t + i * 4} size={100} gap={16} />
      <EqSplit x={620} y={490} size={76} parts={[[T`2 \times 2 \times 6 =`, a[0]], [T`24`, a[5]]]} />
      <TickMark x={1250} y={486} size={90} start={works} />
      <EqSplit x={620} y={640} size={76} parts={[[T`2 + 2 + 6 =`, b[0]], [T`10`, b[5]]]} />
      <Cross x={1250} y={636} size={90} start={fails} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={680} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: fill up with ones ----------
const Ones: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const P = 110;
  const X0 = 300;
  const one = wf(scene, 1, 'one');
  const kf: [number, number, number][] = [[wf(scene, 1, 'digit'), 1500, 520], [one + 6, X0 + 3 * P, 260]];
  return (
    <>
      <Win from={0} to={L2}>
        <TileRow x={X0} y={260} ds="226" start={4} size={96} gap={14} />
        <Mover kf={kf} size={96} />
        <Chip x={480} y={450} center start={wf(scene, 0, 'product')} end={L1} color={OK} soft size={52}>product 24 ✓</Chip>
        <Chip x={1330} y={450} center start={wf(scene, 0, 'sum')} end={L1} color={RED} soft size={52}>sum 10: too small</Chip>
        <Chip x={960} y={470} center start={wf(scene, 1, 'leaves')} color={VIO} soft size={52}>sum goes up, product stays</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <TileRow x={355} y={260} ds="???11111111" start={(i) => (i < 3 ? wf(scene, 2, 'bigger') + i * 4 : wf(scene, 2, 'add') + (i - 3) * 3)} size={96} gap={14} />
        <Label x={513} y={390} size={52} color={GRN} start={wf(scene, 2, 'multiply')}>digits &gt; 1</Label>
        <Label x={1118} y={390} size={52} color={C.muted} start={wf(scene, 2, 'add')}>1s until the sum fits</Label>
      </Win>
      <Win from={L3} to={L4}>
        <TileRow x={890} y={250} ds="0" start={L3 + 4} size={140} />
        <Cross x={870} y={230} size={180} start={wf(scene, 3, 'product')} />
        <Chip x={960} y={470} center start={wf(scene, 3, 'make')} color={RED} soft size={56}>one 0 makes the product 0</Chip>
      </Win>
      <Chip x={960} y={300} center start={wf(scene, 4, 'smallest')} color={GRN} size={64}>fewer digits = smaller number</Chip>
      <EqSplit x={960} y={470} center parts={[[T`99 < 111`, wf(scene, 4, 'fewest')]]} size={84} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- solution 1: list the digit sets ----------
const List: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const two = sq(scene, 1, 'three eight four six');
  const out = wf(scene, 1, 'out');
  const h = wf(scene, 1, 'times', 0, 0, 0);
  const l2 = wf(scene, 2, 'two');
  const l3 = wf(scene, 3, 'two');
  return (
    <>
      <Tbl y0={240} pitch={100} hdr={4} rows={[
        { ds: '38', slot: 0, start: two[0] },
        { ds: '46', slot: 1, start: two[2] },
        { ds: '2', slot: 2, start: h, end: L2 - 10 },
        { ds: '226', slot: 2, start: l2 },
        { ds: '234', slot: 3, start: sq(scene, 2, 'two three four', 'six')[0] },
        { ds: '2223', slot: 4, start: l3 },
      ]} />
      <Label x={170} y={444} center={false} size={56} start={h} end={L2 - 10}>× 12</Label>
      <Strike x={80} y={472} w={250} start={out} end={L2 - 10} />
    </>
  );
};

// ---------- solution 1: fill with ones ----------
const Fill: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const a = sq(scene, 0, 'ten fourteen sixteen');
  const b = sq(scene, 1, 'ten nine fourteen seventeen');
  const c = sq(scene, 2, 'eleven thirteen');
  const e3 = sq(scene, 3, 'thirteen plus eight digits is');
  const f4 = wf(scene, 4, 'fifteen');
  const end = lineEnd(scene, 4);
  const ones = sq(scene, 5, 'thirteen three eight');
  const Q = '?';
  const AM = AMB;
  const fin: [string, number, string?][] = [[Q, c[1] + 10, AM], ['15', f4, OK]];
  return (
    <>
      <Win from={0} to={L5}>
        <Tbl y0={220} pitch={80} hdr={0} rows={[
          { ds: '38', slot: 0, start: 0, cells: [[['11', c[0]]], [['13', c[1]]], [fin[0], fin[1]]] },
          { ds: '46', slot: 1, start: 0, cells: [[['10', a[0]]], [['14', a[1]]], [['16', a[2]]]] },
          { ds: '226', slot: 2, start: 0, cells: [[['10', b[0]]], [['14 or more', b[2]]], [['17 or more', b[3]]]] },
          { ds: '234', slot: 3, start: 0, cells: [[['9', b[1]]], [['14 or more', b[2]]], [['17 or more', b[3]]]] },
          { ds: '2223', slot: 4, start: 0, cells: [[['9', b[1]]], [['14 or more', b[2]]], [['17 or more', b[3]]]] },
        ]} />
        <EqSplit x={640} y={615} size={68} parts={[[T`13`, e3[0]], [T`+ 2 =`, e3[2]]]} />
        <BoxFill start={f4} at={e3[4]} />
      </Win>
      <ChoiceRow y={735} size={52} start={L4} greenAt={end - 6} />
      <Confetti x={1180} y={600} start={end - 6} seed={21} />
      <Chime start={end} />
      <Chip x={960} y={160} center start={L5} color={OK} size={64}>15 digits</Chip>
      <TileRow x={408} y={320} ds="111111111111138" start={(i) => (i < 13 ? ones[0] + i * 3 : i === 13 ? ones[1] : ones[2])} gg={16} />
      <Chip x={960} y={470} center start={wf(scene, 5, 'last')} color={VIO} soft size={56}>smallest: big digits last</Chip>
    </>
  );
};
/** The empty box after `13 + 2 =` that fills with 15 on the answer line. */
const BoxFill: React.FC<{ start: number; at: number }> = ({ start, at: a }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const filled = f >= start;
  return (
    <div style={{ position: 'absolute', left: 1010, top: 600, width: 150, height: 100, boxSizing: 'border-box', borderRadius: 18, border: `6px ${filled ? 'solid' : 'dashed'} ${filled ? OK : '#b8bfd0'}`, background: filled ? 'rgba(33,196,93,0.16)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: OK, opacity: ease(f, a, 8), transform: `scale(${filled ? Math.min(1.2, pop(f, start)) : 1})` }}>
      {filled ? '15' : ''}
    </div>
  );
};

// ---------- solution 2: squeeze a row of ones ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const P = 72;
  const X0 = 96;
  const n24 = wf(scene, 0, 'twenty-four', 0, 0, 1);
  const m1 = wf(scene, 1, 'three', 0, 0, 1);
  const m2 = wf(scene, 2, 'eight', 0, 0, 1);
  const sh = ease(f, m1 + 8, 16) * 2 * P;
  const dx = (i: number) => (i >= 16 ? -sh : 0);
  const dig = (i: number, ff: number) => (i === 13 && ff >= m1 ? '3' : i === 16 && ff >= m2 ? '8' : '1');
  const op = (i: number, ff: number) => (i === 14 || i === 15 ? 1 - ease(ff, m1 + 2, 10) : i >= 17 ? 1 - ease(ff, m2 + 2, 10) : 1);
  const ring = (i: number, ff: number) => ((i >= 13 && i <= 15 && ff >= wf(scene, 1, 'squeeze') && ff < m1) || (i >= 16 && ff >= wf(scene, 2, 'squeeze') && ff < m2) ? AMB : null);
  const e = sq(scene, 3, 'twenty-four minus two minus seven fifteen');
  const r4 = sq(scene, 4, 'four six three five eight seven');
  const rows: [string, string, number, string][] = [
    ['38', '9', L4 + 4, OK], ['46', '8', r4[4], VIO], ['226', '7', r4[5], VIO], ['234', '6', wf(scene, 4, 'fewer'), VIO], ['2223', '5', wf(scene, 4, 'fewer', 0, 8), VIO],
  ];
  return (
    <>
      <Win from={0} to={L4}>
        <TileRow x={X0} y={240} ds={'1'.repeat(24)} start={(i) => wf(scene, 0, 'twenty-four') + 6 + i * 3} size={64} gap={8} dx={(i) => dx(i)} dig={dig} op={op} ring={ring} />
        <EqSplit x={96} y={380} size={60} end={L1} parts={[[T`1 + 1 + \cdots + 1 =`, n24 - 10], [T`24`, n24]]} />
        <Chip x={960} y={400} center start={wf(scene, 1, 'loses')} end={L2} color={VIO} soft size={60}>−2 digits</Chip>
        <Chip x={960} y={400} center start={wf(scene, 2, 'loses')} end={L3 + 400} color={VIO} soft size={60}>−7 digits</Chip>
      </Win>
      <EqSplit x={960} y={730} center end={L5} size={72} parts={[[T`24`, e[0]], [T`- 2`, e[2]], [T`- 7`, e[4]], [T`= 15`, e[5]]]} />
      <Win from={L4} to={L5}>
        <div style={{ position: 'absolute', left: 300, top: 150, fontSize: 52, fontWeight: 900, color: C.muted }}>digits &gt; 1</div>
        <div style={{ position: 'absolute', left: 1050, top: 150, fontSize: 52, fontWeight: 900, color: VIO }}>digits lost</div>
        {rows.map(([ds, v, s, col], i) => (
          <div key={i}>
            <TileRow x={300} y={240 + i * 95} ds={ds} start={i === 0 ? L4 + 2 : i === 1 ? r4[0] : i === 2 ? r4[4] - 20 : s - 20} size={62} />
            <Label x={1050} y={247 + i * 95} center={false} size={58} color={col} start={s}>{`loses ${v}`}</Label>
          </div>
        ))}
      </Win>
      <Card x={160} y={300} w={1600} h={300} start={L5} color={VIO} />
      <Label x={960} y={350} size={64} start={wf(scene, 5, 'many')} color={INK}>Pick this when there are</Label>
      <Label x={960} y={450} size={64} start={wf(scene, 5, 'many')} color={VIO}>many digit sets to compare</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const hs: [string, number][] = [
    ['D · 16', wf(scene, 0, 'sixteen')], ['E · 18', wf(scene, 1, 'eighteen')], ['B · 14', wf(scene, 2, 'fourteen')], ['A · 12', wf(scene, 4, 'twelve')],
  ];
  const ends = [L1, L2, L4, INF];
  const hdr = hs.map(([t, s], i) => {
    if (f < s) return null;
    const voiced = f < ends[i] + 2;
    return (
      <div key={i} style={{ position: 'absolute', left: 100 + i * 440, top: 170, background: RED, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', opacity: (voiced ? 1 : 0.35) * ease(f, s, 6), transform: `scale(${Math.min(1.05, pop(f, s))})` }}>{t}</div>
    );
  });
  const d = sq(scene, 0, 'four six passes both');
  const e = sq(scene, 1, 'two three four nine fifteen');
  const bq = sq(scene, 2, 'ones four six nothing');
  const t3 = sq(scene, 3, 'three eight twelve twenty-three');
  const a = sq(scene, 4, 'three eight ten twenty-one');
  const G = (n: number) => '1'.repeat(n);
  const X = (n: number) => 960 - (n * 72 - 8 + Math.floor((n - 1) / 5) * 16) / 2;
  return (
    <>
      <Card x={80} y={285} w={1760} h={540} start={0} />
      {hdr}
      {/* D: 14 ones + 4, 6 */}
      <TileRow x={X(16)} y={340} ds={G(14) + '46'} start={(i) => (i < 14 ? d[2] + 20 + i * 2 : d[i - 14]) } end={L1} gg={16} size={64} />
      <Chip x={500} y={500} center start={d[3]} end={L1} color={OK} soft size={56}>product 24 ✓</Chip>
      <Chip x={1100} y={500} center start={d[3] + 14} end={L1} color={OK} soft size={56}>sum 24 ✓</Chip>
      <Chip x={960} y={650} center start={wf(scene, 0, 'longer')} end={L1} color={RED} size={60}>one digit longer than 15</Chip>
      {/* E: 15 ones + 2, 3, 4 */}
      <TileRow x={X(18)} y={340} ds={G(15) + '234'} start={(i) => (i < 15 ? e[4] + i * 2 : e[i - 15])} end={L2} gg={16} size={64} />
      <EqSplit x={960} y={500} center end={L2} parts={[[T`2 + 3 + 4 =`, e[0]], [T`9`, e[3]]]} size={72} />
      <Chip x={960} y={650} center start={e[4]} end={L2} color={AMB} size={60}>24 − 9 = 15 ones</Chip>
      {/* B: only the ones beside 4, 6 */}
      <TileRow x={X(16)} y={340} ds={G(14) + '46'} start={(i) => (i < 14 ? bq[0] + i * 2 : bq[i - 13])} end={L3} gg={16} size={64} op={(i) => (i >= 14 ? 0.35 : 1)} ring={(i) => (i >= 14 ? '#b8bfd0' : null)} />
      <Label x={slotPos(X(16), 14, 64, 8, 16) + 68} y={430} size={52} color={RED} start={bq[3]} end={L3}>forgotten</Label>
      <Chip x={960} y={600} center start={bq[3]} end={L3} color={AMB} size={60}>only the ones: 14</Chip>
      {/* B, part 2: 3, 8 and 12 ones */}
      <TileRow x={X(14)} y={340} ds={G(12) + '38'} start={(i) => (i < 12 ? t3[2] - 30 + i * 2 : t3[i - 12])} end={L4} gg={16} size={64} />
      <EqSplit x={960} y={500} center end={L4} parts={[[T`3 + 8 + 12 =`, t3[2]], [T`23`, t3[3]]]} size={72} />
      <Chip x={960} y={650} center start={t3[3] + 8} end={L4} color={RED} size={60}>one short of 24</Chip>
      {/* A: 3, 8 and 10 ones */}
      <TileRow x={X(12)} y={340} ds={G(10) + '38'} start={(i) => (i < 10 ? a[2] - 30 + i * 2 : a[i - 10])} gg={16} size={64} />
      <EqSplit x={960} y={500} center parts={[[T`3 + 8 + 10 =`, a[2]], [T`21`, a[3]]]} size={72} />
      <Chip x={960} y={650} center start={a[3] + 8} color={RED} size={60}>too small</Chip>
    </>
  );
};

// ---------- variant: 36 and 36 ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Digits multiply to <b>36</b> and add up to <b>36</b>: how many digits does the smallest number have?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={300} w={1800} sz={60} />
    <Chip x={500} y={560} center start={wf(scene, 0, 'multiply')} color={GRN} size={60}>digits multiply: 36</Chip>
    <Chip x={1400} y={560} center start={wf(scene, 0, 'add')} color={VIO} size={60}>digits add: 36</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={290} w={1240} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const a = sq(scene, 0, 'four nine six six');
  const b = sq(scene, 1, 'twelve twenty-four twenty-six');
  const c = sq(scene, 2, 'thirteen twenty-three ones');
  const f3 = wf(scene, 3, 'twenty-five');
  const d = sq(scene, 4, 'thirteen three longer');
  const g = sq(scene, 5, 'every smaller longer');
  const end = lineEnd(scene, 3);
  const f = useCurrentFrame();
  return (
    <>
      <Tbl y0={220} pitch={80} hdr={0} tile={62} rows={[
        { ds: '49', slot: 0, start: a[0], cells: [[['13', c[0]]], [['23', c[1]]], [['?', c[2], AMB], ['25', f3, OK]]] },
        { ds: '66', slot: 1, start: a[2], cells: [[['12', b[0]]], [['24', b[1]]], [['26', b[2]]]] },
        { ds: '229', slot: 2, start: L4 + 2, cells: [[['13', d[0]]], [['23', d[1]]], [['26', d[2]]]] },
        { ds: '236', slot: 3, start: g[0], dim: true, cells: [[['< 13', g[1]]], null, [['> 25', g[2]]]] },
        { ds: '334', slot: 4, start: g[0], dim: true, cells: [null, null, null] },
        { ds: '2233', slot: 5, start: g[0], dim: true, cells: [null, null, null] },
      ]} />
      <Chip x={960} y={725} center start={f3} color={OK} size={72}>25 digits</Chip>
      <Confetti x={960} y={760} start={end} seed={9} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{f + L1 + L2 + L3 + L5}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={260} center start={wf(scene, 0, 'ones')} color={GRN} size={64}>1s raise the sum, not the product</Chip>
    <Chip x={960} y={420} center start={wf(scene, 1, 'keep')} color={VIO} soft size={64}>keep the shortest number</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Have fun!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ones': Ones,
  'sol1-list': List,
  'sol1-fill': Fill,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two arrows (× and +) into one blurred tile row. No answer, no 1s, no choices.
const Arrow: React.FC<{ sym: string; col: string }> = ({ sym, col }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <div style={{ width: 170, height: 170, borderRadius: '50%', background: col, color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>{sym}</div>
    <svg width={90} height={110} viewBox="0 0 90 110"><path d="M45 0 V80 M12 52 L45 90 L78 52" stroke={col} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['24 Both', <span key="u">Ways<span style={{ color: RED }}>?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', gap: 130 }}><Arrow sym="×" col={GRN} /><Arrow sym="+" col={VIO} /></div>
      <div style={{ display: 'flex', gap: 14, filter: 'blur(7px)', marginTop: 4 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ width: 100, height: 120, borderRadius: 20, boxSizing: 'border-box', background: 'rgba(12,194,129,0.16)', border: `6px solid ${GRN}` }} />
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void fadeUp;
