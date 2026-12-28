import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Dots, Poly, Stage, XMark, boxSpots, boxSquare, makeGrid, type Pt } from '../../lib/grid';
import { PACIFICO, NUNITO } from '../../lib/fonts';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-twenty-dot-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// The question: 4 rows of 5 dots. The variant: 3 rows of 7.
const COLS = 5;
const ROWS = 4;
const VCOLS = 7;
const VROWS = 3;
const CHOICES = ['20', '24', '26', '28', '30'];
const STEP_COLOR = [C.primary, C.violet, C.blue]; // a = 0, 1, 2
const SIZE_COLOR = [C.ink, C.primary, C.violet, C.blue]; // box size k = 1…3

// ---------- word timing ----------
const wordsOf = (s: Scene, i: number) => (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
/** Scene-relative frame of the nth time `phrase` is spoken in line i. Hyphenated words stay whole ("forty-four" is not "four"). */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = wordsOf(s, i);
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const from = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last word of line i (chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = wordsOf(s, i);
  return s.lines[i].from + Math.min(s.lines[i].frames - 4, ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
/** Upright square of side k with top-left (x, y), in grid coordinates. */
const sq = (x: number, y: number, k: number) => boxSquare(x, y, k, 0);

/** Which spot a run has reached: spot 0 at `start`, the last one exactly at `end`. */
const spotAt = (f: number, start: number, end: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor(((f - start) / (end - start)) * (n - 1) + 1e-6)));

/** A shape hopping through `spots` (corners always on dots), leaving faint copies behind. */
const Hop: React.FC<{ spots: Pt[]; draw: (p: Pt, ghost: boolean) => React.ReactNode; start: number; end: number; opacity?: number }> = ({ spots, draw, start, end, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || opacity <= 0) return null;
  const i = spotAt(f, start, end, spots.length);
  return (
    <g opacity={opacity}>
      {spots.slice(0, i).map((s, j) => <g key={j} opacity={0.25}>{draw(s, true)}</g>)}
      <g opacity={ease(f, start, 8)}>{draw(spots[i], false)}</g>
    </g>
  );
};

const upright = (k: number, grid: (p: Pt) => Pt, color: string) => (p: Pt, ghost: boolean) => (
  <Poly pts={sq(p[0], p[1], k).map(grid)} color={color} width={ghost ? 4 : 8} fill={ghost ? undefined : color} fillOpacity={0.12} />
);

const Count: React.FC<{ x: number; y: number; start: number; end: number; n: number; out: number; color: string }> = ({ x, y, start, end, n, out, color }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 64, fontWeight: 900, color, opacity: ease(f, start, 6) * fadeTo(f, out) }}>×{1 + spotAt(f, start, end, n)}</div>;
};

/** Unit tiles, numbered as they are counted. */
const Tiles: React.FC<{ cols: number; rows: number; grid: (p: Pt) => Pt; start: number; end: number; opacity: number }> = ({ cols, rows, grid, start, end, opacity }) => {
  const f = useCurrentFrame();
  const n = cols * rows;
  if (opacity <= 0) return null;
  return (
    <g opacity={opacity}>
      {range(n).map((i) => {
        const [x, y] = [i % cols, Math.floor(i / cols)];
        const s = ease(f, start + (i * (end - start)) / (n - 1), 6);
        const [cx, cy] = grid([x + 0.5, y + 0.5]);
        return (
          <g key={i}>
            <Poly pts={sq(x + 0.06, y + 0.06, 0.88).map(grid)} color={C.primary} width={3} fill={C.primary} fillOpacity={0.25} progress={s} />
            <text x={cx} y={cy + 3} opacity={s} fontFamily={NUNITO} fontSize={48} fontWeight={800} fill={C.primary} textAnchor="middle" dominantBaseline="middle">{i + 1}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Bracket arrow with a 48 px label. */
const Arrow: React.FC<{ a: Pt; b: Pt; label: string; color: string; opacity: number; dx?: number; dy?: number }> = ({ a, b, label, color, opacity, dx = 0, dy = 0 }) => {
  if (opacity <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (s: number) => [b[0] - 18 * Math.cos(ang + s), b[1] - 18 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={opacity} stroke={color} strokeWidth={6} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${head(0.5)} L ${b[0]} ${b[1]} L ${head(-0.5)}`} />
      <text x={(a[0] + b[0]) / 2 + dx} y={(a[1] + b[1]) / 2 + dy} fill={color} stroke="none" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="middle">{label}</text>
    </g>
  );
};

const Pill: React.FC<{ x: number; y: number; color: string; start: number; out?: number; children: React.ReactNode }> = ({ x, y, color, start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out)) }}>{children}</div>;
};

type Part = [tex: string, start: number];
/** Tally row: label, then KaTeX parts that each show when they are spoken. */
const Tally: React.FC<{ x: number; y: number; label: string; parts: Part[]; color?: string; strong?: boolean; w?: number }> = ({ x, y, label, parts, color = C.ink, strong, w = 230 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 80, display: 'flex', alignItems: 'center', gap: 2, whiteSpace: 'nowrap', ...fadeUp(f, Math.min(...parts.map((p) => p[1])) - 4, 10) }}>
      <div style={{ width: w, fontSize: 48, fontWeight: 800, color }}>{label}</div>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6) }}><Tex tex={t} size={strong ? 62 : 58} color={strong ? C.green : C.ink} /></span>)}
    </div>
  );
};

const Rule: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: 5, background: C.line, ...fadeUp(useCurrentFrame(), start) }} />
);

/** Answer choices; `on` = when each is read out. */
const ChoiceRow: React.FC<{ x: number; y: number; on?: number[]; start?: number }> = ({ x, y, on, start = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start) }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ background: C.card, borderRadius: 18, padding: '8px 22px', fontSize: 52, fontWeight: 900, border: `4px solid ${on && f >= on[i] ? C.primary : C.line}` }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
        </div>
      ))}
    </div>
  );
};

const PromptCard: React.FC<{ marks?: [number, number, number]; start?: number }> = ({ marks = [1e6, 1e6, 1e6], start = -99 }) => (
  <div style={{ position: 'absolute', left: 70, top: 160, width: 1040, whiteSpace: 'nowrap', background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 54, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(useCurrentFrame(), start) }}>
    {/* fixed line breaks: the highlight's bolder text must not re-wrap the card */}
    The <Mark on={marks[0]}>20 dots</Mark> shown are equally spaced<br />
    in <Mark on={marks[1]}>4 rows and 5 columns</Mark>.<br />
    How many squares have<br />
    <Mark on={marks[2]}>all four corners at dots</Mark>?
  </div>
);

const BAND_FILL = '#fdeccb';
/** Rubber band around pegs: a rounded outline that runs just outside them. */
const Band: React.FC<{ pts: Pt[]; r: number; opacity?: number }> = ({ pts, r, opacity = 1 }) => {
  const d = `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
  return (
    <g opacity={opacity} strokeLinejoin="round" strokeLinecap="round">
      <path d={d} fill={C.amber} stroke={C.amber} strokeWidth={2 * r + 20} />
      <path d={d} fill={BAND_FILL} stroke={BAND_FILL} strokeWidth={2 * r} />
    </g>
  );
};

/** The light board; pegs go on top of the band. */
const Board: React.FC<{ grid: (p: Pt) => Pt; pad: number }> = ({ grid, pad }) => {
  const [[x0, y0], [x1, y1]] = [grid([0, 0]), grid([COLS - 1, ROWS - 1])];
  return <rect x={x0 - pad} y={y0 - pad} width={x1 - x0 + 2 * pad} height={y1 - y0 + 2 * pad} rx={36} fill={C.card} stroke={C.line} strokeWidth={5} />;
};
const Pegs: React.FC<{ grid: (p: Pt) => Pt; r: number }> = ({ grid, r }) => (
  <g>
    {boxSpots(COLS + 1, ROWS + 1, 1).map((p) => {
      const [cx, cy] = grid(p);
      return (
        <g key={p.join()}>
          <ellipse cx={cx + r * 0.35} cy={cy + r * 0.5} rx={r * 1.05} ry={r} fill="rgba(30,40,80,0.18)" />
          <circle cx={cx} cy={cy} r={r} fill={C.ink} />
          <circle cx={cx - r * 0.3} cy={cy - r * 0.35} r={r * 0.28} fill="#fff" opacity={0.6} />
        </g>
      );
    })}
  </g>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = makeGrid(690, 250, 135);
  // The band snaps from peg to peg: one peg, two, three, then the square.
  const on = wf(scene, 0, 'rubber');
  const snap = [wf(scene, 0, 'how'), wf(scene, 0, 'different'), wf(scene, 0, 'squares')].map((s) => ease(f, s, 6));
  const hop = (a: Pt, b: Pt, p: number): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const band: Pt[] = [[1, 1], hop([1, 1], [2, 1], snap[0]), hop(hop([1, 1], [2, 1], snap[0]), [2, 2], snap[1]), hop([1, 1], [1, 2], snap[2])];
  return (
    <>
      <Stage>
        <Board grid={g} pad={75} />
        <Band pts={band.map(g)} r={24} opacity={ease(f, on, 8)} />
        <Pegs grid={g} r={16} />
      </Stage>
      <Text x={170} y={330} w={420} size={84} weight={900} style={fadeUp(f, -20)}>20 pegs</Text>
      <Text x={170} y={450} w={440} size={60} weight={900} color={C.amber} style={fadeUp(f, wf(scene, 0, 'one'))}>1 rubber band</Text>
      <Text x={1550} y={290} w={300} size={240} weight={900} color={C.violet} align="center" style={fadeUp(f, wf(scene, 0, 'how many'))}>?</Text>
    </>
  );
};

const QGRID = makeGrid(1290, 215, 125);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PromptCard start={0} marks={[wf(scene, 1, 'twenty dots'), wf(scene, 1, 'four rows'), wf(scene, 2, 'all four')]} />
      <ChoiceRow x={70} y={620} start={8} on={['twenty', 'twenty-four', 'twenty-six', 'twenty-eight', 'thirty'].map((w) => wf(scene, 3, w))} />
      <Stage><Dots cols={COLS} rows={ROWS} at={QGRID} r={12} /></Stage>
      <div style={{ position: 'absolute', left: 1230, top: 700, width: 610, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 24, ...fadeUp(f, wf(scene, 0, "i'm")) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 58, color: C.violet }}>Vantee</span>
        <span style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pick = wf(scene, 0, 'four dots');
  return (
    <>
      <PromptCard />
      <ChoiceRow x={70} y={620} />
      <Stage>
        <Poly pts={sq(3, 0, 1).map(QGRID)} color={C.primary} fill={C.primary} progress={ease(f, wf(scene, 0, 'perfect square'), 16)} />
        {sq(3, 0, 1).map((p, i) => {
          const [cx, cy] = QGRID(p);
          return <circle key={i} cx={cx} cy={cy} r={25} fill="none" stroke={C.amber} strokeWidth={6} opacity={ease(f, pick + i * 4, 10)} />;
        })}
        <Dots cols={COLS} rows={ROWS} at={QGRID} r={12} />
      </Stage>
      <div style={{ position: 'absolute', left: 1210, top: 670, width: 660, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 1, 'only rule')) }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>The only rule:</div>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.primary, opacity: ease(f, wf(scene, 1, 'four corners'), 8) }}>Four corners on dots</div>
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard />
    <ChoiceRow x={70} y={620} />
    <Stage><Dots cols={COLS} rows={ROWS} at={makeGrid(1155, 330, 70)} /></Stage>
    <Countdown scene={scene} seconds={5} x={1650} y={470} tick={TICK} />
  </>
);

const VCARD: React.CSSProperties = { position: 'absolute', left: 70, width: 960, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 54, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };

// The two solution scenes share one grid position, so the second feels like a continuation.
const G1 = makeGrid(270, 250, 120);
const PANEL = 960;

const Upright: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const two = [from(scene, 3) + 12, wf(scene, 3, 'six')] as const;
  const three = [wf(scene, 4, 'squares'), wf(scene, 4, 'two spots')] as const;
  const L5 = from(scene, 5);
  const no = wf(scene, 5, 'tall'); // the ✗; "no" itself is too close to the end of the line
  return (
    <>
      <Pill x={PANEL} y={170} color={C.primary} start={wf(scene, 0, 'upright squares')}>Upright squares</Pill>
      <Stage>
        <Poly pts={sq(0, 2, 1).map(G1)} color={C.primary} fill={C.primary} progress={ease(f, wf(scene, 1, 'smallest'), 14)} opacity={fadeTo(f, from(scene, 2))} />
        <Tiles cols={4} rows={3} grid={G1} start={from(scene, 2)} end={wf(scene, 2, 'twelve')} opacity={fadeTo(f, from(scene, 3))} />
        <Hop spots={boxSpots(COLS, ROWS, 2)} draw={upright(2, G1, C.violet)} start={two[0]} end={two[1]} opacity={fadeTo(f, from(scene, 4))} />
        <Hop spots={boxSpots(COLS, ROWS, 3)} draw={upright(3, G1, C.blue)} start={three[0]} end={three[1]} opacity={fadeTo(f, L5)} />
        <g opacity={fadeTo(f, from(scene, 6))}>
          <Poly pts={sq(0, 0, 4).map(G1)} color={C.red} width={7} dashed progress={ease(f, wf(scene, 5, 'four by'), 14)} />
          <Arrow a={G1([-0.3, 0])} b={G1([-0.3, 4])} label="4 tall" color={C.red} opacity={ease(f, wf(scene, 5, 'four units'), 10)} dx={-90} />
          <Arrow a={G1([4.22, 0])} b={G1([4.22, 3])} label="3 tall" color={C.ink} opacity={ease(f, wf(scene, 5, 'three tall'), 10)} dx={82} />
          <XMark at={G1([2, 3.5])} opacity={ease(f, no, 6)} />
        </g>
        <Dots cols={COLS} rows={ROWS} at={G1} />
        <Arrow a={G1([0, -0.3])} b={G1([4, -0.3])} label="4 across" color={C.ink} opacity={ease(f, wf(scene, 1, 'four squares'), 10) * fadeTo(f, from(scene, 3))} dy={-36} />
        <Arrow a={G1([-0.3, 0])} b={G1([-0.3, 3])} label="3 down" color={C.ink} opacity={ease(f, wf(scene, 1, 'three down'), 10) * fadeTo(f, from(scene, 3))} dx={-98} />
      </Stage>
      <Count x={790} y={400} start={two[0]} end={two[1]} n={6} out={from(scene, 4)} color={C.violet} />
      <Count x={790} y={400} start={three[0]} end={three[1]} n={2} out={L5} color={C.blue} />
      <Tally x={PANEL} y={280} label="1 by 1" color={C.primary} parts={[['4', wf(scene, 2, 'four')], ['{}\\times 3', wf(scene, 2, 'three')], ['{}= 12', wf(scene, 2, 'twelve')]]} />
      <Tally x={PANEL} y={375} label="2 by 2" color={C.violet} parts={[['3', wf(scene, 3, 'three')], ['{}\\times 2', wf(scene, 3, 'two spots')], ['{}= 6', wf(scene, 3, 'six')]]} />
      <Tally x={PANEL} y={470} label="3 by 3" color={C.blue} parts={[['2', wf(scene, 4, 'two spots')]]} />
      <Tally x={PANEL} y={565} label="4 by 4" color={C.red} parts={[['0', wf(scene, 5, 'so')]]} />
      <Rule x={PANEL} y={665} w={820} start={from(scene, 6)} />
      <Tally x={PANEL} y={690} label="Upright" strong parts={[['12', wf(scene, 6, 'twelve')], ['{}+6', wf(scene, 6, 'six')], ['{}+2', wf(scene, 6, 'two')], ['{}= 20', wf(scene, 6, 'twenty')]]} />
    </>
  );
};

/** One side of a tilted square, lit up, with how far it goes across (above the grid) and down (right of the box). */
const Side: React.FC<{ k: number; a: number; on: number; across: number; down: number; out: number; color: string }> = ({ k, a, on, across, down, out, color }) => {
  const f = useCurrentFrame();
  const [p, q] = [G1([a, 0]), G1([k, a])];
  return (
    <g opacity={fadeTo(f, out, 0, 8)}>
      <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={ease(f, on, 8)} />
      <Arrow a={G1([a, -0.27])} b={G1([k, -0.27])} label={`${k - a}`} color={color} opacity={ease(f, across, 8)} dy={-36} />
      <Arrow a={G1([k + 0.27, 0])} b={G1([k + 0.27, a])} label={`${a}`} color={color} opacity={ease(f, down, 8)} dx={34} />
    </g>
  );
};

const Tilted: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const small = [wf(scene, 3, 'already'), wf(scene, 3, 'six', 1)] as const;
  const pair = [from(scene, 6), wf(scene, 6, 'squares')] as const;
  const next = wf(scene, 2, 'side');
  const snug = wf(scene, 2, 'snug');
  const L1 = from(scene, 1);
  const L4 = from(scene, 4);
  const L7 = from(scene, 7);
  const as = [wf(scene, 7, 'two plus'), wf(scene, 7, 'one plus')]; // 2 across 1 down, then 1 across 2 down
  const down = [wf(scene, 7, 'one'), wf(scene, 7, 'two', 1)];
  const no = wf(scene, 7, 'fits'); // not "no bigger": the 1 + 2 brackets need time first
  const total = wf(scene, 9, 'thirty');
  const choice = wf(scene, 9, 'e');
  const tilt = (k: number, a: number, on: number) => <Poly pts={boxSquare(0, 0, k, a).map(G1)} color={STEP_COLOR[a]} fill={STEP_COLOR[a]} progress={ease(f, on, 16)} />;
  const drawSmall = (p: Pt, ghost: boolean) => (
    <>
      {!ghost && <Poly pts={sq(p[0], p[1], 2).map(G1)} color={C.ink} width={4} dashed opacity={0.6} />}
      <Poly pts={boxSquare(p[0], p[1], 2, 1).map(G1)} color={C.violet} width={ghost ? 4 : 8} fill={ghost ? undefined : C.violet} />
    </>
  );
  const drawPair = (p: Pt, ghost: boolean) => (
    <>
      {!ghost && <Poly pts={sq(p[0], p[1], 3).map(G1)} color={C.ink} width={4} dashed opacity={0.6} />}
      {[1, 2].map((a) => <Poly key={a} pts={boxSquare(p[0], p[1], 3, a).map(G1)} color={STEP_COLOR[a]} width={ghost ? 4 : 8} fill={ghost ? undefined : STEP_COLOR[a]} fillOpacity={0.1} />)}
    </>
  );
  const nextSide = [G1([0, 1]), G1([1, 0])];
  return (
    <>
      <Tally x={PANEL} y={170} label="Upright" color={C.primary} parts={[['20', -99]]} />
      <Pill x={PANEL} y={265} color={C.violet} start={wf(scene, 0, 'rule')} out={L1}>Does it have to sit straight?</Pill>
      <Pill x={PANEL} y={265} color={C.violet} start={wf(scene, 1, 'smallest')}>Tilted squares</Pill>
      <Stage>
        {/* L1–L2: the smallest tilted square and its box */}
        <g opacity={fadeTo(f, small[0], 0, 6)}>
          {tilt(2, 1, wf(scene, 1, 'smallest'))}
          <Poly pts={sq(0, 0, 2).map(G1)} color={C.ink} width={5} dashed progress={ease(f, snug, 12)} />
          <Side k={2} a={1} on={wf(scene, 1, 'this side')} across={wf(scene, 1, 'one across')} down={wf(scene, 1, 'one down')} out={small[0]} color={C.red} />
          <line x1={nextSide[0][0]} y1={nextSide[0][1]} x2={nextSide[1][0]} y2={nextSide[1][1]} stroke={C.amber} strokeWidth={12} strokeLinecap="round" opacity={ease(f, next, 8)} />
          <Arrow a={G1([0, -0.27])} b={G1([1, -0.27])} label="1" color={C.amber} opacity={ease(f, wf(scene, 2, 'one across'), 8)} dy={-36} />
        </g>
        <Hop spots={boxSpots(COLS, ROWS, 2)} draw={drawSmall} start={small[0]} end={small[1]} opacity={fadeTo(f, L4)} />
        {/* L4–L6: the bigger one and its mirror twin */}
        <g opacity={fadeTo(f, pair[0], 0, 6)}>
          {tilt(3, 1, wf(scene, 4, 'bigger'))}
          {tilt(3, 2, wf(scene, 5, 'mirror twin'))}
          <Poly pts={sq(0, 0, 3).map(G1)} color={C.ink} width={5} dashed progress={ease(f, wf(scene, 5, 'three'), 12)} />
          <Side k={3} a={1} on={wf(scene, 4, 'this side')} across={wf(scene, 4, 'two across')} down={wf(scene, 4, 'one down')} out={wf(scene, 5, 'look')} color={C.red} />
        </g>
        <Hop spots={boxSpots(COLS, ROWS, 3)} draw={drawPair} start={pair[0]} end={pair[1]} opacity={fadeTo(f, L7)} />
        {/* L7: the only two ways to make 3, then no bigger box */}
        <g opacity={fadeTo(f, no - 6, 0, 8)}>
          <Poly pts={sq(0, 0, 3).map(G1)} color={C.ink} width={5} dashed progress={ease(f, wf(scene, 7, 'make three'), 12)} />
          {[1, 2].map((a, i) => (
            <g key={a}>
              <g opacity={i ? 1 : fadeTo(f, as[1], 0.25, 6)}>{tilt(3, a, as[i])}</g>
              <Side k={3} a={a} on={as[i]} across={as[i]} down={down[i]} out={i ? no - 6 : as[1] - 6} color={C.red} />
            </g>
          ))}
        </g>
        <g opacity={fadeTo(f, wf(scene, 8, 'plus'))}>
          <Poly pts={sq(0, 0, 4).map(G1)} color={C.red} width={7} dashed progress={ease(f, no, 12)} />
          <XMark at={G1([2, 3.5])} opacity={ease(f, wf(scene, 7, 'so'), 6)} />
        </g>
        <Dots cols={COLS} rows={ROWS} at={G1} />
      </Stage>
      <Count x={790} y={400} start={small[0]} end={small[1]} n={6} out={L4} color={C.violet} />
      <Count x={790} y={400} start={pair[0]} end={pair[1]} n={2} out={L7} color={C.blue} />
      <Pill x={370} y={752} color={C.amber} start={wf(scene, 2, 'one plus one')} out={small[0]}>1 + 1 <span style={{ opacity: ease(f, wf(scene, 2, 'two'), 6) }}>= 2</span></Pill>
      <Pill x={370} y={752} color={C.violet} start={wf(scene, 5, 'three')} out={pair[0]}>2 + 1 = 3</Pill>
      {['2 + 1 = 3', '1 + 2 = 3'].map((t, i) => <Pill key={t} x={220 + i * 310} y={752} color={STEP_COLOR[i + 1]} start={down[i]}>{t}</Pill>)}
      <Tally x={PANEL} y={360} label="2 by 2" color={C.violet} parts={[['6', wf(scene, 3, 'six')], ['{}\\times 1', wf(scene, 3, 'one of')], ['{}= 6', wf(scene, 3, 'six', 1)]]} />
      <Tally x={PANEL} y={455} label="3 by 3" color={C.blue} parts={[['2', from(scene, 6)], ['{}\\times 2', wf(scene, 6, 'two tilted')], ['{}= 4', wf(scene, 6, 'four')]]} />
      <Rule x={PANEL} y={555} w={860} start={from(scene, 8)} />
      <Tally x={PANEL} y={580} label="All" strong w={130} parts={[['20', wf(scene, 8, 'twenty')], ['{}+6', wf(scene, 8, 'six')], ['{}+4', wf(scene, 8, 'four')], ['{}= 30', total]]} />
      {f >= choice && (
        <div style={{ position: 'absolute', left: 1530, top: 180, width: 310, textAlign: 'center', background: C.green, color: '#fff', borderRadius: 60, padding: '14px 0', fontSize: 110, fontWeight: 900, lineHeight: 1.2, transform: `scale(${pop(f, choice)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>E 30</div>
      )}
      <AnswerSound start={lineEnd(scene, 9)} />
      <Confetti x={1685} y={260} start={lineEnd(scene, 9)} seed={7} />
    </>
  );
};

/** The shared chime without its round badge. */
const AnswerSound: React.FC<{ start: number }> = ({ start }) => <div style={{ display: 'none' }}><Answer x={0} y={0} value="" start={start} chime={CHIME} /></div>;

/** One k×k box and the squares it holds; `shown` = the steps drawn so far. */
const BigBox: React.FC<{ k: number; grid: (p: Pt) => Pt; shown: number[]; current?: number; progress?: number }> = ({ k, grid, shown, current, progress = 1 }) => (
  <g>
    <Poly pts={sq(0, 0, k).map(grid)} color={C.primary} width={8} fill={C.primary} fillOpacity={0.08} progress={progress} />
    {shown.filter((a) => a > 0).map((a) => <Poly key={a} pts={boxSquare(0, 0, k, a).map(grid)} color={STEP_COLOR[a]} width={current === undefined || a === current ? 9 : 5} opacity={current === undefined || a === current ? 1 : 0.35} fill={STEP_COLOR[a]} fillOpacity={0.1} />)}
    <Dots cols={k + 1} rows={k + 1} at={grid} r={11} />
  </g>
);

const BoxTrick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => from(scene, i);
  // The corners jump 0, 1, 2 (then 3) dots along the sides: an in-between square would not count.
  const steps3 = [wf(scene, 4, 'zero'), wf(scene, 4, 'one step'), wf(scene, 4, 'two steps')];
  const back = wf(scene, 4, 'back');
  const all3 = wf(scene, 4, 'three squares');
  const big = wf(scene, 3, 'box'); // the 2 by 2 box and "= 2 squares" stay until here
  const cur3 = steps3.filter((s) => f >= s).length - 1;
  const two = [L(7), wf(scene, 7, 'boxes') + 24] as const;
  const three = [L(8), wf(scene, 8, 'boxes')] as const;
  const win = (a: number, b: number) => ease(f, a, 10) * fadeTo(f, b - 8, 0, 8);
  const G3 = makeGrid(300, 250, 150);
  const box = (n: string, k: number, start: number) => (
    <div style={{ fontSize: 58, fontWeight: 900, marginBottom: 34, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {n} box <span style={{ color: C.muted }}>→</span> <span style={{ color: SIZE_COLOR[k] }}>{k} squares</span>
    </div>
  );
  return (
    <>
      <Pill x={PANEL} y={165} color={C.violet} start={wf(scene, 0, 'box trick')}>The box trick</Pill>
      <Stage>
        <g opacity={fadeTo(f, L(1) - 8, 0, 8)}><Dots cols={COLS} rows={ROWS} at={G1} /></g>
        {/* L1: every square sits snugly in an upright box */}
        <g opacity={fadeTo(f, L(2) - 8, 0, 8)}>
          {[1, 2, 3].map((k, i) => {
            const g = makeGrid([200, 470, 860][i], 720 - k * 130, 130);
            const p = ease(f, wf(scene, 1, ['upright', 'tilted', 'tilted'][i]) + (i === 2 ? 8 : 0), 14);
            return (
              <g key={k}>
                <Poly pts={boxSquare(0, 0, k, k - 1).map(g)} color={STEP_COLOR[k - 1]} fill={STEP_COLOR[k - 1]} progress={p} />
                <Poly pts={sq(0, 0, k).map(g)} color={C.ink} width={5} dashed progress={ease(f, wf(scene, 1, 'snug') + i * 6, 12)} />
                {boxSquare(0, 0, k, k - 1).map((q, j) => {
                  const [cx, cy] = g(q);
                  return <circle key={j} cx={cx} cy={cy} r={8 + 6 * ease(f, wf(scene, 1, 'corners'), 10)} fill={C.red} opacity={ease(f, wf(scene, 1, 'corners'), 10)} />;
                })}
              </g>
            );
          })}
        </g>
        {/* L2: a 2×2 box holds 2 */}
        <g opacity={win(L(2), big)}>
          <BigBox k={2} grid={makeGrid(300, 260, 210)} shown={f >= wf(scene, 2, 'one tilted') ? [0, 1] : [0]} progress={ease(f, L(2), 14)} />
        </g>
        {/* L3–L4: a 3×3 box holds 3 */}
        <g opacity={win(big, L(6))}>
          <BigBox k={3} grid={G3} shown={range(Math.max(0, cur3 + 1))} current={f >= all3 || cur3 < 0 ? undefined : f >= back ? 0 : cur3} progress={ease(f, big, 14)} />
          <Poly pts={sq(0, 0, 3).map(G3)} color={C.ink} width={13} opacity={(cur3 === 0 ? 1 : 0) + interpolate(f, [back, back + 6, all3 - 8, all3], [0, 1, 1, 0], clamp)} />
          {boxSquare(0, 0, 3, f >= back ? 3 : Math.max(0, cur3)).map((q, j) => {
            const [cx, cy] = G3(q);
            return <circle key={j} cx={cx} cy={cy} r={18} fill={C.red} opacity={ease(f, wf(scene, 3, 'corners'), 10) * fadeTo(f, all3 - 8)} />;
          })}
        </g>
        {/* L6–L9: count the boxes on the real grid */}
        <g opacity={ease(f, L(6), 10)}>
          <Tiles cols={4} rows={3} grid={G1} start={L(6)} end={wf(scene, 6, 'boxes')} opacity={fadeTo(f, L(7) - 6, 0, 8)} />
          <Hop spots={boxSpots(COLS, ROWS, 2)} draw={upright(2, G1, C.violet)} start={two[0]} end={two[1]} opacity={fadeTo(f, L(8) - 6, 0, 8)} />
          <Hop spots={boxSpots(COLS, ROWS, 3)} draw={upright(3, G1, C.blue)} start={three[0]} end={three[1]} opacity={1} />
          <Dots cols={COLS} rows={ROWS} at={G1} />
        </g>
      </Stage>
      <Count x={790} y={400} start={two[0]} end={two[1]} n={6} out={L(8) - 6} color={C.violet} />
      <Count x={790} y={400} start={three[0]} end={three[1]} n={2} out={L(9)} color={C.blue} />
      {/* L2 */}
      <div style={{ opacity: win(L(2), big) }}>
        <Text x={PANEL} y={320} w={800} size={56} weight={800} color={C.primary} style={fadeUp(f, wf(scene, 2, 'box itself'))}>the box itself</Text>
        <Text x={PANEL} y={410} w={800} size={56} weight={800} color={C.violet} style={fadeUp(f, wf(scene, 2, 'one tilted'))}>+ 1 tilted square</Text>
        <Text x={PANEL} y={530} w={800} size={72} weight={900} style={fadeUp(f, wf(scene, 2, 'two squares'))}>= 2 squares</Text>
      </div>
      {/* L4 */}
      <div style={{ opacity: win(L(4), L(5)) }}>
        {['0 steps', '1 step', '2 steps'].map((t, a) => <Text key={t} x={PANEL} y={290 + a * 80} w={500} size={56} weight={900} color={STEP_COLOR[a]} style={fadeUp(f, steps3[a], 8)}>{t}</Text>)}
        <Text x={PANEL} y={530} w={860} size={56} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 4, 'three steps'))}>3 steps: <span style={{ opacity: ease(f, back, 8) }}>back to the box</span></Text>
        <Text x={PANEL} y={650} w={800} size={72} weight={900} style={fadeUp(f, all3)}>= 3 squares</Text>
      </div>
      {/* L5 */}
      <div style={{ position: 'absolute', left: PANEL, top: 300, opacity: win(L(5), L(6)) }}>
        {box('2 by 2', 2, L(5))}
        {box('3 by 3', 3, L(5) + 8)}
        <div style={{ fontSize: 58, fontWeight: 900, marginTop: 50, background: C.primarySoft, borderRadius: 24, padding: '14px 30px', whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 5, 'count')) }}>
          boxes <span style={{ opacity: ease(f, wf(scene, 5, 'multiply'), 8) }}>× box size</span>
        </div>
      </div>
      {/* L6–L9 table */}
      <Tally x={PANEL} y={280} label="1 by 1" color={C.primary} parts={[['12', L(6)], ['{}\\times 1', wf(scene, 6, 'one is')], ['{}= 12', wf(scene, 6, 'twelve', 1)]]} />
      <Tally x={PANEL} y={375} label="2 by 2" color={C.violet} parts={[['6', L(7)], ['{}\\times 2', wf(scene, 7, 'two is')], ['{}= 12', wf(scene, 7, 'twelve')]]} />
      <Tally x={PANEL} y={470} label="3 by 3" color={C.blue} parts={[['2', L(8)], ['{}\\times 3', wf(scene, 8, 'three is')], ['{}= 6', wf(scene, 8, 'six')]]} />
      <Rule x={PANEL} y={570} w={860} start={L(9)} />
      <Tally x={PANEL} y={595} label="All" strong w={130} parts={[['12', L(9)], ['{}+12', wf(scene, 9, 'twelve', 1)], ['{}+6', wf(scene, 9, 'six')], ['{}= 30', wf(scene, 9, 'thirty')]]} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // A card stays until the next choice's number is spoken; that choice turns red then.
  const wrongAt = [from(scene, 0), wf(scene, 1, 'twenty-four'), wf(scene, 2, 'twenty-six'), wf(scene, 3, 'twenty-eight'), Infinity];
  const g = makeGrid(330, 425, 95);
  const show = (i: number) => ease(f, wrongAt[i] + 8, 10) * (i < 3 ? fadeTo(f, wrongAt[i + 1], 0, 8) : 1);
  const tilt = (k: number, a: number, on: number, bx = 0, by = 0) => <Poly pts={boxSquare(bx, by, k, a).map(g)} color={STEP_COLOR[a]} fill={STEP_COLOR[a]} progress={ease(f, on, 14)} />;
  const missed = (k: number, a: number, on: number, bx = 0, by = 0) => <Poly pts={boxSquare(bx, by, k, a).map(g)} color={C.red} width={7} dashed progress={ease(f, on, 14)} />;
  const line = (y: number, on: number, t: React.ReactNode, color: string = C.ink) => <Text x={860} y={y} w={980} size={56} weight={900} color={color} style={{ whiteSpace: 'nowrap', ...fadeUp(f, on) }}>{t}</Text>;
  return (
    <>
      <div style={{ position: 'absolute', left: 135, top: 165, display: 'flex', gap: 30 }}>
        {CHOICES.map((c, i) => {
          const wrong = f >= wrongAt[i];
          const color = wrong ? C.red : i === 4 ? C.green : C.ink;
          return (
            <div key={c} style={{ width: 300, height: 170, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${color === C.ink ? C.line : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, position: 'relative', ...fadeUp(f, i * 3, 10) }}>
              <span style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</span>
              <span style={{ fontSize: 96, fontWeight: 900, color }}>{c}</span>
              {color !== C.ink && <div style={{ position: 'absolute', top: -22, right: -22, width: 66, height: 66, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{wrong ? '✗' : '✓'}</div>}
            </div>
          );
        })}
      </div>
      <Stage>
        <g opacity={show(0)}>
          {tilt(2, 0, wf(scene, 0, 'upright'), 0, 1)}
          {missed(2, 1, wf(scene, 0, 'forgets'), 2, 0)}
        </g>
        <g opacity={show(1)}>
          <g opacity={fadeTo(f, wf(scene, 1, 'but'), 0.15)}>{tilt(3, 1, wf(scene, 1, 'four bigger'))}{tilt(3, 2, wf(scene, 1, 'four bigger') + 8)}</g>
          {missed(2, 1, wf(scene, 1, 'but') + 4, 1, 1)}
        </g>
        <g opacity={show(2)}>
          <g opacity={fadeTo(f, wf(scene, 2, 'but'), 0.15)}>{tilt(2, 1, wf(scene, 2, 'six small'), 1, 1)}</g>
          {missed(3, 1, wf(scene, 2, 'but') + 4)}
          {missed(3, 2, wf(scene, 2, 'but') + 10)}
        </g>
        <g opacity={show(3)}>
          <Poly pts={sq(0, 0, 3).map(g)} color={C.ink} width={5} dashed progress={ease(f, wrongAt[3] + 8, 12)} />
          {tilt(3, 1, wf(scene, 3, 'what'))}
          {missed(3, 2, wf(scene, 3, 'missed'))}
        </g>
        <Dots cols={COLS} rows={ROWS} at={g} />
      </Stage>
      <div style={{ opacity: show(0) }}>
        {line(440, wf(scene, 0, 'only'), 'Only the 20 upright squares', C.primary)}
        {line(550, wf(scene, 0, 'forgets'), 'Every tilted one is missing', C.red)}
      </div>
      <div style={{ opacity: show(1) }}>
        {line(440, wf(scene, 1, 'four bigger'), '20 upright + 4 bigger = 24')}
        {line(550, wf(scene, 1, 'six small'), 'The 6 small tilted are missing', C.red)}
      </div>
      <div style={{ opacity: show(2) }}>
        {line(440, wf(scene, 2, 'six small'), '20 upright + 6 small = 26')}
        {line(550, wf(scene, 2, 'four bigger'), 'The 4 bigger tilted are missing', C.red)}
      </div>
      <div style={{ opacity: show(3) }}>
        {line(440, wf(scene, 3, 'missed'), 'The mirror twin is missing', C.red)}
        {line(550, wf(scene, 3, 'in each'), 'in each of the 2 big boxes')}
        {line(660, wf(scene, 3, 'three by three'), '30 − 2 = 28')}
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={70} y={165} color={C.violet} start={0}>Your turn!</Pill>
      <div style={{ ...VCARD, top: 280, ...fadeUp(f, wf(scene, 0, 'now')) }}>
        21 dots in 3 rows of 7.{' '}
        <span style={{ opacity: ease(f, from(scene, 1), 10) }}>How many squares have all four corners on dots? </span>
        <span style={{ color: C.violet, opacity: ease(f, wf(scene, 1, 'tilted'), 10) }}>Tilted ones count too.</span>
      </div>
      <Stage><Dots cols={VCOLS} rows={VROWS} at={makeGrid(1150, 330, 112)} start={wf(scene, 0, 'twenty-one')} r={12} /></Stage>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ ...VCARD, top: 280 }}>21 dots in 3 rows of 7. How many squares have all four corners on dots? <span style={{ color: C.violet }}>Tilted ones count too.</span></div>
    <Stage><Dots cols={VCOLS} rows={VROWS} at={makeGrid(1075, 400, 54)} r={9} /></Stage>
    <Countdown scene={scene} seconds={5} x={1650} y={470} tick={TICK} />
  </>
);

const GV = makeGrid(290, 270, 105);
const VARIANT = [
  // k, boxes across, boxes down, and the words each number is spoken with
  { k: 1, c: 6, r: 2, words: ['six across', 'two down', 'twelve', 'twelve', 'twelve'], sum: 'twelve' },
  { k: 2, c: 5, r: 1, words: ['five across', 'one down', 'five boxes', 'two squares', 'ten'], sum: 'ten' },
];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const total = wf(scene, 4, 'twenty-two');
  const wont = wf(scene, 2, "won't");
  return (
    <>
      <Stage>
        {VARIANT.map(({ k, c, r, words }, i) => {
          const color = SIZE_COLOR[k];
          const [across, down, boxes, each] = words.map((w) => wf(scene, i, w));
          const start = wf(scene, i, 'boxes');
          const spots = boxSpots(VCOLS, VROWS, k);
          const lastSpot = spots[spots.length - 1];
          return (
            <g key={k} opacity={f < from(scene, i) ? 0 : fadeTo(f, from(scene, i + 1) - 6, 0, 8)}>
              {k === 1 ? <Tiles cols={c} rows={r} grid={GV} start={start} end={boxes} opacity={1} /> : <Hop spots={spots} draw={upright(k, GV, color)} start={start} end={boxes} />}
              {k === 2 && <Poly pts={boxSquare(lastSpot[0], lastSpot[1], 2, 1).map(GV)} color={C.ink} width={6} progress={ease(f, each, 12)} />}
              <Arrow a={GV([0, -0.32])} b={GV([c, -0.32])} label={`${c} across`} color={C.ink} opacity={k === 1 ? ease(f, across, 8) : 0} dy={-36} />
              <Arrow a={GV([-0.32, 0])} b={GV([-0.32, r])} label={`${r} down`} color={C.ink} opacity={k === 1 ? ease(f, down, 8) : 0} dx={-98} />
            </g>
          );
        })}
        <g opacity={fadeTo(f, wf(scene, 3, 'ten'))}>
          <Poly pts={sq(2, 0, 3).map(GV)} color={C.red} width={7} dashed progress={ease(f, from(scene, 2), 14)} />
          <XMark at={GV([3.5, 2.5])} opacity={ease(f, wont, 6)} />
          <Arrow a={GV([-0.32, 0])} b={GV([-0.32, 2])} label="2 tall" color={C.ink} opacity={ease(f, wf(scene, 2, 'two units'), 8)} dx={-90} />
        </g>
        <Dots cols={VCOLS} rows={VROWS} at={GV} />
      </Stage>
      {VARIANT.map(({ k, c, r, words }, i) => {
        const [across, down, boxes, each, product] = words.map((w) => wf(scene, i, w));
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 150, top: 640, width: 800, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color: SIZE_COLOR[k], opacity: ease(f, across, 8) * fadeTo(f, from(scene, i + 1) - 6, 0, 8) }}>
              {c} across <span style={{ opacity: ease(f, down, 8) }}>× {r} down</span> <span style={{ opacity: ease(f, boxes, 8) }}>= {c * r} boxes</span>
            </div>
            <Tally x={1000} y={250 + i * 95} label={`${k} by ${k}`} color={SIZE_COLOR[k]} parts={[[`${c * r}`, boxes], [`{}\\times ${k}`, each], [`{}= ${c * r * k}`, product]]} />
          </div>
        );
      })}
      <Tally x={1000} y={440} label="3 by 3" color={C.red} parts={[['0', wont]]} />
      <Rule x={1000} y={540} w={600} start={from(scene, 3)} />
      <Tally x={1000} y={565} label="All" strong w={100} parts={[...VARIANT.map(({ c, r, k, sum }, i): Part => [`${i ? '{}+' : ''}${c * r * k}`, wf(scene, 3, sum)]), ['{}= 22', total]]} />
      <div style={{ opacity: f >= total ? 1 : 0 }}><Answer x={1740} y={400} value="22" chime={CHIME} start={lineEnd(scene, 4)} /></div>
      <Confetti x={1740} y={400} start={lineEnd(scene, 4)} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wf(scene, 0, 'three snug');
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 165, width: 1660, height: 620, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)' }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 50, fontWeight: 900, color: C.primary }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 145, width: 920, fontSize: 64, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, from(scene, 0)) }}>Sort squares by the box they fit in snugly.</div>
        <div style={{ position: 'absolute', left: 70, top: 340, width: 920, fontSize: 54, fontWeight: 800, color: C.muted, ...fadeUp(f, wf(scene, 0, 'a three')) }}>
          A 3 by 3 box holds <span style={{ color: C.blue, opacity: ease(f, three, 8) }}>3 snug squares.</span>
        </div>
        <div style={{ position: 'absolute', left: 70, top: 470, width: 920, fontSize: 60, fontWeight: 900, color: C.violet, ...fadeUp(f, wf(scene, 1, 'never')) }}>Never forget the tilted ones!</div>
      </div>
      <Stage>
        <g opacity={ease(f, wf(scene, 0, 'box'), 12)}><BigBox k={3} grid={makeGrid(1240, 255, 145)} shown={[0, 1, 2].filter((a) => f >= three + a * 8)} /></g>
      </Stage>
      <SignOff start={from(scene, 2)} text="Have a great week!" />
      <Confetti x={960} y={380} start={from(scene, 2) + 8} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  upright: Upright,
  tilted: Tilted,
  boxtrick: BoxTrick,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: pegs and a rubber band around one upright square; no tilted square (the key insight), no count.
const TGRID = makeGrid(68, 118, 136);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Stretch', 'the', <span style={{ color: C.amber }}>Band!</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Board grid={TGRID} pad={62} />
      <Band pts={sq(0, 1, 2).map(TGRID)} r={26} />
      <Pegs grid={TGRID} r={18} />
    </svg>
  </ThumbFrame>
);
