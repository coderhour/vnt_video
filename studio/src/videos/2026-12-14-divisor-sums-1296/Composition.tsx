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

export const SLUG = '2026-12-14-divisor-sums-1296';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (exact token from words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, fr] of ws) {
    if (t === word.toLowerCase()) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = VIO }) => {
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

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

/** The 1296 tile. */
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; fs?: number; value?: string; start?: number; end?: number }> = ({ x, y, w = 420, h = 230, fs = 150, value = '1296', start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `6px solid ${VIO}`, boxShadow: '0 8px 28px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {value}
    </div>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['6', '9', '15', '16', '25'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many {mk(m1, <>positive divisors <V>d</V> of 1296</>)} is the {mk(m2, <>sum of all the positive divisors of <V>d</V></>)} {mk(m3, 'odd')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: Record<number, number>; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, reds = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = reds[i] !== undefined && f >= reds[i];
        const gp = green ? pop(f, greenAt) : 1;
        const bg = green ? OK : red ? RED : C.card;
        return (
          <div key={i} style={{ background: bg, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green || red ? '#fff' : VIO }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the divisor grid ----------
type Hi = { r: number; c: number; start: number; end?: number; color: string; fill?: string; thick?: number };
type Band = ['g' | 'n', number, number?] | null;
type Geo = { x: number; y: number; cw: number; ch: number; gap: number };
const BIG: Geo = { x: 760, y: 230, cw: 150, ch: 100, gap: 10 };
const SML: Geo = { x: 150, y: 270, cw: 118, ch: 68, gap: 6 };
const lerpGeo = (a: Geo, b: Geo, t: number): Geo => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, cw: a.cw + (b.cw - a.cw) * t, ch: a.ch + (b.ch - a.ch) * t, gap: a.gap + (b.gap - a.gap) * t });

const Grid: React.FC<{
  geo: Geo; cols?: number; rows?: number; bases?: [number, number]; mode?: 'exp' | 'val'; fs?: number; blank?: boolean;
  cellAt?: (r: number, c: number) => number; ghostAt?: number;
  colHdr?: (c: number) => number; rowHdr?: (r: number) => number;
  bands?: Band[]; dim?: { start: number; rows: number[] }; spine?: number; hi?: Hi[]; box?: [number, number?]; pulse?: [number, number];
  start?: number; end?: number;
}> = ({ geo, cols = 5, rows = 5, bases = [2, 3], mode = 'exp', fs = 48, blank = false, cellAt = () => -999, ghostAt, colHdr, rowHdr, bands = [], dim, spine, hi = [], box, pulse, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const { x, y, cw, ch, gap } = geo;
  const cx = (c: number) => x + c * (cw + gap);
  const ry = (r: number) => y + r * (ch + gap);
  const Wd = cols * cw + (cols - 1) * gap;
  const Ht = rows * ch + (rows - 1) * gap;
  const dimOf = (r: number) => (dim && dim.rows.includes(r) ? 1 - 0.7 * ease(f, dim.start, 14) : 1);
  const hdrTxt = (b: number, k: number, color: string) => (mode === 'exp'
    ? <Tex tex={T`${b}^{${k}}`} size={60} color={color} />
    : <span style={{ fontSize: 52, fontWeight: 900, color }}>{b ** k}</span>);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {bands.map((b, r) => {
        if (!b || f < b[1] || (b[2] !== undefined && f >= b[2])) return null;
        const g = b[0] === 'g';
        return <div key={`b${r}`} style={{ position: 'absolute', left: x - 10, top: ry(r) - 5, width: Wd + 20, height: ch + 10, borderRadius: (ch + 10) / 2.4, boxSizing: 'border-box', background: g ? 'rgba(33,196,93,0.20)' : 'rgba(141,154,179,0.24)', border: `3px solid ${g ? OK : '#aab3c5'}`, opacity: ease(f, b[1], 10) * (b[2] !== undefined ? 1 - ease(f, b[2] - 7, 7) : 1) * dimOf(r) }} />;
      })}
      {pulse && f >= pulse[1] && (
        <div style={{ position: 'absolute', left: x - 14, top: ry(pulse[0]) - 9, width: Wd + 28, height: ch + 18, borderRadius: (ch + 18) / 2.4, boxSizing: 'border-box', border: `7px solid ${AMB}`, opacity: ease(f, pulse[1], 8) * (0.55 + 0.45 * Math.sin((f - pulse[1]) / 5)) }} />
      )}
      {box && f >= box[0] && (box[1] === undefined || f < box[1]) && (
        <div style={{ position: 'absolute', left: x - 16, top: y - 16, width: Wd + 32, height: Ht + 32, borderRadius: 30, boxSizing: 'border-box', border: `7px solid ${RED}`, opacity: ease(f, box[0], 10) * (box[1] !== undefined ? 1 - ease(f, box[1] - 7, 7) : 1) }} />
      )}
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
        const s = cellAt(r, c);
        const shown = f >= s;
        const ghost = ghostAt !== undefined && f >= ghostAt && !shown;
        if (!shown && !ghost) return null;
        const p = shown ? Math.min(1, pop(f, s)) : 1;
        return (
          <div key={`c${r}-${c}`} style={{ position: 'absolute', left: cx(c), top: ry(r), width: cw, height: ch, boxSizing: 'border-box', borderRadius: 22, background: shown ? '#fff' : 'transparent', border: shown ? '3px solid #cfd4e2' : '3px dashed #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink, opacity: (shown ? ease(f, s, 6) : 0.6) * dimOf(r), transform: `scale(${p})`, boxShadow: shown ? '0 3px 10px rgba(30,40,80,0.08)' : 'none' }}>
            {shown && !blank ? bases[0] ** c * bases[1] ** r : ''}
          </div>
        );
      }))}
      {colHdr && Array.from({ length: cols }, (_, c) => f >= colHdr(c) && (
        <div key={`ch${c}`} style={{ position: 'absolute', left: cx(c), top: y - 74, width: cw, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, colHdr(c), 8), transform: `translateY(${(1 - ease(f, colHdr(c), 10)) * 12}px)` }}>
          {hdrTxt(bases[0], c, GRN)}
        </div>
      ))}
      {rowHdr && Array.from({ length: rows }, (_, r) => f >= rowHdr(r) && (
        <div key={`rh${r}`} style={{ position: 'absolute', left: x - 104, top: ry(r), width: 88, height: ch, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', opacity: ease(f, rowHdr(r), 8) * dimOf(r) }}>
          {hdrTxt(bases[1], r, VIO)}
        </div>
      ))}
      {spine !== undefined && f >= spine && (
        <div style={{ position: 'absolute', left: x - 10, top: y - 10, width: cw + 20, height: Ht + 20, borderRadius: 28, boxSizing: 'border-box', border: `7px solid ${VIO}`, boxShadow: `0 0 ${12 + 10 * Math.sin((f - spine) / 6)}px ${VIO}`, opacity: ease(f, spine, 10) }} />
      )}
      {hi.map((h, i) => {
        if (f < h.start || (h.end !== undefined && f >= h.end)) return null;
        const o = ease(f, h.start, 8) * (h.end !== undefined ? 1 - ease(f, h.end - 7, 7) : 1);
        const th = h.thick ?? 6;
        return <div key={`h${i}`} style={{ position: 'absolute', left: cx(h.c) - 6, top: ry(h.r) - 6, width: cw + 12, height: ch + 12, borderRadius: 26, boxSizing: 'border-box', border: `${th}px solid ${h.color}`, background: h.fill ?? 'transparent', opacity: o, transform: `scale(${1 + 0.03 * Math.sin((f - h.start) / 5)})` }} />;
      })}
    </div>
  );
};

/** Bar-and-ticks brace under/over a span. */
const Brace: React.FC<{ x0: number; x1: number; y: number; start: number }> = ({ x0, x1, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  const col = GRN;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p }}>
      <div style={{ position: 'absolute', left: x0, top: y, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: col }} />
      <div style={{ position: 'absolute', left: x0, top: y - 20, width: 8, height: 28, borderRadius: 4, background: col }} />
      <div style={{ position: 'absolute', left: x1 - 8, top: y - 20, width: 8, height: 28, borderRadius: 4, background: col, opacity: p > 0.95 ? 1 : 0 }} />
      <div style={{ position: 'absolute', left: (x0 + x1) / 2 - 4, top: y + 6, width: 8, height: 26, borderRadius: 4, background: col }} />
    </div>
  );
};

/** Tag pill: odd (green) / even (grey). */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; kind: 'odd' | 'even'; text?: string; center?: boolean }> = ({ x, y, start, end, kind, text, center }) => (
  <Chip x={x} y={y} start={start} end={end} color={kind === 'odd' ? OK : MET} size={48} center={center}>{text ?? kind}</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ys = [270, 375, 480, 585, 690];
  const xs = [1000, 1080, 1110, 1080, 1000];
  return (
    <>
      <Chip x={960} y={140} center start={0} color={VIO} size={72}>Odd or even?</Chip>
      <Tile x={310} y={335} start={0} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {ys.map((y, k) => {
          const s = wd(scene, 0, 'divisors') + k * 14;
          const p = ease(f, s, 12);
          return <line key={k} x1={730} y1={450} x2={730 + (xs[k] + 55 - 730) * p} y2={450 + (y + 55 - 450) * p} stroke="#cfd4e2" strokeWidth={6} strokeLinecap="round" />;
        })}
      </svg>
      {ys.map((y, k) => {
        const s = wd(scene, 0, 'divisors') + k * 14;
        const bs = wd(scene, 0, 'every') + k * 8;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: xs[k], top: y, width: 110, height: 110, borderRadius: '50%', background: '#fff', border: `6px solid ${GRN}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: GRN, transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>?</div>
            <Chip x={xs[k] + 130} y={y + 14} start={bs} color={MET} size={52}>odd?</Chip>
          </div>
        );
      })}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const sc = 1 - 0.58 * k;
  const pulses = [wd(scene, 3, 'six'), wd(scene, 3, 'nine'), wd(scene, 3, 'fifteen'), wd(scene, 3, 'sixteen'), wd(scene, 3, 'twenty-five')];
  return (
    <>
      <QCard y={270} w={1800} sz={52} m1={wd(scene, 1, 'positive')} m2={wd(scene, 2, 'sum')} m3={wd(scene, 2, 'odd')} />
      <ChoiceRow x={60} y={500} size={56} pulses={pulses} />
      <Tile x={310 - 250 * k} y={335 - 205 * k} w={420 * sc} h={230 * sc} fs={150 * sc} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const four = wd(scene, 0, 'four');
  const fly = ease(f, four, 16);
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={320} size={48} />
      <Tile x={120} y={480} w={360} h={150} fs={110} />
      <Chip x={120} y={660} start={wd(scene, 0, 'pick')} color={GRN} soft size={48}>pick a divisor</Chip>
      {f >= four && (
        <div style={{ position: 'absolute', left: 300 + (660 - 300) * fly, top: 520 - 30 * fly, width: 130, height: 110, borderRadius: 999, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, four))})`, boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>4</div>
      )}
      <Chip x={850} y={520} start={wd(scene, 1, 'add')} color={VIO} soft size={48}>add its own divisors</Chip>
      <EqSplit x={640} y={650} size={84} parts={[[T`1 +`, wd(scene, 1, 'one')], [T`2 +`, wd(scene, 1, 'two')], [T`4 =`, wd(scene, 1, 'four')], [T`7`, wd(scene, 1, 'seven')]]} lastColor={OK} />
      <Tag x={1250} y={655} start={wd(scene, 1, 'odd')} kind="odd" text="odd ✓ counts" />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1240} sz={48} />
    <ChoiceRow x={60} y={410} size={48} />
    <Tile x={120} y={560} w={360} h={150} fs={110} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: grid ----------
const Sol1Grid: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const hdr0 = wd(scene, 1, 'zero');
  const fillAt = wd(scene, 2, 'here');
  return (
    <>
      <EqSplit x={960} y={340} center size={88} end={L2 + 8} parts={[
        [T`1296 =`, wd(scene, 0, 'thousand')], [T`6^{4} =`, wd(scene, 0, 'six')], [T`2^{4}`, wd(scene, 0, 'two')], [T`\times 3^{4}`, wd(scene, 0, 'times')]]} />
      <EqSplit x={60} y={330} size={60} parts={[[T`1296 = 2^{4} \times 3^{4}`, L2 + 6]]} />
      <Label x={1155} y={96} start={wd(scene, 1, 'two')} color={GRN}>powers of 2 →</Label>
      <Label x={300} y={236} center={false} start={wd(scene, 1, 'three')} color={VIO}>powers of 3 ↓</Label>
      <Chip x={60} y={450} start={hdr0} color={GRN} soft size={48}>powers 0 to 4</Chip>
      <Chip x={60} y={560} start={wd(scene, 2, 'five')} color={VIO} soft size={52}>5 by 5</Chip>
      <Chip x={60} y={670} start={wd(scene, 2, 'twenty-five')} color={GRN} size={52}>25 divisors</Chip>
      <Grid geo={BIG} fs={52} ghostAt={L2 + 6} cellAt={(r, c) => fillAt + (r * 5 + c) * 1.2} colHdr={(c) => hdr0 + c * 6} rowHdr={(r) => hdr0 + r * 6} />
      <span style={{ display: 'none' }}>{L3}</span>
    </>
  );
};

// ---------- solution 1: odd terms ----------
const PanelRow: React.FC<{ k: number; parts: Part[]; tag: [number, 'odd' | 'even']; dimAt?: number; end: number }> = ({ k, parts, tag, dimAt = INF, end }) => {
  const f = useCurrentFrame();
  const y = 285 + k * 84;
  const o = 1 - 0.7 * ease(f, dimAt, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o * (1 - ease(f, end - 8, 8)), pointerEvents: 'none' }}>
      <EqSplit x={830} y={y} size={56} parts={parts} />
      <Tag x={1340} y={y + 2} start={tag[0]} kind={tag[1]} />
    </div>
  );
};

const Sol1Odd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const geo = lerpGeo(BIG, SML, ease(f, 0, 24));
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const tags = [w(3, 'odd', 0), w(3, 'even', 0), w(3, 'odd', 1), w(3, 'even', 1), w(3, 'odd', 2)];
  const kinds: ('odd' | 'even')[] = ['odd', 'even', 'odd', 'even', 'odd'];
  const bands: Band[] = kinds.map((kd, r) => ['' + kd === 'odd' ? 'g' : 'n', tags[r]]);
  const fiveHi = w(4, 'pile');
  return (
    <>
      <Grid geo={geo} cellAt={() => -999} colHdr={() => -999} rowHdr={() => -999} bands={bands} spine={w(0, 'first')} hi={[{ r: 3, c: 1, start: w(5, 'fifty-four'), color: AMB, thick: 8 }]} pulse={[3, w(6, 'like')]} />
      <Label x={830} y={196} center={false} size={52} color={VIO} start={w(0, 'add')} end={L5}>add up the divisors</Label>
      <Win from={0} to={L6}>
        <PanelRow k={0} tag={[tags[0], 'odd']} dimAt={L5} end={L6} parts={[[T`1:`, w(1, 'one')], [T`1`, w(1, 'one', 1)]]} />
        <PanelRow k={1} tag={[tags[1], 'even']} dimAt={L5} end={L6} parts={[[T`3:`, w(1, 'three')], [T`1 +`, w(1, 'one', 2)], [T`3`, w(1, 'three', 1)], [T`= 4`, w(1, 'four')]]} />
        <PanelRow k={2} tag={[tags[2], 'odd']} end={L6} parts={[[T`9:`, w(2, 'nine')], [T`1 +`, w(2, 'one')], [T`3 +`, w(2, 'three')], [T`9`, w(2, 'nine', 1)], [T`= 13`, w(2, 'thirteen')]]} />
        <PanelRow k={3} tag={[tags[3], 'even']} dimAt={L5} end={L6} parts={[[T`27:`, w(2, 'twenty-seven')], [T`40`, w(2, 'forty')]]} />
        <PanelRow k={4} tag={[tags[4], 'odd']} dimAt={L5} end={L6} parts={[[T`81:`, w(3, 'eighty-one')], [T`121`, w(3, 'one', 0, 8)]]} />
        {f >= fiveHi && <div style={{ position: 'absolute', left: 816, top: 285 + 2 * 84 - 8, width: 510, height: 84, borderRadius: 24, boxSizing: 'border-box', border: `6px solid ${AMB}`, opacity: ease(f, fiveHi, 8) }} />}
        {[1, 3, 9].map((n, i) => (
          <Chip key={n} x={830 + i * 110} y={710} start={w(4, 'pile') + i * 12} color={OK} size={52}>{n}</Chip>
        ))}
        <Label x={1190} y={716} center={false} size={48} color={OK} start={w(4, 'terms')}>3 odd terms</Label>
      </Win>
      <Card x={830} y={180} w={1040} h={100} start={w(4, 'an')} end={L6} color={VIO} />
      <Label x={1350} y={206} start={w(4, 'an')} end={L6} size={48} color={VIO}>odd number of odd terms → odd sum</Label>
      {/* L6 / L7 */}
      <EqSplit x={830} y={285} size={64} parts={[[T`27 \times 2 =`, w(5, 'twenty-seven')], [T`54`, w(5, 'fifty-four', 0, 8)]]} lastColor={VIO} />
      {[2, 6, 18, 54].map((n, i) => (
        <Chip key={n} x={830 + i * 180} y={385} start={w(5, 'divisors') + i * 12} color={MET} size={54}>{n}</Chip>
      ))}
      <Label x={830} y={490} center={false} size={48} color={C.muted} start={w(5, 'two', 1)} end={L7}>each has a 2 in it: even</Label>
      <Label x={830} y={490} center={false} size={48} color={VIO} start={w(6, 'ones')}>even terms don't change odd or even</Label>
      <EqSplit x={830} y={590} size={60} parts={[[T`54:`, w(6, "fifty-four's")], [W('sum ='), w(6, 'sum')], [T`120`, w(6, 'twenty', 0, 8)]]} />
      <Tag x={1380} y={592} start={w(6, 'even', 3)} kind="even" text="even, like 40" />
      <Label x={830} y={700} center={false} size={48} color={C.ink} start={w(6, 'like')}>the whole row matches its first cell</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const CNT: Geo = { x: 170, y: 250, cw: 130, ch: 80, gap: 8 };
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const geo = lerpGeo(SML, CNT, ease(f, 0, 24));
  const end = lineEnd(scene, 3);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const bands: Band[] = [['g', -99], ['n', -99], ['g', -99], ['n', -99], ['g', -99]];
  const gx = CNT.x, gw = 5 * CNT.cw + 4 * CNT.gap;
  return (
    <>
      <Grid geo={geo} colHdr={() => -999} rowHdr={() => -999} bands={bands} dim={{ start: w(0, 'keep'), rows: [1, 3] }}
        hi={[
          { r: 0, c: 0, start: w(0, 'zero'), end: w(1, 'five'), color: OK, thick: 6 },
          { r: 2, c: 0, start: w(0, 'squared'), end: w(1, 'five'), color: OK, thick: 6 },
          { r: 4, c: 0, start: w(0, 'fourth'), end: w(1, 'five'), color: OK, thick: 6 },
        ]} />
      <Brace x0={gx} x1={gx + gw} y={700} start={w(1, 'five')} />
      <Label x={gx + gw / 2} y={742} start={w(1, 'five')} size={52} color={GRN}>5 choices</Label>
      <ChoiceRow x={960} y={250} size={48} greenAt={end} />
      <EqSplit x={1000} y={470} size={84} parts={[[T`3 \times`, w(2, 'three')], [T`5 =`, w(2, 'five')]]} />
      <Confetti x={1600} y={600} start={end} seed={4} />
      <Badge x={1600} y={600} value="15" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Terms: React.FC<{ x: number; y: number; items: { t: string; tone: 'g' | 'n'; at: number }[] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => f >= it.at && (
        <div key={i}>
          <div style={{ position: 'absolute', left: x + i * 160, top: y, width: 110, height: 72, borderRadius: 999, background: it.tone === 'g' ? OK : MET, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, it.at))})` }}>{it.t}</div>
          {i < items.length - 1 && <div style={{ position: 'absolute', left: x + i * 160 + 110, top: y + 2, width: 50, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.ink, opacity: ease(f, items[i + 1].at, 6) }}>+</div>}
        </div>
      ))}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const g108: Geo = { x: 330, y: 300, cw: 130, ch: 90, gap: 10 };
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const cH = [w(1, 'one'), w(1, 'two', 1), w(1, 'four')];
  const rH = [w(1, 'one', 1), w(1, 'three', 1), w(1, 'nine'), w(1, 'twenty-seven')];
  const hiH: Hi[] = [
    ...cH.map((s, c) => ({ r: 0, c, start: s, end: s + 26, color: AMB, thick: 5 })),
    ...rH.map((s, r) => ({ r, c: 0, start: s, end: s + 26, color: AMB, thick: 5 })),
  ];
  const ex = 960, ex2 = 1183;
  return (
    <>
      <Win from={0} to={L8}>
        <Label x={535} y={150} start={w(0, 'one')} color={C.ink} size={52}>divisors of 108</Label>
        <Grid geo={g108} cols={3} rows={4} mode="val" fs={52} ghostAt={0} cellAt={(r, c) => w(0, 'in', 0, (r * 3 + c) * 3)} colHdr={(c) => cH[c]} rowHdr={(r) => rH[r]} hi={hiH} />
      </Win>
      <Win from={0} to={L6}>
        {/* L3 */}
        <EqSplit x={830} y={250} size={56} parts={[[gc('(1 + 2 + 4)'), w(2, 'twos')], [T`\times`, w(2, 'times')], [vc('(1 + 3 + 9 + 27)'), w(2, 'threes')]]} />
        <Label x={830} y={330} center={false} color={GRN} start={w(2, 'bracket')}>twos bracket</Label>
        <Label x={1240} y={330} center={false} color={VIO} start={w(2, 'bracket', 1)}>threes bracket</Label>
        {/* L4 */}
        <Win from={L4} to={L6}>
          <EqSplit x={830} y={440} size={64} parts={[[T`7 \times`, w(3, 'seven')]]} />
          <EqSplit x={ex} y={440} size={64} parts={[[T`40`, w(3, 'forty')]]} />
          <EqSplit x={1055} y={440} size={64} parts={[[T`=`, w(3, 'two', 0, -6)]]} />
          <EqSplit x={1135} y={440} size={64} parts={[[T`280`, w(3, 'two')]]} />
          <Tag x={825} y={530} center start={w(3, 'seven')} kind="odd" />
          <Tag x={ex + 32} y={530} center start={w(3, 'forty', 1)} kind="even" />
          <Tag x={ex2} y={530} center start={w(3, 'even')} kind="even" />
        </Win>
        {/* L5 */}
        <Win from={L5} to={L6}>
          <Card x={830} y={620} w={760} h={200} start={L5} />
          <EqSplit x={870} y={640} size={56} parts={[[W('odd × odd = odd'), w(4, 'odd', 1)]]} />
          <EqSplit x={870} y={730} size={56} parts={[[W('even × anything = even'), w(4, 'one')]]} />
        </Win>
      </Win>
      {/* L6 */}
      <Win from={L6} to={L7}>
        <Chip x={830} y={230} start={L6} color={GRN} soft size={52}>twos bracket</Chip>
        <Terms x={830} y={330} items={[{ t: '1', tone: 'g', at: w(5, 'one') }, { t: '2', tone: 'n', at: w(5, 'even') }, { t: '4', tone: 'n', at: w(5, 'even', 0, 8) }, { t: '…', tone: 'n', at: w(5, 'numbers') }]} />
        <Tag x={885} y={430} center start={w(5, 'one')} kind="odd" />
        <Tag x={1125} y={430} center start={w(5, 'even')} kind="even" />
        <Chip x={830} y={540} start={w(5, 'always')} color={OK} size={56}>always odd</Chip>
      </Win>
      {/* L7 */}
      <Win from={L7} to={L8}>
        <Chip x={830} y={230} start={L7} color={VIO} soft size={52}>threes bracket</Chip>
        <Terms x={830} y={330} items={[{ t: '1', tone: 'g', at: w(6, 'all') }, { t: '3', tone: 'g', at: w(6, 'all', 0, 6) }, { t: '9', tone: 'g', at: w(6, 'all', 0, 12) }, { t: '…', tone: 'g', at: w(6, 'numbers') }]} />
        <Tag x={1130} y={430} center start={w(6, 'odd')} kind="odd" text="all odd" />
        <Label x={830} y={540} center={false} color={VIO} start={w(6, 'only')}>odd only with an odd number of terms</Label>
      </Win>
      {/* L8 / L9: the 1296 grid with its three odd rows */}
      <Win from={L8} to={INF}>
        <Grid geo={SML} fs={48} cellAt={() => -999} colHdr={() => -999} rowHdr={() => -999}
          bands={[['g', w(7, 'zero')], ['n', w(7, 'zero', 0, 10)], ['g', w(7, 'two')], ['n', w(7, 'two', 0, 10)], ['g', w(7, 'four')]]} />
        <Chip x={830} y={240} start={w(7, 'three', 0, 0)} color={VIO} soft size={52}>power of 3:</Chip>
        {[0, 2, 4].map((n, i) => (
          <Chip key={n} x={1160 + i * 120} y={240} start={[w(7, 'zero'), w(7, 'two'), w(7, 'four')][i]} color={OK} size={56}>{n}</Chip>
        ))}
        <EqSplit x={830} y={400} size={84} parts={[[T`5 \times`, w(7, 'five')], [T`3 =`, w(7, 'three', 1)], [T`15`, w(7, 'fifteen')]]} lastColor={OK} />
        <Card x={830} y={560} w={1040} h={110} start={w(8, 'several')} />
        <Label x={1350} y={590} size={52} color={VIO} start={w(8, 'several')}>several primes → one bracket each</Label>
        <EqSplit x={830} y={700} size={72} parts={[[gc('(\\ldots)'), w(8, 'each')], [T`\times`, w(8, 'each', 0, 6)], [vc('(\\ldots)'), w(8, 'gets')], [T`\times`, w(8, 'gets', 0, 6)], [T`\textcolor{#f59f0a}{(\ldots)}`, w(8, 'bracket')]]} />
      </Win>
      <span style={{ display: 'none' }}>{f + L9}</span>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const hdrY = 260;
  const squares: Hi[] = [];
  [0, 2, 4].forEach((r, a) => [0, 2, 4].forEach((c, b) => squares.push({ r, c, start: w(1, 'square') + (a * 3 + b) * 3, end: L(5), color: AMB })));
  const sixes: Hi[] = [];
  [0, 2, 4].forEach((r, a) => [1, 3].forEach((c, b) => sixes.push({ r, c, start: w(3, 'odd') + (a * 2 + b) * 4, end: L(5), color: VIO })));
  const sq2: Hi[] = [];
  [0, 2, 4].forEach((r, a) => [0, 2, 4].forEach((c, b) => sq2.push({ r, c, start: w(6, 'squares') + (a * 3 + b) * 2, end: L(7), color: AMB })));
  const hi: Hi[] = [
    ...squares, ...sixes, ...sq2,
    { r: 0, c: 1, start: w(2, 'two'), end: L(3), color: OK, thick: 9 },
    { r: 1, c: 0, start: w(5, "three's"), end: L(6), color: MET, thick: 9 },
    { r: 4, c: 0, start: w(7, 'eighty-one'), color: OK, thick: 9 },
    { r: 1, c: 0, start: w(7, 'three'), color: MET, thick: 9 },
  ];
  const geo: Geo = { ...SML, y: 340 };
  return (
    <>
      <ChoiceRow x={60} y={125} size={52} greenAt={w(4, 'fifteen')} reds={{ 1: w(0, 'nine'), 0: w(3, 'six'), 4: w(5, 'twenty-five'), 3: w(6, 'sixteen') }} />
      <Grid geo={geo} cellAt={() => -999} colHdr={() => -999} rowHdr={() => -999}
        bands={[['g', w(4, 'both'), L(5)], null, ['g', w(4, 'both'), L(5)], null, ['g', w(4, 'both'), L(5)]]}
        box={[w(5, 'every'), L(6)]} hi={hi} />
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <Label x={830} y={300} center={false} size={48} color={RED} start={w(0, 'even')}>power of 2 even AND power of 3 even</Label>
      </Win>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        <Label x={830} y={300} center={false} size={48} color={AMB} start={w(1, 'square')}>both powers even: squares</Label>
        <EqSplit x={830} y={400} size={72} parts={[[T`3 \times`, w(1, 'three')], [T`3`, w(1, 'three', 1)], [T`= 9`, w(1, 'nine')]]} />
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <Label x={830} y={300} center={false} size={48} color={OK} start={w(2, 'isn\'t')}>2 is not a square</Label>
        <EqSplit x={830} y={400} size={72} parts={[[T`1 + 2 =`, w(2, 'add')], [T`3`, w(2, 'three')]]} />
        <Tag x={1180} y={406} start={w(2, 'odd')} kind="odd" />
      </Win>
      {/* L4 */}
      <Win from={L(3)} to={L(4)}>
        <Label x={830} y={300} center={false} size={48} color={VIO} start={w(3, 'odd')}>power of 2 odd, power of 3 even</Label>
        <EqSplit x={830} y={400} size={72} parts={[[T`2 \times`, w(3, 'two', 1)], [T`3`, w(3, 'three')], [T`= 6`, w(3, 'three', 0, 12)]]} />
      </Win>
      {/* L5 */}
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={830} y={300} size={84} parts={[[T`6 +`, w(4, 'six')], [T`9`, w(4, 'nine')], [T`= 15`, w(4, 'fifteen')]]} lastColor={OK} />
        <Label x={830} y={430} center={false} size={52} color={OK} start={w(4, 'both')}>both groups count</Label>
      </Win>
      {/* L6 */}
      <Win from={L(5)} to={L(6)}>
        <Label x={830} y={300} center={false} size={48} color={RED} start={w(5, 'every')}>25 counts every divisor</Label>
        <EqSplit x={830} y={400} size={72} parts={[[T`3:`, w(5, "three's")], [T`1 + 3 =`, w(5, 'add')], [T`4`, w(5, 'four')]]} />
        <Tag x={1330} y={406} start={w(5, 'even')} kind="even" />
      </Win>
      {/* L7 */}
      <Win from={L(6)} to={L(7)}>
        <Label x={830} y={300} center={false} size={48} color={AMB} start={w(6, 'squares')}>the 9 squares</Label>
        <EqSplit x={830} y={400} size={72} parts={[[T`25 - 9 =`, w(6, 'twenty-five')], [T`16`, w(6, 'twenty-five', 0, 12)]]} />
      </Win>
      {/* L8 */}
      <Win from={L(7)} to={INF}>
        <Chip x={830} y={hdrY + 40} start={w(7, 'eighty-one')} color={OK} size={52}>81: square, odd sum</Chip>
        <Chip x={830} y={hdrY + 160} start={w(7, 'three')} color={MET} size={52}>3: not a square, even sum</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; w: number; sz: number }> = ({ y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many positive divisors <V>d</V> of 2000 is the sum of the positive divisors of <V>d</V> odd?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={280} w={1800} sz={56} />
    <Tile x={760} y={560} w={400} h={200} fs={130} value="2000" start={wd(scene, 0, 'thousand')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard y={250} w={1240} sz={48} />
    <Tile x={120} y={600} w={400} h={170} fs={110} value="2000" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const g: Geo = { x: 150, y: 300, cw: 118, ch: 68, gap: 6 };
  const rowS = w(1, 'three');
  return (
    <>
      <EqSplit x={830} y={150} size={80} parts={[[T`2000 =`, w(0, 'thousand')], [T`2^{4}`, w(0, 'to')], [T`\times`, w(0, 'times')], [T`5^{3}`, w(0, 'cubed', 0, -6)]]} />
      <Win from={at(scene, 1)} to={INF}>
        <Grid geo={g} cols={5} rows={4} bases={[2, 5]} blank fs={48} ghostAt={0} cellAt={() => at(scene, 1)} colHdr={(c) => at(scene, 1) + c * 6} rowHdr={(r) => rowS + r * 6}
          bands={[['g', w(1, 'zero')], ['n', w(1, 'zero', 0, 10)], ['g', w(1, 'two')], ['n', w(1, 'two', 0, 10)]]} />
        <Chip x={830} y={300} start={w(1, 'even')} color={VIO} soft size={52}>power of 5: even</Chip>
        <Chip x={1330} y={300} start={w(1, 'zero')} color={OK} size={56}>0</Chip>
        <Chip x={1440} y={300} start={w(1, 'two')} color={OK} size={56}>2</Chip>
        <Chip x={g.x + 300} y={620} center start={w(2, 'five')} color={GRN} soft size={52}>5 choices</Chip>
        <EqSplit x={830} y={440} size={84} parts={[[T`5 \times`, w(2, 'five', 1)], [T`2 =`, w(2, 'two', 1)]]} />
      </Win>
      <Confetti x={1560} y={560} start={end} seed={9} />
      <Badge x={1560} y={560} value="10" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const mini: Geo = { x: 1280, y: 340, cw: 66, ch: 40, gap: 6 };
  return (
    <>
      <Card x={140} y={170} w={1640} h={110} start={w(0, 'sum')} end={L3} color={VIO} />
      <Label x={960} y={195} start={w(0, 'sum')} end={L3} size={56} color={VIO} weight={900}>odd sum = an odd number of odd terms</Label>
      <Label x={110} y={350} center={false} size={52} color={GRN} start={w(1, 'threes')} end={L3 + 400}>every odd prime: even power</Label>
      <Label x={110} y={440} center={false} size={52} color={VIO} start={w(1, 'twos')} end={L3 + 400}>power of 2: free</Label>
      <Grid geo={mini} blank ghostAt={w(1, 'divisor')} cellAt={() => w(1, 'divisor')} bands={[['g', w(1, 'even')], ['n', w(1, 'even', 0, 8)], ['g', w(1, 'even', 0, 16)], ['n', w(1, 'even', 0, 24)], ['g', w(1, 'even', 0, 32)]]} end={L3} />
      <Label x={110} y={600} center={false} size={52} color={C.ink} start={w(2, 'shade')} end={L3}>Shade the divisors with odd sums!</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next grid!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-grid': Sol1Grid,
  'sol1-odd': Sol1Odd,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 1296 tile with "?" divisor chips. No grid, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Guess the', <span key="u" style={{ color: RED }}>Count!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={560}>
        {[0, 1, 2, 3, 4].map((k) => <line key={k} x1={250} y1={280} x2={350} y2={50 + k * 115} stroke="#cfd4e2" strokeWidth={6} strokeLinecap="round" />)}
      </svg>
      <div style={{ position: 'absolute', left: 0, top: 195, width: 260, height: 170, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.14)' }}>1296</div>
      {[0, 1, 2, 3, 4].map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: 330, top: k * 115, width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: GRN }}>?</div>
          <div style={{ position: 'absolute', left: 450, top: k * 115 + 12, background: AMB, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 56, fontWeight: 900 }}>odd?</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
