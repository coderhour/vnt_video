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

export const SLUG = '2026-12-24-seven-by-five-point-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// The question: 5 rows of 7 dots. The variant: 5 rows of 8.
const COLS = 7;
const ROWS = 5;
const VCOLS = 8;
const CHOICES = ['50', '70', '80', '90', '100'];
const STEP_COLOR = [C.primary, C.violet, C.blue, C.amber]; // a = 0, 1, 2, 3
const SIZE_COLOR = [C.ink, C.primary, C.violet, C.blue, C.amber]; // box size k = 1…4

// ---------- word timing ----------
const wordsOf = (s: Scene, i: number) => (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
/** Scene-relative frame of the nth time `phrase` is spoken in line i. Hyphenated words stay whole ("twenty-four" is not "four"). */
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
  return <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color, opacity: ease(f, start, 6) * fadeTo(f, out) }}>×{1 + spotAt(f, start, end, n)}</div>;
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

const PromptCard: React.FC<{ marks?: number[]; start?: number }> = ({ marks = [1e6, 1e6, 1e6], start = -99 }) => (
  <div style={{ position: 'absolute', left: 70, top: 160, width: 1060, boxSizing: 'border-box', whiteSpace: 'nowrap', background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 49, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(useCurrentFrame(), start) }}>
    {/* fixed line breaks: the highlight's bolder text must not re-wrap the card */}
    The points (x,y) with <Mark on={marks[0]}>x a whole number<br />from 0 to 6</Mark> and <Mark on={marks[1]}>y a whole number from<br />0 to 4</Mark> form a 7 by 5 array of 35 points.<br />
    How many squares, <Mark on={marks[2]}>upright or tilted</Mark>, have<br />all four corners among these points?
  </div>
);

const GQ = makeGrid(1260, 270, 88);
/** The question's grid with x = 0…6 along the bottom and y = 0…4 up the side. */
const GridXY: React.FC<{ x?: number; y?: number }> = ({ x = -99, y = -99 }) => {
  const f = useCurrentFrame();
  return (
    <g fontFamily={NUNITO} fontSize={48} fontWeight={800} textAnchor="middle" dominantBaseline="middle">
      <g fill={C.violet} opacity={ease(f, x, 10)}>
        {range(COLS).map((i) => <text key={i} x={GQ([i, 0])[0]} y={GQ([0, 4])[1] + 56}>{i}</text>)}
        <text x={GQ([6, 0])[0] + 58} y={GQ([0, 4])[1] + 54} fontSize={54} fontStyle="italic">x</text>
      </g>
      <g fill={C.blue} opacity={ease(f, y, 10)}>
        {range(ROWS).map((i) => <text key={i} x={GQ([0, 0])[0] - 54} y={GQ([0, 4 - i])[1] + 3}>{i}</text>)}
        <text x={GQ([0, 0])[0] - 54} y={GQ([0, 0])[1] - 58} fontSize={54} fontStyle="italic">y</text>
      </g>
      <Dots cols={COLS} rows={ROWS} at={GQ} r={11} />
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = makeGrid(585, 190, 125);
  const up = wf(scene, 0, 'upright squares');
  const tilt = wf(scene, 0, 'tilted ones');
  return (
    <>
      <Stage>
        <Poly pts={sq(0, 1, 2).map(g)} color={C.primary} width={10} fill={C.primary} progress={ease(f, up, 16)} />
        <Poly pts={boxSquare(4, 1, 2, 1).map(g)} color={C.violet} width={10} fill={C.violet} progress={ease(f, tilt, 16)} />
        <Dots cols={COLS} rows={ROWS} at={g} r={13} />
      </Stage>
      <Text x={330} y={400} w={420} size={80} weight={900} color={C.primary} align="center" style={fadeUp(f, up)}>Upright?</Text>
      <Text x={1590} y={400} w={420} size={80} weight={900} color={C.violet} align="center" style={fadeUp(f, tilt)}>Tilted?</Text>
      <Text x={960} y={335} w={120} size={64} weight={900} color={C.muted} align="center" style={fadeUp(f, wf(scene, 0, 'or'))}>vs</Text>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 722, textAlign: 'center', ...fadeUp(f, wf(scene, 0, 'place your bet')) }}>
        <span style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 60, fontWeight: 900 }}>Place your bet!</span>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xOn = wf(scene, 1, 'x');
  const yOn = wf(scene, 1, 'y');
  const cols = wf(scene, 2, 'seven columns');
  const rows = wf(scene, 2, 'five rows');
  const brackets = fadeTo(f, from(scene, 3));
  return (
    <>
      <PromptCard start={0} marks={[xOn, yOn, wf(scene, 3, 'upright or tilted')]} />
      <ChoiceRow x={70} y={650} start={30} on={['fifty', 'seventy', 'eighty', 'ninety', 'one hundred'].map((w) => wf(scene, 4, w))} />
      <Stage>
        <Poly pts={sq(0, 1, 2).map(GQ)} color={C.primary} fill={C.primary} progress={ease(f, wf(scene, 3, 'upright'), 14)} />
        <Poly pts={boxSquare(4, 1, 2, 1).map(GQ)} color={C.violet} fill={C.violet} progress={ease(f, wf(scene, 3, 'tilted'), 14)} />
        <GridXY x={xOn} y={yOn} />
        <Arrow a={GQ([0, -0.32])} b={GQ([6, -0.32])} label="7 columns" color={C.ink} opacity={ease(f, cols, 10) * brackets} dy={-36} />
        <Arrow a={GQ([6.32, 0])} b={GQ([6.32, 4])} label="5" color={C.ink} opacity={ease(f, rows, 10) * brackets} dx={30} />
      </Stage>
      <div style={{ position: 'absolute', left: 1210, top: 750, width: 630, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 24, ...fadeUp(f, wf(scene, 0, "i'm")), opacity: ease(f, wf(scene, 0, "i'm"), 10) * fadeTo(f, cols - 14) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 58, color: C.violet }}>Vantee</span>
        <span style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>your math tutor</span>
      </div>
      <Text x={1525} y={755} w={700} size={52} weight={900} align="center" style={{ whiteSpace: 'nowrap', ...fadeUp(f, cols) }}>
        7 <span style={{ opacity: ease(f, rows, 8) }}>× 5</span> <span style={{ color: C.primary, opacity: ease(f, wf(scene, 2, 'thirty-five'), 8) }}>= 35 points</span>
      </Text>
    </>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(useCurrentFrame(), start) }}>
    <svg width={50} height={50} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {children}
  </div>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pick = wf(scene, 0, 'four dots');
  const counts = wf(scene, 0, 'it counts');
  return (
    <>
      <PromptCard />
      <ChoiceRow x={70} y={650} />
      <Stage>
        <Poly pts={sq(1, 2, 1).map(GQ)} color={C.primary} fill={C.primary} progress={ease(f, wf(scene, 0, 'perfect square'), 16)} />
        <Poly pts={boxSquare(4, 1, 2, 1).map(GQ)} color={C.violet} fill={C.violet} progress={ease(f, counts + 8, 12)} />
        <GridXY />
        {sq(1, 2, 1).map((p, i) => {
          const [cx, cy] = GQ(p);
          return <circle key={i} cx={cx} cy={cy} r={22} fill="none" stroke={C.amber} strokeWidth={6} opacity={ease(f, pick + i * 5, 8)} />;
        })}
      </Stage>
      <Tick x={1240} y={755} start={counts}>Upright</Tick>
      <Tick x={1560} y={755} start={counts + 8}>Tilted</Tick>
    </>
  );
};

/** Pause ring, scaled to sit under the grid. */
const Ring: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '1520px 625px' }}><Countdown scene={scene} seconds={5} x={1520} y={630} tick={TICK} /></div>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard />
    <ChoiceRow x={70} y={650} />
    <Stage><Dots cols={COLS} rows={ROWS} at={makeGrid(1355, 170, 55)} r={9} /></Stage>
    <Ring scene={scene} />
  </>
);

const VCARD: React.CSSProperties = { position: 'absolute', left: 70, width: 960, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 54, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };

// The two solution scenes share one grid position, so the second feels like a continuation.
const G1 = makeGrid(210, 270, 100);
const PANEL = 960;
const COUNT = { x: 510, y: 715 }; // the ×n counter, under the grid

const Upright: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => from(scene, i);
  const two = [L(2) + 12, wf(scene, 2, 'fifteen')] as const;
  const three = [L(3) + 12, wf(scene, 3, 'eight')] as const;
  const four = [L(4) + 8, wf(scene, 4, 'three') + 6] as const;
  const bigger = wf(scene, 4, 'a bigger');
  const tiles = wf(scene, 1, 'six times');
  const spaces = (y: number, a: string, b: string, on: number, then: number) => (
    <div style={{ position: 'absolute', left: 510, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, opacity: ease(f, on, 8) * fadeTo(f, L(2)) }}>
      {a} <span style={{ opacity: ease(f, then, 8) }}><span style={{ color: C.muted }}>→</span> <span style={{ color: C.primary }}>{b}</span></span>
    </div>
  );
  return (
    <>
      <Pill x={PANEL} y={170} color={C.primary} start={wf(scene, 0, 'upright squares')}>Upright squares</Pill>
      <Stage>
        <Poly pts={sq(0, 0, 1).map(G1)} color={C.primary} fill={C.primary} progress={ease(f, L(1), 14)} opacity={fadeTo(f, tiles, 0, 6)} />
        <Tiles cols={6} rows={4} grid={G1} start={tiles} end={wf(scene, 1, 'twenty-four')} opacity={fadeTo(f, L(2))} />
        <Hop spots={boxSpots(COLS, ROWS, 2)} draw={upright(2, G1, C.violet)} start={two[0]} end={two[1]} opacity={fadeTo(f, L(3))} />
        <Hop spots={boxSpots(COLS, ROWS, 3)} draw={upright(3, G1, C.blue)} start={three[0]} end={three[1]} opacity={fadeTo(f, L(4))} />
        <Hop spots={boxSpots(COLS, ROWS, 4)} draw={upright(4, G1, C.amber)} start={four[0]} end={four[1]} opacity={fadeTo(f, bigger - 6)} />
        <g opacity={fadeTo(f, L(5))}>
          <Poly pts={sq(0, 0, 5).map(G1)} color={C.red} width={7} dashed progress={ease(f, bigger, 12)} />
          <XMark at={G1([2.5, 4.5])} opacity={ease(f, wf(scene, 4, 'more height'), 8)} />
        </g>
        <Dots cols={COLS} rows={ROWS} at={G1} />
        <Arrow a={G1([0, -0.3])} b={G1([6, -0.3])} label="6 spaces" color={C.ink} opacity={ease(f, wf(scene, 1, 'six spaces'), 10) * fadeTo(f, L(2))} dy={-36} />
        <Arrow a={G1([-0.3, 0])} b={G1([-0.3, 4])} label="4" color={C.ink} opacity={ease(f, wf(scene, 1, 'four'), 10) * fadeTo(f, L(2))} dx={-36} />
      </Stage>
      {spaces(700, '7 dots', '6 spaces', wf(scene, 1, 'seven dots'), wf(scene, 1, 'six spaces'))}
      {spaces(770, '5 dots', '4 spaces', wf(scene, 1, 'five down'), wf(scene, 1, 'four'))}
      <Count {...COUNT} start={two[0]} end={two[1]} n={15} out={L(3)} color={C.violet} />
      <Count {...COUNT} start={three[0]} end={three[1]} n={8} out={L(4)} color={C.blue} />
      <Count {...COUNT} start={four[0]} end={four[1]} n={3} out={bigger - 6} color={C.amber} />
      <Tally x={PANEL} y={280} label="1 by 1" color={C.primary} parts={[['6', tiles], ['{}\\times 4', wf(scene, 1, 'four', 1)], ['{}= 24', wf(scene, 1, 'twenty-four')]]} />
      <Tally x={PANEL} y={375} label="2 by 2" color={C.violet} parts={[['5', wf(scene, 2, 'five spots')], ['{}\\times 3', wf(scene, 2, 'three spots')], ['{}= 15', wf(scene, 2, 'fifteen')]]} />
      <Tally x={PANEL} y={470} label="3 by 3" color={C.blue} parts={[['4', wf(scene, 3, 'four spots')], ['{}\\times 2', wf(scene, 3, 'two spots')], ['{}= 8', wf(scene, 3, 'eight')]]} />
      <Tally x={PANEL} y={565} label="4 by 4" color={C.amber} parts={[['3', wf(scene, 4, 'three')]]} />
      <Rule x={PANEL} y={665} w={820} start={L(5)} />
      <Tally x={PANEL} y={690} label="Upright" strong w={195} parts={[['24', wf(scene, 5, 'twenty-four')], ['{}+15', wf(scene, 5, 'fifteen')], ['{}+8', wf(scene, 5, 'eight')], ['{}+3', wf(scene, 5, 'three')], ['{}= 50', wf(scene, 5, 'fifty')]]} />
    </>
  );
};

/** One side of a tilted square, lit up, with how far it goes across (above the grid) and down (right of the box). */
const Side: React.FC<{ k: number; a: number; on: number; across: number; down: number; out: number; color: string }> = ({ k, a, on, across, down, out, color }) => {
  const f = useCurrentFrame();
  const [p, q] = [G1([a, 0]), G1([k, a])];
  return (
    <g opacity={fadeTo(f, out, 0, 8)}>
      <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={12} strokeLinecap="round" opacity={ease(f, on, 8)} />
      <Arrow a={G1([a, -0.27])} b={G1([k, -0.27])} label={`${k - a}`} color={color} opacity={ease(f, across, 8)} dy={-36} />
      <Arrow a={G1([k + 0.27, 0])} b={G1([k + 0.27, a])} label={`${a}`} color={color} opacity={ease(f, down, 8)} dx={34} />
    </g>
  );
};

const Tilted: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const small = [wf(scene, 3, 'already'), wf(scene, 3, 'fifteen', 1)] as const;
  const pair = [from(scene, 6), wf(scene, 6, 'squares')] as const;
  const next = wf(scene, 2, 'side');
  const snug = wf(scene, 2, 'snug');
  const L4 = from(scene, 4);
  const L7 = from(scene, 7);
  const last = [wf(scene, 7, 'one'), wf(scene, 7, 'two'), wf(scene, 7, 'three', 1)]; // 1 and 3, 2 and 2, 3 and 1
  const down = [wf(scene, 7, 'three'), wf(scene, 7, 'two', 1), wf(scene, 7, 'one', 1)];
  const L8 = from(scene, 8);
  const L9 = from(scene, 9);
  const inEach = wf(scene, 8, 'in each');
  const four = [inEach, wf(scene, 8, 'boxes') + 6] as const;
  const bigger = wf(scene, 8, 'bigger');
  const choice = wf(scene, 10, 'd');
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
  const drawFour = (p: Pt, ghost: boolean) => (
    <>
      <Poly pts={sq(p[0], p[1], 4).map(G1)} color={C.ink} width={4} dashed opacity={0.6} />
      {!ghost && [1, 2, 3].map((a) => <Poly key={a} pts={boxSquare(p[0], p[1], 4, a).map(G1)} color={STEP_COLOR[a]} width={8} fill={STEP_COLOR[a]} fillOpacity={0.08} />)}
    </>
  );
  const nextSide = [G1([0, 1]), G1([1, 0])];
  return (
    <>
      <Tally x={PANEL} y={170} label="Upright" color={C.primary} parts={[['50', -99]]} />
      <Pill x={PANEL} y={265} color={C.violet} start={wf(scene, 0, 'tilted squares')}>Tilted squares</Pill>
      <Stage>
        {/* L1–L2: the smallest tilted square and its box */}
        <g opacity={fadeTo(f, small[0], 0, 6)}>
          {tilt(2, 1, wf(scene, 1, 'smallest'))}
          <Poly pts={sq(0, 0, 2).map(G1)} color={C.ink} width={5} dashed progress={ease(f, snug, 12)} />
          <Side k={2} a={1} on={wf(scene, 1, 'this side')} across={wf(scene, 1, 'one across')} down={wf(scene, 1, 'one down')} out={small[0]} color={C.ink} />
          <line x1={nextSide[0][0]} y1={nextSide[0][1]} x2={nextSide[1][0]} y2={nextSide[1][1]} stroke={C.amber} strokeWidth={12} strokeLinecap="round" opacity={ease(f, next, 8)} />
          <Arrow a={G1([0, -0.27])} b={G1([1, -0.27])} label="1" color={C.amber} opacity={ease(f, wf(scene, 2, 'one across'), 8)} dy={-36} />
        </g>
        <Hop spots={boxSpots(COLS, ROWS, 2)} draw={drawSmall} start={small[0]} end={small[1]} opacity={fadeTo(f, L4)} />
        {/* L4–L6: the bigger one and its mirror twin */}
        <g opacity={fadeTo(f, pair[0], 0, 6)}>
          {tilt(3, 1, wf(scene, 4, 'bigger'))}
          {tilt(3, 2, wf(scene, 5, 'mirror twin'))}
          <Poly pts={sq(0, 0, 3).map(G1)} color={C.ink} width={5} dashed progress={ease(f, wf(scene, 5, 'three'), 12)} />
          <Side k={3} a={1} on={wf(scene, 4, 'this side')} across={wf(scene, 4, 'two across')} down={wf(scene, 4, 'one down')} out={wf(scene, 5, 'look')} color={C.ink} />
        </g>
        <Hop spots={boxSpots(COLS, ROWS, 3)} draw={drawPair} start={pair[0]} end={pair[1]} opacity={fadeTo(f, L7)} />
        {/* L7: the 4×4 box, a = 3, 2, 1 = the side goes 1, 2, 3 across */}
        <g opacity={fadeTo(f, inEach - 6, 0, 6)}>
          <Poly pts={sq(0, 0, 4).map(G1)} color={C.ink} width={5} dashed progress={ease(f, wf(scene, 7, 'four'), 12)} />
          {[3, 2, 1].map((a, i) => {
            if (f < last[i]) return null;
            const out = i < 2 ? last[i + 1] : inEach;
            return (
              <g key={a}>
                <g opacity={i < 2 ? Math.max(fadeTo(f, out, 0.2, 6), ease(f, L8, 8)) : 1}>{tilt(4, a, last[i])}</g>
                <Side k={4} a={a} on={last[i]} across={last[i]} down={down[i]} out={out - 6} color={C.ink} />
              </g>
            );
          })}
        </g>
        {/* L8: that box in its three spots; a 5×5 one hangs out of the grid */}
        <Hop spots={boxSpots(COLS, ROWS, 4)} draw={drawFour} start={four[0]} end={four[1]} opacity={fadeTo(f, bigger - 8, 0, 8)} />
        <g opacity={fadeTo(f, L9)}>
          <Poly pts={sq(0, 0, 5).map(G1)} color={C.red} width={7} dashed progress={ease(f, bigger, 10)} />
          <XMark at={G1([2.5, 4.5])} opacity={ease(f, wf(scene, 8, 'box'), 6)} />
        </g>
        <Dots cols={COLS} rows={ROWS} at={G1} />
      </Stage>
      <Count {...COUNT} start={small[0]} end={small[1]} n={15} out={L4} color={C.violet} />
      <Count {...COUNT} start={pair[0]} end={pair[1]} n={8} out={L7} color={C.blue} />
      <Count {...COUNT} start={four[0]} end={four[1]} n={3} out={bigger - 8} color={C.amber} />
      <Pill x={395} y={725} color={C.amber} start={wf(scene, 2, 'one plus one')} out={small[0]}>1 + 1 <span style={{ opacity: ease(f, wf(scene, 2, 'two'), 6) }}>= 2</span></Pill>
      <Pill x={395} y={725} color={C.violet} start={wf(scene, 5, 'three')} out={pair[0]}>2 + 1 = 3</Pill>
      {['1 + 3', '2 + 2', '3 + 1'].map((t, i) => <Pill key={t} x={195 + i * 215} y={725} color={STEP_COLOR[3 - i]} start={down[i]} out={inEach - 6}>{t}</Pill>)}
      <Tally x={PANEL} y={360} label="2 by 2" color={C.violet} parts={[['15', wf(scene, 3, 'fifteen')], ['{}\\times 1', wf(scene, 3, 'one of')], ['{}= 15', wf(scene, 3, 'fifteen', 1)]]} />
      <Tally x={PANEL} y={455} label="3 by 3" color={C.blue} parts={[['8', from(scene, 6)], ['{}\\times 2', wf(scene, 6, 'two')], ['{}= 16', wf(scene, 6, 'sixteen')]]} />
      <Tally x={PANEL} y={550} label="4 by 4" color={C.amber} parts={[['3', wf(scene, 8, 'three')], ['{}\\times 3', wf(scene, 8, 'three', 1)], ['{}= 9', wf(scene, 8, 'nine')]]} />
      <Rule x={PANEL} y={650} w={860} start={L9} />
      <Tally x={PANEL} y={675} label="All" strong w={130} parts={[['50', L9], ['{}+15', wf(scene, 9, 'fifteen')], ['{}+16', wf(scene, 9, 'sixteen')], ['{}+9', wf(scene, 9, 'nine')], ['{}= 90', wf(scene, 10, 'ninety')]]} />
      {f >= choice && (
        <div style={{ position: 'absolute', left: 1530, top: 180, width: 310, textAlign: 'center', background: C.green, color: '#fff', borderRadius: 60, padding: '14px 0', fontSize: 110, fontWeight: 900, lineHeight: 1.2, transform: `scale(${pop(f, choice)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>D 90</div>
      )}
      <AnswerSound start={lineEnd(scene, 10)} />
      <Confetti x={1685} y={260} start={lineEnd(scene, 10)} seed={7} />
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
  const steps4 = range(4).map((a) => wf(scene, 5, 'pattern') + a * 18);
  const all4 = wf(scene, 5, 'four', 2);
  const cur3 = steps3.filter((s) => f >= s).length - 1;
  const cur4 = steps4.filter((s) => f >= s).length - 1;
  const box3 = wf(scene, 3, 'three by'); // the 2×2 result stays until then
  const two = [L(7), wf(scene, 7, 'thirty')] as const;
  const three = [L(8), wf(scene, 8, 'twenty-four')] as const;
  const bigBox = wf(scene, 8, 'three biggest');
  const four = [bigBox, wf(scene, 8, 'hold')] as const;
  const win = (a: number, b: number) => ease(f, a, 10) * fadeTo(f, b - 8, 0, 8);
  const G3 = makeGrid(300, 250, 150);
  const G4 = makeGrid(300, 250, 120);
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
        <g opacity={win(L(2), box3 + 8)}>
          <BigBox k={2} grid={makeGrid(300, 260, 210)} shown={f >= wf(scene, 2, 'one tilted') ? [0, 1] : [0]} progress={ease(f, L(2), 14)} />
        </g>
        {/* L3–L4: a 3×3 box holds 3 */}
        <g opacity={win(box3 + 8, L(5))}>
          <BigBox k={3} grid={G3} shown={range(Math.max(0, cur3 + 1))} current={f >= all3 || cur3 < 0 ? undefined : f >= back ? 0 : cur3} progress={ease(f, box3 + 8, 14)} />
          <Poly pts={sq(0, 0, 3).map(G3)} color={C.ink} width={13} opacity={(cur3 === 0 ? 1 : 0) + interpolate(f, [back, back + 6, all3 - 8, all3], [0, 1, 1, 0], clamp)} />
          {boxSquare(0, 0, 3, f >= back ? 3 : Math.max(0, cur3)).map((q, j) => {
            const [cx, cy] = G3(q);
            return <circle key={j} cx={cx} cy={cy} r={18} fill={C.red} opacity={ease(f, wf(scene, 3, 'corners'), 10) * fadeTo(f, all3 - 8)} />;
          })}
        </g>
        {/* L5: a 4×4 box holds 4 */}
        <g opacity={win(L(5), L(6))}>
          <BigBox k={4} grid={G4} shown={range(cur4 + 1)} current={f >= all4 || cur4 < 0 ? undefined : cur4} progress={ease(f, L(5), 14)} />
        </g>
        {/* L6–L9: count the boxes on the real grid */}
        <g opacity={ease(f, L(6), 10)}>
          <Tiles cols={6} rows={4} grid={G1} start={L(6)} end={wf(scene, 6, 'times')} opacity={fadeTo(f, L(7) - 6, 0, 8)} />
          <Hop spots={boxSpots(COLS, ROWS, 2)} draw={upright(2, G1, C.violet)} start={two[0]} end={two[1]} opacity={fadeTo(f, L(8) - 6, 0, 8)} />
          <Hop spots={boxSpots(COLS, ROWS, 3)} draw={upright(3, G1, C.blue)} start={three[0]} end={three[1]} opacity={fadeTo(f, bigBox - 6, 0, 8)} />
          <Hop spots={boxSpots(COLS, ROWS, 4)} draw={upright(4, G1, C.amber)} start={four[0]} end={four[1]} />
          <Dots cols={COLS} rows={ROWS} at={G1} />
        </g>
      </Stage>
      <Count {...COUNT} start={two[0]} end={two[1]} n={15} out={L(8) - 6} color={C.violet} />
      <Count {...COUNT} start={three[0]} end={three[1]} n={8} out={bigBox - 6} color={C.blue} />
      <Count {...COUNT} start={four[0]} end={four[1]} n={3} out={L(9)} color={C.amber} />
      {/* L2 */}
      <div style={{ opacity: win(L(2), box3 + 8) }}>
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
        {box('4 by 4', 4, all4)}
        <div style={{ fontSize: 58, fontWeight: 900, marginTop: 50, background: C.primarySoft, borderRadius: 24, padding: '14px 30px', whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 5, 'count the')) }}>
          boxes <span style={{ opacity: ease(f, wf(scene, 5, 'multiply'), 8) }}>× box size</span>
        </div>
      </div>
      {/* L6–L9 table */}
      <Tally x={PANEL} y={280} label="1 by 1" color={C.primary} parts={[['24', L(6)], ['{}\\times 1', wf(scene, 6, 'one is')], ['{}= 24', wf(scene, 6, 'twenty-four', 1)]]} />
      <Tally x={PANEL} y={375} label="2 by 2" color={C.violet} parts={[['15', L(7)], ['{}\\times 2', wf(scene, 7, 'two is')], ['{}= 30', wf(scene, 7, 'thirty')]]} />
      <Tally x={PANEL} y={470} label="3 by 3" color={C.blue} parts={[['8', L(8)], ['{}\\times 3', wf(scene, 8, 'give')], ['{}= 24', wf(scene, 8, 'twenty-four')]]} />
      <Tally x={PANEL} y={565} label="4 by 4" color={C.amber} parts={[['3', bigBox], ['{}\\times 4', wf(scene, 8, 'four each')], ['{}= 12', wf(scene, 8, 'twelve')]]} />
      <Rule x={PANEL} y={665} w={860} start={L(9)} />
      <Tally x={PANEL} y={690} label="All" strong w={130} parts={[['24', L(9)], ['{}+30', wf(scene, 9, 'thirty')], ['{}+24', wf(scene, 9, 'twenty-four', 1)], ['{}+12', wf(scene, 9, 'twelve')], ['{}= 90', wf(scene, 9, 'ninety')]]} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // a card stays until the next choice's number is spoken: its last result needs 2 s
  const cardAt = [from(scene, 0), wf(scene, 1, 'seventy'), wf(scene, 2, 'eighty'), wf(scene, 3, 'one hundred')];
  const wrongAt = [cardAt[0], cardAt[1], cardAt[2], Infinity, cardAt[3]];
  const g = makeGrid(200, 425, 80);
  const show = (i: number) => ease(f, cardAt[i] + 2, 10) * (i < 3 ? fadeTo(f, cardAt[i + 1] - 6, 0, 8) : 1);
  const line = (y: number, on: number, t: React.ReactNode, color: string = C.ink) => <Text x={800} y={y} w={1060} size={56} weight={900} color={color} style={{ whiteSpace: 'nowrap', ...fadeUp(f, on) }}>{t}</Text>;
  const say = (i: number, w: string, t: React.ReactNode, nth = 0) => <span style={{ opacity: ease(f, wf(scene, i, w, nth), 6) }}>{t}</span>;
  const seven = wf(scene, 1, 'seven');
  const past = wf(scene, 2, 'eighty-one');
  return (
    <>
      <div style={{ position: 'absolute', left: 135, top: 165, display: 'flex', gap: 30 }}>
        {CHOICES.map((c, i) => {
          const wrong = f >= wrongAt[i];
          const color = wrong ? C.red : i === 3 ? C.green : C.ink;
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
          <Poly pts={sq(0, 1, 2).map(g)} color={C.primary} fill={C.primary} progress={ease(f, wf(scene, 0, 'upright'), 14)} />
          <Poly pts={boxSquare(4, 1, 2, 1).map(g)} color={C.red} dashed progress={ease(f, wf(scene, 0, 'forty tilted'), 12)} />
        </g>
        <g opacity={show(2)}>
          <Poly pts={sq(0, 1, 2).map(g)} color={C.primary} fill={C.primary} progress={ease(f, wf(scene, 2, 'fifty'), 12)} />
          <Poly pts={boxSquare(2, 0, 2, 1).map(g)} color={C.violet} fill={C.violet} progress={ease(f, wf(scene, 2, 'fifteen'), 12)} />
          <Poly pts={boxSquare(3, 1, 3, 1).map(g)} color={C.blue} fill={C.blue} progress={ease(f, wf(scene, 2, 'sixteen'), 12)} />
        </g>
        <g opacity={show(3)}>
          <Poly pts={sq(0, 1, 2).map(g)} color={C.primary} fill={C.primary} />
          <Poly pts={boxSquare(4, 1, 2, 1).map(g)} color={C.violet} fill={C.violet} progress={ease(f, wf(scene, 3, 'fifty'), 12)} />
        </g>
        <Dots cols={COLS} rows={ROWS} at={g} />
        {/* B: the seventh column is left out, then found again */}
        <g opacity={show(1)}>
          <rect x={g([5.6, 0])[0]} y={g([0, -0.3])[1]} width={64} height={368} fill={C.bg} opacity={0.85 * ease(f, wf(scene, 1, 'only six'), 8) * fadeTo(f, seven)} />
          <rect x={g([5.6, 0])[0]} y={g([0, -0.3])[1]} width={64} height={368} rx={20} fill="none" stroke={C.red} strokeWidth={6} opacity={ease(f, wf(scene, 1, 'only six'), 8)} />
          {range(COLS).map((i) => (
            <text key={i} x={g([i, 0])[0]} y={g([0, 4])[1] + 66} fontFamily={NUNITO} fontSize={48} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={i === 6 ? C.red : C.ink} opacity={ease(f, wf(scene, 1, 'zero') + i * 3, 6)}>{i}</text>
          ))}
        </g>
      </Stage>
      <div style={{ opacity: show(0) }}>
        {line(430, wf(scene, 0, 'only'), 'Only the upright squares', C.red)}
        {line(560, wf(scene, 0, 'win the bet'), <><span style={{ color: C.primary }}>50 upright</span> {say(0, 'forty', <>vs <span style={{ color: C.violet }}>40 tilted</span></>)}</>)}
        {line(660, wf(scene, 0, 'but'), 'Tilted ones count too')}
      </div>
      <div style={{ opacity: show(1) }}>
        {line(430, wf(scene, 1, 'only six'), 'Only 6 columns used', C.red)}
        {line(560, wf(scene, 1, 'zero'), <>0 to 6 is {say(1, 'seven', <span style={{ color: C.primary }}>7 numbers</span>)}</>)}
        {line(660, seven + 10, 'So there are 7 columns')}
      </div>
      <div style={{ opacity: show(2) }}>
        {line(430, wf(scene, 2, 'too small'), 'Too small', C.red)}
        {line(560, wf(scene, 2, 'fifty'), <>50 {say(2, 'fifteen', '+ 15')} {say(2, 'sixteen', '+ 16')} {say(2, 'eighty-one', '= 81')}</>)}
        {line(660, past + 8, '81 is already past 80')}
      </div>
      <div style={{ opacity: show(3) }}>
        {line(430, wf(scene, 3, 'guessed'), <span style={{ textDecoration: f >= wf(scene, 3, 'too') ? 'line-through' : 'none' }}>50 tilted ones too?</span>, C.red)}
        {line(560, wf(scene, 3, 'there were'), 'Tilted: 15 + 16 + 9 = 40', C.violet)}
        {line(660, wf(scene, 3, 'fifty'), 'Only 40, not 50')}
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
        40 dots in 5 rows of 8.{' '}
        <span style={{ opacity: ease(f, from(scene, 1), 10) }}>How many squares have all four corners on dots? </span>
        <span style={{ color: C.violet, opacity: ease(f, wf(scene, 1, 'tilted'), 10) }}>Tilted ones count too.</span>
      </div>
      <Stage><Dots cols={VCOLS} rows={ROWS} at={makeGrid(1120, 260, 102)} start={wf(scene, 0, 'forty')} r={12} /></Stage>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ ...VCARD, top: 280 }}>40 dots in 5 rows of 8. How many squares have all four corners on dots? <span style={{ color: C.violet }}>Tilted ones count too.</span></div>
    <Stage><Dots cols={VCOLS} rows={ROWS} at={makeGrid(1327, 170, 55)} r={9} /></Stage>
    <Ring scene={scene} />
  </>
);

const GV = makeGrid(230, 260, 92);
const VARIANT = [
  // k, boxes across, boxes down, and the words each number is spoken with
  { k: 1, c: 7, r: 4, words: ['seven across', 'four down', 'twenty-eight', 'twenty-eight', 'twenty-eight'], sum: 'twenty-eight' },
  { k: 2, c: 6, r: 3, words: ['six across', 'three down', 'eighteen', 'two squares', 'thirty-six'], sum: 'thirty-six' },
  { k: 3, c: 5, r: 2, words: ['five across', 'two down', 'ten', 'three squares', 'thirty'], sum: 'thirty' },
  { k: 4, c: 4, r: 1, words: ['four across', 'one down', 'four boxes four squares', 'four squares', 'sixteen'], sum: 'sixteen' },
];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const total = wf(scene, 5, 'one hundred ten');
  return (
    <>
      <Stage>
        {VARIANT.map(({ k, c, r, words }, i) => {
          const color = SIZE_COLOR[k];
          const out = fadeTo(f, from(scene, i + 1) - 6, i === 3 ? 1 : 0, 8);
          const [across, down, boxes, each] = words.map((w) => wf(scene, i, w));
          const start = wf(scene, i, 'boxes');
          const spots = boxSpots(VCOLS, ROWS, k);
          const lastSpot = spots[spots.length - 1];
          return (
            <g key={k} opacity={f < from(scene, i) ? 0 : out}>
              {k === 1 ? <Tiles cols={c} rows={r} grid={GV} start={start} end={boxes} opacity={1} /> : <Hop spots={spots} draw={upright(k, GV, color)} start={start} end={boxes} />}
              {range(k - 1).map((j) => <Poly key={j} pts={boxSquare(lastSpot[0], lastSpot[1], k, j + 1).map(GV)} color={C.ink} width={6} progress={ease(f, each + j * 6, 12)} />)}
              <Arrow a={GV([0, -0.32])} b={GV([c, -0.32])} label={`${c} across`} color={C.ink} opacity={k === 1 ? ease(f, across, 8) : 0} dy={-36} />
              <Arrow a={GV([-0.32, 0])} b={GV([-0.32, r])} label={`${r}`} color={C.ink} opacity={k === 1 ? ease(f, down, 8) : 0} dx={-36} />
            </g>
          );
        })}
        <Dots cols={VCOLS} rows={ROWS} at={GV} />
      </Stage>
      {VARIANT.map(({ k, c, r, words }, i) => {
        const [across, down, boxes, each, product] = words.map((w) => wf(scene, i, w));
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 152, top: 715, width: 800, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color: SIZE_COLOR[k], opacity: ease(f, across, 8) * fadeTo(f, from(scene, i + 1) - 6, 0, 8) }}>
              {c} across <span style={{ opacity: ease(f, down, 8) }}>× {r} down</span> <span style={{ opacity: ease(f, boxes, 8) }}>= {c * r} boxes</span>
            </div>
            <Tally x={975} y={250 + i * 95} label={`${k} by ${k}`} color={SIZE_COLOR[k]} parts={[[`${c * r}`, boxes], [`{}\\times ${k}`, each], [`{}= ${c * r * k}`, product]]} />
          </div>
        );
      })}
      <Rule x={975} y={645} w={840} start={from(scene, 4)} />
      <Tally x={975} y={670} label="All" strong w={100} parts={[...VARIANT.map(({ c, r, k, sum }, i): Part => [`${i ? '{}+' : ''}${c * r * k}`, wf(scene, 4, sum)]), ['{}= 110', total]]} />
      <div style={{ opacity: f >= total ? 1 : 0 }}><Answer x={1760} y={400} value="110" chime={CHIME} start={lineEnd(scene, 5)} /></div>
      <Confetti x={1760} y={400} start={lineEnd(scene, 5)} seed={11} />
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
      </div>
      <Stage>
        <g opacity={ease(f, wf(scene, 0, 'box'), 12)}><BigBox k={3} grid={makeGrid(1240, 255, 145)} shown={[0, 1, 2].filter((a) => f >= three + a * 8)} /></g>
      </Stage>
      <SignOff start={from(scene, 1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={from(scene, 1) + 8} seed={3} />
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

// YouTube thumbnail: the 7×5 dots with one upright and one tilted square (the prompt names both kinds), no count.
const TGRID = makeGrid(46, 124, 98);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Straight', 'or', <span style={{ color: C.violet }}>Leaning?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Poly pts={sq(0, 1, 2).map(TGRID)} color={C.primary} width={12} fill={C.primary} fillOpacity={0.25} />
      <Poly pts={boxSquare(4, 1, 2, 1).map(TGRID)} color={C.violet} width={12} fill={C.violet} fillOpacity={0.25} />
      <Dots cols={COLS} rows={ROWS} at={TGRID} r={14} />
    </svg>
  </ThumbFrame>
);
