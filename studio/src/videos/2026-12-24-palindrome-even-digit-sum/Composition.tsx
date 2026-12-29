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

export const SLUG = '2026-12-24-palindrome-even-digit-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const PINK = '#e056a0';
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const GT = 'rgba(12, 194, 129, 0.16)';
const VT = 'rgba(123, 97, 255, 0.16)';
const AT = 'rgba(245, 159, 10, 0.20)';
const BT = 'rgba(60, 131, 246, 0.16)';
const PT = 'rgba(224, 86, 160, 0.16)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). A missing phrase throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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
const mkw = (s: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(s, i, p, sk, off, nth);

const W = (t: string) => <span>{t}</span>;
const col = (c: string, t: string) => <span style={{ color: c }}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={`{}${t}{}`} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {f >= strike && <div style={{ position: 'absolute', left: 10, top: '50%', height: 9, width: `${ease(f, strike, 12) * 100 - 4}%`, borderRadius: 5, background: RED, transform: 'rotate(-2deg)' }} />}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 150, width: 300, height: 300, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the digit tiles ----------
const TW = 140, TH = 170, PITCH = 150;
const rw = (n: number, pitch = PITCH) => n * pitch - (pitch - TW);
/** Pair colours: a green, b amber, c blue, d (the single middle tile) violet; a nine-digit row adds a pink pair. */
const PC = [{ bg: GT, bd: GRN }, { bg: AT, bd: AMB }, { bg: BT, bd: BLU }, { bg: PT, bd: PINK }];
const DC = { bg: VT, bd: VIO };
const LET7 = ['a', 'b', 'c', 'd', 'c', 'b', 'a'];
const PAIR7 = [0, 1, 2, 3, 2, 1, 0];
const col7 = (i: number) => (i === 3 ? DC : PC[PAIR7[i]]);
const isLetter = (t: string) => /^[a-e]$/.test(t);

type TileP = { x: number; t?: string; show?: number; tAt?: number; end?: number; bg?: string; bd?: string; dash?: boolean; dim?: number; glow?: number; dy?: number };
/** One tile. Before `tAt` it is an empty dashed slot; letters are italic violet. */
const Tile: React.FC<TileP> = ({ x, t = '', show = 0, tAt = show, end = INF, bg = NEU, bd = '#cfd4e2', dash = false, dim = 1, glow = INF, dy = 0 }) => {
  const f = useCurrentFrame();
  if (f < show || f >= end) return null;
  const has = t !== '' && f >= tAt;
  const g = f >= glow && f < glow + 26;
  const sc = has && f - tAt < 14 ? 1 + 0.14 * Math.sin((Math.PI * (f - tAt)) / 14) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: dy, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900,
      background: has ? bg : '#fff', color: isLetter(t) ? VIO : C.ink, fontStyle: isLetter(t) ? 'italic' : 'normal', border: `6px ${dash || !has ? 'dashed' : 'solid'} ${g ? AMB : has || dash ? bd : '#cfd4e2'}`,
      boxShadow: g ? `0 0 26px ${AMB}` : 'none', opacity: dim * ease(f, show, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${sc})` }}>
      {has ? t : ''}
    </div>
  );
};
/** A row of tiles in its own coordinates (tile k at x = k * PITCH), scaled from its top-left corner. */
const Row: React.FC<{ w: number; cx: number; y: number; scale?: number; start?: number; end?: number; children: React.ReactNode }> = ({ w, cx, y, scale = 1, start = 0, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - (w * scale) / 2, top: y, width: w, height: TH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};
/** Plain tiles with digits or letters, evenly spaced. */
const Plain: React.FC<{ items: string[]; cx: number; y: number; scale?: number; start?: number; end?: number; pitch?: number }> = ({ items, cx, y, scale = 1, start = 0, end = INF, pitch = PITCH }) => (
  <Row w={rw(items.length, pitch)} cx={cx} y={y} scale={scale} start={start} end={end}>
    {items.map((t, i) => <Tile key={i} x={i * pitch} t={t} />)}
  </Row>
);
const DIG = '3405043'.split('');
const BLANK = (n: number) => Array.from({ length: n }, () => '');

// ---------- question card and the five choice chips ----------
const QTEXT = 'A palindrome reads the same forwards and backwards, like 3405043. How many seven-digit palindromes have an even digit sum?';
const CHOICES = ['450', '900', '2250', '4500', '9000'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[]; greenAt?: number; red?: Record<number, number>; start?: number; end?: number; gap?: number }> = ({
  x, y, size, center = false, pulses = [], greenAt = INF, red = {}, start = 0, end = INF, gap = 22,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...(center ? { opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) } : { ...fadeUp(f, start, 8), opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) }) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const rd = red[i] !== undefined && f >= red[i];
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : rd ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {rd && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-3deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

/** A row of digit chips (0-9 for a choice), each showing at its frame; `strike` crosses one out. */
const DigitChips: React.FC<{ items: [string, number, number?][]; y: number; start: number; end: number }> = ({ items, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = items.length, cw = 90, gap = 14, left = 960 - (n * cw + (n - 1) * gap) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      {items.map(([d, s, st], i) => {
        const struck = st !== undefined && f >= st;
        return (
          <div key={i} style={{ position: 'absolute', left: left + i * (cw + gap), top: y, width: cw, height: 100, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${struck ? RED : GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: struck ? RED : C.ink, opacity: ease(f, s, 6), transform: `scale(${pop(f, s)})` }}>
            {d}
            {struck && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-14deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const back = w(0, 'backwards');
  const step = (w(0, 'same') - back) / 6; // one digit per step, the first digit is reached on "same"
  const pos = 6 - Math.min(6, Math.max(0, (f - back) / step));
  const px = 960 - rw(7) / 2 + pos * PITCH + TW / 2;
  return (
    <>
      <Row w={rw(7)} cx={960} y={380}>
        {DIG.map((t, i) => <Tile key={i} x={i * PITCH} t={t} glow={back + (6 - i) * step} />)}
      </Row>
      <div style={{ position: 'absolute', left: px - 36, top: 568, width: 0, height: 0, borderLeft: '36px solid transparent', borderRight: '36px solid transparent', borderBottom: `62px solid ${VIO}`, opacity: ease(f, back, 8) }} />
      <Label x={960} y={660} center start={back} size={64} color={VIO} weight={900}>Read it right to left</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const k = ease(f, 0, 26);
  const pulses = [w(4, 'a'), w(4, 'b'), w(4, 'c'), w(4, 'd'), w(4, 'e')];
  return (
    <>
      <Plain items={DIG} cx={960} y={380 - 230 * k} scale={1 - 0.5 * k} />
      <QCard x={110} y={300} w={1700} sz={58}>
        A palindrome reads the same forwards and backwards, like 3405043. How many seven-digit palindromes have {mk(w(3, 'even'), 'an even digit sum')}?
      </QCard>
      <ChoiceRow x={960} y={640} center size={64} pulses={pulses} gap={26} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1);
  const add = w(0, 'add');
  const dg = [w(1, 'three'), w(1, 'four'), w(1, 'zero'), w(1, 'five'), w(1, 'zero', 0, 0, 1), w(1, 'four', 0, 0, 1), w(1, 'three', 0, 0, 1)];
  return (
    <>
      <QCard x={60} y={150} w={1800} sz={48}>{QTEXT}</QCard>
      <ChoiceRow x={960} y={340} center size={52} gap={26} />
      <Row w={rw(7, 190)} cx={960} y={455} scale={0.6}>
        {DIG.map((t, i) => <Tile key={i} x={i * 190} t={t} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <PlusSign key={i} x={i * 190 + TW} start={add + i * 5} />
        ))}
      </Row>
      <Win from={0} to={L2}>
        <Chip x={960} y={600} center start={w(0, 'digit')} color={GRN} soft size={60}>digit sum = add the digits</Chip>
      </Win>
      <EqSplit x={960} y={580} center size={76} parts={[[T`3`, dg[0]], [T`+ 4`, dg[1]], [T`+ 0`, dg[2]], [T`+ 5`, dg[3]], [T`+ 0`, dg[4]], [T`+ 4`, dg[5]], [T`+ 3`, dg[6]], [T`= 19`, w(1, 'nineteen')]]} />
      <Chip x={960} y={715} center start={w(2, 'odd')} color={RED} size={60}>19 is odd: doesn't count</Chip>
    </>
  );
};
const PlusSign: React.FC<{ x: number; start: number }> = ({ x, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: 20, width: 50, textAlign: 'center', fontSize: 96, fontWeight: 900, color: GRN, opacity: ease(f, start, 8) }}>+</div>;
};

// ---------- pause cards ----------
const PauseQ: React.FC = () => (
  <QCard x={60} y={160} w={1290} sz={52}>
    {QTEXT}
  </QCard>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <PauseQ />
    <ChoiceRow x={60} y={470} size={52} gap={16} />
    <Plain items={DIG} cx={700} y={640} scale={0.7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: look at the pairs ----------
const MAP = [0, 2, 4, 6, 5, 3, 1]; // tile i -> its slot once regrouped as a a | b b | c c | d
const SX = [0, 200, 400, 600, 800, 1000, 1200];
const PW = 1340;
const X0 = (i: number) => 150 + i * PITCH;
const ROWY = 290, ROWL = 960 - PW / 2;
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L5 = at(scene, 4), rule = w(5, 'exactly');
  const ltr = sq(scene, 0, 'a b c d c b a', 'looks like');
  const showT = w(0, 'palindrome');
  const onlyAt = w(1, 'only'), copyAt = w(1, 'copy');
  const regAt = w(2, 'two');
  const cAt = [w(2, "a's"), w(2, "b's"), w(2, "c's"), w(2, 'single')];
  const evAt = w(3, 'even');
  const brAt = w(3, 'pairs');
  const e2 = ease(f, regAt, 28);
  const e1 = (i: number) => ease(f, copyAt + (i - 4) * 16, 36); // c, then b, then a
  const tilePos = (i: number) => X0(i) + (SX[MAP[i]] - X0(i)) * e2;
  const colored = (i: number) => f >= cAt[i === 3 ? 3 : PAIR7[i]];
  const sty = (i: number) => (colored(i) ? { bg: col7(i).bg, bd: col7(i).bd } : {});
  // ghost copies of c, b, a slide out of tiles 2, 1, 0 into slots 4, 5, 6 (dipping below the row)
  const ghost = (i: number) => {
    const src = X0(6 - i);
    return src + (X0(i) - src) * e1(i) + (SX[MAP[i]] - X0(i)) * e2;
  };
  const pc = (k: number) => ROWL + SX[2 * k] + 170;
  return (
    <>
      <Row w={PW} cx={960} y={ROWY}>
        {[4, 5, 6].map((i) => (
          <Tile key={`g${i}`} x={ghost(i)} dy={Math.sin(Math.PI * e1(i)) * 190 * (1 - e2)} t={LET7[i]} show={copyAt + (i - 4) * 16} dash={f < regAt} dim={f < regAt ? 0.6 : 1} {...sty(i)} />
        ))}
        {[0, 1, 2, 3].map((i) => <Tile key={i} x={tilePos(i)} t={LET7[i]} show={showT} tAt={ltr[i]} {...sty(i)} />)}
        {[4, 5, 6].map((i) => <Tile key={`o${i}`} x={X0(i)} t={LET7[i]} show={showT} tAt={ltr[i]} end={onlyAt} />)}
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ position: 'absolute', left: SX[2 * k] + TW, top: 30, width: 60, textAlign: 'center', fontSize: 96, fontWeight: 900, color: PC[k].bd, opacity: ease(f, cAt[k] + 14, 8) }}>+</div>
        ))}
      </Row>
      {/* L4: each pair is even, then the bracket */}
      {[0, 1, 2].map((k) => (
        <Label key={k} x={pc(k)} y={ROWY - 84} center start={evAt + k * 12} size={60} color={PC[k].bd} weight={900}>even</Label>
      ))}
      <div style={{ position: 'absolute', left: ROWL, top: ROWY + TH + 26, width: 1140 * ease(f, brAt, 18), height: 12, borderRadius: 6, background: MET }} />
      <Label x={ROWL + 570} y={ROWY + TH + 46} center start={w(3, 'something')} size={60}>pairs: even</Label>
      {/* L5: the middle digit decides */}
      <Win from={L5} to={rule}>
        <EqSplit x={960} y={630} center size={76} parts={[[col(GRN, 'even'), w(4, 'add')], [W('+ even d'), w(4, 'even')], [W('= even'), w(4, 'even', 0, 0, 1)]]} />
        <EqSplit x={960} y={730} center size={76} parts={[[col(GRN, 'even'), w(4, 'an', 0, 0, 1)], [W('+ odd d'), w(4, 'odd')], [W('= odd'), w(4, 'odd', 0, 0, 1)]]} />
      </Win>
      <Chip x={ROWL + 1270} y={ROWY - 112} center start={w(5, 'even', 0, 0, 1)} color={VIO} soft size={52}>even</Chip>
      <Card x={250} y={640} w={1420} h={170} start={rule} color={GRN} />
      <EqSplit x={960} y={680} center size={76} parts={[[W('digit sum even'), rule], [col(GRN, 'exactly when'), rule], [W('d even'), w(5, 'd')]]} />
    </>
  );
};

// ---------- solution 1: count the choices ----------
const Count: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5);
  const lend = lineEnd(scene, 5);
  const left = 960 - (rw(7) * 0.7) / 2;
  const cxs = [0, 1, 2, 3].map((i) => left + (i * PITCH + 70) * 0.7);
  const z1 = w(0, 'zero');
  const c1: [string, number, number?][] = Array.from({ length: 10 }, (_, k) => [String(k), z1 + k * 3, k === 0 ? w(0, 'would') : undefined]);
  const c2: [string, number][] = Array.from({ length: 10 }, (_, k) => [String(k), w(1, 'zero') + k * 2]);
  const evens = ['zero', 'two', 'four', 'six', 'eight'];
  const c3: [string, number][] = [0, 2, 4, 6, 8].map((d, k) => [String(d), w(2, evens[k])]);
  return (
    <>
      <Row w={rw(7)} cx={960} y={170} scale={0.7}>
        {LET7.map((t, i) => <Tile key={i} x={i * PITCH} t={t} bg={col7(i).bg} bd={col7(i).bd} />)}
      </Row>
      <Label x={cxs[0]} y={300} center start={w(0, 'nine')} size={72} color={PC[0].bd} weight={900}>9</Label>
      <Label x={cxs[1]} y={300} center start={w(1, 'ten')} size={72} color={PC[1].bd} weight={900}>10</Label>
      <Label x={cxs[2]} y={300} center start={w(1, 'each')} size={72} color={PC[2].bd} weight={900}>10</Label>
      <Label x={cxs[3]} y={300} center start={w(2, 'five')} size={72} color={VIO} weight={900}>5</Label>
      <DigitChips items={c1} y={470} start={z1 - 6} end={L2} />
      <DigitChips items={c2} y={470} start={L2} end={L3} />
      <DigitChips items={c3} y={470} start={L3} end={L4} />
      <EqSplit x={960} y={440} center size={84} parts={[[T`9`, w(3, 'nine')], [T`\times 10`, w(3, 'ten')], [T`\times 10`, w(3, 'ten', 0, 0, 1)], [T`= 900`, w(3, 'is')]]} />
      <EqSplit x={960} y={565} center size={84} parts={[[T`900`, w(4, 'now')], [T`\times 5 =`, w(4, 'five')], [T`4500`, L6 + 8]]} lastColor={OK} />
      <ChoiceRow x={960} y={700} center size={60} gap={34} start={L6} greenAt={w(5, 'd')} />
      <Confetti x={1640} y={530} start={lend} seed={5} />
      <Badge x={1640} y={530} value="4500" start={L6 + 10} />
      <Chime start={lend} />
    </>
  );
};

// ---------- solution 2: find a partner ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L4 = at(scene, 3), L5 = at(scene, 4), L7 = at(scene, 6);
  const fill = w(2, 'partner');
  const lit = w(2, 'middle');
  const chg = w(4, 'one');
  const swapAt = [w(3, 'zero'), w(3, 'two'), w(3, 'four'), w(3, 'six'), w(3, 'eight')];
  const pairs = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]];
  const bar = w(5, 'have'), split = w(5, 'sum');
  const sp = ease(f, split, 14);
  const BX = 360, BW = 1200;
  return (
    <>
      <Row w={rw(7)} cx={960} y={170} scale={0.8}>
        {DIG.map((t, i) => (i === 3
          ? <Tile key={i} x={i * PITCH} t={f >= chg ? '4' : t} tAt={f >= chg ? chg : fill} {...(f >= lit ? { bg: AT, bd: AMB } : {})} />
          : <Tile key={i} x={i * PITCH} t={t} tAt={fill} />))}
      </Row>
      <EqSplit x={960} y={330} center size={84} end={L7} parts={[[T`9`, w(1, 'nine')], [T`\times 10`, w(1, 'ten')], [T`\times 10`, w(1, 'ten', 0, 0, 1)], [T`\times 10`, w(1, 'ten', 0, 0, 2)], [T`= 9000`, w(1, 'nine', 0, 0, 1)]]} />
      {/* L4: five swaps */}
      <Win from={L4} to={L5}>
        {pairs.map(([a, b], k) => (
          <Chip key={k} x={255 + k * 285} y={470} start={swapAt[k]} color={VIO} soft size={64}>
            <Tex tex={`${a} \\leftrightarrow ${b}`} size={64} />
          </Chip>
        ))}
      </Win>
      {/* L5: the sum moves by one */}
      <Win from={L5} to={bar}>
        <Label x={700} y={580} center start={w(4, 'sum')} size={96} weight={900}>19</Label>
        <Label x={960} y={600} center start={chg} size={80} weight={900}><Tex tex={T`\to`} size={80} /></Label>
        <Label x={1220} y={580} center start={chg} size={96} weight={900}>18</Label>
        <Chip x={1220} y={730} center start={w(4, 'even')} color={OK} size={56}>even</Chip>
        <Chip x={700} y={730} center start={w(4, 'odd')} color={RED} size={56}>odd</Chip>
      </Win>
      {/* L6: half and half */}
      <Win from={bar} to={L7}>
        <div style={{ position: 'absolute', left: BX, top: 450, width: f >= split ? BW / 2 - 10 * sp : BW, height: 110, borderRadius: 24, background: GRN, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 64, fontWeight: 900 }}>
          {f >= split ? 'even' : '9000'}
        </div>
        <div style={{ position: 'absolute', left: BX + BW / 2 + 10 * sp, top: 450, width: BW / 2 - 10 * sp, height: 110, borderRadius: 24, background: AMB, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 64, fontWeight: 900, opacity: f >= split ? 1 : 0 }}>
          odd
        </div>
        <EqSplit x={960} y={620} center size={84} parts={[[T`9000`, w(5, 'half', 0, 0, 1)], [T`\div 2`, w(5, 'half', 0, 4, 1)], [T`= 4500`, w(5, 'four')]]} lastColor={OK} />
      </Win>
      {/* L7: when to use it */}
      <Win from={L7}>
        <Card x={260} y={470} w={1400} h={290} start={w(6, 'when')} color={GRN} />
        <Chip x={960} y={510} center start={w(6, 'when')} color={GRN} size={60}>when to use it</Chip>
        <Label x={960} y={620} center start={w(6, 'small')} size={56}>A small change always flips even to odd</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  // each trap's card hands over to the next at one frame, so two cards never overlap and a result stays 2 s
  const cB = w(1, 'nine'), cC = w(2, 'two', 0, 12), cA = w(4, 'four', 0, 17), c5 = w(4, 'five', 0, 68);
  const red: Record<number, number> = { 4: w(0, 'nine'), 1: w(1, 'nine'), 2: w(2, 'two'), 0: w(4, 'four') };
  const mid = w(1, 'middle');
  const row7 = (blank: number[], redAt: number) => (
    <Row w={rw(7)} cx={960} y={380} scale={0.7}>
      {LET7.map((t, i) => (blank.includes(i)
        ? <Tile key={i} x={i * PITCH} t="" dash bd={f >= redAt ? RED : '#cfd4e2'} />
        : <Tile key={i} x={i * PITCH} t={t} />))}
    </Row>
  );
  const five = ['a', 'b', 'd', 'b', 'a'];
  return (
    <>
      <ChoiceRow x={960} y={150} center size={56} gap={20} red={red} />
      {/* E */}
      <Win from={at(scene, 0)} to={cB}>
        <Card x={260} y={330} w={1400} h={300} start={w(0, 'nine')} />
        <EqSplit x={330} y={380} parts={[[T`9000`, w(0, 'nine')], [W('= every palindrome'), w(0, 'every')]]} />
        <Label x={330} y={500} start={w(0, 'never')} size={56} color={RED}>digit sum never checked</Label>
      </Win>
      {/* B */}
      <Win from={cB} to={cC}>
        <Card x={260} y={330} w={1400} h={420} start={cB} />
        {row7([3], mid)}
        <Label x={960} y={510} center start={mid} size={56} color={RED}>no middle digit</Label>
        <EqSplit x={960} y={600} center parts={[[T`9`, w(1, 'nine', 0, 0, 1)], [T`\times 10`, w(1, 'ten')], [T`\times 10`, w(1, 'ten', 0, 0, 1)], [T`= 900`, w(1, 'ten', 0, 4, 1)]]} />
      </Win>
      {/* C */}
      <Win from={cC} to={cA}>
        <Card x={260} y={330} w={1400} h={450} start={cC} />
        <EqSplit x={330} y={380} parts={[[T`9 \times 10 \times 5 \times 5`, cC + 10], [T`= 2250`, w(2, 'well')]]} />
        <Chip x={330} y={510} start={w(2, 'even')} color={RED} soft size={56} strike={w(3, 'free')}>c even: 5 choices</Chip>
        <EqSplit x={330} y={640} parts={[[T`c + c`, w(3, 'two')], [col(OK, 'always even'), w(3, 'always')]]} />
        <Chip x={1020} y={646} start={w(3, 'free')} color={OK} size={56}>c is free</Chip>
      </Win>
      {/* A */}
      <Win from={cA} to={c5}>
        <Card x={260} y={330} w={1400} h={420} start={cA} />
        <Row w={rw(7)} cx={960} y={380} scale={0.7}>
          {LET7.map((t, i) => (i === 2 || i === 4
            ? <Tile key={i} x={i * PITCH} t="" dash bd={f >= w(4, 'forgot') ? RED : '#cfd4e2'} />
            : <Tile key={i} x={i * PITCH} t={t} />))}
        </Row>
        <Label x={960} y={510} center start={w(4, 'c')} size={56} color={RED}>c forgotten</Label>
        <EqSplit x={960} y={600} center parts={[[T`9`, w(4, 'nine')], [T`\times 10`, w(4, 'ten')], [T`\times 5`, w(4, 'five')], [T`= 450`, w(4, 'five', 0, 4)]]} />
      </Win>
      {/* five digits beside seven */}
      <Win from={c5}>
        <Card x={260} y={330} w={1400} h={420} start={c5} />
        <Label x={540} y={360} center start={c5} size={56} color={RED}>5 digits</Label>
        <Plain items={five} cx={540} y={450} scale={0.6} start={c5} />
        <Label x={540} y={600} center start={c5} size={56}>choice A</Label>
        <Label x={1270} y={360} center start={w(5, 'ours')} size={56} color={OK}>7 digits</Label>
        <Plain items={LET7} cx={1270} y={450} scale={0.6} start={w(5, 'ours')} />
        <Label x={1270} y={600} center start={w(5, 'ours')} size={56}>our question</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; sz: number; m?: number }> = ({ x, y, w, sz, m = INF }) => (
  <QCard x={x} y={y} w={w} sz={sz}>
    How many nine-digit palindromes have an {mk(m, 'odd digit sum')}?
  </QCard>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VQ x={110} y={280} w={1700} sz={58} m={w(0, 'odd')} />
      <Row w={rw(9)} cx={960} y={520} scale={0.9} start={w(0, 'nine-digit')}>
        {BLANK(9).map((t, i) => <Tile key={i} x={i * PITCH} t={t} />)}
      </Row>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={60} y={280} w={1290} sz={52} />
    <Row w={rw(9)} cx={700} y={560} scale={0.7}>
      {BLANK(9).map((t, i) => <Tile key={i} x={i * PITCH} t={t} />)}
    </Row>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const LET9 = ['a', 'b', 'c', 'd', 'e', 'd', 'c', 'b', 'a'];
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L3 = at(scene, 2), eq = w(3, 'nine'), L6 = at(scene, 5);
  const lend = lineEnd(scene, 5);
  const p0 = w(0, 'four');
  const pAt = [p0, p0 + 12, p0 + 24, p0 + 36];
  const mAt = w(0, 'middle');
  const odd = [1, 3, 5, 7, 9];
  const oddAt = [w(2, 'one'), w(2, 'three'), w(2, 'five'), w(2, 'seven'), w(2, 'nine')];
  return (
    <>
      <Row w={rw(9)} cx={960} y={170} scale={0.75}>
        {LET9.map((t, i) => {
          const k = i === 4 ? 4 : Math.min(i, 8 - i);
          const c = k === 4 ? DC : PC[k];
          return <Tile key={i} x={i * PITCH} t={t} tAt={k === 4 ? mAt : pAt[k]} bg={c.bg} bd={c.bd} />;
        })}
      </Row>
      <Win from={0} to={eq}>
        <Chip x={700} y={380} center start={w(1, 'even')} color={GRN} soft size={56}>pairs: even</Chip>
        <Chip x={1220} y={380} center start={w(1, 'odd')} color={VIO} size={56}>middle: odd</Chip>
      </Win>
      <Win from={L3} to={eq}>
        {odd.map((d, k) => (
          <DigitChip key={d} x={960 - (5 * 90 + 4 * 14) / 2 + k * 104} y={530} start={oddAt[k]}>{d}</DigitChip>
        ))}
        <Label x={960} y={655} center start={w(2, 'five', 0, 0, 1)} size={64} weight={900} color={VIO}>5 choices</Label>
      </Win>
      <EqSplit x={960} y={440} center size={84} parts={[[T`9`, eq], [T`\times 10 \times 10 \times 10`, w(3, 'ten')], [T`= 9000`, w(3, 'nine', 0, 0, 1)]]} />
      <EqSplit x={960} y={580} center size={84} parts={[[T`9000`, w(4, 'nine')], [T`\times 5 =`, w(4, 'five')], [T`45000`, L6 + 8]]} lastColor={OK} />
      <Confetti x={1700} y={600} start={lend} seed={11} />
      <Badge x={1700} y={600} value="45000" start={L6 + 10} />
      <Chime start={lend} />
    </>
  );
};
const DigitChip: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 90, height: 100, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, start, 6), transform: `scale(${pop(f, start)})` }}>
      {children}
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L3 = at(scene, 2);
  const pAt = w(0, 'matching');
  const arcAt = w(0, 'pair', 0, 0);
  const ap = ease(f, arcAt, 24);
  const mid = (i: number) => i * PITCH + 70;
  return (
    <>
      <Win from={0} to={L3}>
        <Row w={rw(7)} cx={960} y={300} scale={0.9} start={w(0, 'palindrome')}>
          <svg width={rw(7)} height={120} style={{ position: 'absolute', left: 0, top: -112, overflow: 'visible' }} viewBox={`0 0 ${rw(7)} 120`}>
            {[[0, 6, 14], [1, 5, 52], [2, 4, 90]].map(([a, b, top]) => (
              <path key={a} d={`M ${mid(a)} 108 C ${mid(a)} ${top} ${mid(b)} ${top} ${mid(b)} 108`} pathLength={1} fill="none" stroke={PC[a].bd} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ap} opacity={ap > 0 ? 1 : 0} />
            ))}
          </svg>
          {LET7.map((t, i) => <Tile key={i} x={i * PITCH} t={t} tAt={0} {...(f >= pAt ? { bg: col7(i).bg, bd: col7(i).bd } : {})} glow={i === 3 ? w(1, 'middle') : INF} />)}
        </Row>
        <Chip x={960} y={580} center start={w(0, 'adds')} end={w(1, 'alone')} color={GRN} soft size={60}>each pair: even</Chip>
        <Chip x={960} y={580} center start={w(1, 'alone')} color={VIO} size={60}>the middle digit decides</Chip>
        <Label x={960} y={690} center start={w(1, 'if')} size={72} weight={900} color={VIO}>even or odd?</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the seven tiles with plus signs and a big "= ?". No pairs, no 19, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Add Them', <span key="u" style={{ color: RED }}>Up!</span>]}>
    <div style={{ width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
        {DIG.map((t, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 70, height: 96, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, background: NEU, border: '5px solid #cfd4e2' }}>{t}</div>
            {i < 6 && <div style={{ width: 28, textAlign: 'center', fontSize: 44, fontWeight: 900, color: GRN }}>+</div>}
          </div>
        ))}
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 64px', fontSize: 120, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>= ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
