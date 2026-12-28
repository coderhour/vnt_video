import React from 'react';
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

export const SLUG = '2026-12-24-grid-shaded-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#d9d9d9';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** KaTeX sets a trailing or leading operator tight; pad its inner side (the row's gap pads the outer one). */
const spaced = (t: string) => t.replace(/^\s*([+\-]|\\times|\\div)/, '$1\\;').replace(/([+\-]|\\times|\\div)\s*$/, '\\;$1');
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.28, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={spaced(t)} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A bordered note card with wrapping text. */
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = GRN, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 28, padding: '12px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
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

// ---------- the grid ----------
type GD = { x0: number; yb: number; cell: number; cols: number; rows: number };
type R = [number, number, number, number]; // column lines a<b (from the left), row lines c<d (from the bottom)
const gx = (g: GD, i: number) => g.x0 + g.cell * i;
const gy = (g: GD, j: number) => g.yb - g.cell * j;
const G43 = (x0: number, yb: number, cell: number): GD => ({ x0, yb, cell, cols: 4, rows: 3 });
const G55 = (x0: number, yb: number, cell: number): GD => ({ x0, yb, cell, cols: 5, rows: 5 });
const GM = G43(130, 720, 150); // solution scenes
const GQ = G43(180, 700, 145); // question card
const cornersOf = (g: GD): [number, number][] => [[0, 0], [g.cols - 1, 0], [0, g.rows - 1], [g.cols - 1, g.rows - 1]]; // BL, BR, TL, TR
const cellR = ([c, r]: [number, number]): R => [c, c + 1, r, r + 1];
const FS: React.CSSProperties = { position: 'absolute', left: 0, top: 0 };
const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => <svg width={1920} height={1080} style={{ ...FS, opacity: o }}>{children}</svg>;

/** The grid's parts (white, grey corner squares, black lines), also used by the thumb. */
const GridArt: React.FC<{ g: GD; sw?: number }> = ({ g, sw = 4 }) => (
  <>
    <rect x={gx(g, 0)} y={gy(g, g.rows)} width={g.cell * g.cols} height={g.cell * g.rows} fill="#fff" />
    {cornersOf(g).map(([c, r], i) => <rect key={i} x={gx(g, c)} y={gy(g, r + 1)} width={g.cell} height={g.cell} fill={GREY} />)}
    {Array.from({ length: g.cols + 1 }, (_, i) => <line key={`v${i}`} x1={gx(g, i)} x2={gx(g, i)} y1={gy(g, 0)} y2={gy(g, g.rows)} stroke="#333" strokeWidth={sw} strokeLinecap="square" />)}
    {Array.from({ length: g.rows + 1 }, (_, j) => <line key={`h${j}`} x1={gx(g, 0)} x2={gx(g, g.cols)} y1={gy(g, j)} y2={gy(g, j)} stroke="#333" strokeWidth={sw} strokeLinecap="square" />)}
  </>
);
/** The grid; `pulse` = frame the four shaded squares pulse once. */
const Board: React.FC<{ g: GD; pulse?: number }> = ({ g, pulse = INF }) => {
  const f = useCurrentFrame();
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return (
    <Svg>
      <GridArt g={g} />
      {p > 0.01 && cornersOf(g).map(([c, r], i) => <rect key={i} x={gx(g, c) - 5 * p} y={gy(g, r + 1) - 5 * p} width={g.cell + 10 * p} height={g.cell + 10 * p} fill="none" stroke={AMB} strokeWidth={10} opacity={p} />)}
    </Svg>
  );
};

/** One rectangle on grid lines (translucent fill + outline; sw = 0 for a band). */
const Rc: React.FC<{ g: GD; r: R; color: string; start: number; end?: number; dash?: boolean; fa?: number; sw?: number }> = ({ g, r, color, start, end = INF, dash = false, fa = 0.25, sw = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [a, b, c, d] = r;
  return (
    <Svg o={ease(f, start, 6) * (1 - ease(f, end - 4, 4))}>
      <rect x={gx(g, a)} y={gy(g, d)} width={(b - a) * g.cell} height={(d - c) * g.cell} fill={color} fillOpacity={fa} stroke={sw ? color : 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash ? '20 14' : undefined} />
    </Svg>
  );
};
type Span = [number, number]; // two line numbers, 0-based
const RowBand: React.FC<{ g: GD; r: Span; start: number; end?: number; fa?: number }> = ({ g, r, start, end, fa = 0.32 }) => <Rc g={g} r={[0, g.cols, r[0], r[1]]} color={VIO} start={start} end={end} fa={fa} sw={0} />;
const ColBand: React.FC<{ g: GD; c: Span; start: number; end?: number; fa?: number }> = ({ g, c, start, end, fa = 0.38 }) => <Rc g={g} r={[c[0], c[1], 0, g.rows]} color={AMB} start={start} end={end} fa={fa} sw={0} />;

/** Rectangles shown one after another, each at its own frame; the last one ends at `end`. */
const Steps: React.FC<{ g: GD; items: [R, number][]; color: string; end?: number }> = ({ g, items, color, end = INF }) => (
  <>{items.map(([r, s], i) => <Rc key={i} g={g} r={r} color={color} start={s} end={items[i + 1]?.[1] ?? end} />)}</>
);
/** A shaded corner square turning green with a check mark. */
const Hit: React.FC<{ g: GD; c: [number, number]; start: number; end?: number }> = ({ g, c, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <Rc g={g} r={cellR(c)} color={OK} start={start} end={end} fa={0.8} sw={0} />
      <div style={{ position: 'absolute', left: gx(g, c[0]), top: gy(g, c[1] + 1), width: g.cell, height: g.cell, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, g.cell * 0.55), fontWeight: 900, color: '#fff', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 4, 4) }}>✓</div>
    </>
  );
};
/** One grid line lit up (v = up-and-down, h = across), drawn in. */
const Hi: React.FC<{ g: GD; kind: 'v' | 'h'; i: number; start: number; end?: number; color?: string; w?: number }> = ({ g, kind, i, start, end = INF, color = kind === 'v' ? AMB : VIO, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, 10);
  return (
    <Svg o={1 - ease(f, end - 7, 7)}>
      {kind === 'v'
        ? <line x1={gx(g, i)} y1={gy(g, 0)} x2={gx(g, i)} y2={gy(g, g.rows * e)} stroke={color} strokeWidth={w} strokeLinecap="round" />
        : <line x1={gx(g, 0)} y1={gy(g, i)} x2={gx(g, g.cols * e)} y2={gy(g, i)} stroke={color} strokeWidth={w} strokeLinecap="round" />}
    </Svg>
  );
};
/** All lines of one kind lit one by one, numbered from 1. */
const Lines: React.FC<{ g: GD; kind: 'v' | 'h'; start: number; end?: number; step?: number }> = ({ g, kind, start, end, step = 6 }) => (
  <>
    {Array.from({ length: (kind === 'v' ? g.cols : g.rows) + 1 }, (_, i) => (
      <React.Fragment key={i}>
        <Hi g={g} kind={kind} i={i} start={start + i * step} end={end} />
        <Label x={kind === 'v' ? gx(g, i) : g.x0 - 48} y={kind === 'v' ? g.yb + 16 : gy(g, i) - 30} center start={start + i * step} end={end} size={48} color={kind === 'v' ? AMB : VIO} weight={900}>{i + 1}</Label>
      </React.Fragment>
    ))}
  </>
);
/** A mini strip of n cells with cells a..b filled: a column block (lying) or a row block (standing, counted from the bottom). */
const Strip: React.FC<{ x: number; y: number; cell: number; n: number; s: Span; upright?: boolean; start: number; greyAt?: number }> = ({ x, y, cell, n, s, upright = false, start, greyAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = f >= greyAt ? '#aab0bf' : upright ? VIO : AMB;
  return (
    <Svg o={ease(f, start, 6)}>
      {Array.from({ length: n }, (_, i) => {
        const on = i >= s[0] && i < s[1];
        return <rect key={i} x={x + (upright ? 0 : i * cell)} y={y + (upright ? (n - 1 - i) * cell : 0)} width={cell} height={cell} fill={on ? col : '#fff'} stroke={on ? col : '#b9bfcd'} strokeWidth={3} />;
      })}
      {f >= greyAt && <line x1={x - 8} y1={y + (upright ? n * cell + 8 : cell / 2)} x2={x + (upright ? cell + 8 : n * cell + 8)} y2={y + (upright ? -8 : cell / 2)} stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={ease(f, greyAt, 8)} />}
    </Svg>
  );
};
const COLS4: Span[] = [[0, 1], [0, 2], [0, 3], [0, 4], [3, 4], [2, 4], [1, 4], [1, 2], [2, 3], [1, 3]]; // last three touch neither side
const ROWS3: Span[] = [[0, 1], [0, 2], [0, 3], [2, 3], [1, 3], [1, 2]]; // last one touches neither top nor bottom

// ---------- question card and the five choice chips ----------
const CHOICES = ['12', '25', '35', '48', '60'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 830, y = 170, w, sz = 52, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span style={{ padding: '0 4px' }}>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      In the {mk(m1, '4 by 3')} grid shown, how many rectangles of any size contain {mk(m2, 'at least one')} of the {mk(m3, 'four shaded corner squares')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number }> = ({ x, y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.08, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro, question ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = G43(400, 790, 180);
  return (
    <>
      <Board g={g} pulse={0} />
      <Rc g={g} r={[1, 2, 1, 2]} color={VIO} start={wf(scene, 0, 'rectangle')} dash fa={0} sw={12} />
      <Chip x={1230} y={460} start={wf(scene, 0, 'grab')} color={GRN} size={88}>Grab one?</Chip>
    </>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = G43(400 + (GQ.x0 - 400) * k, 790 + (GQ.yb - 790) * k, 180 + (GQ.cell - 180) * k);
  const wide = wf(scene, 1, 'four squares'), tall = wf(scene, 1, 'three squares');
  return (
    <>
      <Board g={g} pulse={wf(scene, 1, 'four corner')} />
      <Label x={gx(GQ, 2)} y={GQ.yb + 18} center start={wide} size={52} color={AMB} weight={900}>4 wide</Label>
      <Label x={105} y={gy(GQ, 1.5) - 62} w={120} center start={tall} size={52} color={VIO} weight={900}><div style={{ textAlign: 'center' }}>3 tall</div></Label>
      <QCard w={1040} m1={wide} m2={wf(scene, 2, 'at least one')} m3={wf(scene, 2, 'four shaded')} />
      <ChoiceRow x={830} y={560} pulses={['twelve', 'twenty-five', 'thirty-five', 'forty-eight', 'sixty'].map((w) => wf(scene, 3, w))} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const one = wf(scene, 1, 'one'), two = wf(scene, 1, 'two'), four = wf(scene, 1, 'all four');
  const holds = (t: string, s: number, e?: number) => <Chip x={830} y={710} start={s} end={e} color={OK} soft size={56}>{t}</Chip>;
  return (
    <>
      <Board g={GQ} />
      <QCard w={1040} />
      <ChoiceRow x={830} y={560} />
      <Steps g={GQ} color={VIO} end={L2} items={[[[1, 2, 0, 1], wf(scene, 0, 'one little')], [[1, 3, 0, 2], wf(scene, 0, 'up to')], [[0, 4, 0, 3], wf(scene, 0, 'whole')]]} />
      <Label x={830} y={715} start={wf(scene, 0, 'its sides')} end={L2} size={56} color={VIO} weight={900}>sides on the grid lines</Label>
      <Steps g={GQ} color={OK} items={[[[0, 2, 1, 3], one], [[0, 1, 0, 3], two], [[0, 4, 0, 3], four]]} />
      <Hit g={GQ} c={[0, 2]} start={one} />
      <Hit g={GQ} c={[0, 0]} start={two} />
      <Hit g={GQ} c={[3, 0]} start={four} />
      <Hit g={GQ} c={[3, 2]} start={four} />
      {holds('holds 1', one, two)}
      {holds('holds 2', two, four)}
      {holds('holds all 4', four)}
      <Chip x={1230} y={710} start={wf(scene, 1, 'just one')} color={OK} size={56}>just 1 is enough ✓</Chip>
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Board g={G43(60, 590, 115)} />
    <QCard x={546} y={210} w={830} />
    <ChoiceRow x={546} y={660} />
    <Countdown scene={scene} seconds={5} x={1650} y={530} tick={TICK} />
  </>
);

// ---------- solution 1: columns times rows ----------
const Blocks: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <Label x={x} y={y} start={start} size={52} weight={900}>rectangle = <span style={{ color: VIO }}>row block</span> × <span style={{ color: AMB }}>column block</span></Label>
);
const Split: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const touch = wf(scene, 2, 'touches');
  const [o1, o2, o3] = [wf(scene, 3, 'other'), wf(scene, 3, 'corners'), wf(scene, 3, 'same')];
  const X = 830;
  return (
    <>
      <Board g={GM} />
      <RowBand g={GM} r={[1, 3]} start={wf(scene, 0, 'rows')} end={L2} />
      <ColBand g={GM} c={[0, 2]} start={wf(scene, 0, 'columns', 0, -12)} end={L2} />
      <Rc g={GM} r={[0, 2, 1, 3]} color={C.ink} start={wf(scene, 0, 'columns')} end={L2} fa={0} />
      <Blocks x={X} y={190} start={wf(scene, 0, 'every')} />
      <Hi g={GM} kind="v" i={0} start={wf(scene, 1, 'left')} end={at(scene, 2)} />
      <Hi g={GM} kind="v" i={4} start={wf(scene, 1, 'right')} end={at(scene, 2)} />
      <Hi g={GM} kind="h" i={3} start={wf(scene, 1, 'top')} end={at(scene, 2)} />
      <Hi g={GM} kind="h" i={0} start={wf(scene, 1, 'bottom')} end={at(scene, 2)} />
      <Chip x={X} y={290} start={wf(scene, 1, 'left')} color={AMB} soft size={52}>touches left OR right edge</Chip>
      <Label x={X + 30} y={390} start={wf(scene, 1, 'and')} size={56} weight={900}>AND</Label>
      <Chip x={X} y={468} start={wf(scene, 1, 'top')} color={VIO} soft size={52}>touches top OR bottom edge</Chip>
      <Rc g={GM} r={[0, 2, 1, 3]} color={OK} start={touch} end={L4} />
      <Hi g={GM} kind="v" i={0} start={wf(scene, 2, 'left')} end={L4} />
      <Hi g={GM} kind="h" i={3} start={wf(scene, 2, 'top')} end={L4} />
      <Hit g={GM} c={[0, 2]} start={wf(scene, 2, 'top-left')} />
      <Chip x={X} y={610} start={wf(scene, 2, 'top-left')} color={OK} size={52}>left + top → top-left square ✓</Chip>
      <Steps g={GM} color={OK} items={[[[2, 4, 1, 3], o1], [[2, 4, 0, 2], o2], [[0, 2, 0, 2], o3]]} />
      <Hit g={GM} c={[3, 2]} start={o1 + 4} />
      <Hit g={GM} c={[3, 0]} start={o2 + 4} />
      <Hit g={GM} c={[0, 0]} start={o3 + 4} />
      <Label x={X + 30} y={715} start={o3} size={52} color={OK} weight={900}>same for all four corners</Label>
    </>
  );
};

const Dots: React.FC<{ x: number; y: number; ns: number[] }> = ({ x, y, ns }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
    {ns.map((n) => <div key={n} style={{ width: 72, height: 72, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>)}
  </div>
);
const Columns: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const ten = wf(scene, 1, 'ten');
  const mid = wf(scene, 2, 'two middle');
  const a = wf(scene, 3, 'second'), b = wf(scene, 3, 'third'), c = wf(scene, 3, 'both');
  const grey = [a, b, c];
  const six = wf(scene, 4, 'six'), midRow = wf(scene, 5, 'middle row');
  const X = 830, E = 1290;
  return (
    <>
      <Board g={GM} />
      {/* L1–L2: five lines, a block sits between two of them */}
      <ColBand g={GM} c={[0, 2]} start={wf(scene, 0, 'each one')} end={L3} />
      <Lines g={GM} kind="v" start={wf(scene, 0, 'five')} end={L3} />
      <Label x={X} y={180} start={wf(scene, 0, 'column blocks')} end={ten} size={56} color={AMB} weight={900}>column block</Label>
      <Label x={X} y={255} start={wf(scene, 0, 'between')} end={ten} size={52}>between 2 lines</Label>
      <Label x={X} y={330} start={wf(scene, 0, 'five')} end={ten} size={52}>5 lines</Label>
      <EqSplit x={E} y={160} parts={[[T`5 \times`, wf(scene, 1, 'five')], [T`4 =`, wf(scene, 1, 'four')], [T`20`, wf(scene, 1, 'twenty')]]} />
      <EqSplit x={E} y={245} parts={[[T`20 \div 2 =`, wf(scene, 1, 'twice')], [T`10`, ten]]} lastColor={AMB} />
      <Win from={wf(scene, 1, 'each pair')} to={L3}>
        <Dots x={E} y={350} ns={[1, 3]} />
        <div style={{ position: 'absolute', left: E + 170, top: 343, fontSize: 64, fontWeight: 900 }}>=</div>
        <Dots x={E + 225} y={350} ns={[3, 1]} />
        <div style={{ position: 'absolute', left: E, top: 435, fontSize: 48, fontWeight: 800, color: C.muted }}>same pair</div>
      </Win>
      {COLS4.map((s, i) => <Strip key={i} x={X + (i < 5 ? 0 : 215)} y={170 + (i % 5) * 62} cell={44} n={4} s={s} start={ten + i * 2} greyAt={i > 6 ? grey[i - 7] : INF} />)}
      {/* L3–L4: the ones that touch neither side edge */}
      <Hi g={GM} kind="v" i={0} start={wf(scene, 2, 'neither')} end={L5} color={RED} />
      <Hi g={GM} kind="v" i={4} start={wf(scene, 2, 'side')} end={L5} color={RED} />
      <ColBand g={GM} c={[1, 3]} start={mid} end={L4} />
      <ColBand g={GM} c={[1, 2]} start={a} end={b} fa={0.55} />
      <ColBand g={GM} c={[2, 3]} start={b} end={c} fa={0.55} />
      <ColBand g={GM} c={[1, 3]} start={c} end={L5} fa={0.55} />
      <EqSplit x={E} y={330} parts={[[T`10 -`, wf(scene, 3, 'ten')], [T`3 =`, wf(scene, 3, 'three', 0, 0, 1)], [T`7`, wf(scene, 3, 'seven')]]} lastColor={AMB} />
      <Chip x={E} y={432} start={wf(scene, 3, 'seven')} color={AMB} size={52}>7 column blocks</Chip>
      {/* L5–L6: rows */}
      <Lines g={GM} kind="h" start={wf(scene, 4, 'four across')} end={L6} />
      <EqSplit x={E} y={560} parts={[[T`4 \times`, wf(scene, 4, 'four times')], [T`3`, wf(scene, 4, 'three')], [T`\div 2 =`, wf(scene, 4, 'halved')], [T`6`, six]]} lastColor={VIO} />
      {ROWS3.map((s, i) => <Strip key={i} x={X + i * 68} y={600} cell={46} n={3} s={s} upright start={six + i * 2} greyAt={i === 5 ? midRow : INF} />)}
      <RowBand g={GM} r={[1, 2]} start={midRow} fa={0.55} />
      <Hi g={GM} kind="h" i={3} start={wf(scene, 5, 'top')} color={RED} />
      <Hi g={GM} kind="h" i={0} start={wf(scene, 5, 'bottom')} color={RED} />
      <EqSplit x={E} y={645} parts={[[T`6 -`, wf(scene, 5, 'six')], [T`1 =`, wf(scene, 5, 'one')], [T`5`, wf(scene, 5, 'five')]]} lastColor={VIO} />
      <Chip x={E} y={745} start={wf(scene, 5, 'five')} color={VIO} size={52}>5 row blocks</Chip>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const ex: [Span, Span, [number, number]][] = [[[0, 2], [2, 3], [0, 2]], [[2, 4], [0, 2], [3, 0]], [[3, 4], [1, 3], [3, 2]], [[0, 3], [0, 1], [0, 0]]]; // columns, rows, a corner it holds
  const ts = [wf(scene, 0, 'any'), wf(scene, 0, 'pairs'), wf(scene, 0, 'any', 0, 0, 1), wf(scene, 0, 'seven')];
  const seven = wf(scene, 0, 'seven'), ans = wf(scene, 1, 'thirty-five');
  const X = 830;
  return (
    <>
      <Board g={GM} />
      {ex.map(([c, r, h], i) => (
        <React.Fragment key={i}>
          <RowBand g={GM} r={r} start={ts[i]} end={ts[i + 1]} fa={0.22} />
          <ColBand g={GM} c={c} start={ts[i]} end={ts[i + 1]} fa={0.26} />
          <Rc g={GM} r={[c[0], c[1], r[0], r[1]]} color={OK} start={ts[i] + 4} end={ts[i + 1]} />
          <Hit g={GM} c={h} start={ts[i] + 8} end={ts[i + 1]} />
        </React.Fragment>
      ))}
      <Chip x={X} y={190} start={wf(scene, 0, 'column blocks')} color={AMB} size={56}>7 column blocks</Chip>
      <Chip x={X} y={300} start={wf(scene, 0, 'row blocks')} color={VIO} size={56}>5 row blocks</Chip>
      <EqSplit x={X} y={445} size={110} parts={[[T`7 \times`, seven], [T`5 =`, wf(scene, 0, 'five')], [T`35`, ans]]} lastColor={OK} />
      <Confetti x={1420} y={500} start={ans} seed={5} />
      <ChoiceRow x={X} y={680} greenAt={ans} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: take away the misses ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const three = wf(scene, 3, 'three');
  const X = 830, E = 1490;
  return (
    <>
      <Board g={GM} />
      <Label x={X} y={125} start={wf(scene, 0, 'count all')} size={60} weight={900}>all <span style={{ color: RED }}>− misses</span></Label>
      <Steps g={GM} color={RED} end={at(scene, 1)} items={[[[1, 3, 0, 2], wf(scene, 0, 'miss')]]} />
      <EqSplit x={X} y={202} parts={[[T`10 \times`, wf(scene, 1, 'ten')], [T`6 =`, wf(scene, 1, 'six')], [T`60`, wf(scene, 1, 'sixty')], [W('in all'), wf(scene, 1, 'in all')]]} />
      <Chip x={X} y={290} start={wf(scene, 2, 'neither side')} color={RED} soft size={50}>neither side edge</Chip>
      <Label x={X + 30} y={386} start={wf(scene, 2, 'or')} size={48} weight={900}>OR</Label>
      <Chip x={X} y={450} start={wf(scene, 2, 'neither the top')} color={RED} soft size={50}>neither top nor bottom</Chip>
      {/* L3 examples, L4 columns, L5 the middle row */}
      <Steps g={GM} color={RED} end={L4} items={[[[1, 3, 0, 2], wf(scene, 2, 'neither side')], [[0, 3, 1, 2], wf(scene, 2, 'neither the top')]]} />
      <ColBand g={GM} c={[1, 2]} start={three} end={three + 18} fa={0.55} />
      <ColBand g={GM} c={[2, 3]} start={three + 18} end={three + 36} fa={0.55} />
      <ColBand g={GM} c={[1, 3]} start={three + 36} end={L5} fa={0.55} />
      <EqSplit x={E} y={296} parts={[[T`3 \times`, wf(scene, 3, 'three')], [T`6 =`, wf(scene, 3, 'six')], [T`18`, wf(scene, 3, 'eighteen')]]} lastColor={RED} />
      <RowBand g={GM} r={[1, 2]} start={wf(scene, 4, 'middle row')} end={L6} fa={0.55} />
      <EqSplit x={E} y={458} size={60} parts={[[T`1 \times`, wf(scene, 4, 'middle row')], [T`10 =`, wf(scene, 4, 'ten')], [T`10`, wf(scene, 4, 'ten', 0, 0, 1)]]} lastColor={RED} />
      {/* L6: in both lists */}
      <RowBand g={GM} r={[1, 2]} start={wf(scene, 5, 'middle row')} end={L7} fa={0.25} />
      <ColBand g={GM} c={[1, 3]} start={wf(scene, 5, 'three')} end={L7} fa={0.25} />
      <Steps g={GM} color={RED} end={L7} items={[[[1, 2, 1, 2], wf(scene, 5, 'three')], [[2, 3, 1, 2], wf(scene, 5, 'is in')], [[1, 3, 1, 2], wf(scene, 5, 'lists')]]} />
      <Chip x={X} y={590} start={wf(scene, 5, 'both lists')} end={L7} color={AMB} size={52}>in both lists: 3</Chip>
      <Label x={X + 30} y={690} start={wf(scene, 5, 'counted')} end={L7} size={52} color={RED} weight={900}>counted twice</Label>
      {/* L7: both lists again; L8: a miss, then a hit */}
      <ColBand g={GM} c={[1, 3]} start={wf(scene, 6, 'eighteen')} end={L8} fa={0.25} />
      <RowBand g={GM} r={[1, 2]} start={wf(scene, 6, 'ten')} end={L8} fa={0.25} />
      <Rc g={GM} r={[1, 3, 0, 2]} color={RED} start={wf(scene, 7, 'misses')} end={wf(scene, 7, 'hits')} />
      <Rc g={GM} r={[0, 2, 1, 3]} color={OK} start={wf(scene, 7, 'hits')} />
      <Hit g={GM} c={[0, 2]} start={wf(scene, 7, 'hits', 0, 4)} />
      <EqSplit x={X} y={557} parts={[[T`18 +`, wf(scene, 6, 'eighteen')], [T`10 -`, wf(scene, 6, 'ten')], [T`3 =`, wf(scene, 6, 'three')], [T`25`, wf(scene, 6, 'twenty-five')], [W('misses'), wf(scene, 6, 'misses')]]} />
      <EqSplit x={X} y={645} parts={[[T`60 -`, wf(scene, 6, 'sixty')], [T`25 =`, wf(scene, 6, 'twenty-five', 0, 0, 1)], [T`35`, wf(scene, 6, 'thirty-five')]]} lastColor={OK} />
      <Chip x={X} y={745} start={wf(scene, 7, 'when the')} color={GRN} size={48}>use it when misses are easier to spot</Chip>
    </>
  );
};

// ---------- traps: one card per wrong choice ----------
const CW = 445;
const CX = (k: number) => 45 + k * 462;
const TCard: React.FC<{ k: number; from: number; to?: number; head: string; strike: number; children: React.ReactNode }> = ({ k, from, to = INF, head, strike, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - 0.5 * ease(f, to, 8)) }}>
      <div style={{ position: 'absolute', left: CX(k), top: 135, width: CW, height: 700, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: CX(k), top: 145, width: CW, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', fontSize: 72, fontWeight: 900, color: RED, whiteSpace: 'nowrap', lineHeight: 1.2 }}>
          <span style={{ color: C.muted, marginRight: 14 }}>{head[0]}</span>{head.slice(1)}
          <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, borderRadius: 5, width: `calc(${ease(f, strike, 10) * 100}% + ${ease(f, strike, 10) * 20}px)`, background: C.ink }} />
        </div>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const G = (k: number) => G43(CX(k) + 32, 535, 95);
  const mid = (k: number) => CX(k) + CW / 2;
  const line = (k: number, y: number, s: number, t: React.ReactNode, color: string = RED, end?: number) => <Label x={mid(k)} y={y} center start={s} end={end} size={48} color={color} weight={900}>{t}</Label>;
  const right = wf(scene, 2, 'right'), top = wf(scene, 2, 'top');
  return (
    <>
      <TCard k={0} from={0} to={L[1]} head="B25" strike={wf(scene, 0, 'stop')}>
        <Board g={G(0)} />
        <Steps g={G(0)} color={RED} items={[[[1, 2, 1, 2], wf(scene, 0, 'rectangles')], [[1, 3, 0, 3], wf(scene, 0, 'miss')], [[0, 3, 1, 2], wf(scene, 0, 'corner')]]} />
        {line(0, 560, wf(scene, 0, 'miss'), 'only the misses')}
        {line(0, 640, wf(scene, 0, 'take'), 'take them away:', C.ink)}
        <EqSplit x={mid(0)} y={715} center parts={[[T`60 - 25`, wf(scene, 0, 'sixty')]]} />
      </TCard>
      <TCard k={1} from={L[1]} to={L[3]} head="A12" strike={wf(scene, 1, 'only')}>
        <Board g={G(1)} />
        <Rc g={G(1)} r={[0, 1, 0, 1]} color={RED} start={wf(scene, 1, 'bottom-left')} end={right} />
        <Steps g={G(1)} color={RED} items={[[[0, 1, 0, 1], right], [[0, 2, 0, 1], right + 9], [[0, 3, 0, 1], right + 18], [[0, 4, 0, 1], wf(scene, 2, 'four')], [[0, 2, 0, 1], top], [[0, 2, 0, 2], top + 10], [[0, 2, 0, 3], wf(scene, 2, 'three')]]} />
        {line(1, 560, wf(scene, 1, 'only'), 'bottom-left only')}
        {line(1, 625, wf(scene, 2, 'four'), 'right side: 4', C.ink)}
        {line(1, 683, wf(scene, 2, 'three'), 'top: 3', C.ink)}
        <EqSplit x={mid(1)} y={738} center size={60} parts={[[T`4 \times`, wf(scene, 2, 'four times')], [T`3 =`, wf(scene, 2, 'three', 0, 0, 1)], [T`12`, wf(scene, 2, 'twelve')]]} />
      </TCard>
      <TCard k={2} from={L[3]} to={L[5]} head="D48" strike={wf(scene, 4, 'twice')}>
        <Board g={G(2)} />
        <Steps g={G(2)} color={RED} end={L[4]} items={cornersOf(GM).map((c, i) => [cellR(c), wf(scene, 3, 'for all') + i * 9] as [R, number])} />
        <Steps g={G(2)} color={RED} items={[[[0, 4, 2, 3], wf(scene, 4, 'full top')], [[0, 4, 0, 3], wf(scene, 4, 'whole grid')]]} />
        <EqSplit x={mid(2)} y={560} center size={60} parts={[[T`12 \times`, wf(scene, 3, 'twelve')], [T`4 = 48`, wf(scene, 3, 'four')]]} />
        {line(2, 655, wf(scene, 4, 'twice'), 'top row: ×2')}
        {line(2, 735, wf(scene, 4, 'four times'), 'whole grid: ×4')}
      </TCard>
      <TCard k={3} from={L[5]} head="E60" strike={wf(scene, 5, 'no corner')}>
        <Board g={G(3)} />
        <Rc g={G(3)} r={[0, 4, 0, 3]} color={VIO} start={wf(scene, 5, 'every')} end={wf(scene, 5, 'but')} />
        <Rc g={G(3)} r={[1, 3, 1, 2]} color={RED} start={wf(scene, 5, 'two middle')} fa={0.35} />
        {line(3, 560, wf(scene, 5, 'every'), 'all rectangles', C.ink)}
        <EqSplit x={mid(3)} y={635} center size={60} parts={[[T`10 \times 6 = 60`, wf(scene, 5, 'every')]]} />
        {line(3, 735, wf(scene, 5, 'hold'), 'holds no corner')}
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VNote: React.FC<{ x: number; y: number; w: number; start: number }> = (p) => <Note {...p} color={GRN} size={56}>How many rectangles contain at least one shaded corner square?</Note>;
const Variant: SceneComponent = ({ scene }) => {
  const g = G55(240, 750, 114);
  return (
    <>
      <Board g={g} pulse={wf(scene, 0, 'four')} />
      <Label x={gx(g, 2.5)} y={g.yb + 14} center start={wf(scene, 0, 'five')} size={52} color={AMB} weight={900}>5 wide</Label>
      <Label x={150} y={gy(g, 2.5) - 62} w={120} center start={wf(scene, 0, 'five', 0, 0, 1)} size={52} color={VIO} weight={900}><div style={{ textAlign: 'center' }}>5 tall</div></Label>
      <Chip x={920} y={220} start={0} color={GRN} size={64}>Your turn!</Chip>
      <VNote x={920} y={370} w={880} start={at(scene, 1)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board g={G55(80, 770, 112)} />
    <VNote x={700} y={270} w={690} start={0} />
    <Countdown scene={scene} seconds={5} x={1650} y={530} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G55(110, 750, 108);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const X = 730, E = 1390;
  const s1 = wf(scene, 1, 'three', 0, 0, 1), s2 = wf(scene, 1, 'two pairs'), s3 = wf(scene, 1, 'all three');
  const inside: [Span, number, number, number][] = [ // block, strip column, strip row, frame
    [[1, 2], 0, 0, s1], [[2, 3], 1, 0, s1 + 9], [[3, 4], 2, 0, s1 + 18], [[1, 3], 0, 1, s2], [[2, 4], 1, 1, s2 + 12], [[1, 4], 0, 2, s3],
  ];
  const nine = wf(scene, 3, 'nine row');
  return (
    <>
      <Board g={g} />
      <Lines g={g} kind="v" start={wf(scene, 0, 'six')} end={L2} step={5} />
      <EqSplit x={X} y={165} parts={[[T`6 \times`, wf(scene, 0, 'six times')], [T`5`, wf(scene, 0, 'five')], [T`\div 2 =`, wf(scene, 0, 'halved')], [T`15`, wf(scene, 0, 'fifteen')], [W('column blocks'), wf(scene, 0, 'column blocks')]]} />
      {/* L2: inside the three middle columns */}
      <ColBand g={g} c={[1, 4]} start={wf(scene, 1, 'three middle')} end={L3} fa={0.18} />
      {inside.map(([s, cx, ry, t], i) => (
        <React.Fragment key={i}>
          <ColBand g={g} c={s} start={t} end={inside[i + 1]?.[3] ?? L3} fa={0.45} />
          <Strip x={X + cx * 215} y={280 + ry * 66} cell={38} n={5} s={s} start={t} greyAt={L3} />
        </React.Fragment>
      ))}
      <EqSplit x={E} y={330} parts={[[T`3 +`, s1], [T`2 +`, s2], [T`1 =`, s3], [T`6`, wf(scene, 1, 'six')]]} />
      {/* L3–L5 */}
      <Hi g={g} kind="v" i={0} start={wf(scene, 2, 'touch')} end={L4} />
      <Hi g={g} kind="v" i={5} start={wf(scene, 2, 'side edge')} end={L4} />
      <EqSplit x={X} y={490} parts={[[T`15 -`, wf(scene, 2, 'fifteen')], [T`6 =`, wf(scene, 2, 'six')], [T`9`, wf(scene, 2, 'nine')]]} lastColor={AMB} />
      <Chip x={1180} y={487} start={wf(scene, 2, 'nine')} color={AMB} size={52}>9 column blocks</Chip>
      <RowBand g={g} r={[1, 4]} start={wf(scene, 3, 'rows')} end={nine} fa={0.18} />
      <Hi g={g} kind="h" i={5} start={wf(scene, 3, 'top')} />
      <Hi g={g} kind="h" i={0} start={wf(scene, 3, 'bottom')} />
      <Label x={X} y={598} start={wf(scene, 3, 'same way')} size={52} weight={900}>rows: same way</Label>
      <Chip x={1180} y={590} start={nine} color={VIO} size={52}>9 row blocks</Chip>
      <EqSplit x={X} y={700} size={96} parts={[[T`9 \times`, wf(scene, 3, 'nine times')], [T`9 =`, wf(scene, 3, 'nine is')], [T`81`, L5]]} lastColor={OK} />
      <Confetti x={1450} y={740} start={L5} seed={9} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win to={L2}>
        <Board g={GM} />
        <RowBand g={GM} r={[1, 3]} start={wf(scene, 0, 'row block')} />
        <ColBand g={GM} c={[0, 2]} start={wf(scene, 0, 'column block')} />
        <Rc g={GM} r={[0, 2, 1, 3]} color={C.ink} start={wf(scene, 0, 'column block')} fa={0} />
        <Blocks x={830} y={300} start={wf(scene, 0, 'a rectangle')} />
        <Chip x={830} y={450} start={wf(scene, 0, 'count each')} color={GRN} size={60}>count each on its own</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={290} center start={L2 + 4} size={88} weight={900}>all <span style={{ color: RED }}>− misses</span></Label>
        <Chip x={960} y={470} center start={wf(scene, 1, 'watch')} color={AMB} size={60}>watch for any counted twice</Chip>
      </Win>
      <Win from={L3}>
        <Board g={GM} />
        <RowBand g={GM} r={[1, 2]} start={wf(scene, 2, 'rows')} />
        <ColBand g={GM} c={[2, 3]} start={wf(scene, 2, 'columns')} />
        <Label x={830} y={380} start={wf(scene, 2, 'split')} size={72} weight={900}>split it: <span style={{ color: VIO }}>rows</span> × <span style={{ color: AMB }}>columns</span></Label>
      </Win>
      <SignOff start={wf(scene, 2, 'enjoy', 0, -6)} text="Enjoy the puzzle hunt!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-columns': Columns,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the 4-wide, 3-tall grid with grey corners and one dashed rectangle that holds none. No answer, no counts.
export const Thumb: React.FC = () => {
  const g = G43(10, 460, 150);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['1, 2 or', <span key="u" style={{ color: RED }}>All 4?</span>]}>
      <svg width={620} height={470} viewBox="0 0 620 470">
        <GridArt g={g} sw={6} />
        <rect x={gx(g, 1)} y={gy(g, 2)} width={g.cell} height={g.cell} fill="none" stroke={VIO} strokeWidth={14} strokeDasharray="26 16" />
      </svg>
    </ThumbFrame>
  );
};
