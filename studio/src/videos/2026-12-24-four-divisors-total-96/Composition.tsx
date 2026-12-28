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

export const SLUG = '2026-12-24-four-divisors-total-96';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const RT = 'rgba(239, 67, 67, 0.12)';
const OT = 'rgba(33, 196, 93, 0.18)';
const RED = C.red;
const NEU = '#e8eaf1';

const words = (s: Scene, i: number) => (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
/** Scene-relative frames of phrases spoken one after another in line i (whole words: "six" never matches "ninety-six"). */
const cues = (s: Scene, i: number, ...phrases: string[]) => {
  const ws = words(s, i);
  let k = 0;
  return phrases.map((ph) => {
    const toks = ph.split(' ');
    while (k + toks.length <= ws.length && !toks.every((t, j) => ws[k + j][0] === t)) k++;
    if (k + toks.length > ws.length) throw new Error(`phrase "${ph}" not in line ${i} of ${s.id}`);
    const fr = s.lines[i].from + ws[k][1];
    k += toks.length;
    return fr;
  });
};
/** Frame of the last phrase of the run. */
const wf = (s: Scene, i: number, ...phrases: string[]) => cues(s, i, ...phrases)[phrases.length - 1];
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = words(s, i);
  return s.lines[i].from + ws[ws.length - 1][1] + 16;
};

const vc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Cross: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, lineHeight: 1 }}>✗</div>
);
/** Red ✗ at a position (centre x, y = top). */
const X: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }}><Cross size={size} /></div>;
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};
const Num: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, w = 100, color = GRN, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};

// ---------- the divisor rectangle ----------
// Local coordinates 800 x 600: cut lines at x = 100 and y = 100. Pieces (order of `pieces`): 1, p, q, pq.
type Lab = [string, number, number?];
const LabelStack: React.FC<{ items: Lab[]; cx: number; cy: number; size: number; color?: string; align?: 'center' | 'right'; still?: boolean }> = ({ items, cx, cy, size, color = C.ink, align = 'center', still }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(([tex, s, e], i) => {
        const o = still ? 1 : ease(f, s, 8) * (1 - ease(f, (e ?? INF) - 6, 6));
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: align === 'right' ? cx - 600 : cx - 300, top: cy - size * 0.75, width: 600, height: size * 1.5, display: 'flex', alignItems: 'center', justifyContent: align === 'right' ? 'flex-end' : 'center', opacity: o, transform: still ? undefined : `translateY(${(1 - ease(f, s, 10)) * 10}px)` }}>
            <Tex tex={tex} size={size} color={color} />
          </div>
        );
      })}
    </>
  );
};

const Rect: React.FC<{ x: number; y: number; s?: number; outline?: number; cuts?: number; braces?: number; pieces?: Lab[][]; top?: Lab[]; left?: Lab[]; still?: boolean; pieceSize?: number; side?: number }> = ({
  x, y, s = 1, outline = 0, cuts = INF, braces = INF, pieces = [[], [], [], []], top = [], left = [], still = false, pieceSize = 64, side = 60,
}) => {
  const f = useCurrentFrame();
  const po = still ? 1 : ease(f, outline, 40);
  const pc = still ? 1 : ease(f, cuts, 24);
  const pb = still ? 1 : ease(f, braces, 14);
  const fills: [number, number, number, number, string][] = [
    [0, 0, 100, 100, NEU], // 1
    [0, 100, 100, 500, GT], // p
    [100, 0, 700, 100, GT], // q
    [100, 100, 700, 500, VT], // pq
  ];
  const centres: [number, number][] = [[50, 50], [50, 350], [450, 50], [450, 350]];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, height: 600, transform: `scale(${s})`, transformOrigin: '0 0' }}>
      <svg width={800} height={600} viewBox="0 0 800 600" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {fills.map(([fx, fy, fw, fh, col], i) => (
          <rect key={i} x={fx} y={fy} width={fw} height={fh} fill={col} opacity={pc} />
        ))}
        <rect x={0} y={0} width={800} height={600} rx={6} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray={2800} strokeDashoffset={2800 * (1 - po)} />
        <line x1={100} y1={0} x2={100} y2={600 * pc} stroke={C.ink} strokeWidth={5} />
        <line x1={0} y1={100} x2={800 * pc} y2={100} stroke={C.ink} strokeWidth={5} />
        <g opacity={pb} fill="none" stroke={C.muted} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 -16 L0 -30 L800 -30 L800 -16" />
          <path d="M-16 0 L-30 0 L-30 600 L-16 600" />
        </g>
      </svg>
      {pieces.map((it, i) => (
        <LabelStack key={i} items={it} cx={centres[i][0]} cy={centres[i][1]} size={pieceSize} color={i === 3 ? VIO : C.ink} still={still} />
      ))}
      <LabelStack items={top} cx={400} cy={-92} size={side} still={still} />
      <LabelStack items={left} cx={-50} cy={300} size={side} align="right" still={still} />
    </div>
  );
};

/** Several parts on one baseline, each fading in when spoken. */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}><Tex tex={t} size={size} color={col ?? C.ink} /></span>
      ))}
    </div>
  );
};

// ---------- question card, choices, the four empty divisor boxes ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; sum?: string }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, sum = '96' }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m3, 'How many')} positive whole numbers have {mk(m1, 'exactly 4 positive divisors')}, with those divisors {mk(m2, `adding up to ${sum}`)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26, ...fadeUp(f, 0, 8) }}>
      {['1', '2', '3', '4', '5'].map((c, i) => {
        const p = pulses ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 28))) : 0;
        return (
          <div key={c} style={{ background: C.card, borderRadius: 18, padding: '6px 34px', fontSize: size, fontWeight: 800, border: `5px solid ${p > 0.05 ? VIO : 'transparent'}`, transform: `scale(${1 + 0.12 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: VIO, marginRight: 18 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
/** "? + ? + ? + ? = total": the four divisors nobody knows yet. `one` / `self` = when the first / last box gets its name. */
const FourBoxes: React.FC<{ x: number; y: number; start?: number; tot?: number; sum?: string; one?: number; self?: number }> = ({ x, y, start = 0, tot = 0, sum = '96', one = INF, self = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', fontSize: 72, fontWeight: 900 }}>
      {[0, 1, 2, 3].map((i) => {
        const named = (i === 0 && f >= one) || (i === 3 && f >= self);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, start + i * 5, 8) }}>
            {i > 0 && <span style={{ color: C.muted }}>+</span>}
            <div style={{ width: i === 3 && f >= self ? 340 : 140, height: 120, boxSizing: 'border-box', borderRadius: 22, background: named ? GT : VT, border: `5px solid ${named ? GRN : VIO}`, color: named ? C.ink : VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: i === 3 && named ? 52 : 72 }}>
              {!named ? '?' : i === 0 ? '1' : 'the number'}
            </div>
          </div>
        );
      })}
      <span style={{ opacity: ease(f, tot, 8) }}>= {sum}</span>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const [tot, n96, how] = cues(scene, 0, 'one total', 'ninety-six', 'how many');
  return (
    <>
      <Rect x={150} y={260} s={0.8} outline={-30} cuts={8} />
      <Eq x={980} y={230} start={0} tex={T`\text{4 divisors}`} size={100} />
      <EqSplit x={980} y={380} size={100} parts={[[T`\text{sum} =`, tot], [T`96`, n96, RED]]} />
      <Chip x={980} y={570} start={how} color={VIO} size={76}>How many numbers?</Chip>
    </>
  );
};

// ---------- question / asked / pause ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1800} sz={60} m1={wf(scene, 1, 'exactly four')} m2={wf(scene, 2, 'add up')} m3={wf(scene, 2, 'how many')} />
    <ChoiceRow x={120} y={430} size={64} pulses={cues(scene, 3, 'one', 'two', 'three', 'four', 'five')} />
    <FourBoxes x={120} y={640} start={wf(scene, 1, 'four positive')} tot={wf(scene, 2, 'ninety-six')} />
  </>
);
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1800} sz={60} m1={wf(scene, 0, 'exactly four')} m2={wf(scene, 1, 'add up')} />
    <ChoiceRow x={120} y={430} size={64} />
    <FourBoxes x={120} y={640} one={wf(scene, 1, 'one')} self={wf(scene, 1, 'number itself')} />
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={54} y={150} />
    <ChoiceRow x={60} y={450} size={56} />
    <FourBoxes x={100} y={640} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the shapes ----------
const NX = [760, 890, 1020, 1150];
const NumRow: React.FC<{ y: number; vals: React.ReactNode[]; starts: number[]; color?: string }> = ({ y, vals, starts, color }) => (
  <>{vals.map((v, i) => <Num key={i} x={NX[i]} y={y} w={116} start={starts[i]} color={color}>{v}</Num>)}</>
);
const SolShape: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const [t15, t3, t5] = cues(scene, 1, 'fifteen', 'three', 'five');
  const [pow, mul, cnt, alone, twos] = cues(scene, 4, 'add one', 'multiply', 'count divisors', 'four alone', 'two times two');
  const it = (s: string) => <Tex tex={vc(s)} size={58} />;
  return (
    <>
      <Chip x={960} y={420} center start={wf(scene, 0, 'what')} end={at(scene, 1)} color={VIO} soft size={64}>What does a 4-divisor number look like?</Chip>
      <Win from={at(scene, 1)} to={L4}>
        <EqSplit x={100} y={200} size={72} parts={[[T`15`, t15], [T`= 3`, t3], [T`\times\, 5`, t5]]} />
        <NumRow y={195} vals={['1', '3', '5', '15']} starts={cues(scene, 1, 'its divisors', 'one', 'three', 'five', 'fifteen').slice(1)} />
        <Chip x={1310} y={200} start={wf(scene, 1, 'exactly four')} color={OK} size={54}>exactly 4</Chip>
        <Eq x={100} y={400} start={wf(scene, 2, 'p times q')} tex={T`${vc('p')} \times ${vc('q')}`} size={72} />
        <Label x={100} y={500} center={false} size={48} color={C.muted} start={wf(scene, 2, 'two different primes')}>two different primes</Label>
        <NumRow y={395} color={VIO} vals={[it('1'), it('p'), it('q'), it('pq')]} starts={cues(scene, 2, 'four', 'one', 'p', 'q', 'p times q').slice(1)} />
        <Chip x={1310} y={400} start={wf(scene, 2, 'always')} color={OK} size={54}>always 4</Chip>
        <EqSplit x={100} y={630} size={72} parts={[[T`${vc('p^3')}`, wf(scene, 3, 'a prime cubed')], [T`\ \text{like } 8 = 2^3`, wf(scene, 3, 'eight')]]} />
        <NumRow y={625} vals={['1', '2', '4', '8']} starts={cues(scene, 3, 'eight', 'one', 'two', 'four', 'eight').slice(1)} />
        <Chip x={1310} y={630} start={wf(scene, 3, 'eight', 'eight') + 10} color={OK} size={54}>4 too</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <Card x={160} y={170} w={1600} h={210} start={pow} color={VIO} />
        <Label x={960} y={190} size={56} color={C.muted} start={cnt}>number of divisors</Label>
        <Label x={960} y={275} size={60} start={pow}>add 1 to each power<Fade at={mul}>, then multiply</Fade></Label>
        <Label x={200} y={480} center={false} size={64} start={alone}>4 alone</Label>
        <Eq x={600} y={480} start={alone} tex={T`\to\ 3 + 1 \ \to\ \text{power } 3\ \to\ ${vc('p^3')}`} size={68} />
        <Label x={200} y={650} center={false} size={64} start={twos}>2 × 2</Label>
        <Eq x={600} y={650} start={twos} tex={T`\to\ (1+1)(1+1)\ \to\ ${vc('p')} \times ${vc('q')}`} size={68} />
      </Win>
    </>
  );
};
const Fade: React.FC<{ at: number; children: React.ReactNode }> = ({ at: s, children }) => <span style={{ opacity: ease(useCurrentFrame(), s, 8) }}>{children}</span>;

// ---------- the cube number line ----------
const NL = (v: number) => 200 + (v / 170) * 1520;
const CubeLine: React.FC<{ y: number; start: number; target: number; tAt: number; marks: [number, string, number][] }> = ({ y, start, target, tAt, marks }) => {
  const f = useCurrentFrame();
  const bar = (v: number, s: number, h: number, col: string) => f >= s && <div style={{ position: 'absolute', left: NL(v) - 6, top: y + 4 - h / 2, width: 12, height: h, borderRadius: 6, background: col, opacity: ease(f, s, 8) }} />;
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: y, width: 1520 * ease(f, start, 20), height: 8, borderRadius: 4, background: '#c5cad6' }} />
      {marks.map(([v, cube, s]) => (
        <div key={v}>
          {bar(v, s, 64, GRN)}
          <Label x={NL(v)} y={y + 44} size={56} start={s}>{v}</Label>
          <Label x={NL(v)} y={y - 104} size={52} color={GRN} start={s}><Tex tex={cube} size={56} color={GRN} /></Label>
        </div>
      ))}
      {bar(target, tAt, 100, RED)}
      <Label x={NL(target)} y={y - 130} size={64} color={RED} start={tAt}>{target}</Label>
    </>
  );
};

const SolCube: SceneComponent = ({ scene }) => {
  const c0 = cues(scene, 0, 'three cubed', 'one', 'plus three', 'plus nine', 'plus twenty-seven', 'forty');
  const [two, less, five, gives, n156, n96, no] = cues(scene, 1, 'two', 'smaller total', 'five', 'gives a total', 'one hundred', 'ninety-six', 'no cube');
  return (
    <>
      <Chip x={1600} y={190} start={0} color={VIO} size={84}><Tex tex={T`p^3`} size={84} color="#fff" /></Chip>
      <X x={1775} y={150} start={no} size={90} />
      <EqSplit x={100} y={160} parts={[[T`3^3:`, c0[0]], [T`1`, c0[1]], [T`+\,3`, c0[2]], [T`+\,9`, c0[3]], [T`+\,27`, c0[4]], [T`= 40`, c0[5], GRN]]} size={64} />
      <EqSplit x={100} y={260} parts={[[T`2^3:`, two], [T`1 + 2 + 4 + 8 = 15`, less]]} size={64} />
      <EqSplit x={100} y={360} parts={[[T`5^3:`, five], [T`1 + 5 + 25 + 125`, gives], [T`= 156`, n156, GRN]]} size={64} />
      <Label x={1080} y={367} center={false} size={52} color={C.muted} start={wf(scene, 1, 'way past')}>bigger primes: even more</Label>
      <CubeLine y={650} start={wf(scene, 0, 'try')} target={96} tAt={12} marks={[[40, T`3^3`, c0[5]], [15, T`2^3`, less], [156, T`5^3`, n156]]} />
      <Label x={NL(96)} y={710} size={56} color={RED} start={n96}>no cube lands here</Label>
    </>
  );
};

// ---------- solution 1: the rectangle ----------
const SolRect: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const c0 = cues(scene, 0, 'draw', 'one plus p', 'one plus q');
  const c1 = cues(scene, 1, 'cut', 'one', 'p', 'q', 'p times q');
  const [sum, prod, area] = cues(scene, 2, 'add up', 'one plus p', 'area');
  const [t15, four, six, t24, one, three, five, fifteen, again] = cues(scene, 3, 'fifteen', 'four', 'six', 'twenty-four', 'one', 'plus three', 'plus five', 'plus fifteen', 'twenty-four');
  const need = cues(scene, 4, 'one plus p', 'one plus q', 'ninety-six');
  const lab = (tex: string, s: number, num: string, n: number): Lab[] => [[tex, s, n], [num, n, L4], [tex, L4 + 6]];
  return (
    <>
      <Rect x={290} y={230} outline={c0[0]} cuts={c1[0]} braces={c0[1]}
        pieces={[lab(T`1`, c1[1], T`1`, one), lab(T`p`, c1[2], T`3`, three), lab(T`q`, c1[3], T`5`, five), lab(T`pq`, c1[4], T`15`, fifteen)]}
        left={lab(T`1 + p`, c0[1], T`4`, four)} top={lab(T`1 + q`, c0[2], T`6`, six)} />
      <Win from={sum} to={L4}>
        <Eq x={1200} y={200} start={sum} tex={T`1 + p + q + pq`} size={64} />
        <Eq x={1200} y={300} start={prod} tex={T`= (1 + p)(1 + q)`} size={64} color={VIO} />
        <Label x={1200} y={400} center={false} size={52} color={C.muted} start={area}>= the area</Label>
      </Win>
      <Chip x={1200} y={500} start={t15} end={L4} color={VIO} soft size={52}>test it on 15</Chip>
      <EqSplit x={1200} y={610} end={L4} parts={[[T`4`, four], [T`\times\,6`, six], [T`= 24`, t24, OK]]} size={60} />
      <EqSplit x={1200} y={710} end={L4} parts={[[T`1`, one], [T`+\,3`, three], [T`+\,5`, five], [T`+\,15`, fifteen], [T`= 24`, again, OK]]} size={60} />
      <Win from={L4} to={INF}>
        <Card x={1150} y={330} w={730} h={270} start={L4 + 6} color={GRN} />
        <Label x={1515} y={360} size={52} color={C.muted} start={wf(scene, 4, 'we need')}>we need</Label>
        <EqSplit x={1200} y={460} parts={[[T`(1 + p)`, need[0]], [T`(1 + q)`, need[1]], [T`= 96`, need[2], RED]]} size={60} />
      </Win>
    </>
  );
};

// ---------- solution 1: the factor-pair table ----------
const TX = 80, TY = (r: number) => 268 + r * 94;
type RowT = { a: number; b: number; at: number; bAt: number; m1: [number, number]; m2?: [number, number]; ok?: [number, string]; bad?: [number, string]; badAll?: boolean };
const PairRow: React.FC<{ r: number; row: RowT }> = ({ r, row }) => {
  const f = useCurrentFrame();
  if (f < row.at) return null;
  const bad = !!row.bad && f >= row.bad[0];
  const ok = !!row.ok && f >= row.ok[0];
  const slot = (left: number, w: number, tex: string, s: number, color: string = C.ink) => (
    <div style={{ position: 'absolute', left, top: 0, width: w, height: 74, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 6) }}>
      <Tex tex={tex} size={56} color={color} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: TX, top: TY(r), width: 1240, height: 82, boxSizing: 'border-box', borderRadius: 16, background: bad ? RT : ok ? OT : '#fff', border: `4px solid ${bad ? RED : ok ? OK : C.line}`, boxShadow: '0 3px 10px rgba(30,40,80,0.08)', opacity: ease(f, row.at, 6) }}>
      {slot(20, 80, `${row.a}`, row.at)}
      {slot(100, 60, T`\times`, row.bAt, C.muted)}
      {slot(160, 110, `${row.b}`, row.bAt)}
      {slot(390, 110, `${row.m1[0]}`, row.m1[1], bad && row.badAll ? RED : VIO)}
      {row.m2 && slot(560, 110, `${row.m2[0]}`, row.m2[1], bad ? RED : VIO)}
      {row.ok && slot(700, 380, row.ok[1], row.ok[0], OK)}
      {row.bad && slot(740, 480, row.bad[1], row.bad[0], RED)}
    </div>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const PAIRS: [number, number][] = [[1, 96], [2, 48], [3, 32], [4, 24], [6, 16], [8, 12]];
  const p = cues(scene, 1, 'one', 'ninety-six', 'two', 'forty-eight', 'three', 'thirty-two', 'four', 'twenty-four', 'six', 'sixteen', 'eight', 'twelve');
  const [five, seven, nine, dont, sub, both] = cues(scene, 2, 'five', 'seven', 'nine', "don't divide", 'subtract one', 'both');
  const [zero, one, notP] = cues(scene, 3, 'you get', 'zero', 'one', 'not prime').slice(1);
  const r3 = cues(scene, 4, 'gives', 'two', 'thirty-one', 'both prime', 'two times', 'sixty-two');
  const r4 = cues(scene, 5, 'gives', 'three', 'twenty-three', 'both prime', 'three times', 'sixty-nine');
  const r5 = cues(scene, 6, 'gives', 'five', 'fifteen', 'fifteen', 'three times five');
  const r6 = cues(scene, 7, 'gives', 'seven', 'eleven', 'both prime', 'seven times', 'seventy-seven');
  const extra: Pick<RowT, 'm1' | 'm2' | 'ok' | 'bad' | 'badAll'>[] = [
    { m1: [0, zero], bad: [notP, T`\text{not prime}`], badAll: true },
    { m1: [1, one], bad: [notP, T`\text{not prime}`], badAll: true },
    { m1: [2, r3[1]], m2: [31, r3[2]], ok: [r3[4], T`2 \times 31`] },
    { m1: [3, r4[1]], m2: [23, r4[2]], ok: [r4[4], T`3 \times 23`] },
    { m1: [5, r5[1]], m2: [15, r5[2]], bad: [r5[4], T`15 = 3 \times 5`] },
    { m1: [7, r6[1]], m2: [11, r6[2]], ok: [r6[4], T`7 \times 11`] },
  ];
  const L = (i: number) => at(scene, i);
  const three = wf(scene, 8, 'three numbers');
  const f = useCurrentFrame();
  const res = (r: number, v: string, s: number) => f >= s && (
    <div style={{ position: 'absolute', left: TX + 1000, top: TY(r), whiteSpace: 'nowrap', height: 82, display: 'flex', alignItems: 'center', opacity: ease(f, s, 6), transform: `scale(${Math.min(1.1, pop(f, s))})` }}><Tex tex={T`= ${v}`} size={56} color={OK} /></div>
  );
  return (
    <>
      <Label x={TX} y={125} center={false} size={54} start={wf(scene, 0, 'factor pairs')}>factor pairs of 96<Fade at={wf(scene, 0, 'smaller first')}>, smaller first</Fade></Label>
      <Label x={TX + 145} y={202} size={48} color={C.muted} start={p[0]}>pair</Label>
      <Label x={TX + 530} y={202} size={48} color={VIO} start={sub}>subtract 1</Label>
      <Label x={TX + 960} y={202} size={48} color={OK} start={r3[4]}>number</Label>
      {PAIRS.map(([a, b], r) => <PairRow key={r} r={r} row={{ a, b, at: p[2 * r], bAt: p[2 * r + 1], ...extra[r] }} />)}
      {res(2, '62', r3[5])}
      {res(3, '69', r4[5])}
      {res(5, '77', r6[5])}
      {/* side notes */}
      <EqSplit x={1390} y={330} end={L(2)} parts={[[T`10 \times 10 = 100`, wf(scene, 0, 'ten times ten')]]} size={62} />
      <Label x={1390} y={430} center={false} size={52} color={RED} start={wf(scene, 0, 'too big')} end={L(2)}>too big</Label>
      <Chip x={1390} y={210} start={wf(scene, 0, 'stop at')} end={L(2)} color={VIO} size={54}>stop at 9</Chip>
      {[['5', five], ['7', seven], ['9', nine]].map(([v, s], i) => <Num key={v} x={1390 + i * 130} y={330} w={110} color={RED} start={s as number} end={L(3)}>{v}</Num>)}
      <Label x={1390} y={440} center={false} size={52} color={RED} start={dont} end={L(3)}>don't divide 96</Label>
      <Chip x={1390} y={560} start={both} end={L(8)} color={VIO} size={54}>both prime?</Chip>
      <Label x={1390} y={330} center={false} w={480} size={52} color={RED} start={notP} end={L(4)}>0 and 1 are not prime</Label>
      <Yes start={r3[3]} end={L(5)} />
      <Yes start={r4[3]} end={L(6)} />
      <Label x={1390} y={660} center={false} size={56} color={RED} start={r5[4]} end={L(7)}>no: 15 is out</Label>
      <Yes start={r6[3]} end={L(8)} />
      <Badge x={1610} y={430} value="3" start={three} />
      <Chip x={1610} y={600} center start={wf(scene, 8, 'choice c')} color={OK} size={64}>Choice C</Chip>
      <Confetti x={1610} y={430} start={three} seed={11} />
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};
const Yes: React.FC<{ start: number; end: number; x?: number; y?: number }> = ({ start, end, x = 1390, y = 660 }) => <Win from={start} to={end}><Tick x={x} y={y} start={start} size={56}>yes!</Tick></Win>;

// ---------- solution 2: the prime ladder ----------
const RY = (i: number) => 670 - i * 150; // rung i, bottom first
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rung = cues(scene, 1, 'two', 'three', 'five', 'seven');
  const [a1, a2, aq, , b1, b2, bq] = cues(scene, 2, 'three', 'thirty-two', 'thirty-one', 'three gives', 'four', 'twenty-four', 'twenty-three');
  const [c1, c2, cq, d1, d2, dq] = cues(scene, 3, 'six', 'sixteen', 'fifteen', 'eight', 'twelve', 'eleven');
  const [bad, good, count] = cues(scene, 4, "isn't prime", 'the other three', 'three numbers');
  const climb = wf(scene, 0, 'climb');
  const L5 = at(scene, 5);
  const rows: [string, string, number, string, number, string, number][] = [
    ['2', '3', a1, T`\times\,32`, a2, '31', aq], ['3', '4', b1, T`\times\,24`, b2, '23', bq],
    ['5', '6', c1, T`\times\,16`, c2, '15', cq], ['7', '8', d1, T`\times\,12`, d2, '11', dq],
  ];
  const g = ease(f, climb, 30);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[130, 330].map((x) => <line key={x} x1={x} y1={800} x2={x} y2={800 - 650 * g} stroke="#c98a4b" strokeWidth={18} strokeLinecap="round" opacity={g} />)}
        {rows.map((_, i) => <line key={i} x1={130} x2={330} y1={RY(i) + 45} y2={RY(i) + 45} stroke="#c98a4b" strokeWidth={14} opacity={ease(f, climb + 8 + i * 6, 8)} />)}
      </svg>
      {rows.map(([p, a, sa, b, sb, q, sq], i) => {
        const isBad = i === 2;
        const mark = isBad ? bad : good + [0, 6, 0, 12][i];
        return (
          <div key={p}>
            <Num x={175} y={RY(i)} w={110} size={64} start={rung[i]} color={f >= mark ? (isBad ? RED : OK) : VIO}>{p}</Num>
            <EqSplit x={420} y={RY(i)} parts={[[a, sa], [b, sb]]} size={66} />
            <Eq x={760} y={RY(i)} start={sq} tex={T`q = ${q}`} size={66} color={f >= mark ? (isBad ? RED : OK) : VIO} />
            {isBad ? <X x={1080} y={RY(i) + 8} start={bad} size={70} /> : <Tick x={1045} y={RY(i) + 8} start={mark} size={70}>{null}</Tick>}
          </div>
        );
      })}
      <Label x={1230} y={210} center={false} size={56} color={VIO} start={wf(scene, 0, 'p be')} end={L5}><Tex tex="p" size={64} color={VIO} /> = smaller prime</Label>
      <Label x={1230} y={330} center={false} size={56} start={wf(scene, 1, 'smaller factor')} end={L5}><Tex tex="1 + p" size={60} /> = smaller factor</Label>
      <Eq x={1230} y={440} start={wf(scene, 1, 'at most nine')} end={L5} tex={T`1 + p \le 9`} size={72} />
      <Chip x={1230} y={600} start={count} end={L5} color={OK} size={64}>3 numbers again</Chip>
      <Win from={L5} to={INF}>
        <Card x={1190} y={250} w={680} h={420} start={L5 + 4} color={GRN} />
        <Label x={1530} y={290} size={54} color={C.muted} start={wf(scene, 5, 'when the')}>target has</Label>
        <Label x={1530} y={360} size={60} start={wf(scene, 5, 'lots of')}>lots of factors?</Label>
        <Label x={1530} y={490} size={60} color={GRN} start={wf(scene, 5, 'check primes')}>Check primes,</Label>
        <Label x={1530} y={570} size={60} color={RED} start={wf(scene, 5, 'not pairs')}>not pairs.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; vAt: number; letter: string; value: string; children: React.ReactNode }> = ({ from, to, vAt, letter, value, children }) => (
  <Win from={from} to={to}>
    <Card x={100} y={150} w={1720} h={660} start={from + 2} />
    <Chip x={150} y={185} start={from + 4} color={RED} size={64}>{letter}<Fade at={vAt}>: {value}</Fade></Chip>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const n62 = wf(scene, 0, 'sixty-two');
  const [forget, e8, e12, n77] = cues(scene, 1, 'forgetting', 'eight', 'twelve', 'seventy-seven');
  const [k6, k16, k5, k15, six] = cues(scene, 2, 'six', 'sixteen', 'five', 'fifteen', 'six divisors');
  const [kept, exc] = cues(scene, 3, 'kept every', 'except');
  const [w2, w48, w1, w47, only, two] = cues(scene, 4, 'two', 'forty-eight', 'one', 'forty-seven', 'only', 'two divisors');
  const PR = ['1 × 96', '2 × 48', '3 × 32', '4 × 24', '6 × 16', '8 × 12'];
  return (
    <>
      <TrapCard from={0} to={L(1)} vAt={wf(scene, 0, 'one')} letter="A" value="1">
        <Num x={300} y={400} w={240} size={84} color={OK} start={n62}>62</Num>
        <Label x={420} y={520} size={54} color={RED} start={n62 + 6}>stopped here</Label>
        <Num x={840} y={400} w={240} size={84} color="#c5cad6" start={n62 + 14}><span style={{ color: C.muted }}>69</span></Num>
        <Num x={1380} y={400} w={240} size={84} color="#c5cad6" start={n62 + 20}><span style={{ color: C.muted }}>77</span></Num>
        <Label x={1230} y={520} size={54} color={C.muted} start={n62 + 20}>never reached</Label>
      </TrapCard>
      <TrapCard from={L(1)} to={L(2)} vAt={wf(scene, 1, 'two')} letter="B" value="2">
        <Eq x={260} y={320} start={L(1) + 10} tex={T`3 \times 32 \ \to\ 62`} size={68} />
        <Eq x={260} y={440} start={L(1) + 14} tex={T`4 \times 24 \ \to\ 69`} size={68} />
        <EqSplit x={260} y={590} size={68} parts={[[T`8`, e8, RED], [T`\times\,12`, e12, RED], [T`\ \to\ 77`, n77, RED]]} />
        <Chip x={1010} y={590} start={forget} color={RED} soft size={56}>forgotten</Chip>
      </TrapCard>
      <TrapCard from={L(2)} to={L(3)} vAt={wf(scene, 2, 'four')} letter="D" value="4">
        <EqSplit x={260} y={320} size={68} parts={[[T`6`, k6], [T`\times\,16`, k16], [T`\text{ kept}`, k16, RED]]} />
        <EqSplit x={260} y={440} size={68} parts={[[T`\to\ 5`, k5], [T`\times\,15 = 75`, k15]]} />
        {['1', '3', '5', '15', '25', '75'].map((v, i) => <Num key={v} x={260 + i * 150} y={600} w={130} size={60} color={RED} start={six + i * 4}>{v}</Num>)}
        <Label x={1200} y={610} center={false} size={56} color={RED} start={six}>6 divisors, not 4</Label>
      </TrapCard>
      <TrapCard from={L(3)} to={INF} vAt={wf(scene, 3, 'five')} letter="E" value="5">
        {PR.map((t, i) => (
          <div key={t}>
            <Num x={135 + i * 278} y={330} w={260} size={60} color={i ? VIO : '#c5cad6'} start={i ? kept + i * 5 : exc}>{t}</Num>
            {i > 0 && <Label x={265 + i * 278} y={435} size={52} color={VIO} start={kept + i * 5}>kept</Label>}
          </div>
        ))}
        <Label x={265} y={435} size={52} color={C.muted} start={exc}>dropped</Label>
        <EqSplit x={260} y={560} size={68} parts={[[T`2`, w2], [T`\times\,48`, w48], [T`\to\ 1`, w1], [T`\times\,47 = 47`, w47]]} />
        <Num x={260} y={690} w={130} size={60} color={RED} start={two}>1</Num>
        <Num x={410} y={690} w={130} size={60} color={RED} start={two + 4}>47</Num>
        <Label x={590} y={700} center={false} size={56} color={RED} start={only}>only 2 divisors</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard x={60} y={260} w={1800} sz={60} sum="120" m3={wf(scene, 0, 'how many')} m1={wf(scene, 0, 'exactly four')} m2={wf(scene, 0, 'add up')} />
    <FourBoxes x={120} y={560} sum="120" start={wf(scene, 0, 'four')} tot={wf(scene, 0, 'one hundred')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard x={60} y={260} w={1240} sz={54} sum="120" />
    <FourBoxes x={100} y={600} sum="120" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VRow: React.FC<{ k: number; box: number; start: number; pair: string; parts: [string, number, string?][]; ok: boolean; mark: number }> = ({ k, box, start, pair, parts, ok, mark }) => {
  const f = useCurrentFrame();
  const x = k < 4 ? 70 : 980, y = 160 + (k % 4) * 165;
  const on = f >= mark;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 130, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${on ? (ok ? OK : RED) : C.line}`, background: on ? (ok ? OT : RT) : '#fff', opacity: ease(f, box, 8) }} />
      <EqSplit x={x + 30} y={y + 24} size={60} parts={[[pair, start], ...parts]} />
      {ok ? <Tick x={x + 775} y={y + 33} start={mark} size={64}>{null}</Tick> : <X x={x + 807} y={y + 33} start={mark} size={64} />}
    </>
  );
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [n40, n156, look, stop, el] = cues(scene, 0, 'forty', 'one hundred', 'look at', 'stop at', 'eleven');
  const [p4, p30, q3, q29, p6, p20, q5, q19, pr] = cues(scene, 1, 'four', 'thirty', 'three', 'twenty-nine', 'six', 'twenty', 'five', 'nineteen', 'prime');
  const b = cues(scene, 2, 'one', 'two', 'three', 'five', 'eight', 'ten');
  const [n87, n95, has, sum, n120] = cues(scene, 4, 'eighty-seven', 'ninety-five', 'has four', 'add up', 'one hundred');
  const bad = (k: number, i: number, pair: string, tex: string) => <VRow key={k} k={k} box={L(1)} start={b[i]} pair={pair} parts={[[T`\to`, b[i] + 8], [tex, b[i] + 10, RED]]} ok={false} mark={b[i] + 12} />;
  return (
    <>
      <Win from={0} to={L(1)}>
        <CubeLine y={330} start={0} target={120} tAt={4} marks={[[40, T`3^3`, n40], [156, T`5^3`, n156]]} />
        <Label x={NL(98)} y={400} size={54} color={RED} start={n156 + 10}>no cube here</Label>
        <Label x={200} y={550} center={false} size={58} start={look}>factor pairs of 120, smaller first</Label>
        <Chip x={200} y={670} start={stop} color={VIO} size={56}>stop at 10</Chip>
        <EqSplit x={640} y={670} parts={[[T`11 \times 11 = 121`, el], [T`> 120`, wf(scene, 0, 'too big'), RED]]} size={64} />
      </Win>
      <Win from={L(1)} to={L(3)}>
        <VRow k={3} box={L(1)} start={p4} pair={T`4`} parts={[[T`\times\,30`, p30], [T`\to\ 3,`, q3, VIO], [T`29`, q29, VIO]]} ok mark={pr} />
        <VRow k={5} box={L(1)} start={p6} pair={T`6`} parts={[[T`\times\,20`, p20], [T`\to\ 5,`, q5, VIO], [T`19`, q19, VIO]]} ok mark={pr + 6} />
        {bad(0, 0, T`1 \times 120`, T`0`)}
        {bad(1, 1, T`2 \times 60`, T`1`)}
        {bad(2, 2, T`3 \times 40`, T`39 = 3 \times 13`)}
        {bad(4, 3, T`5 \times 24`, T`4`)}
        {bad(6, 4, T`8 \times 15`, T`14 = 2 \times 7`)}
        {bad(7, 5, T`10 \times 12`, T`9 = 3 \times 3`)}
      </Win>
      <Win from={L(3)} to={INF}>
        <EqSplit x={140} y={210} size={76} parts={[[T`3 \times 29`, L(3)], [T`= 87`, n87, OK]]} />
        <EqSplit x={140} y={320} size={64} parts={[[T`1 + 3 + 29 + 87`, has], [T`= 120`, n120, OK]]} />
        <EqSplit x={140} y={530} size={76} parts={[[T`5 \times 19`, L(3)], [T`= 95`, n95, OK]]} />
        <EqSplit x={140} y={640} size={64} parts={[[T`1 + 5 + 19 + 95`, sum], [T`= 120`, n120, OK]]} />
        <Badge x={1500} y={450} value="2" start={L(3)} />
        <Confetti x={1500} y={450} start={L(3)} seed={7} />
        <Chime start={lineEnd(scene, 3)} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const [four, two, mul, cubed] = cues(scene, 0, 'four divisors', 'two different', 'multiplied', 'a prime cubed');
  const [pq, sum, pp, qq] = cues(scene, 1, 'p times q', 'add up', 'one plus p', 'one plus q');
  return (
    <>
      <Win from={0} to={L1}>
        <Label x={960} y={160} size={80} start={four}>4 divisors</Label>
        <Card x={150} y={310} w={760} h={400} start={two} color={VIO} />
        <Label x={530} y={350} size={56} color={C.muted} start={two}>two different primes</Label>
        <Eq x={530} y={460} center start={mul} tex={T`${vc('p')} \times ${vc('q')}`} size={120} />
        <Card x={1010} y={310} w={760} h={400} start={cubed} color={GRN} />
        <Label x={1390} y={350} size={56} color={C.muted} start={cubed}>a prime cubed</Label>
        <Eq x={1390} y={460} center start={cubed + 8} tex={vc('p^3')} size={120} />
      </Win>
      <Win from={L1}>
        <Rect x={320} y={270} s={0.8} side={74} pieceSize={76} outline={L1 - 20} cuts={pq} braces={pp} pieces={[[[T`1`, pq + 12]], [[T`p`, pq + 16]], [[T`q`, pq + 20]], [[T`pq`, pq + 24]]]} left={[[T`1 + p`, pp]]} top={[[T`1 + q`, qq]]} />
        <Label x={1100} y={300} center={false} size={56} color={C.muted} start={sum}>sum of the divisors</Label>
        <EqSplit x={1100} y={390} parts={[[T`= (1 + p)`, pp, VIO], [T`(1 + q)`, qq, VIO]]} size={80} />
        <Chip x={1100} y={560} start={wf(scene, 1, 'hunt')} color={GRN} size={56}>hunt the factor pairs</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.05)} text="Pick your own total!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-shape': SolShape,
  'sol1-cube': SolCube,
  'sol1-rect': SolRect,
  'sol1-table': SolTable,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): the divisor rectangle with four "?" pieces and "= 96". No key insight, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Sum It', <span key="n">to <span style={{ color: RED }}>96</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Rect x={10} y={10} s={0.78} still pieces={[0, 1, 2, 3].map((): Lab[] => [[T`\textbf{?}`, 0]])} pieceSize={92} />
      <div style={{ position: 'absolute', left: 0, top: 500, width: 640, textAlign: 'center', fontSize: 130, fontWeight: 900, lineHeight: 1 }}>= 96</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
