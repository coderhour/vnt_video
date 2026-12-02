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

export const SLUG = '2026-12-01-two-corner-pieces';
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
const NEU = '#eceef4';
const GT = 'rgba(12, 194, 129, 0.16)';
const VT = 'rgba(123, 97, 255, 0.16)';
const RT = 'rgba(239, 67, 67, 0.10)';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth occurrence of a spoken word (exact token, e.g. 'thirty-six') in line i. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let n = 0;
  for (const [w, fr] of WS(s, i)) {
    if (w === word && n++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (others skipped); `after` = one token to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const k = ws.findIndex(([w]) => w === after);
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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
  x, y, parts, size = 62, center = false, color = C.ink, lastColor, end = INF,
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p}) rotate(${rot}deg)`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number }> = ({ x1, y1, x2, y2, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (r: number) => ex + Math.cos(a + r) * 24;
  const hy = (r: number) => ey + Math.sin(a + r) * 24;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${hx(Math.PI - 0.5)},${hy(Math.PI - 0.5)} ${hx(Math.PI + 0.5)},${hy(Math.PI + 0.5)}`} fill={color} />
    </svg>
  );
};

// ---------- the off-scale question figure (proportions from brief.md A / D) ----------
type Ln = [string, number];
const FigOff: React.FC<{
  x: number; y: number; W: number; H: number; vx?: number; hy?: number; tl?: Ln[]; br?: Ln[]; fs?: number; q?: number;
  hiTL?: number; hiBR?: number; cutV?: number; cutH?: number;
}> = ({ x, y, W: Wd, H, vx = 0.55, hy = 0.35, tl = [], br = [], fs = 48, q = INF, hiTL = INF, hiBR = INF, cutV = INF, cutH = INF }) => {
  const f = useCurrentFrame();
  const w1 = Wd * vx, h1 = H * hy;
  const glow = (h: number) => (f >= h && f < h + 50 ? Math.sin((Math.PI * (f - h)) / 50) : 0);
  const flash = (h: number) => (f >= h && f < h + 34 ? Math.sin((Math.PI * (f - h)) / 34) : 0);
  const qo = f >= q ? 0.5 + 0.4 * Math.abs(Math.sin((f - q) / 9)) : 0.5;
  const box = (px: number, py: number, pw: number, ph: number, bg: string, bd: string, g: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: px, top: py, width: pw, height: ph, boxSizing: 'border-box', background: bg, border: `5px solid ${bd}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', lineHeight: 1.15, fontWeight: 800, fontSize: fs, color: C.ink, boxShadow: g > 0 ? `0 0 ${12 + 36 * g}px ${bd}` : 'none' }}>{children}</div>
  );
  const qm = <span style={{ fontSize: 72, fontWeight: 900, color: MET, opacity: qo }}>?</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: Wd, height: H }}>
      {box(0, 0, w1, h1, GT, GRN, glow(hiTL), tl.map(([t, s], i) => <div key={i} style={{ opacity: s <= 0 ? 1 : ease(f, s, 8) }}>{t}</div>))}
      {box(w1, 0, Wd - w1, h1, NEU, '#cfd4e2', 0, qm)}
      {box(0, h1, w1, H - h1, NEU, '#cfd4e2', 0, qm)}
      {box(w1, h1, Wd - w1, H - h1, VT, VIO, glow(hiBR), br.map(([t, s], i) => <div key={i} style={{ opacity: s <= 0 ? 1 : ease(f, s, 8) }}>{t}</div>))}
      <div style={{ position: 'absolute', left: w1 - 7, top: -6, width: 14, height: H + 12, borderRadius: 7, background: AMB, opacity: flash(cutV) }} />
      <div style={{ position: 'absolute', left: -6, top: h1 - 7, width: Wd + 12, height: 14, borderRadius: 7, background: AMB, opacity: flash(cutH) }} />
    </div>
  );
};

// ---------- to-scale layouts (brief.md B), unit u px ----------
type K = 'tl' | 'tr' | 'bl' | 'br';
type G = { x: number; y: number; u: number; a: number; b: number; c: number; d: number };
const gw = (g: G) => (g.a + g.c) * g.u;
const gh = (g: G) => (g.b + g.d) * g.u;
const rects = (g: G): Record<K, { x: number; y: number; w: number; h: number }> => ({
  tl: { x: g.x, y: g.y, w: g.a * g.u, h: g.b * g.u },
  tr: { x: g.x + g.a * g.u, y: g.y, w: g.c * g.u, h: g.b * g.u },
  bl: { x: g.x, y: g.y + g.b * g.u, w: g.a * g.u, h: g.d * g.u },
  br: { x: g.x + g.a * g.u, y: g.y + g.b * g.u, w: g.c * g.u, h: g.d * g.u },
});
type PS = { at: number; fill?: string; bd?: string; dash?: boolean; labs?: [React.ReactNode, number][]; rot?: number; fs?: number; lc?: string };
const Lay: React.FC<{ g: G; ps: Partial<Record<K, PS>>; end?: number; outline?: number; outlineColor?: string }> = ({ g, ps, end = INF, outline = INF, outlineColor = OK }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const r = rects(g);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {(['tl', 'tr', 'bl', 'br'] as K[]).map((k) => {
        const p = ps[k];
        if (!p || f < p.at) return null;
        const lab = [...(p.labs ?? [])].reverse().find(([, s]) => f >= s);
        return (
          <div key={k} style={{ position: 'absolute', left: r[k].x, top: r[k].y, width: r[k].w, height: r[k].h, boxSizing: 'border-box', opacity: ease(f, p.at, 8), background: p.fill ?? NEU, border: `${p.dash ? 5 : 5}px ${p.dash ? 'dashed' : 'solid'} ${p.bd ?? '#cfd4e2'}`, borderRadius: 6,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: p.fs ?? 48, fontWeight: 900, color: p.lc ?? C.ink, transform: `rotate(${p.rot ?? 0}deg)`, zIndex: p.rot ? 2 : 0 }}>
            {lab && <span style={{ opacity: ease(f, lab[1], 6) }}>{lab[0]}</span>}
          </div>
        );
      })}
      {f >= outline && <div style={{ position: 'absolute', left: g.x - 8, top: g.y - 8, width: gw(g) + 16, height: gh(g) + 16, boxSizing: 'border-box', border: `10px solid ${outlineColor}`, borderRadius: 10, opacity: ease(f, outline, 8) }} />}
    </div>
  );
};
/** Side label outside a layout: top over the left (l) / right (r) column, left beside the top row, right beside the bottom row. */
const Side: React.FC<{ g: G; where: 'tl' | 'tr' | 'rl' | 'rr'; text: string; at: number; end?: number; color?: string }> = ({ g, where, text, at: s, end, color = C.ink }) => {
  const r = rects(g);
  const x = where === 'tl' ? r.tl.x + r.tl.w / 2 : where === 'tr' ? r.br.x + r.br.w / 2 : where === 'rl' ? g.x - 36 : g.x + gw(g) + 36;
  const y = where === 'tl' || where === 'tr' ? g.y - 68 : where === 'rl' ? r.tl.y + r.tl.h / 2 - 31 : r.br.y + r.br.h / 2 - 31;
  return <Label x={x} y={y} start={s} end={end} size={52} weight={900} color={color}>{text}</Label>;
};

const Tile: React.FC<{ x: number; y: number; w: number; h: number; color: string; fill: string; start: number; end?: number; rot?: number }> = ({ x, y, w, h, color, fill, start, end = INF, rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 8, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `rotate(${rot}deg)` }} />;
};
const spin = (f: number, s: number) => interpolate(f, [s, s + 16, s + 30, s + 48], [0, 90, 90, 0], clamp);

/** The empty answer box that fills with a value. */
const AnsBox: React.FC<{ value: string; at: number; color?: string }> = ({ value, at: s, color = OK }) => {
  const f = useCurrentFrame();
  const full = f >= s;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 150, height: 86, boxSizing: 'border-box', border: `6px ${full ? 'solid' : 'dashed'} ${full ? color : MET}`, borderRadius: 16, background: full ? '#fff' : 'transparent', color, fontSize: 76, fontWeight: 900, transform: `scale(${full ? Math.min(1.12, pop(f, s)) : 1})` }}>
      {full ? value : ''}
    </span>
  );
};

// ---------- question card, choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m?: number[] }> = ({ x = 40, y = 150, w = 1020, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A rectangle is cut into four smaller rectangles by {mk(g(0), 'one vertical line and one horizontal line')}.{' '}
      {mk(g(1), <>The top left piece has area <Tex tex="6" size={sz} /> and perimeter <Tex tex="10" size={sz} />.</>)}{' '}
      {mk(g(2), <>The bottom right piece has area <Tex tex="36" size={sz} /> and perimeter <Tex tex="26" size={sz} />.</>)}{' '}
      {mk(g(3), 'All lengths are whole numbers.')} What is the {mk(g(4), 'largest possible area')} of the whole rectangle?
    </div>
  );
};
const CHOICES = ['42', '60', '72', '77', '84'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; red?: Record<number, number>; start?: number; end?: number }> = ({ x, y, size = 50, pulses = [], greenAt = INF, red = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const isRed = red[i] !== undefined && f >= red[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : isRed ? RT : C.card, color: green ? '#fff' : isRed ? RED : C.ink, border: `4px solid ${green ? OK : isRed ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ opacity: 0.6, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = wd(scene, 0, 'guess');
  return (
    <>
      <FigOff x={510} y={170} W={900} H={540} tl={[['area 6', 0], ['perimeter 10', 0]]} br={[['area 36', 0], ['perimeter 26', 0]]} q={0} />
      <Chip x={510} y={96} start={0} color={GRN} soft size={48}>Omar</Chip>
      <Chip x={960} y={740} center start={g} color={VIO} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const FIGQ = { x: 1100, y: 180, W: 760, H: 456 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 4, 'forty-two'), wd(scene, 4, 'sixty'), wd(scene, 4, 'seventy-two'), wd(scene, 4, 'seventy-seven'), wd(scene, 4, 'eighty-four')];
  return (
    <>
      <FigOff x={510 + (FIGQ.x - 510) * k} y={170 + 10 * k} W={900 - 140 * k} H={540 - 84 * k}
        tl={[['area 6', 0], ['perimeter 10', 0]]} br={[['area 36', 0], ['perimeter 26', 0]]}
        cutV={wd(scene, 1, 'vertical')} cutH={wd(scene, 1, 'horizontal')} hiTL={wd(scene, 2, 'top')} hiBR={wd(scene, 3, 'bottom')} />
      <QCard m={[wd(scene, 1, 'one'), wd(scene, 2, 'top'), wd(scene, 3, 'bottom'), wd(scene, 3, 'all'), wd(scene, 4, 'largest')]} />
      <ChoiceRow x={40} y={725} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <FigOff {...FIGQ} tl={[['area 6', 0], ['perimeter 10', 0]]} br={[['area 36', 0], ['perimeter 26', 0]]} q={wd(scene, 1, 'unknown')} />
    <Label x={100} y={170} center={false} size={68} weight={900} start={0}>What we know</Label>
    <Chip x={100} y={290} start={wd(scene, 0, 'two')} color={GRN} soft size={50}>2 known pieces · whole-number sides</Chip>
    <Chip x={100} y={410} start={wd(scene, 1, 'want')} color={VIO} soft size={50}>Goal: the biggest whole area</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <FigOff x={1100} y={170} W={420} H={252} tl={[['area 6', 0]]} br={[['area 36', 0]]} />
    <ChoiceRow x={40} y={725} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1720px 640px' }}>
      <Countdown scene={scene} seconds={5} x={1720} y={640} tick={TICK} />
    </div>
  </>
);

// ---------- solution 1: sides ----------
const Sides: SceneComponent = ({ scene }) => {
  const [a1, a2] = [wd(scene, 1, 'one'), wd(scene, 1, 'four', 1)];
  const w1 = sq(scene, 1, 'one times four is four');
  const w2 = sq(scene, 1, 'two times three is six', 'four');
  const t = [wd(scene, 3, 'twelve', 1), wd(scene, 3, 'twenty-two'), wd(scene, 3, 'thirty'), wd(scene, 3, 'thirty-six')];
  const tf = [wd(scene, 3, 'twelve'), wd(scene, 3, 'eleven'), wd(scene, 3, 'ten'), wd(scene, 3, 'nine')];
  const rows = [[T`1 \times 12 =`, T`12`], [T`2 \times 11 =`, T`22`], [T`3 \times 10 =`, T`30`], [T`4 \times 9 =`, T`36`]];
  const rowStart = [wd(scene, 3, 'one'), wd(scene, 3, 'two'), wd(scene, 3, 'three'), wd(scene, 3, 'four')];
  void a1; void a2; void tf;
  return (
    <>
      <Label x={100} y={150} center={false} size={64} weight={900} color={GRN} start={wd(scene, 0, 'top')}>Top left</Label>
      <EqSplit x={100} y={235} size={64} parts={[[W('perimeter ='), wd(scene, 0, 'perimeter')], [T`10`, wd(scene, 0, 'ten')]]} />
      <EqSplit x={100} y={320} size={64} parts={[[W('width + height ='), wd(scene, 0, 'width')], [T`5`, wd(scene, 0, 'five')]]} />
      {/* L2 */}
      <Eq x={100} y={415} start={w1[0]} tex={T`1 + 4 = 5`} />
      <EqSplit x={440} y={415} parts={[[T`1 \times 4 =`, w1[1]], [T`4`, w1[4]]]} />
      <Label x={770} y={420} center={false} size={52} weight={900} color={RED} start={w1[4] + 6}>✗ 4 ≠ 6</Label>
      <Eq x={100} y={495} start={w2[0]} tex={T`2 + 3 = 5`} />
      <EqSplit x={440} y={495} parts={[[T`2 \times 3 =`, w2[1]], [T`6`, w2[4]]]} lastColor={OK} />
      <Label x={770} y={500} center={false} size={56} weight={900} color={OK} start={w2[4] + 6}>✓</Label>
      <Tile x={300} y={650} w={80} h={120} color={GRN} fill={GT} start={wd(scene, 1, 'so')} />
      <Label x={340} y={585} start={wd(scene, 1, 'two', 1)} size={52} weight={900}>2</Label>
      <Label x={262} y={680} start={wd(scene, 1, 'three', 1)} size={52} weight={900}>3</Label>
      {/* L3 */}
      <Label x={1000} y={150} center={false} size={64} weight={900} color={VIO} start={at(scene, 2, 0.02)}>Bottom right</Label>
      <EqSplit x={1000} y={235} size={64} parts={[[W('perimeter ='), wd(scene, 2, 'perimeter')], [T`26`, wd(scene, 2, 'twenty-six')]]} />
      <EqSplit x={1000} y={320} size={64} parts={[[W('sides add to'), wd(scene, 2, 'add')], [T`13`, wd(scene, 2, 'thirteen')]]} />
      <EqSplit x={1000} y={405} size={64} parts={[[W('sides multiply to'), wd(scene, 2, 'multiply')], [T`36`, wd(scene, 2, 'thirty-six')]]} />
      {/* L4 */}
      {rows.map(([l, r], k) => (
        <EqSplit key={k} x={1000} y={500 + k * 72} color={k === 3 ? OK : MET} parts={[[l, rowStart[k] + 6], [r, t[k]]]} />
      ))}
      <Label x={1470} y={500 + 3 * 72 + 4} center={false} size={56} weight={900} color={OK} start={t[3] + 4}>✓</Label>
      {/* L5 */}
      <Tile x={1650} y={480} w={160} h={360} color={VIO} fill={VT} start={at(scene, 4, 0.02)} />
      <Label x={1730} y={415} start={wd(scene, 4, 'four')} size={52} weight={900}>4</Label>
      <Label x={1606} y={640} start={wd(scene, 4, 'nine')} size={52} weight={900}>9</Label>
    </>
  );
};

// ---------- solution 1: build the layouts ----------
const G1: G = { x: 300, y: 230, u: 40, a: 2, b: 3, c: 4, d: 9 };
const G2: G = { x: 1250, y: 250, u: 40, a: 2, b: 3, c: 9, d: 4 };
const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const end9 = lineEnd(scene, 8);
  // L1 schematic
  const sx = 620, sy = 340, sw = 700, sh = 420;
  const top = wd(scene, 0, 'top'), bot = wd(scene, 0, 'bottom');
  // L2 tiles
  const gs = wd(scene, 1, 'stand'), ps_ = wd(scene, 1, 'tall');
  // L3
  const l3 = { tl: wd(scene, 2, 'top'), br: wd(scene, 2, 'bottom'), fill: wd(scene, 2, 'nine') };
  // L4
  const r4 = { a: wd(scene, 3, 'four'), a2: wd(scene, 3, 'six'), b: wd(scene, 3, 'nine'), b2: wd(scene, 3, 'twelve'), c: wd(scene, 3, 'twelve', 1), c2: wd(scene, 3, 'seventy-two') };
  const turnS = wd(scene, 4, 'its');
  const rotT = interpolate(f, [turnS, turnS + 22], [0, 90], { ...clamp });
  const l5 = { nine: wd(scene, 4, 'nine'), four: wd(scene, 4, 'four') };
  const r6 = { a: wd(scene, 5, 'nine'), a2: wd(scene, 5, 'eleven'), b: wd(scene, 5, 'four'), b2: wd(scene, 5, 'seven') };
  const q7 = wd(scene, 6, 'top');
  const qrot = f >= L7 ? spin(f, q7) : 0;
  const r8 = [wd(scene, 7, 'eleven'), wd(scene, 7, 'times'), wd(scene, 7, 'seven'), wd(scene, 7, 'makes')];
  return (
    <>
      {/* L1: schematic with brackets */}
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: sx, top: sy, width: sw * 0.55, height: sh * 0.35, boxSizing: 'border-box', background: GT, border: `5px solid ${GRN}` }} />
        <div style={{ position: 'absolute', left: sx + sw * 0.55, top: sy, width: sw * 0.45, height: sh * 0.35, boxSizing: 'border-box', background: NEU, border: '5px solid #cfd4e2' }} />
        <div style={{ position: 'absolute', left: sx, top: sy + sh * 0.35, width: sw * 0.55, height: sh * 0.65, boxSizing: 'border-box', background: NEU, border: '5px solid #cfd4e2' }} />
        <div style={{ position: 'absolute', left: sx + sw * 0.55, top: sy + sh * 0.35, width: sw * 0.45, height: sh * 0.65, boxSizing: 'border-box', background: VT, border: `5px solid ${VIO}` }} />
        <div style={{ position: 'absolute', left: sx, top: sy - 40, width: sw * ease(f, wd(scene, 0, 'whole'), 14), height: 10, borderRadius: 5, background: MET }} />
        <div style={{ position: 'absolute', left: sx, top: sy - 40, width: sw * 0.55 * ease(f, top, 14), height: 10, borderRadius: 5, background: GRN }} />
        <div style={{ position: 'absolute', left: sx + sw * 0.55, top: sy - 40, width: sw * 0.45 * ease(f, bot, 14), height: 10, borderRadius: 5, background: VIO }} />
        <div style={{ position: 'absolute', left: sx - 50, top: sy, width: 10, height: sh * ease(f, wd(scene, 0, 'same'), 16), borderRadius: 5, background: MET }} />
        <div style={{ position: 'absolute', left: sx - 50, top: sy, width: 10, height: sh * 0.35 * ease(f, wd(scene, 0, 'same'), 14), borderRadius: 5, background: GRN }} />
        <div style={{ position: 'absolute', left: sx - 50, top: sy + sh * 0.35, width: 10, height: sh * 0.65 * ease(f, wd(scene, 0, 'same', 0, 14), 14), borderRadius: 5, background: VIO }} />
        <EqSplit x={sx - 100} y={180} size={62} parts={[[W('whole width ='), wd(scene, 0, 'whole')], [W('top left width'), top], [W('+ bottom right width'), bot + 8]]} />
        <Label x={60} y={380} center={false} w={420} size={48} weight={800} start={wd(scene, 0, 'same')}>whole height = top left height + bottom right height</Label>
      </Win>
      {/* L2: two ways, tall or wide */}
      <Win from={L2} to={L3}>
        <Tile x={660} y={400} w={80} h={120} color={GRN} fill={GT} start={L2 + 2} rot={spin(f, gs)} />
        <Tile x={1100} y={300} w={160} h={360} color={VIO} fill={VT} start={L2 + 2} rot={spin(f, ps_)} />
        <Label x={700} y={620} size={56} weight={900} color={GRN} start={L2 + 4}>2 × 3</Label>
        <Label x={1180} y={700} size={56} weight={900} color={VIO} start={L2 + 4}>4 × 9</Label>
      </Win>
      {/* L3-L4: layout 1 */}
      <Lay g={G1} ps={{
        tl: { at: l3.tl, fill: GT, bd: GRN, rot: f >= L7 ? qrot : 0 },
        br: { at: l3.br, fill: VT, bd: VIO },
        tr: { at: l3.fill + 4 },
        bl: { at: l3.fill + 4 },
      }} />
      <Side g={G1} where="tl" text="2" at={wd(scene, 2, 'two')} />
      <Side g={G1} where="rl" text="3" at={wd(scene, 2, 'three')} />
      <Side g={G1} where="tr" text="4" at={wd(scene, 2, 'four')} />
      <Side g={G1} where="rr" text="9" at={wd(scene, 2, 'nine')} />
      <EqSplit x={700} y={240} parts={[[T`2 + 4 =`, r4.a], [T`6`, r4.a2]]} />
      <EqSplit x={700} y={320} parts={[[T`3 + 9 =`, r4.b], [T`12`, r4.b2]]} />
      <EqSplit x={700} y={400} parts={[[T`6 \times 12 =`, r4.c], [T`72`, r4.c2]]} />
      {/* L5: turn the bottom piece */}
      <Tile x={1100} y={510} w={160} h={360} color={VIO} fill={VT} start={L5 + 2} end={l5.nine} rot={rotT} />
      <Lay g={G2} ps={{
        br: { at: l5.nine, fill: VT, bd: VIO },
        tl: { at: l5.nine, fill: GT, bd: GRN },
        tr: { at: wd(scene, 4, 'tall') },
        bl: { at: wd(scene, 4, 'tall') },
      }} outline={L9} />
      <Side g={G2} where="tr" text="9" at={l5.nine} />
      <Side g={G2} where="rr" text="4" at={l5.four} />
      <Side g={G2} where="tl" text="2" at={wd(scene, 5, 'two')} />
      <Side g={G2} where="rl" text="3" at={wd(scene, 5, 'three')} />
      {/* L6 */}
      <EqSplit x={1250} y={590} parts={[[T`2 + 9 =`, r6.a], [T`11`, r6.a2]]} />
      <EqSplit x={1250} y={670} parts={[[T`3 + 4 =`, r6.b], [T`7`, r6.b2]]} />
      {/* L7: same two, turned */}
      <div style={{ position: 'absolute', left: 640, top: 520, width: 240, height: 120, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 6, opacity: ease(f, wd(scene, 6, 'same'), 8) * (1 - ease(f, L8 - 7, 7)) }} />
      <div style={{ position: 'absolute', left: 980, top: 480, width: 140, height: 220, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 6, opacity: ease(f, wd(scene, 6, 'same'), 8) * (1 - ease(f, L8 - 7, 7)) }} />
      <Chip x={880} y={715} center soft color={VIO} size={52} start={wd(scene, 6, 'sideways')} end={L8}>= same two</Chip>
      {/* L8-L9 */}
      <EqSplit x={1250} y={750} parts={[[T`11 \times 7 =`, r8[0]], [<AnsBox key="b" value="77" at={L9} />, r8[3]]]} />
      <ChoiceRow x={40} y={740} start={L8} greenAt={L9} />
      <Label x={700} y={480} center={false} size={52} weight={900} color={OK} start={lineEnd(scene, 8)}>77 &gt; 72</Label>
      <Confetti x={1470} y={640} start={L9 + 2} seed={7} />
      <Chime start={end9} />
    </>
  );
};

// ---------- solution 2: big times big ----------
const S1: G = { x: 100, y: 230, u: 40, a: 2, b: 3, c: 4, d: 9 };
const S2: G = { x: 1000, y: 330, u: 40, a: 2, b: 3, c: 9, d: 4 };
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  const six = wd(scene, 0, 'six'), t36 = wd(scene, 0, 'thirty-six'), mys = wd(scene, 0, 'mystery');
  const hgt = wd(scene, 1, 'height'), wid = wd(scene, 1, 'width');
  const tr1 = wd(scene, 2, 'twelve'), bl1 = wd(scene, 2, 'eighteen');
  const tr2 = wd(scene, 3, 'twenty-seven'), bl2 = wd(scene, 3, 'eight');
  return (
    <>
      <Lay g={S1} ps={{
        tl: { at: 0, fill: GT, bd: GRN, labs: [['6', six]] },
        br: { at: 0, fill: VT, bd: VIO, labs: [['36', t36]] },
        tr: { at: 0, labs: [['?', mys], ['12', tr1]], lc: C.ink },
        bl: { at: 0, labs: [['?', mys], ['18', bl1]] },
      }} />
      <Side g={S1} where="tl" text="2" at={0} /><Side g={S1} where="tr" text="4" at={0} />
      <Side g={S1} where="rl" text="3" at={0} /><Side g={S1} where="rr" text="9" at={0} />
      <Lay g={S2} ps={{
        tl: { at: 0, fill: GT, bd: GRN, labs: [['6', six]] },
        br: { at: 0, fill: VT, bd: VIO, labs: [['36', t36]] },
        tr: { at: 0, labs: [['?', mys], ['27', tr2]] },
        bl: { at: 0, labs: [['?', mys], ['8', bl2]] },
      }} />
      <Side g={S2} where="tl" text="2" at={0} /><Side g={S2} where="tr" text="9" at={0} />
      <Side g={S2} where="rl" text="3" at={0} /><Side g={S2} where="rr" text="4" at={0} />
      {/* L1 */}
      <EqSplit x={960} y={150} center end={L5} parts={[[T`6 + 36 + \mathord{?} + \mathord{?}`, wd(scene, 0, 'six')]]} />
      {/* L2 arrows (layout 1) */}
      <Arrow x1={155} y1={255} x2={250} y2={255} color={AMB} start={hgt} end={L3} />
      <Arrow x1={240} y1={490} x2={145} y2={490} color={AMB} start={hgt + 8} end={L3} />
      <Arrow x1={310} y1={480} x2={310} y2={295} color={VIO} start={wid} end={L3} />
      <Arrow x1={162} y1={320} x2={162} y2={445} color={VIO} start={wid + 8} end={L3} />
      {/* L3 rows (layout 1) */}
      <EqSplit x={440} y={250} parts={[[T`3 \times 4 =`, wd(scene, 2, 'three')], [T`12`, tr1]]} />
      <EqSplit x={440} y={330} parts={[[T`2 \times 9 =`, wd(scene, 2, 'two')], [T`18`, bl1]]} />
      <EqSplit x={440} y={410} parts={[[T`12 + 18 =`, wd(scene, 2, 'thirty')], [T`30`, wd(scene, 2, 'extra')]]} />
      {/* L4 rows (layout 2) */}
      <EqSplit x={1510} size={54} y={250} parts={[[T`3 \times 9 =`, wd(scene, 3, 'three')], [T`27`, tr2]]} />
      <EqSplit x={1510} size={54} y={330} parts={[[T`2 \times 4 =`, wd(scene, 3, 'two')], [T`8`, bl2]]} />
      <EqSplit x={1510} size={54} y={410} parts={[[T`27 + 8 =`, wd(scene, 3, 'thirty-five')], [T`35`, wd(scene, 3, 'extra')]]} />
      {/* L5 */}
      <Chip x={1220} y={175} center start={wd(scene, 4, 'pair')} end={L6} color={AMB} size={54}>big × big</Chip>
      <EqSplit x={1000} y={650} parts={[[T`42 + 35 =`, wd(scene, 4, 'forty-two')], [T`77`, wd(scene, 4, 'seventy-seven')]]} lastColor={OK} />
      {/* L6 */}
      <Win from={L6} to={INF}>
        <div style={{ position: 'absolute', left: 460, top: 740, width: 1380, height: 92, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Pick it when: you want to see&nbsp;<span style={{ color: GRN, fontWeight: 900 }}>WHY</span>&nbsp;a layout wins
        </div>
      </Win>
      <Highlights scene={scene} />
    </>
  );
};
// the 9 and the 3 glow on "nine with three"
const Highlights: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const n = wd(scene, 4, 'nine'), t = wd(scene, 4, 'three');
  const ring = (x: number, y: number, s: number) => (f >= s ? <div style={{ position: 'absolute', left: x - 36, top: y - 8, width: 72, height: 76, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 38, background: 'rgba(245,159,10,0.18)', opacity: ease(f, s, 8) }} /> : null);
  const r = rects(S2);
  return (
    <>
      {ring(r.br.x + r.br.w / 2, S2.y - 68, n)}
      {ring(S2.x - 36, r.tl.y + r.tl.h / 2 - 31, t)}
    </>
  );
};

// ---------- traps ----------
const TG: G = { x: 240, y: 250, u: 40, a: 2, b: 3, c: 4, d: 9 };
const FC_: G = { x: 300, y: 330, u: 36, a: 2, b: 3, c: 12, d: 3 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const red = { 2: L[0], 0: L[1], 1: L[2], 4: L[3] };
  return (
    <>
      <ChoiceRow x={560} y={745} red={red} />
      {/* L1: 72 */}
      <Win from={L[0]} to={L[1]}>
        <Side g={TG} where="tl" text="2" at={L[0]} /><Side g={TG} where="tr" text="4" at={L[0]} />
        <Side g={TG} where="rl" text="3" at={L[0]} /><Side g={TG} where="rr" text="9" at={L[0]} />
        <Lay g={TG} ps={{ tl: { at: L[0], fill: GT, bd: GRN }, br: { at: L[0], fill: VT, bd: VIO }, tr: { at: L[0] }, bl: { at: L[0] } }} />
        <Label x={760} y={320} center={false} size={56} weight={900} start={wd(scene, 0, 'two')}>2 with 4, 3 with 9</Label>
        <Label x={760} y={420} center={false} size={50} weight={800} color={C.muted} start={wd(scene, 0, 'real')}>real, but not the largest</Label>
      </Win>
      {/* L2: 42 */}
      <Win from={L[1]} to={L[2]}>
        <Lay g={TG} ps={{ tl: { at: L[1], fill: GT, bd: GRN, labs: [['6', wd(scene, 1, 'six')]] }, br: { at: L[1], fill: VT, bd: VIO, labs: [['36', wd(scene, 1, 'thirty-six')]] }, tr: { at: L[1], fill: '#fff', bd: RED, dash: true }, bl: { at: L[1], fill: '#fff', bd: RED, dash: true } }} />
        <EqSplit x={760} y={330} parts={[[T`6 + 36 =`, wd(scene, 1, 'six')], [T`42`, wd(scene, 1, 'thirty-six')]]} lastColor={RED} />
      </Win>
      {/* L3: 60 */}
      <Win from={L[2]} to={L[3]}>
        <Lay g={TG} ps={{ tl: { at: L[2], fill: GT, bd: GRN, labs: [['6', wd(scene, 2, 'six')]] }, br: { at: L[2], fill: VT, bd: VIO, labs: [['36', wd(scene, 2, 'thirty-six')]] },
          bl: { at: L[2], fill: NEU, bd: '#cfd4e2', labs: [['18', wd(scene, 2, 'eighteen')]] }, tr: { at: L[2], fill: '#fff', bd: RED, dash: true, labs: [['12', wd(scene, 2, 'twelve')]], lc: RED } }} />
        <EqSplit x={760} y={330} parts={[[T`6 + 36 + 18 =`, wd(scene, 2, 'six')], [T`60`, wd(scene, 2, 'eighteen')]]} lastColor={RED} />
      </Win>
      {/* L4: 84 */}
      <Win from={L[3]} to={L[4]}>
        <div style={{ position: 'absolute', left: 700, top: 360, width: 480, height: 120, boxSizing: 'border-box', border: `6px solid ${RED}`, background: RT, borderRadius: 8, opacity: ease(f, L[3], 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: RED }}>
          <span style={{ opacity: ease(f, wd(scene, 3, 'area'), 6) }}>area 36</span>
        </div>
        <Label x={940} y={285} start={wd(scene, 3, 'twelve')} size={52} weight={900}>12</Label>
        <Label x={652} y={390} start={wd(scene, 3, 'three')} size={52} weight={900}>3</Label>
      </Win>
      {/* L5: figure C */}
      <Win from={L[4]} to={L[5]}>
        <Lay g={FC_} ps={{ tl: { at: L[4], fill: GT, bd: GRN }, br: { at: L[4], fill: RT, bd: RED, labs: [['3 × 12', L[4] + 4]], lc: RED, fs: 50 }, tr: { at: L[4] }, bl: { at: L[4] } }} />
        <Side g={FC_} where="tl" text="2" at={wd(scene, 4, 'two')} /><Side g={FC_} where="tr" text="12" at={wd(scene, 4, 'twelve')} />
        <Side g={FC_} where="rl" text="3" at={wd(scene, 4, 'three')} /><Side g={FC_} where="rr" text="3" at={wd(scene, 4, 'three', 1)} />
        <EqSplit x={1000} y={300} parts={[[T`2 + 12 =`, wd(scene, 4, 'twelve')], [T`14`, wd(scene, 4, 'fourteen')]]} />
        <EqSplit x={1000} y={385} parts={[[T`3 + 3 =`, wd(scene, 4, 'three', 1)], [T`6`, wd(scene, 4, 'six')]]} />
        <EqSplit x={1000} y={470} parts={[[T`14 \times 6 =`, wd(scene, 4, 'fourteen', 1)], [T`84`, wd(scene, 4, 'eighty-four')]]} />
      </Win>
      {/* L6: perimeter */}
      <Win from={L[5]} to={INF}>
        <div style={{ position: 'absolute', left: 300, top: 330, width: 480, height: 120, boxSizing: 'border-box', border: `6px solid ${RED}`, background: RT, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: RED }}>3 × 12</div>
        <EqSplit x={900} y={345} parts={[[W('perimeter ='), wd(scene, 5, 'perimeter')], [T`30`, wd(scene, 5, 'thirty')]]} />
        <Label x={1280} y={352} center={false} size={64} weight={900} color={RED} start={wd(scene, 5, 'twenty-six')}>≠ 26</Label>
        <Chip x={960} y={560} center start={wd(scene, 5, 'both')} color={GRN} size={64} rot={-4}>use BOTH clues</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const FD = { x: 100, y: 270, W: 1200, H: 500, vx: 0.3, hy: 0.3 };
const Variant: SceneComponent = ({ scene }) => (
  <>
    <FigOff {...FD} tl={[['area 8', wd(scene, 0, 'eight')], ['perimeter 12', wd(scene, 0, 'twelve')]]} br={[['area 15', wd(scene, 1, 'fifteen')], ['perimeter 16', wd(scene, 1, 'sixteen')]]} />
    <Label x={100} y={160} center={false} size={56} weight={900} start={wd(scene, 2, 'whole')}>Whole-number sides. Largest possible area?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <FigOff {...FD} tl={[['area 8', 0], ['perimeter 12', 0]]} br={[['area 15', 0], ['perimeter 16', 0]]} />
    <Label x={100} y={160} center={false} size={56} weight={900} start={0}>Whole-number sides. Largest possible area?</Label>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VA: G = { x: 150, y: 270, u: 50, a: 2, b: 4, c: 3, d: 5 };
const VB: G = { x: 1000, y: 270, u: 50, a: 2, b: 4, c: 5, d: 3 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const l1 = { six: wd(scene, 0, 'six'), eight: wd(scene, 0, 'eight'), two: wd(scene, 0, 'two', 1), four: wd(scene, 0, 'four') };
  const l2 = { eight: wd(scene, 1, 'eight'), fifteen: wd(scene, 1, 'fifteen'), three: wd(scene, 1, 'three'), five: wd(scene, 1, 'five') };
  const w3 = { three: wd(scene, 2, 'three'), five: wd(scene, 2, 'five'), nine: wd(scene, 2, 'nine'), f45: wd(scene, 2, 'forty-five') };
  const w4 = { two: wd(scene, 3, 'two'), five: wd(scene, 3, 'five'), seven: wd(scene, 3, 'seven'), four: wd(scene, 3, 'four'), three: wd(scene, 3, 'three'), seven2: wd(scene, 3, 'seven', 1), seven3: wd(scene, 3, 'seven', 2) };
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={100} y={170} size={64} parts={[[W('sides add to'), wd(scene, 0, 'add')], [T`6`, l1.six]]} />
        <EqSplit x={100} y={255} size={64} parts={[[W('multiply to'), wd(scene, 0, 'multiply')], [T`8`, l1.eight]]} />
        <Tile x={200} y={450} w={100} h={200} color={GRN} fill={GT} start={wd(scene, 0, 'that\'s')} />
        <Label x={250} y={380} start={l1.two} size={52} weight={900}>2</Label>
        <Label x={160} y={525} start={l1.four} size={52} weight={900}>4</Label>
        <EqSplit x={1000} y={170} size={64} parts={[[W('sides add to'), wd(scene, 1, 'add')], [T`8`, l2.eight]]} />
        <EqSplit x={1000} y={255} size={64} parts={[[W('multiply to'), wd(scene, 1, 'multiply')], [T`15`, l2.fifteen]]} />
        <Tile x={1100} y={450} w={150} h={250} color={VIO} fill={VT} start={wd(scene, 1, 'that\'s')} />
        <Label x={1175} y={380} start={l2.three} size={52} weight={900}>3</Label>
        <Label x={1060} y={550} start={l2.five} size={52} weight={900}>5</Label>
      </Win>
      <Win from={L3} to={INF}>
        <Lay g={VA} ps={{ tl: { at: L3, fill: GT, bd: GRN }, br: { at: L3, fill: VT, bd: VIO }, tr: { at: L3 + 6 }, bl: { at: L3 + 6 } }} />
        <Side g={VA} where="tl" text="2" at={wd(scene, 2, 'two')} /><Side g={VA} where="tr" text="3" at={w3.three} />
        <Side g={VA} where="rl" text="4" at={wd(scene, 2, 'four')} /><Side g={VA} where="rr" text="5" at={w3.five} />
        <EqSplit x={520} y={270} parts={[[T`2 + 3 =`, w3.three], [T`5`, w3.five]]} />
        <EqSplit x={520} y={350} parts={[[T`4 + 5 =`, w3.five], [T`9`, w3.nine]]} />
        <EqSplit x={520} y={430} parts={[[T`5 \times 9 =`, w3.nine], [T`45`, w3.f45]]} />
      </Win>
      <Win from={L4} to={INF}>
        <Lay g={VB} ps={{ tl: { at: L4, fill: GT, bd: GRN }, br: { at: L4, fill: VT, bd: VIO }, tr: { at: L4 + 6 }, bl: { at: L4 + 6 } }} outline={L5} />
        <Side g={VB} where="tl" text="2" at={w4.two} /><Side g={VB} where="tr" text="5" at={w4.five} />
        <Side g={VB} where="rl" text="4" at={w4.four} /><Side g={VB} where="rr" text="3" at={w4.three} />
        <EqSplit x={1450} y={270} size={58} parts={[[T`2 + 5 =`, w4.five], [T`7`, w4.seven]]} />
        <EqSplit x={1450} y={350} size={58} parts={[[T`4 + 3 =`, w4.three], [T`7`, w4.seven2]]} />
        <EqSplit x={1450} y={430} size={58} parts={[[T`7 \times 7 =`, w4.seven3], [<AnsBox key="b" value="49" at={L5} />, w4.seven3 + 4]]} />
        <Confetti x={1700} y={640} start={L5 + 2} seed={11} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={300} start={wd(scene, 0, 'use')} end={L2} size={72} weight={900}>Area + perimeter</Label>
      <Label x={960} y={410} start={wd(scene, 0, 'to')} end={L2} size={64} weight={800} color={GRN}>→ each piece's sides</Label>
      <Label x={960} y={300} start={wd(scene, 1, 'try')} end={L3 + 400} size={72} weight={900} color={VIO}>Try every way the pieces stand</Label>
      <Label x={960} y={410} start={wd(scene, 1, 'keep')} end={L3 + 400} size={64} weight={800} color={GRN}>→ keep the biggest</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Picture the panes turning. Happy building!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sides': Sides,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cut rectangle with two known corners and two "?" pieces. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fill In', <span key="u" style={{ color: RED }}>the Rest?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 400 }}>
      <FigOff x={0} y={0} W={640} H={400} fs={52} tl={[['area 6', 0], ['P 10', 0]]} br={[['area 36', 0], ['P 26', 0]]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void gc;
void rc;
void pop;
