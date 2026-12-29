import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nine-factorial-square-cut';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Prime balls: 2 blue, 3 violet, 5 orange, 7 green, 11 grey.
const PRIME: Record<number, string> = { 2: C.blue, 3: C.violet, 5: C.amber, 7: C.green, 11: '#8d9ab3' };
const SQC = C.violet;
const cue = (scene: Scene, i: number, t = 0) => at(scene, i, t);
const tc = (col: string, s: string) => `\\textcolor{${col}}{${s}}`;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase to return. Throws if it was not said. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------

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

/** One prime ball (inside <Stage>). */
const Ball: React.FC<{ x: number; y: number; p: number; r?: number; s?: number }> = ({ x, y, p, r = 32, s = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={p > 9 ? r * 1.25 : r} fill={PRIME[p]} />
      <text y={r * 0.06} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.5} fill="#fff" textAnchor="middle" dominantBaseline="middle">
        {p}
      </text>
    </g>
  );

/** A row of balls that pop in one by one; `group` = 2 draws a ring round each pair. */
const Balls: React.FC<{ ps: number[]; x: number; y: number; r?: number; gap?: number; start: number; stagger?: number; group?: number; groupAt?: number }> = ({ ps, x, y, r = 32, gap = 80, start, stagger = 3, group, groupAt = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = group ? ease(f, groupAt, 12) : 0;
  return (
    <g>
      {group && g > 0 && range(ps.length / group).map((k) => {
        const a = x + k * group * gap - r - 6;
        const b = x + (k * group + group - 1) * gap + r + 6;
        return <rect key={k} x={a} y={y - r - 8} width={b - a} height={2 * r + 16} rx={r + 8} fill="none" stroke={SQC} strokeWidth={5} opacity={g} />;
      })}
      {ps.map((p, i) => <Ball key={i} x={x + i * gap} y={y} p={p} r={r} s={pop(f, start + i * stagger, fps)} />)}
    </g>
  );
};

/** k×k block of unit squares (a square number of cells). (x, y) = top-left. */
const SquarePic: React.FC<{ x: number; y: number; k: number; e: number; p: number; color?: string }> = ({ x, y, k, e, p, color = SQC }) =>
  p <= 0 ? null : (
    <g opacity={p} transform={`translate(0 ${(1 - p) * 20})`}>
      {range(k).flatMap((a) => range(k).map((b) => <rect key={`${a}-${b}`} x={x + b * e} y={y + a * e} width={e} height={e} fill={color} stroke="#fff" strokeWidth={4} />))}
    </g>
  );

/** A number tile 1..11. */
const Tile: React.FC<{ n: number; x: number; y: number; w?: number; h?: number; start: number; color?: string; size?: number }> = ({ n, x, y, w = 100, h = 90, start, color = C.line, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20, background: C.card, border: `5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...fadeUp(f, start, 10) }}>
      {n}
    </div>
  );
};

const Times: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 900, color: C.muted, ...fadeUp(f, start, 10) }}>×</div>;
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = wf(scene, 0, 'how little');
  const c = wf(scene, 0, 'perfect');
  return (
    <>
      <Card x={160} y={220} w={560} h={470} style={fadeUp(f, -20)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center' }}>
          <Tex tex="9!" size={190} />
        </div>
      </Card>
      <div style={{ position: 'absolute', left: 760, top: 340, width: 340, textAlign: 'center', ...fadeUp(f, b) }}>
        <Tex tex="\div\, n" size={96} color={C.primary} />
        <div style={{ fontSize: 90, fontWeight: 900, color: C.muted, lineHeight: 1 }}>→</div>
      </div>
      <Card x={1140} y={220} w={560} h={470} style={fadeUp(f, c)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 385, textAlign: 'center', fontSize: 50, fontWeight: 900, color: SQC }}>a perfect square</div>
      </Card>
      <Stage>
        <SquarePic x={1300} y={265} k={3} e={80} p={ease(f, c + 4, 16)} />
      </Stage>
    </>
  );
};

const CHOICES = ['14', '35', '70', '105', '210'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = sq(scene, 1, 'one two three all nine');
  const tileAt = (k: number) => (k < 3 ? w[k] : k === 8 ? w[4] : Math.round(w[3] + ((k - 3) * (w[4] - w[3])) / 5));
  return (
    <>
      <Eq x={120} y={150} start={wf(scene, 0, 'nine')} size={96} tex="9! =" />
      {range(9).map((k) => (
        <Tile key={k} n={k + 1} x={380 + k * 160} y={156} start={tileAt(k)} />
      ))}
      {range(8).map((k) => (
        <Times key={k} x={380 + k * 160 + 118} y={170} start={tileAt(k + 1) - 3} />
      ))}
      <div style={{ position: 'absolute', left: 160, top: 320, width: 1600, background: C.card, borderRadius: 32, padding: '36px 60px', fontSize: 56, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...fadeUp(f, 12) }}>
        What is the <Mark on={wf(scene, 2, 'smallest')}>smallest positive integer</Mark> <Tex tex="n" size={60} />, such that{' '}
        <Mark on={wf(scene, 2, 'nine factorial')}>
          <Tex tex="\dfrac{9!}{n}" size={64} /> is a perfect square
        </Mark>
        ?
      </div>
      <Choices x={160} y={672} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => 30 + i * 6} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n9 = wf(scene, 0, 'like nine', 1);
  const n400 = wf(scene, 0, 'four hundred');
  const b = cue(scene, 1, 0.02);
  return (
    <>
      <Card x={140} y={150} w={790} h={332} style={fadeUp(f, 6)}>
        <div style={{ position: 'absolute', left: 40, top: 14, fontSize: 52, fontWeight: 900, color: SQC }}>Perfect square</div>
        <div style={{ position: 'absolute', left: 40, top: 80, fontSize: 48, fontWeight: 700, color: C.muted }}>a whole number times itself</div>
        <div style={{ position: 'absolute', left: 40, top: 152, whiteSpace: 'nowrap', ...fadeUp(f, n9) }}>
          <Tex tex="9 = 3 \times 3" size={56} />
        </div>
        <div style={{ position: 'absolute', left: 40, top: 236, whiteSpace: 'nowrap', ...fadeUp(f, n400) }}>
          <Tex tex="400 = 20 \times 20" size={56} />
        </div>
      </Card>
      <Stage>
        <SquarePic x={740} y={308} k={3} e={50} p={ease(f, n9, 16)} />
      </Stage>
      <Card x={990} y={150} w={790} h={332} style={fadeUp(f, b)}>
        <div style={{ position: 'absolute', left: 50, top: 28 }}>
          <Tex tex="\dfrac{9!}{n}" size={64} />
        </div>
        <div style={{ position: 'absolute', left: 190, top: 56, fontSize: 80, fontWeight: 900, color: C.muted, ...fadeUp(f, wf(scene, 1, 'left')) }}>→</div>
        <div style={{ position: 'absolute', left: 310, top: 72, fontSize: 56, fontWeight: 900, color: SQC, ...fadeUp(f, wf(scene, 1, 'left')) }}>a square</div>
        <div style={{ position: 'absolute', left: 62, top: 218, ...fadeUp(f, wf(scene, 1, 'and')) }}>
          <Tex tex="n" size={84} />
        </div>
        <div style={{ position: 'absolute', left: 190, top: 218, fontSize: 80, fontWeight: 900, color: C.muted, ...fadeUp(f, wf(scene, 1, 'and')) }}>→</div>
        <div style={{ position: 'absolute', left: 310, top: 234, fontSize: 56, fontWeight: 900, color: C.primary, ...fadeUp(f, wf(scene, 1, 'small')) }}>smallest!</div>
      </Card>
      <div style={{ position: 'absolute', left: 140, top: 498, width: 1640, height: 192, background: C.card, borderRadius: 28, padding: '0 40px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 600, whiteSpace: 'nowrap', boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...fadeUp(f, 14) }}>
        <div>
          Smallest positive integer <Tex tex="n" size={56} /> so that <Tex tex="\dfrac{9!}{n}" size={60} /> is a perfect square?
        </div>
      </div>
      <Choices x={140} y={708} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => 20 + i * 5} />
    </>
  );
};

const makePause = (seconds: number, body: React.ReactNode, choices = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={150} w={930} h={choices ? 380 : 460} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 54, right: 54, top: 40, fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>{body}</div>
      </Card>
      {choices && <Choices x={110} y={590} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => 4 + i * 4} />}
      <Countdown scene={scene} seconds={seconds} x={1440} y={480} tick={TICK} />
    </>
  );
};

// ---- Solution 1: count the primes ----

const TX = (k: number) => 120 + (k - 1) * 190; // tile left edge, k = 1..9
const TW = 140;

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const balls: React.ReactNode[] = [];
  const twos: [number, string, number][] = [[2, 'two has one', 1], [4, 'four has two', 2], [6, 'six has one', 1], [8, 'eight has three', 3]];
  twos.forEach(([k, ph, n]) => {
    const t = wf(scene, 1, ph, 2);
    range(n).forEach((j) => balls.push(<Ball key={`2-${k}-${j}`} x={TX(k) + TW / 2} y={310 + j * 68} p={2} s={pop(f, t + j * 5, fps)} />));
  });
  const threes: [number, string, number][] = [[3, 'three has one', 1], [6, 'six has one', 1], [9, 'nine has two', 2]];
  threes.forEach(([k, ph, n]) => {
    const t = wf(scene, 3, ph, 2);
    range(n).forEach((j) => balls.push(<Ball key={`3-${k}-${j}`} x={TX(k) + TW / 2} y={540 + j * 68} p={3} s={pop(f, t + j * 5, fps)} />));
  });
  const single = (k: number, p: number, t: number) => <Ball key={`${p}-${k}`} x={TX(k) + TW / 2} y={540} p={p} s={pop(f, t, fps)} />;
  return (
    <>
      {range(9).map((k) => (
        <Tile key={k} n={k + 1} x={TX(k + 1)} y={150} w={TW} start={8 + k * 3} />
      ))}
      <Stage>
        {balls}
        {single(5, 5, wf(scene, 4, 'five'))}
        {single(7, 7, wf(scene, 4, 'seven'))}
      </Stage>
      <Eq x={120} y={620} start={wf(scene, 2, 'one plus')} size={58} color={C.blue} tex="\text{twos: } 1 + 2 + 1 + 3" />
      <Eq x={120} y={620} start={wf(scene, 2, 'seven')} size={58} color={C.blue} tex="\phantom{\text{twos: } 1 + 2 + 1 + 3} = 7" />
      <Eq x={120} y={720} start={wf(scene, 3, 'nine has two', 2, 8)} size={58} color={SQC} tex="\text{threes: } 1 + 1 + 2" />
      <Eq x={120} y={720} start={wf(scene, 3, 'four threes')} size={58} color={SQC} tex="\phantom{\text{threes: } 1 + 1 + 2} = 4" />
      <Eq x={1000} y={720} start={wf(scene, 4, 'once')} size={58} tex="5 \text{ and } 7\text{: once each}" />
    </>
  );
};

// ---- sol1-even: why a square has even counts ----

const Even: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [2, 3, 2, 3];
  const L: [number, number][] = [[260, 360], [340, 360], [520, 360], [600, 360]];
  const R: [number, number][] = [[260, 360], [520, 360], [340, 360], [600, 360]];
  const bt = sq(scene, 0, 'two three two three', "that's");
  const m2 = ease(f, cue(scene, 1, 0.02), 24);
  const m3 = ease(f, wf(scene, 2, 'split'), 26);
  const mv = m2 * (1 - m3);
  const { fps } = useVideoConfig();
  const lab = 1 - ease(f, wf(scene, 2, 'if'), 10);
  const ringA = ease(f, bt[1] + 4, 10) * (1 - m2);
  const ringB = ease(f, bt[3] + 4, 10) * (1 - m2);
  const six = wf(scene, 0, 'six times six');
  return (
    <>
      <div style={{ opacity: 1 - ease(f, six - 12, 10) }}>
        <Text x={160} y={170} w={1400} size={60} weight={900} color={SQC} style={fadeUp(f, 4)}>What makes a square?</Text>
      </div>
      <Eq x={160} y={170} start={six} size={60} tex={`6 \\times 6 = (${tc('#3c83f6', '2')} \\cdot ${tc('#7b61ff', '3')}) \\times (${tc('#3c83f6', '2')} \\cdot ${tc('#7b61ff', '3')})`} />
      <Stage>
        <rect x={215} y={316} width={170} height={88} rx={44} fill="none" stroke={C.line} strokeWidth={5} opacity={ringA} />
        <rect x={475} y={316} width={170} height={88} rx={44} fill="none" stroke={C.line} strokeWidth={5} opacity={ringB} />
        <rect x={215} y={316} width={170} height={88} rx={44} fill="none" stroke={C.green} strokeWidth={6} opacity={m3} />
        <rect x={475} y={316} width={170} height={88} rx={44} fill="none" stroke={C.green} strokeWidth={6} opacity={m3} />
        {P.map((p, i) => (
          <Ball key={i} x={L[i][0] + (R[i][0] - L[i][0]) * mv} y={360} p={p} s={pop(f, bt[i], fps)} />
        ))}
        <text x={430} y={376} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={C.muted} opacity={m3}>
          ×
        </text>
      </Stage>
      <div style={{ opacity: lab }}>
        <Eq x={160} y={450} start={wf(scene, 1, 'two twos')} size={58} color={C.blue} tex="\text{twos: } 2 \text{ (even)}" />
        <Eq x={160} y={540} start={wf(scene, 1, 'two threes')} size={58} color={SQC} tex="\text{threes: } 2 \text{ (even)}" />
        <Text x={160} y={640} w={1500} size={52} weight={900} style={fadeUp(f, wf(scene, 1, 'squaring'))}>
          squaring doubles every count
        </Text>
      </div>
      <Text x={160} y={470} w={1400} size={56} weight={900} color={C.green} style={fadeUp(f, wf(scene, 2, 'half times half'))}>
        half × half = a square ✓
      </Text>
    </>
  );
};

// ---- sol1-cut ----

type PB = { p: number; x: number; y: number; to?: { x: number; y: number; at: number } };
const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const blue = (i: number): { x: number; y: number } => (i < 6 ? { x: 150 + (i >> 1) * 200 + (i & 1) * 84, y: 260 } : { x: 750, y: 260 });
  const pool: PB[] = [
    ...range(7).map((i): PB => ({ p: 2, ...blue(i), ...(i === 6 ? { to: { x: 1250, y: 330, at: wf(scene, 0, 'take out') } } : {}) })),
    ...range(4).map((j): PB => ({ p: 3, x: 150 + (j >> 1) * 200 + (j & 1) * 84, y: 420 })),
    { p: 5, x: 620, y: 420, to: { x: 1400, y: 330, at: wf(scene, 2, 'one five', 1) } },
    { p: 7, x: 740, y: 420, to: { x: 1550, y: 330, at: wf(scene, 2, 'one seven', 1) } },
  ];
  const ring = (x: number, y: number, col: string, o: number) => <rect x={x - 42} y={y - 42} width={168} height={84} rx={42} fill="none" stroke={col} strokeWidth={5} opacity={o} />;
  const t7 = wf(scene, 0, 'seven twos');
  const t4 = wf(scene, 1, 'four threes');
  const done = lineEnd(scene, 4);
  return (
    <>
      <Card x={1100} y={150} w={680} h={330} style={{ border: `5px dashed ${C.muted}`, boxSizing: 'border-box', ...fadeUp(f, 6) }}>
        <div style={{ position: 'absolute', left: 24, top: 8 }}>
          <Tex tex="n" size={60} />
        </div>
      </Card>
      <Stage>
        {range(3).map((k) => <g key={k}>{ring(150 + k * 200, 260, C.blue, ease(f, t7 + k * 8, 12))}</g>)}
        {range(2).map((k) => <g key={k}>{ring(150 + k * 200, 420, C.green, ease(f, t4 + k * 8, 12))}</g>)}
        {pool.map((b, i) => {
          const m = b.to ? ease(f, b.to.at, 16) : 0;
          return <Ball key={i} x={b.x + (b.to ? (b.to.x - b.x) * m : 0)} y={b.y + (b.to ? (b.to.y - b.y) * m : 0)} p={b.p} s={pop(f, 4 + i * 2, fps)} />;
        })}
      </Stage>
      <Text x={494} y={385} w={100} size={64} weight={900} color={C.green} style={fadeUp(f, t4 + 12)}>✓</Text>
      <Eq x={120} y={570} start={wf(scene, 3, 'two times five')} size={62} tex="n = 2 \times 5 \times 7" />
      <Eq x={120} y={570} start={wf(scene, 4, 'seventy')} size={62} color={C.green} tex="\phantom{n = 2 \times 5 \times 7} = 70" />
      <Text x={120} y={700} w={1500} size={52} weight={900} color={C.primary} style={fadeUp(f, wf(scene, 5, 'every'))}>
        An odd count must lose at least one.
      </Text>
      <Answer x={1650} y={680} value="C" chime={CHIME} start={done} />
      <Confetti x={1650} y={680} start={done} seed={7} />
    </>
  );
};

// ---- Solution 2: pair up the factors ----

const Box: React.FC<{ x: number; y: number; w: number; color: string; start: number; children?: React.ReactNode }> = ({ x, y, w, color, start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, borderRadius: 24, background: C.card, border: `5px solid ${color}`, boxSizing: 'border-box', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>{children}</div>;
};

const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [t1, t4, t9] = sq(scene, 1, 'one four nine');
  const tA = wf(scene, 1, 'two times eight');
  const t16 = wf(scene, 1, 'sixteen');
  const tB = wf(scene, 2, 'three times six');
  const t18 = wf(scene, 2, 'eighteen');
  const t92 = wf(scene, 2, 'nine times two');
  const tSp = wf(scene, 2, 'spare two', 1);
  const [t5, , t7] = sq(scene, 3, 'five and seven');
  const gone = fadeTo(f, wf(scene, 4, 'multiply'));
  const on = (t: number, col: string) => (f >= t ? col : C.line);
  const cols: Record<number, string> = {
    1: on(t1, C.green), 4: on(t4, C.green), 9: on(t9, C.green),
    2: on(tA, C.blue), 8: on(tA, C.blue), 3: on(tB, SQC), 6: on(tB, SQC),
    5: on(t5, C.amber), 7: on(t7, C.amber),
  };
  return (
    <>
      {range(9).map((k) => (
        <Tile key={k} n={k + 1} x={TX(k + 1)} y={150} w={TW} start={8 + k * 2} color={cols[k + 1] ?? C.line} />
      ))}
      <Box x={120} y={290} w={760} color={C.blue} start={tA - 4}>
        <Eq x={28} y={16} start={tA} tex="2 \times 8" />
        <Eq x={28} y={16} start={t16} tex="\phantom{2 \times 8} = 16" color={C.green} />
        <Text x={400} y={26} w={330} size={50} weight={900} color={C.green} style={fadeUp(f, wf(scene, 1, 'another square', 1))}>a square ✓</Text>
      </Box>
      <Box x={920} y={290} w={860} color={SQC} start={tB - 4}>
        <Eq x={28} y={16} start={tB} tex="3 \times 6" />
        <Eq x={28} y={16} start={t18} tex="\phantom{3 \times 6} = 18" />
        <Eq x={28} y={16} start={t92} tex="\phantom{3 \times 6 = 18} = 9 \times 2" color={SQC} />
      </Box>
      <Text x={120} y={450} w={260} size={52} weight={900} color={C.muted} style={fadeUp(f, tSp - 10)}>spares:</Text>
      <Stage>
        <Ball x={450} y={485} p={2} s={pop(f, tSp, fps)} />
        <Ball x={560} y={485} p={5} s={pop(f, t5, fps)} />
        <Ball x={670} y={485} p={7} s={pop(f, t7, fps)} />
      </Stage>
      <div style={{ opacity: gone }}>
        <Text x={760} y={450} w={1000} size={50} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 3, 'different'))}>different primes: no pairs</Text>
      </div>
      <Eq x={120} y={560} start={wf(scene, 4, 'multiply')} size={60} tex="2 \times 5 \times 7" />
      <Eq x={120} y={560} start={wf(scene, 4, 'seventy')} size={60} color={C.green} tex="\phantom{2 \times 5 \times 7} = 70 \;\checkmark" />
      <Eq x={120} y={650} start={wf(scene, 5, 'four')} size={58} tex="4 \times 9 \times 16 \times 9" />
      <Eq x={120} y={650} start={wf(scene, 5, 'seventy')} size={58} color={C.green} tex="\phantom{4 \times 9 \times 16 \times 9} = 72 \times 72" />
      <Eq x={940} y={650} start={wf(scene, 5, 'make')} size={56} color={C.muted} tex="(2 \times 3 \times 4 \times 3 = 72)" />
      <Text x={120} y={752} w={1600} size={50} weight={900} color={C.primary} style={fadeUp(f, wf(scene, 6, 'small'))}>
        Small factors? Pair them by eye.
      </Text>
    </>
  );
};

// ---- traps ----

type TrapCard = { v: string; letter: string; fac: string; left: string; note: string; line: number; at: [string, string, string, string] };
// at = spoken phrase for: the red mark, the factors, what is left, the note
const TRAPS: TrapCard[] = [
  { v: '14', letter: 'A', fac: '2 \\!\\times\\! 7', left: '2^6 \\times 3^4 \\times 5', note: 'a lone 5 is left', line: 0, at: ['fourteen', 'a two', 'but', 'five'] },
  { v: '35', letter: 'B', fac: '5 \\!\\times\\! 7', left: '2^7 \\times 3^4', note: 'seven 2s: odd', line: 1, at: ['thirty five', 'five and', 'but', 'seven twos'] },
  { v: '105', letter: 'D', fac: '3 \\!\\times\\! 5 \\!\\times\\! 7', left: '2^7 \\times 3^3', note: 'odd counts left', line: 2, at: ['one hundred', 'takes out', 'now three', 'odd'] },
  { v: '210', letter: 'E', fac: '2 \\!\\times\\! 3 \\!\\times\\! 5 \\!\\times\\! 7', left: '2^6 \\times 3^3', note: 'three 3s: odd', line: 3, at: ['two hundred', 'also', 'a three', 'a three'] },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 150, display: 'flex', gap: 14 }}>
        {TRAPS.map((c, i) => {
          const [at0, tFac, tLeft, tSaid] = c.at.map((p) => wf(scene, c.line, p));
          const tNote = Math.max(tSaid, tLeft + 14);
          const shown = f >= at0;
          return (
            <div key={c.v} style={{ width: 440, ...fadeUp(f, 6 + i * 5, 12) }}>
              <div style={{ height: 570, background: C.card, borderRadius: 28, border: `6px solid ${shown ? C.red : 'transparent'}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', position: 'relative' }}>
                <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 8 }}>{c.letter}</div>
                <div style={{ height: 90, display: 'flex', alignItems: 'center' }}>
                  <Tex tex={c.v} size={70} color={shown ? C.red : C.ink} />
                </div>
                <div style={{ ...fadeUp(f, tFac, 10), whiteSpace: 'nowrap', marginTop: 4 }}>
                  <Tex tex={c.fac} size={56} color={C.muted} />
                </div>
                <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 18, ...fadeUp(f, tLeft, 10) }}>left of 9!</div>
                <div style={{ whiteSpace: 'nowrap', marginTop: 6, ...fadeUp(f, tLeft + 4, 10) }}>
                  <Tex tex={c.left} size={56} color={SQC} />
                </div>
                <div style={{ marginTop: 14, fontSize: 48, fontWeight: 900, color: C.red, textAlign: 'center', lineHeight: 1.1, padding: '0 14px', ...fadeUp(f, tNote) }}>{c.note}</div>
                {shown && <div style={{ position: 'absolute', top: -26, right: -8, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>}
              </div>
            </div>
          );
        })}
      </div>
      <Text x={70} y={750} w={1780} size={52} weight={900} color={C.primary} align="center" style={{ left: 70, ...fadeUp(f, wf(scene, 4, 'only')) }}>
        Only touch a prime with an odd count.
      </Text>
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={120} y={150} start={wf(scene, 0, 'eleven')} size={80} tex="11! =" />
      {range(11).map((k) => (
        <Tile key={k} n={k + 1} x={410 + k * 130} y={160} w={90} h={90} size={50} start={cue(scene, 0, 0.05 + k * 0.07)} color={k > 8 ? C.primary : C.line} />
      ))}
      {range(10).map((k) => (
        <Times key={k} x={410 + k * 130 + 96} y={172} start={cue(scene, 0, 0.12 + k * 0.07)} />
      ))}
      <div style={{ position: 'absolute', left: 160, top: 360, width: 1600, background: C.card, borderRadius: 32, padding: '40px 60px', fontSize: 58, fontWeight: 600, lineHeight: 1.6, boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, cue(scene, 1, 0)) }}>
        Smallest positive integer <Tex tex="n" size={62} /> such that <Mark on={wf(scene, 1, 'eleven factorial')}><Tex tex="\dfrac{11!}{n}" size={66} /> is a perfect square</Mark>?
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tilesOut = fadeTo(f, wf(scene, 2, 'the'));
  const tFive = wf(scene, 2, 'five', 0, 12); // after the tiles have faded out
  const tPair = wf(scene, 2, 'partner');
  const parts = [['eight twos', '11! = 2^8'], ['four threes', '\\times 3^4'], ['two fives', '\\times 5^2'], ['one seven', '\\times 7'], ['one eleven', '\\times 11']];
  const done = wf(scene, 4, 'seventy seven', 1, 30);
  return (
    <>
      {parts.map(([ph, tex], k) => (
        <Eq key={tex} x={120} y={150} start={wf(scene, 1, ph)} size={64} tex={`\\phantom{${parts.slice(0, k).map((q) => q[1]).join(' ')}} ${tex}`} />
      ))}
      <div style={{ opacity: tilesOut }}>
        <Tile n={10} x={200} y={290} w={150} start={wf(scene, 0, 'ten')} color={C.primary} />
        <Tile n={11} x={520} y={290} w={150} start={wf(scene, 0, 'eleven')} color={C.primary} />
        <Text x={720} y={380} w={600} size={50} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 0, 'new prime'))}>new prime!</Text>
        <Eq x={200} y={540} start={wf(scene, 0, 'two times five')} size={58} tex="10 = 2 \times 5" />
      </div>
      <Stage>
        <g opacity={tilesOut}>
          <Ball x={240} y={460} p={2} s={pop(f, wf(scene, 0, 'one more two', 2), fps)} />
          <Ball x={310} y={460} p={5} s={pop(f, wf(scene, 0, 'one more five', 2), fps)} />
          <Ball x={595} y={460} p={11} s={pop(f, wf(scene, 0, 'new prime', 1), fps)} />
        </g>
        <rect x={218} y={430} width={170} height={88} rx={44} fill="none" stroke={C.green} strokeWidth={6} opacity={ease(f, tPair + 6, 12)} />
        <Ball x={260} y={474} p={5} s={pop(f, tFive, fps)} />
        <Ball x={344} y={474} p={5} s={pop(f, tPair, fps)} />
        <Ball x={600} y={474} p={7} s={pop(f, wf(scene, 2, 'seven'), fps)} />
        <Ball x={710} y={474} p={11} s={pop(f, wf(scene, 2, 'eleven'), fps)} />
      </Stage>
      <Eq x={120} y={620} start={wf(scene, 3, 'seven times eleven')} size={64} tex="n = 7 \times 11" />
      <Eq x={120} y={620} start={wf(scene, 4, 'seventy')} size={64} color={C.green} tex="\phantom{n = 7 \times 11} = 77" />
      <Answer x={1500} y={620} value="✓" chime={CHIME} start={done} />
      <Confetti x={1500} y={620} start={done} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const signAt = cue(scene, 2, 0.55);
  const cardOut = fadeTo(f, signAt);
  const gone = ease(f, wf(scene, 1, 'divide'), 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, height: 520, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 36, fontSize: 48, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 125, width: 1460, fontSize: 52, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, cue(scene, 0, 0.1)) }}>
          A perfect square uses an even number of each prime.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 385, width: 1460, fontSize: 50, fontWeight: 900, color: SQC, ...fadeUp(f, cue(scene, 1, 0.1)) }}>
          Odd count? Divide out one copy.
        </div>
      </div>
      <Stage>
        <g opacity={cardOut}>
          <Balls ps={[2, 2, 2, 2, 2, 2]} x={300} y={455} r={34} gap={96} start={cue(scene, 0, 0.3)} stagger={3} group={2} groupAt={wf(scene, 0, 'even')} />
          <g opacity={1 - gone}>
            <Balls ps={[2]} x={300 + 6 * 96} y={455} r={34} gap={96} start={cue(scene, 1, 0.05)} stagger={4} />
          </g>
        </g>
      </Stage>
      <SignOff start={signAt} text="Go even out a big number!" />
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
      Smallest positive integer <Tex tex="n" size={60} /> so that <Tex tex="\dfrac{9!}{n}" size={64} color={SQC} /> is a perfect square?
    </>,
    true,
  ),
  'sol1-primes': Primes,
  'sol1-even': Even,
  'sol1-cut': Cut,
  sol2: Second,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    5,
    <>
      Smallest positive integer <Tex tex="n" size={60} /> so that <Tex tex="\dfrac{11!}{n}" size={64} color={SQC} /> is a perfect square?
    </>,
  ),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-nine-factorial-square-cut-thumb`): tiles 1..9 around an empty square frame with "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What has', <span key="g" style={{ color: C.red }}>to go?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {[3, 7, 1, 9, 5].map((n, k) => (
          <div key={n} style={{ width: 80, height: 92, borderRadius: 14, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `rotate(${(k - 2) * 5}deg)` }}>{n}</div>
        ))}
      </div>
      <svg width={260} height={260} viewBox="0 0 260 260">
        <rect x={10} y={10} width={240} height={240} rx={18} fill="none" stroke={SQC} strokeWidth={10} strokeDasharray="26 16" />
        <text x={130} y={180} fontFamily={NUNITO} fontWeight={900} fontSize={140} fill={SQC} textAnchor="middle">?</text>
      </svg>
      <div style={{ display: 'flex', gap: 8 }}>
        {[8, 2, 6, 4].map((n, k) => (
          <div key={n} style={{ width: 80, height: 92, borderRadius: 14, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `rotate(${(1.5 - k) * 6}deg)` }}>{n}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);
