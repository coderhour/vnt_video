import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Dots, Poly, Stage, Step, XMark, boxSpots, boxSquare, makeGrid, type Pt } from '../../lib/grid';
import { PACIFICO } from '../../lib/fonts';
import { Answer, Check, Choices, Confetti, Mark, Pill, Row, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-by-four-dot-squares';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// The question: 4 × 4 dots. The variant: 4 rows of 6.
export const COLS = 4;
export const ROWS = 4;
export const TILT = [C.violet, C.blue]; // a = 1, a = 2 tilted squares

// ---------- small building blocks ----------

/** Upright square of side k with top-left (x, y), in grid coordinates. */
export const sq = (x: number, y: number, k: number) => boxSquare(x, y, k, 0);

/** A shape sliding through `spots`, leaving faint copies behind. `draw` renders it at a grid spot. */
const Slide: React.FC<{ spots: Pt[]; draw: (p: Pt, ghost: boolean) => React.ReactNode; start: number; end: number; opacity?: number }> = ({ spots, draw, start, end, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || opacity <= 0) return null;
  const step = (end - start) / spots.length;
  const i = Math.min(spots.length - 1, Math.floor((f - start) / step));
  const move = ease(f, start + i * step, Math.min(14, step * 0.5));
  const prev = spots[Math.max(0, i - 1)];
  const cur = spots[i];
  const pos: Pt = i === 0 ? cur : [prev[0] + (cur[0] - prev[0]) * move, prev[1] + (cur[1] - prev[1]) * move];
  return (
    <g opacity={opacity}>
      {spots.slice(0, i).map((s, j) => (
        <g key={j} opacity={0.25}>
          {draw(s, true)}
        </g>
      ))}
      <g opacity={ease(f, start, 12)}>{draw(pos, false)}</g>
    </g>
  );
};

/** How many spots a Slide has reached: the number its ×n counter shows. */
const slideCount = (f: number, start: number, end: number, n: number) =>
  Math.min(n, 1 + Math.floor(Math.max(0, f - start) / ((end - start) / n)));

const upright = (k: number, grid: (p: Pt) => Pt, color: string) => (p: Pt, ghost: boolean) => (
  <Poly pts={sq(p[0], p[1], k).map(grid)} color={color} width={ghost ? 4 : 8} fill={ghost ? undefined : color} fillOpacity={0.12} />
);

const Counter: React.FC<{ x: number; y: number; n: number; style: React.CSSProperties; color: string }> = ({ x, y, n, style, color }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontSize: 64, fontWeight: 900, color, ...style }}>×{n}</div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = makeGrid(960 - 225, 250, 150);
  const ring = (p: Pt, i: number) => {
    const [cx, cy] = g(p);
    const t = ease(f, 28 + i * 4, 12) * fadeTo(f, 78, 0.1);
    return <circle key={i} cx={cx} cy={cy} r={28} fill="none" stroke={C.amber} strokeWidth={7} opacity={t} />;
  };
  return (
    <>
      <Text x={960} y={100} w={1400} size={84} weight={900} align="center" style={fadeUp(f, 0)}>
        How many squares?
      </Text>
      <Stage>
        {sq(1, 2, 1).map(ring)}
        <Poly pts={sq(1, 2, 1).map(g)} color={C.primary} fill={C.primary} progress={ease(f, 70, 18)} />
        <Dots cols={COLS} rows={ROWS} at={g} start={0} />
      </Stage>
    </>
  );
};

export const CHOICES = ['14', '16', '18', '20', '22'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = makeGrid(1300, 250, 110);
  const pulse = (start: number) => 1 + 0.35 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / 20)));
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 180, width: 1000, background: C.card, borderRadius: 32, padding: '44px 52px', fontSize: 50, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0)) }}>
        How many squares have <Mark on={at(scene, 1, 0.2)}>all four corners</Mark> among the <Mark on={at(scene, 1, 0.45)}>{'16\u00a0dots'}</Mark> shown?{' '}
        <Mark on={at(scene, 1, 0.75)}>Squares may be tilted.</Mark>
      </div>
      <Choices x={130} y={640} items={CHOICES} start={(i) => at(scene, 2, 0.12 + i * 0.13)} />
      <Stage>
        <g style={{ transformOrigin: '1465px 415px', transform: `scale(${pulse(at(scene, 1, 0.45))})` }}>
          <Dots cols={COLS} rows={ROWS} at={g} start={4} r={9} />
        </g>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = makeGrid(300, 240, 140);
  const ring = (p: Pt, i: number) => {
    const t = ease(f, at(scene, 0, 0.3) + i * 4, 12) * fadeTo(f, at(scene, 0, 0.7));
    const [cx, cy] = g(p);
    return <circle key={i} cx={cx} cy={cy} r={26} fill="none" stroke={C.amber} strokeWidth={6} opacity={t} />;
  };
  return (
    <>
      <Stage>
        {sq(2, 1, 1).map(ring)}
        <Poly pts={sq(2, 1, 1).map(g)} color={C.primary} fill={C.primary} progress={ease(f, at(scene, 0, 0.65), 16)} />
        <Dots cols={COLS} rows={ROWS} at={g} />
      </Stage>
      <Check x={1080} y={300} start={at(scene, 0, 0.3)}>Pick any four dots</Check>
      <Check x={1080} y={400} start={at(scene, 0, 0.65)}>A perfect square counts</Check>
    </>
  );
};

const makePause = (cols: number, rows: number, seconds: number, prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const unit = rows === 4 ? 115 : 100;
  const g = makeGrid(420 - ((cols - 1) * unit) / 2, 200, unit);
  return (
    <>
      <Stage>
        <Dots cols={cols} rows={rows} at={g} />
      </Stage>
      <Text x={420} y={250 + (rows - 1) * unit} w={700} size={42} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={seconds} x={1330} y={480} tick={TICK} />
    </>
  );
};

const G1 = makeGrid(290, 250, 130);
const PANEL = 960;

const Upright: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tilesOut = fadeTo(f, at(scene, 3), 0.25);
  const two = [at(scene, 3, 0.35), at(scene, 3, 0.9)] as const;
  const twoOut = fadeTo(f, at(scene, 4), 0.0);
  return (
    <>
      <Pill x={PANEL} y={170} color={C.primary} style={fadeUp(f, at(scene, 0, 0.7))}>Upright squares</Pill>
      <Stage>
        {range(9).map((i) => {
          const x = i % 3;
          const y = Math.floor(i / 3);
          const s = ease(f, at(scene, 2, 0.05) + i * 4, 10);
          const [cx, cy] = G1([x + 0.5, y + 0.5]);
          return (
            <g key={i} opacity={tilesOut}>
              <Poly pts={sq(x + 0.06, y + 0.06, 0.88).map(G1)} color={C.primary} width={3} fill={C.primary} fillOpacity={0.25} progress={s} />
              <text x={cx} y={cy + 2} opacity={s} fontSize={40} fontWeight={800} fill={C.primary} textAnchor="middle" dominantBaseline="middle">{i + 1}</text>
            </g>
          );
        })}
        <Slide spots={boxSpots(COLS, ROWS, 2)} draw={upright(2, G1, C.primary)} start={two[0]} end={two[1]} opacity={twoOut} />
        <Poly pts={sq(0, 0, 3).map(G1)} color={C.blue} width={8} fill={C.blue} fillOpacity={0.12} progress={ease(f, at(scene, 4, 0.2), 16)} />
        <Dots cols={COLS} rows={ROWS} at={G1} />
        <g opacity={ease(f, at(scene, 1, 0.3), 12) * fadeTo(f, at(scene, 2, 0.6))}>
          <Step a={G1([0, -0.3])} b={G1([3, -0.3])} label="3 across" color={C.ink} opacity={1} dy={-34} />
          <Step a={G1([-0.3, 0])} b={G1([-0.3, 3])} label="3 down" color={C.ink} opacity={1} dx={-110} />
        </g>
      </Stage>
      <Counter x={760} y={560} n={slideCount(f, two[0], two[1], 4)} color={C.primary} style={{ opacity: ease(f, two[0], 8) * twoOut }} />
      <Row x={PANEL} y={290} label="1 by 1" tex="3 \times 3 = 9" style={fadeUp(f, at(scene, 2, 0.4))} />
      <Row x={PANEL} y={390} label="2 by 2" tex="2 \times 2 = 4" style={fadeUp(f, at(scene, 3, 0.85))} />
      <Row x={PANEL} y={490} label="3 by 3" tex="1" style={fadeUp(f, at(scene, 4, 0.5))} />
      <div style={{ position: 'absolute', left: PANEL, top: 600, width: 760, height: 5, background: C.line, ...fadeUp(f, at(scene, 5)) }} />
      <Row x={PANEL} y={625} label="Upright" tex="9 + 4 + 1 = 14" strong style={fadeUp(f, at(scene, 5, 0.15))} />
    </>
  );
};

const Tilted: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const small = [at(scene, 3, 0.3), at(scene, 3, 0.9)] as const;
  const smallOut = fadeTo(f, at(scene, 4), 0);
  const diamond = (p: Pt, ghost: boolean) => (
    <Poly pts={boxSquare(p[0], p[1], 2, 1).map(G1)} color={C.violet} width={ghost ? 4 : 7} fill={ghost ? undefined : C.violet} />
  );
  const done = f >= at(scene, 9, 0.2);
  return (
    <>
      <Row x={PANEL} y={190} label="Upright" tex="14" color={C.primary} style={{}} />
      <Pill x={PANEL} y={300} color={C.violet} style={fadeUp(f, at(scene, 0, 0.55))}>Tilted squares?</Pill>
      <Stage>
        <g opacity={smallOut}>
          {f < small[0] && <Poly pts={boxSquare(0, 0, 2, 1).map(G1)} color={C.violet} fill={C.violet} progress={ease(f, at(scene, 1, 0.1), 16)} />}
          <Slide spots={boxSpots(COLS, ROWS, 2)} draw={diamond} start={small[0]} end={small[1]} />
          <Poly pts={sq(0, 0, 2).map(G1)} color={C.violet} width={4} dashed progress={ease(f, at(scene, 2, 0.4), 12) * fadeTo(f, small[0])} />
          <g opacity={ease(f, at(scene, 1, 0.55), 10) * fadeTo(f, at(scene, 2, 0.1))}>
            <Step a={G1([1, -0.25])} b={G1([2, -0.25])} label="1 across" color={C.violet} opacity={1} dy={-30} />
            <Step a={G1([2.25, 0])} b={G1([2.25, 1])} label="1 down" color={C.violet} opacity={1} dx={100} />
          </g>
          <g opacity={ease(f, at(scene, 2, 0.1), 10) * fadeTo(f, small[0])}>
            <line x1={G1([0, 1])[0]} y1={G1([0, 1])[1]} x2={G1([1, 0])[0]} y2={G1([1, 0])[1]} stroke={C.amber} strokeWidth={10} strokeLinecap="round" />
            <Step a={G1([0, -0.25])} b={G1([1, -0.25])} label="1" color={C.amber} opacity={1} dy={-30} />
            <Step a={G1([1, -0.25])} b={G1([2, -0.25])} label="1" color={C.violet} opacity={1} dy={-30} />
          </g>
        </g>
        <g opacity={fadeTo(f, at(scene, 7, 0.3), 0.3)}>
          {f >= at(scene, 4, 0.1) && (
            <>
              <Poly pts={sq(0, 0, 3).map(G1)} color={C.ink} width={3} dashed progress={ease(f, at(scene, 5, 0.1), 12)} />
              {[1, 2].map((a) => (
                <Poly key={a} pts={boxSquare(0, 0, 3, a).map(G1)} color={TILT[a - 1]} fill={TILT[a - 1]} fillOpacity={0.1} progress={ease(f, a === 1 ? at(scene, 4, 0.1) : at(scene, 5, 0.65), 18)} />
              ))}
            </>
          )}
          <g opacity={ease(f, at(scene, 4, 0.55), 10) * fadeTo(f, at(scene, 5, 0.2))}>
            <Step a={G1([1, -0.25])} b={G1([3, -0.25])} label="2 across" color={C.violet} opacity={1} dy={-30} />
            <Step a={G1([3.25, 0])} b={G1([3.25, 1])} label="1 down" color={C.violet} opacity={1} dx={100} />
          </g>
        </g>
        <Dots cols={COLS} rows={ROWS} at={G1} />
      </Stage>
      <Pill x={1400} y={300} color={C.amber} style={{ opacity: ease(f, at(scene, 2, 0.5), 10) * fadeTo(f, at(scene, 3)) }}>1 + 1 = 2</Pill>
      <Counter x={760} y={560} n={slideCount(f, small[0], small[1], 4)} color={C.violet} style={{ opacity: ease(f, small[0], 8) * smallOut }} />
      <Pill x={200} y={700} color={TILT[0]} style={fadeUp(f, at(scene, 7, 0.45))}>2 + 1 = 3</Pill>
      <Pill x={500} y={700} color={TILT[1]} style={fadeUp(f, at(scene, 7, 0.75))}>1 + 2 = 3</Pill>
      <Row x={PANEL} y={410} label="Small tilted" tex="4" color={C.violet} style={fadeUp(f, at(scene, 3, 0.9))} />
      <Row x={PANEL} y={500} label="Big tilted" tex="2" color={C.blue} style={fadeUp(f, at(scene, 6, 0.65))} />
      <div style={{ position: 'absolute', left: PANEL, top: 600, width: 760, height: 5, background: C.line, ...fadeUp(f, at(scene, 8)) }} />
      <Row x={PANEL} y={625} label="All squares" tex={done ? '14 + 4 + 2 = 20' : '14 + 4 + 2'} strong style={fadeUp(f, at(scene, 8, 0.15))} />
      <Answer x={1700} y={260} value="20" chime={CHIME} start={at(scene, 9, 0.97)} />
      <Confetti x={1700} y={260} start={at(scene, 9, 0.97)} seed={7} />
    </>
  );
};

/** One big k×k box with its k squares (a = 0…k-1); `a` animates the sliding square. */
const BigBox: React.FC<{ k: number; unit: number; ox: number; oy: number; ghosts: number[]; slide?: number; boxProgress: number; opacity?: number }> = ({ k, unit, ox, oy, ghosts, slide, boxProgress, opacity = 1 }) => {
  const g = makeGrid(ox, oy, unit);
  const colors = [C.primary, ...TILT, C.amber];
  return (
    <g opacity={opacity}>
      <Poly pts={sq(0, 0, k).map(g)} color={C.primary} width={8} fill={C.primary} fillOpacity={0.08} progress={boxProgress} />
      {ghosts.map((a, i) => (a > 0 ? <Poly key={i} pts={boxSquare(0, 0, k, a).map(g)} color={colors[a]} width={7} fill={colors[a]} fillOpacity={0.1} /> : null))}
      {slide !== undefined && <Poly pts={boxSquare(0, 0, k, slide).map(g)} color={C.ink} width={8} />}
      <Dots cols={k + 1} rows={k + 1} at={g} r={9} />
    </g>
  );
};

const BoxTrick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const exOut = fadeTo(f, at(scene, 2));
  const twoOut = fadeTo(f, at(scene, 3));
  const threeOut = fadeTo(f, at(scene, 5));
  const stepAt = [at(scene, 4, 0.03), at(scene, 4, 0.14), at(scene, 4, 0.25)];
  const backAt = at(scene, 4, 0.42);
  const allAt = at(scene, 4, 0.72);
  const current = stepAt.filter((s) => f >= s).length - 1;
  const gBig = makeGrid(240, 250, 130);
  const g3 = makeGrid(200, 270, 110);
  const two = [at(scene, 6, 0.5), at(scene, 6, 0.85)] as const;
  const tableRow = (l: number, t: number) => fadeUp(f, at(scene, l, t));
  return (
    <>
      <Pill x={PANEL - 40} y={170} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.5)), fontSize: 48 }}>The box trick</Pill>
      <Stage>
        {/* L1: every square sits snugly in an upright box */}
        <g opacity={exOut}>
          {[1, 2, 3].map((k, i) => {
            const g = makeGrid(140 + i * 270, 360 - k * 30, 70);
            const p = ease(f, at(scene, 1, 0.35) + i * 12, 14);
            return (
              <g key={k}>
                <Poly pts={sq(0, 0, k).map(g)} color={C.ink} width={4} dashed progress={p} />
                <Poly pts={boxSquare(0, 0, k, k - 1).map(g)} color={k === 1 ? C.primary : TILT[k - 2]} fill={k === 1 ? C.primary : TILT[k - 2]} progress={p} />
              </g>
            );
          })}
        </g>
        {/* L2: a 2×2 box holds 2 */}
        <BigBox k={2} unit={170} ox={260} oy={260} ghosts={f >= at(scene, 2, 0.45) ? [0, 1] : [0]} boxProgress={ease(f, at(scene, 2, 0.1), 16)} opacity={(f >= at(scene, 2) ? 1 : 0) * twoOut} />
        {/* L3–L4: a 3×3 box holds 3 */}
        {f >= at(scene, 3) && (
          <g opacity={threeOut}>
            <BigBox k={3} unit={130} ox={240} oy={250} ghosts={f >= allAt ? [0, 1, 2] : range(Math.max(0, current))} boxProgress={ease(f, at(scene, 3), 16)} />
            {current >= 0 && f < allAt && <Poly key={current} pts={boxSquare(0, 0, 3, current).map(gBig)} color={C.ink} width={8} progress={ease(f, stepAt[current], 10)} />}
            <Poly pts={sq(0, 0, 3).map(gBig)} color={C.amber} width={12} opacity={interpolate(f, [backAt, backAt + 8, backAt + 30, backAt + 45], [0, 1, 1, 0], clamp)} />
          </g>
        )}
        {/* L5–L8: count boxes on the real grid */}
        <g opacity={ease(f, at(scene, 5, 0.3), 12)}>
          <g opacity={fadeTo(f, two[0], 0)}>
            {range(9).map((i) => (
              <Poly key={i} pts={sq((i % 3) + 0.08, Math.floor(i / 3) + 0.08, 0.84).map(g3)} color={C.primary} width={3} fill={C.primary} fillOpacity={0.25} progress={ease(f, at(scene, 6, 0.05) + i * 3, 10)} />
            ))}
          </g>
          <Slide spots={boxSpots(COLS, ROWS, 2)} draw={upright(2, g3, C.violet)} start={two[0]} end={two[1]} opacity={fadeTo(f, at(scene, 7))} />
          <Poly pts={sq(0, 0, 3).map(g3)} color={C.blue} width={8} fill={C.blue} fillOpacity={0.12} progress={ease(f, at(scene, 7, 0.1), 16)} />
          <Dots cols={COLS} rows={ROWS} at={g3} />
        </g>
      </Stage>
      <Counter x={610} y={520} n={slideCount(f, two[0], two[1], 4)} color={C.violet} style={{ opacity: ease(f, two[0], 8) * fadeTo(f, at(scene, 7)) }} />
      <Text x={720} y={420} w={420} size={64} weight={900} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.75)), opacity: ease(f, at(scene, 2, 0.75), 12) * twoOut }}>
        = 2 squares
      </Text>
      {['0 steps', '1 step', '2 steps'].map((t, i) => (
        <Text key={t} x={760} y={270 + i * 85} w={420} size={52} weight={900} color={[C.primary, ...TILT][i]} style={{ ...fadeUp(f, stepAt[i], 10), opacity: ease(f, stepAt[i], 10) * threeOut }}>
          {t}
        </Text>
      ))}
      <Text x={760} y={530} w={460} size={40} weight={800} color={C.amber} style={{ ...fadeUp(f, backAt, 10), opacity: ease(f, backAt, 10) * threeOut }}>
        3 steps = the box again
      </Text>
      <Text x={760} y={620} w={500} size={64} weight={900} color={C.ink} style={{ ...fadeUp(f, allAt), opacity: ease(f, allAt, 12) * threeOut }}>
        = 3 squares!
      </Text>
      {/* L5–L8 table */}
      <Text x={PANEL} y={290} w={800} size={40} weight={800} color={C.muted} style={fadeUp(f, at(scene, 5, 0.4))}>
        boxes × squares in each box
      </Text>
      <Row x={PANEL} y={370} label="1 by 1" tex="9 \times 1 = 9" color={C.primary} style={tableRow(6, 0.4)} />
      <Row x={PANEL} y={465} label="2 by 2" tex="4 \times 2 = 8" color={C.violet} style={tableRow(6, 0.9)} />
      <Row x={PANEL} y={560} label="3 by 3" tex="1 \times 3 = 3" color={C.blue} style={tableRow(7, 0.4)} />
      <div style={{ position: 'absolute', left: PANEL, top: 660, width: 760, height: 5, background: C.line, ...fadeUp(f, at(scene, 8)) }} />
      <Row x={PANEL} y={685} label="All squares" tex="9 + 8 + 3 = 20" strong style={fadeUp(f, at(scene, 8, 0.1))} />
    </>
  );
};

const NOTES = ['14 upright, no tilted', '14 + 2 big tilted (missed the 4 small)', '14 + 4 small tilted (missed the 2 big)', '', '14 + 4 + 4: too many tilted'];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wrongAt = [at(scene, 0, 0.1), at(scene, 1, 0.1), at(scene, 2, 0.1), Infinity, at(scene, 3, 0.1)];
  const gE = makeGrid(1530, 550, 75);
  const qs = at(scene, 3, 0.55);
  return (
    <>
      <div style={{ position: 'absolute', left: 135, top: 160, display: 'flex', gap: 30 }}>
        {CHOICES.map((c, i) => {
          const wrong = f >= wrongAt[i];
          const right = i === 3;
          const border = wrong ? C.red : right ? C.green : 'transparent';
          return (
            <div key={c} style={{ width: 300, ...fadeUp(f, 8 + i * 6, 12) }}>
              <div style={{ height: 210, background: C.card, borderRadius: 28, border: `6px solid ${border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', position: 'relative' }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</div>
                <div style={{ fontSize: 100, fontWeight: 900, color: wrong ? C.red : right ? C.green : C.ink, lineHeight: 1 }}>{c}</div>
                {(wrong || right) && (
                  <div style={{ position: 'absolute', top: -26, right: -26, width: 64, height: 64, borderRadius: '50%', background: wrong ? C.red : C.green, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {wrong ? '✗' : '✓'}
                  </div>
                )}
              </div>
              {NOTES[i] && (
                <div style={{ marginTop: 24, fontSize: 34, fontWeight: 700, textAlign: 'center', lineHeight: 1.3, ...fadeUp(f, wrongAt[i] + 8) }}>
                  {NOTES[i]}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Stage>
        <g opacity={ease(f, qs, 12)}>
          <BigBox k={3} unit={75} ox={1530} oy={550} ghosts={[0, 1, 2]} boxProgress={1} />
        </g>
      </Stage>
      {[1330, 1420].map((x, i) => (
        <Text key={x} x={x + 40} y={600} w={90} size={90} weight={900} color={C.red} align="center" style={{ ...fadeUp(f, qs + 10 + i * 6), textDecoration: 'line-through' }}>
          ?
        </Text>
      ))}
    </>
  );
};

const G6 = makeGrid(1150, 200, 105);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={190} color={C.violet} style={fadeUp(f, at(scene, 0, 0.3))}>Your turn!</Pill>
      <Text x={120} y={310} w={950} size={60} weight={900} style={fadeUp(f, at(scene, 0, 0.6))}>
        24 dots in 4 rows of 6
      </Text>
      <Text x={120} y={430} w={950} size={48} weight={700} style={fadeUp(f, at(scene, 1, 0.1))}>
        How many squares have all four corners on dots? <span style={{ color: C.violet }}>Tilted ones count too.</span>
      </Text>
      <Stage>
        <Dots cols={6} rows={4} at={G6} start={6} />
      </Stage>
    </>
  );
};

const GV = makeGrid(300, 250, 100);
const VP = 960;

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = (i: number, t = 0.2) => fadeUp(f, at(scene, i, t));
  const two = [at(scene, 1, 0.1), at(scene, 1, 0.75)] as const;
  const three = [at(scene, 2, 0.1), at(scene, 2, 0.7)] as const;
  const note = (l: number, t: string) => (
    <Text x={550} y={640} w={800} size={44} weight={800} color={C.muted} align="center" style={{ ...fadeUp(f, at(scene, l, 0.15)), opacity: ease(f, at(scene, l, 0.15), 10) * (l === 2 ? 1 : fadeTo(f, at(scene, l + 1))) }}>
      {t}
    </Text>
  );
  return (
    <>
      <Stage>
        <g opacity={fadeTo(f, at(scene, 1), 0.15)}>
          {range(15).map((i) => (
            <Poly key={i} pts={sq((i % 5) + 0.08, Math.floor(i / 5) + 0.08, 0.84).map(GV)} color={C.primary} width={3} fill={C.primary} fillOpacity={0.25} progress={ease(f, at(scene, 0, 0.35) + i * 3, 10)} />
          ))}
        </g>
        <Slide spots={boxSpots(6, 4, 2)} draw={upright(2, GV, C.violet)} start={two[0]} end={two[1]} opacity={fadeTo(f, at(scene, 2))} />
        <Slide spots={boxSpots(6, 4, 3)} draw={upright(3, GV, C.blue)} start={three[0]} end={three[1]} />
        <Dots cols={6} rows={4} at={GV} />
        <g opacity={ease(f, at(scene, 0, 0.1), 12) * fadeTo(f, at(scene, 1))}>
          <Step a={GV([0, -0.3])} b={GV([5, -0.3])} label="5 across" color={C.ink} opacity={1} dy={-34} />
          <Step a={GV([-0.3, 0])} b={GV([-0.3, 3])} label="3 down" color={C.ink} opacity={1} dx={-110} />
        </g>
      </Stage>
      {note(0, '5 across × 3 down = 15 boxes')}
      {note(1, '4 across × 2 down = 8 boxes')}
      {note(2, '3 across × 1 down = 3 boxes')}
      <Counter x={830} y={560} n={slideCount(f, two[0], two[1], 8)} color={C.violet} style={{ opacity: ease(f, two[0], 8) * fadeTo(f, at(scene, 2)) }} />
      <Counter x={830} y={560} n={slideCount(f, three[0], three[1], 3)} color={C.blue} style={{ opacity: ease(f, three[0], 8) * fadeTo(f, at(scene, 3)) }} />
      <Text x={VP} y={190} w={800} size={40} weight={800} color={C.muted} style={r(0, 0.1)}>
        boxes × squares in each box
      </Text>
      <Row x={VP} y={270} label="1 by 1" tex="15 \times 1 = 15" color={C.primary} style={r(0, 0.75)} />
      <Row x={VP} y={360} label="2 by 2" tex="8 \times 2 = 16" color={C.violet} style={r(1, 0.85)} />
      <Row x={VP} y={450} label="3 by 3" tex="3 \times 3 = 9" color={C.blue} style={r(2, 0.85)} />
      <div style={{ position: 'absolute', left: VP, top: 550, width: 800, height: 5, background: C.line, ...r(3, 0) }} />
      <Row x={VP} y={575} label="Total" tex={f >= at(scene, 4, 0.1) ? '15+16+9 = 40' : '15+16+9'} strong style={r(3, 0.1)} />
      <Answer x={1770} y={270} value="40" chime={CHIME} start={at(scene, 4, 0.97)} />
      <Confetti x={1770} y={270} start={at(scene, 4, 0.97)} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2));
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, height: 600, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 60, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 150, width: 780, fontSize: 60, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, at(scene, 0, 0.1)) }}>
          Sort squares by the box they fit in snugly.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 340, width: 780, fontSize: 46, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.55)) }}>
          A 3 by 3 box holds <span style={{ color: C.blue }}>3 snug squares</span>.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 460, width: 780, fontSize: 52, fontWeight: 900, color: C.violet, ...fadeUp(f, at(scene, 1, 0.1)) }}>
          Never forget the tilted ones!
        </div>
      </div>
      <Stage>
        {[1, 2, 3].map((k) => (
          <g key={k} opacity={ease(f, at(scene, 0, 0.35) + k * 8, 14) * cardOut}>
            <BigBox k={k} unit={75} ox={[0, 1090, 1220, 1435][k]} oy={640 - k * 75} ghosts={range(k)} boxProgress={1} />
          </g>
        ))}
      </Stage>
      {[1, 2, 3].map((k) => (
        <Text key={k} x={[0, 1128, 1295, 1548][k]} y={700} w={300} size={32} weight={800} color={C.muted} align="center" style={{ ...fadeUp(f, at(scene, 0, 0.5) + k * 8), opacity: ease(f, at(scene, 0, 0.5) + k * 8, 12) * cardOut }}>
          {k === 1 ? '1 square' : `${k} squares`}
        </Text>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(4, 4, 5, 'How many squares? Tilted ones count!'),
  upright: Upright,
  tilted: Tilted,
  boxtrick: BoxTrick,
  traps: Traps,
  variant: Variant,
  try2: makePause(6, 4, 5, '24 dots. How many squares?'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the plain 4×4 dots with one upright square, no tilted square, no count.
const TGRID = makeGrid(95, 95, 150);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Sure that’s', <span style={{ color: C.red }}>all?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Poly pts={sq(1, 2, 1).map(TGRID)} color={C.primary} fill={C.primary} progress={1} />
      <Dots cols={COLS} rows={ROWS} at={TGRID} r={14} />
    </svg>
  </ThumbFrame>
);
