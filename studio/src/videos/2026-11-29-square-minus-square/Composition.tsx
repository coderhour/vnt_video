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

export const SLUG = '2026-11-29-square-minus-square';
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const a_ = vc('a');
const b_ = vc('b');
const AB2 = T`${a_}^2 - ${b_}^2`;
void gc;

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
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (k: number) => m[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many of the {mk(g(0), 'whole numbers from 1 to 100')} can be written as {mk(g(1), <Tex tex={AB2} size={sz * 0.9} />)}, where <V>a</V> and <V>b</V> are {mk(g(2), 'whole numbers')}? {mk(g(3), <>(<V>b</V> = 0 is allowed.)</>)}
    </div>
  );
};
const QCardV: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (k: number) => m[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers from {mk(g(0), '1 to 50')} can be written as {mk(g(1), <Tex tex={AB2} size={sz * 0.9} />)}? {mk(g(2), <>(<V>b</V> = 0 is allowed.)</>)}
    </div>
  );
};
const CHOICES = ['50', '73', '75', '76', '100'];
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

// ---------- the 1-100 grid ----------
type Layer = { test: (n: number) => boolean; kind: 'fill' | 'ring' | 'strike' | 'q'; color?: string; at: (n: number, k: number) => number; end?: (n: number) => number };
const odd = (n: number) => n % 2 === 1;
const m4 = (n: number) => n % 4 === 0;
const r2 = (n: number) => n % 4 === 2;
const BASE_ODD: Layer = { test: odd, kind: 'fill', color: GRN, at: () => -50 };
const BASE_M4: Layer = { test: m4, kind: 'fill', color: VIO, at: () => -50 };
const BASE_RING: Layer = { test: r2, kind: 'ring', color: RED, at: () => -50 };
const GX = 1190, GY = 175, GC = 64;

const Grid: React.FC<{ x?: number; y?: number; cell?: number; n?: number; cols?: number; layers?: Layer[]; start?: number; end?: number; fs?: number; nums?: boolean; dim?: number }> = ({
  x = GX, y = GY, cell = GC, n = 100, cols = 10, layers = [], start = 0, end = INF, fs = 30, nums = true, dim = 1,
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
        let q = 0;
        layers.forEach((l, li) => {
          if (!l.test(k)) return;
          const st = l.at(k, ids[li].indexOf(k));
          const en = l.end ? l.end(k) : INF;
          if (f < st || f >= en) return;
          const p = ease(f, st, 8);
          if (l.kind === 'fill') fill = { c: l.color ?? GRN, p };
          else if (l.kind === 'ring') ring = { c: l.color ?? RED, p };
          else if (l.kind === 'strike') strike = p;
          else q = p;
        });
        const fl = fill as { c: string; p: number } | null;
        const rg = ring as { c: string; p: number } | null;
        const white = (fl && fl.p > 0.5) || q > 0.5;
        const col = i % cols, row = Math.floor(i / cols);
        return (
          <div key={k} style={{ position: 'absolute', left: col * cell, top: row * cell, width: cell - 4, height: cell - 4, boxSizing: 'border-box', borderRadius: 10, background: '#fff', border: `3px solid ${LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: white ? '#fff' : rg && rg.p > 0.5 ? rg.c : C.ink, overflow: 'hidden' }}>
            {fl && <div style={{ position: 'absolute', inset: 0, background: fl.c, opacity: fl.p }} />}
            {rg && <div style={{ position: 'absolute', inset: 0, background: RS, border: `4px solid ${rg.c}`, borderRadius: 8, boxSizing: 'border-box', opacity: rg.p }} />}
            {q > 0 && <div style={{ position: 'absolute', inset: 0, background: MET, opacity: q }} />}
            {strike > 0 && <div style={{ position: 'absolute', left: 6, top: '50%', width: (cell - 16) * strike, height: 5, marginTop: -2, borderRadius: 3, background: RED, transform: 'rotate(-12deg)', transformOrigin: '0 50%' }} />}
            <span style={{ position: 'relative' }}>{nums ? (q > 0.5 ? '?' : k) : null}</span>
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
            <div style={{ position: 'absolute', left: CXs(k) - SQH / 2, top: SQY, width: SQH, height: SQH, borderRadius: 20, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, s))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.18)' }}>{k * k}</div>
            {labels && <div style={{ position: 'absolute', left: CXs(k) - 60, top: SQY + SQH + 6, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, s + 4, 8) }}>{k}²</div>}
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (word: string, nth = 0) => wd(scene, 0, word, nth);
  return (
    <>
      <Tag x={100} y={190} parts={[['Jonah', w('jonah')]]} color={VIO} size={56} />
      <Parts x={100} y={330} gap={22} parts={[
        [<Tile key="a" s={150} />, w('subtracts')],
        [<span key="s" style={{ fontSize: 80, fontWeight: 900, color: VIO, alignSelf: 'flex-start', marginLeft: -12 }}>²</span>, w('subtracts')],
        [<Op key="m">−</Op>, w('square')],
        [<Tile key="b" s={150} />, w('square')],
        [<span key="t" style={{ fontSize: 80, fontWeight: 900, color: VIO, alignSelf: 'flex-start', marginLeft: -12 }}>²</span>, w('numbers')],
        [<Op key="e">=</Op>, w('many')],
        [<Op key="q" color={VIO}>?</Op>, w('many')],
      ]} />
      <Grid x={1100} y={250} cell={44} n={100} nums={false} start={w('whole')} />
      <Label x={1320} y={700} start={w('hundred')} size={56}>1 to 100</Label>
      <div style={{ position: 'absolute', left: 1480, top: 200, width: 110, height: 110, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, opacity: ease(f, w('make'), 8), transform: `scale(${Math.min(1.1, pop(f, w('make')))})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 3, 'fifty'), wd(scene, 3, 'seventy-three'), wd(scene, 3, 'seventy-five'), wd(scene, 3, 'seventy-six'), wd(scene, 3, 'hundred')];
  return (
    <>
      <QCard x={60} y={160} w={1800} sz={58} m={[wd(scene, 1, 'whole'), wd(scene, 2, 'squared'), wd(scene, 2, 'whole'), wd(scene, 3, 'zero')]} />
      <ChoiceRow x={960} y={620} center size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <Grid dim={0.45} start={20} />
      <Label x={100} y={170} start={4} center={false} size={60}>What we're hunting for</Label>
      <Tag x={100} y={250} parts={[['one square − another square', w(0, 'one')]]} color={VIO} size={52} end={w(0, 'nine')} />
      <Parts x={100} y={260} gap={30} parts={[
        [<NumTile key="a" n="9" sub="3²" />, w(0, 'nine')],
        [<Op key="m">−</Op>, w(0, 'minus', 1)],
        [<NumTile key="b" n="4" sub="2²" />, w(0, 'four')],
        [<Op key="e">=</Op>, w(0, 'which')],
        [<span key="r" style={{ fontSize: 110, fontWeight: 900, color: OK }}>5</span>, w(0, 'five')],
      ]} />
      <Parts x={100} y={560} gap={30} parts={[
        [<NumTile key="a" n="16" />, w(1, 'sixteen')],
        [<Op key="m">−</Op>, w(1, 'minus')],
        [<NumTile key="b" n="0" />, w(1, 'zero', 1)],
        [<Op key="e">=</Op>, w(1, 'zero', 1) + 8],
        [<span key="r" style={{ fontSize: 110, fontWeight: 900, color: OK }}>16</span>, w(1, 'zero', 1) + 14],
      ]} />
      <Tag x={100} y={745} parts={[['0 is a square (0²)', w(1, 'zero')]]} color={VIO} size={52} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={170} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: gaps between squares ----------
const Gaps: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const starts = [w(0, 'zero'), w(0, 'one'), w(0, 'four'), w(0, 'nine'), w(0, 'sixteen'), w(0, 'twenty-five')];
  const odds: Layer = { test: odd, kind: 'fill', color: GRN, at: (_n, k) => w(3, 'odd') + k * 1.3 };
  return (
    <>
      <Squares starts={starts} dotsAt={w(0, 'and')} />
      {/* L2: neighbour gaps */}
      <Arc k={0} d={110} start={w(1, 'one')} color={GRN} />
      <Arc k={1} d={110} start={w(1, 'four')} color={GRN} />
      <Arc k={2} d={110} start={w(1, 'nine')} color={GRN} />
      <Arc k={3} d={110} start={w(2, 'seven') - 6} color={GRN} />
      <ArcLabel x={(CXs(0) + CXs(1)) / 2} y={175} start={w(1, 'one', 1)} color={GRN}>1</ArcLabel>
      <ArcLabel x={(CXs(1) + CXs(2)) / 2} y={175} start={w(1, 'three')} color={GRN}>3</ArcLabel>
      <ArcLabel x={(CXs(2) + CXs(3)) / 2} y={175} start={w(1, 'five')} color={GRN}>5</ArcLabel>
      <ArcLabel x={(CXs(3) + CXs(4)) / 2} y={175} start={w(2, 'seven')} color={GRN}>7</ArcLabel>
      <Parts x={100} y={540} end={L3} lastColor={GRN} parts={[[T`1 - 0 =`, w(1, 'one')], [T`1`, w(1, 'one', 1)]]} />
      <Parts x={100} y={616} end={L3} lastColor={GRN} parts={[[T`4 - 1 =`, w(1, 'four')], [T`3`, w(1, 'three')]]} />
      <Parts x={100} y={692} end={L3} lastColor={GRN} parts={[[T`9 - 4 =`, w(1, 'nine')], [T`5`, w(1, 'five')]]} />
      {/* L3 */}
      <Tag x={100} y={520} parts={[['every odd number', w(2, 'every')]]} color={GRN} size={56} />
      {/* L4 */}
      <Grid start={L4 + 4} layers={[odds]} />
      <Tag x={100} y={625} parts={[['50', w(3, 'fifty')], [' odd', w(3, 'odd')]]} color={GRN} soft={false} size={56} />
      <Parts x={100} y={730} parts={[[T`99 =`, w(3, 'ninety-nine', 1)], [T`50^2`, w(3, 'fifty', 1)], [T`-\;49^2`, w(3, 'forty-nine')]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: skip one ----------
const Skip: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const starts = [-50, -50, -50, -50, -50, -50];
  const mult: Layer = { test: m4, kind: 'fill', color: VIO, at: (_n, k) => w(2, 'multiples') + k * 3.2 };
  const hopS = (word: string, nth = 0) => w(1, word, nth);
  return (
    <>
      <Squares starts={starts} dotsAt={-50} labels={false} />
      <Grid start={-20} layers={[BASE_ODD, mult]} />
      {/* L1: arcs below skip one chip */}
      <Arc k={0} span={2} below d={100} start={w(0, 'four')} color={VIO} end={L4} />
      <Arc k={1} span={2} below d={170} start={w(0, 'nine')} color={VIO} end={L4} />
      <Arc k={2} span={2} below d={100} start={w(0, 'sixteen')} color={VIO} end={L4} />
      <ArcLabel x={CXs(1)} y={520} start={w(0, 'four', 1)} color={VIO} end={L4}>4</ArcLabel>
      <ArcLabel x={CXs(2)} y={520} start={w(0, 'eight')} color={VIO} end={L4}>8</ArcLabel>
      <ArcLabel x={CXs(3)} y={520} start={w(0, 'twelve')} color={VIO} end={L4}>12</ArcLabel>
      <Parts x={100} y={610} end={L2} lastColor={VIO} parts={[[T`4 - 0 =`, w(0, 'four')], [T`4`, w(0, 'four', 1)]]} />
      <Parts x={100} y={676} end={L2} lastColor={VIO} parts={[[T`9 - 1 =`, w(0, 'nine')], [T`8`, w(0, 'eight')]]} />
      <Parts x={100} y={742} end={L2} lastColor={VIO} parts={[[T`16 - 4 =`, w(0, 'sixteen')], [T`12`, w(0, 'twelve')]]} />
      {/* L2: +4 hops */}
      <Win from={L2} to={L3}>
        <Parts x={100} y={610} gap={18} size={72} parts={[
          [<span key="a" style={{ fontSize: 72, fontWeight: 900, color: VIO }}>4</span>, hopS('these')],
          [<span key="h1" style={{ fontSize: 52, fontWeight: 900, color: VIO }}>+4 →</span>, hopS('four')],
          [<span key="b" style={{ fontSize: 72, fontWeight: 900, color: VIO }}>8</span>, hopS('each')],
          [<span key="h2" style={{ fontSize: 52, fontWeight: 900, color: VIO }}>+4 →</span>, hopS('time')],
          [<span key="c" style={{ fontSize: 72, fontWeight: 900, color: VIO }}>12</span>, hopS('time') + 8],
          [<span key="d" style={{ fontSize: 72, fontWeight: 900, color: MET }}>…</span>, hopS('so')],
        ]} />
        <Tag x={100} y={730} parts={[['every multiple of ', hopS('every')], ['4', hopS('four', 1)]]} color={VIO} soft={false} size={56} />
      </Win>
      {/* L3 */}
      <Parts x={100} y={610} end={L4} lastColor={VIO} parts={[[T`100 =`, w(2, 'hundred')], [T`26^2`, w(2, 'twenty-six')], [T`-\;24^2`, w(2, 'twenty-four')]]} />
      <Tag x={100} y={720} end={L4} parts={[['25', w(2, 'twenty-five')], [' multiples of ', w(2, 'multiples')], ['4', w(2, 'four')]]} color={VIO} soft={false} size={56} />
      <Tag x={760} y={720} end={L4} parts={[['4 to 100', w(2, 'from')]]} color={VIO} size={52} />
      {/* L4 */}
      <Parts x={100} y={560} size={72} parts={[[T`50\;+`, w(3, 'fifty')], [T`25 =`, w(3, 'twenty-five')], [T`75`, w(3, 'seventy-five')]]} lastColor={OK} />
      <Tag x={100} y={690} parts={[['work for sure', w(3, 'work')]]} color={OK} soft={false} size={56} />
    </>
  );
};

// ---------- solution 1: the rest never work ----------
const Never: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const ring: Layer = { test: r2, kind: 'ring', color: RED, at: (_n, k) => w(0, 'left') + k * 2 };
  const strike: Layer = { test: r2, kind: 'strike', at: (_n, k) => w(4, 'those') + k * 2 };
  const end7 = lineEnd(scene, 6);
  return (
    <>
      <Grid start={-20} layers={[BASE_ODD, BASE_M4, ring, strike]} />
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <Parts x={100} y={300} size={72} gap={10} parts={[[T`2,`, w(0, 'two')], [T`6,`, w(0, 'six')], [T`10,`, w(0, 'ten')], [T`14,`, w(0, 'fourteen')], [T`\dots`, w(0, 'fourteen') + 22], [<span key="q" style={{ color: RED, fontSize: 72, fontWeight: 900 }}>?</span>, w(0, 'can')]]} />
        <Tag x={100} y={430} parts={[['2 more than a multiple of 4', w(0, 'each')]]} color={RED} size={52} />
      </Win>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        <Parts x={100} y={300} size={64} gap={14} parts={[
          [T`${AB2} =`, w(1, 'square')],
          [<span key="d" style={{ position: 'relative', display: 'inline-block' }}><Tex tex={T`(${a_} - ${b_})`} size={64} /><span style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: VIO }}>difference</span></span>, w(1, 'difference')],
          [T`\times`, w(1, 'times')],
          [<span key="s" style={{ position: 'relative', display: 'inline-block' }}><Tex tex={T`(${a_} + ${b_})`} size={64} /><span style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: GRN }}>sum</span></span>, w(1, 'sum')],
        ]} />
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <Parts x={100} y={300} size={64} gap={14} parts={[[T`(${a_} + ${b_})`, w(2, 'sum')], [T`\;-\;(${a_} - ${b_})`, w(2, 'difference')], [T`= 2${b_}`, w(2, 'twice')]]} />
        <Tag x={100} y={450} parts={[['gap = 2b', w(2, 'apart')]]} color={VIO} size={56} />
        <Tag x={100} y={570} parts={[['both odd, or both even', w(2, 'match')]]} color={GRN} soft={false} size={56} />
      </Win>
      {/* L4 */}
      <Win from={L(3)} to={L(4)}>
        <Parts x={100} y={280} size={60} gap={14} parts={[[T`\text{odd} \times \text{odd} =`, w(3, 'odd')], [T`\text{odd}`, w(3, 'odd', 1)]]} lastColor={GRN} />
        <Parts x={100} y={410} size={60} gap={14} parts={[[T`(2 \times \square) \times (2 \times \square) =`, w(3, 'two')], [T`4 \times \square \times \square`, w(3, 'four')]]} lastColor={VIO} />
        <Tag x={100} y={560} parts={[['multiple of ', w(3, 'multiple')], ['4', w(3, 'four')]]} color={VIO} soft={false} size={56} />
      </Win>
      {/* L5 */}
      <Win from={L(4)} to={L(5)}>
        <Tag x={100} y={300} parts={[['never ', w(4, 'never')], ['2', w(4, 'two')], [' more than a multiple of ', w(4, 'more')], ['4', w(4, 'four')]]} color={RED} size={52} />
        <Tag x={100} y={430} parts={[['25', w(4, 'twenty-five')], [" can't be made", w(4, "can't")]]} color={RED} soft={false} size={60} />
      </Win>
      {/* L6, L7 */}
      <Win from={L(5)} to={INF}>
        {[[GRN, '50', ' odd'], [VIO, '25', ' multiples of 4'], [RED, '25', " can't be made"]].map(([c, n, t], i) => (
          <div key={i} style={{ position: 'absolute', left: 100, top: 190 + i * 76, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900 }}>
            <div style={{ width: 54, height: 54, borderRadius: 12, background: c, flexShrink: 0 }} />
            <span style={{ whiteSpace: 'nowrap' }}>{n}{t}</span>
          </div>
        ))}
        <ChoiceRow x={100} y={480} size={52} start={L(5)} greenAt={L(6)} />
      </Win>
      <Badge x={620} y={720} value="75" start={L(6)} />
      <Confetti x={620} y={720} start={L(6)} seed={5} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2: leftovers after dividing by four ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const shells = w(0, 'look');
  const ring: Layer = { test: r2, kind: 'ring', color: RED, at: () => -50 };
  const strike: Layer = { test: r2, kind: 'strike', at: () => -50 };
  const cardsEnd = L(4);
  const f = useCurrentFrame();
  return (
    <>
      {/* L1: header */}
      <Label x={960} y={185} start={w(0, 'divide')} end={L(4)} size={60}>square ÷ <span style={{ color: VIO }}>4</span> → leftover?</Label>
      <Card x={60} y={285} w={880} h={440} start={shells} end={cardsEnd} color={VIO} />
      <Card x={980} y={285} w={880} h={440} start={shells} end={cardsEnd} color={VIO} />
      <Label x={500} y={300} start={w(1, 'even')} end={cardsEnd} color={VIO}>even squares</Label>
      <Label x={1420} y={300} start={w(2, 'odd')} end={cardsEnd} color={GRN}>odd squares</Label>
      {/* L2: even column */}
      <Parts x={110} y={420} size={60} gap={4} end={cardsEnd} parts={[[T`(2 \times \square)`, w(1, 'two')], [T`^2 =`, w(1, 'square')], [T`4 \times \square^2`, w(1, 'four')]]} />
      <Tag x={110} y={590} end={cardsEnd} parts={[['left over: ', w(1, 'nothing')], ['0', w(1, 'nothing') + 12]]} color={VIO} soft={false} size={56} />
      {/* L3: odd column */}
      <Parts x={1030} y={410} size={60} end={cardsEnd} parts={[[T`9 =`, w(2, 'nine')], [T`8\;+\;`, w(2, 'eight')], [T`1`, w(2, 'one', 1)]]} />
      <Parts x={1030} y={500} size={60} end={cardsEnd} parts={[[T`25 =`, w(2, 'twenty-five')], [T`24\;+\;`, w(2, 'twenty-four')], [T`1`, w(2, 'one', 2)]]} />
      <Tag x={1030} y={590} end={cardsEnd} parts={[['left over: ', w(2, 'one', 2) - 4], ['1', w(2, 'one', 2) + 4]]} color={GRN} soft={false} size={56} />
      {/* L4: summary */}
      <Tag x={960} y={745} center end={cardsEnd} parts={[['every square: ', w(3, 'every')], ['a multiple of ', w(3, 'multiple')], ['4', w(3, 'four')], [', or ', w(3, 'or')], ['1', w(3, 'one')], [' more', w(3, 'more')]]} color={VIO} size={52} />
      {/* L5: 2 x 2 table */}
      <Win from={L(4)} to={L(5)}>
        <Label x={960} y={175} start={L(4) + 2} size={52} color={MET}>leftover − leftover</Label>
        {[
          [60, 255, '0 - 0', 'multiple of 4', 'multiple', 0, VIO],
          [920, 255, '1 - 1', 'multiple of 4', 'multiple', 0, VIO],
          [60, 445, '1 - 0', '1 more', 'one', 0, AMB],
          [920, 445, '0 - 1', '1 less', 'one', 1, AMB],
        ].map(([x, y, tex, tag, word, nth, col], i) => {
          const s = w(4, word as string, nth as number) + (i === 1 ? 6 : 0);
          return (
            <div key={i}>
              <Card x={x as number} y={y as number} w={820} h={160} start={s} color={col as string} />
              <Eq x={(x as number) + 40} y={(y as number) + 38} start={s + 2} tex={tex as string} size={64} />
              <Label x={(x as number) + 330} y={(y as number) + 46} start={s + 6} size={52} color={col as string} center={false}>→ {tag}</Label>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%) rotate(-4deg)', whiteSpace: 'nowrap', border: `8px solid ${RED}`, borderRadius: 24, background: '#fff', color: RED, fontSize: 84, fontWeight: 900, padding: '4px 40px', opacity: ease(f, w(4, 'never'), 8) }}>never 2 more!</div>
      </Win>
      {/* L6, L7 */}
      <Grid start={L(5)} layers={[BASE_ODD, BASE_M4, ring, strike]} />
      <Win from={L(5)} to={L(6)}>
        <Tag x={100} y={230} parts={[['25', w(5, 'twenty-five')], [' numbers', w(5, 'numbers')]]} color={RED} soft={false} size={56} />
        <Tag x={100} y={350} parts={[['2', w(5, 'two')], [' more than a multiple of ', w(5, 'more')], ['4', w(5, 'four')]]} color={RED} size={52} />
        <Parts x={100} y={500} size={72} parts={[[T`100\;-`, w(5, 'hundred', 1)], [T`25 =`, w(5, 'twenty-five', 1)], [T`75`, w(5, 'seventy-five')]]} lastColor={OK} />
      </Win>
      <Win from={L(6)} to={INF}>
        <Tag x={100} y={260} parts={[['When to use it', w(6, 'when')]]} color={VIO} soft={false} size={56} />
        <Tag x={100} y={400} parts={[['rule numbers out fast', w(6, 'rule')]]} color={RED} size={56} />
        <Tag x={100} y={540} parts={[['the gaps still show the rest work', w(6, 'the', 1)]]} color={GRN} size={52} />
      </Win>
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const vals = ['50', '73', '76', '100'];
  const starts = [w(0, 'fifty'), w(2, 'seventy-three'), w(4, 'seventy-six'), w(6, 'hundred')];
  const act: [number, number][] = [[0, L(2)], [L(2), L(4)], [L(4), L(6)], [L(6), INF]];
  const xs = [100, 270, 440, 610];
  const f = useCurrentFrame();
  const odds: Layer = { test: odd, kind: 'fill', color: GRN, at: (_n, k) => w(0, 'odd') + k * 1.2 };
  const mult: Layer = { test: m4, kind: 'fill', color: VIO, at: (_n, k) => w(1, 'four') + k * 2.2 };
  const not14 = (n: number) => n !== 1 && n !== 4;
  const odd73: Layer = { test: (n) => odd(n) && not14(n), kind: 'fill', color: GRN, at: (_n, k) => L(2) + 30 + k };
  const m473: Layer = { test: (n) => m4(n) && not14(n), kind: 'fill', color: VIO, at: (_n, k) => L(2) + 30 + k };
  const g1 = w(3, 'one', 1), g4 = w(3, 'four', 1);
  const q14: Layer = { test: (n) => n === 1 || n === 4, kind: 'q', at: (n) => (n === 1 ? w(3, 'one') : w(3, 'four')), end: (n) => (n === 1 ? g1 : g4) };
  const g14: Layer = { test: (n) => n === 1 || n === 4, kind: 'fill', color: OK, at: (n) => (n === 1 ? g1 : g4) };
  return (
    <>
      {vals.map((v, i) => {
        if (f < starts[i]) return null;
        const on = f >= act[i][0] && f < act[i][1];
        return (
          <div key={v} style={{ position: 'absolute', left: xs[i], top: 170, background: on ? RED : '#fff', color: on ? '#fff' : RED, border: `4px solid ${RED}`, borderRadius: 999, padding: '2px 30px', fontSize: 56, fontWeight: 900, opacity: (on ? 1 : 0.4) * ease(f, starts[i], 8), transform: `scale(${Math.min(1.1, pop(f, starts[i]))})` }}>{v}</div>
        );
      })}
      {/* card 50 */}
      <Win from={0} to={L(2)}>
        <Card x={60} y={265} w={1080} h={560} start={0} />
        <Tag x={110} y={310} parts={[['odd only', w(0, 'odd')]]} color={RED} size={56} />
        <Label x={110} y={420} start={w(0, 'gaps')} center={false} size={50} color={C.ink} weight={800}>gaps between neighbor squares</Label>
        <Parts x={110} y={500} size={60} end={INF} parts={[[T`9 - 1 =`, w(1, 'nine')], [T`8`, w(1, 'eight')]]} lastColor={VIO} />
        <Tag x={110} y={610} parts={[['multiples of ', w(1, 'multiples')], ['4', w(1, 'four')]]} color={VIO} size={52} />
        <Tag x={110} y={695} parts={[['forgotten!', w(1, 'too')]]} color={RED} soft={false} size={56} />
      </Win>
      <Grid start={w(0, 'odd') - 4} end={L(2)} layers={[odds, mult]} />
      {/* card 73 */}
      <Win from={L(2)} to={L(4)}>
        <Card x={60} y={265} w={1080} h={560} start={L(2)} />
        <Tag x={110} y={310} parts={[["if 0 isn't allowed as the smaller square", w(2, 'zero')]]} color={RED} size={48} />
        <Parts x={110} y={440} size={64} end={INF} parts={[[T`1 =`, g1 - 4], [T`1 - 0`, g1 + 4]]} lastColor={OK} />
        <Parts x={110} y={560} size={64} end={INF} parts={[[T`4 =`, g4 - 4], [T`4 - 0`, g4 + 4]]} lastColor={OK} />
      </Win>
      <Grid start={L(2) + 20} end={L(4)} layers={[odd73, m473, q14, g14]} />
      {/* card 76 */}
      <Win from={L(4)} to={L(6)}>
        <Card x={60} y={265} w={1800} h={560} start={L(4)} />
        <Label x={110} y={310} start={w(4, 'four')} center={false} size={52} weight={800}>multiples of 4 from 0</Label>
        <Parts x={110} y={400} size={72} gap={10} parts={[[T`0,`, w(4, 'zero')], [T`4,`, w(4, 'zero') + 8], [T`8,`, w(4, 'zero') + 16], [T`\dots`, w(4, 'zero') + 24]]} lastColor={VIO} />
        <Tag x={800} y={410} parts={[['26', w(4, 'twenty-six')], [' of them', w(4, 'of', 1)]]} color={VIO} soft={false} size={56} />
        <Parts x={110} y={560} size={72} parts={[[T`50\;+`, w(5, 'fifty')], [T`26 =`, w(5, 'twenty-six')], [T`76`, w(5, 'seventy-six')]]} lastColor={RED} />
        <Tag x={110} y={690} parts={[["0 isn't between ", w(5, 'zero')], ['1', w(5, 'one')], [' and ', w(5, 'and')], ['100', w(5, 'hundred')]]} color={RED} size={52} />
      </Win>
      {/* card 100 */}
      <Win from={L(6)} to={L(7)}>
        <Card x={60} y={265} w={1800} h={560} start={L(6)} />
        <Label x={110} y={320} start={L(6) + 4} center={false} size={80}>all 100?</Label>
        <Parts x={110} y={480} size={72} gap={12} parts={[[T`2 = \square^2 - \square^2`, w(6, 'two')], [<span key="q" style={{ fontSize: 72, fontWeight: 900, color: RED }}>?</span>, w(6, 'two') + 10]]} />
        <Tag x={110} y={640} parts={[['no two squares are ', w(6, 'no')], ['2', w(6, 'two', 2)], [' apart', w(6, 'apart')]]} color={RED} size={56} />
        {f >= w(6, 'apart') && (
          <div style={{ position: 'absolute', left: 620, top: 470, width: 90, height: 90, opacity: ease(f, w(6, 'apart'), 8), transform: `scale(${Math.min(1.1, pop(f, w(6, 'apart')))})` }}>
            <div style={{ position: 'absolute', left: 0, top: 38, width: 90, height: 14, borderRadius: 7, background: RED, transform: 'rotate(45deg)' }} />
            <div style={{ position: 'absolute', left: 0, top: 38, width: 90, height: 14, borderRadius: 7, background: RED, transform: 'rotate(-45deg)' }} />
          </div>
        )}
      </Win>
      {/* card 6 */}
      <Win from={L(7)} to={INF}>
        <Card x={60} y={265} w={1800} h={560} start={L(7)} />
        <Parts x={110} y={320} size={80} parts={[[T`1 \times 6`, w(7, 'one')]]} />
        <Tag x={700} y={335} parts={[['odd + even', w(7, 'mix')]]} color={RED} size={56} />
        <Parts x={110} y={500} size={80} parts={[[T`2 \times 3`, w(7, 'two')]]} />
        <Tag x={700} y={515} parts={[['odd + even', w(7, 'mix') + 8]]} color={RED} size={56} />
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
      <QCardV x={160} y={300} w={1600} sz={64} m={[w(0, 'one', 0), w(1, 'squared'), w(1, 'zero')]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCardV w={1240} sz={52} y={200} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const odds: Layer = { test: odd, kind: 'fill', color: GRN, at: (_n, k) => w(0, 'one') + k * 2 };
  const mult: Layer = { test: m4, kind: 'fill', color: VIO, at: (_n, k) => w(1, 'four') + k * 3 };
  const r2l: Layer = { test: r2, kind: 'ring', color: RED, at: (n, k) => (n === 2 ? w(2, 'two') : n === 6 ? w(2, 'six') : n === 50 ? w(2, 'fifty') : w(2, 'rest') + 80 + k * 2) };
  const r2s: Layer = { test: r2, kind: 'strike', at: (n, k) => (n === 2 ? w(2, 'two') + 6 : n === 6 ? w(2, 'six') + 6 : n === 50 ? w(2, 'fifty') + 6 : w(2, 'rest') + 86 + k * 2) };
  const end5 = lineEnd(scene, 4);
  return (
    <>
      <Grid x={1060} y={200} cell={76} n={50} fs={34} start={2} layers={[odds, mult, r2l, r2s]} />
      <Parts x={100} y={230} size={56} gap={14} parts={[[<span key="a" style={{ fontSize: 56, fontWeight: 900, color: GRN }}>odd: 1 to 49</span>, w(0, 'one')], [T`\to 25`, w(0, 'twenty-five')]]} lastColor={GRN} />
      <Parts x={100} y={350} size={56} gap={14} parts={[[<span key="a" style={{ fontSize: 56, fontWeight: 900, color: VIO }}>multiples of 4: 4 to 48</span>, w(1, 'four')], [T`\to 12`, w(1, 'twelve')]]} lastColor={VIO} />
      <Parts x={100} y={470} size={64} parts={[[T`2,`, w(2,'two')], [T`6,`, w(2,'six')], [T`\dots,`, w(2,'six')+6], [T`50`, w(2,'fifty')]]} lastColor={RED} />
      <Tag x={100} y={570} parts={[['2', w(2, 'two')], [' more than a multiple of ', w(2, 'more')], ['4', w(2, 'four')]]} color={RED} size={52} end={L(3)} />
      <Parts x={100} y={690} size={72} parts={[[T`25\;+`, w(3, 'twenty-five')], [T`12 =`, w(3, 'twelve')], [<span key="q" style={{ fontSize: 72, fontWeight: 900, color: VIO }}>?</span>, w(3, 'count')]]} />
      <Badge x={1440} y={715} value="37" start={L(4)} />
      <Confetti x={1440} y={715} start={L(4)} seed={9} />
      <Chime start={end5} />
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
        <Parts x={960} y={330} center size={84} gap={30} parts={[[T`${a_} - ${b_}`, w(0, 'difference')], [<span key="a" style={{ fontSize: 60, fontWeight: 900 }}>and</span>, w(0, 'sum') - 4], [T`${a_} + ${b_}`, w(0, 'sum')]]} />
        <Tag x={960} y={520} center parts={[['both odd, or both even', w(0, 'both')]]} color={GRN} soft={false} size={64} />
      </Win>
      <Win from={L(1)} to={INF}>
        <Parts x={960} y={210} center size={84} parts={[[T`${AB2}`, w(1, 'square')]]} />
        <Tag x={960} y={360} center parts={[['is never ', w(1, 'never')], ['2', w(1, 'two')], [' more than a multiple of ', w(1, 'more')], ['4', w(1, 'four')]]} color={RED} size={56} />
        <Tag x={960} y={520} center parts={[['Every other whole number can be made', w(2, 'every')]]} color={GRN} soft={false} size={58} />
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="Have fun squaring off!" />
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): two square tiles above a flat 1-100 grid. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Guess the', <span key="u" style={{ color: VIO }}>Count!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <Tile s={120} />
        <span style={{ fontSize: 64, fontWeight: 900, color: VIO, marginTop: -6 }}>²</span>
        <span style={{ fontSize: 96, fontWeight: 900, lineHeight: '110px', color: C.ink }}>−</span>
        <Tile s={120} />
        <span style={{ fontSize: 64, fontWeight: 900, color: VIO, marginTop: -6 }}>²</span>
      </div>
      <div style={{ position: 'relative', width: 480, height: 480 }}>
        <Grid x={0} y={0} cell={48} n={100} nums={false} start={-20} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
