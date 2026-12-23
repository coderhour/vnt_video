import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-shuffled-one-to-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary; // units digit 2 / 6 group
const VIO = C.violet; // units digit 4 group
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const GREY = '#d9ddea';

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word offset inside the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0, off = 0) => {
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
const w = (s: Scene, i: number, word: string, nth = 0, off = 0) => wf(s, i, word, 0, nth, off);
/** Chimes go just before the end of the line, never over the spoken number. */
const lend = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

const W = (t: string) => <span>{t}</span>;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 72, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w: ww, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w: ww, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the digit cards ----------
const CW = 130, CH = 180;
const PCard: React.FC<{ x: number; y: number; s: number; rot?: number; d: string; z?: number; bc?: string; op?: number; bg?: string; color?: string }> = ({ x, y, s, rot = 0, d, z = 1, bc, op = 1, bg = '#fff', color = C.ink }) => (
  <div style={{ position: 'absolute', left: x - CW / 2, top: y - CH / 2, width: CW, height: CH, boxSizing: 'border-box', background: bg, border: `5px solid ${bc ?? GREY}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color, transform: `rotate(${rot}deg) scale(${s})`, opacity: op, zIndex: z, boxShadow: '0 8px 22px rgba(30,40,80,0.16)' }}>
    {d}
  </div>
);

type Swap = [number, number, number]; // frame, slot i, slot j
/** Fractional slot of card c at frame f after the swaps (each swap glides over 14 frames). */
const slotAt = (c: number, f: number, swaps: Swap[]) => {
  let s = c;
  for (const [t, i, j] of swaps) {
    if (f < t) break;
    const tgt = s === i ? j : s === j ? i : s;
    const p = ease(f, t, 14);
    if (p < 1) return s + (tgt - s) * p;
    s = tgt;
  }
  return s;
};

const Cards: React.FC<{ digits?: string[]; cx: number; cy: number; s: number; pitch: number; fan?: number; bump?: number; swaps?: Swap[]; starts?: number[]; bc?: (i: number, f: number) => string | undefined; end?: number; start?: number }> = ({
  digits = ['1', '2', '3', '4', '5', '6'], cx, cy, s, pitch, fan = 0, bump = 0, swaps = [], starts, bc, end = INF, start = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = digits.length;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {digits.map((d, i) => {
        const st = starts ? starts[i] : 0;
        if (f < st) return null;
        const slot = slotAt(i, f, swaps);
        const u = slot - (n - 1) / 2;
        const pp = starts ? pop(f, st) : 1;
        return <PCard key={i} d={d} x={cx + u * pitch} y={cy + u * u * bump} s={s * Math.min(1.1, pp)} rot={u * fan} z={Math.round(slot * 10) + 1} bc={bc?.(i, f)} op={starts ? ease(f, st, 5) : 1} />;
      })}
    </div>
  );
};

// ---------- top card row: six slots (4 front + 2 ending), shared by the solution scenes ----------
const TX = 960, TY = 300, TS = 0.8, TP = 112;
const sx = (i: number) => TX + (i - 2.5) * TP;
const Slots: React.FC<{ cy?: number; labels?: boolean; glowAt?: number; start?: number; end?: number; fillFront?: boolean; fillAt?: number }> = ({ cy = TY, labels = false, glowAt = INF, start = 0, end = INF, fillFront = false, fillAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const glow = f >= glowAt;
  const bw = CW * TS + 16, bh = CH * TS + 16;
  const ly = cy - bh / 2 - 60;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ position: 'absolute', left: sx(i) - bw / 2, top: cy - bh / 2, width: bw, height: bh, boxSizing: 'border-box', borderRadius: 20,
          border: i < 4 ? `4px solid ${fillFront && f >= fillAt ? TEAL : GREY}` : `5px dashed ${glow ? AMB : TEAL}`, background: i >= 4 && glow ? 'rgba(245,159,10,0.16)' : 'transparent', boxShadow: i >= 4 && glow ? `0 0 ${14 + 8 * Math.sin(f / 5)}px ${AMB}` : 'none' }} />
      ))}
      {labels && <Label x={sx(1.5)} y={ly} start={start} size={48} color={C.muted}>front</Label>}
      {labels && <Label x={sx(4.5)} y={ly} start={start} size={48} color={glow ? AMB : TEAL}>ending</Label>}
    </div>
  );
};

// ---------- question card and the lettered choices ----------
const CHOICES = ['96', '120', '144', '192', '360'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y = 150, w: ww, sz, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => {
    if (on >= INF) return <span>{c}</span>;
    const p = ease(f, on, 18);
    return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>{c}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Using {mk(m1, 'each of the digits 1 to 6 exactly once')}, how many six-digit numbers can be made that are {mk(m2, 'divisible by 12')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {'ABCDE'[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const choicePulses = (s: Scene, i: number) => [w(s, i, 'ninety-six'), w(s, i, 'one', 0), w(s, i, 'one', 1), w(s, i, 'one', 2), w(s, i, 'three')];

// ---------- badges "÷ 4" and "÷ 3" ----------
const Tests: React.FC<{ lit4?: number; lit3?: number; ok3?: number; ok4?: number; big?: boolean }> = ({ lit4 = INF, lit3 = INF, ok3 = INF, ok4 = INF }) => {
  const f = useCurrentFrame();
  const one = (x: number, label: string, lit: number, ok: number) => {
    const on = f >= lit, done = f >= ok;
    return (
      <div style={{ position: 'absolute', left: x, top: 128, background: done ? OK : on ? '#fff' : C.card, color: done ? '#fff' : C.ink, border: `5px solid ${done ? OK : on ? AMB : GREY}`, borderRadius: 999, padding: '2px 20px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: on && !done ? `0 0 ${12 + 6 * Math.sin(f / 5)}px ${AMB}` : '0 4px 14px rgba(30,40,80,0.10)' }}>
        {label}{done ? ' ✓' : ''}
      </div>
    );
  };
  return <>{one(1465, '÷ 4', lit4, ok4)}{one(1675, '÷ 3', lit3, ok3)}</>;
};

// ---------- ending mini-cards ----------
const ENDINGS = [12, 16, 24, 32, 36, 52, 56, 64];
const endColor = (n: number) => (n % 10 === 4 ? VIO : TEAL);
const Mini: React.FC<{ x: number; y: number; n: number | string; start: number; end?: number; color: string; dashed?: boolean; dim?: boolean; soft?: boolean; scale?: number }> = ({ x, y, n, start, end = INF, color, dashed = false, dim = false, soft = false, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 90, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900,
      background: dashed || soft ? '#fff' : color, color: dashed || soft ? color : '#fff', border: dashed ? `5px dashed ${RED}` : soft ? `5px solid ${color}` : 'none', opacity: ease(f, start, 8) * (dim ? 0.4 : 1) * (1 - ease(f, end - 7, 7)),
      transform: `scale(${scale * Math.min(1.1, pop(f, start))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {n}
    </div>
  );
};

// ---------- grid of tens (rows) x units (columns) ----------
const GX = 250, GY = 285, GP = 160, RP = 88;
type Cell = { r: number; c: number; t: string; color: string; at: number; strike?: number };
const Grid: React.FC<{ rows: number[]; cols: number[]; cells: Cell[]; hotRows?: Record<number, [number, number]>; hotCols?: Record<number, [number, number]>; start?: number; end?: number }> = ({ rows, cols, cells, hotRows = {}, hotCols = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 8, 8)) }}>
      <Label x={GX + (cols.length * GP - 10) / 2} y={140} start={start} size={52} color={C.muted}>units digit</Label>
      <Label x={100} y={GY - 78} start={start} size={52} color={C.muted} center={false}>tens</Label>
      {cols.map((c, j) => (
        <div key={c} style={{ position: 'absolute', left: GX + j * GP, top: GY - 78, width: 150, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: hotCols[c] && f >= hotCols[c][0] && f < hotCols[c][1] ? VIO : C.ink }}>{c}</div>
      ))}
      {rows.map((r, i) => (
        <div key={r} style={{ position: 'absolute', left: 130, top: GY + i * RP, width: 100, height: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: hotRows[r] && f >= hotRows[r][0] && f < hotRows[r][1] ? AMB : C.ink }}>{r}</div>
      ))}
      {rows.flatMap((r, i) => cols.map((c, j) => (
        <div key={`${r}-${c}`} style={{ position: 'absolute', left: GX + j * GP, top: GY + i * RP, width: 150, height: 78, boxSizing: 'border-box', borderRadius: 16, background: '#eef0f6' }} />
      )))}
      {cells.map((cl) => {
        if (f < cl.at) return null;
        const i = rows.indexOf(cl.r), j = cols.indexOf(cl.c);
        const struck = cl.strike !== undefined && f >= cl.strike;
        const p = pop(f, cl.at);
        return (
          <div key={`${cl.r}-${cl.c}`} style={{ position: 'absolute', left: GX + j * GP, top: GY + i * RP, width: 150, height: 78, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900,
            background: struck ? '#fff' : cl.color, color: struck ? RED : '#fff', border: struck ? `5px solid ${RED}` : 'none', transform: `scale(${Math.min(1.08, p)})`, opacity: ease(f, cl.at, 5), boxShadow: '0 3px 10px rgba(30,40,80,0.14)' }}>
            {cl.t}
            {struck && <div style={{ position: 'absolute', left: 8, top: 33, width: 134 * ease(f, cl.strike as number, 10), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- ten-bar blocks ----------
const Block: React.FC<{ x: number; y: number; size: number; start: number; color: string; to?: [number, number, number]; end?: number }> = ({ x, y, size, start, color, to, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = to ? ease(f, to[2], 22) : 0;
  const px = to ? x + (to[0] - x) * k : x, py = to ? y + (to[1] - y) * k : y;
  return <div style={{ position: 'absolute', left: px, top: py, width: size, height: size, borderRadius: size * 0.2, background: color, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 5) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 8px rgba(30,40,80,0.15)' }} />;
};

// ---------- intro ----------
const SW_INTRO: Swap[] = [[28, 1, 4], [46, 0, 3], [64, 2, 5], [92, 2, 5], [108, 0, 3], [124, 1, 4]];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipAt = w(scene, 0, 'twelve');
  const noteAt = w(scene, 0, 'number');
  return (
    <>
      <Cards cx={800} cy={470} s={1.5} pitch={118} fan={6} bump={7} swaps={SW_INTRO} />
      <div style={{ position: 'absolute', left: 1290, top: 390, opacity: ease(f, chipAt, 10), transform: `scale(${0.9 + 0.1 * ease(f, chipAt, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 12 ?</div>
      <div style={{ position: 'absolute', left: 560, top: 740, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, noteAt, 10), transform: `translateY(${(1 - ease(f, noteAt, 12)) * 20}px)`, whiteSpace: 'nowrap' }}>
        <svg width={90} height={90} viewBox="0 0 90 90">
          <polygon points="12,78 18,58 62,14 76,28 32,72" fill={AMB} />
          <polygon points="12,78 18,58 32,72" fill="#f1d7a8" />
          <polygon points="62,14 70,6 84,20 76,28" fill="#ef7b7b" />
        </svg>
        <div style={{ background: '#fff', border: `5px solid ${C.line}`, borderRadius: 18, padding: '6px 30px', fontSize: 56, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          your number: <span style={{ display: 'inline-block', width: 220, borderBottom: `5px solid ${C.ink}`, height: 50 }} />
        </div>
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  return (
    <>
      <Cards cx={800 + 160 * k} cy={470 - 170 * k} s={1.5 - 0.7 * k} pitch={118 - 6 * k} fan={6 * (1 - k)} bump={7 * (1 - k)} swaps={SW_INTRO.length ? [] : []} />
      <QCard y={410} w={1800} sz={50} start={22} m1={w(scene, 1, 'each')} m2={w(scene, 2, 'divisible')} />
      <ChoiceRow x={120} y={640} size={54} start={34} pulses={choicePulses(scene, 3)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const r = w(scene, 0, 'reshuffle');
  return (
    <>
      <Cards cx={TX} cy={TY} s={TS} pitch={TP} swaps={[[r, 0, 5], [r + 36, 0, 5]]} />
      <Label x={960} y={450} start={4} size={56} color={C.muted}>What we know</Label>
      <Chip x={960} y={545} center start={r} color={VIO} soft size={54}>a reshuffle of 1 2 3 4 5 6</Chip>
      <Chip x={960} y={660} center start={w(scene, 0, 'count')} color={TEAL} soft size={54}>count the ones 12 divides evenly</Chip>
      <Label x={960} y={770} start={w(scene, 0, 'divides')} size={52} color={C.muted}>(nothing left over)</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={430} size={48} />
    <Cards cx={640} cy={650} s={TS} pitch={TP} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split 12 = 4 x 3 ----------
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  return (
    <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080} opacity={p > 0 ? 1 : 0}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`0,0 -26,-14 -26,14`} fill={C.muted} transform={`translate(${ex},${ey}) rotate(${(a * 180) / Math.PI})`} />
    </svg>
  );
};
const BigTest: React.FC<{ x: number; y: number; label: string; start: number }> = ({ x, y, label, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, background: '#fff', border: `6px solid ${AMB}`, borderRadius: 999, padding: '6px 52px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>{label}</div>;
};
const Split: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <EqSplit x={960} y={150} center size={120} parts={[[T`12`, w(scene, 0, 'twelve')], [T`= 4`, w(scene, 0, 'four')], [T`\times 3`, w(scene, 0, 'three')]]} />
      <Chip x={960} y={320} center start={wf(scene, 0, 'share no factor')} color={TEAL} soft size={56}>4 and 3 share no factor but 1</Chip>
      <Arrow x1={820} y1={410} x2={575} y2={515} start={w(scene, 1, 'four')} />
      <Arrow x1={1100} y1={410} x2={1345} y2={515} start={w(scene, 1, 'three')} />
      <BigTest x={560} y={530} label="÷ 4 ?" start={w(scene, 1, 'four')} />
      <Label x={960} y={550} start={w(scene, 1, 'and')} size={96} weight={900} color={VIO}>AND</Label>
      <BigTest x={1360} y={530} label="÷ 3 ?" start={w(scene, 1, 'three')} />
      <Chip x={960} y={720} center start={L2 + w(scene, 1, 'exactly') - L2 + 20} color={OK} size={54}>both tests pass → divisible by 12</Chip>
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const nums = sq3(scene);
  const swaps: Swap[] = [[wf(scene, 2, 'a reshuffle'), 0, 5], [wf(scene, 2, 'a reshuffle', 0, 0, 22), 1, 4]];
  const sumAt = wf(scene, 2, 'twenty-one');
  const pulse = (i: number, f: number) => (f >= nums[i] && f < nums[i] + 16 ? AMB : undefined);
  return (
    <>
      <Tests lit3={0} ok3={w(scene, 2, 'free')} />
      <Cards cx={TX} cy={TY} s={TS} pitch={TP} swaps={swaps} bc={pulse} />
      <Label x={960} y={460} start={w(scene, 0, 'three')} end={L2} size={64}>÷ 3: add the digits</Label>
      <EqSplit x={960} y={445} center end={INF} parts={[[T`1`, nums[0]], [T`+ 2`, nums[1]], [T`+ 3`, nums[2]], [T`+ 4`, nums[3]], [T`+ 5`, nums[4]], [T`+ 6`, nums[5]], [T`= 21`, w(scene, 1, 'twenty-one')]]} lastColor={OK} />
      <EqSplit x={960} y={585} center parts={[[T`21`, L3 - L3 + sumAt - 0], [T`= 3`, w(scene, 2, 'three')], [T`\times 7`, w(scene, 2, 'seven')]]} />
      <Chip x={960} y={725} center start={w(scene, 2, 'sum', 0)} color={VIO} soft size={52}>sum still 21</Chip>
      <Chip x={1450} y={725} start={w(scene, 2, 'free')} color={OK} size={56}>free!</Chip>
    </>
  );
};
function sq3(s: Scene) {
  const ws = WS(s, 1);
  const order = ['one', 'two', 'three', 'four', 'five', 'six'];
  const out: number[] = [];
  let cur = 0;
  for (const o of order) {
    while (ws[cur][0] !== o) cur++;
    out.push(s.lines[1].from + ws[cur][1]);
    cur++;
  }
  return out;
}

// ---------- solution 1: the endings ----------
const BOARD = [12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64];
const BX0 = 393, BP = 164, BY = [440, 540];
const BAD: Record<number, [number, number]> = { 20: [32, 0], 40: [38, 0], 60: [44, 0], 28: [91, 1], 48: [97, 1] }; // number -> [frame in line 3, index of the offending digit]
const Board: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const popAt = (k: number) => w(scene, 2, 'twelve') + Math.round((k * (w(scene, 2, 'sixty-four') - w(scene, 2, 'twelve'))) / 13);
  const L3 = scene.lines[3].from, L4 = scene.lines[4].from;
  const leaves = L4 + w(scene, 4, 'leaves') - L4, slide = w(scene, 4, 'endings');
  const fadeBad = w(scene, 4, 'eight');
  const endsAt = ['twelve', 'sixteen', 'twenty-four', 'thirty-two', 'thirty-six', 'fifty-two', 'fifty-six', 'sixty-four'].map((x) => w(scene, 4, x));
  return (
    <>
      {BOARD.map((n, k) => {
        const st = popAt(k);
        if (f < st) return null;
        const bad = BAD[n] ? L3 + BAD[n][0] : n === 44 ? w(scene, 3, 'forty-four') : INF;
        const struck = f >= bad;
        const surv = ENDINGS.indexOf(n);
        const bx = BX0 + (k % 7) * BP, by = BY[Math.floor(k / 7)];
        const rx = 325 + surv * 160, ry = 520;
        const m = surv >= 0 ? ease(f, slide, 26) : 0;
        const x = bx + (rx - bx) * m, y = by + (ry - by) * m;
        const green = surv >= 0 && f >= leaves;
        const col = surv >= 0 && f >= slide ? endColor(n) : OK;
        const pulse = surv >= 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - endsAt[surv]) / 20))) : 0;
        const gone = surv < 0 && f >= fadeBad ? 1 - ease(f, fadeBad, 10) : 1;
        if (gone <= 0) return null;
        const txt = String(n).split('');
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: 150, height: 90, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 58, fontWeight: 900,
            background: green ? col : '#fff', color: green ? '#fff' : struck ? RED : C.ink, border: struck ? `5px solid ${RED}` : green ? 'none' : `5px solid ${GREY}`,
            opacity: ease(f, st, 6) * gone * (struck ? 0.75 : 1), transform: `scale(${Math.min(1.1, pop(f, st)) * (1 + 0.1 * pulse)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.12)', zIndex: surv >= 0 ? 2 : 1 }}>
            {txt.map((ch, ci) => (
              <span key={ci} style={BAD[n] && ci === BAD[n][1] && struck ? { display: 'inline-block', width: 58, height: 66, lineHeight: '58px', border: `5px solid ${RED}`, borderRadius: '50%', textAlign: 'center', boxSizing: 'border-box' } : undefined}>{ch}</span>
            ))}
            {struck && <div style={{ position: 'absolute', left: 8, top: 40, width: 134 * ease(f, bad, 10), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />}
            {n === 44 && struck && <div style={{ position: 'absolute', left: 0, top: 96, width: 150, textAlign: 'center', fontSize: 48, color: RED, fontWeight: 800 }}>repeat</div>}
          </div>
        );
      })}
    </>
  );
};
const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const h = w(scene, 1, 'hundred');
  void f;
  return (
    <>
      <Tests lit4={0} lit3={0} ok3={0} />
      <Slots labels glowAt={w(scene, 0, 'last')} />
      <Cards cx={TX} cy={TY} s={TS} pitch={TP} />
      <Label x={960} y={445} start={w(scene, 0, 'now')} end={L2} size={64}>÷ 4: look at the last 2 digits</Label>
      {/* L2: place values */}
      <Win from={L2} to={L3}>
        <div style={{ position: 'absolute', left: 960, top: 445, transform: 'translateX(-50%)', display: 'flex', gap: 14, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, L2, 10) }}>
          <div style={{ border: `5px solid ${OK}`, background: 'rgba(33,196,93,0.12)', borderRadius: 16, padding: '4px 26px' }}>… hundreds</div>
          <div style={{ border: `5px dashed ${TEAL}`, borderRadius: 16, padding: '4px 26px' }}>tens</div>
          <div style={{ border: `5px dashed ${TEAL}`, borderRadius: 16, padding: '4px 26px' }}>ones</div>
        </div>
        <EqSplit x={960} y={585} center parts={[[T`100`, h], [T`= 4`, w(scene, 1, 'four')], [T`\times 25`, w(scene, 1, 'twenty-five')]]} />
        <Chip x={960} y={740} center start={w(scene, 1, 'everything')} color={OK} soft size={56}>hundreds and up: ÷ 4 ✓</Chip>
      </Win>
      {/* L3-L5: the board */}
      <Board scene={scene} />
      <Chip x={960} y={690} center start={L4} end={L5} color={RED} soft size={54}>no 0, 7, 8, 9</Chip>
      <Label x={960} y={775} start={w(scene, 2, 'twelve')} end={L5} size={48} color={C.muted}>no 0 → start at 12 · biggest tens digit 6 → stop at 64</Label>
      <Label x={960} y={655} start={w(scene, 4, 'endings')} size={72} weight={900} color={OK}>8 endings</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const FILL = ['3', '4', '5', '6'];
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const drop = w(scene, 0, 'twelve');
  const poolAt = w(scene, 0, 'other');
  const fillAt = [w(scene, 1, 'four'), w(scene, 1, 'three'), w(scene, 1, 'two'), w(scene, 1, 'one', 0, 0)];
  const choiceN = ['4', '3', '2', '1'];
  const dropK = ease(f, drop, 16);
  const row = (i: number) => ({ x: 180 + i * 150, y: 560 });
  const end = lend(scene, 4);
  return (
    <>
      <Tests lit4={0} lit3={0} ok3={0} ok4={0} />
      <Slots labels glowAt={0} />
      {f >= drop && [0, 1].map((i) => <PCard key={i} d={String(i + 1)} x={sx(4 + i)} y={TY - (1 - dropK) * 90} s={TS} bc={AMB} op={ease(f, drop, 8)} />)}
      {FILL.map((d, i) => {
        if (f < poolAt) return null;
        const p = row(i), t = ease(f, fillAt[i], 18);
        const x = p.x + (sx(i) - p.x) * t, y = p.y + (TY - p.y) * t;
        return <PCard key={d} d={d} x={x} y={y} s={TS} op={ease(f, poolAt, 8)} bc={t >= 1 ? TEAL : undefined} />;
      })}
      <Win from={0} to={L3}>
        {choiceN.map((n, i) => f >= fillAt[i] && (
          <div key={i} style={{ position: 'absolute', left: sx(i) - 40, top: TY + 92, width: 80, height: 80, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, fillAt[i])})` }}>{n}</div>
        ))}
        <EqSplit x={960} y={700} center parts={[[T`4`, fillAt[0]], [T`\times 3`, fillAt[1]], [T`\times 2`, fillAt[2]], [T`\times 1`, fillAt[3]], [T`= 24`, w(scene, 1, 'twenty-four')]]} lastColor={OK} />
      </Win>
      <Win from={0} to={L4}>
        <Chip x={1470} y={705} start={w(scene, 1, 'fronts')} color={OK} size={52}>24 fronts</Chip>
      </Win>
      <Win from={L3} to={L4}>
        {ENDINGS.map((n, i) => (
          <Mini key={n} x={230 + i * 190 - 0} y={470} n={n} color={endColor(n)} start={w(scene, 2, 'every') + i * 5} />
        ))}
        {ENDINGS.map((n, i) => (
          <Chip key={n} x={230 + i * 190 + 75} y={580} center start={w(scene, 2, 'twenty-four') + i * 4} color={OK} soft size={48}>× 24</Chip>
        ))}
        <Label x={960} y={700} start={wf(scene, 2, 'only one ending')} size={60} weight={800}>each number has <span style={{ color: VIO }}>ONE</span> ending</Label>
      </Win>
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 960, top: 415, transform: 'translateX(-50%)', display: 'flex', alignItems: 'flex-start', gap: 36, whiteSpace: 'nowrap' }}>
          <Col big="8" label="endings" at1={w(scene, 3, 'eight')} at2={w(scene, 3, 'endings')} />
          <FadeIn at={w(scene, 3, 'times')}><span style={{ fontSize: 120, fontWeight: 900 }}>×</span></FadeIn>
          <Col big="24" label="fronts" at1={w(scene, 3, 'twenty-four')} at2={w(scene, 3, 'fronts')} />
          <FadeIn at={L5}><span style={{ fontSize: 120, fontWeight: 900 }}>=</span></FadeIn>
          <FadeIn at={L5}><span style={{ fontSize: 150, fontWeight: 900, color: OK, display: 'inline-block', transform: `scale(${Math.min(1.12, pop(f, L5))})`, lineHeight: 1.0 }}>192</span></FadeIn>
        </div>
      </Win>
      <ChoiceRow x={150} y={712} size={52} start={L4} greenAt={L5} />
      <Confetti x={1500} y={520} start={L5} seed={5} />
      <Chime start={end} />
    </>
  );
};
const FadeIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, a, 8), transform: `translateY(${(1 - ease(f, a, 10)) * 14}px)` }}>{children}</div>;
};
const Col: React.FC<{ big: string; label: string; at1: number; at2: number }> = ({ big, label, at1, at2 }) => (
  <div style={{ textAlign: 'center' }}>
    <FadeIn at={at1}><div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1.0 }}>{big}</div></FadeIn>
    <FadeIn at={at2}><div style={{ fontSize: 56, fontWeight: 800, color: C.muted, marginTop: 4 }}>{label}</div></FadeIn>
  </div>
);

// ---------- solution 2 ----------
const BLK = 88, BPX = 100;
const bx = (k: number) => 130 + k * BPX + Math.floor(k / 4) * 24;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const ten = w(scene, 0, 'ten'), eight = w(scene, 0, 'eight'), two = w(scene, 0, 'two');
  // L2: three ten-bars
  const three = w(scene, 1, 'three');
  const six = w(scene, 1, 'six');
  const gather = six + 4;
  const pileX = (idx: number) => 880 + idx * 64 + (idx >= 4 && f >= w(scene, 1, 'four', 0, 0, 0) ? 30 : 0);
  const split = w(scene, 1, 'four');
  const cells: Cell[] = [];
  const tens135 = [1, 3, 5];
  tens135.forEach((r, k) => {
    cells.push({ r, c: 2, t: String(r * 10 + 2), color: TEAL, at: w(scene, 3, 'two') + k * 4 });
    cells.push({ r, c: 6, t: String(r * 10 + 6), color: TEAL, at: w(scene, 3, 'six') + k * 4 });
  });
  cells.push({ r: 2, c: 4, t: '24', color: VIO, at: w(scene, 5, 'four') });
  cells.push({ r: 6, c: 4, t: '64', color: VIO, at: w(scene, 5, 'four') + 5 });
  cells.push({ r: 4, c: 4, t: '44', color: VIO, at: w(scene, 5, 'forty-four'), strike: w(scene, 5, 'forty-four') + 10 });
  const base = (i: number) => scene.lines[i].from;
  const cellsAbs = cells.map((c) => c); // cell times are scene-relative frames already (w adds line start)
  void base;
  return (
    <>
      {/* L1: one ten */}
      <Win from={0} to={L2}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => (
          <Block key={k} x={bx(k)} y={230} size={BLK} start={ten + k} color={k >= 8 && f >= two ? AMB : TEAL} />
        ))}
        {[0, 1].map((g) => (
          <div key={g} style={{ position: 'absolute', left: bx(g * 4) - 12, top: 218, width: 4 * BPX - 12 + 24, height: BLK + 24, boxSizing: 'border-box', border: `5px solid ${TEAL}`, borderRadius: 18, background: 'rgba(12,194,129,0.10)', opacity: ease(f, eight, 10) }} />
        ))}
        {[0, 1].map((g) => <Label key={g} x={bx(g * 4) + 196} y={335} start={w(scene, 0, 'four')} size={48} color={TEAL}>group of 4</Label>)}
        <Label x={bx(8) + 100} y={335} start={two} size={48} color={AMB}>2 left</Label>
        <EqSplit x={130} y={460} parts={[[T`10`, ten], [T`= 8`, eight], [T`+ 2`, two]]} />
        <Chip x={130} y={620} start={w(scene, 0, 'leaves')} color={AMB} soft size={58}>each ten: 2 left over</Chip>
      </Win>
      {/* L2: three tens */}
      <Win from={L2} to={L3}>
        {[0, 1, 2].map((b) => (
          <div key={b}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <Block key={k} x={130 + k * 60} y={200 + b * 76} size={52} start={three + b * 8} color={TEAL} />)}
            {[8, 9].map((k) => {
              const idx = b * 2 + (k - 8);
              return <Block key={k} x={130 + k * 60} y={200 + b * 76} size={52} start={three + b * 8} color={AMB} to={[pileX(idx), 252, gather]} />;
            })}
          </div>
        ))}
        {f >= split && <div style={{ position: 'absolute', left: 880 - 10, top: 252 - 10, width: 4 * 64 + 8, height: 72, boxSizing: 'border-box', border: `5px solid ${TEAL}`, borderRadius: 16, background: 'rgba(12,194,129,0.10)', opacity: ease(f, split, 10) }} />}
        <Label x={130} y={470} center={false} start={six} size={60}>3 tens → 6 left over</Label>
        <EqSplit x={130} y={540} parts={[[T`6`, w(scene, 1, 'six', 1)], [T`= 4`, w(scene, 1, 'four')], [T`+ 2`, w(scene, 1, 'two')]]} />
      </Win>
      {/* rule card L2-L3 */}
      <Win from={w(scene, 1, 'odd')} to={L4}>
        <Panel x={110} y={650} w={1100} h={170} start={w(scene, 1, 'odd')} color={VIO} />
        <Label x={150} y={665} center={false} start={w(scene, 1, 'odd')} size={56}>odd tens digit → 2 left over</Label>
        <Label x={150} y={735} center={false} start={w(scene, 2, 'two', 1)} size={56} color={VIO}>→ last digit 2 or 6</Label>
      </Win>
      <Win from={L3} to={L4 + 40}>
        <Label x={130} y={200} center={false} start={w(scene, 2, 'lift')} size={56}>2 left over + last digit = a multiple of 4</Label>
        <EqSplit x={130} y={300} parts={[[T`2 + 2 = 4`, w(scene, 2, 'two', 1)]]} lastColor={OK} />
        <EqSplit x={130} y={430} parts={[[T`2 + 6 = 8`, w(scene, 2, 'six')]]} lastColor={OK} />
        <Chip x={720} y={312} start={w(scene, 2, 'two', 1) + 8} color={OK} soft size={52}>multiple of 4 ✓</Chip>
        <Chip x={720} y={442} start={w(scene, 2, 'six') + 8} color={OK} soft size={52}>multiple of 4 ✓</Chip>
      </Win>
      {/* grid L4-L7 */}
      <Grid rows={[1, 2, 3, 4, 5, 6]} cols={[2, 4, 6]} cells={cellsAbs} start={L4 + 40} end={L8}
        hotRows={{ 1: [Math.max(w(scene, 3, 'one'), L4 + 40), L5], 3: [w(scene, 3, 'three'), L5], 5: [w(scene, 3, 'five'), L5], 2: [w(scene, 4, 'even'), L6], 4: [w(scene, 4, 'even'), L6], 6: [w(scene, 4, 'even'), L6] }} hotCols={{ 4: [w(scene, 4, 'four'), L7] }} />
      <Win from={L4} to={L5}>
        <Label x={930} y={200} center={false} start={w(scene, 3, 'tens')} size={56}>odd tens digit, then 2 or 6</Label>
        <EqSplit x={930} y={330} parts={[[T`3`, w(scene, 3, 'three', 1)], [T`\times 2`, w(scene, 3, 'times')], [T`= 6`, w(scene, 3, 'is')]]} size={84} lastColor={OK} />
        <Label x={930} y={258} center={false} start={w(scene, 3, 'tens') + 24} size={48} color={C.muted}>(units digit: even only)</Label>
      </Win>
      <Win from={L4} to={L7}>
        <Chip x={930} y={640} start={w(scene, 3, 'endings')} color={TEAL} size={58}>6 endings</Chip>
      </Win>
      <Win from={L5} to={L6 + 40}>
        <Label x={930} y={200} center={false} start={w(scene, 4, 'even')} size={56}>even tens digit</Label>
        <Label x={930} y={290} center={false} start={w(scene, 4, 'nothing')} size={56}>→ 0 left over</Label>
        <Label x={930} y={370} center={false} start={w(scene, 4, 'four')} size={56} color={VIO}>→ last digit 4</Label>
        <Label x={930} y={450} center={false} start={w(scene, 4, 'digits')} size={48} color={C.muted}>(from our digits)</Label>
      </Win>
      <Win from={L6} to={L7}>
        <Label x={930} y={200} center={false} start={L6 + 40} size={56}>tens digit 2 or 6, then 4</Label>
        <Label x={740} y={GY + 3 * RP + 12} center={false} start={w(scene, 5, 'repeats')} size={48} color={RED}>repeat</Label>
      </Win>
      <Win from={L6} to={L7}>
        <Chip x={1250} y={640} start={w(scene, 5, 'endings')} color={VIO} size={58}>2 endings</Chip>
      </Win>
      <Win from={L7} to={L8}>
        <EqSplit x={930} y={200} parts={[[T`6 + 2`, w(scene, 6, 'six')], [W('= 8 endings'), w(scene, 6, 'eight')]]} lastColor={OK} />
        <EqSplit x={930} y={330} parts={[[T`8 \times 24 = 192`, w(scene, 6, 'one')]]} lastColor={OK} />
        <Chip x={930} y={490} start={w(scene, 6, 'same')} color={OK} size={60}>same answer!</Chip>
      </Win>
      <Win from={L8} to={INF}>
        <Label x={960} y={260} start={L8} size={72} weight={900}>When to use it</Label>
        <Chip x={960} y={400} center start={w(scene, 7, 'digits')} color={VIO} soft size={64}>digits up to 9</Chip>
        <Label x={960} y={540} start={w(scene, 7, 'list')} size={64} color={C.ink}>→ the list gets long</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TRAP_CHIPS = ['B 120', 'E 360', 'C 144', 'A 96'];
const TrapHead: React.FC<{ active: number }> = ({ active }) => (
  <>
    {TRAP_CHIPS.map((t, i) => (
      <div key={t} style={{ position: 'absolute', left: 560 + i * 240, top: 150, background: i === active ? RED : '#fff', color: i === active ? '#fff' : C.muted, border: `4px solid ${i === active ? RED : GREY}`, borderRadius: 999, padding: '2px 28px', fontSize: 52, fontWeight: 900, opacity: i === active ? 1 : 0.55, whiteSpace: 'nowrap' }}>{t}</div>
    ))}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const flat = (i: number, cy: number) => ({ x: sx(i), y: cy });
  void flat;
  const slotsAt = 360;
  const four = ease(f, w(scene, 0, 'last'), 18);
  const fiveAt = w(scene, 1, 'five');
  const miniRow = (y: number, startF: number, mode: 'c' | 'a') => ENDINGS.map((n, i) => {
    const missed = mode === 'c' && (n === 24 || n === 64);
    const four4 = mode === 'a' && i >= 4;
    return (
      <Mini key={n} x={160 + i * 200} y={y} n={n} color={mode === 'a' && f >= w(scene, 6, 'list') ? OK : endColor(n)} start={startF + i * 3}
        dashed={missed && f >= w(scene, 5, 'missed')} dim={four4 && f < w(scene, 6, 'list')} />
    );
  });
  return (
    <>
      {/* B 120 */}
      <Win from={0} to={L(3)}>
        <TrapHead active={0} />
        <Panel x={100} y={240} w={1720} h={590} start={0} />
        <Slots cy={slotsAt} glowAt={w(scene, 2, 'last')} start={0} />
        {f >= fiveAt && f < L(2) && <div style={{ position: 'absolute', left: sx(0) - 80, top: slotsAt + 80, width: 4 * TP + 40, height: 8, borderRadius: 4, background: TEAL, opacity: ease(f, fiveAt, 10) }} />}
        <PCard d="4" x={1560 + (sx(5) - 1560) * four} y={slotsAt} s={TS} bc={AMB} />
        <Chip x={960} y={470} center start={w(scene, 0, 'wanted')} end={L(1)} color={RED} soft size={58}>last digit 4?</Chip>
        <EqSplit x={960} y={510} center parts={[[T`5 \times 4 \times 3 \times 2 \times 1`, w(scene, 1, 'five')], [T`= 120`, w(scene, 1, 'one')]]} end={L(2)} />
        <Label x={sx(2.5)} y={455} start={w(scene, 1, 'five')} end={L(2)} size={48} color={TEAL}>5 other slots</Label>
        <Chip x={300} y={520} start={w(scene, 2, 'fourteen')} end={INF} color={RED} soft size={56}>14 ends in 4</Chip>
        <EqSplit x={300} y={640} parts={[[T`14 = 4 \times 3 + 2`, w(scene, 2, 'not')]]} />
        <Chip x={1230} y={650} start={w(scene, 2, 'multiple')} color={RED} size={56}>÷ 4? no</Chip>
        <Label x={sx(4.5)} y={slotsAt + 92} start={w(scene, 2, 'last', 0)} size={48} color={AMB}>last TWO digits</Label>
      </Win>
      {/* E 360 */}
      <Win from={L(3)} to={L(5) + 40}>
        <TrapHead active={1} />
        <Panel x={100} y={240} w={1720} h={590} start={L(3)} />
        <Slots cy={slotsAt} start={L(3)} />
        <Chip x={300} y={470} start={w(scene, 3, 'only')} end={L(4)} color={RED} soft size={58}>only even?</Chip>
        {[2, 4, 6].map((d, i) => (
          <PCard key={d} d={String(d)} x={sx(5) - 110 + i * 110} y={slotsAt + 190} s={0.6} op={ease(f, w(scene, 4, 'even') + i * 8, 6)} bc={AMB} />
        ))}
        <EqSplit x={130} y={560} parts={[[T`3`, w(scene, 4, 'three')], [T`\times 120`, w(scene, 4, 'times')], [T`= 360`, w(scene, 4, 'times', 0, 14)]]} end={INF} />
        <EqSplit x={130} y={680} parts={[[T`2 \times 3 = 6`, w(scene, 4, 'six')]]} />
        <Chip x={700} y={690} start={w(scene, 4, 'not')} color={RED} size={58}>6 ≠ 12</Chip>
      </Win>
      {/* C 144 */}
      <Win from={L(5) + 40} to={L(6) + 40}>
        <TrapHead active={2} />
        <Panel x={100} y={240} w={1720} h={590} start={L(5) + 40} />
        {miniRow(290, L(5) + 50, 'c')}
        {[2, 7].map((i) => <Label key={i} x={160 + i * 200 + 75} y={395} start={w(scene, 5, 'missed')} size={48} color={RED}>missed</Label>)}
        <EqSplit x={960} y={520} center parts={[[T`6 \times 24`, w(scene, 5, 'six')], [T`= 144`, w(scene, 5, 'twenty-four', 1)]]} size={96} />
      </Win>
      {/* A 96 */}
      <Win from={L(6) + 40} to={INF}>
        <TrapHead active={3} />
        <Panel x={100} y={240} w={1720} h={590} start={L(6) + 40} />
        {miniRow(290, L(6) + 50, 'a')}
        {[4, 5, 6, 7].map((i) => <Label key={i} x={160 + i * 200 + 75} y={395} start={w(scene, 6, 'only')} end={w(scene, 6, 'list')} size={56} color={C.muted}>?</Label>)}
        <EqSplit x={960} y={470} center parts={[[T`4 \times 24`, w(scene, 6, 'four', 1)], [T`= 96`, w(scene, 6, 'twenty-four', 0, 10)]]} size={96} />
        <Chip x={960} y={650} center start={w(scene, 6, 'eight')} color={OK} size={60}>8 endings</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VDIG = ['1', '2', '3', '4', '6', '8'];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = w(scene, 1, 'divisible');
  const st = ['one', 'two', 'three', 'four', 'six', 'eight'].map((x) => w(scene, 0, x));
  return (
    <>
      <Chip x={60} y={175} start={0} color={TEAL} size={58}>Your turn!</Chip>
      <Label x={960} y={185} start={w(scene, 0, 'use')} size={56}>Use each of 1, 2, 3, 4, 6, 8 exactly once</Label>
      <Cards digits={VDIG} cx={800} cy={470} s={1.4} pitch={116} fan={5} bump={6} starts={st} />
      <div style={{ position: 'absolute', left: 1290, top: 420, opacity: ease(f, q, 10), transform: `scale(${0.9 + 0.1 * ease(f, q, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 12 ?</div>
      <Chip x={960} y={720} center start={w(scene, 1, 'how')} color={VIO} size={54}>How many six-digit numbers?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={TEAL} size={50}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 250, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Use each of 1, 2, 3, 4, 6, 8 exactly once. How many six-digit numbers are divisible by 12?
    </div>
    <Cards digits={VDIG} cx={640} cy={650} s={0.9} pitch={125} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lend(scene, 4);
  const cells: Cell[] = [];
  [1, 3].forEach((r, k) => {
    cells.push({ r, c: 2, t: String(r * 10 + 2), color: TEAL, at: w(scene, 1, 'two') + k * 4 });
    cells.push({ r, c: 6, t: String(r * 10 + 6), color: TEAL, at: w(scene, 1, 'six') + k * 4 });
  });
  const evens = [2, 4, 6, 8];
  let n = 0;
  evens.forEach((r) => [4, 8].forEach((c) => {
    const rep = r === c;
    const t = String(r * 10 + c);
    cells.push({ r, c, t, color: VIO, at: rep ? w(scene, 2, 'but') + (r === 4 ? 0 : 6) : w(scene, 2, 'four', 1) + n * 4, strike: rep ? (r === 4 ? w(scene, 2, 'forty-four') : w(scene, 2, 'eighty-eight')) : undefined });
    if (!rep) n++;
  }));
  return (
    <>
      <Win from={0} to={L2}>
        <Cards digits={VDIG} cx={TX} cy={TY} s={TS} pitch={TP} />
        <EqSplit x={960} y={450} center parts={[[T`1 + 2 + 3 + 4 + 6 + 8`, w(scene, 0, 'sum')], [T`= 24`, w(scene, 0, 'twenty-four')]]} lastColor={OK} />
        <EqSplit x={960} y={570} center parts={[[T`24 = 3 \times 8`, w(scene, 0, 'multiple')]]} />
        <Chip x={960} y={710} center start={w(scene, 0, 'free')} color={OK} size={60}>÷ 3 ✓ free</Chip>
      </Win>
      <Grid rows={[1, 2, 3, 4, 6, 8]} cols={[2, 4, 6, 8]} cells={cells} start={L2 - 6}
        hotRows={{ 1: [w(scene, 1, 'one'), L3], 3: [w(scene, 1, 'three'), L3], 2: [w(scene, 2, 'two'), L4], 4: [w(scene, 2, 'two'), L4], 6: [w(scene, 2, 'six'), L4], 8: [w(scene, 2, 'eight'), L4] }} />
      <Win from={L2} to={L3}>
        <Label x={960} y={220} center={false} start={w(scene, 1, 'odd')} size={56}>odd tens digit, then 2 or 6</Label>
      </Win>
      <Win from={L2} to={L5}>
        <Chip x={960} y={600} start={w(scene, 1, 'endings')} color={TEAL} size={60}>4 endings</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Label x={960} y={220} center={false} start={w(scene, 2, 'even')} size={56}>even tens digit, then 4 or 8</Label>
        <EqSplit x={960} y={320} parts={[[T`4 \times 2`, w(scene, 2, 'eight', 1, -8)], [T`= 8`, w(scene, 2, 'eight', 1)]]} />
        <Chip x={960} y={450} start={w(scene, 2, 'but')} color={RED} soft size={56}>− 44, 88: repeat</Chip>
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={960} y={220} parts={[[T`${vc(6)} + ${gc(4)}`, w(scene, 3, 'six')], [W('= 10 endings'), w(scene, 3, 'ten')]]} lastColor={OK} />
        <EqSplit x={960} y={360} parts={[[T`10`, w(scene, 3, 'each')], [T`\times 24`, w(scene, 3, 'twenty-four')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={250} size={100} parts={[[T`10 \times 24 = 240`, L5]]} lastColor={OK} />
        <Badge x={1250} y={560} value="240" start={L5 + 6} />
        <Label x={1250} y={705} start={L5 + 10} size={56} color={OK}>numbers</Label>
        <Confetti x={1250} y={560} start={L5 + 6} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={260} center size={140} parts={[[T`12`, w(scene, 0, 'twelve')], [T`= 4`, w(scene, 0, 'four')], [T`\times 3`, w(scene, 0, 'three')]]} />
        <Chip x={960} y={470} center start={w(scene, 0, 'share')} color={TEAL} soft size={60}>share no factor but 1</Chip>
      </Win>
      <Win from={L2} to={L3 + 400}>
        {ENDINGS.map((n, i) => <Mini key={n} x={240 + i * 180} y={240} n={n} color={endColor(n)} start={w(scene, 1, 'endings') + i * 3} />)}
        <Label x={960} y={370} start={w(scene, 1, 'pass')} size={56} color={C.muted}>endings that pass ÷ 4</Label>
        <Label x={960} y={470} start={w(scene, 1, 'multiply')} size={100} weight={900} color={VIO}>×</Label>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 960 - 2 * 110 + i * 110 + 5, top: 600, width: 96, height: 128, boxSizing: 'border-box', border: `5px dashed ${TEAL}`, borderRadius: 16, opacity: ease(useCurrentFrame(), w(scene, 1, 'ways') + i * 4, 8) }} />
        ))}
        <Label x={960} y={750} start={w(scene, 1, 'ways')} size={56} color={C.ink}>ways to fill the front</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Until the next deal!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': Split,
  'sol1-three': Three,
  'sol1-four': Four,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the six fanned cards and a "÷ 12" badge. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Out of', <span key="u" style={{ color: RED }}>720?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      {['1', '2', '3', '4', '5', '6'].map((d, i) => {
        const u = i - 2.5;
        return <PCard key={d} d={d} x={330 + u * 96} y={220 + u * u * 6} s={1.0} rot={u * 6} z={i + 1} />;
      })}
      <div style={{ position: 'absolute', left: 330, top: 400, transform: 'translateX(-50%) rotate(-3deg)', background: AMB, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>÷ 12</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
