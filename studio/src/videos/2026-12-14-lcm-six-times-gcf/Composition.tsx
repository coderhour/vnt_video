import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-lcm-six-times-gcf';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // n
const OK = C.green;
const VIO = C.violet; // G
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const GREY = '#b5bccb';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const GCF = T`\mathrm{GCF}`;
const LCM = T`\mathrm{LCM}`;
const N_ = gc('n');
const G_ = vc('G');

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth occurrence of a spoken word (or run of words) in line i. */
const wd = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`"${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Stage = [string, number];
/** One equation that grows: the latest stage whose start has passed is shown (KaTeX strings). */
const EqSeq: React.FC<{ x: number; y: number; stages: Stage[]; size?: number; color?: string; center?: boolean; end?: number }> = ({
  x, y, stages, size = 60, color = C.ink, center = false, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = stages[0][1];
  if (f < first || f >= end) return null;
  let cur = stages[0][0];
  for (const [t, s] of stages) if (f >= s) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, first, 12)) * 16}px)`, opacity: ease(f, first, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => (
  <EqSeq x={x} y={y} stages={[[tex, start]]} size={size} color={color} center={center} end={end} />
);
/** Several pieces on one baseline, each fading in at its own frame (they keep their place while hidden). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; color?: string; start?: number }> = ({ x, y, w, h, color = RED, start = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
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
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round number chip (a factor of 30 / a value). */
const Dot: React.FC<{ x: number; y: number; d: number; start: number; children: React.ReactNode; bg?: string; fg?: string; border?: string; dim?: number; size?: number }> = ({
  x, y, d, start, children, bg = '#fff', fg = C.ink, border = '#cfd4e2', dim = 1, size = 52,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: d, height: d, padding: '0 14px', boxSizing: 'border-box', borderRadius: d / 2, background: bg, color: fg, border: `5px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: ease(f, start, 6) * dim, transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.14)' }}>
      {children}
    </div>
  );
};

// ---------- the condition card: LCM(n, 30) = 6 × GCF(n, 30) ----------
const Tile: React.FC<{ s: number; q: boolean }> = ({ s, q }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: s * 0.95, height: s * 1.05, margin: '0 4px', borderRadius: s * 0.22, background: q ? GRN : 'rgba(12,194,129,0.16)', color: q ? '#fff' : GRN, border: `${Math.max(4, s * 0.06)}px solid ${GRN}`, fontStyle: q ? 'normal' : 'italic', fontWeight: 900, fontSize: s * 0.9, lineHeight: 1 }}>{q ? '?' : 'n'}</span>
);
const Cond: React.FC<{ cx: number; y: number; s: number; q?: boolean; start?: number; variant?: boolean }> = ({ cx, y, s, q = false, start = 0, variant = false }) => {
  const f = useCurrentFrame();
  const k = variant ? '42' : '30';
  const six = variant ? '42' : '6';
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)' }}>
      <div style={{ whiteSpace: 'nowrap', background: '#fff', borderRadius: s * 0.4, padding: `${s * 0.18}px ${s * 0.5}px`, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', fontSize: s, fontWeight: 900, color: C.ink, ...fadeUp(f, start, 10) }}>
        LCM(<Tile s={s} q={q} />, {k}) = {six} × GCF(<Tile s={s} q={q} />, {k})
      </div>
    </div>
  );
};

/** A sentence that grows word by word (HTML text in Nunito; stages are nodes). */
const TxtSeq: React.FC<{ x: number; y: number; size?: number; stages: [React.ReactNode, number][] }> = ({ x, y, size = 54, stages }) => {
  const f = useCurrentFrame();
  const first = stages[0][1];
  if (f < first) return null;
  let cur = stages[0][0];
  for (const [t, st] of stages) if (f >= st) cur = t;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color: C.ink, opacity: ease(f, first, 10), transform: `translateY(${(1 - ease(f, first, 12)) * 16}px)` }}>{cur}</div>;
};
const nn = <span style={{ color: GRN, fontStyle: 'italic', fontWeight: 900 }}>n</span>;
const kw = (t: string) => <b style={{ fontWeight: 900 }}>{t}</b>;

// ---------- question card and choice row ----------
const CHOICES = ['2', '3', '4', '6', '8'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y, w, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, <>How many positive integers <span style={{ color: GRN, fontWeight: 900, fontStyle: 'italic' }}>n</span></>)} have {mk(m2, 'least common multiple with 30')} equal to {mk(m3, '6 times their greatest common factor with 30')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- factor chips of 30 ----------
const FACS = [1, 2, 3, 5, 6, 10, 15, 30];
const FChips: React.FC<{ x: number; y: number; d: number; step: number; starts: number[]; glows?: number[]; dimAt?: number; size?: number }> = ({ x, y, d, step, starts, glows = [], dimAt = INF, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {FACS.map((v, i) => {
        const hot = v % 5 === 0;
        const lit = hot && f >= (glows[i] ?? INF);
        const grey = !hot && f >= dimAt;
        return (
          <Dot key={v} x={x + i * step} y={y} d={d} start={starts[i]} size={size}
            bg={lit ? VIO : '#fff'} fg={lit ? '#fff' : grey ? GREY : C.ink} border={lit ? VIO : grey ? '#e6e9f0' : '#cfd4e2'} dim={grey ? 0.45 : 1}>
            {v}
          </Dot>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lior = wd(scene, 0, 'lior');
  const only = wd(scene, 0, 'only');
  return (
    <>
      <Cond cx={960} y={240} s={96} q />
      <div style={{ position: 'absolute', left: 120, top: 520, opacity: ease(f, lior, 10), transform: `translateY(${(1 - ease(f, lior, 12)) * 16}px)` }}>
        <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 900 }}>Lior</div>
        <div style={{ marginTop: 12, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 36, padding: '14px 40px', fontSize: 56, fontWeight: 800, opacity: ease(f, only, 10), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>Only one number works!</div>
      </div>
      <Chip x={1450} y={570} center start={wd(scene, 0, 'guess')} color={VIO} size={60}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['two', 'three', 'four', 'six', 'eight'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Cond cx={960} y={240 - 110 * k} s={96 - 40 * k} q={k < 0.5} />
      <QCard y={250} w={1800} m1={wd(scene, 1, 'how')} m2={wd(scene, 2, 'least')} m3={wd(scene, 2, 'six')} />
      <ChoiceRow x={60} y={490} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard y={130} w={1800} />
      <ChoiceRow x={60} y={330} size={48} />
      <TxtSeq x={100} y={435} stages={[
        [<>{kw('GCF')} = biggest number</>, wd(scene, 0, 'biggest')],
        [<>{kw('GCF')} = biggest number that goes into both</>, wd(scene, 0, 'goes')],
        [<>{kw('GCF')} = biggest number that goes into both {nn}</>, wd(scene, 0, 'n')],
        [<>{kw('GCF')} = biggest number that goes into both {nn} and 30</>, wd(scene, 0, 'thirty')],
      ]} />
      <TxtSeq x={100} y={525} stages={[
        [<>{kw('LCM')} = smallest number</>, wd(scene, 1, 'smallest')],
        [<>{kw('LCM')} = smallest number that both</>, wd(scene, 1, 'both')],
        [<>{kw('LCM')} = smallest number that both {nn}</>, wd(scene, 1, 'n')],
        [<>{kw('LCM')} = smallest number that both {nn} and 30</>, wd(scene, 1, 'thirty')],
        [<>{kw('LCM')} = smallest number that both {nn} and 30 go into</>, wd(scene, 1, 'go')],
      ]} />
      <EqSeq x={100} y={625} size={56} stages={[[T`${GCF}(10, 30) =`, wd(scene, 2, 'gcf')], [T`${GCF}(10, 30) = 10`, wd(scene, 2, 'ten', 1)]]} />
      <EqSeq x={700} y={625} size={56} stages={[[T`${LCM}(10, 30) =`, wd(scene, 2, 'lcm')], [T`${LCM}(10, 30) = 30`, wd(scene, 2, 'thirty')]]} />
      <EqSeq x={1300} y={625} size={56} stages={[[T`30 = 3`, wd(scene, 2, 'three')], [T`30 = 3 \times`, wd(scene, 2, 'times')], [T`30 = 3 \times 10`, wd(scene, 2, 'ten', 2)]]} />
      <Chip x={100} y={740} start={wd(scene, 2, 'not')} color={RED} soft size={54}>not 6 ×</Chip>
      <Chip x={460} y={740} start={wd(scene, 2, 'fails')} color={RED} size={54}>10 fails</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1240} />
    <ChoiceRow x={60} y={430} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: try each GCF ----------
const Rule: SceneComponent = ({ scene }) => {
  const starts = ['one', 'two', 'three', 'five', 'six', 'ten', 'fifteen', 'thirty'].map((w) => wd(scene, 1, w));
  const A = wd(scene, 3, 'ten', 1);
  const B = wd(scene, 3, 'ten', 2);
  return (
    <>
      <EqSplit x={100} y={140} size={64} parts={[[T`${G_} =`, wd(scene, 0, 'g')], [GCF, wd(scene, 0, 'gcf')], [T`(${N_},`, wd(scene, 0, 'n')], [T`30)`, wd(scene, 0, 'thirty')]]} />
      <Chip x={900} y={138} start={wd(scene, 0, 'goes')} color={VIO} soft size={52}>goes into 30</Chip>
      <FChips x={160} y={250} d={110} step={215} starts={starts} size={60} />
      <Chip x={960} y={385} center start={wd(scene, 1, 'eight')} color={GRN} size={54}>8 options</Chip>
            <EqSplit x={960} y={500} center size={64} parts={[[T`${GCF} \times`, wd(scene, 2, 'gcf')], [LCM, wd(scene, 2, 'lcm')], [T`= ${N_} \times 30`, wd(scene, 2, 'the')]]} />
      <Label x={960} y={590} start={wd(scene, 2, 'the')} end={wd(scene, 3, 'check') + 30} size={50} color={C.muted}>the two numbers multiplied</Label>
      <Label x={560} y={650} start={wd(scene, 3, 'gcf')} size={48} color={VIO}>GCF × LCM</Label>
      <Label x={1380} y={650} start={wd(scene, 3, 'and')} size={48} color={GRN}>n × 30</Label>
      <EqSplit x={380} y={705} size={64} parts={[[T`${vc(10)} \times`, A], [T`30`, wd(scene, 3, 'thirty')], [T`= 300`, wd(scene, 3, 'hundred')]]} />
      <EqSplit x={1150} y={705} size={64} parts={[[T`${gc(10)} \times`, B], [T`30`, wd(scene, 3, 'thirty', 1)], [T`= 300`, wd(scene, 3, 'hundred', 1)]]} />
      <Chip x={1740} y={710} start={wd(scene, 3, 'hundred', 1) + 6} color={OK} size={56}>✓</Chip>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const glows = FACS.map((v) => (v === 5 ? wd(scene, 3, 'five') : v === 10 ? wd(scene, 3, 'ten') : v === 15 ? wd(scene, 3, 'fifteen') : v === 30 ? wd(scene, 3, 'thirty') : INF));
  return (
    <>
      <FChips x={100} y={150} d={84} step={128} starts={FACS.map(() => -1000)} glows={glows} dimAt={L4 + 3} size={48} />
      <EqSplit x={100} y={290} size={60} parts={[[T`${LCM} =`, wd(scene, 0, 'lcm')], [T`6${G_}`, wd(scene, 0, 'six')]]} />
      <EqSplit x={100} y={390} size={60} parts={[[G_, wd(scene, 0, 'g', 1)], [T`\times 6${G_}`, wd(scene, 0, 'six', 1)], [T`= ${N_}`, wd(scene, 0, 'equals')], [T`\times 30`, wd(scene, 0, 'thirty')]]} />
      <EqSeq x={1050} y={270} size={60} stages={[[T`\dfrac{6}{30}`, wd(scene, 1, 'six')], [T`\dfrac{6}{30} = \dfrac{1}{5}`, wd(scene, 1, 'one')]]} />
      <EqSeq x={1050} y={440} size={60} stages={[[T`${N_} =`, wd(scene, 1, 'n')], [T`${N_} = \dfrac{${G_} \times ${G_}}{\phantom{5}}`, wd(scene, 1, 'g', 1)], [T`${N_} = \dfrac{${G_} \times ${G_}}{5}`, wd(scene, 1, 'five', 1)]]} />
      <Chip x={100} y={630} start={wd(scene, 2, 'five')} color={GRN} soft size={52}>{'G × G must be a multiple of 5'}</Chip>
      <Chip x={100} y={730} start={wd(scene, 2, 'prime')} color={VIO} size={52}>{'5 is prime → G must be a multiple of 5'}</Chip>
    </>
  );
};

// ---------- the check table ----------
const COLS = { g: 100, n: 250, gcf: 730, lcm: 1080, ok: 1400 };
const RY = [250, 400, 550, 700];
const SPEC = [
  { g: 5, sq: 25, n: 5, lcm: 30, tok: { g: ['five', 0], sq: ['twenty-five', 0], den: ['five', 1], res: ['five', 2], gcf: ['five', 3], lcm: ['thirty', 0], six: ['six', 0], six2: ['five', 4], yes: ['yes', 0] } },
  { g: 10, sq: 100, n: 20, lcm: 60, tok: { g: ['ten', 0], sq: ['hundred', 0], den: ['five', 0], res: ['twenty', 0], gcf: ['ten', 1], lcm: ['sixty', 0], six: ['six', 0], six2: ['ten', 2], yes: ['yes', 0] } },
  { g: 15, sq: 225, n: 45, lcm: 90, tok: { g: ['fifteen', 0], sq: ['twenty-five', 0], den: ['five', 0], res: ['forty-five', 0], gcf: ['fifteen', 1], lcm: ['ninety', 0], six: ['six', 0], six2: ['fifteen', 2], yes: ['yes', 0] } },
  { g: 30, sq: 900, n: 180, lcm: 180, tok: { g: ['thirty', 0], sq: ['nine', 0], den: ['five', 0], res: ['eighty', 0], gcf: ['thirty', 1], lcm: ['eighty', 1], six: ['six', 0], six2: ['thirty', 2], yes: ['yes', 0] } },
] as const;
type Tok = readonly [string, number];
const CheckTable: React.FC<{ scene: Scene; frozen?: boolean; hideN?: boolean }> = ({ scene, frozen = false, hideN = false }) => {
  return (
    <>
      <Eq x={COLS.g} y={150} start={frozen ? -1000 : 0} tex={vc('G')} size={64} />
      <Eq x={COLS.n} y={150} start={frozen ? -1000 : 0} tex={T`${N_} = ${G_} \times ${G_} \div 5`} size={56} />
      <Eq x={COLS.gcf} y={155} start={frozen ? -1000 : 0} tex={T`${GCF}(${N_}, 30)`} size={52} />
      <Eq x={COLS.lcm} y={155} start={frozen ? -1000 : 0} tex={T`${LCM}(${N_}, 30)`} size={52} />
      {SPEC.map((r, i) => {
        const w = (t: Tok) => (frozen ? -1000 : wd(scene, i, t[0], t[1]));
        const tk = r.tok as unknown as Record<string, Tok>;
        const y = RY[i];
        const six = tk.six ? w(tk.six2) : -1000;
        return (
          <div key={i}>
            <Eq x={COLS.g} y={y + 40} start={w(tk.g)} tex={vc(r.g)} size={64} />
            {!hideN && (
              <EqSeq x={COLS.n} y={y} size={56} stages={[
                [T`\dfrac{${r.sq}}{\phantom{5}}`, w(tk.sq)],
                [T`\dfrac{${r.sq}}{5}`, w(tk.den)],
                [T`\dfrac{${r.sq}}{5} = ${gc(r.n)}`, w(tk.res)],
              ]} />
            )}
            <Eq x={COLS.gcf} y={y + 40} start={w(tk.gcf)} tex={vc(r.g)} size={56} />
            <Eq x={COLS.lcm} y={y + 40} start={w(tk.lcm)} tex={String(r.lcm)} size={56} />
            {(
              <EqSeq x={COLS.ok} y={y + 40} size={56} stages={[
                [T`${r.lcm} = 6`, frozen ? -1000 : wd(scene, i, 'six')],
                [T`${r.lcm} = 6 \times ${r.g}`, six],
              ]} />
            )}
            <Chip x={1770} y={y + 30} start={w(tk.yes)} color={OK} size={52}>✓</Chip>
          </div>
        );
      })}
    </>
  );
};
const Check: SceneComponent = ({ scene }) => <CheckTable scene={scene} />;

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = wd(scene, 0, 'so');
  const L2 = at(scene, 1);
  const vals = [5, 20, 45, 180];
  const tx = [120, 300, 480, 680];
  const k = ease(f, lift, 26);
  const four = wd(scene, 1, 'four');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Win from={-20} to={lift + 14}>
        <CheckTable scene={scene} frozen />
      </Win>
      {vals.map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: 250 + (tx[i] - 250) * k, top: RY[i] + 10 + (330 - RY[i] - 10) * k, opacity: ease(f, lift, 8), background: GRN, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 64, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.14)' }}>{v}</div>
      ))}
      <ChoiceRow x={60} y={560} size={56} start={L2} greenAt={wd(scene, 1, 'c')} />
      <Badge x={1500} y={400} value="4" start={four} />
      <Confetti x={1500} y={400} start={four} seed={4} />
      <Chip x={100} y={730} start={wd(scene, 1, 'lior')} color={C.muted} soft size={52}>Lior: “Only one!”</Chip>
      <Strike x={100} y={765} w={640} start={wd(scene, 1, 'wrong')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: prime by prime ----------
const PX = [830, 1180, 1530];
const ROW = [360, 470, 580];
const Cell: React.FC<{ cx: number; y: number; start: number; color?: string; end?: number; children: React.ReactNode }> = ({ cx, y, start, color = C.ink, end, children }) => (
  <Label x={cx} y={y} start={start} end={end} size={64} weight={900} color={color}>{children}</Label>
);
const Toggle: React.FC<{ cx: number; y: number; a: number; or: number; b: number }> = ({ cx, y, a, or, b }) => (
  <>
    <Dot x={cx - 150} y={y} d={84} start={a} bg={GRN} fg="#fff" border={GRN} size={56}>0</Dot>
    <Label x={cx} y={y + 14} start={or} size={48} weight={800} color={C.muted}>or</Label>
    <Dot x={cx + 66} y={y} d={84} start={b} bg={GRN} fg="#fff" border={GRN} size={56}>2</Dot>
  </>
);
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L7 = at(scene, 6), L8 = at(scene, 7);
  const tabEnd = wd(scene, 6, 'five') - 8;
  const f = useCurrentFrame();
  const gw = (p: number) => ease(f, p, 20);
  const smaller = wd(scene, 1, 'smaller');
  const bigger = wd(scene, 1, 'bigger');
  return (
    <>
      <Win from={-20} to={tabEnd}>
        <EqSeq x={80} y={130} size={64} stages={[[T`30 =`, wd(scene, 0, 'thirty')], [T`30 = 2`, wd(scene, 0, 'two')], [T`30 = 2 \times 3`, wd(scene, 0, 'three')], [T`30 = 2 \times 3 \times 5`, wd(scene, 0, 'five')]]} />
        {[2, 3, 5].map((p, i) => (
          <Dot key={p} x={PX[i] - 50} y={235} d={100} start={wd(scene, 0, ['two', 'three', 'five'][i])} bg={VIO} fg="#fff" border={VIO} size={64}>{p}</Dot>
        ))}
        {/* L2: the GCF / LCM bars */}
        <Win from={wd(scene, 1, 'gcf')} to={L3}>
          <Label x={100} y={385} center={false} start={wd(scene, 1, 'gcf')} size={52} color={VIO}>GCF</Label>
          <Label x={100} y={485} center={false} start={wd(scene, 1, 'lcm')} size={52} color={GRN}>LCM</Label>
          <div style={{ position: 'absolute', left: 300, top: 390, width: 300 * gw(smaller), height: 56, borderRadius: 14, background: VIO }} />
          <Label x={640} y={387} center={false} start={smaller} size={50} color={VIO}>smaller power</Label>
          <div style={{ position: 'absolute', left: 300, top: 490, width: 700 * gw(bigger), height: 56, borderRadius: 14, background: GRN }} />
          <div style={{ position: 'absolute', left: 600, top: 490, width: 400 * gw(wd(scene, 1, 'gap')), height: 56, borderRadius: '0 14px 14px 0', background: AMB }} />
          <Label x={1030} y={487} center={false} start={bigger} size={50} color={GRN}>bigger power</Label>
          <Label x={800} y={560} start={wd(scene, 1, 'gap')} size={50} color={AMB}>the gap</Label>
          <Eq x={300} y={640} start={wd(scene, 1, 'ratio')} tex={T`\text{ratio} = \text{prime}^{\text{gap}}`} size={64} />
        </Win>
        {/* L3: ratio 6 */}
        <Win from={L3} to={INF}>
          <EqSeq x={1000} y={130} size={64} stages={[[T`6 =`, wd(scene, 2, 'six')], [T`6 = 2`, wd(scene, 2, 'two')], [T`6 = 2 \times 3`, wd(scene, 2, 'three')]]} />
          <Label x={1480} y={140} center={false} start={wd(scene, 2, 'no')} size={52} color={C.muted}>no 5</Label>
          {['power in 30', 'gap needed', 'power in n'].map((t, i) => (
            <Label key={t} x={80} y={ROW[i] + 8} center={false} start={L3 + 6 + i * 6} size={50} color={C.ink}>{t}</Label>
          ))}
        </Win>
        {/* prime 2 */}
        <Cell cx={PX[0]} y={ROW[0]} start={wd(scene, 3, 'one')}>1</Cell>
        <Cell cx={PX[0]} y={ROW[1]} start={wd(scene, 3, 'one', 1)} color={AMB}>1</Cell>
        <Toggle cx={PX[0]} y={ROW[2] + 2} a={wd(scene, 3, 'no')} or={wd(scene, 3, 'or')} b={wd(scene, 3, 'exactly')} />
        <Label x={PX[0]} y={690} start={wd(scene, 3, 'no')} size={48} color={C.muted}>1 − 1 or 1 + 1</Label>
        {/* prime 3 */}
        <Cell cx={PX[1]} y={ROW[0]} start={wd(scene, 4, 'same')}>1</Cell>
        <Cell cx={PX[1]} y={ROW[1]} start={wd(scene, 4, 'way')} color={AMB}>1</Cell>
        <Toggle cx={PX[1]} y={ROW[2] + 2} a={wd(scene, 4, 'no')} or={wd(scene, 4, 'or')} b={wd(scene, 4, 'exactly')} />
        <Label x={PX[1]} y={690} start={wd(scene, 4, 'no')} size={48} color={C.muted}>1 − 1 or 1 + 1</Label>
        {/* prime 5 */}
        <Cell cx={PX[2]} y={ROW[0]} start={wd(scene, 5, 'five')}>1</Cell>
        <Cell cx={PX[2]} y={ROW[1]} start={wd(scene, 5, 'zero')} color={AMB}>0</Cell>
        <Dot x={PX[2] - 42} y={ROW[2] + 2} d={84} start={wd(scene, 5, 'one')} bg={GRN} fg="#fff" border={GRN} size={56}>1</Dot>
        <Label x={80} y={760} center={false} start={wd(scene, 5, 'other')} end={at(scene, 6)} size={50} color={C.muted}>other primes: none</Label>
      </Win>
      {/* L7: the four numbers */}
      <Win from={tabEnd} to={L8}>
        {[
          [T`${N_} = 5`, 'five'],
          [T`${N_} = 2^2 \times 5 = 20`, 'twenty'],
          [T`${N_} = 3^2 \times 5 = 45`, 'forty-five'],
          [T`${N_} = 2^2 \times 3^2 \times 5 = 180`, 'eighty'],
        ].map(([tex, w], k) => (
          <Eq key={k} x={400} y={150 + k * 105} start={wd(scene, 6, w)} tex={tex} size={64} />
        ))}
      </Win>
      <Win from={-20} to={L8}>
        <EqSeq x={960} y={700} center size={72} stages={[[T`2`, wd(scene, 6, 'two')], [T`2 \times 2`, wd(scene, 6, 'two', 1)], [T`2 \times 2 \times 1`, wd(scene, 6, 'one')], [T`2 \times 2 \times 1 = 4`, wd(scene, 6, 'four')]]} />
      </Win>
      <Chip x={960} y={330} center start={wd(scene, 7, 'when')} color={VIO} size={64}>When to use it</Chip>
      <Chip x={960} y={470} center start={wd(scene, 7, 'small')} color={GRN} soft size={56}>small ratio, primes easy to see</Chip>
    </>
  );
};

// ---------- traps ----------
const TC: React.FC<{ from: number; to: number; x: number; y: number; children: React.ReactNode }> = ({ from, to, x, y, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const o = ease(f, from, 10) * (1 - 0.6 * ease(f, to, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Card x={x} y={y} w={880} h={350} start={-1000} />
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const B = at(scene, 1), D = at(scene, 3), E = at(scene, 5);
  const AX = 60, AY = 125, BX = 980, BY = 125, DX = 60, DY = 495, EX = 980, EY = 495;
  // A: number line 0..30
  const lx0 = AX + 50, lw = 400, px = (v: number) => lx0 + (lw * v) / 30;
  const aStart = wd(scene, 0, 'searched');
  return (
    <>
      <TC from={0} to={B} x={AX} y={AY}>
        <Chip x={AX + 24} y={AY + 16} start={wd(scene, 0, 'two')} color={RED} size={56}>A · 2</Chip>
        <div style={{ position: 'absolute', left: lx0, top: AY + 185, width: lw * ease(f, aStart, 20), height: 8, borderRadius: 4, background: MET }} />
        <Label x={lx0} y={AY + 205} start={aStart + 6} size={48} color={MET}>0</Label>
        <Label x={px(30)} y={AY + 205} start={wd(scene, 0, 'thirty')} size={48} color={MET}>30</Label>
        {[5, 20].map((v, i) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: px(v) - 17, top: AY + 172, width: 34, height: 34, borderRadius: '50%', background: OK, transform: `scale(${f >= aStart + 12 + i * 8 ? pop(f, aStart + 12 + i * 8) : 0})` }} />
            <Label x={px(v)} y={AY + 205} start={aStart + 12 + i * 8} size={48} color={OK}>{v}</Label>
          </div>
        ))}
        <Chip x={AX + 600} y={AY + 150} center start={wd(scene, 0, 'forty-five')} color={OK} soft size={48}>45</Chip>
        <Chip x={AX + 750} y={AY + 150} center start={wd(scene, 0, 'one')} color={OK} soft size={48}>180</Chip>
        <Label x={AX + 30} y={AY + 100} center={false} start={wd(scene, 0, 'thirty')} size={48} color={RED}>searched up to 30</Label>
        <Label x={AX + 675} y={AY + 250} start={wd(scene, 0, 'count')} size={48} color={OK}>count too</Label>
      </TC>
      <TC from={B} to={D} x={BX} y={BY}>
        <Chip x={BX + 24} y={BY + 16} start={wd(scene, 1, 'three')} color={RED} size={56}>B · 3</Chip>
        <EqSplit x={BX + 30} y={BY + 105} size={56} parts={[[T`${GCF} < 30`, wd(scene, 1, 'gcf')], [T`\to`, wd(scene, 1, 'itself')]]} />
        {[5, 20, 45].map((v, i) => (
          <Dot key={v} x={BX + 450 + i * 125} y={BY + 108} d={72} start={wd(scene, 1, 'itself') + i * 5} bg={GRN} fg="#fff" border={GRN} size={48}>{v}</Dot>
        ))}
        <EqSeq x={BX + 30} y={BY + 180} size={56} stages={[[T`180`, wd(scene, 2, 'one')], [T`180 = 6 \times 30`, wd(scene, 2, 'thirty')]]} />
        <EqSeq x={BX + 30} y={BY + 255} size={56} color={OK} stages={[[T`${GCF}(180, 30) =`, wd(scene, 2, 'gcf')], [T`${GCF}(180, 30) = 30`, wd(scene, 2, 'thirty', 1)]]} />
      </TC>
      <TC from={D} to={E} x={DX} y={DY}>
        <Chip x={DX + 24} y={DY + 16} start={wd(scene, 3, 'six')} color={RED} size={56}>D · 6</Chip>
        <Win from={0} to={at(scene, 4)}>
          {[[5, 'five', 0], [10, 'five', 6], [15, 'five', 12], [20, 'twenty', 0], [25, 'twenty-five', 0], [30, 'thirty', 0]].map(([v, w, off], i) => (
            <Dot key={v} x={DX + 30 + i * 140} y={DY + 105} d={84} start={wd(scene, 3, w as string) + (off as number)} bg={RED} fg="#fff" border={RED} size={52}>{v}</Dot>
          ))}
        </Win>
        <EqSeq x={DX + 30} y={DY + 100} size={56} stages={[[T`${N_} = \dfrac{20 \times 20}{5}`, wd(scene, 4, 'twenty')], [T`${N_} = \dfrac{20 \times 20}{5} = 80`, wd(scene, 4, 'eighty')]]} />
        <EqSeq x={DX + 30} y={DY + 255} size={56} stages={[[T`${GCF}(80, 30) =`, wd(scene, 4, 'gcf')], [T`${GCF}(80, 30) = 10`, wd(scene, 4, 'ten')]]} />
        <Eq x={DX + 640} y={DY + 255} start={wd(scene, 4, 'ten')} tex={T`\neq 20`} color={RED} size={56} />
      </TC>
      <TC from={E} to={INF} x={EX} y={EY}>
        <Chip x={EX + 24} y={EY + 16} start={wd(scene, 5, 'eight')} color={RED} size={56}>E · 8</Chip>
        {FACS.map((v, i) => (
          <Dot key={v} x={EX + 14 + i * 106} y={EY + 112} d={84} start={wd(scene, 5, 'every') + i * 8} bg={RED} fg="#fff" border={RED} size={48}>{v}</Dot>
        ))}
        <EqSeq x={EX + 30} y={EY + 200} size={56} stages={[[T`\dfrac{2 \times 2}{\phantom{5}}`, wd(scene, 6, 'two', 1)], [T`\dfrac{2 \times 2}{5}`, wd(scene, 6, 'five')], [T`\dfrac{2 \times 2}{5} = \dfrac{4}{5}`, wd(scene, 6, 'four')]]} />
        <Label x={EX + 430} y={EY + 260} center={false} start={wd(scene, 6, 'not')} size={48} color={RED}>not a whole number</Label>
      </TC>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ scene: Scene; frozen?: boolean }> = ({ scene, frozen = false }) => {
  const s = (i: number, w: string, nth = 0) => (frozen ? -1000 : wd(scene, i, w, nth));
  return (
    <>
      <Chip x={60} y={140} start={frozen ? -1000 : 0} color={GRN} size={56}>Your turn!</Chip>
      <EqSeq x={100} y={320} size={64} stages={[
        [T`${LCM}(${N_},`, s(1, 'lcm')],
        [T`${LCM}(${N_}, 42)`, s(1, 'forty-two')],
        [T`${LCM}(${N_}, 42) =`, s(1, 'equals')],
        [T`${LCM}(${N_}, 42) = 42`, s(1, 'forty-two', 1)],
        [T`${LCM}(${N_}, 42) = 42 \times`, s(1, 'times')],
        [T`${LCM}(${N_}, 42) = 42 \times ${GCF}(${N_},`, s(1, 'gcf')],
        [T`${LCM}(${N_}, 42) = 42 \times ${GCF}(${N_}, 42)`, s(1, 'forty-two', 2)],
      ]} />
      <Chip x={100} y={500} start={s(0, 'how')} color={GRN} soft size={56}>How many positive integers n?</Chip>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VarCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard scene={scene} frozen />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const eight = wd(scene, 3, 'eight');
  const L2 = at(scene, 1);
  const pr = ['two', 'three', 'seven'];
  return (
    <>
      <EqSeq x={80} y={130} size={64} stages={[[T`42 =`, wd(scene, 0, 'forty-two')], [T`42 = 2`, wd(scene, 0, 'two')], [T`42 = 2 \times 3`, wd(scene, 0, 'three')], [T`42 = 2 \times 3 \times 7`, wd(scene, 0, 'seven')]]} />
      <EqSeq x={1000} y={130} size={64} stages={[[T`\text{ratio} =`, wd(scene, 0, 'ratio')], [T`\text{ratio} = 42`, wd(scene, 0, 'forty-two', 1)]]} />
      {[2, 3, 7].map((p, i) => (
        <Dot key={p} x={PX[i] - 50} y={245} d={100} start={wd(scene, 0, pr[i])} bg={VIO} fg="#fff" border={VIO} size={64}>{p}</Dot>
      ))}
      <Label x={80} y={363} center={false} start={wd(scene, 0, 'seven') + 4} size={50}>power in 42</Label>
      <Label x={80} y={448} center={false} start={L2 + 4} size={50}>gap needed</Label>
      <Label x={80} y={543} center={false} start={L2 + 10} size={50}>power in n</Label>
      {PX.map((cx, i) => (
        <div key={i}>
          <Cell cx={cx} y={355} start={wd(scene, 0, 'seven') + 4 + i * 4}>1</Cell>
          <Cell cx={cx} y={440} start={wd(scene, 1, 'one') + i * 6} color={AMB}>1</Cell>
          <Toggle cx={cx} y={535} a={wd(scene, 1, 'none') + i * 4} or={wd(scene, 1, 'or')} b={wd(scene, 1, 'two') + i * 4} />
        </div>
      ))}
      <Label x={1560} y={660} start={wd(scene, 2, 'three')} size={50} color={C.muted}>3 primes</Label>
      <EqSeq x={960} y={640} center size={80} stages={[
        [T`2`, wd(scene, 2, 'two', 1)], [T`2 \times 2`, wd(scene, 2, 'two', 2)], [T`2 \times 2 \times 2`, wd(scene, 2, 'two', 3)],
        [T`2 \times 2 \times 2 = 8`, eight],
      ]} />
      <Chip x={960} y={760} center start={eight} color={OK} size={64}>8 numbers</Chip>
      <Confetti x={960} y={640} start={eight} seed={8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <EqSplit x={960} y={170} center size={76} parts={[[T`${GCF} \times`, wd(scene, 0, 'gcf')], [LCM, wd(scene, 0, 'lcm')], [T`= ${N_} \times 30`, wd(scene, 0, 'equals')]]} />
    <Label x={960} y={290} start={wd(scene, 0, 'the', 1)} size={54} color={C.muted}>the two numbers multiplied</Label>
    <Chip x={960} y={390} center start={wd(scene, 0, 'rule')} color={VIO} size={60}>a rule for G</Chip>
    <Chip x={960} y={540} center start={wd(scene, 1, 'list')} color={GRN} soft size={56}>List the possible GCFs</Chip>
    <Chip x={960} y={650} center start={wd(scene, 1, 'check')} color={VIO} soft size={56}>Check each one really is the GCF</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-solve': Solve,
  'sol1-check': Check,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the condition card with n as a "?" tile. No answer, no choices.
const TT: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ whiteSpace: 'nowrap' }}>{children}</div>;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Lior Says', <span key="u">Just <span style={{ color: RED }}>One</span></span>]}>
    <div style={{ background: '#fff', borderRadius: 40, padding: '36px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18, fontSize: 76, fontWeight: 900, color: C.ink }}>
      <TT>LCM(<Tile s={76} q />, 30)</TT>
      <TT>= 6 × GCF(<Tile s={76} q />, 30)</TT>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
