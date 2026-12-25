import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-six-flips-no-triple';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json). Throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return s.lines[i].from + ws[ws.length - 1][1] + 16;
};

/** Frame where the voice of line i actually stops (words.json `:segs`). */
const spokenEnd = (s: Scene, i: number) => {
  const segs = (WORDS as unknown as Record<string, [number, number][]>)[`${s.id}:${i}:segs`];
  return s.lines[i].from + segs[segs.length - 1][1];
};

// Coins: heads = amber "H", tails = blue "T". Streak blocks: single = green, double = violet.
const SIDE: Record<string, string> = { H: C.amber, T: C.blue, '?': C.muted };
const SINGLE = C.primary;
const DOUBLE = C.violet;

// ---------- small building blocks ----------

/** One coin, centred at (x, y). `ring` draws a green outline (a newly added flip). */
export const Coin: React.FC<{ x: number; y: number; side: string; r?: number; s?: number; ring?: string; dim?: number }> = ({ x, y, side, r = 40, s = 1, ring, dim = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={dim}>
      {ring && <circle r={r + 9} fill="none" stroke={ring} strokeWidth={6} />}
      <circle r={r} fill={SIDE[side]} />
      <circle r={r * 0.8} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={Math.max(2, r * 0.07)} />
      <text y={r * 0.05} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.05} fill="#fff" textAnchor="middle" dominantBaseline="middle">
        {side}
      </text>
    </g>
  );

/** A string of coins left to right from x (centre of the first coin). Coins pop in from `start`, `stagger` frames apart. */
export const Coins: React.FC<{ s: string; x: number; y: number; r?: number; gap?: number; start?: number; stagger?: number; ringFrom?: number; ring?: string; opacity?: number }> = ({
  s, x, y, r = 40, gap, start, stagger = 4, ringFrom = 99, ring = C.green, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = gap ?? r * 2.4;
  if (opacity <= 0) return null;
  return (
    <g opacity={opacity}>
      {s.split('').map((c, i) => (
        <Coin key={i} x={x + i * step} y={y} side={c} r={r} s={start === undefined ? 1 : pop(f, start + i * stagger, fps)} ring={i >= ringFrom ? ring : undefined} />
      ))}
    </g>
  );
};

/** Rounded box behind coins i..j (inclusive) of a Coins row. */
export const RunBox: React.FC<{ x: number; y: number; r: number; gap: number; i: number; j: number; color: string; opacity: number; fill?: number }> = ({ x, y, r, gap, i, j, color, opacity, fill = 0.12 }) =>
  opacity <= 0 ? null : (
    <rect x={x + i * gap - r - 12} y={y - r - 12} width={(j - i) * gap + 2 * r + 24} height={2 * r + 24} rx={r + 12} fill={color} fillOpacity={fill} stroke={color} strokeWidth={6} opacity={opacity} />
  );

/** A block pattern: lengths like [2, 1, 2]; each unit is `unit` px wide. */
const Blocks: React.FC<{ pat: number[]; x: number; y: number; unit: number; h?: number; opacity?: number; labels?: boolean; grow?: number }> = ({ pat, x, y, unit, h = 56, opacity = 1, labels = true, grow = 1 }) => {
  if (opacity <= 0) return null;
  let cx = x;
  return (
    <g opacity={opacity}>
      {pat.map((L, i) => {
        const left = cx;
        cx += L * unit;
        const show = Math.max(0, Math.min(1, grow * pat.length - i));
        if (show <= 0) return null;
        const color = L === 1 ? SINGLE : DOUBLE;
        return (
          <g key={i} opacity={show}>
            <rect x={left + 4} y={y} width={L * unit - 8} height={h} rx={14} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={5} />
            {labels && (
              <text x={left + (L * unit) / 2} y={y + h / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, h * 0.7)} fill={color} textAnchor="middle" dominantBaseline="middle">
                {L}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

const Label: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle">
      {text}
    </text>
  );

const Cross: React.FC<{ x: number; y: number; size?: number; opacity: number }> = ({ x, y, size = 50, opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={C.red} strokeWidth={12} strokeLinecap="round">
      <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
      <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
    </g>
  );

/** A maths line placed absolutely. */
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

/** Every way to place k doubles among n blocks (lexicographic). */
const placements = (n: number, k: number): number[][] => {
  if (k === 0) return [Array(n).fill(1)];
  if (n < k) return [];
  const withD = placements(n - 1, k - 1).map((p) => [2, ...p]);
  const withS = n > k ? placements(n - 1, k).map((p) => [1, ...p]) : [];
  return [...withD, ...withS];
};


// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = 190;
  const x0 = 960 - 2.5 * G;
  const from = wf(scene, 0, 'no three alike');
  const box = ease(f, from, 8);
  const k = Math.max(0, Math.min(3, Math.floor((f - from) / 14))); // window of three coins
  const t = f - from - k * 14;
  const shake = t >= 0 && t < 10 && f < from + 56 ? Math.sin(t * 2) * 8 : 0;
  return (
    <>
      <Text x={960} y={140} w={1500} size={110} weight={900} align="center" style={fadeUp(f, -12)}>
        No triple?
      </Text>
      <Stage>
        {range(6).map((i) => (
          <Coin key={i} x={x0 + i * G} y={470 - 90 * (1 - ease(f, i * 3 - 9, 12))} side="?" r={72} dim={ease(f, i * 3 - 9, 8)} />
        ))}
        <g transform={`translate(${shake} 0)`}>
          <RunBox x={x0} y={470} r={72} gap={G} i={k} j={k + 2} color={C.red} opacity={box} fill={0.08} />
          <Label x={x0 + (k + 1) * G} y={630} text="3 alike? no!" color={C.red} size={64} opacity={box} />
        </g>
      </Stage>
    </>
  );
};

export const CHOICES = ['\\dfrac{11}{32}', '\\dfrac{3}{8}', '\\dfrac{13}{32}', '\\dfrac{7}{16}', '\\dfrac{1}{2}'];

const chips = (f: number, pulse?: number) =>
  CHOICES.map((c, i) => {
    const t = pulse === undefined ? -1 : f - pulse - i * 5;
    return (
      <span key={c} style={{ display: 'inline-block', transform: `scale(${t > 0 && t < 14 ? 1 + 0.14 * Math.sin((t / 14) * Math.PI) : 1})` }}>
        <Tex tex={c} size={60} />
      </span>
    );
  });

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1130, background: C.card, borderRadius: 32, padding: '44px 52px', fontSize: 52, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A fair coin is <Mark on={wf(scene, 1, 'flipped')}>flipped 6 times</Mark>. What is the probability that{' '}
        <Mark on={wf(scene, 2, 'never')}>the same side never comes up three times in a row</Mark>?
      </div>
      <Choices x={100} y={620} items={chips(f, wf(scene, 3, 'choices'))} start={(i) => 12 + i * 6} />
      <Stage>
        <Coin x={1460} y={330} side="H" r={90} s={ease(f, 10, 14)} />
        <Coin x={1700} y={330} side="T" r={90} s={ease(f, 16, 14)} />
        <Label x={1460} y={470} text="heads" color={C.amber} opacity={ease(f, 20, 10)} />
        <Label x={1700} y={470} text="tails" color={C.blue} opacity={ease(f, 24, 10)} />
      </Stage>
    </>
  );
};

const GOOD = 'HTTHHT';
const BAD_H = 'THHHTT';
const BAD_T = 'HTTTHH';

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = 40;
  const G = 104;
  const X = 170;
  const good = at(scene, 1, 0.02);
  const badH = at(scene, 2, 0.02);
  const badT = at(scene, 3, 0.02);
  return (
    <>
      <Text x={120} y={150} w={400} size={52} weight={800} style={fadeUp(f, at(scene, 0, 0.02))}>Each flip:</Text>
      <Stage>
        <Coin x={420} y={184} side="H" r={40} s={ease(f, wf(scene, 0, 'doubles'), 12)} />
        <Label x={500} y={186} text="or" color={C.muted} opacity={ease(f, wf(scene, 0, 'doubles'), 10)} />
        <Coin x={580} y={184} side="T" r={40} s={ease(f, wf(scene, 0, 'doubles') + 6, 12)} />

        <Coins s={GOOD} x={X} y={420} r={R} gap={G} start={good} stagger={3} />
        <Coins s={BAD_H} x={X} y={560} r={R} gap={G} start={badH} stagger={3} />
        <RunBox x={X} y={560} r={R} gap={G} i={1} j={3} color={C.red} opacity={ease(f, wf(scene, 2, 'three heads'), 10)} fill={0.08} />
        <Coins s={BAD_T} x={X} y={700} r={R} gap={G} start={badT} stagger={3} />
        <RunBox x={X} y={700} r={R} gap={G} i={1} j={3} color={C.red} opacity={ease(f, wf(scene, 3, 'in a row'), 10)} fill={0.08} />
      </Stage>
      <Eq x={680} y={150} start={wf(scene, 0, 'six flips')} size={60} tex="2 \times 2 \times 2 \times 2 \times 2 \times 2" />
      <Eq x={1390} y={150} start={wf(scene, 0, 'sixty four')} size={60} color={C.primary} tex="= 64" />
      <Text x={860} y={388} w={500} size={52} weight={900} color={C.green} style={fadeUp(f, wf(scene, 1, 'good'))}>✓ good</Text>
      <Text x={860} y={528} w={500} size={52} weight={900} color={C.red} style={fadeUp(f, wf(scene, 2, 'bad'))}>✗ 3 heads</Text>
      <Text x={860} y={668} w={500} size={52} weight={900} color={C.red} style={fadeUp(f, wf(scene, 3, 'bad'))}>✗ 3 tails</Text>
      <Card x={1170} y={440} w={710} h={220} style={fadeUp(f, wf(scene, 4, 'count'))}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center' }}>
          <Tex tex="P = \dfrac{\text{good outcomes}}{64}" size={60} />
        </div>
      </Card>
      <Text x={1170} y={350} w={710} size={48} weight={800} color={C.muted} align="left" style={fadeUp(f, wf(scene, 4, 'equally'))}>
        all equally likely
      </Text>
    </>
  );
};

const makePause = (n: number, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const gap = 100;
  return (
    <>
      <Card x={110} y={140} w={1090} h={440} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 50, right: 50, top: 40, fontSize: 52, fontWeight: 700, lineHeight: 1.45 }}>
          A fair coin is flipped <b style={{ color: C.primary }}>{n} times</b>. What is the probability that the same side <b>never</b> comes up three times in a row?
        </div>
      </Card>
      <Stage>
        <Coins s={'?'.repeat(n)} x={655 - ((n - 1) * gap) / 2} y={505} r={38} gap={gap} start={6} stagger={3} />
      </Stage>
      {choices && <Choices x={110} y={625} items={chips(f)} start={(i) => 4 + i * 3} />}
      <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
    </>
  );
};

// ---- Solution 1: build it flip by flip ----

const SMALL = 30;
const SG = 70; // coin spacing for small strings

const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = wf(scene, 3, 'with one flip');
  const L2 = wf(scene, 3, 'with two flips');
  const singles: [string, string][] = [['HH', 'T'], ['HT', 'H'], ['TH', 'T'], ['TT', 'H']];
  const doubles: [string, string][] = [['H', 'TT'], ['T', 'HH']];
  const sx = (i: number) => 160 + (i % 2) * 270;
  const sy = (i: number) => 610 + Math.floor(i / 2) * 100;
  const dx = 830;
  const streakOut = fadeTo(f, at(scene, 4), 0.35);
  const why = ease(f, at(scene, 5, 0.1), 12) * fadeTo(f, at(scene, 6));
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={{ fontSize: 48, ...fadeUp(f, at(scene, 0, 0.3)) }}>Start small</Pill>
      {/* streak definition, top right */}
      <Stage>
        <g opacity={streakOut}>
          <RunBox x={1220} y={190} r={30} gap={92} i={0} j={1} color={DOUBLE} opacity={ease(f, at(scene, 1, 0.4), 10)} />
          <RunBox x={1220} y={190} r={30} gap={92} i={2} j={2} color={SINGLE} opacity={ease(f, at(scene, 2, 0.6), 10)} />
          <RunBox x={1220} y={190} r={30} gap={92} i={3} j={4} color={DOUBLE} opacity={ease(f, at(scene, 2, 0.6), 10)} />
          <Coins s="HHTHH" x={1220} y={190} r={30} gap={92} start={at(scene, 1, 0.02)} stagger={2} />
        </g>
      </Stage>
      <Text x={1190} y={235} w={690} size={48} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 1, 0.5)), opacity: ease(f, at(scene, 1, 0.5)) * streakOut }}>
        a <span style={{ color: DOUBLE }}>streak</span> of 2 heads
      </Text>
      <Text x={1190} y={305} w={690} size={48} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 2, 0.1)), opacity: ease(f, at(scene, 2, 0.1)) * streakOut }}>
        string = one outcome
      </Text>
      <Text x={1190} y={375} w={690} size={48} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 2, 0.55)), opacity: ease(f, at(scene, 2, 0.55)) * streakOut }}>
        good: streaks of <span style={{ color: SINGLE }}>1</span> or <span style={{ color: DOUBLE }}>2</span> only
      </Text>

      {/* 1 flip and 2 flips */}
      <Text x={120} y={258} w={250} size={48} weight={800} style={fadeUp(f, L1)}>1 flip:</Text>
      <Text x={120} y={358} w={250} size={48} weight={800} style={fadeUp(f, L2)}>2 flips:</Text>
      <Stage>
        <Coins s="H" x={340} y={290} r={SMALL} start={L1 + 4} />
        <Coins s="T" x={420} y={290} r={SMALL} start={L1 + 8} />
        {['HH', 'HT', 'TH', 'TT'].map((s, i) => (
          <Coins key={s} s={s} x={340 + i * 170} y={390} r={SMALL} gap={SG} start={L2 + 4 + i * 4} />
        ))}
      </Stage>
      <Text x={530} y={250} w={200} size={60} weight={900} color={C.primary} style={fadeUp(f, wf(scene, 3, 'two good'))}>= 2</Text>
      <Text x={1010} y={350} w={200} size={60} weight={900} color={C.primary} style={fadeUp(f, wf(scene, 3, 'all four'))}>= 4</Text>

      {/* 3 flips */}
      <Text x={120} y={440} w={700} size={48} weight={800} style={fadeUp(f, at(scene, 4, 0.02))}>3 flips: how does it end?</Text>
      <Text x={130} y={503} w={560} size={48} weight={800} color={SINGLE} style={fadeUp(f, at(scene, 4, 0.3))}>end with a single</Text>
      <Text x={dx - 40} y={503} w={560} size={48} weight={800} color={DOUBLE} style={fadeUp(f, at(scene, 6, 0.1))}>end with a double</Text>
      <Stage>
        {singles.map(([a, b], i) => (
          <Coins key={i} s={a + b} x={sx(i)} y={sy(i)} r={SMALL} gap={SG} ringFrom={2} ring={SINGLE} start={at(scene, 4, 0.5) + i * 8} stagger={2} />
        ))}
        {doubles.map(([a, b], i) => (
          <Coins key={i} s={a + b} x={dx} y={sy(i * 2)} r={SMALL} gap={SG} ringFrom={1} ring={DOUBLE} start={at(scene, 6, 0.45) + i * 8} stagger={2} />
        ))}
        {/* why the new flip must be the other side */}
        <g opacity={why}>
          <Coins s="HHH" x={1300} y={620} r={SMALL} gap={SG} ringFrom={2} ring={C.red} />
          <RunBox x={1300} y={620} r={SMALL} gap={SG} i={0} j={2} color={C.red} opacity={1} fill={0.06} />
        </g>
      </Stage>
      <Text x={1190} y={503} w={690} size={48} weight={800} color={C.red} style={{ opacity: why }}>same side? the streak grows</Text>
      <Text x={680} y={615} w={120} size={64} weight={900} color={SINGLE} style={fadeUp(f, at(scene, 4, 0.9))}>4</Text>
      <Text x={1080} y={615} w={120} size={64} weight={900} color={DOUBLE} style={fadeUp(f, at(scene, 6, 0.85))}>2</Text>
      <Eq x={1260} y={520} start={at(scene, 7, 0.05)} size={72} color={C.green} tex="4 + 2 = 6" />
      <Stage>
        <g opacity={ease(f, wf(scene, 7, 'only'), 12)}>
          <Label x={1260} y={670} text="missing:" size={48} color={C.muted} anchor="start" />
          {['HHH', 'TTT'].map((s, k) => {
            const x = 1300 + k * 280;
            return (
              <g key={s}>
                <Coins s={s} x={x} y={750} r={SMALL} gap={SG} />
                <line x1={x - SMALL - 14} y1={750} x2={x + 2 * SG + SMALL + 14} y2={750} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      </Stage>
    </>
  );
};


export const COUNTS = [2, 4, 6, 10, 16, 26];

/** Table of counts: one cell per number of flips. */
const TableRow: React.FC<{ x: number; y: number; cw: number; values: number[]; shows: number[]; hi?: number; label: string; header?: boolean }> = ({ x, y, cw, values, shows, hi = -1, label, header }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x - 350, top: y, width: 325, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, shows[0], 10), whiteSpace: 'nowrap' }}>
        {label}
      </div>
      {values.map((v, i) => {
        const p = ease(f, shows[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * cw, top: y, width: cw - 14, height: 100, borderRadius: 18, background: header ? 'transparent' : i === hi ? C.primarySoft : C.card, border: header ? 'none' : `4px solid ${i === hi ? C.primary : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: header ? 52 : 64, fontWeight: 900, color: header ? C.muted : C.ink, opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}>
            {v}
          </div>
        );
      })}
    </>
  );
};

/** Curved "+" arrows from cells i-2 and i-1 into cell i, drawn under the table. */
const AddArcs: React.FC<{ i: number; y: number; opacity: number; cw: number; x0: number }> = ({ i, y, opacity, cw, x0 }) => {
  if (opacity <= 0 || i < 2) return null;
  const cx = (k: number) => x0 + k * cw + (cw - 12) / 2;
  const arc = (a: number, b: number, depth: number) => `M ${cx(a)} ${y} Q ${(cx(a) + cx(b)) / 2} ${y + depth} ${cx(b) - 8} ${y + 6}`;
  return (
    <g opacity={opacity} fill="none" stroke={C.primary} strokeWidth={5} strokeLinecap="round">
      <path d={arc(i - 2, i, 110)} />
      <path d={arc(i - 1, i, 60)} />
      <path d={`M ${cx(i) - 26} ${y + 22} L ${cx(i) - 8} ${y + 6} L ${cx(i) + 4} ${y + 30}`} />
    </g>
  );
};


const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cw = 220;
  const x0 = 460;
  const s10 = wf(scene, 1, 'ten');
  const s16 = wf(scene, 1, 'sixteen');
  const s26 = wf(scene, 2, 'twenty six');
  const shows = [0, 0, 0, s10, s16, s26];
  const cur = f >= s26 ? 5 : f >= s16 ? 4 : f >= s10 ? 3 : -1;
  const sums = ['4 + 6 = 10', '6 + 10 = 16', '10 + 16 = 26'];
  const sumOn = cur >= 3 && f < at(scene, 3);
  const done = lineEnd(scene, 4);
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={{ fontSize: 48, ...fadeUp(f, at(scene, 0, 0.1)) }}>Same rule, every length</Pill>
      <TableRow x={x0} y={240} cw={cw} values={range(6).map((i) => i + 1)} shows={range(6).map(() => 0)} header label="flips" />
      <TableRow x={x0} y={340} cw={cw} values={COUNTS} shows={shows} hi={f >= at(scene, 3) ? 5 : cur} label="good strings" />
      <Stage>
        <AddArcs i={cur} y={450} opacity={sumOn ? 1 : 0} cw={cw} x0={x0} />
      </Stage>
      {sumOn && (
        <div style={{ position: 'absolute', left: Math.min(x0 + cur * cw + 100, 1560) - 300, top: 590, width: 600, textAlign: 'center' }}>
          <Tex tex={sums[cur - 3]} size={64} color={C.primary} />
        </div>
      )}
      <Text x={960} y={720} w={1600} size={52} weight={800} align="center" color={C.muted} style={{ ...fadeUp(f, wf(scene, 0, 'add')), opacity: ease(f, wf(scene, 0, 'add')) * fadeTo(f, at(scene, 3)) }}>
        add the last two counts
      </Text>
      <Eq x={420} y={560} start={wf(scene, 3, 'twenty six')} size={80} tex="P = \dfrac{26}{64}" />
      <Text x={420} y={772} w={400} size={52} weight={900} color={C.primary} style={fadeUp(f, wf(scene, 3, 'divide'))}>÷ 2 and ÷ 2</Text>
      <Eq x={830} y={560} start={at(scene, 4, 0.02)} size={80} color={C.green} tex="= \dfrac{13}{32}" />
      <Eq x={1190} y={600} start={done + 12} size={56} color={C.muted} tex="\approx 41\%" />
      <Answer x={1640} y={620} value="C" chime={CHIME} start={done} />
      <Confetti x={1640} y={620} start={done} seed={7} />
    </>
  );
};

// ---- Solution 2: cut it into streaks ----

const EX = 'HHTHHT';
const EXPAT = [2, 1, 2, 1];
const RUNS: [number, number][] = [[0, 1], [2, 2], [3, 4], [5, 5]];
const EG = 140;
const EX0 = 960 - 2.5 * EG;

const Streaks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const runAt = [wf(scene, 1, 'double'), wf(scene, 1, 'single'), wf(scene, 1, 'double', 1), wf(scene, 1, 'single', 1)];
  const back = at(scene, 2);
  const refill = wf(scene, 3, 'sides');
  const boxOn = (k: number) => ease(f, runAt[k], 10) * (f < back ? 1 : f < refill + k * 14 ? fadeTo(f, back, 0, 10) : 1);
  const coinsOut = f < back ? 1 : fadeTo(f, back, 0, 10);
  return (
    <>
      <Pill x={120} y={140} color={C.violet} style={{ fontSize: 48, ...fadeUp(f, at(scene, 0, 0.1)) }}>Cut it into streaks</Pill>
      <Stage>
        {RUNS.map(([i, j], k) => (
          <RunBox key={k} x={EX0} y={318} r={54} gap={EG} i={i} j={j} color={i === j ? SINGLE : DOUBLE} opacity={boxOn(k)} />
        ))}
        {f < refill && <Coins s={EX} x={EX0} y={318} r={54} gap={EG} start={at(scene, 0, 0.3)} stagger={3} opacity={coinsOut} />}
        {/* going backwards: refill the coins block by block, sides taking turns */}
        {f >= refill &&
          RUNS.map(([i, j], k) => <Coins key={k} s={EX.slice(i, j + 1)} x={EX0 + i * EG} y={318} r={54} gap={EG} start={refill + k * 14} stagger={3} />)}
        <Blocks pat={EXPAT} x={EX0 - EG / 2} y={430} unit={EG} h={80} grow={ease(f, wf(scene, 1, 'blocks'), 24)} />
      </Stage>
      <Eq x={EX0 + 0.7 * EG} y={532} start={wf(scene, 1, 'all six')} size={64} tex="2 + 1 + 2 + 1 = 6" />
      <div style={{ position: 'absolute', left: 120, top: 640, display: 'flex', gap: 24, alignItems: 'center', fontSize: 52, fontWeight: 800, ...fadeUp(f, wf(scene, 2, 'first side')) }}>
        first side:
        <svg width={90} height={90} viewBox="-45 -45 90 90">
          <Coin x={0} y={0} side="H" r={40} />
        </svg>
      </div>
      <Text x={640} y={655} w={1200} size={52} weight={800} color={C.primary} style={fadeUp(f, wf(scene, 3, 'whole'))}>
        Sides take turns → only one string fits!
      </Text>
      <Eq x={640} y={750} start={wf(scene, 4, 'double')} size={56} tex="\text{good strings} = 2 \times \text{block patterns}" />
    </>
  );
};

const UNIT = 100;
const BX = 440;
const ROWY = [180, 320, 460, 620];

const BlocksScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowAt = [at(scene, 0, 0.05), at(scene, 1, 0.02), at(scene, 2, 0.02), at(scene, 4, 0.02)];
  const cycle: [number, number][] = [[0, 1], [wf(scene, 1, 'can go'), lineEnd(scene, 1)], [wf(scene, 2, 'pick'), wf(scene, 2, 'twelve')], [0, 1]];
  const RX = BX + 6 * UNIT + 40;
  return (
    <>
      <Stage>
        {ROWY.map((y, k) => {
          const all = placements(6 - k, k);
          const [s, e] = cycle[k];
          const i = all.length === 1 || f < s ? 0 : Math.min(all.length - 1, Math.floor(((f - s) / Math.max(1, e - s)) * all.length));
          return <Blocks key={k} pat={all[i]} x={BX} y={y} unit={UNIT} h={72} opacity={ease(f, rowAt[k] + 8, 10)} />;
        })}
      </Stage>
      {ROWY.map((y, k) => (
        <div key={k} style={{ position: 'absolute', left: 100, top: y + 4, width: 320, fontSize: 48, fontWeight: 800, color: k === 0 ? SINGLE : DOUBLE, whiteSpace: 'nowrap', ...fadeUp(f, rowAt[k]) }}>
          {k === 0 ? 'no doubles' : k === 1 ? '1 double' : `${k} doubles`}
        </div>
      ))}
      <Eq x={RX} y={ROWY[0]} start={wf(scene, 0, 'one pattern')} size={60} tex="1" />
      <Eq x={RX} y={ROWY[1]} start={wf(scene, 1, 'five places')} size={60} tex="5" />
      <Eq x={RX} y={ROWY[2] - 22} start={wf(scene, 2, 'twelve')} size={56} tex="4 \times 3 = 12" />
      <Eq x={RX} y={ROWY[2] + 55} start={wf(scene, 3, 'six')} size={56} color={DOUBLE} tex="12 \div 2 = 6" />
      <Eq x={RX} y={ROWY[3]} start={wf(scene, 4, 'one pattern')} size={60} tex="1" />
      <Text x={1440} y={480} w={440} size={48} weight={800} color={C.muted} style={{ ...fadeUp(f, wf(scene, 3, 'twice')), opacity: ease(f, wf(scene, 3, 'twice')) * fadeTo(f, at(scene, 4)) }}>
        each pair twice
      </Text>
      <Card x={1420} y={180} w={440} h={450} style={fadeUp(f, wf(scene, 4, 'one plus'))}>
        <div style={{ position: 'absolute', left: 28, top: 36, whiteSpace: 'nowrap' }}>
          <Tex tex="1 + 5 + 6 + 1" size={56} />
        </div>
        <div style={{ position: 'absolute', left: 36, top: 126, ...fadeUp(f, wf(scene, 4, 'thirteen')) }}>
          <Tex tex="= 13" size={60} />
        </div>
        <div style={{ position: 'absolute', left: 36, top: 246, ...fadeUp(f, wf(scene, 5, 'twenty six')) }}>
          <Tex tex="13 \times 2 = 26" size={60} color={C.green} />
        </div>
        <div style={{ position: 'absolute', left: 36, top: 356, fontSize: 52, fontWeight: 900, color: C.green, ...fadeUp(f, wf(scene, 5, 'matches')) }}>✓ It matches!</div>
      </Card>
      <Pill x={440} y={750} color={C.primary} style={{ fontSize: 48, ...fadeUp(f, wf(scene, 6, 'table')) }}>Long strings? Use the table</Pill>
    </>
  );
};

// ---- traps ----

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wrongAt = [wf(scene, 2, 'choice a'), wf(scene, 1, 'choice b'), Infinity, wf(scene, 3, 'choice d'), wf(scene, 0, 'choice e')];
  const right = f >= spokenEnd(scene, 3) + 4;
  const NOTES = [['forgot', '2 patterns'], ['forgot', 'no doubles'], ['26 of 64', ''], ['all heads,', 'all tails'], ['just', 'guessed']];
  const active = f >= at(scene, 3) ? 3 : f >= at(scene, 2) ? 2 : f >= at(scene, 1) ? 1 : 0;
  const crossed = (y: number, pat: number[], x: number, start: number) => (
    <g opacity={ease(f, start, 10)}>
      <Blocks pat={pat} x={x} y={y} unit={90} h={72} />
      <line x1={x} y1={y + 36} x2={x + 540} y2={y + 36} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 95, top: 150, display: 'flex', gap: 30 }}>
        {CHOICES.map((c, i) => {
          const wrong = f >= wrongAt[i];
          const ok = i === 2 && right;
          const note = wrong ? ease(f, wrongAt[i] + 30, 10) : ok ? 1 : 0;
          return (
            <div key={c} style={{ width: 320, ...fadeUp(f, 4 + i * 4, 12) }}>
              <div style={{ height: 400, background: C.card, borderRadius: 28, border: `6px solid ${wrong ? C.red : ok ? C.green : 'transparent'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', position: 'relative' }}>
                <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 14 }}>{'ABCDE'[i]}</div>
                <div style={{ height: 190, display: 'flex', alignItems: 'center' }}>
                  <Tex tex={c} size={56} color={wrong ? C.red : ok ? C.green : C.ink} />
                </div>
                <div style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.2, opacity: note, color: ok ? C.green : C.ink, whiteSpace: 'nowrap' }}>
                  {NOTES[i][0]}
                  <br />
                  {NOTES[i][1]}
                </div>
                {(wrong || ok) && (
                  <div style={{ position: 'absolute', top: -26, right: -26, width: 64, height: 64, borderRadius: '50%', background: wrong ? C.red : C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {wrong ? '✗' : '✓'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {active === 0 && (
        <>
          <Stage>
            <g opacity={ease(f, wf(scene, 0, 'is what'), 12)}>
              <rect x={260} y={600} width={(1400 * 26) / 64} height={90} rx={16} fill={C.green} />
              <rect x={260 + (1400 * 26) / 64} y={600} width={(1400 * 38) / 64} height={90} rx={16} fill={C.red} />
              <Label x={260 + (1400 * 13) / 64} y={648} text="26 good" color="#fff" size={52} />
              <Label x={260 + (1400 * 45) / 64} y={648} text="38 bad" color="#fff" size={52} />
              <Label x={960} y={760} text="good and bad are not equal!" color={C.ink} size={52} />
            </g>
          </Stage>
        </>
      )}
      {active === 1 && (
        <>
          <Stage>{crossed(610, [1, 1, 1, 1, 1, 1], 200, wf(scene, 1, 'forgot'))}</Stage>
          <Eq x={880} y={610} start={wf(scene, 1, 'forgot') + 12} size={60} tex="12 \times 2 = 24" />
          <Eq x={1360} y={570} start={wf(scene, 1, 'forgot') + 30} size={64} color={C.red} tex="\dfrac{24}{64} = \dfrac{3}{8}" />
        </>
      )}
      {active === 2 && (
        <>
          <Stage>
            {crossed(570, [1, 1, 1, 1, 1, 1], 200, at(scene, 2, 0.1))}
            {crossed(690, [2, 2, 2], 200, wf(scene, 2, 'forgot'))}
          </Stage>
          <Eq x={880} y={620} start={wf(scene, 2, 'all doubles')} size={60} tex="11 \times 2 = 22" />
          <Eq x={1360} y={580} start={wf(scene, 2, 'all doubles') + 15} size={64} color={C.red} tex="\dfrac{22}{64} = \dfrac{11}{32}" />
        </>
      )}
      {active === 3 && (
        <>
          <Stage>
            <g opacity={ease(f, wf(scene, 3, 'let'), 10)}>
              <RunBox x={240} y={625} r={38} gap={90} i={0} j={5} color={C.red} opacity={1} />
              <Coins s="HHHHHH" x={240} y={625} r={38} gap={90} />
            </g>
            <g opacity={ease(f, wf(scene, 3, 'all tails'), 10)}>
              <RunBox x={240} y={750} r={38} gap={90} i={0} j={5} color={C.red} opacity={1} />
              <Coins s="TTTTTT" x={240} y={750} r={38} gap={90} />
            </g>
          </Stage>
          <Eq x={880} y={630} start={wf(scene, 3, 'all heads')} size={60} tex="26 + 2 = 28" />
          <Eq x={1360} y={590} start={wf(scene, 3, 'all tails')} size={64} color={C.red} tex="\dfrac{28}{64} = \dfrac{7}{16}" />
        </>
      )}
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = 140;
  return (
    <>
      <Pill x={120} y={170} color={C.violet} style={{ fontSize: 48, ...fadeUp(f, at(scene, 0, 0.05)) }}>Your turn!</Pill>
      <Text x={120} y={280} w={1600} size={64} weight={900} style={fadeUp(f, wf(scene, 0, 'flip'))}>
        Flip a fair coin <span style={{ color: C.primary }}>7 times</span>.
      </Text>
      <Text x={120} y={390} w={1600} size={52} weight={700} style={fadeUp(f, at(scene, 1, 0.05))}>
        What is the probability that the same side never comes up three times in a row?
      </Text>
      <Stage>
        <Coins s="???????" x={960 - 3 * G} y={660} r={52} gap={G} start={wf(scene, 0, 'seven')} stagger={3} />
      </Stage>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cw = 200;
  const x0 = 440;
  const s42 = wf(scene, 1, 'forty two');
  const done = spokenEnd(scene, 3);
  return (
    <>
      <TableRow x={x0} y={150} cw={cw} values={range(7).map((i) => i + 1)} shows={range(7).map(() => 0)} header label="flips" />
      <TableRow x={x0} y={250} cw={cw} values={[...COUNTS, 42]} shows={[0, 0, 0, 0, 0, 0, s42]} hi={f >= s42 ? 6 : -1} label="good strings" />
      <Stage>
        <AddArcs i={6} y={360} cw={cw} x0={x0} opacity={ease(f, at(scene, 1, 0.02), 10)} />
      </Stage>
      <Eq x={x0 + 6 * cw - 420} y={440} start={s42} size={60} color={C.primary} tex="16 + 26 = 42" />
      <Eq x={120} y={505} start={wf(scene, 2, 'hundred')} size={60} tex="\text{outcomes} = 2 \times 64 = 128" />
      <Eq x={120} y={640} start={wf(scene, 2, 'divide')} size={60} tex="P = \dfrac{42}{128}" />
      <Eq x={440} y={624} start={wf(scene, 3, 'twenty one')} size={72} color={C.green} tex="= \dfrac{21}{64}" />
      <Answer x={1750} y={660} value="✓" chime={CHIME} start={done} />
      <Confetti x={1750} y={660} start={done} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2));
  const RX = 340;
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, height: 660, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * out }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 52, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 130, width: 1460, fontSize: 58, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, at(scene, 0, 0.1)) }}>
          Cut each outcome into streaks. Count the patterns of streak lengths.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 550, width: 1460, fontSize: 52, fontWeight: 800, color: C.violet, ...fadeUp(f, at(scene, 1, 0.05)) }}>
          Then multiply by 2, for heads or tails first.
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, wf(scene, 0, 'patterns'), 14) * out}>
          {RUNS.map(([i, j], k) => (
            <RunBox key={k} x={RX} y={495} r={40} gap={110} i={i} j={j} color={i === j ? SINGLE : DOUBLE} opacity={1} />
          ))}
          <Coins s={EX} x={RX} y={495} r={40} gap={110} />
          <Blocks pat={EXPAT} x={RX - 55} y={570} unit={110} h={70} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1180, top: 480, opacity: ease(f, wf(scene, 1, 'two')) * out }}>
        <Tex tex="\times\, 2" size={110} color={C.violet} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy flipping!" />
      <Confetti x={960} y={380} start={wf(scene, 2, 'happy')} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(6, true),
  build: Build,
  table: Table,
  streaks: Streaks,
  blocks: BlocksScene,
  traps: Traps,
  variant: Variant,
  try2: makePause(7, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Dodge the', <span style={{ color: C.red }}>Streak?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Coins s="HH????" x={60} y={320} r={50} gap={112} />
    </svg>
  </ThumbFrame>
);
