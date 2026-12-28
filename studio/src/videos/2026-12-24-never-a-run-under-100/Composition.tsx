import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-never-a-run-under-100';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const MAX = 99;
const FAILS = [1, 2, 4, 8, 16, 32, 64];
const CHOICES = [5, 6, 7, 8, 9];
const RIGHT = 2; // C
/** Colour of each run length on the board. */
const RUN: Record<number, string> = { 2: C.primary, 3: C.violet, 4: C.blue, 5: '#d98600', 7: '#e0559a', 8: '#14a3b8', 11: '#a0643c' };

// Same numbers as verify.py: the sums each run length adds that no shorter run made.
const sumsOf = (len: number) => range(MAX).map((a) => len * (a + 1) + (len * (len - 1)) / 2).filter((s) => s <= MAX);
const NEW: Record<number, number[]> = {};
{
  const seen = new Set<number>();
  for (let len = 2; len <= 13; len++) {
    NEW[len] = sumsOf(len).filter((s) => !seen.has(s));
    sumsOf(len).forEach((s) => seen.add(s));
  }
}
const LIT_234 = new Set([2, 3, 4].flatMap((k) => NEW[k]));
const DARK_AFTER_4 = range(MAX).map((i) => i + 1).filter((n) => !LIT_234.has(n));

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the first word of a spoken phrase in line i ("fifty-six" is one word). Throws when it isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
const ls = (s: Scene, i: number) => s.lines[i].from;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- small building blocks ----------

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

type Part = [string, number, string?];
/** KaTeX parts on one baseline, each fading in when it is said (`{}` keeps the normal space around a sign that starts or ends a part). */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string }> = ({ x, y, parts, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', ...fadeUp(f, s, 9) }}>
          <Tex tex={t.replace(/^(?=[+=>])/, '{}').replace(/\\times$/, '\\times{}')} size={size} color={c ?? color} />
        </span>
      ))}
    </div>
  );
};

/** A number tile. `cross` = the frame a red slash is drawn over it. */
const Tile: React.FC<{ x: number; y: number; n: number | string; color?: string; filled?: boolean; dashed?: boolean; size?: number; w?: number; cross?: number; style?: React.CSSProperties }> = ({ x, y, n, color = C.ink, filled = false, dashed = false, size = 88, w = size, cross, style }) => {
  const f = useCurrentFrame();
  const c = cross === undefined ? 0 : ease(f, cross, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size, borderRadius: 16, background: filled ? color : dashed ? 'transparent' : C.card, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, color: filled ? '#fff' : color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.56), fontWeight: 900, boxSizing: 'border-box', ...style }}>
      {c > 0 && (
        <svg width={w} height={size} style={{ position: 'absolute', left: -5, top: -5, overflow: 'visible' }}>
          <line x1={-6} y1={size + 6} x2={-6 + (w + 12) * c} y2={size + 6 - (size + 12) * c} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
      <span style={{ position: 'relative' }}>{n}</span>
    </div>
  );
};

/** Answer choices. `pulse` = when each is read out, `okAt` = the ✓ on C. */
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; gap?: number; start: (i: number) => number; pulse?: number[]; okAt?: number; wrongAt?: number[] }> = ({ x, y, w = 220, gap = 26, start, pulse, okAt = 1e9, wrongAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const ok = i === RIGHT ? ease(f, okAt, 8) : 0;
        const bad = wrongAt ? ease(f, wrongAt[i], 8) : 0;
        const pu = pulse ? interpolate(f, [pulse[i], pulse[i] + 6, pulse[i] + 22, pulse[i] + 30], [0, 1, 1, 0], clamp) : 0;
        const col = ok ? C.green : bad ? C.red : pu ? C.violet : 'transparent';
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), width: w, height: 92, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `6px solid ${col}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', position: 'relative' }}>
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, transform: `scale(${1 + 0.12 * pu + 0.08 * ok})` }}>
              <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</span>
              <span style={{ fontSize: 58, fontWeight: 900, color: ok ? C.green : bad ? C.red : C.ink }}>{c}</span>
            </div>
            {(ok > 0 || bad > 0) && (
              <div style={{ position: 'absolute', top: -28, right: -20, width: 60, height: 60, borderRadius: 30, background: col, color: '#fff', fontSize: 48, lineHeight: '58px', fontWeight: 900, textAlign: 'center', opacity: Math.max(ok, bad) }}>{ok ? '✓' : '✗'}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const CARD: React.CSSProperties = { position: 'absolute', background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box' };

/** Highlighter behind a phrase (same weight before and after, so the line breaks never move). */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: 'linear-gradient(#cdf3e4, #cdf3e4)', backgroundSize: `${100 * ease(f, on, 18)}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};

/** The question, verbatim. */
const QCard: React.FC<{ x: number; y: number; w: number; size: number; limit: 100 | 1000; start?: number; marks?: [number, number, number]; underline?: number }> = ({ x, y, w, size, limit, start = 0, marks = [1e9, 1e9, 1e9], underline = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: x, top: y, width: w, padding: `${size * 0.4}px ${size * 0.8}px`, fontSize: size, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start) }}>
      How many positive integers <Mark on={marks[0]}>less than {limit}</Mark>{' '}
      <span style={{ backgroundImage: `linear-gradient(${C.red}, ${C.red})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 96%', backgroundSize: `${100 * ease(f, underline, 14)}% 7px`, color: f >= underline ? C.red : undefined }}>
        <Mark on={marks[1]}>cannot</Mark>
      </span>{' '}
      be written as the sum of <Mark on={marks[2]}>two or more consecutive positive integers</Mark>?
    </div>
  );
};

/** A group that shows from `from` to `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -20, to = 1e9, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * fadeTo(f, to - 8, 0, 8) }}>{children}</div>;
};

// ---------- the 1–99 board ----------

const BX = 80;
const BY = 135;
const PW = 91;
const PH = 71;
const CW = 84;
const CH = 64;
const DARK = '#3b4252'; // a cell no run has lit yet

type Lit = Record<number, { at: number; color: string }>;
type Ring = { n: number; from: number; to: number; color: string };

const Board: React.FC<{ lit: Lit; rings?: Ring[]; start?: number }> = ({ lit, rings = [], start = -100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(MAX).map((i) => {
        const n = i + 1;
        const l = lit[n];
        const p = l ? ease(f, l.at, 8) : 0;
        const scale = l ? interpolate(f, [l.at, l.at + 5, l.at + 12], [1, 1.12, 1], clamp) : 1;
        return (
          <div key={n} style={{ position: 'absolute', left: BX + (i % 10) * PW, top: BY + Math.floor(i / 10) * PH, width: CW, height: CH, opacity: ease(f, start + i * 0.5, 8), transform: `scale(${scale})` }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 13, background: DARK }} />
            {l && <div style={{ position: 'absolute', inset: 0, borderRadius: 13, background: l.color, opacity: p }} />}
            {rings.filter((q) => q.n === n && f >= q.from && f < q.to).map((q, k) => (
              <div key={k} style={{ position: 'absolute', inset: -3, borderRadius: 15, border: `7px solid ${q.color}`, boxSizing: 'border-box', opacity: ease(f, q.from, 6) * fadeTo(f, q.to - 10, 0, 10) }} />
            ))}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: '#fff' }}>{n}</div>
          </div>
        );
      })}
    </>
  );
};

/** Go through every sum of runs of `len` between frames a and b: a ring on each, and its new cells light up. */
const sweep = (lit: Lit, rings: Ring[], len: number, a: number, b: number, skip: number[] = [], light = true) => {
  const all = sumsOf(len).filter((n) => !skip.includes(n));
  all.forEach((n, i) => {
    const t = a + ((b - a) * i) / (all.length - 1);
    if (light && NEW[len].includes(n)) lit[n] = { at: t, color: RUN[len] };
    else rings.push({ n, from: t, to: t + 34, color: RUN[len] });
  });
};

const PX = 1040; // right panel, up to x = 1880
const TX = PX + 96;

const Len: React.FC<{ x?: number; y: number; n: number; color?: string; start: number }> = ({ x = PX, y, n, color = RUN[n], start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: 76, height: 76, borderRadius: 38, background: color, color: '#fff', fontSize: 50, lineHeight: '74px', textAlign: 'center', fontWeight: 900, ...fadeUp(f, start, 10) }}>{n}</div>;
};

const Fails: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; pitch?: number }> = ({ x, y, start, size = 100, pitch = 116 }) => {
  const f = useCurrentFrame();
  return <>{FAILS.map((n, i) => <Tile key={n} x={x + i * pitch} y={y} n={n} size={size} color={C.red} filled style={fadeUp(f, start(i), 8)} />)}</>;
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const refuse = wf(scene, 0, 'refuse');
  const apart = wf(scene, 0, 'neighbors') + 4;
  const how = wf(scene, 0, 'how many');
  const d = 210 * (1 - ease(f, refuse, 26)) + 170 * ease(f, apart, 14); // half gap between the two tiles
  const loose: [number, number, number, number][] = [[21, 170, 250, -9], [22, 330, 480, 7], [35, 200, 680, 5], [36, 1600, 260, 8], [47, 1450, 500, -6], [50, 1640, 670, -8]];
  return (
    <>
      <Text x={960} y={135} w={1300} size={76} weight={900} align="center">Some numbers refuse!</Text>
      {loose.map(([n, x, y, r]) => <Tile key={n} x={x} y={y} n={n} size={104} color={C.muted} style={{ transform: `rotate(${r}deg)`, opacity: 0.6 }} />)}
      <Tile x={850} y={280} n="?" size={220} color={f >= apart ? C.red : C.violet} dashed style={{ fontSize: 130 }} />
      <Tile x={960 - 130 - d} y={545} n={12} size={130} color={C.primary} filled />
      <Tile x={960 + d} y={545} n={13} size={130} color={C.primary} filled />
      <Text x={960} y={725} w={1000} size={72} weight={900} align="center" color={C.violet} style={fadeUp(f, how)}>How many under 100?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={100} y={150} w={1720} size={64} limit={100} marks={[wf(scene, 1, 'less than'), wf(scene, 1, 'cannot'), wf(scene, 2, 'two or more')]} />
      <ChoiceRow x={205} y={530} w={270} gap={40} start={(i) => 16 + i * 6} pulse={CHOICES.map((_, i) => wf(scene, 3, ['five', 'six', 'seven', 'eight', 'nine'][i]))} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 680, textAlign: 'center', ...fadeUp(f, wf(scene, 0, 'vantee')) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 60, lineHeight: 1.3, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = [438, 546, 654];
  const sign = (x: number, y: number, s: string, start: number) => <div style={{ position: 'absolute', left: x, top: y, fontSize: 72, lineHeight: '88px', fontWeight: 900, color: s === '✓' ? C.green : C.red, ...fadeUp(f, start, 8) }}>{s}</div>;
  const note = (y: number, t: string, start: number) => <Text x={800} y={y + 11} w={1060} size={50} weight={800} style={fadeUp(f, start)}>{t}</Text>;
  return (
    <>
      <QCard x={100} y={128} w={1720} size={50} limit={100} underline={wf(scene, 3, 'cannot')} />
      <ChoiceRow x={360} y={326} start={() => 0} />
      {[4, 5, 6].map((n, i) => <Tile key={n} x={180 + i * 104} y={Y[0]} n={n} color={C.primary} filled style={fadeUp(f, wf(scene, 0, ['four', 'five', 'six'][i]), 8)} />)}
      {sign(520, Y[0], '✓', wf(scene, 0, 'six') + 8)}
      {note(Y[0], 'Consecutive: neighbors, no gaps', wf(scene, 0, 'next to'))}
      <Tile x={180} y={Y[1]} n={5} color={C.muted} filled cross={wf(scene, 1, "doesn't")} style={fadeUp(f, wf(scene, 1, 'five'), 8)} />
      {sign(520, Y[1], '✗', wf(scene, 1, "doesn't"))}
      {note(Y[1], 'At least two numbers in the run', wf(scene, 1, 'at least'))}
      {[-1, 0, 1, 2].map((n, i) => <Tile key={n} x={180 + i * 104} y={Y[2]} n={n < 0 ? `−${-n}` : n} color={C.muted} filled cross={n === 0 ? wf(scene, 2, 'zero') : n < 0 ? wf(scene, 2, 'negative') : undefined} style={fadeUp(f, wf(scene, 2, 'run') + i * 4, 8)} />)}
      {sign(620, Y[2], '✗', wf(scene, 2, 'negative'))}
      {note(Y[2], 'All positive: no 0, no negatives', wf(scene, 2, 'positive'))}
      <Text x={960} y={764} w={1500} size={54} weight={900} align="center" color={C.red} style={fadeUp(f, wf(scene, 3, 'counting'))}>Count the numbers that no run can make</Text>
    </>
  );
};

const makePause = (limit: 100 | 1000): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={90} y={170} w={1110} size={56} limit={limit} />
      {limit === 100 && <ChoiceRow x={100} y={560} w={196} gap={25} start={() => 0} />}
      <div style={{ position: 'absolute', left: 100, top: limit === 100 ? 700 : 600, fontSize: 50, fontWeight: 800, color: C.muted, display: 'flex', alignItems: 'center', gap: 30, opacity: ease(f, 0, 10) }}>
        a run: <Tex tex="4 + 5 + 6 = 15" size={64} color={C.primary} />
      </div>
      <Countdown scene={scene} seconds={5} x={1550} y={480} tick={TICK} />
    </>
  );
};

const BoardScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const lit: Lit = {};
  const rings: Ring[] = [{ n: 1, from: w(0, 'one to'), to: w(0, 'one to') + 45, color: C.violet }, { n: 99, from: w(0, 'ninety-nine'), to: w(0, 'ninety-nine') + 45, color: C.violet }];
  sweep(lit, rings, 2, w(3, 'lights'), w(3, 'ninety-nine'), [3, 5]);
  lit[3] = { at: w(1, 'three'), color: RUN[2] };
  lit[5] = { at: w(1, 'five'), color: RUN[2] };
  sweep(lit, rings, 3, w(4, 'make'), w(4, 'up') + 20);
  sweep(lit, rings, 4, w(5, 'ten'), w(5, 'ninety-eight'));
  const m = w(6, 'multiples of four');
  DARK_AFTER_4.forEach((n, i) => rings.push({ n, from: n === 1 ? w(6, 'one') : n === 2 ? w(6, 'two') : m + (i - 2) * 3, to: scene.frames, color: C.amber }));
  const odd = <span style={{ color: '#d98600' }}>odd</span>;
  return (
    <>
      <Board lit={lit} rings={rings} start={0} />
      <div style={{ opacity: fadeTo(f, scene.frames - 10, 0, 10) }}>
        <Win to={ls(scene, 1)}>
          <Text x={PX} y={200} w={800} size={60} weight={900} color={C.violet} style={fadeUp(f, w(0, 'one run'))}>One run length at a time</Text>
        </Win>
        <Len y={140} n={2} start={w(1, 'two')} />
        <Eq x={TX} y={134} parts={[['1+2', w(1, 'one plus')], ['=3', w(1, 'three')], [T`\quad 2+3`, w(1, 'two plus')], ['=5', w(1, 'five')]]} />
        <div style={{ position: 'absolute', left: TX, top: 226, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-block', ...fadeUp(f, w(2, 'odd'), 8) }}>{odd}&nbsp;</span>
          <span style={{ display: 'inline-block', ...fadeUp(f, w(2, 'one even'), 8) }}>+ <span style={{ color: C.blue }}>even</span>&nbsp;</span>
          <span style={{ display: 'inline-block', ...fadeUp(f, w(2, 'always'), 8) }}>= always {odd}</span>
        </div>
        <Len y={330} n={3} start={w(4, 'three')} />
        <Eq x={TX} y={324} parts={[['1+2+3', w(4, 'three') + 6], ['=6', w(4, 'six')]]} />
        <Eq x={TX} y={410} parts={[[T`6,\;9,\;12,\;\dots`, w(4, 'up'), RUN[3]]]} />
        <Len y={516} n={4} start={w(5, 'four')} />
        <Eq x={TX} y={510} parts={[['1+2+3+4', w(5, 'four') + 6], ['=10', w(5, 'ten')]]} />
        <Eq x={TX} y={596} parts={[[T`10,\;14,\;18,\;\dots`, w(5, 'up'), RUN[4]], [T`,\;98`, w(5, 'ninety-eight'), RUN[4]]]} />
        <div style={{ position: 'absolute', left: PX, top: 700, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', color: '#c07a00' }}>
          <span style={{ display: 'inline-block', ...fadeUp(f, w(6, 'dark'), 8) }}>Still dark:&nbsp;</span>
          <span style={{ display: 'inline-block', ...fadeUp(f, w(6, 'one'), 8) }}>1,&nbsp;</span>
          <span style={{ display: 'inline-block', ...fadeUp(f, w(6, 'two'), 8) }}>2,</span>
        </div>
        <Text x={PX} y={768} w={840} size={50} weight={900} color="#c07a00" style={fadeUp(f, m)}>
          multiples of 4 <span style={{ opacity: ease(f, w(6, "aren't"), 8) }}>(not of 3)</span>
        </Text>
      </div>
    </>
  );
};

const LIT_BEFORE: Lit = {};
[2, 3, 4].forEach((len) => NEW[len].forEach((n) => (LIT_BEFORE[n] = { at: -100, color: RUN[len] })));

const SAY: Record<number, string> = { 1: 'one', 2: 'two', 4: 'four', 8: 'eight', 16: 'sixteen', 20: 'twenty', 28: 'twenty-eight', 32: 'thirty-two', 40: 'forty', 44: 'forty-four', 52: 'fifty-two', 56: 'fifty-six', 64: 'sixty-four', 68: 'sixty-eight', 76: 'seventy-six', 80: 'eighty', 88: 'eighty-eight', 92: 'ninety-two' };

const Board2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const lit: Lit = { ...LIT_BEFORE };
  const rings: Ring[] = [];
  const first: [number, string][] = [[5, 'fifteen'], [7, 'twenty-eight'], [8, 'thirty-six'], [11, 'sixty-six']];
  // a new number is said last (28 is also the start of length 7)
  const said = (row: number, n: number) => w(row, SAY[n], n === 28 ? 1 : 0);
  first.forEach(([len, s], i) => {
    sweep(lit, rings, len, w(i, s), w(i, i === 3 ? 'only' : 'new') - 6, [], false);
    NEW[len].forEach((n) => (lit[n] = { at: said(i, n), color: RUN[len] }));
  });
  FAILS.forEach((n) => rings.push({ n, from: w(5, SAY[n]), to: scene.frames + 20, color: C.red }));
  // each panel stays until the next line has its own picture, so a spoken result is on screen for 2 s or more
  const otherAt = w(4, 'lengths');
  const darkAt = w(5, 'one') - 6;
  const seven = w(6, 'seven');
  const ok = w(6, 'c');
  return (
    <>
      <Board lit={lit} rings={rings} />
      <Win to={otherAt}>
        {first.map(([len, s], i) => {
          const y = 140 + i * 176;
          return (
            <div key={len}>
              <Len y={y} n={len} start={w(i, 'runs')} />
              <Eq x={TX} y={y - 4} size={56} parts={[[T`1+\dots+${len}`, w(i, 'start')], [`=${(len * (len + 1)) / 2}`, w(i, s)]]} />
              <Text x={1672} y={y + 4} w={210} size={48} weight={800} color={C.muted} style={fadeUp(f, w(i, 'up'), 8)}>then +{len}</Text>
              <Text x={TX} y={y + 84} w={130} size={48} weight={900} color={RUN[len]} style={fadeUp(f, w(i, i === 3 ? 'only' : 'new'), 8)}>new:</Text>
              <Eq x={TX + 130} y={y + 76} size={56} color={RUN[len]} parts={NEW[len].map((n, k): Part => [k < NEW[len].length - 1 ? `${n},\\;` : `${n}`, said(i, n)])} />
            </div>
          );
        })}
      </Win>
      <Win from={otherAt} to={darkAt}>
        {[6, 9, 10, 12, 13].map((n, i) => <Len key={n} x={PX + i * 96} y={170} n={n} color={C.muted} start={otherAt + i * 4} />)}
        <Text x={PX} y={266} w={800} size={56} weight={900} color={C.muted} style={fadeUp(f, w(4, 'nothing'))}>nothing new</Text>
        <Len y={420} n={14} color={C.red} start={w(4, 'fourteen')} />
        <Eq x={TX} y={414} parts={[[T`1+2+\dots+14`, w(4, 'start')], ['=105', w(4, 'one hundred five')]]} />
        <Text x={TX} y={510} w={700} size={56} weight={900} color={C.red} style={fadeUp(f, w(4, 'too big'))}>Too big. Stop!</Text>
      </Win>
      <Win from={darkAt}>
        <Text x={PX} y={150} w={800} size={60} weight={900}>Still dark:</Text>
        <Fails x={PX} y={250} start={(i) => w(5, SAY[FAILS[i]])} size={104} pitch={118} />
        <Text x={PX} y={430} w={820} size={96} weight={900} align="left" color={C.green} style={fadeUp(f, seven, 8)}>7 numbers</Text>
        <ChoiceRow x={PX} y={640} w={150} gap={18} start={() => darkAt} okAt={ok} />
      </Win>
      <Chime start={lineEnd(scene, 6)} />
      <Confetti x={1450} y={560} start={ok} seed={7} />
    </>
  );
};

// ---------- blocks ----------

const BW = 100;
const BH = 56;
const BASE = 800;

/** A stack of `n` unit blocks with its bottom-left at (x, bottom). The number sits in the lowest block. */
const Stack: React.FC<{ x: number; bottom: number; n: number; color: string; label?: string; opacity?: number }> = ({ x, bottom, n, color, label, opacity = 1 }) => (
  <g opacity={opacity}>
    {range(n).map((i) => <rect key={i} x={x + 3} y={bottom - (i + 1) * BH + 3} width={BW - 6} height={BH - 6} rx={8} fill={color} />)}
    {label && <text x={x + BW / 2} y={bottom - BH / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff" textAnchor="middle" dominantBaseline="middle">{label}</text>}
  </g>
);

/** Position along a hop from a to b: lift, carry, drop, so it never cuts through a stack on the way. */
const hop = (t: number, a: [number, number], b: [number, number], lift: number): [number, number] => [interpolate(t, [0.25, 0.75], [a[0], b[0]], clamp), a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * lift];
const smooth = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });

const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  // odd run: 4 + 5 + 6, top block of the 6 moves onto the 4
  const ox = [200, 330, 460];
  const mv = [w(2, 'tallest'), w(2, 'shortest') + 14];
  const landed = f >= mv[1];
  const moving = f >= mv[0] && !landed;
  const [mx, my] = hop(smooth(f, mv[0], mv[1]), [ox[2], BASE - 5 * BH], [ox[0], BASE - 4 * BH], 120);
  const five = f >= w(2, 'five');
  const midLine = ease(f, w(2, 'every'), 12);
  // even run: 2 3 4 5; the 5 hops onto the 2, then the 4 onto the 3
  const ex = [200, 330, 460, 590];
  const [p5x, p5y] = hop(smooth(f, w(5, 'outside'), w(5, 'then') - 4), [ex[3], BASE], [ex[0], BASE - 2 * BH], 260);
  const [p4x, p4y] = hop(smooth(f, w(5, 'inside'), w(5, 'each') - 4), [ex[2], BASE], [ex[1], BASE - 3 * BH], 200);
  const seven = w(5, 'seven');
  const ev = f >= w(6, 'one even') ? C.blue : C.violet;
  const od = f >= w(6, 'one odd') ? '#d98600' : C.violet;
  const say = (i: number, p: string) => ease(f, w(i, p), 8);
  return (
    <>
      <Win to={ls(scene, 1)}>
        <Text x={960} y={250} w={1400} size={76} weight={900} align="center">Why do these fail?</Text>
        <Fails x={432} y={400} start={(i) => w(0, 'seven') + i * 3} size={130} pitch={154} />
        <Text x={960} y={620} w={1400} size={64} weight={900} align="center" color={C.violet} style={fadeUp(f, w(0, 'build'))}>Let's build runs out of blocks</Text>
      </Win>
      <Win from={ls(scene, 1)} to={w(4, 'two') - 4}>
        <Stage>
          <Stack x={ox[0]} bottom={BASE} n={landed ? 5 : 4} color={C.primary} label={five ? '5' : landed || moving ? '' : '4'} opacity={say(1, 'four')} />
          <Stack x={ox[1]} bottom={BASE} n={5} color={C.primary} label="5" opacity={say(1, 'five')} />
          <Stack x={ox[2]} bottom={BASE} n={landed || moving ? 5 : 6} color={C.primary} label={five ? '5' : landed || moving ? '' : '6'} opacity={say(1, 'six')} />
          {(moving || landed) && <rect x={(landed ? ox[0] : mx) + 3} y={(landed ? BASE - 4 * BH : my) - BH + 3} width={BW - 6} height={BH - 6} rx={8} fill={C.amber} />}
          <line x1={ox[0] - 30} x2={ox[2] + BW + 30} y1={BASE - 5 * BH} y2={BASE - 5 * BH} stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" opacity={midLine} />
        </Stage>
        <Text x={ox[2] + BW + 50} y={BASE - 5 * BH - 32} w={300} size={50} weight={800} color={C.muted} style={fadeUp(f, w(3, 'middle'))}>middle</Text>
        <Eq x={950} y={210} size={76} parts={[['4', w(1, 'four')], ['+5', w(1, 'five')], ['+6', w(1, 'six')]]} />
        <Eq x={950} y={350} size={76} color={C.primary} parts={[['5', w(2, 'five')], ['+5', w(2, 'five') + 4], ['+5', w(2, 'five') + 8]]} />
        <Text x={950} y={510} w={900} size={60} weight={900} color={C.violet} style={fadeUp(f, w(3, 'length times'))}>length × middle</Text>
        <Eq x={950} y={600} size={84} parts={[[T`3\times`, w(3, 'three')], ['5', w(3, 'five')], ['=15', w(3, 'fifteen'), C.green]]} />
      </Win>
      <Win from={w(4, 'two') - 4}>
        <Stage>
          <Stack x={ex[0]} bottom={BASE} n={2} color={ev} label="2" opacity={say(4, 'two')} />
          <Stack x={ex[1]} bottom={BASE} n={3} color={od} label="3" opacity={say(4, 'three')} />
          <Stack x={p4x} bottom={p4y} n={4} color={ev} label="4" opacity={say(4, 'four')} />
          <Stack x={p5x} bottom={p5y} n={5} color={od} label="5" opacity={say(4, 'five')} />
          {[0, 1].map((i) => (
            <g key={i} opacity={ease(f, seven, 10)}>
              <rect x={ex[i] + 10} y={BASE - 7 * BH - 78} width={BW - 20} height={64} rx={32} fill={C.ink} />
              <text x={ex[i] + BW / 2} y={BASE - 7 * BH - 44} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff" textAnchor="middle" dominantBaseline="middle">7</text>
            </g>
          ))}
        </Stage>
        <Eq x={950} y={210} size={76} parts={[['2', w(4, 'two')], ['+3', w(4, 'three')], ['+4', w(4, 'four')], ['+5', w(4, 'five')]]} />
        <Eq x={950} y={350} size={76} color={C.violet} parts={[['2+5', w(5, 'outside')], ['=7', seven]]} />
        <Eq x={950} y={460} size={76} color={C.violet} parts={[['3+4', w(5, 'inside')], ['=7', seven]]} />
        <div style={{ position: 'absolute', left: 950, top: 620, fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-block', color: '#d98600', ...fadeUp(f, w(6, 'one odd'), 8) }}>odd&nbsp;</span>
          <span style={{ display: 'inline-block', ...fadeUp(f, w(6, 'one even'), 8) }}>+ <span style={{ color: C.blue }}>even</span>&nbsp;</span>
          <span style={{ display: 'inline-block', ...fadeUp(f, w(6, 'odd', 1), 8) }}>= <span style={{ color: '#d98600' }}>odd</span></span>
        </div>
      </Win>
    </>
  );
};

// ---------- the rule ----------

const PAIRS: [string, string, string][] = [['two plus nine', 'nine', C.primary], ['three plus eight', 'eight', C.violet], ['four plus seven', 'seven', C.blue], ['five plus six', 'six', '#d98600']];

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const vi = (n: number) => T`{\color{#7b61ff}\mathbf{${n}}}`;
  const card = (x: number, title: string, tex: string, start: number) => (
    <div style={{ ...CARD, left: x, top: 135, width: 840, height: 170, padding: '16px 40px', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: C.muted, lineHeight: 1.2 }}>{title}</div>
      <Tex tex={tex} size={60} />
    </div>
  );
  const two = w(1, 'two');
  const cx = (i: number) => 1010 + i * 104;
  const cy = 650;
  return (
    <>
      <Win to={ls(scene, 2)}>
        {card(100, 'odd length', `4+5+6 = ${vi(3)} \\times 5`, w(0, 'length'))}
        {card(980, 'odd pair sum', `2+3+4+5 = 2 \\times ${vi(7)}`, w(0, 'pair sum'))}
        <Text x={960} y={318} w={1700} size={56} weight={900} align="center" color={C.violet} style={fadeUp(f, w(0, 'odd factor'))}>Total has an odd factor bigger than 1</Text>
        {FAILS.map((n, i) => {
          const x = i < 4 ? 140 : 880;
          const y = 415 + (i < 4 ? i : i - 4) * 78;
          return <Eq key={n} x={x} y={y} size={58} parts={[[`${n}`, w(1, 'all') + i * 3, C.red], n === 1 ? [T`\text{: no 2s at all}`, w(1, 'counting')] : [n === 2 ? T`\text{: one 2}` : `= ${range(i).map(() => '2').join(T` \times `)}`, two + i * 3]]} />;
        })}
        <Text x={880} y={665} w={940} size={56} weight={900} color={C.red} style={fadeUp(f, w(1, 'only odd'))}>Only odd factor: 1</Text>
        <Text x={880} y={745} w={940} size={56} weight={900} color={C.red} style={fadeUp(f, w(1, 'no run'))}>✗ No run can make them</Text>
      </Win>
      <Win from={ls(scene, 2)}>
        <Text x={960} y={140} w={1760} size={56} weight={900} align="center" color={C.violet}>
          Every other number: odd factor &gt; 1 <span style={{ opacity: ease(f, w(2, 'build'), 10) }}>→ build a run</span>
        </Text>
        <Win to={w(3, 'eighteen')}>
          {[[6, 2, 3], [20, 4, 5], [28, 4, 7]].map(([n, a, odd], i) => <Eq key={n} x={750} y={290 + i * 130} size={84} parts={[[`${n} = ${a} \\times ${vi(odd)}`, w(2, 'odd factor') + i * 16]]} />)}
        </Win>
        <Eq x={130} y={260} size={68} parts={[['18', w(3, 'eighteen')], [T`=3\times`, w(3, 'three')], ['6', w(3, 'six')]]} />
        <Text x={130} y={360} w={700} size={50} weight={800} color={C.muted} style={fadeUp(f, w(3, 'three numbers'))}>3 numbers around 6</Text>
        {[5, 6, 7].map((n, i) => <Tile key={n} x={130 + i * 112} y={440} n={n} size={96} color={C.primary} filled style={fadeUp(f, n === 6 ? w(3, 'six', 1) : w(3, i ? 'seven' : 'five'), 8)} />)}
        <Eq x={1010} y={260} size={68} parts={[['44', w(4, 'forty-four')], [T`=4\times`, w(4, 'four')], ['11', w(4, 'eleven')]]} />
        <Win from={w(4, 'eleven numbers')} to={w(5, 'pair sum')}>
          <Text x={1010} y={360} w={860} size={50} weight={800} color={C.muted}>11 numbers around 4</Text>
          {range(11).map((i) => <Tile key={i} x={1010 + i * 78} y={450} n={i < 1 ? '−1' : i - 1} size={72} color={i < 2 ? C.red : i === 5 ? C.blue : C.muted} filled cross={i < 2 ? w(4, 'below') : undefined} style={fadeUp(f, w(4, 'around') + Math.abs(i - 5) * 4, 8)} />)}
          <Text x={1010} y={550} w={860} size={50} weight={900} color={C.red} style={fadeUp(f, w(4, 'below'))}>✗ goes below 1</Text>
        </Win>
        <Win from={w(5, 'pair sum')}>
          <Text x={1010} y={360} w={860} size={50} weight={800} color={C.muted}>
            pair sum 11<span style={{ opacity: ease(f, w(5, 'four pairs'), 8) }}>: 4 pairs</span>
          </Text>
          <Stage>
            {PAIRS.map(([p, , col], i) => {
              const a = cx(i) + 44;
              const b = cx(7 - i) + 44;
              const h = 60 + (3 - i) * 45;
              const s = f >= w(6, p);
              return <path key={i} d={`M ${a} ${cy - 8} C ${a} ${cy - h}, ${b} ${cy - h}, ${b} ${cy - 8}`} fill="none" stroke={s ? col : C.line} strokeWidth={7} strokeLinecap="round" opacity={ease(f, w(5, 'four pairs') + i * 6, 10)} />;
            })}
          </Stage>
          {range(8).map((i) => {
            const [p, last, col] = PAIRS[Math.min(i, 7 - i)];
            const s = i < 4 ? w(6, p) : w(6, last);
            const on = f >= s;
            return <Tile key={i} x={cx(i)} y={cy} n={on ? i + 2 : ''} color={on ? col : C.muted} filled={on} dashed={!on} style={{ opacity: ease(f, w(5, 'four pairs') + Math.min(i, 7 - i) * 6, 10) }} />;
          })}
          <Eq x={1010} y={757} size={64} color={C.green} parts={[[T`44 = 2 + 3 + \dots + 9`, w(6, 'two through')]]} />
        </Win>
        <Text x={130} y={570} w={800} size={52} weight={900} color={C.red} style={fadeUp(f, w(7, 'only'))}>Only the powers of 2 fail</Text>
        <Fails x={130} y={650} start={(i) => w(7, 'powers') + i * 3} size={88} pitch={102} />
        <Text x={130} y={748} w={700} size={68} weight={900} color={C.green} style={fadeUp(f, w(7, 'seven'))}>7 numbers ✓</Text>
        <Chime start={lineEnd(scene, 7)} />
      </Win>
    </>
  );
};

// ---------- traps ----------

const TrapRow: React.FC<{ missing?: { n: number; at: number }[]; back?: number; extra?: React.ReactNode; slots?: number }> = ({ missing = [], back = 1e9, extra, slots = 7 }) => {
  const f = useCurrentFrame();
  const x0 = 960 - (slots * 140 - 20) / 2;
  return (
    <>
      {FAILS.map((n, i) => {
        const m = missing.find((q) => q.n === n);
        const gone = m && f >= m.at && f < back;
        return <Tile key={n} x={x0 + i * 140} y={430} n={n} size={120} color={m && f >= back ? C.green : gone ? C.red : C.muted} filled={!gone} dashed={gone} style={{ opacity: gone ? 0.75 : 1 }} />;
      })}
      {extra}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const big = (y: number, t: React.ReactNode, start: number, color: string = C.ink) => <Text x={960} y={y} w={1700} size={60} weight={900} align="center" color={color} style={fadeUp(f, start)}>{t}</Text>;
  const x9 = (i: number) => 960 - (9 * 140 - 20) / 2 + i * 140;
  return (
    <>
      <ChoiceRow x={205} y={160} w={270} gap={40} start={() => 0} okAt={-20} wrongAt={[w(0, 'five'), w(1, 'six'), 1e9, w(2, 'eight'), w(3, 'nine')]} />
      <Win to={w(1, 'what')}>
        {big(320, 'Forgot 1 and 2', w(0, 'forgot'), C.red)}
        <TrapRow missing={[{ n: 1, at: w(0, 'one') }, { n: 2, at: w(0, 'two') }]} />
        <Eq x={590} y={610} size={84} parts={[['1+2', w(0, 'smallest')], ['=3', w(0, 'three')]]} />
        <Text x={1090} y={628} w={700} size={56} weight={800} color={C.muted} style={fadeUp(f, w(0, 'smallest'))}>smallest run</Text>
      </Win>
      <Win from={w(1, 'what')} to={w(2, 'what')}>
        {big(320, 'Forgot 1', w(1, 'forgot'), C.red)}
        <TrapRow missing={[{ n: 1, at: w(1, 'one') }]} back={w(1, 'counts')} />
        {big(610, 'No run makes 1', w(1, 'no run'))}
        {big(700, '1 counts!', w(1, 'counts'), C.green)}
      </Win>
      <Win from={w(2, 'what')} to={w(3, 'needs')}>
        {big(320, 'Doubled once more', w(2, 'doubled'), C.red)}
        <TrapRow slots={9} extra={<Tile x={x9(7) + 60} y={430} n={128} w={160} size={120} color={C.red} dashed cross={w(2, 'too big')} style={fadeUp(f, w(2, 'once'), 8)} />} />
        <Eq x={790} y={610} size={84} color={C.red} parts={[['128', w(2, 'one hundred')], ['> 100', w(2, 'too big')]]} />
      </Win>
      <Win from={w(3, 'needs')}>
        {big(320, 'Needs 2 more fails', w(3, 'two more'), C.red)}
        <TrapRow slots={9} extra={[7, 8].map((i) => <Tile key={i} x={x9(i)} y={430} n={f >= w(3, 'all') ? '✗' : ''} size={120} color={C.red} dashed style={fadeUp(f, w(3, 'two more') + (i - 7) * 6, 8)} />)} />
        {big(610, 'All the others: odd factor bigger than 1', w(3, 'odd factor'))}
        {big(700, 'so a run can make them', w(3, 'bigger'), C.primary)}
      </Win>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const less = wf(scene, 0, 'less than');
  return (
    <>
      <Text x={960} y={135} w={1500} size={72} weight={900} align="center" color={C.violet}>Ready for a challenge?</Text>
      <QCard x={100} y={260} w={1720} size={64} limit={1000} start={wf(scene, 0, 'same')} marks={[less, 1e9, 1e9]} />
      <Eq x={660} y={660} size={96} parts={[['100', wf(scene, 0, 'now'), C.muted], [T`{}\to{}`, less], ['1000', wf(scene, 0, 'one thousand'), C.violet]]} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const X = 100;
  const Y = 400;
  const more: [number, number][] = [[128, w(1, 'one hundred')], [256, w(1, 'two hundred')], [512, w(1, 'five hundred')], [1024, w(1, 'next')]];
  const bx = (i: number) => X + 7 * 112 + 60 + i * 206;
  const mid = (i: number) => (i < 0 ? X + 6 * 112 + 50 : bx(i) + 80);
  const ten = w(3, 'ten');
  return (
    <>
      <Text x={X} y={150} w={1500} size={64} weight={900} color={C.red} style={fadeUp(f, w(0, 'fails'))}>
        The fails: <span style={{ opacity: ease(f, w(0, 'powers'), 8) }}>powers of 2</span>
      </Text>
      <Fails x={X} y={Y} start={(i) => w(0, 'seven') + i * 3} size={100} pitch={112} />
      <Stage>
        {range(4).map((i) => {
          const s = i ? more[i][1] : w(0, 'doubling');
          const [a, b] = [mid(i - 1), mid(i)];
          return (
            <g key={i} opacity={ease(f, s, 8)}>
              <path d={`M ${a} ${Y - 14} C ${a + 20} ${Y - 74}, ${b - 20} ${Y - 74}, ${b - 4} ${Y - 26}`} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
              <path d={`M ${b - 20} ${Y - 34} L ${b + 10} ${Y - 38} L ${b} ${Y - 10} Z`} fill={C.violet} />
              <text x={(a + b) / 2} y={Y - 80} fontFamily={NUNITO} fontSize={50} fontWeight={900} fill={C.violet} textAnchor="middle">×2</text>
            </g>
          );
        })}
      </Stage>
      {more.map(([n, s], i) => <Tile key={n} x={bx(i)} y={Y} n={n} size={100} w={160} color={i < 3 ? C.red : C.muted} filled={i < 3} cross={i < 3 ? undefined : w(1, 'over')} style={fadeUp(f, s, 8)} />)}
      <Text x={bx(3) - 60} y={Y + 118} w={280} size={50} weight={900} align="left" color={C.muted} style={fadeUp(f, w(1, 'over'))}>over 1000</Text>
      <Eq x={520} y={620} size={110} parts={[['7', ls(scene, 2), C.red], ['+3', w(2, 'three'), C.red], ['=10', ten, C.green]]} />
      <Text x={1190} y={640} w={600} size={96} weight={900} color={C.green} style={{ opacity: ease(f, ten, 6), transform: `scale(${pop(f, ten)})`, transformOrigin: '0 50%' }}>numbers!</Text>
      <Chime start={lineEnd(scene, 3)} />
      <Confetti x={960} y={600} start={ten} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  return (
    <>
      <Win to={ls(scene, 1)}>
        <div style={{ ...CARD, left: 160, top: 170, width: 1600, height: 600 }} />
        <Text x={230} y={210} w={800} size={56} weight={900} color={C.primary}>The big idea</Text>
        <Text x={230} y={320} w={1460} size={68} weight={900} style={fadeUp(f, w(0, "every run's"))}>Every run's total</Text>
        <Text x={230} y={420} w={1460} size={68} weight={900} color={C.violet} style={fadeUp(f, w(0, 'odd factor'))}>→ an odd factor bigger than 1</Text>
        <Text x={230} y={580} w={1460} size={68} weight={900} color={C.red} style={fadeUp(f, w(0, 'never'))}>
          ✗ never a power of 2
        </Text>
      </Win>
      <Win from={ls(scene, 1)}>
        <Text x={960} y={250} w={1400} size={76} weight={900} align="center">Try it before dinner</Text>
        <Eq x={700} y={420} size={130} parts={[['13', w(1, 'thirteen'), C.primary], [T`={?}+{?}`, w(1, 'neighbors'), C.violet]]} />
      </Win>
      <SignOff start={w(1, 'catch')} text="Catch you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(100),
  board: BoardScene,
  board2: Board2,
  blocks: Blocks,
  rule: Rule,
  traps: Traps,
  variant: Variant,
  try2: makePause(1000),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="u" style={{ fontSize: 82 }}>Unbuildable</span>, <span key="n" style={{ fontSize: 82, color: C.red }}>Numbers</span>]}>
    <div style={{ position: 'relative', width: 620, height: 600 }}>
      <Tile x={190} y={20} n="?" size={240} color={C.violet} dashed style={{ fontSize: 170, borderWidth: 9 }} />
      <Tile x={40} y={340} n={12} size={220} color={C.primary} filled style={{ transform: 'rotate(-7deg)' }} />
      <Tile x={360} y={340} n={13} size={220} color={C.primary} filled style={{ transform: 'rotate(7deg)' }} />
      <svg width={620} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polyline points="318,310 292,380 326,440 294,510 318,590" fill="none" stroke={C.red} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </ThumbFrame>
);
