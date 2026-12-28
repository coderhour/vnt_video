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

export const SLUG = '2026-12-28-divisor-sums-of-4320';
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
const N_TEX = T`2^{5}\cdot 3^{3}\cdot 5`;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (exact token from words.json). Throws if absent. */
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
/** An operator at the edge of a part needs an empty neighbour, or KaTeX drops the space on that side. */
const spaced = (t: string) => t.replace(/^(\\times|\+|=)/, '{}$1').replace(/(\\times|\+|=)$/, '$1{}').replace(/:$/, '{:}\\;');
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={spaced(t)} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', lineHeight: 1.15, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** The number tile (KaTeX inside). */
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; fs?: number; tex?: string; start?: number; end?: number }> = ({ x, y, w = 560, h = 190, fs = 84, tex = N_TEX, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `6px solid ${VIO}`, boxShadow: '0 8px 28px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.ink, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={fs} />
    </div>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['6', '8', '12', '16', '24'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m0?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, m0 = INF, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many {mk(m1, <>positive divisors <V>d</V></>)} of {mk(m0, <Tex tex={N_TEX} size={sz} />)} is the {mk(m2, <>sum of the positive divisors of <V>d</V></>)} {mk(m3, 'odd')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: Record<number, number>; start?: number; vertical?: boolean }> = ({ x, y, size, pulses = [], greenAt = INF, reds = {}, start = 0, vertical = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'flex-start', gap: vertical ? 14 : 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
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
type Band = ['g' | 'n' | 'o', number, number?, number?] | null; // [kind, start, end, row (default: its index)]
type Spine = { start: number; end?: number; cols?: number };
type Geo = { x: number; y: number; cw: number; ch: number; gap: number };
const FULL: Geo = { x: 560, y: 200, cw: 130, ch: 66, gap: 8 };
const LEFT: Geo = { x: 200, y: 200, cw: 130, ch: 66, gap: 8 };
const lerpGeo = (a: Geo, b: Geo, t: number): Geo => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, cw: a.cw, ch: a.ch, gap: a.gap });
const ROWV = [1, 3, 9, 27, 5, 15, 45, 135];
const COLV = [1, 2, 4, 8, 16, 32];
const ROWL = [T`3^{0}`, T`3^{1}`, T`3^{2}`, T`3^{3}`, T`3^{0}\!\cdot\!5`, T`3^{1}\!\cdot\!5`, T`3^{2}\!\cdot\!5`, T`3^{3}\!\cdot\!5`];
const pitchY = (g: Geo) => g.ch + g.gap;

const Grid: React.FC<{
  geo: Geo; rowVals?: number[]; colVals?: number[]; rowLab?: string[]; fs?: number;
  cellAt?: (r: number, c: number) => number; ghostAt?: number;
  colHdr?: (c: number) => number; rowHdr?: (r: number) => number;
  bands?: Band[]; dim?: { start: number; rows: number[] }; spine?: Spine[]; hi?: Hi[]; pulse?: [number, number];
  start?: number; end?: number;
}> = ({ geo, rowVals = ROWV, colVals = COLV, rowLab, fs = 48, cellAt = () => -999, ghostAt, colHdr, rowHdr, bands = [], dim, spine = [], hi = [], pulse, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const { x, y, cw, ch, gap } = geo;
  const rows = rowVals.length, cols = colVals.length;
  const cx = (c: number) => x + c * (cw + gap);
  const ry = (r: number) => y + r * (ch + gap);
  const Wd = cols * cw + (cols - 1) * gap;
  const Ht = rows * ch + (rows - 1) * gap;
  const dimOf = (r: number) => (dim && dim.rows.includes(r) ? 1 - 0.7 * ease(f, dim.start, 14) : 1);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {bands.map((b, r) => {
        if (!b || f < b[1] || (b[2] !== undefined && f >= b[2])) return null;
        const g = b[0] === 'g', o = b[0] === 'o';
        const row = b[3] ?? r;
        return <div key={`b${r}`} style={{ position: 'absolute', left: x - 10, top: ry(row) - (o ? 6 : 3), width: Wd + 20, height: ch + (o ? 12 : 6), borderRadius: (ch + 6) / 2.4, boxSizing: 'border-box', background: o ? 'transparent' : g ? 'rgba(33,196,93,0.20)' : 'rgba(141,154,179,0.24)', border: o ? `6px solid ${VIO}` : `3px solid ${g ? OK : '#aab3c5'}`, opacity: ease(f, b[1], 10) * (b[2] !== undefined ? 1 - ease(f, b[2] - 7, 7) : 1) * dimOf(row) }} />;
      })}
      {pulse && f >= pulse[1] && (
        <div style={{ position: 'absolute', left: x - 14, top: ry(pulse[0]) - 7, width: Wd + 28, height: ch + 14, borderRadius: (ch + 14) / 2.4, boxSizing: 'border-box', border: `7px solid ${OK}`, opacity: ease(f, pulse[1], 8) * (0.55 + 0.45 * Math.sin((f - pulse[1]) / 5)) }} />
      )}
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
        const s = cellAt(r, c);
        const shown = f >= s;
        const ghost = ghostAt !== undefined && f >= ghostAt && !shown;
        if (!shown && !ghost) return null;
        const p = shown ? Math.min(1, pop(f, s)) : 1;
        const v = rowVals[r] * colVals[c];
        return (
          <div key={`c${r}-${c}`} style={{ position: 'absolute', left: cx(c), top: ry(r), width: cw, height: ch, boxSizing: 'border-box', borderRadius: 18, background: shown ? (v % 2 ? '#e8f8ef' : '#f1f3f8') : 'transparent', border: shown ? '3px solid #cfd4e2' : '3px dashed #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink, opacity: (shown ? ease(f, s, 6) : 0.6) * dimOf(r), transform: `scale(${p})`, boxShadow: shown ? '0 3px 10px rgba(30,40,80,0.08)' : 'none' }}>
            {shown ? v : ''}
          </div>
        );
      }))}
      {colHdr && Array.from({ length: cols }, (_, c) => f >= colHdr(c) && (
        <div key={`ch${c}`} style={{ position: 'absolute', left: cx(c), top: y - 72, width: cw, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, colHdr(c), 8), transform: `translateY(${(1 - ease(f, colHdr(c), 10)) * 12}px)`, fontSize: 52, fontWeight: 900, color: GRN }}>
          {colVals[c]}
        </div>
      ))}
      {rowHdr && Array.from({ length: rows }, (_, r) => f >= rowHdr(r) && (
        <div key={`rh${r}`} style={{ position: 'absolute', left: x - 176, top: ry(r), width: 150, height: ch, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', opacity: ease(f, rowHdr(r), 8) * dimOf(r), color: VIO, fontWeight: 900, fontSize: 52 }}>
          {rowLab ? <Tex tex={rowLab[r]} size={56} color={VIO} /> : rowVals[r]}
        </div>
      ))}
      {spine.map((sp, i) => f >= sp.start && (sp.end === undefined || f < sp.end) && (
        <div key={`sp${i}`} style={{ position: 'absolute', left: x - 10, top: y - 10, width: (sp.cols ?? 1) * (cw + gap) - gap + 20, height: Ht + 20, borderRadius: 28, boxSizing: 'border-box', border: `7px solid ${VIO}`, boxShadow: `0 0 ${12 + 10 * Math.sin((f - sp.start) / 6)}px ${VIO}`, opacity: ease(f, sp.start, 10) * (sp.end !== undefined ? 1 - ease(f, sp.end - 7, 7) : 1) }} />
      ))}
      {hi.map((h, i) => {
        if (f < h.start || (h.end !== undefined && f >= h.end)) return null;
        const o = ease(f, h.start, 8) * (h.end !== undefined ? 1 - ease(f, h.end - 7, 7) : 1);
        const th = h.thick ?? 6;
        return <div key={`h${i}`} style={{ position: 'absolute', left: cx(h.c) - 6, top: ry(h.r) - 6, width: cw + 12, height: ch + 12, borderRadius: 22, boxSizing: 'border-box', border: `${th}px solid ${h.color}`, background: h.fill ?? 'transparent', opacity: o, transform: `scale(${1 + 0.03 * Math.sin((f - h.start) / 5)})` }} />;
      })}
    </div>
  );
};

/** Bar-and-ticks brace under a span. */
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
    </div>
  );
};

/** Tag pill: odd (green) / even (grey). */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; kind: 'odd' | 'even'; text?: string; center?: boolean }> = ({ x, y, start, end, kind, text, center }) => (
  <Chip x={x} y={y} start={start} end={end} color={kind === 'odd' ? OK : MET} size={48} center={center}>{text ?? kind}</Chip>
);

/** A red line struck through something. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 10), height: 8, borderRadius: 4, background: RED }} />;
};

/** "power of p:" followed by exponent chips; the allowed ones turn green, the others are struck out. */
const Picks: React.FC<{ x: number; y: number; label: string; color: string; exps: number[]; okAt: Record<number, number>; strikeAt: number; start: number; end?: number }> = ({ x, y, label, color, exps, okAt, strikeAt, start, end = INF }) => (
  <>
    <Chip x={x} y={y} start={start} end={end} color={color} soft size={52}>{label}</Chip>
    {exps.map((n, i) => (
      <div key={n}>
        <Chip x={x + 400 + i * 120} y={y} start={start} end={end} color={MET} size={56}>{n}</Chip>
        {okAt[n] !== undefined && <Chip x={x + 400 + i * 120} y={y} start={okAt[n]} end={end} color={OK} size={56}>{n}</Chip>}
        {okAt[n] === undefined && <Strike x={x + 400 + i * 120 - 4} y={y + 34} w={88} start={strikeAt} />}
      </div>
    ))}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ys = [270, 375, 480, 585, 690];
  const xs = [1000, 1080, 1110, 1080, 1000];
  return (
    <>
      <Chip x={960} y={140} center start={0} color={VIO} size={72}>Odd or even?</Chip>
      <Tile x={150} y={355} start={0} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {ys.map((y, k) => {
          const s = wd(scene, 0, 'divisors') + k * 14;
          const p = ease(f, s, 12);
          return <line key={k} x1={710} y1={450} x2={710 + (xs[k] + 55 - 710) * p} y2={450 + (y + 55 - 450) * p} stroke="#cfd4e2" strokeWidth={6} strokeLinecap="round" />;
        })}
      </svg>
      {ys.map((y, k) => {
        const s = wd(scene, 0, 'divisors') + k * 14;
        const bs = wd(scene, 0, 'every') + k * 8;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: xs[k], top: y, width: 110, height: 110, borderRadius: '50%', background: '#fff', border: `6px solid ${GRN}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: GRN, transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>?</div>
            <Chip x={xs[k] + 130} y={y + 14} start={bs} color={MET} size={52}>odd or even?</Chip>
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
  const pulses = [wd(scene, 3, 'six'), wd(scene, 3, 'eight'), wd(scene, 3, 'twelve'), wd(scene, 3, 'sixteen'), wd(scene, 3, 'twenty-four')];
  return (
    <>
      <QCard y={270} w={1800} sz={52} m0={wd(scene, 1, 'number')} m1={wd(scene, 2, 'positive')} m2={wd(scene, 2, 'sum')} m3={wd(scene, 2, 'odd')} />
      <ChoiceRow x={60} y={500} size={56} pulses={pulses} />
      <Tile x={150 - 90 * k} y={355 - 215 * k} w={560 - 160 * k} h={190 - 80 * k} fs={84 - 28 * k} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const four = wd(scene, 1, 'four');
  const fly = ease(f, four, 16);
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={330} size={48} />
      <Tile x={60} y={450} w={560} h={120} fs={64} />
      <EqSplit x={650} y={467} size={64} parts={[[T`= 4320`, wd(scene, 0, 'four')]]} />
      <Chip x={60} y={610} start={wd(scene, 1, 'pick')} color={GRN} soft size={48}>pick a divisor</Chip>
      {f >= four && (
        <div style={{ position: 'absolute', left: 300 + (460 - 300) * fly, top: 450 + 137 * fly, width: 130, height: 110, borderRadius: 999, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, four))})`, boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>4</div>
      )}
      <Chip x={680} y={610} start={wd(scene, 2, 'add')} color={VIO} soft size={48}>add its own divisors</Chip>
      <EqSplit x={680} y={710} size={72} parts={[[T`1 +`, wd(scene, 2, 'one')], [T`2 +`, wd(scene, 2, 'two')], [T`4 =`, wd(scene, 2, 'four')], [T`7`, wd(scene, 2, 'seven')]]} lastColor={OK} />
      <Tag x={1230} y={722} start={wd(scene, 2, 'odd')} kind="odd" text="odd: counts" />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1240} sz={48} />
    <ChoiceRow x={60} y={430} size={48} />
    <Tile x={60} y={580} w={560} h={150} fs={64} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: grid ----------
const Sol1Grid: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const hdr0 = wd(scene, 1, 'zero');
  const col0 = (r: number) => wd(scene, 2, 'odd') + r * 14;
  const fillAt = wd(scene, 3, 'six');
  const primes: { t: string; col: string; at: number }[] = [
    ...[0, 1, 2, 3, 4].map((i) => ({ t: '2', col: GRN, at: wd(scene, 0, 'twos') + i * 8 })),
    ...[0, 1, 2].map((i) => ({ t: '3', col: VIO, at: wd(scene, 0, 'threes') + i * 8 })),
    { t: '5', col: AMB, at: wd(scene, 0, 'five') },
  ];
  const px = (i: number) => 345 + (i < 5 ? i * 130 : i < 8 ? 630 + 60 + (i - 5) * 130 : 630 + 60 + 370 + 60);
  return (
    <>
      <Win from={0} to={L1 + 6}>
        <Tile x={680} y={170} />
        {primes.map((p, i) => (
          <Chip key={i} x={px(i)} y={420} start={p.at} color={p.col} size={72} end={L1 + 6}>{p.t}</Chip>
        ))}
      </Win>
      <EqSplit x={40} y={700} size={56} parts={[[N_TEX, L1 + 6]]} />
      <Label x={970} y={44} start={wd(scene, 1, 'two')} color={GRN}>powers of 2</Label>
      {COLV.map((v, c) => (
        <EqSplit key={v} x={FULL.x + c * (FULL.cw + FULL.gap) + FULL.cw / 2} y={215} center size={64} end={L2} parts={[[gc(`2^{${c}}`), hdr0 + c * 4]]} />
      ))}
      <Chip x={40} y={250} start={wd(scene, 1, 'six', 0)} end={L2} color={GRN} soft size={52}>6 choices</Chip>
      <Chip x={40} y={250} start={wd(scene, 2, 'three')} color={VIO} soft size={52}>no 5</Chip>
      <Chip x={40} y={545} start={wd(scene, 2, 'five')} color={AMB} soft size={52}>with a 5</Chip>
      <EqSplit x={40} y={340} size={60} parts={[[T`4 \times`, wd(scene, 3, 'four')], [T`2 =`, wd(scene, 3, 'two')], [T`8`, wd(scene, 3, 'eight')]]} />
      <EqSplit x={40} y={430} size={60} parts={[[T`6 \times`, wd(scene, 3, 'six')], [T`8 =`, wd(scene, 3, 'eight', 1)], [T`48`, wd(scene, 3, 'forty-eight')]]} lastColor={OK} />
      <Grid geo={FULL} ghostAt={wd(scene, 3, 'four')} rowLab={ROWL}
        cellAt={(r, c) => (c === 0 ? col0(r) : fillAt + (r * 5 + c - 1) * 1.2)}
        colHdr={(c) => hdr0 + c * 4} rowHdr={(r) => col0(r)} />
      <span style={{ display: 'none' }}>{L3}</span>
    </>
  );
};

// ---------- solution 1: odd terms ----------
const Sol1Odd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L8 = at(scene, 8), L9 = at(scene, 9);
  const geo = lerpGeo(FULL, LEFT, ease(f, 0, 24));
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const rowY = (k: number) => 200 + k * pitchY(LEFT);
  const rows: { parts: Part[]; tag: [number, 'odd' | 'even'] }[] = [
    { parts: [[T`1:`, w(1, 'one')], [T`1`, w(1, 'one', 1)]], tag: [w(1, 'just'), 'odd'] },
    { parts: [[T`3:`, w(1, 'three')], [T`1 +`, w(1, 'one', 2)], [T`3 =`, w(1, 'three', 1)], [T`4`, w(1, 'four')]], tag: [w(1, 'four', 0, 8), 'even'] },
    { parts: [[T`9:`, w(2, 'nine')], [T`1 +`, w(2, 'one')], [T`3 +`, w(2, 'three')], [T`9 =`, w(2, 'nine', 1)], [T`13`, w(2, 'thirteen')]], tag: [w(2, 'thirteen', 0, 8), 'odd'] },
    { parts: [[T`27:`, w(2, 'twenty-seven')], [T`40`, w(2, 'forty')]], tag: [w(2, 'forty', 0, 8), 'even'] },
    { parts: [[T`5:`, w(3, 'five', 1)], [T`1 +`, w(3, 'one')], [T`5 =`, w(3, 'five', 2)], [T`6`, w(3, 'six')]], tag: [w(4, 'even'), 'even'] },
    { parts: [[T`15:`, w(3, 'fifteen')], [T`24`, w(3, 'twenty-four')]], tag: [w(4, 'even', 0, 4), 'even'] },
    { parts: [[T`45:`, w(4, 'forty-five')], [T`78`, w(4, 'seventy-eight')]], tag: [w(4, 'even', 0, 8), 'even'] },
    { parts: [[T`135:`, w(4, 'thirty-five')], [T`240`, w(4, 'forty')]], tag: [w(4, 'even', 0, 12), 'even'] },
  ];
  const Table = (
    <>
      {rows.map((rw, k) => (
        <div key={k}>
          <EqSplit x={1090} y={rowY(k) + 2} size={56} parts={rw.parts} />
          <Tag x={1650} y={rowY(k)} start={rw.tag[0]} kind={rw.tag[1]} />
        </div>
      ))}
    </>
  );
  const green = [0, 2];
  const bands: Band[] = Array.from({ length: 8 }, (_, r) => (green.includes(r) ? ['g', r === 0 ? w(7, 'one') : w(7, 'nine')] : ['n', w(7, 'only')]));
  const tableBack = w(7, 'only');
  const ruleAt = w(5, 'pile'), pairsAt = w(6, 'terms'); // the table and the rule stay readable into the next line
  return (
    <>
      <Grid geo={geo} rowLab={ROWL} colHdr={() => -999} rowHdr={() => -999} bands={bands}
        spine={[{ start: w(0, 'first'), end: w(1, 'one') }]}
        hi={[{ r: 2, c: 0, start: w(8, 'nine'), color: AMB, thick: 8 }, { r: 2, c: 1, start: w(8, 'eighteen'), color: AMB, thick: 8 }]}
        pulse={[2, w(9, 'still')]} />
      <Label x={1090} y={130} center={false} size={52} color={VIO} start={w(0, 'add')} end={ruleAt}>add up the divisors</Label>
      <Win from={0} to={ruleAt}>{Table}</Win>
      {/* L5: the rule */}
      {[1, 3, 9].map((n, i) => (
        <Chip key={n} x={1090 + i * 110} y={210} start={w(5, 'pile') + i * 12} end={pairsAt} color={OK} size={52}>{n}</Chip>
      ))}
      <Label x={1440} y={216} center={false} size={48} color={OK} start={w(5, 'terms')} end={pairsAt}>3 odd terms</Label>
      <Card x={1090} y={340} w={770} h={200} start={w(5, 'an')} end={pairsAt} color={VIO} />
      <Label x={1130} y={377} w={690} center={false} size={52} color={VIO} start={w(5, 'an')} end={pairsAt}>an odd number of odd terms = an odd sum</Label>
      <Label x={1090} y={580} w={770} center={false} size={48} start={w(5, 'terms')} end={pairsAt}>3 has 2 terms and 27 has 4 terms, so even sums</Label>
      {/* L6 / L7: the five pairs the terms up */}
      <Label x={1090} y={200} center={false} size={48} color={C.ink} start={pairsAt} end={tableBack}>the divisors of 45, in pairs</Label>
      {['1 & 5', '3 & 15', '9 & 45'].map((t, i) => (
        <Chip key={t} x={1090 + i * 265} y={290} start={[w(6, 'five', 1), w(6, 'fifteen'), w(6, 'forty-five')][i]} end={tableBack} color={VIO} soft size={52}>{t}</Chip>
      ))}
      <Label x={1090} y={400} center={false} size={48} color={VIO} start={w(7, 'pairs')} end={tableBack}>pairs make an even count</Label>
      <Tag x={1090} y={490} start={w(7, 'even', 1)} end={tableBack} kind="even" text="even sum" />
      {/* L7: the table is back */}
      <Win from={tableBack} to={L8}>{Table}</Win>
      {/* L8 / L9: along a row */}
      <Win from={L8} to={INF}>
        <EqSplit x={1090} y={220} size={72} parts={[[T`9`, w(8, 'nine')], [T`{}\xrightarrow{\times 2}{}`, w(8, 'two')], [T`18`, w(8, 'eighteen')]]} />
        {[2, 6, 18].map((n, i) => (
          <Chip key={n} x={1090 + i * 170} y={340} start={w(8, 'divisors') + i * 12} color={MET} size={54}>{n}</Chip>
        ))}
        <Label x={1090} y={440} center={false} size={48} color={C.muted} start={w(8, 'two', 1)} end={L9}>each has a 2 in it: even</Label>
      </Win>
      <Label x={1090} y={440} center={false} size={48} color={VIO} start={w(9, 'flip')} >even terms don't flip odd or even</Label>
      <EqSplit x={1090} y={540} size={56} parts={[[T`1 + 2 + 3 + 6 + 9 + 18`, w(9, 'sum')]]} />
      <EqSplit x={1090} y={630} size={64} parts={[[T`=`, w(9, 'sum')], [T`39`, w(9, 'thirty-nine')]]} lastColor={OK} />
      <Tag x={1290} y={638} start={w(9, 'still')} kind="odd" text="odd, like 13" />
          </>
  );
};

// ---------- solution 1: count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const geo = lerpGeo(LEFT, FULL, ease(f, 0, 24));
  const end = lineEnd(scene, 3);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const bands: Band[] = Array.from({ length: 8 }, (_, r) => [r === 0 || r === 2 ? 'g' : 'n', -99]);
  return (
    <>
      <Grid geo={geo} rowLab={ROWL} colHdr={() => -999} rowHdr={() => -999} bands={bands} dim={{ start: w(0, 'keep'), rows: [1, 3, 4, 5, 6, 7] }} />
      <Brace x0={FULL.x} x1={FULL.x + 820} y={805} start={w(1, 'six')} />
      <Chip x={40} y={250} start={w(1, 'six')} color={GRN} soft size={52}>6 choices</Chip>
      <EqSplit x={40} y={340} size={64} end={at(scene, 3)} parts={[[T`2 \times`, w(2, 'two')], [T`6 =`, w(2, 'six')], [T`?`, w(2, 'make')]]} />
      <EqSplit x={40} y={340} size={64} parts={[[T`2 \times 6 =`, at(scene, 3)], [T`12`, w(3, 'twelve')]]} lastColor={OK} />
      <ChoiceRow x={1440} y={200} size={48} greenAt={end} vertical />
      <Confetti x={1750} y={725} start={end} seed={4} />
      <Badge x={1750} y={725} value="12" start={end} />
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

const G108: Geo = { x: 330, y: 370, cw: 130, ch: 90, gap: 10 };
const Sol2: SceneComponent = ({ scene }) => {
  const A = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const cH = [w(1, 'one'), w(1, 'two', 1), w(1, 'four')];
  const rH = [w(1, 'one', 1), w(1, 'three', 1), w(1, 'nine'), w(1, 'twenty-seven')];
  const hiH: Hi[] = [
    ...cH.map((s, c) => ({ r: 0, c, start: s, end: s + 26, color: AMB, thick: 5 })),
    ...rH.map((s, r) => ({ r, c: 0, start: s, end: s + 26, color: AMB, thick: 5 })),
  ];
  return (
    <>
      <Win from={0} to={A(9)}>
        <EqSplit x={535} y={125} center size={60} parts={[[T`108 =`, w(0, 'one')], [T`2^{2}\times 3^{3}`, w(0, 'eight', 0, 6)]]} />
        <Chip x={535} y={215} center start={w(0, 'in')} color={VIO} soft size={48}>one of our divisors</Chip>
        <Grid geo={G108} rowVals={[1, 3, 9, 27]} colVals={[1, 2, 4]} ghostAt={0} cellAt={(r, c) => w(0, 'in', 0, (r * 3 + c) * 3)} colHdr={(c) => cH[c]} rowHdr={(r) => rH[r]} hi={hiH} />
      </Win>
      <Win from={0} to={A(5)}>
        {/* L2 */}
        <EqSplit x={830} y={250} size={56} parts={[[gc('(1 + 2 + 4)'), w(2, 'twos')], [T`\times`, w(2, 'times')], [vc('(1 + 3 + 9 + 27)'), w(2, 'threes')]]} />
        <Label x={830} y={330} center={false} color={GRN} start={w(2, 'bracket')}>twos bracket</Label>
        <Label x={1240} y={330} center={false} color={VIO} start={w(2, 'bracket', 1)}>threes bracket</Label>
        {/* L3 */}
        <Win from={A(3)} to={A(5)}>
          <EqSplit x={910} y={440} center size={64} parts={[[T`7`, w(3, 'seven')]]} />
          <EqSplit x={1000} y={440} center size={64} parts={[[T`\times`, w(3, 'times')]]} />
          <EqSplit x={1095} y={440} center size={64} parts={[[T`40`, w(3, 'forty')]]} />
          <EqSplit x={1200} y={440} center size={64} parts={[[T`=`, w(3, 'two', 0, -6)]]} />
          <EqSplit x={1310} y={440} center size={64} parts={[[T`280`, w(3, 'two')]]} />
          <Tag x={910} y={530} center start={w(3, 'seven')} kind="odd" />
          <Tag x={1095} y={530} center start={w(3, 'forty', 1)} kind="even" />
          <Tag x={1310} y={530} center start={w(3, 'even')} kind="even" />
        </Win>
        {/* L4 */}
        <Win from={A(4)} to={A(5)}>
          <Card x={830} y={620} w={760} h={200} start={A(4)} />
          <EqSplit x={870} y={640} size={56} parts={[[W('odd × odd = odd'), w(4, 'odd', 1)]]} />
          <EqSplit x={870} y={730} size={56} parts={[[W('even × anything = even'), w(4, 'one')]]} />
        </Win>
      </Win>
      {/* L5 */}
      <Win from={A(5)} to={w(6, 'all')}>
        <Chip x={830} y={230} start={A(5)} color={GRN} soft size={52}>twos bracket</Chip>
        <Terms x={830} y={330} items={[{ t: '1', tone: 'g', at: w(5, 'one') }, { t: '2', tone: 'n', at: w(5, 'even') }, { t: '4', tone: 'n', at: w(5, 'even', 0, 8) }, { t: '…', tone: 'n', at: w(5, 'numbers') }]} />
        <Tag x={885} y={430} center start={w(5, 'one')} kind="odd" />
        <Tag x={1125} y={430} center start={w(5, 'even')} kind="even" />
        <Chip x={830} y={540} start={w(5, 'always')} color={OK} size={56}>always odd</Chip>
      </Win>
      {/* L6 */}
      <Win from={w(6, 'all')} to={A(7)}>
        <Chip x={830} y={230} start={w(6, 'all')} color={VIO} soft size={52}>threes bracket</Chip>
        <Terms x={830} y={330} items={[{ t: '1', tone: 'g', at: w(6, 'all') }, { t: '3', tone: 'g', at: w(6, 'all', 0, 6) }, { t: '9', tone: 'g', at: w(6, 'all', 0, 12) }, { t: '…', tone: 'g', at: w(6, 'numbers') }]} />
        <Tag x={1130} y={430} center start={w(6, 'odd')} kind="odd" text="all odd" />
        <Label x={830} y={540} center={false} color={VIO} start={w(6, 'only')}>odd only with an odd number of terms</Label>
      </Win>
      {/* L7 */}
      <Win from={A(7)} to={A(9)}>
        <Picks x={830} y={240} label="power of 3:" color={VIO} exps={[0, 1, 2, 3]} okAt={{ 0: w(7, 'zero'), 2: w(7, 'two') }} strikeAt={w(7, 'two', 0, 6)} start={w(7, 'power')} />
      </Win>
      {/* L8 */}
      <Win from={A(8)} to={A(9)}>
        <EqSplit x={830} y={400} size={84} parts={[[T`(1`, w(8, 'one', 1)], [T`+ 5) =`, w(8, 'five', 1)], [T`6`, w(8, 'six')]]} />
        <Tag x={830} y={540} start={w(8, 'even')} kind="even" />
        <Chip x={1030} y={540} start={w(8, 'no')} color={RED} size={48}>no fives</Chip>
      </Win>
      {/* L9 */}
      <Win from={A(9)} to={INF}>
        {[['6', 'twos', GRN, w(9, 'six')], ['2', 'threes', VIO, w(9, 'two')], ['1', 'five', AMB, w(9, 'one')]].map(([n, l, col, s], i) => (
          <div key={l as string}>
            <Chip x={610 + i * 300} y={160} center start={s as number} color={col as string} size={72}>{n}</Chip>
            <Label x={610 + i * 300} y={265} size={48} color={col as string} start={s as number}>{l}</Label>
          </div>
        ))}
        <EqSplit x={910} y={370} center size={84} parts={[[T`6 \times`, w(9, 'six', 1)], [T`2 \times`, w(9, 'two', 1)], [T`1 =`, w(9, 'one', 1)], [T`12`, w(9, 'twelve')]]} lastColor={OK} />
      </Win>
      {/* L10 */}
      <Win from={A(10)} to={INF}>
        <Card x={390} y={550} w={1040} h={110} start={w(10, 'several')} />
        <Label x={910} y={574} size={52} color={VIO} start={w(10, 'several')}>several primes → one bracket each</Label>
        <EqSplit x={910} y={710} center size={72} parts={[[gc('(\\ldots)'), w(10, 'each')], [T`\times`, w(10, 'each', 0, 6)], [vc('(\\ldots)'), w(10, 'gets')], [T`\times`, w(10, 'gets', 0, 6)], [T`\textcolor{#f59f0a}{(\ldots)}`, w(10, 'bracket')]]} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const sq: Hi[] = [];
  [0, 2].forEach((r, a) => [0, 2, 4].forEach((c, b) => sq.push({ r, c, start: w(3, 'square') + (a * 3 + b) * 4, end: L(4), color: AMB })));
  const hi: Hi[] = [
    ...sq,
    { r: 0, c: 1, start: w(4, 'two'), end: L(5), color: OK, thick: 9 },
    { r: 1, c: 0, start: w(5, "three's"), end: L(6), color: MET, thick: 9 },
    { r: 1, c: 0, start: w(7, 'three'), color: RED, thick: 9 },
  ];
  const lt = w(0, 'letting');
  const bands: Band[] = [
    ['o', lt, L(1), 0], ['o', lt, L(1), 2], ['o', lt, L(1), 4], ['o', lt, L(1), 6],
    ['o', w(1, "five's"), L(2), 4], ['o', w(2, 'only'), L(3), 0],
  ];
  return (
    <>
      <ChoiceRow x={1080} y={120} size={48} reds={{ 4: w(0, 'twenty-four'), 0: w(2, 'six'), 1: w(5, 'eight'), 3: w(6, 'sixteen') }} />
      <Grid geo={LEFT} rowLab={ROWL} colHdr={() => -999} rowHdr={() => -999} bands={bands} hi={hi}
        spine={[{ start: w(5, 'counted'), end: L(6) }, { start: w(6, 'kept'), end: L(7), cols: 2 }]} />
      {/* L0: E */}
      <Win from={0} to={L(2)}>
        <Label x={1090} y={240} center={false} size={48} color={RED} start={w(0, 'five')}>the 5 stays in: 1 or 5</Label>
        <EqSplit x={1090} y={340} size={72} parts={[[T`6 \times`, w(0, 'six')], [T`2 \times`, w(0, 'two')], [T`2 =`, w(0, 'two', 1)], [T`24`, w(0, 'two', 1, 14)]]} />
      </Win>
      {/* L1 */}
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={1090} y={490} size={72} parts={[[T`5:`, w(1, "five's")], [T`1 + 5 =`, w(1, 'add')], [T`6`, w(1, 'six')]]} />
        <Tag x={1560} y={502} start={w(1, 'even')} kind="even" />
        <Label x={1090} y={610} center={false} size={48} color={RED} start={w(1, 'single')}>a single 5 spoils the sum</Label>
      </Win>
      {/* L2: A */}
      <Win from={L(2)} to={w(3, 'square')}>
        <Label x={1090} y={240} center={false} size={48} color={VIO} start={w(2, 'only')}>only the first row: 6 cells</Label>
        <Label x={1090} y={340} center={false} size={48} color={RED} start={w(2, 'forgot')}>row 9 forgotten</Label>
      </Win>
      {/* L3 */}
      <Win from={w(3, 'square')} to={w(5, 'odd')}>
        <Label x={1090} y={240} center={false} size={48} color={AMB} start={w(3, 'square')}>both powers even: squares</Label>
        <EqSplit x={1090} y={340} size={72} parts={[[T`3 \times`, w(3, 'three')], [T`2 =`, w(3, 'two')], [T`6`, w(3, 'two', 0, 12)]]} />
      </Win>
      {/* L4 */}
      <Win from={L(4)} to={w(5, 'odd')}>
        <Label x={1090} y={500} center={false} size={48} color={OK} start={w(4, "isn't")}>2 is not a square</Label>
        <EqSplit x={1090} y={590} size={72} parts={[[T`1 + 2 =`, w(4, 'add')], [T`3`, w(4, 'three')]]} />
        <Tag x={1400} y={602} start={w(4, 'odd')} kind="odd" />
      </Win>
      {/* L5: B */}
      <Win from={w(5, 'odd')} to={w(7, 'we')}>
        <Label x={1090} y={240} center={false} size={48} color={VIO} start={w(5, 'odd')}>the 8 odd divisors</Label>
        <EqSplit x={1090} y={340} size={72} parts={[[T`3:`, w(5, "three's")], [T`1 + 3 =`, w(5, 'add')], [T`4`, w(5, 'four')]]} />
        <Tag x={1560} y={352} start={w(5, 'even')} kind="even" />
      </Win>
      {/* L6: D */}
      <Win from={L(6)} to={w(7, 'we')}>
        <Label x={1090} y={500} center={false} size={48} color={VIO} start={w(6, 'doubles')}>those 8 and their doubles</Label>
        <EqSplit x={1090} y={590} size={72} parts={[[T`8 \times`, w(6, 'eight', 1)], [T`2 =`, w(6, 'two')], [T`16`, w(6, 'two', 0, 12)]]} />
      </Win>
      {/* L7 */}
      <Win from={L(7)} to={INF}>
        <Card x={1090} y={250} w={770} h={120} start={w(7, 'we')} color={RED} />
        <Label x={1475} y={277} size={52} color={RED} start={w(7, 'odd')}>odd SUM, not odd divisor</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; w: number; sz: number }> = ({ y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many positive divisors <V>d</V> of 3600 is the sum of the positive divisors of <V>d</V> odd?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={280} w={1800} sz={56} />
    <Tile x={760} y={560} w={400} h={200} fs={110} tex="3600" start={wd(scene, 0, 'three')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard y={250} w={1240} sz={48} />
    <Tile x={120} y={600} w={400} h={170} fs={96} tex="3600" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <EqSplit x={960} y={130} center size={80} parts={[[T`3600 =`, w(0, 'thousand')], [T`2^{4}`, w(0, 'fourth')], [T`\times 3^{2}`, w(0, 'squared')], [T`\times 5^{2}`, w(0, 'squared', 1)]]} />
      <Picks x={140} y={270} label="power of 3:" color={VIO} exps={[0, 1, 2]} okAt={{ 0: w(1, 'zero'), 2: w(1, 'two') }} strikeAt={w(1, 'two', 0, 14)} start={w(1, 'three')} />
      <Picks x={140} y={390} label="power of 5:" color={AMB} exps={[0, 1, 2]} okAt={{ 0: w(1, 'zero'), 2: w(1, 'two') }} strikeAt={w(1, 'two', 0, 14)} start={w(1, 'five')} />
      <Chip x={1000} y={270} start={w(1, 'choices')} color={GRN} soft size={52}>2 choices</Chip>
      <Chip x={1000} y={390} start={w(1, 'choices', 0, 10)} color={GRN} soft size={52}>2 choices</Chip>
      <Chip x={140} y={510} start={w(2, 'power')} color={GRN} soft size={52}>power of 2: 0 to 4</Chip>
      <Chip x={1000} y={510} start={w(2, 'choices')} color={GRN} soft size={52}>5 choices</Chip>
      <EqSplit x={140} y={640} size={84} end={L3 + 6} parts={[[T`5 \times`, w(2, 'five', 1)], [T`2 \times`, w(2, 'two', 0)], [T`2 =`, w(2, 'two', 1)], [T`?`, w(2, 'gives')]]} />
      <EqSplit x={140} y={640} size={84} parts={[[T`5 \times 2 \times 2 =`, L3], [T`20`, w(3, 'twenty')]]} lastColor={OK} />
      <Confetti x={1560} y={720} start={end} seed={9} />
      <Badge x={1560} y={720} value="20" start={end} />
      <Chime start={end} />
      <span style={{ display: 'none' }}>{L2}</span>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Card x={140} y={170} w={1640} h={110} start={w(0, 'sum')} end={L2} color={VIO} />
      <Label x={960} y={195} start={w(0, 'sum')} end={L2} size={56} color={VIO} weight={900}>odd sum = an odd number of odd terms</Label>
      <Label x={110} y={350} center={false} size={52} color={VIO} start={w(1, 'every')} end={L2}>every odd prime: even power</Label>
      <Label x={110} y={440} center={false} size={52} color={GRN} start={w(1, 'twos')} end={L2}>power of 2: anything</Label>
      <EqSplit x={110} y={560} size={84} end={L2} parts={[[gc('2^{a}'), w(1, 'twos')], [T`\times`, w(1, 'twos', 0, 8)], [vc('3^{b}'), w(1, 'even')], [T`\times`, w(1, 'even', 0, 8)], [T`\textcolor{#f59f0a}{5^{c}}`, w(1, 'power')]]} />
      <Label x={110} y={680} center={false} size={52} color={C.ink} start={w(1, 'power')} end={L2}>b and c even, a free</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the number tile with "?" divisor chips. No grid, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Add Them', <span key="u" style={{ color: RED }}>Up!</span>]}>
    <div style={{ position: 'relative', width: 700, height: 560 }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={700} height={560}>
        {[0, 1, 2, 3, 4].map((k) => <line key={k} x1={340} y1={280} x2={400} y2={50 + k * 115} stroke="#cfd4e2" strokeWidth={6} strokeLinecap="round" />)}
      </svg>
      <div style={{ position: 'absolute', left: 0, top: 195, width: 340, height: 170, whiteSpace: 'nowrap', boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.14)' }}>
        <Tex tex={N_TEX} size={56} />
      </div>
      {[0, 1, 2, 3, 4].map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: 390, top: k * 115, width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: GRN }}>?</div>
          <div style={{ position: 'absolute', left: 510, top: k * 115 + 12, background: AMB, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 56, fontWeight: 900 }}>odd?</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
