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

export const SLUG = '2026-12-14-primes-product-11-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth occurrence of a spoken token in line i (hyphenated numbers are one token: "twenty-one"). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i).filter((w) => w[0] === word);
  if (!ws[nth]) throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
  return s.lines[i].from + ws[nth][1] + off;
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const k = ws.findIndex((w) => w[0] === after);
    if (k < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
    cur = k + 1;
  }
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const X = vc('x');
const Y = vc('y');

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
/** Several parts on one baseline, each fading in at its own frame (a value shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: w && center ? 'center' : undefined, lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Fades in at `on`; dims to 30 % at `off` (the trap cards). */
const Dim: React.FC<{ on: number; off: number; children: React.ReactNode }> = ({ on, off, children }) => {
  const f = useCurrentFrame();
  if (f < on - 1) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, on, 10) * (1 - 0.7 * ease(f, off, 10)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string }> = ({ x, y, start, end = INF, size = 64, color = OK }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} weight={900} center={false}>✓</Label>
);

// ---------- the prime cards ----------
const CW = 120, CH = 150;
const PCard: React.FC<{ x: number; y: number; s: number; label: string; flip?: number; color?: string; glow?: boolean }> = ({ x, y, s, label, flip, color = GRN, glow = false }) => {
  const f = useCurrentFrame();
  const t = flip === undefined ? 1 : Math.min(1, Math.max(0, (f - flip) / 14));
  const up = flip === undefined || t >= 0.5;
  const sx = flip === undefined ? 1 : Math.abs(1 - 2 * t);
  const isVar = label === 'x' || label === 'y';
  const gl = glow && flip !== undefined && f >= flip + 8 ? 14 + 10 * Math.sin((f - flip) / 6) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW * s, height: CH * s, boxSizing: 'border-box', borderRadius: 22 * s, transform: `scaleX(${sx})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: up ? '#fff' : 'linear-gradient(135deg, #8a74ff, #6a55e8)', border: `${Math.max(4, 6 * s)}px solid ${up ? color : '#5b44d6'}`, boxShadow: `0 ${6 * s}px ${20 * s}px rgba(30,40,80,0.12)${gl ? `, 0 0 ${gl}px ${color}` : ''}` }}>
      {up ? (
        <span style={{ fontSize: 80 * s, fontWeight: 900, color, fontStyle: isVar ? 'italic' : 'normal', lineHeight: 1 }}>{label}</span>
      ) : (
        <div style={{ width: '70%', height: '78%', borderRadius: 14 * s, border: '4px solid rgba(255,255,255,0.45)' }} />
      )}
    </div>
  );
};

type CardDef = { label: string; flip?: number; color?: string; glow?: boolean };
const gapOf = (s: number) => Math.round(60 * s) + 20;
const rowWidth = (s: number) => 3 * CW * s + 2 * gapOf(s);
/** Three prime cards with "×" between them and an optional KaTeX tail to the right. */
const CardsRow: React.FC<{ x: number; y: number; s: number; cards: [CardDef, CardDef, CardDef]; tail?: string; tailAt?: number; tailSize?: number; start?: number; end?: number }> = ({
  x, y, s, cards, tail, tailAt = 0, tailSize = 56, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = gapOf(s);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {cards.map((c, i) => (
        <PCard key={i} x={x + i * (CW * s + g)} y={y} s={s} label={c.label} flip={c.flip} color={c.color} glow={c.glow} />
      ))}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: x + (i + 1) * CW * s + i * g, top: y + 75 * s, width: g, textAlign: 'center', transform: 'translateY(-50%)', fontSize: Math.max(56, 64 * s), fontWeight: 900, color: C.ink }}>×</div>
      ))}
      {tail && f >= tailAt && (
        <div style={{ position: 'absolute', left: x + rowWidth(s) + 28, top: y + 75 * s, transform: 'translateY(-50%)', whiteSpace: 'nowrap', opacity: ease(f, tailAt, 10) }}>
          <Tex tex={tail} size={tailSize} />
        </div>
      )}
    </div>
  );
};
const TOP_TAIL = T`= ${gc(11)} \times (\text{sum})`;
const topCards = (flips?: [number?, number?, number?]): [CardDef, CardDef, CardDef] => [
  { label: '11', color: GRN, flip: flips?.[0] }, { label: 'x', color: VIO, flip: flips?.[1] }, { label: 'y', color: VIO, flip: flips?.[2] },
];

// ---------- question card and the five choices ----------
const QTEXT_A = 'Three ';
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {QTEXT_A}{mk(m1, 'different prime numbers')} have a {mk(m2, <>product equal to <Tex tex="11" size={sz} /> times their sum</>)}. What is the {mk(m3, 'largest possible sum')} of the three primes?
    </div>
  );
};
const CHOICES = ['21', '24', '26', '30', '33'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {'ABCDE'[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const work = wd(scene, 0, 'work');
  const tw = wd(scene, 0, 'twenty-one');
  const done = wd(scene, 0, 'is');
  const CX = 300, CY = 360, S = 1.2;
  const wig = Math.sin((f - done) / 3) * 10 * ease(f, done, 10);
  return (
    <>
      <CardsRow x={CX} y={CY} s={S} cards={[{ label: '?' }, { label: '?' }, { label: '?' }].map((c) => ({ ...c, flip: INF })) as [CardDef, CardDef, CardDef]} />
      <Chip x={CX} y={236} start={2} color={VIO} size={56}>Delia</Chip>
      <div style={{ position: 'absolute', left: CX + rowWidth(S) - 60, top: CY - 80, width: 130, height: 130, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, transform: `scale(${f < work ? 0 : pop(f, work)})`, boxShadow: '0 10px 28px rgba(33,196,93,0.4)' }}>✓</div>
      <div style={{ position: 'absolute', left: 1080, top: 300, width: 400, height: 230, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, opacity: ease(f, tw, 8), transform: `scale(${0.8 + 0.2 * pop(f, tw)})`, boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>
        21
      </div>
      <div style={{ position: 'absolute', left: 1046, top: 400, width: 36, height: 36, background: '#fff', borderLeft: `6px solid ${VIO}`, borderBottom: `6px solid ${VIO}`, transform: 'rotate(45deg)', opacity: ease(f, tw, 8) }} />
      <div style={{ position: 'absolute', left: 1540, top: 270, fontSize: 220, fontWeight: 900, color: RED, opacity: ease(f, done, 8), transform: `rotate(${wig}deg)` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = sq(scene, 3, 'twenty-one twenty-four twenty-six thirty thirty-three');
  return (
    <>
      <CardsRow x={60} y={125} s={0.6} cards={[{ label: '?', flip: INF }, { label: '?', flip: INF }, { label: '?', flip: INF }]} />
      <Label x={60 + rowWidth(0.6) + 40} y={150} center={false} start={4} size={50} color={VIO}>Delia: all three work</Label>
      <QCard y={250} w={1800} sz={54} m1={wd(scene, 1, 'different')} m2={wd(scene, 1, 'product')} m3={wd(scene, 2, 'largest')} />
      <ChoiceRow x={60} y={510} size={58} start={6} pulses={pulses} />
      <Label x={60} y={650} center={false} start={wd(scene, 3, 'twenty-one')} size={50} color={C.muted}>↑ Delia says 21</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [m, e] = sq(scene, 0, 'multiply eleven');
  const [, , , add] = sq(scene, 0, 'multiply eleven times add');
  const rep = wd(scene, 1, 'repeat');
  const big = wd(scene, 1, 'biggest');
  return (
    <>
      <QCard w={940} sz={48} y={150} />
      <ChoiceRow x={60} y={470} size={48} />
      <Label x={1010} y={150} center={false} start={m} size={56} color={C.muted}>What we know</Label>
      <Label x={1010} y={235} center={false} start={m} size={52} color={VIO}>3 primes: p, q, r</Label>
      <EqSplit x={1010} y={330} parts={[[T`p \times q \times r`, m + 14], [T`= 11 \times (p + q + r)`, e]]} size={56} />
      <Label x={1010} y={450} center={false} start={rep - 12} size={56}>all different</Label>
      <Label x={1010} y={550} center={false} start={big} size={56} color={GRN} weight={900}>find the LARGEST sum</Label>
      <div style={{ display: 'none' }}>{add}</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the eleven ----------
const Eleven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const flip1 = wd(scene, 1, 'eleven');
  const flip2 = wd(scene, 2, 'x');
  const flip3 = wd(scene, 2, 'y');
  const mv = ease(f, L4, 22);
  const s = 1 - 0.4 * mv;
  const rx = 700 - 600 * mv;
  const ry = 250 - 122 * mv;
  // magnifier sweeps over the three cards (centers at 760, 960, 1160) and rests on card 1
  const mx = interpolate(f, [wd(scene, 1, 'builds'), wd(scene, 1, 'builds') + 40, wd(scene, 1, 'so') + 6, wd(scene, 1, 'so') + 36, flip1 - 4], [1160, 1160, 960, 760, 760], clamp);
  const mo = ease(f, wd(scene, 1, 'builds') - 8, 8) * (1 - ease(f, flip1 - 2, 8));
  const row = (cancel: boolean): Part[] => [
    [cancel ? T`\textcolor{#ef4343}{\cancel{11}}` : gc(11), wd(scene, 3, 'eleven')],
    [T`\cdot ${X}`, wd(scene, 3, 'x')],
    [T`\cdot ${Y}`, wd(scene, 3, 'y')],
    [T`=`, wd(scene, 3, 'equals')],
    [cancel ? T`\textcolor{#ef4343}{\cancel{11}}` : gc(11), wd(scene, 3, 'eleven', 1)],
    [T`\cdot (`, wd(scene, 3, 'times', 2)],
    [X, wd(scene, 3, 'x', 1)],
    [T`+ ${Y}`, wd(scene, 3, 'plus')],
    [T`+ 11 )`, wd(scene, 3, 'eleven', 2)],
  ];
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={100} y={290} size={64} parts={[[T`\text{product}`, wd(scene, 0, 'product')], [T`= ${gc(11)}`, wd(scene, 0, 'eleven')], [T`\times (\text{whole number})`, wd(scene, 0, 'times')]]} />
        <Chip x={100} y={450} start={wd(scene, 0, 'eleven', 1)} color={GRN} size={64}>11</Chip>
        <Label x={270} y={450} center={false} start={wd(scene, 0, 'divides')} size={64}>→ divides the product</Label>
      </Win>
      <Win from={L2} to={L4 - 12}>
        <Label x={960} y={470} start={wd(scene, 1, 'multiplying')} end={L3} size={56}>a product of three primes</Label>
        <Label x={960} y={550} start={wd(scene, 1, 'only')} end={L3} size={56} color={VIO}>only those primes inside</Label>
        <Label x={760} y={640} start={wd(scene, 1, 'one')} end={L3} size={56} center={false}>one card must be</Label>
        <Chip x={1260} y={632} start={flip1} end={L3} color={GRN} size={56}>11</Chip>
      </Win>
      <CardsRow x={rx} y={ry} s={s} start={L2 - 4} cards={[{ label: '11', color: GRN, flip: flip1, glow: true }, { label: 'x', color: VIO, flip: flip2 }, { label: 'y', color: VIO, flip: flip3 }]} tail={TOP_TAIL} tailAt={wd(scene, 3, 'the')} />
      {/* magnifier */}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: mo }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <circle cx={mx} cy={335} r={78} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={12} />
        <line x1={mx + 55} y1={390} x2={mx + 110} y2={450} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
      </svg>
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={470} center size={72} parts={[[T`${X} < ${Y}`, wd(scene, 2, 'smaller')]]} />
        <EqSplit x={960} y={570} center size={64} parts={[[T`${X} \neq`, wd(scene, 2, 'neither')], [T`11`, wd(scene, 2, 'eleven')]]} />
        <EqSplit x={960} y={660} center size={64} parts={[[T`${Y} \neq`, wd(scene, 2, 'neither', 0, 8)], [T`11`, wd(scene, 2, 'eleven')]]} />
      </Win>
      <Win from={L4}>
        <EqSplit x={100} y={290} size={64} parts={row(false)} end={wd(scene, 4, 'eleven') + 8} />
        <EqSplit x={100} y={290} size={64} parts={row(true).map(([t]) => [t, wd(scene, 4, 'eleven')] as Part)} />
      </Win>
      <Win from={L5}>
        <EqSplit x={960} y={452} center size={72} parts={[[T`${X} \cdot ${Y}`, wd(scene, 4, 'x')], [T`=`, wd(scene, 4, 'equals')], [T`${X}`, wd(scene, 4, 'x', 1)], [T`+ ${Y}`, wd(scene, 4, 'plus')], [T`+ 11`, wd(scene, 4, 'eleven', 1)]]} />
        <Box x={640} y={436} w={640} h={120} start={wd(scene, 4, 'eleven', 1)} color={GRN} fill="rgba(0,0,0,0)" />
      </Win>
    </>
  );
};

// ---------- solution 1: the list ----------
const RULE = T`${X}${Y} = ${X} + ${Y} + 11`;
const RuleBox: React.FC<{ x: number; y: number; start?: number }> = ({ x, y, start = 0 }) => (
  <Chip x={x} y={y} start={start} color={GRN} soft size={50}><Tex tex={RULE} size={56} /></Chip>
);
const TX = 40, TW = 1220;
const rowY = (k: number) => 330 + 95 * k;
const COL_X = 150, COL_EQ = 290, COL_Y = 740, COL_P = 870;
type Step = Part[];
const TRow: React.FC<{ k: number; xv: string; xAt: number; steps: Step[]; yv?: string; yAt?: number; yColor?: string; mark?: React.ReactNode; markAt?: number; end?: number }> = ({
  k, xv, xAt, steps, yv, yAt = 0, yColor = C.ink, mark, markAt = 0, end = INF,
}) => (
  <>
    <Eq x={COL_X} y={rowY(k)} start={xAt} end={end} tex={xv} size={64} color={VIO} />
    {steps.map((parts, i) => (
      <EqSplit key={i} x={COL_EQ} y={rowY(k)} parts={parts} size={56} end={Math.min(end, i + 1 < steps.length ? steps[i + 1][0][1] : INF)} />
    ))}
    {yv !== undefined && <Eq x={COL_Y - 30} y={rowY(k)} start={yAt} end={end} tex={yv} size={64} color={yColor} />}
    {mark !== undefined && <Label x={COL_P} y={rowY(k) + 2} center={false} start={markAt} end={end} size={56} weight={900} color={yColor === RED ? RED : OK}>{mark}</Label>}
  </>
);

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const tableEnd = L(9);
  const swapP = ease(f, wd(scene, 4, 'swapped'), 26);
  const [t3, t7, t11] = sq(scene, 6, 'three seven eleven');
  const delia = wd(scene, 6, "delia's");
  const l9 = L(8);
  const end9 = lineEnd(scene, 8);
  const a2 = wd(scene, 7, 'two');
  const RX = 1330;
  return (
    <>
      <CardsRow x={100} y={128} s={0.6} cards={topCards()} tail={TOP_TAIL} />
      <RuleBox x={1000} y={123} start={4} />
      {/* table */}
      <Win from={0} to={tableEnd}>
        <Box x={TX} y={235} w={TW} h={490} start={0} color="#cfd4e2" />
        <Eq x={COL_X} y={250} start={2} tex={X} size={64} />
        <Label x={COL_EQ} y={256} center={false} start={2} size={52} color={C.muted}>equation</Label>
        <Eq x={COL_Y - 30} y={250} start={2} tex={Y} size={64} />
        <Label x={COL_P} y={256} center={false} start={2} size={52} color={C.muted}>prime?</Label>
        <TRow k={0} xv="2" xAt={wd(scene, 1, 'two')}
          steps={[[[T`2${Y}`, wd(scene, 1, 'two', 1)], [T`= ${Y}`, wd(scene, 1, 'y', 1)], [T`+ 13`, wd(scene, 1, 'thirteen')]], [[T`${Y} =`, wd(scene, 1, 'y', 2)], [T`13`, wd(scene, 1, 'thirteen', 1)]]]}
          yv="13" yAt={wd(scene, 1, 'thirteen', 1)} mark="✓" markAt={wd(scene, 1, 'prime')} />
        <TRow k={1} xv="3" xAt={wd(scene, 2, 'three')}
          steps={[[[T`3${Y}`, wd(scene, 2, 'three', 1)], [T`= ${Y}`, wd(scene, 2, 'y', 1)], [T`+ 14`, wd(scene, 2, 'fourteen')]], [[T`2${Y}`, wd(scene, 2, 'two')], [T`= 14`, wd(scene, 2, 'fourteen', 1)]], [[T`${Y} =`, wd(scene, 2, 'y', 3)], [T`7`, wd(scene, 2, 'seven')]]]}
          yv="7" yAt={wd(scene, 2, 'seven')} mark="✓" markAt={wd(scene, 2, 'prime')} />
        <TRow k={2} xv="5" xAt={wd(scene, 3, 'five')}
          steps={[[[T`5${Y}`, wd(scene, 3, 'five', 1)], [T`= ${Y}`, wd(scene, 3, 'y', 1)], [T`+ 16`, wd(scene, 3, 'sixteen')]], [[T`4${Y}`, wd(scene, 3, 'four')], [T`= 16`, wd(scene, 3, 'sixteen', 1)]], [[T`${Y} =`, wd(scene, 3, 'y', 3)], [T`4`, wd(scene, 3, 'four', 1)]]]}
          yv="4" yAt={wd(scene, 3, 'four', 1)} yColor={RED} mark="✗ not prime" markAt={wd(scene, 3, 'not')} />
        <TRow k={3} xv="7" xAt={wd(scene, 4, 'seven')} steps={[]} yv="3" yAt={wd(scene, 4, 'three')} />
        <Label x={COL_EQ} y={rowY(3) + 8} center={false} start={wd(scene, 4, 'three', 1)} size={48} color={AMB}>3 and 7 again</Label>
        {/* curved arrow from the x = 7 row back to the x = 3 row */}
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: swapP > 0 ? 1 : 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <path d={`M 128 ${rowY(3) + 38} C 40 ${rowY(3) + 38}, 40 ${rowY(1) + 38}, 128 ${rowY(1) + 38}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - swapP} />
          {swapP > 0.95 && <polygon points={`134,${rowY(1) + 38} 108,${rowY(1) + 22} 108,${rowY(1) + 54}`} fill={AMB} />}
        </svg>
      </Win>
      {/* L6: the y column shrinks */}
      <Win from={L(5)} to={L(6)}>
        <div style={{ position: 'absolute', left: COL_Y - 100, top: 310, width: 170, height: 395, borderRadius: 30, border: `5px solid ${AMB}`, background: 'rgba(245,159,10,0.10)' }} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <line x1={COL_P - 40} y1={330} x2={COL_P - 40} y2={650} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
          <polygon points={`${COL_P - 40},685 ${COL_P - 65},645 ${COL_P - 15},645`} fill={AMB} />
        </svg>
        <Label x={1590} y={320} start={wd(scene, 5, 'bigger')} size={52} w={560}>bigger {'x'}, smaller y</Label>
        <Label x={1590} y={460} start={wd(scene, 5, 'already')} size={52} w={560} color={GRN}>y &lt; x: already checked</Label>
      </Win>
      {/* L7-L8: the two sets */}
      <Chip x={RX} y={250} start={delia} color={VIO} size={52}>Delia's set</Chip>
      <CardsRow x={RX} y={330} s={0.6} start={L(6)} cards={[{ label: '3', flip: t3, color: GRN }, { label: '7', flip: t7, color: GRN }, { label: '11', flip: t11, color: GRN }]} />
      <EqSplit x={RX} y={445} size={56} parts={[[T`3 + 7 + 11`, wd(scene, 6, 'add')], [T`= 21`, wd(scene, 6, 'twenty-one')]]} />
      <Chip x={RX} y={550} start={a2} color={VIO} soft size={52}><Tex tex={T`\{2,\ 11,\ 13\}`} size={56} /></Chip>
      <EqSplit x={RX} y={655} size={56} parts={[[T`2 + 11 + 13 =`, wd(scene, 7, 'add')],
        [<span key="r" style={{ display: 'inline-block', fontSize: 78, fontWeight: 900, color: f >= l9 ? OK : AMB, transform: `scale(${f >= l9 ? 1 + 0.5 * Math.max(0, 1 - (f - l9) / 14) * pop(f, l9) : 1})` }}>{f >= l9 ? '26' : '?'}</span>, wd(scene, 7, 'more')]]} />
      <Confetti x={1700} y={560} start={l9} seed={7} />
      <ChoiceRow x={60} y={745} size={48} start={l9} greenAt={l9 + 2} />
      {/* L10: check */}
      <Win from={L(9)}>
        <EqSplit x={100} y={310} size={64} parts={[[T`2`, wd(scene, 9, 'two')], [T`\times 11`, wd(scene, 9, 'eleven')], [T`\times 13`, wd(scene, 9, 'thirteen')], [T`= 286`, wd(scene, 9, 'eighty-six')]]} />
        <EqSplit x={100} y={440} size={64} parts={[[T`11`, wd(scene, 9, 'eleven', 1)], [T`\times 26`, wd(scene, 9, 'twenty-six')], [T`= 286`, wd(scene, 9, 'eighty-six', 1)]]} />
        <Mk x={800} y={430} start={wd(scene, 9, 'too')} size={90} />
      </Win>
      <Chime start={end9} />
    </>
  );
};

// ---------- solution 2 ----------
const FP = [['1', '12'], ['2', '6'], ['3', '4']];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [p1, p2, p3] = [sq(scene, 2, 'one twelve'), sq(scene, 2, 'two six'), sq(scene, 2, 'three four')];
  const pr = [p1, p2, p3];
  const [r1a, r1b] = sq(scene, 3, 'two thirteen');
  const [r2a, r2b] = sq(scene, 3, 'three seven');
  const [r3a, r3b] = sq(scene, 3, 'four five');
  const RX = 1060;
  const ys = [235, 345, 455];
  const out = wd(scene, 3, 'isn\'t');
  return (
    <>
      <CardsRow x={100} y={128} s={0.6} cards={topCards()} tail={TOP_TAIL} />
      <RuleBox x={1000} y={123} start={0} />
      <EqSplit x={100} y={235} size={60} parts={[[T`${X}${Y}`, wd(scene, 0, 'x', 1)], [T`- ${X}`, wd(scene, 0, 'minus')], [T`- ${Y}`, wd(scene, 0, 'minus', 1)], [T`= 11`, wd(scene, 0, 'eleven')]]} />
      <EqSplit x={100} y={345} size={60} parts={[[T`${X}${Y} - ${X} - ${Y}`, wd(scene, 1, 'add')], [T`+ 1`, wd(scene, 1, 'one')], [T`= 11 + 1`, wd(scene, 1, 'both')]]} />
      <EqSplit x={100} y={470} size={64} parts={[[T`(${X} - 1)`, wd(scene, 1, 'one', 1)], [T`(${Y} - 1)`, wd(scene, 1, 'one', 2)], [T`= 12`, wd(scene, 1, 'twelve')]]} />
      <Box x={80} y={452} w={820} h={116} start={wd(scene, 1, 'twelve')} color={GRN} fill="rgba(0,0,0,0)" />
      {/* factor pairs */}
      {FP.map(([a, b], k) => (
        <EqSplit key={k} x={RX} y={ys[k]} size={60} parts={[[`${a}`, pr[k][0]], [T`\times ${b}`, pr[k][1]]]} />
      ))}
      <EqSplit x={RX + 330} y={ys[0]} size={60} color={OK} parts={[[T`\to 2`, r1a], [T`,\ 13`, r1b]]} />
      <EqSplit x={RX + 330} y={ys[1]} size={60} color={OK} parts={[[T`\to 3`, r2a], [T`,\ 7`, r2b]]} />
      <EqSplit x={RX + 330} y={ys[2]} size={60} parts={[[T`\to 4`, r3a], [T`,\ 5`, r3b]]} />
      <Mk x={RX + 640} y={ys[0] - 2} start={r1b + 14} />
      <Mk x={RX + 640} y={ys[1] - 2} start={r2b + 14} />
      <Strike x={RX + 320} y={ys[2] + 40} w={290} start={out} />
      <Label x={RX + 330} y={565} center={false} start={out} size={52} color={RED}>4 isn't prime</Label>
      <Label x={960} y={580} start={wd(scene, 4, 'when')} size={60} weight={900} color={VIO}>When to use it</Label>
      <Chip x={960} y={648} center start={wd(scene, 4, 'a')} color={GRN} soft size={52}>a product and a sum in one equation → add 1, then factor</Chip>
      <ChoiceRow x={60} y={752} size={48} start={L(0)} greenAt={L(0)} />
    </>
  );
};

// ---------- traps ----------
const CARD_W = 580;
const TrapHead: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => (
  <Chip x={x} y={y} start={start} color={RED} size={54}>{children}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const CA = 40, CB = 670, CD = 1300;
  const TOP = 150, H = 670;
  const [s3, s7, s11] = sq(scene, 0, 'three seven eleven');
  const test = wd(scene, 1, 'testing');
  const dots = [2, 3, 5, 7];
  const f = useCurrentFrame();
  const bars: [number, number, string][] = [[21, wd(scene, 4, 'bigger'), OK], [26, wd(scene, 4, 'bigger', 0, 10), OK], [30, wd(scene, 4, 'thirty'), RED], [33, wd(scene, 4, 'thirty-three'), RED]];
  const BASE = 700;
  return (
    <>
      <Dim on={0} off={L(2)}>
        <Box x={CA} y={TOP} w={CARD_W} h={H} start={0} />
        <TrapHead x={CA + 24} y={TOP + 22} start={wd(scene, 0, 'twenty-one')}>A 21</TrapHead>
        <EqSplit x={CA + 24} y={TOP + 130} size={60} parts={[[T`\{3`, s3], [T`,\ 7`, s7], [T`,\ 11\}`, s11]]} />
        <EqSplit x={CA + 24} y={TOP + 215} size={56} parts={[[T`3 + 7 + 11`, s11 + 6], [T`= 21`, s11 + 16]]} />
        <Label x={CA + 24} y={TOP + 300} center={false} start={wd(scene, 0, 'works')} size={52} color={OK}>works ✓</Label>
        <Label x={CA + 24} y={TOP + 365} center={false} start={wd(scene, 0, 'largest')} size={52} color={RED}>not the largest</Label>
        {dots.map((d, i) => {
          const X0 = CA + 24 + i * 120;
          const skipped = d === 2 && f < wd(scene, 1, 'two');
          const back = d === 2 && f >= wd(scene, 1, 'two');
          return (
            <div key={d} style={{ position: 'absolute', left: X0, top: TOP + 470, width: 90, height: 90, borderRadius: '50%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
              background: back ? OK : '#fff', color: back ? '#fff' : C.ink, border: `5px solid ${back ? OK : '#cfd4e2'}`, opacity: ease(f, test, 8) * (skipped ? 0.25 : 1), transform: `scale(${back ? 0.9 + 0.2 * pop(f, wd(scene, 1, 'two')) : 1})` }}>{d}</div>
          );
        })}
        <Label x={CA + 24 + 120} y={TOP + 570} center={false} start={wd(scene, 1, 'three')} end={wd(scene, 1, 'two')} size={56} color={AMB}>↑ start here</Label>
        <Label x={CA + 24} y={TOP + 570} center={false} start={wd(scene, 1, 'only')} size={52} color={OK}>2: only even prime</Label>
      </Dim>
      <Dim on={L(2)} off={L(4)}>
        <Box x={CB} y={TOP} w={CARD_W} h={H} start={L(2)} />
        <TrapHead x={CB + 24} y={TOP + 22} start={wd(scene, 2, 'twenty-four')}>B 24</TrapHead>
        <EqSplit x={CB + 24} y={TOP + 130} size={56} parts={[[T`1`, wd(scene, 2, 'one')], [T`+ 12`, wd(scene, 2, 'twelve')], [T`+ 11`, wd(scene, 2, 'eleven')], [T`= 24`, wd(scene, 2, 'eleven', 0, 12)]]} />
        <Chip x={CB + 24} y={TOP + 215} start={wd(scene, 2, 'what')} color={RED} soft size={52}>the trap</Chip>
        <EqSplit x={CB + 24} y={TOP + 330} size={56} parts={[[T`1`, wd(scene, 3, 'one')], [T`= ${X} - 1`, wd(scene, 3, 'x')]]} />
        <EqSplit x={CB + 24} y={TOP + 430} size={56} parts={[[T`12`, wd(scene, 3, 'twelve')], [T`= ${Y} - 1`, wd(scene, 3, 'y')]]} />
        <Chip x={CB + 24} y={TOP + 540} start={wd(scene, 3, 'add')} color={AMB} soft size={52}>+ 1 back to each</Chip>
      </Dim>
      <Dim on={L(4)} off={INF}>
        <Box x={CD} y={TOP} w={CARD_W} h={H} start={L(4)} />
        <TrapHead x={CD + 24} y={TOP + 22} start={wd(scene, 4, 'thirty')}>D 30</TrapHead>
        <TrapHead x={CD + 300} y={TOP + 22} start={wd(scene, 4, 'thirty-three')}>E 33</TrapHead>
        <Win from={L(4)} to={L(5)}>
          {bars.map(([v, st, col], i) => {
            const h = v * 9;
            const ghost = col === RED;
            return (
              <div key={v} style={{ opacity: ease(f, st, 10) }}>
                <div style={{ position: 'absolute', left: CD + 36 + i * 128, top: BASE - h, width: 100, height: h, boxSizing: 'border-box', borderRadius: 14, background: ghost ? 'rgba(239,67,67,0.12)' : col, border: ghost ? `5px dashed ${RED}` : 'none' }} />
                <div style={{ position: 'absolute', left: CD + 36 + i * 128, top: BASE + 10, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900, color: ghost ? RED : OK }}>{v}</div>
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: CD + 20, top: BASE - 26 * 9, width: CARD_W - 40, height: 0, borderTop: `5px dashed ${C.muted}`, opacity: ease(f, bars[1][1], 10) }} />
          <Label x={CD + CARD_W / 2} y={TOP + 120} start={wd(scene, 4, 'bigger')} size={56} color={RED} weight={900}>too big</Label>
        </Win>
        <Win from={L(5)}>
          {FP.map(([a, b], k) => (
            <EqSplit key={k} x={CD + 60} y={TOP + 150 + k * 100} size={60} parts={[[`${a}`, L(5) + 6 + 10 * k], [T`\times ${b}`, L(5) + 10 + 10 * k]]} />
          ))}
          <div style={{ position: 'absolute', left: CD + 340, top: TOP + 160, width: 36, height: 280, borderRight: `8px solid ${GRN}`, borderTop: `8px solid ${GRN}`, borderBottom: `8px solid ${GRN}`, borderRadius: '0 18px 18px 0', opacity: ease(f, wd(scene, 5, 'other'), 12) }} />
          <Label x={CD + 40} y={TOP + 480} center={false} start={wd(scene, 5, 'pairs')} size={56} color={GRN} weight={900} w={500}>complete list</Label>
        </Win>
      </Dim>
    </>
  );
};

// ---------- variant ----------
const VTAIL = T`= ${gc(23)} \times (\text{sum})`;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wd(scene, 0, 'twenty-three');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 270, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 6, 8) }}>
        Three different primes have a product equal to <Mark on={tw}><Tex tex="23" size={56} /> times their sum</Mark>.
      </div>
      <CardsRow x={200} y={470} s={1} cards={[{ label: '?', flip: INF }, { label: '?', flip: INF }, { label: '?', flip: INF }]} tail={VTAIL} tailAt={tw} tailSize={80} />
      <Label x={960} y={700} start={wd(scene, 1, 'largest')} size={84} weight={900} color={VIO}>Largest sum?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 250, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      Three different primes have a product equal to <Tex tex="23" size={52} /> times their sum. What is the largest possible sum?
    </div>
    <CardsRow x={80} y={560} s={0.9} cards={[{ label: '?', flip: INF }, { label: '?', flip: INF }, { label: '?', flip: INF }]} tail={VTAIL} tailSize={64} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 7);
  const RX = 1000;
  const ys = [225, 325, 425, 525];
  const pairs = [['1', '24'], ['2', '12'], ['3', '8'], ['4', '6']];
  const pt = [sq(scene, 3, 'one twenty-four'), sq(scene, 3, 'two twelve'), sq(scene, 3, 'three eight'), sq(scene, 3, 'four six')];
  const rs = [['2', '25'], ['3', '13'], ['4', '9'], ['5', '7']];
  const rt = [sq(scene, 4, 'two twenty-five'), sq(scene, 4, 'three thirteen'), sq(scene, 4, 'four nine'), sq(scene, 4, 'five seven')];
  const row1 = sq(scene, 6, 'three thirteen twenty-three');
  const row2 = sq(scene, 6, 'five seven twenty-three', 'beats');
  const tw = wd(scene, 0, 'twenty-three');
  const win = wd(scene, 7, 'thirty-nine');
  return (
    <>
      <CardsRow x={100} y={128} s={0.6} cards={[{ label: '23', flip: tw, color: GRN, glow: true }, { label: 'x', color: VIO }, { label: 'y', color: VIO }]} tail={VTAIL} tailAt={tw} />
      <EqSplit x={100} y={225} size={60} parts={[[T`${X}${Y}`, wd(scene, 1, 'y')], [T`=`, wd(scene, 1, 'equals')], [T`${X}`, wd(scene, 1, 'x', 1)], [T`+ ${Y}`, wd(scene, 1, 'plus')], [T`+ 23`, wd(scene, 1, 'twenty-three')]]} />
      <EqSplit x={100} y={335} size={60} parts={[[T`(${X} - 1)`, wd(scene, 2, 'one')], [T`(${Y} - 1)`, wd(scene, 2, 'one', 2)], [T`= 24`, wd(scene, 2, 'twenty-four')]]} />
      {pairs.map(([a, b], k) => (
        <EqSplit key={k} x={RX} y={ys[k]} size={60} parts={[[a, pt[k][0]], [T`\times ${b}`, pt[k][1]]]} />
      ))}
      {rs.map(([a, b], k) => (
        <EqSplit key={k} x={RX + 300} y={ys[k]} size={60} color={k === 1 || k === 3 ? OK : C.ink} parts={[[T`\to ${a}`, rt[k][0]], [T`,\ ${b}`, rt[k][1]]]} />
      ))}
      <Strike x={RX + 290} y={ys[0] + 40} w={280} start={wd(scene, 5, 'twenty-five')} />
      <Strike x={RX + 290} y={ys[2] + 40} w={250} start={wd(scene, 5, 'nine')} />
      <Mk x={RX + 620} y={ys[1] - 2} start={wd(scene, 5, 'thirteen') + 10} />
      <Mk x={RX + 620} y={ys[3] - 2} start={wd(scene, 5, 'seven') + 10} />
      <Label x={RX} y={620} center={false} start={wd(scene, 5, 'twenty-five')} size={52} color={RED}>this time the pair with 2 fails</Label>
      <EqSplit x={100} y={520} size={64} parts={[[T`3`, row1[0]], [T`+ 13`, row1[1]], [T`+ 23`, row1[2]]]} />
      <Label x={100} y={610} center={false} start={wd(scene, 6, 'beats')} size={72} weight={900}>&gt;</Label>
      <EqSplit x={100} y={690} size={64} parts={[[T`5`, row2[0]], [T`+ 7`, row2[1]], [T`+ 23`, row2[2]]]} />
      <Chip x={640} y={500} start={win} color={OK} size={104}>= 39</Chip>
      <Confetti x={800} y={560} start={win} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const big = wd(scene, 1, 'largest');
  return (
    <>
      <Win from={0} to={L2}>
        <Box x={260} y={170} w={1400} h={560} start={0} color={GRN} />
        <Label x={960} y={205} start={wd(scene, 0, 'prime')} size={56} w={1300}>The prime in the rule is one of the three</Label>
        <Label x={960} y={300} start={wd(scene, 0, 'then')} size={64} color={GRN}>↓</Label>
        <Label x={960} y={405} start={wd(scene, 0, 'factor')} size={60} weight={900} color={VIO}>add 1, then factor</Label>
        <Label x={960} y={500} start={wd(scene, 0, 'list')} size={64} color={GRN}>↓</Label>
        <Label x={960} y={605} start={wd(scene, 0, 'list')} size={60} weight={900} color={VIO}>list every factor pair</Label>
      </Win>
      <Win from={L2}>
        <Label x={960} y={220} start={wd(scene, 1, 'stop')} size={64} weight={900} w={1500}>Don't stop at the first set that works</Label>
        <div style={{ position: 'absolute', left: 420, top: 400, width: 330, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, opacity: ease(f, wd(scene, 1, 'first'), 10) }}>21</div>
        <Label x={850} y={420} start={big} size={110} color={GRN} weight={900} center={false}>→</Label>
        <div style={{ position: 'absolute', left: 1050, top: 380, width: 340, height: 210, boxSizing: 'border-box', background: OK, color: '#fff', borderRadius: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 140, fontWeight: 900, opacity: ease(f, big, 8), transform: `scale(${f < big ? 0 : pop(f, big)})` }}>26</div>
        <Label x={960} y={660} start={big} size={64} weight={900} color={GRN}>find the LARGEST</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Next time you hunt for primes, start with the little 2. Catch you at the next one!" />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-eleven': Eleven,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three face-down prime cards, Delia's "21" with a red "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Don\'t Stop', <span key="a">at <span style={{ color: RED }}>21!</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 10 + i * 215, top: 220, width: 170, height: 210, boxSizing: 'border-box', borderRadius: 26, background: 'linear-gradient(135deg, #8a74ff, #6a55e8)', border: '8px solid #5b44d6', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 26px rgba(30,40,80,0.2)' }}>
          <div style={{ width: '70%', height: '78%', borderRadius: 16, border: '5px solid rgba(255,255,255,0.45)' }} />
        </div>
      ))}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 180 + i * 215, top: 285, width: 45, textAlign: 'center', fontSize: 70, fontWeight: 900 }}>×</div>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 455, width: 660, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={T`= 11 \times (\text{sum})`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 30, width: 300, height: 150, boxSizing: 'border-box', background: '#fff', border: `7px solid ${VIO}`, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }}>21</div>
      <div style={{ position: 'absolute', left: 340, top: -20, fontSize: 210, fontWeight: 900, color: RED, transform: 'rotate(12deg)', textShadow: '0 4px 0 #fff' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
