import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-corners-touch-too';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red; // error red: traps and strikes only
const MET = '#6b7488';
const INK = '#333333';

// puzzle colors (fixed everywhere); the puzzle's red is pinker than the error red
type Col = 'R' | 'B' | 'G' | 'Y' | 'V';
const PC: Record<Col, string> = { R: '#e8505b', B: '#3b82f6', G: '#0cc281', Y: '#f5c542', V: '#7b61ff' };
const PT: Record<Col, string> = { R: '#fff', B: '#fff', G: '#fff', Y: '#333', V: '#fff' };

/** Frame near the end of line i's audio (answer chimes). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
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

/** Green number tag (circle), optionally struck out. */
const Tag: React.FC<{ x: number; y: number; v: string; start: number; end?: number; strike?: number; color?: string }> = ({ x, y, v, start, end = INF, strike, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 64, height: 64, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: strike !== undefined && f >= strike ? 0.55 : 1 }}>
      {v}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -8, top: 28, width: 80 * ease(f, strike, 10), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-30deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

// ---------- the squares ----------
type Fill = [Col, number, number?];
type CellProps = {
  x: number; y: number; s: number; fills?: Fill[]; q?: number; pulse?: number; ring?: string; ringAt?: number; ringEnd?: number; dim?: number;
  dash?: boolean; label?: React.ReactNode; labelAt?: number; labelColor?: string; labelRedAt?: number; start?: number; end?: number;
};
const Cell: React.FC<CellProps> = ({ x, y, s, fills = [], q, pulse, ring, ringAt = 0, ringEnd = INF, dim = 1, dash = false, label, labelAt = 0, labelColor = C.ink, labelRedAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const act = [...fills].reverse().find(([, a, b = INF]) => f >= a && f < b);
  const bg = act ? PC[act[0]] : '#fff';
  const p = act ? 0.8 + 0.2 * Math.min(1.1, pop(f, act[1])) : 1;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  const fs = Math.max(48, Math.round(s * 0.42));
  const showRing = ring && f >= ringAt && f < ringEnd;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s >= 100 ? 16 : 10, background: bg, border: `${s >= 100 ? 5 : 3}px ${dash ? 'dashed' : 'solid'} ${INK}`,
      boxShadow: `${showRing ? `0 0 0 8px ${ring}, ` : ''}${act && act[0] !== 'Y' ? 'inset 0 0 0 3px rgba(255,255,255,0.75)' : 'none'}`.replace(/, none$/, ''),
      opacity: dim * ease(f, start, 8), transform: `scale(${p * (1 + 0.1 * pl)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: act ? PT[act[0]] : MET }}>
      {act ? act[0] : q !== undefined && f >= q ? '?' : label !== undefined && f >= labelAt ? <span style={{ color: f >= labelRedAt ? RED : labelColor }}>{label}</span> : null}
    </div>
  );
};

/** A rows×cols board; `cell(r, c)` gives each square's props (x, y, s are filled in). */
const Grid: React.FC<{ cx: number; top: number; s: number; cols?: number; rows?: number; gap?: number; cell: (r: number, c: number) => Partial<CellProps> }> = ({ cx, top, s, cols = 3, rows = 2, gap = 8, cell }) => {
  const w = cols * s + (cols - 1) * gap;
  const x0 = cx - w / 2;
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(<Cell key={`${r}-${c}`} x={x0 + c * (s + gap)} y={top + r * (s + gap)} s={s} {...cell(r, c)} />);
  return <>{out}</>;
};

/** A two-square column (top over bottom) that pops in; optional ring, dashed outline, shake, red ✗, dimming. */
const MCol: React.FC<{ x: number; y: number; s: number; top: Col; bot: Col; start: number; end?: number; ring?: [string, number, number?]; dash?: boolean; shake?: number; cross?: number; dim?: [number, number] }> = ({
  x, y, s, top, bot, start, end = INF, ring, dash, shake, cross, dim,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sh = shake !== undefined && f >= shake && f < shake + 22 ? Math.sin((f - shake) * 1.7) * 12 : 0;
  const dv = dim && f >= dim[0] ? dim[1] : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: 2 * s + 8, opacity: ease(f, start, 8) * dv * (1 - ease(f, end - 7, 7)), transform: `translateX(${sh}px) scale(${Math.min(1.05, pop(f, start))})` }}>
      {ring && f >= ring[1] && (ring[2] === undefined || f < ring[2]) && <div style={{ position: 'absolute', left: -14, top: -14, right: -14, bottom: -14, border: `8px solid ${ring[0]}`, borderRadius: 22, boxSizing: 'border-box' }} />}
      <Cell x={0} y={0} s={s} fills={[[top, -99]]} dash={dash} />
      <Cell x={0} y={s + 8} s={s} fills={[[bot, -99]]} dash={dash} />
      {cross !== undefined && f >= cross && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: s, height: 2 * s + 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: RED, transform: `scale(${Math.min(1.1, pop(f, cross))})`, textShadow: '0 0 6px #fff, 0 0 6px #fff' }}>✗</div>
      )}
    </div>
  );
};

/** A colour swatch, optionally struck out by a red line. */
const Sw: React.FC<{ x: number; y: number; c: Col; start: number; end?: number; s?: number; strike?: number }> = ({ x, y, c, start, end = INF, s = 66, strike }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ opacity: strike !== undefined && f >= strike ? 0.5 : 1 }}><Cell x={0} y={0} s={s} fills={[[c, start]]} /></div>
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: s / 2 - 5, width: (s + 12) * ease(f, strike, 10), height: 10, borderRadius: 5, background: INK, transform: 'rotate(-35deg)', transformOrigin: '50% 50%' }} />}
    </div>
  );
};
/** A centred run of swatches. */
const SwRow: React.FC<{ cx: number; y: number; items: [Col, number, number?][]; end?: number; s?: number }> = ({ cx, y, items, end = INF, s = 66 }) => {
  const total = items.length * s + (items.length - 1) * 8;
  return <>{items.map(([c, st, sk], i) => <Sw key={i} x={cx - total / 2 + i * (s + 8)} y={y} c={c} start={st} strike={sk} end={end} s={s} />)}</>;
};

/** A neighbour-must-differ badge. */
const Neq: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 42, top: y - 42, width: 84, height: 84, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>≠</div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string }> = ({ x1, y1, x2, y2, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d: number) => ex + Math.cos(a + d) * 30, hy = (d: number) => ey + Math.sin(a + d) * 30;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g stroke={color} strokeWidth={12} strokeLinecap="round" fill="none" opacity={Math.min(1, p * 2)}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        <polyline points={`${hx(Math.PI - 0.5)},${hy(Math.PI - 0.5)} ${ex},${ey} ${hx(Math.PI + 0.5)},${hy(Math.PI + 0.5)}`} />
      </g>
    </svg>
  );
};

/** A straight line between two points, drawn in from `start`. */
const Ln: React.FC<{ a: [number, number]; b: [number, number]; start: number; end?: number; color?: string; w?: number; k?: number }> = ({ a, b, start, end = INF, color = VIO, w = 9, k: K = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; // K keeps the line clear of the letters
  const [ax, ay, bx, by] = [a[0] + ux * K, a[1] + uy * K, b[0] - ux * K, b[1] - uy * K];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={ax} y1={ay} x2={ax + (bx - ax) * p} y2={ay + (by - ay) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={0.85} />
    </svg>
  );
};
/** Dashed outline around a region. */
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dash?: boolean }> = ({ x, y, w, h, start, end = INF, color = VIO, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `8px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: 22, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- geometry of the 2x3 board ----------
const GAP = 8;
const geo = (cx: number, top: number, s: number) => {
  const x0 = cx - (3 * s + 2 * GAP) / 2;
  return {
    x0, s,
    px: (c: number) => x0 + c * (s + GAP),
    py: (r: number) => top + r * (s + GAP),
    mid: (r: number, c: number): [number, number] => [x0 + c * (s + GAP) + s / 2, top + r * (s + GAP) + s / 2],
    w: 3 * s + 2 * GAP, h: 2 * s + GAP,
  };
};
const CHOICES = ['24', '48', '72', '96', '144'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
/** Four (or five) swatches in a row, each popping in turn from `start`; `strikes` = [color index, frame]. */
const Row: React.FC<{ x: number; y: number; cols: Col[]; start: number; step?: number; s?: number; strikes?: [number, number][]; end?: number }> = ({ x, y, cols, start, step = 6, s = 100, strikes = [], end = INF }) => (
  <>{cols.map((c, i) => <Sw key={c} x={x + i * (s + 14)} y={y} s={s} c={c} start={start + i * step} end={end} strike={strikes.find(([k]) => k === i)?.[1]} />)}</>
);

const COLS4: Col[] = ['R', 'B', 'G', 'Y'];
const COLS5: Col[] = ['R', 'B', 'G', 'Y', 'V'];
type Fl = Record<string, Fill[]>;
/** Board where `fl["r,c"]` lists that square's fills. */
const Board: React.FC<{ g: ReturnType<typeof geo>; fl?: Fl; extra?: (r: number, c: number) => Partial<CellProps>; dashCols?: number[] }> = ({ g, fl = {}, extra = () => ({}), dashCols = [] }) => (
  <>
    {[0, 1].flatMap((r) => [0, 1, 2].map((c) => (
      <Cell key={`${r}${c}`} x={g.px(c)} y={g.py(r)} s={g.s} fills={fl[`${r},${c}`] ?? []} dash={dashCols.includes(c)} {...extra(r, c)} />
    )))}
  </>
);
const col = (c: number, top: Col, bot: Col, a: number): Fl => ({ [`0,${c}`]: [[top, a]], [`1,${c}`]: [[bot, a]] });
/** Column c shows top/bot at `a`, then swaps at `b`. */
const colSwap = (c: number, top: Col, bot: Col, a: number, b: number): Fl => ({ [`0,${c}`]: [[top, a, b], [bot, b]], [`1,${c}`]: [[bot, a, b], [top, b]] });
const merge = (...f: Fl[]): Fl => Object.assign({}, ...f);

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(520, 250, 170);
  const [cxp, cyp] = [g.px(1) - GAP / 2, g.py(1) - GAP / 2];
  const pl = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <>
      <Board g={g} extra={(r, c) => ((r === 0 && c === 0) || (r === 1 && c === 1) ? { ring: VIO, ringAt: 40 } : {})} />
      {f >= 40 && <div style={{ position: 'absolute', left: cxp - 24, top: cyp - 24, width: 48, height: 48, borderRadius: '50%', background: RED, border: '5px solid #fff', transform: `scale(${Math.min(1.1, pop(f, 40)) * (0.9 + 0.25 * pl)})` }} />}
      <Row x={1000} y={300} cols={COLS4} start={14} step={8} />
      <Label x={1000} y={450} center={false} start={50} size={60} weight={900}>A corner touch counts too</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(330, 470, 130);
  const sentence = (on: number, t: React.ReactNode) => <span style={{ opacity: ease(f, on, 10) }}>{t} </span>;
  const side = a(2, 0.2), corner = a(2, 0.6), pe = a(3);
  const ring2 = (r: number, c: number): Partial<CellProps> => (r === 0 && c === 0 ? { ring: VIO, ringAt: side, ringEnd: pe } : r === 0 && c === 1 ? { ring: VIO, ringAt: side, ringEnd: corner } : r === 1 && c === 1 ? { ring: VIO, ringAt: corner, ringEnd: pe } : {});
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 140, width: 1700, height: 250, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, a(1), 8) }}>
        {sentence(a(1), <>Each square of the 2×3 grid is colored with one of 4 colors.</>)}
        {sentence(a(2), <>Squares that touch, <Mark on={a(2, 0.3)}>even at just a corner</Mark>, must be different colors.</>)}
        {sentence(a(3), <>Not every color has to be used. How many colorings are there?</>)}
      </div>
      <Board g={g} extra={(r, c) => ({ ...ring2(r, c), pulse: a(1, 0.5) + (r * 3 + c) * 3 })} />
      <Label x={560} y={480} center={false} start={a(2, 0.2)} end={corner} size={52} color={VIO}>a side touch</Label>
      <Label x={560} y={480} center={false} start={corner} end={pe} size={52} color={VIO}>a corner touch</Label>
      <ChoiceRow x={560} y={620} size={56} start={a(4)} pulses={[a(4, 0.28), a(4, 0.4), a(4, 0.52), a(4, 0.66), a(4, 0.8)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(520, 230, 170);
  const t1 = a(0, 0.25), t2 = a(0, 0.5), t3 = a(0, 0.75), l1 = a(1), l2 = a(2);
  const pr = (cells: [number, number][], s: number, e: number) => (r: number, c: number): Partial<CellProps> => (cells.some(([x, y]) => x === r && y === c) ? { ring: VIO, ringAt: s, ringEnd: e } : {});
  const R1 = pr([[0, 0], [0, 1]], t1, t2), R2 = pr([[0, 0], [1, 0]], t2, t3), R3 = pr([[0, 0], [1, 1]], t3, l1);
  const x = (r: number, c: number) => ({ ...R1(r, c), ...(R2(r, c).ring ? R2(r, c) : {}), ...(R3(r, c).ring ? R3(r, c) : {}) });
  const lab = (y: number, st: number, t: string) => (
    <Label x={1000} y={y} center={false} start={st} end={l1} size={56} weight={800}>{t} <span style={{ color: RED }}>✗</span></Label>
  );
  return (
    <>
      <Board g={g} extra={(r, c) => x(r, c)} />
      {lab(240, t1, 'side by side')}
      {lab(350, t2, 'one above the other')}
      {lab(460, t3, 'corner to corner')}
      <Box x={g.px(0) - 12} y={g.py(0) - 12} w={g.s + 24} h={g.h + 24} start={l1 + 20} end={l2} dash />
      <Box x={g.px(2) - 12} y={g.py(0) - 12} w={g.s + 24} h={g.h + 24} start={l1 + 20} end={l2} dash />
      <Label x={1000} y={300} center={false} start={l1 + 30} end={l2} size={60} weight={900}>never touch</Label>
      <Label x={1000} y={400} center={false} start={l1 + 60} end={l2} size={52} color={OK}>colors may repeat</Label>
      <Label x={1000} y={200} center={false} start={l2} size={56}>Four colors</Label>
      <Row x={1000} y={300} cols={COLS4} start={l2 + 14} step={12} s={110} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g = geo(480, 300, 170);
  return (
    <>
      <Label x={60} y={150} center={false} start={0} size={56}>2×3 grid, 4 colors</Label>
      <Label x={60} y={225} center={false} start={0} size={52} color={VIO}>Touching, even at a corner, must differ</Label>
      <Board g={g} />
      <Row x={840} y={520} cols={COLS4} start={0} step={0} />
      <Label x={840} y={650} center={false} start={0} size={52} weight={900}>How many colorings?</Label>
      <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const Sol1First: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(520, 230, 170);
  return (
    <>
      <Board g={g} extra={(r, c) => (c === 0 ? { ring: VIO, ringAt: r === 0 ? a(1, 0.25) : a(2, 0.05), ringEnd: r === 0 ? a(2) : INF } : {})} />
      <Box x={g.px(0) - 14} y={g.py(0) - 14} w={g.s + 28} h={g.h + 28} start={a(0, 0.5)} end={a(1)} />
      <Chip x={1000} y={240} start={a(1, 0.7)} color={VIO} size={64}>top: 4 choices</Chip>
      <Chip x={1000} y={370} start={a(2, 0.15)} color={VIO} size={64}>bottom: 3 choices</Chip>
      <EqSplit x={1000} y={520} size={90} parts={[[T`4`, a(2, 0.45)], [T`\times 3`, a(2, 0.6)], [T`= 12`, a(2, 0.8)]]} lastColor={OK} />
    </>
  );
};

const Sol1Next: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(520, 230, 170);
  const [m0, m1, l0, l1] = [g.mid(0, 1), g.mid(1, 1), g.mid(0, 0), g.mid(1, 0)];
  const fl = merge(col(0, 'R', 'B', a(0, 0.1)), colSwap(1, 'G', 'Y', a(3, 0.35), a(3, 0.65)));
  return (
    <>
      <Board g={g} fl={fl} extra={(r, c) => (c === 1 ? { ring: VIO, ringAt: r === 0 ? a(1) : a(2), ringEnd: r === 0 ? a(2) : a(3) } : {})} />
      <Row x={1000} y={200} cols={COLS4} start={a(1, 0.55)} step={5} strikes={[[0, a(1, 0.55)], [1, a(1, 0.8)]]} end={INF} />
      {/* top middle square: side touch to red, corner touch to blue */}
      <Ln a={m0} b={l0} start={a(1, 0.4)} end={a(2)} />
      <Ln a={m0} b={l1} start={a(1, 0.7)} end={a(2)} />
      <Label x={1000} y={330} center={false} start={a(1, 0.4)} end={a(2)} size={52}>side: red is out</Label>
      <Label x={1000} y={410} center={false} start={a(1, 0.7)} end={a(2)} size={52}>corner: blue is out</Label>
      {/* bottom middle square touches both too */}
      <Ln a={m1} b={l1} start={a(2, 0.15)} end={a(3)} />
      <Ln a={m1} b={l0} start={a(2, 0.35)} end={a(3)} />
      <Label x={1000} y={330} center={false} start={a(2, 0.35)} size={52}>both touch it too</Label>
      <Label x={1000} y={410} center={false} start={a(2, 0.65)} size={52} color={OK}>left: green, yellow</Label>
      <Chip x={1000} y={520} start={a(3, 0.6)} color={OK} size={64}>2 ways</Chip>
    </>
  );
};

const Sol1Last: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(520, 230, 170);
  const fl = merge(col(0, 'R', 'B', -99), col(1, 'G', 'Y', -99), colSwap(2, 'R', 'B', a(1, 0.3), a(1, 0.65)));
  return (
    <>
      <Board g={g} fl={fl} extra={(r, c) => (c === 2 ? { ring: VIO, ringAt: a(0, 0.15), ringEnd: a(1, 0.3) } : {})} />
      <Label x={1000} y={170} center={false} start={a(0, 0.3)} size={52}>last column can use</Label>
      <Row x={1000} y={250} cols={COLS4} start={a(0, 0.3)} step={4} strikes={[[2, a(0, 0.55)], [3, a(0, 0.65)]]} />
      <Chip x={1000} y={420} start={a(1, 0.6)} color={OK} size={64}>2 ways</Chip>
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(520, 230, 170);
  const fl = merge(col(0, 'R', 'B', -99), col(1, 'G', 'Y', -99), col(2, 'R', 'B', -99));
  const L2 = a(1, 0.05);
  return (
    <>
      <Board g={g} fl={fl} />
      <EqSplit x={900} y={190} size={90} parts={[[T`12`, a(0, 0.05)], [T`\times 2`, a(0, 0.35)], [T`\times 2`, a(0, 0.6)], [T`=`, a(0, 0.85)]]} />
      <Eq x={1440} y={190} start={L2} tex={T`48`} size={110} color={OK} />
      <Chip x={900} y={420} start={L2 + 6} color={OK} size={64}>Choice B ✓</Chip>
      <Confetti x={1560} y={560} start={L2} seed={7} />
      <Badge x={1560} y={560} value="48" start={L2} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(480, 250, 170);
  const mids: [number, number][] = [[0, 1], [1, 1]];
  const others: [number, number][] = [[0, 0], [0, 2], [1, 0], [1, 2], [1, 1], [0, 1]];
  const lines: React.ReactNode[] = [];
  let k = 0;
  for (const m of mids) for (const o of others) {
    if ((o[0] === m[0] && o[1] === m[1])) continue;
    if (m[0] === 0 && o[0] === 0 && o[1] === 1) continue;
    lines.push(<Ln key={`${m}${o}${k}`} a={g.mid(m[0], m[1])} b={g.mid(o[0], o[1])} start={a(1, 0.2) + k * 7} end={a(2, 0.2)} w={8} k={0} />);
    k++;
  }
  const fl = merge({ '0,1': [['G', a(2, 0.3)]], '1,1': [['Y', a(2, 0.55)]] } as Fl, colSwap(0, 'R', 'B', a(4, 0.2), a(4, 0.38)), colSwap(2, 'B', 'R', a(4, 0.55), a(4, 0.72)));
  const sideSw = (x: number) => <Row x={x} y={145} cols={['R', 'B']} start={a(3, 0.4)} step={8} s={80} />;
  return (
    <>
      <Board g={g} fl={fl} extra={(r, c) => (c === 1 ? { ring: VIO, ringAt: a(0, 0.3), ringEnd: a(1) } : {})} />
      <Box x={g.px(1) - 14} y={g.py(0) - 14} w={g.s + 28} h={g.h + 28} start={a(0, 0.3)} end={a(1)} />
      {lines}
      <Label x={900} y={250} center={false} start={a(0, 0.4)} end={a(1, 0.45)} size={60} weight={900}>start here</Label>
      <Label x={900} y={250} center={false} start={a(1, 0.5)} end={a(2)} size={56}>touches all five others</Label>
      <EqSplit x={900} y={250} size={90} parts={[[T`4`, a(2, 0.55)], [T`\times 3`, a(2, 0.7)], [T`= 12`, a(2, 0.85)]]} lastColor={OK} />
      {f >= a(3, 0.4) && f < a(5) && <>{sideSw(g.px(0))}{sideSw(g.px(2))}</>}
      <Label x={900} y={380} center={false} start={a(3, 0.15)} end={a(4)} size={52}>green and yellow are used up</Label>
      <Tag x={g.mid(0, 0)[0] - 32} y={g.py(1) + g.s + 30} v="2" start={a(4, 0.3)} />
      <Tag x={g.mid(0, 2)[0] - 32} y={g.py(1) + g.s + 30} v="2" start={a(4, 0.6)} />
      <EqSplit x={900} y={400} size={90} parts={[[T`12`, a(4, 0.45)], [T`\times 2`, a(4, 0.58)], [T`\times 2`, a(4, 0.7)], [T`= 48`, a(4, 0.85)]]} lastColor={OK} />
      <Label x={900} y={600} w={900} center={false} start={a(5, 0.5)} size={52} weight={800} color={VIO}>One part touches everything else? Start there.</Label>
    </>
  );
};

// ---------- traps ----------
const TCARDS: [string, string, number][] = [['A', '24', 0], ['D', '96', 1], ['E', '144', 3], ['C', '72', 5]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(420, 200, 150);
  const fl0 = col(0, 'R', 'B', -99), fl1 = col(1, 'G', 'Y', -99);
  const q = (r: number, c: number, on: number, color = INK): Partial<CellProps> => ({ label: '?', labelAt: on, labelColor: color });
  return (
    <>
      {TCARDS.map(([l, v, i]) => (
        <Chip key={l} x={1180} y={150 + TCARDS.findIndex(([x]) => x === l) * 125} start={i === 0 ? 0 : a(i)} color={RED} soft size={64}>
          <span style={{ color: VIO }}>{l}</span> {v}
        </Chip>
      ))}
      <div style={{ position: 'absolute', left: 1180, top: 700, fontSize: 56, fontWeight: 900, color: C.muted, padding: '8px 28px', border: `4px dashed ${C.line}`, borderRadius: 999, whiteSpace: 'nowrap', opacity: ease(f, 0, 10) }}>B 48 <span style={{ color: OK }}>✓</span></div>
      {/* A 24 */}
      <Win from={0} to={a(1)}>
        <Board g={g} fl={merge(fl0, fl1)} dashCols={[2]} extra={(r, c) => (c === 2 ? q(r, c, a(0, 0.4)) : {})} />
        <EqSplit x={100} y={580} size={80} parts={[[T`12`, a(0, 0.1)], [T`\times 2`, a(0, 0.25)], [T`= 24`, a(0, 0.5)]]} />
        <Label x={100} y={720} center={false} start={a(0, 0.65)} size={52} color={RED}>the third column is missing</Label>
      </Win>
      {/* D 96 */}
      <Win from={a(1)} to={a(3)}>
        <Board g={g} fl={merge(fl0, { '0,1': [['G', a(2, 0.5)]], '1,1': [['G', a(2, 0.6)]] } as Fl)} extra={(r, c) => (c === 1 ? { label: '2', labelAt: a(1, 0.45), labelColor: RED } : {})} />
        <EqSplit x={100} y={580} size={80} parts={[[T`12`, a(1, 0.15)], [T`\times 4`, a(1, 0.4)], [T`\times 2`, a(1, 0.6)], [T`= 96`, a(1, 0.8)]]} />
        {f >= a(2, 0.65) && f < a(3) && <div style={{ position: 'absolute', left: g.px(1), top: g.py(0), width: g.s, height: g.h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color: RED, transform: `scale(${Math.min(1.1, pop(f, a(2, 0.65)))})`, textShadow: '0 0 8px #fff, 0 0 8px #fff' }}>✗</div>}
        <Label x={700} y={330} w={450} center={false} start={a(2, 0.5)} size={52} color={RED}>they touch: no green over green</Label>
      </Win>
      {/* E 144 */}
      <Win from={a(3)} to={a(5)}>
        <Board g={g} fl={merge(fl0, { '0,2': [['R', a(4, 0.1)]] } as Fl, col(0, 'R', 'B', a(4, 0.1)), col(2, 'G', 'Y', a(4, 0.2)))} extra={(r, c) => (c === 1 ? { label: '?', labelAt: a(4, 0.5), labelColor: RED } : {})} />
        <EqSplit x={100} y={580} size={80} parts={[[T`12`, a(3, 0.45)], [T`\times 12`, a(3, 0.65)], [T`= 144`, a(3, 0.9)]]} />
        <Label x={700} y={330} w={450} center={false} start={a(4, 0.5)} size={52} color={RED}>the middle has no color left!</Label>
      </Win>
      {/* C 72 */}
      <Win from={a(5)} to={INF}>
        <Board g={g} fl={merge(fl0, fl1)} extra={(r, c) => (c === 2 ? { label: '?', labelAt: a(5, 0.5), labelColor: RED } : {})} />
        <Tag x={g.mid(0, 2)[0] - 32} y={g.py(1) + g.s + 12} v="3" start={a(5, 0.5)} color={RED} />
        <EqSplit x={100} y={580} size={80} parts={[[T`3`, a(5, 0.2)], [T`\times 24`, a(5, 0.4)], [T`= 72`, a(5, 0.55)]]} />
        <Label x={700} y={330} w={450} center={false} start={a(5, 0.7)} size={52} color={RED}>only 2 ways, not 3</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(480, 280, 170);
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Board g={g} />
      <Label x={1000} y={260} center={false} start={a(0, 0.3)} size={60} weight={900}>Same grid, same rule</Label>
      <Row x={1000} y={380} cols={COLS5} start={a(0, 0.6)} step={8} s={96} />
      <Label x={1000} y={520} center={false} start={a(0, 0.8)} size={60} color={VIO}>5 colors now</Label>
      <Label x={1000} y={640} center={false} start={a(1, 0.1)} size={80} weight={900}>How many colorings?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = geo(480, 280, 170);
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Board g={g} />
      <Label x={820} y={200} center={false} start={0} size={60} weight={900}>Same grid, same rule</Label>
      <Row x={820} y={300} cols={COLS5} start={0} step={0} s={96} />
      <Label x={820} y={430} center={false} start={0} size={52} color={VIO}>5 colors now</Label>
      <Label x={820} y={520} center={false} start={0} size={52} weight={900}>How many colorings?</Label>
      <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(480, 250, 170);
  const fl = merge(col(0, 'R', 'B', a(0, 0.5)), col(1, 'G', 'Y', a(1, 0.5)), col(2, 'R', 'B', a(2, 0.4)));
  const pc = (c: number, s: number, e: number) => (r: number, cc: number): Partial<CellProps> => (cc === c ? { ring: VIO, ringAt: s, ringEnd: e } : {});
  const rg = (r: number, c: number) => ({ ...pc(0, a(0, 0.1), a(1))(r, c), ...(pc(1, a(1, 0.1), a(2))(r, c).ring ? pc(1, a(1, 0.1), a(2))(r, c) : {}), ...(pc(2, a(2, 0.1), a(3))(r, c).ring ? pc(2, a(2, 0.1), a(3))(r, c) : {}) });
  const L5 = a(4, 0.05);
  return (
    <>
      <Board g={g} fl={fl} extra={rg} />
      <EqSplit x={900} y={190} size={80} parts={[[T`5`, a(0, 0.4)], [T`\times 4`, a(0, 0.55)], [T`= 20`, a(0, 0.75)]]} />
      <EqSplit x={900} y={305} size={80} parts={[[T`3`, a(1, 0.5)], [T`\times 2`, a(1, 0.65)], [T`= 6`, a(1, 0.85)]]} />
      <EqSplit x={900} y={420} size={80} parts={[[T`3`, a(2, 0.45)], [T`\times 2`, a(2, 0.6)], [T`= 6`, a(2, 0.8)]]} />
      <Eq x={900} y={545} start={a(3, 0.15)} tex={T`20 \times 6 = 120`} size={80} />
      <EqSplit x={900} y={660} size={80} parts={[[T`120 \times 6 =`, a(3, 0.65)], [T`720`, L5]]} lastColor={OK} />
      <Confetti x={1660} y={380} start={L5} seed={11} />
      <Badge x={1660} y={380} value="720" start={L5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = geo(480, 250, 170);
  const fl = merge(col(0, 'R', 'B', a(0, 0.25)), col(1, 'G', 'Y', a(0, 0.85)));
  return (
    <>
      <Board g={g} fl={fl} extra={(r, c) => (c === 1 ? { ring: VIO, ringAt: a(0, 0.45), ringEnd: a(0, 0.85) } : {})} />
      <Label x={900} y={190} center={false} start={a(0, 0.4)} size={52}>cross out the column before</Label>
      <Row x={900} y={280} cols={COLS4} start={a(0, 0.4)} step={5} strikes={[[0, a(0, 0.6)], [1, a(0, 0.7)]]} end={a(2)} />
      <Label x={900} y={450} w={900} center={false} start={a(1, 0.4)} end={a(2)} size={60} weight={900} color={GRN}>Same number of ways each time: multiply!</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': Sol1First,
  'sol1-next': Sol1Next,
  'sol1-last': Sol1Last,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the empty 2×3 grid with one corner contact circled. No colors, no numbers.
export const Thumb: React.FC = () => {
  const s = 190;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['No Matching', <span key="u" style={{ color: RED }}>Neighbors?</span>]}>
      <div style={{ position: 'relative', width: 3 * s + 20, height: 2 * s + 10 }}>
        {[0, 1].flatMap((r) => [0, 1, 2].map((c) => (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: c * (s + 10), top: r * (s + 10), width: s, height: s, boxSizing: 'border-box', background: '#fff', border: `7px solid ${INK}`, borderRadius: 22 }} />
        )))}
        <div style={{ position: 'absolute', left: s + 5 - 48, top: s + 5 - 48, width: 96, height: 96, borderRadius: '50%', border: `10px solid ${RED}`, boxSizing: 'border-box', background: 'rgba(239,67,67,0.12)' }} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
