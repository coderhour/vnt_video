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

export const SLUG = '2026-12-01-sixty-wide-tiles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GRN_D = '#0a9c68';
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken token `tok` in line i (words.json). */
const wd = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === tok && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`token "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frames of tokens picked in order (skipping others), starting after the token run `after`. */
const sq = (s: Scene, i: number, toks: string[], after?: string[]) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    for (let k = 0; k + after.length <= ws.length; k++) {
      if (after.every((t, j) => ws[k + j][0] === t)) { cur = k + after.length; break; }
    }
    if (!cur) throw new Error(`after ${after.join(' ')} not in line ${i} of ${s.id}`);
  }
  return toks.map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`token "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const X_ = vc('x');
const Y_ = vc('y');
const N_ = vc('n');
const D_ = vc('d');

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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t.replace(/(\+|\\times|\\div)$/, '$1{}')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** Italic brand-violet variable. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- the figures ----------
/** The rectangle outline (px size given), sides labelled in fixed 52 px text. */
const RectFig: React.FC<{ cx: number; cy: number; w: number; h: number; bottom: React.ReactNode; right: React.ReactNode; start?: number; end?: number; arrowAt?: number; bottomAt?: number; rightAt?: number; qAt?: number }> = ({
  cx, cy, w, h, bottom, right, start = 0, end = INF, arrowAt = INF, bottomAt = 0, rightAt = 0,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const pulse = f >= arrowAt ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - arrowAt) / 40)) : 1;
  const arrow = ease(f, arrowAt, 14);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', border: `8px solid ${C.ink}`, borderRadius: 10, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy + h / 2 + 8, width: w, display: 'flex', justifyContent: 'center', opacity: ease(f, bottomAt, 10) }}>
        <div style={{ fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pulse})` }}>{bottom}</div>
      </div>
      {arrow > 0 && (
        <div style={{ position: 'absolute', left: cx - w / 2, top: cy + h / 2 - 4, width: w * arrow, height: 0 }}>
          <div style={{ position: 'absolute', left: 0, top: 22, width: '100%', height: 8, background: VIO, borderRadius: 4 }} />
          <div style={{ position: 'absolute', left: -4, top: 8, width: 0, height: 0, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', borderRight: `26px solid ${VIO}` }} />
          <div style={{ position: 'absolute', right: -4, top: 8, width: 0, height: 0, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', borderLeft: `26px solid ${VIO}` }} />
        </div>
      )}
      <div style={{ position: 'absolute', left: cx + w / 2 + 22, top: cy - 36, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, rightAt, 10) }}>{right}</div>
    </div>
  );
};

/** One square tile icon (primary fill, darker edge) with an optional ×N label to its right. */
const TileIcon: React.FC<{ x: number; y: number; size?: number; label?: React.ReactNode; start?: number; labelAt?: number; end?: number }> = ({ x, y, size = 120, label, start = 0, labelAt = start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ width: size, height: size, boxSizing: 'border-box', background: GRN, border: `7px solid ${GRN_D}`, borderRadius: 10, transform: `scale(${pop(f, start)})` }} />
      {label !== undefined && <div style={{ fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, labelAt, 8) }}>{label}</div>}
    </div>
  );
};

/** A tile-unit shape: cols × rows cells (primary 25 %, white gaps, one cell full colour). Bottom-left at (left, yb). */
const CELL = 40;
const TileGrid: React.FC<{ left: number; yb: number; cols: number; rows: number; cell?: number; start: number; end?: number; right?: string; under?: React.ReactNode; rightAt?: number; underAt?: number; hot?: boolean }> = ({
  left, yb, cols, rows, cell = CELL, start, end = INF, right, under, rightAt = start, underAt = start, hot = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = cols * cell, h = rows * cell;
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = r * cols + c;
    const hotCell = hot && r === rows - 1 && c === 0;
    cells.push(
      <div key={k} style={{ position: 'absolute', left: c * cell, top: r * cell, width: cell - 3, height: cell - 3, borderRadius: 4, background: hotCell ? GRN : 'rgba(12,194,129,0.25)', border: hotCell ? `3px solid ${GRN_D}` : 'none', boxSizing: 'border-box', opacity: ease(f, start + k * 1.5, 6), transform: `scale(${Math.min(1.1, pop(f, start + k * 1.5))})` }} />,
    );
  }
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left, top: yb - h, width: w, height: h }}>{cells}</div>
      {right !== undefined && <div style={{ position: 'absolute', left: left + w + 14, top: yb - h / 2 - 32, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, rightAt, 8) }}>{right}</div>}
      {under !== undefined && <div style={{ position: 'absolute', left: left + w / 2 - 150, top: yb + 8, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, underAt, 8) }}>{under}</div>}
    </div>
  );
};

/** A cols × rows demo grid whose top-left 2 × 2 block outlines, then merges into one bigger square. */
const MergeDemo: React.FC<{ x: number; y: number; cols: number; rows: number; cell: number; start: number; outlineAt: number; mergeAt: number; end?: number }> = ({ x, y, cols, rows, cell, start, outlineAt, mergeAt, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = ease(f, mergeAt, 22);
  const o = ease(f, outlineAt, 10);
  const g = 6;
  const step = cell + g;
  const bs = 2 * cell + g;
  const cs = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const inBlock = r < 2 && c < 2;
    cs.push(<div key={`${r}-${c}`} style={{ position: 'absolute', left: c * step, top: r * step, width: cell, height: cell, borderRadius: 6, background: 'rgba(12,194,129,0.3)', border: `3px solid ${GRN}`, boxSizing: 'border-box', opacity: inBlock ? 1 - 0.85 * m : 1 }} />);
  }
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cols * step, height: rows * step, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {cs}
      <div style={{ position: 'absolute', left: -8, top: -8, width: bs + 16, height: bs + 16, boxSizing: 'border-box', borderRadius: 10, border: `7px ${m > 0.5 ? 'solid' : 'dashed'} ${AMB}`, background: `rgba(12,194,129,${0.55 * m})`, opacity: o }} />
    </div>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, m6 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For a {mk(m2, 'whole number')} <V>n</V>, an {mk(m1, <><V>n</V> by 60</>)} rectangle is covered exactly by the {mk(m3, 'largest possible identical square tiles')} with {mk(m4, 'whole-number sides')}, and {mk(m5, 'exactly 10 tiles')} are used. What is the {mk(m6, <>sum of all possible values of <V>n</V></>)}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number }> = ({ x = 60, y = 150, w, sz = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      An <V>n</V> by 24 rectangle is covered by the largest possible square tiles, and exactly 4 tiles are used. What is the sum of all possible values of <V>n</V>?
    </div>
  );
};
const CHOICES = ['30', '180', '630', '750', '780'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the table (sol1-cases and variant-answer) ----------
const TX = { y: 100, x: 270, tile: 430, n: 850 };
const TY = (k: number) => 235 + k * 72;
const TableHead: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Label x={TX.y} y={160} center={false} start={start} color={VIO}><i>y</i></Label>
    <Label x={TX.x} y={160} center={false} start={start} color={VIO}><i>x</i></Label>
    <Label x={TX.tile} y={160} center={false} start={start} color={C.muted}>tile side</Label>
    <Label x={TX.n} y={160} center={false} start={start} color={VIO}><i>n</i></Label>
  </>
);
const Num: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, children }) => (
  <Label x={x} y={y} center={false} start={start} end={end} size={56} color={color} weight={900}>{children}</Label>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const pulse = wd(scene, 0, 'how');
  return (
    <>
      <RectFig cx={780} cy={420} w={750} h={500} bottom={<><V>n</V> <span style={{ color: VIO }}>?</span></>} right="60" arrowAt={pulse} bottomAt={0} rightAt={0} />
      <TileIcon x={1420} y={380} start={wd(scene, 0, 'giant')} label="× 10" labelAt={wd(scene, 0, 'ten')} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 1 - 0.45 * k;
  const cx = 780 - 360 * k, cy = 420 - 80 * k;
  const pulses = [wd(scene, 4, 'thirty'), wd(scene, 4, 'one'), wd(scene, 4, 'six'), wd(scene, 4, 'seven'), wd(scene, 4, 'seven', 1)];
  return (
    <>
      <RectFig cx={cx} cy={cy} w={750 * s} h={500 * s} bottom={<><V>n</V> <span style={{ color: VIO }}>?</span></>} right="60" />
      <TileIcon x={1420 - 1000 * k} y={380 + 190 * k} size={120 - 40 * k} label="× 10" />
      <QCard x={820} y={150} w={1040} m1={wd(scene, 1, 'by')} m2={wd(scene, 1, 'whole')} m3={wd(scene, 2, 'largest')} m4={wd(scene, 2, 'whole-number')} m5={wd(scene, 3, 'exactly')} m6={wd(scene, 3, 'sum')} />
      <ChoiceRow x={120} y={700} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} y={150} />
    <ChoiceRow x={60} y={400} size={48} />
    <Chip x={100} y={540} start={wd(scene, 0, 'means')} color={GRN} soft size={52}>tile side = biggest number dividing both <V>n</V> and 60</Chip>
    <Chip x={100} y={640} start={wd(scene, 1, 'greatest')} color={VIO} size={52}>= GCF(<i>n</i>, 60)</Chip>
    <Chip x={100} y={740} start={wd(scene, 1, 'find')} color={GRN} soft size={52}>goal: every <V>n</V> with exactly 10 tiles → add them</Chip>
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} y={140} />
    <ChoiceRow x={60} y={520} size={48} />
    <RectFig cx={240} cy={685} w={250} h={165} bottom={<><V>n</V> <span style={{ color: VIO }}>?</span></>} right="60" />
    <TileIcon x={560} y={640} size={70} label="× 10" />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: setup ----------
const Brace: React.FC<{ x: number; y: number; len: number; vertical: boolean; start: number }> = ({ x, y, len, vertical, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (f < start) return null;
  return vertical ? (
    <div style={{ position: 'absolute', left: x, top: y, width: 26, height: len * p, borderRight: `8px solid ${VIO}`, borderTop: `8px solid ${VIO}`, borderBottom: `8px solid ${VIO}`, borderRadius: '0 16px 16px 0', boxSizing: 'border-box' }} />
  ) : (
    <div style={{ position: 'absolute', left: x, top: y, width: len * p, height: 26, borderBottom: `8px solid ${VIO}`, borderLeft: `8px solid ${VIO}`, borderRight: `8px solid ${VIO}`, borderRadius: '0 0 16px 16px', boxSizing: 'border-box' }} />
  );
};
const GhostTile: React.FC<{ x: number; y: number; w: number; h: number; solid?: boolean; start: number; children?: React.ReactNode }> = ({ x, y, w, h, solid = false, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 8, border: solid ? `6px solid ${GRN_D}` : `5px dashed ${MET}`, background: solid ? GRN : 'transparent', opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: MET, letterSpacing: 4 }}>{children}</div>
  );
};
const Setup: SceneComponent = ({ scene }) => {
  const RX = 300, RY = 230, RW = 600, RH = 400, T1 = 100;
  const demo = wd(scene, 3, 'both');
  return (
    <>
      {/* generic sketch: one tile, then dotted row and column; no grid */}
      <div style={{ position: 'absolute', left: RX, top: RY, width: RW, height: RH, boxSizing: 'border-box', border: `8px solid ${C.ink}`, borderRadius: 10, background: '#fff' }} />
      <GhostTile x={RX + 8} y={RY + RH - T1 - 8} w={T1} h={T1} solid start={0} />
      <GhostTile x={RX + 8 + T1} y={RY + RH - T1 - 8} w={T1} h={T1} start={0} />
      <GhostTile x={RX + 8 + 2 * T1} y={RY + RH - T1 - 8} w={2 * T1} h={T1} start={0}>···</GhostTile>
      <GhostTile x={RX + 8 + 4 * T1} y={RY + RH - T1 - 8} w={T1 - 16} h={T1} start={0} />
      <GhostTile x={RX + RW - T1 + 8 - 16} y={RY + 8 + 0} w={T1 - 8} h={T1} start={0} />
      <GhostTile x={RX + RW - T1 + 8 - 16} y={RY + 8 + T1 + 0} w={T1 - 8} h={2 * T1 - 16} start={0}>⋮</GhostTile>
      <Brace x={RX + RW + 16} y={RY} len={RH} vertical start={wd(scene, 0, 'y')} />
      <Label x={RX + RW + 60} y={RY + RH / 2 - 62} center={false} start={wd(scene, 0, 'y')} color={VIO}><i>y</i> tiles</Label>
      <Label x={RX + RW + 60} y={RY + RH / 2 - 4} center={false} start={wd(scene, 0, 'sixty')} color={C.muted}>along 60</Label>
      <Brace x={RX} y={RY + RH + 14} len={RW} vertical={false} start={wd(scene, 0, 'x')} />
      <Label x={RX + RW / 2} y={RY + RH + 58} start={wd(scene, 0, 'x')} color={VIO}><i>x</i> tiles along <i>n</i></Label>
      {/* right panel */}
      <EqSplit x={1280} y={200} parts={[[T`${X_} \times`, wd(scene, 1, 'x')], [T`${Y_} =`, wd(scene, 1, 'y')], [T`10`, wd(scene, 1, 'ten', 1)]]} size={68} />
      <Label x={1280} y={330} center={false} w={580} start={wd(scene, 2, 'x')} end={INF}><V>x</V> and <V>y</V> share no factor except 1</Label>
      <Label x={1280} y={500} center={false} start={wd(scene, 3, 'both')} color={AMB}>both even</Label>
      <MergeDemo x={1290} y={580} cols={4} rows={2} cell={70} start={demo} outlineAt={wd(scene, 3, 'two')} mergeAt={wd(scene, 3, 'makes')} />
    </>
  );
};

// ---------- solution 1: cases ----------
const SH = [
  { y: 1, x: 10, left: 100, side: 60, n: 600 },
  { y: 2, x: 5, left: 700, side: 30, n: 150 },
  { y: 5, x: 2, left: 1100, side: 12, n: 24 },
  { y: 10, x: 1, left: 1500, side: 6, n: 6 },
];
const Cases: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const pairs = sq(scene, 0, ['one', 'ten', 'two', 'five', 'five', 'two', 'ten', 'one'], ['as']);
  const rowStart = [L2, wd(scene, 4, 'next'), wd(scene, 6, 'when'), wd(scene, 7, 'when')];
  const tileAt = [wd(scene, 2, 'sixty', 1), wd(scene, 4, 'thirty'), wd(scene, 6, 'twelve'), wd(scene, 7, 'six')];
  // n parts: [text-before-answer, time], [answer, time]
  const nP: [number, number, number][] = [
    [wd(scene, 3, 'ten'), wd(scene, 3, 'sixty'), wd(scene, 3, 'six')],
    [wd(scene, 5, 'five', 1), wd(scene, 5, 'thirty'), wd(scene, 5, 'one')],
    [wd(scene, 6, 'two', 1), wd(scene, 6, 'twelve', 1), wd(scene, 6, 'twenty-four')],
    [wd(scene, 7, 'one'), wd(scene, 7, 'just'), wd(scene, 7, 'six', 1)],
  ];
  const tileTex = ['60 \\div 1 =', '60 \\div 2 =', '60 \\div 5 =', '60 \\div 10 ='];
  const tileVal = ['60', '30', '12', '6'];
  const nTex = [['n = 10 \\times', '60 ='], ['n = 5 \\times', '30 ='], ['n = 2 \\times', '12 ='], ['n = 1 \\times', '6 =']];
  const nVal = ['600', '150', '24', '6'];
  return (
    <>
      <TableHead start={0} />
      {SH.map((r, k) => (
        <div key={k}>
          <Num x={TX.y} y={TY(k)} start={pairs[2 * k]}>{r.y}</Num>
          <Num x={TX.x} y={TY(k)} start={pairs[2 * k + 1]}>{r.x}</Num>
          <EqSplit x={TX.tile} y={TY(k)} size={56} parts={[[tileTex[k], Math.min(rowStart[k], tileAt[k] - 14)], [tileVal[k], tileAt[k]]]} />
          <EqSplit x={TX.n} y={TY(k)} size={56} parts={[[nTex[k][0], nP[k][0]], [nTex[k][1], nP[k][1]], [nVal[k], nP[k][2]]]} />
        </div>
      ))}
      {/* the check: no shared factor */}
      {SH.map((_, k) => (
        <Label key={k} x={1310} y={TY(k)} center={false} size={56} color={OK} weight={900} start={at(scene, 1, 0.5) + k * 5} end={L2}>✓</Label>
      ))}
      <Label x={1390} y={TY(0) + 60} center={false} w={470} color={OK} start={wd(scene, 1, 'no')} end={L2}>no shared factor bigger than 1</Label>
      <Label x={1390} y={TY(0) + 200} center={false} size={48} color={OK} weight={900} start={wd(scene, 1, 'four')} end={L2}>4 splits</Label>
      {SH.map((r, k) => (
        <TileGrid key={k} left={r.left} yb={740} cols={r.x} rows={r.y} start={tileAt[k]} right="60" rightAt={tileAt[k]} under={<>n = {r.n}</>} underAt={nP[k][2]} />
      ))}
      <Label x={1730} y={650} start={wd(scene, 2, 'one')} color={C.muted} size={48}>not to scale</Label>
    </>
  );
};

// ---------- solution 1: sum ----------
const NChips: React.FC<{ y?: number; dim?: number[]; start?: number }> = ({ y = 170, dim = [], start = 0 }) => {
  const f = useCurrentFrame();
  const xs = [480, 720, 1000, 1300];
  const vs = ['6', '24', '150', '600'];
  return (
    <>
      {vs.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: xs[i], top: y, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 10) * (dim.includes(i) ? 0.22 : 1) }}>{v}</div>
      ))}
    </>
  );
};
const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const e = lineEnd(scene, 3);
  const eAt = wd(scene, 3, 'e');
  const s2 = sq(scene, 2, ['thirty', 'seven']);
  return (
    <>
      <NChips start={0} />
      <EqSplit x={560} y={300} size={68} parts={[[T`6 +`, wd(scene, 0, 'six')], [T`24 =`, wd(scene, 0, 'plus')], [T`30`, wd(scene, 0, 'is')]]} />
      <EqSplit x={560} y={410} size={68} parts={[[T`150 +`, wd(scene, 1, 'one')], [T`600 =`, wd(scene, 1, 'six')], [T`750`, wd(scene, 1, 'seven')]]} />
      <EqSplit x={560} y={540} size={72} end={L4} parts={[[T`30 +`, s2[0]], [T`750 =`, s2[1]], [T`?`, wd(scene, 2, 'sum')]]} />
      <EqSplit x={560} y={540} size={72} parts={[[T`30 + 750 =`, L4], [T`780`, wd(scene, 3, 'seven')]]} lastColor={OK} />
      {f >= L4 && <Confetti x={1450} y={430} start={e} seed={4} />}
      <Badge x={1450} y={430} value="780" start={e} />
      <ChoiceRow x={300} y={720} size={52} greenAt={Math.max(eAt, e - 6)} />
      <Chime start={e} />
    </>
  );
};

// ---------- solution 2 ----------
const Outline: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `8px solid ${C.ink}`, borderRadius: 10, background: '#fff', opacity: ease(f, start, 10) }} />;
};
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5), L8 = at(scene, 8), L9 = at(scene, 9);
  const w = (i: number, t: string, nth = 0, off = 0) => wd(scene, i, t, nth, off);
  const dv = sq(scene, 4, ['six', 'twelve', 'thirty', 'sixty'], ['multiples', 'of', 'six']);
  const gcf = [T`\text{GCF}(6, 60) = 6`, T`\text{GCF}(24, 60) = 12`, T`\text{GCF}(150, 60) = 30`, T`\text{GCF}(600, 60) = 60`];
  return (
    <>
      <Win from={0} to={L5}>
        <TileIcon x={1380} y={200} size={120} start={w(0, 'call')} label={<><V>d</V> × <V>d</V></>} labelAt={w(0, 'd', 1)} />
        <Label x={1500} y={350} start={w(0, 'ten')} color={GRN} weight={900} size={64}>× 10</Label>
        <Outline x={1380} y={470} w={380} h={220} start={w(0, 'cover')} />
        <Label x={1570} y={710} start={w(0, 'cover')}><V>n</V> by 60</Label>
        <EqSplit x={100} y={190} size={64} parts={[[T`60${N_} =`, w(1, 'sixty')], [T`10${D_}^2`, w(1, 'ten')]]} />
        <Label x={100} y={282} center={false} start={w(1, 'divide')} color={C.muted}>÷ 10 on both sides</Label>
        <EqSplit x={100} y={350} size={64} parts={[[T`6${N_} =`, w(1, 'six')], [T`${D_}^2`, w(1, 'd', 1)]]} />
        <EqSplit x={100} y={470} size={64} parts={[[<span key="a"><V>d</V>² is a multiple of</span>, w(2, 'multiple')], [W('2'), w(2, 'two')], [W('and of'), w(2, 'and')], [W('3'), w(2, 'three')]]} />
        <EqSplit x={100} y={570} size={64} parts={[[<span key="b"><V>d</V> is a multiple of</span>, w(2, 'means')], [W('6'), w(2, 'six')]]} lastColor={OK} />
        <Label x={100} y={670} center={false} start={w(3, 'divide')}><V>d</V> must divide 60</Label>
        {dv.map((t, i) => (
          <Chip key={i} x={100 + i * 190} y={760} start={t} color={OK} size={52}>{[6, 12, 30, 60][i]}</Chip>
        ))}
      </Win>
      <Win from={L5} to={L8}>
        <EqSplit x={100} y={170} size={68} parts={[[T`${N_} = \dfrac{${D_}^2}{6}`, w(5, 'n')]]} />
        <EqSplit x={100} y={370} size={68} parts={[[T`\dfrac{36}{6} =`, w(5, 'thirty-six')], [T`6`, w(5, 'is', 1)]]} />
        <EqSplit x={100} y={590} size={68} parts={[[T`\dfrac{144}{6} =`, w(6, 'one')], [T`24`, w(6, 'twenty-four')]]} />
        <EqSplit x={1000} y={370} size={68} parts={[[T`\dfrac{900}{6} =`, w(7, 'nine')], [T`150`, w(7, 'one', 0)]]} />
        <EqSplit x={1000} y={590} size={68} parts={[[T`\dfrac{3600}{6} =`, w(7, 'three')], [T`600`, w(7, 'six', 1)]]} />
      </Win>
      <Win from={L8} to={L9}>
        <Chip x={100} y={190} start={w(8, 'same')} color={OK} size={56}>✓ 6, 24, 150, 600 — same as Solution 1</Chip>
        {gcf.map((g, i) => (
          <Eq key={i} x={100 + (i % 2) * 900} y={360 + Math.floor(i / 2) * 120} start={w(8, 'greatest', 0, 6 + i * 8)} tex={g} size={60} />
        ))}
      </Win>
      <Win from={L9} to={INF}>
        <Label x={960} y={260} start={at(scene, 9)} size={72} weight={900}>When to use it</Label>
        <Chip x={960} y={400} center start={w(9, 'when', 1)} color={GRN} soft size={56}>tile count given → area equation → every tile size</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const ChoiceTag: React.FC<{ x: number; y: number; letter: string; value: string; start: number; strikeAt?: number }> = ({ x, y, letter, value, start, strikeAt = INF }) => (
  <>
    <Label x={x} y={y} center={false} start={start} size={56} weight={900}>
      <span style={{ background: C.card, border: `4px solid ${RED}`, borderRadius: 18, padding: '4px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        <span style={{ color: C.muted, marginRight: 14 }}>{letter}</span>{value}
      </span>
    </Label>
    <Strike x={x - 4} y={y + 30} w={220} start={strikeAt} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, nth = 0, off = 0) => wd(scene, i, t, nth, off);
  const B0 = 0, C0 = at(scene, 3), A0 = at(scene, 5), D0 = at(scene, 7);
  const leaveB = w(1, 'leaves'), leaveC = w(4, 'leaves'), keepA = w(5, 'smaller'), keepD = w(7, 'bigger');
  const dim: number[] = [];
  if (f >= leaveB && f < C0) dim.push(3);
  if (f >= leaveC && f < A0) dim.push(2);
  if (f >= keepA && f < D0) dim.push(2, 3);
  if (f >= keepD) dim.push(0, 1);
  const showDiv = f >= w(5, 'sixty');
  const tag = (x: number, s: number, e: number, t: string) => <Label x={x} y={262} start={s} end={e} color={RED} size={48}>{t}</Label>;
  return (
    <>
      <NChips y={160} dim={dim} />
      {tag(1300, leaveB, C0, 'left out')}
      {tag(1000, leaveC, A0, 'left out')}
      {showDiv && <div style={{ position: 'absolute', left: 858, top: 150, height: 120, borderLeft: `7px dashed ${MET}` }} />}
      {showDiv && <Label x={860} y={262} start={w(5, 'sixty')} color={C.muted}>60</Label>}
      {/* B */}
      <Win from={B0} to={C0}>
        <Card x={100} y={350} w={1720} h={440} start={B0} end={C0} />
        <ChoiceTag x={150} y={380} letter="B" value="180" start={w(0, 'choice')} strikeAt={w(1, 'six')} />
        <EqSplit x={150} y={480} size={64} parts={[[T`6 + 24 + 150 =`, w(0, 'six')], [T`180`, w(0, 'fifty', 0, 14)]]} />
        <TileGrid left={150} yb={690} cols={10} rows={1} cell={56} start={w(2, 'each')} right="60 × 60 tiles" under={<>10 in a row</>} underAt={w(2, 'ten')} hot />
      </Win>
      {/* C */}
      <Win from={C0} to={A0}>
        <Card x={100} y={350} w={1720} h={440} start={C0} end={A0} />
        <ChoiceTag x={150} y={380} letter="C" value="630" start={w(3, 'choice')} strikeAt={w(4, 'one')} />
        <EqSplit x={150} y={480} size={64} parts={[[T`6 + 24 + 600 =`, w(3, 'six', 1)], [T`630`, w(3, 'thirty')]]} />
        <TileGrid left={150} yb={720} cols={5} rows={2} cell={56} start={w(4, 'case')} right="30 × 30 tiles" rightAt={w(4, 'thirty')} />
      </Win>
      {/* A */}
      <Win from={A0} to={D0}>
        <Card x={100} y={350} w={1720} h={300} start={A0} end={D0} />
        <ChoiceTag x={150} y={380} letter="A" value="30" start={w(5, 'choice')} strikeAt={w(6, 'six')} />
        <EqSplit x={150} y={500} size={64} parts={[[T`6 +`, w(6, 'six')], [T`24 =`, w(6, 'plus')], [T`30`, w(6, 'twenty-four', 0, 14)]]} />
      </Win>
      {/* D */}
      <Win from={D0} to={INF}>
        <Card x={100} y={350} w={1720} h={300} start={D0} />
        <ChoiceTag x={150} y={380} letter="D" value="750" start={w(7, 'choice')} strikeAt={w(7, 'bigger', 0, 20)} />
        <EqSplit x={150} y={500} size={64} parts={[[T`150 +`, w(7, 'bigger')], [T`600 =`, w(7, 'bigger', 0, 10)], [T`750`, w(7, 'than', 0, 8)]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <RectFig cx={760} cy={430} w={640} h={420} bottom={<><V>n</V> <span style={{ color: VIO }}>?</span></>} right="24" bottomAt={wd(scene, 0, 'n')} rightAt={wd(scene, 0, 'twenty-four')} />
    <Chip x={760} y={720} center start={wd(scene, 0, 'largest')} color={VIO} soft size={52}>largest possible square tiles</Chip>
    <TileIcon x={1330} y={380} start={wd(scene, 1, 'four')} label="× 4" />
    <Chip x={1330} y={560} start={wd(scene, 1, 'sum')} color={GRN} soft size={56}>Sum of all <V>n</V>?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1300} y={140} />
    <RectFig cx={300} cy={600} w={360} h={230} bottom={<><V>n</V> <span style={{ color: VIO }}>?</span></>} right="24" />
    <TileIcon x={690} y={560} size={70} label="× 4" />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const e = lineEnd(scene, 5);
  const w = (i: number, t: string, nth = 0, off = 0) => wd(scene, i, t, nth, off);
  const pr = sq(scene, 0, ['one', 'four', 'two', 'two', 'four', 'one'], ['as']);
  const bad = w(1, 'fails');
  return (
    <>
      <TableHead start={0} />
      <Num x={TX.y} y={TY(0)} start={pr[0]}>1</Num>
      <Num x={TX.x} y={TY(0)} start={pr[1]}>4</Num>
      <Num x={TX.y} y={TY(1)} start={pr[2]} color={C.ink}>2</Num>
      <Num x={TX.x} y={TY(1)} start={pr[3]}>2</Num>
      <Num x={TX.y} y={TY(2)} start={pr[4]}>4</Num>
      <Num x={TX.x} y={TY(2)} start={pr[5]}>1</Num>
      {/* red struck row (2, 2) */}
      <Label x={TX.tile} y={TY(1)} center={false} size={52} color={RED} start={bad}>both even → they merge</Label>
      <Strike x={TX.y - 10} y={TY(1) + 34} w={260} start={bad} />
      <MergeDemo x={1390} y={260} cols={2} rows={2} cell={90} start={w(1, 'those')} outlineAt={w(1, 'those')} mergeAt={w(1, 'make')} end={L2} />
      <Label x={1480} y={520} start={w(1, 'bigger')} end={L2} color={AMB}>one bigger square</Label>
      {/* y = 1 */}
      <EqSplit x={TX.tile} y={TY(0)} size={56} parts={[[T`24 \div 1 =`, w(2, 'tile')], [T`24`, w(2, 'twenty-four')]]} />
      <EqSplit x={TX.n} y={TY(0)} size={56} parts={[[T`n = 4 \times`, w(2, 'four')], [T`24 =`, w(2, 'twenty-four', 1)], [T`96`, w(2, 'ninety-six')]]} />
      <TileGrid left={140} yb={740} cols={4} rows={1} cell={56} start={w(2, 'twenty-four')} right="24" under={<>n = 96</>} underAt={w(2, 'ninety-six')} />
      {/* y = 4 */}
      <EqSplit x={TX.tile} y={TY(2)} size={56} parts={[[T`24 \div 4 =`, w(3, 'tile')], [T`6`, w(3, 'six')]]} />
      <EqSplit x={TX.n} y={TY(2)} size={56} parts={[[T`n = 1 \times 6 =`, w(3, 'just')], [T`6`, w(3, 'six', 1)]]} />
      <TileGrid left={700} yb={740} cols={1} rows={4} cell={56} start={w(3, 'six')} right="24" under={<>n = 6</>} underAt={w(3, 'six', 1)} />
      <Label x={960} y={790} start={w(2, 'twenty-four')} color={C.muted}>not to scale</Label>
      {/* sum */}
      <EqSplit x={1000} y={600} size={72} parts={[[T`96 +`, w(4, 'ninety-six')], [T`6 =`, w(4, 'six')], [T`?`, w(4, 'sum')]]} end={at(scene, 5)} />
      <EqSplit x={1000} y={600} size={72} parts={[[T`96 + 6 =`, at(scene, 5)], [T`102`, w(5, 'one')]]} lastColor={OK} />
      <Confetti x={1640} y={400} start={e} seed={7} />
      <Badge x={1640} y={400} value="102" start={e} />
      <Chime start={e} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} w={1500} start={wd(scene, 0, 'split')} end={L2} size={72} weight={900}>Split the tile count into two factors</Label>
      <Label x={960} y={340} w={1500} start={wd(scene, 0, 'whose')} end={L2} size={64} weight={800} color={C.muted}>whose only common factor is 1</Label>
      <Chip x={960} y={500} center start={wd(scene, 0, 'one')} end={L2} color={GRN} size={62}>x × y = tile count</Chip>
      <Label x={960} y={240} start={wd(scene, 1, 'turn')} end={L3 + 400} size={72} weight={900} color={GRN}>Each split → a tile size → a length <V>n</V></Label>
      <Chip x={960} y={420} center start={wd(scene, 1, 'then')} end={L3 + 400} color={VIO} soft size={64}>Add every <V>n</V></Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep stepping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-setup': Setup,
  'sol1-cases': Cases,
  'sol1-sum': Sum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the n-by-60 rectangle, no grid, one tile ×10. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Every', 'Length,', <span key="u" style={{ color: RED }}>Added?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 460, height: 290, boxSizing: 'border-box', border: `10px solid ${C.ink}`, borderRadius: 12, background: '#fff', boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }} />
        <div style={{ fontSize: 84, fontWeight: 900 }}>60</div>
      </div>
      <div style={{ fontSize: 84, fontWeight: 900, marginLeft: -76 }}>
        <span style={{ color: VIO, fontStyle: 'italic' }}>n</span> = <span style={{ color: VIO }}>?</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 96, height: 96, boxSizing: 'border-box', background: GRN, border: `8px solid ${GRN_D}`, borderRadius: 12 }} />
        <div style={{ fontSize: 84, fontWeight: 900 }}>× 10</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
