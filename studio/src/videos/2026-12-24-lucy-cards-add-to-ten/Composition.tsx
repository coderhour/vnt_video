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

export const SLUG = '2026-12-24-lucy-cards-add-to-ten';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const SKIN = '#f2c79f';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth occurrence of a spoken word (lower-case, hyphens kept) in line i. Throws when the word is not there. */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, f] of ws) {
    if (t === w && seen++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${w}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are text. */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** Wrapping text whose words/phrases appear on their own frames. */
const Rev: React.FC<{ parts: [string, number][]; size?: number; color?: string; weight?: number }> = ({ parts, size = 50, color = C.ink, weight = 800 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: weight, lineHeight: 1.22, color }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), whiteSpace: 'pre-wrap' }}>{t}{i < parts.length - 1 ? ' ' : ''}</span>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }}>
      {children}
    </div>
  );
};

/** Fades a whole group out at frame `to` (and removes it). */
const Until: React.FC<{ to: number; children: React.ReactNode }> = ({ to, children }) => {
  const f = useCurrentFrame();
  if (f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, to - 8, 8) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- cards ----------
type CS = 'plain' | 'ring' | 'keep' | 'out' | 'red' | 'ghost';
const CW = 96;
const CH = 128;
const EDGE: Record<CS, string> = { plain: '#c9cfe0', ring: VIO, keep: OK, out: '#b5bccd', red: RED, ghost: MET };
const FACE: Record<CS, string> = { plain: '#fff', ring: '#f1edff', keep: '#eafaf0', out: '#f1f3f8', red: '#fdecec', ghost: 'rgba(255,255,255,0.4)' };

/** One card. flip 0 = face up … 1 = face down (a flip squeezes the width to zero in the middle). */
const Card: React.FC<{ x: number; y: number; n?: string | number; w?: number; h?: number; st?: CS; back?: boolean; flip?: number; op?: number; rot?: number; sc?: number }> = ({
  x, y, n, w = CW, h = CH, st = 'plain', back = false, flip, op = 1, rot = 0, sc = 1,
}) => {
  const fl = flip ?? (back ? 1 : 0);
  const sx = Math.abs(Math.cos(Math.PI * fl));
  const isBack = fl >= 0.5;
  const out = st === 'out';
  const bw = st === 'plain' || out ? 4 : 7;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 14, opacity: op * (out ? 0.4 : 1), filter: out ? 'grayscale(1)' : undefined,
      transform: `rotate(${rot}deg) scale(${sc * sx}, ${sc})`, transformOrigin: '50% 50%',
      background: isBack ? 'linear-gradient(135deg, #8f74ff, #6a4cf0)' : FACE[st], border: isBack ? '5px solid #fff' : `${bw}px ${st === 'ghost' ? 'dashed' : 'solid'} ${EDGE[st]}`,
      boxShadow: st === 'ghost' ? 'none' : '0 3px 8px rgba(30,40,80,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: st === 'red' ? RED : st === 'keep' ? '#13803a' : C.ink, fontWeight: 900, fontSize: Math.max(48, Math.round(w * (String(n).length > 1 ? 0.56 : 0.64))) }}>
      {isBack ? <div style={{ width: w * 0.5, height: h * 0.5, borderRadius: 10, border: '4px dashed rgba(255,255,255,0.7)', boxSizing: 'border-box' }} /> : n}
    </div>
  );
};

/** A column of `rows` cards with the same number; st may differ per row. `show` = frame it pops in. */
const Col: React.FC<{ x: number; y: number; n: number; rows?: number; w?: number; h?: number; gap?: number; st?: CS | CS[]; show?: number; op?: number }> = ({
  x, y, n, rows = 2, w = CW, h = CH, gap = 14, st = 'plain', show = -100, op = 1,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 8) * op;
  if (o <= 0) return null;
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <Card key={r} x={x} y={y + r * (h + gap) + (1 - ease(f, show, 10)) * 16} n={n} w={w} h={h} st={Array.isArray(st) ? st[r] : st} op={o} />
      ))}
    </>
  );
};

/** A row of small cards that pop in one after another from `start`. */
const HandRow: React.FC<{ x: number; y: number; nums: (number | string)[]; start: number; per?: number; w?: number; h?: number; gap?: number; st?: CS[] }> = ({ x, y, nums, start, per = 3, w = 84, h = 112, gap = 8, st }) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((n, k) => (f < start + k * per ? null : <Card key={k} x={x + k * (w + gap)} y={y + (1 - ease(f, start + k * per, 8)) * 18} n={n} w={w} h={h} st={st ? st[k] : 'plain'} op={ease(f, start + k * per, 6)} />))}
    </>
  );
};

/** A hand holding a fan of cards (x = palm centre, y = palm top). */
const Hand: React.FC<{ x: number; y: number; cards: (number | string)[]; w?: number; h?: number; back?: boolean; op?: number; st?: CS; spread?: number }> = ({ x, y, cards, w = 88, h = 116, back = false, op = 1, st = 'plain', spread = 0.78 }) => {
  const m = cards.length;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      {cards.map((n, i) => {
        const o = i - (m - 1) / 2;
        return <Card key={i} x={x + o * w * spread - w / 2} y={y - h + 10 + Math.abs(o) * 6} n={n} w={w} h={h} back={back} st={st} rot={o * 7} />;
      })}
      <div style={{ position: 'absolute', left: x - 100, top: y, width: 200, height: 120, borderRadius: '30px 30px 70px 70px', background: SKIN, border: '4px solid #d9a77a', boxSizing: 'border-box' }} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: x - 82 + i * 44, top: y - 16, width: 38, height: 74, borderRadius: 19, background: SKIN, border: '4px solid #d9a77a', boxSizing: 'border-box' }} />
      ))}
      <div style={{ position: 'absolute', left: x + 78, top: y + 20, width: 34, height: 78, borderRadius: 17, background: SKIN, border: '4px solid #d9a77a', boxSizing: 'border-box', transform: 'rotate(-30deg)' }} />
    </div>
  );
};

/** The cardboard box (460 x 300 at s = 1) with a few card backs peeking out. */
const BoxFig: React.FC<{ x: number; y: number; s?: number; backs?: number; op?: number }> = ({ x, y, s = 1, backs = 5, op = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 460, height: 300, transformOrigin: '0 0', transform: `scale(${s})`, opacity: op }}>
    {Array.from({ length: backs }, (_, k) => (
      <Card key={k} x={96 + k * 52} y={22 - (k % 2) * 10} w={80} h={106} back rot={(k - (backs - 1) / 2) * 9} />
    ))}
    <div style={{ position: 'absolute', left: 0, top: 120, width: 460, height: 180, boxSizing: 'border-box', background: '#e2cb9c', border: '6px solid #b8956a', borderRadius: 16 }} />
    <div style={{ position: 'absolute', left: 190, top: 120, width: 80, height: 76, boxSizing: 'border-box', background: '#cdb07c', borderBottom: '6px solid #b8956a' }} />
  </div>
);

const Frame: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px dashed ${VIO}`, borderRadius: 24, opacity: ease(f, start, 10) }} />;
};

/** A red bracket joining two x positions at y (legs go up). */
const Join: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number }> = ({ x1, x2, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y - 22} V ${y} H ${x2} V ${y - 22}`} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- question card and the choice chips ----------
const INFm = INF;
const mk = (on: number, children: React.ReactNode) => (on >= INFm ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 140, w, sz = 50, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.28, ...fadeUp(f, start, 8) }}>
      A box has 20 cards: {mk(m1, 'two cards with each number from 1 to 10')}. Without looking, what is the {mk(m2, 'fewest')} cards Lucy must take to {mk(m3, 'be sure')} that two of her cards {mk(m4, 'add up to 10')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 200, w, sz = 50, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.28, ...fadeUp(f, start, 8) }}>
      A box has 24 cards: {mk(m1, 'three cards with each number from 1 to 8')}. Without looking, what is the {mk(m2, 'fewest')} cards you must take to {mk(m3, 'be sure')} that two {mk(m4, 'add up to 8')}?
    </div>
  );
};
const CHOICES = ['10', '11', '12', '13', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: Math.max(48, size), fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- geometry of the 10-column board ----------
const STEPX = 112;
const R0 = 247;
const R1 = R0 + CH + 14;
const GX = (n: number) => 60 + (n - 1) * STEPX;
const boxX = (i: number) => 60 + i * 256;
/** Where column n sits once the numbers are regrouped into the four boxes 1|9, 2|8, 3|7, 4|6 (5 and 10 wait at the side). */
const PX = (n: number) => (n === 5 ? 1124 : n === 10 ? 1236 : boxX(n < 5 ? n - 1 : 9 - n) + (n < 5 ? 12 : 124));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wd(scene, 0, 'cards');
  const HAND = { x: 960, y: 540 };
  const hops = [0, 1, 2].map((h) => t0 + 4 + h * 14);
  const landed = hops.filter((s) => f >= s + 26).length;
  const two = wd(scene, 0, 'two');
  const add = wd(scene, 0, 'add');
  const ten = wd(scene, 0, 'ten');
  return (
    <>
      {/* blindfold band: eyes closed */}
      <div style={{ position: 'absolute', left: 235, top: 175, width: 330, height: 96, borderRadius: 48, background: '#2d3354', transform: 'rotate(-3deg)', boxShadow: '0 6px 14px rgba(30,40,80,0.25)', opacity: ease(f, 0, 10) }}>
        <svg width={330} height={96} viewBox="0 0 330 96">
          <path d="M 70 46 Q 100 70 130 46" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <path d="M 200 46 Q 230 70 260 46" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        </svg>
      </div>
      <BoxFig x={160} y={330} op={ease(f, 0, 8)} />
      <Hand x={HAND.x} y={HAND.y} cards={Array.from({ length: landed }, () => '')} back op={ease(f, 8, 12)} />
      {hops.map((s, h) => {
        const t = (f - s) / 26;
        if (t < 0 || t > 1) return null;
        const x = lerp(330 + h * 52, HAND.x - 44 + h * 44, t);
        const y = lerp(350, HAND.y - 80, t) - 4 * t * (1 - t) * 240;
        return <Card key={h} x={x} y={y} w={80} h={106} back sc={1 - 0.15 * t} />;
      })}
      <Card x={1180} y={300} n="?" w={120} h={160} st="ring" op={ease(f, two, 8)} />
      <div style={{ position: 'absolute', left: 1340, top: 330, fontSize: 100, fontWeight: 900, color: VIO, opacity: ease(f, add, 8) }}>+</div>
      <Card x={1450} y={300} n="?" w={120} h={160} st="ring" op={ease(f, add, 8)} />
      <div style={{ position: 'absolute', left: 1600, top: 330, fontSize: 100, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: ease(f, ten, 8), transform: `scale(${Math.min(1.08, pop(f, ten))})`, transformOrigin: '0 50%' }}>= 10</div>
    </>
  );
};

// ---------- question ----------
const BOXF = { x: 1440, y: 540, s: 0.9 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const k = ease(f, L2, 24);
  const bx = lerp(160, BOXF.x, k), by = lerp(330, BOXF.y, k), bs = lerp(1, BOXF.s, k);
  const two = wd(scene, 1, 'two'), from = wd(scene, 1, 'from');
  const lucy = wd(scene, 2, 'lucy');
  const gone = at(scene, 3);
  const GY = [456, 598];
  const pulses = [wd(scene, 4, 'ten'), wd(scene, 4, 'eleven'), wd(scene, 4, 'twelve'), wd(scene, 4, 'thirteen'), wd(scene, 4, 'twenty')];
  const tc = { x: BOXF.x + 230 * BOXF.s, y: BOXF.y + 40 };
  const cards: React.ReactNode[] = [];
  for (let n = 1; n <= 10; n++) {
    for (let r = 0; r < 2; r++) {
      const idx = (n - 1) * 2 + r;
      const show = Math.round(lerp(two, from, (n - 1) / 9)) + r * 2;
      const s = lucy + idx;
      const gx = GX(n), gy = GY[r];
      if (f < show) continue;
      const fl = ease(f, s, 10);
      const p = ease(f, s + 8, 22);
      if (f >= s + 30) continue;
      cards.push(
        <Card key={idx} x={lerp(gx, tc.x - CW / 2, p)} y={lerp(gy, tc.y - CH / 2, p) + (1 - ease(f, show, 10)) * 16} n={n} flip={fl} sc={lerp(1, 0.42, p)} op={ease(f, show, 6)} />,
      );
    }
  }
  return (
    <>
      <BoxFig x={bx} y={by} s={bs} />
      <QCard x={40} y={126} w={1710} sz={48} start={L2} m1={wd(scene, 1, 'two')} m2={wd(scene, 3, 'fewest')} m3={wd(scene, 3, 'be')} m4={wd(scene, 3, 'add')} />
      <ChoiceRow x={60} y={352} size={50} start={L2} pulses={pulses} />
      {cards}
      <Label x={60} y={745} center={false} start={wd(scene, 1, 'two')} end={gone} size={52} color={VIO} weight={900}>2 of each, 1 to 10</Label>
      <Parts x={640} y={742} size={64} parts={[[T`10 \times 2 = 20`, wd(scene, 1, 'ten')]]} end={gone} />
      <Hand x={BOXF.x + 207} y={470} cards={['', '', '']} back op={ease(f, wd(scene, 2, 'without'), 10)} />
    </>
  );
};

// ---------- asked ----------
const HANDS: number[][] = [[1, 2, 3, 4], [4, 7, 8, 9], [2, 3, 6, 9]];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const every = wd(scene, 0, 'every');
  const same = wd(scene, 1, 'same');
  const dim = 1 - 0.55 * ease(f, L2, 12);
  return (
    <>
      <QCard x={40} y={126} w={1710} sz={48} />
      <ChoiceRow x={60} y={352} size={50} />
      <Chip x={60} y={452} start={every} color={GRN} soft size={48}>every hand of that size</Chip>
      {HANDS.map((h, k) => (
        <Hand key={k} x={190 + k * 360} y={672} cards={h} w={76} h={100} spread={0.9} op={ease(f, every + 8 + k * 10, 10) * dim} />
      ))}
      <Hand x={1530} y={670} cards={[3, 3]} w={110} h={146} spread={0.9} op={ease(f, same, 10)} />
      <Label x={1530} y={465} start={same} size={52} color={VIO} weight={900}>same number twice</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={126} w={1710} sz={48} />
    <ChoiceRow x={60} y={352} size={50} />
    <BoxFig x={340} y={470} />
    <Hand x={1010} y={640} cards={['', '', '']} back />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1600px 620px' }}><Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} /></div>
  </>
);

// ---------- solution 1: the unluckiest hand ----------
const BOXY = R0 - 22;
const BOXH = 2 * CH + 14 + 44;
const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv: Record<number, number> = {};
  const fr: Record<number, number> = {};
  ([['one', 1], ['two', 2], ['three', 3], ['four', 4]] as [string, number][]).forEach(([w, k]) => { fr[k] = wd(scene, 1, w); });
  for (let n = 1; n <= 10; n++) mv[n] = wd(scene, 1, 'one', 0, -4);
  const nine2 = wd(scene, 2, 'nine'), L4 = at(scene, 3);
  const ones = wd(scene, 3, 'ones'), nines = wd(scene, 3, 'nines'), keep = wd(scene, 3, 'keep');
  const e8 = wd(scene, 4, 'eights'), s7 = wd(scene, 4, 'sevens'), x6 = wd(scene, 4, 'sixes');
  const ringAt: Record<number, number> = { 1: ones, 9: nines };
  const outAt: Record<number, number> = { 1: keep, 2: e8, 3: s7, 4: x6 };
  const keepAt: Record<number, number> = { 9: keep, 8: e8, 7: s7, 6: x6 };
  const st = (n: number): CS => {
    if ((n === 1 || n === 9) && f >= nine2 && f < L4) return 'red';
    if (outAt[n] !== undefined && f >= outAt[n]) return 'out';
    if (keepAt[n] !== undefined && f >= keepAt[n]) return 'keep';
    if (ringAt[n] !== undefined && f >= ringAt[n]) return 'ring';
    return 'plain';
  };
  return (
    <>
      <Chip x={60} y={122} start={wd(scene, 0, 'making')} color={GRN} soft size={48}>Biggest hand: no two make 10</Chip>
      {[1, 2, 3, 4].map((k) => <Frame key={k} x={boxX(k - 1)} y={BOXY} w={232} h={BOXH} start={fr[k] + 6} />)}
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <Col key={n} n={n} x={lerp(GX(n), PX(n), ease(f, mv[n] ?? INF, 18))} y={R0} st={st(n)} />
      ))}
      <Join x1={boxX(0) + 12 + CW / 2} x2={boxX(0) + 124 + CW / 2} y={BOXY + BOXH + 28} start={nine2} end={L4} />
      <Parts x={60} y={620} size={64} color={RED} parts={[['1', wd(scene, 2, 'one')], [T`{}+9`, nine2], [T`{}=10`, wd(scene, 2, 'if')]]} end={L4} />
      <Label x={boxX(0) + 116} y={BOXY + BOXH + 8} start={wd(scene, 3, 'most')} size={52} color={VIO} weight={900}>at most 2</Label>
      <Parts x={60} y={620} size={80} parts={[['4', wd(scene, 5, 'four')], [T`{}\times 2`, wd(scene, 5, 'two')], [T`{}=8`, wd(scene, 5, 'eight')]]} />
    </>
  );
};

const HAND11 = [9, 9, 8, 8, 7, 7, 6, 6, 5, 10, 10];
const SolSpecial: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const five = wd(scene, 0, 'five'), ten = wd(scene, 0, 'ten');
  const single = wd(scene, 1, 'single');
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const both = wd(scene, 2, 'both');
  const st5: CS[] = f >= single ? ['keep', 'out'] : f >= wd(scene, 1, 'five') ? ['red', 'red'] : f >= five ? ['ring', 'ring'] : ['plain', 'plain'];
  const st10: CS = f >= both ? 'keep' : f >= L3 ? 'ring' : f >= ten ? 'ring' : 'plain';
  const fixed = (n: number): CS => (n < 5 ? 'out' : 'keep');
  const eleven = wd(scene, 3, 'eleven');
  const bigger = wd(scene, 4, 'bigger');
  const lim = wd(scene, 4, 'most');
  const twelve = wd(scene, 6, 'twelve', 0, 6);
  const HX = 60, HY = 715;
  return (
    <>
      <Until to={L7}>
        {[1, 2, 3, 4].map((k) => <Frame key={k} x={boxX(k - 1)} y={BOXY} w={232} h={BOXH} start={-100} />)}
        {[1, 2, 3, 4, 6, 7, 8, 9].map((n) => <Col key={n} n={n} x={PX(n)} y={R0} st={fixed(n)} />)}
        <Col n={5} x={PX(5)} y={R0} st={st5} />
        <Col n={10} x={PX(10)} y={R0} st={st10} />
        {/* L3: no 0 card */}
        <Card x={1390} y={R0} n={0} st="ghost" op={ease(f, wd(scene, 2, 'zero'), 8) * (1 - ease(f, L4 - 7, 7))} />
        <Strike x={1380} y={R0 + 56} w={120} start={wd(scene, 2, 'no')} end={L4} />
        <Label x={1380} y={R0 + CH + 18} center={false} start={wd(scene, 2, 'there\'s')} end={L4} size={52} color={RED} weight={900}>no 0 card</Label>
        {/* L5: group limits */}
        {[0, 1, 2, 3].map((i) => <Label key={i} x={boxX(i) + 116} y={BOXY + BOXH + 6} start={lim + i * 6} size={52} color={VIO} weight={900}>{'≤ 2'}</Label>)}
        <Label x={PX(5) + CW / 2} y={BOXY + BOXH + 6} start={lim + 24} size={52} color={VIO} weight={900}>{'≤ 1'}</Label>
        <Label x={PX(10) + CW / 2} y={BOXY + BOXH + 6} start={lim + 30} size={52} color={VIO} weight={900}>{'≤ 2'}</Label>
        {/* equation rows */}
        <Parts x={60} y={610} size={64} color={RED} parts={[['5', wd(scene, 1, 'five')], [T`{}+5`, wd(scene, 1, 'five', 1)], [T`{}=10`, wd(scene, 1, 'ten')]]} end={L3} />
        <Parts x={60} y={700} size={64} parts={[['8', wd(scene, 1, 'now')], [T`{}+1`, wd(scene, 1, 'has')], [T`{}=9`, wd(scene, 1, 'nine')]]} end={L3} />
        <Parts x={60} y={610} size={64} color={RED} parts={[['10', wd(scene, 2, 'ten')], [T`{}+0`, wd(scene, 2, 'zero')]]} end={L4} />
        <Parts x={60} y={610} size={64} parts={[['9', wd(scene, 3, 'that\'s')], [T`{}+2`, wd(scene, 3, 'that\'s', 0, 10)], [T`{}=11`, eleven]]} end={L5} />
        <Parts x={60} y={598} size={80} parts={[[T`11 + 1 =`, wd(scene, 5, 'fewest')], [W('?'), wd(scene, 5, 'is')]]} end={L7} />
      </Until>
      {/* the hand: the biggest safe hand, then one more */}
      <HandRow x={HX} y={HY} nums={HAND11} start={eleven} per={2} />
      <Card x={HX + 11 * 92} y={HY + (1 - ease(f, bigger, 8)) * 18} n="?" w={84} h={112} st={f >= twelve ? 'keep' : 'ring'} op={ease(f, bigger, 8)} />
      <Label x={1200} y={HY + 28} center={false} start={wd(scene, 4, 'make')} end={L6} size={52} color={RED} weight={900}>two make 10</Label>
      {/* L7: the answer */}
      <Parts x={60} y={200} size={110} parts={[[T`11 + 1 =`, L7], [gc('12'), twelve]]} />
      <ChoiceRow x={60} y={400} size={56} start={L7} greenAt={twelve} />
      <Confetti x={1400} y={300} start={lineEnd(scene, 6)} seed={4} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: count what is thrown out ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 5);
  const go1 = wd(scene, 1, 'go');
  const pairs = wd(scene, 2, 'pairs'), like = wd(scene, 2, 'like'), so3 = wd(scene, 2, 'so');
  const fives = wd(scene, 3, 'fives');
  const big = wd(scene, 4, 'biggest');
  const RX = 1240;
  const st = (n: number): CS | CS[] => {
    if (n === 1) return f >= go1 ? 'out' : f >= wd(scene, 1, 'ones') ? 'ring' : 'plain';
    if (n === 9) return f >= wd(scene, 1, 'nines') && f < big ? 'ring' : f >= big ? 'keep' : 'plain';
    const t: Record<number, number> = { 2: pairs, 3: like, 4: so3 };
    if (t[n] !== undefined) return f >= t[n] ? 'out' : 'plain';
    if (n === 5) return f >= big ? ['keep', f >= fives ? 'out' : 'keep'] : f >= fives ? ['plain', 'out'] : 'plain';
    return f >= big ? 'keep' : 'plain';
  };
  return (
    <>
      <Chip x={60} y={122} start={wd(scene, 0, 'ten')} color={GRN} soft size={48}>Throw out until no two make 10</Chip>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <Col key={n} n={n} x={GX(n)} y={R0} st={st(n)} />)}
      <Label x={RX} y={235} center={false} start={wd(scene, 1, 'least')} size={56} color={VIO} weight={900}>at least 2 go</Label>
      <Parts x={RX} y={340} size={64} parts={[['4', wd(scene, 2, 'four')], [T`{}\times 2`, pairs], [T`{}=8`, wd(scene, 2, 'eight')]]} />
      <Parts x={RX} y={445} size={64} parts={[['8', fives], [T`{}+1`, wd(scene, 3, 'go')], [T`{}=9`, wd(scene, 3, 'nine')]]} />
      <Parts x={RX} y={550} size={64} parts={[['20', wd(scene, 4, 'twenty')], [T`{}-9`, wd(scene, 4, 'nine')], [T`{}=11`, wd(scene, 4, 'eleven')]]} />
      <Parts x={RX} y={650} size={64} parts={[['11', wd(scene, 4, 'and')], [T`{}+1`, wd(scene, 4, 'one')], [T`{}=12`, wd(scene, 4, 'twelve')]]} />
      <Panel x={60} y={575} w={1100} h={250} start={L6} color={VIO}>
        <div style={{ padding: '22px 36px' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: VIO, marginBottom: 14 }}>When to use it</div>
          <Rev parts={[['Count the cards', wd(scene, 5, 'count')], ['you can\'t keep', wd(scene, 5, 'can\'t')]]} size={52} />
        </div>
      </Panel>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cw = 890, ch = 346;
  const P = [[60, 128], [970, 128], [60, 490], [970, 490]];
  const starts = [0, at(scene, 1), at(scene, 2), at(scene, 3)];
  const dimOf = (i: number) => (i < 3 && f >= starts[i + 1] - 4 ? 0.38 : 1);
  const hdr = (i: number, v: string) => (
    <Chip x={P[i][0] + 24} y={P[i][1] + 14} start={starts[i]} color={RED} soft size={48}>{'ABDE'[i]}  {v}</Chip>
  );
  const [ax, ay] = P[0], [bx, by] = P[1], [dx, dy] = P[2], [ex, ey] = P[3];
  const nine = wd(scene, 0, 'nine');
  const eleven = wd(scene, 1, 'biggest');
  const fives = wd(scene, 2, 'fives');
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Panel key={i} x={P[i][0]} y={P[i][1]} w={cw} h={ch} start={starts[i]} dim={dimOf(i)} />)}
      {/* A: 10 */}
      {hdr(0, '10')}
      <Label x={ax + 240} y={ay + 30} center={false} w={600} start={wd(scene, 0, 'forgot')} size={48}>forgot the 10s</Label>
      <HandRow x={ax + 34} y={ay + 118} nums={[9, 9, 8, 8, 7, 7, 6, 6, 5]} start={nine} per={3} w={80} h={100} gap={8} />
      <Parts x={ax + 34} y={ay + 236} size={64} parts={[['9', nine], [T`{}+1`, wd(scene, 0, 'one')], [T`{}=10`, wd(scene, 0, 'more', 0, 4)]]} />
      <Strike x={ax + 20} y={ay + 57} w={180} start={wd(scene, 0, 'more', 0, 4)} />
      {/* B: 11 */}
      {hdr(1, '11')}
      <Label x={bx + 240} y={by + 30} center={false} w={600} start={eleven} size={48}>biggest safe hand</Label>
      <HandRow x={bx + 26} y={by + 118} nums={HAND11} start={eleven} per={2} w={74} h={92} gap={2} />
      <Label x={bx + 34} y={by + 246} center={false} start={wd(scene, 1, 'unlucky')} size={48} color={MET}>still no 10</Label>
      <Card x={bx + 520} y={by + 226} n="?" w={80} h={100} st="ring" op={ease(f, wd(scene, 1, 'another'), 8)} />
      <Label x={bx + 620} y={by + 246} center={false} start={wd(scene, 1, 'another')} size={52} color={VIO} weight={900}>+1</Label>
      <Strike x={bx + 20} y={by + 57} w={180} start={wd(scene, 1, 'needs')} />
      {/* D: 13 */}
      {hdr(2, '13')}
      <Label x={dx + 240} y={dy + 30} center={false} w={600} start={wd(scene, 2, 'both')} size={48}>both 5s kept</Label>
      <Parts x={dx + 34} y={dy + 112} size={64} parts={[[T`12 + 1 = 13`, fives]]} />
      <Card x={dx + 34} y={dy + 212} n={5} w={86} h={112} st={f >= wd(scene, 2, 'but') ? 'red' : 'plain'} op={ease(f, fives, 8)} />
      <Card x={dx + 136} y={dy + 212} n={5} w={86} h={112} st={f >= wd(scene, 2, 'but') ? 'red' : 'plain'} op={ease(f, fives, 8)} />
      <Parts x={dx + 270} y={dy + 230} size={64} color={RED} parts={[['5', wd(scene, 2, 'five')], [T`{}+5`, wd(scene, 2, 'plus')], [T`{}=10`, wd(scene, 2, 'ten')]]} />
      <Strike x={dx + 20} y={dy + 57} w={180} start={wd(scene, 2, 'but')} />
      {/* E: 20 */}
      {hdr(3, '20')}
      <Label x={ex + 240} y={ey + 30} center={false} w={600} start={wd(scene, 3, 'whole')} size={48}>the whole box</Label>
      <BoxFig x={ex + 30} y={ey + 140} s={0.55} op={ease(f, wd(scene, 3, 'whole'), 8)} />
      <Chip x={ex + 310} y={ey + 122} start={wd(scene, 3, 'sure')} color={OK} soft size={48}>sure ✓</Chip>
      <Chip x={ex + 550} y={ey + 122} start={wd(scene, 3, 'isn\'t')} color={RED} soft size={48}>fewest ✗</Chip>
      <Parts x={ex + 310} y={ey + 236} size={64} parts={[[gc('12'), wd(scene, 3, 'fewest')], [T`{}<20`, wd(scene, 3, 'fewest', 0, 8)]]} />
      <Strike x={ex + 20} y={ey + 57} w={180} start={wd(scene, 3, 'isn\'t')} />
    </>
  );
};

// ---------- variant ----------
const VW = 84;
const VH = 100;
const VX = (n: number) => 60 + (n - 1) * 100;
const VR = [235, 347, 459];
const VBX = (i: number) => 60 + i * 224;
const VPX = (n: number) => (n === 4 ? 752 : n === 8 ? 852 : VBX(n < 4 ? n - 1 : 7 - n) + (n < 4 ? 10 : 110));
const Variant: SceneComponent = ({ scene }) => {
  const one = wd(scene, 0, 'one'), eight = wd(scene, 0, 'eight');
  return (
    <>
      <VCard x={40} y={128} w={1700} sz={48} start={8} m1={wd(scene, 0, 'three')} m2={wd(scene, 1, 'fewest')} m3={wd(scene, 1, 'be')} m4={wd(scene, 1, 'add')} />
      {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
        <Col key={n} n={n} x={VX(n)} y={400} rows={3} w={VW} h={VH} gap={12} show={Math.round(lerp(one, eight, (n - 1) / 7))} />
      ))}
      <Label x={980} y={430} center={false} start={wd(scene, 0, 'three')} size={52} color={VIO} weight={900}>3 of each, 1 to 8</Label>
      <Parts x={980} y={520} size={64} parts={[[T`8 \times 3 = 24`, eight + 12]]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={40} y={128} w={1700} sz={48} />
    {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => <Col key={n} n={n} x={VX(n)} y={400} rows={3} w={VW} h={VH} gap={12} />)}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1560px 630px' }}><Countdown scene={scene} seconds={5} x={1560} y={630} tick={TICK} /></div>
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 5);
  const mv: Record<number, number> = {};
  const fr: Record<number, number> = {};
  ([['one', 1], ['two', 2], ['three', 3]] as [string, number][]).forEach(([w, k]) => { fr[k] = wd(scene, 0, w); });
  for (let n = 1; n <= 8; n++) mv[n] = wd(scene, 0, 'one', 0, -4);
  const kp = [wd(scene, 0, 'keep'), wd(scene, 0, 'single'), wd(scene, 0, 'number')];
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const red4 = wd(scene, 2, 'four'), single = wd(scene, 2, 'single');
  const eights = wd(scene, 3, 'eights');
  const plus = wd(scene, 4, 'one');
  const fourteen = wd(scene, 5, 'fourteen', 0, 6);
  const st = (n: number): CS | CS[] => {
    if (n <= 3) return f >= kp[n - 1] ? 'out' : 'plain';
    if (n >= 5 && n <= 7) return f >= kp[7 - n] ? 'keep' : 'plain';
    if (n === 4) return f >= single ? ['keep', 'out', 'out'] : f >= red4 ? 'red' : 'plain';
    return f >= eights ? 'keep' : 'plain';
  };
  const RXV = 1000;
  return (
    <>
      {[0, 1, 2].map((i) => <Frame key={i} x={VBX(i)} y={VR[0] - 22} w={204} h={366} start={fr[i + 1] + 6} />)}
      {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
        <Col key={n} n={n} x={lerp(VX(n), VPX(n), ease(f, mv[n], 18))} y={VR[0]} rows={3} w={VW} h={VH} gap={12} st={st(n)} />
      ))}
      <Parts x={RXV} y={235} size={64} parts={[['3', wd(scene, 1, 'three')], [T`{}\times 3`, wd(scene, 1, 'three', 1)], [T`{}=9`, wd(scene, 1, 'nine')]]} end={INF} />
      <Parts x={RXV} y={330} size={64} color={RED} parts={[['4', red4], [T`{}+4`, wd(scene, 2, 'four', 1)], [T`{}=8`, wd(scene, 2, 'eight')]]} />
      <Parts x={RXV} y={425} size={64} parts={[['9', single], [T`{}+1`, single + 8], [T`{}=10`, wd(scene, 2, 'ten')]]} />
      <Card x={60} y={620} n={0} w={VW} h={VH} st="ghost" op={ease(f, wd(scene, 3, 'zero'), 8)} />
      <Strike x={50} y={662} w={110} start={wd(scene, 3, 'zero', 0, 8)} />
      <Label x={190} y={645} center={false} start={wd(scene, 3, 'zero', 0, 8)} size={52} color={RED} weight={900}>no 0 card</Label>
      <Parts x={RXV} y={520} size={64} parts={[['10', wd(scene, 3, 'three')], [T`{}+3`, wd(scene, 3, 'three', 0, 6)], [T`{}=13`, wd(scene, 3, 'thirteen')]]} />
      <Parts x={RXV} y={640} size={80} end={L6} parts={[[T`13 + 1 =`, wd(scene, 4, 'add')], [W('?'), wd(scene, 4, 'makes')]]} />
      <Parts x={RXV} y={640} size={80} parts={[[T`13 + 1 =`, L6], [gc('14'), fourteen]]} />
      <Card x={1540} y={640 + (1 - ease(f, plus, 8)) * 16} n="?" w={VW} h={VH} st={f >= fourteen ? 'keep' : 'ring'} op={ease(f, plus, 8)} />
      <Confetti x={1660} y={330} start={end} seed={8} />
      <Chime start={end} />
      {void [L4, L5]}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const itself = wd(scene, 1, 'itself'), partner = wd(scene, 1, 'with', 1);
  return (
    <>
      <Panel x={160} y={150} w={1600} h={150} start={0} end={L3} color={GRN}>
        <div style={{ padding: '33px 44px' }}>
          <Rev size={58} parts={[['Biggest hand with no two making 10,', wd(scene, 0, 'biggest')], ['then add 1 card', wd(scene, 0, 'then')]]} />
        </div>
      </Panel>
      <Panel x={160} y={350} w={1600} h={340} start={wd(scene, 1, 'special')} end={L3} color={VIO} />
      <Until to={L3}>
        <Card x={320} y={400} n={5} w={110} h={146} st="ring" op={ease(f, wd(scene, 1, 'one'), 8)} />
        <Card x={460} y={400} n={5} w={110} h={146} st="ring" op={ease(f, wd(scene, 1, 'one', 0, 8), 8)} />
        <Label x={445} y={590} start={itself} size={52} color={VIO} weight={900}>pairs with itself</Label>
        <Card x={1010} y={400} n={10} w={110} h={146} st="ring" op={ease(f, wd(scene, 1, 'one', 1), 8)} />
        <Card x={1160} y={400} n={0} w={110} h={146} st="ghost" op={ease(f, partner, 8)} />
        <Strike x={1150} y={465} w={130} start={partner + 4} />
        <Label x={1140} y={590} start={partner} size={52} color={RED} weight={900}>no partner</Label>
      </Until>
      <SignOff start={at(scene, 2, 0.1)} text="Shuffle and test it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': SolPairs,
  'sol1-special': SolSpecial,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the box, two face-up cards 3 and 7 with a "+". No hand, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Sure of', <span key="m" style={{ color: RED }}>a Match?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <BoxFig x={90} y={290} s={1} backs={5} />
      <Card x={50} y={40} n={3} w={190} h={250} st="ring" rot={-6} />
      <div style={{ position: 'absolute', left: 270, top: 90, fontSize: 130, fontWeight: 900, color: VIO }}>+</div>
      <Card x={380} y={40} n={7} w={190} h={250} st="ring" rot={6} />
    </div>
  </ThumbFrame>
);

export type { Scene };
