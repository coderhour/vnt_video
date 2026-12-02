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

export const SLUG = '2026-12-01-long-number-by-nine';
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
const GREY = '#c9cdd8';
const VT = 'rgba(123, 97, 255, 0.16)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of a word (token as in words.json) in line i. */
const wd = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  let c = 0;
  for (const [w, fr] of WS(s, i)) {
    if (w === tok && c++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX; ReactNodes are plain text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.85), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center && !w ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; bw?: number; r?: number; dash?: boolean }> = ({
  x, y, w, h, start, end = INF, color = OK, fill = 'transparent', bw = 6, r = 26, dash = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${bw}px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: r, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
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

/** Empty answer slot that fills with a green value. */
const Slot: React.FC<{ x: number; y: number; start: number; fill: number; value: string; w?: number; h?: number; size?: number }> = ({ x, y, start, fill, value, w = 110, h = 96, size = 80 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const filled = f >= fill;
  const p = filled ? pop(f, fill) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
      border: filled ? `6px solid ${OK}` : `6px dashed ${VIO}`, background: filled ? OK : '#fff', color: '#fff', transform: `scale(${Math.min(1.15, p)})`, boxShadow: filled ? '0 10px 30px rgba(33,196,93,0.35)' : 'none' }}>
      {filled ? value : ''}
    </div>
  );
};

// ---------- the long-number tape ----------
const CW = 62, CH = 96, PITCH = 66, ELL = 70;
type Cell = { ch: string; g: number; x: number };
const mkCells = (nums: number[], x0: number) => {
  const cells: Cell[] = [];
  const groups: { x: number; w: number; g: number }[] = [];
  let x = x0;
  nums.forEach((n, g) => {
    const s = String(n);
    groups.push({ x, w: s.length * PITCH - 4, g });
    for (const ch of s) { cells.push({ ch, g, x }); x += PITCH; }
  });
  return { cells, groups, end: x };
};
const Tape: React.FC<{
  cx: number; y: number; scale?: number; left?: number; win?: number; tail?: number[]; scroll?: number; start?: number; end?: number;
  hotHead?: number; hotTail?: number; sweep?: number; brackets?: number; drops?: [number, number];
}> = ({ cx, y, scale = 0.62, left = 60, win = 23, tail = [2024, 2025, 2026], scroll = 0, start = 0, end = INF, hotHead = INF, hotTail = INF, sweep = INF, brackets = INF, drops }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const head = mkCells(Array.from({ length: left }, (_, i) => i + 1), 0);
  const winW = win * PITCH;
  const tx0 = winW + ELL;
  const tl = mkCells(tail, tx0);
  const Wd = tl.end;
  const hp = (s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 36)));
  const hh = hp(hotHead), ht = hp(hotTail);
  const cell = (c: Cell, k: string, glow: number) => (
    <div key={k} style={{ position: 'absolute', left: c.x - 0, top: 0, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: C.ink,
      background: c.g % 2 === 0 ? NEU : VT, border: `5px solid ${glow > 0.05 ? AMB : c.g % 2 === 0 ? '#cfd4e2' : '#b9acff'}`, boxShadow: glow > 0.05 ? `0 0 ${24 * glow}px ${AMB}` : 'none' }}>
      {c.ch}
    </div>
  );
  const groupsAll = [...head.groups.filter((g) => g.x + g.w <= winW).map((g) => ({ ...g, c: g.g % 2 === 0 ? MET : VIO })), ...tl.groups.map((g) => ({ ...g, c: g.g % 2 === 0 ? MET : VIO }))];
  const sw = ease(f, sweep, 70);
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, height: CH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: winW, height: CH, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: -scroll, top: 0 }}>
          {head.cells.map((c, i) => cell(c, `h${i}`, i < 5 ? hh : 0))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: winW + 4, top: 0, width: ELL - 8, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: MET }}>…</div>
      {tl.cells.map((c, i) => cell(c, `t${i}`, ht))}
      {sweep < INF && f >= sweep && (
        <div style={{ position: 'absolute', left: -10 + sw * (Wd - 60), top: -10, width: 80, height: CH + 20, borderRadius: 20, background: 'rgba(12,194,129,0.28)', border: `5px solid ${GRN}`, opacity: 1 - ease(f, sweep + 62, 10) }} />
      )}
      {brackets < INF && groupsAll.map((g, i) => (
        <div key={`b${i}`} style={{ position: 'absolute', left: g.x, top: CH + 8, width: g.w, height: 16, boxSizing: 'border-box', borderBottom: `6px solid ${g.c}`, borderLeft: `6px solid ${g.c}`, borderRight: `6px solid ${g.c}`, borderRadius: '0 0 8px 8px', opacity: ease(f, brackets + i * 2, 8) }} />
      ))}
      {drops && groupsAll.map((g, i) => {
        const len = 150 * ease(f, drops[0] + i * 1.5, 14) * (1 - ease(f, drops[1], 20));
        return <div key={`d${i}`} style={{ position: 'absolute', left: g.x + g.w / 2 - 3, top: CH + 24, width: 6, height: len, background: g.c, borderRadius: 3 }} />;
      })}
      {drops && f >= drops[0] && (
        <div style={{ position: 'absolute', left: 0, top: CH + 24 + 150, width: Wd * ease(f, drops[0] + 20, 20) * (1 - ease(f, drops[1], 20)), height: 10, borderRadius: 5, background: GRN }} />
      )}
    </div>
  );
};
const Head: React.FC<{ y?: number; hotHead?: number; hotTail?: number; sweep?: number; brackets?: number; drops?: [number, number]; start?: number; end?: number }> = (p) => (
  <Tape cx={960} y={p.y ?? 150} scale={0.62} start={p.start} end={p.end} hotHead={p.hotHead} hotTail={p.hotTail} sweep={p.sweep} brackets={p.brackets} drops={p.drops} />
);

// ---------- question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 230, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const ANNA = (m1 = INF, m1b = INF, m2 = INF, m3 = INF) => (
  <>
    Anna writes the whole numbers {mk(m1, 'from 1 to 2026')} {mk(m1b, 'next to each other')} to make one long number: {mk(m2, '123456789101112...2026')}. What is the {mk(m3, 'remainder when this long number is divided by 9')}?
  </>
);
const VALS = ['0', '1', '2', '4', '7'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {VALS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- tiles ----------
const TW = 84, TH = 68, TP = 90;
const TileRow: React.FC<{ x: number; y: number; nums: (number | string)[]; starts: number[]; w?: number; border?: string; fill?: string; end?: number }> = ({ x, y, nums, starts, w = TW, border = '#cfd4e2', fill = NEU, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((n, i) => {
        if (f < starts[i] || f >= end) return null;
        const p = pop(f, starts[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 6), top: y, width: w, height: TH, boxSizing: 'border-box', borderRadius: 14, background: fill, border: `5px solid ${border}`, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1, p)})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)) }}>
            {n}
          </div>
        );
      })}
    </>
  );
};
const Dot: React.FC<{ x: number; y: number; d?: number; color: string; start: number; end?: number }> = ({ x, y, d = 40, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: '50%', background: color, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tape cx={960} y={290} scale={0.75} scroll={f * 0.3} />
      <Chip x={480} y={540} center start={wd(scene, 0, 'thousand')} color={VIO} size={80}>≈ 7000 digits</Chip>
      <Chip x={1440} y={540} center start={wd(scene, 0, 'dividing')} color={GRN} size={80}>÷ 9 → remainder?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['zero', 'one', 'two', 'four', 'seven'].map((w, i) => wd(scene, 3, w, i === 1 ? 0 : 0));
  return (
    <>
      <Tape cx={960} y={290 - 140 * k} scale={0.75 - 0.13 * k} scroll={68 * (1 - k)} hotHead={wd(scene, 2, 'one')} hotTail={wd(scene, 2, 'ending')} />
      <QCard w={1800} sz={52}>{ANNA(wd(scene, 1, 'from'), wd(scene, 1, 'next'), wd(scene, 2, 'one'), wd(scene, 3, 'remainder'))}</QCard>
      <ChoiceRow x={80} y={520} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Head sweep={at(scene, 1, 0.08)} />
    <QCard w={1800} sz={48}>{ANNA()}</QCard>
    <ChoiceRow x={80} y={495} size={56} />
    <Label x={100} y={590} start={wd(scene, 0, 'remainder')} size={52}>Remainder = what’s left after taking out as many 9s as you can</Label>
    {/* 22 dots: two nines + 4 loose */}
    {[0, 1].map((g) => Array.from({ length: 9 }, (_, i) => (
      <Dot key={`${g}-${i}`} x={100 + g * 190 + (i % 3) * 46} y={665 + Math.floor(i / 3) * 46} color={VIO} start={wd(scene, 0, 'taking') + g * 8 + i} />
    )))}
    {Array.from({ length: 4 }, (_, i) => (
      <Dot key={`l${i}`} x={500 + (i % 2) * 48} y={665 + Math.floor(i / 2) * 46} color={AMB} start={wd(scene, 0, 'taking') + 18 + i} />
    ))}
    <Box x={88} y={653} w={150} h={150} start={wd(scene, 0, 'nines')} color={GRN} r={22} bw={5} />
    <Box x={278} y={653} w={150} h={150} start={wd(scene, 0, 'nines') + 6} color={GRN} r={22} bw={5} />
    <Label x={700} y={665} start={wd(scene, 1, 'far')} size={52}>Too long to divide by hand</Label>
    <Label x={700} y={745} start={wd(scene, 1, 'so')} size={52} color={GRN}>→ we need a smarter way</Label>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170}>{ANNA()}</QCard>
    <ChoiceRow x={60} y={520} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: rule ----------
const BAR_X = 520, PC = 48;
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const bars = wd(scene, 2, 'tens');
  const split = wd(scene, 2, 'nines');
  const gather = L4 + 24;
  const gp = ease(f, gather, 22);
  const grey = ease(f, L4 + 4, 12);
  return (
    <>
      <Head />
      <Win from={0} to={L3}>
        <Label x={960} y={290} center start={0} size={96} weight={900}>Rule for ÷ 9</Label>
        <Label x={960} y={440} center start={wd(scene, 1, 'number')} size={60} color={GRN}>a number leaves the same remainder as its digit sum</Label>
      </Win>
      <Win from={L3} to={INF}>
        <Label x={130} y={285} start={wd(scene, 2, 'twenty-three')} size={150} weight={900}>23</Label>
        {[0, 1].map((r) => {
          const y = 270 + r * 80;
          const s = bars + r * 8;
          return (
            <div key={r}>
              <Box x={BAR_X - 10} y={y - 8} w={PC * 10 + 18} h={64} start={s} end={split} color={VIO} r={18} bw={4} />
              {Array.from({ length: 10 }, (_, k) => {
                const loose = k === 9;
                const sp = ease(f, split, 12);
                const x = BAR_X + k * PC + (loose ? sp * 34 : 0);
                const toX = BAR_X + (3 + r) * PC, toY = 470;
                const gx = loose ? x + (toX - x) * gp : x;
                const gy = loose ? y + (toY - y) * gp : y;
                const col = f < split ? VIO : loose ? AMB : f >= L4 + 4 ? `rgb(${201 - 150 * (1 - grey)},${205 - 150 * (1 - grey)},${216 - 150 * (1 - grey)})` : GRN;
                const colG = loose || f < split ? col : grey > 0 ? GREY : col;
                const st = s + k * 1.2;
                if (f < st) return null;
                return <div key={k} style={{ position: 'absolute', left: gx, top: gy, width: 44, height: 44, borderRadius: loose ? '50%' : 10, background: colG, transform: `scale(${Math.min(1, pop(f, st))})` }} />;
              })}
            </div>
          );
        })}
        {Array.from({ length: 3 }, (_, k) => (
          <Dot key={k} x={BAR_X + k * PC} y={470} d={44} color={VIO} start={wd(scene, 2, 'three') + k * 3} />
        ))}
        <Label x={BAR_X + 3 * PC + 60} y={458} start={wd(scene, 2, 'three') + 6} end={L4} size={52}>3 ones</Label>
        <Label x={1130} y={310} start={bars + 4} end={split} size={56} color={VIO}>2 tens</Label>
        <Label x={1130} y={285} start={split} size={56} color={GRN}>2 nines</Label>
        <Label x={1130} y={365} start={wd(scene, 2, 'two', 3)} size={56} color={AMB}>+ 2 extra</Label>
        <EqSplit x={BAR_X} y={560} parts={[[T`2 + 3`, wd(scene, 3, 'two')], [T`= 5`, wd(scene, 3, 'five')]]} />
        <EqSplit x={BAR_X} y={660} parts={[[T`23`, wd(scene, 3, 'twenty-three')], [W('leaves'), wd(scene, 3, 'leaves')], [T`5`, wd(scene, 3, 'five')]]} lastColor={OK} />
        <EqSplit x={BAR_X} y={755} size={52} parts={[[T`1000 = 999 + 1`, wd(scene, 3, 'thousand')]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: pieces ----------
const SolPieces: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Head brackets={wd(scene, 0, 'digit')} drops={[wd(scene, 1, 'each'), L3]} />
      <Win from={0} to={L3}>
        <Label x={130} y={430} start={wd(scene, 0, 'digit')} size={56}>digit sum of the long number</Label>
        <EqSplit x={130} y={520} size={60} parts={[[W('= digit sum of 1'), wd(scene, 0, 'one')], [W('+ digit sum of 2'), wd(scene, 0, 'two')], [W('+ … + digit sum of 2026'), wd(scene, 0, 'twenty-six')]]} />
      </Win>
      <Chip x={960} y={325} center start={wd(scene, 1, 'same')} end={L3} color={GRN} soft size={52}>same remainder</Chip>
      <Label x={130} y={620} start={wd(scene, 1, 'leaves')} end={L3} size={52} color={C.muted}>each number → its own digit sum</Label>
      <Win from={L3} to={INF}>
        <Box x={400} y={380} w={1120} h={170} start={wd(scene, 2, 'same')} color={OK} fill="rgba(33,196,93,0.10)" />
        <EqSplit x={960} y={420} center size={84} parts={[[T`1`, wd(scene, 2, 'one')], [T`+ 2`, wd(scene, 2, 'two')], [T`+ 3`, wd(scene, 2, 'three')], [T`+ \cdots + 2026`, wd(scene, 2, 'twenty-six')]]} />
        <Label x={960} y={600} center start={wd(scene, 2, 'same')} size={60} color={OK}>same remainder as the long number</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: blocks ----------
const R1Y = 230, R2Y = 318;
const SolBlocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const r1 = Array.from({ length: 9 }, (_, i) => w(0, 'one') + i * 1.3);
  const r2 = Array.from({ length: 9 }, (_, i) => w(0, 'ten') + i * 1.1);
  const rem = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  const remStart = (i: number) => w(1, 'zero') + i * 3.4;
  const rowY = interpolate(f, [w(2, 'that\'s'), w(2, 'that\'s') + 14, w(2, 'that\'s') + 28, w(2, 'blocks')], [R1Y, R1Y, R2Y, R2Y], clamp);
  const slideOn = f >= w(2, 'that\'s') - 2 && f < L4;
  const g1 = ease(f, w(2, 'that\'s') + 16, 8), g2 = ease(f, w(2, 'that\'s') + 40, 8);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Head />
      <Chip x={80} y={240} start={w(0, 'blocks')} end={r1[0] - 2} color={GRN} soft size={52}>9 numbers in a row</Chip>
      <TileRow x={80} y={R1Y} nums={[1, 2, 3, 4, 5, 6, 7, 8, 9]} starts={r1} border={GRN} />
      <TileRow x={80} y={R2Y} nums={[10, 11, 12, 13, 14, 15, 16, 17, 18]} starts={r2} border={GRN} />
      <Label x={485} y={485} center start={w(0, 'so')} size={72} color={MET}>⋮</Label>
      {/* L2: remainder tags under row 2 */}
      {rem.map((r, i) => (
        <Chip key={i} x={80 + i * 90 + 42} y={R2Y + TH + 10} center start={remStart(i)} end={L3} color={VIO} soft size={48}>{r}</Chip>
      ))}
      <EqSplit x={1130} y={240} end={L3} parts={[[T`0 \;\; 1 \;\; 2 \;\cdots\; 8`, w(1, 'once')]]} />
      <EqSplit x={1130} y={330} parts={[[T`0 + 1 + \cdots + 8 =`, w(1, 'add')], [T`36`, w(1, 'thirty-six')]]} />
      <Chip x={1130} y={430} start={w(1, 'multiple')} end={L3} color={GRN} soft size={52}>multiple of 9</Chip>
      {/* L3: every full block leaves 0, then 225 blocks */}
      <Label x={905} y={R1Y + 8} start={w(2, 'zero')} size={48} color={GRN}>leaves 0</Label>
      <Label x={905} y={R2Y + 8} start={w(2, 'zero') + 6} size={48} color={GRN}>leaves 0</Label>
      <EqSplit x={1130} y={430} parts={[[T`2025`, w(2, 'twenty-five')], [T`= 9`, w(2, 'nine')], [T`\times 225`, w(2, 'twenty-five', 1)]]} />
      <EqSplit x={1130} y={530} parts={[[T`225`, w(2, 'twenty-five', 2)], [W('full blocks'), w(2, 'full')]]} lastColor={GRN} />
      <Chip x={540} y={470} start={w(2, 'twenty-five')} color={GRN} size={52}>× 225</Chip>
      {slideOn && (
        <>
          <div style={{ position: 'absolute', left: 66, top: rowY - 12, width: 9 * TP + 12, height: TH + 24, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 22, background: 'rgba(33,196,93,0.12)' }} />
          <div style={{ position: 'absolute', left: 66, top: R1Y - 12, width: 9 * TP + 12, height: TH + 24, boxSizing: 'border-box', border: `5px solid ${OK}`, borderRadius: 22, opacity: 0.3 * g1 }} />
          <div style={{ position: 'absolute', left: 66, top: R2Y - 12, width: 9 * TP + 12, height: TH + 24, boxSizing: 'border-box', border: `5px solid ${OK}`, borderRadius: 22, opacity: 0.3 * g2 }} />
        </>
      )}
      {/* L4: the lone 2026 and the digit sum */}
      <TileRow x={80} y={590} nums={['2026']} starts={[w(3, 'twenty-six')]} w={170} border={AMB} fill="rgba(245,159,10,0.14)" />
      <EqSplit x={1130} y={620} parts={[[T`2`, w(3, 'two', 1)], [T`+ 0`, w(3, 'zero')], [T`+ 2`, w(3, 'two', 2)], [T`+ 6`, w(3, 'six')], [T`= 10`, w(3, 'ten', 0)]]} />
      <EqSplit x={1130} y={720} parts={[[T`10 \div 9`, w(3, 'ten', 1)], [W('leaves'), w(3, 'leaves')]]} />
      <Slot x={1640} y={715} start={w(3, 'leaves')} fill={w(4, 'one')} value="1" />
      <Win from={L5} to={INF}>
        <ChoiceRow x={80} y={730} size={52} greenAt={w(4, 'one')} start={0} />
      </Win>
      <Confetti x={1760} y={860} start={w(4, 'one')} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: pair them up ----------
const TOK: [string, number][] = [['1', 44], ['+', 60], ['2', 44], ['+', 60], ['⋯', 80], ['+', 60], ['2025', 170], ['+', 60], ['2026', 170]];
const TOKX = (() => {
  const tot = TOK.reduce((a, [, w]) => a + w, 0) + (TOK.length - 1) * 14;
  let x = 960 - tot / 2;
  return TOK.map(([, w]) => { const c = x + w / 2; x += w + 14; return c; });
})();
const Arc: React.FC<{ a: number; b: number; y: number; depth: number; start: number; color: string }> = ({ a, b, y, depth, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x1 = TOKX[a], x2 = TOKX[b];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + depth * 2} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 26)} />
    </svg>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4), L7 = at(scene, 6);
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const rowIn = w(0, 'add');
  const cx = [440, 970, 1360]; void cx;
  const GX = 720, GY = 330, C1 = 520, C2 = 380, R1 = 150, R2 = 140;
  const shade = ease(f, w(4, 'multiple'), 14);
  const cellBox = (x: number, y: number, ww: number, h: number, grey: boolean, key: string, txt?: React.ReactNode) => (
    <div key={key} style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', border: `5px solid ${grey && shade > 0 ? MET : GRN}`, borderRadius: 16, background: grey ? `rgba(141,154,179,${0.28 * shade})` : 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: C.ink }}>{txt}</div>
  );
  return (
    <>
      {/* L1-L3: the row, arcs, labels */}
      <Win from={0} to={L4}>
        {TOK.map(([t], i) => (
          <div key={i} style={{ position: 'absolute', left: TOKX[i] - 100, top: 235, width: 200, textAlign: 'center', fontSize: 72, fontWeight: 900, color: t === '+' || t === '⋯' ? C.muted : C.ink, ...fadeUp(f, rowIn + i * 2, 10) }}>{t}</div>
        ))}
        <Arc a={0} b={8} y={345} depth={105} start={w(0, 'pair')} color={VIO} />
        <Arc a={2} b={6} y={345} depth={55} start={w(1, 'so')} color={GRN} />
        <EqSplit x={620} y={470} parts={[[T`1 + 2026 =`, w(1, 'one')], [T`2027`, w(1, 'twenty-seven')]]} />
        <EqSplit x={620} y={560} parts={[[T`2 + 2025 =`, w(1, 'two', 2)], [T`2027`, w(1, 'twenty-five', 0, 20)]]} />
        <EqSplit x={620} y={645} parts={[[T`2026 \div 2`, w(2, 'twenty-six')], [T`= 1013`, w(2, 'thirteen')], [W('pairs'), w(2, 'pairs')]]} />
        <EqSplit x={620} y={725} parts={[[T`\text{sum} =`, w(2, 'sum')], [T`1013`, w(2, 'thirteen', 1)], [T`\times 2027`, w(2, 'twenty-seven')]]} />
      </Win>
      {/* L4: digit sums */}
      <Win from={L4} to={L5}>
        <EqSplit x={960} y={235} center parts={[[T`1013 \times 2027`, L4 + 2]]} />
        <EqSplit x={160} y={380} parts={[[T`1+0+1+3 =`, w(3, 'add')], [T`5`, w(3, 'five')]]} />
        <EqSplit x={1000} y={380} parts={[[T`2+0+2+7 =`, w(3, 'add', 1)], [T`11`, w(3, 'eleven')]]} />
        <EqSplit x={1000} y={490} parts={[[T`11`, w(3, 'eleven', 1)], [W('leaves'), w(3, 'leaves')], [T`2`, w(3, 'two', 1)]]} lastColor={OK} />
      </Win>
      {/* L5-L6: 2 x 2 area box */}
      <Win from={L5} to={L7}>
        <Label x={GX + C1 / 2} y={250} center start={w(4, 'nines')} size={56} color={GRN}>nines</Label>
        <Label x={GX + C1 + C2 / 2} y={250} center start={w(4, 'leftover')} size={64} color={VIO}>5</Label>
        <Label x={620} y={GY + R1 / 2 - 34} center start={w(4, 'nines')} size={56} color={GRN}>nines</Label>
        <Label x={620} y={GY + R1 + R2 / 2 - 34} center start={w(4, 'leftover')} size={64} color={VIO}>2</Label>
        {f >= w(4, 'multiply') && (
          <>
            {cellBox(GX, GY, C1, R1, true, 'a', f >= w(4, 'multiple') ? <span style={{ fontSize: 48 }}>multiple of 9</span> : null)}
            {cellBox(GX + C1, GY, C2, R1, true, 'b', f >= w(4, 'multiple') ? <span style={{ fontSize: 48 }}>multiple of 9</span> : null)}
            {cellBox(GX, GY + R1, C1, R2, true, 'c', f >= w(4, 'multiple') ? <span style={{ fontSize: 48 }}>multiple of 9</span> : null)}
            {cellBox(GX + C1, GY + R1, C2, R2, false, 'd')}
          </>
        )}
        <Box x={GX + C1 - 8} y={GY + R1 - 8} w={C2 + 16} h={R2 + 16} start={w(5, 'five')} color={AMB} bw={8} r={22} fill="rgba(245,159,10,0.15)" />
        <EqSplit x={GX + C1 + 40} y={GY + R1 + 28} size={60} parts={[[T`5 \times 2`, w(5, 'five')], [T`= 10`, w(5, 'ten')]]} />
        <EqSplit x={720} y={680} parts={[[T`10`, w(5, 'ten', 1)], [W('leaves'), w(5, 'leaves')], [T`1`, w(5, 'one')]]} lastColor={OK} />
        <Chip x={1380} y={680} start={w(5, 'same')} color={OK} size={56}>Same answer!</Chip>
      </Win>
      <Win from={L7} to={INF}>
        <Chip x={960} y={300} center start={w(6, 'when')} color={VIO} size={72}>When to use it</Chip>
        <Label x={960} y={440} center w={1500} start={w(6, 'when', 1)} size={60}>lots of leftovers past the last full block</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; end: number; head: string; headAt: number; children: React.ReactNode }> = ({ x, y, start, end, head, headAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const op = ease(f, start, 10) * (1 - 0.6 * ease(f, end, 14));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 915, height: 335, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: op }}>
      <Chip x={24} y={14} start={headAt} color={RED} size={56}>{head}</Chip>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L = (i: number) => at(scene, i);
  const five = (s: number) => (
    <span style={{ position: 'absolute', left: '50%', top: '108%', transform: `translateX(-50%) scale(${Math.min(1, pop(f, s))})`, width: 64, height: 64, borderRadius: '50%', background: OK, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 6) }}>5</span>
  );
  const XA = 30, XB = 975, YA = 140, YB = 490;
  return (
    <>
      {/* C 2 */}
      <TCard x={XA} y={YA} start={0} end={L(2)} head="C  2" headAt={w(0, 'two')}>
        <Win from={0} to={L(1)}>
          <Box x={20} y={108} w={600} h={92} start={w(0, 'two', 2)} color={RED} r={46} bw={5} />
          <EqSplit x={44} y={116} parts={[[T`2027`, w(0, 'twenty-seven')], [W('leaves'), w(0, 'leaves')], [T`2`, w(0, 'two', 2)]]} />
          <Label x={36} y={225} start={w(0, 'two', 2, 8)} size={52} color={RED}>only half the product</Label>
        </Win>
        <Win from={L(1)} to={INF}>
          <EqSplit x={44} y={116} parts={[[
            <span key="a" style={{ position: 'relative', display: 'inline-block' }}><Tex tex={T`1013`} size={64} />{five(w(1, 'five'))}</span>, w(1, 'thirteen')],
            [T`\times`, w(1, 'times')], [T`2027`, w(1, 'twenty-seven')]]} />
        </Win>
      </TCard>
      {/* E 7 */}
      <TCard x={XB} y={YA} start={L(2)} end={L(4)} head="E  7" headAt={w(2, 'seven')}>
        <Win from={L(2)} to={L(3)}>
          <Label x={36} y={110} start={w(2, 'added')} size={52} color={RED}>added the leftovers</Label>
          <EqSplit x={44} y={200} parts={[[T`5`, w(2, 'five')], [T`+ 2`, w(2, 'plus')], [T`= 7`, w(2, 'two', 0, 8)]]} />
          <Strike x={36} y={238} w={300} start={w(2, 'two', 0, 18)} />
        </Win>
        <Win from={L(3)} to={INF}>
          <Label x={36} y={104} start={w(3, 'adding')} size={50}>adding → add leftovers</Label>
          <Label x={36} y={176} start={w(3, 'multiplying')} size={50}>multiplying → multiply leftovers</Label>
          <EqSplit x={44} y={248} parts={[[<Tex key="a" tex={T`5 \times 2`} size={64} color={OK} />, w(3, 'five', 0)], [W('not'), w(3, 'not')], [<Tex key="b" tex={T`5 + 2`} size={64} color={RED} />, w(3, 'five', 1)]]} />
          <Strike x={372} y={290} w={200} start={w(3, 'plus', 0, 4)} />
        </Win>
      </TCard>
      {/* A 0 */}
      <TCard x={XA} y={YB} start={L(4)} end={L(6)} head="A  0" headAt={w(4, 'zero')}>
        {Array.from({ length: 6 }, (_, i) => (
          <Box key={i} x={36 + i * 78} y={108} w={64} h={64} start={w(4, 'twenty-five') + i * 2} color={GRN} fill="rgba(12,194,129,0.25)" r={14} bw={4} />
        ))}
        <Label x={36 + 6 * 78 + 6} y={112} start={w(4, 'twenty-five')} size={60} color={MET}>…</Label>
        <Label x={36} y={186} start={w(4, 'blocks')} size={50}>225 blocks → leaves 0</Label>
        <Box x={36} y={262} w={190} h={68} start={w(4, 'forgot')} color={MET} dash r={14} bw={4} />
        <Label x={52} y={268} start={w(4, 'forgot')} size={48} color={MET}>2026</Label>
        <Win from={L(5)} to={INF}>
          <Box x={36} y={262} w={190} h={68} start={w(5, 'still')} color={AMB} fill="#fff" r={14} bw={5} />
          <Label x={52} y={268} start={w(5, 'still')} size={48} color={AMB}>2026</Label>
          <Label x={252} y={268} start={w(5, 'still')} size={48} color={OK}>still counts</Label>
        </Win>
      </TCard>
      {/* D 4 */}
      <TCard x={XB} y={YB} start={L(6)} end={L(8)} head="D  4" headAt={w(6, 'four')}>
        <Win from={L(6)} to={L(7)}>
          <Label x={36} y={104} start={w(6, 'counted')} size={54}>1234567891011…2026</Label>
          <Box x={30} y={176} w={780} h={10} start={w(6, 'digits')} color={RED} r={5} bw={5} fill={RED} />
          <Chip x={36} y={215} start={w(6, 'digits')} color={RED} soft size={50}>counting digits</Chip>
        </Win>
        <Win from={L(7)} to={INF}>
          <EqSplit x={44} y={100} parts={[[T`6997`, w(7, 'ninety-seven')], [W('digits'), w(7, 'digits')]]} />
          <EqSplit x={44} y={178} parts={[[T`6997`, w(7, 'count')], [W('leaves'), w(7, 'leaves')], [T`4`, w(7, 'four')]]} lastColor={RED} />
          <Label x={36} y={262} start={w(7, 'rule')} size={52} color={C.muted}>count ≠ digit sum</Label>
        </Win>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const ELENA = (m1 = INF, m2 = INF) => (
  <>
    Elena writes the whole numbers {mk(m1, 'from 1 to 50')} next to each other: 1234567891011…50. What is the {mk(m2, 'remainder when her long number is divided by 9')}?
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard x={120} y={290} w={1680} sz={56}>{ELENA(wd(scene, 0, 'one'), wd(scene, 1, 'divided'))}</QCard>
    <Tape cx={960} y={600} scale={0.9} left={15} win={21} tail={[48, 49, 50]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={52}>Your turn!</Chip>
    <QCard x={60} y={270} w={1240} sz={48}>{ELENA()}</QCard>
    <Tape cx={680} y={620} scale={0.62} left={15} win={21} tail={[48, 49, 50]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 5);
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const end = lineEnd(scene, 4);
  const leftover = [46, 47, 48, 49, 50];
  return (
    <>
      <Win from={0} to={L6}>
        <Box x={80} y={235} w={720} h={120} start={w(0, 'one')} color={OK} fill="rgba(33,196,93,0.10)" />
        <EqSplit x={110} y={252} size={72} parts={[[T`1`, w(0, 'one')], [T`+ 2`, w(0, 'two')], [T`+ 3`, w(0, 'three')], [T`+ \cdots + 50`, w(0, 'fifty')]]} />
        <Label x={830} y={265} start={w(0, 'same')} size={54} color={OK}>same remainder</Label>
        {/* L2: five blocks of nine */}
        <Label x={80} y={385} start={w(1, 'one')} size={54}>1 to 45 = 5 blocks of 9</Label>
        {Array.from({ length: 5 }, (_, i) => (
          <Box key={i} x={80 + i * 172} y={465} w={156} h={66} start={w(1, 'five') + i * 3} color={GRN} fill="rgba(12,194,129,0.22)" r={16} bw={4} />
        ))}
        <Label x={80} y={545} start={w(1, 'zero')} size={52} color={GRN}>leaves 0</Label>
        {/* L3: leftovers and their remainders */}
        <TileRow x={80} y={640} nums={leftover} starts={leftover.map((_, i) => w(2, 'forty-six') + i * 4)} border={AMB} fill="rgba(245,159,10,0.14)" />
        {[1, 2, 3, 4, 5].map((r, i) => (
          <Chip key={r} x={80 + i * 90 + 42} y={724} center start={[w(2, 'one'), w(2, 'two'), w(2, 'three'), w(2, 'four'), w(2, 'five')][i]} color={VIO} soft size={48}>{r}</Chip>
        ))}
        <EqSplit x={650} y={640} parts={[[T`1+2+3+4+5 =`, w(2, 'adding')], [T`15`, w(2, 'fifteen')]]} />
        {/* L4-L5 */}
        <EqSplit x={1010} y={400} parts={[[T`15 - 9 =`, w(3, 'take')]]} />
        <Slot x={1350} y={392} start={w(3, 'left')} fill={w(4, 'six')} value="6" />
        <Chip x={1010} y={520} start={w(4, 'six')} color={OK} size={64}>remainder 6</Chip>
        <Confetti x={1600} y={640} start={end} seed={9} />
      </Win>
      <Win from={L6} to={INF}>
        <Label x={960} y={250} center start={w(5, 'twenty-five')} size={64}>25 pairs of 51</Label>
        <EqSplit x={960} y={360} center size={72} parts={[[T`25 \times 51`, w(5, 'make') - 12], [T`= 1275`, w(5, 'seventy-five')]]} />
        <EqSplit x={960} y={500} center size={72} parts={[[T`1 + 2 + 7 + 5`, w(5, 'digits')], [T`= 15`, w(5, 'fifteen')], [<span key="c" style={{ color: OK, fontSize: 84 }}>✓</span>, w(5, 'too')]]} />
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
      <Box x={200} y={260} w={1520} h={260} start={wd(scene, 0, 'dividing')} end={L2} color={GRN} fill="#fff" />
      <Label x={960} y={300} center w={1400} start={wd(scene, 0, 'dividing')} end={L2} size={70} weight={900}>÷ 9: a number leaves the same remainder as its digit sum</Label>
      <Box x={200} y={260} w={1520} h={260} start={wd(scene, 1, 'numbers')} end={L3 + 400} color={VIO} fill="#fff" />
      <Label x={960} y={300} center w={1400} start={wd(scene, 1, 'numbers')} end={L3 + 400} size={70} weight={900}>numbers side by side → same remainder as their sum</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep it up!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': SolRule,
  'sol1-pieces': SolPieces,
  'sol1-blocks': SolBlocks,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the long number running off the right edge. No answer, no choices.
const ROWS = ['123456789', '1011121314', '1516171819'];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Too Long', <span key="u" style={{ color: RED }}>to Divide?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 560, marginRight: -120, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
      {ROWS.map((r, ri) => {
        return (
          <div key={ri} style={{ display: 'flex', gap: 8 }}>
            {r.split('').map((ch, i) => {
              const tint = (ri === 0 ? i : Math.floor(i / 2)) % 2 === 0;
              return (
                <div key={i} style={{ width: 84, height: 112, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, background: tint ? NEU : VT, border: `6px solid ${tint ? '#cfd4e2' : '#b9acff'}`, color: C.ink }}>{ch}</div>
              );
            })}
          </div>
        );
      })}
      <div style={{ fontSize: 80, fontWeight: 900, color: MET, letterSpacing: 6, paddingLeft: 10 }}>…2026</div>
      <div style={{ position: 'absolute', left: 330, bottom: 10, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.25)', transform: 'rotate(-4deg)' }}>÷ 9</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void ease;
