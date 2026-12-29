import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-half-square-third-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const NEVER = 1e6;
// Prime colours: twos = blue, threes = violet, fives = amber. Square ideas = green, cube ideas = violet.
const PRIME: Record<number, string> = { 2: C.blue, 3: C.violet, 5: C.amber };
const SQ = C.primary;
const CU = C.violet;
const X = T`{\color{${C.blue}}x}`;
const Y3 = T`{\color{${C.violet}}y}`;
const Y5 = T`{\color{${C.amber}}y}`;

/** Scene-relative frame of a spoken phrase in line i (words.json). Hyphenated words stay whole; `skip` = words into the phrase. */
const w = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
const line = (s: Scene, i: number) => s.lines[i].from;

// ---------- building blocks ----------

const Box: React.FC<{ x: number; y: number; start?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, style, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...(start === undefined ? {} : fadeUp(f, start)), ...style }}>{children}</div>;
};

/** KaTeX parts on one baseline; each fades in at its own frame. */
const Parts: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number }> = ({ x, y, parts, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: size * 0.28, whiteSpace: 'nowrap' }}>
      {parts.map(([tex, start, color], i) => (
        <div key={i} style={fadeUp(f, start)}><Tex tex={tex} size={size} color={color ?? C.ink} /></div>
      ))}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w: width, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

/** One prime as a coloured ball; `ghost` = a missing copy (dashed). */
const Ball: React.FC<{ x: number; y: number; p: number; r?: number; s?: number; ghost?: boolean; opacity?: number }> = ({ x, y, p, r = 32, s = 1, ghost, opacity = 1 }) =>
  s <= 0 || opacity <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <circle r={r} fill={ghost ? 'none' : PRIME[p] ?? C.muted} stroke={ghost ? C.red : 'none'} strokeWidth={4} strokeDasharray="9 8" />
      <text y={r * 0.06} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.5} fill={ghost ? C.red : '#fff'} textAnchor="middle" dominantBaseline="middle">{p}</text>
    </g>
  );

/** x of each ball, with a wider gap between different primes. */
const ballXs = (ps: number[], x: number, gap: number) => ps.map((p, i) => x + i * gap + (new Set(ps.slice(0, i + 1)).size - 1) * gap * 0.35);

/** A row of prime balls. `starts` = one frame per ball; `group` = 2 or 3 outlines each pair or triple. */
const Balls: React.FC<{ ps: number[]; x: number; y: number; r?: number; gap?: number; starts: (i: number) => number; group?: number; groupAt?: number }> = ({
  ps, x, y, r = 32, gap = 76, starts, group, groupAt = 0,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const xs = ballXs(ps, x, gap);
  const g = group ? ease(f, groupAt, 12) : 0;
  return (
    <g>
      {group && g > 0 && range(ps.length / group).map((k) => {
        const a = xs[k * group] - r - 4;
        return <rect key={k} x={a} y={y - r - 7} width={xs[k * group + group - 1] + r + 4 - a} height={2 * r + 14} rx={r + 7} fill="none" stroke={group === 2 ? SQ : CU} strokeWidth={5} opacity={g} />;
      })}
      {ps.map((p, i) => <Ball key={i} x={xs[i]} y={y} p={p} r={r} s={pop(f, starts(i), fps)} />)}
    </g>
  );
};

/** k×k little squares: a picture of a perfect square. */
const SquarePic: React.FC<{ x: number; y: number; k: number; cell: number; p: number }> = ({ x, y, k, cell, p }) => (
  <g opacity={p}>
    {range(k * k).map((i) => (
      <rect key={i} x={x + (i % k) * cell + 3} y={y + Math.floor(i / k) * cell + 3} width={cell - 6} height={cell - 6} rx={6} fill={SQ} opacity={0.85} />
    ))}
  </g>
);

/** k×k×k isometric block: a picture of a perfect cube. (x, y) = top corner; it is 2·k·e tall. */
const CubePic: React.FC<{ x: number; y: number; k: number; e: number; p: number }> = ({ x, y, k, e, p }) => {
  if (p <= 0) return null;
  const P = (i: number, j: number, h: number) => `${x + (i - j) * e * 0.866},${y + (i + j) * e * 0.5 + h * e}`;
  const face = (key: string, pts: string[], fill: string) => <polygon key={key} points={pts.join(' ')} fill={fill} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />;
  return (
    <g opacity={p}>
      {range(k).flatMap((a) => range(k).flatMap((b) => [
        face(`t${a}${b}`, [P(a, b, 0), P(a + 1, b, 0), P(a + 1, b + 1, 0), P(a, b + 1, 0)], '#b9acff'),
        face(`r${a}${b}`, [P(k, a, b), P(k, a + 1, b), P(k, a + 1, b + 1), P(k, a, b + 1)], '#7b61ff'),
        face(`l${a}${b}`, [P(a, k, b), P(a + 1, k, b), P(a + 1, k, b + 1), P(a, k, b + 1)], '#9a86ff'),
      ]))}
    </g>
  );
};

/** "?" with two arrows: ÷ 2 → a square, ÷ q → a cube. t = frames of [first arrow, square, second arrow, cube]. */
const Cuts: React.FC<{ q: number; t: [number, number, number, number]; pulse?: number }> = ({ q, t, pulse = NEVER }) => {
  const f = useCurrentFrame();
  const bump = f < pulse ? 0 : Math.max(0, Math.sin(Math.min(1, (f - pulse) / 24) * Math.PI));
  const arrow = (y: number, lab: string, col: string, start: number) => (
    <g opacity={ease(f, start, 10)}>
      <path d={`M 560 475 L 800 ${y}`} stroke={col} strokeWidth={9} strokeLinecap="round" fill="none" />
      <g transform={`translate(800 ${y}) rotate(${(Math.atan2(y - 475, 240) * 180) / Math.PI})`}><path d="M -28 -20 L 4 0 L -28 20" stroke={col} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
      <text x={640} y={y < 475 ? 345 : 640} fontFamily={NUNITO} fontWeight={900} fontSize={72} fill={col} textAnchor="middle">{lab}</text>
    </g>
  );
  const row = (y: number, label: string, col: string, start: number) => (
    <Card x={840} y={y} w={860} h={270} style={fadeUp(f, start)}>
      <div style={{ position: 'absolute', left: 330, top: 96, fontSize: 56, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{label}</div>
    </Card>
  );
  return (
    <>
      <Card x={260} y={335} w={280} h={280} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color: C.blue, transform: `scale(${1 + 0.12 * bump})` }}>?</Card>
      {row(180, 'a perfect square', SQ, t[1])}
      {row(500, 'a perfect cube', CU, t[3])}
      <Stage>
        {arrow(315, '÷ 2', SQ, t[0])}
        {arrow(635, `÷ ${q}`, CU, t[2])}
        <SquarePic x={910} y={225} k={3} cell={60} p={ease(f, t[1], 14)} />
        <CubePic x={1000} y={540} k={3} e={32} p={ease(f, t[3], 14)} />
      </Stage>
    </>
  );
};

export const CHOICES = ['72', '216', '648', '1296', '1944'];

/** The question, always the bank's words. `on` = frames where the three parts light up. */
const QText: React.FC<{ size: number; on?: [number, number, number] }> = ({ size, on = [NEVER, NEVER, NEVER] }) => (
  <>
    What is the <Mark on={on[0]}>smallest positive whole number</Mark> <Tex tex="n" size={size} /> such that{' '}
    <Mark on={on[1]}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{n}{2}`} size={size} color={SQ} /> is a perfect square</span></Mark> and{' '}
    <Mark on={on[2]}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{n}{3}`} size={size} color={CU} /> is a perfect cube</span></Mark>?
  </>
);
const VText: React.FC<{ size: number; on?: [number, number, number] }> = ({ size, on = [NEVER, NEVER, NEVER] }) => (
  <>
    Find the <Mark on={on[0]}>smallest positive integer</Mark> <Tex tex="n" size={size} /> such that{' '}
    <Mark on={on[1]}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{n}{2}`} size={size} color={SQ} /> is a perfect square</span></Mark> and{' '}
    <Mark on={on[2]}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{n}{5}`} size={size} color={CU} /> is a perfect cube</span></Mark>.
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; h: number; size: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w: width, h, size, style, children }) => (
  <Card x={x} y={y} w={width} h={h} style={{ display: 'flex', alignItems: 'center', ...style }}>
    <div style={{ padding: '0 44px', fontSize: size, fontWeight: 600, lineHeight: size > 50 ? 1.85 : 1.5 }}>{children}</div>
  </Card>
);

/** The five choices; `col` / `mark` colour one chip. */
const ChoiceRow: React.FC<{ x?: number; y: number; size?: number; pad?: number; gap?: number; start?: (i: number) => number; col?: (i: number) => string | null; lift?: (i: number) => number }> = ({
  x, y, size = 60, pad = 28, gap = 24, start, col, lift,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', top: y, display: 'flex', gap, ...(x === undefined ? { left: 0, width: 1920, justifyContent: 'center' } : { left: x }) }}>
      {CHOICES.map((c, i) => {
        const k = col?.(i) ?? null;
        return (
          <div key={c} style={{ ...(start ? fadeUp(f, start(i), 10) : {}) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 88, background: C.card, borderRadius: 20, padding: `0 ${pad}px`, border: `5px solid ${k ?? 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', transform: `scale(${1 + 0.07 * (lift?.(i) ?? 0)})` }}>
              <span style={{ fontSize: 48, fontWeight: 800, color: k ?? C.muted }}>{'ABCDE'[i]}</span>
              <Tex tex={c} size={size} color={k ?? C.ink} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Strip 0…9 of values for a letter. `lit` = value → frame; `best` gets a green ring at `bestAt`. */
const Strip: React.FC<{ x: number; y: number; lit: Record<number, number>; color: string; best: number; bestAt: number; cw?: number; h?: number }> = ({ x, y, lit, color, best, bestAt, cw = 96, h = 82 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
      {range(10).map((v) => {
        const p = v in lit ? ease(f, lit[v], 10) : 0;
        const b = v === best ? ease(f, bestAt, 10) : 0;
        const c = b > 0.01 ? C.green : p > 0.5 ? color : C.line;
        return (
          <div key={v} style={{ position: 'relative', width: cw, height: h, boxSizing: 'border-box', borderRadius: 16, background: C.card, border: `5px solid ${c}`, transform: `scale(${1 + 0.08 * b})` }}>
            <div style={{ position: 'absolute', inset: 0, background: b > 0.01 ? C.green : color, opacity: 0.18 * p }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: p > 0.5 ? c : C.muted }}>{v}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => (
  <Cuts q={3} t={[w(scene, 0, 'half') - 14, w(scene, 0, 'square'), w(scene, 0, 'third'), w(scene, 0, 'cube')]} pulse={w(scene, 0, 'what')} />
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const look = w(scene, 2, 'five');
  return (
    <>
      <QCard x={140} y={135} w={1640} h={450} size={62}>
        <QText size={66} on={[w(scene, 0, 'smallest'), w(scene, 1, 'n over two'), w(scene, 1, 'n over three')]} />
      </QCard>
      <ChoiceRow y={630} start={(i) => 6 + i * 6} lift={(i) => Math.max(0, Math.sin(Math.max(0, Math.min(1, (f - look - i * 9) / 18)) * Math.PI))} />
      <Box x={1420} y={736} start={w(scene, 3, "i'm")}><span style={{ fontFamily: PACIFICO, fontSize: 72, color: C.violet }}>Vantee</span></Box>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = w(scene, 0, 'perfect square');
  const cu = w(scene, 1, 'perfect cube');
  const def = (x: number, title: string, sub: string, col: string, start: number, subAt: number, rows: [string, number][]) => (
    <Card x={x} y={512} w={850} h={322} style={fadeUp(f, start)}>
      <div style={{ position: 'absolute', left: 36, top: 14, fontSize: 52, fontWeight: 900, color: col }}>{title}</div>
      <div style={{ position: 'absolute', left: 36, top: 82, fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, subAt) }}>{sub}</div>
      {rows.map(([tex, at], i) => (
        <div key={tex} style={{ position: 'absolute', left: 230, top: 160 + i * 74, whiteSpace: 'nowrap', ...fadeUp(f, at) }}><Tex tex={tex} size={52} /></div>
      ))}
    </Card>
  );
  return (
    <>
      <QCard x={60} y={118} w={1800} h={262} size={48}><QText size={52} /></QCard>
      <ChoiceRow y={398} />
      {def(60, 'Perfect square', 'a whole number × itself', SQ, sq, w(scene, 0, 'whole'), [[T`9 = 3 \times 3`, w(scene, 0, 'nine')], [T`400 = 20 \times 20`, w(scene, 0, 'four hundred')]])}
      {def(1010, 'Perfect cube', 'a whole number × itself × itself', CU, cu, w(scene, 1, 'whole'), [[T`8 = 2 \times 2 \times 2`, w(scene, 1, 'eight')], [T`1000 = 10 \times 10 \times 10`, w(scene, 1, 'one thousand')]])}
      <Stage>
        <SquarePic x={98} y={676} k={3} cell={46} p={ease(f, w(scene, 0, 'nine'), 12)} />
        <CubePic x={1130} y={674} k={2} e={36} p={ease(f, w(scene, 1, 'eight'), 12)} />
      </Stage>
    </>
  );
};

const makePause = (body: React.ReactNode, choices: boolean): SceneComponent => ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1130} h={500} size={52}>{body}</QCard>
    {choices && <ChoiceRow x={155} y={690} size={50} pad={12} gap={12} />}
    <Countdown scene={scene} seconds={5} x={1540} y={480} tick={TICK} />
  </>
);

// ---- Solution 1: list by the cube ----

const CUBE_X = 80, N_X = 430, HALF_X = 880, SQ_X = 1060, TOP = 366, ROW = 112;

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l3 = line(scene, 3);
  const early = fadeTo(f, l3 - 20);
  const m = ease(f, l3 - 8, 18);
  const tag = (txt: string, start: number, col: string) => (
    <div style={{ fontSize: 48, fontWeight: 900, color: col, height: 60, lineHeight: '60px', ...fadeUp(f, start) }}>{txt}</div>
  );
  const col = (node: React.ReactNode, t: React.ReactNode) => <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}><div style={{ height: 90, display: 'flex', alignItems: 'center' }}>{node}</div>{t}</div>;
  const chips = (y: number, label: string, vals: number[], color: string, start: number) => (
    <>
      <Box x={120} y={y} start={0} style={{ fontSize: 48, fontWeight: 900, color }}>{label}</Box>
      {vals.map((v, i) => (
        <Card key={v} x={120 + i * 160} y={y + 72} w={140} h={84} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start + 6 + i * 3, fps)})` }}><Tex tex={String(v)} size={56} color={color} /></Card>
      ))}
    </>
  );
  const rows: { cube: [string, number][]; n: [string, number][]; half: [string, number]; test: [string, number]; ok: boolean; mark: number }[] = [
    { cube: [['2^3', w(scene, 3, 'two cubed')], ['= 8', w(scene, 4, 'eight')]], n: [[T`3 \times 8 = 24`, w(scene, 4, 'twenty-four')]], half: ['12', w(scene, 4, 'twelve')], test: ['3^2 < 12 < 4^2', w(scene, 4, 'not')], ok: false, mark: w(scene, 4, 'not') },
    { cube: [['4^3', w(scene, 3, 'four cubed')], ['= 64', w(scene, 5, 'sixty-four')]], n: [[T`3 \times 64 = 192`, w(scene, 5, 'one hundred')]], half: ['96', w(scene, 5, 'ninety-six')], test: ['9^2 < 96 < 10^2', w(scene, 5, 'not')], ok: false, mark: w(scene, 5, 'not') },
    { cube: [['6^3', w(scene, 3, 'six cubed')], ['= 216', w(scene, 6, 'two hundred')]], n: [[T`3 \times 216`, w(scene, 6, 'triple')]], half: ['324', w(scene, 6, 'three hundred')], test: [T`= 18 \times 18`, w(scene, 7, 'eighteen')], ok: true, mark: w(scene, 7, 'square') },
  ];
  const head = (x: number, node: React.ReactNode, start: number) => <Box x={x} y={286} start={start} style={{ height: 76, display: 'flex', alignItems: 'center', fontSize: 50, fontWeight: 900, color: C.muted }}>{node}</Box>;
  const done = w(scene, 8, 'c') + 5;
  return (
    <>
      <Confetti x={1700} y={400} start={done} seed={7} />
      <div style={{ opacity: early }}>
        <Box x={120} y={190} style={{ fontSize: 72, fontWeight: 900, opacity: ease(f, 0, 10) * fadeTo(f, line(scene, 1) - 10) }}>Which list is shorter?</Box>
        {chips(440, 'squares up to 100', range(10).map((k) => (k + 1) ** 2), SQ, w(scene, 0, 'squares'))}
        {chips(630, 'cubes up to 100', range(4).map((k) => (k + 1) ** 3), CU, w(scene, 0, 'cubes'))}
        <Parts x={120} y={180} size={76} parts={[[T`\dfrac{n}{3}`, w(scene, 1, 'third')], [T`= \text{a cube}`, w(scene, 1, 'cube'), CU]]} />
      </div>
      {/* n = 3 × cube, with even / odd tags; moves up when the table starts */}
      <div style={{ position: 'absolute', left: 820 - 740 * m, top: 190 - 66 * m, display: 'flex', gap: 26, whiteSpace: 'nowrap', ...{ opacity: ease(f, w(scene, 1, 'n is'), 12) } }}>
        {col(<Tex tex="n" size={80} />, tag('even', w(scene, 2, 'even'), C.blue))}
        {col(<Tex tex="=" size={80} />, null)}
        {col(<Tex tex="3" size={80} />, tag('odd', w(scene, 2, 'odd'), C.amber))}
        {col(<Tex tex={T`\times`} size={80} />, null)}
        {col(<span style={{ fontSize: 76, fontWeight: 900, color: CU }}>cube</span>, tag('even', w(scene, 2, 'even part'), C.blue))}
      </div>

      {/* the table */}
      {rows.map((r, i) => {
        const y = TOP + i * ROW;
        const seen = f >= r.mark;
        const c = seen ? (r.ok ? C.green : C.red) : C.ink;
        return (
          <div key={i}>
            <Card x={50} y={y} w={1500} h={ROW - 10} style={{ boxSizing: 'border-box', border: `5px solid ${seen ? c : 'transparent'}`, opacity: ease(f, r.cube[0][1], 10) }} />
            <Parts x={CUBE_X} y={y + 10} size={58} parts={r.cube.map(([t, s]): [string, number, string] => [t, s, CU])} />
            <Parts x={N_X} y={y + 10} size={58} parts={r.n} />
            <Parts x={HALF_X} y={y + 10} size={58} parts={[[...r.half, SQ]]} />
            <Parts x={SQ_X} y={y + 10} size={52} parts={[[...r.test, c]]} />
            <Box x={1478} y={y + 10} start={r.mark} style={{ fontSize: 56, fontWeight: 900, color: c }}>{r.ok ? '✓' : '✗'}</Box>
          </div>
        );
      })}
      {head(CUBE_X, 'even cube', l3)}
      {head(N_X, <Tex tex={T`n = 3 \times \text{cube}`} size={50} />, l3)}
      {head(HALF_X, <Tex tex={T`n \div 2`} size={50} />, l3)}
      {head(SQ_X, 'a square?', l3)}
      <Box x={CUBE_X} y={722} start={w(scene, 3, 'so on')} style={{ fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, w(scene, 3, 'so on'), 10) * fadeTo(f, w(scene, 7, 'so') - 12) }}>and so on …</Box>
      <Parts x={CUBE_X} y={726} size={84} parts={[[T`n = 3 \times 216`, w(scene, 7, 'so'), C.green], ['= 648', w(scene, 8, 'six hundred'), C.green]]} />
      <Answer x={1700} y={480} value="C" chime={CHIME} start={done} />
    </>
  );
};

// ---- Solution 2: count the primes ----

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = line(scene, 1), b = line(scene, 2);
  const skip = w(scene, 4, 'other');
  const cross = ease(f, w(scene, 4, 'skip'), 12);
  return (
    <>
      <Box x={80} y={128} start={0} style={{ fontSize: 60, fontWeight: 900 }}>Break it into prime factors</Box>
      <Box x={1010} y={130} start={w(scene, 0, 'second')}><Tex tex="12 =" size={60} /></Box>
      <Card x={60} y={222} w={1800} h={186} style={fadeUp(f, a)}>
        <div style={{ position: 'absolute', left: 36, top: 12, fontSize: 52, fontWeight: 900, color: SQ }}>Square: every prime count is even</div>
        <div style={{ position: 'absolute', left: 36, top: 96, ...fadeUp(f, w(scene, 1, 'every')) }}><Tex tex="400 =" size={60} /></div>
        <div style={{ position: 'absolute', left: 900, top: 96, ...fadeUp(f, w(scene, 1, 'even')) }}><Tex tex={T`= {\color{${C.blue}}2^4} \times {\color{${C.amber}}5^2}`} size={60} /></div>
      </Card>
      <Card x={60} y={424} w={1800} h={186} style={fadeUp(f, b)}>
        <div style={{ position: 'absolute', left: 36, top: 12, fontSize: 52, fontWeight: 900, color: CU }}>Cube: every count is a multiple of 3</div>
        <div style={{ position: 'absolute', left: 36, top: 96, ...fadeUp(f, w(scene, 2, 'one thousand')) }}><Tex tex="1000 =" size={60} /></div>
        <div style={{ position: 'absolute', left: 900, top: 96, ...fadeUp(f, w(scene, 2, 'three fives')) }}><Tex tex={T`= {\color{${C.blue}}2^3} \times {\color{${C.amber}}5^3}`} size={60} /></div>
      </Card>
      <Card x={60} y={626} w={860} h={204} style={fadeUp(f, w(scene, 3, 'say'))}>
        <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          <Tex tex="n =" size={92} />
          <div style={fadeUp(f, w(scene, 3, 'x'))}><Tex tex={T`2^{${X}}`} size={92} /></div>
          <div style={fadeUp(f, w(scene, 3, 'y'))}><Tex tex={T`\times\; 3^{${Y3}}`} size={92} /></div>
        </div>
      </Card>
      <Card x={950} y={626} w={910} h={204} style={fadeUp(f, skip)}>
        <div style={{ position: 'absolute', left: 36, top: 16, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>Other primes only make n bigger</div>
      </Card>
      <Stage>
        <Balls ps={[2, 2, 3]} x={1240} y={170} starts={(i) => w(scene, 0, 'prime') + i * 4} />
        <Balls ps={[2, 2, 2, 2, 5, 5]} x={392} y={356} starts={(i) => w(scene, 1, 'every') + i * 4} group={2} groupAt={w(scene, 1, 'even')} />
        <Balls ps={[2, 2, 2, 5, 5, 5]} x={392} y={558} starts={(i) => w(scene, 2, i < 3 ? 'three twos' : 'three fives') + (i % 3) * 5} group={3} groupAt={w(scene, 2, 'three fives') + 14} />
        {[5, 7, 11].map((p, i) => (
          <g key={p} opacity={1 - 0.6 * cross}>
            <g transform={`translate(${1140 + i * 170} 764) scale(${pop(f, skip + 6 + i * 6, fps)})`}>
              <circle r={42} fill={C.muted} />
              <text y={2} fontFamily={NUNITO} fontWeight={900} fontSize={50} fill="#fff" textAnchor="middle" dominantBaseline="middle">{p}</text>
            </g>
          </g>
        ))}
      </Stage>
    </>
  );
};

/** n's copies of prime p after a division: "p p … p", unknown length. The last ball leaves at `leave` (if any). */
const TakeCard: React.FC<{ x: number; d: number; p: number; name: string; start: number; leave?: number; label: string; labelAt: number }> = ({ x, d, p, name, start, leave, label, labelAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const col = d === 2 ? SQ : CU;
  const out = leave === undefined ? 0 : ease(f, leave, 26);
  const bx = x + 230;
  return (
    <>
      <Card x={x} y={122} w={880} h={286} style={fadeUp(f, start)}>
        <div style={{ position: 'absolute', left: 40, top: 60 }}><Tex tex={T`\dfrac{n}{${d}}`} size={72} color={col} /></div>
        <div style={{ position: 'absolute', left: 185, top: 194, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, labelAt) }}><Tex tex={label} size={60} /> <span style={{ color: PRIME[p] }}>{name}</span></div>
      </Card>
      <Stage>
        {[0, 1].map((i) => <Ball key={i} x={bx + i * 96} y={222} p={p} r={40} s={pop(f, start + 6 + i * 4, fps)} />)}
        <text x={bx + 192} y={222} fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={C.muted} textAnchor="middle" opacity={ease(f, start + 12, 8)}>…</text>
        <Ball x={bx + 288} y={222} p={p} r={40} s={pop(f, start + 16, fps)} opacity={leave === undefined ? 1 : 1 - out} />
        {out > 0 && (
          <g>
            <circle cx={bx + 288} cy={222} r={40} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="9 8" opacity={out} />
            <Ball x={bx + 288 + 170 * out} y={222} p={p} r={40} opacity={1 - 0.55 * out} />
            <text x={bx + 540} y={240} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.red} opacity={out}>÷ {d}</text>
          </g>
        )}
      </Stage>
    </>
  );
};

const LAB_X = 80, SX = 800, S1 = 498, S2 = 598;
const lits = (vs: number[], start: number) => Object.fromEntries(vs.map((v, i) => [v, start + i * 5]));

const Twos: SceneComponent = ({ scene }) => {
  const best = w(scene, 1, 'three', 0, 1);
  return (
    <>
      <TakeCard x={60} d={2} p={2} name="twos" start={0} leave={w(scene, 0, 'one fewer')} label={T`${X} - 1`} labelAt={w(scene, 0, 'x minus')} />
      <TakeCard x={980} d={3} p={2} name="twos" start={w(scene, 0, 'third') - 12} label={T`\text{still } ${X}`} labelAt={w(scene, 0, 'still')} />
      <Box x={SX} y={412} start={line(scene, 1)} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>values of <Tex tex={X} size={54} /></Box>
      <Box x={LAB_X} y={S1 + 4} start={w(scene, 1, 'x minus')}><Tex tex={T`${X} - 1 \text{ is even}`} size={56} color={SQ} /></Box>
      <Box x={LAB_X} y={S2 + 4} start={w(scene, 1, 'x is a')}><Tex tex={T`${X} \text{ is a multiple of } 3`} size={56} color={CU} /></Box>
      <FadeIn start={line(scene, 1)}>
        <Strip x={SX} y={S1} lit={lits([1, 3, 5, 7, 9], w(scene, 1, 'odd'))} color={SQ} best={3} bestAt={best} />
        <Strip x={SX} y={S2} lit={lits([0, 3, 6, 9], w(scene, 1, 'multiple'))} color={CU} best={3} bestAt={best} />
      </FadeIn>
      <Box x={SX + 3 * 106 - 40} y={708} start={best}><Tex tex={T`${X} = 3`} size={88} color={C.green} /></Box>
    </>
  );
};

const FadeIn: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, start, 10) }}>{children}</div>;
};

const Threes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const best = w(scene, 2, 'four');
  const p2 = w(scene, 3, 'two cubed'), p3 = w(scene, 3, 'three to');
  const tip = (x: number, start: number, title: string, body: string, col: string) => (
    <Card x={x} y={648} w={850} h={170} style={fadeUp(f, start)}>
      <div style={{ position: 'absolute', left: 40, top: 18, fontSize: 54, fontWeight: 900, color: col }}>{title}</div>
      <div style={{ position: 'absolute', left: 40, top: 88, fontSize: 50, fontWeight: 700, whiteSpace: 'nowrap' }}>{body}</div>
    </Card>
  );
  return (
    <>
      <div style={{ opacity: fadeTo(f, p2 - 12) }}>
        <TakeCard x={60} d={2} p={3} name="threes" start={0} label={T`\text{still } ${Y3}`} labelAt={w(scene, 0, 'still')} />
        <TakeCard x={980} d={3} p={3} name="threes" start={w(scene, 0, 'third') - 12} leave={w(scene, 0, 'has', 0, 1)} label={T`${Y3} - 1`} labelAt={w(scene, 0, 'y minus')} />
        <Box x={SX} y={412} start={line(scene, 1)} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>values of <Tex tex={Y3} size={54} /></Box>
        <Box x={LAB_X} y={S1 + 4} start={w(scene, 1, 'y is')}><Tex tex={T`${Y3} \text{ is even}`} size={56} color={SQ} /></Box>
        <Box x={LAB_X} y={S2 + 4} start={w(scene, 1, 'y minus')}><Tex tex={T`${Y3} - 1 \text{ is a multiple of } 3`} size={56} color={CU} /></Box>
        <FadeIn start={line(scene, 1)}>
          <Strip x={SX} y={S1} lit={lits([0, 2, 4, 6, 8], w(scene, 1, 'even'))} color={SQ} best={4} bestAt={best} />
          <Strip x={SX} y={S2} lit={{ 1: w(scene, 1, 'one', 0, 1), 4: w(scene, 1, 'four'), 7: w(scene, 1, 'seven') }} color={CU} best={4} bestAt={best} />
        </FadeIn>
        <Box x={SX + 4 * 106 - 40} y={708} start={w(scene, 2, 'y is')}><Tex tex={T`${Y3} = 4`} size={88} color={C.green} /></Box>
      </div>
      <Parts x={140} y={170} size={92} parts={[['n =', p2 - 10], [T`{\color{${C.blue}}2^3}`, p2 - 4], [T`\times\; {\color{${C.violet}}3^4}`, p3]]} />
      <Stage>
        <Balls ps={[2, 2, 2, 3, 3, 3, 3]} x={1010} y={232} r={40} gap={92} starts={(i) => (i < 3 ? p2 + i * 5 : p3 + (i - 3) * 6)} />
      </Stage>
      <Parts x={140} y={330} size={92} parts={[[T`\phantom{n} = 8`, w(scene, 3, 'eight')], [T`\times\; 81`, w(scene, 3, 'eighty-one')]]} />
      <Parts x={140} y={480} size={92} parts={[[T`\phantom{n} = 648`, w(scene, 4, 'six hundred'), C.green]]} />
      <Box x={760} y={496} start={w(scene, 4, 'same')} style={{ fontSize: 64, fontWeight: 900, color: '#fff', background: C.green, borderRadius: 999, padding: '4px 40px' }}>✓ Same answer!</Box>
      {tip(80, w(scene, 5, 'list'), 'A list', 'quick for small answers', C.primary)}
      {tip(990, w(scene, 5, 'counting'), 'Counting primes', 'always works', C.violet)}
    </>
  );
};

// ---- traps ----

type Trap = { choice: number; line: number; ps: number[]; ghosts?: number; extra?: number; factored: string; note: string; noteAt: (s: Scene) => number; ballsAt: (s: Scene) => number; itself?: [string, (s: Scene) => number]; test: string; testAt: (s: Scene) => number; testVal?: string; valAt?: (s: Scene) => number; verdict: string };
const TRAPS: Trap[] = [
  { choice: 0, line: 0, ps: [2, 2, 2, 3, 3], ghosts: 2, factored: '= 2^3 \\times 3^2', note: 'only 2 threes, not 4', noteAt: (s) => w(s, 0, 'two threes'), ballsAt: (s) => w(s, 0, 'seventy-two'), test: '\\dfrac{72}{3}', testVal: '= 24', testAt: (s) => w(s, 0, 'third'), valAt: (s) => w(s, 0, 'twenty-four'), verdict: 'not a cube' },
  { choice: 1, line: 1, ps: [2, 2, 2, 3, 3, 3], ghosts: 1, factored: '= 2^3 \\times 3^3', note: '3 threes, not 4', noteAt: (s) => w(s, 1, 'three threes'), ballsAt: (s) => w(s, 1, 'two hundred'), itself: ['216 = 6 \\times 6 \\times 6 \\text{ is a cube itself}', (s) => w(s, 1, 'is a cube')], test: '\\dfrac{216}{3}', testVal: '= 72', testAt: (s) => w(s, 1, 'a third'), valAt: (s) => w(s, 1, 'seventy-two'), verdict: 'not a cube' },
  { choice: 3, line: 2, ps: [2, 2, 2, 2, 3, 3, 3, 3], extra: 3, factored: '= 2^4 \\times 3^4', note: '4 twos, not 3', noteAt: (s) => w(s, 2, 'four twos'), ballsAt: (s) => w(s, 2, 'one thousand'), itself: ['1296 = 36 \\times 36 \\text{ is a square itself}', (s) => w(s, 2, 'is a square')], test: '\\dfrac{1296}{2}', testAt: (s) => w(s, 2, 'half'), verdict: 'not a square' },
  { choice: 4, line: 3, ps: [2, 2, 2, 3, 3, 3, 3, 3], extra: 7, factored: '= 2^3 \\times 3^5', note: '5 threes, not 4', noteAt: (s) => w(s, 3, 'five threes'), ballsAt: (s) => w(s, 3, 'one thousand'), test: '\\dfrac{1944}{2}', testVal: '= 972', testAt: (s) => w(s, 3, 'half'), valAt: (s) => w(s, 3, 'nine hundred', 0, 1), verdict: 'not a square' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // a card (and its chip) stays until the next choice's number is spoken, so each verdict is up for 2 s
  const k = TRAPS.filter((t) => t.line === 0 || f >= t.ballsAt(scene)).length - 1;
  const t = TRAPS[k];
  const by = 330;
  const noteAt = t.noteAt(scene);
  const ps = [...t.ps, ...range(t.ghosts ?? 0).map(() => 3)];
  const xs = ballXs(ps, 430, 92);
  const verdictAt = [w(scene, 0, 'not a'), w(scene, 1, "isn't"), w(scene, 2, "isn't"), w(scene, 3, 'not a')][k];
  return (
    <>
      <ChoiceRow y={130} col={(i) => (i === 2 ? C.green : i === t.choice ? C.red : null)} lift={(i) => (i === t.choice ? 1 : 0)} />
      <Card x={60} y={240} w={1800} h={594} />
      <div key={k}>
        <Box x={120} y={by - 54}><Tex tex={CHOICES[t.choice]} size={84} color={C.red} /></Box>
        <Box x={1310} y={by - 42} start={noteAt}><Tex tex={t.factored} size={68} /></Box>
        <Stage>
          {ps.map((p, i) => {
            const ghost = i >= t.ps.length;
            return <Ball key={i} x={xs[i]} y={by} p={p} r={38} ghost={ghost} s={pop(f, ghost ? noteAt + 8 + (i - t.ps.length) * 5 : t.ballsAt(scene) + i * 4, fps)} />;
          })}
          {t.extra !== undefined && <circle cx={xs[t.extra]} cy={by} r={46} fill="none" stroke={C.red} strokeWidth={7} opacity={ease(f, noteAt + 8, 10)} />}
        </Stage>
        <Box x={120} y={418} start={noteAt} style={{ fontSize: 60, fontWeight: 900, color: C.red }}>{t.note}</Box>
        {t.itself && <Box x={120} y={506} start={t.itself[1](scene)}><Tex tex={t.itself[0]} size={58} color={C.green} /></Box>}
        <Parts x={120} y={628} size={68} parts={[[t.test, t.testAt(scene)], ...(t.testVal && t.valAt ? [[t.testVal, t.valAt(scene)] as [string, number]] : [])]} />
        <Box x={620} y={656} start={verdictAt} style={{ fontSize: 60, fontWeight: 900, color: C.red }}>✗ {t.verdict}</Box>
      </div>
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={140} y={150} w={1640} h={400} size={62}>
        <VText size={66} on={[w(scene, 0, 'smallest'), w(scene, 1, 'n over two'), w(scene, 1, 'n over five')]} />
      </QCard>
      <Stage>
        <SquarePic x={560} y={620} k={3} cell={60} p={ease(f, w(scene, 1, 'perfect square'), 14)} />
        <CubePic x={1260} y={615} k={3} e={32} p={ease(f, w(scene, 1, 'perfect cube'), 14)} />
      </Stage>
      <Box x={370} y={626} start={w(scene, 1, 'n over two')}><Tex tex={T`\dfrac{n}{2}:`} size={72} color={SQ} /></Box>
      <Box x={1000} y={626} start={w(scene, 1, 'n over five')}><Tex tex={T`\dfrac{n}{5}:`} size={72} color={CU} /></Box>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bestX = w(scene, 1, 'three');
  const bestY = w(scene, 2, 'four');
  const work = fadeTo(f, w(scene, 5, 'half') - 12);
  const hit = w(scene, 4, 'five thousand');
  const chime = hit + 34;
  const card = (x: number, wd: number, title: React.ReactNode, col: string, start: number, children: React.ReactNode) => (
    <Card x={x} y={230} w={wd} h={440} style={fadeUp(f, start)}>
      <div style={{ position: 'absolute', left: 36, top: 14, fontSize: 54, fontWeight: 900, color: col }}>{title}</div>
      {children}
    </Card>
  );
  return (
    <>
      <Confetti x={1500} y={740} start={chime} seed={11} />
      <Parts x={80} y={118} size={72} parts={[['n =', w(scene, 0, 'n has')], [T`2^{${X}}`, w(scene, 0, 'x')], [T`\times\; 5^{${Y5}}`, w(scene, 0, 'y')]]} />
      <Box x={850} y={134} start={0} style={{ fontSize: 50, fontWeight: 800 }}><span style={{ color: SQ }}><Tex tex={T`n \div 2`} size={54} /> is a square</span>, <span style={{ color: CU }}><Tex tex={T`n \div 5`} size={54} /> is a cube</span></Box>
      <div style={{ opacity: work }}>
        {card(60, 760, <>Twos<span style={{ opacity: ease(f, w(scene, 1, 'like'), 10) }}>: like before</span></>, C.blue, w(scene, 0, 'x'), (
          <>
            <Box x={36} y={104} start={w(scene, 1, 'like')}><Tex tex={T`${X} - 1 \text{ is even}`} size={54} color={SQ} /></Box>
            <Box x={36} y={194} start={w(scene, 1, 'like') + 8}><Tex tex={T`${X} \text{ is a multiple of } 3`} size={54} color={CU} /></Box>
            <Box x={36} y={320} start={bestX}><Tex tex={T`${X} = 3`} size={80} color={C.green} /></Box>
          </>
        ))}
        {card(850, 1010, 'Fives', C.amber, w(scene, 0, 'y'), (
          <>
            <Box x={230} y={16} start={w(scene, 2, 'y is')}><Tex tex={T`${Y5} \text{ is even}`} size={54} color={SQ} /></Box>
            <Box x={230} y={168} start={w(scene, 2, 'y minus')}><Tex tex={T`${Y5} - 1 \text{ is a multiple of } 3`} size={54} color={CU} /></Box>
            <FadeIn start={w(scene, 2, 'y is')}><Strip x={230} y={90} cw={64} h={72} lit={lits([0, 2, 4, 6, 8], w(scene, 2, 'even'))} color={SQ} best={4} bestAt={bestY} /></FadeIn>
            <FadeIn start={w(scene, 2, 'y minus')}><Strip x={230} y={244} cw={64} h={72} lit={lits([1, 4, 7], w(scene, 2, 'multiple'))} color={CU} best={4} bestAt={bestY} /></FadeIn>
            <Box x={490} y={318} start={bestY}><Tex tex={T`${Y5} = 4`} size={80} color={C.green} /></Box>
          </>
        ))}
      </div>
      <Parts x={80} y={696} size={84} parts={[[T`n = {\color{${C.blue}}2^3} \times {\color{${C.amber}}5^4}`, w(scene, 3, 'so')], ['= 8', w(scene, 3, 'eight')], [T`\times\; 625`, w(scene, 3, 'six hundred')]]} />
      <div style={{ position: 'absolute', left: 1200, top: 690, background: C.green, borderRadius: 28, padding: '6px 34px', transform: `scale(${pop(f, hit, fps)})`, whiteSpace: 'nowrap' }}><Tex tex="= 5000" size={88} color="#fff" /></div>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Parts x={140} y={232} size={68} parts={[[T`\dfrac{5000}{2}`, w(scene, 5, 'half') - 10], ['= 2500', w(scene, 5, 'two thousand')], [T`= 50 \times 50`, w(scene, 5, 'fifty times'), SQ], [T`\checkmark`, w(scene, 5, 'fifty times', 1) + 24, C.green]]} />
      <Parts x={140} y={450} size={68} parts={[[T`\dfrac{5000}{5}`, w(scene, 5, 'fifth')], ['= 1000', w(scene, 5, 'one thousand')], [T`= 10 \times 10 \times 10`, w(scene, 5, 'a cube'), CU], [T`\checkmark`, w(scene, 5, 'cube') + 6, C.green]]} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const leave = w(scene, 2, 'takes');
  const out = ease(f, leave, 26);
  const [sq, cu, l2] = [w(scene, 1, 'square'), w(scene, 1, 'cube'), line(scene, 2)];
  const row = (y: number, start: number, txt: string, col: string) => <Card x={80} y={y} w={1760} h={150} style={fadeUp(f, start)}><div style={{ position: 'absolute', left: 40, top: 38, fontSize: 56, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{txt}</div></Card>;
  return (
    <>
      {row(130, 0, 'Break n into primes', C.ink)}
      {row(304, sq, 'Square: every count is even', SQ)}
      {row(478, cu, 'Cube: every count is a multiple of 3', CU)}
      {row(652, l2, 'Dividing takes a copy away', C.ink)}
      <Stage>
        <Balls ps={[2, 2, 2, 3, 3, 3, 3]} x={1260} y={205} r={36} gap={80} starts={(i) => w(scene, 0, 'primes') + i * 5} />
        <Balls ps={[2, 2, 3, 3, 3, 3]} x={1260} y={379} r={36} gap={86} starts={(i) => sq + 8 + i * 3} group={2} groupAt={w(scene, 1, 'even')} />
        <Balls ps={[2, 2, 2, 3, 3, 3]} x={1260} y={553} r={36} gap={86} starts={(i) => cu + 8 + i * 3} group={3} groupAt={w(scene, 1, 'multiple')} />
        <g opacity={ease(f, l2, 10)}>
          <Ball x={1260} y={727} p={3} r={36} />
          <Ball x={1346} y={727} p={3} r={36} />
          <circle cx={1432} cy={727} r={36} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="9 8" opacity={out} />
          <Ball x={1432 + 150 * out} y={727} p={3} r={36} opacity={1 - 0.55 * out} />
          <text x={1650} y={746} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.red} opacity={out}>÷ 3</text>
        </g>
      </Stage>
      <SignOff start={line(scene, 3)} text="Keep those primes in line!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(<QText size={56} />, true),
  list: List,
  primes: Primes,
  twos: Twos,
  threes: Threes,
  traps: Traps,
  variant: Variant,
  try2: makePause(<VText size={56} />, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: "?" cut two ways, a square and a cube. No answer, no choice.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Cut it', <span key="b" style={{ color: C.red }}>two ways</span>]}>
    <svg width={640} height={620} viewBox="0 0 640 620">
      <rect x={6} y={210} width={184} height={200} rx={36} fill="#fff" stroke={C.blue} strokeWidth={8} />
      <text x={95} y={318} fontFamily={NUNITO} fontWeight={900} fontSize={150} fill={C.blue} textAnchor="middle" dominantBaseline="middle">?</text>
      {([[160, SQ, '÷ 2', 130], [460, CU, '÷ 3', 540]] as const).map(([y, col, lab, ly]) => (
        <g key={lab} stroke={col} fill="none" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round">
          <path d={`M 215 310 L 380 ${y}`} />
          <g transform={`translate(380 ${y}) rotate(${(Math.atan2(y - 310, 165) * 180) / Math.PI})`}><path d="M -30 -22 L 4 0 L -30 22" /></g>
          <text x={215} y={ly} fontFamily={NUNITO} fontWeight={900} fontSize={84} fill={col} stroke="none" textAnchor="middle">{lab}</text>
        </g>
      ))}
      <SquarePic x={410} y={40} k={3} cell={74} p={1} />
      <CubePic x={521} y={350} k={3} e={42} p={1} />
    </svg>
  </ThumbFrame>
);
