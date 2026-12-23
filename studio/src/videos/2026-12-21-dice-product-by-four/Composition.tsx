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

export const SLUG = '2026-12-21-dice-product-by-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // teal / goal
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const VT = 'rgba(123, 97, 255, 0.16)';
const TT = 'rgba(12, 194, 129, 0.16)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of a word in line i (words.json, whisper-aligned). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, f] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** The small violet factor-of-two chip: always "×2", never a bare 2. */
const X2: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean }> = ({ x, y, start, end = INF, center = true }) => (
  <Chip x={x} y={y} start={start} end={end} color={VIO} size={48} center={center}>×2</Chip>
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

type Term = { cx: number; tex: string; at: number; label?: string; labelAt?: number; color?: string };
/** A product row built term by term, each term centred at its own x with an optional label underneath. */
const Terms: React.FC<{ y: number; size?: number; terms: Term[]; end?: number }> = ({ y, size = 84, terms, end = INF }) => (
  <>
    {terms.map((t, i) => (
      <div key={i}>
        <Eq x={t.cx} y={y} center start={t.at} end={end} tex={t.tex} size={size} color={t.color} />
        {t.label && <Label x={t.cx} y={y + size * 1.4} start={t.labelAt ?? t.at} end={end} size={48} color={C.muted}>{t.label}</Label>}
      </div>
    ))}
  </>
);

// ---------- dice ----------
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
type Tone = 'grey' | 'teal' | 'vio' | 'grn' | 'red';
const TONES: Record<Tone, { bg: string; bd: string }> = {
  grey: { bg: NEU, bd: '#cfd4e2' },
  teal: { bg: TT, bd: GRN },
  vio: { bg: VT, bd: VIO },
  grn: { bg: 'rgba(33, 196, 93, 0.22)', bd: OK },
  red: { bg: 'rgba(239, 67, 67, 0.12)', bd: RED },
};
/** A die: real pips ("pips"), or a tile with the digit ("digit"). */
const Die: React.FC<{ x: number; y: number; size: number; face: number; start?: number; end?: number; mode?: 'pips' | 'digit'; tone?: Tone; dim?: number }> = ({
  x, y, size, face, start = 0, end = INF, mode = 'digit', tone = 'grey', dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const t = TONES[tone];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: mode === 'pips' ? '#fff' : t.bg,
      border: `${Math.max(4, size * 0.035)}px solid ${mode === 'pips' ? '#b4bccf' : t.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: p * (1 - ease(f, end - 7, 7)) * dim, transform: `translateY(${(1 - p) * -40}px) scale(${0.85 + 0.15 * Math.min(1.1, pop(f, start))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {mode === 'digit' ? (
        <span style={{ fontSize: Math.max(48, size * 0.56), fontWeight: 900, color: C.ink }}>{face}</span>
      ) : (
        PIPS[face].map((k) => (
          <div key={k} style={{ position: 'absolute', left: size * (0.2 + 0.3 * (k % 3)) - size * 0.085, top: size * (0.2 + 0.3 * Math.floor(k / 3)) - size * 0.085, width: size * 0.17, height: size * 0.17, borderRadius: '50%', background: C.ink }} />
        ))
      )}
    </div>
  );
};

/** n dice with "×" between them, centred on cx. */
const DiceRow: React.FC<{ cx: number; y: number; size: number; gap: number; faces: number[]; start?: number; end?: number }> = ({ cx, y, size, gap, faces, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  const n = faces.length;
  const total = n * size + (n - 1) * gap;
  const x0 = cx - total / 2;
  return (
    <>
      {faces.map((d, i) => <Die key={i} x={x0 + i * (size + gap)} y={y} size={size} face={d} mode="pips" start={start} end={end} />)}
      {faces.slice(1).map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + (i + 1) * size + i * gap, top: y, width: gap, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.5), fontWeight: 900, color: C.ink, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * (f >= start && f < end ? 1 : 0) }}>×</div>
      ))}
    </>
  );
};

/** The three face bins, compact, across the top (y), so they stay on screen through the solution. */
const BINS = [
  { x: 70, title: 'no ×2', faces: [1, 3, 5], tone: 'grey' as Tone, col: MET },
  { x: 675, title: 'one ×2', faces: [2, 6], tone: 'teal' as Tone, col: GRN },
  { x: 1280, title: 'two ×2', faces: [4], tone: 'vio' as Tone, col: VIO },
];
const MiniBins: React.FC<{ y: number; start?: number; end?: number }> = ({ y, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {BINS.map((b) => (
        <div key={b.title} style={{ position: 'absolute', left: b.x, top: y, width: 570, height: 100, boxSizing: 'border-box', background: '#fff', border: `5px solid ${b.col}`, borderRadius: 24 }}>
          <div style={{ position: 'absolute', left: 20, top: 0, height: 90, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, color: b.col }}>{b.title}</div>
          {b.faces.map((d, k) => <Die key={d} x={230 + k * 84} y={7} size={72} face={d} tone={b.tone} />)}
        </div>
      ))}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Three standard dice')} are rolled and their numbers are {mk(m2, 'multiplied')}. What is the probability that the product is {mk(m3, 'a multiple of 4')}?
    </div>
  );
};
const CH = [T`\dfrac{1}{2}`, T`\dfrac{5}{8}`, T`\dfrac{2}{3}`, T`\dfrac{3}{4}`, T`\dfrac{7}{8}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 12,
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size + 8} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s7 = wd(scene, 0, 'seven');
  const feels = wd(scene, 0, 'feels');
  const trap = wd(scene, 0, 'trap');
  const bad = ease(f, trap, 10);
  const wob = f >= feels && f < trap ? 4 * Math.sin((f - feels) / 3) : 0;
  return (
    <>
      <DiceRow cx={480} y={290} size={200} gap={110} faces={[3, 2, 5]} />
      <Chip x={480} y={560} center start={0} color={VIO} soft size={60}>multiple of 4?</Chip>
      <div style={{ position: 'absolute', left: 1250, top: 290, transform: `translateX(-50%) rotate(${wob}deg) scale(${0.9 + 0.1 * ease(f, s7, 12)})`, opacity: ease(f, s7, 10), whiteSpace: 'nowrap', background: bad > 0.5 ? 'rgba(239,67,67,0.10)' : '#fff', border: `6px solid ${RED}`, borderRadius: 40, padding: '8px 90px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <Tex tex={T`\dfrac{7}{8}`} size={150} color={bad > 0.5 ? RED : C.ink} />
      </div>
      <Label x={1640} y={400} start={feels} end={trap} size={140} color={AMB} weight={900}>?</Label>
      <Label x={1640} y={400} start={trap} size={140} color={RED} weight={900}>✗</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 3, 'one'), wd(scene, 3, 'five'), wd(scene, 3, 'two', 1), wd(scene, 3, 'three', 1), wd(scene, 3, 'seven')];
  return (
    <>
      <DiceRow cx={960} y={150} size={100} gap={70} faces={[3, 2, 5]} />
      <QCard y={290} w={1800} sz={52} m1={wd(scene, 1, 'three')} m2={wd(scene, 1, 'multiplied')} m3={wd(scene, 2, 'multiple')} />
      <ChoiceRow x={120} y={620} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const one = wd(scene, 0, 'one');
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={330} size={48} />
      {[1, 2, 3, 4, 5, 6].map((d, k) => <Die key={d} x={100 + k * 130} y={520} size={110} face={d} start={one + k * 5} />)}
      <Label x={960} y={520} start={one} center={false} w={880} size={56} color={C.ink}>
        <span style={{ marginLeft: 0 }}>1 to 6, each equally likely</span>
      </Label>
      <Chip x={960} y={720} center start={wd(scene, 1, 'four')} color={GRN} soft size={60}>product = 4, 8, 12, …</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={480} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: sort the faces into three bins ----------
const BX = [80, 680, 1280];
const BY = 330;
const BigBin: React.FC<{ i: number; start: number }> = ({ i, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const b = BINS[i];
  return (
    <div style={{ position: 'absolute', left: BX[i], top: BY, width: 560, height: 430, boxSizing: 'border-box', background: '#fff', border: `6px solid ${b.col}`, borderRadius: 32, opacity: ease(f, start, 10), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 56, fontWeight: 900, color: b.col }}>{b.title}</div>
    </div>
  );
};
const Twos: SceneComponent = ({ scene }) => {
  const b1 = at(scene, 1), b2 = at(scene, 2), b3 = at(scene, 3);
  const c = (i: number) => BX[i] + 280; // bin centre x
  const odd = [wd(scene, 1, 'one'), wd(scene, 1, 'three'), wd(scene, 1, 'five')];
  const one2 = wd(scene, 2, 'one');
  const t2 = wd(scene, 3, 'two', 2);
  return (
    <>
      {/* L1 */}
      <EqSplit x={100} y={160} size={72} parts={[[T`4 =`, wd(scene, 0, 'four')], [T`2`, wd(scene, 0, 'two')], [T`\times 2`, wd(scene, 0, 'two', 1)]]} />
      <Label x={650} y={172} center={false} start={wd(scene, 0, 'needs')} size={56}>need at least</Label>
      <X2 x={1100} y={165} center={false} start={wd(scene, 0, 'two', 2)} />
      <X2 x={1230} y={165} center={false} start={wd(scene, 0, 'factors')} />
      {/* L2: no x2 */}
      <BigBin i={0} start={b1} />
      {[1, 3, 5].map((d, k) => <Die key={d} x={BX[0] + 76 + k * 144} y={440} size={120} face={d} tone="grey" start={odd[k]} />)}
      {/* L3: one x2 */}
      <BigBin i={1} start={b2} />
      <Die x={BX[1] + 148} y={430} size={120} face={2} tone="teal" start={wd(scene, 2, 'two')} />
      <Die x={BX[1] + 292} y={430} size={120} face={6} tone="teal" start={wd(scene, 2, 'six')} />
      <X2 x={BX[1] + 208} y={575} start={one2} />
      <X2 x={BX[1] + 352} y={575} start={one2 + 8} />
      <EqSplit x={c(1)} y={655} center size={60} parts={[[T`6 =`, wd(scene, 2, 'six', 1)], [T`2`, wd(scene, 2, 'two', 2)], [T`\times 3`, wd(scene, 2, 'three')]]} />
      {/* L4: two x2 */}
      <BigBin i={2} start={b3} />
      <Die x={c(2) - 60} y={430} size={120} face={4} tone="vio" start={wd(scene, 3, 'four')} />
      <X2 x={c(2) - 62} y={575} start={t2} />
      <X2 x={c(2) + 62} y={575} start={t2 + 12} />
      <EqSplit x={c(2)} y={655} center size={60} parts={[[T`4 =`, wd(scene, 3, 'is')], [T`2`, wd(scene, 3, 'two')], [T`\times 2`, wd(scene, 3, 'two', 1)]]} />
    </>
  );
};

// ---------- solution 1: count the bad ones ----------
const FaintGrid: React.FC<{ x: number; y: number; cols: number; rows: number; color: string; start: number; end?: number }> = ({ x, y, cols, rows, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: cols * rows }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: (k % cols) * 86, top: Math.floor(k / cols) * 64, width: 66, height: 50, borderRadius: 14, background: color, opacity: 0.22 }} />
      ))}
    </div>
  );
};
const Slot: React.FC<{ x: number; y: number; start: number; tone: 'grey' | 'teal'; text: string; ghost?: boolean }> = ({ x, y, start, tone, text, ghost = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 200, height: 150, boxSizing: 'border-box', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap',
      background: tone === 'teal' ? TT : NEU, color: ghost ? C.muted : C.ink, border: ghost ? '6px dashed rgba(12,194,129,0.55)' : `6px solid ${tone === 'teal' ? GRN : '#cfd4e2'}`,
      opacity: ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>{text}</div>
  );
};
const Bad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const SX = [200, 460, 720];
  const sy = 300;
  const odd0 = wd(scene, 2, 'three');
  const teal0 = wd(scene, 3, 'shows');
  const p1 = wd(scene, 4, 'three');
  const p2 = p1 + 14;
  const cur = f < teal0 ? -1 : f < p1 ? 0 : f < p2 ? 1 : 2;
  const startK = [teal0, p1, p2];
  const m = wd(scene, 2, 'three', 1); // "three times three ..." (second 'three' in the line = first factor spoken)
  void m;
  return (
    <>
      <MiniBins y={135} />
      {/* L1-L2: good vs bad */}
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 100, top: 330, width: 780, height: 300, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 32, background: '#fff' }} />
        <Label x={490} y={345} start={wd(scene, 0, 'good')} size={56} color={OK} weight={900}>good rolls</Label>
        <FaintGrid x={150} y={425} cols={8} rows={3} color={OK} start={wd(scene, 0, 'many')} />
        <div style={{ position: 'absolute', left: 1040, top: 330, width: 780, height: 300, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 32, background: '#fff' }} />
        <Label x={1430} y={345} start={wd(scene, 0, 'bad')} size={56} color={RED} weight={900}>bad rolls</Label>
        <FaintGrid x={1190} y={440} cols={5} rows={2} color={RED} start={wd(scene, 0, 'bad')} end={L1} />
        <Label x={960} y={440} start={wd(scene, 0, 'count')} size={110} color={C.ink} weight={900}>→</Label>
        <Label x={1430} y={670} start={wd(scene, 0, 'count')} size={56} color={RED}>count the bad ones</Label>
        <Label x={1430} y={255} start={wd(scene, 1, 'fewer')} size={52} color={RED}>fewer than two ×2</Label>
        <Chip x={1080} y={415} start={wd(scene, 1, 'none')} color={MET} soft size={52}>no ×2</Chip>
        <Chip x={1080} y={520} start={wd(scene, 1, 'just')} color={GRN} soft size={52}>one ×2</Chip>
      </Win>
      {/* L3-L5: the slots */}
      <Win from={L2} to={L5}>
        {SX.map((x, k) => {
          const visited = f >= startK[k];
          const isCur = cur === k;
          const teal = isCur;
          const ghost = visited && !isCur && f >= L4;
          return <Slot key={k} x={x} y={sy} start={odd0 + k * 8} tone={teal ? 'teal' : 'grey'} text={teal ? '2 or 6' : 'odd'} ghost={ghost} />;
        })}
      </Win>
      {/* L3 */}
      <Terms y={540} end={L3} terms={[
        { cx: 300, tex: T`3`, at: wd(scene, 2, 'three', 1) },
        { cx: 560, tex: T`\times 3`, at: wd(scene, 2, 'three', 2) },
        { cx: 820, tex: T`\times 3`, at: wd(scene, 2, 'three', 3) },
        { cx: 1130, tex: T`= ${gc(27)}`, at: wd(scene, 2, 'twenty-seven') },
      ]} />
      {/* L4 */}
      <Label x={560} y={490} start={wd(scene, 3, 'one', 1)} end={L4} size={56} color={GRN}>one die has the ×2</Label>
      {/* L5 */}
      <Chip x={1040} y={330} start={p2 + 6} end={L5} color={AMB} size={56}>3 spots</Chip>
      <Terms y={530} end={L5} terms={[
        { cx: 300, tex: T`3`, at: p1, label: 'which die', labelAt: wd(scene, 4, 'die') },
        { cx: 600, tex: T`\times 2`, at: wd(scene, 4, 'two'), label: '2 or 6' },
        { cx: 900, tex: T`\times 9`, at: wd(scene, 4, 'nine'), label: 'odd pair' },
        { cx: 1250, tex: T`= ${gc(54)}`, at: wd(scene, 4, 'fifty-four') },
      ]} />
      {/* L6 */}
      <EqSplit x={960} y={330} center size={110} parts={[[T`27`, wd(scene, 5, 'twenty-seven')], [T`+ ${gc(54)}`, wd(scene, 5, 'plus')], [T`= 81`, wd(scene, 5, 'eighty-one')]]} lastColor={RED} />
      <Label x={960} y={520} start={wd(scene, 5, 'bad')} size={64} color={RED} weight={900}>bad rolls</Label>
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const R = wd(scene, 3, 'over');
  const end = lineEnd(scene, 3);
  const sixteen = wd(scene, 1, 'sixteen');
  return (
    <>
      <MiniBins y={135} />
      {/* L1 */}
      <EqSplit x={960} y={300} center size={96} end={L1} parts={[[T`6`, wd(scene, 0, 'six')], [T`\times 6`, wd(scene, 0, 'six', 1)], [T`\times 6`, wd(scene, 0, 'six', 2)], [T`= 216`, wd(scene, 0, 'two', 0, -24)]]} />
      <Win from={L1} to={L2}>
        <EqSplit x={960} y={620} center size={64} parts={[[T`6`, 0], [T`\times 6`, 0], [T`\times 6`, 0], [T`= 216`, 0]]} />
      </Win>
      <Label x={960} y={460} start={wd(scene, 0, 'all')} end={L1} size={64} color={C.muted}>all rolls</Label>
      {/* L2 */}
      <Win from={L1} to={L2}>
        <Eq x={640} y={310} center start={wd(scene, 1, 'eighty-one')} end={sixteen + 8} tex={T`\dfrac{81}{\phantom{216}}`} size={96} />
        <Eq x={640} y={310} center start={sixteen} tex={T`\dfrac{81}{216}`} size={96} />
        <Eq x={900} y={355} center start={wd(scene, 1, 'divide')} tex={T`=`} size={96} />
        <Eq x={1160} y={310} center start={wd(scene, 1, 'three')} tex={T`\dfrac{3}{8}`} size={96} color={GRN} />
        <Label x={900} y={250} start={wd(scene, 1, 'twenty-seven')} size={52} color={VIO}>÷ 27</Label>
        <Label x={900} y={470} start={wd(scene, 1, 'twenty-seven', 0, 8)} size={52} color={VIO}>÷ 27</Label>
      </Win>
      {/* L3-L4 */}
      <Win from={L2}>
        <Eq x={760} y={320} center start={L2 + 6} tex={T`1 - \dfrac{3}{8} =`} size={110} />
        <Label x={1130} y={340} start={wd(scene, 2, 'probability')} end={R} size={110} color={VIO} weight={900} center={false}>?</Label>
        <Eq x={1230} y={310} center start={R} tex={T`\dfrac{5}{8}`} size={130} color={OK} />
        <ChoiceRow x={300} y={660} size={60} start={L3} greenAt={R} />
        <Confetti x={1230} y={400} start={R} seed={3} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the even dice ----------
const GROUP: Tone[] = ['grey', 'teal', 'teal', 'teal', 'vio', 'vio', 'vio', 'vio'];
const EVENS = [0, 1, 1, 1, 2, 2, 2, 3];
const Bar: React.FC<{ y: number; start: number; end: number; glowAt: number; splitAt: number; oneAt: number }> = ({ y, start, end, glowAt, splitAt, oneAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sp = ease(f, splitAt, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)) }}>
      {EVENS.map((n, i) => {
        const t = TONES[GROUP[i]];
        const glow = i >= 4 && f >= glowAt;
        const one = i >= 1 && i <= 3 && f >= oneAt;
        return (
          <div key={i} style={{ position: 'absolute', left: 118 + i * 212 + (i < 4 ? -40 : 40) * sp, top: y, width: 200, height: 130, boxSizing: 'border-box', borderRadius: 26, background: glow ? 'rgba(33,196,93,0.22)' : one ? 'rgba(245,159,10,0.2)' : t.bg,
            border: `${glow || one ? 9 : 6}px solid ${glow ? OK : one ? AMB : t.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, boxShadow: glow ? `0 0 24px ${OK}` : 'none' }}>{n}</div>
        );
      })}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const mir = ease(f, wd(scene, 2, 'exactly'), 12);
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L2}>
        <Die x={700} y={290} size={170} face={6} tone="teal" start={wd(scene, 0, 'even')} />
        <X2 x={785} y={490} start={wd(scene, 0, 'factor')} />
        <Label x={1000} y={300} center={false} start={wd(scene, 0, 'even', 1)} size={64} color={GRN} weight={900}>every even die</Label>
        <Label x={1000} y={400} center={false} start={wd(scene, 0, 'least')} size={56}>brings at least one ×2</Label>
      </Win>
      {/* L2-L5: the tally bar */}
      <Bar y={330} start={wd(scene, 1, 'odd')} end={L6} glowAt={wd(scene, 1, 'two', 0)} splitAt={wd(scene, 2, 'or', 0)} oneAt={wd(scene, 4, 'exactly')} />
      <Label x={960} y={480} start={wd(scene, 1, 'eight')} end={L5} size={48} color={C.muted}>even dice in each of the 8 patterns</Label>
      <Label x={1384} y={250} start={wd(scene, 1, 'always')} end={L3} size={64} color={OK} weight={900}>always win</Label>
      {/* L3 */}
      <Label x={1424} y={250} start={wd(scene, 2, 'even')} end={L6} size={60} color={VIO} weight={900}>2+ even</Label>
      <Label x={496} y={250} start={wd(scene, 2, 'odd')} end={L6} size={60} color={MET} weight={900}>2+ odd</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: mir * (f >= L2 && f < L6 ? 1 : 0) }} width={1920} height={1080}>
        <g stroke={C.muted} strokeWidth={8} fill={C.muted}>
          <line x1={900} y1={395} x2={1020} y2={395} />
          <polygon points="880,395 910,375 910,415" />
          <polygon points="1040,395 1010,375 1010,415" />
        </g>
      </svg>
      {/* L4 */}
      <Eq x={1424} y={530} center start={wd(scene, 3, 'one')} end={L6} tex={T`\dfrac{1}{2}`} size={100} color={OK} />
      {/* L5 */}
      <Label x={602} y={490} start={wd(scene, 4, 'three')} end={L6} size={52} color={AMB}>3 of the 8</Label>
      <Eq x={602} y={550} center start={wd(scene, 4, 'three', 1)} end={L6} tex={T`\dfrac{3}{8}`} size={100} color={AMB} />
      {/* L6: zoom into a one-even pattern */}
      <Win from={L6} to={L7}>
        {[2, 4, 6].map((d, k) => {
          const pickedAt = wd(scene, 5, 'four');
          const win = d === 4 && f >= pickedAt;
          return <Die key={d} x={[520, 875, 1230][k]} y={290} size={170} face={d} tone={win ? 'grn' : 'grey'} start={wd(scene, 5, 'die') + k * 6} dim={f >= pickedAt && !win ? 0.45 : 1} />;
        })}
        <X2 x={605} y={490} start={wd(scene, 5, 'die') + 14} />
        <X2 x={925} y={490} start={wd(scene, 5, 'die') + 20} />
        <X2 x={1045} y={490} start={wd(scene, 5, 'die') + 20} />
        <X2 x={1315} y={490} start={wd(scene, 5, 'die') + 26} />
        <Label x={960} y={220} start={wd(scene, 5, 'die')} size={52} color={C.muted}>the even die shows</Label>
        <Label x={960} y={620} start={wd(scene, 5, 'one')} size={72} color={OK} weight={900}>1 of 3</Label>
      </Win>
      {/* L7 */}
      <EqSplit x={960} y={240} center size={80} end={L8 + 60} parts={[[T`\dfrac{3}{8}`, wd(scene, 6, 'three')], [T`\times \dfrac{1}{3}`, wd(scene, 6, 'one')], [T`= \dfrac{1}{8}`, wd(scene, 6, 'one', 1)]]} />
      <EqSplit x={960} y={500} center size={80} end={L8 + 60} parts={[[T`\dfrac{4}{8}`, wd(scene, 6, 'four')], [T`+ \dfrac{1}{8}`, wd(scene, 6, 'plus')], [T`= \dfrac{5}{8}`, wd(scene, 6, 'five')]]} lastColor={OK} />
      {/* L8 */}
      <Label x={960} y={260} start={L8 + 60} size={72} weight={900}>When to use it</Label>
      <Chip x={960} y={390} center start={wd(scene, 7, 'big')} color={VIO} soft size={60}>one big group wins for sure</Chip>
      <Chip x={960} y={520} center start={wd(scene, 7, 'small')} color={GRN} soft size={60}>+ one small case</Chip>
    </>
  );
};

// ---------- traps ----------
const Box: React.FC<{ x: number; y: number; start: number; act: [number, number]; children: React.ReactNode }> = ({ x, y, start, act, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = 1 - 0.6 * ease(f, act[1], 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 335, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * dim }}>{children}</div>
  );
};
const Head: React.FC<{ letter: string; tex: string; start: number }> = ({ letter, tex, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 16, top: 8, height: 130, background: RED, color: '#fff', borderRadius: 30, padding: '0 26px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%' }}>
      <span>{letter}</span>
      <div style={{ lineHeight: 1, display: 'flex', alignItems: 'center' }}><Tex tex={tex} size={48} color="#fff" /></div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const X = [40, 980];
  const Y = [145, 505];
  return (
    <>
      {/* E */}
      <Box x={X[0]} y={Y[0]} start={0} act={[0, L2]}>
        <Head letter="E" tex={T`\dfrac{7}{8}`} start={wd(scene, 0, 'e')} />
        <EqSplit x={300} y={8} size={56} parts={[[T`1 -`, wd(scene, 0, 'takes')], [T`\dfrac{1}{8}`, wd(scene, 0, 'one')], [T`= \dfrac{7}{8}`, wd(scene, 0, 'eight', 1)]]} />
        <Label x={24} y={165} center={false} start={wd(scene, 0, 'all-odd')} end={L1} size={48} color={RED}>only all-odd removed</Label>
        <Label x={24} y={165} center={false} start={wd(scene, 1, 'chance')} end={wd(scene, 1, 'but')} size={48} color={RED}>= chance of an EVEN product</Label>
        <Die x={24} y={155} size={96} face={2} tone="teal" start={wd(scene, 1, 'lone')} />
        <Label x={140} y={172} center={false} start={wd(scene, 1, 'two')} size={52} color={GRN}>2 or 6</Label>
        <X2 x={350} y={172} center={false} start={wd(scene, 1, 'two')} />
        <Label x={24} y={262} center={false} start={wd(scene, 1, 'not')} size={48} color={RED}>even, not a multiple of 4</Label>
      </Box>
      {/* A */}
      <Box x={X[1]} y={Y[0]} start={L2} act={[L2, L3]}>
        <Head letter="A" tex={T`\dfrac{1}{2}`} start={wd(scene, 2, 'a')} />
        <Label x={200} y={86} center={false} start={wd(scene, 2, 'required')} size={48} color={RED}>needs two even dice?</Label>
        <Die x={24} y={155} size={90} face={4} tone="vio" start={wd(scene, 2, 'one', 1)} />
        <X2 x={134} y={166} center={false} start={wd(scene, 2, 'one', 1, 5)} />
        <X2 x={254} y={166} center={false} start={wd(scene, 2, 'one', 1, 9)} />
        <Die x={390} y={155} size={90} face={3} tone="grey" start={wd(scene, 2, 'one', 1, 12)} />
        <Die x={500} y={155} size={90} face={5} tone="grey" start={wd(scene, 2, 'one', 1, 15)} />
        <Label x={24} y={262} center={false} start={wd(scene, 2, 'enough')} size={52} color={OK} weight={900}>one 4 is enough</Label>
      </Box>
      {/* D */}
      <Box x={X[0]} y={Y[1]} start={L3} act={[L3, L4]}>
        <Head letter="D" tex={T`\dfrac{3}{4}`} start={wd(scene, 3, 'd')} />
        <Eq x={300} y={34} start={wd(scene, 3, 'six', 1)} tex={T`6 = 2 \times 3`} size={60} />
        <div style={{ position: 'absolute', left: 20, top: 148, width: 410, height: 172, boxSizing: 'border-box', border: `5px solid ${VIO}`, borderRadius: 24, background: VT }} />
        <div style={{ position: 'absolute', left: 450, top: 148, width: 410, height: 172, boxSizing: 'border-box', border: `5px solid ${GRN}`, borderRadius: 24, background: TT }} />
        <Label x={225} y={156} start={wd(scene, 3, 'treated')} size={48} color={VIO}>two ×2</Label>
        <Label x={655} y={156} start={wd(scene, 3, 'treated')} size={48} color={GRN}>one ×2</Label>
        <Die x={185} y={235} size={80} face={6} tone="red" start={wd(scene, 3, 'six')} end={wd(scene, 3, 'six', 1)} />
        <Label x={290} y={238} center={false} start={wd(scene, 3, 'like')} end={wd(scene, 3, 'six', 1)} size={64} color={RED} weight={900}>✗</Label>
        <Die x={615} y={235} size={80} face={6} tone="teal" start={wd(scene, 3, 'six', 1)} />
      </Box>
      {/* C */}
      <Box x={X[1]} y={Y[1]} start={L4} act={[L4, INF]}>
        <Head letter="C" tex={T`\dfrac{2}{3}`} start={wd(scene, 4, 'c')} />
        <EqSplit x={270} y={14} size={56} parts={[[T`\dfrac{1}{6}`, wd(scene, 4, 'six')], [T`+ \dfrac{1}{2}`, wd(scene, 4, 'one', 1)], [T`= \dfrac{2}{3}`, wd(scene, 4, 'two', 1, 6)]]} />
        <Label x={24} y={160} center={false} start={wd(scene, 4, 'rolling')} end={L5} size={48} color={RED}>1/6 = a four shows up</Label>
        <Die x={24} y={200} size={84} face={4} tone="vio" start={wd(scene, 5, 'four')} />
        <Die x={128} y={200} size={84} face={3} tone="grey" start={wd(scene, 5, 'two')} />
        <Die x={232} y={200} size={84} face={5} tone="grey" start={wd(scene, 5, 'odd')} />
        <Eq x={352} y={178} start={wd(scene, 5, 'one')} tex={T`\to \dfrac{1}{8}`} size={56} color={OK} />
      </Box>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={960} y={190} start={wd(scene, 0, 'nolan')} size={72} weight={900}>Nolan rolls 2 dice</Label>
    <DiceRow cx={960} y={320} size={220} gap={140} faces={[2, 3]} start={wd(scene, 0, 'two')} />
    <Chip x={960} y={620} center start={wd(scene, 1, 'multiple')} color={VIO} soft size={64}>multiple of 4?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={760} y={190} start={0} size={64} weight={900}>Nolan rolls 2 dice</Label>
    <DiceRow cx={760} y={320} size={180} gap={110} faces={[2, 3]} start={0} />
    <Chip x={760} y={580} center start={0} color={VIO} soft size={60}>multiple of 4?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const R = wd(scene, 5, 'over');
  const end = lineEnd(scene, 5);
  return (
    <>
      {/* L1-L3 */}
      <Win from={0} to={L4 + 30}>
        <Label x={160} y={180} start={wd(scene, 0, 'two')} center={false} size={52} color={C.muted}>2 dice</Label>
        <EqSplit x={420} y={165} size={84} parts={[[T`6`, wd(scene, 0, 'six')], [T`\times 6`, wd(scene, 0, 'six', 1)], [T`= 36`, wd(scene, 0, 'thirty-six')]]} />
        <Label x={1000} y={185} start={wd(scene, 0, 'rolls')} center={false} size={52} color={C.muted}>all rolls</Label>
        {/* L2 */}
        <Die x={150} y={330} size={110} face={1} start={wd(scene, 1, 'both')} tone="grey" />
        <Die x={290} y={330} size={110} face={3} start={wd(scene, 1, 'both', 0, 6)} tone="grey" />
        <Label x={440} y={350} center={false} start={wd(scene, 1, 'odd')} size={56} color={MET}>both odd</Label>
        <EqSplit x={800} y={335} size={84} parts={[[T`3`, wd(scene, 1, 'three')], [T`\times 3`, wd(scene, 1, 'three', 1)], [T`= 9`, wd(scene, 1, 'nine')]]} />
        {/* L3 */}
        <Win from={L3} to={INF}>
          <div style={{ position: 'absolute', left: 130, top: 505, width: 190, height: 110, boxSizing: 'border-box', borderRadius: 24, background: TT, border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>2 or 6</div>
          <div style={{ position: 'absolute', left: 340, top: 505, width: 150, height: 110, boxSizing: 'border-box', borderRadius: 24, background: NEU, border: '6px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>odd</div>
        </Win>
        <Terms y={500} size={84} terms={[
          { cx: 760, tex: T`2`, at: wd(scene, 2, 'two', 1), label: 'which die', labelAt: wd(scene, 2, 'which') },
          { cx: 1000, tex: T`\times 2`, at: wd(scene, 2, 'two', 3), label: '2 or 6', labelAt: wd(scene, 2, 'face') },
          { cx: 1290, tex: T`\times 3`, at: wd(scene, 2, 'three'), label: 'odd partner', labelAt: wd(scene, 2, 'odd') },
          { cx: 1590, tex: T`= ${gc(12)}`, at: wd(scene, 2, 'twelve') },
        ]} />
      </Win>
      {/* L4 */}
      <Win from={L4}>
        <EqSplit x={380} y={170} size={96} parts={[[T`9`, wd(scene, 3, 'nine')], [T`+ 12`, wd(scene, 3, 'twelve')], [T`= 21`, wd(scene, 3, 'twenty-one')]]} lastColor={RED} />
        <Label x={1330} y={190} start={wd(scene, 3, 'bad')} center={false} size={56} color={RED}>bad rolls</Label>
        <EqSplit x={380} y={340} size={96} parts={[[T`36`, wd(scene, 3, 'thirty-six')], [T`- 21`, wd(scene, 3, 'twenty-one', 1)], [T`= 15`, wd(scene, 3, 'fifteen')]]} lastColor={OK} />
        <Label x={1330} y={360} start={wd(scene, 3, 'good')} center={false} size={56} color={OK}>good rolls</Label>
        {/* L5-L6 */}
        <Eq x={640} y={540} center start={wd(scene, 4, 'fifteen')} tex={T`\dfrac{15}{36} =`} size={100} />
        <Label x={900} y={575} center={false} start={wd(scene, 4, 'simplifies')} end={R} size={110} color={VIO} weight={900}>?</Label>
        <Eq x={980} y={540} center start={R} tex={T`\dfrac{5}{12}`} size={110} color={OK} />
        <Confetti x={980} y={640} start={R} seed={7} />
      </Win>
      <Chime start={end} />
      {void L2 as unknown as null}
      {void L5 as unknown as null}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={200} start={wd(scene, 0, 'multiple')} end={L2} size={60} weight={900}>Multiple of 4 → need two ×2 chips.</Label>
      <Label x={960} y={290} start={wd(scene, 0, 'sort')} end={L2} size={60} weight={900} color={GRN}>Sort every face by its ×2s.</Label>
      <MiniBins y={450} start={wd(scene, 0, 'sort')} end={L2} />
      <Label x={960} y={240} start={wd(scene, 1, 'good')} size={66} weight={900}>Many good cases?</Label>
      <Label x={960} y={350} start={wd(scene, 1, 'count')} size={60} color={RED} weight={900}>Count the bad ones, then</Label>
      <Chip x={960} y={470} center start={wd(scene, 1, 'one')} color={GRN} soft size={72}>1 − bad</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-twos': Twos,
  'sol1-bad': Bad,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three dice multiplied, "= ?". No answer, no choices, no bins.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['A', 'Multiple', <span key="u" style={{ color: RED }}>of 4?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {[3, 2, 5].map((d, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {i > 0 && <span style={{ fontSize: 64, fontWeight: 900 }}>×</span>}
            <div style={{ position: 'relative', width: 170, height: 170, boxSizing: 'border-box', borderRadius: 34, background: '#fff', border: '7px solid #b4bccf', boxShadow: '0 6px 16px rgba(30,40,80,0.15)' }}>
              {PIPS[d].map((k) => (
                <div key={k} style={{ position: 'absolute', left: 170 * (0.2 + 0.3 * (k % 3)) - 15, top: 170 * (0.2 + 0.3 * Math.floor(k / 3)) - 15, width: 30, height: 30, borderRadius: '50%', background: C.ink }} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 56px', fontSize: 110, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>= ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
