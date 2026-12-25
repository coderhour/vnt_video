import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-double-square-triple-cube';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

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
export const Ball: React.FC<{ x: number; y: number; p: number; r?: number; s?: number }> = ({ x, y, p, r = 32, s = 1 }) =>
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
  const b = cue(scene, 0, 0.55);
  return (
    <>
      <Text x={960} y={70} w={1600} size={76} weight={900} align="center" style={fadeUp(f, 0)}>
        One number, two jobs
      </Text>
      <Card x={110} y={300} w={380} h={330} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center' }}>
          <Tex tex="n = \,?" size={110} color={C.primary} />
        </div>
      </Card>
      <Card x={640} y={190} w={1130} h={300} style={fadeUp(f, a)}>
        <div style={{ position: 'absolute', left: 50, top: 80 }}>
          <Tex tex="n \xrightarrow{\;\times 2\;}" size={80} />
        </div>
        <div style={{ position: 'absolute', left: 400, top: 100, fontSize: 56, fontWeight: 900, color: SQ }}>a perfect square</div>
      </Card>
      <Card x={640} y={520} w={1130} h={300} style={fadeUp(f, b)}>
        <div style={{ position: 'absolute', left: 50, top: 80 }}>
          <Tex tex="n \xrightarrow{\;\times 3\;}" size={80} />
        </div>
        <div style={{ position: 'absolute', left: 400, top: 100, fontSize: 56, fontWeight: 900, color: CU }}>a perfect cube</div>
      </Card>
      <Stage>
        <SquarePic x={1540} y={225} k={3} cell={60} p={ease(f, a + 10, 24)} />
        <CubePic x={1640} y={560} k={3} e={34} p={ease(f, b + 10, 16)} />
        <g opacity={ease(f, a, 12)}>
          <path d="M 490 400 C 540 330 580 340 630 340" fill="none" stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        </g>
        <g opacity={ease(f, b, 12)}>
          <path d="M 490 530 C 540 600 580 640 630 660" fill="none" stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        </g>
      </Stage>
    </>
  );
};

export const CHOICES = ['36', '54', '72', '108', '216'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 180, width: 1600, background: C.card, borderRadius: 32, padding: '48px 60px', fontSize: 56, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        What is the <Mark on={cue(scene, 1, 0.1)}>smallest positive whole number</Mark> <Tex tex="n" size={60} /> such<br />that{' '}
        <Mark on={cue(scene, 2, 0.1)}>
          <Tex tex="2n" size={60} /> is a perfect square
        </Mark>
        , and{' '}
        <Mark on={cue(scene, 2, 0.55)}>
          <Tex tex="3n" size={60} /> is a perfect cube
        </Mark>
        ?
      </div>
      <Choices x={160} y={600} items={CHOICES.map((c) => <Tex key={c} tex={c} size={60} />)} start={(i) => cue(scene, 3, 0.1 + i * 0.12)} />
      <div style={{ position: 'absolute', left: 1360, top: 770, ...fadeUp(f, cue(scene, 4, 0.05)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 64, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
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
      <div style={{ position: 'absolute', left: 140, top: 690, width: 1640, display: 'flex', justifyContent: 'center', gap: 26, alignItems: 'center', fontSize: 48, fontWeight: 800, ...fadeUp(f, cue(scene, 2, 0.1)) }}>
        <span>ONE</span>
        <Tex tex="n" size={60} />
        <span>:</span>
        <Tex tex="2n" size={60} color={SQ} />
        <span style={{ color: SQ }}>square</span>
        <span>AND</span>
        <Tex tex="3n" size={60} color={CU} />
        <span style={{ color: CU }}>cube</span>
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

const LN = [2, 8, 18, 32, 50];
const LN_K = ['2 \\times 1', '2 \\times 4', '2 \\times 9', '2 \\times 16', '2 \\times 25'];
const L3 = [6, 24, 54, 96, 150];
const LCUBE = [1, 8, 27, 64, 125];
const CX0 = 290;
const CSTEP = 200;

const Chip: React.FC<{ x: number; y: number; tex: string; s: number; color?: string; border?: string; mark?: '✓' | '✗' | null; w?: number; h?: number; markOpacity?: number }> = ({ x, y, tex, s, color = C.ink, border = C.line, mark = null, w = 170, h = 100, markOpacity = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${s})`, opacity: Math.min(1, s), borderRadius: 22, background: C.card, border: `5px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
    <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={tex.length > 5 ? 48 : 60} color={color} /></div>
    {mark && (
      <div style={{ position: 'absolute', top: -22, right: -22, width: 52, height: 52, borderRadius: '50%', background: mark === '✗' ? C.red : C.green, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: markOpacity }}>
        {mark}
      </div>
    )}
  </div>
);

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const top = fadeTo(f, cue(scene, 3) - 6);
  const rowIn = ease(f, cue(scene, 3, 0.02), 10);
  const failAt = cue(scene, 5, 0.85);
  const next = cue(scene, 6, 0.3);
  const t216 = cue(scene, 7, 0.3);
  const ok216 = cue(scene, 7, 0.85);
  const done = cue(scene, 9, 0.97);
  const cx = (i: number) => CX0 + i * CSTEP;
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.3))}>Make a list</Pill>
      <div style={{ opacity: top }}>
        <Eq x={120} y={240} start={cue(scene, 1, 0.05)} tex="2n = 2 \times n" />
        <Stage>
          <Balls ps={[2, 2]} x={900} y={274} start={cue(scene, 1, 0.3)} stagger={50} group={2} groupAt={cue(scene, 1, 0.85)} />
        </Stage>
        <Text x={1130} y={252} w={720} size={44} weight={800} color={SQ} style={fadeUp(f, cue(scene, 1, 0.85))}>
          primes come in pairs
        </Text>
        <div style={{ position: 'absolute', left: 120, top: 380, display: 'flex', gap: 22, alignItems: 'center', fontSize: 46, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 2, 0.2)) }}>
          <Tex tex="n = 2 \times \square" size={60} color={C.primary} />
          <span style={{ color: C.muted, fontSize: 44 }}>(□ = a perfect square)</span>
        </div>
      </div>

      {/* row n */}
      <div style={{ opacity: rowIn }}>
        <div style={{ position: 'absolute', left: 120, top: 262, opacity: ease(f, cue(scene, 3, 0.02), 10) }}>
          <Tex tex="n:" size={56} />
        </div>
        {LN.map((v, i) => {
          const win = false;
          return <Chip key={v} x={cx(i)} y={240} tex={String(v)} s={pop(f, cue(scene, 3, 0.1 + i * 0.12), fps)} border={win ? C.green : C.line} />;
        })}
        {LN_K.map((k, i) => (
          <div key={k} style={{ position: 'absolute', left: cx(i) + 5, top: 350, opacity: ease(f, cue(scene, 3, 0.15 + i * 0.12), 10) }}>
            <Tex tex={k} size={44} color={C.muted} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: cx(5) + 40, top: 240, fontSize: 60, fontWeight: 900, color: C.muted, opacity: ease(f, cue(scene, 3, 0.75), 10) * fadeTo(f, next), paddingTop: 10 }}>…</div>
      <Chip x={cx(5)} y={240} w={210} tex="2 \times 36" s={pop(f, next, fps)} border={f >= cue(scene, 8) ? C.green : C.primary} />

      {/* row 3n */}
      <div style={{ position: 'absolute', left: 120, top: 472, opacity: ease(f, cue(scene, 4, 0.02), 10) }}>
        <Tex tex="3n:" size={56} />
      </div>
      {L3.map((v, i) => (
        <Chip key={v} x={cx(i)} y={450} tex={String(v)} s={pop(f, cue(scene, 4, 0.12 + i * 0.12), fps)} color={f >= failAt ? C.red : C.ink} border={f >= failAt ? C.red : C.line} mark={f >= failAt ? '✗' : null} />
      ))}
      <Chip x={cx(5)} y={450} tex="216" s={pop(f, t216, fps)} color={f >= ok216 ? C.green : C.ink} border={f >= ok216 ? C.green : C.primary} mark={f >= ok216 ? '✓' : null} />

      {/* cube strip */}
      <div style={{ position: 'absolute', left: 120, top: 645, fontSize: 40, fontWeight: 900, color: CU, opacity: ease(f, cue(scene, 5, 0.02), 10) }}>cubes</div>
      {LCUBE.map((v, i) => (
        <Chip key={v} x={cx(i)} y={630} h={90} tex={String(v)} s={pop(f, cue(scene, 5, 0.1 + i * 0.13), fps)} color={CU} border={CU} />
      ))}
      <Chip x={cx(5)} y={630} h={90} tex="216" s={pop(f, ok216 - 12, fps)} color={f >= ok216 ? C.green : CU} border={f >= ok216 ? C.green : CU} />

      <Eq x={120} y={745} start={cue(scene, 7, 0.55)} size={56} color={C.green} tex="216 = 6 \times 6 \times 6 \;\checkmark" />
      <Text x={1000} y={756} w={880} size={42} weight={800} color={C.green} style={fadeUp(f, cue(scene, 8, 0.2))}>
        smallest first, so smallest ✓
      </Text>
      <Answer x={1700} y={440} value="C" chime={CHIME} start={done} />
      <Eq x={1540} y={580} start={done} size={64} color={C.green} tex="n = 72" />
      <Confetti x={1700} y={440} start={done} seed={7} />
    </>
  );
};

// ---- Solution 2: count the primes ----

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = (p: number, i: number, x: number) => (
    <g key={p} opacity={0.35 * ease(f, cue(scene, 4, 0.2 + i * 0.1), 10)}>
      <circle cx={x} cy={735} r={30} fill={C.muted} />
      <text x={x} y={737} fontFamily={NUNITO} fontWeight={900} fontSize={40} fill="#fff" textAnchor="middle" dominantBaseline="middle">{p}</text>
    </g>
  );
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.3))}>Count the primes</Pill>
      <Card x={120} y={226} w={1680} h={154} style={fadeUp(f, cue(scene, 1, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 18, fontSize: 46, fontWeight: 900, color: SQ }}>
          Square: every prime count is <u>even</u>
        </div>
        <div style={{ position: 'absolute', left: 40, top: 88, fontSize: 40, fontWeight: 700, color: C.muted, ...fadeUp(f, cue(scene, 1, 0.5)) }}>
          the primes come in pairs
        </div>
      </Card>
      <Card x={120} y={400} w={1680} h={230} style={fadeUp(f, cue(scene, 2, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 26, fontSize: 46, fontWeight: 900, color: CU }}>
          Cube: every count is a <u>multiple of 3</u>
        </div>
        <div style={{ position: 'absolute', left: 40, top: 128, ...fadeUp(f, cue(scene, 2, 0.5)) }}>
          <Tex tex="1000 =" size={56} />
        </div>
        <div style={{ position: 'absolute', left: 330, top: 128, ...fadeUp(f, cue(scene, 2, 0.8)) }}>
          <Tex tex="2^3 \times 5^3" size={56} color={CU} />
        </div>
      </Card>
      <Stage>
        <Balls ps={[2, 2, 3, 3]} x={1250} y={300} r={26} gap={64} start={cue(scene, 1, 0.4)} stagger={4} group={2} groupAt={cue(scene, 1, 0.75)} />
        <Balls ps={[2, 2, 2, 5, 5, 5]} x={1050} y={545} r={26} gap={64} start={cue(scene, 2, 0.5)} stagger={4} group={3} groupAt={cue(scene, 2, 0.9)} />
        {dim(5, 0, 1100)}
        {dim(7, 1, 1190)}
        {dim(11, 2, 1280)}
      </Stage>
      <Card x={120} y={660} w={880} h={150} style={fadeUp(f, cue(scene, 3, 0.1))}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 28, textAlign: 'center' }}>
          <Tex tex="n = 2^{\color{#3c83f6}x} \times 3^{\color{#7b61ff}y}" size={76} />
        </div>
      </Card>
      <Text x={1380} y={706} w={480} size={40} weight={800} color={C.muted} style={fadeUp(f, cue(scene, 4, 0.1))}>
        only make n bigger
      </Text>
    </>
  );
};

/** Exponent scenes shared by the twos and the threes. */
const makeExp = (opts: {
  prime: number;
  v: string;
  e2: string; // exponent in 2n
  e3: string; // exponent in 3n
  sqTex: string;
  cuTex: string;
  sqOn: number[];
  cuOn: number[];
  strike: 'sq' | 'cu';
  best: number;
  final?: boolean;
}): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const { prime, v, e2, e3, sqTex, cuTex, sqOn, cuOn, strike, best, final } = opts;
  const col = PRIME[prime];
  const hl = (e: string) => `{\\color{${col}}{${e}}}`;
  const t2 = prime === 2 ? `2^${hl(e2)} \\times 3^{y}` : `2^{x+1} \\times 3^${hl(e2)}`;
  const t3 = prime === 2 ? `2^${hl(e3)} \\times 3^{y+1}` : `2^{x} \\times 3^${hl(e3)}`;
  const SX = 760;
  const bestAt = cue(scene, 1, 0.85);
  const stripsOut = final ? fadeTo(f, cue(scene, 2, 0.05)) : 1;
  const strikeAt = cue(scene, 1, 0.55);
  const sy = strike === 'sq' ? 395 : 555;
  return (
    <>
      <Pill x={120} y={140} color={col} style={fadeUp(f, cue(scene, 0, 0.1))}>
        {prime === 2 ? 'The twos' : 'The threes'}
      </Pill>
      <Eq x={560} y={140} start={cue(scene, 0, 0.0)} size={52} color={C.muted} tex="n = 2^x \times 3^y" />
      <Eq x={120} y={240} start={cue(scene, 0, 0.25)} size={56} tex={`2n = ${t2}`} />
      <Eq x={1000} y={240} start={cue(scene, 0, 0.6)} size={56} tex={`3n = ${t3}`} />
      <div style={{ opacity: stripsOut * ease(f, cue(scene, 1, 0), 8) }}>
        <div style={{ position: 'absolute', left: 120, top: 380, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 1, 0.02)) }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: SQ }}>square:</div>
          <Tex tex={sqTex} size={48} />
        </div>
        <Strip x={SX} y={395} on={sqOn} color={SQ} start={cue(scene, 1, 0.05)} hi={best} hiAt={bestAt} />
        <div style={{ position: 'absolute', left: 120, top: 540, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 1, 0.2)) }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: CU }}>cube:</div>
          <Tex tex={cuTex} size={48} />
        </div>
        <Strip x={SX} y={555} on={cuOn} color={CU} start={cue(scene, 1, 0.25)} hi={best} hiAt={bestAt} />
        <div style={{ position: 'absolute', left: SX, top: sy, width: 96, height: 86, borderRadius: 18, border: `5px solid ${C.red}`, background: 'rgba(255,255,255,0.85)', color: C.red, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, strikeAt, 10) }}>
          ✗
        </div>
        <Stage>
          <rect x={SX + best * 106 - 12} y={380} width={96 + 24} height={276} rx={26} fill="none" stroke={C.green} strokeWidth={6} opacity={ease(f, bestAt, 12)} />
        </Stage>
        <Eq x={SX + best * 106 - 60} y={690} start={cue(scene, 1, 0.9)} size={72} color={C.green} tex={`${v} = ${best}`} />
      </div>
      {final && (
        <>
          <Card x={120} y={360} w={1500} h={170} style={fadeUp(f, cue(scene, 2, 0.1))}>
            <div style={{ position: 'absolute', left: 40, top: 40 }}>
              <Tex tex="n = 2^3 \times 3^2 = 8 \times 9" size={72} color={C.green} />
            </div>
          </Card>
          <Eq x={160} y={400} start={cue(scene, 2, 0.8)} size={72} color={C.green} tex="\phantom{n = 2^3 \times 3^2 = 8 \times 9} = 72" />
          <Eq x={120} y={575} start={cue(scene, 3, 0.2)} size={60} tex="2 \times 72 = 144 = 12 \times 12 \;\checkmark" />
          <Card x={120} y={700} w={830} h={115} style={{ ...fadeUp(f, cue(scene, 4, 0.3)), display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '0 36px', fontSize: 44, fontWeight: 800 }}>
              <span style={{ color: C.primary }}>List:</span> quick for small answers
            </div>
          </Card>
          <Card x={1010} y={700} w={830} h={115} style={{ ...fadeUp(f, cue(scene, 4, 0.6)), display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '0 36px', fontSize: 44, fontWeight: 800 }}>
              <span style={{ color: C.violet }}>Count primes:</span> always works
            </div>
          </Card>
        </>
      )}
    </>
  );
};

const Twos = makeExp({ prime: 2, v: 'x', e2: 'x+1', e3: 'x', sqTex: 'x + 1 \\text{ is even}', cuTex: 'x \\text{ is a multiple of } 3', sqOn: [1, 3, 5, 7, 9], cuOn: [0, 3, 6, 9], strike: 'sq', best: 3 });
const Threes = makeExp({ prime: 3, v: 'y', e2: 'y', e3: 'y+1', sqTex: 'y \\text{ is even}', cuTex: 'y + 1 \\text{ is a multiple of } 3', sqOn: [0, 2, 4, 6, 8], cuOn: [2, 5, 8], strike: 'cu', best: 2, final: true });

// ---- traps ----

type TrapCard = { v: string; r2: string; r3: string | null; ok2: boolean; ok3: boolean; note: string };
const TRAPS: TrapCard[] = [
  { v: '36', r2: '72', r3: '108', ok2: false, ok3: false, note: '36 is a square, but that is not the test' },
  { v: '54', r2: '108', r3: '162', ok2: false, ok3: false, note: 'fails both' },
  { v: '72', r2: '144', r3: '216', ok2: true, ok3: true, note: 'both ✓' },
  { v: '108', r2: '216', r3: '324', ok2: false, ok3: false, note: '324 = 18 × 18:\njobs swapped!' },
  { v: '216', r2: '', r3: null, ok2: false, ok3: false, note: 'that is 3n, not n' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: [number, number][] = [
    [cue(scene, 0, 0.6), cue(scene, 1, 0.2)],
    [cue(scene, 2, 0.4), cue(scene, 2, 0.65)],
    [cue(scene, 5, 0.85), cue(scene, 5, 0.85)],
    [cue(scene, 3, 0.35), cue(scene, 4, 0.25)],
    [cue(scene, 5, 0.5), cue(scene, 5, 0.5)],
  ];
  const noteAt = [cue(scene, 1, 0.75), cue(scene, 2, 0.85), cue(scene, 5, 0.95), cue(scene, 4, 0.5), cue(scene, 5, 0.65)];
  const focus = [cue(scene, 0, 0.1), cue(scene, 2), cue(scene, 5, 0.8), cue(scene, 3), cue(scene, 5)];
  return (
    <>
      <div style={{ position: 'absolute', left: 52, top: 150, display: 'flex', gap: 14 }}>
        {TRAPS.map((c, i) => {
          const shown = f >= rows[i][0];
          const right = i === 2;
          const border = !shown ? (f >= focus[i] ? C.primary : 'transparent') : right ? C.green : C.red;
          const row = (lab: string, val: string, ok: boolean, start: number, kind: string) => (
            <div style={{ ...fadeUp(f, start, 10), display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, whiteSpace: 'nowrap' }}>
              <Tex tex={`{\\color{${kind === 'sq' ? SQ : CU}}${lab}} = ${val}`} size={48} color={ok ? C.green : C.red} />
              <span style={{ fontSize: 36, fontWeight: 900, color: ok ? C.green : C.red }}>{ok ? '✓' : '✗'}</span>
            </div>
          );
          return (
            <div key={c.v} style={{ width: 352, ...fadeUp(f, 6 + i * 5, 12) }}>
              <div style={{ height: 400, background: C.card, borderRadius: 28, border: `6px solid ${border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', position: 'relative' }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginTop: 18 }}>{'ABCDE'[i]}</div>
                <div style={{ height: 120, display: 'flex', alignItems: 'center' }}>
                  <Tex tex={c.v} size={72} color={shown ? (right ? C.green : C.red) : C.ink} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  {c.r3 !== null && row('2n', c.r2, c.ok2, rows[i][0], 'sq')}
                  {c.r3 !== null && row('3n', c.r3, c.ok3, rows[i][1], 'cube')}
                  {c.r3 === null && (
                    <div style={{ ...fadeUp(f, rows[i][0], 10), marginTop: 14, whiteSpace: 'nowrap' }}>
                      <Tex tex="= 3 \times 72" size={48} />
                    </div>
                  )}
                </div>
                {shown && (
                  <div style={{ position: 'absolute', top: -26, right: -26, width: 64, height: 64, borderRadius: '50%', background: right ? C.green : C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {right ? '✓' : '✗'}
                  </div>
                )}
              </div>
              <div style={{ marginTop: 18, fontSize: 36, fontWeight: 800, textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.25, color: right ? C.green : C.ink, ...fadeUp(f, noteAt[i]) }}>
                {c.note}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 300, top: 730, width: 1320, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, background: C.primary, color: '#fff', borderRadius: 28, padding: '14px 40px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 5, 0.55)) }}>
        <span>Choice E:</span>
        <Tex tex="216 = 3 \times 72" size={52} color="#fff" />
        <span>: that is</span>
        <Tex tex="3n" size={52} color="#fff" />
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
      <div style={{ position: 'absolute', left: 120, top: 290, width: 1600, fontSize: 64, fontWeight: 800, lineHeight: 1.5 }}>
        <span style={fadeUp(f, cue(scene, 0, 0.4))}>
          Find the smallest positive integer <Tex tex="n" size={68} />
        </span>
        <div style={fadeUp(f, cue(scene, 1, 0.05))}>
          such that <span style={{ color: SQ }}><Tex tex="2n" size={68} /> is a perfect square</span>
        </div>
        <div style={fadeUp(f, cue(scene, 1, 0.5))}>
          and <span style={{ color: CU }}><Tex tex="5n" size={68} /> is a perfect cube</span>.
        </div>
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stripsOut = fadeTo(f, cue(scene, 3));
  const cw = 64;
  const strip = (x: number, y: number, on: number[], color: string, start: number, best: number) => (
    <Strip x={x} y={y} on={on} color={color} start={start} cw={cw} h={70} hi={best} hiAt={cue(scene, 2, 0.85)} opacity={ease(f, start - 6, 10)} />
  );
  return (
    <>
      <Eq x={120} y={150} start={cue(scene, 0, 0.1)} size={60} tex="n = 2^{\color{#3c83f6}x} \times 5^{\color{#f59f0a}y}" />
      <Eq x={720} y={156} start={cue(scene, 0, 0.5)} size={52} color={C.muted} tex="2n = 2^{x+1} \times 5^{y}" />
      <Eq x={1300} y={156} start={cue(scene, 0, 0.7)} size={52} color={C.muted} tex="5n = 2^{x} \times 5^{y+1}" />
      <div style={{ opacity: stripsOut }}>
        <div style={{ position: 'absolute', left: 120, top: 290, fontSize: 44, fontWeight: 900, color: C.blue, ...fadeUp(f, cue(scene, 1, 0.02)) }}>Twos: like before</div>
        <Eq x={120} y={370} start={cue(scene, 1, 0.5)} size={72} tex="x = 3" color={C.green} />
        <div style={{ position: 'absolute', left: 900, top: 290, fontSize: 44, fontWeight: 900, color: C.amber, ...fadeUp(f, cue(scene, 2, 0.02)) }}>Fives</div>
        <Eq x={900} y={350} start={cue(scene, 2, 0.1)} size={48} tex="y \text{ even}" color={SQ} />
        {strip(900, 415, [0, 2, 4, 6, 8], SQ, cue(scene, 2, 0.15), 2)}
        <Eq x={900} y={505} start={cue(scene, 2, 0.4)} size={48} tex="y + 1 \text{ a multiple of } 3" color={CU} />
        {strip(900, 570, [2, 5, 8], CU, cue(scene, 2, 0.5), 2)}
        <Eq x={900} y={655} start={cue(scene, 2, 0.85)} size={64} tex="y = 2" color={C.green} />
      </div>
      <Eq x={120} y={400} start={cue(scene, 3, 0.1)} size={64} tex="n = 2^3 \times 5^2 = 8 \times 25" color={C.green} />
      <Eq x={120} y={400} start={cue(scene, 4, 0.8)} size={64} tex="\phantom{n = 2^3 \times 5^2 = 8 \times 25} = 200" color={C.green} />
      <Eq x={120} y={540} start={cue(scene, 5, 0.1)} size={60} tex="2 \times 200 = 400 = 20 \times 20 \;\checkmark" />
      <Eq x={120} y={660} start={cue(scene, 5, 0.55)} size={60} tex="5 \times 200 = 1000 = 10 \times 10 \times 10 \;\checkmark" />
      <Answer x={1600} y={540} value="200" chime={CHIME} start={cue(scene, 4, 0.95)} />
      <Confetti x={1600} y={540} start={cue(scene, 4, 0.95)} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, cue(scene, 2));
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, height: 650, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 120, width: 1460, fontSize: 60, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, cue(scene, 0, 0.1)) }}>
          Break the number into primes. Count the copies of each prime.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 330, fontSize: 52, fontWeight: 900, color: SQ, ...fadeUp(f, cue(scene, 1, 0.05)) }}>Square: every count even</div>
        <div style={{ position: 'absolute', left: 70, top: 480, fontSize: 52, fontWeight: 900, color: CU, ...fadeUp(f, cue(scene, 1, 0.5)) }}>Cube: every count a multiple of 3</div>
      </div>
      <Stage>
        <g opacity={cardOut}>
          <Balls ps={[2, 2, 3, 3]} x={1230} y={512} r={28} gap={66} start={cue(scene, 1, 0.1)} stagger={2} group={2} groupAt={cue(scene, 1, 0.3)} />
          <Balls ps={[2, 2, 2, 3, 3, 3]} x={1230} y={662} r={28} gap={66} start={cue(scene, 1, 0.55)} stagger={2} group={3} groupAt={cue(scene, 1, 0.75)} />
        </g>
      </Stage>
      <SignOff start={cue(scene, 2, 0.1)} text="Go hunt for more!" />
      <Confetti x={960} y={380} start={cue(scene, 2, 0.2)} seed={3} />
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
      Smallest positive whole number <Tex tex="n" size={60} /> with <Tex tex="2n" size={60} color={SQ} /> a perfect square and <Tex tex="3n" size={60} color={CU} /> a perfect cube?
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
      Smallest positive integer <Tex tex="n" size={60} /> with <Tex tex="2n" size={60} color={SQ} /> a perfect square and <Tex tex="5n" size={60} color={CU} /> a perfect cube?
    </>,
  ),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-double-square-triple-cube-thumb`): 2n square and 3n cube, no answer, no choice.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Two jobs,', <span key="n" style={{ color: C.red }}>one n?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'stretch' }}>
      <div style={{ background: C.card, borderRadius: 36, padding: '20px 36px', border: `7px solid ${C.violet}`, textAlign: 'center' }}>
        <Tex tex={'2\\cdot n'} size={100} />
        <div style={{ fontSize: 56, fontWeight: 900, color: C.violet }}>perfect SQUARE</div>
      </div>
      <div style={{ background: C.card, borderRadius: 36, padding: '20px 36px', border: `7px solid ${C.amber}`, textAlign: 'center' }}>
        <Tex tex={'3\\cdot n'} size={100} />
        <div style={{ fontSize: 56, fontWeight: 900, color: C.amber }}>perfect CUBE</div>
      </div>
    </div>
  </ThumbFrame>
);
