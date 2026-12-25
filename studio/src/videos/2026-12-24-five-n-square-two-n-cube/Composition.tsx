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

export const SLUG = '2026-12-24-five-n-square-two-n-cube';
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

/** An arrow from (x1,y1) to (x2,y2) that draws itself. */
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; p: number }> = ({ x1, y1, x2, y2, color, p }) => {
  if (p <= 0) return null;
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 30;
  const hp = [[ex, ey], [ex - h * Math.cos(a - 0.45), ey - h * Math.sin(a - 0.45)], [ex - h * Math.cos(a + 0.45), ey - h * Math.sin(a + 0.45)]];
  return (
    <g>
      <line x1={x1} y1={y1} x2={ex - 14 * Math.cos(a)} y2={ey - 14 * Math.sin(a)} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <polygon points={hp.map((q) => q.join(',')).join(' ')} fill={color} />
    </g>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = cue(scene, 0, 0.1);
  const b = cue(scene, 0, 0.6);
  return (
    <>
      <Text x={960} y={90} w={1600} size={76} weight={900} align="center" style={fadeUp(f, 0)}>
        One number, two jobs
      </Text>
      <Card x={140} y={350} w={360} h={300} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 20, textAlign: 'center', fontSize: 190, fontWeight: 900, color: C.violet, lineHeight: 1.1 }}>?</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 235, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted }}>a number</div>
      </Card>
      <Card x={1010} y={230} w={800} h={270} style={fadeUp(f, a)}>
        <div style={{ position: 'absolute', left: 280, top: 24 }}>
          <Tex tex="5 \times ?" size={80} />
        </div>
        <div style={{ position: 'absolute', left: 280, top: 150, fontSize: 48, fontWeight: 900, color: SQ }}>a perfect square</div>
      </Card>
      <Card x={1010} y={560} w={800} h={270} style={fadeUp(f, b)}>
        <div style={{ position: 'absolute', left: 280, top: 24 }}>
          <Tex tex="2 \times ?" size={80} />
        </div>
        <div style={{ position: 'absolute', left: 280, top: 150, fontSize: 48, fontWeight: 900, color: CU }}>a perfect cube</div>
      </Card>
      <Stage>
        <Arrow x1={520} y1={470} x2={990} y2={365} color={SQ} p={ease(f, a - 6, 18)} />
        <Arrow x1={520} y1={530} x2={990} y2={695} color={CU} p={ease(f, b - 6, 18)} />
        <SquarePic x={1040} y={266} k={3} cell={66} p={ease(f, a + 10, 24)} />
        <CubePic x={1135} y={594} k={3} e={34} p={ease(f, b + 10, 16)} />
      </Stage>
      <div style={{ position: 'absolute', left: 650, top: 335, ...fadeUp(f, a) }}>
        <Tex tex="\times 5" size={64} color={SQ} />
      </div>
      <div style={{ position: 'absolute', left: 650, top: 600, ...fadeUp(f, b) }}>
        <Tex tex="\times 2" size={64} color={CU} />
      </div>
    </>
  );
};

export const CHOICES = ['50', '100', '200', '500', '1000'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 160, width: 1600, background: C.card, borderRadius: 32, padding: '48px 60px', fontSize: 60, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        What is the <Mark on={cue(scene, 0, 0.3)}>smallest positive integer</Mark> <Tex tex="n" size={64} /> such that{' '}
        <Mark on={cue(scene, 1, 0.2)}>
          <Tex tex="5n" size={64} /> is a perfect square
        </Mark>{' '}
        and{' '}
        <Mark on={cue(scene, 1, 0.65)}>
          <Tex tex="2n" size={64} /> is a perfect cube
        </Mark>
        ?
      </div>
      <Choices x={160} y={600} items={CHOICES.map((c) => <Tex key={c} tex={c} size={60} />)} start={(i) => cue(scene, 2, 0.1 + i * 0.12)} />
      <div style={{ position: 'absolute', left: 1380, top: 700, ...fadeUp(f, cue(scene, 3, 0.05)) }}>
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
          <Tex tex="27" size={72} />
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
        <Tex tex="5n" size={60} color={SQ} />
        <span style={{ color: SQ }}>square</span>
        <span>AND</span>
        <Tex tex="2n" size={60} color={CU} />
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

// cube (2n), n (half of it), 5n
const ROWS = [
  { c: '2^3 = 8', n: '4', f: '20' },
  { c: '4^3 = 64', n: '32', f: '160' },
  { c: '6^3 = 216', n: '108', f: '540' },
  { c: '8^3 = 512', n: '256', f: '1280' },
  { c: '10^3 = 1000', n: '500', f: '2500' },
];
const COL = [150, 650, 1000];

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const done = cue(scene, 8, 0.97);
  const flip = cue(scene, 8, 0.45);
  const RY = (i: number) => 405 + i * 82;
  return (
    <>
      <Pill x={120} y={130} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.3))}>Make a list</Pill>
      <Eq x={120} y={225} start={cue(scene, 1, 0.45)} tex="2n = 2^3,\; 4^3,\; 6^3,\; \ldots" />
      {/* headers */}
      <div style={{ position: 'absolute', left: COL[0], top: 330, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, cue(scene, 2, 0.02)) }}>
        <Tex tex="2n" size={52} color={CU} />
        <span style={{ fontSize: 40, fontWeight: 800, color: CU }}>a cube</span>
      </div>
      <div style={{ position: 'absolute', left: COL[1], top: 330, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, cue(scene, 2, 0.3)) }}>
        <Tex tex="n" size={52} />
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>half of it</span>
      </div>
      <div style={{ position: 'absolute', left: COL[2], top: 330, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, cue(scene, 2, 0.5)) }}>
        <Tex tex="5n" size={52} color={SQ} />
        <span style={{ fontSize: 40, fontWeight: 800, color: SQ }}>a square?</span>
      </div>
      {/* winner row highlight */}
      <div style={{ position: 'absolute', left: 120, top: RY(4) - 8, width: 1420, height: 84, borderRadius: 24, border: `5px solid ${C.green}`, opacity: ease(f, cue(scene, 6, 0.9), 10) }} />
      {ROWS.map((r, i) => {
        const L = i + 2; // the line that speaks this row
        const last = i === 4;
        const okAt = cue(scene, L, last ? 0.9 : 0.88);
        const bad = !last && f >= okAt;
        const fcol = last ? (f >= okAt ? C.green : C.ink) : bad ? C.red : C.ink;
        const nShown = last && f < flip ? '?' : r.n;
        return (
          <div key={i}>
            <Eq x={COL[0]} y={RY(i)} start={cue(scene, L, 0.05)} size={54} color={CU} tex={r.c} />
            <div style={{ position: 'absolute', left: COL[1], top: RY(i), whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, L, last ? 0.3 : 0.3)) }}>
              <Tex tex={nShown} size={54} color={last && f >= flip ? C.green : C.ink} />
            </div>
            <div style={{ position: 'absolute', left: COL[2], top: RY(i), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, cue(scene, L, last ? 0.6 : 0.58)) }}>
              <Tex tex={last ? '2500 = 50 \\times 50' : r.f} size={54} color={fcol} />
              {(bad || (last && f >= okAt)) && <span style={{ fontSize: 46, fontWeight: 900, color: bad ? C.red : C.green }}>{bad ? '✗' : '✓'}</span>}
            </div>
          </div>
        );
      })}
      <Text x={1300} y={335} w={560} size={44} weight={800} color={C.muted} style={fadeUp(f, cue(scene, 7, 0.1))}>
        smallest first ↓
      </Text>
      <Answer x={1700} y={580} value="D" chime={CHIME} start={done} />
      <Confetti x={1700} y={580} start={done} seed={7} />
    </>
  );
};

// ---- Solution 2: count the primes ----

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const greyed = [3, 7, 11];
  return (
    <>
      <Pill x={120} y={130} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.3))}>Count the primes</Pill>
      {/* square rule */}
      <Card x={120} y={225} w={1700} h={190} style={fadeUp(f, cue(scene, 1, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 22, fontSize: 46, fontWeight: 900, color: SQ }}>
          Square: every prime count is <u>even</u>
        </div>
      </Card>
      <div style={{ position: 'absolute', left: 160, top: 323, ...fadeUp(f, cue(scene, 1, 0.55)) }}>
        <Tex tex="100 = 2^2 \times 5^2 = 10 \times 10" size={56} color={SQ} />
      </div>
      {/* cube rule */}
      <Card x={120} y={435} w={1700} h={190} style={fadeUp(f, cue(scene, 2, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 22, fontSize: 46, fontWeight: 900, color: CU }}>
          Cube: every count is a <u>multiple of 3</u>
        </div>
        <div style={{ position: 'absolute', left: 40, top: 98, ...fadeUp(f, cue(scene, 2, 0.55)) }}>
          <Tex tex="1000 = 2^3 \times 5^3" size={56} color={CU} />
        </div>
      </Card>
      <Stage>
        <Balls ps={[2, 2, 5, 5]} x={1100} y={345} r={30} gap={72} start={cue(scene, 1, 0.5)} stagger={4} group={2} groupAt={cue(scene, 1, 0.75)} />
        <Balls ps={[2, 2, 2, 5, 5, 5]} x={900} y={565} r={30} gap={72} start={cue(scene, 2, 0.6)} stagger={4} group={3} groupAt={cue(scene, 2, 0.85)} />
      </Stage>
      {/* n */}
      <Card x={120} y={655} w={900} h={170} style={fadeUp(f, cue(scene, 3, 0.05))}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center' }}>
          <Tex tex="n = 2^{\color{#3c83f6}x} \times 5^{\color{#f59f0a}y}" size={80} />
        </div>
      </Card>
      {/* other primes: greyed out */}
      <Stage>
        {greyed.map((p, i) => (
          <g key={p} opacity={0.4 * ease(f, cue(scene, 4, 0.1 + i * 0.12), 10)}>
            <circle cx={1200 + i * 130} cy={740} r={46} fill="#9aa3b5" />
            <text x={1200 + i * 130} y={742} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill="#fff" textAnchor="middle" dominantBaseline="middle">{p}</text>
          </g>
        ))}
      </Stage>
      <Text x={1100} y={800} w={760} size={36} weight={800} color={C.muted} style={fadeUp(f, cue(scene, 4, 0.5))}>
        other primes only make n bigger
      </Text>
    </>
  );
};

/** Exponent scene shared by the twos and the fives. */
const makeExp = (opts: { prime: number; v: string; sqTex: string; cuTex: string; sqOn: number[]; cuOn: number[]; best: number; note: string; final?: boolean }): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const { prime, v, sqTex, cuTex, sqOn, cuOn, best, note, final } = opts;
  const col = PRIME[prime];
  const hl = (e: string) => `{\\color{${col}}${e}}`;
  const e5 = prime === 2 ? `2^${hl('x')} \\times 5^{y+1}` : `2^{x} \\times 5^${hl('{y+1}')}`;
  const e2 = prime === 2 ? `2^${hl('{x+1}')} \\times 5^{y}` : `2^{x+1} \\times 5^${hl('y')}`;
  const SX = 760;
  const stripsOut = final ? fadeTo(f, cue(scene, 2, 0.05), 0) : 1;
  const bestAt = cue(scene, 1, 0.82);
  return (
    <>
      <Pill x={120} y={130} color={col} style={fadeUp(f, cue(scene, 0, 0.1))}>
        {prime === 2 ? 'The twos' : 'The fives'}
      </Pill>
      <Eq x={560} y={130} start={cue(scene, 0, 0.0)} size={52} color={C.muted} tex="n = 2^x \times 5^y" />
      <Eq x={120} y={240} start={cue(scene, 0, 0.3)} size={56} tex={`5n = ${e5}`} />
      <Eq x={1000} y={240} start={cue(scene, 0, 0.7)} size={56} tex={`2n = ${e2}`} />

      <div style={{ opacity: stripsOut }}>
        <div style={{ position: 'absolute', left: 120, top: 380, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 1, 0.05)) }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: SQ }}>square:</div>
          <Tex tex={sqTex} size={48} />
        </div>
        <div style={{ position: 'absolute', left: SX, top: 335, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, cue(scene, 1, 0.02)) }}>{v} =</div>
        <Strip x={SX} y={395} on={sqOn} color={SQ} start={cue(scene, 1, 0.12)} hi={best} hiAt={bestAt} opacity={ease(f, cue(scene, 1, 0.02), 10)} />
        <div style={{ position: 'absolute', left: 120, top: 540, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 1, 0.28)) }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: CU }}>cube:</div>
          <Tex tex={cuTex} size={48} />
        </div>
        <Strip x={SX} y={555} on={cuOn} color={CU} start={cue(scene, 1, 0.33)} hi={best} hiAt={bestAt} opacity={ease(f, cue(scene, 1, 0.02), 10)} />
        <Stage>
          <rect x={SX + best * 106 - 12} y={380} width={96 + 24} height={276} rx={26} fill="none" stroke={C.green} strokeWidth={6} opacity={ease(f, bestAt, 12)} />
        </Stage>
        <div style={{ position: 'absolute', left: 120, top: 690, fontSize: 44, fontWeight: 800, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 1, 0.55)) }}>{note}</div>
        <Eq x={1250} y={680} start={bestAt} size={72} color={C.green} tex={`${v} = ${best}`} />
      </div>
      {final && (
        <>
          <Card x={120} y={340} w={1500} h={300} style={fadeUp(f, cue(scene, 2, 0.1))}>
            <div style={{ position: 'absolute', left: 50, top: 30 }}>
              <Tex tex="n = 2^2 \times 5^3" size={80} color={C.green} />
            </div>
            <Eq x={50} y={165} start={cue(scene, 2, 0.5)} size={80} color={C.green} tex="= 4 \times 125" />
            <Eq x={50} y={165} start={cue(scene, 2, 0.88)} size={80} color={C.green} tex="\phantom{= 4 \times 125} = 500 \;\checkmark" />
          </Card>
          <Card x={120} y={670} w={830} h={130} style={{ ...fadeUp(f, cue(scene, 3, 0.35)), display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '0 36px', fontSize: 44, fontWeight: 800 }}>
              <span style={{ color: C.primary }}>List:</span> quick for small answers
            </div>
          </Card>
          <Card x={1010} y={670} w={830} h={130} style={{ ...fadeUp(f, cue(scene, 3, 0.65)), display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '0 36px', fontSize: 44, fontWeight: 800 }}>
              <span style={{ color: C.violet }}>Count primes:</span> always works
            </div>
          </Card>
        </>
      )}
    </>
  );
};

const Twos = makeExp({ prime: 2, v: 'x', sqTex: 'x \\text{ is even}', cuTex: 'x + 1 \\text{ is a multiple of } 3', sqOn: [0, 2, 4, 6, 8], cuOn: [2, 5, 8], best: 2, note: '0 fails: 1 is no multiple of 3' });
const Fives = makeExp({ prime: 5, v: 'y', sqTex: 'y + 1 \\text{ is even}', cuTex: 'y \\text{ is a multiple of } 3', sqOn: [1, 3, 5, 7, 9], cuOn: [0, 3, 6, 9], best: 3, note: '0 fails: 1 is odd', final: true });

// ---- traps ----

type TrapCard = { v: string; r5?: string; r2?: string; ok: boolean; note: string; t5: number; t2: number; focus: number; shownAt: number; noteAt?: number };

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: TrapCard[] = [
    { v: '50', r5: '250', r2: '100', ok: false, note: 'fails both', t5: cue(scene, 3, 0.7), t2: cue(scene, 3, 0.3), focus: cue(scene, 3), shownAt: cue(scene, 3, 0.3) },
    { v: '100', r5: '500', r2: '200', ok: false, note: 'fails both', t5: cue(scene, 4, 0.85), t2: cue(scene, 4, 0.5), focus: cue(scene, 4), shownAt: cue(scene, 4, 0.5) },
    { v: '200', r5: '1000', r2: '400', ok: false, note: 'jobs swapped!', t5: cue(scene, 0, 0.55), t2: cue(scene, 1, 0.3), focus: cue(scene, 0, 0.3), shownAt: cue(scene, 0, 0.55), noteAt: cue(scene, 1, 0.75) },
    { v: '500', r5: '2500', r2: '1000', ok: true, note: 'both ✓', t5: 30, t2: 36, focus: 0, shownAt: 30 },
    { v: '1000', ok: false, note: 'that is 2n, not n', t5: 0, t2: 0, focus: cue(scene, 2), shownAt: cue(scene, 2, 0.5) },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 52, top: 150, display: 'flex', gap: 14 }}>
        {cards.map((c, i) => {
          const shown = f >= c.shownAt;
          const right = c.ok;
          const border = right ? C.green : !shown ? (f >= c.focus ? C.primary : 'transparent') : C.red;
          const row = (lab: string, val: string, start: number, kind: string) => (
            <div style={{ ...fadeUp(f, start, 10), display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, whiteSpace: 'nowrap' }}>
              <Tex tex={`{\\color{${kind === 'sq' ? SQ : CU}}${lab}} = ${val}`} size={48} color={right ? C.green : C.red} />
              <span style={{ fontSize: 36, fontWeight: 900, color: right ? C.green : C.red }}>{right ? '✓' : '✗'}</span>
            </div>
          );
          return (
            <div key={c.v} style={{ width: 340, ...fadeUp(f, 6 + i * 5, 12) }}>
              <div style={{ height: 400, background: C.card, borderRadius: 28, border: `6px solid ${border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', position: 'relative' }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginTop: 18 }}>{'ABCDE'[i]}</div>
                <div style={{ height: 120, display: 'flex', alignItems: 'center' }}>
                  <Tex tex={c.v} size={72} color={shown ? (right ? C.green : C.red) : C.ink} />
                </div>
                {c.r5 && c.r2 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    {row('5n', c.r5, c.t5, 'sq')}
                    {row('2n', c.r2, c.t2, 'cube')}
                  </div>
                ) : (
                  <div style={{ marginTop: 14, textAlign: 'center', ...fadeUp(f, c.shownAt) }}>
                    <Tex tex="1000 = 2n" size={56} color={C.red} />
                    <div style={{ fontSize: 46, fontWeight: 900, color: C.red, marginTop: 8 }}>not n!</div>
                  </div>
                )}
                {shown && (
                  <div style={{ position: 'absolute', top: -26, right: -26, width: 64, height: 64, borderRadius: '50%', background: right ? C.green : C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {right ? '✓' : '✗'}
                  </div>
                )}
              </div>
              <div style={{ marginTop: 18, fontSize: 36, fontWeight: 800, textAlign: 'center', lineHeight: 1.25, color: right ? C.green : C.ink, ...fadeUp(f, right ? 40 : (c.noteAt ?? Math.max(c.shownAt, c.t5) + 6)) }}>
                {c.note}
              </div>
            </div>
          );
        })}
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
          such that <span style={{ color: SQ }}><Tex tex="3n" size={68} /> is a perfect square</span>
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
    <Strip x={x} y={y} on={on} color={color} start={start} cw={cw} h={70} hi={best} hiAt={start + 40} opacity={ease(f, start - 6, 10)} />
  );
  return (
    <>
      <Eq x={120} y={150} start={cue(scene, 0, 0.1)} size={60} tex="n = 3^{\color{#7b61ff}x} \times 5^{\color{#f59f0a}y}" />
      <Eq x={720} y={156} start={cue(scene, 0, 0.5)} size={52} color={C.muted} tex="3n = 3^{x+1} \times 5^{y}" />
      <Eq x={1300} y={156} start={cue(scene, 0, 0.75)} size={52} color={C.muted} tex="5n = 3^{x} \times 5^{y+1}" />
      <div style={{ opacity: stripsOut }}>
        {/* threes */}
        <div style={{ position: 'absolute', left: 120, top: 270, fontSize: 44, fontWeight: 900, color: C.violet, ...fadeUp(f, cue(scene, 1, 0.02)) }}>Threes</div>
        <Eq x={120} y={330} start={cue(scene, 1, 0.1)} size={48} tex="x + 1 \text{ even}" color={SQ} />
        <div style={{ position: 'absolute', left: 600, top: 332, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, cue(scene, 1, 0.1)) }}>x =</div>
        <div style={{ position: 'absolute', left: 600, top: 492, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, cue(scene, 1, 0.45)) }}>x =</div>
        {strip(120, 400, [1, 3, 5, 7, 9], SQ, cue(scene, 1, 0.15), 3)}
        <Eq x={120} y={490} start={cue(scene, 1, 0.45)} size={48} tex="x \text{ a multiple of } 3" color={CU} />
        {strip(120, 560, [0, 3, 6, 9], CU, cue(scene, 1, 0.5), 3)}
        <Eq x={120} y={636} start={cue(scene, 1, 0.85)} size={56} tex="x = 3" color={C.green} />
        {/* fives */}
        <div style={{ position: 'absolute', left: 1000, top: 270, fontSize: 44, fontWeight: 900, color: C.amber, ...fadeUp(f, cue(scene, 2, 0.02)) }}>Fives</div>
        <Eq x={1000} y={330} start={cue(scene, 2, 0.1)} size={48} tex="y \text{ even}" color={SQ} />
        <div style={{ position: 'absolute', left: 1560, top: 332, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, cue(scene, 2, 0.1)) }}>y =</div>
        <div style={{ position: 'absolute', left: 1560, top: 492, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, cue(scene, 2, 0.4)) }}>y =</div>
        {strip(1000, 400, [0, 2, 4, 6, 8], SQ, cue(scene, 2, 0.15), 2)}
        <Eq x={1000} y={490} start={cue(scene, 2, 0.4)} size={48} tex="y + 1 \text{ a multiple of } 3" color={CU} />
        {strip(1000, 560, [2, 5, 8], CU, cue(scene, 2, 0.5), 2)}
        <Eq x={1000} y={636} start={cue(scene, 2, 0.85)} size={56} tex="y = 2" color={C.green} />
      </div>
      <Eq x={120} y={722} start={cue(scene, 3, 0.1)} size={64} tex="n = 3^3 \times 5^2" color={C.green} />
      <Eq x={120} y={722} start={cue(scene, 3, 0.6)} size={64} tex="\phantom{n = 3^3 \times 5^2} = 27 \times 25" color={C.green} />
      {/* "= 675" lands on the spoken number */}
      <Eq x={120} y={722} start={cue(scene, 4, 0.75)} size={64} tex="\phantom{n = 3^3 \times 5^2 = 27 \times 25} = 675" color={C.green} />
      <Eq x={120} y={300} start={cue(scene, 5, 0.25)} size={60} tex="3n = 2025 = 45 \times 45 \;\checkmark" />
      <Eq x={120} y={440} start={cue(scene, 5, 0.65)} size={60} tex="5n = 15 \times 15 \times 15 \;\checkmark" />
      <Answer x={1600} y={470} value="675" chime={CHIME} start={cue(scene, 4, 0.95)} />
      <Confetti x={1600} y={470} start={cue(scene, 4, 0.95)} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, cue(scene, 2, 0.45));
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
          <Balls ps={[2, 2, 2, 2, 5, 5]} x={1230} y={512} r={28} gap={66} start={cue(scene, 1, 0.1)} stagger={2} group={2} groupAt={cue(scene, 1, 0.3)} />
          <Balls ps={[2, 2, 2, 5, 5, 5]} x={1230} y={662} r={28} gap={66} start={cue(scene, 1, 0.55)} stagger={2} group={3} groupAt={cue(scene, 1, 0.75)} />
        </g>
      </Stage>
      <SignOff start={cue(scene, 2, 0.55)} text="See you soon!" />
      <Confetti x={960} y={380} start={cue(scene, 2, 0.6)} seed={3} />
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
      Smallest positive integer <Tex tex="n" size={60} /> with <Tex tex="5n" size={60} color={SQ} /> a perfect square and <Tex tex="2n" size={60} color={CU} /> a perfect cube?
    </>,
  ),
  list: List,
  primes: Primes,
  twos: Twos,
  fives: Fives,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    5,
    <>
      Smallest positive integer <Tex tex="n" size={60} /> with <Tex tex="3n" size={60} color={SQ} /> a perfect square and <Tex tex="5n" size={60} color={CU} /> a perfect cube?
    </>,
  ),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-five-n-square-two-n-cube-thumb`): a mystery number, x5 -> square, x2 -> cube. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Do Both', <span style={{ color: C.red }}>Jobs?</span>]}>
    <svg viewBox="0 0 660 640" style={{ width: 640, height: 620 }}>
      <circle cx={90} cy={320} r={84} fill={C.violet} />
      <text x={90} y={335} fontFamily={NUNITO} fontWeight={900} fontSize={130} fill="#fff" textAnchor="middle" dominantBaseline="middle">?</text>
      <Arrow x1={190} y1={270} x2={390} y2={160} color={SQ} p={1} />
      <Arrow x1={190} y1={370} x2={390} y2={480} color={CU} p={1} />
      <text x={215} y={190} fontFamily={NUNITO} fontWeight={900} fontSize={72} fill={SQ}>×5</text>
      <text x={215} y={520} fontFamily={NUNITO} fontWeight={900} fontSize={72} fill={CU}>×2</text>
      <SquarePic x={430} y={50} k={3} cell={70} p={1} />
      <CubePic x={525} y={390} k={3} e={40} p={1} />
    </svg>
  </ThumbFrame>
);
