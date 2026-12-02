import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-fence-speed-swap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const YEL = '#f6c744';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" not in line ${i} of ${s.id}`);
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pulse?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, pulse = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start) * (pulse ? 1 + 0.05 * Math.sin((f - start) / 4) : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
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

const XMark: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: p }} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <line x1={w * 0.1} y1={h * 0.1} x2={w * 0.9} y2={h * 0.9} stroke={RED} strokeWidth={12} strokeLinecap="round" />
      <line x1={w * 0.9} y1={h * 0.1} x2={w * 0.1} y2={h * 0.9} stroke={RED} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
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

const AnswerBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 999, padding: '6px 64px', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** Shows `a` until `at`, then `b` (KaTeX). */
const SwapTex: React.FC<{ a: string; b: string; at: number; size?: number }> = ({ a, b, at: t, size = 64 }) => {
  const f = useCurrentFrame();
  return <Tex tex={f < t ? a : b} size={size} />;
};

// ---------- figures ----------
/** n pickets with two rails; picket i turns yellow at frame paint[i]. */
const Fence: React.FC<{ x: number; y: number; w: number; h: number; n?: number; paint?: number[]; start?: number; end?: number; tints?: Record<number, string> }> = ({
  x, y, w, h, n = 10, paint = [], start = 0, end = INF, tints = {},
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pitch = w / n;
  const pw = pitch * 0.68;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {[0.32, 0.7].map((r) => (
        <div key={r} style={{ position: 'absolute', left: -6, top: h * r, width: w + 12, height: Math.max(8, h * 0.08), borderRadius: 5, background: '#b98b5b' }} />
      ))}
      {range(n).map((i) => {
        const painted = f >= (paint[i] ?? INF);
        return (
          <div key={i} style={{ position: 'absolute', left: i * pitch + (pitch - pw) / 2, top: 0, width: pw, height: h, boxSizing: 'border-box', borderRadius: `${pw / 2}px ${pw / 2}px 3px 3px`,
            background: tints[i] ?? (painted ? YEL : '#fff'), border: `${Math.max(2, h * 0.03)}px solid ${painted ? '#e0a91d' : '#cdd3e2'}` }} />
        );
      })}
    </div>
  );
};

const Avatar: React.FC<{ x: number; y: number; r: number; color: string; name: string; start?: number; nameSize?: number }> = ({ x, y, r, color, name, start = 0, nameSize = 48 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, textAlign: 'center', transform: `scale(${p})`, transformOrigin: '50% 50%' }}>
      <div style={{ width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, r * 1.0), fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{name[0]}</div>
      <div style={{ position: 'absolute', left: '50%', top: 2 * r + 6, transform: 'translateX(-50%)', fontSize: nameSize, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{name}</div>
    </div>
  );
};

const Shed: React.FC<{ x: number; y: number; s: number; start?: number }> = ({ x, y, s, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }} width={300 * s} height={260 * s} viewBox="0 0 300 260">
      <rect x={30} y={110} width={240} height={140} rx={8} fill="#fff" stroke="#b98b5b" strokeWidth={10} />
      <polygon points="10,120 150,20 290,120" fill="#e9c9a2" stroke="#b98b5b" strokeWidth={10} strokeLinejoin="round" />
      <rect x={120} y={160} width={60} height={90} rx={6} fill="#b98b5b" />
    </svg>
  );
};

/** A block (or a piece of one): 44 px tall; may slide/resize at `to.at` and change colour at `c2.at`. */
type Bk = { x: number; y: number; w?: number; c: string; s: number; e?: number; to?: { x: number; y: number; w?: number; at: number }; c2?: { c: string; at: number } };
const Blocks: React.FC<{ items: Bk[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((b, i) => {
        const e = b.e ?? INF;
        if (f < b.s || f >= e) return null;
        const m = b.to ? ease(f, b.to.at, 16) : 0;
        const w0 = b.w ?? 44;
        const x = b.x + (b.to ? (b.to.x - b.x) * m : 0);
        const y = b.y + (b.to ? (b.to.y - b.y) * m : 0);
        const w = w0 + (b.to && b.to.w !== undefined ? (b.to.w - w0) * m : 0);
        const t2 = b.c2 ? ease(f, b.c2.at, 12) : 0;
        const op = ease(f, b.s, 6) * (1 - ease(f, e - 8, 8));
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: 44, borderRadius: 8, boxSizing: 'border-box', opacity: op, overflow: 'hidden', border: '2px solid rgba(255,255,255,0.85)', boxShadow: '0 2px 6px rgba(30,40,80,0.18)' }}>
            <div style={{ position: 'absolute', inset: 0, background: b.c, opacity: 1 - t2 }} />
            {b.c2 && <div style={{ position: 'absolute', inset: 0, background: b.c2.c, opacity: t2 }} />}
          </div>
        );
      })}
    </>
  );
};
const P = (x0: number, i: number, pitch = 50) => x0 + pitch * i;
/** n pieces (k = 0..n-1) starting at (x0 + pitch*k, y) in a row, each `per` of them merging into one 44 px block j at slot x0 + 50j at frame `at`.
 * The first piece of a group widens to the whole block; the others slide in and fade out. */
const mergePieces = (n: number, per: number, x0: number, y: number, pitch: number, w0: number, c: string, s: (k: number) => number, at: number, e: number, c2?: Bk['c2']): Bk[] =>
  range(n).map((k) => {
    const j = Math.floor(k / per);
    const first = k % per === 0;
    return {
      x: x0 + pitch * k, y, w: w0, c, s: s(k), e: first ? e : at + 18, c2,
      to: { x: x0 + 50 * j + (first ? 0 : (44 / per) * (k % per)), y, w: first ? 44 : 44 / per, at },
    };
  });

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const AnnQ: React.FC<{ m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => (
  <>
    Ann and Bob can paint a fence {mk(m1, 'together in 12 hours')}. If Ann worked {mk(m2, 'twice as fast')} and Bob worked {mk(m3, 'half as fast')}, they would finish in {mk(m4, '8 hours')}. How many hours would {mk(m5, 'Ann take alone')}?
  </>
);
const MiloQ: React.FC = () => (
  <>Milo and Lily can paint a shed together in 12 hours. If Milo worked twice as fast and Lily 1/3 as fast, they&apos;d finish in 9 hours. How many hours would Milo take alone?</>
);
const CHOICES = ['18', '24', '27', '30', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (word: string) => wd(scene, 0, word);
  return (
    <>
      <Fence x={510} y={500} w={900} h={190} paint={range(10).map((i) => (i < 5 ? 0 : INF))} />
      <Avatar x={330} y={580} r={70} color={GRN} name="Ann" />
      <Avatar x={1590} y={580} r={70} color={VIO} name="Bob" />
      <Chip x={330} y={400} center start={w('ann')} color={GRN} size={72}>×2</Chip>
      <Chip x={1590} y={400} center start={w('bob')} color={VIO} size={72}>×1/2</Chip>
      <Chip x={960} y={190} center start={w('four')} color={AMB} soft size={80}>12 h → 8 h</Chip>
      <Chip x={960} y={330} center start={w('sooner')} color={OK} size={64}>−4 h</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['eighteen', 'twenty-four', 'twenty-seven', 'thirty', 'thirty-six'].map((s) => wd(scene, 3, s));
  return (
    <>
      <QCard w={1800} sz={48} y={150}>
        <AnnQ m1={wd(scene, 1, 'together')} m2={wd(scene, 2, 'twice')} m3={wd(scene, 2, 'half')} m4={wd(scene, 2, 'eight')} m5={wd(scene, 3, 'ann')} />
      </QCard>
      <ChoiceRow x={60} y={430} size={52} pulses={pulses} />
      <Fence x={560} y={640} w={800} h={130} paint={range(10).map((i) => (i < 5 ? 0 : INF))} />
      <Avatar x={400} y={700} r={50} color={GRN} name="Ann" />
      <Avatar x={1520} y={700} r={50} color={VIO} name="Bob" />
    </>
  );
};

// ---------- asked ----------
const PlanCard: React.FC<{ x: number; start: number; title: string; titleAt: number; ann: string; annAt: number; bob: string; bobAt: number; hours: string; hoursAt: number }> = ({
  x, start, title, titleAt, ann, annAt, bob, bobAt, hours, hoursAt,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 170, width: 880, height: 500, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, titleAt, 8) }}>{title}</div>
      <Fence x={140} y={120} w={600} h={110} paint={range(10).map(() => INF)} />
      <div style={{ position: 'absolute', left: 40, top: 270, display: 'flex', gap: 24, fontSize: 56, fontWeight: 900 }}>
        <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 30px', opacity: ease(f, annAt, 8), transform: `scale(${pop(f, annAt)})` }}>{ann}</span>
        <span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 30px', opacity: ease(f, bobAt, 8), transform: `scale(${pop(f, bobAt)})` }}>{bob}</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontSize: 80, fontWeight: 900, color: AMB, opacity: ease(f, hoursAt, 8), transform: `scale(${0.9 + 0.1 * pop(f, hoursAt)})` }}>→ {hours}</div>
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <PlanCard x={50} start={wd(scene, 0, 'real')} title="Real plan" titleAt={wd(scene, 0, 'real')} ann="Ann ×1" annAt={wd(scene, 0, 'both')} bob="Bob ×1" bobAt={wd(scene, 0, 'both', 0, 8)} hours="12 h" hoursAt={wd(scene, 0, 'twelve')} />
    <PlanCard x={990} start={wd(scene, 1, 'pretend')} title="Pretend plan" titleAt={wd(scene, 1, 'pretend')} ann="Ann ×2" annAt={wd(scene, 1, 'double')} bob="Bob ×1/2" bobAt={wd(scene, 1, 'half')} hours="8 h" hoursAt={wd(scene, 1, 'eight')} />
    <Chip x={960} y={730} center start={wd(scene, 1, 'find')} color={GRN} size={64}>Ann alone: ? hours</Chip>
  </>
);

// ---------- pauses ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150}><AnnQ /></QCard>
    <ChoiceRow x={60} y={500} size={48} />
    <Fence x={100} y={650} w={640} h={110} paint={range(10).map((i) => (i < 5 ? 0 : INF))} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150}><MiloQ /></QCard>
    <Shed x={100} y={560} s={0.8} />
    <Avatar x={420} y={650} r={48} color={GRN} name="Milo" />
    <Avatar x={640} y={650} r={48} color={VIO} name="Lily" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: trade painting hours ----------
const LX = 60;
const RX = 1020;
const Legend: React.FC<{ y: number; size: number; start: number; end?: number; stack?: boolean }> = ({ y, size, start, end = INF, stack = false }) => {
  const x1 = stack ? 400 : 60, x2 = stack ? 400 : 760, y2 = stack ? y + 110 : y;
  return (
    <Win from={start} to={end}>
      <Blocks items={[{ x: x1, y: y + 6, c: GRN, s: start }, { x: x2, y: y2 + 6, c: VIO, s: start }]} />
      <Label x={x1 + 65} y={y} center={false} start={start} size={size}>= 1 normal hour of Ann</Label>
      <Label x={x2 + 65} y={y2} center={false} start={start} size={size}>= 1 normal hour of Bob</Label>
    </Win>
  );
};
const Trade: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 1);
  const rm = w(5, 'take'); // blocks leave both piles
  const rmG = w(5, 'twelve');
  const rmP = w(5, 'four');
  const items: Bk[] = [];
  // left: 16 green (8 + 8), 4 purple (8 halves merging)
  range(8).forEach((i) => items.push({ x: P(LX, i), y: 240, c: GRN, s: w(1, 'eight') + i * 3, e: rmG + i * 2 }));
  range(8).forEach((i) => items.push({ x: P(LX, i), y: 296, c: GRN, s: w(1, 'double') + i * 2, e: i < 4 ? rmG + 16 + i * 2 : INF }));
  items.push(...mergePieces(8, 2, LX, 380, 50, 22, VIO, (k) => w(2, 'half') + k * 2, w(2, 'four'), rmP + 6));
  // right: 12 green + 12 purple
  range(12).forEach((i) => items.push({ x: P(RX, i), y: 240, c: GRN, s: w(4, 'twelve') + i * 3, e: rmG + i * 2 }));
  range(12).forEach((i) => items.push({ x: P(RX, i), y: 380, c: VIO, s: w(4, 'twelve', 1) + i * 3, e: i < 4 ? rmP + i * 3 : INF }));
  return (
    <>
      <Legend stack y={330} size={64} start={w(0, 'normal')} end={L2} />
      <Legend y={750} size={48} start={L2} />
      <EqSplit x={LX} y={150} size={72} parts={[[W('Pretend plan,'), w(1, 'pretend')], [W('8 h'), w(1, 'eight')]]} />
      <EqSplit x={RX} y={150} size={72} parts={[[W('Real plan,'), w(4, 'real')], [W('12 h'), w(4, 'twelve')]]} />
      <Blocks items={items} />
      <EqSplit x={520} y={262} parts={[[T`8 \times 2 =`, w(1, 'double')], [T`16`, w(1, 'sixteen')]]} end={rm} />
      <EqSplit x={520} y={372} parts={[[T`8 \times \dfrac{1}{2} =`, w(2, 'half')], [T`4`, w(2, 'four')]]} end={rm} />
      <Label x={LX} y={455} center={false} size={56} color={OK} start={w(3, 'fence')} end={rm}>= 1 fence</Label>
      <Label x={RX} y={455} center={false} size={56} color={OK} start={w(4, 'fence')} end={rm}>= 1 fence</Label>
      <Label x={960} y={225} start={w(5, 'fence')} size={140} weight={900} color={AMB}>=</Label>
      {/* aha: what is left */}
      <Win from={w(6, 'same')} to={INF}>
        <div style={{ position: 'absolute', left: LX + 200 - 8, top: 296 - 8, width: 216, height: 60, borderRadius: 14, border: `5px solid ${AMB}` }} />
        <div style={{ position: 'absolute', left: RX + 200 - 8, top: 380 - 8, width: 416, height: 60, borderRadius: 14, border: `5px solid ${AMB}` }} />
      </Win>
      <EqSplit x={960} y={545} center parts={[[gc(T`4\text{ Ann hours}`), w(6, 'four')], [T`=`, w(6, 'do')], [vc(T`8\text{ Bob hours}`), w(6, 'eight')]]} />
      <EqSplit x={960} y={655} center size={70} parts={[[W('Bob: twice as long'), w(7, 'twice')], [W('→ half as fast'), w(7, 'half')]]} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const X0 = 660;
  const moveAt = w(1, 'plus');
  const items: Bk[] = [];
  range(12).forEach((i) => items.push({ x: P(X0, i), y: 260, c: GRN, s: i * 2 }));
  items.push(...mergePieces(12, 2, X0, 350, 50, 44, VIO, (k) => 6 + k * 2, w(0, 'do'), moveAt + 8, { c: GRN, at: w(0, 'six') }));
  range(6).forEach((j) => items.push({ x: P(X0, 12) + 30 + 50 * j, y: 260, c: GRN, s: moveAt + j * 2 }));
  return (
    <>
      <ChoiceRow x={60} y={150} size={52} greenAt={L4 + 4} />
      <Label x={60} y={275} center={false} size={48} color={C.muted} start={4}>Real plan</Label>
      <Blocks items={items} />
      <EqSplit x={960} y={470} center end={L2} parts={[[vc(T`12\text{ Bob hours}`), w(0, 'twelve')], [T`=`, w(0, 'do')], [gc(T`6\text{ Ann hours}`), w(0, 'six')]]} />
      <EqSplit x={960} y={470} center parts={[[T`12 +`, w(1, 'twelve')], [T`6`, w(1, 'six')], [T`= 18`, L4 + 3]]} lastColor={OK} />
      <Label x={P(X0, 12) + 30 + 125} y={318} start={w(1, 'more')} size={52} color={GRN}>6 more</Label>
      <Chip x={960} y={620} center start={L3} end={L4} color={GRN} size={64} pulse>Ann alone: ?</Chip>
      <Confetti x={960} y={900} start={lineEnd(scene, 3)} seed={7} />
      <AnswerBadge x={960} y={690} value="18 hours" start={L4 + 3} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: count the boards ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L8 = at(scene, 7), L9 = at(scene, 8);
  const bundles = range(6).map((k) => w(7, 'six', 0, 0) + k * 5);
  const fcol = (k: number) => (k % 2 === 0 ? '#0cc281' : '#7fe0b8');
  const tints: Record<number, string> = {};
  range(24).forEach((i) => { tints[i] = fcol(Math.floor(i / 4)); });
  const f = useCurrentFrame();
  const shown = bundles.filter((b) => f >= b).length;
  return (
    <>
      <Win from={0} to={L8}>
        <Fence x={60} y={150} w={816} h={110} n={24} start={w(0, 'give')} />
        <Label x={60} y={270} center={false} size={52} color={AMB} start={w(0, 'twenty-four')}>24 boards</Label>
        <EqSplit x={60} y={350} parts={[[T`12`, w(0, 'twelve')], [W('and'), w(0, 'and')], [T`8`, w(0, 'eight')], [W('both go into'), w(0, 'both')], [T`24`, w(0, 'twenty-four', 1)]]} />
        <EqSplit x={60} y={450} parts={[[T`24 \div`, w(1, 'twenty-four')], [T`12`, w(1, 'twelve')], [T`= 2`, w(1, 'two')]]} lastColor={OK} />
        <Label x={440} y={462} center={false} size={48} color={C.muted} start={w(1, 'boards')}>boards/hour, together</Label>
        <EqSplit x={60} y={550} parts={[[T`24 \div`, w(2, 'twenty-four')], [T`8`, w(2, 'eight')], [T`= 3`, w(2, 'three')]]} lastColor={OK} />
        <Label x={440} y={562} center={false} size={48} color={C.muted} start={w(2, 'three')}>boards/hour, pretend plan</Label>
        {/* right column: the two facts */}
        <Label x={1080} y={150} center={false} size={48} start={w(3, "ann's")}><span style={{ color: GRN, fontStyle: 'italic' }}>a</span> = Ann&apos;s boards per hour</Label>
        <Label x={1080} y={212} center={false} size={48} start={w(3, "bob's")}><span style={{ color: VIO, fontStyle: 'italic' }}>b</span> = Bob&apos;s boards per hour</Label>
        <EqSplit x={1080} y={280} parts={[[gc('a'), w(3, "ann's")], [T`+`, w(3, 'plus')], [vc('b'), w(3, "bob's")], [T`= 2`, w(3, 'two')]]} />
        <EqSplit x={1080} y={360} parts={[[T`2` + gc('a'), w(4, 'double')], [T`+`, w(4, 'plus')], [T`\dfrac{${vc('b')}}{2}`, w(4, 'half')], [T`= 3`, w(4, 'three')]]} />
        <Chip x={1640} y={385} start={w(5, 'double')} color={AMB} size={56}>×2</Chip>
        <EqSplit x={1080} y={525} parts={[[T`4` + gc('a'), w(5, 'four')], [T`+`, w(5, 'plus')], [<SwapTex key="s" a={vc('1b')} b={vc('b')} at={w(5, 'equals')} />, w(5, 'one')], [T`= 6`, w(5, 'six')]]} />
        <EqSplit x={1080} y={630} size={60} end={w(6, 'bob')} parts={[[T`4` + gc('a') + T`+` + vc('b') + T`- (` + gc('a') + T`+` + vc('b') + T`)`, w(6, 'take')], [T`= 6 - 2`, w(6, 'first')]]} />
        <EqSplit x={1080} y={630} size={60} parts={[[T`4` + gc('a') + T`+\cancel{` + vc('b') + T`} - (` + gc('a') + T`+\cancel{` + vc('b') + T`})`, w(6, 'bob', 0, -7)], [T`= 6 - 2`, w(6, 'bob', 0, -7)]]} />
        <EqSplit x={1080} y={735} parts={[[T`3` + gc('a'), w(6, 'three')], [T`= 4`, w(6, 'four')]]} lastColor={OK} />
      </Win>
      <Win from={L8} to={L9}>
        <Chip x={960} y={160} center start={w(7, 'four')} color={GRN} soft size={64}>4 boards every 3 hours</Chip>
        <Fence x={288} y={290} w={1344} h={150} n={24} tints={shown > 0 ? Object.fromEntries(range(24).filter((i) => Math.floor(i / 4) < shown).map((i) => [i, tints[i]])) : {}} start={w(7, 'twenty-four')} />
        {bundles.map((b, k) => (
          <Label key={k} x={288 + k * 224 + 112} y={460} start={b} size={48} weight={900} color={GRN}>4 boards</Label>
        ))}
        <Chip x={960} y={545} center start={bundles[0]} color={AMB} size={64}>× {Math.max(1, shown)}</Chip>
        <EqSplit x={960} y={660} center size={80} parts={[[T`6`, w(7, 'six', 1)], [T`\times 3`, w(7, 'times')], [T`= 18`, w(7, 'eighteen')]]} lastColor={OK} />
      </Win>
      <Win from={L9}>
        <div style={{ position: 'absolute', left: 210, top: 330, width: 1500, background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, padding: '28px 40px', boxSizing: 'border-box', textAlign: 'center', fontSize: 60, fontWeight: 900, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, w(8, 'when'), 12) }}>
          <div style={{ color: VIO }}>When trading hours gets messy</div>
          <div style={{ color: C.ink, opacity: ease(f, w(8, 'two'), 10) }}>write one equation per plan</div>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ i: number; letter: string; value: string; shell: number; valueAt: number; active: [number, number]; strike?: number }> = ({ i, letter, value, shell, valueAt, active, strike }) => {
  const f = useCurrentFrame();
  if (f < shell) return null;
  const on = f >= active[0] && f < active[1];
  const x = 60 + i * 455;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 150, width: 420, height: 100, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontSize: 60, fontWeight: 900, color: RED,
        opacity: ease(f, shell, 8) * (on ? 1 : 0.4), transform: `scale(${on ? 1 : 0.96})` }}>
        <span>{letter}</span>
        <span style={{ opacity: ease(f, valueAt, 8) }}>{value}</span>
      </div>
      {strike !== undefined && <Strike x={x + 20} y={190} w={380} start={strike} />}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L3 = at(scene, 2), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const eBlocks: Bk[] = [];
  range(12).forEach((i) => eBlocks.push({ x: P(100, i), y: 520, c: GRN, s: w(1, 'twelve') + i * 2 }));
  range(12).forEach((i) => eBlocks.push({ x: P(100, i), y: 576, w: 22, c: VIO, s: w(1, 'equal') + i * 2 }));
  range(12).forEach((i) => eBlocks.push({ x: P(100, i) + 22, y: 576, w: 22, c: VIO, s: w(1, 'twenty-four') + i * 2 }));
  range(12).forEach((i) => eBlocks.push({ x: P(780, i), y: 576, c: VIO, s: w(1, 'twelve', 1) + i * 2 }));
  return (
    <>
      <TCard i={0} letter="E" value="36" shell={0} valueAt={w(0, 'thirty-six')} active={[0, L3]} strike={w(1, 'bob', 0, 0)} />
      <TCard i={1} letter="B" value="24" shell={L3} valueAt={w(2, 'twenty-four')} active={[L3, L6]} />
      <TCard i={2} letter="C" value="27" shell={L6} valueAt={w(5, 'twenty-seven')} active={[L6, INF]} />
      <TCard i={3} letter="D" value="30" shell={L6} valueAt={w(5, 'thirty')} active={[L6, INF]} />
      {/* E: Bob alone */}
      <Win from={0} to={L3}>
        <Chip x={960} y={268} center start={w(0, "bob's")} color={VIO} soft size={64}>Bob alone, not Ann</Chip>
        <EqSplit x={100} y={400} parts={[[gc(T`12\text{ Ann hours}`), w(1, 'twelve')], [T`=`, w(1, 'equal')], [vc(T`24\text{ Bob hours}`), w(1, 'twenty-four')]]} />
        <Blocks items={eBlocks} />
        <EqSplit x={100} y={665} parts={[[T`24 +`, w(1, 'add')], [T`12`, w(1, 'twelve', 1)], [vc(T`= 36`), w(1, 'thirty-six')]]} />
      </Win>
      {/* B: same speed */}
      <Win from={L3} to={L6}>
        <EqSplit x={100} y={290} parts={[[T`12 \times 2 = 24`, w(2, 'twelve')]]} />
        <Strike x={90} y={335} w={420} start={w(4, 'three')} />
        <Chip x={640} y={290} start={w(2, 'same')} color={VIO} soft size={48}>same speed?</Chip>
        <Avatar x={200} y={470} r={48} color={GRN} name="Ann" start={w(3, 'equal')} />
        <Chip x={290} y={445} start={w(3, 'one')} color={GRN} soft size={48}>1 board an hour</Chip>
        <Avatar x={1020} y={470} r={48} color={VIO} name="Bob" start={w(3, 'equal')} />
        <Chip x={1110} y={445} start={w(3, 'one', 0, 8)} color={VIO} soft size={48}>1 board an hour</Chip>
        <EqSplit x={100} y={650} parts={[[T`2 +`, w(4, 'two')], [T`\dfrac{1}{2} =`, w(4, 'one')], [T`2\text{ and a half}`, w(4, 'two', 1)]]} />
        <Chip x={1040} y={650} start={w(4, 'not')} color={RED} size={64}>≠ 3</Chip>
      </Win>
      {/* C and D: the bar */}
      <Win from={L6}>
        <Chip x={960} y={285} center start={w(5, 'would')} color={RED} soft size={64}>27 or 30 → Ann slower</Chip>
      </Win>
      <Win from={L7} to={L8}>
        <Label x={360} y={420} center={false} size={52} start={w(6, 'twelve')} color={C.muted}>fence painted in 12 h</Label>
        <div style={{ position: 'absolute', left: 360, top: 500, width: 1200, height: 80, borderRadius: 16, background: '#eef0f6', border: `4px solid ${C.line}` }} />
        <Seg x={360} y={500} w={480} h={80} color={GRN} start={w(6, 'less')} />
        <Seg x={840} y={500} w={720} h={80} color={VIO} start={w(6, 'more')} />
        <Label x={600} y={600} size={52} color={GRN} start={w(6, 'less')}>{'< half'}</Label>
        <Label x={1200} y={600} size={52} color={VIO} start={w(6, 'more')}>{'> half'}</Label>
      </Win>
      <Win from={L8}>
        <Label x={360} y={420} center={false} size={52} start={0} color={C.muted}>fence painted in 12 h</Label>
        <div style={{ position: 'absolute', left: 360, top: 500, width: 1200, height: 80, borderRadius: 16, background: '#eef0f6', border: `4px solid ${C.line}` }} />
        <Seg x={360} y={500} w={800} h={80} color={GRN} start={w(7, 'two')} />
        <Seg x={1160} y={500} w={400} h={80} color={VIO} start={w(7, 'one')} />
        <Label x={760} y={600} size={56} start={w(7, 'two')}><Tex tex={gc(T`\text{Ann }\dfrac{2}{3}`)} size={64} /></Label>
        <Label x={1360} y={600} size={56} start={w(7, 'one')}><Tex tex={vc(T`\text{Bob }\dfrac{1}{3}`)} size={64} /></Label>
        <XMark x={60 + 2 * 455 + 130} y={142} w={160} h={116} start={w(7, 'third')} />
        <XMark x={60 + 3 * 455 + 130} y={142} w={160} h={116} start={w(7, 'third', 0, 8)} />
      </Win>
    </>
  );
};
const Seg: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number }> = ({ x, y, w, h, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 16), height: h, borderRadius: 14, background: color, opacity: 0.95 }} />;
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Shed x={130} y={300} s={1.2} start={w(0, 'shed')} />
      <Avatar x={700} y={400} r={64} color={GRN} name="Milo" start={w(0, 'milo')} />
      <Avatar x={1100} y={400} r={64} color={VIO} name="Lily" start={w(0, 'lily')} />
      <Chip x={960} y={190} center start={w(0, 'twelve')} color={AMB} soft size={64}>Milo + Lily: shed in 12 h</Chip>
      <Chip x={700} y={560} center start={w(1, 'twice')} color={GRN} size={64}>Milo ×2</Chip>
      <Chip x={1100} y={560} center start={w(1, 'third')} color={VIO} size={64}>Lily ×1/3</Chip>
      <Chip x={1520} y={440} center start={w(1, 'nine')} color={AMB} size={64}>→ 9 h</Chip>
      <Chip x={960} y={700} center start={w(2, 'alone')} color={GRN} size={64}>Milo alone: ? hours</Chip>
    </>
  );
};

// ---------- variant answer ----------
const DownArrow: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, at, 10) }} width={60} height={50} viewBox="0 0 60 50">
      <path d="M30 4 L30 36 M14 22 L30 40 L46 22" stroke={AMB} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L6 = at(scene, 6);
  const rmG = w(2, 'so');
  const items: Bk[] = [];
  // left pile: 9 + 9 green, 9 slivers -> 3 purple
  range(9).forEach((i) => items.push({ x: P(LX, i), y: 240, c: GRN, s: w(0, 'nine') + i * 3, e: rmG + i * 2 }));
  range(9).forEach((i) => items.push({ x: P(LX, i), y: 296, c: GRN, s: w(0, 'double-speed') + i * 2, e: i < 3 ? rmG + 18 + i * 2 : INF }));
  const sw = 44 / 3;
  items.push(...mergePieces(9, 3, LX, 380, 50, sw, VIO, (k) => w(1, 'third') + k * 2, w(1, 'three'), rmG + 8));
  // right pile: 12 + 12
  range(12).forEach((i) => items.push({ x: P(RX, i), y: 240, c: GRN, s: w(2, 'twelve') + i * 3, e: rmG + i * 2 }));
  range(12).forEach((i) => items.push({ x: P(RX, i), y: 380, c: VIO, s: w(2, 'each') + i * 3, e: i < 3 ? rmG + 8 + i * 2 : INF }));
  const piles: Bk[] = [];
  range(12).forEach((i) => piles.push({ x: P(440, i), y: 520, c: GRN, s: w(5, 'twelve') + i * 2 }));
  range(8).forEach((i) => piles.push({ x: P(440, 12 + i) + 40, y: 520, c: GRN, s: w(5, 'plus') + i * 2 }));
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={LX} y={150} size={72} parts={[[W('Pretend plan, 9 h'), w(0, 'nine')]]} />
        <EqSplit x={RX} y={150} size={72} parts={[[W('Real plan,'), w(2, 'real')], [W('12 h'), w(2, 'twelve')]]} />
        <Blocks items={items} />
        <EqSplit x={530} y={262} end={rmG} parts={[[T`9 \times 2 =`, w(0, 'double-speed')], [T`18`, w(0, 'eighteen')]]} />
        <EqSplit x={530} y={372} end={rmG} parts={[[T`9 \times \dfrac{1}{3} =`, w(1, 'one')], [T`3`, w(1, 'three')]]} />
        <Label x={LX} y={455} center={false} size={56} color={OK} start={w(1, 'shed')} end={rmG}>= 1 shed</Label>
        <Label x={RX} y={455} center={false} size={56} color={OK} start={w(2, 'each', 0, 30)} end={rmG}>= 1 shed</Label>
        <Label x={960} y={225} start={w(2, 'plan')} size={140} weight={900} color={AMB}>=</Label>
        <EqSplit x={960} y={560} center parts={[[gc(T`6\text{ Milo hours}`), w(2, 'six')], [T`=`, w(2, 'equal')], [vc(T`9\text{ Lily hours}`), w(2, 'nine')]]} />
      </Win>
      <Win from={L4}>
        <EqSplit x={960} y={130} center size={56} parts={[[gc(T`6\text{ Milo hours}`), 0], [T`=`, 0], [vc(T`9\text{ Lily hours}`), 0]]} color="#8d9ab3" />
        <DownArrow x={930} y={205} at={w(3, 'divide')} />
        <Chip x={1420} y={207} start={w(3, 'divide')} color={AMB} size={48}>÷ 3</Chip>
        <EqSplit x={960} y={270} center size={56} parts={[[gc(T`2\text{ Milo hours}`), w(3, 'two')], [T`=`, w(3, 'equal')], [vc(T`3\text{ Lily hours}`), w(3, 'three', 1)]]} />
        <DownArrow x={930} y={345} at={w(4, 'four')} />
        <Chip x={1420} y={347} start={w(4, 'four')} color={AMB} size={48}>× 4</Chip>
        <EqSplit x={960} y={410} center size={56} parts={[[vc(T`12\text{ Lily hours}`), w(4, 'twelve')], [T`=`, w(4, 'equal')], [gc(T`8\text{ Milo hours}`), w(4, 'eight')]]} />
        <Blocks items={piles} />
        <EqSplit x={960} y={610} center size={72} parts={[[T`12 +`, w(5, 'twelve')], [T`8`, w(5, 'eight')], [T`= 20`, L6 + 3]]} lastColor={OK} />
        <Confetti x={960} y={990} start={lineEnd(scene, 6)} seed={5} />
        <AnswerBadge x={960} y={815} value="20 hours" start={L6 + 3} />
      </Win>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={240} start={wd(scene, 0, 'one')} end={L2 + 400} size={74} weight={900}>One fact for each plan</Label>
      <Chip x={960} y={400} center start={wd(scene, 0, 'combine')} end={L2 + 400} color={GRN} soft size={64}>combine them</Chip>
      <Chip x={960} y={540} center start={wd(scene, 0, 'one', 1)} end={L2 + 400} color={VIO} size={64}>one painter cancels</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Enjoy the teamwork!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-trade': Trade,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 10-picket fence with Ann x2 and Bob x1/2. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Double', <span key="u">vs <span style={{ color: RED }}>Half?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Fence x={20} y={330} w={600} h={200} start={-20} paint={range(10).map((i) => (i < 5 ? 0 : INF))} />
      <div style={{ position: 'absolute', left: 60, top: 30, width: 160, height: 160, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.2)' }}>A</div>
      <div style={{ position: 'absolute', left: 175, top: 0, background: AMB, color: '#fff', borderRadius: 999, padding: '0 26px', fontSize: 90, fontWeight: 900 }}>?</div>
      <div style={{ position: 'absolute', left: 50, top: 205, background: GRN, color: '#fff', borderRadius: 999, padding: '0 30px', fontSize: 80, fontWeight: 900 }}>×2</div>
      <div style={{ position: 'absolute', left: 420, top: 30, width: 160, height: 160, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.2)' }}>B</div>
      <div style={{ position: 'absolute', left: 385, top: 205, background: VIO, color: '#fff', borderRadius: 999, padding: '0 30px', fontSize: 80, fontWeight: 900 }}>×1/2</div>
    </div>
  </ThumbFrame>
);
