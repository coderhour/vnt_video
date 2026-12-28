import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Dots, Poly, Stage, boxSpots, boxSquare, makeGrid, type Pt } from '../../lib/grid';
import { PACIFICO, NUNITO } from '../../lib/fonts';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-five-by-five-dot-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// The question: 5 × 5 dots. The variant: 5 rows of 6.
const COLS = 5;
const ROWS = 5;
const VCOLS = 6;
const CHOICES = ['30', '40', '44', '50', '54'];
const STEP_COLOR = [C.primary, C.violet, C.blue, C.amber]; // a = 0, 1, 2, 3
const SIZE_COLOR = [C.ink, C.primary, C.violet, C.blue, C.amber]; // box size k = 1…4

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

const PromptCard: React.FC<{ marks?: [number, number]; start?: number }> = ({ marks = [1e6, 1e6], start = -99 }) => (
  <div style={{ position: 'absolute', left: 70, top: 160, width: 1040, whiteSpace: 'nowrap', background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 50, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(useCurrentFrame(), start) }}>
    {/* fixed line breaks: the highlight's bolder text must not re-wrap the card */}
    The points (x,y) with <Mark on={marks[0]}>x and y each in<br />{'{0, 1, 2, 3, 4}'}</Mark> form a 5 by 5 array of dots.<br />
    How many squares, <Mark on={marks[1]}>including tilted ones</Mark>,<br />have all four corners at these dots?
  </div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = makeGrid(690, 200, 135);
  return (
    <>
      <Stage>
        <Poly pts={sq(0, 3, 1).map(g)} color={C.primary} fill={C.primary} progress={ease(f, wf(scene, 0, 'how many squares'), 18)} />
        <Dots cols={COLS} rows={ROWS} at={g} r={13} />
      </Stage>
      <Text x={240} y={420} w={400} size={84} weight={900} style={fadeUp(f, 0)}>25 dots</Text>
      <Text x={1500} y={330} w={300} size={240} weight={900} color={C.violet} align="center" style={fadeUp(f, wf(scene, 0, 'how many'))}>?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = makeGrid(1310, 210, 112);
  const xOn = wf(scene, 1, 'x');
  const yOn = wf(scene, 1, 'y');
  const axis = (on: number) => ease(f, on, 10);
  return (
    <>
      <PromptCard start={0} marks={[xOn, wf(scene, 2, 'including tilted')]} />
      <ChoiceRow x={70} y={650} start={30} on={['thirty', 'forty', 'forty-four', 'fifty', 'fifty-four'].map((w) => wf(scene, 3, w))} />
      <Stage>
        {range(5).map((i) => (
          <g key={i} fontFamily={NUNITO} fontSize={48} fontWeight={800} textAnchor="middle" dominantBaseline="middle">
            <text x={g([i, 0])[0]} y={g([0, 4])[1] + 56} fill={C.violet} opacity={axis(xOn)}>{i}</text>
            <text x={g([0, 0])[0] - 56} y={g([0, 4 - i])[1] + 3} fill={C.blue} opacity={axis(yOn)}>{i}</text>
          </g>
        ))}
        <g fontFamily={NUNITO} fontSize={54} fontWeight={900} fontStyle="italic" textAnchor="middle" dominantBaseline="middle">
          <text x={g([4, 0])[0] + 62} y={g([0, 4])[1] + 54} fill={C.violet} opacity={axis(xOn)}>x</text>
          <text x={g([0, 0])[0] - 56} y={g([0, 0])[1] - 60} fill={C.blue} opacity={axis(yOn)}>y</text>
        </g>
        <Poly pts={boxSquare(1, 1, 2, 1).map(g)} color={C.violet} fill={C.violet} progress={ease(f, wf(scene, 2, 'tilted'), 16)} />
        <Dots cols={COLS} rows={ROWS} at={g} r={11} />
      </Stage>
      <div style={{ position: 'absolute', left: 1230, top: 740, width: 610, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 24, ...fadeUp(f, wf(scene, 0, "i'm")) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 58, color: C.violet }}>Vantee</span>
        <span style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>your math tutor</span>
      </div>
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
  const g = makeGrid(1310, 200, 112);
  const pick = wf(scene, 0, 'four dots');
  const square = wf(scene, 0, 'perfect square');
  const small = from(scene, 1);
  const all = wf(scene, 1, 'count them');
  const tilt = wf(scene, 1, 'all');
  return (
    <>
      <PromptCard />
      <ChoiceRow x={70} y={640} />
      <Stage>
        {sq(3, 0, 1).map((p, i) => {
          const [cx, cy] = g(p);
          return <circle key={i} cx={cx} cy={cy} r={24} fill="none" stroke={C.amber} strokeWidth={6} opacity={ease(f, pick + i * 4, 10) * fadeTo(f, small)} />;
        })}
        <Poly pts={sq(3, 0, 1).map(g)} color={C.primary} fill={C.primary} progress={ease(f, square, 16)} />
        <Poly pts={sq(0, 2, 2).map(g)} color={C.blue} fill={C.blue} progress={ease(f, all, 14)} />
        <Poly pts={boxSquare(2, 1, 2, 1).map(g)} color={C.violet} fill={C.violet} progress={ease(f, tilt, 14)} />
        <Dots cols={COLS} rows={ROWS} at={g} r={11} />
      </Stage>
      <Tick x={290} y={765} start={small}>Small</Tick>
      <Tick x={550} y={765} start={all}>Bigger</Tick>
      <Tick x={830} y={765} start={tilt}>Tilted</Tick>
      <Tick x={1090} y={765} start={wf(scene, 1, 'without counting')}>Each one counted once</Tick>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard />
    <ChoiceRow x={70} y={650} />
    <Stage><Dots cols={COLS} rows={ROWS} at={makeGrid(1155, 330, 70)} /></Stage>
    <Countdown scene={scene} seconds={5} x={1650} y={470} tick={TICK} />
  </>
);

const VCARD: React.CSSProperties = { position: 'absolute', left: 70, width: 960, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 54, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };

// The two solution scenes share one grid position, so the second feels like a continuation.
const G1 = makeGrid(300, 250, 120);
const PANEL = 960;

const Upright: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const two = [from(scene, 3) + 12, wf(scene, 3, 'nine')] as const;
  const three = [wf(scene, 4, 'squares'), wf(scene, 4, 'four')] as const;
  const whole = wf(scene, 4, 'whole grid');
  return (
    <>
      <Pill x={PANEL} y={170} color={C.primary} start={wf(scene, 0, 'upright squares')}>Upright squares</Pill>
      <Stage>
        <Poly pts={sq(0, 3, 1).map(G1)} color={C.primary} fill={C.primary} progress={ease(f, wf(scene, 1, 'smallest'), 14)} opacity={fadeTo(f, from(scene, 2))} />
        <Tiles cols={4} rows={4} grid={G1} start={from(scene, 2)} end={wf(scene, 2, 'sixteen')} opacity={fadeTo(f, from(scene, 3))} />
        <Hop spots={boxSpots(COLS, ROWS, 2)} draw={upright(2, G1, C.violet)} start={two[0]} end={two[1]} opacity={fadeTo(f, from(scene, 4))} />
        <Hop spots={boxSpots(COLS, ROWS, 3)} draw={upright(3, G1, C.blue)} start={three[0]} end={three[1]} opacity={fadeTo(f, whole - 6)} />
        <Poly pts={sq(0, 0, 4).map(G1)} color={C.amber} width={9} fill={C.amber} fillOpacity={0.12} progress={ease(f, whole, 16)} />
        <Dots cols={COLS} rows={ROWS} at={G1} />
        <Arrow a={G1([0, -0.3])} b={G1([4, -0.3])} label="4 across" color={C.ink} opacity={ease(f, wf(scene, 1, 'four squares'), 10) * fadeTo(f, from(scene, 3))} dy={-36} />
        <Arrow a={G1([-0.3, 0])} b={G1([-0.3, 4])} label="4 down" color={C.ink} opacity={ease(f, wf(scene, 1, 'four down'), 10) * fadeTo(f, from(scene, 3))} dx={-98} />
      </Stage>
      <Count x={810} y={450} start={two[0]} end={two[1]} n={9} out={from(scene, 4)} color={C.violet} />
      <Count x={810} y={450} start={three[0]} end={three[1]} n={4} out={whole - 6} color={C.blue} />
      <Tally x={PANEL} y={280} label="1 by 1" color={C.primary} parts={[['4', wf(scene, 2, 'four')], ['{}\\times 4', wf(scene, 2, 'four', 1)], ['{}= 16', wf(scene, 2, 'sixteen')]]} />
      <Tally x={PANEL} y={375} label="2 by 2" color={C.violet} parts={[['3', wf(scene, 3, 'three')], ['{}\\times 3', wf(scene, 3, 'three', 1)], ['{}= 9', wf(scene, 3, 'nine')]]} />
      <Tally x={PANEL} y={470} label="3 by 3" color={C.blue} parts={[['2', wf(scene, 4, 'two across')], ['{}\\times 2', wf(scene, 4, 'two down')], ['{}= 4', wf(scene, 4, 'four')]]} />
      <Tally x={PANEL} y={565} label="4 by 4" color={C.amber} parts={[['1', wf(scene, 4, 'one more')]]} />
      <Rule x={PANEL} y={665} w={820} start={from(scene, 5)} />
      <Tally x={PANEL} y={690} label="Upright" strong parts={[['16', wf(scene, 5, 'sixteen')], ['{}+9', wf(scene, 5, 'nine')], ['{}+4', wf(scene, 5, 'four')], ['{}+1', wf(scene, 5, 'one')], ['{}= 30', wf(scene, 5, 'thirty')]]} />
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
  const small = [wf(scene, 3, 'already'), wf(scene, 3, 'nine', 1)] as const;
  const pair = [from(scene, 6), wf(scene, 6, 'squares')] as const;
  const next = wf(scene, 2, 'side');
  const snug = wf(scene, 2, 'snug');
  const L4 = from(scene, 4);
  const L7 = from(scene, 7);
  const last = [wf(scene, 7, 'one'), wf(scene, 7, 'two'), wf(scene, 7, 'three', 1)]; // 1 and 3, 2 and 2, 3 and 1
  const down = [wf(scene, 7, 'three'), wf(scene, 7, 'two', 1), wf(scene, 7, 'one', 1)];
  const total = wf(scene, 9, 'fifty');
  const choice = wf(scene, 9, 'd');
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
      <Tally x={PANEL} y={170} label="Upright" color={C.primary} parts={[['30', -99]]} />
      <Pill x={PANEL} y={265} color={C.violet} start={wf(scene, 0, 'tilted squares')}>Tilted squares</Pill>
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
        {/* L7: the 4×4 box, a = 3, 2, 1 = the side goes 1, 2, 3 across */}
        <Poly pts={sq(0, 0, 4).map(G1)} color={C.ink} width={5} dashed progress={ease(f, wf(scene, 7, 'four'), 12)} />
        {[3, 2, 1].map((a, i) => {
          const out = i < 2 ? last[i + 1] : wf(scene, 8, 'fits'); // "3 + 1" needs its 2 s
          if (f < last[i]) return null;
          return (
            <g key={a}>
              <g opacity={i < 2 ? interpolate(f, [out, out + 6, wf(scene, 7, 'three', 2), wf(scene, 7, 'three', 2) + 10], [1, 0.2, 0.2, 1], clamp) : 1}>{tilt(4, a, last[i])}</g>
              <Side k={4} a={a} on={last[i]} across={last[i]} down={down[i]} out={out - 6} color={C.red} />
            </g>
          );
        })}
        <Dots cols={COLS} rows={ROWS} at={G1} />
      </Stage>
      <Count x={810} y={450} start={small[0]} end={small[1]} n={9} out={L4} color={C.violet} />
      <Count x={810} y={450} start={pair[0]} end={pair[1]} n={4} out={L7} color={C.blue} />
      <Pill x={410} y={752} color={C.amber} start={wf(scene, 2, 'one plus one')} out={small[0]}>1 + 1 <span style={{ opacity: ease(f, wf(scene, 2, 'two'), 6) }}>= 2</span></Pill>
      <Pill x={410} y={752} color={C.violet} start={wf(scene, 5, 'three')} out={pair[0]}>2 + 1 = 3</Pill>
      {['1 + 3', '2 + 2', '3 + 1'].map((t, i) => <Pill key={t} x={290 + i * 215} y={752} color={STEP_COLOR[3 - i]} start={down[i]}>{t}</Pill>)}
      <Tally x={PANEL} y={360} label="2 by 2" color={C.violet} parts={[['9', wf(scene, 3, 'nine')], ['{}\\times 1', wf(scene, 3, 'one of')], ['{}= 9', wf(scene, 3, 'nine', 1)]]} />
      <Tally x={PANEL} y={455} label="3 by 3" color={C.blue} parts={[['4', from(scene, 6)], ['{}\\times 2', wf(scene, 6, 'two')], ['{}= 8', wf(scene, 6, 'eight')]]} />
      <Tally x={PANEL} y={550} label="4 by 4" color={C.amber} parts={[['1 \\times 3 = 3', wf(scene, 7, 'three', 2)]]} />
      <Rule x={PANEL} y={650} w={860} start={wf(scene, 8, 'so')} />
      <Tally x={PANEL} y={675} label="All" strong w={130} parts={[['30', wf(scene, 8, 'thirty')], ['{}+9', wf(scene, 8, 'nine')], ['{}+8', wf(scene, 8, 'eight')], ['{}+3', wf(scene, 8, 'three')], ['{}= 50', total]]} />
      {f >= choice && (
        <div style={{ position: 'absolute', left: 1530, top: 180, width: 310, textAlign: 'center', background: C.green, color: '#fff', borderRadius: 60, padding: '14px 0', fontSize: 110, fontWeight: 900, lineHeight: 1.2, transform: `scale(${pop(f, choice)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>D 50</div>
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
  const big = wf(scene, 5, 'a');
  const steps4 = range(4).map((a) => big + a * 11);
  const all4 = wf(scene, 5, 'four', 2);
  const cur3 = steps3.filter((s) => f >= s).length - 1;
  const cur4 = steps4.filter((s) => f >= s).length - 1;
  const two = [L(7), wf(scene, 7, 'boxes') + 24] as const;
  const three = [L(8), wf(scene, 8, 'boxes') + 20] as const;
  const bigBox = wf(scene, 8, 'one big');
  const win = (a: number, b: number) => ease(f, a, 10) * fadeTo(f, b - 8, 0, 8);
  const G3 = makeGrid(300, 250, 150);
  const box3 = wf(scene, 3, 'box'); // the 2×2 box stays until here, so "= 2 squares" gets its 2 s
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
        <g opacity={win(L(2), box3)}>
          <BigBox k={2} grid={makeGrid(300, 260, 210)} shown={f >= wf(scene, 2, 'one tilted') ? [0, 1] : [0]} progress={ease(f, L(2), 14)} />
        </g>
        {/* L3–L4: a 3×3 box holds 3 */}
        <g opacity={win(box3, L(5))}>
          <BigBox k={3} grid={G3} shown={range(Math.max(0, cur3 + 1))} current={f >= all3 || cur3 < 0 ? undefined : f >= back ? 0 : cur3} progress={ease(f, box3, 14)} />
          <Poly pts={sq(0, 0, 3).map(G3)} color={C.ink} width={13} opacity={(cur3 === 0 ? 1 : 0) + interpolate(f, [back, back + 6, all3 - 8, all3], [0, 1, 1, 0], clamp)} />
          {boxSquare(0, 0, 3, f >= back ? 3 : Math.max(0, cur3)).map((q, j) => {
            const [cx, cy] = G3(q);
            return <circle key={j} cx={cx} cy={cy} r={18} fill={C.red} opacity={ease(f, wf(scene, 3, 'corners'), 10) * fadeTo(f, all3 - 8)} />;
          })}
        </g>
        {/* L5: a 4×4 box holds 4 */}
        <g opacity={win(L(5), L(6))}>
          <BigBox k={4} grid={G1} shown={range(cur4 + 1)} current={f >= all4 || cur4 < 0 ? undefined : cur4} progress={ease(f, L(5), 14)} />
        </g>
        {/* L6–L9: count the boxes on the real grid */}
        <g opacity={ease(f, L(6), 10)}>
          <Tiles cols={4} rows={4} grid={G1} start={L(6)} end={wf(scene, 6, 'boxes')} opacity={fadeTo(f, L(7) - 6, 0, 8)} />
          <Hop spots={boxSpots(COLS, ROWS, 2)} draw={upright(2, G1, C.violet)} start={two[0]} end={two[1]} opacity={fadeTo(f, L(8) - 6, 0, 8)} />
          <Hop spots={boxSpots(COLS, ROWS, 3)} draw={upright(3, G1, C.blue)} start={three[0]} end={three[1]} opacity={fadeTo(f, bigBox - 6, 0, 8)} />
          <Poly pts={sq(0, 0, 4).map(G1)} color={C.amber} width={9} fill={C.amber} fillOpacity={0.1} progress={ease(f, bigBox, 14)} />
          <Dots cols={COLS} rows={ROWS} at={G1} />
        </g>
      </Stage>
      <Count x={810} y={450} start={two[0]} end={two[1]} n={9} out={L(8) - 6} color={C.violet} />
      <Count x={810} y={450} start={three[0]} end={three[1]} n={4} out={bigBox - 6} color={C.blue} />
      {/* L2 */}
      <div style={{ opacity: win(L(2), box3) }}>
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
      <Tally x={PANEL} y={280} label="1 by 1" color={C.primary} parts={[['16', L(6)], ['{}\\times 1', wf(scene, 6, 'one is')], ['{}= 16', wf(scene, 6, 'sixteen', 1)]]} />
      <Tally x={PANEL} y={375} label="2 by 2" color={C.violet} parts={[['9', L(7)], ['{}\\times 2', wf(scene, 7, 'two is')], ['{}= 18', wf(scene, 7, 'eighteen')]]} />
      <Tally x={PANEL} y={470} label="3 by 3" color={C.blue} parts={[['4', L(8)], ['{}\\times 3', wf(scene, 8, 'three is')], ['{}= 12', wf(scene, 8, 'twelve')]]} />
      <Tally x={PANEL} y={565} label="4 by 4" color={C.amber} parts={[['1', bigBox], ['{}\\times 4', wf(scene, 8, 'four', 1)], ['{}= 4', wf(scene, 8, 'four', 1)]]} />
      <Rule x={PANEL} y={665} w={860} start={L(9)} />
      <Tally x={PANEL} y={690} label="All" strong w={130} parts={[['16', L(9)], ['{}+18', wf(scene, 9, 'eighteen')], ['{}+12', wf(scene, 9, 'twelve')], ['{}+4', wf(scene, 9, 'four')], ['{}= 50', wf(scene, 9, 'fifty')]]} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // A card stays until the next choice's number is spoken; that choice turns red then.
  const trapAt = [from(scene, 0), wf(scene, 1, 'forty'), wf(scene, 2, 'forty-four'), wf(scene, 3, 'fifty-four')];
  const wrongAt = [trapAt[0], trapAt[1], trapAt[2], Infinity, trapAt[3]];
  const g = makeGrid(330, 425, 95);
  const show = (i: number) => ease(f, trapAt[i] + 8, 10) * (i < 3 ? fadeTo(f, trapAt[i + 1], 0, 8) : 1);
  const tilt = (k: number, a: number, on: number, bx = 0, by = 0) => <Poly pts={boxSquare(bx, by, k, a).map(g)} color={STEP_COLOR[a]} fill={STEP_COLOR[a]} progress={ease(f, on, 14)} />;
  const missed = (k: number, a: number, on: number, bx = 0, by = 0) => <Poly pts={boxSquare(bx, by, k, a).map(g)} color={C.red} width={7} dashed progress={ease(f, on, 14)} />;
  const line = (y: number, on: number, t: React.ReactNode, color: string = C.ink) => <Text x={860} y={y} w={980} size={56} weight={900} color={color} style={{ whiteSpace: 'nowrap', ...fadeUp(f, on) }}>{t}</Text>;
  const fourth = wf(scene, 3, 'four squares');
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
          {tilt(2, 0, wf(scene, 0, 'upright'), 0, 2)}
          {missed(2, 1, wf(scene, 0, 'forgets'), 2, 0)}
        </g>
        <g opacity={show(1)}>
          <Hop spots={boxSpots(COLS, ROWS, 2)} draw={(p, ghost) => <Poly pts={boxSquare(p[0], p[1], 2, 1).map(g)} color={C.violet} width={ghost ? 5 : 8} fill={ghost ? undefined : C.violet} />} start={wf(scene, 1, 'diamonds')} end={wf(scene, 1, 'small')} />
          {tilt(4, 2, wf(scene, 1, 'one big'))}
        </g>
        <g opacity={show(2)}>
          <Poly pts={sq(0, 0, 3).map(g)} color={C.ink} width={5} dashed progress={ease(f, wf(scene, 2, 'every box') - 10, 12)} />
          {tilt(3, 1, wf(scene, 2, 'one tilted'))}
          {missed(3, 2, wf(scene, 2, 'every box'))}
        </g>
        <g opacity={show(3)}><BigBox k={3} grid={g} shown={[0, 1, 2]} progress={1} /></g>
        <g opacity={show(3) < 1 ? 1 - show(3) : 0}><Dots cols={COLS} rows={ROWS} at={g} /></g>
      </Stage>
      <div style={{ opacity: show(0) }}>
        {line(440, wf(scene, 0, 'upright'), 'Only the 30 upright squares', C.primary)}
        {line(540, wf(scene, 0, 'forgets'), 'Every tilted one is missing', C.red)}
      </div>
      <div style={{ opacity: show(1) }}>
        {line(440, wf(scene, 1, 'only'), 'Only diamonds as tilted squares', C.red)}
        {line(550, wf(scene, 1, 'diamonds'), <>30 <span style={{ opacity: ease(f, wf(scene, 1, 'nine'), 6) }}>+ 9 small</span> <span style={{ opacity: ease(f, wf(scene, 1, 'one big'), 6) }}>+ 1 big = 40</span></>)}
      </div>
      <div style={{ opacity: show(2) }}>
        {line(440, wf(scene, 2, 'one tilted'), 'Only one tilted square per box')}
        {line(540, wf(scene, 2, 'every box'), 'Its mirror twin is missing', C.red)}
        {line(650, wf(scene, 2, 'bigger'), '30 + (9 + 4 + 1) boxes = 44')}
      </div>
      <div style={{ opacity: show(3) }}>
        {line(440, fourth, <>A 3 by 3 box holds <span style={{ color: C.red, textDecoration: f >= wf(scene, 3, 'not three') ? 'line-through' : 'none' }}>4</span> <span style={{ color: C.green, opacity: ease(f, wf(scene, 3, 'not three') + 3, 6) }}>3</span></>)}
        {line(540, fourth + 12, 'Step 3 is just the box again', C.muted)}
        {line(650, fourth + 24, '50 + 4 extra = 54')}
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
        30 dots in 5 rows of 6.{' '}
        <span style={{ opacity: ease(f, from(scene, 1), 10) }}>How many squares have all four corners on dots? </span>
        <span style={{ color: C.violet, opacity: ease(f, wf(scene, 1, 'tilted'), 10) }}>Tilted ones count too.</span>
      </div>
      <Stage><Dots cols={VCOLS} rows={ROWS} at={makeGrid(1160, 230, 125)} start={wf(scene, 0, 'thirty')} r={12} /></Stage>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ ...VCARD, top: 280 }}>30 dots in 5 rows of 6. How many squares have all four corners on dots? <span style={{ color: C.violet }}>Tilted ones count too.</span></div>
    <Stage><Dots cols={VCOLS} rows={ROWS} at={makeGrid(1070, 330, 68)} r={9} /></Stage>
    <Countdown scene={scene} seconds={5} x={1650} y={470} tick={TICK} />
  </>
);

const GV = makeGrid(290, 250, 105);
const VARIANT = [
  // k, boxes across, boxes down, and the words each number is spoken with
  { k: 1, c: 5, r: 4, words: ['five across', 'four down', 'twenty', 'twenty', 'twenty'], sum: 'twenty' },
  { k: 2, c: 4, r: 3, words: ['four across', 'three down', 'twelve', 'two squares', 'twenty-four'], sum: 'twenty-four' },
  { k: 3, c: 3, r: 2, words: ['three across', 'two down', 'six', 'three squares', 'eighteen'], sum: 'eighteen' },
  { k: 4, c: 2, r: 1, words: ['two across', 'one down', 'two boxes', 'four squares', 'eight'], sum: 'eight' },
];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const total = wf(scene, 5, 'seventy');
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
              <Arrow a={GV([-0.32, 0])} b={GV([-0.32, r])} label={`${r} down`} color={C.ink} opacity={k === 1 ? ease(f, down, 8) : 0} dx={-98} />
            </g>
          );
        })}
        <Dots cols={VCOLS} rows={ROWS} at={GV} />
      </Stage>
      {VARIANT.map(({ k, c, r, words }, i) => {
        const [across, down, boxes, each, product] = words.map((w) => wf(scene, i, w));
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 150, top: 725, width: 800, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color: SIZE_COLOR[k], opacity: ease(f, across, 8) * fadeTo(f, from(scene, i + 1) - 6, 0, 8) }}>
              {c} across <span style={{ opacity: ease(f, down, 8) }}>× {r} down</span> <span style={{ opacity: ease(f, boxes, 8) }}>= {c * r} boxes</span>
            </div>
            <Tally x={1000} y={250 + i * 95} label={`${k} by ${k}`} color={SIZE_COLOR[k]} parts={[[`${c * r}`, boxes], [`{}\\times ${k}`, each], [`{}= ${c * r * k}`, product]]} />
          </div>
        );
      })}
      <Rule x={1000} y={645} w={840} start={from(scene, 4)} />
      <Tally x={1000} y={670} label="All" strong w={100} parts={[...VARIANT.map(({ c, r, k, sum }, i): Part => [`${i ? '{}+' : ''}${c * r * k}`, wf(scene, 4, sum)]), ['{}= 70', total]]} />
      <div style={{ opacity: f >= total ? 1 : 0 }}><Answer x={1760} y={400} value="70" chime={CHIME} start={lineEnd(scene, 5)} /></div>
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
        <div style={{ position: 'absolute', left: 70, top: 470, width: 920, fontSize: 60, fontWeight: 900, color: C.violet, ...fadeUp(f, wf(scene, 1, 'never')) }}>Never forget the tilted ones!</div>
      </div>
      <Stage>
        <g opacity={ease(f, wf(scene, 0, 'box'), 12)}><BigBox k={3} grid={makeGrid(1240, 255, 145)} shown={[0, 1, 2].filter((a) => f >= three + a * 8)} /></g>
      </Stage>
      <SignOff start={from(scene, 2)} text="See you at the next one!" />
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

// YouTube thumbnail: the plain 5×5 dots with two upright squares; no tilted square (the key insight), no count.
const TGRID = makeGrid(80, 60, 130);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How', 'Many', <span style={{ color: C.red }}>Fit?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      {[sq(0, 0, 1), sq(1, 1, 3)].map((p, i) => <Poly key={i} pts={p.map(TGRID)} color={C.primary} width={11} fill={C.primary} fillOpacity={0.25} />)}
      <Dots cols={COLS} rows={ROWS} at={TGRID} r={15} />
    </svg>
  </ThumbFrame>
);
