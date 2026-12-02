import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-marble-colors-tie';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
// marble colors (soft highlight keeps the red marbles from reading as "error")
const MR = '#ef4343';
const MB = '#3b82f6';
const MG = '#21c45d';
const MY = '#f5b700';
const MQ = '#9aa3b5';
const SHADE: Record<string, string> = { [MR]: '#a81f1f', [MB]: '#1d4ed8', [MG]: '#13803a', [MY]: '#b98400', [MQ]: '#6b7488' };
const DARK: Record<string, string> = { [MR]: '#c42a2a', [MB]: '#2563eb', [MG]: '#16a34a', [MY]: '#c58e00', [MQ]: '#6b7488' };
const MCOL = [MR, MB, MG, MY];

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth occurrence of a spoken word (lower-case, hyphens kept) in line i. */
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
const fill = (start: number, n: number, per = 3) => Array.from({ length: n }, (_, k) => start + k * per);

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are text (50 px). */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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

// ---------- marbles ----------
const Marble: React.FC<{ x: number; y: number; r: number; color: string; ghost?: boolean; op?: number; scale?: number }> = ({ x, y, r, color, ghost = false, op = 1, scale = 1 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', opacity: op, transform: `scale(${scale})`,
    background: ghost ? `${color}22` : `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.0) 22%), radial-gradient(circle at 40% 36%, ${color} 40%, ${SHADE[color] ?? color} 100%)`,
    border: ghost ? `${Math.max(3, r / 5)}px dashed ${color}` : 'none', boxShadow: ghost ? 'none' : '0 3px 6px rgba(30,40,80,0.22)' }} />
);

// the bag (and the box for the variant): fixed, deterministic marble layout
const bagPts = (k: number) => {
  const per = k === 3 ? 6 : 8;
  const rng = mulberry32(k * 7 + 1);
  const cols: number[] = [];
  for (let c = 0; c < k; c++) for (let j = 0; j < 10; j++) cols.push(c);
  for (let i = cols.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cols[i], cols[j]] = [cols[j], cols[i]];
  }
  const r = k === 3 ? 22 : 19;
  const sx = 300 / (per - 1);
  const sy = k === 3 ? 56 : 52;
  return cols.map((c, i) => ({ x: 60 + (i % per) * sx + (rng() - 0.5) * 8, y: 175 + Math.floor(i / per) * sy + (rng() - 0.5) * 8, c, r }));
};
const BAG3 = bagPts(3);
const BAG4 = bagPts(4);

const Bag: React.FC<{ x: number; y: number; s?: number; k?: 3 | 4; open?: boolean; box?: boolean; gone?: Record<number, number>; start?: number }> = ({ x, y, s = 1, k = 3, open = false, box = false, gone = {}, start = 0 }) => {
  const f = useCurrentFrame();
  const pts = k === 3 ? BAG3 : BAG4;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 460, transformOrigin: '0 0', transform: `scale(${s})`, opacity: ease(f, start, 8) }}>
      {!box && <div style={{ position: 'absolute', left: 110, top: 10, width: 200, height: 120, borderRadius: 40, background: '#e2cb9c', border: '6px solid #b8956a', boxSizing: 'border-box' }} />}
      {!box && !open && <div style={{ position: 'absolute', left: 92, top: 66, width: 236, height: 26, borderRadius: 13, background: '#8a6a43' }} />}
      <div style={{ position: 'absolute', left: 0, top: box ? 120 : 80, width: 420, height: box ? 340 : 380, boxSizing: 'border-box', background: '#e2cb9c', border: '6px solid #b8956a', borderRadius: box ? 30 : '170px 170px 130px 130px' }} />
      {pts.map((p, i) => {
        const g = gone[i];
        if (g !== undefined && f >= g) return null;
        return <Marble key={i} x={p.x} y={box ? p.y + 20 : p.y} r={p.r} color={MCOL[p.c]} />;
      })}
    </div>
  );
};
/** Screen position of bag marble i (bag at x, y, scale s). */
const bagAt = (i: number, x: number, y: number, s: number) => ({ x: x + BAG3[i].x * s, y: y + BAG3[i].y * s });

/** Little "10" tags under the bag, one per color, each on its own frame. */
const Tags: React.FC<{ x: number; y: number; starts: number[]; colors: string[]; text?: string[] }> = ({ x, y, starts, colors, text }) => {
  const f = useCurrentFrame();
  return (
    <>
      {colors.map((c, i) => (f < starts[i] ? null : (
        <div key={i} style={{ position: 'absolute', left: x + i * 104, top: y, width: 92, height: 92, borderRadius: '50%', background: c, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, starts[i]))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{text ? text[i] : '10'}</div>
      )))}
    </>
  );
};

// ---------- tray columns ----------
const STEP = 44;
const slotY = (base: number, k: number) => base - 24 - k * STEP;
/** A column: marbles drop in one at a time on `times`; the count label shows at `label[0]`. */
const Stack: React.FC<{ x: number; base: number; color: string; times?: number[]; label?: [number, string]; dim?: number; ring?: number; maxLine?: number; hollow?: [number, number]; back?: boolean }> = ({
  x, base, color, times = [], label, dim = 1, ring, maxLine, hollow, back = true,
}) => {
  const f = useCurrentFrame();
  const lab = label && f >= label[0] ? label : null;
  return (
    <div style={{ opacity: dim }}>
      {back && <div style={{ position: 'absolute', left: x - 48, top: base - 450, width: 96, height: 460, boxSizing: 'border-box', borderRadius: 22, background: 'rgba(138,145,160,0.10)', border: `4px solid ${ring !== undefined && f >= ring ? VIO : '#e1e5ee'}` }} />}
      {maxLine !== undefined && f >= maxLine && <div style={{ position: 'absolute', left: x - 62, top: base - 448, width: 124, height: 0, borderTop: `5px dashed ${VIO}`, opacity: 0.55 * ease(f, maxLine, 8) }} />}
      {times.map((t, k) => (f < t ? null : <Marble key={k} x={x} y={slotY(base, k) - (1 - ease(f, t, 5)) * 44} r={20} color={color} op={ease(f, t, 3)} />))}
      {hollow && Array.from({ length: hollow[1] }, (_, j) => (f < hollow[0] ? null : <Marble key={`h${j}`} x={x} y={slotY(base, 10 - hollow[1] + j)} r={20} color={color} ghost op={ease(f, hollow[0], 6)} />))}
      {lab && <div style={{ position: 'absolute', left: x - 60, top: base + 8, width: 120, textAlign: 'center', fontSize: 64, fontWeight: 900, color: DARK[color] ?? color, opacity: ease(f, lab[0], 8) }}>{lab[1]}</div>}
    </div>
  );
};

/** Solid (in hand) + hollow (left behind) slots of a full column of 10. */
const Split: React.FC<{ x: number; base: number; color: string; hand: number; ring?: boolean }> = ({ x, base, color, hand, ring }) => (
  <>
    <div style={{ position: 'absolute', left: x - 48, top: base - 450, width: 96, height: 460, boxSizing: 'border-box', borderRadius: 22, background: 'rgba(138,145,160,0.10)', border: `4px solid ${ring ? VIO : '#e1e5ee'}` }} />
    {Array.from({ length: 10 }, (_, k) => <Marble key={k} x={x} y={slotY(base, k)} r={20} color={color} ghost={k >= hand} />)}
  </>
);

/** A tie bracket joining two columns plus a "tie" (violet) / "no tie" (grey) pill. */
const Tie: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; tie?: boolean; pos?: 'top' | 'bottom'; text?: string }> = ({ x1, x2, y, start, end = INF, tie = true, pos = 'bottom', text }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = tie ? VIO : MET;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const d = pos === 'bottom' ? `M ${x1} ${y - 16} V ${y} H ${x2} V ${y - 16}` : `M ${x1} ${y + 16} V ${y} H ${x2} V ${y + 16}`;
  const py = pos === 'bottom' ? y + 12 : y - 72;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={d} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: py, transform: `translateX(-50%) scale(${Math.min(1.08, pop(f, start))})`, background: col, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{text ?? (tie ? 'tie' : 'no tie')}</div>
    </div>
  );
};

/** A hollow marble at a slot, crossed out (it would tie). */
const Ghost: React.FC<{ x: number; y: number; color: string; start: number; cross: number; end?: number }> = ({ x, y, color, start, cross, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, cross, 10);
  return (
    <>
      <Marble x={x} y={y - (1 - ease(f, start, 8)) * 30} r={20} color={color} ghost op={ease(f, start, 6)} />
      <div style={{ position: 'absolute', left: x - 30, top: y - 3, width: 60 * p, height: 7, borderRadius: 4, background: RED, transform: 'rotate(-40deg)', transformOrigin: '50% 50%' }} />
      <div style={{ position: 'absolute', left: x - 30, top: y - 3, width: 60 * p, height: 7, borderRadius: 4, background: RED, transform: 'rotate(40deg)', transformOrigin: '50% 50%' }} />
    </>
  );
};

// ---------- question card and the choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 150, w, sz = 50, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A bag has {mk(m1, '10 red, 10 blue and 10 green')} marbles. Without looking, what is the {mk(m2, 'fewest')} marbles Ella must take to {mk(m3, 'be sure')} that {mk(m4, 'two of the colors appear the same number of times')} in her hand?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 150, w, sz = 50, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A box has {mk(m1, '10 red, 10 blue, 10 green and 10 yellow')} marbles. Without looking, what is the {mk(m2, 'fewest')} you must take to {mk(m3, 'be sure')} {mk(m4, 'two colors tie')}?
    </div>
  );
};
const CHOICES = ['4', '10', '27', '28', '30'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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

// ---------- intro ----------
const HOPS = [4, 13, 20, 9, 25, 16, 1, 28, 7, 22];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BX = 300, BY = 250;
  const gone: Record<number, number> = {};
  const t0 = wd(scene, 0, 'grab');
  HOPS.forEach((i, h) => { gone[i] = t0 + h * 14; });
  const hand = { x: 1230, y: 640 };
  const tieAt = wd(scene, 0, 'tie');
  const pulse = 1 + 0.08 * Math.sin(Math.max(0, f - tieAt) / 4) * ease(f, tieAt, 6);
  return (
    <>
      {/* blindfold band: eyes closed */}
      <div style={{ position: 'absolute', left: 345, top: 125, width: 330, height: 96, borderRadius: 48, background: '#2d3354', transform: 'rotate(-3deg)', boxShadow: '0 6px 14px rgba(30,40,80,0.25)', opacity: ease(f, 0, 10) }}>
        <svg width={330} height={96} viewBox="0 0 330 96">
          <path d="M 70 46 Q 100 70 130 46" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <path d="M 200 46 Q 230 70 260 46" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        </svg>
      </div>
      <Bag x={BX} y={BY} open gone={gone} />
      {/* open hand */}
      <div style={{ position: 'absolute', left: hand.x - 190, top: hand.y - 60, width: 380, height: 170, borderRadius: '30px 30px 190px 190px', border: `8px dashed ${MET}`, borderTop: 'none', boxSizing: 'border-box', opacity: ease(f, 8, 12) }} />
      {HOPS.map((i, h) => {
        const s0 = gone[i];
        const t = (f - s0) / 28;
        if (t < 0 || t > 1) return null;
        const p = bagAt(i, BX, BY, 1);
        const x = p.x + (hand.x - 40 + (h % 3) * 40 - p.x) * t;
        const y = p.y + (hand.y + 10 - p.y) * t - 4 * t * (1 - t) * 260;
        const sc = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
        return <Marble key={h} x={x} y={y} r={22} color={MCOL[BAG3[i].c]} scale={sc} />;
      })}
      <div style={{ position: 'absolute', left: 1400, top: 300, opacity: ease(f, tieAt, 8), transform: `scale(${pulse})`, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 8px 24px rgba(123,97,255,0.35)' }}>tie?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const bx = 300 + (40 - 300) * k, by = 250 + (270 - 250) * k, bs = 1 + (0.7 - 1) * k;
  const pulses = [wd(scene, 4, 'four'), wd(scene, 4, 'ten'), wd(scene, 4, 'twenty-seven'), wd(scene, 4, 'twenty-eight'), wd(scene, 4, 'thirty')];
  const tens = [wd(scene, 1, 'ten', 0), wd(scene, 1, 'ten', 1), wd(scene, 1, 'ten', 2)];
  return (
    <>
      <Bag x={bx} y={by} s={bs} open />
      <Tags x={52} y={620} starts={tens} colors={[MR, MB, MG]} />
      <QCard x={420} y={140} w={1450} sz={50} start={12} m1={tens[0]} m2={wd(scene, 2, 'fewest')} m3={wd(scene, 2, 'be')} m4={wd(scene, 3, 'two')} />
      <ChoiceRow x={430} y={520} size={56} start={16} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Die: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const spin = Math.sin((f - start) / 5) * 10 * (1 - ease(f, start + 50, 20));
  const dots = [[20, 20], [60, 20], [40, 40], [20, 60], [60, 60]];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 80, height: 80, borderRadius: 16, background: '#fff', border: `5px solid ${VIO}`, boxSizing: 'border-box', transform: `rotate(${spin}deg) scale(${pop(f, start)})` }}>
      {dots.map(([a, b], i) => <div key={i} style={{ position: 'absolute', left: a - 5 - 5, top: b - 5 - 5, width: 14, height: 14, borderRadius: '50%', background: VIO }} />)}
    </div>
  );
};
const InfoRow: React.FC<{ y: number; start: number; parts: [string, number][]; extra?: React.ReactNode }> = ({ y, start, parts, extra }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 920, top: y, width: 940, height: 150, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 26, padding: '14px 28px', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <div style={{ flex: 1 }}><Rev parts={parts} /></div>
      {extra}
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base = 640;
  const five = [wd(scene, 0, 'five', 0), wd(scene, 0, 'five', 1)];
  const both = wd(scene, 1, 'both');
  return (
    <>
      <Stack x={250} base={base} color={MR} times={fill(five[0] + 2, 5, 4)} label={[five[0] + 22, '5']} ring={both} />
      <Stack x={450} base={base} color={MB} times={fill(five[1] + 2, 5, 4)} label={[five[1] + 22, '5']} ring={both} />
      <Stack x={650} base={base} color={MG} dim={f >= both + 6 ? 0.3 : 1} />
      <Tie x1={250} x2={450} y={base + 96} start={wd(scene, 0, 'blue') + 14} />
      <Label x={1390} y={140} start={wd(scene, 0, 'a')} size={54} weight={900} color={GRN}>What we know</Label>
      <InfoRow y={235} start={wd(scene, 0, 'a')} parts={[['tie =', wd(scene, 0, 'tie')], ['2 colors', wd(scene, 0, 'two')], ['with matching counts', wd(scene, 0, 'with')]]} />
      <InfoRow y={420} start={both - 4} parts={[['both tie colors', both], ['must be in her hand', wd(scene, 1, 'must')]]} />
      <InfoRow y={605} start={wd(scene, 2, 'and')} parts={[['sure = works for', wd(scene, 2, 'sure')], ['EVERY', wd(scene, 2, 'every')], ['grab of that size', wd(scene, 2, 'grab')]]}
        extra={<div style={{ position: 'relative', width: 90, height: 90, marginLeft: 12 }}><Die x={0} y={4} start={wd(scene, 2, 'every')} /></div>} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1260} sz={48} />
    <ChoiceRow x={70} y={590} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: dodge the tie ----------
const COLX = [1100, 1300, 1500];
const Dodge: SceneComponent = ({ scene }) => {
  const base = 670;
  const L5 = at(scene, 4), L4 = at(scene, 3);
  const redT = wd(scene, 2, 'take');
  const blueT = wd(scene, 3, 'tops');
  const grnT = wd(scene, 4, 'tops');
  return (
    <>
      <Chip x={60} y={140} start={wd(scene, 0, 'grab')} color={GRN} soft size={48}>Grab as many as we can with NO tie</Chip>
      <Bag x={70} y={250} s={0.4} open start={4} />
      <Stack x={COLX[0]} base={base} color={MR} times={fill(redT, 10, 3)} label={[wd(scene, 2, 'red', 1), '10']} maxLine={wd(scene, 2, 'ten')} />
      <Stack x={COLX[1]} base={base} color={MB} times={fill(blueT, 9, 3)} label={[wd(scene, 3, 'nine'), '9']} />
      <Stack x={COLX[2]} base={base} color={MG} times={fill(grnT, 8, 3)} label={[wd(scene, 4, 'eight'), '8']} />
      {/* L4: the red ghost at blue's 10th slot */}
      <Ghost x={COLX[1]} y={slotY(base, 9)} color={MR} start={wd(scene, 3, 'red')} cross={wd(scene, 3, 'red', 0, 12)} />
      <Label x={COLX[1]} y={165} start={wd(scene, 3, 'red', 0, 14)} end={L5} size={48} color={RED} weight={900}>= red: tie!</Label>
      {/* L5: ghosts at green's 10th (red) and 9th (blue) slots */}
      <Ghost x={COLX[2]} y={slotY(base, 9)} color={MR} start={wd(scene, 4, 'both')} cross={wd(scene, 4, 'both', 0, 12)} />
      <Ghost x={COLX[2]} y={slotY(base, 8)} color={MB} start={wd(scene, 4, 'both', 0, 6)} cross={wd(scene, 4, 'both', 0, 18)} />
      <Label x={COLX[2] + 30} y={165} start={wd(scene, 4, 'both', 0, 16)} size={48} color={RED} weight={900}>= red or blue: tie!</Label>
      {/* L2 + L6 rows */}
      <Parts x={60} y={470} size={64} parts={[[W('no tie →'), wd(scene, 1, 'no')], ['3', wd(scene, 1, 'three')], [W('different counts'), wd(scene, 1, 'different')]]} />
      <Parts x={60} y={590} size={80} parts={[['10', wd(scene, 5, 'ten')], [T`{}+9`, wd(scene, 5, 'nine')], [T`{}+8`, wd(scene, 5, 'eight')], [T`{}=27`, wd(scene, 5, 'twenty-seven')]]} />
      <Tie x1={COLX[0]} x2={COLX[2]} y={base + 96} start={wd(scene, 5, 'no')} tie={false} />
      {void L4}
    </>
  );
};

// ---------- solution 1: plus one ----------
const Plus1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base = 690;
  const end = lineEnd(scene, 5);
  const land = wd(scene, 3, 'must');
  const tieAt = wd(scene, 3, 'tie');
  const alt = wd(scene, 3, "can't");
  const hover = wd(scene, 3, 'one');
  // the grey "?" marble hovers, then drops onto blue
  const dropT = ease(f, land, 14);
  const mx = 1200 + (COLX[1] - 1200) * dropT;
  const my = 200 + (slotY(base, 9) - 200) * dropT;
  const landed = f >= land + 14;
  const bigger = wd(scene, 0, 'biggest');
  return (
    <>
      <Stack x={COLX[0]} base={base} color={MR} times={fill(0, 10, 0)} label={[0, '10']} ring={wd(scene, 1, 'biggest')} />
      <Stack x={COLX[1]} base={base} color={MB} times={fill(0, 9, 0).concat(landed ? [land + 14] : [])} label={[0, landed ? '10' : '9']} ring={wd(scene, 1, 'middle')} />
      <Stack x={COLX[2]} base={base} color={MG} times={fill(0, 8, 0)} label={[0, '8']} ring={wd(scene, 1, 'smallest')} />
      {['biggest', 'middle', 'smallest'].map((n, i) => (
        <Label key={n} x={COLX[i]} y={base + 84} start={bigger + i * 6} size={48} color={MET} weight={800}>{n}</Label>
      ))}
      {/* L2: three bounds */}
      <Parts x={60} y={200} parts={[[T`\text{biggest} \le`, wd(scene, 1, 'biggest')], ['10', wd(scene, 1, 'ten')]]} end={at(scene, 5)} />
      <Parts x={60} y={300} parts={[[T`\text{middle} \le`, wd(scene, 1, 'middle')], ['9', wd(scene, 1, 'nine')]]} end={at(scene, 5)} />
      <Parts x={60} y={400} parts={[[T`\text{smallest} \le`, wd(scene, 1, 'smallest')], ['8', wd(scene, 1, 'eight')]]} end={at(scene, 5)} />
      {/* L3: the total bound */}
      <Parts x={60} y={520} parts={[[W('3 counts:'), wd(scene, 2, 'three')], [T`\text{sum} \le`, wd(scene, 2, 'add')], ['27', wd(scene, 2, 'twenty-seven')]]} end={at(scene, 5)} />
      {/* L4: one more marble */}
      {f >= hover && !landed && (
        <>
          <Marble x={f >= land ? mx : 1200} y={f >= land ? my : 200 + 6 * Math.sin(f / 5)} r={20} color={MQ} op={ease(f, hover, 8)} />
          <Label x={1200} y={105} start={hover} end={land} size={56} color={MET} weight={900}>+1 ?</Label>
        </>
      )}
      <Ghost x={COLX[2]} y={slotY(base, 8)} color={MQ} start={alt} cross={INF} end={land} />
      <Tie x1={COLX[0]} x2={COLX[1]} y={236} start={tieAt} pos="top" />
      {/* L5: lead-in */}
      <Parts x={60} y={600} parts={[[W('fewest to be sure:'), wd(scene, 4, 'fewest')], [W('?'), wd(scene, 4, 'is')]]} end={at(scene, 5)} />
      {/* L6: the answer */}
      <Parts x={60} y={560} size={96} parts={[[T`27 + 1 =`, at(scene, 5)], [gc('28'), wd(scene, 5, 'twenty-eight', 0, 6)]]} />
      <ChoiceRow x={60} y={740} size={52} greenAt={wd(scene, 5, 'twenty-eight', 0, 6)} />
      <Confetti x={760} y={520} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count what is missing ----------
const SOLX = [620, 820, 1020];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base = 690;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const leaves = wd(scene, 1, 'leaves');
  const three = wd(scene, 3, 'smallest');
  const hands = f < leaves ? [10, 10, 10] : f < L3 ? [8, 6, 7] : f < three ? [8, 8, 6] : [10, 9, 8];
  const tieAt = wd(scene, 2, 'counts');
  const RX = 1170;
  return (
    <>
      {SOLX.map((x, i) => <Split key={i} x={x} base={base} color={[MR, MB, MG][i]} hand={hands[i]} ring={f >= L3 && f < three && i < 2 && f >= tieAt - 40} />)}
      {/* L1 */}
      <Parts x={RX} y={190} size={64} parts={[['10', wd(scene, 0, 'ten', 0)], [T`{}+10`, wd(scene, 0, 'ten', 1)], [T`{}+10`, wd(scene, 0, 'ten', 2)], [T`{}=30`, wd(scene, 0, 'thirty')]]} end={L7} />
      {/* L2: legend */}
      <Chip x={60} y={250} start={wd(scene, 1, 'behind')} end={L4} color={MET} soft size={48}>left behind</Chip>
      <Chip x={60} y={560} start={leaves + 4} end={L4} color={GRN} size={48}>in hand</Chip>
      {/* L3: the tie */}
      <Tie x1={SOLX[0]} x2={SOLX[1]} y={236} start={tieAt} end={three} pos="top" />
      {/* L4: leftovers */}
      {[0, 1, 2].map((i) => (
        <Label key={i} x={SOLX[i]} y={160} start={[wd(scene, 3, 'zero'), wd(scene, 3, 'one'), wd(scene, 3, 'two')][i]} end={L7} size={64} weight={900} color={DARK[[MR, MB, MG][i]]}>{String(i)}</Label>
      ))}
      <Label x={RX} y={310} center={false} w={690} start={wd(scene, 3, 'so')} end={L5} size={50} color={VIO}>left behind: 3 different numbers</Label>
      {/* L5 */}
      <Parts x={RX} y={310} size={64} parts={[['0', wd(scene, 4, "that's")], [T`{}+1+2`, wd(scene, 4, 'at')], [T`{}=3`, wd(scene, 4, 'three')]]} end={L7} />
      <Parts x={RX} y={420} size={64} parts={[['30', wd(scene, 4, 'thirty')], [T`{}-3`, wd(scene, 4, 'three', 1)], [T`{}=27`, wd(scene, 4, 'twenty-seven')]]} end={L7} />
      <Label x={RX} y={530} center={false} start={wd(scene, 4, 'most')} end={L7} size={50} color={OK}>most with no tie</Label>
      {/* L6 */}
      <Parts x={RX} y={620} size={80} parts={[['27', wd(scene, 5, 'twenty-seven')], [T`{}+1`, wd(scene, 5, 'plus')], [gc('{}=28'), wd(scene, 5, 'twenty-eight')]]} end={L7} />
      {/* L7: when to use it */}
      <Panel x={RX - 20} y={200} w={750} h={460} start={L7} color={VIO}>
        <div style={{ padding: '24px 34px' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: VIO, marginBottom: 20 }}>When to use it</div>
          <Rev parts={[['every color', wd(scene, 6, 'every')], ['has the same limit', wd(scene, 6, 'same')]]} size={52} />
          <div style={{ height: 16 }} />
          <Rev parts={[["→ count what's missing", wd(scene, 6, 'count')]]} size={52} color={GRN} />
        </div>
      </Panel>
    </>
  );
};

// ---------- traps ----------
/** A mini tray: one row of marbles per color, count label at the end. */
const MiniRow: React.FC<{ x: number; y: number; color: string; n: number; start: number; label?: [number, string] | null; grey?: boolean; card?: number }> = ({ x, y, color, n, start, label, grey, card = 0 }) => {
  const f = useCurrentFrame();
  if (f < card) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 18, top: y - 22, width: 10 * 30 + 12, height: 44, borderRadius: 22, background: 'rgba(138,145,160,0.10)', border: '3px solid #e1e5ee', boxSizing: 'border-box', opacity: grey ? 0.5 : 1 }} />
      {Array.from({ length: n }, (_, k) => (f < start + k * 4 ? null : <Marble key={k} x={x + k * 30} y={y} r={13} color={color} op={ease(f, start + k * 4, 4)} />))}
      {label && f >= label[0] && <div style={{ position: 'absolute', left: x + 10 * 30 + 6, top: y - 34, fontSize: 56, fontWeight: 900, color: DARK[color], opacity: ease(f, label[0], 8) }}>{label[1]}</div>}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cw = 890, ch = 345;
  const P = [[60, 118], [970, 118], [60, 478], [970, 478]];
  const starts = [0, wd(scene, 2, 'ten'), wd(scene, 4, 'twenty-seven'), wd(scene, 5, 'thirty')];
  const dimOf = (i: number) => (i < 3 && f >= starts[i + 1] - 4 ? 0.38 : 1);
  const hdr = (i: number, v: string) => (
    <Chip x={P[i][0] + 24} y={P[i][1] + 18} start={starts[i]} color={RED} soft size={56}>{'ABCE'[i]}  {v}</Chip>
  );
  const [ax, ay] = P[0], [bx, by] = P[1], [cx, cy] = P[2], [ex, ey] = P[3];
  const L2 = at(scene, 1), L4 = at(scene, 3), L5s = at(scene, 4);
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Panel key={i} x={P[i][0]} y={P[i][1]} w={cw} h={ch} start={starts[i]} dim={dimOf(i)} />)}
      {/* A: 4 */}
      {hdr(0, '4')}
      <Strike x={ax + 24} y={ay + 54} w={190} start={wd(scene, 1, 'but')} />
      <Label x={ax + 270} y={ay + 22} center={false} w={600} start={wd(scene, 0, 'two')} size={48} color={C.ink}>2 marbles of the same color?</Label>
      <MiniRow x={ax + 34} y={ay + 160} color={MR} n={3} start={wd(scene, 1, 'three')} label={[wd(scene, 1, 'three') + 14, '3']} card={0} />
      <MiniRow x={ax + 34} y={ay + 220} color={MB} n={1} start={wd(scene, 1, 'one')} label={[wd(scene, 1, 'one') + 8, '1']} card={0} />
      <MiniRow x={ax + 34} y={ay + 280} color={MG} n={0} start={0} grey card={0} />
      <Chip x={ax + 530} y={ay + 190} start={wd(scene, 1, 'match')} color={MET} size={48}>no tie</Chip>
      <Label x={ax + 530} y={ay + 262} center={false} start={wd(scene, 1, 'green')} size={48} color={MET}>green: none</Label>
      {/* B: 10 */}
      {hdr(1, '10')}
      <Label x={bx + 270} y={by + 22} center={false} w={600} start={wd(scene, 2, 'one')} size={48} color={C.ink}>one full color = 10?</Label>
      <MiniRow x={bx + 34} y={by + 160} color={MR} n={5} start={wd(scene, 3, 'five')} label={[wd(scene, 3, 'five') + 24, '5']} card={starts[1]} />
      <MiniRow x={bx + 34} y={by + 220} color={MB} n={3} start={wd(scene, 3, 'three')} label={[wd(scene, 3, 'three') + 14, '3']} card={starts[1]} />
      <MiniRow x={bx + 34} y={by + 280} color={MG} n={2} start={wd(scene, 3, 'two')} label={[wd(scene, 3, 'two') + 10, '2']} card={starts[1]} />
      <Parts x={bx + 395} y={by + 140} size={56} gap={8} parts={[['5', wd(scene, 3, 'five')], [T`{}+3`, wd(scene, 3, 'three')], [T`{}+2`, wd(scene, 3, 'two')], [T`{}=10`, wd(scene, 3, 'ten')]]} />
      <Chip x={bx + 560} y={by + 250} start={wd(scene, 3, 'different')} color={MET} size={48}>no tie</Chip>
      {/* C: 27 */}
      {hdr(2, '27')}
      <MiniRow x={cx + 34} y={cy + 160} color={MR} n={10} start={wd(scene, 4, 'ten')} label={[wd(scene, 4, 'ten') + 10, '10']} card={starts[2]} />
      <MiniRow x={cx + 34} y={cy + 220} color={MB} n={9} start={wd(scene, 4, 'nine')} label={[wd(scene, 4, 'nine') + 10, '9']} card={starts[2]} />
      <MiniRow x={cx + 34} y={cy + 280} color={MG} n={8} start={wd(scene, 4, 'eight')} label={[wd(scene, 4, 'eight') + 10, '8']} card={starts[2]} />
      <Chip x={cx + 380} y={cy + 18} start={wd(scene, 4, 'no')} color={MET} size={48}>no tie</Chip>
      <Marble x={cx + 740} y={cy + 160} r={16} color={MQ} op={ease(f, wd(scene, 4, 'one'), 8)} />
      <Label x={cx + 640} y={cy + 128} center={false} start={wd(scene, 4, 'one')} size={56} color={MET} weight={900}>+1</Label>
      <div style={{ position: 'absolute', left: cx + 640, top: cy + 215, opacity: ease(f, wd(scene, 4, 'forces'), 8) }}>
        <svg width={220} height={40}><path d="M 5 20 H 190 M 165 5 L 190 20 L 165 35" fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <Chip x={cx + 640} y={cy + 255} start={wd(scene, 4, 'forces')} color={OK} size={48}>28 ✓</Chip>
      <Strike x={bx + 24} y={by + 54} w={190} start={wd(scene, 3, 'but')} />
      <Strike x={cx + 24} y={cy + 54} w={190} start={wd(scene, 4, 'one')} />
      <Strike x={ex + 24} y={ey + 54} w={190} start={wd(scene, 5, 'not')} />
      {/* E: 30 */}
      {hdr(3, '30')}
      <Bag x={ex + 20} y={ey + 100} s={0.5} open start={wd(scene, 5, 'emptied')} />
      <Chip x={ex + 270} y={ey + 105} start={wd(scene, 5, 'sure')} color={OK} soft size={48}>sure ✓</Chip>
      <Chip x={ex + 270} y={ey + 175} start={wd(scene, 5, 'not')} color={RED} soft size={48}>fewest ✗</Chip>
      <Parts x={ex + 270} y={ey + 245} size={56} parts={[[gc('28'), wd(scene, 5, 'the', 0, 0)], [T`{}<30`, wd(scene, 5, 'the', 0, 6)]]} />
      {void [L2, L4, L5s]}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const tens = [wd(scene, 0, 'ten', 0), wd(scene, 0, 'ten', 1), wd(scene, 0, 'ten', 2), wd(scene, 0, 'ten', 3)];
  return (
    <>
      <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Bag x={70} y={210} s={0.75} k={4} box start={4} />
      <Tags x={70} y={595} starts={tens} colors={[MR, MB, MG, MY]} />
      <VCard x={560} y={150} w={1310} sz={50} start={10} m1={tens[0]} m2={wd(scene, 1, 'fewest')} m3={wd(scene, 1, 'be')} m4={wd(scene, 1, 'two')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={230} w={1260} sz={48} />
    <Bag x={90} y={520} s={0.5} k={4} box />
    <Tags x={330} y={640} starts={[0, 0, 0, 0]} colors={[MR, MB, MG, MY]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VCOL = [1000, 1180, 1360, 1540];
const VarAnswer: SceneComponent = ({ scene }) => {
  const base = 690;
  const end = lineEnd(scene, 5);
  const cols = [MR, MB, MG, MY];
  const counts = [10, 9, 8, 7];
  const names = ['ten', 'nine', 'eight', 'seven'];
  const nums = ['zero', 'one', 'two', 'three'];
  const plus = wd(scene, 4, 'one');
  const f = useCurrentFrame();
  const drop = ease(f, wd(scene, 4, 'forces'), 16);
  return (
    <>
      {VCOL.map((x, i) => (
        <Stack key={i} x={x} base={base} color={cols[i]} times={fill(wd(scene, 1, names[i]), counts[i], 2)} label={[wd(scene, 1, names[i]), String(counts[i])]}
          hollow={[wd(scene, 3, nums[i]), 10 - counts[i]]} />
      ))}
      {/* L1 */}
      <Parts x={60} y={190} size={64} parts={[['4', wd(scene, 0, 'four')], [W('different counts,'), wd(scene, 0, 'different')]]} />
      <Parts x={60} y={280} size={64} parts={[[T`\text{each} \le`, wd(scene, 0, 'each')], ['10', wd(scene, 0, 'ten')]]} />
      {/* L3 */}
      <Parts x={60} y={400} size={64} parts={[['10', wd(scene, 2, 'ten')], [T`{}+9`, wd(scene, 2, 'nine')], [T`{}+8`, wd(scene, 2, 'eight')], [T`{}+7`, wd(scene, 2, 'seven')], [T`{}=34`, wd(scene, 2, 'thirty-four')]]} />
      {/* L4 */}
      <Label x={640} y={165} center={false} start={wd(scene, 3, 'missing')} size={48} color={MET} weight={800}>left behind:</Label>
      {nums.map((n, i) => (
        <Label key={n} x={VCOL[i]} y={150} start={wd(scene, 3, n)} size={60} weight={900} color={DARK[cols[i]]}>{String(i)}</Label>
      ))}
      <Parts x={60} y={500} size={64} parts={[['0', wd(scene, 3, 'zero')], [T`{}+1`, wd(scene, 3, 'one')], [T`{}+2`, wd(scene, 3, 'two')], [T`{}+3`, wd(scene, 3, 'three')], [T`{}=6`, wd(scene, 3, 'six')]]} />
      <Parts x={60} y={600} size={64} parts={[['40', wd(scene, 3, 'forty')], [T`{}-6`, wd(scene, 3, 'six', 1)], [T`{}=34`, wd(scene, 3, 'thirty-four')]]} />
      {/* L5: a +1 marble */}
      {f >= plus && (
        <>
          <Marble x={1270} y={92 + 24 * drop} r={20} color={MQ} op={ease(f, plus, 8)} />
          <Label x={1270 + 36} y={58} center={false} start={plus} size={56} color={MET} weight={900}>+1</Label>
        </>
      )}
      {/* L6 */}
      <Parts x={60} y={700} size={80} parts={[[T`34 + 1 =`, at(scene, 5)], [gc('35'), wd(scene, 5, 'thirty-five', 0, 6)]]} />
      <Chip x={560} y={712} start={wd(scene, 5, 'thirty-five', 0, 6)} color={OK} size={56}>35 marbles</Chip>
      <Confetti x={1270} y={450} start={end} seed={8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  const bars = [10, 9, 8];
  return (
    <>
      <Panel x={160} y={150} w={1600} h={250} start={0} end={L3} color={GRN}>
        <div style={{ padding: '24px 44px' }}>
          <Rev size={58} parts={[['Find the biggest hand that dodges what you want,', wd(scene, 0, 'find')], ['then add 1', wd(scene, 0, 'then')]]} />
        </div>
      </Panel>
      <Panel x={160} y={450} w={1600} h={340} start={L2} end={L3} color={VIO}>
        <div style={{ padding: '24px 44px', width: 940 }}>
          <Rev size={58} parts={[['Same limit for every color', wd(scene, 1, 'every')], ['→ counts step down by 1 from the top', wd(scene, 1, 'step')]]} />
        </div>
        {bars.map((b, i) => (
          <div key={i} style={{ position: 'absolute', left: 1130 + i * 130, bottom: 40, width: 96, height: b * 20, borderRadius: 16, background: [MR, MB, MG][i], opacity: ease(f, wd(scene, 1, 'step', 0, i * 8), 10), boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }} />
        ))}
      </Panel>
      <SignOff start={at(scene, 2, 0.1)} text="Happy sorting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-dodge': Dodge,
  'sol1-plus1': Plus1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bag, two marbles mid-air, "?" between two equal stacks. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Eyes', 'Closed.', <span key="m" style={{ color: RED }}>Match?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Bag x={0} y={70} s={0.85} open start={-20} />
      <Marble x={330} y={110} r={30} color={MB} />
      <Marble x={400} y={40} r={30} color={MR} />
      {[0, 1, 2, 3].map((k) => <Marble key={`r${k}`} x={450} y={440 - k * 62} r={30} color={MR} />)}
      {[0, 1, 2, 3].map((k) => <Marble key={`b${k}`} x={610} y={440 - k * 62} r={30} color={MB} />)}
      <div style={{ position: 'absolute', left: 530, top: 250, transform: 'translate(-50%, 0)', fontSize: 130, fontWeight: 900, color: VIO, textShadow: '0 4px 0 #fff' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
