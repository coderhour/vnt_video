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

export const SLUG = '2026-12-24-positive-square-differences';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // odd numbers
const OK = C.green;
const VIO = C.violet; // multiples of 4
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const RS = 'rgba(239, 67, 67, 0.13)';
const AMB = C.amber;
const MET = '#8d9ab3';
const LINE = '#d5d9e6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` of line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  let c = 0;
  for (const [t, f] of WS(s, i)) {
    if (t === word && c++ === nth) return s.lines[i].from + f;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const a_ = vc('a');
const b_ = vc('b');
const AB2 = T`${a_}^2 - ${b_}^2`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; gap?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, gap = 14, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A pill whose text arrives in pieces (a number shows only when said). */
const Tag: React.FC<{ x: number; y: number; parts: [string, number][]; color: string; soft?: boolean; size?: number; end?: number; center?: boolean }> = ({
  x, y, parts, color, soft = true, size = 52, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = parts[0][1];
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, s0)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, s0, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'pre',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: i === 0 ? 1 : ease(f, s, 6) }}>{t}</span>)}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 900, center = true, children,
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The puzzle's variables: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- question cards and the five value chips (no letters: a and b are the puzzle's variables) ----------
/** Highlight that keeps the card's own weight, so nothing looks thinner or shifts when it lights up. */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const card = (x: number, y: number, w: number, sz: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 });
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (k: number) => m[k] ?? INF;
  return (
    <div style={{ ...card(x, y, w, sz), ...fadeUp(f, 0, 8) }}>
      How many whole numbers from {mk(g(0), '1 to 50')} can be written as {mk(g(1), <Tex tex={AB2} size={sz * 0.9} />)}, where <V>a</V> and <V>b</V> are {mk(g(2), 'positive whole numbers')}?
    </div>
  );
};
const QCardV: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (k: number) => m[k] ?? INF;
  return (
    <div style={{ ...card(x, y, w, sz), ...fadeUp(f, 0, 8) }}>
      How many whole numbers from {mk(g(0), '1 to 30')} can be written as {mk(g(1), <Tex tex={AB2} size={sz * 0.9} />)}? (<V>a</V> and <V>b</V> are {mk(g(2), 'positive')}.)
    </div>
  );
};
const CHOICES = ['24', '34', '35', '36', '37'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; center?: boolean }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 2 && f >= greenAt;
          const gp = green ? pop(f, greenAt) : 1;
          return (
            <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
              {c}{green ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- the 1-50 grid (5 x 10) ----------
type Layer = { test: (n: number) => boolean; kind: 'fill' | 'ring' | 'strike'; color?: string; at: (n: number, k: number) => number; end?: (n: number) => number };
// with b >= 1 the odd numbers start at 3 and the multiples of 4 at 8: 1 and 4 fail
const odd = (n: number) => n % 2 === 1 && n >= 3;
const m4 = (n: number) => n % 4 === 0 && n >= 8;
const r2 = (n: number) => n % 4 === 2;
const BASE_ODD: Layer = { test: odd, kind: 'fill', color: GRN, at: () => -50 };
const BASE_M4: Layer = { test: m4, kind: 'fill', color: VIO, at: () => -50 };
const one4 = (n: number) => n === 1 || n === 4;
const GX = 1080, GY = 200, GC = 80;

const Grid: React.FC<{ x?: number; y?: number; cell?: number; n?: number; cols?: number; layers?: Layer[]; start?: number; end?: number; fs?: number; nums?: boolean; dim?: number }> = ({
  x = GX, y = GY, cell = GC, n = 50, cols = 10, layers = [], start = 0, end = INF, fs = 48, nums = true, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ids = layers.map((l) => Array.from({ length: n }, (_, i) => i + 1).filter(l.test));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cols * cell, height: Math.ceil(n / cols) * cell, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * dim }}>
      {Array.from({ length: n }, (_, i) => {
        const k = i + 1;
        let fill: { c: string; p: number } | null = null;
        let ring: { c: string; p: number } | null = null;
        let strike = 0;
        layers.forEach((l, li) => {
          if (!l.test(k)) return;
          const st = l.at(k, ids[li].indexOf(k));
          const en = l.end ? l.end(k) : INF;
          if (f < st || f >= en) return;
          const p = ease(f, st, 8);
          if (l.kind === 'fill') fill = { c: l.color ?? GRN, p };
          else if (l.kind === 'ring') ring = { c: l.color ?? RED, p };
          else strike = p;
        });
        const fl = fill as { c: string; p: number } | null;
        const rg = ring as { c: string; p: number } | null;
        const white = fl && fl.p > 0.5;
        const col = i % cols, row = Math.floor(i / cols);
        return (
          <div key={k} style={{ position: 'absolute', left: col * cell, top: row * cell, width: cell - 4, height: cell - 4, boxSizing: 'border-box', borderRadius: 10, background: '#fff', border: `3px solid ${LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: white ? '#fff' : rg && rg.p > 0.5 ? rg.c : C.ink, overflow: 'hidden' }}>
            {fl && <div style={{ position: 'absolute', inset: 0, background: fl.c, opacity: fl.p }} />}
            {rg && <div style={{ position: 'absolute', inset: 0, background: RS, border: `4px solid ${rg.c}`, borderRadius: 8, boxSizing: 'border-box', opacity: rg.p }} />}
            {strike > 0 && <div style={{ position: 'absolute', left: 6, top: '50%', width: (cell - 16) * strike, height: 5, marginTop: -2, borderRadius: 3, background: RED, transform: 'rotate(-12deg)', transformOrigin: '0 50%' }} />}
            <span style={{ position: 'relative' }}>{nums ? k : null}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the squares row ----------
const CXs = (k: number) => 150 + 130 * k;
const SQY = 300, SQH = 100;
const Squares: React.FC<{ starts: number[]; dotsAt?: number; labels?: boolean; end?: number }> = ({ starts, dotsAt = INF, labels = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {starts.map((s, k) => {
        if (f < s) return null;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: CXs(k) - SQH / 2, top: SQY, width: SQH, height: SQH, borderRadius: 20, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, s))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.18)' }}>{(k + 1) * (k + 1)}</div>
            {labels && <div style={{ position: 'absolute', left: CXs(k) - 60, top: SQY + SQH + 6, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, s + 4, 8) }}>{k + 1}²</div>}
          </div>
        );
      })}
      {f >= dotsAt && <div style={{ position: 'absolute', left: CXs(starts.length) - 40, top: SQY + 8, width: 80, textAlign: 'center', fontSize: 72, fontWeight: 900, color: MET, opacity: ease(f, dotsAt, 8) }}>…</div>}
    </div>
  );
};
const Arc: React.FC<{ k: number; span?: number; below?: boolean; d: number; start: number; color: string; end?: number }> = ({ k, span = 1, below = false, d, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = CXs(k), x2 = CXs(k + span);
  const y0 = below ? SQY + SQH : SQY;
  const yc = below ? y0 + d : y0 - d;
  const p = ease(f, start, 16);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y0} Q ${(x1 + x2) / 2} ${yc} ${x2} ${y0}`} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};
const ArcLabel: React.FC<{ x: number; y: number; start: number; color: string; end?: number; children: React.ReactNode }> = ({ x, y, start, color, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 70, top: y, width: 140, textAlign: 'center', fontSize: 60, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{children}</div>;
};

const Tile: React.FC<{ s: number; fs?: number; children?: React.ReactNode; solid?: boolean }> = ({ s, fs = 80, children, solid = false }) => (
  <div style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.18, background: solid ? VIO : VT, border: `6px solid ${VIO}`, color: solid ? '#fff' : VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900 }}>{children}</div>
);
const NumTile: React.FC<{ n: string; sub?: string }> = ({ n, sub }) => (
  <div style={{ position: 'relative', width: 150, height: 150 }}>
    <Tile s={150} solid fs={80}>{n}</Tile>
    {sub && <div style={{ position: 'absolute', left: 0, width: 150, top: 156, textAlign: 'center', fontSize: 52, fontWeight: 800, color: MET }}>{sub}</div>}
  </div>
);
const Op: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.ink }) => <span style={{ fontSize: 100, fontWeight: 900, color, lineHeight: 1 }}>{children}</span>;

const Big: React.FC<{ color?: string; size?: number; children: React.ReactNode }> = ({ color = C.ink, size = 72, children }) => (
  <span style={{ fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</span>
);
const Sup: React.FC = () => <span style={{ fontSize: 80, fontWeight: 900, color: VIO, alignSelf: 'flex-start', marginLeft: -12 }}>²</span>;
const Cross: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block', fontSize: 72, fontWeight: 900 }}>
      {children}
      <span style={{ position: 'absolute', left: -2, top: 'calc(86% - 14px)', width: 80 * ease(f, start, 10), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-55deg)', transformOrigin: '0 50%' }} />
    </span>
  );
};
/** The multipliers 2 … 12, popping one by one. */
const Strip: React.FC<{ x: number; y: number; from: number; to: number; start: number; step?: number }> = ({ x, y, from, to, start, step = 3 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: to - from + 1 }, (_, i) => {
        const s = start + i * step;
        if (f < s) return null;
        return <div key={i} style={{ position: 'absolute', left: x + i * 78, top: y, width: 70, height: 70, borderRadius: 14, background: VT, border: `3px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: VIO, transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{from + i}</div>;
      })}
    </>
  );
};
const Squared2: React.FC<{ s?: number }> = ({ s = 120 }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
    <Tile s={s} />
    <span style={{ fontSize: 64, fontWeight: 900, color: VIO, marginTop: -6 }}>²</span>
    <span style={{ fontSize: 96, fontWeight: 900, lineHeight: '110px', color: C.ink }}>−</span>
    <Tile s={s} />
    <span style={{ fontSize: 64, fontWeight: 900, color: VIO, marginTop: -6 }}>²</span>
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (word: string, nth = 0) => wd(scene, 0, word, nth);
  return (
    <>
      <Parts x={90} y={340} gap={22} parts={[
        [<Tile key="a" s={150} />, w('one')],
        [<Sup key="s" />, w('square')],
        [<Op key="m">−</Op>, w('take')],
        [<Tile key="b" s={150} />, w('another')],
        [<Sup key="t" />, w('another')],
        [<Op key="e">=</Op>, w('what')],
        [<Op key="q" color={VIO}>?</Op>, w('make')],
      ]} />
      <Grid y={240} start={w('up')} />
      <Label x={1480} y={660} start={w('fifty')} size={64}>up to 50</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['twenty-four', 'thirty-four', 'thirty-five', 'thirty-six', 'thirty-seven'].map((s) => wd(scene, 3, s));
  return (
    <>
      <QCard x={60} y={180} w={1800} sz={62} m={[wd(scene, 1, 'one'), wd(scene, 2, 'squared'), wd(scene, 2, 'positive')]} />
      <ChoiceRow x={960} y={620} center size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <Grid dim={0.5} start={20} />
      <Label x={100} y={170} start={4} center={false} size={60}>What we're hunting for</Label>
      <Tag x={100} y={250} parts={[['one square − another square', w(0, 'one')]]} color={VIO} size={52} end={w(0, 'nine')} />
      <Parts x={100} y={260} gap={30} parts={[
        [<NumTile key="a" n="9" sub="3²" />, w(0, 'nine')],
        [<Op key="m">−</Op>, w(0, 'minus', 1)],
        [<NumTile key="b" n="4" sub="2²" />, w(0, 'four')],
        [<Op key="e">=</Op>, w(0, 'which')],
        [<Big key="r" color={OK} size={110}>5</Big>, w(0, 'five')],
      ]} />
      <Tag x={100} y={560} parts={[['positive = ', w(1, 'positive')], ['1 or more', w(1, 'one')]]} color={VIO} size={56} />
      <Parts x={100} y={690} gap={40} parts={[
        [<div key="z" style={{ position: 'relative' }}><Tile s={150} fs={72}>0²</Tile></div>, w(1, 'zero')],
        [<Big key="n" color={RED} size={60}>not allowed</Big>, w(1, 'allowed')],
      ]} />
      <Strike x={90} y={765} w={170} start={w(1, "isn't")} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={54} y={180} />
    <ChoiceRow x={60} y={580} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: gaps between squares ----------
const Gaps: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const starts = [w(0, 'one'), w(0, 'four'), w(0, 'nine'), w(0, 'sixteen'), w(0, 'twenty-five')];
  const first: Layer = { test: (n) => n === 49, kind: 'fill', color: GRN, at: () => w(3, 'forty-nine') };
  const odds: Layer = { test: odd, kind: 'fill', color: GRN, at: (_n, k) => w(4, 'odd') + k * 2 };
  const mid = (k: number) => (CXs(k) + CXs(k + 1)) / 2;
  return (
    <>
      <Squares starts={starts} dotsAt={w(0, 'and')} />
      {/* L2: neighbour gaps, L3: and on it goes */}
      <Arc k={0} d={110} start={w(1, 'four')} color={GRN} />
      <Arc k={1} d={110} start={w(1, 'nine')} color={GRN} />
      <Arc k={2} d={110} start={w(1, 'sixteen')} color={GRN} />
      <Arc k={3} d={110} start={w(2, 'nine') - 6} color={GRN} />
      <ArcLabel x={mid(0)} y={175} start={w(1, 'three')} color={GRN}>3</ArcLabel>
      <ArcLabel x={mid(1)} y={175} start={w(1, 'five')} color={GRN}>5</ArcLabel>
      <ArcLabel x={mid(2)} y={175} start={w(1, 'seven')} color={GRN}>7</ArcLabel>
      <ArcLabel x={mid(3)} y={175} start={w(2, 'nine')} color={GRN}>9</ArcLabel>
      <ArcLabel x={mid(4)} y={175} start={w(2, 'nine') + 12} color={GRN}>…</ArcLabel>
      <Parts x={100} y={540} end={L(2)} lastColor={GRN} parts={[[T`4 - 1 =`, w(1, 'four')], [T`3`, w(1, 'three')]]} />
      <Parts x={100} y={626} end={L(2)} lastColor={GRN} parts={[[T`9 - 4 =`, w(1, 'nine')], [T`5`, w(1, 'five')]]} />
      <Parts x={100} y={712} end={L(2)} lastColor={GRN} parts={[[T`16 - 9 =`, w(1, 'sixteen')], [T`7`, w(1, 'seven')]]} />
      <Tag x={100} y={525} parts={[['every odd number ', w(2, 'every')], ['from 3 up', w(2, 'three', 1)]]} color={GRN} size={56} end={L(4)} />
      <Parts x={100} y={660} size={72} end={L(4)} lastColor={GRN} parts={[[T`49 =`, w(3, 'forty-nine')], [T`25^2`, w(3, 'twenty-five')], [T`-\;24^2`, w(3, 'twenty-four')]]} />
      <Grid start={L(3)} layers={[first, odds]} />
      <Label x={100} y={530} start={w(4, 'twenty-five')} center={false} size={56}>odd numbers, 1 to 49: <span style={{ color: GRN }}>25</span></Label>
      <Parts x={100} y={630} size={72} parts={[[T`25 - 1 =`, w(4, 'leave')], [T`24`, w(4, 'twenty-four')]]} lastColor={GRN} />
      <Tag x={100} y={735} parts={[['24 odd', w(4, 'twenty-four')]]} color={GRN} soft={false} size={60} />
    </>
  );
};

// ---------- solution 1: skip one ----------
const Skip: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const starts = [-50, -50, -50, -50, -50];
  const mult: Layer = { test: m4, kind: 'fill', color: VIO, at: (_n, k) => w(2, 'last') + k * 4 };
  return (
    <>
      <Squares starts={starts} dotsAt={-50} labels={false} />
      <Grid start={-20} layers={[BASE_ODD, mult]} />
      {/* L1: arcs below skip one chip */}
      <Arc k={0} span={2} below d={100} start={w(0, 'nine')} color={VIO} end={L(2)} />
      <Arc k={1} span={2} below d={170} start={w(0, 'sixteen')} color={VIO} end={L(2)} />
      <Arc k={2} span={2} below d={100} start={w(0, 'twenty-five')} color={VIO} end={L(2)} />
      <ArcLabel x={CXs(1)} y={520} start={w(0, 'eight')} color={VIO} end={L(1)}>8</ArcLabel>
      <ArcLabel x={CXs(2)} y={520} start={w(0, 'twelve')} color={VIO} end={L(1)}>12</ArcLabel>
      <ArcLabel x={CXs(3)} y={520} start={w(0, 'sixteen', 1)} color={VIO} end={L(1)}>16</ArcLabel>
      <Parts x={100} y={600} end={L(1)} lastColor={VIO} parts={[[T`9 - 1 =`, w(0, 'nine')], [T`8`, w(0, 'eight')]]} />
      <Parts x={100} y={682} end={L(1)} lastColor={VIO} parts={[[T`16 - 4 =`, w(0, 'sixteen')], [T`12`, w(0, 'twelve')]]} />
      <Parts x={100} y={764} end={L(1)} lastColor={VIO} parts={[[T`25 - 9 =`, w(0, 'twenty-five')], [T`16`, w(0, 'sixteen', 1)]]} />
      {/* L2: +4 hops */}
      <Win from={L(1)} to={L(2) + 50}>
        <Parts x={100} y={590} gap={18} parts={[
          [<Big key="a" color={VIO}>8</Big>, w(1, 'these')],
          [<Big key="h1" color={VIO} size={52}>+4 →</Big>, w(1, 'four')],
          [<Big key="b" color={VIO}>12</Big>, w(1, 'each')],
          [<Big key="h2" color={VIO} size={52}>+4 →</Big>, w(1, 'time')],
          [<Big key="c" color={VIO}>16</Big>, w(1, 'time') + 8],
          [<Big key="d" color={MET}>…</Big>, w(1, 'so')],
        ]} />
        <Tag x={100} y={730} parts={[['every multiple of ', w(1, 'every')], ['4', w(1, 'four', 1)], [' from ', w(1, 'starting')], ['8', w(1, 'eight')]]} color={VIO} soft={false} size={56} />
      </Win>
      {/* L3 */}
      <Parts x={100} y={600} size={72} end={L(3)} lastColor={VIO} parts={[[T`48 =`, w(2, 'forty-eight')], [T`13^2`, w(2, 'thirteen')], [T`-\;11^2`, w(2, 'eleven')]]} />
      {/* L4 */}
      <Parts x={100} y={490} size={64} parts={[[T`8 = 2 \times 4`, w(3, 'eight')]]} />
      <Parts x={100} y={590} size={64} parts={[[T`48 = 12 \times 4`, w(3, 'forty-eight')]]} />
      <Strip x={100} y={705} from={2} to={12} start={w(3, 'from')} step={3} />
      <Tag x={1100} y={700} parts={[['11', w(3, 'eleven')], [' multiples of 4', w(3, 'multiples')]]} color={VIO} soft={false} size={60} />
    </>
  );
};

// ---------- solution 1: the rest never work ----------
const Never: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const ring14: Layer = { test: one4, kind: 'ring', color: RED, at: (n) => (n === 1 ? w(0, 'one') : w(0, 'four')) };
  const ring: Layer = { test: r2, kind: 'ring', color: RED, at: (_n, k) => w(0, 'two') + k * 3 };
  const strike: Layer = { test: r2, kind: 'strike', at: (_n, k) => w(4, 'never') + k * 1.5 };
  const strike14: Layer = { test: one4, kind: 'strike', at: () => w(7, 'out') };
  return (
    <>
      <Grid start={-20} layers={[BASE_ODD, BASE_M4, ring14, ring, strike, strike14]} />
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <Parts x={100} y={260} size={72} gap={30} parts={[[T`1,`, w(0, 'one')], [T`4`, w(0, 'four')]]} />
        <Parts x={100} y={390} size={72} gap={16} parts={[[T`2,`, w(0, 'two')], [T`6,`, w(0, 'six')], [T`10,`, w(0, 'ten')], [T`14,`, w(0, 'fourteen')], [T`\dots`, w(0, 'and', 1)], [<Big key="q" color={RED}>?</Big>, w(0, 'can')]]} />
      </Win>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        <Parts x={100} y={260} size={72} parts={[[T`${AB2}`, w(1, 'square')]]} />
        <Parts x={100} y={440} size={64} gap={14} parts={[
          [T`=`, w(1, 'equals')],
          [<span key="d" style={{ position: 'relative', display: 'inline-block' }}><Tex tex={T`(${a_} - ${b_})`} size={64} /><span style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: VIO }}>difference</span></span>, w(1, 'difference')],
          [T`\times`, w(1, 'times')],
          [<span key="s" style={{ position: 'relative', display: 'inline-block' }}><Tex tex={T`(${a_} + ${b_})`} size={64} /><span style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: GRN }}>sum</span></span>, w(1, 'sum')],
        ]} />
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <Parts x={100} y={300} size={64} gap={14} parts={[[T`(${a_} + ${b_})`, w(2, 'sum')], [T`\;-\;(${a_} - ${b_})`, w(2, 'difference')], [T`= 2${b_}`, w(2, 'twice')]]} />
        <Tag x={100} y={450} parts={[['2b apart', w(2, 'apart')]]} color={VIO} size={56} />
        <Tag x={100} y={570} parts={[['both odd, or both even', w(2, 'match')]]} color={GRN} soft={false} size={56} />
      </Win>
      {/* L4 */}
      <Win from={L(3)} to={L(4)}>
        <Parts x={100} y={260} size={60} gap={14} parts={[[T`\text{odd} \times \text{odd} =`, w(3, 'odd')], [T`\text{odd}`, w(3, 'odd', 1)]]} lastColor={GRN} />
        <Parts x={100} y={400} size={60} parts={[[T`(2 \times \square) \times (2 \times \square)`, w(3, 'two')]]} />
        <Parts x={100} y={500} size={60} parts={[[T`=\;4 \times \square \times \square`, w(3, 'four')]]} color={VIO} />
        <Tag x={100} y={630} parts={[['multiple of ', w(3, 'multiple')], ['4', w(3, 'four')]]} color={VIO} soft={false} size={56} />
      </Win>
      {/* L5 */}
      <Win from={L(4)} to={L(5)}>
        <Parts x={100} y={260} size={72} gap={16} parts={[[T`2,\;6,\;10,\;\dots`, w(4, 'two')]]} />
        <Tag x={100} y={420} parts={[['2', w(4, 'two', 1)], [' more than a multiple of ', w(4, 'more')], ['4', w(4, 'four')]]} color={RED} size={52} />
        <Tag x={100} y={550} parts={[['they never work', w(4, 'never')]]} color={RED} soft={false} size={60} />
      </Win>
      {/* L6 */}
      <Win from={L(5)} to={L(6)}>
        <Tag x={100} y={240} parts={[['what about 1', w(5, 'one')], [' and 4?', w(5, 'four')]]} color={VIO} size={56} />
        <Tag x={100} y={390} parts={[['b ≥ 1', w(5, 'zero')]]} color={VIO} soft={false} size={60} />
        <Parts x={100} y={540} size={72} gap={20} parts={[[T`${a_} + ${b_}`, w(5, 'sum')], [T`\neq`, w(5, "can't")], [T`${a_} - ${b_}`, w(5, "can't") + 6]]} />
      </Win>
      {/* L7 */}
      <Win from={L(6)} to={L(7)}>
        <Parts x={100} y={260} size={72} parts={[[T`1 = 1 \times 1`, w(6, 'one')]]} />
        <Tag x={560} y={270} parts={[['equal ✗', w(6, 'equal')]]} color={RED} size={52} />
        <Parts x={100} y={440} size={72} parts={[[T`4 = 2 \times 2`, w(6, 'four')]]} />
        <Tag x={560} y={450} parts={[['equal ✗', w(6, 'equal', 1)]]} color={RED} size={52} />
        <Parts x={100} y={620} size={72} parts={[[T`4 = 1 \times 4`, w(6, 'or')]]} />
        <Tag x={560} y={630} parts={[['odd & even ✗', w(6, "don't")]]} color={RED} size={52} />
      </Win>
      {/* L8, L9 */}
      <Win from={L(7)} to={INF}>
        <Tag x={100} y={200} parts={[['1', w(7, 'one')], [' and 4', w(7, 'four')], [' are out', w(7, 'out')]]} color={RED} size={56} />
        <Parts x={100} y={350} size={84} gap={20} parts={[[<Big key="a" color={GRN} size={84}>24</Big>, w(7, 'twenty-four')], [T`+`, w(7, 'plus')], [<Big key="b" color={VIO} size={84}>11</Big>, w(7, 'eleven')], [T`=`, w(7, 'makes')], [<Big key="q" color={MET} size={84}>?</Big>, w(7, 'makes')]]} />
        <ChoiceRow x={100} y={490} size={52} start={L(7)} greenAt={L(8)} />
      </Win>
      <Badge x={620} y={730} value="35" start={L(8)} />
      <Confetti x={620} y={730} start={L(8)} seed={5} />
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};

// ---------- solution 2: leftovers after dividing by four ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const shells = w(0, 'look');
  const ring: Layer = { test: r2, kind: 'ring', color: RED, at: (_n, k) => w(4, 'two') + k * 8 };
  const strike: Layer = { test: r2, kind: 'strike', at: (_n, k) => w(4, 'all') + k * 2 };
  const ring14: Layer = { test: one4, kind: 'ring', color: RED, at: (n) => (n === 1 ? w(5, 'one') : w(5, 'four')) };
  const strike14: Layer = { test: one4, kind: 'strike', at: (n) => (n === 1 ? w(5, 'one') : w(5, 'four')) + 8 };
  const cardsEnd = L(3);
  const f = useCurrentFrame();
  return (
    <>
      <Label x={960} y={185} start={w(0, 'divide')} end={cardsEnd} size={60}>square ÷ <span style={{ color: VIO }}>4</span> → leftover?</Label>
      <Card x={60} y={285} w={880} h={440} start={shells} end={cardsEnd} color={VIO} />
      <Card x={980} y={285} w={880} h={440} start={shells} end={cardsEnd} color={GRN} />
      <Label x={500} y={300} start={w(1, 'even')} end={cardsEnd} color={VIO}>even squares</Label>
      <Label x={1420} y={300} start={w(2, 'odd')} end={cardsEnd} color={GRN}>odd squares</Label>
      <Parts x={110} y={420} size={60} gap={4} end={cardsEnd} parts={[[T`(2 \times \square)`, w(1, 'two')], [T`^2 =`, w(1, 'square')], [T`\;4 \times \square^2`, w(1, 'four')]]} />
      <Tag x={110} y={590} end={cardsEnd} parts={[['left over: ', w(1, 'nothing')], ['0', w(1, 'nothing') + 12]]} color={VIO} soft={false} size={56} />
      <Parts x={1030} y={410} size={60} end={cardsEnd} parts={[[T`9 =`, w(2, 'nine')], [T`8\;+\;`, w(2, 'eight')], [T`1`, w(2, 'one', 1)]]} />
      <Parts x={1030} y={500} size={60} end={cardsEnd} parts={[[T`25 =`, w(2, 'twenty-five')], [T`24\;+\;`, w(2, 'twenty-four')], [T`1`, w(2, 'one', 2)]]} />
      <Tag x={1030} y={590} end={cardsEnd} parts={[['left over: ', w(2, 'one') - 4], ['1', w(2, 'one') + 4]]} color={GRN} soft={false} size={56} />
      {/* L4: 2 x 2 table */}
      <Win from={L(3)} to={L(4)}>
        <Label x={960} y={175} start={L(3) + 2} size={52} color={MET}>leftover − leftover</Label>
        {[
          [60, 255, '0 - 0', 'multiple of 4', w(3, 'multiple'), VIO],
          [980, 255, '1 - 1', 'multiple of 4', w(3, 'multiple') + 6, VIO],
          [60, 445, '1 - 0', '1 more', w(3, 'one'), AMB],
          [980, 445, '0 - 1', '1 less', w(3, 'one', 1), AMB],
        ].map(([x, y, tex, tag, s, col], i) => (
          <div key={i}>
            <Card x={x as number} y={y as number} w={880} h={160} start={s as number} color={col as string} />
            <Eq x={(x as number) + 50} y={(y as number) + 38} start={(s as number) + 2} tex={tex as string} size={64} />
            <Label x={(x as number) + 360} y={(y as number) + 46} start={(s as number) + 6} size={52} color={col as string} center={false}>→ {tag}</Label>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%) rotate(-4deg)', whiteSpace: 'nowrap', border: `8px solid ${RED}`, borderRadius: 24, background: '#fff', color: RED, fontSize: 84, fontWeight: 900, padding: '4px 40px', opacity: ease(f, w(3, 'never'), 8) }}>never 2 more!</div>
      </Win>
      {/* L5-L8 */}
      <Grid start={L(4)} layers={[BASE_ODD, BASE_M4, ring, strike, ring14, strike14]} />
      <Parts x={100} y={210} size={72} end={L(7)} parts={[[T`2,\;6,\;10,`, w(4, 'two')], [T`\dots,\;50`, w(4, 'fifty')]]} />
      <Parts x={100} y={340} size={60} end={L(7)} parts={[[T`12\ \text{jumps} + 1 =`, w(4, 'twelve')], [T`13`, w(4, 'thirteen')]]} lastColor={RED} />
      <Parts x={100} y={470} size={72} end={L(7)} parts={[[T`13 + 2 =`, w(5, 'one')], [T`15`, w(5, 'fifteen')]]} lastColor={RED} />
      <Parts x={100} y={620} size={84} end={L(7) + 50} parts={[[T`50 - 15 =`, w(6, 'fifty')], [T`35`, w(6, 'thirty-five')]]} lastColor={OK} />
      <Win from={L(7)} to={INF}>
        <Tag x={100} y={260} parts={[['When to use it', w(7, 'when')]]} color={VIO} soft={false} size={56} />
        <Tag x={100} y={420} parts={[['few fail? count those', w(7, 'fewer')]]} color={RED} size={60} />
        <Tag x={100} y={580} parts={[['the gaps show the rest work', w(7, 'gaps')]]} color={GRN} size={52} />
      </Win>
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const vals = ['24', '34', '36', '37'];
  const starts = [w(0, 'twenty-four'), w(1, 'thirty-four'), w(3, 'thirty-six'), w(4, 'thirty-seven')];
  const act: [number, number][] = [[0, L(1)], [L(1), L(3)], [L(3), L(4) + 44], [L(4) + 44, INF]];
  const xs = [100, 270, 440, 610];
  const f = useCurrentFrame();
  const odds: Layer = { test: odd, kind: 'fill', color: GRN, at: (_n, k) => w(0, 'odd') + k * 1.2 };
  const missed: Layer = { test: m4, kind: 'ring', color: RED, at: (_n, k) => w(0, 'forgets') + k * 3 };
  return (
    <>
      {vals.map((v, i) => {
        if (f < starts[i]) return null;
        const on = f >= act[i][0] && f < act[i][1];
        return (
          <div key={v} style={{ position: 'absolute', left: xs[i], top: 170, background: on ? RED : '#fff', color: on ? '#fff' : RED, border: `4px solid ${RED}`, borderRadius: 999, padding: '2px 30px', fontSize: 56, fontWeight: 900, opacity: (on ? 1 : 0.4) * ease(f, starts[i], 8), transform: `scale(${Math.min(1.1, pop(f, starts[i]))})` }}>{v}</div>
        );
      })}
      {/* card 24 */}
      <Win from={0} to={L(1)}>
        <Card x={60} y={265} w={990} h={560} start={0} />
        <Tag x={110} y={310} parts={[['odd numbers only', w(0, 'odd')]]} color={RED} size={56} />
        <Tag x={110} y={440} parts={[['multiples of 4 forgotten!', w(0, 'forgets')]]} color={RED} soft={false} size={56} />
        <Parts x={110} y={600} size={84} parts={[[T`9 - 1 =`, w(0, 'nine')], [T`8`, w(0, 'eight')]]} lastColor={VIO} />
      </Win>
      <Grid start={w(0, 'odd') - 4} end={L(1)} layers={[odds, missed]} />
      {/* card 34 */}
      <Win from={L(1)} to={L(3)}>
        <Card x={60} y={265} w={1800} h={560} start={L(1)} />
        <Parts x={110} y={310} size={72} parts={[[T`12 - 2 =`, w(1, 'twelve')], [T`10`, w(1, 'ten')]]} />
        <Tag x={800} y={320} parts={[['10 multiples of 4?', w(1, 'ten')]]} color={RED} size={56} />
        <Strike x={810} y={371} w={520} start={w(2, 'eleven')} />
        <Parts x={110} y={440} size={72} parts={[[T`24 + 10 =`, w(1, 'counted')], [T`34`, w(1, 'four')]]} lastColor={RED} />
        <Strip x={110} y={590} from={2} to={12} start={w(2, 'two')} />
        <Tag x={1030} y={590} parts={[['11', w(2, 'eleven')], [' numbers', w(2, 'numbers')]]} color={VIO} soft={false} size={56} />
        <Tag x={110} y={705} parts={[['both ends count', w(2, 'both')]]} color={VIO} size={52} />
      </Win>
      {/* card 36 */}
      <Win from={L(3)} to={L(4) + 44}>
        <Card x={60} y={265} w={1800} h={560} start={L(3)} />
        <Tag x={110} y={330} parts={[['1: left out', w(3, 'one')]]} color={GRN} size={60} />
        <Tag x={110} y={480} parts={[['4: kept', w(3, 'kept')]]} color={RED} size={60} />
        <Parts x={110} y={630} size={84} gap={18} parts={[[T`4 = 4 - {}`, w(3, 'four', 1)], [<Cross key="z" start={w(3, 'zero') + 4}><Tex tex="0" size={84} /></Cross>, w(3, 'zero')]]} />
        <Tag x={800} y={640} parts={[['b can’t be 0', w(3, 'zero') + 4]]} color={RED} soft={false} size={56} />
      </Win>
      {/* card 37 */}
      <Win from={L(4) + 44} to={INF}>
        <Card x={60} y={265} w={1800} h={560} start={L(4) + 44} />
        <Parts x={110} y={340} size={84} gap={18} parts={[[T`1 = 1 - {}`, w(4, 'one')], [<Cross key="z" start={w(4, "isn't")}><Tex tex="0" size={84} /></Cross>, w(4, 'one') + 8]]} />
        <Parts x={110} y={500} size={84} gap={18} parts={[[T`4 = 4 - {}`, w(4, 'four')], [<Cross key="z" start={w(4, "isn't")}><Tex tex="0" size={84} /></Cross>, w(4, 'four') + 8]]} />
        <Tag x={110} y={690} parts={[['only if 0 is allowed', w(4, 'only')], [': here it isn’t', w(4, 'here')]]} color={RED} size={56} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <Tag x={160} y={170} parts={[['Your turn!', w(0, 'your')]]} color={VIO} soft={false} size={56} />
      <QCardV x={160} y={300} w={1600} sz={64} m={[w(0, 'one'), w(1, 'squared'), w(1, 'positive')]} />
      <Grid x={560} y={560} n={30} start={w(0, 'one')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCardV w={1240} sz={56} y={200} />
    <Grid x={280} y={480} n={30} start={-20} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const odds: Layer = { test: odd, kind: 'fill', color: GRN, at: (_n, k) => w(0, 'fifteen') + k * 3 };
  const mult: Layer = { test: m4, kind: 'fill', color: VIO, at: (_n, k) => w(1, 'eight') + k * 8 };
  return (
    <>
      <Grid x={1060} y={230} cell={80} n={30} fs={48} start={2} layers={[odds, mult]} />
      <Parts x={100} y={220} size={60} parts={[[T`15 - 1 =`, w(0, 'leave')], [T`14`, w(0, 'fourteen')]]} lastColor={GRN} />
      <Tag x={520} y={225} parts={[['odd', w(0, 'fourteen')]]} color={GRN} soft={false} size={52} />
      <Parts x={100} y={360} size={60} gap={100} parts={[[T`8 = 2 \times 4`, w(1, 'two')], [T`28 = 7 \times 4`, w(1, 'seven')]]} />
      <Strip x={100} y={470} from={2} to={7} start={w(1, 'seven') + 8} />
      <Tag x={600} y={470} parts={[['6', w(1, 'six')]]} color={VIO} soft={false} size={56} />
      <Parts x={100} y={600} size={84} parts={[[T`14 + 6 =`, w(2, 'fourteen')], [<Big key="q" color={MET} size={84}>?</Big>, w(2, 'is')]]} />
      <Badge x={1460} y={715} value="20" start={L(3)} />
      <Confetti x={1460} y={715} start={L(3)} seed={9} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Label x={960} y={190} start={w(0, 'big')} size={64}>The big idea</Label>
        <Parts x={960} y={330} center size={84} gap={30} parts={[[T`${a_} - ${b_}`, w(0, 'difference')], [<Big key="a" size={60}>and</Big>, w(0, 'sum') - 4], [T`${a_} + ${b_}`, w(0, 'sum')]]} />
        <Tag x={960} y={520} center parts={[['both odd, or both even', w(0, 'both')]]} color={GRN} soft={false} size={64} />
      </Win>
      <Win from={L(1)} to={INF}>
        <Parts x={960} y={200} center size={96} parts={[[T`${AB2}`, w(1, 'positive')]]} />
        <Tag x={960} y={370} center parts={[['odd numbers ', w(1, 'odd')], ['from 3 up', w(1, 'three')]]} color={GRN} soft={false} size={60} />
        <Tag x={960} y={500} center parts={[['multiples of 4 ', w(1, 'multiples')], ['from 8 up', w(1, 'eight')]]} color={VIO} soft={false} size={60} />
        <Tag x={960} y={660} center parts={[['pick a number > 4 and test it', w(2, 'pick')]]} color={VIO} size={52} />
      </Win>
      <SignOff start={w(2, 'have') - 6} text="Have fun squaring off!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gaps': Gaps,
  'sol1-skip': Skip,
  'sol1-never': Never,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): two square tiles above a flat 1-50 grid. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What Can', <span key="u" style={{ color: VIO }}>You Make?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
      <Squared2 />
      <div style={{ position: 'relative', width: 660, height: 330 }}>
        <Grid x={0} y={0} cell={66} nums={false} start={-20} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
