import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-three-dice-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json); throws when missing. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
/** Pop/fade-in box centred on (x, y). */
const At: React.FC<{ x: number; y: number; start?: number; end?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, start = 0, end = INF, children, style }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * pop(f, start)})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, ...style }}>
      {children}
    </div>
  );
};
const Txt: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ size = 52, color = INK, children, ...p }) => (
  <At {...p}><span style={{ fontSize: size, fontWeight: 900, color }}>{children}</span></At>
);
const Chip: React.FC<{ x: number; y: number; start?: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ color, size = 52, soft, children, ...p }) => (
  <At {...p}>
    <div style={{ background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 34px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  </At>
);
/** Parts on one baseline, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 72, color = INK, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8), color }}><Tex tex={i > 0 && t.startsWith('=') ? `{}${t}` : t} size={size} /></span>)}
    </div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};
const Face: React.FC<{ v: number; s: number; violet?: boolean; num?: boolean; rot?: number }> = ({ v, s, violet, num, rot = 0 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ display: 'block', flexShrink: 0, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(0 4px 8px rgba(30,40,80,0.14))' }}>
    <rect x={3} y={3} width={94} height={94} rx={20} fill={violet ? VIO : '#fff'} stroke={violet ? VIO : '#b9c0d4'} strokeWidth={5} />
    {num || !PIPS[v]
      ? <text x={50} y={54} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={violet ? '#fff' : INK}>{v}</text>
      : PIPS[v].map(([i, j], k) => <circle key={k} cx={27 + i * 23} cy={27 + j * 23} r={9.5} fill={violet ? '#fff' : INK} />)}
  </svg>
);
/** Die centred on (x, y). */
const Die: React.FC<{ x: number; y: number; v: number; s?: number; violet?: boolean; num?: boolean; start?: number; end?: number; rot?: number }> = ({ x, y, v, s = 130, violet, num, start = 0, end = INF, rot }) => (
  <At x={x} y={y} start={start} end={end}><Face v={v} s={s} violet={violet} num={num} rot={rot} /></At>
);
/** A row of small dice as one inline unit. */
const Dice: React.FC<{ v: number[]; s?: number; num?: boolean; times?: boolean }> = ({ v, s = 90, num, times }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>{v.map((n, i) => <Fragment key={i}>{times && i > 0 && <span style={{ fontSize: 48, fontWeight: 900 }}>×</span>}<Face v={n} s={s} num={num} /></Fragment>)}</span>
);

// ---------- question card + choices ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w = 1800, sz = 58, m1 = INF, m2 = INF, m3 = INF }) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Three fair six-sided dice')} are rolled. What is the probability that the {mk(m2, 'product')} of the three numbers is a {mk(m3, 'perfect square')}?
    </div>
  );
};
const CHOICES = [T`\dfrac{1}{27}`, T`\dfrac{4}{27}`, T`\dfrac{1}{6}`, T`\dfrac{19}{108}`, T`\dfrac{2}{9}`];
const ChoiceRow: React.FC<{ x?: number; y: number; greenAt?: number }> = ({ x = 960, y, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 26, whiteSpace: 'nowrap', opacity: ease(f, 0, 8) }}>
      {CHOICES.map((v, i) => {
        const g = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, background: g ? OK : C.card, color: g ? '#fff' : INK, borderRadius: 20, padding: '14px 30px', fontSize: 50, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${g ? Math.min(1.14, pop(f, greenAt)) : 1})` }}>
            <span style={{ color: g ? '#fff' : VIO }}>{'ABCDE'[i]}</span><Tex tex={v} size={56} />{g ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Tumble: React.FC<{ x: number; y: number; v: number; land: number; s: number }> = ({ x, y, v, land, s }) => {
  const f = useCurrentFrame();
  const rolling = f < land;
  return <Die x={x} y={y} s={s} v={rolling ? 1 + ((Math.floor(f / 5) + v) % 6) : v} rot={rolling ? ((land - f) * 14) % 360 : 0} />;
};
const Intro: SceneComponent = ({ scene }) => {
  const sqAt = wf(scene, 0, 'perfect');
  return (
    <>
      <Tumble x={330} y={480} v={5} land={wf(scene, 0, 'dice')} s={210} />
      <Txt x={495} y={480} size={100}>×</Txt>
      <Tumble x={660} y={480} v={2} land={wf(scene, 0, 'dice') + 8} s={210} />
      <Txt x={825} y={480} size={100}>×</Txt>
      <Tumble x={990} y={480} v={4} land={wf(scene, 0, 'dice') + 16} s={210} />
      <Txt x={1200} y={480} size={110} start={wf(scene, 0, 'land')}>=</Txt>
      <At x={1490} y={480} start={sqAt}>
        <div style={{ width: 290, height: 290, border: `12px solid ${VIO}`, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 160, fontWeight: 900, color: VIO }}>?</div>
      </At>
      <Txt x={1490} y={700} start={wf(scene, 0, 'square')} color={VIO} size={56}>a square?</Txt>
    </>
  );
};

// ---------- question, asked, pause ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard sz={62} m1={wf(scene, 1, 'three')} m2={wf(scene, 2, 'product')} m3={wf(scene, 2, 'perfect square')} />
    <ChoiceRow y={460} />
    {[5, 2, 4].map((v, i) => <Die key={v} x={760 + i * 200} y={740} v={v} s={140} />)}
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const nine = wf(scene, 0, 'nine');
  return (
    <>
      <QCard y={125} sz={52} />
      <ChoiceRow y={330} />
      <Chip x={470} y={580} start={wf(scene, 0, 'multiply')} color={VIO} soft size={60}>product = multiply</Chip>
      <Chip x={470} y={720} start={wf(scene, 0, 'perfect')} color={GRN} soft size={54}>square = a number × itself</Chip>
      <Win from={nine}>
        {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: 1090 + c * 90, top: 525 + r * 90, width: 70, height: 70, borderRadius: 14, background: GRN }} />
        )))}
      </Win>
      <Eq x={1600} y={650} size={88} parts={[[T`9`, nine], [T`= 3 \times 3`, wf(scene, 0, 'three times three')]]} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1300} sz={60} />
    <div style={{ position: 'absolute', left: 710, top: 0 }}><ChoiceRow x={0} y={490} /></div>
    {[5, 2, 4].map((v, i) => <Die key={v} x={510 + i * 200} y={760} v={v} s={120} />)}
    <Countdown scene={scene} seconds={5} x={1630} y={470} tick={TICK} />
  </>
);

// ---------- tally (solution 1) ----------
const ROWS = ['3 square faces', '2 square faces', '1 square face', 'no square face'];
const Tally: React.FC<{ vals: ([number, number] | null)[]; start?: number }> = ({ vals, start = -99 }) => {
  const f = useCurrentFrame();
  return (
    <Win from={start}>
      {ROWS.map((r, i) => {
        const v = vals[i];
        const on = !!v && f >= v[1];
        return (
          <div key={r} style={{ position: 'absolute', left: 1330, top: 200 + i * 140, width: 540, height: 116, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `4px solid ${on ? VIO : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>
            <span>{r}</span>
            <span style={{ fontSize: 64, fontWeight: 900, color: VIO, transform: `scale(${on ? Math.min(1.2, pop(f, v![1])) : 1})` }}>{on ? v![0] : ''}</span>
          </div>
        );
      })}
    </Win>
  );
};

// ---------- solution 1 ----------
const Faces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const t1 = wf(scene, 1, 'one'), t4 = wf(scene, 1, 'four');
  const slide = wf(scene, 2, 'square face');
  const sp = ease(f, slide, 24);
  const same = wf(scene, 2, 'changes');
  const row = (y: number, a: number, b: number, p: number, q: number, good: boolean) => (
    <>
      <Die x={160} y={y} v={a} />
      <Txt x={255} y={y} size={56}>×</Txt>
      <Die x={350} y={y} v={b} />
      <Txt x={445} y={y} size={56} start={slide + 14}>×</Txt>
      <Die x={540 + (1 - sp) * 460} y={y} v={4} violet start={slide} />
      <Eq x={760} y={y} parts={[[`= ${p}`, L[2]]]} end={slide + 12} />
      <Eq x={760} y={y} parts={[[`= ${q}`, slide + 14]]} />
      <Chip x={1120} y={y} start={L[2] + 8} color={good ? OK : RED}>{good ? '✓ square' : '✗ not square'}</Chip>
    </>
  );
  return (
    <>
      <Win to={L[1]}>
        {[5, 2, 4].map((v, i) => <Die key={v} x={660 + i * 300} y={340} v={v} s={180} />)}
        <Eq x={960} y={620} size={96} parts={[[T`6 \times{}`, wf(scene, 0, 'six')], [T`6 \times{}`, wf(scene, 0, 'six', 1)], [T`6`, wf(scene, 0, 'six', 2)], [T`= 216`, wf(scene, 0, 'two hundred')]]} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        {[1, 2, 3, 4, 5, 6].map((v, i) => (
          <Die key={v} x={335 + i * 250} y={380} v={v} s={180} violet={(v === 1 && f >= t1) || (v === 4 && f >= t4)} />
        ))}
        <Eq x={335} y={580} color={VIO} parts={[[T`1 = 1 \times 1`, t1]]} />
        <Eq x={1085} y={580} color={VIO} parts={[[T`4 = 2 \times 2`, t4]]} />
        <Chip x={960} y={750} start={wf(scene, 1, 'square faces')} color={VIO}>square faces</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        {row(320, 5, 5, 25, 100, true)}
        {row(590, 2, 5, 10, 40, false)}
        <Chip x={720} y={780} start={same} color={INK} soft>the answer to “square?” stays the same</Chip>
      </Win>
      <Win from={L[3]}>
        <Txt x={640} y={420} start={wf(scene, 3, 'sort')} size={64}>Sort the rolls by their</Txt>
        <Chip x={640} y={540} start={wf(scene, 3, 'square faces')} color={VIO} size={64}>number of square faces</Chip>
        <Tally vals={[null, null, null, null]} start={wf(scene, 3, 'sort')} />
      </Win>
    </>
  );
};

const Spots: React.FC<{ x: number; y: number; k: number; start: number }> = ({ x, y, k, start }) => (
  <At x={x} y={y} start={start} style={{ gap: 8 }}>
    {[0, 1, 2].map((i) => <div key={i} style={{ width: 64, height: 64, borderRadius: 15, boxSizing: 'border-box', background: i === k ? VIO : '#fff', border: `5px solid ${i === k ? VIO : '#b9c0d4'}` }} />)}
  </At>
);
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const vals: ([number, number] | null)[] = [[8, wf(scene, 0, 'eight')], [0, wf(scene, 1, 'zero')], [24, wf(scene, 6, 'twenty-four')], null];
  const tick = Math.floor(f / 14);
  const pairs: [number, number, string][] = [[2, 3, 'six'], [2, 5, 'ten'], [2, 6, 'twelve'], [3, 5, 'fifteen'], [3, 6, 'eighteen'], [5, 6, 'thirty']];
  const none = wf(scene, 3, 'no squares');
  return (
    <>
      <Tally vals={vals} />
      <Win to={L[1]}>
        {[0, 1, 2].map((i) => <Die key={i} x={390 + i * 240} y={320} s={180} violet v={(tick >> i) & 1 ? 4 : 1} />)}
        <Txt x={630} y={470} start={wf(scene, 0, 'two choices') } color={VIO}>2 choices each</Txt>
        <Eq x={630} y={610} size={96} parts={[[T`2 \times{}`, wf(scene, 0, 'two', 1)], [T`2 \times{}`, wf(scene, 0, 'two', 2)], [T`2`, wf(scene, 0, 'two', 3)], [T`= 8`, wf(scene, 0, 'eight')]]} />
        <Chip x={630} y={770} start={wf(scene, 0, 'all of')} color={OK}>✓ all 8 work</Chip>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Die x={390} y={320} s={180} violet v={1} />
        <Die x={630} y={320} s={180} violet v={4} />
        <Die x={870} y={320} s={180} v={[2, 3, 5, 6][tick % 4]} />
        <Txt x={630} y={530} start={wf(scene, 1, 'two', 1)} size={60}>last die: 2, 3, 5 or 6</Txt>
        <Chip x={630} y={660} start={wf(scene, 1, 'none')} color={RED} size={60}>✗ none is a square</Chip>
        <Txt x={630} y={790} start={wf(scene, 1, 'zero')} size={64} color={RED}>0 rolls</Txt>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Die x={330} y={380} s={180} violet v={4} />
        <Die x={630} y={380} s={180} v={2} />
        <Die x={870} y={380} s={180} v={3} />
        <At x={750} y={540} start={wf(scene, 2, 'other')}><div style={{ width: 430, height: 50, border: `8px solid ${VIO}`, borderTop: 'none', borderRadius: '0 0 24px 24px' }} /></At>
        <Txt x={750} y={660} start={wf(scene, 2, 'multiply')} size={64} color={VIO}>must be a square</Txt>
      </Win>
      <Win from={L[3]} to={L[4]}>
        {pairs.map(([a, b, w], i) => {
          const x = 370 + (i % 2) * 610, y = 300 + Math.floor(i / 2) * 180;
          const t = wf(scene, 3, w);
          return (
            <div key={w}>
              <At x={x} y={y} start={t}><Dice v={[a, b]} times /><Tex tex={`= ${a * b}`} size={72} /><span style={{ fontSize: 60, fontWeight: 900, color: RED, opacity: ease(f, none, 8) }}>✗</span></At>
            </div>
          );
        })}
        <Chip x={680} y={800} start={none} color={RED}>no squares</Chip>
      </Win>
      <Win from={L[4]} to={L[5]}>
        <Die x={330} y={380} s={180} violet v={4} />
        <Die x={630} y={380} s={180} v={5} />
        <Die x={870} y={380} s={180} v={5} />
        <Eq x={750} y={580} size={96} parts={[[T`5 \times 5`, wf(scene, 4, 'five')], [T`= 25`, wf(scene, 4, 'five', 1) + 10]]} />
        <Chip x={750} y={730} start={wf(scene, 4, 'always')} color={OK} size={60}>✓ always works</Chip>
      </Win>
      <Win from={L[5]}>
        <Txt x={210} y={250} start={wf(scene, 5, 'three spots')}>3 spots</Txt>
        {[0, 1, 2].map((k) => <Spots key={k} x={560 + k * 300} y={250} k={k} start={wf(scene, 5, 'three spots') + k * 8} />)}
        <Txt x={210} y={430} start={wf(scene, 5, 'two faces')}>2 faces</Txt>
        <Die x={560} y={430} s={120} violet v={1} start={wf(scene, 5, 'two faces')} />
        <Die x={710} y={430} s={120} violet v={4} start={wf(scene, 5, 'two faces') + 8} />
        <Txt x={210} y={610} start={wf(scene, 5, 'four matching')}>4 pairs</Txt>
        {[2, 3, 5, 6].map((v, i) => (
          <At key={v} x={500 + i * 220} y={610} start={wf(scene, 5, 'four matching') + i * 6}><Dice v={[v, v]} s={84} /></At>
        ))}
        <Eq x={660} y={790} size={88} parts={[[T`3 \times{}`, wf(scene, 6, 'three')], [T`2 \times{}`, wf(scene, 6, 'two')], [T`4`, wf(scene, 6, 'four')], [T`= 24`, wf(scene, 6, 'twenty-four')]]} />
      </Win>
    </>
  );
};

const NoneScene: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const vals: ([number, number] | null)[] = [[8, 0], [0, 0], [24, 0], [6, wf(scene, 3, 'then one') + 6]];
  const triple = (y: number, v: number[], t: number, eq: string, res: number, tr: number, ok: boolean) => (
    <>
      <At x={330} y={y} start={t}><Dice v={v} s={110} /></At>
      <Eq x={830} y={y} parts={[[eq, t + 6], [`= ${res}`, tr]]} />
      <Chip x={1200} y={y} start={tr + 6} color={ok ? OK : RED}>{ok ? '✓' : '✗'}</Chip>
    </>
  );
  const orders = [[2, 3, 6], [2, 6, 3], [3, 2, 6], [3, 6, 2], [6, 2, 3], [6, 3, 2]];
  const so = wf(scene, 3, 'six orders');
  const spoil = wf(scene, 0, 'spoils');
  const differ = wf(scene, 1, 'differ');
  return (
    <>
      <Tally vals={vals} />
      <Win to={differ}>
        <Die x={330} y={380} s={180} v={3} />
        <Die x={540} y={380} s={180} v={3} />
        <At x={435} y={380} start={wf(scene, 0, 'square', 1)} end={spoil}><div style={{ width: 440, height: 230, border: `8px solid ${OK}`, borderRadius: 30 }} /></At>
        <Die x={900} y={380} s={180} v={5} start={wf(scene, 0, 'third')} />
        <Chip x={620} y={600} start={wf(scene, 0, 'square', 1)} end={spoil} color={OK} size={60}>✓ a square</Chip>
        <Eq x={620} y={600} size={88} parts={[[T`9 \times 5 = 45`, spoil]]} />
        <Chip x={620} y={750} start={spoil} color={RED} size={60}>✗ spoiled</Chip>
      </Win>
      <Win from={differ} to={L[2]}>
        <Txt x={660} y={240} start={differ} size={60} color={VIO}>all three differ</Txt>
        {triple(430, [2, 3, 5], wf(scene, 1, 'two three five'), T`2 \times 3 \times 5`, 30, wf(scene, 1, 'thirty'), false)}
        {triple(640, [2, 5, 6], wf(scene, 1, 'two five six'), T`2 \times 5 \times 6`, 60, wf(scene, 1, 'sixty'), false)}
      </Win>
      <Win from={L[2]} to={L[3]}>
        {triple(310, [3, 5, 6], wf(scene, 2, 'three five six'), T`3 \times 5 \times 6`, 90, wf(scene, 2, 'ninety'), false)}
        {triple(540, [2, 3, 6], wf(scene, 2, 'two times'), T`2 \times 3 \times 6`, 36, wf(scene, 2, 'thirty-six'), true)}
        <Eq x={720} y={740} size={110} color={OK} parts={[[T`36 = 6 \times 6`, wf(scene, 2, 'six times six')]]} />
      </Win>
      <Win from={L[3]}>
        {orders.map((o, i) => (
          <At key={i} x={380 + (i % 2) * 540} y={240 + Math.floor(i / 2) * 150} start={i === 0 ? L[3] + 6 : so + i * 3}><Dice v={o} s={110} /></At>
        ))}
        <Eq x={650} y={720} size={96} parts={[[T`3 \times{}`, wf(scene, 3, 'three')], [T`2 \times{}`, wf(scene, 3, 'then two', 0, 1)], [T`1`, wf(scene, 3, 'then one', 0, 1)], [T`= 6`, wf(scene, 3, 'then one') + 6]]} />
      </Win>
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const t19 = wf(scene, 2, 'nineteen');
  const end = lineEnd(scene, 2);
  return (
    <>
      <Tally vals={[[8, 0], [0, 0], [24, 0], [6, 0]]} />
      <Eq x={650} y={220} size={96} parts={[[T`8 + 24`, wf(scene, 0, 'eight')], [T`{} + 6`, wf(scene, 0, 'six')], [T`= 38`, wf(scene, 0, 'thirty-eight')]]} />
      <Eq x={350} y={465} size={96} parts={[[T`\dfrac{38}{216}`, wf(scene, 1, 'thirty-eight')]]} />
      <Chip x={630} y={465} start={wf(scene, 1, 'halve')} color={VIO}>÷ 2</Chip>
      <Eq x={960} y={465} size={110} color={OK} parts={[[T`= \dfrac{19}{108}`, t19]]} />
      <ChoiceRow x={700} y={685} greenAt={wf(scene, 2, 'choice')} />
      <Confetti x={960} y={465} start={L3 + 6} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the 6 × 6 table ----------
const TX = 190, TY = 250, CW = 100, CH = 96;
const kind = (a: number, b: number) => {
  const s = (n: number) => n === 1 || n === 4;
  if (a === b || (s(a) && s(b))) return 'two';
  if (s(a) || s(b)) return 'copy';
  if (a !== 5 && b !== 5) return 'miss';
  return 'none';
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 10 }, (_, i) => at(scene, i));
  const tMatch = wf(scene, 1, 'match'), t14 = wf(scene, 1, 'one and four');
  const tTwo = wf(scene, 2, 'two ways');
  const tCopyHi = wf(scene, 3, 'beside'), tCopy = wf(scene, 4, 'sixteen boxes');
  const tMissHi = wf(scene, 5, 'two different'), tMiss = wf(scene, 6, 'six boxes');
  const tNoneHi = wf(scene, 7, 'beside'), tNone = wf(scene, 7, 'zero');
  const cell = (a: number, b: number) => {
    const k = kind(a, b);
    let bg = '#fff', txt = '', col = INK, on = 0;
    if (k === 'two') { on = a === b ? tMatch : t14; if (f >= on) bg = 'rgba(33,196,93,0.30)'; if (f >= tTwo) txt = '2'; }
    if (k === 'copy') { if (f >= tCopyHi) bg = C.violetSoft; if (f >= tCopy) { txt = '1'; col = VIO; } }
    if (k === 'miss') { if (f >= tMissHi) bg = 'rgba(245,159,10,0.28)'; if (f >= tMiss) txt = '1'; }
    if (k === 'none') { if (f >= tNoneHi) bg = '#dfe2ea'; if (f >= tNone) { txt = '0'; col = '#66738f'; } }
    return { bg, txt, col };
  };
  const box: [number, number, number, number][] = [[4, 3, L[3], L[4]], [3, 6, L[6], L[7]]];
  return (
    <>
      <Win from={0}>
        <Txt x={TX + 3 * CW} y={150} size={48} color={GREY}>second die →</Txt>
        <div style={{ position: 'absolute', left: 80, top: TY + 3 * CH, transform: 'translate(-50%, -50%) rotate(-90deg)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: GREY }}>← first die</div>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n}>
            <Txt x={TX + (n - 0.5) * CW} y={TY - 34} color={VIO}>{n}</Txt>
            <Txt x={TX - 34} y={TY + (n - 0.5) * CH} color={VIO}>{n}</Txt>
          </div>
        ))}
        {[1, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 4, 5, 6].map((b) => {
          const c = cell(a, b);
          return <div key={`${a}-${b}`} style={{ position: 'absolute', left: TX + (b - 1) * CW, top: TY + (a - 1) * CH, width: CW - 6, height: CH - 6, borderRadius: 14, background: c.bg, border: `3px solid #cfd4e2`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: c.col }}>{c.txt}</div>;
        }))}
        {box.map(([a, b, s, e]) => f >= s && f < e && <div key={s} style={{ position: 'absolute', left: TX + (b - 1) * CW - 6, top: TY + (a - 1) * CH - 6, width: CW + 6, height: CH + 6, border: `8px solid ${INK}`, borderRadius: 18, boxSizing: 'border-box' }} />)}
      </Win>
      <Win to={L[1]}>
        <At x={1340} y={430} start={wf(scene, 0, 'which')}><Dice v={[4, 3]} s={150} /><span style={{ width: 150, height: 150, borderRadius: 30, border: `8px dashed ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, color: VIO }}>?</span></At>
        <Txt x={1340} y={600} start={wf(scene, 0, 'last roll')} size={60}>Which last roll finishes it?</Txt>
      </Win>
      <Win from={L[1]} to={L[3]}>
        <Chip x={1340} y={330} start={tMatch} color={OK} soft>first two match</Chip>
        <Chip x={1340} y={460} start={t14} color={OK} soft>or they are 1 and 4</Chip>
        <Eq x={1340} y={610} size={88} parts={[[T`6 + 2`, wf(scene, 2, 'six')], [T`= 8`, wf(scene, 2, 'eight')]]} />
        <Txt x={1340} y={750} start={wf(scene, 2, 'one or')} color={VIO}>last die: 1 or 4</Txt>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <At x={1340} y={400} start={L[3] + 8}><Dice v={[4, 3]} s={150} /><span style={{ fontSize: 80, fontWeight: 900 }}>→</span><span style={{ opacity: ease(f, wf(scene, 3, 'copy'), 8) }}><Face v={3} s={150} /></span></At>
        <Txt x={1340} y={590} start={wf(scene, 3, 'copy')} size={60}>the last die copies the 3</Txt>
        <Eq x={1340} y={730} size={80} parts={[[T`4 \times 3 \times 3 = 36`, wf(scene, 3, 'copy') + 8]]} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <Chip x={1340} y={340} start={wf(scene, 4, 'two square')} color={VIO}>2 square faces</Chip>
        <Chip x={1340} y={460} start={wf(scene, 4, 'four partners')} color={VIO} soft>4 partners</Chip>
        <Chip x={1340} y={580} start={wf(scene, 4, 'two orders')} color={VIO} soft>2 orders</Chip>
        <Eq x={1340} y={730} size={88} parts={[[T`2 \times 4 \times 2`, wf(scene, 4, 'two orders')], [T`= 16`, tCopy]]} />
      </Win>
      <Win from={L[5]} to={L[6]}>
        <Txt x={1340} y={300} size={60}>two of these three:</Txt>
        <At x={1340} y={440} start={L[5] + 6}><Dice v={[2, 3, 6]} s={140} /></At>
        <Eq x={1340} y={610} size={80} parts={[[T`2 \times 3 \times 6 = 36`, wf(scene, 5, 'all three')]]} />
      </Win>
      <Win from={L[6]} to={L[7]}>
        <At x={1340} y={400}><Dice v={[3, 6]} s={150} /><span style={{ fontSize: 80, fontWeight: 900 }}>→</span><span style={{ opacity: ease(f, wf(scene, 6, 'missing'), 8) }}><Face v={2} s={150} /></span></At>
        <Txt x={1340} y={590} start={wf(scene, 6, 'missing')} size={60}>the last die is the missing 2</Txt>
        <Chip x={1340} y={740} start={tMiss} color="#b45309" soft>6 boxes, 1 way each</Chip>
      </Win>
      <Win from={L[7]} to={L[8]}>
        <At x={1340} y={330} start={L[7] + 8}><Dice v={[5, 2]} s={150} /></At>
        <Eq x={1340} y={490} size={88} parts={[[T`5 \times 2 = 10`, wf(scene, 7, 'two three')]]} />
        <Txt x={1340} y={630} start={wf(scene, 7, 'need')} size={60}>no die can finish it</Txt>
        <Chip x={1340} y={750} start={tNone} color={GREY} size={60}>6 boxes, 0 ways</Chip>
      </Win>
      <Win from={L[8]} to={L[9]}>
        <Eq x={1340} y={380} size={96} parts={[[T`8 \times 2`, wf(scene, 8, 'eight')], [T`= 16`, wf(scene, 8, 'sixteen')]]} />
        <Eq x={1340} y={580} size={96} parts={[[T`16 + 16`, wf(scene, 8, 'add sixteen')], [T`{} + 6`, wf(scene, 8, 'add six')], [T`= 38`, wf(scene, 8, 'thirty-eight')]]} />
        <Chip x={1340} y={740} start={wf(scene, 8, 'thirty-eight') + 8} color={OK} size={60}>✓ same as before</Chip>
      </Win>
      <Win from={L[9]}>
        <Txt x={1340} y={330} size={60} color={GREY}>Use this when</Txt>
        <Chip x={1340} y={480} start={wf(scene, 9, 'exactly')} color={GRN} size={54}>you can work out exactly</Chip>
        <Chip x={1340} y={610} start={wf(scene, 9, 'last step')} color={GRN} size={54}>what the last step must be</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ x: number; y: number; letter: string; frac: string; start: number; strike: number; children: React.ReactNode }> = ({ x, y, letter, frac, start, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 348, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, ...fadeUp(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 30, top: 18, display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 900, color: RED }}>
        {letter}<Tex tex={frac} size={60} />
        <div style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: `rotate(-24deg) scaleX(${ease(f, strike, 12)})` }} />
      </div>
      {children}
    </div>
  );
};
/** Text at (x, y) inside a trap card. */
const In: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 190, right: 20, top: y, textAlign: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, start, 8) }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const a = wf(scene, 0, 'eight'), b = wf(scene, 1, 'missed'), c = wf(scene, 2, 'exactly'), e = wf(scene, 4, 'stopped');
  return (
    <>
      <Trap x={60} y={120} letter="A" frac={CHOICES[0]} start={L[0] + 8} strike={a + 30}>
        <In y={45} start={a}>only 3 square faces</In>
        <In y={165} start={a + 12}><Tex tex={T`\dfrac{8}{216} = \dfrac{1}{27}`} size={60} /></In>
      </Trap>
      <Trap x={980} y={120} letter="B" frac={CHOICES[1]} start={L[1]} strike={b + 40}>
        <In y={45} start={b}>missed 2, 3, 6</In>
        <In y={165} start={b + 20}><Tex tex={T`\dfrac{8 + 24}{216} = \dfrac{32}{216} = \dfrac{4}{27}`} size={60} /></In>
      </Trap>
      <Trap x={60} y={484} letter="C" frac={CHOICES[2]} start={L[2]} strike={L[3]}>
        <In y={16} start={c}>1 last roll for every pair</In>
        <In y={100} start={c + 12}><Tex tex={T`\dfrac{36}{216} = \dfrac{1}{6}`} size={60} /></In>
        <In y={256} start={wf(scene, 3, 'eight')}>8 pairs: 2 ways; 6 pairs: 0</In>
      </Trap>
      <Trap x={980} y={484} letter="E" frac={CHOICES[4]} start={L[4]} strike={e + 45}>
        <In y={45} start={e}>stopped at two dice</In>
        <In y={165} start={wf(scene, 4, 'eight')}><Tex tex={T`\dfrac{8}{36} = \dfrac{2}{9}`} size={60} /></In>
      </Trap>
    </>
  );
};

// ---------- variant ----------
const VF = [1, 2, 3, 4, 5, 6];
const VDice: React.FC<{ y: number; flip: number; s?: number; violet?: (v: number) => number }> = ({ y, flip, s = 170, violet }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VF.map((v, i) => {
        const val = v === 5 && f >= flip ? 9 : v;
        const sq = v === 5 ? (f >= flip ? 9 : 5) : v;
        const p = v === 5 ? ease(f, flip - 8, 16) : 0;
        return (
          <div key={v} style={{ position: 'absolute', left: 335 + i * 250 - s / 2, top: y - s / 2, transform: `scaleX(${v === 5 ? Math.abs(1 - 2 * p) || 0.05 : 1})` }}>
            <Face v={val} s={s} num violet={!!violet && f >= violet(sq)} />
          </div>
        );
      })}
    </>
  );
};
const VCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.4, textAlign: 'center', ...fadeUp(f, start, 8) }}>
      On each die, the 5 becomes a 9.<br />What is the probability that the product is a perfect square?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const flip = wf(scene, 0, 'nine');
  const q = at(scene, 1);
  return (
    <>
      <Chip x={960} y={190} end={q} color={GRN}>Your turn!</Chip>
      <Txt x={960} y={300} start={wf(scene, 0, 'five')} end={q} size={64}>every 5 becomes a 9</Txt>
      <Win from={q}><VCard start={q} /></Win>
      <VDice y={560} flip={flip} />
      <Txt x={960} y={760} start={wf(scene, 0, 'faces')} size={60} color={VIO}>faces 1, 2, 3, 4, 6, 9</Txt>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard start={0} />
    {[1, 2, 3, 4, 9, 6].map((v, i) => <Die key={v} x={190 + i * 210} y={600} v={v} num s={160} />)}
    <Countdown scene={scene} seconds={5} x={1640} y={640} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const times: Record<number, number> = { 1: wf(scene, 0, 'one'), 4: wf(scene, 0, 'four'), 9: wf(scene, 0, 'nine') };
  const t60 = wf(scene, 3, 'sixty');
  return (
    <>
      <VDice y={240} flip={-99} s={140} violet={(v) => times[v] ?? INF} />
      <Win to={L[1]}>
        <Txt x={960} y={520} start={wf(scene, 0, 'three square')} size={72} color={VIO}>3 square faces</Txt>
      </Win>
      <Win from={L[1]} to={L[3]}>
        <Txt x={500} y={440} size={60}>all three square</Txt>
        <Eq x={500} y={580} size={80} parts={[[T`3 \times 3 \times 3`, wf(scene, 1, 'three times')], [T`= 27`, wf(scene, 1, 'twenty-seven')]]} />
        <Txt x={1380} y={440} start={L[2]} size={60}>one square + a pair</Txt>
        <Eq x={1380} y={580} size={80} parts={[[T`3 \times{}`, wf(scene, 2, 'three spots')], [T`3 \times{}`, wf(scene, 2, 'three faces')], [T`3`, wf(scene, 2, 'three pairs')], [T`= 27`, wf(scene, 2, 'twenty-seven')]]} />
        {[2, 3, 6].map((v, i) => <At key={v} x={1130 + i * 250} y={730} start={wf(scene, 2, 'three pairs') + i * 6}><Dice v={[v, v]} s={96} num /></At>)}
      </Win>
      <Win from={L[3]}>
        <At x={460} y={420} start={L[3] + 6}><Dice v={[2, 3, 6]} s={110} num /><span style={{ fontSize: 56, fontWeight: 900, color: VIO }}>in 6 orders</span></At>
        <Eq x={1340} y={420} size={80} parts={[[T`27 + 27 + 6`, wf(scene, 3, 'together')], [T`= 60`, t60]]} />
        <Eq x={460} y={660} size={100} parts={[[T`\dfrac{60}{216}`, t60]]} />
        <Chip x={830} y={660} start={wf(scene, 4, 'twelve')} color={VIO}>÷ 12</Chip>
        <Eq x={1340} y={660} size={120} color={OK} parts={[[T`= \dfrac{5}{18}`, L[5]]]} />
      </Win>
      <Confetti x={1340} y={660} start={L[5] + 6} seed={9} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Chip x={430} y={430} start={wf(scene, 0, 'cases')} end={L2} color={VIO} size={60}>split into cases</Chip>
      <Txt x={740} y={430} start={wf(scene, 0, 'add')} end={L2} size={80}>→</Txt>
      <Chip x={1010} y={430} start={wf(scene, 0, 'add')} end={L2} color={VIO} size={60}>add them up</Chip>
      <Txt x={1297} y={430} start={wf(scene, 0, 'divide')} end={L2} size={80}>→</Txt>
      <Chip x={1540} y={430} start={wf(scene, 0, 'divide')} end={L2} color={OK} size={60}>÷ all rolls</Chip>
      <Eq x={960} y={665} size={96} end={L2} parts={[[T`\dfrac{\text{good rolls}}{\text{all rolls}}`, wf(scene, 0, 'all')]]} />
      <SignOff start={L2 + 2} text="Roll three dice tonight and hunt for squares. Happy multiplying!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-faces': Faces,
  'sol1-cases': Cases,
  'sol1-none': NoneScene,
  'sol1-reveal': Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: three rolled dice multiplied into an unknown square. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Hit or', <span key="m" style={{ color: VIO }}>Miss?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 80, fontWeight: 900 }}>
        <Face v={5} s={170} />×<Face v={2} s={170} />×<Face v={4} s={170} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 36, fontSize: 130, fontWeight: 900 }}>
        =
        <div style={{ width: 280, height: 280, border: `14px solid ${VIO}`, borderRadius: 30, background: '#fff', color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 180 }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);
