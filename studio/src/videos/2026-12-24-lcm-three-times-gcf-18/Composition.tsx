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

export const SLUG = '2026-12-24-lcm-three-times-gcf-18';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // n
const OK = C.green;
const VIO = C.violet; // G
const AMB = C.amber;
const RED = C.red;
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 15, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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

/** Round number chip (a factor of 18 / a value). */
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

// ---------- tiles: the known number, the mystery number and the clue ----------
const Sq: React.FC<{ s: number; color?: string; fill?: boolean; italic?: boolean; children: React.ReactNode }> = ({ s, color = C.ink, fill = false, italic = false, children }) => (
  <div style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, background: fill ? color : '#fff', color: fill ? '#fff' : color, border: `${Math.max(5, s * 0.04)}px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.6, fontWeight: 900, fontStyle: italic ? 'italic' : 'normal', lineHeight: 1, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>{children}</div>
);
/** [m] [? or n] over "LCM = k × GCF"; each part fades in at its own frame. */
const Pair: React.FC<{ cx: number; y: number; scale?: number; m?: number; k?: number; q?: boolean; sm?: number; sn?: number; sk?: number }> = ({ cx, y, scale = 1, m = 18, k = 3, q = false, sm = -1000, sn = -1000, sk = -1000 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: `translateX(-50%) scale(${scale})`, transformOrigin: '50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <div style={{ display: 'flex', gap: 50 }}>
        <div style={{ opacity: ease(f, sm, 8) }}><Sq s={210}>{m}</Sq></div>
        <div style={{ opacity: ease(f, sn, 8) }}><Sq s={210} color={GRN} fill italic={!q}>{q ? '?' : 'n'}</Sq></div>
      </div>
      <div style={{ fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.2, opacity: ease(f, sk, 8) }}>LCM = {k} × GCF</div>
    </div>
  );
};

type Item = { t: string; s: number; k?: 'G' | 'x'; cut?: number };
/** One equation made of blocks: G violet, x and y amber; other items are plain text. `cut` strikes a block. */
const BRow: React.FC<{ x: number; y: number; items: Item[] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 92, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900 }}>
      {items.map((it, i) => (
        <div key={i} style={{ position: 'relative', opacity: ease(f, it.s, 8) * (it.cut === undefined ? 1 : 1 - 0.55 * ease(f, it.cut, 12)), color: it.t === 'n' ? GRN : C.ink, fontStyle: it.t === 'n' ? 'italic' : 'normal' }}>
          {it.k ? <Sq s={92} color={it.k === 'G' ? VIO : AMB} fill italic={it.k === 'x'}>{it.t}</Sq> : it.t}
          {it.cut !== undefined && <div style={{ position: 'absolute', left: -8, top: 41, width: 108 * ease(f, it.cut, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />}
        </div>
      ))}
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
const CHOICES = ['6', '24', '54', '60', '72'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y: number; w: number; m?: number[]; start?: number }> = ({ y, w, m = [INF, INF, INF, INF, INF], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      The {mk(m[2], 'least common multiple')} of {mk(m[0], '18')} and {mk(m[1], <>a positive integer {nn}</>)} is {mk(m[3], '3 times their greatest common factor')}. What is the {mk(m[4], <>sum of all possible values of {nn}</>)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, Math.max(0.85, gp))})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- factor chips of 18 ----------
const FACS = [1, 2, 3, 6, 9, 18];
const FChips: React.FC<{ x: number; y: number; d: number; step: number; starts: number[]; glows?: number[]; dimAt?: number; size?: number }> = ({ x, y, d, step, starts, glows = [], dimAt = INF, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {FACS.map((v, i) => {
        const hot = v % 6 === 0;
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

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = () => <Pair cx={960} y={270} scale={1.25} q />;

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const pulses = ['six', 'twenty-four', 'fifty-four', 'sixty', 'seventy-two'].map((w) => wd(scene, 4, w));
  return (
    <>
      <Pair cx={960} y={270 + 310 * k} scale={1.25 - 0.55 * k} q={f < wd(scene, 1, 'n')} />
      <QCard y={130} w={1800} m={[wd(scene, 1, 'eighteen'), wd(scene, 1, 'positive'), wd(scene, 2, 'least'), wd(scene, 2, 'three'), wd(scene, 3, 'sum')]} />
      <ChoiceRow x={60} y={350} size={56} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1800} />
    <ChoiceRow x={60} y={325} size={48} />
    <TxtSeq x={100} y={440} stages={[
      [<>{kw('GCF')} = biggest number</>, wd(scene, 0, 'biggest')],
      [<>{kw('GCF')} = biggest number that goes into both</>, wd(scene, 0, 'goes')],
      [<>{kw('GCF')} = biggest number that goes into both {nn}</>, wd(scene, 0, 'n')],
      [<>{kw('GCF')} = biggest number that goes into both {nn} and 18</>, wd(scene, 0, 'eighteen')],
    ]} />
    <TxtSeq x={100} y={525} stages={[
      [<>{kw('LCM')} = smallest number</>, wd(scene, 1, 'smallest')],
      [<>{kw('LCM')} = smallest number that both</>, wd(scene, 1, 'both')],
      [<>{kw('LCM')} = smallest number that both {nn}</>, wd(scene, 1, 'n')],
      [<>{kw('LCM')} = smallest number that both {nn} and 18</>, wd(scene, 1, 'eighteen')],
      [<>{kw('LCM')} = smallest number that both {nn} and 18 go into</>, wd(scene, 1, 'go')],
    ]} />
    <EqSeq x={100} y={630} size={56} stages={[[T`${GCF}(9, 18) =`, wd(scene, 2, 'gcf')], [T`${GCF}(9, 18) = 9`, wd(scene, 2, 'nine', 1)]]} />
    <EqSeq x={700} y={630} size={56} stages={[[T`${LCM}(9, 18) =`, wd(scene, 2, 'lcm')], [T`${LCM}(9, 18) = 18`, wd(scene, 2, 'eighteen')]]} />
    <EqSeq x={1300} y={630} size={56} stages={[[T`18 = 2 \times {}`, wd(scene, 2, 'two')], [T`18 = 2 \times 9`, wd(scene, 2, 'nine', 2)]]} />
    <Chip x={1300} y={735} start={wd(scene, 2, 'not')} color={RED} soft size={52}>not 3 ×</Chip>
    <Chip x={100} y={735} start={wd(scene, 2, 'fails')} color={RED} size={52}>9 fails</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1240} />
    <ChoiceRow x={60} y={420} size={48} />
    <Pair cx={660} y={550} scale={0.75} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: try each GCF ----------
const Rule: SceneComponent = ({ scene }) => {
  const starts = ['one', 'two', 'three', 'six', 'nine', 'eighteen'].map((w) => wd(scene, 1, w));
  return (
    <>
      <EqSeq x={100} y={140} size={64} stages={[[GCF, wd(scene, 0, 'gcf')], [T`${GCF}(${N_},`, wd(scene, 0, 'n')], [T`${GCF}(${N_}, 18)`, wd(scene, 0, 'eighteen')], [T`${GCF}(${N_}, 18) = ${G_}`, wd(scene, 0, 'g')]]} />
      <Chip x={900} y={138} start={wd(scene, 0, 'goes')} color={VIO} soft size={52}>G goes into 18</Chip>
      <FChips x={160} y={250} d={110} step={298} starts={starts} size={60} />
      <Chip x={960} y={385} center start={wd(scene, 1, 'options')} color={VIO} size={54}>6 options for G</Chip>
      <EqSplit x={960} y={500} center size={64} parts={[[T`${GCF}\;\times`, wd(scene, 2, 'gcf')], [LCM, wd(scene, 2, 'lcm')], [T`= ${N_} \times 18`, wd(scene, 2, 'the')]]} />
      <Label x={960} y={585} start={wd(scene, 2, 'the')} end={wd(scene, 3, 'gcf') - 2} size={50} color={C.muted}>the two numbers multiplied</Label>
      <Label x={100} y={712} center={false} start={wd(scene, 3, 'twelve')} size={52}>12 and 18:</Label>
      <Label x={730} y={640} start={wd(scene, 3, 'gcf')} size={48} color={VIO}>GCF × LCM</Label>
      <Label x={1400} y={640} start={wd(scene, 3, 'twelve', 1)} size={48} color={GRN}>the two numbers</Label>
      <EqSplit x={520} y={705} size={64} parts={[[T`6`, wd(scene, 3, 'six')], [T`\times\;36`, wd(scene, 3, 'thirty-six')], [T`= 216`, wd(scene, 3, 'hundred')]]} />
      <EqSplit x={1170} y={705} size={64} parts={[[T`12`, wd(scene, 3, 'twelve', 1)], [T`\times\;18`, wd(scene, 3, 'eighteen', 1)], [T`= 216`, wd(scene, 3, 'hundred', 1)]]} />
      <Chip x={1740} y={705} start={wd(scene, 3, 'too')} color={OK} size={56}>✓</Chip>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wd(scene, i, p, nth);
  return (
    <>
      <FChips x={100} y={145} d={90} step={150} starts={FACS.map(() => -1000)} glows={FACS.map((v) => (v === 6 ? w(4, 'six') : v === 18 ? w(4, 'eighteen') : INF))} dimAt={w(4, 'just')} size={50} />
      <EqSplit x={100} y={262} size={60} parts={[[T`${LCM} =`, w(0, 'lcm')], [T`3\;\times`, w(0, 'three')], [G_, w(0, 'g')]]} />
      <EqSplit x={100} y={355} size={60} parts={[[G_, w(0, 'g', 1)], [T`\times\;3`, w(0, 'three', 1)], [T`\times\;${G_}`, w(0, 'g', 2)], [T`= ${N_}\;\times`, w(0, 'equals')], [T`18`, w(0, 'eighteen')]]} />
      <Eq x={100} y={470} start={w(1, 'eighteen')} tex={T`\dfrac{${G_} \times 3 \times ${G_}}{18} = ${N_}`} size={60} />
      <EqSeq x={1100} y={275} size={60} stages={[[T`\dfrac{3}{\phantom{18}}`, w(1, 'three')], [T`\dfrac{3}{18}`, w(1, 'eighteen', 1)], [T`\dfrac{3}{18} = \dfrac{1}{\phantom{6}}`, w(1, 'one')], [T`\dfrac{3}{18} = \dfrac{1}{6}`, w(1, 'six')]]} />
      <EqSeq x={1100} y={470} size={60} stages={[[T`${N_} =`, w(1, 'n')], [T`${N_} = \dfrac{${G_} \phantom{\times G}}{\phantom{6}}`, w(1, 'g')], [T`${N_} = \dfrac{${G_} \times ${G_}}{\phantom{6}}`, w(1, 'g', 1)], [T`${N_} = \dfrac{${G_} \times ${G_}}{6}`, w(1, 'six', 1)]]} />
      <Chip x={100} y={650} start={w(2, 'multiple')} color={GRN} soft size={52}>{'G × G is a multiple of 6'}</Chip>
      <Chip x={900} y={650} start={w(2, 'two')} color={GRN} soft size={52}>{'2 and 3 go into G × G'}</Chip>
      <Chip x={100} y={750} start={w(3, 'prime')} color={VIO} soft size={52}>2 and 3 are prime</Chip>
      <Chip x={900} y={750} start={w(3, 'multiple')} color={VIO} size={52}>G is a multiple of 6</Chip>
    </>
  );
};

// ---------- the check table ----------
const COLS = { g: 100, n: 250, gcf: 730, lcm: 1085, ok: 1390 };
const RY = [270, 520];
type Tok = [string, number];
const SPEC: { g: number; sq: number; n: number; lcm: number; tok: Record<string, Tok> }[] = [
  { g: 6, sq: 36, n: 6, lcm: 18, tok: { g: ['six', 0], sq: ['thirty-six', 0], den: ['six', 1], res: ['six', 2], gcf: ['six', 3], lcm: ['eighteen', 0], three: ['three', 0], g2: ['six', 4] } },
  { g: 18, sq: 324, n: 54, lcm: 54, tok: { g: ['eighteen', 0], sq: ['hundred', 0], den: ['six', 0], res: ['fifty-four', 0], gcf: ['eighteen', 1], lcm: ['fifty-four', 1], three: ['three', 1], g2: ['eighteen', 2] } },
];
const CheckTable: React.FC<{ scene: Scene; frozen?: boolean }> = ({ scene, frozen = false }) => {
  const h = frozen ? -1000 : 0;
  return (
    <>
      <Eq x={COLS.g} y={150} start={h} tex={G_} size={64} />
      <Eq x={COLS.n} y={150} start={h} tex={T`${N_} = ${G_} \times ${G_} \div 6`} size={56} />
      <Eq x={COLS.gcf} y={155} start={h} tex={T`${GCF}(${N_}, 18)`} size={52} />
      <Eq x={COLS.lcm} y={155} start={h} tex={T`${LCM}(${N_}, 18)`} size={52} />
      {SPEC.map((r, i) => {
        const w = (k: string) => (frozen ? -1000 : wd(scene, i, ...r.tok[k]));
        const y = RY[i];
        return (
          <div key={i}>
            <Eq x={COLS.g} y={y + 24} start={w('g')} tex={vc(r.g)} size={64} />
            <EqSeq x={COLS.n} y={y} size={56} stages={[
              [T`\dfrac{${r.sq}}{\phantom{6}}`, w('sq')],
              [T`\dfrac{${r.sq}}{6}`, w('den')],
              [T`\dfrac{${r.sq}}{6} = ${gc(r.n)}`, w('res')],
            ]} />
            <Label x={COLS.n} y={y + 145} center={false} start={w('sq')} size={48} color={C.muted}>{`${r.g} × ${r.g} = ${r.sq}`}</Label>
            <Eq x={COLS.gcf} y={y + 28} start={w('gcf')} tex={vc(r.g)} size={56} />
            <Eq x={COLS.lcm} y={y + 28} start={w('lcm')} tex={String(r.lcm)} size={56} />
            <EqSeq x={COLS.ok} y={y + 28} size={56} stages={[[T`${r.lcm} = 3 \times {}`, w('three')], [T`${r.lcm} = 3 \times ${vc(r.g)}`, w('g2')]]} />
            <Chip x={1770} y={y + 30} start={frozen ? -1000 : wd(scene, i, 'yes')} color={OK} size={52}>✓</Chip>
          </div>
        );
      })}
    </>
  );
};
const Check: SceneComponent = ({ scene }) => <CheckTable scene={scene} />;

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = wd(scene, 0, 'so');
  const add = wd(scene, 0, 'add');
  const sixty = wd(scene, 1, 'sixty');
  const k = ease(f, lift, 22);
  return (
    <>
      <Win from={-20} to={lift + 12}>
        <CheckTable scene={scene} frozen />
      </Win>
      {[6, 54].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: 420 + ([480, 760][i] - 420) * k, top: RY[i] + 10 + (300 - RY[i] - 10) * k, transform: 'translateX(-50%)', opacity: ease(f, lift, 8), background: GRN, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 84, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.14)' }}>{v}</div>
      ))}
      <Label x={607} y={305} start={add} size={84} weight={900}>+</Label>
      <Label x={930} y={305} start={add + 6} size={84} weight={900}>=</Label>
      <Badge x={1130} y={358} value="60" start={sixty} />
      <Confetti x={1130} y={358} start={sixty} seed={4} />
      <ChoiceRow x={290} y={600} size={60} start={lift + 12} greenAt={wd(scene, 1, 'd')} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: split both numbers into G × a partner ----------
const X_ = T`\textcolor{#f59f0a}{x}`;
const Y_ = T`\textcolor{#f59f0a}{y}`;
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wd(scene, i, p, nth);
  const L5 = at(scene, 4), L9 = at(scene, 8);
  const cut = w(3, 'cancel');
  return (
    <>
      <Win from={-20} to={L5}>
        <BRow x={100} y={140} items={[{ t: '18', s: w(0, 'eighteen') }, { t: '=', s: w(0, 'as') }, { t: 'G', k: 'G', s: w(0, 'g') }, { t: '×', s: w(0, 'g') }, { t: 'x', k: 'x', s: w(0, 'x') }]} />
        <BRow x={100} y={260} items={[{ t: 'n', s: w(0, 'n') }, { t: '=', s: w(0, 'as', 1) }, { t: 'G', k: 'G', s: w(0, 'g', 1) }, { t: '×', s: w(0, 'g', 1) }, { t: 'y', k: 'x', s: w(0, 'y') }]} />
        <Chip x={740} y={200} start={w(1, 'share')} color={AMB} soft size={52}>x and y share no factor bigger than 1</Chip>
        <BRow x={100} y={420} items={[{ t: 'LCM', s: w(2, 'lcm') }, { t: '=', s: w(2, 'needs') }, { t: 'G', k: 'G', s: w(2, 'g'), cut }, { t: '×', s: w(2, 'g') }, { t: 'x', k: 'x', s: w(2, 'x') }, { t: '×', s: w(2, 'x') }, { t: 'y', k: 'x', s: w(2, 'y') }]} />
        <BRow x={100} y={540} items={[{ t: 'LCM', s: w(3, 'lcm') }, { t: '=', s: w(3, 'is') }, { t: '3', s: w(3, 'three') }, { t: '×', s: w(3, 'three') }, { t: 'G', k: 'G', s: w(3, 'g'), cut }]} />
        <div style={{ position: 'absolute', left: 100, top: 675 }}><XY3 start={w(3, 'x')} val={w(3, 'three', 1)} /></div>
      </Win>
      <Win from={L5} to={L9}>
        <Eq x={100} y={150} start={-1000} tex={T`18 = ${G_} \times ${X_}`} />
        <Eq x={610} y={150} start={-1000} tex={T`${N_} = ${G_} \times ${Y_}`} />
        <Eq x={1080} y={150} start={-1000} tex={T`${X_} \times ${Y_} = 3`} />
        <Chip x={1500} y={143} start={w(4, 'prime')} color={AMB} soft size={52}>3 is prime</Chip>
        <Chip x={80} y={310} start={w(4, 'one')} color={AMB} size={56}>1 × 3</Chip>
        <Chip x={80} y={480} start={w(4, 'three', 2)} color={AMB} size={56}>3 × 1</Chip>
        {/* x = 1 */}
        <Eq x={350} y={320} start={w(5, 'one')} tex={T`${X_} = 1`} />
        <Eq x={580} y={320} start={w(5, 'eighteen')} tex={T`${G_} = 18`} />
        <Eq x={1030} y={320} start={w(5, 'three')} tex={T`${Y_} = 3`} />
        <EqSeq x={1260} y={320} stages={[[T`${N_} =`, w(5, 'n')], [T`${N_} = 18 \times {}`, w(5, 'eighteen', 1)], [T`${N_} = 18 \times 3`, w(5, 'three', 1)], [T`${N_} = 18 \times 3 = ${gc(54)}`, w(5, 'fifty-four')]]} />
        {/* x = 3 */}
        <Eq x={350} y={490} start={w(6, 'three')} tex={T`${X_} = 3`} />
        <EqSeq x={580} y={460} stages={[[T`${G_} = \dfrac{18}{\phantom{3}}`, w(6, 'eighteen')], [T`${G_} = \dfrac{18}{3}`, w(6, 'three', 1)], [T`${G_} = \dfrac{18}{3} = 6`, w(6, 'six')]]} />
        <Eq x={1030} y={490} start={w(6, 'one')} tex={T`${Y_} = 1`} />
        <EqSeq x={1260} y={490} stages={[[T`${N_} = 6 \times 1`, w(6, 'n')], [T`${N_} = 6 \times 1 = ${gc(6)}`, w(6, 'six', 1)]]} />
        <EqSplit x={960} y={670} center size={84} parts={[[gc(6), w(7, 'six')], [T`+`, w(7, 'plus')], [gc(54), w(7, 'fifty-four')], [T`=`, w(7, 'is')], [T`60`, w(7, 'sixty')]]} />
        <Chip x={1330} y={680} start={w(7, 'again')} color={OK} size={56}>✓</Chip>
      </Win>
      <Chip x={960} y={330} center start={w(8, 'when')} color={VIO} size={64}>When to use it</Chip>
      <Chip x={960} y={470} center start={w(8, 'small')} color={GRN} soft size={56}>small number, few splits</Chip>
    </>
  );
};
/** The boxed clue x × y = 3; the 3 waits for its word. */
const XY3: React.FC<{ start: number; val: number }> = ({ start, val }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, start, 8), background: '#fff', border: `6px solid ${AMB}`, borderRadius: 24, padding: '14px 40px', whiteSpace: 'nowrap', display: 'flex', gap: 14 }}>
      <Tex tex={T`${X_} \times ${Y_} =`} size={72} />
      <span style={{ opacity: ease(f, val, 8) }}><Tex tex="3" size={72} /></span>
    </div>
  );
};

// ---------- traps ----------
const TC: React.FC<{ from: number; to: number; x: number; y: number; children: React.ReactNode }> = ({ from, to, x, y, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - 0.6 * ease(f, to, 10)) }}>
      <Card x={x} y={y} w={880} h={350} start={-1000} />
      {children}
    </div>
  );
};
/** One value kept, the other left out. */
const OneOnly: React.FC<{ x: number; y: number; kept: number; keptAt: number; word: string; wordAt: number; lost: number; lostAt: number }> = ({ x, y, kept, keptAt, word, wordAt, lost, lostAt }) => (
  <>
    <Dot x={x + 170} y={y + 125} d={110} start={keptAt} bg={GRN} fg="#fff" border={GRN} size={60}>{kept}</Dot>
    <Label x={x + 225} y={y + 252} start={wordAt} size={50} color={GRN}>{word}</Label>
    <Dot x={x + 570} y={y + 125} d={110} start={lostAt} bg="#fff" fg={GREY} border={GREY} size={60}>{lost}</Dot>
    <Label x={x + 625} y={y + 252} start={lostAt} size={50} color={RED}>left out</Label>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wd(scene, i, p, nth);
  const B = at(scene, 1), D = at(scene, 2), E = at(scene, 3);
  const LX = 60, RX = 980, Y1 = 125, Y2 = 495;
  return (
    <>
      <TC from={0} to={B} x={LX} y={Y1}>
        <Chip x={LX + 24} y={Y1 + 16} start={w(0, 'six')} color={RED} size={56}>A · 6</Chip>
        <OneOnly x={LX} y={Y1} kept={6} keptAt={w(0, 'six')} word="smaller n" wordAt={w(0, 'smaller')} lost={54} lostAt={w(0, 'all')} />
      </TC>
      <TC from={B} to={D} x={RX} y={Y1}>
        <Chip x={RX + 24} y={Y1 + 16} start={w(1, 'twenty-four')} color={RED} size={56}>B · 24</Chip>
        <EqSplit x={RX + 200} y={Y1 + 135} size={72} parts={[[T`18`, w(1, 'eighteen')], [T`+`, w(1, 'and')], [gc(6), w(1, 'six')], [T`= 24`, w(1, 'six') + 10]]} />
        <Label x={RX + 240} y={Y1 + 245} start={w(1, 'given')} size={50} color={RED}>given, not n</Label>
      </TC>
      <TC from={D} to={E} x={LX} y={Y2}>
        <Chip x={LX + 24} y={Y2 + 16} start={w(2, 'fifty-four')} color={RED} size={56}>C · 54</Chip>
        <OneOnly x={LX} y={Y2} kept={54} keptAt={w(2, 'fifty-four')} word="bigger n" wordAt={w(2, 'bigger')} lost={6} lostAt={w(2, 'six')} />
      </TC>
      <TC from={E} to={INF} x={RX} y={Y2}>
        <Chip x={RX + 24} y={Y2 + 16} start={w(3, 'seventy-two')} color={RED} size={56}>E · 72</Chip>
        <EqSplit x={RX + 50} y={Y2 + 135} size={64} parts={[[T`18`, w(3, 'eighteen')], [T`+`, w(3, 'and')], [T`54`, w(3, 'fifty-four')], [T`= 72`, w(3, 'fifty-four') + 12]]} />
        <Label x={RX + 210} y={Y2 + 245} start={w(3, 'lcms')} size={50} color={RED}>the LCMs</Label>
        <Eq x={RX + 580} y={Y2 + 135} start={w(3, 'values')} tex={T`${gc(6)},\; ${gc(54)}`} size={64} />
        <Label x={RX + 665} y={Y2 + 245} start={w(3, 'values')} size={50} color={GRN}>values of n</Label>
      </TC>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ scene: Scene; frozen?: boolean }> = ({ scene, frozen = false }) => {
  const s = (i: number, p: string) => (frozen ? -1000 : wd(scene, i, p));
  return (
    <>
      <Chip x={60} y={140} start={frozen ? -1000 : 0} color={GRN} size={56}>Your turn!</Chip>
      <Pair cx={660} y={250} m={20} k={4} sm={s(0, 'twenty')} sn={s(0, 'n')} sk={s(0, 'four')} />
      <Chip x={660} y={670} center start={s(1, 'what')} color={GRN} soft size={50}>What is the sum of all possible values of n?</Chip>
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

const Ring: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${GRN}`, background: C.primarySoft, opacity: ease(f, start, 10) }} />;
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wd(scene, i, p, nth);
  const f = useCurrentFrame();
  const Y = [285, 410, 535];
  const sum = w(5, 'n');
  const ans = w(6, 'eighty-five');
  return (
    <>
      <EqSplit x={100} y={150} parts={[[T`20`, w(0, 'twenty')], [T`= ${G_}\;\times`, w(0, 'g')], [X_, w(0, 'x')]]} />
      <EqSplit x={610} y={150} parts={[[N_, w(0, 'n')], [T`= ${G_}\;\times`, w(0, 'g', 1)], [Y_, w(0, 'y')]]} />
      <EqSplit x={1080} y={150} parts={[[X_, w(0, 'x', 1)], [T`\times\;${Y_}`, w(0, 'y', 1)], [T`= 4`, w(0, 'four')]]} />
      <Chip x={80} y={Y[0] - 8} start={w(1, 'one')} color={AMB} size={56}>1 × 4</Chip>
      <div style={{ opacity: 1 - 0.5 * ease(f, w(2, 'out'), 10) }}><Chip x={80} y={Y[1] - 8} start={w(1, 'two')} color={AMB} size={56}>2 × 2</Chip></div>
      <Chip x={80} y={Y[2] - 8} start={w(1, 'four', 2)} color={AMB} size={56}>4 × 1</Chip>
      <Label x={350} y={Y[1] + 2} center={false} start={w(2, 'share')} size={54} color={RED}>2 and 2 share a 2</Label>
      <Strike x={70} y={Y[1] + 34} w={225} start={w(2, 'out')} />
      <Ring x={1062} y={Y[0] - 12} w={252} start={w(5, 'two')} />
      <Ring x={1062} y={Y[2] - 12} w={252} start={w(5, 'two')} />
      <Label x={1530} y={Y[0] - 72} start={w(3, 'lcm')} size={50} color={C.muted}>LCM</Label>
      {/* x = 1 */}
      <Eq x={340} y={Y[0]} start={w(3, 'one')} tex={T`${X_} = 1`} />
      <Eq x={565} y={Y[0]} start={w(3, 'twenty')} tex={T`${G_} = 20`} />
      <Eq x={850} y={Y[0]} start={w(3, 'four')} tex={T`${Y_} = 4`} />
      <Eq x={1085} y={Y[0]} start={w(3, 'eighty')} tex={T`${N_} = ${gc(80)}`} />
      <EqSeq x={1370} y={Y[0]} stages={[[T`80`, w(3, 'eighty', 1)], [T`80 = 4 \times {}`, w(3, 'four', 1)], [T`80 = 4 \times ${vc(20)}`, w(3, 'twenty', 1)]]} />
      <Chip x={1770} y={Y[0] - 5} start={w(3, 'yes')} color={OK} size={52}>✓</Chip>
      {/* x = 4 */}
      <Eq x={340} y={Y[2]} start={w(4, 'four')} tex={T`${X_} = 4`} />
      <Eq x={565} y={Y[2]} start={w(4, 'five')} tex={T`${G_} = 5`} />
      <Label x={565} y={Y[2] + 78} center={false} start={w(4, 'five')} size={48} color={C.muted}>20 ÷ 4</Label>
      <Eq x={850} y={Y[2]} start={w(4, 'one')} tex={T`${Y_} = 1`} />
      <Eq x={1085} y={Y[2]} start={w(4, 'five', 1)} tex={T`${N_} = ${gc(5)}`} />
      <EqSeq x={1370} y={Y[2]} stages={[[T`20`, w(4, 'twenty')], [T`20 = 4 \times {}`, w(4, 'four', 1)], [T`20 = 4 \times ${vc(5)}`, w(4, 'five', 2)]]} />
      <Chip x={1770} y={Y[2] - 5} start={w(4, 'yes')} color={OK} size={52}>✓</Chip>
      <Eq x={800} y={715} start={sum} tex={T`${gc(5)} + ${gc(80)} =`} size={88} />
      <Chip x={1240} y={700} start={ans} color={OK} size={84}>85</Chip>
      <Confetti x={1310} y={760} start={ans} seed={8} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Wide: React.FC<{ color: string; start: number; children: React.ReactNode }> = ({ color, start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ background: color, color: '#fff', borderRadius: 22, padding: '8px 34px', fontSize: 60, fontWeight: 900, opacity: ease(f, start, 8) }}>{children}</div>;
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wd(scene, i, p, nth);
  const age = f >= w(2, 'age');
  const row = (y: number, left: React.ReactNode, color: string) => (
    <div style={{ position: 'absolute', left: 340, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900 }}>
      <div style={{ width: 330, display: 'flex', justifyContent: 'flex-end', opacity: ease(f, w(0, 'numbers'), 8) }}>
        <div style={{ background: '#fff', border: `6px solid ${color}`, color, borderRadius: 22, padding: '4px 28px' }}>{left}</div>
      </div>
      <span style={{ opacity: ease(f, w(0, 'as'), 8) }}>=</span>
      <Wide color={VIO} start={w(0, 'gcf')}>GCF</Wide>
      <span style={{ opacity: ease(f, w(0, 'gcf'), 8) }}>×</span>
      <Wide color={AMB} start={w(0, 'partner')}>partner</Wide>
    </div>
  );
  return (
    <>
      {row(140, age ? 'your age' : '18', C.ink)}
      {row(265, <i>n</i>, GRN)}
      <Chip x={960} y={410} center start={w(0, 'clue')} color={AMB} soft size={56}>{'partner × partner: from the clue'}</Chip>
      <Chip x={960} y={550} center start={w(1, 'list')} color={GRN} soft size={56}>List the splits</Chip>
      <Chip x={960} y={670} center start={w(1, 'keep')} color={VIO} soft size={56}>Keep those that share no factor bigger than 1</Chip>
      <SignOff start={w(2, 'bye') - 10} text="Bye for now!" />
    </>
  );
};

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

// YouTube thumbnail (`<slug>-thumb`): the two tiles and the clue. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who’s', 'Next to', <span key="u" style={{ color: RED }}>18?</span>]}>
    <div style={{ background: '#fff', borderRadius: 40, padding: '44px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ display: 'flex', gap: 40 }}>
        <Sq s={220}>18</Sq>
        <Sq s={220} color={GRN} fill>?</Sq>
      </div>
      <div style={{ fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.1 }}>LCM = 3 × GCF</div>
    </div>
  </ThumbFrame>
);
