import React from 'react';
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

export const SLUG = '2026-12-24-plus-sign-rectangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GHOST = '#9aa3b5';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). Compound words keep their hyphen. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={`{}${t}{}`} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- the plus ----------
type G = { x: number; y: number; s: number };
type Cell = [number, number]; // column, row (row 0 is the top)
const gx = (g: G, i: number) => g.x + g.s * i;
const gy = (g: G, j: number) => g.y + g.s * j;
const MAIN: G = { x: 150, y: 270, s: 110 };
const GV: G = { x: 150, y: 190, s: 88 };
const PLUS: Cell[] = [...[0, 1, 2, 3, 4].map((c): Cell => [c, 2]), ...[0, 1, 3, 4].map((r): Cell => [2, r])];
const TALL: Cell[] = [...[0, 1, 2, 3, 4, 5, 6].map((r): Cell => [1, r]), [0, 3], [2, 3]];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const op = (f: number, start: number, end = INF) => ease(f, start, 8) * (1 - ease(f, end - 6, 6));
const rowRect = (c: number, len: number) => [c, c + len, 2, 3];
const colRect = (r: number, len: number) => [2, 3, r, r + len];

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

/** The figure: white unit squares with grid lines. `at(c, r)` = frame each square appears (default `start`). */
const Shape: React.FC<{ g: G; cells?: Cell[]; start?: number; at?: (c: number, r: number) => number }> = ({ g, cells = PLUS, start = 0, at: cellAt }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {cells.map(([c, r]) => (
        <rect key={`${c}-${r}`} x={gx(g, c)} y={gy(g, r)} width={g.s} height={g.s} fill="#fff" stroke="#333" strokeWidth={3} opacity={op(f, cellAt ? cellAt(c, r) : start)} />
      ))}
    </Svg>
  );
};

/** A rectangle snapped to grid lines: columns x0..x1, rows y0..y1 (line numbers). */
const Rc: React.FC<{ g: G; r: number[]; color: string; fill?: number; w?: number; dash?: string; start?: number; end?: number; a?: number }> = ({
  g, r, color, fill = 0.2, w = 6, dash, start = 0, end = INF, a = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const [x0, x1, y0, y1] = r;
  return (
    <Svg>
      <rect x={gx(g, x0)} y={gy(g, y0)} width={(x1 - x0) * g.s} height={(y1 - y0) * g.s} fill={fill > 0 ? color : 'none'} fillOpacity={fill} stroke={w > 0 ? color : 'none'} strokeWidth={w} strokeDasharray={dash} opacity={op(f, start, end) * a} />
    </Svg>
  );
};

/** One strip stepping through its places (items = [rect, frame]); earlier places stay as faint ghosts. */
const Steps: React.FC<{ g: G; items: [number[], number][]; color: string; end?: number }> = ({ g, items, color, end = INF }) => {
  const f = useCurrentFrame();
  const shown = items.filter(([, t]) => f >= t);
  return (
    <>
      {shown.map(([r, t], k) => {
        const last = k === shown.length - 1;
        return <Rc key={k} g={g} r={r} color={color} start={t} end={end} a={last ? 1 : 0.3} fill={last ? 0.25 : 0.06} w={last ? 7 : 3} />;
      })}
    </>
  );
};

/** A "×n" counter that goes up at each frame in `times`. */
const Counter: React.FC<{ x: number; y: number; times: number[]; end?: number; color?: string }> = ({ x, y, times, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  const n = times.filter((t) => f >= t).length;
  if (n === 0 || f >= end) return null;
  const t = times[n - 1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, t))})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7), background: color, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 64, fontWeight: 900 }}>×{n}</div>
  );
};

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 96, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, start))})`, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>;
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The plus sign is made of {mk(m1, '9 equal squares')}, as shown. How many {mk(m2, 'rectangles of any size')} are in the figure? {mk(m3, '(A square counts as a rectangle.)')}
    </div>
  );
};
const CHOICES = ['15', '25', '28', '29', '30'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const center = (g: G, c: number, r: number) => ({ x: gx(g, c + 0.5), y: gy(g, r + 0.5) });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Shape g={MAIN} />
    <Chip x={900} y={400} start={wf(scene, 0, 'many')} color={GRN} size={80}>Guess!</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const sq = w(1, 'square');
  const pulses = [w(2, 'fifteen'), w(2, 'twenty-five'), w(2, 'twenty-eight'), w(2, 'twenty-nine'), w(2, 'thirty')];
  return (
    <>
      <Shape g={MAIN} />
      <Rc g={MAIN} r={[0, 1, 2, 3]} color={GRN} start={sq} end={sq + 60} />
      <QCard x={760} y={150} w={1100} sz={48} m1={w(0, 'nine')} m2={w(1, 'rectangles')} m3={sq} />
      <ChoiceRow x={760} y={640} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const L2 = at(scene, 1);
  const t1 = w(0, 'small'), t2 = w(0, 'two'), t3 = w(0, 'longer');
  const bad = center(MAIN, 1, 1);
  return (
    <>
      <Shape g={MAIN} />
      <QCard x={760} y={150} w={1100} sz={48} />
      <ChoiceRow x={760} y={480} size={52} />
      <Rc g={MAIN} r={[3, 4, 2, 3]} color={GRN} start={t1} end={t2} />
      <Rc g={MAIN} r={[3, 5, 2, 3]} color={GRN} start={t2} end={t3} />
      <Rc g={MAIN} r={[2, 5, 2, 3]} color={GRN} start={t3} end={L2} />
      <Chip x={760} y={610} start={t1} end={t2} color={GRN} soft size={52}>1 square</Chip>
      <Chip x={760} y={610} start={t2} end={t3} color={GRN} soft size={52}>strip of 2</Chip>
      <Chip x={760} y={610} start={t3} end={L2} color={GRN} soft size={52}>strip of 3</Chip>
      <Rc g={MAIN} r={[1, 3, 1, 3]} color={RED} start={w(1, 'part')} />
      <Mk x={bad.x} y={bad.y} start={w(1, 'inside')} size={110}>✗</Mk>
      <Chip x={760} y={610} start={w(1, 'stay')} color={RED} soft size={52}>every part inside the plus</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={48} y={150} />
    <ChoiceRow x={60} y={420} size={52} />
    <Shape g={{ x: 100, y: 530, s: 56 }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: two arms ----------
const Arms: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L3 = at(scene, 2);
  const t0 = w(1, 'corner');
  const corners = [[1, 3, 1, 3], [2, 4, 1, 3], [1, 3, 2, 4], [2, 4, 2, 4]];
  const empty: Cell[] = [[1, 1], [3, 1], [1, 3], [3, 3]];
  return (
    <>
      <Shape g={MAIN} />
      <Rc g={MAIN} r={[0, 5, 2, 3]} color={GRN} fill={0.25} w={0} start={w(0, 'row')} />
      <Rc g={MAIN} r={[2, 3, 0, 5]} color={VIO} fill={0.25} w={0} start={w(0, 'column')} />
      <Chip x={760} y={220} start={w(0, 'five')} color={GRN} soft size={52}>row of 5</Chip>
      <Chip x={760} y={340} start={w(0, 'five', 1)} color={VIO} soft size={52}>column of 5</Chip>
      {corners.map((r, k) => {
        const e = center(MAIN, empty[k][0], empty[k][1]);
        return (
          <React.Fragment key={k}>
            <Rc g={MAIN} r={r} color={RED} fill={0.1} start={t0 + k * 36} end={t0 + (k + 1) * 36} />
            <Mk x={e.x} y={e.y} start={t0 + k * 36 + 4} end={t0 + (k + 1) * 36} size={90}>✗</Mk>
          </React.Fragment>
        );
      })}
      <Chip x={760} y={460} start={w(1, 'two')} end={L3} color={AMB} soft size={52}>needs a 2 by 2 block</Chip>
      <Chip x={760} y={460} start={w(2, 'no')} color={RED} soft size={52}>no 2 by 2 block</Chip>
      <Rc g={MAIN} r={[0, 5, 2, 3]} color={GRN} fill={0} w={10} start={w(2, 'row')} />
      <Rc g={MAIN} r={[2, 3, 0, 5]} color={VIO} fill={0} w={10} start={w(2, 'column')} />
      <Chip x={760} y={580} start={w(2, 'lies')} color={AMB} size={56}>in the row or the column</Chip>
    </>
  );
};

// ---------- solution 1: count the row ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const run = (len: number, t0: number, step: number) => Array.from({ length: 6 - len }, (_, k) => t0 + k * step);
  const g1 = run(1, w(0, 'there'), 12), g2 = run(2, w(1, 'two'), 14), g3 = run(3, w(1, 'three'), 24), g4 = run(4, w(2, 'four'), 24), g5 = [w(2, 'fits')];
  const groups: [number, number[], number][] = [[1, g1, L1], [2, g2, w(1, 'strip', 0, 1)], [3, g3, L2], [4, g4, w(2, 'the')], [5, g5, L3]];
  const turn = ease(f, w(4, 'standing'), 26);
  const tf = w(4, 'standing') + 34;
  const cx = gx(MAIN, 2.5), cy = gy(MAIN, 2.5);
  return (
    <>
      <Shape g={MAIN} />
      <Rc g={MAIN} r={[0, 5, 2, 3]} color={GRN} fill={0.22} w={0} />
      <Rc g={MAIN} r={[2, 3, 0, 5]} color={VIO} fill={0.08} w={0} end={tf} />
      <Rc g={MAIN} r={[2, 3, 0, 5]} color={VIO} fill={0.22} w={0} start={tf} />
      {groups.map(([len, ts, end]) => (
        <React.Fragment key={len}>
          <Steps g={MAIN} items={ts.map((t, k) => [rowRect(k, len), t] as [number[], number])} color={GRN} end={end} />
          <Counter x={1130} y={250} times={ts} end={end} />
          <Chip x={760} y={250} start={ts[0]} end={end} color={GRN} soft size={52}>length {len}</Chip>
          <Label x={1080 + 130 * (len - 1)} y={385} start={ts[0]} size={56}>{len}</Label>
          <Label x={1080 + 130 * (len - 1)} y={465} start={ts[ts.length - 1]} size={56} color={GRN} weight={900}>{ts.length}</Label>
        </React.Fragment>
      ))}
      <Label x={760} y={385} center={false} start={g1[0]} size={56}>length</Label>
      <Label x={760} y={465} center={false} start={g1[0]} size={56} color={GRN}>places</Label>
      <EqSplit x={760} y={565} size={80} lastColor={GRN} parts={[
        [T`5`, w(3, 'five')], [T`+ 4`, w(3, 'four')], [T`+ 3`, w(3, 'three')], [T`+ 2`, w(3, 'two')], [T`+ 1`, w(3, 'one')], [T`=`, w(3, 'is')], [T`15`, w(3, 'fifteen')],
      ]} />
      <Chip x={760} y={700} start={w(3, 'fifteen')} color={GRN} size={60}>row: 15</Chip>
      <Svg>
        <rect x={-2.5 * MAIN.s} y={-MAIN.s / 2} width={5 * MAIN.s} height={MAIN.s} fill={GRN} fillOpacity={0.15} stroke={GRN} strokeWidth={8} strokeDasharray="14 8" transform={`translate(${cx} ${cy}) rotate(${90 * turn})`} opacity={f >= w(4, 'standing') - 1 ? 1 - ease(f, tf, 14) : 0} />
      </Svg>
      <Chip x={1100} y={700} start={w(4, 'fifteen')} color={VIO} size={60}>column: 15</Chip>
    </>
  );
};

// ---------- solution 1: the overlap ----------
const Overlap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Shape g={MAIN} />
      <Rc g={MAIN} r={[0, 5, 2, 3]} color={GRN} fill={0.22} w={0} />
      <Rc g={MAIN} r={[2, 3, 0, 5]} color={VIO} fill={0.22} w={0} />
      <Rc g={MAIN} r={[2, 3, 2, 3]} color={AMB} fill={0} w={8} start={w(1, 'middle')} />
      <EqSplit x={760} y={240} end={w(2, 'thirty')} size={80} parts={[[T`15`, w(0, 'fifteen')], [T`+ 15`, w(0, 'fifteen', 0, 1)], [T`= 30`, w(0, 'thirty')], [ac('?'), w(0, 'wait')]]} />
      <Chip x={760} y={365} start={w(1, 'row')} end={L3} color={GRN} soft size={52}>in the row's 15</Chip>
      <Chip x={760} y={480} start={w(1, 'column')} end={L3} color={VIO} soft size={52}>in the column's 15</Chip>
      <Chip x={760} y={595} start={w(1, 'counted')} end={L3} color={AMB} size={60}>counted twice</Chip>
      <EqSplit x={760} y={240} size={90} parts={[[T`30`, w(2, 'thirty')], [T`-`, w(2, 'minus')], [T`1`, w(2, 'one')], [T`=`, L4], [T`29`, w(3, 'twenty-nine')]]} lastColor={OK} />
      <ChoiceRow x={760} y={725} size={48} greenAt={end} />
      <Confetti x={1560} y={440} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by length ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const run = (len: number, vert: boolean, t0: number, step: number, color: string, end: number) => (
    <Steps g={MAIN} items={Array.from({ length: 6 - len }, (_, k) => [vert ? colRect(k, len) : rowRect(k, len), t0 + k * step] as [number[], number])} color={color} end={end} />
  );
  const Y = [170, 253, 336, 419, 502];
  const lab = (n: number) => T`\text{length ${n}: }`;
  return (
    <>
      <Shape g={MAIN} />
      {/* L1: all nine squares, the middle one once */}
      {PLUS.map(([c, r]) => <Rc key={`${c}-${r}`} g={MAIN} r={[c, c + 1, r, r + 1]} color={GRN} fill={0.2} w={3} start={w(1, 'nine')} end={L2} />)}
      <Rc g={MAIN} r={[2, 3, 2, 3]} color={AMB} fill={0} w={8} start={w(1, 'middle')} end={L2} />
      <Label x={1250} y={Y[0]} center={false} start={w(1, 'middle')} size={48} weight={900} color={AMB}>middle: once</Label>
      <EqSplit x={760} y={Y[0]} size={56} parts={[[lab(1), w(1, 'single')], [T`9`, w(1, 'nine')]]} />
      {/* L2 */}
      {run(2, false, w(2, 'lying'), 8, GRN, w(2, 'standing'))}
      {run(2, true, w(2, 'standing'), 8, VIO, L3)}
      <EqSplit x={760} y={Y[1]} size={56} parts={[[lab(2), w(2, 'strips')], [T`4 +`, w(2, 'four')], [T`4`, w(2, 'four', 0, 1)], [T`= 8`, w(2, 'eight')]]} />
      {/* L3 */}
      {run(3, false, w(3, 'three', -14), 8, GRN, w(3, 'three', 0, 2))}
      {run(3, true, w(3, 'three', 0, 2), 8, VIO, w(3, 'strips', 0, 1))}
      {run(4, false, w(3, 'two', -12), 12, GRN, w(3, 'two', -7, 1))}
      {run(4, true, w(3, 'two', -7, 1), 12, VIO, L4)}
      <EqSplit x={760} y={Y[2]} size={56} parts={[[lab(3), w(3, 'strips')], [T`3 +`, w(3, 'three', 0, 1)], [T`3`, w(3, 'three', 0, 2)], [T`= 6`, w(3, 'six')]]} />
      <EqSplit x={760} y={Y[3]} size={56} parts={[[lab(4), w(3, 'strips', 0, 1)], [T`2 +`, w(3, 'two')], [T`2`, w(3, 'two', 0, 1)], [T`= 4`, w(3, 'four', 0, 1)]]} />
      {/* L4 */}
      {run(5, false, w(4, 'lying'), 8, GRN, w(4, 'standing'))}
      {run(5, true, w(4, 'standing'), 8, VIO, L5)}
      <EqSplit x={760} y={Y[4]} size={56} parts={[[lab(5), w(4, 'strips')], [T`1 +`, w(4, 'one')], [T`1`, w(4, 'one', 0, 1)], [T`= 2`, w(4, 'two')]]} />
      {/* L5 */}
      <EqSplit x={760} y={590} size={72} lastColor={OK} parts={[[T`9`, w(5, 'nine')], [T`+ 8`, w(5, 'eight')], [T`+ 6`, w(5, 'six')], [T`+ 4`, w(5, 'four')], [T`+ 2`, w(5, 'two')], [T`=`, w(5, 'is')], [T`29`, w(5, 'twenty-nine')]]} />
      {/* L6 */}
      <Chip x={760} y={705} start={w(6, 'anything')} color={GRN} soft size={52}>nothing counted twice</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const hdr = (val: string, letter: string, s: number, e: number) => (
    <Chip x={800} y={195} start={s} end={e} color={RED} size={60}>{letter} {val}</Chip>
  );
  const mid = center(MAIN, 2, 2);
  const redAt = w(2, 'two');
  const row3 = f >= redAt ? T`30 - 1 - ${rc('1')} = 28` : T`30 - 1`;
  return (
    <>
      <Shape g={MAIN} />
      {/* L0: 15 */}
      <Card x={760} y={170} w={1100} h={380} start={0} end={L1} />
      {hdr('15', 'A', w(0, 'fifteen'), L1)}
      <Rc g={MAIN} r={[0, 5, 2, 3]} color={GRN} fill={0.2} w={8} start={w(0, 'row')} end={L1} />
      <EqSplit x={800} y={312} end={L1} size={64} parts={[[T`15 =`, w(0, 'fifteen')], [W('row only'), w(0, 'row')]]} />
      <Rc g={MAIN} r={[2, 3, 0, 5]} color={VIO} fill={0.3} w={8} start={w(0, 'column')} end={L1} />
      <Chip x={800} y={425} start={w(0, 'column')} end={L1} color={RED} soft size={52}>column left out</Chip>
      <Mk x={1110} y={243} start={w(0, 'column')} end={L1} size={90}>✗</Mk>
      {/* L1: 30 */}
      <Card x={760} y={170} w={1100} h={380} start={L1} end={L2} />
      {hdr('30', 'E', w(1, 'thirty'), L2)}
      <EqSplit x={800} y={312} end={L2} size={64} parts={[[T`15 + 15 =`, w(1, 'adds')], [T`30`, w(1, 'both')]]} />
      <Rc g={MAIN} r={[2, 3, 2, 3]} color={AMB} fill={0.15} w={8} start={w(1, 'middle')} end={L2} />
      <Chip x={800} y={425} start={w(1, 'counted')} end={L2} color={AMB} soft size={52}>middle: counted twice</Chip>
      <Mk x={1110} y={243} start={w(1, 'forgets')} end={L2} size={90}>✗</Mk>
      {/* L2: 28 */}
      <Card x={760} y={170} w={1100} h={380} start={L2} end={L3} />
      {hdr('28', 'C', w(2, 'twenty-eight'), L3)}
      <EqSplit x={800} y={312} end={L3} size={64} parts={[[row3, w(2, 'takes')]]} />
      <Mk x={mid.x} y={mid.y} start={w(2, 'twenty-eight')} end={w(2, 'away')} size={64} color={AMB}>×2</Mk>
      <Mk x={mid.x} y={mid.y} start={w(2, 'away')} end={w(2, 'times')} size={64} color={AMB}>×1</Mk>
      <Mk x={mid.x} y={mid.y} start={w(2, 'times')} end={L3} size={64} color={RED}>×0</Mk>
      <Mk x={1110} y={243} start={w(2, "isn't")} end={L3} size={90}>✗</Mk>
      <Chip x={800} y={425} start={w(2, "isn't")} end={L3} color={RED} soft size={52}>middle: counted 0 times</Chip>
      {/* L3-L4: 25 */}
      <Card x={760} y={170} w={1100} h={380} start={L3} />
      {hdr('25', 'B', w(3, 'twenty-five'), INF)}
      <EqSplit x={800} y={312} size={64} parts={[[T`5 \times`, w(3, 'five')], [T`5 =`, w(3, 'five', 0, 1)], [T`25`, w(3, 'five', 8, 1)]]} />
      {[0, 1, 3, 4].flatMap((c) => [0, 1, 3, 4].map((q) => <Rc key={`${c}-${q}`} g={MAIN} r={[c, c + 1, q, q + 1]} color={RED} fill={0} w={3} a={0.5} start={w(4, 'fill')} />))}
      <Rc g={MAIN} r={[0, 5, 0, 5]} color={RED} fill={0.1} w={6} dash="14 10" start={w(4, 'fill')} />
      <EqSplit x={800} y={425} size={64} parts={[[W('25 small squares'), w(4, 'small')]]} />
      <Mk x={1110} y={243} start={w(4, "doesn't")} size={90}>✗</Mk>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const t1 = w(0, 'column'), t2 = w(0, 'row');
  const at2 = (c: number, r: number) => (c === 1 ? t1 + r * 5 : t2 + c * 4);
  return (
    <>
      <Chip x={760} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Shape g={GV} cells={TALL} at={at2} />
      <Label x={380} y={215} center={false} start={w(0, 'seven')} size={52} color={VIO} weight={900}>column of 7</Label>
      <Label x={450} y={468} center={false} start={w(0, 'three')} size={52} color={GRN} weight={900}>row of 3</Label>
      <Chip x={760} y={300} start={w(1, 'how')} color={GRN} size={56}>How many rectangles of any size?</Chip>
      <Label x={780} y={425} center={false} start={w(1, 'size')}>(A square counts as a rectangle.)</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Shape g={GV} cells={TALL} />
    <Label x={380} y={215} center={false} start={0} size={52} color={VIO} weight={900}>column of 7</Label>
    <Label x={450} y={468} center={false} start={0} size={52} color={GRN} weight={900}>row of 3</Label>
    <Chip x={760} y={170} start={0} color={GRN} size={56}>How many rectangles of any size?</Chip>
    <Label x={780} y={290} center={false} start={0}>(A square counts as a rectangle.)</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const X = 620;
  return (
    <>
      <Shape g={GV} cells={TALL} />
      <Rc g={GV} r={[1, 2, 0, 7]} color={VIO} fill={0.25} w={0} start={w(0, 'column')} />
      <Rc g={GV} r={[0, 3, 3, 4]} color={GRN} fill={0.25} w={0} start={w(1, 'row')} />
      <EqSplit x={X} y={220} size={64} lastColor={VIO} parts={[
        [T`7`, w(0, 'seven')], [T`+ 6`, w(0, 'six')], [T`+ 5`, w(0, 'five')], [T`+ 4`, w(0, 'four')], [T`+ 3`, w(0, 'three')], [T`+ 2`, w(0, 'two')], [T`+ 1`, w(0, 'one')], [T`=`, w(0, 'is')], [T`28`, w(0, 'twenty-eight')],
      ]} />
      <EqSplit x={X} y={330} size={64} lastColor={GRN} parts={[[T`3`, w(1, 'three')], [T`+ 2`, w(1, 'two')], [T`+ 1`, w(1, 'one')], [T`=`, w(1, 'is')], [T`6`, w(1, 'six')]]} />
      <EqSplit x={X} y={440} size={64} parts={[[T`28`, w(2, 'twenty-eight')], [T`+ 6`, w(2, 'six')], [T`=`, w(2, 'is')], [T`34`, w(2, 'thirty-four')]]} />
      <Rc g={GV} r={[1, 2, 3, 4]} color={AMB} fill={0} w={8} start={w(2, 'shared')} />
      <EqSplit x={X} y={550} size={90} parts={[[T`34 -`, w(2, 'take')], [T`1`, w(2, 'one')], [T`=`, L4], [T`33`, w(3, 'thirty-three')]]} lastColor={OK} />
      <Confetti x={1560} y={640} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const then = w(0, 'then');
  const gr: G = { x: 150, y: 300, s: 100 };
  return (
    <>
      <Shape g={gr} />
      <Rc g={gr} r={[0, 5, 2, 3]} color={GRN} fill={0.25} w={0} start={w(0, 'count')} />
      <Rc g={gr} r={[2, 3, 0, 5]} color={VIO} fill={0.25} w={0} start={w(0, 'arm')} />
      <Rc g={gr} r={[2, 3, 2, 3]} color={AMB} fill={0} w={8} start={w(0, 'counted')} />
      <Label x={760} y={250} center={false} w={1050} start={w(0, 'count')} size={64} weight={900}>Count each arm.</Label>
      <Chip x={760} y={350} start={w(0, 'add')} color={GRN} size={64}>Add them up.</Chip>
      <Label x={760} y={500} center={false} w={1050} start={then} size={64} weight={900} color={AMB}>Counted twice?</Label>
      <Chip x={760} y={600} start={w(1, 'take')} color={AMB} size={64}>Take it away ONCE</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Arms,
  'sol1-count': Count,
  'sol1-overlap': Overlap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the plain plus with a big "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const s = 100;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Spot Them', <span key="u" style={{ color: RED }}>All</span>]}>
      <svg width={520} height={520} viewBox="-10 -10 520 520">
        {PLUS.map(([c, r]) => <rect key={`${c}-${r}`} x={c * s} y={r * s} width={s} height={s} fill="#fff" stroke="#333" strokeWidth={5} />)}
        <text x={2.5 * s} y={2.5 * s + 32} textAnchor="middle" fontSize={90} fontWeight={900} fill={GRN} fontFamily="Nunito, sans-serif">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
