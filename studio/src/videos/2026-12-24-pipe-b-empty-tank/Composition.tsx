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

export const SLUG = '2026-12-24-pipe-b-empty-tank';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // pipe A (the brand primary)
const VIO = '#7b61ff'; // pipe B
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const INK = C.ink;
const WATER = 'rgba(60, 131, 246, 0.36)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). A phrase that is not found throws. */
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

const W = (t: string) => <span>{t}</span>;
const gc = (s: string) => T`\textcolor{#0cc281}{\mathbf{${s}}}`;
const vc = (s: string) => T`\textcolor{#7b61ff}{\mathbf{${s}}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -3 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Vertical bracket at x from y1 to y2 with a label to its right. */
const Brace: React.FC<{ x: number; y1: number; y2: number; color: string; start: number; end?: number; children: React.ReactNode }> = ({ x, y1, y2, color, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <path d={`M ${x} ${y1 + 4} h 16 V ${y2 - 4} h -16`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: x + 32, top: (y1 + y2) / 2, transform: 'translateY(-50%)', opacity: o, color, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </>
  );
};

// ---------- the tank ----------
type PS = 'on' | 'idle' | 'off'; // running / not running right now / shut (grey)
type Rate = { A: number; B: number };
const MAIN: Rate = { A: 1 / 5, B: 1 / 10 };
const QUARTER: Rate = { A: 1 / 8, B: 1 / 16 };
const SLOW: Rate = { A: 1 / 5, B: 1 / 30 }; // trap E: B at 2 of 60 liters an hour
/** From frame `at`, the `open` pipes run for `hours` hours of `per` frames; the level follows from their rates only (jobs checked in verify.py). */
type Job = { rate: Rate; open: 'A' | 'B' | 'AB'; from: number; hours: number; at?: number; per?: number };
const run = (f: number, { rate, open, from, hours, at: t0 = INF, per = 1 }: Job): { level: number; A: PS; B: PS } => {
  const t = Math.min(hours, Math.max(0, (f - t0) / per));
  const st = (p: 'A' | 'B'): PS => (!open.includes(p) ? 'off' : f >= t0 && t < hours ? 'on' : 'idle');
  return { level: Math.min(1, from + t * ((open.includes('A') ? rate.A : 0) + (open.includes('B') ? rate.B : 0))), A: st('A'), B: st('B') };
};
/** A slice of the tank, drawn only as far as the water has reached; its label shows once the slice is full. */
type Band = { a: number; b: number; color: string; label?: string };
type Outl = { a: number; b: number; color: string; at: number; end?: number; label?: string; ly?: number };
/** Text in tank-local coordinates. */
const TT: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={Math.max(48, size)} fontWeight={900} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
      {children}
    </text>
  );
};
/** A tank with its body at (x, y) w × h, marks cutting it into `parts` equal parts, water to `level` (0..1) and pipes A (left) and B (right) of the same width. */
const Tank: React.FC<{ id: string; x: number; y: number; w: number; h: number; level: number; parts?: number; A?: PS; B?: PS; bands?: Band[]; outl?: Outl[]; op?: number; children?: React.ReactNode }> = ({
  id, x, y, w, h, level, parts = 5, A, B, bands = [], outl = [], op = 1, children,
}) => {
  const f = useCurrentFrame();
  const surf = h * (1 - level);
  const colOf = (c: string, ps: PS) => (ps === 'off' ? '#b9bfcc' : c);
  const pipe = (c: string, cx: number, tx: number, ps: PS, letter: string) => {
    const col = colOf(c, ps);
    const d = cx < 0 ? 1 : -1;
    return (
      <g>
        <path d={`M ${cx + d * 30} -52 H ${tx} V 12`} fill="none" stroke={col} strokeWidth={28} strokeLinejoin="round" />
        <circle cx={cx} cy={-52} r={38} fill={col} />
        <text x={cx} y={-51} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fill={ps === 'off' ? INK : '#fff'}>{letter}</text>
      </g>
    );
  };
  const stream = (c: string, tx: number, ps: PS) =>
    ps === 'on' && surf > 70 ? <line x1={tx} y1={32} x2={tx} y2={surf - 4} stroke={colOf(c, ps)} strokeWidth={10} strokeLinecap="round" strokeDasharray="12 16" strokeDashoffset={-f * 3} opacity={0.8} /> : null;
  const halo = { stroke: '#fff', strokeWidth: 10, paintOrder: 'stroke', strokeLinejoin: 'round' } as const;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op, overflow: 'visible' }} width={1920} height={1080}>
      <g transform={`translate(${x},${y})`}>
        <defs><clipPath id={id}><rect x={0} y={0} width={w} height={h} rx={26} /></clipPath></defs>
        <g clipPath={`url(#${id})`}>
          <rect x={0} y={surf} width={w} height={h * level + 2} fill={WATER} />
        </g>
        {A && stream(GRN, w * 0.3, A)}
        {B && stream(VIO, w * 0.7, B)}
        <g clipPath={`url(#${id})`}>
          {bands.map((b, i) => {
            const top = Math.min(b.b, level);
            if (top <= b.a + 1e-6) return null;
            return (
              <g key={i}>
                <rect x={0} y={h * (1 - top)} width={w} height={h * (top - b.a)} fill={b.color} stroke="#fff" strokeWidth={3} />
                {b.label && level > b.b - 1e-6 && <text x={w / 2} y={h * (1 - (b.a + b.b) / 2)} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={INK} {...halo}>{b.label}</text>}
              </g>
            );
          })}
        </g>
        {Array.from({ length: parts - 1 }, (_, i) => i + 1).map((i) => (
          <g key={i} stroke="#8a91a0" strokeWidth={4} strokeLinecap="round">
            <line x1={4} y1={h * (1 - i / parts)} x2={22} y2={h * (1 - i / parts)} />
            <line x1={w - 22} y1={h * (1 - i / parts)} x2={w - 4} y2={h * (1 - i / parts)} />
          </g>
        ))}
        {outl.map((o, i) => {
          if (f < o.at || (o.end !== undefined && f >= o.end)) return null;
          const op2 = ease(f, o.at, 10) * (o.end !== undefined ? 1 - ease(f, o.end - 7, 7) : 1);
          const t = h * (1 - o.b) + 7, hh = h * (o.b - o.a) - 14;
          return (
            <g key={i} opacity={op2}>
              <rect x={9} y={t} width={w - 18} height={hh} rx={14} fill={o.color} fillOpacity={0.08} stroke={o.color} strokeWidth={6} strokeDasharray="16 11" />
              {o.label && <text x={w / 2} y={o.ly !== undefined ? h * o.ly : t + hh / 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={o.color} {...halo}>{o.label}</text>}
            </g>
          );
        })}
        <rect x={0} y={0} width={w} height={h} rx={26} fill="none" stroke="#6b7280" strokeWidth={8} />
        {children}
        {A && pipe(GRN, -80, w * 0.3, A, 'A')}
        {B && pipe(VIO, w + 80, w * 0.7, B, 'B')}
      </g>
    </svg>
  );
};

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 140, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A tank is {mk(m1, <><Tex tex={T`\dfrac{2}{5}`} size={sz} /> full</>)}. {mk(m2, 'Pipe A alone fills the rest of the tank in 3 hours.')} {mk(m3, 'Pipe A and pipe B together fill the rest in 2 hours.')} Both pipes run at steady rates. {mk(m4, 'How many hours would pipe B alone need to fill an empty tank?')}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 240, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A tank is {mk(m1, <><Tex tex={T`\dfrac{1}{4}`} size={sz} /> full</>)}. {mk(m2, 'Pipe A alone fills the rest in 6 hours.')} {mk(m3, 'Pipe A and pipe B together fill the rest in 4 hours.')} {mk(m4, 'How many hours would pipe B alone need to fill an empty tank?')}
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['5', '6', '10', '15', '30'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A wrong choice shown as a red chip, struck out when its idea is refuted. */
const Wrong: React.FC<{ letter: string; value: string; start: number; end?: number; strikeAt?: number }> = ({ letter, value, start, end = INF, strikeAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 150, width: 230, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: '#fff', color: INK, border: `5px solid ${RED}`, borderRadius: 24, padding: '8px 20px', fontSize: 60, fontWeight: 900, transform: `scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
        <span style={{ color: C.muted }}>{letter}</span> {value}
      </div>
      <Strike x={44} y={203} w={262} start={strikeAt} end={end} />
    </>
  );
};

// ---------- figure geometry ----------
const BIG = { x: 330, y: 634, w: 260, h: 192 }; // question / asked / variant: left tank
const BIG2 = { x: 1400, y: 634, w: 340, h: 192 }; // right tank: pipe B alone
const SM = { x: 190, y: 708, w: 230, h: 120 }; // pause cards
const SM2 = { x: 720, y: 708, w: 330, h: 120 };
const TK = { x: 250, y: 300, w: 300, h: 420 }; // solution scenes
const ly = (fr: number) => TK.y + TK.h * (1 - fr);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tPipes = wf(scene, 0, 'pipes');
  const tWater = wf(scene, 0, 'part full');
  const tQ = wf(scene, 0, 'pipe b');
  const lvl = interpolate(f, [tWater, tWater + 24], [0, 0.4], clamp);
  const flow: PS = f >= tWater && f < tWater + 24 ? 'on' : 'idle';
  return (
    <>
      <Tank id="intro-t" x={810} y={400} w={300} h={330} level={lvl} parts={1} A={f >= tPipes ? flow : undefined} B={f >= tPipes + 10 ? flow : undefined} op={ease(f, 2, 12)} />
      <Label x={1300} y={300} start={tQ} size={130} weight={900} color={VIO}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTwo = wf(scene, 1, 'two');
  const tA = wf(scene, 1, 'pipe');
  const tA3 = wf(scene, 1, 'three');
  const tB = wf(scene, 2, 'pipe b');
  const tAB2 = wf(scene, 2, 'two');
  const tP = wf(scene, 3, 'pipe');
  const tMany = wf(scene, 3, 'many');
  const pulses = ['five', 'six', 'ten', 'fifteen', 'thirty'].map((w) => wf(scene, 4, w));
  return (
    <>
      <QCard w={1800} sz={48} m1={tTwo} m2={tA} m3={at(scene, 2)} m4={at(scene, 3)} />
      <ChoiceRow x={60} y={436} size={52} pulses={pulses} />
      <Tank id="q-t1" x={BIG.x} y={BIG.y} w={BIG.w} h={BIG.h} level={0.4} A={f >= tA ? 'idle' : undefined} B={f >= tB ? 'idle' : undefined} />
      <Chip x={770} y={595} start={tA3} color={GRN} soft size={50}>A alone: 3 hours</Chip>
      <Chip x={770} y={710} start={tAB2} color={INK} soft size={50}>A + B: 2 hours</Chip>
      <Tank id="q-t2" x={BIG2.x} y={BIG2.y} w={BIG2.w} h={BIG2.h} level={0} B={f >= tP ? 'idle' : undefined} op={ease(f, tP, 12)}>
        <TT x={BIG2.w * 0.36} y={BIG2.h * 0.5} start={tMany} color={VIO}>? hours</TT>
      </Tank>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tRest = wf(scene, 0, 'rest');
  const tWhole = wf(scene, 1, 'whole');
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={436} size={52} />
      <Tank id="a-t1" x={BIG.x} y={BIG.y} w={BIG.w} h={BIG.h} level={0.4} A="idle" B="idle" outl={[{ a: 0.4, b: 1, color: AMB, at: tRest, label: 'the rest' }]} />
      <Chip x={770} y={595} start={-60} color={GRN} soft size={50}>A alone: 3 hours</Chip>
      <Chip x={770} y={710} start={-60} color={INK} soft size={50}>A + B: 2 hours</Chip>
      <Tank id="a-t2" x={BIG2.x} y={BIG2.y} w={BIG2.w} h={BIG2.h} level={0} B="idle" outl={[{ a: 0, b: 1, color: BLU, at: tWhole, label: 'whole tank', ly: 0.74 }]}>
        <TT x={BIG2.w * 0.36} y={BIG2.h * 0.3} start={-60} color={VIO}>? hours</TT>
      </Tank>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1280} sz={48} />
    <ChoiceRow x={60} y={506} size={48} />
    <Tank id="p1-t1" x={SM.x} y={SM.y} w={SM.w} h={SM.h} level={0.4} A="idle" B="idle" />
    <Tank id="p1-t2" x={SM2.x} y={SM2.y} w={SM2.w} h={SM2.h} level={0} B="idle">
      <TT x={SM2.w * 0.36} y={SM2.h * 0.5} start={-60} color={VIO}>? hours</TT>
    </Tank>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: part per hour ----------
const Rates: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const t3 = wf(scene, 1, 'three', 0, 0, 1); // "in three hours"
  const t2h = wf(scene, 2, 'two');
  const tank = f < L2
    ? run(f, { rate: MAIN, open: 'A', from: 0.4, hours: 3, at: t3, per: 18 })
    : run(f, { rate: MAIN, open: 'AB', from: 0.4, hours: 2, at: t2h, per: 18 });
  const AH = 'rgba(12,194,129,0.34)', ABH = 'rgba(123,97,255,0.30)';
  return (
    <>
      <Tank id="r-t" x={TK.x} y={TK.y} w={TK.w} h={TK.h} level={tank.level}
        A={f >= wf(scene, 1, 'pipe') ? tank.A : undefined} B={f >= wf(scene, 1, 'pipe') ? tank.B : undefined}
        outl={[{ a: 0.4, b: 1, color: AMB, at: wf(scene, 0, 'rest') }]}
        bands={f < L2
          ? [{ a: 0.4, b: 0.6, color: AH, label: 'hour 1' }, { a: 0.6, b: 0.8, color: AH, label: 'hour 2' }, { a: 0.8, b: 1, color: AH, label: 'hour 3' }]
          : [{ a: 0.4, b: 0.7, color: ABH, label: 'hour 1' }, { a: 0.7, b: 1, color: ABH, label: 'hour 2' }]} />
      <Brace x={578} y1={ly(0.4)} y2={ly(0)} color={INK} start={wf(scene, 0, 'two')}><Tex tex={T`\dfrac{2}{5}`} size={64} color={INK} /></Brace>
      <Brace x={578} y1={ly(1)} y2={ly(0.4)} color={AMB} start={wf(scene, 0, 'three')}><Tex tex={T`\dfrac{3}{5}`} size={64} color={AMB} /></Brace>
      <Chip x={860} y={300} start={wf(scene, 1, 'pipe')} color={GRN} size={56}>A</Chip>
      <EqSplit x={990} y={260} parts={[
        [T`\dfrac{3}{5}`, wf(scene, 1, 'three')], [T`\div 3`, t3], [T`=\dfrac{1}{5}`, wf(scene, 1, 'one')], [W('per hour'), wf(scene, 1, 'one')],
      ]} />
      <Chip x={740} y={540} start={wf(scene, 2, 'together')} color={INK} size={56}>A + B</Chip>
      <EqSplit x={990} y={520} parts={[
        [T`\dfrac{3}{5}`, wf(scene, 2, 'three')], [T`\div 2`, t2h], [T`=\dfrac{3}{10}`, wf(scene, 2, 'three tenths')], [W('per hour'), wf(scene, 2, 'three tenths')],
      ]} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const tAfifth = wf(scene, 0, 'one fifth');
  const tTenths = wf(scene, 0, 'three tenths');
  const BX = 660, BY = 200, U = 200, BH = 100;
  const cut = ease(f, wf(scene, 0, 'take'), 14); // "take pipe A away"
  const bands: Band[] = Array.from({ length: 10 }, (_, i) => ({
    a: i / 10, b: (i + 1) / 10, color: i % 2 ? 'rgba(123,97,255,0.45)' : 'rgba(123,97,255,0.28)',
  }));
  const tank = run(f, { rate: MAIN, open: 'B', from: 0, hours: 10, at: L3 + 2, per: 4 });
  return (
    <>
      <Win from={0} to={L2}>
        {/* the bar: A + B fill 3/10 an hour; cut A's 1/5 off, B is what is left */}
        <div style={{ position: 'absolute', left: BX, top: BY, width: 3 * U, height: BH, boxSizing: 'border-box', borderRadius: 18, background: '#e8eaf1', border: '5px solid #cfd4e2', opacity: cut < 1 ? ease(f, 0, 10) : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: INK }}>
          <span style={{ opacity: 1 - cut }}>A + B</span>
        </div>
        <div style={{ position: 'absolute', left: BX, top: BY, width: 2 * U * cut, height: BH, boxSizing: 'border-box', borderRadius: 18, background: GRN, border: '5px solid #fff', opacity: cut > 0 ? 1 : 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: '#fff' }}>
          {cut > 0.9 ? 'A' : ''}
        </div>
        <div style={{ position: 'absolute', left: BX + 2 * U, top: BY, width: U, height: BH, boxSizing: 'border-box', borderRadius: 18, background: VIO, border: '5px solid #fff', opacity: cut, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: '#fff' }}>B</div>
        <Win from={0} to={at(scene, 1) + 4}><EqSplit x={960} y={370} center parts={[[T`\dfrac{3}{10}`, tTenths], [T`-\dfrac{1}{5}`, tAfifth]]} /></Win>
        <EqSplit x={960} y={370} center parts={[[T`\dfrac{1}{5}`, wf(scene, 1, 'one fifth')], [T`=\dfrac{2}{10}`, wf(scene, 1, 'two tenths')]]} />
        <EqSplit x={960} y={570} center parts={[
          [T`\dfrac{3}{10}-\dfrac{2}{10}`, wf(scene, 1, 'so')], [T`=\dfrac{1}{10}`, wf(scene, 1, 'one tenth')], [W('per hour'), wf(scene, 1, 'one tenth')],
        ]} />
      </Win>
      <Win from={L2} to={INF}>
        <Tank id="a1-t" x={TK.x} y={TK.y} w={TK.w} h={TK.h} {...tank} bands={bands}
          outl={[{ a: 0, b: 1, color: BLU, at: wf(scene, 2, 'whole'), end: L3, label: 'whole tank', ly: 0.5 }]} />
        <EqSplit x={800} y={290} parts={[[T`\dfrac{1}{10}`, wf(scene, 2, 'at')], [W('of the tank each hour'), wf(scene, 2, 'at')]]} />
        <EqSplit x={800} y={510} end={L3} parts={[[W('A whole tank:'), wf(scene, 2, 'whole')], [T`\boxed{\phantom{00}}`, wf(scene, 2, 'takes')], [W('hours'), wf(scene, 2, 'takes')]]} />
        <EqSplit x={800} y={510} parts={[[W('A whole tank:'), L3], [T`\textcolor{#21c45d}{\mathbf{10}}`, wf(scene, 3, 'ten')], [W('hours'), wf(scene, 3, 'ten')]]} />
        <Badge x={1650} y={640} value="10" start={wf(scene, 3, 'ten')} />
        <Confetti x={1650} y={640} start={wf(scene, 3, 'ten')} seed={4} />
        <ChoiceRow x={60} y={760} size={48} greenAt={wf(scene, 3, 'choice')} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: pick a tank size ----------
const Pick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const tSixty = wf(scene, 0, 'sixty');
  const tDouble = wf(scene, 6, 'double');
  const t24 = wf(scene, 1, 'twenty four');
  const t36 = wf(scene, 1, 'thirty six');
  const tMessy = wf(scene, 7, 'when', 0, 0, 1);
  const tank = run(f,
    f < L[3] ? { rate: MAIN, open: 'A', from: 0.4, hours: 3, at: wf(scene, 2, 'three'), per: 18 }
    : f < L[4] ? { rate: MAIN, open: 'AB', from: 0.4, hours: 2, at: wf(scene, 3, 'two'), per: 18 }
    : f < L[5] || f >= tDouble ? { rate: MAIN, open: 'AB', from: 0.4, hours: 2 }
    : { rate: MAIN, open: 'B', from: 0, hours: 10, at: wf(scene, 5, 'at'), per: 5 });
  const pipes = f >= wf(scene, 2, 'pipe');
  return (
    <>
      <Tank id="s2-t" x={TK.x} y={TK.y} w={TK.w} h={TK.h} level={tank.level} A={pipes ? tank.A : undefined} B={pipes ? tank.B : undefined}
        outl={[{ a: 0.4, b: 1, color: AMB, at: t36, end: L[2] }]} />
      <Label x={TK.x + TK.w / 2} y={738} start={tSixty} end={tDouble}>Tank: 60 L</Label>
      <Label x={TK.x + TK.w / 2} y={738} start={tDouble} color={BLU}>Tank: 120 L</Label>
      <Brace x={578} y1={ly(0.4)} y2={ly(0)} color={INK} start={t24} end={L[2]}>24 L</Brace>
      <Brace x={578} y1={ly(1)} y2={ly(0.4)} color={AMB} start={t36} end={L[2]}>36 L</Brace>
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={900} y={300} parts={[[T`\dfrac{2}{5}\times 60`, wf(scene, 1, 'two')], [T`=24`, t24]]} />
        <EqSplit x={900} y={470} parts={[[T`60-24`, wf(scene, 1, 'so')], [T`=36`, t36]]} />
      </Win>
      <Win from={L[2]} to={tDouble}>
        <EqSplit x={900} y={300} parts={[[T`${gc('A')}\!:\ 36\div 3`, wf(scene, 2, 'thirty six')], [T`=12`, wf(scene, 2, 'twelve')], [W('L/h'), wf(scene, 2, 'twelve')]]} />
      </Win>
      <Win from={L[3]} to={tDouble}>
        <EqSplit x={900} y={450} parts={[[T`${gc('A')}\!+\!${vc('B')}\!:\ 36\div 2`, wf(scene, 3, 'thirty six')], [T`=18`, wf(scene, 3, 'eighteen')], [W('L/h'), wf(scene, 3, 'eighteen')]]} />
      </Win>
      <Win from={L[4]} to={tDouble}>
        <EqSplit x={900} y={600} parts={[[T`${vc('B')}\!:\ 18-12`, wf(scene, 4, 'eighteen')], [T`=6`, wf(scene, 4, 'six')], [W('L/h'), wf(scene, 4, 'six')]]} />
      </Win>
      <Win from={L[5]} to={tDouble}>
        <EqSplit x={900} y={750} parts={[[T`60`, wf(scene, 5, 'sixty')], [T`\div 6`, wf(scene, 5, 'six')], [T`=10`, wf(scene, 5, 'ten')], [W('hours'), wf(scene, 5, 'ten')]]} />
      </Win>
      <Win from={tDouble} to={tMessy}>
        <Chip x={650} y={330} start={tDouble} color={BLU} size={80}>× 2</Chip>
        <EqSplit x={900} y={200} parts={[[T`60\to 120\ \text{L}`, tDouble]]} />
        <EqSplit x={900} y={350} parts={[[T`12,\ 18,\ 6\ \to\ 24,\ 36,\ 12\ \text{L/h}`, wf(scene, 6, 'every')]]} />
        <EqSplit x={900} y={500} parts={[[T`10\to 10\ \text{hours}`, wf(scene, 6, 'hours')]]} />
      </Win>
      <Win from={tMessy} to={INF}>
        <Chip x={1180} y={330} center start={tMessy} color={VIO} size={72}>When to use it</Chip>
        <Label x={1180} y={470} start={wf(scene, 7, 'the fractions')} size={64} color={INK}>when the fractions get messy</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TR = { x: 520, y: 270, w: 300, h: 420 };
const tly = (fr: number) => TR.y + TR.h * (1 - fr);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tAsk = wf(scene, 0, 'the question');
  const tank = run(f,
    f < tAsk ? { rate: MAIN, open: 'A', from: 0, hours: 5, at: wf(scene, 0, 'how'), per: 12 }
    : f < L[1] ? { rate: MAIN, open: 'B', from: 0, hours: 10 }
    : f < L[2] ? { rate: MAIN, open: 'AB', from: 0, hours: 0 }
    : f < L[3] ? { rate: MAIN, open: 'B', from: 0.4, hours: 6, at: wf(scene, 2, 'six'), per: 12 }
    : f < L[4] ? { rate: MAIN, open: 'AB', from: 0.4, hours: 2 }
    : f < L[5] ? { rate: SLOW, open: 'B', from: 0, hours: 30, at: wf(scene, 4, 'pipe'), per: 1.5 }
    : { rate: SLOW, open: 'AB', from: 0.4, hours: 2, at: wf(scene, 5, 'twenty eight'), per: 22 });
  return (
    <>
      <Wrong letter="A" value="5" start={wf(scene, 0, 'five')} end={L[1]} strikeAt={wf(scene, 0, 'asks')} />
      <Wrong letter="B" value="6" start={wf(scene, 1, 'six')} end={L[3]} strikeAt={wf(scene, 2, 'only')} />
      <Wrong letter="D" value="15" start={wf(scene, 3, 'fifteen')} end={L[4]} strikeAt={wf(scene, 3, 'not')} />
      <Wrong letter="E" value="30" start={wf(scene, 4, 'thirty')} strikeAt={wf(scene, 5, 'thirty six')} />
      <Tank id="tr-t" x={TR.x} y={TR.y} w={TR.w} h={TR.h} {...tank}
        outl={[
          { a: 0.4, b: 1, color: AMB, at: wf(scene, 2, 'three'), end: L[3] },
          { a: 0, b: 1, color: BLU, at: wf(scene, 1, 'empty'), end: L[2], label: 'empty?', ly: 0.5 },
        ]} />
      <Label x={TR.x + TR.w / 2} y={708} start={wf(scene, 4, 'sixty')}>Tank: 60 L</Label>
      {/* A: pipe A alone, an empty tank */}
      <Label x={1060} y={420} center={false} start={wf(scene, 0, 'how long')} end={L[1]} size={60} color={GRN}>A alone: 5 hours</Label>
      <Label x={1060} y={540} center={false} start={wf(scene, 0, 'pipe b')} end={L[1]} size={60} color={VIO}>B alone: ?</Label>
      {/* B: tank treated as empty; then the real 3/5 */}
      <Label x={1060} y={330} center={false} start={wf(scene, 1, 'treats')} end={L[2]} size={52}>as if the tank were empty</Label>
      <EqSplit x={1060} y={440} end={L[2]} parts={[[T`\dfrac{1}{2}`, wf(scene, 1, 'one half')], [T`-\dfrac{1}{3}`, wf(scene, 1, 'one third')], [T`=\dfrac{1}{6}`, wf(scene, 1, 'one sixth')], [W('per hour'), wf(scene, 1, 'one sixth')]]} />
      <Brace x={848} y1={tly(1)} y2={tly(0.4)} color={AMB} start={wf(scene, 2, 'three')} end={L[3]}><Tex tex={T`\dfrac{3}{5}`} size={64} color={AMB} /></Brace>
      <EqSplit x={1060} y={360} end={L[3]} parts={[[W('6 hours'), wf(scene, 2, 'six')], [W('for just that part'), wf(scene, 2, 'just')]]} />
      {/* D: used 2/5 instead of 3/5 */}
      <Brace x={848} y1={tly(0.4)} y2={tly(0)} color={INK} start={wf(scene, 3, 'two')} end={L[4]}><Tex tex={T`\dfrac{2}{5}`} size={64} color={INK} /></Brace>
      <Strike x={876} y={tly(0.2) + 45} w={110} rot={-65} start={wf(scene, 3, 'not')} end={L[4]} />
      <Label x={1060} y={tly(0.2) - 30} center={false} start={wf(scene, 3, 'already')} end={L[4]} size={52} color={RED}>already full</Label>
      <Brace x={848} y1={tly(1)} y2={tly(0.4)} color={AMB} start={wf(scene, 3, 'three')} end={L[4]}><Tex tex={T`\dfrac{3}{5}`} size={64} color={AMB} /></Brace>
      {/* E: too slow, in liters */}
      <EqSplit x={1060} y={330} end={wf(scene, 5, 'fourteen')} parts={[[T`60\ \text{L}`, wf(scene, 4, 'sixty')], [T`\div 30\ \text{h}`, wf(scene, 4, 'liter')], [T`=2\ \text{L/h}`, wf(scene, 4, 'two')]]} />
      <EqSplit x={1060} y={250} parts={[[T`12+2=14\ \text{L/h}`, wf(scene, 5, 'fourteen')]]} />
      <EqSplit x={1060} y={390} parts={[[T`14\times 2=28\ \text{L}`, wf(scene, 5, 'twenty eight')]]} />
      <EqSplit x={1060} y={530} parts={[[T`28<`, wf(scene, 5, 'but')], [T`36`, wf(scene, 5, 'thirty six')]]} />
      <Brace x={848} y1={tly(1)} y2={tly(0.4)} color={AMB} start={wf(scene, 5, 'rest')}>36 L</Brace>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tQ = wf(scene, 0, 'one quarter');
  const tA = wf(scene, 0, 'pipe');
  const tB = wf(scene, 1, 'pipe b');
  const tP = wf(scene, 2, 'pipe');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard y={248} w={1800} sz={48} m1={tQ} m2={tA} m3={at(scene, 1)} m4={at(scene, 2)} />
      <Tank id="v-t1" x={BIG.x} y={BIG.y} w={BIG.w} h={BIG.h} level={0.25} parts={4} A={f >= tA ? 'idle' : undefined} B={f >= tB ? 'idle' : undefined} />
      <Chip x={770} y={595} start={wf(scene, 0, 'six')} color={GRN} soft size={50}>A alone: 6 hours</Chip>
      <Chip x={770} y={710} start={wf(scene, 1, 'four')} color={INK} soft size={50}>A + B: 4 hours</Chip>
      <Tank id="v-t2" x={BIG2.x} y={BIG2.y} w={BIG2.w} h={BIG2.h} level={0} parts={4} B={f >= tP ? 'idle' : undefined} op={ease(f, tP, 12)}>
        <TT x={BIG2.w * 0.36} y={BIG2.h * 0.5} start={wf(scene, 2, 'many')} color={VIO}>? hours</TT>
      </Tank>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={-60} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={248} w={1280} sz={48} />
    <Tank id="p2-t1" x={SM.x} y={SM.y} w={SM.w} h={SM.h} level={0.25} parts={4} A="idle" B="idle" />
    <Tank id="p2-t2" x={SM2.x} y={SM2.y} w={SM2.w} h={SM2.h} level={0} parts={4} B="idle">
      <TT x={SM2.w * 0.36} y={SM2.h * 0.5} start={-60} color={VIO}>? hours</TT>
    </Tank>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const tEmpty = wf(scene, 2, 'empty');
  const tank = run(f,
    f < at(scene, 1) ? { rate: QUARTER, open: 'A', from: 0.25, hours: 6, at: wf(scene, 0, 'six'), per: 9 }
    : f < L2 ? { rate: QUARTER, open: 'AB', from: 0.25, hours: 4, at: wf(scene, 1, 'four'), per: 9 }
    : f < tEmpty ? { rate: QUARTER, open: 'AB', from: 0.25, hours: 4 }
    : { rate: QUARTER, open: 'B', from: 0, hours: 16, at: L3, per: 3 });
  const pipes = f >= wf(scene, 0, 'pipe');
  return (
    <>
      <Tank id="va-t" x={TK.x} y={TK.y} w={TK.w} h={TK.h} level={tank.level} parts={4} A={pipes ? tank.A : undefined} B={pipes ? tank.B : undefined}
        outl={[{ a: 0.25, b: 1, color: AMB, at: wf(scene, 0, 'three'), end: tEmpty }]} />
      <Brace x={578} y1={ly(1)} y2={ly(0.25)} color={AMB} start={wf(scene, 0, 'three')} end={tEmpty}><Tex tex={T`\dfrac{3}{4}`} size={64} color={AMB} /></Brace>
      <Win from={0} to={L2}>
        <Chip x={830} y={290} start={wf(scene, 0, 'pipe')} color={GRN} size={56}>A</Chip>
        <EqSplit x={960} y={250} parts={[[T`\dfrac{3}{4}`, wf(scene, 0, 'three')], [T`\div 6`, wf(scene, 0, 'six')], [T`=\dfrac{1}{8}`, wf(scene, 0, 'one eighth')], [W('per hour'), wf(scene, 0, 'one eighth')]]} />
        <Chip x={720} y={510} start={wf(scene, 1, 'together')} color={INK} size={56}>A + B</Chip>
        <EqSplit x={960} y={490} parts={[[T`\dfrac{3}{4}`, wf(scene, 1, 'three')], [T`\div 4`, wf(scene, 1, 'four')], [T`=\dfrac{3}{16}`, wf(scene, 1, 'three', 0, 0, 1)], [W('per hour'), wf(scene, 1, 'three', 0, 0, 1)]]} />
      </Win>
      <Win from={L2} to={INF}>
        <EqSplit x={800} y={250} parts={[[T`\dfrac{1}{8}`, wf(scene, 2, 'one eighth')], [T`=\dfrac{2}{16}`, wf(scene, 2, 'two sixteenths')]]} />
        <EqSplit x={800} y={450} parts={[[T`\dfrac{3}{16}-\dfrac{2}{16}`, wf(scene, 2, 'so')], [T`=\dfrac{1}{16}`, wf(scene, 2, 'one', 0, 0, 1)], [W('per hour'), wf(scene, 2, 'each')]]} />
        <EqSplit x={800} y={680} end={L3} parts={[[W('A whole tank:'), tEmpty], [T`\boxed{\phantom{00}}`, tEmpty], [W('hours'), tEmpty]]} />
        <EqSplit x={800} y={680} parts={[[W('A whole tank:'), L3], [T`\textcolor{#21c45d}{\mathbf{16}}`, L3], [W('hours'), L3]]} />
        <Badge x={1650} y={690} value="16" start={L3} />
        <Confetti x={1650} y={690} start={L3} seed={7} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const tRest = wf(scene, 0, 'part');
  const tank = f < L1
    ? run(f, { rate: MAIN, open: 'AB', from: 0.4, hours: 2, at: wf(scene, 0, 'really'), per: 18 })
    : run(f, { rate: MAIN, open: 'B', from: 0, hours: 10, at: wf(scene, 1, 'how'), per: 6 });
  return (
    <>
      <Win from={0} to={L2}>
        <Tank id="rc-t" x={TK.x} y={TK.y} w={TK.w} h={TK.h} {...tank} outl={[{ a: 0.4, b: 1, color: AMB, at: tRest, end: L1 }]} />
        <Brace x={578} y1={ly(1)} y2={ly(0.4)} color={AMB} start={tRest} end={L1}>the rest</Brace>
        <Label x={1150} y={300} start={wf(scene, 0, 'part per hour')} end={L1} size={80} color={GRN}>part per hour</Label>
        <EqSplit x={780} y={300} size={84} parts={[[T`(${gc('A')}+${vc('B')})-${gc('A')}=${vc('B')}`, wf(scene, 1, 'subtract')]]} />
        <EqSplit x={780} y={480} size={72} parts={[[T`\dfrac{1\ \text{tank}}{${vc('B')}\ \text{per hour}}=\text{hours}`, wf(scene, 1, 'then')]]} />
      </Win>
      <SignOff start={L2 + 2} text="Next time you fill a bathtub, time it! Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rates': Rates,
  'sol1-answer': Answer1,
  sol2: Pick,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): an empty tank, pipe A shut (grey), pipe B running. No rates, no hours, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only B', <span key="o" style={{ color: RED }}>Is Open?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Tank id="th-t" x={170} y={150} w={300} h={340} level={0} parts={1} A="off" B="on" />
    </div>
  </ThumbFrame>
);

export type { Scene };
