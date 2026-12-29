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

export const SLUG = '2026-12-24-nine-divisors-squared';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const EDGE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of word `w` in line i (words.json, whisper word timing). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === w && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const P1 = gc('+1');

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; op?: number }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; op?: number; dimAt?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, op = 1, dimAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: (1 - ease(f, end - 7, 7)) * op * (1 - 0.6 * ease(f, dimAt, 10)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 8, borderRadius: 4, background: C.ink, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

/** The rule card: (exponent + 1) x (exponent + 1), "+1" in green. */
const RuleCard: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; center?: boolean; pulse?: number }> = ({ x, y, start = -10, end = INF, size = 48, center = false, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${1 + 0.06 * k})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '10px 32px', whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <Tex tex={T`(\text{exponent} ${P1}) \times (\text{exponent} ${P1})`} size={size} />
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const n = <Tex tex="n" size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A positive integer {n} has {mk(m1, 'exactly 9 positive divisors')} and {mk(m2, 'exactly 2 different prime factors')}. {mk(m3, <>How many positive divisors does <Tex tex="n^2" size={sz} /> have?</>)}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <Tex tex="n" size={sz} /> has exactly 2 different prime factors and {mk(m1, 'exactly 14')} positive divisors. How many positive divisors does <Tex tex="n^2" size={sz} /> have?
    </div>
  );
};

const CHOICES = ['18', '25', '27', '36', '81'];
const ANS = 1;
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === ANS && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the divisor grid: rows = powers of the first prime, columns = powers of the second ----------
type Cell = { r: number; c: number; v: string; at: number };
const DGrid: React.FC<{ x: number; y: number; rows: number; cols: number; rowBase: string | number; colBase: string | number; cw: number; ch: number; rowAt: number[]; colAt: number[]; cells?: Cell[]; hsz?: number }> = ({
  x, y, rows, cols, rowBase, colBase, cw, ch, rowAt, colAt, cells = [], hsz = 50,
}) => {
  const f = useCurrentFrame();
  const gap = 6;
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <div key={`r${r}`} style={{ position: 'absolute', left: x - 130, top: y + r * (ch + gap), width: 114, height: ch, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', opacity: ease(f, rowAt[r], 8), transform: `translateX(${(1 - ease(f, rowAt[r], 10)) * -14}px)` }}>
          <Tex tex={`${rowBase}^{${vc(r)}}`} size={hsz} />
        </div>
      ))}
      {Array.from({ length: cols }, (_, c) => (
        <div key={`c${c}`} style={{ position: 'absolute', left: x + c * (cw + gap), top: y - hsz * 1.5, width: cw, height: hsz * 1.3, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, colAt[c], 8), transform: `translateY(${(1 - ease(f, colAt[c], 10)) * -14}px)` }}>
          <Tex tex={`${colBase}^{${vc(c)}}`} size={hsz} />
        </div>
      ))}
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
        const s = Math.max(rowAt[r], colAt[c]) + 2;
        if (f < s) return null;
        const cell = cells.find((q) => q.r === r && q.c === c);
        return (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: x + c * (cw + gap), top: y + r * (ch + gap), width: cw, height: ch, boxSizing: 'border-box', borderRadius: 14, background: '#fff', border: `4px solid ${EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, opacity: ease(f, s, 8), transform: `scale(${Math.min(1, 0.85 + 0.15 * ease(f, s, 8))})` }}>
            {cell && f >= cell.at ? <span style={{ opacity: ease(f, cell.at, 6) }}>{cell.v}</span> : null}
          </div>
        );
      }))}
    </>
  );
};

const Tile: React.FC<{ x: number; y: number; tex: string; start?: number; size?: number; w?: number; h?: number }> = ({ x, y, tex, start = 0, size = 110, w = 250, h = 190 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', paddingTop: 14, borderRadius: 30, background: '#fff', border: `5px solid ${EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wd(scene, 0, 'square');
  const pulse = 1 + 0.06 * Math.sin(f / 5);
  return (
    <>
      <Tile x={510} y={290} tex="n" />
      <div style={{ position: 'absolute', left: 800, top: 320, fontSize: 110, fontWeight: 900, color: C.muted, opacity: ease(f, wd(scene, 0, 'has'), 8) }}>→</div>
      <Chip x={970} y={325} start={wd(scene, 0, 'nine')} color={OK} size={84}>9 divisors</Chip>
      <Tile x={510} y={560} tex="n^2" start={q - 12} />
      <div style={{ position: 'absolute', left: 800, top: 590, fontSize: 110, fontWeight: 900, color: C.muted, opacity: ease(f, q, 8) }}>→</div>
      <div style={{ position: 'absolute', left: 970, top: 595, transform: `scale(${pulse})`, transformOrigin: '0 50%', opacity: ease(f, wd(scene, 0, 'how'), 8) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 84, fontWeight: 900 }}>? divisors</div>
      </div>
    </>
  );
};

// ---------- question ----------
const MiniTiles: React.FC = () => (
  <>
    <Eq x={560} y={104} start={0} tex={T`n \to ${gc(9)}`} size={56} />
    <Eq x={1100} y={104} start={0} tex={T`n^2 \to {}\ ${vc('?')}`} size={56} />
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 3, 'eighteen'), wd(scene, 3, 'twenty-five'), wd(scene, 3, 'twenty-seven'), wd(scene, 3, 'thirty-six'), wd(scene, 3, 'eighty-one')];
  return (
    <>
      <MiniTiles />
      <QCard y={230} w={1800} sz={52} m1={wd(scene, 1, 'nine')} m2={wd(scene, 2, 'two')} m3={wd(scene, 2, 'how')} />
      <ChoiceRow x={120} y={520} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={350} size={48} />
      <Label x={60} y={470} start={0} center={false} color={C.muted} size={48}>What we know</Label>
      <Eq x={60} y={545} start={wd(scene, 0, 'built')} tex={T`n = (\text{prime})^{${vc('?')}} \times (\text{prime})^{${vc('?')}}`} size={56} />
      <Label x={60} y={655} center={false} start={wd(scene, 0, 'which')} size={48} color={C.muted}>which primes? how many of each?</Label>
      <Eq x={1000} y={545} start={wd(scene, 1, 'divisor')} tex={T`n \to ${gc(9)}\text{ divisors}`} size={56} />
      <Eq x={1000} y={650} start={wd(scene, 1, 'want')} tex={T`n^2 \to {}\ ${vc('?')}`} size={56} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <Eq x={100} y={660} start={0} tex={T`n \to ${gc(9)}\text{ divisors}`} size={60} />
    <Eq x={820} y={660} start={0} tex={T`n^2 \to {}\ ${vc('?')}`} size={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the divisor rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const w1 = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const cells: Cell[] = [
    { r: 0, c: 0, v: '1', at: w1(2, 'one') },
    { r: 1, c: 0, v: '2', at: w1(2, 'two') },
    { r: 0, c: 1, v: '3', at: w1(2, 'three') },
    { r: 2, c: 0, v: '4', at: w1(2, 'four') },
    { r: 1, c: 1, v: '6', at: w1(2, 'six', 1) },
    { r: 2, c: 1, v: '12', at: w1(2, 'twelve') },
  ];
  const GX = 420, GY = 470;
  return (
    <>
      <EqSplit x={100} y={180} size={64} parts={[[T`12 =`, w1(0, 'twelve')], [T`2^{${vc(2)}}`, w1(0, 'two')], [T`\times`, w1(0, 'times')], [T`3`, w1(0, 'three')]]} />
      <DGrid x={GX} y={GY} rows={3} cols={2} rowBase={2} colBase={3} cw={110} ch={72} rowAt={[w1(1, 'zero'), w1(1, 'one'), w1(1, 'two')]} colAt={[w1(1, 'zero', 1), w1(1, 'one', 1)]} cells={cells} />
      <Label x={GX + 330} y={GY + 4} center={false} start={w1(1, 'twos')} color={VIO}>0, 1 or 2 twos</Label>
      <Label x={GX + 330} y={GY + 84} center={false} start={w1(1, 'three')} color={VIO}>0 or 1 three</Label>
      <EqSplit x={GX + 330} y={GY + 150} size={72} parts={[[T`3`, w1(1, 'three', 1)], [T`\times`, w1(1, 'times')], [T`2`, w1(1, 'two', 1)]]} />
      <EqSplit x={GX + 525} y={GY + 150} size={72} parts={[[T`= 6`, w1(2, 'six')]]} lastColor={OK} />
      <EqSplit x={GX + 330} y={GY + 252} size={56} parts={[[T`(2 ${P1})`, w1(2, 'add')], [T`\times`, w1(2, 'add') + 4], [T`(1 ${P1})`, w1(2, 'add') + 8]]} />
      <Label x={770} y={140} center={false} start={w1(0, 'divisor')} end={w1(2, 'add')} color={C.muted}>the divisor rule</Label>
      <RuleCard x={770} y={130} start={w1(2, 'add')} pulse={w1(2, 'one', 1)} />
    </>
  );
};

// ---------- solution 1: from the divisor count back to the exponents ----------
const Exponents: SceneComponent = ({ scene }) => {
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const miss = w(2, 'missing');
  return (
    <>
      <RuleCard x={770} y={130} start={-20} />
      {/* L1 */}
      <EqSplit x={100} y={170} parts={[[T`n =`, w(0, 'n')], [T`p^{${vc('a')}}`, w(0, 'p', 1)], [T`{}\times q^{${vc('b')}}`, w(0, 'q', 1)]]} />
      {/* L2 */}
      <EqSplit x={100} y={290} parts={[[T`(a ${P1})`, w(1, 'a')], [T`\times`, w(1, 'times')], [T`(b ${P1})`, w(1, 'b')], [T`= 9`, w(1, 'nine')]]} lastColor={OK} />
      {/* L3 */}
      <EqSplit x={100} y={420} parts={[[T`9 =`, w(2, 'nine')], [T`1`, w(2, 'one')], [T`\times`, w(2, 'times')], [T`9`, w(2, 'nine', 1)]]} dimAt={miss} />
      <Label x={640} y={428} center={false} start={w(2, 'prime')} color={RED}>a prime is missing</Label>
      <EqSplit x={100} y={535} parts={[[T`9 =`, w(2, 'or', 0, -4)], [T`3`, w(2, 'three')], [T`\times`, w(2, 'times', 1)], [T`3`, w(2, 'three', 1)], [<span key="k" style={{ color: OK, fontSize: 64, fontWeight: 900 }}>✓</span>, w(2, 'three', 1, 12)]]} lastColor={OK} />
      {/* L4 */}
      <EqSplit x={100} y={665} parts={[[T`a =`, w(3, 'both')], [T`${vc(2)}`, w(3, 'two')]]} />
      <EqSplit x={100} y={755} parts={[[T`b =`, w(3, 'exponents')], [T`${vc(2)}`, w(3, 'two')]]} />
    </>
  );
};

// ---------- solution 1: double the exponents, add one, multiply ----------
const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const GX = 1180, GY = 400;
  const g = w(0, 'squared');
  const rowAt = [g, g + 5, g + 10, L5, L5 + 6];
  const colAt = [g, g + 5, g + 10, L5 + 3, L5 + 9];
  return (
    <>
      <RuleCard x={770} y={130} start={-20} />
      {/* L1 */}
      <EqSplit x={100} y={170} parts={[[T`n =`, w(0, 'n')], [T`p^{${vc(2)}}`, w(0, 'squared')], [T`\times`, w(0, 'times')], [T`q^{${vc(2)}}`, w(0, 'squared', 1)]]} />
      <Label x={GX} y={245} center={false} start={g} end={L5} color={C.muted}>divisors of <Tex tex="n" size={48} /></Label>
      <Label x={GX} y={245} center={false} start={L5} color={C.muted}>divisors of <Tex tex="n^2" size={48} /></Label>
      <DGrid x={GX} y={GY} rows={5} cols={5} rowBase="p" colBase="q" cw={118} ch={60} rowAt={rowAt} colAt={colAt} hsz={50} />
      {/* L2 */}
      <EqSplit x={100} y={265} parts={[[T`n^2 =`, w(1, 'n')], [T`p^{${vc(4)}}`, w(1, 'fourth')], [T`\times`, w(1, 'times')], [T`q^{${vc(4)}}`, w(1, 'fourth', 1)]]} />
      <Label x={790} y={270} center={false} start={w(1, 'doubles')} end={L3} color={AMB}>exponents × 2</Label>
      {/* L3 */}
      <EqSplit x={100} y={365} parts={[[T`4 ${P1} =`, w(2, 'four')], [T`5`, w(2, 'five')]]} />
      <EqSplit x={450} y={365} parts={[[T`4 ${P1} =`, w(2, 'both')], [T`5`, w(2, 'times')]]} />
      {/* L4 */}
      <EqSplit x={100} y={465} parts={[[T`5 \times 5 =`, w(3, 'multiply')], [T`${vc('?')}`, w(3, 'is')]]} />
      {/* L5 */}
      <Eq x={100} y={560} start={L5} tex={T`= 25`} size={88} color={OK} />
      <Confetti x={820} y={600} start={end} seed={25} />
      <ChoiceRow x={100} y={750} size={52} start={L4} greenAt={L5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: pair the divisors of n squared ----------
const RowY = [440, 530];
const Dv: React.FC<{ x: number; y: number; start: number; v: number }> = ({ x, y, start, v }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 112, height: 76, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `4px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.ink, opacity: ease(f, start, 6), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{v}</div>
  );
};
const NL_CX = 940, NL_K = 350, NL_Y = 650;
const nx = (d: number) => NL_CX + NL_K * Math.log(d / 36);
const Arc: React.FC<{ a: number; b: number; h: number; start: number; color: string }> = ({ a, b, h, start, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  const x1 = nx(a), x2 = nx(b);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={900}>
      <path d={`M ${x1} ${NL_Y} A ${(x2 - x1) / 2} ${h} 0 0 1 ${x2} ${NL_Y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};
const NumLine: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const ax = w(2, 'divisors'), mid = w(2, 'thirty-six'), a1 = w(2, 'one'), a2 = w(2, 'above'), self = w(2, 'only');
  const pt = (d: number, s: number, c: string) => (
    <div key={d}>
      <div style={{ position: 'absolute', left: nx(d) - 13, top: NL_Y - 13, width: 26, height: 26, borderRadius: 13, background: c, opacity: ease(f, s, 8) }} />
      <Label x={nx(d)} y={NL_Y + 22} start={s} size={52} color={c}>{d}</Label>
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: NL_Y - 3, width: 1680 * ease(f, ax, 16), height: 6, borderRadius: 3, background: EDGE }} />
      <div style={{ position: 'absolute', left: NL_CX - 3, top: NL_Y - 75, width: 6, height: 75 * ease(f, mid, 12), background: AMB, opacity: 0.8 }} />
      <Label x={1470} y={NL_Y + 85} center={false} start={ax} color={C.muted}>not to scale</Label>
      {pt(36, mid, AMB)}
      <Arc a={4} b={324} h={210} start={a1} color={GRN} />
      {pt(4, a1, GRN)}
      {pt(324, a1 + 8, GRN)}
      <Label x={NL_CX} y={360} start={a2} size={56} color={GRN}><Tex tex={T`4 \times 324 = 1296`} size={56} /></Label>
      <Arc a={27} b={48} h={70} start={a2 + 8} color={VIO} />
      {pt(27, a2 + 8, VIO)}
      {pt(48, a2 + 16, VIO)}
      <Label x={NL_CX} y={495} start={a2 + 30} size={52} color={VIO}><Tex tex={T`27 \times 48 = 1296`} size={52} /></Label>
      <Label x={NL_CX} y={NL_Y + 85} start={self} size={48} color={AMB}>36 pairs with itself</Label>
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const L4 = at(scene, 3), L8 = at(scene, 7);
  const endAgain = lineEnd(scene, 6);
  const A = [1, 2, 3, 4, 6, 8, 9], B = [12, 16, 18, 24, 27];
  const aAt = [w(3, 'one'), w(3, 'two'), w(3, 'three'), w(3, 'four'), w(3, 'six'), w(3, 'eight'), w(3, 'nine')];
  const bAt = [w(4, 'twelve'), w(4, 'sixteen'), w(4, 'eighteen'), w(4, 'twenty-four'), w(4, 'twenty-seven')];
  return (
    <>
      <Win from={0} to={L8}>
        {/* L1 */}
        <EqSplit x={100} y={165} parts={[[T`n =`, w(0, 'n')], [T`2^{${vc(2)}}`, w(0, 'two')], [T`\times`, w(0, 'times')], [T`3^{${vc(2)}}`, w(0, 'three')], [T`= 36`, w(0, 'thirty-six')]]} />
        {/* L2 */}
        <EqSplit x={100} y={255} parts={[[T`36^2 =`, w(1, 'squared')], [T`1296 =`, w(1, 'ninety-six')], [T`2^{${vc(4)}}`, w(1, 'two')], [T`\times`, w(1, 'times')], [T`3^{${vc(4)}}`, w(1, 'three')]]} />
        {/* L3: the mirror at 36 */}
        <Win from={0} to={L4}>
          <NumLine scene={scene} />
        </Win>
        {/* L4-L5: the list below 36 */}
        <Label x={100} y={365} center={false} start={w(3, 'below')} color={C.muted} size={48}>below 36, only 2s and 3s</Label>
        {A.map((v, i) => <Dv key={v} x={100 + i * 128} y={RowY[0]} start={aAt[i]} v={v} />)}
        {B.map((v, i) => <Dv key={v} x={100 + i * 128} y={RowY[1]} start={bAt[i]} v={v} />)}
        <Chip x={100} y={630} start={w(4, 'twelve', 1)} color={GRN} soft size={52}>12 below 36</Chip>
        {/* L6: why not 32 */}
        <EqSplit x={540} y={630} size={60} parts={[[T`${rc(32)} =`, w(5, 'thirty-two')], [T`2^{${rc(5)}}`, w(5, 'five')], [<span key="x" style={{ color: RED, fontSize: 60, fontWeight: 900 }}>✕</span>, w(5, 'five', 0, 10)]]} />
        <Label x={960} y={640} center={false} start={w(5, 'only')} color={RED} size={52}>only four 2s</Label>
        {/* L7 */}
      </Win>
      <EqSplit x={100} y={740} size={64} parts={[[T`12`, w(6, 'twelve')], [T`{}+ 12`, w(6, 'twelve', 1)], [T`{}+ 1`, w(6, 'thirty-six')], [T`= 25`, w(6, 'twenty-five')]]} lastColor={OK} />
      <Chime start={endAgain} />
      {/* L8 */}
      <Win from={L8}>
        <Label x={960} y={400} start={L8} size={56} color={C.muted}>When to use it</Label>
        <Chip x={960} y={490} center start={w(7, 'test', 0, -4)} color={GRN} soft size={52}>test a rule on a real number</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; title: string; start: number; act: [number, number][]; strikeAt: number; h?: number; children: React.ReactNode }> = ({ x, y, title, start, act, strikeAt, h = 272, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const on = act.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (on ? 1 : 0.4) }}>
      <div style={{ position: 'absolute', left: 24, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 52, fontWeight: 900 }}>{title}</div>
      <Strike x={24} y={50} w={116} start={strikeAt} />
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const A = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4), at(scene, 5)];
  return (
    <>
      <TrapCard x={60} y={128} title="18" start={A[0]} act={[[A[0], A[1]]]} strikeAt={w(0, 'not')}>
        <Label x={190} y={22} center={false} start={w(0, 'doubling')} color={RED}>doubled the count</Label>
        <EqSplit x={30} y={98} size={56} parts={[[T`2 \times {}`, w(0, 'doubling')], [T`9 = 18`, w(0, 'nine')]]} />
        <Label x={30} y={184} center={false} start={w(0, 'exponents')} color={GRN}>the exponents double</Label>
      </TrapCard>
      <TrapCard x={980} y={128} title="81" start={A[1]} act={[[A[1], A[2]]]} strikeAt={w(1, 'not')}>
        <Label x={190} y={22} center={false} start={w(1, 'squaring')} color={RED}>squared the count</Label>
        <EqSplit x={30} y={98} size={56} parts={[[T`9^{2} =`, w(1, 'nine')], [T`81`, w(1, 'nine', 0, 8)]]} />
        <Label x={30} y={184} center={false} start={w(1, 'number')} color={GRN}>square n, not its count</Label>
      </TrapCard>
      <TrapCard x={60} y={412} title="27" start={A[2]} act={[[A[2], A[4]]]} strikeAt={w(3, 'scale')}>
        <Label x={190} y={22} center={false} start={w(2, 'tripled')} color={RED}>tripled the count</Label>
        <EqSplit x={30} y={98} size={56} parts={[[T`3 \times {}`, w(2, 'tripled')], [T`9 = 27`, w(2, 'nine')]]} />
      </TrapCard>
      <TrapCard h={300} x={980} y={412} title="36" start={A[4]} act={[[A[4], INF]]} strikeAt={w(5, 'out')}>
        <EqSplit x={30} y={84} size={56} parts={[[T`n =`, w(4, 'n')], [T`36`, w(4, 'itself')]]} />
        <Label x={190} y={22} center={false} start={w(4, 'not')} color={RED}>the number itself</Label>
        <Label x={30} y={156} center={false} start={w(5, 'odd')} color={VIO}>a square has an odd count</Label>
        <Label x={30} y={214} center={false} start={w(5, 'pairs')} color={VIO}>one divisor pairs with itself</Label>
      </TrapCard>
      {/* L4: the right way */}
      <Chip x={130} y={734} start={w(3, 'change')} color={GRN} soft>change the exponents</Chip>
      <Label x={745} y={730} center={false} start={w(3, 'add')} color={GRN} size={64}>→</Label>
      <Chip x={850} y={734} start={w(3, 'add')} color={GRN} soft>{'+1 each'}</Chip>
      <Label x={1121} y={730} center={false} start={w(3, 'multiply')} color={GRN} size={64}>→</Label>
      <Chip x={1215} y={734} start={w(3, 'multiply')} color={GRN} soft>multiply</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard y={200} w={1800} sz={56} m1={wd(scene, 0, 'fourteen')} />
    <Eq x={560} y={580} center start={wd(scene, 0, 'fourteen')} tex={T`n \to ${gc(14)}\text{ divisors}`} size={72} />
    <Eq x={1380} y={580} center start={wd(scene, 1, 'squared')} tex={T`n^2 \to {}\ ${vc('?')}`} size={72} />
    <Label x={960} y={730} start={wd(scene, 0, 'two')} size={48} color={C.muted}>2 different primes</Label>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={50} y={150} />
    <Eq x={100} y={560} start={0} tex={T`n \to ${gc(14)}\text{ divisors}`} size={60} />
    <Eq x={820} y={560} start={0} tex={T`n^2 \to {}\ ${vc('?')}`} size={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const end = lineEnd(scene, 4);
  return (
    <>
      {/* L1 */}
      <EqSplit x={100} y={170} parts={[[T`14 =`, w(0, 'fourteen')], [T`2`, w(0, 'two')], [T`{}\times 7`, w(0, 'times')], [<span key="k" style={{ color: OK, fontSize: 64, fontWeight: 900 }}>✓</span>, w(0, 'seven', 0, 8)]]} />
      <EqSplit x={100} y={265} op={0.5} parts={[[T`14 =`, w(0, 'one')], [T`1`, w(0, 'one')], [T`\times`, w(0, 'times', 1)], [T`14`, w(0, 'fourteen', 1)]]} />
      <Label x={100} y={350} center={false} start={w(0, 'leave')} color={RED}>a prime left out</Label>
      {/* L2 */}
      <EqSplit x={100} y={450} parts={[[T`a = 2 - 1 =`, w(1, 'take')], [T`${vc(1)}`, w(1, 'one', 1)]]} />
      <EqSplit x={100} y={545} parts={[[T`b = 7 - 1 =`, w(1, 'each')], [T`${vc(6)}`, w(1, 'six')]]} />
      {/* L3 */}
      <EqSplit x={1000} y={200} parts={[[T`n^2 =`, w(2, 'squaring')], [T`p^{${vc(2)}}`, w(2, 'two')], [T`{}\times q^{${vc(12)}}`, w(2, 'twelve')]]} />
      <EqSplit x={1000} y={295} parts={[[T`2 ${P1} =`, w(2, 'add')], [T`3`, w(2, 'three')]]} />
      <EqSplit x={1000} y={385} parts={[[T`12 ${P1} =`, w(2, 'add', 0, 10)], [T`13`, w(2, 'thirteen')]]} />
      {/* L4 */}
      <EqSplit x={1000} y={480} parts={[[T`3 \times 13 =`, w(3, 'multiply')], [T`${vc('?')}`, w(3, 'is')]]} />
      {/* L5 */}
      <Eq x={1000} y={570} start={at(scene, 4)} tex={T`= 39`} size={96} color={OK} />
      <Confetti x={1600} y={420} start={end} seed={39} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  const box = (x: number, start: number, color: string, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x, top: 290, width: 480, height: 150, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.05, pop(f, start))})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
  );
  return (
    <>
      <Win from={0} to={L3}>
        {box(110, w(0, 'big'), GRN, <Tex tex={T`n \to ${gc(9)}`} size={64} />)}
        <Label x={655} y={300} start={w(0, 'work')} color={AMB} size={88}>→</Label>
        <Label x={655} y={460} start={w(0, 'work')} color={AMB} size={48}>work back</Label>
        {box(720, w(0, 'exponents'), VIO, <Tex tex={T`a = ${vc(2)},\ b = ${vc(2)}`} size={60} />)}
        <Label x={1265} y={300} start={w(0, 'double')} color={AMB} size={88}>→</Label>
        <Label x={1265} y={460} start={w(0, 'double')} color={AMB} size={48}>double</Label>
        {box(1330, w(0, 'double'), OK, <Tex tex={T`n^2 \to ${gc(25)}`} size={64} />)}
      </Win>
      <RuleCard x={960} y={610} center start={L2} end={L3} size={64} pulse={w(1, 'add')} />
      <SignOff start={at(scene, 2, 0.1)} text="Square a number of your own. Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-exponents': Exponents,
  'sol1-square': Square,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a tile for n with its divisor count, an arrow and a ghost tile with "?" for n squared. No answer.
export const Thumb: React.FC = () => {
  const tile = (tex: string, below: React.ReactNode, border: string, bg: string) => (
    <div style={{ width: 300, height: 380, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${border}`, background: bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      <Tex tex={tex} size={120} />
      <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1 }}>{below}</div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Now', <span key="u" style={{ color: VIO }}>Square It!</span>]}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        {tile('n', <span style={{ color: OK }}>9</span>, EDGE, '#fff')}
        <div style={{ fontSize: 90, fontWeight: 900, color: C.muted }}>→</div>
        {tile('n^2', <span style={{ color: VIO }}>?</span>, VIO, 'rgba(123,97,255,0.10)')}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
