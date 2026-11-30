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

export const SLUG = '2026-11-29-square-to-cube-divisors';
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
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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
      A positive integer {n} has {mk(m1, 'exactly 2 different prime factors')}, and {mk(m2, <><Tex tex="n^2" size={sz} /> has exactly 15 positive divisors</>)}. {mk(m3, <>How many positive divisors does <Tex tex="n^3" size={sz} /> have?</>)}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <Tex tex="n" size={sz} /> has exactly 2 different prime factors, and <Tex tex="n^2" size={sz} /> has exactly {mk(m1, '21')} positive divisors. How many positive divisors does <Tex tex="n^3" size={sz} /> have?
    </div>
  );
};

const CHOICES = ['20', '24', '28', '30', '45'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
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
const DGrid: React.FC<{ x: number; y: number; rows: number; cols: number; rowBase: number; colBase: number; cw: number; ch: number; rowAt: number[]; colAt: number[]; cells?: Cell[]; hsz?: number }> = ({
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

const Tile: React.FC<{ x: number; y: number; tex: string; start?: number; size?: number; w?: number; h?: number }> = ({ x, y, tex, start = 0, size = 130, w = 250, h = 190 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 30, background: '#fff', border: `5px solid ${EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wd(scene, 0, 'cube');
  const pulse = 1 + 0.06 * Math.sin(f / 5);
  return (
    <>
      <Label x={960} y={160} start={wd(scene, 0, "tara's")} size={64} weight={900}>Tara's mystery number</Label>
      <Tile x={360} y={290} tex="n^2" />
      <div style={{ position: 'absolute', left: 650, top: 320, fontSize: 110, fontWeight: 900, color: C.muted, opacity: ease(f, wd(scene, 0, 'has'), 8) }}>→</div>
      <Chip x={820} y={325} start={wd(scene, 0, 'fifteen')} color={OK} size={84}>15 divisors</Chip>
      <Tile x={360} y={560} tex="n^3" start={q - 20} />
      <div style={{ position: 'absolute', left: 650, top: 590, fontSize: 110, fontWeight: 900, color: C.muted, opacity: ease(f, q, 8) }}>→</div>
      <div style={{ position: 'absolute', left: 820, top: 595, transform: `scale(${pulse})`, transformOrigin: '0 50%', opacity: ease(f, wd(scene, 0, 'have'), 8) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 84, fontWeight: 900 }}>? divisors</div>
      </div>
    </>
  );
};

// ---------- question ----------
const MiniTiles: React.FC = () => (
  <>
    <Eq x={560} y={104} start={0} tex={T`n^2 \to ${gc(15)}`} size={56} />
    <Eq x={1100} y={104} start={0} tex={T`n^3 \to ${vc('?')}`} size={56} />
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 3, 'twenty'), wd(scene, 3, 'twenty-four'), wd(scene, 3, 'twenty-eight'), wd(scene, 3, 'thirty'), wd(scene, 3, 'forty-five')];
  return (
    <>
      <MiniTiles />
      <QCard y={230} w={1800} sz={52} m1={wd(scene, 1, 'two')} m2={wd(scene, 2, 'n')} m3={wd(scene, 2, 'how')} />
      <ChoiceRow x={120} y={590} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={375} size={48} />
      <Label x={60} y={475} start={0} center={false} color={C.muted} size={48}>What we know</Label>
      <Eq x={60} y={545} start={wd(scene, 0, 'built')} tex={T`n = (\text{prime})^{${vc('?')}} \times (\text{prime})^{${vc('?')}}`} size={56} />
      <Label x={60} y={650} center={false} w={880} start={wd(scene, 0, 'which')} size={48} color={C.muted}>which primes? how many of each? unknown</Label>
      <Eq x={1000} y={545} start={wd(scene, 1, 'divisor')} tex={T`n^2 \to ${gc(15)}\text{ divisors}`} size={56} />
      <Eq x={1000} y={650} start={wd(scene, 1, 'want')} tex={T`n^3 \to ${vc('?')}`} size={56} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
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
      <EqSplit x={GX + 700} y={GY + 150} size={72} parts={[[T`= 6`, w1(2, 'six')]]} lastColor={OK} />
      <EqSplit x={GX + 330} y={GY + 240} size={56} parts={[[T`(2 ${P1})`, w1(2, 'add')], [T`\times`, w1(2, 'add') + 4], [T`(1 ${P1})`, w1(2, 'add') + 8]]} />
      <RuleCard x={770} y={130} start={w1(2, 'add')} pulse={w1(2, 'one', 1)} />
    </>
  );
};

// ---------- solution 1: from n squared back to n ----------
const Square: SceneComponent = ({ scene }) => {
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const L3 = at(scene, 2);
  const miss = w(4, 'missing');
  return (
    <>
      <RuleCard x={770} y={130} start={-20} />
      {/* L1 */}
      <EqSplit x={100} y={170} parts={[[T`n =`, w(0, 'n')], [T`p^{${vc('a')}}`, w(0, 'p', 1)], [T`\times q^{${vc('b')}}`, w(0, 'q', 1)]]} />
      {/* L2 */}
      <EqSplit x={100} y={265} parts={[[T`n^2 =`, w(1, 'n')], [T`p^{${vc('2a')}}`, w(1, 'two')], [T`\times q^{${vc('2b')}}`, w(1, 'two', 1)]]} />
      <Label x={760} y={270} center={false} start={w(1, 'doubles')} end={L3} color={AMB}>exponents × 2</Label>
      {/* L3 */}
      <Eq x={100} y={365} start={w(2, 'two')} tex={T`(2a ${P1})`} />
      <Eq x={370} y={365} start={w(2, 'times')} tex={T`\times`} />
      <Eq x={450} y={365} start={w(2, 'times') + 12} tex={T`(2b ${P1})`} />
      <Eq x={720} y={365} start={w(2, 'fifteen')} tex={T`= 15`} />
      {/* L4 */}
      <Label x={215} y={445} start={w(3, 'odd')} color={VIO} size={48}>odd, ≥ 3</Label>
      <Label x={565} y={445} start={w(3, 'odd') + 14} color={VIO} size={48}>odd, ≥ 3</Label>
      <Label x={100} y={515} center={false} start={w(3, 'because')} color={C.muted}>a, b ≥ 1: both primes appear</Label>
      {/* L5 */}
      <EqSplit x={1000} y={275} parts={[[T`15 =`, w(4, 'fifteen')], [T`1`, w(4, 'one')], [T`\times 15`, w(4, 'times')]]} dimAt={miss} />
      <Label x={1000} y={355} center={false} start={miss} color={RED}>a factor of 1: prime missing</Label>
      <EqSplit x={1000} y={445} parts={[[T`15 =`, w(4, 'or', 0, -4)], [T`3`, w(4, 'three')], [T`\times`, w(4, 'times', 1)], [T`5`, w(4, 'five')]]} lastColor={OK} />
      {/* L6 */}
      <EqSplit x={100} y={640} parts={[[T`2a ${P1} =`, w(5, 'two')], [T`3`, w(5, 'three')], [T`\Rightarrow a =`, w(5, 'so', 1)], [T`${vc(1)}`, w(5, 'one', 1)]]} />
      <EqSplit x={100} y={740} parts={[[T`2b ${P1} =`, w(5, 'two', 1)], [T`5`, w(5, 'five')], [T`\Rightarrow b =`, w(5, 'so', 2)], [T`${vc(2)}`, w(5, 'two', 2)]]} />
    </>
  );
};

// ---------- solution 1: from the exponents to the cube ----------
const Cube: SceneComponent = ({ scene }) => {
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 4);
  const GX = 420, GY = 360;
  const rowAt = [0, 1, 2, 3, 4].map((r) => w(5, 'two') + r * 6).concat([w(6, 'two'), w(6, 'two') + 8]);
  const colAt = [0, 1, 2].map((c) => w(5, 'three') + c * 6).concat([w(6, 'cubed', 1)]);
  return (
    <>
      <RuleCard x={770} y={130} start={-20} />
      <Win from={0} to={L6}>
        {/* L1 */}
        <EqSplit x={100} y={165} parts={[[T`n =`, w(0, 'n')], [T`p`, w(0, 'p')], [T`\times`, w(0, 'times')], [T`q^{${vc(2)}}`, w(0, 'squared')]]} />
        <EqSplit x={1060} y={265} parts={[[T`12 =`, w(0, 'twelve')], [T`3`, w(0, 'three')], [T`\times`, w(0, 'times', 1)], [T`2^{${vc(2)}}`, w(0, 'two')]]} />
        {/* L2 */}
        <EqSplit x={100} y={255} parts={[[T`n^3 =`, w(1, 'n')], [T`p^{${vc(3)}}`, w(1, 'cubed', 1)], [T`\times`, w(1, 'times')], [T`q^{${vc(6)}}`, w(1, 'sixth')]]} />
        <Label x={760} y={262} center={false} start={w(1, 'triples')} color={AMB}>× 3 each</Label>
        {/* L3 */}
        <EqSplit x={100} y={345} parts={[[T`3`, w(2, 'three')], [T`${P1} =`, w(2, 'plus')], [T`4`, w(2, 'four')]]} />
        <EqSplit x={100} y={430} parts={[[T`6`, w(2, 'six')], [T`${P1} =`, w(2, 'plus', 1)], [T`7`, w(2, 'seven')]]} />
        {/* L4 */}
        <EqSplit x={100} y={525} parts={[[T`4 \times 7 =`, w(3, 'multiply')], [T`${vc('?')}`, w(3, 'is')]]} />
        {/* L5 */}
        <Eq x={100} y={615} start={L5} tex={T`= 28`} size={88} color={OK} />
        <Confetti x={1350} y={560} start={end} seed={28} />
        <ChoiceRow x={100} y={750} size={52} greenAt={L5} />
      </Win>
      <Chime start={end} />
      {/* L6: 12 squared */}
      <Win from={L6}>
        <DGrid x={GX} y={GY} rows={7} cols={4} rowBase={2} colBase={3} cw={76} ch={56} rowAt={rowAt} colAt={colAt} hsz={50} />
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={960} y={290} size={60} parts={[[T`12^{2} =`, w(5, 'twelve', 1)], [T`144 =`, w(5, 'forty-four')], [T`2^{${vc(4)}}`, w(5, 'two')], [T`\times`, w(5, 'times')], [T`3^{${vc(2)}}`, w(5, 'three')]]} />
        <EqSplit x={960} y={410} size={64} parts={[[T`5 \times 3 =`, w(5, 'five')], [T`15`, w(5, 'fifteen')]]} lastColor={OK} />
      </Win>
      <Win from={L7}>
        <EqSplit x={960} y={290} size={60} parts={[[T`12^{3} =`, w(6, 'twelve')], [T`1728 =`, w(6, 'twenty-eight')], [T`2^{${vc(6)}}`, w(6, 'two')], [T`\times`, w(6, 'times')], [T`3^{${vc(3)}}`, w(6, 'three')]]} />
        <EqSplit x={960} y={410} size={64} parts={[[T`7 \times 4 =`, w(6, 'seven', 1)], [T`28`, w(6, 'twenty-eight', 1)], [<span key="k" style={{ color: OK, fontSize: 64, fontWeight: 900 }}>✓</span>, w(6, 'twenty-eight', 1, 6)]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- solution 2: the cube check ----------
const RX = 120, RY0 = 475, PITCH = 62;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const shade = w(3, 'multiple'), corner = w(3, 'except');
  const rs = w(2, 'four');
  const lineH = ease(f, w(2, 'plus', 0), 12), lineV = ease(f, w(2, 'six'), 12);
  const cx = [0, 1, 2, 3, 4].map((i) => 170 + i * 340 + 85);
  return (
    <>
      <Win from={0} to={L5}>
        {/* L1 */}
        <EqSplit x={100} y={165} parts={[[T`n^3 =`, w(0, 'cube')], [T`p^{${vc('?')}} \times q^{${vc('?')}}`, w(0, 'exponent')]]} />
        <Label x={100} y={250} center={false} start={w(0, 'three') - 6} color={VIO}>each ? is a multiple of 3</Label>
        {/* L2 */}
        <Chip x={100} y={335} start={w(1, 'four')} color={VIO} soft><Tex tex={T`3 ${P1} = 4`} size={52} /></Chip>
        <Chip x={560} y={335} start={w(1, 'seven')} color={VIO} soft><Tex tex={T`6 ${P1} = 7`} size={52} /></Chip>
        <Chip x={1020} y={335} start={w(1, 'ten')} color={VIO} soft><Tex tex={T`9 ${P1} = 10`} size={52} /></Chip>
        <Label x={1500} y={338} center={false} start={w(1, 'and')} color={C.muted} size={56}>and so on</Label>
        {/* L3: the 4 x 7 rectangle */}
        {Array.from({ length: 4 }, (_, r) => Array.from({ length: 7 }, (_, c) => {
          const s = rs + (r + c) * 2;
          if (f < s) return null;
          const tint = f >= shade && !(r === 3 && c === 6);
          const green = f >= corner && r === 3 && c === 6;
          return <div key={`${r}-${c}`} style={{ position: 'absolute', left: RX + c * PITCH, top: RY0 + r * PITCH, width: 56, height: 56, boxSizing: 'border-box', borderRadius: 10, border: `4px solid ${green ? OK : tint ? VIO : EDGE}`, background: green ? 'rgba(33,196,93,0.55)' : tint ? 'rgba(123,97,255,0.2)' : '#fff', opacity: ease(f, s, 6) }} />;
        }))}
        {lineH > 0 && <div style={{ position: 'absolute', left: RX - 12, top: RY0 + 3 * PITCH - 5, width: (7 * PITCH + 18) * lineH, height: 8, borderRadius: 4, background: AMB }} />}
        {lineV > 0 && <div style={{ position: 'absolute', left: RX + 6 * PITCH - 5, top: RY0 - 12, width: 8, height: (4 * PITCH + 18) * lineV, borderRadius: 4, background: AMB }} />}
        <EqSplit x={620} y={475} size={60} parts={[[T`4 \times 7 =`, w(2, 'seven')], [T`(3 ${P1})`, w(2, 'three')], [T`\times (6 ${P1})`, w(2, 'times', 1)]]} />
        {/* L4 */}
        <EqSplit x={620} y={575} size={60} parts={[[T`28 =`, w(3, 'twenty-eight')], [T`27`, w(3, 'twenty-seven')], [T`+ 1`, w(3, 'plus')]]} lastColor={OK} />
        <Label x={620} y={680} center={false} start={shade} color={VIO}>multiples of 3</Label>
        <Label x={620} y={745} center={false} start={corner} color={OK}>the leftover 1 × 1</Label>
      </Win>
      {/* L5: the choices */}
      <Win from={L5}>
        {CHOICES.map((c, i) => {
          const good = i === 2;
          const x = 170 + i * 340;
          const tagAt = i === 0 ? w(4, 'eighteen') : good ? L5 + 6 : w(4, 'multiples');
          const pulse = [w(4, 'twenty'), w(4, 'twenty-four'), L5, w(4, 'thirty'), w(4, 'forty-five')][i];
          return (
            <div key={c}>
              <div style={{ position: 'absolute', left: x, top: 240, background: good ? OK : '#fff', color: good ? '#fff' : C.ink, border: `4px solid ${good ? OK : EDGE}`, borderRadius: 18, padding: '6px 26px', fontSize: 56, fontWeight: 800, transform: `scale(${1 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)))})`, whiteSpace: 'nowrap' }}>
                <span style={{ color: good ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{good ? ' ✓' : <span style={{ color: RED, opacity: ease(f, tagAt, 8) }}> ✕</span>}
              </div>
              <div style={{ position: 'absolute', left: cx[i] - 160, top: 340, width: 320, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.2, color: good ? OK : RED, opacity: ease(f, tagAt, 8) }}>
                {i === 0 ? '20 = 18 + 2' : good ? '28 = 27 + 1' : <>multiple of 3</>}
              </div>
            </div>
          );
        })}
      </Win>
      <Win from={L6}>
        <Label x={960} y={540} start={L6} size={56} color={C.muted}>When to use it</Label>
        <Chip x={960} y={625} center start={w(5, 'double-check') - 4} color={GRN} soft size={52}>double-check any cube's divisor count</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; title: string; start: number; act: [number, number][]; strikeAt: number; h?: number; children: React.ReactNode }> = ({ x, y, title, start, act, strikeAt, h = 280, children }) => {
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
  const f = useCurrentFrame();
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const A = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4), at(scene, 5)];
  const l5 = at(scene, 5);
  const chipsAt = (i: number) => w(1, 'zero') + Math.round((i * (w(1, 'six') - w(1, 'zero'))) / 6);
  return (
    <>
      <TrapCard x={60} y={140} title="24" start={A[0]} act={[[A[0], A[2]]]} strikeAt={w(1, 'not')}>
        <Label x={190} y={22} center={false} start={w(0, 'plus')} color={RED}>forgot the +1</Label>
        <EqSplit x={30} y={108} size={56} parts={[[T`4`, w(0, 'four')], [T`\times`, w(0, 'four') + 4], [T`${rc(6)}`, w(0, 'six', 1)], [T`= 24`, w(0, 'six', 1, 8)]]} />
        {[0, 1, 2, 3, 4, 5, 6].map((d, i) => {
          const s = chipsAt(i);
          return <div key={d} style={{ position: 'absolute', left: 30 + i * 78, top: 200, width: 64, height: 64, borderRadius: '50%', background: d === 6 ? VIO : GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 6) }}>{d}</div>;
        })}
        <Label x={600} y={208} center={false} start={w(1, 'seven')} color={GRN}>7 choices</Label>
      </TrapCard>
      <TrapCard x={980} y={140} title="45" start={A[2]} act={[[A[2], A[3]], [A[4], A[5]]]} strikeAt={w(4, 'scales')}>
        <EqSplit x={30} y={108} size={56} parts={[[T`15`, w(2, 'fifteen')], [T`\times`, w(2, 'by')], [T`3 = 45`, w(2, 'three')]]} />
      </TrapCard>
      <TrapCard h={300} x={60} y={440} title="30" start={A[3]} act={[[A[3], A[5]]]} strikeAt={w(4, 'scales')}>
        <EqSplit x={30} y={108} size={56} parts={[[T`15`, w(3, 'fifteen')], [T`\times 2 = 30`, w(3, 'fifteen', 0, 8)]]} />
      </TrapCard>
      <TrapCard h={300} x={980} y={440} title="20" start={A[5]} act={[[A[5], INF]]} strikeAt={lineEnd(scene, 5) - 6}>
        <EqSplit x={30} y={84} size={48} parts={[[T`n^2 = p^{2} \times q^{4}`, w(5, 'cubed')]]} />
        <EqSplit x={30} y={154} size={48} parts={[[T`\to\; p^{${vc(3)}} \times ${rc('q^{4}')}`, w(5, 'but')]]} />
        <Label x={470} y={162} center={false} start={w(5, 'fourth')} color={RED}>q is not cubed</Label>
        <EqSplit x={30} y={222} size={48} parts={[[T`4 \times 5 = 20`, w(5, 'four')]]} />
      </TrapCard>
      {/* L5: the right way */}
      <Chip x={130} y={768} start={w(4, 'change')} color={GRN} soft>change the exponents</Chip>
      <Label x={770} y={764} center={false} start={w(4, 'add')} color={GRN} size={64}>→</Label>
      <Chip x={850} y={768} start={w(4, 'add')} color={GRN} soft>{'+1 each'}</Chip>
      <Label x={1130} y={764} center={false} start={w(4, 'multiply')} color={GRN} size={64}>→</Label>
      <Chip x={1215} y={768} start={w(4, 'multiply')} color={GRN} soft>multiply</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard y={200} w={1800} sz={56} m1={wd(scene, 0, 'twenty-one')} />
    <Eq x={560} y={580} center start={wd(scene, 0, 'twenty-one')} tex={T`n^2 \to ${gc(21)}`} size={84} />
    <Eq x={1300} y={580} center start={wd(scene, 1, 'cubed')} tex={T`n^3 \to ${vc('?')}`} size={84} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={50} y={150} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, wd_: string, nth = 0, off = 0) => wd(scene, i, wd_, nth, off);
  const end = lineEnd(scene, 4);
  return (
    <>
      {/* L1 */}
      <EqSplit x={100} y={170} parts={[[T`21 =`, w(0, 'twenty-one')], [T`3`, w(0, 'three')], [T`\times 7`, w(0, 'times')], [<span key="k" style={{ color: OK, fontSize: 64, fontWeight: 900 }}>✓</span>, w(0, 'seven', 0, 8)]]} />
      <EqSplit x={100} y={265} op={0.5} parts={[[T`21 =`, w(0, 'one')], [T`1`, w(0, 'one')], [T`\times 21`, w(0, 'times', 1)]]} />
      <Label x={100} y={350} center={false} start={w(0, 'leave')} color={RED}>a prime left out</Label>
      {/* L2 */}
      <EqSplit x={100} y={450} parts={[[T`2a ${P1} =`, w(1, 'two')], [T`3`, w(1, 'three')], [T`\Rightarrow a =`, w(1, 'so')], [T`${vc(1)}`, w(1, 'one', 1)]]} />
      <EqSplit x={100} y={545} parts={[[T`2b ${P1} =`, w(1, 'two', 1)], [T`7`, w(1, 'seven')], [T`\Rightarrow b =`, w(1, 'so', 1)], [T`${vc(3)}`, w(1, 'three', 1)]]} />
      {/* L3 */}
      <EqSplit x={1000} y={200} parts={[[T`n^3 =`, w(2, 'cubing')], [T`p^{${vc(3)}}`, w(2, 'three')], [T`\times q^{${vc(9)}}`, w(2, 'nine')]]} />
      <EqSplit x={1000} y={295} parts={[[T`3 ${P1} =`, w(2, 'add')], [T`4`, w(2, 'four')]]} />
      <EqSplit x={1000} y={385} parts={[[T`9 ${P1} =`, w(2, 'add', 0, 10)], [T`10`, w(2, 'ten')]]} />
      {/* L4 */}
      <EqSplit x={1000} y={480} parts={[[T`4 \times 10 =`, w(3, 'multiply')], [T`${vc('?')}`, w(3, 'is')]]} />
      {/* L5 */}
      <Eq x={1000} y={560} start={at(scene, 4)} tex={T`= 40`} size={96} color={OK} />
      <Confetti x={1600} y={420} start={end} seed={40} />
      <Chime start={end} />
      {/* L6 */}
      <EqSplit x={100} y={660} parts={[[T`40 =`, w(5, 'forty')], [T`39`, w(5, 'thirty-nine')], [T`+ 1`, w(5, 'plus')]]} lastColor={OK} />
      <Chip x={100} y={745} start={w(5, 'check')} color={OK} soft>✓ the cube check passes</Chip>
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
      <Win from={0} to={L2}>
        {box(110, w(0, 'count'), GRN, <Tex tex={T`n^2 \to ${gc(15)}`} size={64} />)}
        <Label x={655} y={300} start={w(0, 'work')} color={AMB} size={88}>→</Label>
        <Label x={655} y={460} start={w(0, 'work')} color={AMB} size={48}>work back</Label>
        {box(720, w(0, 'exponents'), VIO, <Tex tex={T`a = ${vc(1)},\ b = ${vc(2)}`} size={60} />)}
        <Label x={1265} y={300} start={w(0, 'rebuild')} color={AMB} size={88}>→</Label>
        <Label x={1265} y={460} start={w(0, 'rebuild')} color={AMB} size={48}>rebuild</Label>
        {box(1330, w(0, 'rebuild'), OK, <><Tex tex={T`n^3 \to`} size={64} /><span style={{ opacity: ease(f, w(0, 'cube'), 8), marginLeft: 14 }}><Tex tex={T`${gc(28)}`} size={64} /></span></>)}
      </Win>
      <RuleCard x={960} y={300} center start={L2} end={L3} size={64} pulse={w(1, 'add')} />
      <SignOff start={at(scene, 2, 0.1)} text="Cube a number of your own, and test the cube check. Talk soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-square': Square,
  'sol1-cube': Cube,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 15-cell grid for n², an arrow and a ghost grid with a "?" for n³. No answer.
export const Thumb: React.FC = () => {
  const cell = (k: number) => <div key={k} style={{ width: 54, height: 54, boxSizing: 'border-box', borderRadius: 10, border: `4px solid ${EDGE}`, background: '#fff' }} />;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Now', <span key="u" style={{ color: VIO }}>Cube It!</span>]}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 900 }}><Tex tex="n^2" size={72} />: <span style={{ color: OK }}>15</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 54px)', gap: 6 }}>{Array.from({ length: 15 }, (_, k) => cell(k))}</div>
        </div>
        <div style={{ fontSize: 90, fontWeight: 900, color: C.muted }}>→</div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 900 }}><Tex tex="n^3" size={72} /></div>
          <div style={{ width: 280, height: 186, boxSizing: 'border-box', borderRadius: 18, border: `6px dashed ${VIO}`, background: 'rgba(123,97,255,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: VIO }}>?</div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
