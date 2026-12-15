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

export const SLUG = '2026-12-14-heads-need-tails';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GREY = '#94a3b8';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of a word in line i (word timing from words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order. */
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

// ---------- small building blocks ----------
type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are plain text; nodes (Tex) are used as is. */
const Say: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; weight?: number; center?: boolean; end?: number; gap?: number; lastColor?: string }> = ({
  x, y, parts, size = 54, color = C.ink, weight = 800, center = false, end = INF, gap = 14, lastColor,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7), fontSize: size, fontWeight: weight, color }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, color: i === parts.length - 1 && lastColor ? lastColor : undefined }}>{t}</span>
      ))}
    </div>
  );
};
const tx = (tex: string, size = 64, color = C.ink) => <Tex tex={tex} size={size} color={color} />;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Struck: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '52%', height: 10, width: `calc(${ease(f, a, 12) * 100}% + 12px)`, background: RED, borderRadius: 5, transform: 'rotate(-6deg)' }} />
    </span>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- coins, blocks, slots ----------
const Coin: React.FC<{ ch: string; size: number; x: number; y: number; glow?: number; opacity?: number }> = ({ ch, size, x, y, glow = 0, opacity = 1 }) => {
  const h = ch === 'H';
  const q = ch === '?';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', opacity,
      background: h ? VIO : q ? '#e3e6ee' : '#fff', color: h ? '#fff' : q ? C.muted : C.ink, border: h ? 'none' : `${Math.max(3, size * 0.055)}px solid ${q ? '#cfd4e2' : GREY}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 800, lineHeight: 1,
      boxShadow: glow > 0 ? `0 0 ${12 + 22 * glow}px ${6 * glow}px ${AMB}` : '0 3px 10px rgba(30,40,80,0.14)' }}>
      {ch}
    </div>
  );
};

/** A static or staggered row of coins; `s` is a string such as "HTTH". Optional red ring around one coin. */
const CoinRow: React.FC<{ s: string; x: number; y: number; size: number; gap?: number; starts?: number | number[]; end?: number; ring?: number; ringAt?: number; check?: number }> = ({
  s, x, y, size, gap = 14, starts = 0, end = INF, ring = -1, ringAt = INF, check = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const st = (i: number) => (Array.isArray(starts) ? starts[i] : starts);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {s.split('').map((c, i) => {
        if (f < st(i)) return null;
        const p = pop(f, st(i));
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (size + gap), top: y, width: size, height: size, transform: `scale(${Math.min(1.08, p)})`, opacity: ease(f, st(i), 6) }}>
            <Coin ch={c} size={size} x={0} y={0} />
          </div>
        );
      })}
      {ring >= 0 && f >= ringAt && (
        <div style={{ position: 'absolute', left: x + ring * (size + gap) - 10, top: y - 10, width: size + 20, height: size + 20, boxSizing: 'border-box', borderRadius: '50%', border: `7px solid ${RED}`, transform: `scale(${Math.min(1.1, pop(f, ringAt))})` }} />
      )}
      {f >= check && (
        <div style={{ position: 'absolute', left: x + s.length * (size + gap) - gap + 22, top: y + size / 2 - 38, fontSize: 76, fontWeight: 900, color: OK, transform: `scale(${pop(f, check)})` }}>✓</div>
      )}
    </div>
  );
};

/** One block: "T" (1 slot, grey), "HT" (2 slots, green, glued) or "HTT" (3 slots). P = slot pitch. */
const Blk: React.FC<{ kind: string; x: number; y: number; P?: number; start: number; end?: number; red?: boolean; dim?: number; plain?: boolean; glow?: number; glueAt?: number; instant?: boolean; bump?: boolean }> = ({
  kind, x, y, P = 160, start, end = INF, red = false, dim = 1, plain = false, glow = INF, glueAt, instant = false, bump = false,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const n = kind.length;
  const e = instant ? 1 : ease(f, start, 9);
  const g = glueAt === undefined ? e : ease(f, glueAt, 10);
  const col = red ? RED : kind === 'T' ? GREY : GRN;
  const fill = red ? 'rgba(239,67,67,0.10)' : kind === 'T' ? '#f1f3f8' : 'rgba(12,194,129,0.14)';
  const bw = Math.max(3, P * 0.05);
  const cs = P * 0.69;
  const gw = P * 0.46;
  const gh = P * 0.13;
  const bumpS = bump ? 1 + 0.1 * (1 - ease(f, start, 8)) : 1;
  const glueOn = kind !== 'T';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: n * P, height: P, opacity: e * dim * (1 - ease(f, end - 7, 7)), transform: `translateY(${instant ? 0 : (1 - e) * -50 * (P / 160)}px) scale(${bumpS})` }}>
      <div style={{ position: 'absolute', left: P * 0.025, top: P * 0.025, width: n * P - P * 0.05, height: P * 0.95, boxSizing: 'border-box', borderRadius: P * 0.3, border: `${bw}px solid ${col}`, background: fill, opacity: kind === 'T' ? e : g }} />
      {!plain && kind.split('').map((c, i) => <Coin key={i} ch={c} size={cs} x={i * P + (P - cs) / 2} y={(P - cs) / 2} glow={i === n - 1 && f >= glow ? 0.5 + 0.5 * Math.sin((f - glow) / 5) : 0} />)}
      {!plain && glueOn && Array.from({ length: n - 1 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: (i + 1) * P - gw / 2, top: (P - gh) / 2, width: gw, height: gh, borderRadius: gh / 2, background: red ? RED : GRN, transform: `scaleX(${g})`, zIndex: 3 }} />
      ))}
    </div>
  );
};

/** Layout of a row of blocks into slots: x of block k, cumulative widths. */
const BRow: React.FC<{ kinds: string[]; x0: number; y: number; P?: number; starts?: number | number[]; stagger?: number; end?: number; instant?: boolean; redIdx?: number; plain?: boolean; dim?: number; bumpKind?: string }> = ({
  kinds, x0, y, P = 160, starts = 0, stagger = 0, end = INF, instant = false, redIdx = -1, plain = false, dim = 1, bumpKind,
}) => {
  let pos = 0;
  return (
    <>
      {kinds.map((k, i) => {
        const x = x0 + pos * P;
        pos += k.length;
        const st = (Array.isArray(starts) ? starts[i] : starts) + (Array.isArray(starts) ? 0 : i * stagger);
        return <Blk key={i} kind={k} x={x} y={y} P={P} start={st} end={end} instant={instant} red={i === redIdx} plain={plain} dim={dim} bump={bumpKind === k && k !== 'T'} />;
      })}
    </>
  );
};

const Slots: React.FC<{ n: number; x0: number; y: number; P: number; start?: number; end?: number }> = ({ n, x0, y, P, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + i * P + 4, top: y + 4, width: P - 8, height: P - 8, boxSizing: 'border-box', borderRadius: P * 0.2, border: '4px dashed #b8c0d2', background: 'rgba(255,255,255,0.65)' }} />
      ))}
    </div>
  );
};

/** One arrangement of blocks at a time; hard-cuts (re-lays the whole row) at each start frame. */
const Steps: React.FC<{ steps: string[][]; starts: number[]; x0: number; y: number; P: number; end?: number; bumpKind?: string }> = ({ steps, starts, x0, y, P, end = INF, bumpKind }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let k = -1;
  starts.forEach((s, i) => { if (f >= s) k = i; });
  if (k < 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}><BRow key={k} kinds={steps[k]} x0={x0} y={y} P={P} starts={starts[k]} instant bumpKind={bumpKind} /></div>;
};

/** Faint copies of each arrangement, one more per step. */
const Ghosts: React.FC<{ steps: string[][]; starts: number[]; x0: number; y0: number; dy: number; P: number; end?: number }> = ({ steps, starts, x0, y0, dy, P, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {steps.map((s, k) => f >= starts[k] && <BRow key={k} kinds={s} x0={x0} y={y0 + k * dy} P={P} starts={starts[k]} instant plain dim={0.55} />)}
    </div>
  );
};

/** "×n" counter, n = number of start frames passed. */
const Counter: React.FC<{ x: number; y: number; starts: number[]; end?: number }> = ({ x, y, starts, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const n = starts.filter((s) => f >= s).length;
  if (n === 0) return null;
  const last = starts[n - 1];
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${1 + 0.18 * (1 - ease(f, last, 8))})`, fontSize: 80, fontWeight: 900, color: VIO, opacity: 1 - ease(f, end - 7, 7), whiteSpace: 'nowrap' }}>×{n}</div>;
};

// ---------- question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A fair coin is {mk(m1, 'flipped 5 times')}. What is the probability that {mk(m2, 'every head is followed right away by a tail')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; s1?: number; s2?: number; two?: number }> = ({ x = 60, y, w, sz, s1 = 0, s2 = 0, two = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, Math.min(s1, s2), 8) }}>
      <span style={{ opacity: ease(f, s1, 8) }}>Flip a coin 7 times. </span>
      <span style={{ opacity: ease(f, s2, 8) }}>What is the probability that every head is followed right away by{' '}
        <span style={{ color: two < INF && f >= two ? VIO : C.ink, fontWeight: 900, textDecoration: two < INF && f >= two ? 'underline' : 'none' }}>TWO</span> tails?</span>
    </div>
  );
};
const CH = [T`\dfrac{5}{32}`, T`\dfrac{3}{16}`, T`\dfrac{1}{4}`, T`\dfrac{13}{32}`, T`\dfrac{1}{2}`];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: [number, number, number][]; start?: number; end?: number }> = ({
  x, y, size, pulses = [], greenAt = INF, reds = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const red = reds.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink,
            border: `5px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: Math.max(48, size * 0.8), fontWeight: 900, color: green ? '#fff' : VIO }}>{LET[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- geometry of the block scenes ----------
const SX0 = 380, SY = 360, SP = 160; // five slots: x 380..1180
const TX = 1420; // tally column
const TALLY_Y = [370, 450, 530];

// ---------- intro ----------
const ROW5 = 'TTTTT';
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stamp = wd(scene, 0, 'single');
  const sp = pop(f, stamp);
  return (
    <>
      <Chip x={960} y={250} center start={4} color={VIO} soft size={56}>Fenna's coin test</Chip>
      <CoinRow s={ROW5} x={960 - (5 * 150 + 4 * 30) / 2} y={405} size={150} gap={30} starts={0} />
      {f >= stamp && (
        <div style={{ position: 'absolute', left: 960, top: 560, transform: `translate(-50%, -50%) rotate(-8deg) scale(${0.6 + 0.4 * Math.min(1.1, sp) + 0.5 * (1 - ease(f, stamp, 8))})`, opacity: ease(f, stamp, 4), background: 'rgba(255,255,255,0.94)', border: `10px solid ${OK}`, borderRadius: 28, padding: '4px 44px', fontSize: 110, fontWeight: 900, color: OK, whiteSpace: 'nowrap', boxShadow: '0 10px 30px rgba(33,196,93,0.3)' }}>PASS ✓</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const size = 150 - 66 * k;
  const gap = 30 - 16 * k;
  const w = 5 * size + 4 * gap;
  const cy = 480 - 300 * k;
  const pulses = sq(scene, 1, 'choices').map((s) => s - 4);
  return (
    <>
      <CoinRow s={ROW5} x={960 - w / 2} y={cy - size / 2} size={size} gap={gap} starts={-20} />
      <Chip x={960 + w / 2 + 30} y={cy - 36} start={26} color={OK} size={48}>PASS ✓</Chip>
      <QCard y={290} w={1800} sz={50} m1={wd(scene, 0, 'five') - 6} m2={wd(scene, 1, 'every')} />
      <ChoiceRow x={140} y={560} size={60} pulses={[pulses[0], pulses[0] + 4, pulses[0] + 8, pulses[0] + 12, pulses[0] + 16]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const pass = wd(scene, 1, 'passes');
  return (
    <>
      <QCard y={150} w={900} sz={48} />
      <ChoiceRow x={60} y={500} size={52} />
      <Say x={1500} y={170} center size={56} color={C.muted} parts={[['What we know', 0]]} />
      <Say x={1500} y={250} center size={100} weight={900} parts={[[tx(T`2^5`, 100), wd(scene, 0, 'two')], [tx(T`= 32`, 100), wd(scene, 0, 'thirty-two')]]} />
      <Say x={1500} y={400} center size={54} parts={[['rows, all equally likely', wd(scene, 0, 'equally')]]} end={at(scene, 1)} />
      <CoinRow s={ROW5} x={1110} y={470} size={90} gap={16} starts={wd(scene, 1, 'all')} check={pass} />
      <Chip x={1110} y={640} start={wd(scene, 1, 'no')} color={GRN} soft size={48}>no heads to break the rule</Chip>
    </>
  );
};

// ---------- pauses ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={470} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={200} w={1240} sz={52} two={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: glue ----------
const Glue: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const glue = wd(scene, 0, 'glue');
  const twoFlips = wd(scene, 1, 'two');
  return (
    <>
      <Blk kind="HT" x={480} y={SY} start={4} end={L3} glueAt={glue} glow={wd(scene, 2, 'ends')} />
      <Say x={900} y={375} size={60} parts={[['every H needs a T', wd(scene, 0, 'every')], ['right after it', wd(scene, 0, 'right')]]} end={L1} />
      <Say x={640} y={545} center size={54} parts={[['2 flips long', twoFlips]]} end={L3} />
      <Blk kind="T" x={1000} y={SY} start={wd(scene, 1, 'every')} end={L3} glow={wd(scene, 2, 'ends')} />
      <Say x={1080} y={545} center size={54} parts={[['1 flip long', wd(scene, 1, 'one', 1)]]} end={L3} color={C.muted} />
      {/* L3: both right ends glow, then the flip-5 slot */}
      <Win from={wd(scene, 2, 'last')} to={L3}>
        <Say x={1530} y={290} center size={48} color={C.muted} parts={[['flip 5', 0]]} />
        <div style={{ position: 'absolute', left: 1450 + 4, top: SY + 4, width: SP - 8, height: SP - 8, boxSizing: 'border-box', borderRadius: 32, border: '4px dashed #b8c0d2', background: 'rgba(255,255,255,0.65)' }} />
        <Coin ch="T" size={110} x={1450 + 25} y={SY + 25} />
        <div style={{ position: 'absolute', left: 1585, top: SY - 40, fontSize: 80, fontWeight: 900, color: OK }}>✓</div>
        <Say x={1530} y={550} center size={54} parts={[['last flip = T', 0]]} />
      </Win>
      {/* L4: five empty slots */}
      <Slots n={5} x0={SX0} y={SY} P={SP} start={wd(scene, 3, 'blocks')} />
      <Say x={780} y={590} center size={56} parts={[['a string of blocks', wd(scene, 3, 'string')], ['fills', wd(scene, 3, 'fills')], ['5 spots', wd(scene, 3, 'five')]]} />
    </>
  );
};

// ---------- solution 1: count ----------
const ARR1 = [['HT', 'T', 'T', 'T'], ['T', 'HT', 'T', 'T'], ['T', 'T', 'HT', 'T'], ['T', 'T', 'T', 'HT']];
const ARR2 = [['T', 'HT', 'HT'], ['HT', 'T', 'HT'], ['HT', 'HT', 'T']];
const Count: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const s1 = sq(scene, 3, 'first second third fourth');
  const s2 = sq(scene, 4, 'first middle last');
  const three = wd(scene, 5, 'three');
  const eight = wd(scene, 6, 'eight');
  const ans = lineEnd(scene, 7);
  return (
    <>
      <Slots n={5} x0={SX0} y={SY} P={SP} start={-20} end={L(6)} />
      <Say x={TX} y={290} size={48} weight={800} color={C.muted} parts={[['glued blocks used', wd(scene, 0, 'glued')]]} />
      <Say x={TX} y={TALLY_Y[0]} size={50} parts={[['0 glued', wd(scene, 1, 'zero')], ['→ 1 row', wd(scene, 1, 'one')]]} />
      <Say x={TX} y={TALLY_Y[1]} size={50} parts={[['1 glued', wd(scene, 2, 'one')], ['→ 4 rows', wd(scene, 3, 'four')]]} />
      <Say x={TX} y={TALLY_Y[2]} size={50} parts={[['2 glued', wd(scene, 4, 'two')], ['→ 3 rows', wd(scene, 4, 'three')]]} />
      {/* L2: five single tails */}
      <BRow kinds={['T', 'T', 'T', 'T', 'T']} x0={SX0} y={SY} starts={wd(scene, 1, 'five')} stagger={7} end={L(2)} />
      {/* L3: one HT + 3 singles, "4 blocks" */}
      <BRow kinds={ARR1[0]} x0={SX0} y={SY} starts={[wd(scene, 2, 'one'), wd(scene, 2, 'three'), wd(scene, 2, 'three') + 6, wd(scene, 2, 'three') + 12]} end={s1[0]} />
      <Win from={wd(scene, 2, 'four')} to={s1[0]}>
        <div style={{ position: 'absolute', left: SX0 + 8, top: SY + SP + 18, width: 5 * SP - 16, height: 18, boxSizing: 'border-box', borderBottom: `6px solid ${VIO}`, borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderRadius: '0 0 14px 14px' }} />
        <Say x={SX0 + 2.5 * SP} y={SY + SP + 44} center size={54} color={VIO} parts={[['4 blocks', 0]]} />
      </Win>
      {/* L4: the capsule steps through 4 positions */}
      <Steps steps={ARR1} starts={s1} x0={SX0} y={SY} P={SP} end={L(4)} bumpKind="HT" />
      <Ghosts steps={ARR1} starts={s1} x0={SX0 + 2.5 * SP - 2.5 * 56} y0={612} dy={58} P={56} end={L(4)} />
      <Counter x={SX0 + 2.5 * SP} y={215} starts={s1} end={L(4)} />
      {/* L5: two HT + one single tail steps through 3 positions */}
      <Steps steps={ARR2} starts={[wd(scene, 4, 'two') + 4, s2[1], s2[2]]} x0={SX0} y={SY} P={SP} end={L(5)} bumpKind="T" />
      <Ghosts steps={ARR2} starts={[s2[0], s2[1], s2[2]]} x0={SX0 + 2.5 * SP - 2.5 * 56} y0={612} dy={58} P={56} end={L(5)} />
      <Counter x={SX0 + 2.5 * SP} y={215} starts={s2} end={L(5)} />
      {/* L6: three capsules do not fit */}
      <BRow kinds={['HT', 'HT', 'HT']} x0={SX0} y={SY} starts={[three, three + 10, three + 20]} stagger={0} end={L(6)} redIdx={2} />
      <Say x={SX0 + 4.5 * SP} y={SY - 130} center size={110} color={RED} weight={900} parts={[['✗', wd(scene, 5, 'too')]]} end={L(6)} />
      <Say x={SX0 + 2.5 * SP} y={SY + SP + 30} center size={60} color={RED} parts={[['6 flips', wd(scene, 5, 'six')]]} end={L(6)} />
      {/* L7: the sum */}
      <Say x={720} y={320} center size={96} weight={900} parts={[[tx(T`1`, 96), wd(scene, 6, 'one')], [tx(T`+\,4`, 96), wd(scene, 6, 'four')], [tx(T`+\,3`, 96), wd(scene, 6, 'three')], [tx(T`=`, 96), wd(scene, 6, 'is')], [tx(T`8`, 96, OK), eight]]} />
      <Say x={720} y={440} center size={64} parts={[['good rows', wd(scene, 6, 'good')], ['out of', wd(scene, 6, 'out')], ['32', wd(scene, 6, 'thirty-two')]]} />
      <Say x={720} y={540} center size={110} weight={900} parts={[[tx(T`\dfrac{8}{32}`, 110), wd(scene, 6, 'probability')], [tx(T`=\,\dfrac{1}{4}`, 110, OK), wd(scene, 7, 'four')]]} lastColor={OK} />
      <ChoiceRow x={170} y={160} size={56} start={L(7) - 6} greenAt={wd(scene, 7, 'c')} />
      <Win from={ans} to={INF}><Confetti x={960} y={480} start={ans} seed={4} /></Win>
      <Chime start={ans} />
    </>
  );
};

// ---------- solution 2: grow the rows ----------
const LY = [190, 300, 410, 520, 630, 740];
const LABX = 100, CELX = 330, CELW = 120, CELH = 84;
const LCOL = ['1 flip', '2 flips', '3 flips', '4 flips', '5 flips', '20 flips'];
const Cell: React.FC<{ k: number; start: number; val?: string; valAt?: number; green?: boolean; faint?: boolean; hot?: number }> = ({ k, start, val, valAt = INF, green = false, faint = false, hot = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const glow = f >= hot ? 0.5 + 0.5 * Math.sin((f - hot) / 5) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (faint ? 0.4 : 1) }}>
      <div style={{ position: 'absolute', left: LABX, top: LY[k], height: CELH, display: 'flex', alignItems: 'center', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>{LCOL[k]}</div>
      {!faint && (
        <div style={{ position: 'absolute', left: CELX, top: LY[k], width: CELW, height: CELH, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${green ? OK : f >= hot ? AMB : '#cfd4e2'}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: green ? OK : C.ink, boxShadow: glow > 0 ? `0 0 ${10 + 14 * glow}px ${AMB}` : 'none' }}>
          {f >= valAt ? <span style={{ transform: `scale(${Math.min(1.15, pop(f, valAt))})`, display: 'inline-block' }}>{val}</span> : null}
        </div>
      )}
    </div>
  );
};
const Arrow: React.FC<{ d: string; start: number; end?: number }> = ({ d, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <path d={d} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 16)} markerEnd="url(#ah)" opacity={1 - ease(f, end - 7, 7)} />
  );
};
const TPX = 780, TP = 130; // template row
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const w = (i: number, a: string, n = 0) => wd(scene, i, a, n);
  return (
    <>
      <Say x={CELX} y={128} size={48} color={C.muted} parts={[['good rows', wd(scene, 0, 'good')]]} />
      <Cell k={0} start={w(0, 'one')} val="1" valAt={w(1, 'one', 1)} />
      <Cell k={1} start={w(1, 'two')} val="2" valAt={w(1, 'two', 1)} />
      <Cell k={2} start={w(6, 'three')} val="3" valAt={w(6, 'three', 1)} hot={w(5, 'add')} />
      <Cell k={3} start={w(6, 'four')} val="5" valAt={w(6, 'five')} />
      <Cell k={4} start={w(7, 'five')} val="8" valAt={w(7, 'eight')} green />
      <Cell k={5} start={w(8, 'twenty')} faint />
      {/* L2: examples */}
      <Say x={700} y={90} size={48} color={C.muted} parts={[['1 flip', w(1, 'tails')]]} end={L2} />
      <Say x={700} y={300} size={48} color={C.muted} parts={[['2 flips', w(1, 'tails', 1)]]} end={L2} />
      <Blk kind="T" x={700} y={150} P={130} start={w(1, 'tails')} end={L2} />
      <Blk kind="T" x={700} y={370} P={130} start={w(1, 'tails', 1)} end={L2} />
      <Blk kind="T" x={830} y={370} P={130} start={w(1, 'tails', 2)} end={L2} />
      <Blk kind="HT" x={1060} y={370} P={130} start={w(1, 'glued')} end={L2} />
      {/* L3: first block, then the rest */}
      <Blk kind="T" x={TPX} y={200} P={TP} start={w(2, 'single')} end={w(2, 'glued')} />
      <Say x={TPX} y={140} size={48} color={C.muted} parts={[['first block', w(2, 'begins')]]} end={L4} />
      <Win from={w(2, 'glued')} to={L3}>
        <Blk kind="HT" x={TPX} y={200} P={TP} start={w(2, 'glued')} />
        <div style={{ position: 'absolute', left: TPX + 2 * TP + 16, top: 212, width: 940 - 2 * TP - 16, height: TP - 24, boxSizing: 'border-box', borderRadius: 24, background: '#e8ebf3', border: '4px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: C.muted }}>rest</div>
      </Win>
      <Win from={w(2, 'single')} to={w(2, 'glued')}>
        <div style={{ position: 'absolute', left: TPX + TP + 16, top: 212, width: 940 - TP - 16, height: TP - 24, boxSizing: 'border-box', borderRadius: 24, background: '#e8ebf3', border: '4px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: C.muted }}>rest</div>
      </Win>
      {/* L4: single tail + any good row one flip shorter */}
      <Win from={L3} to={L6}>
        <Blk kind="T" x={TPX} y={200} P={TP} start={L3 - 2} instant />
        <div style={{ position: 'absolute', left: TPX + TP + 16, top: 212, width: 940 - TP - 16, height: TP - 24, boxSizing: 'border-box', borderRadius: 24, background: '#e8ebf3', border: '4px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: C.muted }}>rest</div>
        <Say x={TPX + 470} y={200 + TP + 14} center size={50} parts={[['any good row,', w(3, 'any')], ['1 flip shorter', w(3, 'one')]]} />
      </Win>
      {/* L5: glued block + any good row two flips shorter */}
      <Win from={L4} to={L6}>
        <Blk kind="HT" x={TPX} y={440} P={TP} start={w(4, 'glued')} />
        <div style={{ position: 'absolute', left: TPX + 2 * TP + 16, top: 452, width: 940 - 2 * TP - 16, height: TP - 24, boxSizing: 'border-box', borderRadius: 24, background: '#e8ebf3', border: '4px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: C.muted }}>rest</div>
        <Say x={TPX + 470} y={440 + TP + 14} center size={50} parts={[['any good row,', w(4, 'any')], ['2 flips shorter', w(4, 'two')]]} />
      </Win>
      {/* L6: add the two counts before */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <defs>
          <marker id="ah" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 z" fill={VIO} /></marker>
        </defs>
        <Arrow d="M455 232 C 590 232 590 440 462 452" start={w(5, 'add')} end={L6} />
        <Arrow d="M455 342 C 520 342 520 444 462 452" start={w(5, 'add') + 6} end={L6} />
      </svg>
      <Say x={575} y={365} center size={72} color={VIO} weight={900} parts={[['+', w(5, 'counts')]]} end={L6} />
      {/* L7, L8: the sums */}
      <Say x={470} y={LY[2] + 8} size={60} weight={900} parts={[[tx('1', 60), w(6, 'one')], [tx(T`+\,2`, 60), w(6, 'two')], [tx(T`=\,3`, 60), w(6, 'three', 1)]]} />
      <Say x={470} y={LY[3] + 8} size={60} weight={900} parts={[[tx('2', 60), w(6, 'two', 1)], [tx(T`+\,3`, 60), w(6, 'three', 2)], [tx(T`=\,5`, 60), w(6, 'five')]]} />
      <Say x={470} y={LY[4] + 8} size={60} weight={900} parts={[[tx('3', 60), w(7, 'three')], [tx(T`+\,5`, 60), w(7, 'five', 1)], [tx(T`=\,8`, 60, OK), w(7, 'eight')]]} />
      <Chip x={800} y={LY[4] + 6} start={w(7, 'same')} color={OK} soft size={48}>same as Solution 1 ✓</Chip>
      <Chip x={700} y={LY[5] + 6} start={w(8, 'keep')} color={VIO} soft size={48}>long rows: keep adding</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 60, top: 300, width: 1800, height: 540, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(40px)' }}>{children}</div>
  </Win>
);
const NOHH = ['TTTTH', 'HTTTH', 'THTTH', 'TTHTH', 'HTHTH'];
const BoxCell: React.FC<{ x: number; y: number; start: number; val?: string }> = ({ x, y, start, val }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 130, height: 90, boxSizing: 'border-box', borderRadius: 18, border: val ? `6px solid ${RED}` : '5px dashed #b8c0d2', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: RED, opacity: ease(f, start, 8), transform: `scale(${val ? Math.min(1.1, pop(f, start)) : 1})` }}>{val}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, a: string, n = 0) => wd(scene, i, a, n);
  const five = w(1, 'five');
  const rows5 = NOHH.map((_, k) => five + 6 + k * 9);
  const heads = w(1, 'heads');
  const tri = sq(scene, 3, 'heads heads tails tails tails');
  const FR = 100; // size of the choice fraction
  return (
    <>
      <ChoiceRow x={190} y={125} size={54} reds={[[3, L(0), L(2)], [4, L(2), L(4)], [0, L(4), L(6)], [1, L(6), INF]]} />
      {/* D: only banned HH */}
      <TrapCard from={L(0)} to={L(2)}>
        <Say x={140} y={310} size={FR} parts={[[tx(T`\dfrac{13}{32}`, FR, RED), w(0, 'thirteen')]]} />
        <Say x={140} y={560} size={60} color={RED} parts={[['only banned HH', w(0, 'banned')]]} />
        <Say x={720} y={290} size={56} parts={[['13 rows', w(1, 'thirteen')], ['pass “no HH”', w(1, 'pass')]]} />
        <Say x={720} y={366} size={56} color={RED} parts={[['5 of them end in H', five]]} />
        {NOHH.map((r, k) => (
          <CoinRow key={k} s={r} x={k < 3 ? 720 : 1300} y={k < 3 ? 450 + k * 100 : 450 + (k - 3) * 100} size={84} gap={12} starts={rows5[k]} ring={4} ringAt={heads + 5 + k * 5} />
        ))}
        <Say x={1300} y={680} size={50} color={RED} parts={[['no tail after the last H', w(1, 'no')]]} />
      </TrapCard>
      {/* E: only checked the last flip */}
      <TrapCard from={L(2)} to={L(4)}>
        <Say x={140} y={310} size={FR} parts={[[tx(T`\dfrac{1}{2}`, FR, RED), w(2, 'one')]]} />
        <Say x={140} y={560} size={60} color={RED} parts={[['only checked', w(2, 'only')]]} />
        <Say x={140} y={635} size={60} color={RED} parts={[['the last flip', w(2, 'that')]]} />
        <Say x={900} y={290} size={56} parts={[['16', w(3, 'sixteen')], ['of 32 rows end in T', w(3, 'thirty-two')]]} />
        <CoinRow s="HHTTT" x={900} y={420} size={110} gap={16} starts={tri} ring={0} ringAt={w(3, 'still')} />
        <Say x={900} y={600} size={52} color={RED} parts={[['this H is followed by H', w(3, 'still')]]} />
        <Say x={900} y={690} size={52} color={RED} parts={[['✗ breaks the rule', w(3, 'breaks')]]} />
      </TrapCard>
      {/* A: stopped one row early */}
      <TrapCard from={L(4)} to={L(6)}>
        <Say x={140} y={310} size={FR} parts={[[tx(T`\dfrac{5}{32}`, FR, RED), w(4, 'five')]]} />
        <Say x={140} y={560} size={60} color={RED} parts={[['stopped the table', w(4, 'stopped')]]} />
        <Say x={140} y={635} size={60} color={RED} parts={[['one row early', w(4, 'one')]]} />
        <Say x={900} y={335} size={64} parts={[['4 flips', w(5, 'four')]]} />
        <BoxCell x={1240} y={320} start={w(5, 'five')} val="5" />
        <Say x={900} y={515} size={64} parts={[['5 flips', w(5, 'five', 1)]]} />
        <BoxCell x={1240} y={500} start={w(5, 'five', 1)} />
      </TrapCard>
      {/* B: only one two-block row */}
      <TrapCard from={L(6)} to={INF}>
        <Say x={110} y={330} size={FR - 10} parts={[[tx(T`\dfrac{3}{16}`, FR - 10, RED), w(6, 'three')], [tx(T`=\,\dfrac{6}{32}`, FR - 10, RED), w(6, 'six')]]} />
        <Say x={720} y={290} size={90} parts={[[tx('1', 90), w(7, 'one', 1)], [tx(T`+\,4`, 90), w(7, 'four')], [tx(T`+`, 90), w(7, 'plus', 1)],
          [<Struck key="s" at={w(8, 'not')}>{tx('1', 90, RED)}</Struck>, w(7, 'one', 2)], [tx(T`\to\,3`, 90, OK), w(8, 'three', 1)]]} />
        <BRow kinds={['HT', 'HT', 'T']} x0={720} y={450} P={120} starts={w(7, 'two')} end={w(8, 'three')} />
        <BRow kinds={ARR2[0]} x0={720} y={410} P={120} starts={w(8, 'three')} />
        <BRow kinds={ARR2[1]} x0={720} y={540} P={120} starts={w(8, 'three') + 14} />
        <BRow kinds={ARR2[2]} x0={720} y={670} P={120} starts={w(8, 'three') + 28} />
        <Say x={1380} y={560} size={52} parts={[['T first, middle, last', w(8, 'spots')]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={420} center start={2} end={wd(scene, 0, 'flip')} color={VIO} size={90}>Your turn!</Chip>
    <VCard y={200} w={1700} x={110} sz={60} s1={wd(scene, 0, 'flip')} s2={wd(scene, 1, "what's")} two={wd(scene, 1, 'two')} />
    <Slots n={7} x0={260} y={560} P={124} start={wd(scene, 0, 'seven')} />
  </>
);

// ---------- variant answer ----------
const VX0 = 260, VY = 330, VP = 124, VTX = 1440;
const VARR1 = [['HTT', 'T', 'T', 'T', 'T'], ['T', 'HTT', 'T', 'T', 'T'], ['T', 'T', 'HTT', 'T', 'T'], ['T', 'T', 'T', 'HTT', 'T'], ['T', 'T', 'T', 'T', 'HTT']];
const VARR2 = [['T', 'HTT', 'HTT'], ['HTT', 'T', 'HTT'], ['HTT', 'HTT', 'T']];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, a: string, n = 0) => wd(scene, i, a, n);
  const glueAt = w(0, 'block') + 2;
  const fiveF = w(1, 'five') - 3;
  const stepA = [0, 18, 36, 54, 72].map((d) => w(1, 'single') + d);
  const b2 = scene.lines[2].from;
  const stepB = [b2 + 96, b2 + 118, b2 + 140];
  const fit = w(2, 'blocks', 1);
  const end = lineEnd(scene, 5);
  const one = w(1, 'one', 1); // "one glued block"
  const GRX = VX0 + 3.5 * VP - 3.5 * 44;
  return (
    <>
      <Slots n={7} x0={VX0} y={VY} P={VP} start={-20} end={L(3)} />
      <Say x={VTX} y={290} size={48} weight={800} color={C.muted} parts={[['glued blocks used', w(1, 'glued')]]} />
      <Say x={VTX} y={TALLY_Y[0]} size={50} parts={[['0 glued', w(1, 'zero')], ['→ 1 row', w(1, 'one')]]} />
      <Say x={VTX} y={TALLY_Y[1]} size={50} parts={[['1 glued', one], ['→ 5 rows', w(1, 'five', 1)]]} />
      <Say x={VTX} y={TALLY_Y[2]} size={50} parts={[['2 glued', w(2, 'two')], ['→ 3 rows', w(2, 'three', 1)]]} />
      {/* L1: glue each head to two tails */}
      <Blk kind="HTT" x={VX0} y={VY} P={VP} start={w(0, 'to')} end={L(1)} glueAt={glueAt} />
      <Say x={VX0 + 1.5 * VP} y={VY + VP + 22} center size={54} parts={[['3 flips long', w(0, 'three')]]} end={L(1)} />
      {/* L2: zero glued, then one HTT + 4 singles, stepping */}
      <BRow kinds={['T', 'T', 'T', 'T', 'T', 'T', 'T']} x0={VX0} y={VY} P={VP} starts={w(1, 'zero') + 4} stagger={4} end={one} />
      <Steps steps={VARR1} starts={[one, stepA[1], stepA[2], stepA[3], stepA[4]]} x0={VX0} y={VY} P={VP} end={L(2)} bumpKind="HTT" />
      <Ghosts steps={VARR1} starts={stepA} x0={GRX} y0={600} dy={48} P={44} end={L(2)} />
      <Counter x={VX0 + 3.5 * VP} y={205} starts={stepA} end={L(2)} />
      {/* L3: two HTT + one T; three blocks won't fit */}
      <Steps steps={VARR2} starts={[w(2, 'two') + 4, stepB[1], stepB[2]]} x0={VX0} y={VY} P={VP} end={fit} bumpKind="T" />
      <Ghosts steps={VARR2} starts={stepB} x0={GRX} y0={600} dy={48} P={44} end={L(3)} />
      <Counter x={VX0 + 3.5 * VP} y={205} starts={stepB} end={fit} />
      <BRow kinds={['HTT', 'HTT', 'HTT']} x0={VX0} y={VY} P={VP} starts={[fit, fit + 8, fit + 16]} end={L(3)} redIdx={2} />
      <Say x={VX0 + 6.5 * VP + 70} y={VY - 120} center size={110} color={RED} weight={900} parts={[['✗', w(2, "won't")]]} end={L(3)} />
      {/* L4: 9 = 1 + 5 + 3 */}
      <Say x={760} y={340} center size={96} weight={900} parts={[[tx('9', 96, OK), w(3, 'nine')], [tx(T`=\,1`, 96), w(3, 'one')], [tx(T`+\,5`, 96), w(3, 'five')], [tx(T`+\,3`, 96), w(3, 'three')]]} end={L(5)} />
      <Say x={760} y={470} center size={60} parts={[['good rows', w(3, 'good')]]} end={L(5)} />
      {/* L5: 2^7 = 128 */}
      <Say x={760} y={600} center size={96} weight={900} parts={[[tx(T`2^7`, 96), w(4, 'two')], [tx(T`=\,128`, 96), w(4, 'one')]]} end={L(5)} />
      <Say x={760} y={730} center size={56} parts={[['rows', w(4, 'rows')]]} end={L(5)} />
      {/* L6: 9/128 */}
      <Say x={760} y={340} center size={150} weight={900} parts={[[tx(T`\dfrac{9}{128}`, 150, OK), w(5, 'over')]]} />
      <Win from={end} to={INF}><Confetti x={760} y={420} start={end} seed={7} /></Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const glue = wd(scene, 0, 'glue');
  const blocks = sq(scene, 1, 'blocks fill row');
  return (
    <>
      <Blk kind="HT" x={800} y={290} start={wd(scene, 0, 'when')} end={L2} glueAt={glue} />
      <Say x={960} y={520} center size={60} parts={[['one flip must come right after', wd(scene, 0, 'one')], ['→ glue into one block', glue]]} end={L2} />
      <Slots n={5} x0={560} y={SY - 40} P={SP} start={wd(scene, 1, 'then')} />
      <BRow kinds={['HT', 'T', 'HT']} x0={560} y={SY - 40} starts={[blocks[0] - 10, blocks[1], blocks[2]]} />
      <Say x={960} y={600} center size={60} parts={[['count how blocks fill the row', wd(scene, 1, 'count')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Flip five coins. Pass Fenna's test!" />
      {void L3}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-glue': Glue,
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

// YouTube thumbnail (`<slug>-thumb`): a row of five coins, H T then three unknowns, and an arrow from the head to its tail.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Pass', "Fenna's", <span key="t" style={{ color: RED }}>Test?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 420 }}>
      {['H', 'T', '?', '?', '?'].map((c, i) => <Coin key={i} ch={c} size={118} x={i * 140} y={190} />)}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={680} height={420} viewBox="0 0 680 420">
        <defs>
          <marker id="th" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 z" fill={GRN} /></marker>
        </defs>
        <path d="M59 170 C 70 40 130 40 140 165" fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" markerEnd="url(#th)" transform="translate(0 0)" />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
