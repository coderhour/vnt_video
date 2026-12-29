import { Fragment } from 'react';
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

export const SLUG = '2026-12-24-mirror-squares-144-441';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const GREY = '#a9afbf';

type Words = Record<string, [string, number][]>;
// words.json tokens with hyphens split into several tokens at the same frame ("ninety-nine" -> ninety, nine)
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, f] of raw) for (const p of w.toLowerCase().split('-')) if (p) out.push([p, f]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const oc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const mc = (s: string | number) => T`\textcolor{#a9afbf}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;

// ---------- small building blocks ----------
type Part = [React.ReactNode, number] | [React.ReactNode, number, number];
/** One row of parts on a baseline; each part fades in at its own frame (a result shows only when said). Strings are KaTeX. A 3rd value fixes a part's width. */
const Seq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  const s0 = Math.min(...parts.map((p) => p[1]));
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => {
        const [t, s, w] = p as [React.ReactNode, number, number | undefined];
        return (
          <span key={i} style={{ display: 'inline-block', width: w, textAlign: w ? 'center' : undefined, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            {typeof t === 'string' ? <Tex tex={t.endsWith('=') ? t + '\\;' : t} size={size} /> : t}
          </span>
        );
      })}
    </div>
  );
};
const Tx = (t: string, c: string = C.ink, sz = 52) => <span style={{ fontSize: sz, fontWeight: 800, color: c }}>{t}</span>;
const Pl = (t: string, c: string, sz = 50) => (
  <span style={{ display: 'inline-block', background: c, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: sz, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</span>
);
const PlSoft = (t: string, c: string, sz = 50) => (
  <span style={{ display: 'inline-block', background: '#fff', color: c, border: `4px solid ${c}`, borderRadius: 999, padding: '2px 26px', fontSize: sz, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</span>
);
const Struck: React.FC<{ at: number; children: React.ReactNode }> = ({ at: s, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '52%', height: 9, borderRadius: 5, background: RED, width: `calc((100% + 12px) * ${ease(f, s, 12)})` }} />
    </span>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED }) => {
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The answer box: empty (dashed) from `boxAt`, filled green with a pop at `fillAt`. */
const AnswerBox: React.FC<{ x: number; y: number; boxAt: number; fillAt: number; value: string; w?: number }> = ({ x, y, boxAt, fillAt, value, w = 260 }) => {
  const f = useCurrentFrame();
  if (f < boxAt) return null;
  const filled = f >= fillAt;
  const p = filled ? Math.min(1.12, pop(f, fillAt)) : ease(f, boxAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900,
      background: filled ? OK : '#fff', color: '#fff', border: filled ? 'none' : `6px dashed ${MET}`, transform: `scale(${p})`, boxShadow: filled ? '0 16px 40px rgba(33,196,93,0.35)' : 'none' }}>
      {filled ? value : ''}
    </div>
  );
};


// ---------- mirror, tiles, arcs ----------
const LET = 'ABCDE';
const CHOICES = ['3', '4', '6', '7', '9'];
const CORRECT = 2;

/** The vertical mirror: a line with "number" (violet) and "flip" (green) over its two sides. */
const Mirror: React.FC<{ cx?: number; dx?: number; y: number; h: number; start?: number; end?: number }> = ({ cx = 960, dx = 480, y, h, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: cx - 5, top: y + 62, width: 10, height: h - 62, borderRadius: 5, background: `linear-gradient(${VIO}, ${GRN})` }} />
      <div style={{ position: 'absolute', left: cx - dx, top: y, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>number</div>
      <div style={{ position: 'absolute', left: cx + dx, top: y, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>flip</div>
    </div>
  );
};
const sq = (a: number | string, r: number | string) => T`${a}^2 = ${r}`;

/** Digit tiles in a row (left edge x); rings = [tile index, frame, colour]. */
const Digs: React.FC<{ x: number; y: number; digits: string; color: string; start: number; end?: number; rings?: [number, number, string?][]; w?: number; h?: number; size?: number }> = ({ x, y, digits, color, start, end = INF, rings = [], w = 100, h = 120, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {digits.split('').map((d, k) => {
        const r = rings.find((q) => q[0] === k);
        const on = r && f >= r[1];
        const rc2 = (r && r[2]) || AMB;
        return (
          <div key={k} style={{ position: 'absolute', left: x + k * (w + 10), top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
            background: `${color}28`, color, border: `6px solid ${on ? rc2 : color}`, boxShadow: on ? `0 0 22px ${rc2}` : 'none', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${on ? 1 + 0.06 * Math.sin(Math.PI * Math.min(1, (f - r![1]) / 20)) : 1})` }}>
            {d}
          </div>
        );
      })}
    </>
  );
};

/** An arc that draws itself from (x1,y1) to (x2,y2), peaking `lift` px above the higher end. */
const Arc: React.FC<{ x1: number; y1: number; x2: number; y2: number; lift: number; start: number; end?: number; color?: string; id: string }> = ({ x1, y1, x2, y2, lift, start, end = INF, color = AMB, id }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const my = Math.min(y1, y2) - lift * 2;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }}>
      <defs><marker id={id} markerWidth="5" markerHeight="5" refX="3.2" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 z" fill={color} /></marker></defs>
      <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${my} ${x2} ${y2}`} pathLength={1} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - ease(f, start, 22)} markerEnd={f > start + 20 ? `url(#${id})` : undefined} />
    </svg>
  );
};

/** A straight arrow from (x1,y1) to (x2,y2). */
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color: string; id: string; end?: number }> = ({ x1, y1, x2, y2, start, color, id, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }}>
      <defs><marker id={id} markerWidth="5" markerHeight="5" refX="3.2" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 z" fill={color} /></marker></defs>
      <path d={`M ${x1} ${y1} L ${x2} ${y2}`} pathLength={1} stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - ease(f, start, 16)} markerEnd={f > start + 14 ? `url(#${id})` : undefined} />
    </svg>
  );
};

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Since 12² = 144 and 21² = 441, {mk(m1, 'reversing the digits of 12 reverses the digits of its square')}. How many {mk(m2, 'two-digit numbers with no zero digits')} have this property?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: [number, number, number][]; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, reds = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === CORRECT && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const red = reds.some(([k, s, e]) => k === i && f >= s && f < e);
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: red ? '0 0 26px rgba(239,67,67,0.6)' : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green || red ? '#fff' : MET, marginRight: 14 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string, sk = 0, off = 0, nth = 0) => wf(scene, 0, p, sk, off, nth);
  return (
    <>
      <Mirror y={170} h={420} start={0} />
      <Seq x={480} y={300} center size={96} parts={[[sq(12, 144), w('twelve')]]} />
      <Seq x={1440} y={300} center size={96} parts={[[T`441 = 21^2`, w('twenty one')]]} />
      <Chip x={960} y={630} center start={w('other')} color={VIO} size={64}>Which others?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const pulses = [w(4, 'three'), w(4, 'four'), w(4, 'six'), w(4, 'seven'), w(4, 'nine')];
  return (
    <>
      <Mirror y={110} h={215} />
      <Seq x={480} y={185} center size={72} parts={[[sq(12, 144), w(1, 'twelve')]]} />
      <Seq x={1440} y={185} center size={72} parts={[[T`441 = 21^2`, w(1, 'twenty one')]]} />
      <Chip x={960} y={190} center soft start={w(2, 'reversing')} color={AMB} size={56}>⇄</Chip>
      <QCard y={345} w={1800} sz={48} m1={w(2, 'reversing')} m2={w(3, 'two digit')} />
      <ChoiceRow x={120} y={650} size={60} pulses={pulses} />
      <Chip x={1060} y={655} start={w(3, 'no zero')} color={RED} soft size={52}>digits: no 0</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <QCard w={1800} sz={48} y={125} />
      <ChoiceRow x={90} y={385} size={48} />
      <Mirror y={470} h={340} />
      <Seq x={480} y={545} center size={72} parts={[[T`15^2 =`, w(0, 'fifteen')], [T`225`, w(0, 'two hundred')]]} />
      <Seq x={1440} y={545} center size={72} parts={[[T`522`, w(0, 'five hundred')]]} />
      <Chip x={960} y={552} center soft start={w(0, 'flipped')} color={AMB} size={52}>⇄</Chip>
      <Seq x={1440} y={655} center size={72} parts={[[T`51^2 =`, w(1, 'fifty one')], [T`2601`, w(1, 'two thousand')]]} />
      <Chip x={1440} y={750} center start={w(1, 'fails')} color={RED} size={52}>✗ 15 fails</Chip>
    </>
  );
};
const MiniMirror: React.FC<{ y: number; sz?: number; l?: string; r?: string }> = ({ y, sz = 56, l = T`12^2 = 144`, r = T`441 = 21^2` }) => (
  <>
    <Mirror cx={680} dx={300} y={y} h={200} />
    <Seq x={380} y={y + 80} center size={sz} parts={[[l, 0]]} />
    <Seq x={980} y={y + 80} center size={sz} parts={[[r, 0]]} />
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={130} />
    <ChoiceRow x={60} y={480} size={48} />
    <MiniMirror y={600} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Idea: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const r2 = at(scene, 2);
  const A = 0; // fade-in
  const l1 = w(1, 'last digit'), st = w(1, 'start');
  const l2 = w(2, 'last digit'), fd = w(2, 'first digit');
  return (
    <>
      <Label x={960} y={125} start={w(0, 'match')} size={64} weight={900} color={GRN}>Match the ends</Label>
      <Mirror y={215} h={510} start={A} />
      <Seq x={370} y={330} center size={72} parts={[[T`12^2 =`, 0]]} />
      <Digs x={560} y={320} digits="144" color={VIO} start={w(0, 'welcome')} rings={[[2, l1]]} />
      <Digs x={1040} y={320} digits="441" color={GRN} start={w(0, 'welcome')} rings={[[0, st]]} />
      <Seq x={1560} y={330} center size={72} parts={[[T`= 21^2`, 0]]} />
      <Arc id="ar1" x1={830} y1={316} x2={1090} y2={316} lift={60} start={w(1, 'front')} end={r2} />
      <Digs x={670} y={520} digits="12" color={VIO} start={r2} rings={[[1, l2]]} />
      <Digs x={1040} y={520} digits="21" color={GRN} start={r2} rings={[[0, fd]]} />
      <Arc id="ar2" x1={780 + 50} y1={516} x2={1090} y2={516} lift={60} start={fd} />
      <Label x={780 + 50} y={660} start={l2} size={48} color={VIO}>last digit</Label>
      <Label x={1090} y={660} start={fd} size={48} color={GRN}>first digit</Label>
    </>
  );
};

/** A table row separator. */
const Rule: React.FC<{ y: number; start: number; end?: number }> = ({ y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 60, top: y, width: 1800, height: 4, background: C.line, opacity: ease(f, start, 8) }} />;
};
// the first digit of the flip's square (amber) has to be the digit in column 2 (amber)
const okx = (n: number, r: number) => T`\textcolor{#0cc281}{${n}^2 = }\textcolor{#f59f0a}{${String(r)[0]}}\textcolor{#0cc281}{${String(r).slice(1)}}`;
const bad = (s: string) => T`\textcolor{#ef4343}{${s}}`;

const Small: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const X = 910;
  return (
    <>
      <Label x={230} y={125} start={0} size={48} weight={900} color={VIO}>number ends in</Label>
      <Label x={660} y={125} start={0} size={48} weight={900} color={C.muted}>its square ends in</Label>
      <Label x={1390} y={125} start={0} size={48} weight={900} color={GRN}>flips whose square starts with it</Label>
      <Rule y={195} start={0} />
      {/* row 1: ends in 1 */}
      <Seq x={230} y={262} center size={80} parts={[[T`1`, w(0, 'one')]]} />
      <Seq x={660} y={262} center size={80} parts={[[ac(1), w(0, 'one', 0, 0, 1)]]} />
      <Seq x={X} y={205} size={56} parts={[[okx(11, 121), w(1, 'eleven')], [okx(12, 144), w(1, 'twelve')]]} gap={40} />
      <Seq x={X} y={278} size={56} parts={[[okx(13, 169), w(1, 'thirteen')], [okx(14, 196), w(1, 'fourteen')]]} gap={40} />
      <Seq x={X} y={351} size={56} parts={[[bad(T`15^2 = 225`), w(1, 'fifteen')], [Tx('✗', RED, 56), w(1, 'two hundred')], [Tx('up to 19²: 2 or 3', RED, 48), w(1, 'two hundred', 0, 20)]]} gap={24} />
      <Rule y={436} start={w(2, 'our')} />
      {/* row 2: ends in 2 */}
      <Seq x={230} y={462} center size={80} parts={[[T`2`, w(2, 'two')]]} />
      <Seq x={660} y={462} center size={80} parts={[[ac(4), w(2, 'four')]]} />
      <Seq x={X} y={446} size={56} parts={[[okx(21, 441), w(2, 'twenty one')], [okx(22, 484), w(2, 'twenty two')]]} gap={40} />
      <Seq x={X} y={519} size={56} parts={[[bad(T`23^2 = 529`), w(3, 'twenty three')], [Tx('✗', RED, 56), w(3, 'five hundred')], [Tx('up to 29²: 5 or more', RED, 48), w(3, 'five or more')]]} gap={24} />
      <Rule y={602} start={w(4, 'our')} />
      {/* row 3: ends in 3 */}
      <Seq x={230} y={617} center size={80} parts={[[T`3`, w(4, 'three')]]} />
      <Seq x={660} y={617} center size={80} parts={[[ac(9), w(4, 'nine')]]} />
      <Seq x={X} y={632} size={56} parts={[[okx(31, 961), w(4, 'thirty one')], [Pl('32² to 39²: start with 1', RED, 48), w(4, 'the rest')]]} gap={24} />
    </>
  );
};

const BIG: [string, string, string, string, string, string][] = [
  // [row label, need, start-with, word for the label, word for need, phrase for start-with]
  ['40s', '6', '1, 2', 'forties', 'six', 'one or two'],
  ['50s', '5', '2, 3', 'fifties', 'five', 'two or three'],
  ['60s', '6', '3, 4', 'sixties', 'six', 'three or four'],
  ['70s', '9', '5, 6', 'seventies', 'nine', 'five or six'],
  ['80s', '4', '6, 7', 'eighties', 'four', 'six or seven'],
  ['90s', '1', '8, 9', 'nineties', 'one', 'eight or nine'],
];
const Big: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // which line each row is spoken in
  const L = [0, 1, 1, 2, 2, 3];
  return (
    <>
      <Label x={330} y={122} start={0} size={52} weight={900} color={GRN}>flips in the</Label>
      <Label x={880} y={122} start={0} size={52} weight={900} color={VIO}>need</Label>
      <Label x={1380} y={122} start={0} size={52} weight={900} color={RED}>their squares start with</Label>
      <Rule y={195} start={0} />
      {BIG.map(([lab, need, st, wl, wn, wp], k) => {
        const y = 204 + k * 86;
        const d = Number(lab[0]);
        return (
          <Fragment key={k}>
            <Seq x={330} y={y} center size={64} parts={[[Tx(lab, GRN, 64), w(L[k], wl)]]} />
            {/* why this digit: the number ends in d, so its square ends like d squared */}
            <Seq x={880} y={y} center size={64} gap={24} parts={[[T`${d}^2 = ${Math.floor((d * d) / 10)}${ac(need)}`, k ? w(L[k], 'need', 0, 0, (k === 2 || k === 4) ? 1 : 0) : w(0, 'four squared')], [Tx('→ ' + need, VIO, 64), w(L[k], wn, 0, 0, k ? 0 : 1)]]} />
            <Seq x={1380} y={y} center size={64} parts={[[Tx(st + ' ✗', RED, 64), w(L[k], wp)]]} />
          </Fragment>
        );
      })}
      <Seq x={960} y={735} center size={52} parts={[[PlSoft('nothing past the 30s', GRN, 52), w(3, 'nothing')]]} />
    </>
  );
};

// ---------- check who passed ----------
const CAND = [11, 12, 13, 14, 21, 22, 31];
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const out = w(0, 'out');
  const glow: Record<number, number> = { 11: w(3, 'eleven'), 12: w(3, 'twelve'), 13: w(3, 'thirteen'), 21: w(3, 'twenty one'), 22: w(3, 'twenty two'), 31: w(3, 'thirty one') };
  const c4 = w(3, 'eleven'); // not the line start: the 11 / 22 result needs its 2 s
  const fin = lineEnd(scene, 4);
  const fill = w(4, 'six');
  const x0 = 960 - (7 * 130 + 6 * 20) / 2;
  return (
    <>
      <Label x={330} y={150} start={w(0, 'who')} center={false} size={48} color={C.muted}>passed:</Label>
      {CAND.map((n, k) => {
        const g = glow[n] !== undefined && f >= glow[n];
        const dead = n === 14 && f >= out;
        return (
          <div key={n} style={{ position: 'absolute', left: x0 + 90 + k * 150, top: 125, width: 130, height: 90, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900,
            background: g ? OK : dead ? '#fbe3e3' : '#fff', color: g ? '#fff' : dead ? RED : C.ink, border: `5px solid ${g ? OK : dead ? RED : MET}`, boxShadow: g ? '0 0 26px rgba(33,196,93,0.55)' : 'none', opacity: ease(f, w(0, 'who'), 8) * (dead ? 0.55 : 1), textDecoration: dead ? 'line-through' : 'none',
            transform: `scale(${g ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - glow[n]) / 22)) : 1})` }}>
            {n}
          </div>
        );
      })}
      <Win from={0} to={c4}>
        <Mirror y={265} h={330} start={w(0, 'fourteen', 0, -10)} />
        <Seq x={480} y={350} center size={64} parts={[[T`41^2 =`, w(0, 'forty one')], [T`1681`, w(0, 'one thousand')]]} />
        <Seq x={1440} y={350} center size={64} parts={[[T`14^2 =`, w(0, 'fourteen')], [T`196`, w(0, 'one hundred')]]} />
        <Chip x={960} y={362} center start={out} color={RED} size={52}>✗</Chip>
        <Seq x={480} y={470} center size={64} parts={[[T`31^2 =`, w(1, 'thirty one')], [T`961`, w(1, 'nine hundred')]]} />
        <Seq x={1440} y={470} center size={64} parts={[[T`13^2 =`, w(1, 'thirteen')], [T`169`, w(1, 'one hundred')]]} />
        <Chip x={960} y={482} center start={w(1, 'match')} color={OK} size={52}>✓</Chip>
        <Seq x={960} y={620} center size={64} parts={[[T`11^2 = 121`, w(2, 'eleven')], [T`22^2 = 484`, w(2, 'twenty two')]]} gap={90} />
        <Seq x={960} y={725} center size={52} parts={[[Pl('same both ways', AMB, 52), w(2, 'same')]]} />
      </Win>
      <Win from={c4 - 1} to={INF}>
        <AnswerBox x={800} y={310} boxAt={w(3, 'that makes')} fillAt={fill} value="6" w={320} />
        <ChoiceRow x={490} y={520} size={64} greenAt={w(4, 'choice')} />
        <Confetti x={960} y={380} start={fill} seed={7} />
      </Win>
      <Chime start={fin} />
    </>
  );
};

// ---------- solution 2: columns ----------
const CX = [620, 1000, 1380];
const Res: React.FC<{ x: number; y: number; text: string; start: number; color: string; end?: number; ring?: number }> = ({ x, y, text, start, color, end = INF, ring = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = f >= ring;
  return (
    <div style={{ position: 'absolute', left: x - 55, top: y, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, background: `${color}28`, color, border: `6px solid ${on ? AMB : color}`,
      boxShadow: on ? `0 0 22px ${AMB}` : 'none', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start) > 1.1 ? 1.1 : pop(f, start)})` }}>
      {text}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const i4 = at(scene, 4);
  const heads = ['hundreds', 'tens', 'ones'];
  const hw = [w(1, 'hundreds'), w(1, 'tens'), w(1, 'ones')];
  const ex = [T`1 \times 1`, T`1 \times 2 \times 2`, T`2 \times 2`];
  const exAt = [w(1, 'one times one'), w(1, 'one times two'), w(1, 'two times two')];
  const resAt = [w(1, 'one four four'), w(1, 'one four four', 1), w(1, 'one four four', 2)];
  const sw = w(2, 'swap');
  const mid = w(2, 'middle');
  const yA = 360, yB = 580;
  return (
    <>
      <Win from={0} to={i4}>
        <Chip x={960} y={100} center start={w(0, 'hold')} color={AMB} soft size={52}>no carrying yet</Chip>
        {heads.map((h, k) => <Label key={h} x={CX[k]} y={212} start={hw[k]} size={48} color={C.muted}>{h}</Label>)}
        <Label x={250} y={310} start={w(1, 'square')} size={48} color={VIO}>number</Label>
        <Seq x={250} y={360} center size={64} parts={[[T`12 \times 12`, w(1, 'square')]]} />
        {ex.map((e, k) => <Seq key={k} x={CX[k]} y={282} center size={56} parts={[[e, exAt[k]]]} />)}
        {[['1', 'one four four', 0], ['4', 'one four four', 1], ['4', 'one four four', 2]].map(([t], k) => (
          <Res key={k} x={CX[k]} y={yA} text={t as string} start={resAt[k]} color={VIO} ring={k !== 1 ? sw : INF} />
        ))}
        <Label x={250} y={yB + 15} start={w(2, 'flip')} size={48} color={GRN}>flip</Label>
        <Seq x={250} y={yB + 62} center size={64} parts={[[T`21 \times 21`, w(2, 'flip')]]} />
        {['4', '4', '1'].map((t, k) => (
          <Res key={k} x={CX[k]} y={yB} text={t} start={w(2, 'outside', 0, k * 6)} color={GRN} ring={k !== 1 ? sw : INF} />
        ))}
        <Arrow id="x1" x1={CX[0]} y1={yA + 116} x2={CX[2] - 10} y2={yB - 6} start={sw} color={AMB} />
        <Arrow id="x2" x1={CX[2]} y1={yA + 116} x2={CX[0] + 10} y2={yB - 6} start={sw} color={AMB} />
        <Arrow id="x3" x1={CX[1]} y1={yA + 116} x2={CX[1]} y2={yB - 6} start={mid} color={VIO} />
        <Seq x={960} y={735} center size={52} parts={[[Pl('no carries: the square flips too', GRN, 52), w(3, 'nothing')]]} />
      </Win>
      <Win from={i4 - 1} to={INF}>
        <Seq x={100} y={125} size={60} parts={[[Tx('no carries:', C.ink, 60), w(4, 'no carries')], [Tx('every column', C.ink, 60), w(4, 'every')], [T`\le 9`, w(4, 'nine')]]} />
        <Seq x={100} y={225} size={60} gap={26} parts={[[T`3 \times 3 = 9`, w(4, 'both')], [Tx('✓', OK, 60), w(4, 'both')], [T`4 \times 4 = 16`, w(4, 'digits')], [Tx('✗', RED, 60), w(4, 'digits')], [Pl('both digits: 3 at most', GRN, 52), w(4, 'at most')]]} />
        <Seq x={100} y={345} size={56} gap={20} parts={[[Tx('middle:', C.ink, 56), w(5, 'two and three')], [T`2 \times 3 \times 2 =`, w(5, 'two and three')], [T`12`, w(5, 'twelve')], [Pl('carries!', RED, 48), w(5, 'twelve', 0, 10)]]} />
        <Seq x={1060} y={345} size={56} gap={20} parts={[[T`3 \times 3 \times 2 =`, w(5, 'three and three')], [T`18`, w(5, 'eighteen')], [Pl('carries!', RED, 48), w(5, 'eighteen', 0, 10)]]} />
        <Seq x={100} y={470} size={60} gap={34} parts={[[Tx('works:', C.ink, 60), w(5, 'leaves')], [T`11`, w(5, 'one with one', 2)], [T`12`, w(5, 'one two or three', 1)], [T`13`, w(5, 'one two or three', 3)], [T`22`, w(5, 'two with two', 2)]]} />
        <Seq x={100} y={575} size={60} gap={34} parts={[[Tx('their flips:', C.ink, 60), w(6, 'both orders')], [T`21`, w(6, 'both orders', 0, 8)], [T`31`, w(6, 'both orders', 0, 18)]]} />
        <Seq x={100} y={690} size={52} parts={[[Pl('the same six numbers', OK, 56), w(6, 'same six')]]} />
      </Win>
    </>
  );
};

// ---------- common traps ----------
const GRID = [11, 12, 13, 21, 22, 23, 31, 32, 33];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // a card stays until the next choice is named, so its last result is up for 2 s
  const s1 = w(1, 'e'), s3 = w(3, 'four'), s4 = w(4, 'three');
  const reds: [number, number, number][] = [[3, 0, s1], [4, s1, s3], [1, s3, s4], [0, s4, INF]];
  const cy = 290;
  const red23 = w(2, 'twenty three'), red32 = w(2, 'thirty two'), red33 = w(2, 'not');
  const redAt: Record<number, number> = { 23: red23, 32: red32, 33: red33 };
  return (
    <>
      <ChoiceRow x={490} y={125} size={56} greenAt={0} reds={reds} />
      {/* D: 7 */}
      <Card x={60} y={235} w={1800} h={560} end={s1} />
      <Seq x={120} y={cy} end={s1} parts={[[T`6 + 1 = 7`, w(0, 'seven')], [Pl('the extra one: 14', RED, 52), w(0, 'fourteen')]]} />
      <Seq x={120} y={cy + 140} end={s1} parts={[[Tx('its flip never checked:', C.ink, 52), w(0, 'without')], [T`41^2 = 1681`, w(0, 'without', 0, 6)]]} />
      {/* E: 9 */}
      <Card x={60} y={235} w={1800} h={560} start={s1} end={s3} />
      {GRID.map((n, k) => {
        const r = redAt[n] !== undefined && f >= redAt[n];
        return (
          <div key={n} style={{ position: 'absolute', left: 120 + (k % 3) * 170, top: 290 + Math.floor(k / 3) * 110, width: 150, height: 90, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900,
            background: r ? RED : `${VIO}22`, color: r ? '#fff' : VIO, border: `5px solid ${r ? RED : VIO}`, opacity: f >= w(1, 'nine') && f >= s1 && f < s3 ? 1 : 0, transition: 'none' }}>{n}</div>
        );
      })}
      <Seq x={720} y={285} end={s3} parts={[[T`3 \times 3 = 9`, w(1, 'three')]]} />
      <Seq x={720} y={385} end={s3} parts={[[T`23^2 =`, red23], [T`529`, w(2, 'five hundred')]]} />
      <Seq x={720} y={480} end={s3} parts={[[T`32^2 =`, red32], [T`1024`, w(2, 'one thousand')]]} />
      <Seq x={720} y={585} end={s3} parts={[[Pl('not a flip!', RED, 52), w(2, 'not')]]} />
      <Seq x={720} y={690} end={s3} parts={[[Tx('33² = 1089: not the same both ways', RED, 48), w(2, 'not')]]} />
      {/* B: 4 */}
      <Card x={60} y={235} w={1800} h={560} start={s3} end={s4} />
      <Seq x={120} y={cy} end={s4} gap={26} parts={[[PlSoft('11', VIO, 60), w(3, 'four')], [PlSoft('22', VIO, 60), w(3, 'four', 0, 8)], [PlSoft('12 ⇄ 21', VIO, 60), w(3, 'four', 0, 16)], [PlSoft('13 ⇄ 31', VIO, 60), w(3, 'four', 0, 24)]]} />
      <Seq x={120} y={cy + 120} end={s4} parts={[[Tx('4 groups', RED, 56), w(3, 'one')]]} />
      <Seq x={120} y={cy + 240} end={s4} parts={[[Pl('we count both: 12 and 21 are two numbers', OK, 52), w(3, 'we')]]} />
      {/* A: 3 */}
      <Card x={60} y={235} w={1800} h={560} start={s4} />
      <Seq x={120} y={cy} gap={30} parts={[[PlSoft('11', VIO, 60), w(4, 'eleven')], [PlSoft('12', VIO, 60), w(4, 'twelve')], [PlSoft('13', VIO, 60), w(4, 'thirteen')], [Tx('stopped here', RED, 56), w(4, 'thirteen', 0, 4)]]} />
      <Seq x={120} y={cy + 140} gap={30} parts={[[PlSoft('21', MET, 60), w(4, 'thirteen', 0, 4)], [PlSoft('22', MET, 60), w(4, 'thirteen', 0, 4)], [PlSoft('31', MET, 60), w(4, 'thirteen', 0, 4)], [Tx('never counted', C.muted, 52), w(4, 'thirteen', 0, 4)]]} />
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      For how many two-digit numbers with no zero digits does flipping the number flip its <b style={{ color: AMB }}>double</b>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Mirror y={130} h={300} />
      <Seq x={480} y={250} center size={80} parts={[[T`12 \times 2 =`, w(0, 'twice twelve')], [T`24`, w(0, 'twenty four')]]} />
      <Seq x={1440} y={250} center size={80} parts={[[T`42 =`, w(0, 'forty two')], [T`21 \times 2`, w(0, 'twice twenty')]]} />
      <VQ x={60} y={500} w={1800} start={w(1, 'for')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={60} y={250} w={1240} start={0} />
    <MiniMirror y={600} l={T`12 \times 2 = 24`} r={T`42 = 21 \times 2`} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const fillAt = w(4, 'sixteen');
  const gAt = w(0, 'both');
  return (
    <>
      {[1, 2, 3, 4].map((a) => [1, 2, 3, 4].map((b) => (
        <div key={`${a}${b}`} style={{ position: 'absolute', left: 80 + (b - 1) * 180, top: 140 + (a - 1) * 110, width: 160, height: 94, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900,
          background: `${GRN}22`, color: GRN, border: `5px solid ${GRN}`, opacity: ease(f, gAt + ((a - 1) * 4 + b) * 2, 8) }}>{a}{b}</div>
      )))}
      <Seq x={880} y={140} size={56} parts={[[Tx('digits 1 to 4:', C.ink, 56), w(0, 'four or less')], [Tx('no carry', GRN, 56), w(0, 'nothing')]]} />
      <Seq x={880} y={212} size={56} gap={20} parts={[[Tx('number', VIO, 48), w(0, 'each digit')], [T`34 \times 2 = 68`, w(0, 'each digit')]]} />
      <Seq x={880} y={282} size={56} gap={20} parts={[[Tx('flip', GRN, 48), w(0, 'flip')], [T`43 \times 2 = 86`, w(0, 'flip')]]} />
      <Seq x={880} y={360} size={56} parts={[[Tx('50s to 90s double to', C.ink, 52), w(1, 'five or more')], [T`100 \text{ to } 198`, w(1, 'hundreds')]]} />
      <Seq x={880} y={436} size={52} parts={[[Pl('starts with 1', AMB, 52), w(1, 'starts')]]} />
      <Seq x={880} y={526} size={52} parts={[[Tx('the flip’s double ends in 1?', RED, 52), w(2, 'end')]]} />
      <Seq x={880} y={598} size={52} parts={[[Pl('doubles are even', AMB, 52), w(2, 'even')]]} />
      <Seq x={880} y={690} size={80} parts={[[T`4 \times 4 =`, w(3, 'four choices')]]} />
      <AnswerBox x={1230} y={690} boxAt={w(3, 'makes')} fillAt={fillAt} value="16" w={280} />
      <Confetti x={1370} y={745} start={fillAt} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const i2 = at(scene, 2);
  const so = w(2, 'happy', 0, 14); // after the words start: 112 | 211 needs its 2 s
  const clr = so - 6;
  return (
    <>
      <Win from={0} to={clr}>
        <Mirror y={130} h={560} />
        <Win from={0} to={i2}>
          <Seq x={480} y={235} center size={80} parts={[[sq(12, 144), w(0, 'flipping')]]} />
          <Seq x={1440} y={235} center size={80} parts={[[T`441 = 21^2`, w(0, 'flipping')]]} />
          <Seq x={960} y={640} center size={52} parts={[[Pl('no carries: the square flips', GRN, 56), w(0, 'no carries')]]} />
          <Digs x={560} y={380} digits="144" color={VIO} start={w(1, 'match')} rings={[[2, w(1, 'last')]]} />
          <Digs x={1040} y={380} digits="441" color={GRN} start={w(1, 'match')} rings={[[0, w(1, 'first')]]} />
          <Arc id="ar3" x1={830} y1={376} x2={1090} y2={376} lift={60} start={w(1, 'last')} />
        </Win>
        <Win from={i2 - 1} to={INF}>
          <Digs x={560} y={330} digits="112" color={VIO} start={w(2, 'one hundred')} />
          <Digs x={1040} y={330} digits="211" color={GRN} start={w(2, 'and')} />
        </Win>
      </Win>
      <SignOff start={so} text="Happy squaring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-idea': Idea,
  'sol1-small': Small,
  'sol1-big': Big,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 144 and 441 across a mirror, two small "?" pairs below. No other winner, no answer.
const TT: React.FC<{ x: number; y: number; t: string; c: string; s?: number }> = ({ x, y, t, c, s = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 92 * s, height: 112 * s, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${c}`, background: `${c}28`, color: c, fontSize: 78 * s, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Mirror', <span key="u" style={{ color: RED }}>Squares?</span>]}>
    <div style={{ position: 'relative', top: -10, width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 325, top: 10, width: 12, height: 520, borderRadius: 6, background: `linear-gradient(${VIO}, ${GRN})` }} />
      {['1', '4', '4'].map((d, k) => <TT key={k} x={5 + k * 100} y={70} t={d} c={VIO} />)}
      {['4', '4', '1'].map((d, k) => <TT key={k} x={365 + k * 100} y={70} t={d} c={GRN} />)}
      {[0, 1].map((k) => <TT key={k} x={49 + k * 90} y={330} t="?" c={MET} s={0.85} />)}
      {[0, 1].map((k) => <TT key={k} x={445 + k * 90} y={330} t="?" c={MET} s={0.85} />)}
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void Struck;
void clamp;
void PlSoft;
void AMB;
