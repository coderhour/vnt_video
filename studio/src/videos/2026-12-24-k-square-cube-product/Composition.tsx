import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-k-square-cube-product';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e6;
const OK = C.green;
const RED = C.red;
const ADD = C.primary; // outline of a block that k adds
// Prime colours: twos blue, threes violet, fives orange.
const PC: Record<number, string> = { 2: C.blue, 3: C.violet, 5: '#f07f13' };
/** `base^exp` in the colour of the prime. */
const pw = (p: number, e?: number) => T`\textcolor{${PC[p]}}{${p}${e === undefined ? '' : `^{${e}}`}}`;

// ---------- cues ----------
const DATA = WORDS as unknown as Record<string, [string, number][]>;
const line = (s: Scene, i: number) => {
  if (!s.lines[i]) throw new Error(`no line ${i} in ${s.id}`);
  return s.lines[i].from;
};
/** Scene-relative frame of a spoken phrase in line i (words.json); `skip` = words into the phrase, `nth` = which match. */
const w = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = DATA[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return line(s, i) + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Start of the n-th voiced stretch of line i: the real start of a spoken number whose words are bunched. */
const seg = (s: Scene, i: number, n: number) => {
  const g = (WORDS as unknown as Record<string, number[][]>)[`${s.id}:${i}:segs`]?.[n];
  if (!g) throw new Error(`no voiced stretch ${n} in line ${i} of ${s.id}`);
  return line(s, i) + g[0];
};

// ---------- building blocks ----------
/** Visible from..to, gone in one frame. Fades in when it adds to the screen; `cut` when it replaces another window (a cross-fade overlaps the two layouts). */
const Win: React.FC<{ from?: number; to?: number; cut?: boolean; children: React.ReactNode }> = ({ from = -20, to = INF, cut, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: cut ? 1 : ease(f, from - 1, 8) }}>{children}</div>;
};

type Part = [string, number, string?];
/** KaTeX parts on one baseline, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean }> = ({ x, y, parts, size = 72, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, display: 'flex', alignItems: 'baseline', gap: size * 0.26, whiteSpace: 'nowrap', lineHeight: 1.2 }}>
      {parts.map(([tex, start, color], i) => <div key={i} style={fadeUp(f, start, 8)}><Tex tex={tex} size={size} color={color ?? C.ink} /></div>)}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -20, size = 50, color = C.ink, center, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -30, color, size = 50, center, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; color?: string }> = ({ x, y, w: width, h, color = 'transparent' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
);

/** Outline round a group of blocks. */
const Ring: React.FC<{ x: number; y: number; w: number; h: number; start?: number; color: string }> = ({ x, y, w: width, h, start = -20, color }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22, opacity: ease(f, start, 8) }} />;
};

/** A waiting stamp: grey and dashed until `on`. */
const Stamp: React.FC<{ x: number; y: number; on?: number; size?: number; children: React.ReactNode }> = ({ x, y, on = INF, size = 60, children }) => {
  const f = useCurrentFrame();
  const lit = f >= on;
  const k = lit ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - on) / 16)) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) rotate(-3deg) scale(${k})`, whiteSpace: 'nowrap', border: `6px ${lit ? 'solid' : 'dashed'} ${lit ? ADD : '#b4bac8'}`, color: lit ? '#089c67' : C.muted, background: lit ? '#eafaf4' : 'transparent', borderRadius: 20, padding: '10px 36px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};

/** One prime factor as a block. `added` = brought by k (green outline), `bad` = red outline. */
const Block: React.FC<{ x: number; y: number; p: number | string; S?: number; start?: number; added?: boolean; bad?: boolean; color?: string; op?: number }> = ({ x, y, p, S = 88, start = -30, added, bad, color, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: S, height: S, boxSizing: 'border-box', borderRadius: 16, background: color ?? PC[p as number], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, S * 0.6), fontWeight: 900, opacity: op, transform: `scale(${Math.min(1.12, pop(f, start))})`, boxShadow: bad ? `0 0 0 7px ${RED}` : added ? `0 0 0 7px ${ADD}` : 'none' }}>{p}</div>
  );
};

const GAP = 16;
const slotX = (x: number, i: number, S: number) => x + i * (S + GAP);
const trayW = (n: number, S: number) => n * S + (n - 1) * GAP;
/** Six slots for one prime, filled from the left. Bars above = pairs (square), bars below = threes (cube). */
const Tray: React.FC<{ x: number; y: number; p?: number; given?: number; add?: number[]; S?: number; bars?: boolean; bad?: (i: number) => boolean }> = ({ x, y, p = 2, given = 0, add = [], S = 88, bars = true, bad = () => false }) => (
  <>
    {range(6).map((i) => <div key={`s${i}`} style={{ position: 'absolute', left: slotX(x, i, S), top: y, width: S, height: S, boxSizing: 'border-box', border: '4px dashed #b4bac8', borderRadius: 16 }} />)}
    {bars && [0, 2, 4].map((i) => <div key={`t${i}`} style={{ position: 'absolute', left: slotX(x, i, S), top: y - 24, width: trayW(2, S), height: 7, borderRadius: 4, background: '#8d9ab3' }} />)}
    {bars && [0, 3].map((i) => <div key={`b${i}`} style={{ position: 'absolute', left: slotX(x, i, S), top: y + S + 17, width: trayW(3, S), height: 7, borderRadius: 4, background: '#8d9ab3' }} />)}
    {range(given).map((i) => <Block key={i} x={slotX(x, i, S)} y={y} p={p} S={S} bad={bad(i)} />)}
    {add.map((s, i) => <Block key={`a${i}`} x={slotX(x, given + i, S)} y={y} p={p} S={S} start={s} added bad={bad(given + i)} />)}
  </>
);

/** The product as loose blocks (no slots, so nothing hints at six). */
const Loose: React.FC<{ x: number; y: number; counts: [number, number][]; S?: number; gap?: number; lift?: number }> = ({ x, y, counts, S = 80, gap = 8, lift = 0 }) => {
  let cx = x;
  return (
    <>
      {counts.flatMap(([p, n], g) => range(n).map((i) => {
        const bx = cx;
        cx += S + gap + (i === n - 1 ? 26 : 0);
        const leaving = g === counts.length - 1 && i === n - 1;
        return <Block key={`${p}-${i}`} x={bx} y={y - (leaving ? lift : 0)} p={p} S={S} />;
      }))}
    </>
  );
};
const GIVEN: [number, number][] = [[2, 5], [3, 4], [5, 3]];
const LOOSE_W = 12 * 88 + 3 * 26;

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Big: React.FC<{ x: number; y: number; start: number; tex: string }> = ({ x, y, start, tex }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, whiteSpace: 'nowrap', background: OK, borderRadius: 36, padding: '22px 48px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}><Tex tex={tex} size={96} color="#fff" /></div>;
};

const IsoCube: React.FC<{ cx: number; ty: number; s: number; start: number }> = ({ cx, ty, s, start }) => {
  const f = useCurrentFrame();
  const a = s * 0.866;
  const face = (o: number[], u: number[], v: number[], shade: number) => (
    <g>
      <polygon points={[[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => `${cx + o[0] + u[0] * i + v[0] * j},${ty + o[1] + u[1] * i + v[1] * j}`).join(' ')} fill={ADD} fillOpacity={shade} stroke="#fff" strokeWidth={4} />
      <line x1={cx + o[0] + u[0] / 2} y1={ty + o[1] + u[1] / 2} x2={cx + o[0] + u[0] / 2 + v[0]} y2={ty + o[1] + u[1] / 2 + v[1]} stroke="#fff" strokeWidth={4} />
      <line x1={cx + o[0] + v[0] / 2} y1={ty + o[1] + v[1] / 2} x2={cx + o[0] + v[0] / 2 + u[0]} y2={ty + o[1] + v[1] / 2 + u[1]} stroke="#fff" strokeWidth={4} />
    </g>
  );
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }}>
      {face([-a, s / 2], [a, s / 2], [a, -s / 2], 1)}
      {face([-a, s / 2], [a, s / 2], [0, s], 0.8)}
      {face([0, s], [a, -s / 2], [0, s], 0.6)}
    </svg>
  );
};

// ---------- question card and choices ----------
const PROD = T`${pw(2, 5)} \cdot ${pw(3, 4)} \cdot ${pw(5, 3)} \cdot k`;
const VPROD = T`${pw(2, 7)} \cdot ${pw(3, 5)} \cdot k`;
/** Highlight without a weight change, so the text never reflows. */
const Hl: React.FC<{ on?: number; children: React.ReactNode }> = ({ on = INF, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: 'linear-gradient(#cdeee1, #cdeee1)', backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ y?: number; sz?: number; variant?: boolean; small?: number; both?: number }> = ({ y = 130, sz = 50, variant, small, both }) => (
  <div style={{ position: 'absolute', left: 60, top: y, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>
    What is the <Hl on={small}>smallest positive integer <Tex tex="k" size={sz} /></Hl> {variant ? 'that makes' : 'such that'} <span style={{ whiteSpace: 'nowrap' }}><Tex tex={variant ? VPROD : PROD} size={sz} /></span><br />{variant ? '' : 'is '}<Hl on={both}>both a perfect square and a perfect cube</Hl>?
  </div>
);

const CHOICES = ['90', '180', '450', '2250', '4500'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; red?: [number, number, number][] }> = ({ x, y, size = 50, pulses = [], greenAt = INF, red = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const on = i === 3 && f >= greenAt ? OK : red.some(([j, a, b]) => j === i && f >= a && f < b) ? RED : null;
        return (
          <div key={i} style={{ background: on ?? C.card, color: on ? '#fff' : C.ink, border: `4px solid ${on ?? (p > 0.01 ? C.violet : 'transparent')}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: on ? '#fff' : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span> {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = ({ scene: s }) => (
  <>
    <Eq x={960} y={270} center size={150} parts={[[T`${pw(2, 5)} \cdot ${pw(3, 4)} \cdot ${pw(5, 3)} \cdot {?}`, -20]]} />
    <Stamp x={620} y={580} size={70} on={w(s, 0, 'square')}>a square?</Stamp>
    <Stamp x={1300} y={580} size={70} on={w(s, 0, 'cube')}>a cube?</Stamp>
  </>
);

const Question: SceneComponent = ({ scene: s }) => (
  <>
    <QCard sz={56} small={w(s, 3, 'smallest')} both={w(s, 2, 'both')} />
    <Eq x={960} y={355} center size={110} parts={[[pw(2, 5), w(s, 1, 'two to')], [T`\cdot`, w(s, 1, 'three to')], [pw(3, 4), w(s, 1, 'three to')], [T`\cdot`, w(s, 1, 'five')], [pw(5, 3), w(s, 1, 'five')], [T`\cdot`, w(s, 1, 'k')], ['k', w(s, 1, 'k')]]} />
    <Stamp x={640} y={530} size={54} on={w(s, 2, 'perfect square')}>perfect square</Stamp>
    <Stamp x={1280} y={530} size={54} on={w(s, 2, 'perfect cube')}>perfect cube</Stamp>
    <ChoiceRow x={290} y={710} size={62} pulses={range(5).map((i) => seg(s, 4, i))} />
  </>
);

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const sq = w(s, 0, 'a perfect');
  const last = w(s, 2, 'can');
  const x0 = 300;
  const kx = x0 + LOOSE_W + 40;
  const add = w(s, 2, 'add');
  const go = ease(f, add, 22);
  const t = (f - w(s, 2, "can't")) / 40;
  const lift = t > 0 && t < 1 ? 60 * Math.sin(Math.PI * t) : 0;
  return (
    <>
      <QCard />
      <ChoiceRow x={60} y={320} />
      <Win to={sq}>
        <Loose x={x0} y={570} counts={GIVEN} />
        <Eq x={kx} y={560} size={80} parts={[[T`\cdot \; k`, -20]]} />
      </Win>
      <Win cut from={sq} to={last}>
        <Card x={60} y={440} w={880} h={390} />
        <Label x={500} y={460} center>square: number × itself</Label>
        {range(9).map((i) => <div key={i} style={{ position: 'absolute', left: 130 + (i % 3) * 62, top: 565 + Math.floor(i / 3) * 62, width: 56, height: 56, borderRadius: 8, background: ADD }} />)}
        <Eq x={380} y={565} size={68} parts={[[T`9 = 3 \times 3`, w(s, 0, 'nine')]]} />
        <Eq x={380} y={690} size={68} parts={[[T`400 = 20 \times 20`, w(s, 0, 'four hundred')]]} />
      </Win>
      <Win from={line(s, 1)} to={last}>
        <Card x={980} y={440} w={880} h={390} />
        <Label x={1420} y={460} center size={48}>cube: number × itself × itself</Label>
        <IsoCube cx={1090} ty={580} s={92} start={-20} />
        <Eq x={1195} y={565} size={68} parts={[[T`8 = 2 \times 2 \times 2`, seg(s, 1, 5)]]} />
        <Eq x={1195} y={695} size={58} parts={[[T`1000 = 10 \times 10 \times 10`, w(s, 1, 'one')]]} />
      </Win>
      <Win cut from={last}>
        <Loose x={x0} y={620} counts={GIVEN} lift={lift} />
        <Eq x={kx} y={610} size={80} parts={[[T`\cdot \; k`, -20]]} />
        {/* a "?" block: which primes k adds is not given away */}
        {go > 0 && range(2).map((i) => <Block key={i} x={kx + 45 - (go * (kx + 45 - (x0 + 420 + i * 100)))} y={620 - go * 120} p="?" S={80} color="#8d9ab3" added />)}
        <Label x={x0 + 640} y={510} start={add + 14} color="#089c67">k adds</Label>
        <Label x={x0 + 440} y={730} start={w(s, 2, "can't")} color={RED}>nothing can leave</Label>
      </Win>
    </>
  );
};

const Try1: SceneComponent = ({ scene: s }) => (
  <>
    <QCard />
    <ChoiceRow x={60} y={320} />
    <Loose x={60} y={560} counts={GIVEN} />
    <Eq x={60 + LOOSE_W + 6} y={550} size={80} parts={[[T`\cdot \; k`, -20]]} />
    <Countdown scene={s} seconds={5} x={1620} y={595} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sets: React.FC<{ cx: number; y: number; sets: number; ps: number[]; start: number }> = ({ cx, y, sets, ps, start }) => {
  const S = 80, g = 10, gg = 44;
  const one = ps.length * S + (ps.length - 1) * g;
  const x0 = cx - (sets * one + (sets - 1) * gg) / 2;
  return <>{range(sets).flatMap((k) => ps.map((p, i) => <Block key={`${k}-${i}`} x={x0 + k * (one + gg) + i * (S + g)} y={y} p={p} S={S} start={start + k * 6} />))}</>;
};

const Rule: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L3 = line(s, 3);
  const nx = (n: number) => 240 + n * 120;
  const hit: Record<number, number> = { 0: w(s, 3, 'zero'), 6: w(s, 3, 'six', 0, 1), 12: w(s, 3, 'twelve') };
  return (
    <>
      <Win to={L3}>
        <Card x={60} y={150} w={880} h={540} />
        <Label x={500} y={170} size={56} center>perfect square</Label>
        <Eq x={500} y={260} center size={64} parts={[[T`400 = 20 \times 20`, -20]]} />
        <Sets cx={500} y={370} sets={2} ps={[2, 2, 5]} start={w(s, 0, 'every prime')} />
        <Eq x={500} y={475} center size={64} parts={[[T`400 = ${pw(2, 4)} \cdot ${pw(5, 2)}`, w(s, 2, 'the exponent')]]} />
        <Chip x={500} y={585} center color={ADD} start={w(s, 0, 'even')}>every count: even</Chip>
        <Card x={980} y={150} w={880} h={540} />
        <Label x={1420} y={170} size={56} center>perfect cube</Label>
        <Eq x={1420} y={260} center size={64} parts={[[T`1000 = 10 \times 10 \times 10`, -20]]} />
      </Win>
      <Win from={line(s, 1)} to={L3}>
        <Sets cx={1420} y={370} sets={3} ps={[2, 5]} start={w(s, 1, 'every count')} />
        <Eq x={1420} y={475} center size={64} parts={[[T`1000 = ${pw(2, 3)} \cdot ${pw(5, 3)}`, w(s, 2, 'the exponent')]]} />
        <Chip x={1420} y={585} center color={ADD} start={w(s, 1, 'multiple')}>every count: multiple of 3</Chip>
      </Win>
      <Win from={w(s, 2, 'must')} to={L3}>
        <Label x={960} y={735} size={58} center color="#089c67">exponent: even <span style={{ color: C.ink, opacity: ease(f, w(s, 2, 'and'), 8) }}>and <span style={{ color: '#089c67' }}>a multiple of 3</span></span></Label>
      </Win>
      <Win cut from={L3}>
        <Label x={960} y={140} size={60} center start={w(s, 3, 'multiple')}>exponent: a multiple of 6</Label>
        <div style={{ position: 'absolute', left: nx(0), top: 346, width: 1440, height: 8, background: '#c9cfdd' }} />
        {range(13).map((n) => {
          const on = hit[n] !== undefined && f >= hit[n];
          return <div key={n} style={{ position: 'absolute', left: nx(n) - 45, top: 305, width: 90, height: 90, boxSizing: 'border-box', borderRadius: '50%', background: on ? ADD : '#fff', border: `5px solid ${on ? ADD : '#c9cfdd'}`, color: on ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, transform: `scale(${on ? Math.min(1.25, 1 + 0.2 * pop(f, hit[n])) : 1})` }}>{n}</div>;
        })}
        {range(13).flatMap((n) => [
          n % 2 === 0 && <div key={`e${n}`} style={{ position: 'absolute', left: nx(n) - 12, top: 262, width: 24, height: 24, borderRadius: 12, background: '#5b6780' }} />,
          n % 3 === 0 && <div key={`t${n}`} style={{ position: 'absolute', left: nx(n) - 12, top: 416, width: 24, height: 24, borderRadius: 12, background: '#d6409f' }} />,
        ])}
        <Label x={420} y={450} size={48} color="#5b6780">● even</Label>
        <Label x={1080} y={450} size={48} color="#d6409f">● multiple of 3</Label>
      </Win>
      <Win from={w(s, 3, 'six')}>
        <Tray x={600} y={630} S={96} />
        <Label x={1310} y={590} size={48} color="#6b778f">pairs</Label>
        <Label x={1310} y={700} size={48} color="#6b778f">groups of 3</Label>
      </Win>
    </>
  );
};

const ROWY = [175, 370, 565];
const Primes: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const S = 92;
  const rows = [
    { p: 2, e: 5, add: [w(s, 0, 'one more')], six: w(s, 0, 'six', 0, 1), word: 'one more 2' },
    { p: 3, e: 4, add: [0, 7].map((d) => w(s, 1, 'two more') + d), six: w(s, 1, 'six'), word: 'two more 3s' },
    { p: 5, e: 3, add: [0, 7, 14].map((d) => w(s, 2, 'three more') + d), six: w(s, 2, 'six'), word: 'three more 5s' },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={r.p} style={{ position: 'absolute', inset: 0, opacity: i === 0 ? 1 : 0.3 + 0.7 * ease(f, line(s, i), 10) }}>
          <Tray x={120} y={ROWY[i]} p={r.p} given={r.e} add={r.add} S={S} />
          <Eq x={840} y={ROWY[i] - 10} size={84} parts={[[pw(r.p, r.e), -20], [T`\to`, r.six], [pw(r.p, 6), r.six]]} />
          <Chip x={1260} y={ROWY[i] + 6} color={ADD} size={54} start={r.add[0]}>{r.word}</Chip>
        </div>
      ))}
      <Win from={line(s, 3)}>
        <Block x={120} y={738} p={7} S={84} color="#a9b1c2" />
        <Block x={220} y={738} p={11} S={84} color="#a9b1c2" />
        <Label x={330} y={748} color={C.muted}>and so on</Label>
        <Label x={840} y={748} color={RED} start={w(s, 3, 'bigger')}>only make k bigger: skip</Label>
      </Win>
    </>
  );
};

const Total: SceneComponent = ({ scene: s }) => {
  const ans = line(s, 2);
  return (
    <>
      <Confetti x={1480} y={420} start={ans} seed={5} />
      <Label x={150} y={160} size={60}>k adds</Label>
      {[2, 3, 3, 5, 5, 5].map((p, i) => <Block key={i} x={400 + i * 104 + (i > 0 ? 40 : 0) + (i > 2 ? 40 : 0)} y={150} p={p} added />)}
      <Eq x={150} y={275} size={80} parts={[['k =', w(s, 0, 'k')], [pw(2), w(s, 0, 'two')], [T`\cdot`, w(s, 0, 'three')], [pw(3, 2), w(s, 0, 'three')], [T`\cdot`, w(s, 0, 'five')], [pw(5, 3), w(s, 0, 'five')]]} />
      <Eq x={150} y={400} size={80} parts={[['k =', w(s, 0, "that's")], ['2', w(s, 0, 'two', 0, 1)], [T`\times`, w(s, 0, 'nine')], ['9', w(s, 0, 'nine')], [T`\times`, w(s, 0, 'one hundred')], ['125', w(s, 0, 'one hundred')]]} />
      <Eq x={150} y={525} size={80} parts={[['k =', line(s, 1)], ['18', line(s, 1)], [T`\times`, w(s, 1, 'times')], ['125', w(s, 1, 'one hundred')]]} />
      <Big x={1480} y={350} start={ans} tex="k = 2250" />
      <Chime start={ans + s.lines[2].frames} />
      <ChoiceRow x={290} y={700} size={62} greenAt={w(s, 2, 'choice')} />
    </>
  );
};

// ---------- solution 2 ----------
const G = { x: 110, y: 270, S: 88 };
const colX = (c: number) => slotX(G.x, c, G.S);
const rowY = (r: number) => G.y + r * (G.S + 18);
const GH = 3 * G.S + 36;
const Cols: React.FC<{ from: number; n: number; start: number; color: string; tex: string; size?: number }> = ({ from, n, start, color, tex, size = 56 }) => {
  const pad = 7;
  return (
    <>
      <Ring x={colX(from) - pad} y={G.y - pad - 5} w={trayW(n, G.S) + 2 * pad} h={GH + 2 * pad + 10} start={start} color={color} />
      <Eq x={colX(from) + trayW(n, G.S) / 2} y={G.y - 95} center size={size} parts={[[tex, start, C.ink]]} />
    </>
  );
};
const Bar: React.FC<{ x: number; y: number; start: number; color: string; tex: string }> = ({ x, y, start, color, tex }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: 560, height: 120, boxSizing: 'border-box', borderRadius: 20, border: '4px dashed #b4bac8' }}>
    <div style={{ position: 'absolute', inset: -4, borderRadius: 20, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) }}><Tex tex={tex} size={72} color="#fff" /></div>
  </div>;
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const l1 = line(s, 1), l2 = line(s, 2), ours = w(s, 3, 'our'), bars = w(s, 5, 'is'), pick = line(s, 7);
  const PS = [2, 3, 5];
  const thirty = w(s, 1, 'thirty');
  const cubes = w(s, 2, 'thirty');
  const c900 = w(s, 2, 'nine hundred');
  const RX = 850;
  const left = w(s, 4, 'left');
  return (
    <>
      <Win to={l1}>
        <Eq x={960} y={230} center size={100} parts={[[PROD, -20]]} />
        <Label x={960} y={400} center size={56} start={w(s, 0, 'picture')}>= the finished number</Label>
        <Stamp x={640} y={560} size={56} on={w(s, 0, 'finished')}>perfect square</Stamp>
        <Stamp x={1280} y={560} size={56} on={w(s, 0, 'finished')}>perfect cube</Stamp>
      </Win>
      <Win cut from={l1} to={ours}>
        {PS.map((p, r) => <Tray key={p} x={G.x} y={rowY(r)} p={p} given={6} S={G.S} bars={false} />)}
        <Eq x={RX} y={190} size={80} parts={[[T`${pw(2, 6)} \cdot ${pw(3, 6)} \cdot ${pw(5, 6)}`, w(s, 1, 'six')]]} />
      </Win>
      <Win from={w(s, 1, 'two')} to={ours}>
        <Eq x={RX} y={310} size={80} parts={[['2', w(s, 1, 'two')], [T`\times`, w(s, 1, 'three')], ['3', w(s, 1, 'three')], [T`\times`, w(s, 1, 'five')], ['5', w(s, 1, 'five')], ['= 30', thirty]]} />
      </Win>
      <Win from={thirty} to={cubes}>
        {range(6).map((c) => <Cols key={c} from={c} n={1} start={thirty + c * 3} color={C.ink} tex="30" />)}
      </Win>
      <Win from={w(s, 1, 'thirty', 0, 1)} to={ours}><Eq x={RX} y={425} size={90} parts={[['30^6', -20]]} /></Win>
      <Win cut from={cubes} to={c900}>
        <Cols from={0} n={3} start={-20} color={C.ink} tex="30^3" size={64} />
        <Cols from={3} n={3} start={w(s, 2, 'thirty', 0, 1)} color={C.ink} tex="30^3" size={64} />
      </Win>
      <Win cut from={c900} to={ours}>{[0, 2, 4].map((c) => <Cols key={c} from={c} n={2} start={-20} color={C.ink} tex="900" size={64} />)}</Win>
      <Win from={l2} to={ours}>
        <Eq x={RX} y={560} size={80} parts={[['30^3', w(s, 2, 'thirty')], [T`\times`, w(s, 2, 'times')], ['30^3', w(s, 2, 'thirty', 0, 1)]]} />
        <Chip x={1390} y={572} color={ADD} start={w(s, 2, 'a square')}>a square</Chip>
        <Eq x={RX} y={685} size={80} parts={[['900^3', c900]]} />
        <Chip x={1390} y={697} color={ADD} start={w(s, 2, 'cubed', 0, 2)}>a cube</Chip>
      </Win>

      <Win cut from={ours} to={bars}>
        {PS.map((p, r) => <Tray key={p} x={G.x} y={rowY(r)} p={p} given={[5, 4, 3][r]} S={G.S} bars={false} />)}
        <Eq x={RX} y={190} size={80} parts={[[T`${pw(2, 5)} \cdot ${pw(3, 4)} \cdot ${pw(5, 3)}`, -20]]} />
        <Win to={w(s, 3, 'thirty') + 8}>
          {(['three twos', 'three threes', 'three fives'] as const).map((ph, r) => <Ring key={ph} x={colX(0) - 7} y={rowY(r) - 7} w={trayW(3, G.S) + 14} h={G.S + 14} start={w(s, 3, ph)} color={C.ink} />)}
        </Win>
        <Cols from={0} n={3} start={w(s, 3, 'thirty')} color={C.ink} tex="30^3" size={64} />
        <Ring x={colX(3) - 7} y={rowY(0) - 7} w={trayW(2, G.S) + 14} h={G.S + 14} start={line(s, 4)} color={RED} />
        <Ring x={colX(3) - 7} y={rowY(1) - 7} w={G.S + 14} h={G.S + 14} start={w(s, 4, 'a single')} color={RED} />
        <Label x={colX(3)} y={G.y + GH + 22} size={50} color={RED} start={left}>left over</Label>
        <Eq x={RX} y={330} size={80} parts={[[T`2 \times 2 \times 3`, left], ['= 12', w(s, 4, 'twelve')]]} />
        <Eq x={RX} y={470} size={80} parts={[[T`\text{product} =`, w(s, 4, 'our')], ['12', w(s, 4, 'twelve', 0, 1)], [T`\times`, w(s, 4, 'times')], ['30^3', w(s, 4, 'thirty')]]} />
      </Win>

      <Win cut from={bars} to={pick}>
        <Label x={110} y={170} size={54}>target</Label>
        <Bar x={520} y={145} start={w(s, 5, 'thirty')} color="#5b6780" tex="30^3" />
        <Bar x={1100} y={145} start={w(s, 5, 'thirty', 0, 1)} color="#089c67" tex="30^3" />
        <Label x={110} y={315} size={54}>product × k</Label>
        <Bar x={520} y={290} start={w(s, 5, 'so')} color="#5b6780" tex="30^3" />
        <Bar x={1100} y={290} start={w(s, 5, 'twelve')} color="#089c67" tex={T`12 \times k`} />
        <Eq x={520} y={450} size={80} parts={[[T`12 \times k`, w(s, 5, 'twelve')], ['=', w(s, 5, 'must')], ['30^3', w(s, 5, 'thirty', 0, 2)]]} />
        <Eq x={520} y={570} size={80} parts={[[T`12 \times k`, seg(s, 5, 5)], ['=', seg(s, 5, 5)], ['27000', seg(s, 5, 5)]]} />
        <Eq x={520} y={690} size={80} parts={[[T`k = 27000 \div 12`, w(s, 6, 'divide')]]} />
        <Big x={1540} y={560} start={w(s, 6, 'two')} tex="k = 2250" />
      </Win>

      <Win cut from={pick}>
        <Card x={260} y={220} w={1400} h={500} color={ADD} />
        <Label x={960} y={260} center size={64}>When to aim for the target</Label>
        <Eq x={960} y={390} center size={110} parts={[[T`2^6 \cdot 3^6 \cdot 5^6 = 30^6`, -20]]} />
        <Label x={960} y={590} center size={58} color="#089c67" start={w(s, 7, 'when', 0, 1)}>the target is a power of one friendly number</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene: s }) => {
  const sw = [w(s, 0, 'ninety'), seg(s, 1, 1), seg(s, 2, 1), seg(s, 3, 1)]; // the choice's number is spoken
  const S = 88;
  type Trap = { i: number; add: [number, number[], number][]; ex: [number, number, number][]; rules: [string, boolean, number][]; at: number };
  const traps: Trap[] = [
    { i: 0, at: sw[0], add: [[1, [], 0], [2, [], 0], [1, [w(s, 0, 'a single')], 4]], ex: [[2, 4, seg(s, 0, 3)]], rules: [['4 is even', true, w(s, 0, 'even')], ['not a multiple of 3', false, w(s, 0, 'not')]] },
    { i: 2, at: sw[1], add: [[1, [], 0], [2, [], 0], [2, [0, 7].map((d) => w(s, 1, 'two fives') + d), 5]], ex: [[2, 5, w(s, 1, 'five fives')]], rules: [['5 is not even', false, w(s, 1, 'fails')], ['not a multiple of 3', false, w(s, 1, 'both')]] },
    { i: 4, at: sw[2], add: [[2, [0, 7].map((d) => w(s, 2, 'two twos') + d), 7], [2, [], 0], [3, [], 0]], ex: [[0, 7, w(s, 2, 'seven twos')]], rules: [['7 is not even', false, w(s, 2, 'fails')], ['not a multiple of 3', false, w(s, 2, 'both')]] },
    { i: 1, at: sw[3], add: [[2, [0, 7].map((d) => w(s, 3, 'two twos') + d), 7], [2, [], 0], [1, [w(s, 3, 'a single')], 4]], ex: [[0, 7, w(s, 3, 'two twos') + 12], [2, 4, w(s, 3, 'a single') + 8]], rules: [] },
  ];
  const ys = [280, 452, 624];
  return (
    <>
      <ChoiceRow x={360} y={125} size={56} red={traps.map((t, k) => [t.i, t.at, sw[k + 1] ?? INF])} />
      <Card x={60} y={245} w={1800} h={575} color={RED} />
      <Win cut to={sw[0]}>
        {[2, 3, 5].map((p, r) => <Tray key={p} x={110} y={ys[r] + 25} p={p} given={[5, 4, 3][r]} S={S} />)}
        <Label x={960} y={490} size={60}>What goes wrong?</Label>
      </Win>
      {traps.map((t, k) => (
        <Win key={k} cut from={t.at} to={sw[k + 1] ?? INF}>
          {[2, 3, 5].map((p, r) => {
            const [n, when, bad] = t.add[r];
            const given = [5, 4, 3][r];
            const starts = when.length ? when : range(n).map(() => -30);
            const inTray = Math.min(starts.length, 6 - given);
            return (
              <div key={p}>
                <Tray x={110} y={ys[r] + 25} p={p} given={given} add={starts.slice(0, inTray)} S={S} />
                {starts.slice(inTray).map((st, j) => <Block key={j} x={slotX(110, 6 + j, S) + 16} y={ys[r] + 25} p={p} S={S} start={st} bad />)}
                {bad === 0 ? <Eq x={940} y={ys[r] + 15} size={80} parts={[[pw(p, 6), -20]]} /> : null}
              </div>
            );
          })}
          {t.ex.map(([r, e, st]) => (
            <Eq key={r} x={940} y={ys[r] + 15} size={80} parts={[[T`${[2, 3, 5][r]}^{${e}}`, st, RED]]} />
          ))}
          {t.rules.map(([txt, ok, st], j) => {
            const r = t.ex[0][0];
            return <Label key={txt} x={1130} y={ys[r] + (j ? 72 : 2)} size={52} color={ok ? '#178a42' : RED} start={st}>{ok ? '✓' : '✗'} {txt}</Label>;
          })}
          {t.i === 1 && <Label x={1130} y={ys[0] + 35} size={52} color={RED} start={t.ex[0][2]}>✗ one 2 too many</Label>}
          {t.i === 1 && <Label x={1130} y={ys[2] + 35} size={52} color={RED} start={t.ex[1][2]}>✗ too few 5s</Label>}
        </Win>
      ))}
    </>
  );
};

// ---------- variant ----------
const VGIVEN: [number, number][] = [[2, 7], [3, 5]];
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <QCard variant y={150} sz={58} small={w(s, 1, 'smallest')} both={w(s, 1, 'both')} />
    <Eq x={960} y={400} center size={130} parts={[[pw(2, 7), w(s, 0, 'two')], [T`\cdot`, w(s, 0, 'three')], [pw(3, 5), w(s, 0, 'three')], [T`\cdot`, w(s, 0, 'k')], ['k', w(s, 0, 'k')]]} />
    <Stamp x={640} y={640} size={58} on={w(s, 1, 'perfect square')}>perfect square</Stamp>
    <Stamp x={1280} y={640} size={58} on={w(s, 1, 'perfect cube')}>perfect cube</Stamp>
  </>
);

const Try2: SceneComponent = ({ scene: s }) => (
  <>
    <QCard variant y={150} />
    <Loose x={90} y={530} counts={VGIVEN} />
    <Eq x={90 + 12 * 88 + 2 * 26 + 6} y={520} size={80} parts={[[T`\cdot \; k`, -20]]} />
    <Countdown scene={s} seconds={5} x={1620} y={595} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const S = 80, x = 110, x2 = x + trayW(6, S) + 44;
  const y3 = 175, y2 = 350;
  const next = w(s, 1, 'next'), five = w(s, 2, 'five more'), ans = line(s, 4), check = w(s, 5, 'two');
  const EX = 1370;
  return (
    <>
      <Win to={check}>
        <Confetti x={1560} y={640} start={ans} seed={9} />
        <Tray x={x} y={y3} p={3} given={5} add={[w(s, 0, 'one more')]} S={S} />
        <Eq x={EX} y={y3 - 12} size={80} parts={[[pw(3, 5), -20], [T`\to`, w(s, 0, 'six')], [pw(3, 6), w(s, 0, 'six')]]} />
        <div style={{ position: 'absolute', inset: 0, opacity: 0.3 + 0.7 * ease(f, line(s, 1), 10) }}>
          <Tray x={x} y={y2} p={2} given={6} S={S} />
          <Win from={next}><Tray x={x2} y={y2} S={S} /></Win>
          <Block x={x2} y={y2} p={2} S={S} />
          {range(5).map((i) => <Block key={i} x={slotX(x2, i + 1, S)} y={y2} p={2} S={S} start={five + i * 7} added />)}
          <Eq x={EX} y={y2 - 12} size={80} parts={[[pw(2, 7), -20], [T`\to`, w(s, 1, 'twelve')], [pw(2, 12), w(s, 1, 'twelve')]]} />
        </div>
        <Win to={line(s, 2)}>
          <Label x={x} y={540} size={60} color="#089c67">every exponent: a multiple of 6</Label>
          <Label x={x} y={660} size={60} start={w(s, 1, 'past')}>7 is past 6</Label>
          <Label x={x + 440} y={660} size={60} start={next}>next multiple of 6:</Label>
          <Label x={x + 1040} y={660} size={60} color={C.blue} start={w(s, 1, 'twelve')}>12</Label>
        </Win>
        <Eq x={x} y={495} size={80} parts={[['12', line(s, 2)], ['-', w(s, 2, 'minus')], ['7', w(s, 2, 'seven')], ['= 5', w(s, 2, 'five')]]} />
        <Eq x={x} y={605} size={80} parts={[[pw(2, 5), five], ['= 32', w(s, 2, 'thirty-two')]]} />
        <Eq x={x} y={715} size={80} parts={[['k =', line(s, 3)], ['3', line(s, 3)], [T`\times`, w(s, 3, 'times')], ['32', w(s, 3, 'thirty-two')]]} />
        <Big x={1300} y={600} start={ans} tex="k = 96" />
      </Win>
      <Chime start={ans + s.lines[4].frames} />
      <Win cut from={check}>
        <Eq x={960} y={170} center size={110} parts={[[pw(2, 12), -20], [T`\cdot`, w(s, 5, 'three')], [pw(3, 6), w(s, 5, 'three')]]} />
        <Eq x={960} y={330} center size={90} parts={[[T`= (2 \times 2 \times 3)^6`, w(s, 5, 'is')]]} />
        <Eq x={960} y={460} center size={110} parts={[['= 12^6', w(s, 5, 'twelve')]]} />
        <Stamp x={640} y={670} size={60} on={w(s, 5, 'square')}>a square</Stamp>
        <Stamp x={1280} y={670} size={60} on={w(s, 5, 'cube')}>a cube</Stamp>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const swap = line(s, 2) + 6;
  const raise = w(s, 1, 'its next');
  const S = 80, y0 = 395;
  return (
    <>
      <Win to={swap}>
        <Stamp x={660} y={140} size={56} on={w(s, 0, 'square')}>a square</Stamp>
        <Stamp x={1260} y={140} size={56} on={w(s, 0, 'cube')}>a cube</Stamp>
        <Label x={960} y={275} center size={64} color="#089c67" start={w(s, 0, 'every exponent')}>every exponent: a multiple of 6</Label>
        {[2, 3, 5].map((p, r) => <Tray key={p} x={180} y={y0 + r * 150} p={p} given={[5, 4, 3][r]} add={range(r + 1).map((i) => raise + r * 8 + i * 5)} S={S} />)}
        <Label x={960} y={470} size={56} start={w(s, 1, 'multiply')}>multiply what you added</Label>
        <Eq x={960} y={580} size={90} parts={[[T`k = ${pw(2)} \cdot ${pw(3, 2)} \cdot ${pw(5, 3)}`, w(s, 1, 'multiply')]]} />
      </Win>
      <Win cut from={swap}>
        <Eq x={960} y={190} center size={130} parts={[['64', -20]]} />
        <Eq x={560} y={430} center size={90} parts={[[T`64 = 8 \times 8`, w(s, 2, 'a square')]]} />
        <Eq x={1340} y={430} center size={90} parts={[[T`64 = 4 \times 4 \times 4`, w(s, 2, 'a cube')]]} />
        <Label x={960} y={640} center size={68} color="#089c67" start={line(s, 2) + 76}>What's the next one?</Label>
      </Win>
      <SignOff start={line(s, 3)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-rule': Rule, 'sol1-primes': Primes, 'sol1-total': Total,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the four factors as blocks, the last one missing. No slots, no six, no choices.
const TB: React.FC<{ x: number; y: number; bg: string; children: React.ReactNode; dashed?: boolean }> = ({ x, y, bg, children, dashed }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 260, height: 260, boxSizing: 'border-box', borderRadius: 40, background: bg, border: dashed ? `10px dashed ${RED}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 28px rgba(30,40,80,0.14)' }}>{children}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Find the', 'Missing', <span key="k" style={{ color: RED }}>k</span>]}>
    <div style={{ position: 'relative', width: 620, height: 600 }}>
      <TB x={0} y={0} bg={PC[2]}><Tex tex="2^5" size={150} color="#fff" /></TB>
      <TB x={350} y={0} bg={PC[3]}><Tex tex="3^4" size={150} color="#fff" /></TB>
      <TB x={0} y={330} bg={PC[5]}><Tex tex="5^3" size={150} color="#fff" /></TB>
      <TB x={350} y={330} bg="#fff" dashed><span style={{ fontSize: 180, fontWeight: 900, color: RED }}>?</span></TB>
      {[[305, 130], [305, 460], [305, 295]].map(([x, y], i) => <div key={i} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', fontSize: 80, fontWeight: 900 }}>×</div>)}
    </div>
  </ThumbFrame>
);
