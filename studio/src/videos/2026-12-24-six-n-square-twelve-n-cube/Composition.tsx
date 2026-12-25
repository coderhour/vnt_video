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
import WORDS from './words.json';

export const SLUG = '2026-12-24-six-n-square-twelve-n-cube';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Prime colours: twos = blue, threes = violet, fives (only in the 1000 example) = amber. Square ideas = green, cube ideas = violet.
const PRIME: Record<number, string> = { 2: C.blue, 3: C.violet, 5: C.amber };
const SQ = C.primary;
const CU = C.violet;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame where line `i` starts. */
const cue = (scene: Scene, i: number, t = 0) => at(scene, i, t);
/** Scene-relative frame of a spoken phrase in line i (words.json); throws if the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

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

/** A row of number cells; cell i lights at `ats[i]` (omit = never). */
const Strip: React.FC<{ x: number; y: number; vals: number[]; ats: Record<number, number>; color: string; cw?: number; h?: number; hi?: number; hiAt?: number; opacity?: number }> = ({
  x, y, vals, ats, color, cw = 96, h = 86, hi, hiAt = 0, opacity = 1,
}) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity }}>
      {vals.map((v) => {
        const lit = v in ats ? ease(f, ats[v], 10) : 0;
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
              background: C.card,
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

/** A centred line of text / maths that fades up. */
const Mid: React.FC<{ top: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ top, start, size = 50, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontSize: size, fontWeight: 900, color, ...fadeUp(f, start) }}>{children}</div>;
};

/** A flex row placed absolutely. */
const Line: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, alignItems: 'center', fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'six');
  const b = wf(scene, 0, 'twelve');
  return (
    <>
      <Text x={960} y={140} w={1600} size={80} weight={900} align="center" style={fadeUp(f, 0)}>
        One number, two jobs
      </Text>
      <Card x={250} y={250} w={660} h={440} style={fadeUp(f, 2)}>
        <Mid top={34} start={a}><Tex tex="\times 6" size={76} /></Mid>
        <Mid top={360} start={wf(scene, 0, 'square')} color={SQ}>a square</Mid>
      </Card>
      <Card x={1010} y={250} w={660} h={440} style={fadeUp(f, 6)}>
        <Mid top={34} start={b}><Tex tex="\times 12" size={76} /></Mid>
        <Mid top={360} start={wf(scene, 0, 'cube')} color={CU}>a cube</Mid>
      </Card>
      <Stage>
        <SquarePic x={580 - 90} y={400} k={3} cell={60} p={ease(f, a + 6, 20)} />
        <CubePic x={1340} y={390} k={3} e={34} p={ease(f, b + 6, 16)} />
      </Stage>
      <Mid top={712} start={wf(scene, 0, "what's")}><Tex tex="N = \,?" size={84} color={C.primary} /></Mid>
    </>
  );
};

export const CHOICES = ['54', '162', '243', '486', '972'];
const choiceItems = CHOICES.map((c) => <Tex key={c} tex={c} size={60} />);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 180, width: 1600, background: C.card, borderRadius: 32, padding: '48px 60px', fontSize: 60, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        What is the <Mark on={wf(scene, 0, 'smallest')}>smallest positive integer</Mark> <Tex tex="N" size={64} /> such that{' '}
        <Mark on={wf(scene, 0, 'six')}>
          <Tex tex="6N" size={64} /> is a perfect square
        </Mark>{' '}
        and{' '}
        <Mark on={wf(scene, 1, 'twelve')}>
          <Tex tex="12N" size={64} /> is a perfect cube
        </Mark>
        ?
      </div>
      <Choices x={160} y={600} items={choiceItems} start={(i) => 8 + i * 5} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = wf(scene, 0, 'square');
  const c = wf(scene, 1, 'cube');
  return (
    <>
      <Card x={140} y={150} w={790} h={500} style={fadeUp(f, cue(scene, 0, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 30, fontSize: 52, fontWeight: 900, color: SQ }}>Perfect square</div>
        <div style={{ position: 'absolute', left: 40, top: 100, fontSize: 48, fontWeight: 700, color: C.muted }}>a whole number × itself</div>
        <div style={{ position: 'absolute', left: 330, top: 380, ...fadeUp(f, wf(scene, 0, 'nine')) }}>
          <Tex tex="9" size={72} />
        </div>
        <div style={{ position: 'absolute', left: 520, top: 380, ...fadeUp(f, wf(scene, 0, 'four hundred')) }}>
          <Tex tex="400" size={72} />
        </div>
      </Card>
      <Card x={990} y={150} w={790} h={500} style={fadeUp(f, cue(scene, 1, 0.05))}>
        <div style={{ position: 'absolute', left: 40, top: 30, fontSize: 52, fontWeight: 900, color: CU }}>Perfect cube</div>
        <div style={{ position: 'absolute', left: 40, top: 100, fontSize: 48, fontWeight: 700, color: C.muted }}>a whole number × itself × itself</div>
        <div style={{ position: 'absolute', left: 330, top: 380, ...fadeUp(f, wf(scene, 1, 'eight')) }}>
          <Tex tex="8" size={72} />
        </div>
        <div style={{ position: 'absolute', left: 520, top: 380, ...fadeUp(f, wf(scene, 1, 'thousand')) }}>
          <Tex tex="1000" size={72} />
        </div>
      </Card>
      <Stage>
        <SquarePic x={200} y={330} k={3} cell={66} p={ease(f, s, 24)} />
        <CubePic x={1140} y={320} k={2} e={70} p={ease(f, c, 16)} />
      </Stage>
      <div style={{ position: 'absolute', left: 140, top: 700, width: 1640, display: 'flex', justifyContent: 'center', gap: 26, alignItems: 'center', fontSize: 48, fontWeight: 800, ...fadeUp(f, wf(scene, 2, 'one number')) }}>
        <span>ONE</span>
        <Tex tex="N:" size={60} />
        <Tex tex="6N" size={60} color={SQ} />
        <span style={{ color: SQ }}>square</span>
        <span>AND</span>
        <Tex tex="12N" size={60} color={CU} />
        <span style={{ color: CU }}>cube</span>
        <span style={{ ...fadeUp(f, wf(scene, 2, 'smallest')), background: C.primary, color: '#fff', borderRadius: 999, padding: '6px 26px' }}>smallest!</span>
      </div>
    </>
  );
};

const makePause = (body: React.ReactNode, choices?: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={240} w={980} h={340} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 54, right: 54, top: 50, fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>{body}</div>
      </Card>
      {choices && <Choices x={110} y={650} items={choiceItems} start={(i) => 6 + i * 4} />}
      <Countdown scene={scene} seconds={5} x={1540} y={420} tick={TICK} />
    </>
  );
};

// ---- Solution 1: make a list ----

const CUBES = [1, 8, 27, 64, 125, 216, 343, 512, 729];

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phase2 = cue(scene, 5);
  const top = fadeTo(f, phase2 - 6);
  const head = ease(f, phase2, 14);
  // [square, value, frame the chip appears, frame it is judged]
  const x5 = wf(scene, 5, 'no');
  const x6 = wf(scene, 6, 'still');
  const chips: [string, string, number, number][] = [
    ['9 \\times 1', '9', wf(scene, 5, 'nine', 1), x5],
    ['9 \\times 4', '36', wf(scene, 5, 'thirty six'), x5],
    ['9 \\times 9', '81', wf(scene, 5, 'eighty one'), x5],
    ['9 \\times 16', '144', wf(scene, 5, 'one hundred'), x5],
    ['9 \\times 25', '225', wf(scene, 6, 'two hundred'), x6],
    ['9 \\times 36', '324', wf(scene, 6, 'three hundred'), x6],
    ['9 \\times 49', '441', wf(scene, 6, 'four hundred'), x6],
    ['9 \\times 64', '576', wf(scene, 7, 'five hundred'), wf(scene, 7, 'no')],
    ['9 \\times 81', '729', wf(scene, 7, 'nine times eighty one'), wf(scene, 7, 'a cube')],
  ];
  const hit = wf(scene, 7, 'a cube');
  const done = wf(scene, 9, 'four hundred');
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={{ fontSize: 48, opacity: ease(f, wf(scene, 0, 'welcome'), 12) * top }}>Make a list</Pill>
      <div style={{ opacity: top }}>
        <Line x={500} y={140} start={wf(scene, 0, 'square')} color={SQ}>
          <Tex tex="6N" size={60} color={SQ} /> must be a perfect square
        </Line>
        <Line x={120} y={250} start={wf(scene, 1, 'six')}>
          <Tex tex="6N = 2 \times 3 \times N" size={60} />
          <span style={{ color: SQ, ...fadeUp(f, wf(scene, 1, 'n')) }}>→ <Tex tex="N" size={60} color={SQ} /> brings 2 × 3</span>
        </Line>
        <Line x={120} y={350} start={wf(scene, 2, 'so')}>
          <Tex tex="N = 6 \times \square" size={60} color={C.primary} />
          <span style={{ color: C.muted }}>(□ = a perfect square)</span>
        </Line>
        <Line x={120} y={450} start={wf(scene, 3, 'twelve')}>
          <Tex tex="12N = 12 \times 6 \times \square" size={60} />
          <span style={fadeUp(f, wf(scene, 3, "that's"))}><Tex tex="= 8 \times 9 \times \square" size={60} /></span>
        </Line>
        <Line x={120} y={555} start={wf(scene, 4, 'eight')}>
          <Tex tex="8 = 2 \times 2 \times 2" size={56} color={CU} />
          <span style={{ color: C.green }}>✓ cube</span>
          <span style={{ ...fadeUp(f, wf(scene, 4, 'so')), marginLeft: 50 }}>
            so <Tex tex="9 \times \square" size={60} color={CU} /> must be a cube
          </span>
        </Line>
        <Line x={120} y={660} start={wf(scene, 4, 'smallest')} color={C.muted}>
          <Tex tex="\square = 1,\ 4,\ 9,\ 16,\ \dots" size={56} color={SQ} />
          <span>smallest first</span>
        </Line>
      </div>

      {head > 0 && (
        <div style={{ opacity: head }}>
          <Line x={120} y={170} start={phase2} size={52}>
            <Tex tex="9 \times \square" size={60} color={CU} />
            <span>must be a cube</span>
          </Line>
        </div>
      )}
      <div style={{ position: 'absolute', left: 80, top: 290, display: 'flex', gap: 14 }}>
        {chips.map(([k, v, on, judge], i) => {
          const s = pop(f, on, fps);
          if (s <= 0) return <div key={v} style={{ width: 183 }} />;
          const judged = f >= judge;
          const good = i === 8 && judged;
          const col = judged ? (good ? C.green : C.red) : C.ink;
          return (
            <div key={v} style={{ width: 183, height: 210, borderRadius: 22, background: C.card, border: `5px solid ${judged ? col : C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, whiteSpace: 'nowrap', position: 'relative', transform: `scale(${s})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <Tex tex={k.replace(' \\times ', '{\\times}')} size={56} color={C.muted} />
              <Tex tex={v} size={64} color={col} />
              {judged && (
                <div style={{ position: 'absolute', bottom: -38, left: 60, width: 62, height: 62, borderRadius: '50%', background: col, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {good ? '✓' : '✗'}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {/* the cubes, from line 4 on */}
      <div style={{ position: 'absolute', left: 80, top: 760, display: 'flex', gap: 14, alignItems: 'center', ...fadeUp(f, wf(scene, 4, 'cube too')) }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: CU, width: 160 }}>cubes:</div>
        {CUBES.map((v) => {
          const lit = v === 729 && f >= hit;
          return (
            <div key={v} style={{ width: 118, height: 76, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, background: lit ? C.green : C.card, color: lit ? '#fff' : CU, border: `4px solid ${lit ? C.green : C.line}` }}>
              {v}
            </div>
          );
        })}
      </div>
      <Line x={120} y={560} start={wf(scene, 7, "that's nine")} size={52}>
        <Tex tex="9 \times 81 = 9 \times 9 \times 9" size={60} color={C.green} />
        <span style={{ color: C.green, ...fadeUp(f, hit) }}>✓ a cube!</span>
      </Line>
      <Line x={120} y={660} start={wf(scene, 8, 'eighty one')} size={52}>
        <Tex tex="\square = 81" size={60} color={SQ} />
        <span style={{ margin: '0 16px', color: C.muted, ...fadeUp(f, wf(scene, 8, 'six')) }}>→</span>
        <span style={fadeUp(f, wf(scene, 8, 'six'))}><Tex tex="N = 6 \times 81" size={60} /></span>
        <span style={fadeUp(f, done)}><Tex tex="= 486" size={72} color={C.green} /></span>
      </Line>
      <Answer x={1660} y={690} value="D" chime={CHIME} start={wf(scene, 9, 'd')} />
      <Confetti x={1660} y={690} start={wf(scene, 9, 'd')} seed={7} />
    </>
  );
};

// ---- Solution 2: count the primes ----

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 1, 'six');
  const twelve = wf(scene, 1, 'twelve');
  const sqAt = wf(scene, 2, 'square');
  const even = wf(scene, 2, 'even');
  const cuAt = wf(scene, 3, 'cube');
  const th = wf(scene, 3, 'thousand');
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={{ fontSize: 48, ...fadeUp(f, wf(scene, 0, 'second')) }}>Count the primes</Pill>
      <Eq x={120} y={250} start={six} tex="6 =" size={64} />
      <Eq x={120} y={360} start={twelve} tex="12 =" size={64} />
      <Stage>
        <Balls ps={[2, 3]} x={380} y={290} start={wf(scene, 1, 'two')} stagger={10} />
        <Balls ps={[2, 2, 3]} x={380} y={400} start={wf(scene, 1, 'two', 1)} stagger={9} />
      </Stage>

      <Card x={800} y={210} w={1060} h={260} style={fadeUp(f, sqAt)}>
        <div style={{ position: 'absolute', left: 40, top: 26, fontSize: 50, fontWeight: 900, color: SQ }}>
          Square: every prime count is <u>even</u>
        </div>
        <div style={{ position: 'absolute', left: 40, top: 140, ...fadeUp(f, even) }}>
          <Tex tex="36 =" size={60} />
        </div>
        <div style={{ position: 'absolute', left: 700, top: 140, ...fadeUp(f, even + 20) }}>
          <Tex tex="2^2 \times 3^2" size={60} color={SQ} />
        </div>
      </Card>
      <Card x={800} y={500} w={1060} h={260} style={fadeUp(f, cuAt)}>
        <div style={{ position: 'absolute', left: 40, top: 26, fontSize: 50, fontWeight: 900, color: CU }}>
          Cube: every count is a <u>multiple of 3</u>
        </div>
        <div style={{ position: 'absolute', left: 40, top: 140, ...fadeUp(f, th) }}>
          <Tex tex="1000 =" size={60} />
        </div>
        <div style={{ position: 'absolute', left: 790, top: 140, ...fadeUp(f, wf(scene, 3, 'fives')) }}>
          <Tex tex="2^3 \times 5^3" size={60} color={CU} />
        </div>
      </Card>
      <Stage>
        <Balls ps={[2, 2, 3, 3]} x={1080} y={385} r={32} gap={70} start={even} stagger={4} group={2} groupAt={even + 18} />
        <Balls ps={[2, 2, 2, 5, 5, 5]} x={1125} y={672} r={32} gap={68} start={wf(scene, 3, 'three', 1)} stagger={5} group={3} groupAt={wf(scene, 3, 'fives')} />
      </Stage>

      <Card x={120} y={500} w={640} h={260} style={fadeUp(f, wf(scene, 4, 'n'))}>
        <Mid top={40} start={wf(scene, 4, 'x')} size={50}>
          <Tex tex="N = 2^{\color{#3c83f6}x} \times 3^{\color{#7b61ff}y}" size={76} />
        </Mid>
        <Mid top={165} start={wf(scene, 4, 'other')} size={48} color={C.muted}>other primes: only bigger</Mid>
      </Card>
    </>
  );
};

const FACT = '6 = 2 \\times 3,\\quad 12 = 2 \\times 2 \\times 3';
const E6 = 'N = 2^{\\color{#3c83f6}x} \\times 3^{\\color{#7b61ff}y}';

const Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SX = 760;
  const vals = range(10);
  const one = wf(scene, 3, 'one');
  return (
    <>
      <Pill x={120} y={140} color={C.blue} style={{ fontSize: 48, ...fadeUp(f, wf(scene, 0, 'twos')) }}>The twos</Pill>
      <Eq x={560} y={140} start={0} size={56} color={C.muted} tex={E6} />
      <Eq x={1000} y={144} start={0} size={56} color={C.muted} tex={FACT} />
      <Eq x={120} y={250} start={wf(scene, 0, 'six')} size={60} tex="6N = 2^{\color{#3c83f6}{x+1}} \times 3^{y+1}" />
      <Eq x={1000} y={250} start={wf(scene, 0, 'twelve')} size={60} tex="12N = 2^{\color{#3c83f6}{x+2}} \times 3^{y+1}" />
      <div style={{ position: 'absolute', left: 120, top: 385, whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 1, 'square')) }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: SQ }}>square:</div>
        <Tex tex="x + 1 \text{ is even}" size={56} />
      </div>
      <Eq x={680} y={410} start={cue(scene, 1)} size={56} tex="x\!:" />
      <Strip x={SX} y={405} opacity={ease(f, cue(scene, 1), 10)} vals={vals} color={SQ} ats={{ 1: wf(scene, 1, 'one', 1), 3: wf(scene, 1, 'three'), 5: wf(scene, 1, 'five'), 7: wf(scene, 1, 'so on'), 9: wf(scene, 1, 'so on') + 6 }} />
      <div style={{ position: 'absolute', left: 120, top: 545, whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 2, 'cube')) }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: CU }}>cube:</div>
        <Tex tex="x + 2 = 3, 6, 9 \dots" size={56} />
      </div>
      <Eq x={680} y={570} start={cue(scene, 2)} size={56} tex="x\!:" />
      <Strip x={SX} y={565} opacity={ease(f, cue(scene, 2), 10)} vals={vals} color={CU} ats={{ 1: wf(scene, 2, 'one'), 4: wf(scene, 2, 'four'), 7: wf(scene, 2, 'seven') }} />
      <Stage>
        <rect x={SX + 106 - 12} y={388} width={120} height={282} rx={26} fill="none" stroke={C.green} strokeWidth={6} opacity={ease(f, one, 12)} />
      </Stage>
      <Eq x={SX + 70} y={700} start={one} size={72} color={C.green} tex="x = 1" />
      <Line x={1120} y={715} start={wf(scene, 3, 'just')} color={C.blue} size={52}>a single 2</Line>
    </>
  );
};

const Threes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, wf(scene, 2, 'three') - 12); // strips stay up ~2.5 s after "six"
  const out2 = fadeTo(f, cue(scene, 4) - 6);
  const even = wf(scene, 1, 'even');
  const mult = wf(scene, 1, 'multiple');
  const six = wf(scene, 1, 'six');
  const threes = [0, 1, 2, 3, 4].map((k) => wf(scene, 2, 'three', k));
  const vals = [1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={{ fontSize: 48, opacity: ease(f, wf(scene, 0, 'threes'), 12) * out2 }}>The threes</Pill>
      <div style={{ opacity: out2 }}>
        <Eq x={560} y={140} start={0} size={56} color={C.muted} tex={E6} />
        <Eq x={1000} y={144} start={0} size={56} color={C.muted} tex={FACT} />
        <Eq x={120} y={250} start={wf(scene, 0, 'six')} size={60} tex="6N = 2^{x+1} \times 3^{\color{#7b61ff}{y+1}}" />
        <Eq x={1000} y={250} start={wf(scene, 0, 'twelve')} size={60} tex="12N = 2^{x+2} \times 3^{\color{#7b61ff}{y+1}}" />
      </div>
      <div style={{ opacity: out }}>
        <Line x={120} y={400} start={wf(scene, 1, 'y')} size={52}><Tex tex="y + 1:" size={64} /></Line>
        <Line x={400} y={400} start={even} color={SQ}>even</Line>
        <Strip x={400} y={485} opacity={ease(f, cue(scene, 1), 10)} vals={vals} color={SQ} cw={120} h={96} ats={{ 2: even, 4: even + 6, 6: even + 12, 8: even + 18 }} hi={6} hiAt={six} />
        <Line x={400} y={615} start={mult} color={CU}>multiple of 3</Line>
        <Strip x={400} y={695} opacity={ease(f, mult - 12, 10)} vals={vals} color={CU} cw={120} h={96} ats={{ 3: mult, 6: mult + 6 }} hi={6} hiAt={six} />
        <Stage>
          <rect x={1036} y={471} width={148} height={334} rx={28} fill="none" stroke={C.green} strokeWidth={7} opacity={ease(f, six, 12)} />
        </Stage>
      </div>
      <div style={{ opacity: out2 }}>
        <Eq x={1480} y={430} start={six} size={64} color={C.green} tex="y + 1 = 6" />
        <Eq x={1480} y={540} start={wf(scene, 2, 'five')} size={72} color={C.green} tex="y = 5" />
        <Stage>
          <g opacity={ease(f, threes[0], 8)}>
            {threes.map((at_, k) => (
              <Ball key={k} x={162 + k * 150} y={448} p={3} r={42} s={f >= at_ ? 1 : 0} />
            ))}
            {[0, 1, 2, 3].map((k) => (
              <text key={k} x={237 + k * 150} y={452} fontSize={60} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="middle" opacity={f >= threes[k + 1] ? 1 : 0}>×</text>
            ))}
          </g>
        </Stage>
        <Eq x={830} y={405} start={wf(scene, 2, 'two hundred')} size={72} color={CU} tex="= 243" />
        <Line x={120} y={580} start={wf(scene, 3, 'double')} size={52}>
          <Tex tex="N = 2 \times 243" size={72} />
          <span style={fadeUp(f, wf(scene, 3, 'four hundred'))}><Tex tex="= 486" size={72} color={C.green} /></span>
        </Line>
        <Check x={930} y={598} start={wf(scene, 3, 'same')}>
          <span style={{ fontSize: 48 }}>Same answer!</span>
        </Check>
      </div>
      {[
        { x: 120, col: C.primary, t: 'List:', rest: 'quick for small answers', at: wf(scene, 4, 'list') },
        { x: 1010, col: C.violet, t: 'Count primes:', rest: 'always works', at: wf(scene, 4, 'counting') },
      ].map((c) => (
        <Card key={c.t} x={c.x} y={420} w={790} h={240} style={{ ...fadeUp(f, c.at), textAlign: 'center' }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: c.col, marginTop: 45 }}>{c.t}</div>
          <div style={{ fontSize: 52, fontWeight: 800, marginTop: 6 }}>{c.rest}</div>
        </Card>
      ))}
    </>
  );
};

// ---- traps ----

type Cell = [string, boolean, number];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swapped = wf(scene, 4, 'swapped');
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const rows: { v: string; six: Cell; twelve: Cell; note: React.ReactNode; noteAt: number; focus: [number, number] }[] = [
    { v: '54', six: ['324 = 18^2', true, w(0, 'passes')], twelve: ['648', false, w(0, 'not')], note: 'only three 3s', noteAt: w(0, 'three threes'), focus: [cue(scene, 0, 0.2), cue(scene, 1)] },
    { v: '162', six: ['972', false, w(1, 'fails')], twelve: ['1944', false, w(1, 'both')], note: 'only four 3s', noteAt: w(1, 'four'), focus: [cue(scene, 1), cue(scene, 2)] },
    { v: '243', six: ['1458', false, w(2, 'fails')], twelve: ['2916', false, w(2, 'both')], note: 'forgot the 2', noteAt: w(2, 'forgot'), focus: [cue(scene, 2), cue(scene, 3)] },
    { v: '486', six: ['2916 = 54^2', true, 14], twelve: ['5832 = 18^3', true, 18], note: 'both ✓', noteAt: 22, focus: [1e9, 1e9] },
    { v: '972', six: ['5832 = 18^3', false, w(3, 'cube')], twelve: ['11664 = 108^2', false, w(3, 'square')], note: f >= swapped ? 'jobs swapped!' : 'one extra 2', noteAt: w(3, 'extra'), focus: [cue(scene, 3), 1e9] },
  ];
  const cell = (c: Cell, col: string) => (
    <div style={{ width: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, ...fadeUp(f, c[2], 10) }}>
      <Tex tex={c[0]} size={56} color={c[1] ? C.green : c[0].includes('=') ? C.ink : C.red} />
      <span style={{ fontSize: 48, fontWeight: 900, color: c[1] ? C.green : C.red }}>{c[1] ? '✓' : '✗'}</span>
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 138, width: 1720, display: 'flex', fontSize: 48, fontWeight: 900, ...fadeUp(f, 4) }}>
        <div style={{ width: 290 }} />
        <div style={{ width: 500, textAlign: 'center', color: SQ }}><Tex tex="6N" size={60} color={SQ} /> square?</div>
        <div style={{ width: 500, textAlign: 'center', color: CU }}><Tex tex="12N" size={60} color={CU} /> cube?</div>
      </div>
      {rows.map((r, i) => {
        const right = i === 3;
        const focused = f >= r.focus[0] && f < r.focus[1];
        return (
          <div key={r.v} style={{ position: 'absolute', left: 100, top: 230 + i * 102, width: 1720, height: 90, borderRadius: 22, background: C.card, border: `5px solid ${right ? C.green : focused ? (f >= r.six[2] ? C.red : C.violet) : 'transparent'}`, display: 'flex', alignItems: 'center', boxSizing: 'border-box', boxShadow: '0 6px 18px rgba(30,40,80,0.07)', ...fadeUp(f, 4 + i * 4, 12) }}>
            <div style={{ width: 285, display: 'flex', alignItems: 'center', gap: 28, paddingLeft: 36, boxSizing: 'border-box' }}>
              <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{'ABCDE'[i]}</span>
              <Tex tex={r.v} size={64} color={right ? C.green : C.ink} />
            </div>
            {cell(r.six, SQ)}
            {cell(r.twelve, CU)}
            <div style={{ width: 420, textAlign: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: right ? C.green : C.red, ...fadeUp(f, r.noteAt) }}>{r.note}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 300, top: 742, width: 1320, height: 84, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, background: C.primary, color: '#fff', borderRadius: 28, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 4, 'check')) }}>
        Check BOTH rules: <Tex tex="6N" size={60} color="#fff" /> square, <Tex tex="12N" size={60} color="#fff" /> cube
      </div>
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={170} color={C.violet} style={{ fontSize: 48, ...fadeUp(f, wf(scene, 0, 'challenge')) }}>Your turn!</Pill>
      <div style={{ position: 'absolute', left: 120, top: 320, width: 1700, fontSize: 64, fontWeight: 800, lineHeight: 1.6 }}>
        <div style={fadeUp(f, wf(scene, 0, 'find'))}>
          Find the smallest positive integer <Tex tex="N" size={68} />
        </div>
        <div style={fadeUp(f, wf(scene, 1, 'such'))}>
          such that <span style={{ color: SQ }}><Tex tex="2N" size={68} color={SQ} /> is a perfect square</span>
        </div>
        <div style={fadeUp(f, wf(scene, 1, 'and'))}>
          and <span style={{ color: CU }}><Tex tex="3N" size={68} color={CU} /> is a perfect cube</span>.
        </div>
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stripsOut = fadeTo(f, cue(scene, 4) - 6);
  const vals = range(10);
  const e1 = wf(scene, 1, 'even');
  const m1 = wf(scene, 1, 'multiple');
  const e2 = wf(scene, 2, 'even');
  const m2 = wf(scene, 2, 'multiple');
  const lit = (on: number[], at_: number) => Object.fromEntries(on.map((v, k) => [v, at_ + k * 4]));
  const ans = wf(scene, 4, 'seventy two');
  return (
    <>
      <Eq x={80} y={150} start={wf(scene, 0, 'n')} size={60} tex={E6} />
      <Eq x={700} y={156} start={wf(scene, 0, 'x')} size={56} color={C.muted} tex="2N = 2^{x+1} \times 3^{y}" />
      <Eq x={1300} y={156} start={wf(scene, 0, 'y')} size={56} color={C.muted} tex="3N = 2^{x} \times 3^{y+1}" />
      <div style={{ opacity: stripsOut }}>
        <Line x={120} y={246} start={cue(scene, 1)} color={C.blue}>Twos</Line>
        <Eq x={120} y={314} start={e1 - 12} size={56} tex="x + 1 \text{ even}" color={SQ} />
        <Eq x={58} y={402} start={e1 - 12} size={56} tex="x\!:" />
        <Strip x={144} y={404} opacity={ease(f, e1 - 12, 10)} vals={vals} color={SQ} cw={66} h={72} ats={lit([1, 3, 5, 7, 9], e1)} hi={3} hiAt={wf(scene, 1, 'three', 1)} />
        <Eq x={120} y={482} start={m1 - 12} size={56} tex="x \text{ a multiple of } 3" color={CU} />
        <Eq x={58} y={570} start={m1 - 12} size={56} tex="x\!:" />
        <Strip x={144} y={572} opacity={ease(f, m1 - 12, 10)} vals={vals} color={CU} cw={66} h={72} ats={lit([0, 3, 6, 9], m1)} hi={3} hiAt={wf(scene, 1, 'three', 1)} />
        <Eq x={120} y={655} start={wf(scene, 1, 'three', 1)} size={60} tex="x = 3" color={C.green} />
        <Line x={1030} y={246} start={cue(scene, 2)} color={C.violet}>Threes</Line>
        <Eq x={1030} y={314} start={e2 - 6} size={56} tex="y \text{ even}" color={SQ} />
        <Eq x={968} y={402} start={e2 - 6} size={56} tex="y\!:" />
        <Strip x={1054} y={404} opacity={ease(f, e2 - 6, 10)} vals={vals} color={SQ} cw={66} h={72} ats={lit([0, 2, 4, 6, 8], e2)} hi={2} hiAt={wf(scene, 2, 'two')} />
        <Eq x={1030} y={482} start={m2 - 12} size={56} tex="y + 1 \text{ a multiple of } 3" color={CU} />
        <Eq x={968} y={570} start={m2 - 12} size={56} tex="y\!:" />
        <Strip x={1054} y={572} opacity={ease(f, m2 - 12, 10)} vals={vals} color={CU} cw={66} h={72} ats={lit([2, 5, 8], m2)} hi={2} hiAt={wf(scene, 2, 'two')} />
        <Eq x={1030} y={655} start={wf(scene, 2, 'two')} size={60} tex="y = 2" color={C.green} />
      </div>
      <Eq x={120} y={742} start={wf(scene, 3, 'two cubed')} size={64} tex="N = 2^3 \times 3^2" color={C.green} />
      <Eq x={620} y={742} start={wf(scene, 3, 'eight')} size={64} tex="= 8 \times 9" color={C.green} />
      <Eq x={920} y={742} start={ans} size={64} tex="= 72" color={C.green} />
      <Eq x={120} y={360} start={wf(scene, 5, 'two times')} size={64} tex="2 \times 72" />
      <Eq x={400} y={360} start={wf(scene, 5, 'one hundred')} size={64} tex="= 144" />
      <Eq x={640} y={360} start={wf(scene, 5, 'twelve')} size={64} tex="= 12 \times 12 \;\checkmark" color={SQ} />
      <Eq x={120} y={540} start={wf(scene, 6, 'three times')} size={64} tex="3 \times 72" />
      <Eq x={400} y={540} start={wf(scene, 6, 'two hundred')} size={64} tex="= 216" />
      <Eq x={640} y={540} start={wf(scene, 6, 'six')} size={64} tex="= 6 \times 6 \times 6 \;\checkmark" color={CU} />
      <Answer x={1600} y={480} value="72" chime={CHIME} start={ans} />
      <Confetti x={1600} y={480} start={ans} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, cue(scene, 2) - 6);
  const sqAt = wf(scene, 1, 'square');
  const cuAt = wf(scene, 1, 'cube');
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, height: 650, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 48, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 130, width: 1500, fontSize: 60, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, wf(scene, 0, 'break')) }}>
          Break the number into primes. Count the copies of each prime.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 350, fontSize: 52, fontWeight: 900, color: SQ, ...fadeUp(f, sqAt) }}>Square: every count even</div>
        <div style={{ position: 'absolute', left: 70, top: 500, fontSize: 52, fontWeight: 900, color: CU, ...fadeUp(f, cuAt) }}>Cube: every count a multiple of 3</div>
      </div>
      <Stage>
        <g opacity={cardOut}>
          <Balls ps={[2, 2, 3, 3]} x={1170} y={535} r={32} gap={70} start={sqAt + 8} stagger={3} group={2} groupAt={sqAt + 24} />
          <Balls ps={[2, 2, 2, 3, 3, 3]} x={1170} y={685} r={32} gap={70} start={cuAt + 8} stagger={3} group={3} groupAt={cuAt + 26} />
        </g>
      </Stage>
      <SignOff start={cue(scene, 2, 0.1)} />
      <Confetti x={960} y={380} start={cue(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    <>
      Smallest positive integer <Tex tex="N" size={60} /> with <Tex tex="6N" size={60} color={SQ} /> a perfect square and <Tex tex="12N" size={60} color={CU} /> a perfect cube?
    </>,
    true,
  ),
  list: List,
  primes: Primes,
  twos: Twos,
  threes: Threes,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    <>
      Smallest positive integer <Tex tex="N" size={60} /> with <Tex tex="2N" size={60} color={SQ} /> a perfect square and <Tex tex="3N" size={60} color={CU} /> a perfect cube?
    </>,
  ),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): one number, two jobs, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One number,', <span style={{ color: C.violet }}>two jobs</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'stretch', width: 520 }}>
      <div style={{ background: C.card, borderRadius: 36, padding: '20px 36px', border: `7px solid ${C.primary}`, textAlign: 'center' }}>
        <Tex tex={'6\\times ?'} size={110} />
        <div style={{ fontSize: 60, fontWeight: 900, color: C.primary }}>SQUARE</div>
      </div>
      <div style={{ background: C.card, borderRadius: 36, padding: '20px 36px', border: `7px solid ${C.violet}`, textAlign: 'center' }}>
        <Tex tex={'12\\times ?'} size={110} />
        <div style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>CUBE</div>
      </div>
    </div>
  </ThumbFrame>
);
