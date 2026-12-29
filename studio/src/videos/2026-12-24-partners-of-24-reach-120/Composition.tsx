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

export const SLUG = '2026-12-24-partners-of-24-reach-120';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the brought factor
const OK = C.green;
const VIO = C.violet; // m, n
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const GREY = '#b5bccb';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const LCM = T`\mathrm{LCM}`;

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
          <Tex tex={`{}${t}{}`} size={size} color={color} />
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

// ---------- question card, choices ----------
const M_ = vc('m');
const CHOICES = ['4', '6', '8', '10', '16'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mm = <span style={{ color: VIO, fontWeight: 900, fontStyle: 'italic' }}>m</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y, w, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, <>How many positive integers {mm}</>)} have {mk(m2, 'least common multiple with 24')} <span style={{ whiteSpace: 'nowrap' }}>equal to {mk(m3, '120')}?</span>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; start?: number }> = ({ x, y, size = 52, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: C.muted, marginRight: 12 }}>{LET[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number cards ----------
const NCard: React.FC<{ x: number; y: number; w: number; h: number; text: string; size?: number; start: number; bg?: string; fg?: string; border?: string; italic?: boolean }> = ({
  x, y, w, h, text, size = 90, start, bg = '#fff', fg = C.ink, border = '#cfd4e2', italic = false,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 30, background: bg, color: fg, border: `6px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, fontStyle: italic ? 'italic' : 'normal', opacity: ease(f, start, 8), transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
      {text}
    </div>
  );
};
const Arrow: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = C.muted }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <svg width={w} height={60} viewBox="0 0 100 60" style={{ position: 'absolute', left: x, top: y, opacity: p, overflow: 'visible' }}>
      <path d="M4 30 H86 M62 8 L90 30 L62 52" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
/** [24] [?] -> [120]; width 850 × s. */
const Trio: React.FC<{ x: number; y: number; s?: number; a?: number; b?: number; ar?: number; c?: number }> = ({ x, y, s = 1, a = -1000, b = -1000, ar = -1000, c = -1000 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 850, height: 160, transform: `scale(${s})`, transformOrigin: '0 0' }}>
    <NCard x={0} y={0} w={200} h={160} text="24" start={a} />
    <NCard x={230} y={0} w={200} h={160} text="?" start={b} bg="rgba(123,97,255,0.14)" fg={VIO} border={VIO} />
    <Arrow x={455} y={50} w={110} start={ar} />
    <NCard x={590} y={0} w={260} h={160} text="120" start={c} border={OK} />
  </div>
);

// ---------- the wall of 16 suspects ----------
const WALL = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 40, 60, 120];
const NO5 = [1, 2, 3, 4, 6, 8, 12, 24];
const YES5 = [5, 10, 15, 20, 30, 40, 60, 120];
const WY = 345;
type WSt = { bg?: string; fg?: string; border?: string; dim?: number; strike?: number };
const Wall: React.FC<{ y?: number; start?: number; stagger?: number; st?: (v: number) => WSt }> = ({ y = WY, start = -1000, stagger = 0, st = (): WSt => ({}) }) => {
  const f = useCurrentFrame();
  return (
    <>
      {WALL.map((v, i) => {
        const x = 80 + (i % 8) * 220;
        const yy = y + Math.floor(i / 8) * 110;
        const s0 = start + i * stagger;
        if (f < s0) return null;
        const o = st(v);
        const struck = o.strike !== undefined && f >= o.strike;
        return (
          <div key={v}>
            <div style={{ position: 'absolute', left: x, top: yy, width: 190, height: 100, boxSizing: 'border-box', borderRadius: 26, background: o.bg ?? '#fff', color: o.fg ?? C.ink, border: `5px solid ${o.border ?? '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, s0, 6) * (struck ? 0.4 : o.dim ?? 1), transform: `scale(${Math.min(1, pop(f, s0))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.12)' }}>{v}</div>
            {o.strike !== undefined && <Strike x={x + 10} y={yy + 45} w={170} start={o.strike} />}
          </div>
        );
      })}
    </>
  );
};
const PCard: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; faint?: boolean }> = ({ x, y, start, end = INF, tex, faint = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 100, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px ${faint ? 'dashed' : 'solid'} ${faint ? '#cfd4e2' : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (faint ? 0.55 : 1), transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.12)' }}>
      <Tex tex={tex} size={56} />
    </div>
  );
};

/** A dot that slides from (x0, y0) to (x1, y1) between t0 and t1. */
const Slide: React.FC<{ x0: number; y0: number; x1: number; y1: number; appear: number; t0: number; t1: number; children: React.ReactNode; d?: number; size?: number }> = ({ x0, y0, x1, y1, appear, t0, t1, children, d = 100, size = 64 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t0, t1 - t0);
  return <Dot x={x0 + (x1 - x0) * p} y={y0 + (y1 - y0) * p} d={d} start={appear} bg={GRN} fg="#fff" border={GRN} size={size}>{children}</Dot>;
};

/** A slot of the prime-by-prime builder. */
const Slot: React.FC<{ x: number; y: number; w: number; h: number; title: string; start: number; color?: string }> = ({ x, y, w, h, title, start, color = '#cfd4e2' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <Card x={x} y={y} w={w} h={h} color={color} start={start} />
      <Label x={x + w / 2} y={y + 16} start={start + 4} size={52} color={C.muted}>{title}</Label>
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  return (
    <>
      <Trio x={240} y={300} s={1.7} a={wd(scene, 0, 'twenty-four')} b={wd(scene, 0, 'partner')} ar={wd(scene, 0, 'reach')} c={wd(scene, 0, 'one')} />
      <Label x={1380} y={225} start={wd(scene, 0, 'reach')} size={52} color={C.muted}>the target</Label>
      <Chip x={960} y={650} center start={wd(scene, 0, 'who')} color={VIO} size={60}>Who can help?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['four', 'six', 'eight', 'ten', 'sixteen'].map((w) => wd(scene, 3, w));
  return (
    <>
      <QCard y={130} w={1800} m1={wd(scene, 1, 'm')} m2={wd(scene, 2, 'least')} m3={wd(scene, 2, 'one')} />
      <ChoiceRow x={60} y={330} size={56} pulses={pulses} />
      <EqSeq x={100} y={500} size={72} stages={[
        [T`${LCM}(${M_},`, wd(scene, 2, 'm')],
        [T`${LCM}(${M_}, 24)`, wd(scene, 2, 'twenty-four')],
        [T`${LCM}(${M_}, 24) = 120`, wd(scene, 2, 'one')],
      ]} />
    </>
  );
};

// ---------- asked ----------
const kw = (t: string) => <b style={{ fontWeight: 900 }}>{t}</b>;
const TxtSeq: React.FC<{ x: number; y: number; size?: number; stages: [React.ReactNode, number][] }> = ({ x, y, size = 54, stages }) => {
  const f = useCurrentFrame();
  const first = stages[0][1];
  if (f < first) return null;
  let cur = stages[0][0];
  for (const [t, st] of stages) if (f >= st) cur = t;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color: C.ink, opacity: ease(f, first, 10), transform: `translateY(${(1 - ease(f, first, 12)) * 16}px)` }}>{cur}</div>;
};
const Asked: SceneComponent = ({ scene }) => {
  const nine = wd(scene, 1, 'nine');
  const c24 = wd(scene, 1, 'twenty-four');
  const meet = wd(scene, 1, 'seventy-two');
  const X = (v: number) => 330 + (v - 9) * (130 / 9);
  return (
    <>
      <QCard y={130} w={1800} />
      <ChoiceRow x={60} y={308} size={48} />
      <TxtSeq x={100} y={438} stages={[
        [<>{kw('LCM')} = smallest number</>, wd(scene, 0, 'smallest')],
        [<>{kw('LCM')} = smallest number that both</>, wd(scene, 0, 'both')],
        [<>{kw('LCM')} = smallest number that both {mm}</>, wd(scene, 0, 'm')],
        [<>{kw('LCM')} = smallest number that both {mm} and 24</>, wd(scene, 0, 'twenty-four')],
        [<>{kw('LCM')} = smallest number that both {mm} and 24 go into</>, wd(scene, 0, 'go')],
      ]} />
      <Chip x={60} y={540} start={nine} color={VIO} soft size={52}>m = 9</Chip>
      <Chip x={60} y={640} start={c24} color={GRN} soft size={52}>24</Chip>
      {[9, 18, 27, 36, 45, 54, 63].map((v, i) => (
        <Dot key={v} x={X(v)} y={540} d={84} start={nine + 8 + i * 8} border={VIO} size={52}>{v}</Dot>
      ))}
      {[24, 48].map((v, i) => (
        <Dot key={v} x={X(v)} y={640} d={84} start={c24 + 4 + i * 16} border={GRN} size={52}>{v}</Dot>
      ))}
      <Dot x={X(72)} y={540} d={84} start={meet} bg={AMB} fg="#fff" border={AMB} size={52}>72</Dot>
      <Dot x={X(72)} y={640} d={84} start={meet} bg={AMB} fg="#fff" border={AMB} size={52}>72</Dot>
      <Chip x={1380} y={590} start={wd(scene, 1, 'not')} color={RED} soft size={52}>not 120</Chip>
      <Chip x={60} y={745} start={wd(scene, 1, 'nine', 2)} color={RED} size={54}>9 fails</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1240} />
    <ChoiceRow x={60} y={430} size={48} />
    <Trio x={60} y={620} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: list the suspects ----------
const PAIRS = ['1 \\times 120', '2 \\times 60', '3 \\times 40', '4 \\times 30', '5 \\times 24', '6 \\times 20', '8 \\times 15', '10 \\times 12'];
const List: SceneComponent = ({ scene }) => {
  const cues = [wd(scene, 1, 'hundred'), wd(scene, 1, 'sixty'), wd(scene, 1, 'forty'), wd(scene, 2, 'thirty'), wd(scene, 2, 'twenty-four'), wd(scene, 2, 'twenty'), wd(scene, 2, 'fifteen'), wd(scene, 2, 'twelve')];
  const all = wd(scene, 3, 'sixteen');
  const strikes = ['seven', 'nine', 'eleven'].map((w) => wd(scene, 3, w));
  return (
    <>
      <EqSplit x={100} y={135} size={64} parts={[[T`120 =`, wd(scene, 0, 'one')], [T`${M_} \times`, wd(scene, 0, 'm')], [T`\text{something}`, wd(scene, 0, 'multiple')]]} />
      <Chip x={900} y={135} start={wd(scene, 0, 'factor')} color={VIO} soft size={52}>m is a factor of 120</Chip>
      {PAIRS.map((t, i) => (
        <PCard key={t} x={60 + (i % 4) * 455} y={WY + Math.floor(i / 4) * 110} start={cues[i]} end={all} tex={t} />
      ))}
      {[7, 9, 11].map((v, i) => (
        <Dot key={v} x={80 + i * 150} y={590} d={90} start={strikes[i]} bg="#fff" fg={RED} border={RED} size={52}>{v}</Dot>
      ))}
      {[0, 1, 2].map((i) => <Strike key={i} x={80 + i * 150 + 4} y={630} w={i === 2 ? 94 : 82} start={strikes[i] + 8} />)}
      <PCard x={560} y={585} start={wd(scene, 3, 'flip')} tex="12 \times 10" faint />
      <Wall start={all} stagger={1.5} />
      <Chip x={960} y={745} center start={all} color={OK} size={56}>16 suspects</Chip>
    </>
  );
};

const Test: SceneComponent = ({ scene }) => {
  const sc = NO5.map((v, i) => wd(scene, 2, ['one', 'two', 'three', 'four', 'six', 'eight', 'twelve', 'twenty-four'][i]));
  const hl = wd(scene, 1, 'five');
  const slideA = wd(scene, 1, 'come');
  return (
    <>
      <EqSeq x={100} y={140} size={64} stages={[
        [T`24 =`, wd(scene, 0, 'twenty-four')],
        [T`24 = 2`, wd(scene, 0, 'two', 0)],
        [T`24 = 2 \times 2`, wd(scene, 0, 'two', 1)],
        [T`24 = 2 \times 2 \times 2`, wd(scene, 0, 'two', 2)],
        [T`24 = 2 \times 2 \times 2 \times 3`, wd(scene, 0, 'three')],
      ]} />
      <Chip x={820} y={140} start={wd(scene, 0, 'five')} color={RED} soft size={52}>no 5 in 24</Chip>
      <EqSplit x={100} y={235} size={60} parts={[[T`120 =`, wd(scene, 1, 'one')], [T`24 \times`, wd(scene, 1, 'have')], [gc(5), hl]]} />
      <Slide x0={454} y0={235} x1={1430} y1={231} appear={slideA} t0={slideA} t1={slideA + 22} d={86} size={56}>5</Slide>
      <NCard x={1250} y={225} w={160} h={105} text="m" size={64} start={wd(scene, 1, 'must')} bg="rgba(123,97,255,0.14)" fg={VIO} border={VIO} italic />
      <Wall st={(v) => (NO5.includes(v) ? { strike: sc[NO5.indexOf(v)] } : {})} />
      <Chip x={960} y={600} center start={wd(scene, 3, 'least')} color={VIO} soft size={52}>LCM with 24 is just 24</Chip>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const lit = YES5.map((v) => wd(scene, 0, ['five', 'ten', 'fifteen', 'twenty', 'thirty', 'forty', 'sixty', 'one'][YES5.indexOf(v)]));
  const L2 = at(scene, 2);
  const tick = (v: number) => L2 + 112 + YES5.indexOf(v) * 9;
  const eight = wd(scene, 4, 'eight');
  return (
    <>
      <Wall st={(v) => (YES5.includes(v) ? {} : { strike: -1000 })} />
      <Lit lit={lit} tick={tick} />
      <EqSplit x={960} y={620} center size={72} end={L2} parts={[[T`\boxed{24}`, wd(scene, 1, 'twenty-four')], [T`\boxed{${gc(5)}}`, wd(scene, 1, 'five', 1)]]} />
      <EqSplit x={960} y={620} center size={72} parts={[[T`24 \times`, L2 + 2], [T`${gc(5)}`, wd(scene, 2, 'five')], [T`= 120`, wd(scene, 2, 'one')]]} />
      <Label x={960} y={750} start={wd(scene, 3, 'values')} end={eight} size={52} color={C.muted}>How many values of m?</Label>
      <Chip x={620} y={745} center start={eight} color={OK} size={64}>8 values</Chip>
      <Chip x={1220} y={745} center start={wd(scene, 4, 'choice')} color={OK} size={64}>✓ C</Chip>
      <Confetti x={960} y={700} start={eight} seed={8} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};
/** The eight survivors: light up when spoken, turn green when ticked. */
const Lit: React.FC<{ lit: number[]; tick: (v: number) => number }> = ({ lit, tick }) => {
  const f = useCurrentFrame();
  return (
    <>
      {YES5.map((v, i) => {
        const k = WALL.indexOf(v);
        const x = 80 + (k % 8) * 220;
        const y = WY + Math.floor(k / 8) * 110;
        if (f < lit[i]) return null;
        const ticked = f >= tick(v);
        return (
          <div key={v} style={{ position: 'absolute', left: x, top: y, width: 190, height: 100, boxSizing: 'border-box', borderRadius: 26, background: ticked ? OK : VIO, color: '#fff', border: `5px solid ${ticked ? OK : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lit[i]) / 14)))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{v}</div>
        );
      })}
    </>
  );
};

// ---------- solution 2: prime by prime ----------
const SX = [60, 670, 1280];
const SY = 250;
const Sol2: SceneComponent = ({ scene }) => {
  const so = wd(scene, 1, 'so');
  const L5 = at(scene, 5);
  const eight = wd(scene, 5, 'eight');
  const twos = ['zero', 'one', 'two', 'three'].map((w, i) => wd(scene, 2, w, i === 3 ? 1 : 0));
  return (
    <>
      <Chip x={960} y={140} center start={wd(scene, 0, 'build')} end={at(scene, 1)} color={VIO} size={56}>build m prime by prime</Chip>
      <EqSplit x={960} y={135} center size={64} parts={[[T`120 =`, at(scene, 1)], [T`2 \times 2 \times 2`, wd(scene, 1, 'three')], [T`\times 3`, wd(scene, 1, 'three', 1)], [T`\times 5`, wd(scene, 1, 'five')]]} />
      <Slot x={SX[0]} y={SY} w={540} h={370} title="twos" start={so} color={VIO} />
      <Slot x={SX[1]} y={SY} w={540} h={370} title="the 3" start={so + 8} color={AMB} />
      <Slot x={SX[2]} y={SY} w={540} h={370} title="the 5" start={so + 16} color={GRN} />
      {[0, 1, 2, 3].map((k) => (
        <Dot key={k} x={SX[0] + 34 + k * 128} y={SY + 100} d={88} start={twos[k]} bg={VIO} fg="#fff" border={VIO} size={56}>{k}</Dot>
      ))}
      <Chip x={SX[0] + 270} y={SY + 235} center start={wd(scene, 2, 'four')} color={VIO} soft size={54}>4 choices</Chip>
      <Dot x={SX[1] + 130} y={SY + 100} d={100} start={wd(scene, 3, 'it', 0)} bg={AMB} fg="#fff" border={AMB} size={52}>in</Dot>
      <Dot x={SX[1] + 290} y={SY + 100} d={100} start={wd(scene, 3, 'skip')} border={AMB} size={52}>out</Dot>
      <Chip x={SX[1] + 270} y={SY + 235} center start={wd(scene, 3, 'two')} color={AMB} soft size={54}>2 choices</Chip>
      <Dot x={SX[2] + 220} y={SY + 100} d={100} start={wd(scene, 4, 'must')} bg={GRN} fg="#fff" border={GRN} size={52}>in</Dot>
      <Chip x={SX[2] + 270} y={SY + 235} center start={wd(scene, 4, 'one')} color={GRN} soft size={54}>1 choice</Chip>
      <EqSplit x={960} y={660} center size={64} end={L5} parts={[[T`24 =`, wd(scene, 2, 'twenty-four')], [T`2 \times 2 \times 2`, wd(scene, 2, 'three')], [T`\times 3`, wd(scene, 3, 'three')]]} />
      <EqSplit x={960} y={650} center size={80} parts={[[T`4`, L5], [T`\times 2`, wd(scene, 5, 'two')], [T`\times 1`, wd(scene, 5, 'one')], [T`= 8`, eight]]} />
      <Chip x={960} y={775} center start={wd(scene, 6, 'list')} color={VIO} soft size={52}>Long list? Build it prime by prime.</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  // each card stays until the next choice's number is said, so its result can be read
  const E0 = wd(scene, 2, 'sixteen');
  const A0 = wd(scene, 4, 'four');
  const D0 = wd(scene, 5, 'ten');
  const e5 = wd(scene, 3, 'only');
  return (
    <>
      <Win from={0} to={E0}>
        <Card x={40} y={130} w={1840} h={520} />
        <Chip x={90} y={150} start={wd(scene, 0, 'six')} color={RED} size={56}>B · 6</Chip>
        <Label x={90} y={355} center={false} start={wd(scene, 0, 'twos')} size={52} color={C.muted}>twos</Label>
        {[1, 2, 3].map((k, i) => (
          <Dot key={k} x={300 + (i + 1) * 140} y={340} d={100} start={wd(scene, 0, 'three') + i * 8} bg={RED} fg="#fff" border={RED} size={56}>{k}</Dot>
        ))}
        <GhostDot x={300} y={340} start={wd(scene, 0, 'four')} lit={wd(scene, 1, 'zero')} />
        <Chip x={300} y={500} start={wd(scene, 0, 'choices')} color={RED} soft size={54}>3 choices</Chip>
        <Strike x={300} y={546} w={290} start={wd(scene, 0, 'four')} />
        <Chip x={720} y={500} start={wd(scene, 0, 'four') + 10} color={OK} size={54}>4 choices</Chip>
        <Eq x={1100} y={345} start={wd(scene, 1, 'fifteen')} tex={T`15 = 3 \times 5`} size={64} />
        <Chip x={1100} y={460} start={wd(scene, 1, 'works')} color={OK} size={54}>✓ works</Chip>
      </Win>
      <Win from={E0} to={A0}>
        <Card x={40} y={130} w={1840} h={520} />
        <Chip x={90} y={150} start={wd(scene, 2, 'sixteen')} color={RED} size={56}>E · 16</Chip>
        <Wall y={258} start={wd(scene, 2, 'every')} stagger={2} st={(v) => ({ bg: '#fdecec', border: RED, fg: RED, ...(v === 3 ? { strike: e5 } : {}) })} />
        <Chip x={90} y={500} start={wd(scene, 2, 'even')} color={RED} soft size={52}>5 optional?</Chip>
        <EqSeq x={760} y={500} size={60} stages={[
          [T`${LCM}(3, 24)`, wd(scene, 3, 'twenty-four')],
          [T`${LCM}(3, 24) = 24 \neq 120`, wd(scene, 3, 'twenty-four', 1)],
        ]} />
      </Win>
      <Win from={A0} to={D0}>
        <Card x={40} y={130} w={1840} h={520} />
        <Chip x={90} y={150} start={wd(scene, 4, 'four')} color={RED} size={56}>A · 4</Chip>
        <Label x={90} y={355} center={false} start={wd(scene, 4, 'counted')} size={52} color={C.muted}>twos</Label>
        {[0, 1, 2, 3].map((k) => (
          <Dot key={k} x={250 + k * 130} y={340} d={100} start={wd(scene, 4, 'choices') + k * 8} bg={RED} fg="#fff" border={RED} size={56}>{k}</Dot>
        ))}
        <Box x={900} y={320} w={420} h={130} start={wd(scene, 4, 'forgot')} />
        <Label x={1110} y={355} start={wd(scene, 4, 'forgot')} size={56} color={RED}>the 3</Label>
        <Strike x={1010} y={390} w={200} start={wd(scene, 4, 'forgot') + 12} />
      </Win>
      <Win from={D0}>
        <Card x={40} y={130} w={1840} h={520} />
        <Chip x={90} y={150} start={wd(scene, 5, 'ten')} color={RED} size={56}>D · 10</Chip>
        {Array.from({ length: 10 }, (_, i) => (
          <Slot10 key={i} i={i} box={wd(scene, 5, 'ten') + i * 2} fill={wd(scene, 5, 'eight') + i * 5} qs={wd(scene, 5, 'too')} />
        ))}
        <Label x={960} y={480} start={wd(scene, 5, 'five')} size={54} color={RED}>only 8 factors have a 5</Label>
      </Win>
    </>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `5px dashed ${RED}`, opacity: ease(f, start, 8) }} />;
};
const Slot10: React.FC<{ i: number; box: number; fill: number; qs: number }> = ({ i, box, fill, qs }) => {
  const f = useCurrentFrame();
  if (f < box) return null;
  const x = 70 + i * 180;
  const filled = i < 8 && f >= fill;
  return (
    <div style={{ position: 'absolute', left: x, top: 310, width: 160, height: 100, boxSizing: 'border-box', borderRadius: 24, background: filled ? RED : '#fff', color: filled ? '#fff' : RED, border: `5px ${filled ? 'solid' : 'dashed'} ${filled ? RED : i < 8 ? '#cfd4e2' : RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, box, 8), transform: filled ? `scale(${Math.min(1.1, pop(f, fill))})` : undefined }}>
      {filled ? YES5[i] : i >= 8 && f >= qs ? '?' : ''}
    </div>
  );
};
const GhostDot: React.FC<{ x: number; y: number; start: number; lit: number }> = ({ x, y, start, lit }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= lit;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 50, border: `5px ${on ? 'solid' : 'dashed'} ${on ? OK : RED}`, background: on ? OK : '#fff', color: on ? '#fff' : RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 8) }}>
      {on ? 0 : '?'}
    </div>
  );
};

// ---------- variant ----------
const N2 = vc('n');
const VarCard: React.FC<{ scene: Scene; frozen?: boolean }> = ({ scene, frozen = false }) => {
  const s = (i: number, w: string) => (frozen ? -1000 : wd(scene, i, w));
  return (
    <>
      <Chip x={60} y={140} start={frozen ? -1000 : 0} color={GRN} size={56}>Your turn!</Chip>
      <EqSeq x={100} y={320} size={72} stages={[
        [T`${LCM}(`, s(0, 'least')],
        [T`${LCM}(${N2},`, s(0, 'n')],
        [T`${LCM}(${N2}, 20)`, s(0, 'twenty')],
        [T`${LCM}(${N2}, 20) = 140`, s(0, 'one')],
      ]} />
      <Chip x={100} y={500} start={s(1, 'how')} color={GRN} soft size={56}>How many positive integers n?</Chip>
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
  const L5 = at(scene, 5);
  const six = wd(scene, 4, 'six');
  const bring = wd(scene, 1, 'bring');
  const VX = [60, 700, 1240];
  const VY = 358;
  const nums = [7, 14, 28, 35, 70, 140];
  const nc = ['seven', 'fourteen', 'twenty-eight', 'thirty-five', 'seventy', 'one'].map((w) => wd(scene, 5, w));
  return (
    <>
      <EqSplit x={100} y={135} size={64} parts={[[T`140 =`, wd(scene, 0, 'forty')], [T`2 \times 2`, wd(scene, 0, 'twos', 0)], [T`\times 5`, wd(scene, 0, 'five', 0)], [T`\times 7`, wd(scene, 0, 'seven')]]} />
      <EqSplit x={100} y={235} size={64} parts={[[T`20 =`, wd(scene, 0, 'twenty')], [T`2 \times 2`, wd(scene, 0, 'twos', 1)], [T`\times 5`, wd(scene, 0, 'five', 1)]]} />
      <Slide x0={715} y0={138} x1={1180} y1={238} appear={wd(scene, 1, 'seven')} t0={bring} t1={bring + 20} d={86} size={56}>7</Slide>
      <NCard x={1010} y={225} w={140} h={110} text="n" size={64} start={wd(scene, 1, 'n')} bg="rgba(123,97,255,0.14)" fg={VIO} border={VIO} italic />
      <Win from={0} to={L5}>
        <Slot x={VX[0]} y={VY} w={600} h={340} title="twos" start={wd(scene, 2, 'there')} color={VIO} />
        <Slot x={VX[1]} y={VY} w={500} h={340} title="the 5" start={wd(scene, 2, 'the')} color={GRN} />
        <Slot x={VX[2]} y={VY} w={440} h={340} title="the 7" start={wd(scene, 3, 'one')} color={AMB} />
        {[0, 1, 2].map((k) => (
          <Dot key={k} x={VX[0] + 126 + k * 130} y={VY + 90} d={88} start={wd(scene, 2, ['zero', 'one', 'two'][k])} bg={VIO} fg="#fff" border={VIO} size={56}>{k}</Dot>
        ))}
        <Chip x={VX[0] + 300} y={VY + 220} center start={wd(scene, 2, 'three')} color={VIO} soft size={54}>3 choices</Chip>
        <Dot x={VX[1] + 110} y={VY + 90} d={100} start={wd(scene, 2, 'in')} bg={GRN} fg="#fff" border={GRN} size={52}>in</Dot>
        <Dot x={VX[1] + 270} y={VY + 90} d={100} start={wd(scene, 2, 'out')} border={GRN} size={52}>out</Dot>
        <Chip x={VX[1] + 250} y={VY + 220} center start={wd(scene, 2, 'two', 1)} color={GRN} soft size={54}>2 choices</Chip>
        <Dot x={VX[2] + 170} y={VY + 90} d={100} start={wd(scene, 3, 'one')} bg={AMB} fg="#fff" border={AMB} size={52}>in</Dot>
        <Chip x={VX[2] + 220} y={VY + 220} center start={wd(scene, 3, 'one')} color={AMB} soft size={54}>1 choice</Chip>
      </Win>
      <EqSplit x={700} y={730} center size={80} parts={[[T`3`, wd(scene, 3, 'three')], [T`\times 2`, wd(scene, 3, 'two')], [T`\times 1`, wd(scene, 3, 'one')]]} />
      <Chip x={1450} y={735} center start={six} color={OK} size={64}>6 values</Chip>
      <Confetti x={1450} y={700} start={six} seed={6} />
      {nums.map((v, i) => (
        <Dot key={v} x={150 + i * 290} y={450} d={130} start={nc[i]} bg={VIO} fg="#fff" border={VIO} size={60}>{v}</Dot>
      ))}
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const RX = [60, 680, 1300];
  const st = [wd(scene, 0, 'primes'), wd(scene, 0, 'set'), wd(scene, 0, 'limits')];
  const yours = wd(scene, 1, 'yours');
  return (
    <>
      <Eq x={960} y={140} center start={wd(scene, 0, 'least')} tex={T`${LCM}(${M_}, 24) = 120`} size={80} />
      {RX.map((x, i) => <Slot key={i} x={x} y={300} w={560} h={250} title={['twos', 'the 3', 'the 5'][i]} start={st[i]} color={[VIO, AMB, GRN][i]} />)}
      <Label x={RX[0] + 280} y={405} start={st[0] + 6} size={60}>0 to 3</Label>
      <Label x={RX[1] + 280} y={405} start={st[1] + 6} size={60}>in or out</Label>
      <Label x={RX[2] + 280} y={405} start={st[2] + 6} end={yours + 14} size={60} color={RED}>?</Label>
      <Slide x0={RX[2] + 230} y0={640} x1={RX[2] + 230} y1={400} appear={wd(scene, 1, 'missing')} t0={yours} t1={yours + 18}>5</Slide>
            <SignOff start={at(scene, 2, 0.6)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': List,
  'sol1-test': Test,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): card 24, a "?" card, an arrow to the sign 120. No m values, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['24 Needs', 'a Partner']}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, zoom: 0.78 }}>
      {[['24', '#fff', C.ink, '#cfd4e2'], ['?', 'rgba(123,97,255,0.14)', VIO, VIO]].map(([t, bg, fg, bd]) => (
        <div key={t} style={{ width: 190, height: 220, boxSizing: 'border-box', borderRadius: 36, background: bg, color: fg, border: `8px solid ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 116, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>{t}</div>
      ))}
      <svg width={110} height={70} viewBox="0 0 100 60"><path d="M4 30 H86 M62 8 L90 30 L62 52" fill="none" stroke={C.muted} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ width: 290, height: 220, boxSizing: 'border-box', borderRadius: 36, background: '#fff', color: C.ink, border: `8px solid ${OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 116, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>120</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void MET;
void GREY;
