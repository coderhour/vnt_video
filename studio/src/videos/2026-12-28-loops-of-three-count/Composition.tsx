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

export const SLUG = '2026-12-28-loops-of-three-count';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.14)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const LINE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). `skip` = which word of the phrase, `nth` = which occurrence. Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const KK = vc('K');
const W = (t: string) => <span>{t}</span>;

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

/** Right-aligned maths: the text ends at x. */
const EqR: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number }> = ({ x, y, start, end = INF, tex, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 900, top: y, width: 900, textAlign: 'right', whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`; after `dimAt` it stays at 45%. */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - 0.55 * ease(f, dimAt, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, opacity: 1 - ease(f, end - 8, 8), boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A bracket spanning x1..x2 at height y (ticks point to the cells), label on the far side. */
const Br: React.FC<{ x1: number; x2: number; y: number; label: React.ReactNode; start: number; end?: number; color?: string; above?: boolean; dashed?: boolean; size?: number; lc?: string }> = ({
  x1, x2, y, label, start, end = INF, color = VIO, above = false, dashed = false, size = 48, lc,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const w = (x2 - x1) * p;
  const tick = above ? { top: y, height: 20 } : { top: y - 14, height: 20 };
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7), pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: x1, top: y, width: w, height: 0, borderTop: `7px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: x1, width: 7, background: color, borderRadius: 3, ...tick, top: above ? y : y - 14 }} />
      <div style={{ position: 'absolute', left: x1 + w - 7, width: 7, background: color, borderRadius: 3, ...tick, top: above ? y : y - 14 }} />
      <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 420, width: 840, textAlign: 'center', top: above ? y - 66 : y + 14, fontSize: size, fontWeight: 900, color: lc ?? color, whiteSpace: 'nowrap', opacity: ease(f, start + 6, 8) }}>{label}</div>
    </div>
  );
};

type Cl = { t: string; s: number; grey?: boolean; dashed?: boolean; color?: string; ghost?: boolean };
/** A row of digit cells; each appears at its own frame. */
const Cells: React.FC<{ x: number; y: number; items: Cl[]; w?: number; h?: number; gap?: number; size?: number; end?: number }> = ({ x, y, items, w = 100, h = 90, gap = 10, size = 60, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {items.map((c, i) => {
        if (f < c.s) return null;
        const p = pop(f, c.s);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
            background: c.grey ? '#f1f2f6' : c.ghost ? 'transparent' : '#fff', color: c.color ?? (c.grey || c.ghost ? MET : C.ink), border: c.ghost ? 'none' : `5px ${c.dashed ? 'dashed' : 'solid'} ${c.grey ? '#b5bbca' : LINE}`,
            transform: `scale(${Math.min(1, p)})`, opacity: ease(f, c.s, 6) * (1 - ease(f, end - 7, 7)) * (c.ghost ? 0.5 : 1) }}>
            {c.t}
          </div>
        );
      })}
    </>
  );
};
const cx = (x: number, i: number, w = 100, gap = 10) => x + i * (w + gap);
const KBox: React.FC<{ x: number; y: number; start: number; end?: number; label?: boolean; scale?: number }> = ({ x, y, start, end = INF, label = true, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 220, height: 110, boxSizing: 'border-box', transformOrigin: '0 0', transform: `scale(${p * scale})`, opacity: 1 - ease(f, end - 8, 8), background: VT, border: `8px solid ${VIO}`, borderRadius: 24, display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center' }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ width: 52, height: 64, background: '#fff', borderRadius: 12, border: `3px solid ${LINE}` }} />)}
      {label && <div style={{ position: 'absolute', left: 0, width: 220, top: -64, textAlign: 'center', fontSize: 52, fontWeight: 900, fontStyle: 'italic', color: VIO }}>K</div>}
    </div>
  );
};

// ---------- question card, choices, divisor chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many positive integers <Tex tex="n" size={sz} /> {mk(m1, <>with no factor <Tex tex="2" size={sz} /> or <Tex tex="5" size={sz} /></>)} does <Tex tex={T`\dfrac{1}{n}`} size={sz} /> have a {mk(m2, <>shortest repeating block of exactly <Tex tex="3" size={sz} /> digits</>)}?
    </div>
  );
};
const CHOICES = ['2', '4', '5', '6', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; hit?: number; start?: number }> = ({ x, y, size, pulses = [], hit = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const g = i === 2 && f >= hit;
        return (
          <div key={i} style={{ position: 'relative', background: g ? OK : C.card, color: g ? '#fff' : C.ink, border: `4px solid ${g ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p + (g ? 0.1 * Math.min(1, pop(f, hit)) : 0)})` }}>
            <span style={{ color: g ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{g ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

type Chp = { t: string; s: number; strike?: number; green?: number; tag?: [string, number] };
const cwOf = (t: string) => t.length * 34 + 64;
/** A row of divisor chips: each pops at s, can be struck red or lit green, and can carry a small grey tag underneath. */
const DivRow: React.FC<{ x0: number; step: number; y: number; chips: Chp[]; from?: number; to?: number }> = ({ x0, step, y, chips, from = -INF, to = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ opacity: 1 - ease(f, to - 8, 8) }}>
      {chips.map((c, k) => {
        if (f < c.s) return null;
        const g = c.green !== undefined && f >= c.green;
        const st = c.strike !== undefined && f >= c.strike;
        const x = x0 + step * k;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, c.s, 6), transform: `scale(${Math.min(1, pop(f, c.s))})`, background: g ? OK : '#fff', color: g ? '#fff' : st ? RED : C.ink,
              border: `5px solid ${g ? OK : st ? RED : LINE}`, borderRadius: 999, padding: '4px 26px', fontSize: 60, fontWeight: 900, boxShadow: g ? `0 0 ${14 + 12 * Math.sin(f / 5)}px ${OK}` : '0 4px 14px rgba(30,40,80,0.10)' }}>
              {c.t}
              {st && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${ease(f, c.strike!, 12) * 100}% + 12px)`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
            </div>
            {c.tag && f >= c.tag[1] && (
              <div style={{ position: 'absolute', left: x + cwOf(c.t) / 2 - 150, width: 300, textAlign: 'center', top: y + 92, fontSize: 48, fontWeight: 900, color: MET, opacity: ease(f, c.tag[1], 8) }}>{c.tag[0]}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const ctr = (x0: number, step: number, k: number, t: string) => x0 + step * k + cwOf(t) / 2;
const D8 = ['1', '3', '9', '27', '37', '111', '333', '999'];
const X8 = 260, S8 = 200, Y8 = 420;

/** The "1/n = 0. [?][?][?]" figure. */
const Fig3: React.FC<{ x: number; y: number; start?: number; bracket?: number }> = ({ x, y, start = 0, bracket = start }) => (
  <>
    <EqSplit x={x} y={y} size={72} parts={[[T`\dfrac{1}{n} = 0.`, start]]} />
    <Cells x={x + 275} y={y + 43} items={[0, 1, 2].map((i) => ({ t: '?', s: start + i * 5, dashed: true, grey: true }))} w={110} gap={20} size={60} />
    <Br x1={x + 275} x2={x + 275 + 3 * 130 - 20} y={y + 163} label="3 digits" start={bracket} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const dg = ['1', '4', '2', '8', '5', '7', '1', '4', '2', '8', '5', '7'];
  const X = 425;
  const six = wf(scene, 0, 'six');
  const ex = wf(scene, 0, 'exactly');
  return (
    <>
      <EqSplit x={110} y={185} size={80} parts={[[T`\dfrac{1}{7} = 0.`, 0]]} />
      <Cells x={X} y={235} items={dg.map((t, i) => ({ t, s: 8 + i * 6 }))} w={90} gap={10} />
      <Br x1={X} x2={X + 6 * 100 - 10} y={345} label="6 digits" start={six} />
      <EqSplit x={110} y={480} size={80} parts={[[T`\dfrac{1}{n} = 0.`, wf(scene, 0, 'which')]]} />
      <Cells x={X} y={530} items={[0, 1, 2].map((i) => ({ t: '?', s: wf(scene, 0, 'which') + i * 5, grey: true, dashed: true }))} w={90} gap={10} />
      <Br x1={X} x2={X + 3 * 100 - 10} y={640} label="3 digits" start={ex} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['two', 'four', 'five', 'six', 'eight'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard y={150} w={1800} sz={58} m1={wf(scene, 1, 'no factor')} m2={wf(scene, 2, 'shortest')} />
      <ChoiceRow x={120} y={500} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const X = 365, Y = 600;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const d1 = ['1', '4', '2', '8', '5', '7'].map((t, k) => ({ t, s: w(0, 'one four two eight five seven', k) }));
  const d2 = ['1', '4', '2', '8', '5', '7'].map((t, k) => ({ t, s: w(1, 'twelve') + 4 + k * 5, grey: true }));
  const six = w(2, 'sixes');
  const f6: Cl[] = [
    { t: '1', s: w(2, 'point one', 1), grey: true, dashed: true },
    { t: '6', s: six + 2 }, { t: '6', s: six + 12 }, { t: '6', s: six + 22 }, { t: '…', s: six + 32, ghost: true },
  ];
  return (
    <>
      <QCard w={1800} sz={46} y={140} />
      <ChoiceRow x={60} y={385} size={46} />
      <Win from={0} to={L3}>
        <EqSplit x={110} y={Y - 34} size={64} parts={[[T`\dfrac{1}{7} = 0.`, w(0, 'one over seven')]]} />
        <Cells x={X} y={Y} items={[...d1, ...d2]} w={90} gap={10} />
        <Br x1={X} x2={X + 6 * 100 - 10} y={Y + 110} label="6 digits" start={w(0, 'six')} end={w(1, 'shortest')} />
        <Br x1={X} x2={X + 6 * 100 - 10} y={Y + 110} label="shortest: 6 digits" start={w(1, 'shortest')} color={OK} />
        <Br x1={X} x2={X + 12 * 100 - 10} y={Y - 12} above dashed label="12 digits" start={w(1, 'twelve')} color={MET} />
        <Strike x={X + 595 - 110} y={Y - 46} w={220} start={w(1, 'only')} color={RED} />
      </Win>
      {/* L3: why no 2 or 5 */}
      <Win from={L3} to={L4}>
        <Chip x={100} y={505} start={w(2, 'two')} color={VIO} soft size={56}>2</Chip>
        <Chip x={230} y={505} start={w(2, 'five')} color={VIO} soft size={56}>5</Chip>
        <Label x={380} y={513} center={false} start={w(2, 'delay')} size={56} color={VIO} weight={900}>delay the start</Label>
        <EqSplit x={160} y={650} size={64} parts={[[T`\dfrac{1}{6} =`, w(2, 'one over six')], [T`0.`, w(2, 'zero point')]]} />
        <Cells x={400} y={682} items={f6} w={100} gap={10} />
        <Label x={450} y={616} start={w(2, 'point one', 1)} size={48} color={AMB}>late start</Label>
      </Win>
      {/* L4: the block starts right after the point */}
      <Win from={L4}>
        <EqSplit x={160} y={571} size={64} parts={[[T`\dfrac{1}{n} = 0.`, L4]]} />
        <Cells x={410} y={605} items={[0, 1, 2].map((i) => ({ t: '', s: L4 + i * 5, grey: true, dashed: true }))} w={100} gap={10} />
        <Label x={438} y={710} center={false} start={w(3, 'right after')} size={52} color={OK} weight={900}>↑ block starts here</Label>
      </Win>
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={140} />
    <ChoiceRow x={60} y={460} size={46} />
    <Fig3 x={80} y={575} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Nines: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const f = useCurrentFrame();
  const AY = 300, BY = 500, P = 880, BW = 250;
  const kS = [wf(scene, 0, 'block called k', 2), wf(scene, 0, 'where k', 1), wf(scene, 0, 'three digits')];
  const bS = wf(scene, 1, 'thousand');
  const slideS = wf(scene, 1, 'jumps');
  const sl = ease(f, slideS, 30);
  const cancel = wf(scene, 2, 'cancel');
  const aBoxX = [900, 1150, 1400];
  const bX = (j: number) => 900 + j * BW - BW * sl;
  return (
    <>
      <Win from={0} to={L4}>
        <EqR x={812} y={AY - 14} start={wf(scene, 0, 'one over n')} tex={T`\dfrac{1}{n} =`} />
        <div style={{ position: 'absolute', left: P - 52, top: AY + 20, fontSize: 64, fontWeight: 900, opacity: ease(f, wf(scene, 0, 'decimal'), 8) }}>0.</div>
        {aBoxX.map((x, i) => <KBox key={i} x={x} y={AY} start={kS[i]} />)}
        <Label x={1650} y={AY + 20} center={false} size={64} start={kS[2]}>…</Label>
        <EqR x={640} y={BY - 14} start={bS} tex={sl < 1 ? T`1000 \times \dfrac{1}{n} \phantom{{}={}}` : T`1000 \times \dfrac{1}{n} =`} />
        <div style={{ position: 'absolute', left: P - 52, top: BY + 20, fontSize: 64, fontWeight: 900, opacity: f >= bS ? ease(f, bS, 8) * (1 - ease(f, slideS, 8)) : 0 }}>0</div>
        <div style={{ position: 'absolute', left: P - 4, top: BY + 20, fontSize: 64, fontWeight: 900, opacity: ease(f, bS, 8) }}>.</div>
        {[0, 1, 2, 3].map((j) => <KBox key={j} x={bX(j)} y={BY} start={bS} />)}
        <Strike x={890} y={AY + 58} w={830} start={cancel} />
        <Strike x={890} y={BY + 58} w={830} start={cancel} />
        <Label x={1650} y={BY + 20} center={false} size={64} start={slideS + 30}>…</Label>
      </Win>
      <EqR x={960} y={676} start={wf(scene, 2, 'nine hundred ninety nine')} end={L4} tex={T`\dfrac{999}{n} =`} />
      <KBox x={975} y={702} start={wf(scene, 2, 'equals k')} end={L4} label={false} />
      <Label x={1215} y={720} center={false} size={60} color={VIO} start={wf(scene, 2, 'equals k')} end={L4}><i>= K</i></Label>
      <EqSplit x={960} y={290} center size={110} parts={[[T`n \times ${KK} =`, wf(scene, 3, 'n times k')], [T`999`, wf(scene, 3, 'nine hundred ninety nine')]]} />
      <Chip x={960} y={520} center start={wf(scene, 3, 'divide')} color={VIO} size={72}><span><i>n</i> divides 999</span></Chip>
      <div style={{ display: 'none' }}>{L2}{L3}</div>
    </>
  );
};

const Divisors: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const ds = [wf(scene, 1, 'one'), wf(scene, 1, 'three'), wf(scene, 1, 'nine'), wf(scene, 1, 'twenty seven'), wf(scene, 1, 'thirty seven'), wf(scene, 1, 'one hundred eleven'), wf(scene, 1, 'three hundred thirty three'), wf(scene, 1, 'nine hundred ninety nine')];
  return (
    <>
      <EqSplit x={960} y={200} center size={96} parts={[[T`999 =`, wf(scene, 0, 'nine hundred ninety nine')], [T`27`, wf(scene, 0, 'twenty seven')], [T`\times 37`, wf(scene, 0, 'thirty seven', 0, -12)]]} />
      <DivRow x0={X8} step={S8} y={Y8} chips={D8.map((t, k) => ({ t, s: ds[k] }))} />
      <EqSplit x={960} y={615} center size={72} parts={[[T`n \times ${KK} = `, wf(scene, 2, 'n times k')], [T`999`, wf(scene, 2, 'nine hundred ninety nine')], [T`\;\Longleftrightarrow\;`, wf(scene, 2, 'then')], [T`\dfrac{1}{n} = 0.\overline{${KK}}`, wf(scene, 2, 'one over n')]]} />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

const Cross: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const TX = 365, TY = 640;
  const rep = w(1, 'repeating');
  const ones: Cl[] = [w(1, 'zero point one one one', 2), w(1, 'zero point one one one', 3), w(1, 'zero point one one one', 4), rep, rep + 8, rep + 16].map((s) => ({ t: '1', s }));
  const chips: Chp[] = D8.map((t, k) => ({ t, s: -50 }));
  chips[2].tag = ['1 digit', w(2, 'one digit')];
  chips[1].strike = w(4, 'three');
  chips[2].strike = w(4, 'nine');
  chips[0].strike = w(4, 'out one', 1);
  return (
    <>
      <DivRow x0={X8} step={S8} y={Y8} chips={chips} />
      <Label x={960} y={320} start={w(0, 'short')} end={L3} size={64} color={VIO} weight={900}>is each block the shortest?</Label>
      <Win from={L2} to={L4}>
        <EqSplit x={110} y={TY - 34} size={64} parts={[[T`\dfrac{1}{9} =`, w(1, 'one over nine')], [T`0.`, w(1, 'zero point')]]} />
        <Cells x={TX} y={TY} items={ones} w={90} gap={10} />
        <Br x1={TX} x2={TX + 3 * 100 - 10} y={TY + 110} label="111" start={rep} end={w(2, 'just')} color={MET} />
        <Br x1={TX} x2={TX + 90} y={TY + 110} label="1 digit" start={w(2, 'just')} color={OK} />
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={700} y={610} center size={64} parts={[[T`10 \times \dfrac{1}{n} - \dfrac{1}{n} =`, w(3, 'ten')], [T`\dfrac{9}{n}`, w(3, 'one digit')]]} />
        <Chip x={1330} y={650} center start={w(3, 'divides')} color={VIO} size={60}><span><i>n</i> divides 9</span></Chip>
      </Win>
      <Win from={L5} to={L6}>
        <Eq x={960} y={620} center start={w(4, 'one over one')} tex={T`\dfrac{1}{1} = 1`} size={72} />
      </Win>
      <Win from={L6}>
        <Cells x={1000} y={540} items={[0, 1, 2].map((i) => ({ t: '', s: L6, dashed: true, grey: true }))} w={110} gap={20} />
        <Br x1={1000} x2={1000 + 2 * 130 - 20} y={665} label="2 digits" start={w(5, 'two digit')} color={GRN} />
        <Label x={1400} y={548} center={false} start={w(5, 'evenly')} size={52} color={AMB} weight={900}>← 1 box left over</Label>
        <Chip x={600} y={640} center start={w(5, 'nothing')} color={VIO} soft size={52}>no 2-digit blocks</Chip>
      </Win>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const gs = [w(0, 'twenty seven'), w(0, 'thirty seven'), w(0, 'one hundred eleven'), w(0, 'three hundred thirty three'), w(0, 'nine hundred ninety nine')];
  const chips: Chp[] = D8.map((t, k) => ({ t, s: -50, strike: k < 3 ? -50 : undefined, green: k >= 3 ? gs[k - 3] : undefined }));
  const blk = [['037', w(1, 'zero three seven')], ['027', w(1, 'zero two seven')], ['009', w(2, 'zero zero nine')], ['003', w(2, 'zero zero three')], ['001', w(2, 'zero zero one')]] as [string, number][];
  const Y = 430;
  return (
    <>
      <ChoiceRow x={120} y={160} size={56} hit={L4} />
      <DivRow x0={X8} step={S8} y={Y} chips={chips} />
      {blk.map(([b, s], i) => (
        <Eq key={b} x={ctr(X8, S8, i + 3, D8[i + 3])} y={Y + 110} center start={s} tex={T`0.\overline{${b}}`} size={56} />
      ))}
      <Label x={620} y={655} start={w(3, 'values')} end={L4} size={72} weight={900} color={VIO}>? values</Label>
      <Badge x={620} y={705} value="5" start={L4} />
      <Label x={800} y={660} center={false} start={w(4, 'choice')} size={72} color={OK} weight={900}>Choice C</Label>
      <Confetti x={460} y={190} start={L4} seed={5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const Rungs: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const pulse = (s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 24)));
  const pr = [w(1, 'remainder'), w(1, 'write a zero'), w(1, 'divide')];
  const labs = ['remainder', 'write a 0', 'divide'];
  const xs = [330, 920, 1500];
  const loopS = w(1, 'back to one');
  const lp = ease(f, loopS, 26);
  const rec = pr[0];
  const loop = (x1: number, x2: number, y: number, s: number, col: string) => {
    const p = ease(f, s, 26);
    return (
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${x2} ${y} C ${x2} ${y + 130}, ${x1} ${y + 130}, ${x1} ${y}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {p > 0.95 && <polygon points={`${x1},${y - 6} ${x1 - 18},${y + 24} ${x1 + 18},${y + 24}`} fill={col} />}
      </svg>
    );
  };
  const box = (x: number, t: string, s: number, col = LINE, bg = '#fff', fg: string = C.ink) => (
    <div key={t + x} style={{ position: 'absolute', left: x, top: 420, transform: `translateX(-50%) scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6), whiteSpace: 'nowrap', background: bg, color: fg, border: `5px solid ${col}`, borderRadius: 20, padding: '4px 30px', fontSize: 60, fontWeight: 900 }}>{t}</div>
  );
  const x4 = [300, 700, 1100, 1500];
  const s4 = [w(2, 'turn one', 1), w(2, 'steps') , w(2, 'steps', 0, 12), w(2, 'thousand')];
  const hit = w(2, 'leaves');
  return (
    <>
      <Win from={0} to={L2}>
        <Chip x={420} y={420} start={w(0, 'one over n')} color={VIO} size={64}>1 ÷ <i style={{ margin: '0 8px' }}>n</i></Chip>
        <Label x={1200} y={430} start={w(0, 'remainders')} size={60} color={GRN} weight={900}>watch only the remainders</Label>
      </Win>
      <Win from={L2} to={L3}>
        {labs.map((l, i) => (
          <div key={l} style={{ position: 'absolute', left: xs[i], top: 400, transform: `translateX(-50%) scale(${1 + 0.1 * pulse(pr[i])})`, opacity: ease(f, rec, 10), whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${pulse(pr[i]) > 0.05 ? VIO : LINE}`, borderRadius: 20, padding: '4px 30px', fontSize: 56, fontWeight: 900 }}>{l}</div>
        ))}
        {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: (xs[i] + xs[i + 1]) / 2 - 30, top: 405, fontSize: 60, fontWeight: 900, color: MET, opacity: ease(f, rec, 10) }}>→</div>)}
        {loop(xs[0], xs[2], 482, loopS, OK)}
        <Label x={960} y={625} start={loopS} size={56} color={OK} weight={900}>back to 1 → digits start over</Label>
        <div style={{ display: 'none' }}>{lp}</div>
      </Win>
      <Win from={L3} to={L4}>
        <Label x={960} y={320} start={s4[1]} size={52} color={MET} weight={800}>(remainders when dividing by n)</Label>
        {box(x4[0], '1', s4[0])}
        {[1, 2, 3].map((k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: (x4[k - 1] + x4[k]) / 2 - 60, top: 428, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: MET, opacity: ease(f, s4[k], 8) }}>×10</div>
            {box(x4[k], ['', '10', '100', '1000'][k], s4[k] + 4, LINE, '#fff')}
          </div>
        ))}
        {loop(x4[0], x4[3], 510, hit, OK)}
        <Label x={960} y={612} start={hit} size={60} color={OK} weight={900}>1000 leaves 1</Label>
        <Chip x={960} y={705} center start={w(2, 'divides')} color={VIO} size={64}><span><i>n</i> divides 999</span></Chip>
      </Win>
      <Win from={L4}>
        {box(300, '1', L4)}
        <div style={{ position: 'absolute', left: 440, top: 428, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: MET, opacity: ease(f, w(3, 'ten'), 8) }}>×10</div>
        {box(700, '10', w(3, 'ten') + 4)}
        {loop(300, 700, 510, w(3, 'leaves'), AMB)}
        <Label x={500} y={612} start={w(3, 'leaves')} size={60} color={AMB} weight={900}>10 leaves 1: too short</Label>
        <Chip x={500} y={705} center start={w(3, 'divides')} color={VIO} size={64}><span><i>n</i> divides 9</span></Chip>
      </Win>
    </>
  );
};

const Grid: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CX = (c: number) => 640 + 280 * c, CY = (r: number) => 400 + 150 * r;
  const heads: [string, number][] = [[T`\text{no } 3\text{s}`, w(1, 'no')], [T`3`, w(1, 'one')], [T`3 \times 3`, w(1, 'two')], [T`3 \times 3 \times 3`, w(1, 'all')]];
  const vals = [['1', '3', '9', '27'], ['37', '111', '333', '999']];
  const fill = w(2, 'divisors');
  const sS = [w(4, 'have one', 1), w(4, 'three'), w(4, 'nine'), 0];
  return (
    <>
      <EqSplit x={110} y={135} size={64} parts={[[T`27 = 3 \times 3 \times 3`, w(0, 'twenty seven')]]} />
      <Chip x={1000} y={140} start={w(0, 'prime')} color={VIO} soft size={52}>37 is prime</Chip>
      {heads.map(([t, s], c) => <Eq key={c} x={CX(c)} y={244} center start={s} tex={t} size={56} />)}
      <Label x={1755} y={250} start={w(1, 'four')} size={48} color={VIO} weight={900}>4 choices</Label>
      <Label x={490} y={CY(0) - 24} center={false} start={w(2, 'out')} size={48} color={MET} weight={900} w={0}><span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>without 37</span></Label>
      <Label x={490} y={CY(1) - 24} center={false} start={w(2, 'in')} size={48} color={MET} weight={900} w={0}><span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>with 37</span></Label>
      {vals.map((row, r) => row.map((v, c) => {
        const s = fill + (r * 4 + c) * 6;
        const lit = r === 1 ? f >= w(3, 'all four') : c === 3 && f >= w(4, 'only twenty seven', 1);
        const struck = r === 0 && c < 3 && f >= sS[c];
        if (f < s) return null;
        return (
          <div key={v} style={{ position: 'absolute', left: CX(c) - 130, top: CY(r) - 60, width: 260, height: 120, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900,
            background: lit ? OK : '#fff', color: lit ? '#fff' : struck ? RED : C.ink, border: `5px solid ${lit ? OK : struck ? RED : LINE}`, transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6) }}>
            {v}
            {struck && <div style={{ position: 'absolute', left: 24, top: '50%', width: `${ease(f, sS[c], 12) * 212}px`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      }))}
      <EqSplit x={960} y={650} center size={64} end={L4} parts={[[T`4 \times 2 =`, w(2, 'four times')], [T`8`, w(2, 'eight')]]} />
      <Label x={1760} y={CY(1) - 52} start={w(3, 'four', 0, 0, 0)} size={96} color={OK} weight={900}>4</Label>
      <Label x={1760} y={CY(0) - 52} start={w(4, 'only')} size={96} color={OK} weight={900}>1</Label>
      <EqSplit x={680} y={670} center size={72} parts={[[T`4 + 1 =`, w(5, 'four plus')], [T`5`, w(5, 'five')]]} />
      <Chip x={1280} y={680} center start={L7} color={VIO} soft size={52}>long list? use the grid</Chip>
      <div style={{ display: 'none' }}>{L2}{L3}{L5}{L6}</div>
    </>
  );
};

// ---------- traps ----------
const TRow: React.FC<{ y: number; hdr: string; start: number; hdrS: number; dimAt: number; children: React.ReactNode }> = ({ y, hdr, start, hdrS, dimAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - 0.55 * ease(f, dimAt, 8));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: 60, top: y, width: 1800, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Chip x={90} y={y + 34} start={hdrS} color={RED} size={52}>{hdr}</Chip>
      {children}
    </div>
  );
};
const TrapChip: React.FC<{ x: number; y: number; t: string; s: number; bad?: number; ghost?: boolean }> = ({ x, y, t, s, bad = INF, ghost = false }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const b = f >= bad;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, s, 6) * (ghost ? 0.55 : 1), transform: `scale(${Math.min(1, pop(f, s))})`, background: '#fff', color: b ? RED : ghost ? MET : C.ink, border: `5px ${ghost ? 'dashed' : 'solid'} ${b ? RED : ghost ? MET : LINE}`, borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900 }}>
      {t}
      {b && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${ease(f, bad, 12) * 100}% + 12px)`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};
const rowX = (ts: string[], x0: number) => { let x = x0; return ts.map((t) => { const r = x; x += t.length * 28 + 60 + 16; return r; }); };
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const E = D8;
  const Dd = ['3', '27', '37', '111', '333', '999'];
  const B = ['27', '37', '111', '333', '999'];
  const A = ['27', '37', '111', '333', '999'];
  const xE = rowX(E, 330), xD = rowX(Dd, 330), xB = rowX(B, 330), xA = rowX(A, 330);
  const YE = 140, YD = 310, YB = 480, YA = 650;
  const hdrS = [w(0, 'eight'), w(2, 'six'), w(4, 'four'), w(5, 'two')];
  return (
    <>
      <TRow y={YE} hdr="E  8" start={0} hdrS={hdrS[0]} dimAt={L(2)}>
        {E.map((t, k) => <TrapChip key={t} x={xE[k]} y={YE + 36} t={t} s={w(0, 'every divisor') + k * 5} bad={k < 3 ? w(1, ['one', 'three', 'nine'][k]) : INF} />)}
        <Label x={1500} y={YE + 40} center={false} start={w(1, 'divide')} size={48} color={RED} weight={900}>divide 9</Label>
      </TRow>
      <TRow y={YD} hdr="D  6" start={L(2)} hdrS={hdrS[1]} dimAt={L(4)}>
        {Dd.map((t, k) => <TrapChip key={t} x={xD[k]} y={YD + 36} t={t} s={w(2, 'crossed') + k * 6} bad={k === 0 ? w(3, 'one over three') : INF} />)}
        <Eq x={1200} y={YD + 30} start={w(3, 'one over three')} tex={T`1 \div 3 = 0.\overline{3}`} size={56} />
        <Label x={1620} y={YD + 42} center={false} start={w(3, 'one digit')} size={48} color={RED} weight={900}>1 digit</Label>
      </TRow>
      <TRow y={YB} hdr="B  4" start={L(4)} hdrS={hdrS[2]} dimAt={L(5)}>
        {B.map((t, k) => <TrapChip key={t} x={xB[k]} y={YB + 36} t={t} s={k < 4 ? w(4, 'forgot') + k * 5 : w(4, 'nine hundred ninety nine')} ghost={k === 4} />)}
        <Eq x={1190} y={YB + 30} start={w(4, 'zero zero one')} tex={T`1 \div 999 = 0.\overline{001}`} size={56} />
      </TRow>
      <TRow y={YA} hdr="A  2" start={L(5)} hdrS={hdrS[3]} dimAt={INF}>
        {A.map((t, k) => <TrapChip key={t} x={xA[k]} y={YA + 36} t={t} s={k === 0 ? w(5, 'twenty seven') : k === 1 ? w(5, 'thirty seven') : w(5, 'bigger') + (k - 2) * 6} ghost={k >= 2} />)}
      </TRow>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ sz: number; y: number; w: number }> = ({ sz, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <Tex tex="n" size={sz} /> has no factor <Tex tex="2" size={sz} /> or <Tex tex="5" size={sz} />. For how many <Tex tex="n" size={sz} /> is the shortest block of <Tex tex={T`\dfrac{1}{n}`} size={sz} /> exactly <Tex tex="2" size={sz} /> digits?
    </div>
  );
};
const Fig2: React.FC<{ x: number; y: number; s?: number; b?: number }> = ({ x, y, s = 0, b = s }) => (
  <>
    <EqSplit x={x} y={y} size={72} parts={[[T`\dfrac{1}{n} = 0.`, s]]} />
    <Cells x={x + 275} y={y + 43} items={[0, 1].map((i) => ({ t: '?', s: s + i * 6, dashed: true, grey: true }))} w={110} gap={20} size={60} />
    <Br x1={x + 275} x2={x + 275 + 2 * 130 - 20} y={y + 163} label="2 digits" start={b} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VQ sz={58} y={160} w={1800} />
    <Fig2 x={330} y={490} s={wf(scene, 1, 'shortest')} b={wf(scene, 1, 'two')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VQ sz={52} y={160} w={1250} />
    <Fig2 x={100} y={490} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const dv = ['1', '3', '9', '11', '33', '99'];
  const ds = [w(1, 'one'), w(1, 'three'), w(1, 'nine'), w(1, 'eleven'), w(1, 'thirty three'), w(1, 'ninety nine')];
  const X0 = 440, S = 220, Y = 400;
  const chips: Chp[] = dv.map((t, k) => ({ t, s: ds[k], strike: k < 3 ? w(2, ['one', 'three', 'nine'][k]) : undefined, green: k >= 3 ? L4 + (k - 3) * 6 : undefined }));
  const blk: [string, number][] = [['09', w(4, 'zero nine')], ['03', w(4, 'zero three')], ['01', w(4, 'zero one')]];
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={200} center size={84} parts={[[T`n \times \text{block} =`, w(0, 'n times')], [T`99`, w(0, 'ninety nine')]]} />
        <Chip x={960} y={380} center start={w(0, 'divides')} color={VIO} size={68}><span><i>n</i> divides 99</span></Chip>
      </Win>
      <DivRow x0={X0} step={S} y={Y} chips={chips} from={L2} />
      <Label x={690} y={630} start={w(2, 'how many')} end={L4} size={72} weight={900} color={VIO}>? left</Label>
      <Badge x={690} y={680} value="3" start={L4} />
      <Chime start={lineEnd(scene, 3)} />
      {blk.map(([b, s], i) => (
        <Eq key={b} x={ctr(X0, S, i + 3, dv[i + 3])} y={Y + 110} center start={s} tex={T`0.\overline{${b}}`} size={56} />
      ))}
      <div style={{ display: 'none' }}>{L3}{L5}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const so = w(2, 'keep', 0, -6);
  const chips: Chp[] = D8.map((t, k) => ({ t, s: L2 + k * 5, strike: k < 3 ? w(1, 'cross') + k * 4 : undefined }));
  return (
    <>
      <Label x={960} y={200} start={w(0, 'three digit')} end={L2} size={72} weight={900} color={VIO}>3-digit block:</Label>
      <Label x={960} y={320} start={w(0, 'without')} end={L2} size={72} weight={900}><span><i>n</i> without its 2s and 5s</span></Label>
      <Label x={960} y={440} start={w(0, 'divides')} end={L2} size={72} weight={900} color={GRN}>divides 999 ✓</Label>
      <Label x={960} y={560} start={w(0, 'but not')} end={L2} size={72} weight={900} color={RED}>but not 9</Label>
      <DivRow x0={X8} step={S8} y={440} chips={chips} to={so} />
      <SignOff start={so} text="Keep that pencil moving!" />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-nines': Nines,
  'sol1-divisors': Divisors,
  'sol1-cross': Cross,
  'sol1-count': Count,
  'sol2-remainders': Rungs,
  'sol2-grid': Grid,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the block, its fainter repeat and a loop arrow. No answer, no choices, no divisor.
const QG: React.FC<{ faint?: boolean }> = ({ faint = false }) => (
  <div style={{ display: 'flex', gap: 4, padding: '10px 10px', border: `7px solid ${VIO}`, borderRadius: 18, background: VT, opacity: faint ? 0.4 : 1 }}>
    {[0, 1, 2].map((c) => <div key={c} style={{ width: 44, height: 70, background: '#fff', borderRadius: 10, fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '70px', color: VIO }}>?</div>)}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Catch', 'Every', <span key="u" style={{ color: RED }}>Loop</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <Tex tex={T`\dfrac{1}{n}`} size={96} />
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 120 }}>
        <div style={{ fontSize: 76, fontWeight: 900 }}>0.</div>
        <QG />
        <QG faint />
        <svg style={{ position: 'absolute', left: 0, top: 112, display: 'block' }} width={520} height={110} viewBox="0 0 520 110">
          <path d="M 395 6 C 395 100, 160 100, 160 26" fill="none" stroke={OK} strokeWidth={14} strokeLinecap="round" />
          <polygon points="160,2 134,38 186,38" fill={OK} />
        </svg>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
