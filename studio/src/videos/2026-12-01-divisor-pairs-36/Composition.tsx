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

export const SLUG = '2026-12-01-divisor-pairs-36';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of word `w` in line i (words.json, whisper timing). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, fr] of ws) {
    if (t === w && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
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
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many pairs of {mk(m1, 'different positive divisors of 36')} are there in which {mk(m2, 'the smaller number divides the larger number')}?
    </div>
  );
};
const CHOICES = ['18', '25', '27', '36', '45'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.2, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- little drawing helpers ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>{children}</svg>
);
/** Curved arc below a row: from x1 to x2 at baseline y, dipping `d` px; ends with a head at x2. */
const Arc: React.FC<{ x1: number; x2: number; y: number; d: number; color: string; start: number; end?: number; w?: number }> = ({ x1, x2, y, d, color, start, end = INF, w = 7 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const o = 1 - ease(f, end - 7, 7);
  return (
    <Svg>
      <g opacity={o}>
        <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + 2 * d} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {p > 0.9 && <polygon points={d < 0 ? `${x2 - 13},${y - 26} ${x2 + 13},${y - 26} ${x2},${y - 2}` : `${x2 - 13},${y + 26} ${x2 + 13},${y + 26} ${x2},${y + 2}`} fill={color} />}
      </g>
    </Svg>
  );
};
/** Straight arrow from (x1,y1) to (x2,y2). */
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number; w?: number }> = ({ x1, y1, x2, y2, color, start, end = INF, w = 12 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = x1 + (x2 - x1) * p, hy = y1 + (y2 - y1) * p;
  const hl = 34;
  const bx = hx - Math.cos(ang) * hl * 0.6, by = hy - Math.sin(ang) * hl * 0.6;
  const pt = (a: number, r: number) => `${bx + Math.cos(ang + a) * r},${by + Math.sin(ang + a) * r}`;
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 7, 7)}>
        <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" />
        <polygon points={`${hx},${hy} ${pt(Math.PI / 2, hl * 0.55)} ${pt(-Math.PI / 2, hl * 0.55)}`} fill={color} />
      </g>
    </Svg>
  );
};
/** Small self-loop arrow (a divisor paired with itself). */
const Loop: React.FC<{ cx: number; cy: number; start: number; end?: number; color?: string }> = ({ cx, cy, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <Svg>
      <g opacity={ease(f, start, 6) * (1 - ease(f, end - 7, 7))} transform={`translate(${cx} ${cy}) scale(${Math.min(1.1, p)})`}>
        <circle r={26} fill="none" stroke={color} strokeWidth={8} strokeDasharray="120 44" strokeLinecap="round" transform="rotate(-70)" />
        <polygon points="14,-34 40,-18 10,-8" fill={color} />
      </g>
    </Svg>
  );
};

// ---------- divisor chips in a row ----------
const CHX = (i: number) => 240 + i * 180;
const DIVS = [1, 2, 3, 4, 6, 9, 12, 18, 36];
const DChip: React.FC<{ i: number; y: number; at?: number; lift?: number; bg?: string; bd?: string; col?: string }> = ({ i, y, at: a = 0, lift = 0, bg = '#fff', bd = '#cfd4e2', col = C.ink }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: CHX(i) - 60, top: y - lift, width: 120, height: 90, boxSizing: 'border-box', borderRadius: 22, background: bg, border: `6px solid ${bd}`, color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${Math.min(1, p)})`, opacity: ease(f, a, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {DIVS[i]}
    </div>
  );
};

// ---------- the 3x3 divisor grid ----------
const GVALS = [1, 2, 4, 3, 6, 12, 9, 18, 36];
type CellSty = { bg?: string; bd?: string };
const Grid: React.FC<{ x0: number; y0: number; cw?: number; ch?: number; fs?: number; outlineAt?: number; colAt?: number[]; rowAt?: number[]; cellAt?: number[]; cell?: (i: number, f: number) => CellSty | undefined; end?: number }> = ({
  x0, y0, cw = 170, ch = 150, fs = 64, outlineAt = INF, colAt = [INF, INF, INF], rowAt = [INF, INF, INF], cellAt = Array(9).fill(INF), cell, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const COLS = ['×1', '×2', '×4'], ROWS = ['×1', '×3', '×9'];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {COLS.map((t, c) => (
        <div key={c} style={{ position: 'absolute', left: x0 + c * cw, top: y0 - 74, width: cw, textAlign: 'center', fontSize: 56, fontWeight: 900, color: GRN, opacity: ease(f, colAt[c], 8), transform: `translateY(${(1 - ease(f, colAt[c], 10)) * 12}px)` }}>{t}</div>
      ))}
      {ROWS.map((t, r) => (
        <div key={r} style={{ position: 'absolute', left: x0 - 120, top: y0 + r * ch, width: 104, height: ch, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, rowAt[r], 8) }}>{t}</div>
      ))}
      {GVALS.map((v, i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const a = Math.min(outlineAt, cellAt[i]);
        if (f < a) return null;
        const filled = f >= cellAt[i];
        const st = (filled && cell?.(i, f)) || undefined;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + c * cw + 4, top: y0 + r * ch + 4, width: cw - 8, height: ch - 8, boxSizing: 'border-box', borderRadius: 20, background: st?.bg ?? (filled ? '#fff' : 'rgba(255,255,255,0.4)'), border: `6px ${filled ? 'solid' : 'dashed'} ${st?.bd ?? '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink, opacity: ease(f, a, 8), transform: filled ? `scale(${0.9 + 0.1 * Math.min(1.1, pop(f, cellAt[i]))})` : undefined }}>
            {filled ? v : ''}
          </div>
        );
      })}
    </div>
  );
};
const gcx = (x0: number, c: number, cw = 170) => x0 + c * cw + cw / 2;
const gcy = (y0: number, r: number, ch = 150) => y0 + r * ch + ch / 2;
const GREEN_SOFT = 'rgba(33,196,93,0.18)';
const AMB_SOFT = 'rgba(245,159,10,0.2)';

// ---------- pair card (4 -> 12 with a tick or cross) ----------
const PairCard: React.FC<{ x: number; y: number; w: number; h: number; color: string; a: string; b: string; aAt: number; bAt: number; mark: string; markAt: number }> = ({ x, y, w, h, color, a, b, aAt, bAt, mark, markAt }) => {
  const f = useCurrentFrame();
  if (f < aAt) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, aAt, 8) }}>
      <div style={{ position: 'absolute', left: 40, top: 20, display: 'flex', gap: 24, alignItems: 'center', fontSize: 100, fontWeight: 900 }}>
        <span style={{ transform: `scale(${Math.min(1, pop(f, aAt))})` }}>{a}</span>
        <span style={{ color: MET, opacity: ease(f, aAt + 4, 8) }}>→</span>
        <span style={{ opacity: ease(f, bAt, 8), transform: `scale(${Math.min(1, pop(f, bAt))})` }}>{b}</span>
      </div>
      <div style={{ position: 'absolute', right: 28, top: 28, width: 90, height: 90, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, transform: `scale(${Math.min(1.15, pop(f, markAt))})`, opacity: f < markAt ? 0 : 1 }}>{mark}</div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardsAt = wd(scene, 0, 'pairs');
  const smallAt = wd(scene, 0, 'smaller');
  const bigAt = wd(scene, 0, 'bigger');
  const arcAt = wd(scene, 0, 'divides');
  const card = (x: number, label: string, at0: number) => (
    <div style={{ position: 'absolute', left: x, top: 340, width: 400, height: 290, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', textAlign: 'center', opacity: ease(f, cardsAt, 10), transform: `scale(${0.92 + 0.08 * ease(f, cardsAt, 12)})` }}>
      <div style={{ marginTop: 22, fontSize: 64, fontWeight: 900, color: GRN, opacity: ease(f, at0, 8) }}>{label}</div>
      <div style={{ fontSize: 150, fontWeight: 900, color: MET, lineHeight: 1.1 }}>?</div>
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 320, width: 330, height: 330, boxSizing: 'border-box', background: '#fff', border: `8px solid ${GRN}`, borderRadius: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>36</div>
      {card(720, 'small', smallAt)}
      {card(1330, 'big', bigAt)}
      <Arc x1={920} x2={1530} y={335} d={-95} color={VIO} start={arcAt} w={9} />
      <Label x={1225} y={150} start={arcAt} size={64} color={VIO} weight={900}>divides?</Label>
      <Chip x={1225} y={690} center start={wd(scene, 0, 'theo')} color={VIO} size={60}>Theo</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 3, 'eighteen'), wd(scene, 3, 'twenty-five'), wd(scene, 3, 'twenty-seven'), wd(scene, 3, 'thirty-six'), wd(scene, 3, 'forty-five')];
  return (
    <>
      <QCard y={170} w={1800} sz={56} m1={wd(scene, 1, 'different')} m2={wd(scene, 2, 'smaller')} />
      <ChoiceRow x={140} y={520} size={80} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <Label x={100} y={160} center={false} size={64} weight={900} color={GRN} start={0}>What we know</Label>
      <Chip x={100} y={250} start={wd(scene, 0, 'two')} color={GRN} soft size={52}>2 different divisors (no repeats)</Chip>
      <Chip x={100} y={350} start={wd(scene, 0, 'small')} color={VIO} soft size={52}>small goes into big evenly</Chip>
      <PairCard x={100} y={500} w={800} h={290} color={OK} a="4" b="12" aAt={wd(scene, 1, 'four')} bAt={wd(scene, 1, 'twelve')} mark="✓" markAt={wd(scene, 1, 'work')} />
      <EqSplit x={160} y={650} size={72} parts={[[T`12 =`, wd(scene, 1, 'because')], [T`3 \times 4`, wd(scene, 1, 'three')]]} />
      <PairCard x={1000} y={500} w={800} h={290} color={RED} a="4" b="6" aAt={wd(scene, 1, 'four', 1)} bAt={wd(scene, 1, 'six')} mark="✗" markAt={wd(scene, 1, "don't")} />
      <Label x={1400} y={680} size={56} color={RED} start={wd(scene, 1, "don't")}>6 is not a multiple of 4</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={560} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Divisors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const Y = 300;
  const pairs: [number, number, number, number][] = [
    [0, 8, wd(scene, 1, 'one'), wd(scene, 1, 'thirty-six')],
    [1, 7, wd(scene, 1, 'two'), wd(scene, 1, 'eighteen')],
    [2, 6, wd(scene, 1, 'three'), wd(scene, 1, 'twelve')],
    [3, 5, wd(scene, 1, 'four'), wd(scene, 1, 'nine')],
  ];
  const sixAt = wd(scene, 1, 'six');
  return (
    <>
      <div style={{ position: 'absolute', left: 860, top: 130, width: 200, height: 100, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, wd(scene, 0, 'thirty-six'), 8), transform: `scale(${Math.min(1, pop(f, wd(scene, 0, 'thirty-six')))})` }}>36</div>
      <EqSplit x={960} y={300} center size={76} end={L1} parts={[[W('pairs that multiply to'), wd(scene, 0, 'pairs')], [T`36`, wd(scene, 0, 'thirty-six', 1)]]} />
      {pairs.map(([a, b, ta, tb], k) => (
        <div key={k}>
          <DChip i={a} y={Y} at={ta} bd={GRN} />
          <DChip i={b} y={Y} at={tb} bd={GRN} />
          <Arc x1={CHX(a)} x2={CHX(b)} y={Y + 98} d={(b - a) * 30} color={GRN} start={tb + 2} />
        </div>
      ))}
      <DChip i={4} y={Y} at={sixAt} bd={VIO} />
      <EqSplit x={960} y={690} center size={76} end={at(scene, 2)} parts={[[T`6`, wd(scene, 1, 'six')], [T`\times 6`, wd(scene, 1, 'times')]]} color={VIO} />
      <Chip x={1500} y={150} start={wd(scene, 2, 'nine')} color={GRN} size={64}>9 divisors</Chip>
      <Label x={960} y={740} start={wd(scene, 2, 'count')} size={52} color={C.ink}>for each divisor, count the bigger ones it divides</Label>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const Y = 170;
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  // [source index, from, to]
  const acts: [number, number, number][] = [
    [0, w(0, 'one'), L(1)],
    [1, w(1, 'two'), L(2)],
    [2, w(2, 'three'), L(3)],
    [3, w(3, 'four'), w(3, 'six')],
    [4, w(3, 'six'), L(4)],
    [5, w(4, 'nine'), w(4, 'twelve')],
    [6, w(4, 'twelve'), L(5)],
    [7, w(4, 'eighteen', 1), L(5)],
    [8, w(5, 'thirty-six'), L(6)],
  ];
  // [source, target, from, to]
  const arcs: [number, number, number, number][] = [
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((d, k): [number, number, number, number] => [0, d, w(0, 'all') + k * 3, L(1)]),
    [1, 3, w(1, 'four'), L(2)], [1, 4, w(1, 'six'), L(2)], [1, 6, w(1, 'twelve'), L(2)], [1, 7, w(1, 'eighteen'), L(2)], [1, 8, w(1, 'thirty-six'), L(2)],
    [2, 4, w(2, 'six'), L(3)], [2, 5, w(2, 'nine'), L(3)], [2, 6, w(2, 'twelve'), L(3)], [2, 7, w(2, 'eighteen'), L(3)], [2, 8, w(2, 'thirty-six'), L(3)],
    [3, 6, w(3, 'twelve'), w(3, 'six')], [3, 8, w(3, 'thirty-six'), w(3, 'six')],
    [4, 6, w(3, 'twelve', 1), L(4)], [4, 7, w(3, 'eighteen'), L(4)], [4, 8, w(3, 'thirty-six', 1), L(4)],
    [5, 7, w(4, 'eighteen'), w(4, 'twelve')], [5, 8, w(4, 'thirty-six'), w(4, 'twelve')],
    [6, 8, w(4, 'thirty-six', 1), L(5)], [7, 8, w(4, 'thirty-six', 1, 6), L(5)],
  ];
  const badges: [number, string, number][] = [
    [0, '8', w(0, 'eight')], [1, '5', w(1, 'five')], [2, '5', w(2, 'five')], [3, '2', w(3, 'two')], [4, '3', w(3, 'three')],
    [5, '2', w(4, 'two')], [6, '1', w(4, 'thirty-six', 1, 12)], [7, '1', w(4, 'thirty-six', 1, 18)], [8, '0', w(5, 'no')],
  ];
  const endL7 = lineEnd(scene, 7);
  return (
    <>
      {DIVS.map((_, i) => {
        const act = acts.find(([s, a, b]) => s === i && f >= a && f < b);
        const tg = arcs.some(([, d, a, b]) => d === i && f >= a && f < b);
        const lift = act ? 16 * ease(f, act[1], 8) : 0;
        return <DChip key={i} i={i} y={Y} lift={lift} bg={act ? GRN : tg ? 'rgba(123,97,255,0.16)' : '#fff'} bd={act ? GRN : tg ? VIO : '#cfd4e2'} col={act ? '#fff' : C.ink} />;
      })}
      {arcs.map(([s, d, a, b], k) => (
        <Arc key={k} x1={CHX(s)} x2={CHX(d)} y={Y + 100} d={(d - s) * 26} color={s === 0 ? GRN : VIO} start={a} end={b} w={6} />
      ))}
      {badges.map(([i, v, a]) => (
        <div key={i} style={{ position: 'absolute', left: CHX(i) - 48, top: 500, width: 96, height: 96, borderRadius: '50%', background: v === '0' ? MET : GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: f < a ? 0 : 1, transform: `scale(${f < a ? 0 : Math.min(1.1, pop(f, a))})` }}>{v}</div>
      ))}
      <EqSplit x={960} y={605} center size={80} lastColor={OK} parts={[
        [T`8`, w(6, 'eight')], [T`+ 5`, w(6, 'five')], [T`+ 5`, w(6, 'five', 1)], [T`+ 2`, w(6, 'two')], [T`+ 3`, w(6, 'three')],
        [T`+ 2`, w(6, 'two', 1)], [T`+ 1`, w(6, 'one')], [T`+ 1`, w(6, 'one', 1)], [T`= 27`, w(7, 'twenty-seven')],
      ]} />
      <ChoiceRow x={640} y={770} size={56} greenAt={w(7, 'twenty-seven')} />
      <Confetti x={1400} y={650} start={endL7} seed={27} />
      <Chime start={endL7} />
    </>
  );
};

// ---------- solution 2 ----------
const GX = 560, GY = 260;
const Sol2Grid: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const cellBase = wd(scene, 3, 'holds');
  const cellAt = GVALS.map((_, i) => cellBase + i * 4);
  const pulse = wd(scene, 3, 'eighteen');
  const blockAt = wd(scene, 5, 'big');
  const BLOCK = [1, 2, 4, 5, 7, 8];
  const two = wd(scene, 5, 'grid');
  return (
    <>
      <Grid x0={GX} y0={GY} outlineAt={wd(scene, 1, 'put')} colAt={[wd(scene, 2, 'one'), wd(scene, 2, 'two', 1), wd(scene, 2, 'four')]} rowAt={[wd(scene, 2, 'one', 1), wd(scene, 2, 'three', 1), wd(scene, 2, 'nine')]} cellAt={cellAt}
        cell={(i, f) => {
          if (i === 7 && f >= pulse) return { bg: AMB_SOFT, bd: AMB };
          if (f >= two && i === 1) return { bg: GREEN_SOFT, bd: AMB };
          if (f >= blockAt && BLOCK.includes(i)) return { bg: GREEN_SOFT, bd: OK };
          return undefined;
        }} />
      <Label x={GX + 255} y={GY - 140} start={wd(scene, 2, 'across')} size={52} color={GRN} weight={900}>across: powers of 2</Label>
      <Label x={50} y={GY + 140} center={false} start={wd(scene, 2, 'down')} size={52} color={VIO} weight={900} w={330}>down: powers of 3</Label>
      <EqSplit x={1150} y={270} end={L4} size={68} parts={[[T`36 =`, wd(scene, 0, 'thirty-six')], [T`2^2`, wd(scene, 0, 'two')], [T`\times`, wd(scene, 0, 'times')], [T`3^2`, wd(scene, 0, 'three')]]} />
      <Label x={1150} y={380} center={false} w={730} size={52} start={wd(scene, 1, 'divisor')} end={L4}>divisor = power of 2<br />× power of 3</Label>
      <EqSplit x={1150} y={545} end={L4} size={68} parts={[[T`2`, wd(scene, 3, 'two')], [T`\times`, wd(scene, 3, 'times')], [T`9`, wd(scene, 3, 'nine')], [T`= 18`, wd(scene, 3, 'eighteen')]]} />
      <Card x={1110} y={270} w={770} h={330} color={VIO} start={L4} />
      <Label x={1150} y={300} center={false} size={56} weight={900} start={wd(scene, 4, 'small')}>small divides big</Label>
      <Label x={1150} y={390} center={false} size={52} color={VIO} start={wd(scene, 4, 'when')}>when big has at least</Label>
      <Label x={1150} y={470} center={false} size={52} color={VIO} start={wd(scene, 4, 'many')}>as many <span style={{ color: GRN }}>twos</span> AND <span style={{ color: VIO }}>threes</span></Label>
      <Arrow x1={GX + 255 + 50} y1={GY + 75} x2={GX + 425 - 50} y2={GY + 75} color={OK} start={wd(scene, 5, 'left')} />
      <Arrow x1={GX + 255} y1={GY + 75 + 38} x2={GX + 255} y2={GY + 225 - 40} color={OK} start={wd(scene, 5, 'up')} />
      <Label x={1150} y={650} center={false} size={56} weight={900} color={OK} start={wd(scene, 5, 'never')}>never left, never up</Label>
    </>
  );
};

type Pr = [number, number];
const EQ_PAIRS: Pr[] = [[0, 0], [1, 1], [2, 2]];
const UP_PAIRS: Pr[] = [[0, 1], [0, 2], [1, 2]];
const PChip: React.FC<{ x: number; y: number; p: Pr; start: number; end?: number; color: string }> = ({ x, y, p, start, end = INF, color }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} soft size={52}>({p[0]}, {p[1]})</Chip>
);
const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const GX2 = 1150;
  // pair timings (line 1)
  const eqAt = [w(1, 'zero', 1), w(1, 'one', 1), w(1, 'two', 1)];
  const upAt2 = [w(1, 'one', 2), w(1, 'two', 2), w(1, 'two', 3)];
  const timed: { p: Pr; at: number }[] = [...EQ_PAIRS.map((p, i) => ({ p, at: eqAt[i] })), ...UP_PAIRS.map((p, i) => ({ p, at: upAt2[i] }))];
  const cur = [...timed].filter((t) => f >= t.at).pop();
  const slot = (x: number, label: string, at0: number, val: string) => (
    <div style={{ position: 'absolute', left: x, top: 310, width: 380, height: 220, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 28, textAlign: 'center', opacity: ease(f, at0, 8) }}>
      <div style={{ fontSize: 52, fontWeight: 800, color: GRN, marginTop: 10 }}>{label}</div>
      <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 1.1 }}>{val}</div>
    </div>
  );
  const cell = (i: number, ff: number): CellSty | undefined => (i === 5 && ff >= w(3, 'same') ? { bg: AMB_SOFT, bd: AMB } : undefined);
  const loopAt = w(4, 'three') + 0;
  return (
    <>
      <Win from={0} to={L3}>
        <Chip x={100} y={200} start={w(0, 'twos')} color={GRN} soft size={56}>the twos</Chip>
        {slot(100, 'small', w(0, 'small'), cur ? String(cur.p[0]) : '?')}
        {slot(540, 'big', w(0, 'big'), cur ? String(cur.p[1]) : '?')}
        {EQ_PAIRS.map((p, i) => <PChip key={i} x={100 + i * 215} y={560} p={p} start={eqAt[i]} color={GRN} />)}
        {UP_PAIRS.map((p, i) => <PChip key={i} x={100 + i * 215} y={650} p={p} start={upAt2[i]} color={GRN} />)}
        <Label x={790} y={568} center={false} size={50} color={MET} start={eqAt[0]}>equal</Label>
        <Label x={790} y={658} center={false} size={50} color={MET} start={w(1, 'going')}>going up</Label>
        <Chip x={450} y={200} start={w(2, 'six')} color={GRN} size={56}>6 ways</Chip>
        <Chip x={1000} y={200} start={w(2, 'threes')} color={VIO} soft size={56}>the threes</Chip>
        {EQ_PAIRS.map((p, i) => <PChip key={i} x={1000 + i * 215} y={310} p={p} start={w(2, 'work') + i * 5} color={VIO} />)}
        {UP_PAIRS.map((p, i) => <PChip key={i} x={1000 + i * 215} y={400} p={p} start={w(2, 'work') + 16 + i * 5} color={VIO} />)}
        <Chip x={1450} y={200} start={w(2, 'six', 1)} color={VIO} size={56}>6 ways</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={100} y={290} size={92} parts={[[T`6`, w(3, 'six')], [T`\times`, w(3, 'times')], [T`6`, w(3, 'six', 1)], [T`= 36`, w(3, 'thirty-six')]]} />
        <Chip x={100} y={560} start={w(3, 'wait')} color={AMB} size={64}>wait!</Chip>
        <Label x={100} y={680} center={false} size={52} color={RED} start={w(3, 'same')} w={800}>some pairs use the same number twice</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Label x={100} y={240} center={false} size={60} weight={900} color={GRN} start={w(4, 'same')}>same twos</Label>
        <Label x={100} y={320} center={false} size={60} weight={900} color={VIO} start={w(4, 'same', 1)}>same threes</Label>
        <Label x={100} y={400} center={false} size={60} weight={900} start={w(4, 'divisor')}>= the same divisor</Label>
        <Chip x={100} y={490} start={w(4, 'twelve')} color={AMB} soft size={56}>12 with 12</Chip>
        <EqSplit x={100} y={620} size={88} parts={[[T`3`, w(4, 'three')], [T`\times`, w(4, 'times')], [T`3`, w(4, 'three', 1)], [T`= 9`, w(4, 'nine')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={100} y={290} size={92} lastColor={OK} parts={[[T`36`, w(5, 'thirty-six')], [T`-`, w(5, 'minus')], [T`9`, w(5, 'nine')], [T`= 27`, w(5, 'twenty-seven')]]} />
        <Label x={100} y={400} center={false} size={60} weight={900} color={OK} start={w(5, 'same')} end={L6}>the same answer!</Label>
        <Label x={100} y={450} center={false} size={56} weight={900} color={MET} start={w(6, 'when')}>When to use it</Label>
        <Chip x={100} y={540} start={w(6, 'too')} color={VIO} soft size={56}>too many divisors to list</Chip>
      </Win>
      <ChoiceRow x={100} y={765} size={56} start={L5} greenAt={L5 + 2} />
      <Grid x0={GX2} y0={260} colAt={Array(3).fill(w(3, 'wait'))} rowAt={Array(3).fill(w(3, 'wait'))} cellAt={GVALS.map((_, i) => w(3, 'wait') + i * 3)} cell={cell} />
      <Loop cx={gcx(GX2, 2) + 48} cy={gcy(260, 1) - 38} start={w(3, 'same')} end={w(5, 'away', 0, 24)} color={AMB} />
      {GVALS.map((_, i) => (i === 5 ? null : <Loop key={i} cx={gcx(GX2, i % 3) + 48} cy={gcy(260, Math.floor(i / 3)) - 38} start={loopAt + i * 3} end={w(5, 'away', 0, 24)} />))}
    </>
  );
};

// ---------- traps ----------
const RAIL_Y = [190, 330, 470, 610];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const GX3 = 1140, GY3 = 260;
  const X0 = 330;
  const wins: [string, number, number][] = [['36', 0, L(2)], ['45', L(2), L(3)], ['25', L(3), L(5)], ['18', L(5), INF]];
  const strikeAt = [w(1, 'must'), w(2, 'nine', 1, 24), w(4, 'good'), w(6, 'once')];
  return (
    <>
      {wins.map(([v, a, b], k) => f >= a - 6 || k === 0 ? (
        <div key={v} style={{ position: 'absolute', left: 60, top: RAIL_Y[k], width: 190, height: 110, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${RED}`, color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, a, 8) * (f >= a && f < b ? 1 : 0.35), transform: `scale(${Math.min(1, pop(f, a))})` }}>{v}</div>
      ) : null)}
      {strikeAt.map((s, k) => <Strike key={k} x={52} y={RAIL_Y[k] + 50} w={206} start={s} />)}
      {/* 36 */}
      <Chip x={X0} y={250} start={w(0, 'twelve')} end={L(2)} color={RED} soft size={52}>includes 12 → 12</Chip>
      <Label x={X0} y={380} center={false} size={56} color={RED} weight={900} start={w(1, 'nine')} end={L(2)}>9 self-pairs must go</Label>
      <Grid x0={GX3} y0={GY3} end={L(2)} colAt={Array(3).fill(w(0, 'itself'))} rowAt={Array(3).fill(w(0, 'itself'))} cellAt={GVALS.map((_, i) => w(0, 'itself') + i * 2)} cell={(i) => (i === 5 ? { bg: AMB_SOFT, bd: AMB } : undefined)} />
      {GVALS.map((_, i) => <Loop key={i} cx={gcx(GX3, i % 3) + 48} cy={gcy(GY3, Math.floor(i / 3)) - 38} start={w(0, 'itself') + 10 + i * 3} end={w(1, 'self-pairs')} />)}
      {/* 45 */}
      <Chip x={X0} y={250} start={w(2, 'instead')} end={L(3)} color={RED} soft size={52}>added instead of removed</Chip>
      <EqSplit x={X0} y={460} size={76} end={L(3)} parts={[[T`36`, w(2, 'thirty-six')], [T`+`, w(2, 'plus')], [T`9`, w(2, 'nine', 1)], [T`= 45`, w(2, 'nine', 1, 10)]]} />
      <Strike x={X0 - 10} y={510} w={560} start={strikeAt[1]} end={L(3)} />
      {/* 25 */}
      <Label x={X0} y={250} center={false} size={50} color={MET} start={w(3, 'each')} end={L(5)}>for each prime</Label>
      <EqSplit x={X0} y={320} size={72} end={L(5)} parts={[[T`6`, w(3, 'threw')], [T`-`, w(3, 'out')], [T`1`, w(3, 'one')], [T`= 5`, w(3, 'five')]]} />
      <EqSplit x={X0} y={430} size={72} end={L(5)} parts={[[T`5`, w(3, 'five')], [T`\times`, w(3, 'times')], [T`5`, w(3, 'five', 1)], [T`= 25`, w(3, 'five', 1, 8)]]} />
      <Strike x={X0 - 10} y={480} w={400} start={w(4, 'out')} end={L(5)} />
      <Grid x0={GX3} y0={GY3} end={L(5)} outlineAt={INF} colAt={Array(3).fill(w(4, 'good'))} rowAt={Array(3).fill(w(4, 'good'))} cellAt={GVALS.map((_, i) => w(4, 'good') + i * 2)} cell={(i, ff) => (ff >= w(4, 'six') && (i === 1 || i === 4) ? { bg: GREEN_SOFT, bd: OK } : undefined)} />
      <Arrow x1={gcx(GX3, 1)} y1={gcy(GY3, 0) + 42} x2={gcx(GX3, 1)} y2={gcy(GY3, 1) - 42} color={OK} start={w(4, 'six')} end={L(5)} />
      <Label x={X0} y={590} center={false} w={640} size={52} color={OK} weight={900} start={w(4, 'twos')} end={L(5)}>twos match, threes don't: still good!</Label>
      {/* 18 */}
      <EqSplit x={X0} y={340} size={76} parts={[[T`36`, w(5, 'thirty-six')], [T`\div 2`, w(5, 'thirty-six', 0, 8)], [T`= 18`, w(5, 'thinking')]]} />
      <Strike x={X0 - 10} y={392} w={470} start={strikeAt[3]} />
      <Chip x={X0} y={460} start={w(5, 'counted')} color={RED} soft size={52}>counted twice?</Chip>
      <Label x={X0} y={570} center={false} size={56} color={OK} weight={900} start={w(6, 'smaller')}>small first</Label>
      <Chip x={X0} y={650} start={w(6, 'first')} color={OK} soft size={64}>(4, 12)</Chip>
      <Chip x={X0 + 330} y={650} start={w(6, 'so')} color={RED} soft size={64}>(12, 4)</Chip>
      <Strike x={X0 + 320} y={688} w={230} start={w(6, 'every')} />
      <Label x={X0 + 650} y={665} center={false} size={50} color={RED} weight={800} start={w(6, 'counted')}>never drawn</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 100, top: 330, width: 300, height: 300, boxSizing: 'border-box', background: '#fff', border: `8px solid ${GRN}`, borderRadius: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 160, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, wd(scene, 0, 'twenty-four'), 8), transform: `scale(${Math.min(1, pop(f, wd(scene, 0, 'twenty-four')))})` }}>24</div>
      <div style={{ position: 'absolute', left: 470, top: 330, width: 1390, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 60, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, wd(scene, 0, 'two'), 8) }}>
        Two different divisors of 24. {mk(wd(scene, 0, 'how'), 'How many pairs have the smaller dividing the larger?')}
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 300, width: 240, height: 240, boxSizing: 'border-box', background: '#fff', border: `8px solid ${GRN}`, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900 }}>24</div>
    <div style={{ position: 'absolute', left: 340, top: 300, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      Two different divisors of 24. How many pairs have the smaller dividing the larger?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const end = lineEnd(scene, 3);
  const TX = 1050;
  return (
    <>
      <EqSplit x={100} y={200} size={72} parts={[[T`24 =`, w(0, 'twenty-four')], [T`2^3`, w(0, 'two')], [T`\times 3`, w(0, 'times')]]} />
      <EqSplit x={100} y={310} size={64} parts={[[W('small gets'), w(0, 'small')], [T`0`, w(0, 'zero')], [W('to'), w(0, 'to')], [T`3`, w(0, 'three', 1)], [W('twos'), w(0, 'twos')]]} />
      <EqSplit x={100} y={400} size={64} parts={[[W('big gets at least as many'), w(0, 'big')]]} />
      <EqSplit x={100} y={500} size={72} parts={[[T`4`, w(1, 'four')], [T`+ 3`, w(1, 'three')], [T`+ 2`, w(1, 'two')], [T`+ 1`, w(1, 'one')], [T`= 10`, w(1, 'ten')]]} />
      <Label x={100} y={625} center={false} size={56} color={VIO} weight={900} start={w(1, 'threes')}>threes</Label>
      <PChip x={310} y={610} p={[0, 0]} start={w(1, 'zero', 1)} color={VIO} />
      <PChip x={525} y={610} p={[0, 1]} start={w(1, 'one', 1)} color={VIO} />
      <PChip x={740} y={610} p={[1, 1]} start={w(1, 'one', 3)} color={VIO} />
      <Chip x={980} y={610} start={w(2, 'three')} color={VIO} size={56}>3 ways</Chip>
      <EqSplit x={TX + 100} y={200} size={72} parts={[[T`10`, w(2, 'ten')], [T`\times`, w(2, 'times')], [T`3`, w(2, 'three', 1)], [T`= 30`, w(2, 'thirty')]]} />
      <EqSplit x={TX + 100} y={310} size={72} lastColor={OK} parts={[[T`30`, w(2, 'thirty')], [T`- 8`, w(2, 'leaves')], [T`= 22`, w(3, 'twenty-two')]]} />
      <EqSplit x={TX + 100} y={430} size={64} color={AMB} parts={[[T`4`, w(2, 'four')], [T`\times 2`, w(2, 'times', 1)], [T`= 8`, w(2, 'eight')]]} />
      <Label x={TX + 100} y={510} center={false} w={700} size={50} start={w(2, 'self-pairs')}>self-pairs</Label>
      <Chip x={1500} y={600} center start={w(3, 'twenty-two')} color={OK} size={88}>22 pairs</Chip>
      <Confetti x={1500} y={640} start={end} seed={22} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const RX = 1300, RY0 = 260;
  const base = w(0, 'write');
  return (
    <>
      <Chip x={100} y={220} start={w(0, 'divisor')} color={GRN} soft size={56}>divisor = prime powers</Chip>
      <Chip x={100} y={330} start={w(0, 'count')} color={VIO} soft size={56}>count each prime's choices</Chip>
      <Chip x={100} y={440} start={w(0, 'multiply')} color={OK} size={56}>multiply</Chip>
      <Chip x={100} y={580} start={w(1, 'take')} color={RED} soft size={56}>remove what is not allowed</Chip>
      <Grid x0={RX} y0={RY0} cw={170} ch={150} fs={56} colAt={Array(3).fill(base)} rowAt={Array(3).fill(base)} cellAt={GVALS.map((_, i) => base + i * 3)} />
      {GVALS.map((_, i) => <Loop key={i} cx={gcx(RX, i % 3) + 48} cy={gcy(RY0, Math.floor(i / 3)) - 38} start={w(1, 'take') + i * 3} />)}
      <SignOff start={at(scene, 2, 0.1)} text="Try a grid for your favorite number. Have a great day!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-divisors': Divisors,
  'sol1-count': Count,
  'sol2-grid': Sol2Grid,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the divisor grid with two "goes into" arrows. No answer, no choices.
export const Thumb: React.FC = () => {
  const CW = 200, CH = 150;
  const cx = (c: number) => c * CW + CW / 2;
  const ar = (c: number) => (
    <line key={c} x1={cx(c)} y1={CH * 0.78} x2={cx(c)} y2={CH + 4} stroke={OK} strokeWidth={12} strokeLinecap="round" markerEnd="url(#h)" />
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Who Goes', 'Into', <span key="u" style={{ color: RED }}>Whom?</span>]}>
      <div style={{ position: 'relative', width: 3 * CW, height: 3 * CH }}>
        {GVALS.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: (i % 3) * CW + 5, top: Math.floor(i / 3) * CH + 5, width: CW - 10, height: CH - 10, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `7px solid ${i === 1 || i === 4 || i === 2 || i === 5 ? OK : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{v}</div>
        ))}
        <svg width={3 * CW} height={3 * CH} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs><marker id="h" markerWidth="3" markerHeight="3" refX="1.6" refY="1.5" orient="auto"><path d="M0,0 L3,1.5 L0,3 z" fill={OK} /></marker></defs>
          {ar(1)}{ar(2)}
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
