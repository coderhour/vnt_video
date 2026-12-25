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

export const SLUG = '2026-12-24-lcm-minus-gcf-35';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const RED = C.red;
const OK = C.green;
const GRN = C.primary; // x
const VIO = C.violet; // G
const AMB = C.amber; // y

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const GCF = T`\mathrm{GCF}`;
const LCM = T`\mathrm{LCM}`;
const G_ = vc('G');
const X_ = gc('x');
const Y_ = T`\textcolor{#d98a00}{y}`;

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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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

/** Round number chip. */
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

// ---------- tiles and the condition card: LCM(a, b) − GCF(a, b) = 35 ----------
const Tile: React.FC<{ s: number; c: string; t: string }> = ({ s, c, t }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: s * 0.95, height: s * 1.05, margin: '0 4px', borderRadius: s * 0.22, background: c, color: '#fff', fontStyle: t === '?' || t === 'G' ? 'normal' : 'italic', fontWeight: 900, fontSize: s * 0.9, lineHeight: 1 }}>{t}</span>
);
const Cond: React.FC<{ cx: number; y: number; s: number; q?: boolean; start?: number; rhs?: string; rhsAt?: number }> = ({ cx, y, s, q = false, start = 0, rhs = '35', rhsAt = -1000 }) => {
  const f = useCurrentFrame();
  const a = <Tile s={s} c={GRN} t={q ? '?' : 'a'} />;
  const b = <Tile s={s} c={AMB} t={q ? '?' : 'b'} />;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)' }}>
      <div style={{ whiteSpace: 'nowrap', background: '#fff', borderRadius: s * 0.4, padding: `${s * 0.18}px ${s * 0.5}px`, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', fontSize: s, fontWeight: 900, color: C.ink, ...fadeUp(f, start, 10) }}>
        LCM({a}, {b})&nbsp;−&nbsp;GCF({a}, {b})&nbsp;=&nbsp;<span style={{ opacity: ease(f, rhsAt, 10) }}>{rhs}</span>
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
const va = <span style={{ color: GRN, fontStyle: 'italic', fontWeight: 900 }}>a</span>;
const vb = <span style={{ color: AMB, fontStyle: 'italic', fontWeight: 900 }}>b</span>;
const kw = (t: string) => <b style={{ fontWeight: 900 }}>{t}</b>;

// ---------- question card and choice row ----------
const CHOICES = ['4', '5', '6', '7', '8'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y, w, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many {mk(m1, <>pairs of positive integers <i>a</i> &lt; <i>b</i></>)} have {mk(m2, 'least common multiple minus greatest common factor equal to 35')}?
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Cond cx={960} y={270} s={96} q />
    <Chip x={960} y={580} center start={wd(scene, 0, 'how')} color={VIO} size={72}>How many pairs?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['four', 'five', 'six', 'seven', 'eight'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Cond cx={960} y={270 - 140 * k} s={96 - 40 * k} q={k < 0.5} />
      <QCard y={270} w={1800} m1={wd(scene, 1, 'take')} m2={wd(scene, 2, 'least')} />
      <ChoiceRow x={60} y={510} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1800} />
    <ChoiceRow x={60} y={330} size={48} />
    <TxtSeq x={100} y={440} stages={[
      [<>{kw('GCF')} = biggest number</>, wd(scene, 0, 'biggest')],
      [<>{kw('GCF')} = biggest number that goes into both {va}</>, wd(scene, 0, 'a')],
      [<>{kw('GCF')} = biggest number that goes into both {va} and {vb}</>, wd(scene, 0, 'b')],
    ]} />
    <TxtSeq x={100} y={525} stages={[
      [<>{kw('LCM')} = smallest number</>, wd(scene, 1, 'smallest')],
      [<>{kw('LCM')} = smallest number that both {va}</>, wd(scene, 1, 'a')],
      [<>{kw('LCM')} = smallest number that both {va} and {vb}</>, wd(scene, 1, 'b')],
      [<>{kw('LCM')} = smallest number that both {va} and {vb} go into</>, wd(scene, 1, 'go')],
    ]} />
    <Chip x={100} y={625} start={wd(scene, 2, 'ten')} color={VIO} soft size={52}>Test 10 and 15</Chip>
    <EqSeq x={640} y={630} size={56} stages={[[T`${GCF}(10, 15) =`, wd(scene, 2, 'gcf')], [T`${GCF}(10, 15) = 5`, wd(scene, 2, 'five')]]} />
    <EqSeq x={1250} y={630} size={56} stages={[[T`${LCM}(10, 15) =`, wd(scene, 2, 'lcm')], [T`${LCM}(10, 15) = 30`, wd(scene, 2, 'thirty')]]} />
    <EqSeq x={640} y={755} size={60} stages={[[T`30 - 5`, wd(scene, 2, 'minus')], [T`30 - 5 = 25`, wd(scene, 2, 'twenty-five')]]} />
    <Chip x={1250} y={750} start={wd(scene, 2, 'not')} color={RED} size={56}>not 35</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1240} />
    <ChoiceRow x={60} y={500} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: pull out the GCF ----------
const Row: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][] }> = ({ x, y, parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', color: C.ink }}>
      {parts.map(([n, s], i) => (
        <span key={i} style={{ display: 'inline-flex', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{n}</span>
      ))}
    </div>
  );
};
const gT = <Tile s={76} c={VIO} t="G" />;
const xT = <Tile s={76} c={GRN} t="x" />;
const yT = <Tile s={76} c={AMB} t="y" />;
const Split: SceneComponent = ({ scene }) => {
  const A = wd(scene, 0, 'a');
  const B = wd(scene, 0, 'b');
  return (
    <>
      <Chip x={900} y={170} start={wd(scene, 0, 'g')} color={VIO} size={60}>G = the GCF</Chip>
      <Row x={120} y={150} parts={[[<i>a</i>, A], ['=', A + 6], [gT, wd(scene, 0, 'g', 1)], ['×', wd(scene, 0, 'times')], [xT, wd(scene, 0, 'x')]]} />
      <Row x={120} y={270} parts={[[<i>b</i>, B], ['=', B + 6], [gT, wd(scene, 0, 'g', 2)], ['×', wd(scene, 0, 'times', 1)], [yT, wd(scene, 0, 'y')]]} />
      <Chip x={100} y={410} start={wd(scene, 1, 'share')} color={VIO} soft size={52}>x and y share nothing but 1</Chip>
      <Eq x={120} y={540} start={wd(scene, 2, 'ten')} tex={T`10 = \phantom{${vc(5)} \times ${gc(2)}}`} size={68} />
      <Eq x={120} y={660} start={wd(scene, 2, 'fifteen')} tex={T`15 = \phantom{${vc(5)} \times 3}`} size={68} />
      <EqSeq x={120} y={540} size={68} stages={[[T`10 = ${vc(5)}`, wd(scene, 2, 'five')], [T`10 = ${vc(5)} \times ${gc(2)}`, wd(scene, 2, 'two')]]} />
      <EqSeq x={120} y={660} size={68} stages={[[T`15 = ${vc(5)}`, wd(scene, 2, 'five') + 8], [T`15 = ${vc(5)} \times \textcolor{#d98a00}{3}`, wd(scene, 2, 'three')]]} />
      <Chip x={900} y={440} start={wd(scene, 3, 'share')} color={VIO} size={52}>share nothing → LCM needs both</Chip>
      <EqSeq x={900} y={570} size={64} stages={[[T`${LCM} =`, wd(scene, 3, 'lcm')], [T`${LCM} = ${G_}`, wd(scene, 3, 'g')], [T`${LCM} = ${G_} \times ${X_}`, wd(scene, 3, 'x')], [T`${LCM} = ${G_} \times ${X_} \times ${Y_}`, wd(scene, 3, 'y')]]} />
      <EqSeq x={900} y={720} size={68} stages={[[T`${vc(5)}`, wd(scene, 3, 'five')], [T`${vc(5)} \times ${gc(2)}`, wd(scene, 3, 'two')], [T`${vc(5)} \times ${gc(2)} \times \textcolor{#d98a00}{3}`, wd(scene, 3, 'three')], [T`${vc(5)} \times ${gc(2)} \times \textcolor{#d98a00}{3} = 30`, wd(scene, 3, 'thirty')]]} />
      <Chip x={1520} y={725} start={wd(scene, 3, 'thirty') + 4} color={OK} size={56}>✓</Chip>
    </>
  );
};

const Equation: SceneComponent = ({ scene }) => (
  <>
    <EqSplit x={960} y={135} center size={60} parts={[[T`${LCM}`, wd(scene, 0, 'lcm')], [T`{} - ${GCF}`, wd(scene, 0, 'minus')], [T`{} = 35`, wd(scene, 0, 'thirty-five')]]} />
    <EqSplit x={960} y={270} center size={76} parts={[[T`${G_} \times ${X_} \times ${Y_}`, wd(scene, 0, 'g')], [T`{} - ${G_}`, wd(scene, 0, 'take')], [T`{} = 35`, wd(scene, 0, 'thirty-five')]]} />
    <EqSplit x={960} y={430} center size={84} parts={[[T`${G_} \times {}`, wd(scene, 1, 'g', 1)], [T`(${X_} \times ${Y_} - 1)`, wd(scene, 1, 'number')], [T`{} = 35`, wd(scene, 1, 'thirty-five')]]} />
    <Chip x={960} y={600} center start={wd(scene, 2, 'goes')} color={VIO} soft size={56}>G goes into 35</Chip>
    {([[1, 'one'], [5, 'five'], [7, 'seven'], [35, 'thirty-five']] as const).map(([v, w], i) => (
      <Dot key={v} x={500 + i * 250} y={725} d={130} start={wd(scene, 2, w, v === 35 ? 1 : 0)} bg={VIO} fg="#fff" border={VIO} size={64}>{v}</Dot>
    ))}
  </>
);

// ---------- the case table ----------
type Cue = [number, string, number?]; // line, phrase, nth
type TRow = { g: number; gAt: Cue; xy: [string, Cue][]; splits: { t: string; at: Cue; bad?: Cue }[]; pairs: [string, Cue][]; n: number; nAt: Cue };
const RY = [240, 375, 510, 645];
const Table: React.FC<{ scene: Scene; rows: TRow[]; frozen?: boolean; counts?: boolean }> = ({ scene, rows, frozen = false, counts = true }) => {
  const w = ([i, p, n]: Cue) => (frozen ? -1000 : wd(scene, i, p, n));
  const h = frozen ? -1000 : 0;
  return (
    <>
      <Label x={130} y={140} start={h} size={56} color={VIO} weight={900}>G</Label>
      <Label x={420} y={140} start={h} size={56} weight={900}>x × y</Label>
      <Label x={860} y={140} start={h} size={56} weight={900}>splits</Label>
      <Label x={1470} y={140} start={h} size={56} weight={900}>pairs (a, b)</Label>
      {rows.map((r, i) => {
        const y = RY[i];
        return (
          <div key={i}>
            <Dot x={75} y={y} d={100} start={w(r.gAt)} bg={VIO} fg="#fff" border={VIO} size={54}>{r.g}</Dot>
            <EqSeq x={420} y={y + 16} center size={60} stages={r.xy.map(([t, c]) => [t, w(c)] as Stage)} />
            {r.splits.map((s, k) => (
              <div key={k}>
                <Chip x={650 + k * 185} y={y + 10} start={w(s.at)} color={s.bad ? RED : GRN} soft size={52}>{s.t}</Chip>
                {s.bad && (
                  <>
                    <Strike x={650 + k * 185} y={y + 46} w={160} start={w(s.bad)} />
                    <Label x={1005} y={y + 20} center={false} start={w(s.bad)} size={48} color={RED}>share a 2</Label>
                  </>
                )}
              </div>
            ))}
            {r.pairs.map(([t, c], k) => (
              <Chip key={t} x={1240 + k * 250} y={y + 10} start={w(c)} color={C.ink} soft size={52}>{t}</Chip>
            ))}
            {counts && <Chip x={1782} y={y + 10} start={w(r.nAt)} color={OK} size={52}>{r.n}</Chip>}
          </div>
        );
      })}
    </>
  );
};
const NEVER: Cue = [0, 'if'];
const ROWS1: TRow[] = [
  { g: 1, gAt: [0, 'one'], xy: [['35 + 1', [0, 'thirty-five']], ['35 + 1 = 36', [0, 'thirty-six']]], splits: [{ t: '1·36', at: [1, 'thirty-six'] }, { t: '4·9', at: [1, 'nine'] }], pairs: [['(1, 36)', [1, 'first']], ['(4, 9)', [1, 'pairs']]], n: 2, nAt: NEVER },
  { g: 5, gAt: [2, 'five'], xy: [['7', [2, 'seven']], ['7 + 1', [2, 'one']], ['7 + 1 = 8', [2, 'eight']]], splits: [{ t: '1·8', at: [3, 'only'] }, { t: '2·4', at: [3, 'two'], bad: [3, 'share'] }], pairs: [['(5, 40)', [3, 'five', 1]]], n: 1, nAt: NEVER },
  { g: 7, gAt: [4, 'seven'], xy: [['5', [4, 'five']], ['5 + 1', [4, 'one']], ['5 + 1 = 6', [4, 'six']]], splits: [{ t: '1·6', at: [4, 'six', 1] }, { t: '2·3', at: [4, 'three'] }], pairs: [['(7, 42)', [5, 'forty-two']], ['(14, 21)', [5, 'twenty-one']]], n: 2, nAt: NEVER },
  { g: 35, gAt: [6, 'thirty-five'], xy: [['1 + 1', [6, 'one', 1]], ['1 + 1 = 2', [6, 'two']]], splits: [{ t: '1·2', at: [6, 'two', 1] }], pairs: [['(35, 70)', [6, 'seventy']]], n: 1, nAt: NEVER },
];
const Cases: SceneComponent = ({ scene }) => <Table scene={scene} rows={ROWS1} counts={false} />;

// ---------- reveal ----------
const PAIRS = ['(1, 36)', '(4, 9)', '(5, 40)', '(7, 42)', '(14, 21)', '(35, 70)'];
const Reveal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const six = wd(scene, 1, 'six');
  const counts: [number, number][] = [[2, wd(scene, 0, 'two')], [1, wd(scene, 0, 'one')], [2, wd(scene, 0, 'two', 1)], [1, wd(scene, 0, 'one', 1)]];
  return (
    <>
      <Win from={-20} to={L2}>
        <Table scene={scene} rows={ROWS1} frozen counts={false} />
        {counts.map(([n, s], i) => (
          <Chip key={i} x={1782} y={RY[i] + 10} start={s} color={OK} size={52}>{n}</Chip>
        ))}
      </Win>
      {PAIRS.map((p, i) => (
        <Chip key={p} x={210 + i * 300} y={170} center start={L2 + i * 3} color={C.ink} soft size={52}>{p}</Chip>
      ))}
      <EqSeq x={760} y={360} center size={80} stages={[[T`2 + 1 + 2 + 1`, L2], [T`2 + 1 + 2 + 1 = 6`, six]]} />
      <Badge x={1500} y={440} value="6" start={six} />
      <Confetti x={1500} y={440} start={six} seed={6} />
      <ChoiceRow x={60} y={680} size={60} start={L2} greenAt={wd(scene, 1, 'c')} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: count prime blocks ----------
const B2 = '#2f80ed';
const B3 = '#d6457a';
const Block: React.FC<{ x: number; y: number; w?: number; c: string; start?: number; end?: number; children: React.ReactNode }> = ({ x, y, w = 230, c, start = -1000, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, borderRadius: 20, background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 8), transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 6px 16px rgba(30,40,80,0.16)' }}>{children}</div>
  );
};
const Home: React.FC<{ x: number; t: string; c: string }> = ({ x, t, c }) => (
  <div style={{ position: 'absolute', left: x, top: 320, width: 640, height: 210, boxSizing: 'border-box', border: `7px solid ${c}`, borderRadius: 30, background: '#fff' }}>
    <div style={{ position: 'absolute', left: 30, top: 4, color: c }}><Tex tex={t} size={88} color={c} /></div>
  </div>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4);
  const goX = wd(scene, 1, 'x');
  const goY = wd(scene, 1, 'y');
  const brk = wd(scene, 1, 'break');
  const back = wd(scene, 1, 'prime');
  const broken = f >= brk && f < back;
  const kx = broken ? 0 : ease(f, goX - 6, 18);
  const ky = ease(f, goY - 6, 18);
  const split = ease(f, brk, 16);
  const swap = wd(scene, 3, 'swapping');
  const cards = ['(36, 1)', '(4, 9)', '(9, 4)', '(1, 36)'];
  const four = wd(scene, 2, 'four');
  const rows: [string, [string, string][], number, number, number][] = [
    ['36', [['2×2', B2], ['3×3', B3]], 2, L4, L4 + 6],
    ['8', [['2×2×2', B2]], 1, wd(scene, 4, 'eight'), wd(scene, 4, 'one')],
    ['6', [['2', B2], ['3', B3]], 2, wd(scene, 4, 'six'), wd(scene, 4, 'two', 2)],
    ['2', [['2', B2]], 1, wd(scene, 5, 'two'), wd(scene, 5, 'one')],
  ];
  return (
    <>
      <Win from={-20} to={L4}>
        <EqSeq x={960} y={118} center size={64} stages={[[T`36`, wd(scene, 0, 'thirty-six')], [T`36 = 4`, wd(scene, 0, 'four')], [T`36 = 4 \times 9`, wd(scene, 0, 'nine')]]} />
        <Chip x={100} y={150} start={wd(scene, 0, 'prime')} color={VIO} size={56}>prime blocks</Chip>
        <Home x={240} t="x" c={GRN} />
        <Home x={1040} t="y" c="#d98a00" />
        {!broken && <Block x={640 + (530 - 640) * kx} y={215 + (385 - 215) * kx} c={B2} start={wd(scene, 0, 'twos')}>2 × 2</Block>}
        <Block x={1050 + (1330 - 1050) * ky} y={215 + (385 - 215) * ky} c={B3} start={wd(scene, 0, 'threes')}>3 × 3</Block>
        {broken && (
          <>
            <Block x={640 + (530 - 640) * split} y={215 + 170 * split} w={110} c={RED}>2</Block>
            <Block x={760 + (1160 - 760) * split} y={215 + 170 * split} w={110} c={RED}>2</Block>
            <Chip x={960} y={580} center start={wd(scene, 1, 'share')} color={RED} size={56}>✗ x and y would share a 2</Chip>
          </>
        )}
        <Label x={130} y={578} start={wd(scene, 2, 'each')} size={52}>(x, y)</Label>
        {cards.map((c, i) => {
          const dup = i === 0 || i === 2;
          const tint = i === 0 || i === 3 ? VIO : B3;
          return (
            <div key={c} style={{ position: 'absolute', inset: 0, opacity: dup ? 1 - 0.65 * ease(f, swap + 20, 12) : 1 }}>
              <Chip x={420 + i * 360} y={570} center start={four + i * 5} color={f >= swap ? tint : C.ink} soft size={60}>{c}</Chip>
            </div>
          );
        })}
        <Label x={620} y={722} start={swap} size={48} color={C.muted}>same color = same pair</Label>
        <EqSeq x={1250} y={690} center size={56} stages={[[T`\dfrac{4}{2}`, wd(scene, 3, 'four')], [T`\dfrac{4}{2} = 2 \text{ pairs}`, wd(scene, 3, 'pairs')]]} />
      </Win>
      <Win from={L4} to={INF}>
        {rows.map(([p, bl, n, s, nAt], i) => {
          const y = 150 + i * 145;
          return (
            <div key={p}>
              <Dot x={170} y={y} d={110} start={s} size={56}>{p}</Dot>
              {bl.map(([t, c], k) => (
                <Block key={k} x={420 + k * 270} y={y + 10} c={c} start={s + 8 + k * 4}>{t}</Block>
              ))}
              <Chip x={1010} y={y + 16} start={nAt} color={OK} size={52}>{n === 1 ? '1 pair' : '2 pairs'}</Chip>
            </div>
          );
        })}
        <EqSeq x={700} y={745} center size={72} stages={[[T`2`, wd(scene, 5, 'two', 1)], [T`2 + 1`, wd(scene, 5, 'one', 1)], [T`2 + 1 + 2`, wd(scene, 5, 'two', 2)], [T`2 + 1 + 2 + 1`, wd(scene, 5, 'one', 2)], [T`2 + 1 + 2 + 1 = 6`, wd(scene, 5, 'six')]]} />
        <Chip x={1600} y={330} center start={wd(scene, 6, 'when')} color={VIO} soft size={52}>many factors?</Chip>
        <Chip x={1600} y={450} center start={wd(scene, 6, 'lots')} color={VIO} size={52}>count blocks</Chip>
      </Win>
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
      <Card x={x} y={y} w={880} h={345} start={-1000} />
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const B = at(scene, 1), D = at(scene, 2), E = at(scene, 4);
  const AX = 60, AY = 125, BX = 980, BY = 125, DX = 60, DY = 480, EX = 980, EY = 480;
  const pulse = (s: number) => 1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 30)));
  return (
    <>
      <TC from={0} to={B} x={AX} y={AY}>
        <Chip x={AX + 24} y={AY + 16} start={wd(scene, 0, 'four')} color={RED} size={56}>A · 4</Chip>
        <Chip x={AX + 330} y={AY + 20} start={wd(scene, 0, 'one')} color={RED} soft size={48}>one pair per G</Chip>
        <Strike x={AX + 330} y={AY + 58} w={380} start={wd(scene, 0, 'but')} />
        <Label x={AX + 90} y={AY + 135} start={wd(scene, 0, 'each')} size={48} color={C.muted}>x × y</Label>
        {[36, 8, 6, 2].map((v, i) => {
          const s = v === 36 ? wd(scene, 0, 'thirty-six') : wd(scene, 0, 'six');
          const two = v === 36 || v === 6;
          return (
            <div key={v} style={{ position: 'absolute', left: AX + 200 + i * 160, top: AY + 115, transform: `scale(${two ? pulse(s) : 1})` }}>
              <Dot x={0} y={0} d={110} start={wd(scene, 0, 'each') + i * 4} bg={two && f >= s ? RED : '#fff'} fg={two && f >= s ? '#fff' : C.ink} border={two && f >= s ? RED : '#cfd4e2'} size={52}>{v}</Dot>
            </div>
          );
        })}
        <Label x={AX + 440} y={AY + 260} start={wd(scene, 0, 'two')} size={52} color={RED}>36 and 6 split two ways</Label>
      </TC>
      <TC from={B} to={D} x={BX} y={BY}>
        <Chip x={BX + 24} y={BY + 16} start={wd(scene, 1, 'five')} color={RED} size={56}>B · 5</Chip>
        <Label x={BX + 440} y={BY + 110} start={wd(scene, 1, 'stopped')} size={52}>36 splits as</Label>
        <Chip x={BX + 270} y={BY + 200} center start={wd(scene, 1, 'thirty-six')} color={OK} soft size={60}>1·36 ✓</Chip>
        <Chip x={BX + 620} y={BY + 200} center start={wd(scene, 1, 'missed')} color={RED} size={60}>4·9 missed</Chip>
      </TC>
      <TC from={D} to={E} x={DX} y={DY}>
        <Chip x={DX + 24} y={DY + 16} start={wd(scene, 2, 'seven')} color={RED} size={56}>D · 7</Chip>
        <Chip x={DX + 330} y={DY + 20} start={wd(scene, 2, 'eight')} color={RED} soft size={52}>8 → 2·4</Chip>
        <Strike x={DX + 330} y={DY + 58} w={240} start={wd(scene, 3, 'but')} />
        <EqSeq x={DX + 40} y={DY + 105} size={56} stages={[[T`\times 5 \rightarrow 10`, wd(scene, 3, 'ten')], [T`\times 5 \rightarrow 10 \text{ and } 20`, wd(scene, 3, 'twenty')]]} />
        <EqSeq x={DX + 40} y={DY + 180} size={56} stages={[[T`${GCF}(10, 20) =`, wd(scene, 3, 'gcf')], [T`${GCF}(10, 20) = 10`, wd(scene, 3, 'ten', 1)]]} />
        <EqSeq x={DX + 40} y={DY + 255} size={56} stages={[[T`20 - 10`, wd(scene, 3, 'minus')], [T`20 - 10 = 10`, wd(scene, 3, 'ten', 3)]]} />
        <Chip x={DX + 560} y={DY + 250} start={wd(scene, 3, 'ten', 3) + 4} color={RED} size={52}>not 35</Chip>
      </TC>
      <TC from={E} to={INF} x={EX} y={EY}>
        <Chip x={EX + 24} y={EY + 16} start={wd(scene, 4, 'eight')} color={RED} size={56}>E · 8</Chip>
        <Chip x={EX + 300} y={EY + 120} center start={wd(scene, 4, 'eighteen')} color={RED} soft size={60}>2·18</Chip>
        <Chip x={EX + 600} y={EY + 120} center start={wd(scene, 4, 'twelve')} color={RED} soft size={60}>3·12</Chip>
        <Strike x={EX + 205} y={EY + 165} w={190} start={wd(scene, 5, 'share')} />
        <Label x={EX + 400} y={EY + 32} center={false} start={wd(scene, 5, 'share')} size={48} color={RED}>2 and 18 share a 2</Label>
        <EqSeq x={EX + 60} y={EY + 245} size={60} stages={[[T`18 - 2`, wd(scene, 5, 'minus')], [T`18 - 2 = 16`, wd(scene, 5, 'sixteen')]]} />
        <Chip x={EX + 590} y={EY + 235} start={wd(scene, 5, 'sixteen') + 4} color={RED} size={52}>not 35</Chip>
      </TC>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ scene: Scene; frozen?: boolean }> = ({ scene, frozen = false }) => {
  const s = (i: number, w: string) => (frozen ? -1000 : wd(scene, i, w));
  return (
    <>
      <Chip x={100} y={150} start={frozen ? -1000 : 0} color={GRN} size={56}>Your turn!</Chip>
      <Cond cx={690} y={300} s={80} start={s(0, 'lcm')} rhs="15" rhsAt={s(0, 'fifteen')} />
      <Chip x={460} y={530} center start={s(1, 'a')} color={C.ink} soft size={64}>a &lt; b</Chip>
      <Chip x={960} y={530} center start={s(1, 'how')} color={VIO} size={64}>How many pairs?</Chip>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VarCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard scene={scene} frozen />
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

const ROWS2: TRow[] = [
  { g: 1, gAt: [0, 'one'], xy: [['15 + 1 = 16', [0, 'sixteen']]], splits: [{ t: '1·16', at: [1, 'sixteen', 1] }], pairs: [['(1, 16)', [1, 'pair']]], n: 1, nAt: [4, 'one'] },
  { g: 3, gAt: [0, 'three'], xy: [['5 + 1 = 6', [0, 'six']]], splits: [{ t: '1·6', at: [2, 'six', 1] }, { t: '2·3', at: [2, 'three'] }], pairs: [['(3, 18)', [2, 'eighteen']], ['(6, 9)', [2, 'nine']]], n: 2, nAt: [4, 'two', 1] },
  { g: 5, gAt: [0, 'five'], xy: [['3 + 1 = 4', [0, 'four']]], splits: [{ t: '1·4', at: [3, 'four', 1] }], pairs: [['(5, 20)', [3, 'twenty']]], n: 1, nAt: [4, 'one', 1] },
  { g: 15, gAt: [0, 'fifteen', 1], xy: [['1 + 1 = 2', [0, 'two']]], splits: [{ t: '1·2', at: [4, 'two'] }], pairs: [['(15, 30)', [4, 'thirty']]], n: 1, nAt: [4, 'one', 2] },
];
const VarAnswer: SceneComponent = ({ scene }) => {
  const five = wd(scene, 5, 'five');
  return (
    <>
      <Table scene={scene} rows={ROWS2} />
      <Chip x={960} y={755} center start={five} color={OK} size={64}>5 pairs</Chip>
      <Confetti x={960} y={700} start={five} seed={5} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = wd(scene, 0, 'write');
  const L2 = wd(scene, 1, 'lcm');
  return (
    <>
      <Card x={100} y={180} w={800} h={520} color={VIO} start={L1 - 6} />
      <Row x={260} y={240} parts={[[<i>a</i>, L1], ['=', L1], [gT, wd(scene, 0, 'gcf')], ['×', wd(scene, 0, 'times')], [xT, wd(scene, 0, 'leftovers')]]} />
      <Row x={260} y={380} parts={[[<i>b</i>, L1], ['=', L1], [gT, wd(scene, 0, 'gcf')], ['×', wd(scene, 0, 'times')], [yT, wd(scene, 0, 'leftovers')]]} />
      <Chip x={500} y={560} center start={wd(scene, 0, 'share')} color={VIO} size={52}>leftovers share nothing</Chip>
      <Card x={1020} y={180} w={800} h={520} color={GRN} start={L2 - 6} />
      <Eq x={1420} y={310} center start={wd(scene, 1, 'product')} tex={T`${G_} \times (${X_} \times ${Y_} - 1)`} size={72} />
      <Chip x={1420} y={560} center start={wd(scene, 1, 'try')} color={GRN} size={52}>try each factor</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-equation': Equation,
  'sol1-cases': Cases,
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

// YouTube thumbnail (`<slug>-thumb`): the condition card with a and b as "?" tiles. No answer, no choices.
const TT: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>{children}</div>;
const qa = <Tile s={80} c={GRN} t="?" />;
const qb = <Tile s={80} c={AMB} t="?" />;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Find Every', <span key="m" style={{ color: RED }}>Match?</span>]}>
    <div style={{ background: '#fff', borderRadius: 40, padding: '36px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18, fontSize: 80, fontWeight: 900, color: C.ink }}>
      <TT>LCM({qa}, {qb})</TT>
      <TT>−&nbsp;GCF({qa}, {qb})</TT>
      <TT>=&nbsp;35</TT>
    </div>
  </ThumbFrame>
);
