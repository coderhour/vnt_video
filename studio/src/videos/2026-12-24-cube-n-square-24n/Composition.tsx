import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cube-n-square-24n';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Prime colours: twos = blue, fives = amber, threes = violet. Square ideas = green, cube ideas = violet.
const PRIME: Record<number, string> = { 2: C.blue, 3: C.violet, 5: C.amber };
const SQ = C.primary;
const CU = C.violet;

/** Frame where line `i` of a scene starts, plus `t` of the way through it. */
const cue = (scene: Scene, i: number, t = 0) => at(scene, i, t);

// ---------- small building blocks ----------

/** A maths line placed absolutely; fades up at `start`. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

/** One prime as a coloured ball. */
const Ball: React.FC<{ x: number; y: number; p: number; r?: number; s?: number }> = ({ x, y, p, r = 32, s = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill={PRIME[p]} />
      <text y={r * 0.06} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.5} fill="#fff" textAnchor="middle" dominantBaseline="middle">
        {p}
      </text>
    </g>
  );

/** A row of prime balls, popping in one by one. `group` = 2 or 3 draws a bracket under each pair or triple of equal primes. */
const Balls: React.FC<{ ps: number[]; x: number; y: number; r?: number; gap?: number; start: number; stagger?: number; group?: number; groupAt?: number; opacity?: number }> = ({
  ps, x, y, r = 32, gap = 80, start, stagger = 3, group, groupAt = 0, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (opacity <= 0) return null;
  // extra space between different primes
  const xs: number[] = [];
  let cx = x;
  ps.forEach((p, i) => {
    if (i > 0 && ps[i - 1] !== p) cx += gap * 0.35;
    xs.push(cx);
    cx += gap;
  });
  const g = group ? ease(f, groupAt, 12) : 0;
  return (
    <g opacity={opacity}>
      {group &&
        g > 0 &&
        range(ps.length / group).map((k) => {
          const a = xs[k * group] - r - 6;
          const b = xs[k * group + group - 1] + r + 6;
          return <rect key={k} x={a} y={y - r - 8} width={b - a} height={2 * r + 16} rx={r + 8} fill="none" stroke={group === 2 ? SQ : CU} strokeWidth={5} opacity={g} />;
        })}
      {ps.map((p, i) => (
        <Ball key={i} x={xs[i]} y={y} p={p} r={r} s={pop(f, start + i * stagger, fps)} />
      ))}
    </g>
  );
};

/** k×k grid of little squares: a picture of a perfect square. */
const SquarePic: React.FC<{ x: number; y: number; k: number; cell: number; p: number }> = ({ x, y, k, cell, p }) => (
  <g opacity={p}>
    {range(k * k).map((i) => {
      const s = Math.max(0, Math.min(1, p * k * k * 0.6 - i * 0.6 + 0.6));
      return <rect key={i} x={x + (i % k) * cell + 3} y={y + Math.floor(i / k) * cell + 3} width={cell - 6} height={cell - 6} rx={6} fill={SQ} opacity={0.25 + 0.6 * s} />;
    })}
  </g>
);

/** k×k×k isometric block of cubes: a picture of a perfect cube. (x, y) = top corner of the top face. */
const CubePic: React.FC<{ x: number; y: number; k: number; e: number; p: number }> = ({ x, y, k, e, p }) => {
  if (p <= 0) return null;
  const ux = e * 0.866;
  const uy = e * 0.5;
  // point on the block: i along right-down, j along left-down, h downwards
  const P = (i: number, j: number, h: number) => `${x + (i - j) * ux},${y + (i + j) * uy + h * e}`;
  const face = (pts: string[], fill: string) => <polygon points={pts.join(' ')} fill={fill} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />;
  const cells: React.ReactNode[] = [];
  range(k).forEach((a) =>
    range(k).forEach((b) => {
      cells.push(<g key={`t${a}${b}`}>{face([P(a, b, 0), P(a + 1, b, 0), P(a + 1, b + 1, 0), P(a, b + 1, 0)], '#b9acff')}</g>);
      cells.push(<g key={`r${a}${b}`}>{face([P(k, a, b), P(k, a + 1, b), P(k, a + 1, b + 1), P(k, a, b + 1)], '#7b61ff')}</g>);
      cells.push(<g key={`l${a}${b}`}>{face([P(a, k, b), P(a + 1, k, b), P(a + 1, k, b + 1), P(a, k, b + 1)], '#9a86ff')}</g>);
    }),
  );
  return <g opacity={p} transform={`translate(0 ${(1 - p) * 20})`}>{cells}</g>;
};

/** Number strip 0…9 for "which exponents work?". `on` lists the lit cells. */
const Strip: React.FC<{ x: number; y: number; on: number[]; color: string; start: number; cw?: number; h?: number; hi?: number; hiAt?: number; opacity?: number }> = ({
  x, y, on, color, start, cw = 96, h = 86, hi, hiAt = 0, opacity = 1,
}) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity }}>
      {range(10).map((v) => {
        const lit = on.includes(v) ? ease(f, start + on.indexOf(v) * 6, 10) : 0;
        const best = hi === v ? ease(f, hiAt, 10) : 0;
        return (
          <div
            key={v}
            style={{
              width: cw,
              height: h,
              borderRadius: 18,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 52,
              fontWeight: 900,
              background: lit > 0 ? `rgba(255,255,255,1)` : C.card,
              border: `5px solid ${best > 0 ? C.green : lit > 0.5 ? color : C.line}`,
              color: lit > 0.5 ? color : C.muted,
              boxShadow: lit > 0 ? `inset 0 0 0 999px ${color}${Math.round(lit * 40).toString(16).padStart(2, '0')}` : undefined,
              transform: `scale(${1 + 0.08 * best})`,
            }}
          >
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = cue(scene, 0, 0.1);
  const b = cue(scene, 0, 0.6);
  return (
    <>
      <Text x={960} y={120} w={1600} size={80} weight={900} align="center" style={fadeUp(f, 0)}>
        A cube with a secret
      </Text>
      <Card x={200} y={260} w={560} h={470} style={fadeUp(f, a)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center' }}>
          <Tex tex="n" size={84} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 385, textAlign: 'center', fontSize: 50, fontWeight: 900, color: CU }}>a perfect cube</div>
      </Card>
      <div style={{ position: 'absolute', left: 790, top: 400, width: 340, textAlign: 'center', ...fadeUp(f, b - 6) }}>
        <Tex tex="\times\, 24" size={88} color={C.primary} />
        <div style={{ fontSize: 90, fontWeight: 900, color: C.muted, lineHeight: 1 }}>→</div>
      </div>
      <Card x={1160} y={260} w={560} h={470} style={fadeUp(f, b)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center' }}>
          <Tex tex="24n" size={84} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 385, textAlign: 'center', fontSize: 50, fontWeight: 900, color: SQ }}>a perfect square</div>
      </Card>
      <Stage>
        <CubePic x={480} y={400} k={2} e={56} p={ease(f, a + 6, 16)} />
        <SquarePic x={1330} y={430} k={3} cell={70} p={ease(f, b + 8, 24)} />
      </Stage>
    </>
  );
};

const CHOICES = ['6', '36', '54', '216', '1296'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, background: C.card, borderRadius: 32, padding: '44px 60px', fontSize: 60, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        What is the <Mark on={cue(scene, 0, 0.3)}>smallest positive integer</Mark> <Tex tex="n" size={64} />,{' '}
        <Mark on={cue(scene, 1, 0.05)}>
          such that <Tex tex="n" size={64} /> is a perfect cube
        </Mark>
        , and{' '}
        <Mark on={cue(scene, 1, 0.5)}>
          <Tex tex="24n" size={64} /> is a perfect square
        </Mark>
        ?
      </div>
      <Choices x={160} y={620} items={CHOICES.map((c) => <Tex key={c} tex={c} size={60} />)} start={(i) => cue(scene, 2, 0.1 + i * 0.12)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = cue(scene, 0, 0.3);
  const c = cue(scene, 1, 0.3);
  return (
    <>
      <Card x={140} y={150} w={790} h={500} style={fadeUp(f, cue(scene, 0, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 30, fontSize: 52, fontWeight: 900, color: SQ }}>Perfect square</div>
        <div style={{ position: 'absolute', left: 40, top: 100, fontSize: 40, fontWeight: 700, color: C.muted }}>a whole number times itself</div>
        <div style={{ position: 'absolute', left: 330, top: 380, ...fadeUp(f, s + 10) }}>
          <Tex tex="9" size={72} />
        </div>
        <div style={{ position: 'absolute', left: 520, top: 380, ...fadeUp(f, cue(scene, 0, 0.75)) }}>
          <Tex tex="400" size={72} />
        </div>
      </Card>
      <Card x={990} y={150} w={790} h={500} style={fadeUp(f, cue(scene, 1, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 30, fontSize: 52, fontWeight: 900, color: CU }}>Perfect cube</div>
        <div style={{ position: 'absolute', left: 40, top: 100, fontSize: 36, fontWeight: 700, color: C.muted }}>a whole number times itself, times itself</div>
        <div style={{ position: 'absolute', left: 330, top: 380, ...fadeUp(f, c + 10) }}>
          <Tex tex="8" size={72} />
        </div>
        <div style={{ position: 'absolute', left: 520, top: 380, ...fadeUp(f, cue(scene, 1, 0.8)) }}>
          <Tex tex="1000" size={72} />
        </div>
      </Card>
      <Stage>
        <SquarePic x={200} y={330} k={3} cell={66} p={ease(f, s, 24)} />
        <CubePic x={1140} y={320} k={2} e={70} p={ease(f, c, 16)} />
      </Stage>
      <div style={{ position: 'absolute', left: 140, top: 690, width: 1640, display: 'flex', justifyContent: 'center', gap: 22, alignItems: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 2, 0.1)) }}>
        <span>ONE</span>
        <Tex tex="n" size={60} />
        <span>:</span>
        <Tex tex="n" size={60} color={CU} />
        <span style={{ color: CU }}>cube</span>
        <span>AND</span>
        <Tex tex="24n" size={60} color={SQ} />
        <span style={{ color: SQ }}>square</span>
        <span style={{ ...fadeUp(f, cue(scene, 2, 0.65)), background: C.primary, color: '#fff', borderRadius: 999, padding: '6px 26px' }}>smallest!</span>
      </div>
    </>
  );
};

const makePause = (seconds: number, body: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={220} w={900} h={460} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 54, right: 54, top: 50, fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>{body}</div>
      </Card>
      <Countdown scene={scene} seconds={seconds} x={1440} y={480} tick={TICK} />
    </>
  );
};

// ---- Solution 1: make a list ----

const Chip: React.FC<{ v: string; w?: number; state?: 'bad' | 'good' | 'none'; scale?: number; sub?: React.ReactNode }> = ({ v, w = 150, state = 'none', scale = 1, sub }) => (
  <div style={{ textAlign: 'center', transform: `scale(${scale})`, opacity: Math.min(1, scale) }}>
    <div style={{ width: w, height: 92, borderRadius: 22, background: C.card, border: `5px solid ${state === 'bad' ? C.red : state === 'good' ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <Tex tex={v} size={56} color={state === 'bad' ? C.red : state === 'good' ? C.green : C.ink} />
      {state !== 'none' && (
        <div style={{ position: 'absolute', top: -20, right: -20, width: 48, height: 48, borderRadius: '50%', background: state === 'bad' ? C.red : C.green, color: '#fff', fontSize: 32, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {state === 'bad' ? '✗' : '✓'}
        </div>
      )}
    </div>
    {sub}
  </div>
);

const CUBES = [1, 8, 27, 64, 125];
const SIX = [6, 48, 162, 384, 750];

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phase2 = cue(scene, 5);
  const top = fadeTo(f, phase2 - 6);
  const move = ease(f, phase2 - 6, 18);
  const y1 = 450 + (190 - 450) * move;
  const y2 = 600 + (330 - 600) * move;
  const done = cue(scene, 8, 0.95);
  const tileXs = [0, 1, 2, 3].map((k) => 120 + k * 146);
  const pairIn = ease(f, cue(scene, 6, 0.1), 12);
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={{ ...fadeUp(f, cue(scene, 0, 0.3)), opacity: ease(f, cue(scene, 0, 0.3)) * top }}>Make a list</Pill>
      <div style={{ opacity: top }}>
        <Eq x={120} y={240} start={cue(scene, 1, 0.05)} tex="24 = 4 \times 6" />
        <Text x={700} y={246} w={1100} size={48} weight={800} color={SQ} style={fadeUp(f, cue(scene, 1, 0.55))}>
          4 = 2 × 2 is already a square ✓
        </Text>
        <div style={{ position: 'absolute', left: 120, top: 350, display: 'flex', gap: 22, alignItems: 'center', fontSize: 46, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 2, 0.2)) }}>
          <Tex tex="24n" size={56} /> is a square exactly when <Tex tex="6n" size={56} /> is a square
        </div>
      </div>
      {/* row of cubes n */}
      <div style={{ position: 'absolute', left: 120, top: y1, display: 'flex', gap: 24, alignItems: 'center' }}>
        <div style={{ width: 110, opacity: ease(f, cue(scene, 3, 0.05), 10) }}>
          <Tex tex="n:" size={56} />
        </div>
        {CUBES.map((v, i) => (
          <Chip key={v} v={String(v)} scale={pop(f, cue(scene, 3, 0.15 + i * 0.13), fps)} />
        ))}
        <div style={{ fontSize: 60, fontWeight: 900, color: C.muted, opacity: ease(f, cue(scene, 3, 0.8), 10) }}>…</div>
      </div>
      {/* row of 6n */}
      <div style={{ position: 'absolute', left: 120, top: y2, display: 'flex', gap: 24, alignItems: 'center' }}>
        <div style={{ width: 110, opacity: ease(f, cue(scene, 4, 0.05), 10) }}>
          <Tex tex="6n:" size={56} />
        </div>
        {SIX.map((v, i) => {
          const at = cue(scene, 4, 0.12 + i * 0.12);
          return <Chip key={v} v={String(v)} scale={pop(f, at, fps)} state={f >= at + 8 ? 'bad' : 'none'} />;
        })}
      </div>
      <Text x={1190} y={y1 + 70} w={700} size={42} weight={800} color={C.muted} style={{ opacity: ease(f, cue(scene, 3, 0.8), 10) * top }}>
        cubes, smallest first
      </Text>
      <Text x={1190} y={y2 + 70} w={700} size={42} weight={900} color={C.red} style={{ opacity: ease(f, cue(scene, 4, 0.85), 10) * top }}>
        no squares
      </Text>

      {/* the next cube */}
      <Eq x={120} y={480} start={cue(scene, 5, 0.1)} tex="n = 6^3" color={CU} />
      <Eq x={560} y={480} start={cue(scene, 5, 0.4)} tex="6n = 6 \times 6^3" />
      {tileXs.map((x, k) => (
        <div key={k} style={{ position: 'absolute', left: x, top: 620, width: 120, height: 110, borderRadius: 20, background: C.card, border: `5px solid ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, cue(scene, 5, 0.55 + k * 0.1), 10) }}>
          <Tex tex="6" size={64} />
        </div>
      ))}
      <Stage>
        {[0, 1].map((k) => (
          <rect key={k} x={tileXs[k * 2] - 7} y={608} width={2 * 120 + 26 + 14} height={134} rx={30} fill="none" stroke={C.green} strokeWidth={6} opacity={pairIn} />
        ))}
      </Stage>
      <Eq x={800} y={630} start={cue(scene, 6, 0.3)} tex="= 36 \times 36 \;\checkmark" color={C.green} />
      <Text x={120} y={770} w={1200} size={44} weight={800} color={C.muted} style={fadeUp(f, cue(scene, 7, 0.2))}>
        smallest first → the first one that works is the smallest
      </Text>
      <Eq x={1230} y={480} start={cue(scene, 8, 0.2)} tex="n = 216" size={76} color={C.green} />
      <Answer x={1650} y={660} value="D" chime={CHIME} start={done} />
      <Confetti x={1650} y={660} start={done} seed={7} />
    </>
  );
};

// ---- Solution 2: count the primes ----

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.3))}>Count the primes</Pill>
      <Card x={120} y={240} w={1020} h={150} style={fadeUp(f, cue(scene, 1, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 44, fontSize: 48, fontWeight: 900, color: SQ }}>
          Square: every prime count is <u>even</u>
        </div>
      </Card>
      <Card x={120} y={420} w={1020} h={310} style={fadeUp(f, cue(scene, 2, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 26, fontSize: 48, fontWeight: 900, color: CU }}>
          Cube: every count is a <u>multiple of 3</u>
        </div>
        <div style={{ position: 'absolute', left: 40, top: 120, ...fadeUp(f, cue(scene, 2, 0.5)) }}>
          <Tex tex="1000 =" size={56} />
        </div>
        <div style={{ position: 'absolute', left: 40, top: 220, ...fadeUp(f, cue(scene, 2, 0.8)) }}>
          <Tex tex="2^3 \times 5^3" size={56} color={CU} />
        </div>
      </Card>
      <Stage>
        <Balls ps={[2, 2, 2, 5, 5, 5]} x={470} y={560} r={28} gap={68} start={cue(scene, 2, 0.55)} stagger={3} group={3} groupAt={cue(scene, 2, 0.85)} />
      </Stage>
      <Card x={1200} y={240} w={660} h={270} style={fadeUp(f, cue(scene, 3, 0.05))}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center' }}>
          <Tex tex="n = 2^{\color{#3c83f6}x} \times 3^{\color{#7b61ff}y}" size={80} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 185, textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.muted, ...fadeUp(f, cue(scene, 3, 0.5)) }}>
          copies of 2 and of 3
        </div>
      </Card>
      <Card x={1200} y={540} w={660} h={190} style={fadeUp(f, cue(scene, 4, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 30, fontSize: 34, fontWeight: 800, color: C.muted }}>other primes only make n bigger</div>
        <div style={{ position: 'absolute', left: 40, top: 100, opacity: 0.55, ...fadeUp(f, cue(scene, 4, 0.4)) }}>
          <Tex tex="5, \; 7, \; 11, \dots" size={56} color={C.muted} />
        </div>
      </Card>
    </>
  );
};

const StripRow: React.FC<{ y: number; label: React.ReactNode; on: number[]; color: string; at: number; best: number; bestAt: number }> = ({ y, label, on, color, at, best, bestAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: y + 10, whiteSpace: 'nowrap', ...fadeUp(f, at) }}>{label}</div>
      <Strip x={760} y={y} on={on} color={color} start={at + 6} hi={best} hiAt={bestAt} opacity={ease(f, at, 10)} />
    </>
  );
};

const Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bestAt = cue(scene, 1, 0.85);
  return (
    <>
      <Pill x={120} y={140} color={C.blue} style={fadeUp(f, cue(scene, 0, 0.05))}>The twos</Pill>
      <Eq x={560} y={140} start={0} size={52} color={C.muted} tex="n = 2^x \times 3^y" />
      <Eq x={120} y={240} start={cue(scene, 0, 0.05)} size={60} tex="24 =" />
      <Stage>
        <Balls ps={[2, 2, 2, 3]} x={350} y={280} start={cue(scene, 0, 0.1)} stagger={6} />
      </Stage>
      <Eq x={760} y={240} start={cue(scene, 0, 0.6)} size={56} tex="24n = 2^{\color{#3c83f6}{x+3}} \times 3^{y+1}" />
      <StripRow y={410} at={cue(scene, 1, 0.1)} on={[1, 3, 5, 7, 9]} color={SQ} best={3} bestAt={bestAt} label={<Tex tex="x \text{ is odd}" size={52} color={SQ} />} />
      <StripRow y={540} at={cue(scene, 1, 0.45)} on={[0, 3, 6, 9]} color={CU} best={3} bestAt={bestAt} label={<Tex tex="x \text{ is a multiple of } 3" size={52} color={CU} />} />
      <Stage>
        <rect x={760 + 3 * 106 - 12} y={396} width={120} height={246} rx={26} fill="none" stroke={C.green} strokeWidth={6} opacity={ease(f, bestAt, 12)} />
      </Stage>
      <Eq x={120} y={690} start={bestAt + 6} size={72} color={C.green} tex="x = 3" />
    </>
  );
};

const Threes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bestAt = cue(scene, 1, 0.85);
  const out = fadeTo(f, cue(scene, 2, 0.05));
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.05))}>The threes</Pill>
      <Eq x={560} y={140} start={0} size={52} color={C.muted} tex="n = 2^x \times 3^y" />
      <Eq x={120} y={240} start={cue(scene, 0, 0.05)} size={56} tex="24n = 2^{x+3} \times 3^{\color{#7b61ff}{y+1}}" opacity={out} />
      <div style={{ opacity: out }}>
        <StripRow y={380} at={cue(scene, 0, 0.55)} on={[1, 3, 5, 7, 9]} color={SQ} best={3} bestAt={bestAt} label={<Tex tex="y \text{ is odd}" size={52} color={SQ} />} />
        <StripRow y={510} at={cue(scene, 1, 0.05)} on={[0, 3, 6, 9]} color={CU} best={3} bestAt={bestAt} label={<Tex tex="y \text{ is a multiple of } 3" size={52} color={CU} />} />
        <Stage>
          <rect x={760 + 3 * 106 - 12} y={366} width={120} height={246} rx={26} fill="none" stroke={C.green} strokeWidth={6} opacity={ease(f, bestAt, 12)} />
        </Stage>
        <Eq x={120} y={650} start={bestAt + 6} size={72} color={C.green} tex="y = 3" />
      </div>
      <Card x={120} y={330} w={1720} h={150} style={fadeUp(f, cue(scene, 2, 0.1))}>
        <div style={{ position: 'absolute', left: 50, top: 30 }}>
          <Tex tex="n = 2^3 \times 3^3" size={76} />
        </div>
      </Card>
      <Eq x={170} y={500} start={cue(scene, 2, 0.45)} size={72} color={C.green} tex="= 8 \times 27" />
      <Eq x={170} y={500} start={cue(scene, 2, 0.85)} size={72} color={C.green} tex="\phantom{= 8 \times 27} = 216 \;\checkmark" />
      <Card x={120} y={650} w={830} h={130} style={{ ...fadeUp(f, cue(scene, 3, 0.3)), display: 'flex', alignItems: 'center' }}>
        <div style={{ padding: '0 36px', fontSize: 44, fontWeight: 800 }}>
          <span style={{ color: C.primary }}>List:</span> quick for small answers
        </div>
      </Card>
      <Card x={1010} y={650} w={830} h={130} style={{ ...fadeUp(f, cue(scene, 3, 0.6)), display: 'flex', alignItems: 'center' }}>
        <div style={{ padding: '0 36px', fontSize: 44, fontWeight: 800 }}>
          <span style={{ color: C.violet }}>Count primes:</span> always works
        </div>
      </Card>
    </>
  );
};

// ---- traps ----

type TrapCard = { v: string; letter: string; info?: string; sq?: string; cubeOk: boolean; sqOk: boolean; note: string };
// speech order: A, C, B, E (24 x 54 = 1296 and 24 x 36 = 864 are left out on purpose)
const TRAPS: TrapCard[] = [
  { v: '6', letter: 'A', sq: '24 {\\times} 6 = 144', cubeOk: false, sqOk: true, note: '6 is not a cube' },
  { v: '54', letter: 'C', info: '54 = 2 \\times 3^3', cubeOk: false, sqOk: true, note: 'one 2: not a cube' },
  { v: '36', letter: 'B', cubeOk: false, sqOk: false, note: 'fails both' },
  { v: '1296', letter: 'E', cubeOk: false, sqOk: false, note: 'fails both' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 150, display: 'flex', gap: 24 }}>
        {TRAPS.map((c, i) => {
          const at = cue(scene, i, 0.2);
          const shown = f >= at;
          const row = (node: React.ReactNode, ok: boolean, start: number) => (
            <div style={{ ...fadeUp(f, start, 10), display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, whiteSpace: 'nowrap', fontSize: 40, fontWeight: 800, color: ok ? C.green : C.red }}>
              {node}
              <span style={{ fontSize: 40, fontWeight: 900 }}>{ok ? '✓' : '✗'}</span>
            </div>
          );
          return (
            <div key={c.v} style={{ width: 400, ...fadeUp(f, 6 + i * 5, 12) }}>
              <div style={{ height: 430, background: C.card, borderRadius: 28, border: `6px solid ${shown ? C.red : f >= cue(scene, i) ? C.primary : 'transparent'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', position: 'relative' }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginTop: 14 }}>{c.letter}</div>
                <div style={{ height: 100, display: 'flex', alignItems: 'center' }}>
                  <Tex tex={c.v} size={72} color={shown ? C.red : C.ink} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  {c.info && <div style={{ ...fadeUp(f, cue(scene, i, 0.35), 10), marginTop: 6, whiteSpace: 'nowrap' }}><Tex tex={c.info} size={48} /></div>}
                  {row(
                    c.sq ? <Tex tex={c.sq} size={48} color={C.green} /> : <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Tex tex="24n" size={48} /> square?</span>,
                    c.sqOk,
                    cue(scene, i, 0.4),
                  )}
                  {row(<span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Tex tex="n" size={48} /> cube?</span>, c.cubeOk, cue(scene, i, 0.7))}
                </div>
                {shown && <div style={{ position: 'absolute', top: -26, right: -26, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>}
              </div>
              <div style={{ marginTop: 18, fontSize: 38, fontWeight: 800, textAlign: 'center', color: C.ink, ...fadeUp(f, cue(scene, i, 0.85)) }}>{c.note}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 300, top: 700, width: 1320, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, background: C.primary, color: '#fff', borderRadius: 28, padding: '16px 40px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 3, 0.55)) }}>
        <Tex tex="1296 = 6 \times 216 = 6n" size={52} color="#fff" />
        <span>, not</span>
        <Tex tex="n" size={52} color="#fff" />
      </div>
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={170} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.2))}>Your turn!</Pill>
      <div style={{ position: 'absolute', left: 120, top: 290, width: 1640, fontSize: 64, fontWeight: 800, lineHeight: 1.5 }}>
        <span style={fadeUp(f, cue(scene, 0, 0.4))}>
          Find the smallest positive integer <Tex tex="n" size={68} />
        </span>
        <div style={fadeUp(f, cue(scene, 1, 0.05))}>
          such that <span style={{ color: CU }}><Tex tex="n" size={68} /> is a perfect cube</span>
        </div>
        <div style={fadeUp(f, cue(scene, 1, 0.5))}>
          and <span style={{ color: SQ }}><Tex tex="20n" size={68} /> is a perfect square</span>.
        </div>
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stripsOut = fadeTo(f, cue(scene, 3, 0.1));
  const pairIn = ease(f, cue(scene, 0, 0.7), 12);
  const fiveIn = ease(f, cue(scene, 1, 0.1), 12);
  const bestAt = cue(scene, 2, 0.85);
  const cw = 64;
  const strip = (y: number, on: number[], color: string, start: number) => (
    <Strip x={120} y={y} on={on} color={color} start={start} cw={cw} h={70} hi={3} hiAt={bestAt} opacity={ease(f, start - 6, 10)} />
  );
  return (
    <>
      <Eq x={120} y={190} start={cue(scene, 0, 0.05)} size={60} tex="20 =" />
      <Stage>
        <Balls ps={[2, 2, 5]} x={350} y={232} r={36} gap={84} start={cue(scene, 0, 0.1)} stagger={5} />
        <rect x={350 - 36 - 8} y={232 - 36 - 10} width={84 + 72 + 16} height={72 + 20} rx={44} fill="none" stroke={C.green} strokeWidth={6} opacity={pairIn} />
        <circle cx={350 + 84 + 84 + 30} cy={232} r={50} fill="none" stroke={C.amber} strokeWidth={6} opacity={fiveIn} />
      </Stage>
      <Text x={760} y={196} w={1000} size={46} weight={800} color={C.green} style={fadeUp(f, cue(scene, 0, 0.7))}>
        the twos pair up ✓
      </Text>
      <Text x={760} y={266} w={1000} size={46} weight={800} color={C.amber} style={fadeUp(f, cue(scene, 1, 0.1))}>
        the five is alone
      </Text>
      <div style={{ opacity: stripsOut }}>
        <div style={{ position: 'absolute', left: 120, top: 355, ...fadeUp(f, cue(scene, 1, 0.45)) }}>
          <Tex tex="\text{fives in } n \text{ must be odd}" size={48} color={SQ} />
        </div>
        {strip(440, [1, 3, 5, 7, 9], SQ, cue(scene, 1, 0.5))}
        <div style={{ position: 'absolute', left: 120, top: 525, ...fadeUp(f, cue(scene, 2, 0.1)) }}>
          <Tex tex="\text{fives in } n \text{ a multiple of } 3" size={48} color={CU} />
        </div>
        {strip(620, [0, 3, 6, 9], CU, cue(scene, 2, 0.15))}
        <Eq x={960} y={500} start={bestAt + 6} size={72} color={C.green} tex="3 \text{ fives}" />
      </div>
      <Eq x={120} y={380} start={cue(scene, 3, 0.2)} size={84} tex="5 \times 5 \times 5 =" />
      <Eq x={120} y={380} start={cue(scene, 4, 0.1)} size={84} color={C.green} tex="\phantom{5 \times 5 \times 5 =} \; 125" />
      <Eq x={120} y={620} start={cue(scene, 5, 0.2)} size={60} tex="20 \times 125 = 2500 = 50 \times 50 \;\checkmark" />
      <Answer x={1560} y={440} value="125" chime={CHIME} start={cue(scene, 4, 0.95)} />
      <Confetti x={1560} y={440} start={cue(scene, 4, 0.95)} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const signAt = cue(scene, 2, 0.55);
  const cardOut = fadeTo(f, signAt);
  const pill = (x: number, at: number, tex: string, text: string, color: string) => (
    <div style={{ position: 'absolute', left: x, top: 650, display: 'flex', alignItems: 'center', gap: 16, border: `5px solid ${color}`, borderRadius: 999, padding: '10px 34px', fontSize: 46, fontWeight: 900, color, whiteSpace: 'nowrap', ...fadeUp(f, at) }}>
      <Tex tex={tex} size={56} color={color} /> {text}
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, height: 650, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 36, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 100, width: 1460, fontSize: 56, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, cue(scene, 0, 0.1)) }}>
          Break the number into primes. Count the copies of each prime.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 250, fontSize: 50, fontWeight: 900, color: SQ, ...fadeUp(f, cue(scene, 1, 0.05)) }}>Square: every count even</div>
        <div style={{ position: 'absolute', left: 70, top: 350, fontSize: 50, fontWeight: 900, color: CU, ...fadeUp(f, cue(scene, 1, 0.5)) }}>Cube: every count a multiple of 3</div>
      </div>
      <div style={{ opacity: cardOut }}>
        {pill(260, cue(scene, 2, 0.05), 'n', 'gets the cube test', CU)}
        {pill(1000, cue(scene, 2, 0.3), '24n', 'gets the square test', SQ)}
      </div>
      <Stage>
        <g opacity={cardOut}>
          <Balls ps={[2, 2, 2, 2, 5, 5]} x={1230} y={436} r={26} gap={62} start={cue(scene, 1, 0.05)} stagger={2} group={2} groupAt={cue(scene, 1, 0.25)} />
          <Balls ps={[2, 2, 2, 5, 5, 5]} x={1230} y={536} r={26} gap={62} start={cue(scene, 1, 0.5)} stagger={2} group={3} groupAt={cue(scene, 1, 0.7)} />
        </g>
      </Stage>
      <SignOff start={signAt} text="Keep stacking those cubes!" />
      <Confetti x={960} y={380} start={signAt + 4} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    5,
    <>
      Smallest positive integer <Tex tex="n" size={60} /> with <Tex tex="n" size={60} color={CU} /> a perfect cube and <Tex tex="24n" size={60} color={SQ} /> a perfect square?
    </>,
  ),
  list: List,
  primes: Primes,
  twos: Twos,
  threes: Threes,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    5,
    <>
      Smallest positive integer <Tex tex="n" size={60} /> with <Tex tex="n" size={60} color={CU} /> a perfect cube and <Tex tex="20n" size={60} color={SQ} /> a perfect square?
    </>,
  ),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-cube-n-square-24n-thumb`, render.sh -> poster.jpg): a cube "?" into a x24 machine, a square out. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fits the', <span style={{ color: C.red }}>machine?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <svg width={230} height={280} viewBox="0 0 230 280">
        <CubePic x={115} y={30} k={2} e={60} p={1} />
        <text x={115} y={175} fontFamily={NUNITO} fontWeight={900} fontSize={80} fill="#fff" textAnchor="middle">?</text>
      </svg>
      <div style={{ background: C.primary, color: '#fff', borderRadius: 28, padding: '24px 22px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>× 24</div>
      <svg width={170} height={260} viewBox="0 0 170 260">
        <SquarePic x={5} y={50} k={3} cell={53} p={1} />
      </svg>
    </div>
  </ThumbFrame>
);
