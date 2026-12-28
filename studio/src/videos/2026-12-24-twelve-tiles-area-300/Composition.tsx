import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-twelve-tiles-area-300';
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const X_ = vc('x');
const Y_ = vc('y');

// ---------- building blocks ----------
/** [KaTeX string or node, start frame, end frame (then it leaves the row)] */
type Part = [string | React.ReactNode, number, number?];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, gone = INF], i) => f >= gone ? null : (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t.replace(/(\+|\\times|\\div|=)$/, '$1{}')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
/** The rectangle outline (sides never labelled), its area inside or to its right; `walkAt`: a dot walks once around it. */
const RectFig: React.FC<{ cx: number; cy: number; w: number; area?: number; areaAt?: number; beside?: boolean; walkAt?: number; walkDur?: number }> = ({ cx, cy, w, area = 300, areaAt = 0, beside = false, walkAt = INF, walkDur = 60 }) => {
  const f = useCurrentFrame();
  const h = (w * 4) / 7;
  const len = 2 * (w + h);
  const d = len * Math.min(1, Math.max(0, (f - walkAt) / walkDur));
  const [px, py] = d <= w ? [d, 0] : d <= w + h ? [w, d - w] : d <= 2 * w + h ? [2 * w + h - d, h] : [0, len - d];
  return (
    <>
      <svg style={{ position: 'absolute', left: cx - w / 2 - 40, top: cy - h / 2 - 40, overflow: 'visible' }} width={w + 80} height={h + 80} viewBox={`-40 -40 ${w + 80} ${h + 80}`}>
        <rect width={w} height={h} rx={4} fill="#fff" stroke={C.ink} strokeWidth={8} />
        {f >= walkAt && <path d={`M0 0 H${w} V${h} H0 Z`} fill="none" stroke={VIO} strokeWidth={14} strokeLinejoin="round" strokeDasharray={`${d} ${len + 40}`} />}
        {f >= walkAt && <circle cx={px} cy={py} r={20} fill={VIO} stroke="#fff" strokeWidth={5} />}
      </svg>
      <div style={{ position: 'absolute', left: beside ? cx + w / 2 + 30 : cx, top: cy - 34, transform: beside ? undefined : 'translateX(-50%)', fontSize: 50, lineHeight: '68px', fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, areaAt, 10) }}>area = {area} cm²</div>
    </>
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

/** cols × rows small tiles, bottom-left at (left, yb). `merge`: every n × n block is outlined, then becomes one bigger tile. `pair`: one bottom side and one right side light up. */
const TileGrid: React.FC<{ left: number; yb: number; cols: number; rows: number; cell: number; start: number; end?: number; right?: string; under?: string; rightAt?: number; underAt?: number; merge?: { n: number; outlineAt: number; at: number }; pairAt?: number }> = ({
  left, yb, cols, rows, cell, start, end = INF, right, under, rightAt = start, underAt = start, merge, pairAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = cols * cell, h = rows * cell;
  const m = merge ? ease(f, merge.at, 22) : 0;
  const B = merge ? merge.n * cell : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left, top: yb - h, width: w, height: h }}>
        {range(cols * rows).map((k) => (
          <div key={k} style={{ position: 'absolute', left: (k % cols) * cell + 2, top: Math.floor(k / cols) * cell + 2, width: cell - 4, height: cell - 4, borderRadius: 4, background: 'rgba(12,194,129,0.3)', border: `3px solid ${GRN}`, boxSizing: 'border-box', opacity: ease(f, start + k * 1.5, 6) * (1 - m) }} />
        ))}
        {merge && range((cols * rows) / merge.n ** 2).map((k) => (
          <div key={k} style={{ position: 'absolute', left: (k % (cols / merge.n)) * B + 1, top: Math.floor(k / (cols / merge.n)) * B + 1, width: B - 2, height: B - 2, boxSizing: 'border-box', borderRadius: 8, border: `6px ${m > 0.5 ? 'solid' : 'dashed'} ${AMB}`, background: `rgba(12,194,129,${0.6 * m})`, opacity: ease(f, merge.outlineAt, 10) }} />
        ))}
        <div style={{ position: 'absolute', left: 0, top: h, width: w * ease(f, pairAt, 14), height: 10, background: VIO }} />
        <div style={{ position: 'absolute', left: w, bottom: 0, width: 10, height: h * ease(f, pairAt, 14), background: VIO }} />
      </div>
      {right !== undefined && <div style={{ position: 'absolute', left: left + w + 20, top: yb - h / 2 - 36, lineHeight: '72px', fontSize: 52, fontWeight: 900, opacity: ease(f, rightAt, 8) }}>{right}</div>}
      {under !== undefined && <div style={{ position: 'absolute', left, top: yb + 10, width: w, textAlign: 'center', lineHeight: '64px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, underAt, 8) }}>{under}</div>}
    </div>
  );
};

// ---------- question card and the five choices ----------
/** Highlight sweep with a constant font weight (lib `Mark` changes it, which re-wraps this long card). */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => <Hl on={on}>{children}</Hl>;
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 150, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, textWrap: 'pretty', ...fadeUp(f, 0, 8) }}>
      A rectangle with {mk(m1, 'whole-number sides')} has {mk(m2, 'area 300 square cm')}. It is covered exactly by {mk(m3, '12 identical square tiles')}, and these are the {mk(m4, 'largest square tiles')} with whole-number sides that can cover it exactly. What is the {mk(m5, 'greatest possible perimeter')}, in cm?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; m?: number }> = ({ x = 60, y = 150, w, m = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, textWrap: 'pretty', ...fadeUp(f, 0, 8) }}>
      A rectangle with whole-number sides has area 162 square cm. It takes exactly 18 of its largest square tiles. What is the <u>{mk(m, 'smallest')}</u> possible perimeter, in cm?
    </div>
  );
};
const CHOICES = ['35', '65', '70', '80', '130'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; struck?: number[]; start?: number }> = ({ x, y, pulses = [], greenAt = INF, struck = [], start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const cut = ease(f, struck[i] ?? INF, 12);
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : cut > 0 ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
            <div style={{ position: 'absolute', left: 12, top: '46%', width: `calc((100% - 24px) * ${cut})`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- the table (sol1-cases and variant-answer) ----------
const TX = { grid: 100, sides: 370, sum: 690, per: 1160 };
const TableHead: React.FC<{ y: number }> = ({ y }) => (
  <>
    <Label x={TX.grid} y={y} center={false} start={0} color={GRN_D}>grid</Label>
    <Label x={TX.sides} y={y} center={false} start={0} color={C.muted}>sides</Label>
    <Label x={TX.sum} y={y} center={false} start={0} color={C.muted}>sum</Label>
    <Label x={TX.per} y={y} center={false} start={0} color={C.muted}>perimeter</Label>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <RectFig cx={680} cy={450} w={700} areaAt={INF} walkAt={wd(scene, 0, 'how')} walkDur={64} />
    <TileIcon x={1240} y={390} label="× 12" />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const w = (i: number, t: string, nth = 0) => wd(scene, i, t, nth);
  return (
    <>
      <RectFig cx={680 - 260 * k} cy={450 - 110 * k} w={700 - 80 * k} areaAt={w(1, 'area')} />
      <TileIcon x={1240 - 960 * k} y={390 + 170 * k} size={120 - 10 * k} label="× 12" />
      <QCard x={800} y={150} w={1060} m1={w(1, 'whole-number')} m2={w(1, 'area')} m3={w(2, 'twelve')} m4={w(3, 'largest')} m5={w(4, 'greatest')} />
      <ChoiceRow x={330} y={730} pulses={[w(5, 'thirty-five'), w(5, 'sixty-five'), w(5, 'seventy'), w(5, 'eighty'), w(5, 'one')]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={140} />
    <ChoiceRow x={60} y={560} />
    <RectFig cx={1590} cy={300} w={480} walkAt={wd(scene, 2, 'longest')} walkDur={46} />
    <TileIcon x={1470} y={480} size={80} label="× 12" />
    <Chip x={1580} y={590} center start={wd(scene, 2, 'longest')} color={VIO}>longest trip around?</Chip>
    <Chip x={60} y={735} start={wd(scene, 0, 'means')} color={GRN_D} soft>tile side = biggest number dividing both sides</Chip>
    <Chip x={1380} y={735} start={wd(scene, 1, 'greatest')} color={GRN_D}>= their GCF</Chip>
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={140} />
    <ChoiceRow x={60} y={545} />
    <RectFig cx={190} cy={750} w={220} beside />
    <TileIcon x={790} y={710} size={80} label="× 12" />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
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
  const w = (i: number, t: string, nth = 0) => wd(scene, i, t, nth);
  const L2 = at(scene, 2);
  const RX = 160, RY = 220, RW = 600, RH = 400, T1 = 100;
  const sk = w(2, 'rectangle');
  return (
    <>
      {/* one tile */}
      <Win to={L2}>
        <div style={{ position: 'absolute', left: 340, top: 260, width: 300, height: 300, boxSizing: 'border-box', background: GRN, border: `9px solid ${GRN_D}`, borderRadius: 14 }} />
        <Label x={490} y={376} start={w(0, 'twenty-five', 1)} size={56} color="#fff" weight={900}>area 25</Label>
        <Label x={490} y={570} start={w(1, 'five', 2)} size={64} weight={900}>5</Label>
        <Label x={664} y={372} center={false} start={w(1, 'five', 2)} size={64} weight={900}>5</Label>
      </Win>
      {/* generic sketch: one tile, then a dashed row and column; no countable grid */}
      <Win from={sk}>
        <div style={{ position: 'absolute', left: RX, top: RY, width: RW, height: RH, boxSizing: 'border-box', border: `8px solid ${C.ink}`, borderRadius: 10, background: '#fff' }} />
        <GhostTile x={RX + 8} y={RY + RH - T1 - 8} w={T1} h={T1} solid start={sk} />
        <GhostTile x={RX + 8 + T1} y={RY + RH - T1 - 8} w={T1} h={T1} start={sk} />
        <GhostTile x={RX + 8 + 2 * T1} y={RY + RH - T1 - 8} w={2 * T1 + 84} h={T1} start={sk}>···</GhostTile>
        <GhostTile x={RX + RW - T1 - 8} y={RY + RH - T1 - 8} w={T1} h={T1} start={sk} />
        <GhostTile x={RX + RW - T1 - 8} y={RY + 8} w={T1} h={T1} start={sk} />
        <GhostTile x={RX + RW - T1 - 8} y={RY + 8 + T1} w={T1} h={2 * T1 - 16} start={sk}>⋮</GhostTile>
        <Brace x={RX + RW + 16} y={RY} len={RH} vertical start={w(2, 'y')} />
        <Label x={RX + RW + 60} y={RY + RH / 2 - 30} center={false} start={w(2, 'y')} color={VIO} size={52}><i>y</i> tiles</Label>
        <Brace x={RX} y={RY + RH + 14} len={RW} vertical={false} start={w(2, 'x')} />
        <Label x={RX + RW / 2} y={RY + RH + 52} start={w(2, 'x')} color={VIO} size={52}><i>x</i> tiles</Label>
      </Win>
      {/* right panel */}
      <EqSplit x={1130} y={150} size={64} parts={[[T`300 \div`, w(0, 'three')], [T`12 =`, w(0, 'twelve')], [T`25`, w(0, 'twenty-five')]]} />
      <EqSplit x={1130} y={245} size={64} parts={[[T`5 \times`, w(1, 'five')], [T`5 =`, w(1, 'five', 1)], [T`25`, w(1, 'twenty-five')]]} />
      <EqSplit x={1130} y={340} size={64} parts={[[T`${X_} \times`, w(2, 'x', 1)], [T`${Y_} =`, w(2, 'y', 1)], [T`12`, w(2, 'twelve', 1)]]} />
      <Label x={1130} y={450} center={false} w={740} size={52} start={w(3, 'x')}><V>x</V> and <V>y</V> share no common factor except 1</Label>
      <Label x={1130} y={600} center={false} start={w(4, 'both')} color={RED} size={52}>both even?</Label>
      <TileGrid left={1130} yb={830} cols={4} rows={2} cell={74} start={w(4, 'both')} merge={{ n: 2, outlineAt: w(4, 'every'), at: w(4, 'makes') }} />
      <Label x={1470} y={722} center={false} start={w(4, 'bigger')} color={RED}>bigger tiles!</Label>
    </>
  );
};

// ---------- solution 1: cases ----------
const Cases: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, nth = 0) => wd(scene, i, t, nth);
  const TY = [210, 295, 380];
  const L5 = at(scene, 5), L6 = at(scene, 6);
  const e = lineEnd(scene, 6);
  const ans = w(6, 'one');
  const bad = w(1, 'fails');
  return (
    <>
      <TableHead y={140} />
      <EqSplit x={TX.grid} y={TY[0]} size={56} parts={[[T`1 \times`, w(0, 'one')], [T`12`, w(0, 'twelve', 1)]]} />
      <EqSplit x={TX.grid} y={TY[1]} size={56} parts={[[T`2 \times`, w(0, 'two')], [T`6`, w(0, 'six')]]} />
      <EqSplit x={TX.grid} y={TY[2]} size={56} parts={[[T`3 \times`, w(0, 'three')], [T`4`, w(0, 'four')]]} />
      {/* 2 × 6 */}
      <Strike x={TX.grid - 12} y={TY[1] + 36} w={190} start={bad} />
      <Label x={TX.sides} y={TY[1] + 8} center={false} start={w(1, 'both')} color={RED}>both even: tiles merge into bigger ones</Label>
      <TileGrid left={110} yb={770} cols={6} rows={2} cell={54} start={w(1, 'two')} merge={{ n: 2, outlineAt: w(1, 'those'), at: w(1, 'merge') }} under="3 bigger tiles" underAt={w(1, 'three')} />
      {/* 3 × 4 */}
      <TileGrid left={640} yb={770} cols={4} rows={3} cell={54} start={w(2, 'three')} right="15" rightAt={w(2, 'fifteen')} under="20" underAt={w(2, 'twenty')} />
      <EqSplit x={100} y={485} size={56} end={at(scene, 4)} parts={[[T`3 \times 5 =`, w(2, 'three', 1)], [T`15`, w(2, 'fifteen')]]} />
      <EqSplit x={500} y={485} size={56} end={at(scene, 4)} parts={[[T`4 \times 5 =`, w(2, 'four', 1)], [T`20`, w(2, 'twenty')]]} />
      <EqSplit x={TX.sides} y={TY[2]} size={56} parts={[[T`15`, w(2, 'fifteen')], [T`\;\text{by}\;`, w(2, 'and')], [T`20`, w(2, 'twenty')]]} />
      <EqSplit x={TX.sum} y={TY[2]} size={56} parts={[[T`15 +`, w(3, 'fifteen')], [T`20 =`, w(3, 'twenty')], [T`35`, w(3, 'thirty-five')]]} />
      <EqSplit x={TX.per} y={TY[2]} size={56} parts={[[T`35 \times 2 =`, w(3, 'doubles')], [T`70`, w(3, 'seventy')]]} />
      {/* 1 × 12 */}
      <TileGrid left={1080} yb={770} cols={12} rows={1} cell={54} start={w(4, 'one')} right="5" rightAt={w(4, 'five')} under="60" underAt={w(4, 'sixty')} />
      <EqSplit x={100} y={485} size={56} end={L5} parts={[[T`1 \times 5 =`, w(4, 'five', 0) - 10], [T`5`, w(4, 'five')]]} />
      <EqSplit x={500} y={485} size={56} end={L5} parts={[[T`12 \times 5 =`, w(4, 'twelve', 1)], [T`60`, w(4, 'sixty')]]} />
      <EqSplit x={TX.sides} y={TY[0]} size={56} parts={[[T`5`, w(4, 'five')], [T`\;\text{by}\;`, w(4, 'and')], [T`60`, w(4, 'sixty')]]} />
      <EqSplit x={TX.sum} y={TY[0]} size={56} parts={[[T`5 +`, w(5, 'five')], [T`60 =`, w(5, 'sixty')], [T`65`, w(5, 'sixty-five')]]} />
      <EqSplit x={TX.per} y={TY[0]} size={56} lastColor={OK} parts={[[T`65 \times 2 =`, w(5, 'double')], [T`\square`, w(5, 'is', 1), L6], [T`130`, ans]]} />
      <Label x={1404} y={620} start={w(2, 'five')} color={C.muted}>every small tile: 5 by 5</Label>
      <ChoiceRow x={100} y={480} start={L5} greenAt={ans} />
      <Confetti x={1725} y={320} start={e} seed={4} />
      <Badge x={1725} y={320} value="130" start={e} />
      <Chime start={e} />
    </>
  );
};

// ---------- solution 2 ----------
const THIN: [string, number, number][] = [['1 by 300', 640, 16], ['2 by 150', 580, 32], ['3 by 100', 530, 50], ['4 by 75', 480, 72], ['5 by 60', 430, 98]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, nth = 0) => wd(scene, i, t, nth);
  const L3 = at(scene, 3), pick = w(9, 'when', 1);
  const rowAt = [w(3, 'one'), w(4, 'two'), w(5, 'three'), w(5, 'four'), w(6, 'five')];
  const sideAt = [w(3, 'one', 1), w(4, 'two', 1), w(5, 'one', 1), w(5, 'one', 1), w(6, 'five', 1)];
  // tiles = 300 ÷ tile area: [area, its frame, count, its frame]
  const cnt: [number, number, number, number][] = [
    [1, w(3, 'takes'), 300, w(3, 'three', 1)],
    [4, w(4, 'four'), 75, w(4, 'seventy-five')],
    [1, w(5, 'again'), 300, w(5, 'three', 1)],
    [1, w(5, 'again'), 300, w(5, 'three', 1)],
    [25, w(6, 'twenty-five'), 12, w(6, 'twelve')],
  ];
  let bw = THIN[0][1], bh = THIN[0][2];
  for (let i = 1; i < 5; i++) {
    const p = ease(f, rowAt[i], 14);
    bw += (THIN[i][1] - THIN[i - 1][1]) * p;
    bh += (THIN[i][2] - THIN[i - 1][2]) * p;
  }
  const TY = (k: number) => 310 + k * 78;
  const box = (x: number, y: number, bx: number, by: number, color: string = C.ink) => <div style={{ position: 'absolute', left: x, top: y, width: bx, height: by, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 5, background: '#fff' }} />;
  return (
    <>
      <Win to={pick}>
        <EqSplit x={100} y={145} size={65} parts={[[<span key="a" style={{ marginRight: 24 }}>Area stays 300:</span>, w(0, 'area')], [<span key="t">thinner → longer perimeter</span>, w(0, 'thinner')]]} />
      </Win>
      <Win from={w(0, 'thinner')} to={L3}>
        {box(100, 330, 1160, 20)}
        <Label x={100} y={365} center={false} start={w(1, 'one')} size={56}>1 by 300</Label>
        <Label x={1320} y={305} center={false} start={w(1, 'six')} size={56} color={VIO}>around: 602</Label>
        {box(100, 480, 280, 210)}
        <Label x={420} y={550} center={false} start={w(1, 'fifteen')} size={56}>15 by 20</Label>
        <Label x={1320} y={550} center={false} start={w(1, 'seventy')} size={56} color={VIO}>around: 70</Label>
        <Label x={1320} y={430} center={false} start={w(0, 'thinner')} color={C.muted}>(not to scale)</Label>
        <Chip x={100} y={740} start={w(2, 'start')} color={GRN_D} soft size={52}>thinnest first → stop at 12 tiles</Chip>
      </Win>
      <Win from={L3} to={pick}>
        {box(460 - bw / 2, 420 - bh / 2, bw, bh, f >= w(6, 'twelve') ? OK : C.ink)}
        {THIN.map(([t], i) => <Label key={i} x={460} y={500} start={rowAt[i]} end={i < 4 ? rowAt[i + 1] : INF} size={56} weight={900}>{t}</Label>)}
        <Label x={460} y={580} start={L3} color={C.muted}>not to scale</Label>
        <Label x={840} y={235} center={false} start={L3} color={C.muted}>rectangle</Label>
        <Label x={1130} y={235} center={false} start={L3} color={C.muted}>tile side</Label>
        <Label x={1390} y={235} center={false} start={L3} color={C.muted}>300 ÷ tile area</Label>
        <div style={{ position: 'absolute', left: 820, top: TY(4) - 4, width: 1040, height: 78, borderRadius: 16, background: C.primarySoft, opacity: ease(f, w(6, 'twelve'), 10) }} />
        {THIN.map(([t], i) => (
          <div key={i}>
            <Label x={840} y={TY(i)} center={false} start={rowAt[i]} size={56} weight={900}>{t}</Label>
            <Label x={1205} y={TY(i)} center={false} start={sideAt[i]} size={56} weight={900} color={GRN_D}>{[1, 2, 1, 1, 5][i]}</Label>
            <EqSplit x={1390} y={TY(i) - 8} size={58} lastColor={i === 4 ? OK : undefined} parts={[[`300 \\div ${cnt[i][0]} =`, cnt[i][1]], [`${cnt[i][2]}`, cnt[i][3]]]} />
          </div>
        ))}
        <Chip x={840} y={728} start={w(7, 'thicker')} color={VIO} soft>↓ thicker: shorter perimeter</Chip>
        <EqSplit x={460} y={690} center size={68} lastColor={OK} parts={[[T`(5 +`, w(8, 'five')], [T`60)`, w(8, 'sixty')], [T`{}\times 2 =`, w(8, 'doubled')], [T`130`, w(8, 'one')]]} />
      </Win>
      <Win from={pick}>
        <Label x={960} y={250} start={pick} size={72} weight={900}>Pick this way when</Label>
        <Chip x={960} y={390} center start={w(9, 'only')} color={GRN_D} size={64}>you only need the longest one</Chip>
        <Label x={960} y={540} start={w(9, 'not')} size={60} color={C.muted}>not the whole list</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, nth = 0) => wd(scene, i, t, nth);
  const d0 = w(0, "that's"), c0 = at(scene, 2), b0 = at(scene, 3), a0 = at(scene, 4);
  const card = (from: number, to: number) => <Card x={100} y={270} w={1720} h={560} start={from} end={to} />;
  return (
    <>
      <ChoiceRow x={360} y={150} greenAt={-30} pulses={[w(4, 'choice'), w(3, 'choice'), w(2, 'choice'), w(0, 'choice')]} struck={[w(4, 'forgot'), w(3, 'only'), w(2, "isn't"), w(1, 'only')]} />
      {/* D */}
      {card(d0, c0)}
      <Win from={d0} to={c0}>
        <TileGrid left={170} yb={500} cols={6} rows={2} cell={80} start={w(0, 'two')} right="10" rightAt={w(0, 'ten')} under="30" underAt={w(0, 'thirty')} merge={{ n: 2, outlineAt: w(1, 'tiles'), at: w(1, 'ten') }} />
        <EqSplit x={980} y={330} size={64} parts={[[T`10 +`, w(0, 'ten')], [T`30 = 40`, w(0, 'thirty')]]} />
        <EqSplit x={980} y={430} size={64} parts={[[T`40 \times 2 = 80`, w(0, 'rectangle')]]} />
        <Label x={170} y={630} center={false} start={w(1, 'side')} size={56}>Tiles with side 10 cover it too.</Label>
        <Label x={170} y={720} center={false} start={w(1, 'only')} size={56} color={RED}>Only 3 tiles, not 12</Label>
      </Win>
      {/* C */}
      {card(c0, b0)}
      <Win from={c0} to={b0}>
        <TileGrid left={170} yb={570} cols={4} rows={3} cell={80} start={w(2, 'fifteen')} right="15" under="20" underAt={w(2, 'twenty')} />
        <EqSplit x={980} y={330} size={64} parts={[[T`15 +`, w(2, 'fifteen')], [T`20 = 35`, w(2, 'twenty')]]} />
        <EqSplit x={980} y={430} size={64} parts={[[T`35 \times 2 = 70`, w(2, 'rectangle')]]} />
        <Label x={170} y={710} center={false} start={w(2, 'allowed')} size={56} color={GRN_D}>Allowed ✓</Label>
        <Label x={520} y={710} center={false} start={w(2, "isn't")} size={56} color={RED}>but not the greatest: 130 beats it</Label>
      </Win>
      {/* B */}
      {card(b0, a0)}
      <Win from={b0} to={a0}>
        <TileGrid left={170} yb={420} cols={12} rows={1} cell={80} start={w(3, 'choice')} right="5" rightAt={w(3, 'five')} under="60" underAt={w(3, 'sixty')} pairAt={w(3, 'only')} />
        <EqSplit x={170} y={560} size={64} parts={[[T`5 +`, w(3, 'five')], [T`60 = 65`, w(3, 'sixty')]]} />
        <Label x={170} y={690} center={false} start={w(3, 'only')} size={56} color={RED}>Only one pair of sides</Label>
      </Win>
      {/* A */}
      {card(a0, INF)}
      <Win from={a0}>
        <TileGrid left={170} yb={570} cols={4} rows={3} cell={80} start={w(4, 'choice')} right="15" rightAt={w(4, 'fifteen')} under="20" underAt={w(4, 'twenty')} pairAt={w(4, 'added')} />
        <EqSplit x={980} y={330} size={64} parts={[[T`15 +`, w(4, 'fifteen')], [T`20 = 35`, w(4, 'twenty')]]} />
        <Label x={980} y={450} center={false} start={w(4, 'forgot')} size={56} color={RED}>Forgot to double</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <RectFig cx={420} cy={340} w={620} area={162} areaAt={wd(scene, 0, 'one')} />
    <TileIcon x={280} y={560} size={110} label="× 18" labelAt={wd(scene, 0, 'eighteen')} />
    <VCard x={800} y={150} w={1060} m={wd(scene, 1, 'smallest')} />
    <Chip x={800} y={600} start={wd(scene, 1, 'smallest')} color={VIO} size={52}>shortest trip around?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1270} y={140} />
    <RectFig cx={350} cy={650} w={520} area={162} />
    <TileIcon x={760} y={600} size={100} label="× 18" />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, nth = 0) => wd(scene, i, t, nth);
  const TY = [310, 395, 480];
  const L5 = at(scene, 5);
  const e = lineEnd(scene, 5);
  return (
    <>
      <EqSplit x={TX.grid} y={140} size={62} parts={[[T`162 \div`, w(0, 'one')], [T`18 =`, w(0, 'eighteen')], [T`9`, w(0, 'nine')]]} />
      <TileIcon x={680} y={138} size={80} start={w(0, 'tile')} label="tile side 3" labelAt={w(0, 'three')} />
      <TableHead y={240} />
      <EqSplit x={TX.grid} y={TY[0]} size={56} parts={[[T`1 \times`, w(1, 'one')], [T`18`, w(1, 'eighteen', 1)]]} />
      <EqSplit x={TX.grid} y={TY[1]} size={56} parts={[[T`2 \times`, w(1, 'two')], [T`9`, w(1, 'nine')]]} />
      <EqSplit x={TX.grid} y={TY[2]} size={56} parts={[[T`3 \times`, w(1, 'three')], [T`6`, w(1, 'six')]]} />
      {/* 3 × 6 */}
      <Strike x={TX.grid - 12} y={TY[2] + 36} w={190} start={w(2, 'fails')} />
      <Label x={TX.sides} y={TY[2] + 8} center={false} start={w(2, 'both')} color={RED}>both multiples of 3: a bigger tile fits</Label>
      <TileGrid left={1500} yb={750} cols={6} rows={3} cell={40} start={w(2, 'three')} merge={{ n: 3, outlineAt: w(2, 'both'), at: w(2, 'bigger') }} under="2 bigger tiles" underAt={w(2, 'tile')} />
      {/* 1 × 18 */}
      <TileGrid left={100} yb={750} cols={18} rows={1} cell={40} start={w(3, 'one')} right="3" rightAt={w(3, 'three')} under="54" underAt={w(3, 'fifty-four')} />
      <EqSplit x={TX.sides} y={TY[0]} size={56} parts={[[T`3`, w(3, 'three')], [T`\;\text{by}\;`, w(3, 'by')], [T`54`, w(3, 'fifty-four')]]} />
      <EqSplit x={TX.sum} y={TY[0]} size={56} parts={[[T`3 + 54 =`, w(3, "that's")], [T`57`, w(3, 'fifty-seven')]]} />
      <EqSplit x={TX.per} y={TY[0]} size={56} parts={[[T`57 \times 2 =`, w(3, 'doubled')], [T`114`, w(3, 'one', 1)]]} />
      {/* 2 × 9 */}
      <TileGrid left={980} yb={750} cols={9} rows={2} cell={40} start={w(4, 'two')} right="6" rightAt={w(4, 'six')} under="27" underAt={w(4, 'twenty-seven')} />
      <EqSplit x={TX.sides} y={TY[1]} size={56} parts={[[T`6`, w(4, 'six')], [T`\;\text{by}\;`, w(4, 'by')], [T`27`, w(4, 'twenty-seven')]]} />
      <EqSplit x={TX.sum} y={TY[1]} size={56} parts={[[T`6 + 27 =`, w(4, "that's")], [T`33`, w(4, 'thirty-three')]]} />
      <EqSplit x={TX.per} y={TY[1]} size={56} lastColor={OK} parts={[[T`33 \times 2 =`, w(4, 'doubled')], [T`\square`, w(4, 'is'), L5], [T`66`, w(5, 'sixty-six')]]} />
      <Confetti x={1725} y={320} start={e} seed={7} />
      <Badge x={1725} y={320} value="66" start={e} />
      <Chime start={e} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), sg = at(scene, 2, 0.1);
  const w = (i: number, t: string) => wd(scene, i, t);
  return (
    <>
      <Label x={960} y={180} start={0} end={L1} size={60} color={C.muted}>The big idea</Label>
      <Label x={960} y={290} start={w(0, 'split')} end={L1} size={72} weight={900}>Split the tile count into two factors</Label>
      <Chip x={960} y={430} center start={w(0, 'two')} end={L1} color={VIO} size={64}><i>x</i> × <i>y</i> = tile count</Chip>
      <Label x={960} y={580} start={w(0, 'only')} end={L1} size={60} color={GRN_D}>only common factor: 1</Label>
      <Label x={960} y={270} start={w(1, 'turn')} end={sg + 20} size={72} weight={900}>Each split → real sides</Label>
      <Chip x={960} y={430} center start={w(1, 'compare')} end={sg + 20} color={VIO} size={64}>then compare the perimeters</Chip>
      <SignOff start={sg} text="Enjoy the snack!" />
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
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the unlabelled outline and one tile ×12. No grid, no sides, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Far', <span key="u" style={{ color: RED }}>Around?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50 }}>
      <div style={{ width: 595, height: 340, boxSizing: 'border-box', border: `12px solid ${C.ink}`, borderRadius: 12, background: '#fff', boxShadow: '0 6px 16px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900 }}>area 300</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
        <div style={{ width: 120, height: 120, boxSizing: 'border-box', background: GRN, border: `9px solid ${GRN_D}`, borderRadius: 14 }} />
        <div style={{ fontSize: 100, fontWeight: 900 }}>× 12</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
