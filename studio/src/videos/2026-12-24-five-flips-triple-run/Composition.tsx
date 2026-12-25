import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-five-flips-triple-run';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json); throws when absent. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const rows = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!rows || !s.lines[i]) throw new Error(`no line ${i} in ${s.id}`);
  const ws = rows.flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const line = (s: Scene, i: number, t = 0) => {
  if (!s.lines[i]) throw new Error(`no line ${i} in ${s.id}`);
  return at(s, i, t);
};

// Coins: heads = amber "H", tails = blue "T". Streak blocks: single = green, double = violet. Wanted long streak: green box.
const SIDE: Record<string, string> = { H: C.amber, T: C.blue, '?': C.muted, S: C.primary, '≠': C.violet };
const SINGLE = C.primary;
const DOUBLE = C.violet;

// ---------- building blocks ----------
const Coin: React.FC<{ x: number; y: number; side: string; r?: number; s?: number; sx?: number }> = ({ x, y, side, r = 48, s = 1, sx = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`}>
      <circle r={r} fill={SIDE[side]} />
      <circle r={r * 0.8} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={Math.max(2, r * 0.07)} />
      <text y={r * 0.05} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.08} fill="#fff" textAnchor="middle" dominantBaseline="middle">{side}</text>
    </g>
  );

const Coins: React.FC<{ s: string; x: number; y: number; r?: number; gap?: number; start?: number; stagger?: number; opacity?: number }> = ({ s, x, y, r = 48, gap, start, stagger = 4, opacity = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = gap ?? r * 2.4;
  if (opacity <= 0) return null;
  return (
    <g opacity={opacity}>
      {s.split('').map((c, i) => (
        <Coin key={i} x={x + i * step} y={y} side={c} r={r} s={start === undefined ? 1 : pop(f, start + i * stagger, fps)} />
      ))}
    </g>
  );
};

/** Rounded box behind coins i..j (inclusive) of a Coins row. */
const RunBox: React.FC<{ x: number; y: number; r: number; gap: number; i: number; j: number; color: string; opacity: number }> = ({ x, y, r, gap, i, j, color, opacity }) =>
  opacity <= 0 ? null : (
    <rect x={x + i * gap - r - 10} y={y - r - 10} width={(j - i) * gap + 2 * r + 20} height={2 * r + 20} rx={r + 10} fill={color} fillOpacity={0.12} stroke={color} strokeWidth={6} opacity={opacity} />
  );

/** A block pattern: lengths like [2, 1, 2]; each unit is `unit` px wide. */
const Blocks: React.FC<{ pat: number[]; x: number; y: number; unit: number; h?: number; opacity?: number }> = ({ pat, x, y, unit, h = 64, opacity = 1 }) => {
  if (opacity <= 0) return null;
  let cx = x;
  return (
    <g opacity={opacity}>
      {pat.map((L, i) => {
        const left = cx;
        cx += L * unit;
        const color = L === 1 ? SINGLE : DOUBLE;
        return (
          <g key={i}>
            <rect x={left + 4} y={y} width={L * unit - 8} height={h} rx={14} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={5} />
            <text x={left + (L * unit) / 2} y={y + h / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={color} textAnchor="middle" dominantBaseline="middle">{L}</text>
          </g>
        );
      })}
    </g>
  );
};

const Cross: React.FC<{ x1: number; x2: number; y: number; opacity: number }> = ({ x1, x2, y, opacity }) =>
  opacity <= 0 ? null : <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={opacity} />;

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = C.violet, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</div>
  );
};

/** KaTeX parts on one line, each appearing when spoken. */
const Parts: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number }> = ({ x, y, parts, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, alignItems: 'center', whiteSpace: 'nowrap' }}>
      {parts.map(([tex, start, color], i) => (
        <span key={i} style={{ display: 'inline-block', ...fadeUp(f, start, 8) }}>
          <Tex tex={tex} size={size} color={color ?? C.ink} />
        </span>
      ))}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

const CHOICES = ['\\dfrac{1}{4}', '\\dfrac{3}{8}', '\\dfrac{7}{16}', '\\dfrac{1}{2}', '\\dfrac{5}{8}'];

const ChoiceRow: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start + i * 5, 10), display: 'flex', alignItems: 'center', gap: 18, background: C.card, borderRadius: 18, padding: '18px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={60} />
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 960 - 2 * 190;
  return (
    <>
      <Text x={960} y={170} w={1500} size={96} weight={900} align="center" style={fadeUp(f, 0)}>Streak of 3?</Text>
      <Stage>
        <Coins s="?????" x={x0} y={480} r={76} gap={190} start={0} stagger={3} opacity={1} />
        <Coins s="HH" x={x0} y={480} r={76} gap={190} start={line(scene, 0, 0.3)} stagger={10} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1200, background: C.card, borderRadius: 32, padding: '40px 52px', fontSize: 56, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A fair coin is <Mark on={wf(scene, 0, 'flipped')}>flipped 5 times</Mark>. What is the probability that the same side comes up{' '}
        <Mark on={wf(scene, 1, 'at least')}>at least 3 times in a row</Mark> somewhere?
      </div>
      <ChoiceRow x={100} y={640} start={8} />
      <Stage>
        <Coin x={1480} y={340} side="H" r={90} s={ease(f, 10, 14)} />
        <Coin x={1710} y={340} side="T" r={90} s={ease(f, 16, 14)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1440, top: 500, textAlign: 'center', ...fadeUp(f, line(scene, 2)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 80, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = 46;
  const G = 112;
  const X = 190;
  const rows: [string, number, number, number, string][] = [
    ['THHHT', 355, wf(scene, 2, 'this outcome'), wf(scene, 2, 'three heads'), '✓ 3 heads'],
    ['HTTTH', 480, wf(scene, 2, 'three tails'), wf(scene, 2, 'just as good'), '✓ 3 tails'],
    ['THHHH', 605, wf(scene, 3, 'longer streaks'), wf(scene, 3, 'four in a row'), '✓ 4 in a row'],
    ['HHHHH', 730, wf(scene, 3, 'or all five'), wf(scene, 3, 'all five'), '✓ all 5'],
  ];
  const box: [number, number][] = [[1, 3], [1, 3], [1, 4], [0, 4]];
  return (
    <>
      <Text x={120} y={180} w={400} size={52} weight={800} style={fadeUp(f, wf(scene, 0, 'each flip'))}>Each flip:</Text>
      <Stage>
        <Coin x={440} y={214} side="H" r={46} s={ease(f, wf(scene, 0, 'heads'), 10)} />
        <Coin x={560} y={214} side="T" r={46} s={ease(f, wf(scene, 0, 'tails'), 10)} />
        {rows.map(([s, y, start, mark], k) => (
          <g key={s}>
            <RunBox x={X} y={y} r={R} gap={G} i={box[k][0]} j={box[k][1]} color={C.green} opacity={ease(f, mark, 10)} />
            <Coins s={s} x={X} y={y} r={R} gap={G} start={start} stagger={2} />
          </g>
        ))}
      </Stage>
      {rows.map(([s, y, , mark, label]) => (
        <Text key={s} x={730} y={y - 34} w={500} size={52} weight={900} color={C.green} style={fadeUp(f, mark)}>{label}</Text>
      ))}
      <Parts x={760} y={185} parts={[
        [T`2 \times 2 \times 2 \times 2 \times 2`, wf(scene, 1, 'five flips')],
        [T`= 32 \text{ outcomes}`, wf(scene, 1, 'thirty two')],
      ]} />
      <Card x={1100} y={420} w={780} h={250} style={fadeUp(f, wf(scene, 4, 'count'))}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 4, 'count')) }}>
          <Tex tex={T`P = \dfrac{\text{outcomes we want}}{32}`} size={56} />
        </div>
      </Card>
    </>
  );
};

const makePause = (n: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={150} w={1150} h={330} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 50, right: 40, top: 40, fontSize: 56, fontWeight: 700, lineHeight: 1.45 }}>
          A fair coin is flipped <b style={{ color: C.primary }}>{n} times</b>. What is the probability that the same side comes up at least 3 times in a row somewhere?
        </div>
      </Card>
      {n === 5 && <ChoiceRow x={100} y={510} start={4} />}
      <Stage>
        <Coins s={'?'.repeat(n)} x={675 - ((n - 1) * 130) / 2} y={n === 5 ? 765 : 650} r={52} gap={130} start={6} stagger={3} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1570} y={430} tick={TICK} />
    </>
  );
};

const Streaks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = 170;
  const X = 960 - 2 * G;
  const back = wf(scene, 4, 'go backwards');
  const refill = wf(scene, 5, 'the sides');
  const coinsOut = f < back ? 1 : fadeTo(f, back, 0, 10);
  const boxes: [number, number, number][] = [
    [0, 1, wf(scene, 1, 'these two heads')],
    [2, 2, wf(scene, 2, 'a single')],
    [3, 4, wf(scene, 2, 'a double', 1)],
  ];
  return (
    <>
      <Chip x={120} y={140} start={wf(scene, 0, 'count the opposite')}>Count the opposite: no streak longer than 2</Chip>
      <Stage>
        {boxes.map(([i, j, s]) => (
          <RunBox key={i} x={X} y={340} r={60} gap={G} i={i} j={j} color={i === j ? SINGLE : DOUBLE} opacity={ease(f, s, 10) * (f < back ? 1 : f >= refill ? 1 : coinsOut)} />
        ))}
        <Coins s="HHTHH" x={X} y={340} r={60} gap={G} start={wf(scene, 0, 'outcomes')} stagger={3} opacity={coinsOut} />
        {f >= refill && [[0, 1], [2, 2], [3, 4]].map(([i, j], k) => (
          <Coins key={k} s={'HHTHH'.slice(i, j + 1)} x={X + i * G} y={340} r={60} gap={G} start={refill + k * 12} stagger={3} />
        ))}
        <Blocks pat={[2, 1, 2]} x={X - G / 2} y={450} unit={G} h={76} opacity={ease(f, wf(scene, 3, 'as blocks'), 14)} />
      </Stage>
      <Parts x={780} y={545} parts={[[T`2 + 1 + 2`, wf(scene, 3, 'together')], [T`= 5`, wf(scene, 3, 'five')]]} />
      <div style={{ position: 'absolute', left: 140, top: 660, display: 'flex', gap: 24, alignItems: 'center', fontSize: 52, fontWeight: 800, ...fadeUp(f, wf(scene, 4, 'first side')) }}>
        first side:
        <svg width={104} height={104} viewBox="-52 -52 104 104"><Coin x={0} y={0} side="H" r={48} /></svg>
      </div>
      <Text x={720} y={675} w={1150} size={52} weight={800} color={C.primary} style={{ ...fadeUp(f, wf(scene, 5, 'whole outcome')), opacity: ease(f, wf(scene, 5, 'whole outcome')) * fadeTo(f, line(scene, 6)) }}>
        Sides take turns: only one fits!
      </Text>
      <Parts x={620} y={670} size={60} parts={[
        [T`\text{no long streak}`, line(scene, 6, 0.1), C.red],
        [T`= 2 \times \text{block patterns}`, wf(scene, 6, 'double it'), C.red],
      ]} />
    </>
  );
};

/** Every way to place k doubles among n blocks. */
const placements = (n: number, k: number): number[][] => {
  if (k === 0) return [Array(n).fill(1)];
  if (n < k) return [];
  return [...placements(n - 1, k - 1).map((p) => [2, ...p]), ...(n > k ? placements(n - 1, k).map((p) => [1, ...p]) : [])];
};

type RowCue = { y: number; show: number; from: number; to: number; count: [string, number, string?][] };
/** Row k = block patterns with k doubles (adding to `total`), cycling through every placement between `from` and `to`. */
const PatternRows: React.FC<{ total: number; unit: number; rows: RowCue[] }> = ({ total, unit, rows }) => {
  const f = useCurrentFrame();
  const X = 450;
  const cur = rows.map((r, k) => {
    const all = placements(total - k, k);
    const i = f < r.from ? 0 : Math.min(all.length - 1, Math.floor(((f - r.from) / Math.max(1, r.to - r.from)) * all.length));
    return all[i];
  });
  return (
    <>
      <Stage>
        {rows.map((r, k) => <Blocks key={k} pat={cur[k]} x={X} y={r.y} unit={unit} h={62} opacity={ease(f, r.show + 6, 10)} />)}
      </Stage>
      {rows.map((r, k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: 90, top: r.y - 2, width: 350, fontSize: 48, fontWeight: 800, color: k === 0 ? SINGLE : DOUBLE, ...fadeUp(f, r.show) }}>
            {k === 0 ? 'no doubles' : k === 1 ? '1 double' : `${k} doubles`}
          </div>
          <Parts x={X + total * unit + 34} y={r.y - 6} size={56} parts={r.count} />
        </div>
      ))}
    </>
  );
};

const BlocksScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = wf(scene, 6, 'd');
  const rows: RowCue[] = [
    { y: 270, show: line(scene, 1), from: 0, to: 1, count: [['1', wf(scene, 1, 'just one')]] },
    { y: 400, show: line(scene, 2), from: wf(scene, 2, 'the double can'), to: line(scene, 2, 0.98), count: [['4', wf(scene, 2, 'four places')]] },
    { y: 530, show: line(scene, 3), from: wf(scene, 3, 'the single can'), to: line(scene, 3, 0.98), count: [['3', wf(scene, 3, 'three places')]] },
  ];
  return (
    <>
      <Chip x={120} y={140} start={wf(scene, 0, 'sort')}>Sort by the number of doubles</Chip>
      <PatternRows total={5} unit={100} rows={rows} />
      <Card x={1200} y={250} w={670} h={590} style={fadeUp(f, line(scene, 4))}>
        <Parts x={50} y={24} parts={[['1 + 4 + 3', line(scene, 4)], ['= 8', wf(scene, 4, 'eight')]]} />
        <Parts x={50} y={114} parts={[[T`8 \times 2`, wf(scene, 4, 'double it'), C.red], ['= 16', wf(scene, 4, 'sixteen'), C.red]]} />
        <div style={{ position: 'absolute', left: 50, top: 200, fontSize: 48, fontWeight: 800, color: C.red, ...fadeUp(f, wf(scene, 5, "don't want")) }}>unwanted: take them out</div>
        <Parts x={50} y={286} parts={[['32 - 16', wf(scene, 5, 'take sixteen')], ['= 16', wf(scene, 5, 'and sixteen'), C.green]]} />
        <Parts x={50} y={402} size={64} parts={[[T`\dfrac{16}{32}`, wf(scene, 5, 'out of thirty two')], [T`= \dfrac{1}{2}`, wf(scene, 6, 'half'), C.green]]} />
      </Card>
      <Answer x={840} y={725} value="D" chime={CHIME} start={done} />
      <Confetti x={840} y={725} start={done} seed={7} />
    </>
  );
};

const SL = 120; // slot spacing
const Starts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 420;
  const rows: { y: number; s: string; i: number; show: number; count: [string, number, string?][] }[] = [
    { y: 370, s: 'SSS??', i: 0, show: wf(scene, 2, 'start at flip one'), count: [[T`2 \times 2 \times 2`, wf(scene, 2, 'two choices')], ['= 8', wf(scene, 2, 'eight')]] },
    { y: 500, s: '≠SSS?', i: 1, show: wf(scene, 3, 'start at flip two'), count: [[T`2 \times 2`, wf(scene, 4, 'two choices')], ['= 4', wf(scene, 4, 'four')]] },
    { y: 630, s: '?≠SSS', i: 2, show: wf(scene, 5, 'start at flip three'), count: [[T`2 \times 2`, wf(scene, 5, 'flip one is free')], ['= 4', wf(scene, 5, 'four more')]] },
  ];
  const legend: [string, string, number][] = [['S', 'streak side', rows[0].show], ['≠', 'other side', wf(scene, 3, 'other side')], ['?', 'free', wf(scene, 2, 'flip four')]];
  return (
    <>
      <Chip x={120} y={140} start={wf(scene, 0, 'where')}>Where does the long streak start?</Chip>
      <Text x={1130} y={150} w={760} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 1, 'two long'))}>
        3 + 3 = 6 &gt; 5 flips: only one
      </Text>
      {[1, 2, 3, 4, 5].map((n, i) => (
        <Text key={n} x={X + i * SL} y={228} w={100} size={52} weight={900} color={C.muted} align="center" style={fadeUp(f, wf(scene, 0, 'count') + i * 3)}>{n}</Text>
      ))}
      <Stage>
        {rows.map((r) => (
          <g key={r.y}>
            <RunBox x={X} y={r.y} r={46} gap={SL} i={r.i} j={r.i + 2} color={C.green} opacity={ease(f, r.show + 10, 10)} />
            <Coins s={r.s} x={X} y={r.y} r={46} gap={SL} start={r.show} stagger={3} />
          </g>
        ))}
      </Stage>
      {rows.map((r, k) => (
        <div key={r.y}>
          <Text x={110} y={r.y - 34} w={240} size={48} weight={800} style={fadeUp(f, r.show)}>start {k + 1}</Text>
          <Parts x={1010} y={r.y - 36} parts={r.count} />
        </div>
      ))}
      {legend.map(([k, t, s], i) => (
        <div key={k} style={{ position: 'absolute', left: 1480, top: 320 + i * 110, display: 'flex', gap: 22, alignItems: 'center', fontSize: 48, fontWeight: 800, ...fadeUp(f, s) }}>
          <svg width={92} height={92} viewBox="-46 -46 92 92"><Coin x={0} y={0} side={k} r={45} /></svg>
          {t}
        </div>
      ))}
      <Parts x={240} y={750} parts={[
        ['8 + 4 + 4', line(scene, 6)],
        ['= 16', wf(scene, 6, 'sixteen')],
      ]} />
      <Parts x={840} y={720} size={60} parts={[
        [T`\dfrac{16}{32}`, wf(scene, 6, 'sixteen', 1)],
        [T`= \dfrac{1}{2} \;\checkmark`, wf(scene, 6, 'again'), C.green],
      ]} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wrongAt = [wf(scene, 0, 'choice a'), wf(scene, 2, 'choice b'), wf(scene, 3, 'choice c'), Infinity, wf(scene, 4, 'choice e')];
  const what = ['8', '12', '14', '16', '20'];
  const whatAt = [wf(scene, 0, 'first three'), wf(scene, 2, 'missed'), wf(scene, 3, 'forgot'), 8, wf(scene, 4, 'exactly three')];
  const phase = (a: number, b: number) => (f >= line(scene, a) && f < b ? ease(f, line(scene, a), 8) : 0);
  const p0 = phase(0, line(scene, 1));
  const p1 = phase(1, line(scene, 2));
  const p2 = phase(2, line(scene, 3));
  const p3 = phase(3, line(scene, 4));
  const p4 = phase(4, line(scene, 5));
  const p5 = phase(5, Infinity);
  const X = 420;
  const G = 130;
  const caption = (p: number, text: React.ReactNode, color: string = C.ink) =>
    p > 0 && <Text x={960} y={758} w={1700} size={52} weight={900} color={color} align="center" style={{ opacity: p }}>{text}</Text>;
  return (
    <>
      <div style={{ position: 'absolute', left: 95, top: 160, display: 'flex', gap: 30 }}>
        {CHOICES.map((c, i) => {
          const wrong = f >= wrongAt[i];
          const ok = i === 3;
          return (
            <div key={c} style={{ width: 322, height: 420, position: 'relative', background: C.card, borderRadius: 28, border: `6px solid ${wrong ? C.red : ok ? C.green : 'transparent'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, 4 + i * 4, 10) }}>
              <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</div>
              <div style={{ height: 170, display: 'flex', alignItems: 'center' }}><Tex tex={c} size={60} color={wrong ? C.red : ok ? C.green : C.ink} /></div>
              <div style={{ height: 160, display: 'flex', alignItems: 'center', opacity: ease(f, whatAt[i], 10) }}>
                <Tex tex={T`= \dfrac{${what[i]}}{32}`} size={56} color={wrong ? C.red : ok ? C.green : C.ink} />
              </div>
              {(wrong || ok) && (
                <div style={{ position: 'absolute', top: -26, right: -20, width: 68, height: 68, borderRadius: '50%', background: wrong ? C.red : C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{wrong ? '✗' : '✓'}</div>
              )}
            </div>
          );
        })}
      </div>
      <Stage>
        <g opacity={p0}>
          <RunBox x={X + 280} y={665} r={52} gap={G} i={0} j={2} color={C.violet} opacity={1} />
          <Coins s="HHH??" x={X + 280} y={665} r={52} gap={G} />
        </g>
        <g opacity={p1}>
          <RunBox x={X + 280} y={665} r={52} gap={G} i={1} j={3} color={C.green} opacity={1} />
          <Coins s="HTTTH" x={X + 280} y={665} r={52} gap={G} />
        </g>
        <g opacity={p2}>
          <RunBox x={X + 280} y={665} r={52} gap={G} i={2} j={4} color={C.green} opacity={1} />
          <Coins s="?≠SSS" x={X + 280} y={665} r={52} gap={G} />
          <Cross x1={X + 210} x2={X + 870} y={665} opacity={ease(f, wf(scene, 2, 'flip three'), 10)} />
        </g>
        <g opacity={p3}>
          {['HHHHH', 'TTTTT'].map((s, k) => (
            <g key={s}>
              <Coins s={s} x={230 + k * 850} y={665} r={46} gap={115} />
              <Cross x1={165 + k * 850} x2={755 + k * 850} y={665} opacity={ease(f, wf(scene, 3, k === 0 ? 'all heads' : 'all tails'), 10)} />
            </g>
          ))}
        </g>
        <g opacity={p4}>
          <Coins s="HTHTH" x={X + 280} y={665} r={52} gap={G} />
        </g>
        <g opacity={p5}>
          <Coins s="HTHTH" x={X + 280} y={665} r={52} gap={G} />
          {[0, 2, 4].map((i) => (
            <circle key={i} cx={X + 280 + i * G} cy={665} r={62} fill="none" stroke={C.red} strokeWidth={7} opacity={ease(f, wf(scene, 5, 'three heads'), 10)} />
          ))}
        </g>
      </Stage>
      {caption(p0, 'Only the first three flips match')}
      {caption(p1, 'This streak starts at flip 2', C.green)}
      {caption(p2, <span style={{ opacity: ease(f, wf(scene, 2, 'flip three'), 10) }}>Missed: starts at flip 3 (16 − 4 = 12)</span>, C.red)}
      {caption(p3, <span style={{ opacity: ease(f, wf(scene, 3, 'forgot'), 10) }}>Forgotten: all heads and all tails (16 − 2 = 14)</span>, C.red)}
      {caption(p4, 'Exactly 3 of one side, in any order', C.red)}
      {caption(p5, <span style={{ opacity: ease(f, wf(scene, 5, 'never'), 10) }}>3 heads, but never 2 in a row!</span>, C.red)}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={120} y={160} start={wf(scene, 0, 'ready')}>Your turn!</Chip>
      <Text x={120} y={290} w={1600} size={72} weight={900} style={fadeUp(f, wf(scene, 0, 'this time'))}>
        Flip a fair coin <span style={{ color: C.primary }}>6 times</span>.
      </Text>
      <Text x={120} y={420} w={1600} size={56} weight={700} style={fadeUp(f, line(scene, 1))}>
        What is the probability that the same side comes up at least 3 times in a row somewhere?
      </Text>
      <Stage>
        <Coins s="??????" x={960 - 2.5 * 160} y={700} r={60} gap={160} start={wf(scene, 0, 'flip')} stagger={3} />
      </Stage>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = wf(scene, 6, "answer");
  const rows: RowCue[] = [
    { y: 250, show: line(scene, 1), from: 0, to: 1, count: [['1', wf(scene, 1, 'one pattern')]] },
    { y: 350, show: wf(scene, 1, 'one double'), from: wf(scene, 1, 'five blocks'), to: line(scene, 1, 0.98), count: [['5', wf(scene, 1, 'five patterns')]] },
    { y: 450, show: line(scene, 2), from: wf(scene, 2, 'pick'), to: line(scene, 2, 0.98), count: [[T`4 \times 3`, wf(scene, 2, 'four times three')], [T`\div\;2`, wf(scene, 2, 'halved')], ['= 6', wf(scene, 2, 'six')]] },
    { y: 610, show: line(scene, 3), from: 0, to: 1, count: [['1', wf(scene, 3, 'just one')]] },
  ];
  return (
    <>
      <Chip x={120} y={140} start={wf(scene, 0, 'count the opposite')}>No long streak: blocks that add up to 6</Chip>
      <PatternRows total={6} unit={76} rows={rows} />
      <Text x={450} y={525} w={850} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 2, 'halved'))}>
        ÷ 2: each pair is counted twice
      </Text>
      <Card x={1396} y={240} w={484} h={600} style={fadeUp(f, line(scene, 3))}>
        <Parts x={20} y={20} size={56} parts={[['1{+}5{+}6{+}1', wf(scene, 3, "that's")], ['= 13', wf(scene, 3, 'thirteen')]]} />
        <Parts x={20} y={110} size={56} parts={[[T`13 \times 2`, wf(scene, 3, 'doubling'), C.red], ['= 26', wf(scene, 3, 'twenty six'), C.red]]} />
        <Parts x={20} y={200} size={56} parts={[['2^6', wf(scene, 4, 'six flips')], ['= 64', wf(scene, 4, 'sixty four')]]} />
        <Parts x={20} y={290} size={56} parts={[['64 - 26', wf(scene, 4, 'sixty four', 1)], ['= 38', wf(scene, 4, 'thirty eight')]]} />
        <Parts x={20} y={410} size={64} parts={[[T`\dfrac{38}{64}`, wf(scene, 5, 'thirty eight')], [T`= \dfrac{19}{32}`, wf(scene, 6, 'nineteen'), C.green]]} />
      </Card>
      <Answer x={1210} y={720} value="✓" chime={CHIME} start={done} />
      <Confetti x={1210} y={720} start={done} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, line(scene, 2));
  const G = 130;
  const X = 700;
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, height: 690, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * out }}>
        <div style={{ position: 'absolute', left: 70, top: 36, fontSize: 52, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 120, width: 1460, fontSize: 60, fontWeight: 900, ...fadeUp(f, wf(scene, 0, 'count the opposite')) }}>
          Count the opposite, then subtract.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 225, ...fadeUp(f, wf(scene, 0, 'subtract')) }}>
          <Tex tex={T`\text{wanted} = \text{all} - \text{opposite}`} size={64} />
        </div>
        <div style={{ position: 'absolute', left: 70, top: 345, width: 1460, fontSize: 52, fontWeight: 800, color: C.violet, ...fadeUp(f, line(scene, 1)) }}>
          Cut into streaks, count the length patterns.
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, line(scene, 1, 0.2), 14) * out}>
          {[[0, 1], [2, 2], [3, 4]].map(([i, j]) => (
            <RunBox key={i} x={X} y={645} r={46} gap={G} i={i} j={j} color={i === j ? SINGLE : DOUBLE} opacity={1} />
          ))}
          <Coins s="HHTHH" x={X} y={645} r={46} gap={G} />
          <Blocks pat={[2, 1, 2]} x={X - G / 2} y={725} unit={G} h={68} />
        </g>
      </Stage>
      <SignOff start={line(scene, 2, 0.1)} />
      <Confetti x={960} y={380} start={line(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5),
  streaks: Streaks,
  blocks: BlocksScene,
  starts: Starts,
  traps: Traps,
  variant: Variant,
  try2: makePause(6),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: two heads landed, the third still spinning; no fraction.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', 'side', <span key="a" style={{ color: C.red }}>again?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <RunBox x={120} y={200} r={90} gap={220} i={0} j={2} color={C.green} opacity={1} />
      <Coins s="HH" x={120} y={200} r={90} gap={220} />
      <Coin x={560} y={200} side="H" r={90} sx={0.4} />
      <path d="M505 75 Q560 40 615 75 M505 325 Q560 360 615 325" fill="none" stroke={C.muted} strokeWidth={10} strokeLinecap="round" />
      <Coins s="??" x={230} y={470} r={90} gap={220} />
    </svg>
  </ThumbFrame>
);
