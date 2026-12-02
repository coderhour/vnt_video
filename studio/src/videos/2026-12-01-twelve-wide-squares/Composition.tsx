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

export const SLUG = '2026-12-01-twelve-wide-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- geometry: greedy squares of an L x 12 rectangle ----------
type Sq = { x: number; y: number; s: number };
/** Squares cut from a w x h rectangle, biggest first: from the left while w >= h, else from the top. */
const layout = (w: number, h: number): Sq[] => {
  const out: Sq[] = [];
  let x = 0, y = 0;
  while (w > 0 && h > 0) {
    if (w >= h) { out.push({ x, y, s: h }); x += h; w -= h; } else { out.push({ x, y, s: w }); y += w; h -= w; }
  }
  return out;
};
const hexA = (c: string, a: number) => `${c}${Math.round(a * 255).toString(16).padStart(2, '0')}`;
const sizeCol = (s: number, amber = false) => (s >= 12 ? GRN : amber && s <= 4 ? AMB : VIO);

const Cell: React.FC<{ x: number; y: number; s: number; col: string; start: number; end?: number; label?: string | number; lstart?: number }> = ({ x, y, s, col, start, end = INF, label, lstart }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', background: hexA(col, 0.32), border: `4px solid ${col}`, borderRadius: 4, opacity: p * (1 - ease(f, end - 7, 7)), transform: `scale(${0.92 + 0.08 * p})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>
      {label !== undefined && s >= 56 && f >= (lstart ?? start) ? label : null}
    </div>
  );
};

/** An L x 12 strip drawn to scale (ppc px per cm), its greedy squares appearing one by one at `starts`. */
const StripFig: React.FC<{ L: number; x: number; y: number; ppc?: number; starts: number[]; outlineAt?: number; amber?: boolean; end?: number; labels?: boolean }> = ({
  L, x, y, ppc = 14, starts, outlineAt, amber = false, end = INF, labels = true,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const sqs = layout(L, 12);
  const oa = outlineAt ?? starts[0];
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: L * ppc, height: 12 * ppc, boxSizing: 'border-box', border: `4px dashed ${MET}`, borderRadius: 4, opacity: ease(f, oa, 8) * (1 - ease(f, end - 7, 7)) }} />
      {sqs.map((q, k) => (
        <Cell key={k} x={x + q.x * ppc} y={y + q.y * ppc} s={q.s * ppc} col={sizeCol(q.s, amber)} start={starts[k] ?? starts[starts.length - 1]} end={end} label={labels ? q.s : undefined} />
      ))}
    </>
  );
};

const Hatch: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; col?: string }> = ({ x, y, w, h, start, end = INF, col = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `4px dashed ${col}`, borderRadius: 4, background: `repeating-linear-gradient(45deg, ${hexA(col, 0.22)} 0 10px, transparent 10px 20px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** Vertical or horizontal brace-like bracket with a label (label placed by the caller). */
const Bracket: React.FC<{ x: number; y: number; len: number; vertical?: boolean; start: number; end?: number; col?: string }> = ({ x, y, len, vertical = false, start, end = INF, col = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return vertical
    ? <div style={{ position: 'absolute', left: x, top: y, width: 18, height: len * p, borderRight: `6px solid ${col}`, borderTop: `6px solid ${col}`, borderBottom: `6px solid ${col}`, borderRadius: '0 10px 10px 0', boxSizing: 'border-box', opacity: 1 - ease(f, end - 7, 7) }} />
    : <div style={{ position: 'absolute', left: x, top: y, width: len * p, height: 18, borderLeft: `6px solid ${col}`, borderTop: `6px solid ${col}`, borderRight: `6px solid ${col}`, borderRadius: '10px 10px 0 0', boxSizing: 'border-box', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Scissors: React.FC<{ x: number; y: number; angle: number; size?: number }> = ({ x, y, angle, size = 84 }) => (
  <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 }} width={size} height={size} viewBox="-30 -30 60 60">
    {[1, -1].map((sg) => (
      <g key={sg} transform={`rotate(${sg * angle})`}>
        <line x1={0} y1={-2} x2={0} y2={26} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <circle cx={sg * 3} cy={-14} r={8} fill="none" stroke={VIO} strokeWidth={4} />
      </g>
    ))}
  </svg>
);

/** Thin double-headed dimension arrow x1..x2 at height y, with a gap in the middle for the "?". */
const DimArrow: React.FC<{ x1: number; x2: number; y: number; gap: number; sw: number; hs: number }> = ({ x1, x2, y, gap, sw, hs }) => {
  const m = (x1 + x2) / 2;
  const hd = (x: number, d: number) => `${x},${y} ${x + d * hs},${y - hs * 0.6} ${x + d * hs},${y + hs * 0.6}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={x1 + hs} y1={y} x2={m - gap} y2={y} stroke={C.ink} strokeWidth={sw} strokeLinecap="round" />
      <line x1={m + gap} y1={y} x2={x2 - hs} y2={y} stroke={C.ink} strokeWidth={sw} strokeLinecap="round" />
      <polygon points={hd(x1, 1)} fill={C.ink} />
      <polygon points={hd(x2, -1)} fill={C.ink} />
    </svg>
  );
};

const snipPulse = (f: number, t: number) => (f < t || f > t + 14 ? 0 : Math.sin((Math.PI * (f - t)) / 14));

/** The off-scale rectangle (w x h px at scale s): dashed first cut, tinted first square, 12 on the right, ? below. */
const OffFig: React.FC<{ x: number; y: number; w: number; h: number; s?: number; num: string; start?: number; snips?: number[]; qAt?: number; scissors?: boolean; end?: number }> = ({
  x, y, w, h, s = 1, num, start = 0, snips = [], qAt, scissors = true, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W = w * s, H = h * s;
  const pulse = Math.max(0, ...snips.map((t) => snipPulse(f, t)));
  const nudge = -12 * pulse;
  const qp = qAt === undefined ? 0 : snipPulse(f, qAt) * 1;
  const op = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <div style={{ position: 'absolute', left: x, top: y, width: W, height: H, boxSizing: 'border-box', border: `6px solid ${C.ink}`, borderRadius: 6, background: '#fff' }} />
      <div style={{ position: 'absolute', left: x, top: y, width: H, height: H, boxSizing: 'border-box', background: hexA(GRN, 0.3), border: `6px solid ${GRN}`, borderRadius: 6, transform: `translateX(${nudge}px)` }} />
      <div style={{ position: 'absolute', left: x + H - 3, top: y - 14, height: H + 14, borderLeft: `5px dashed ${C.ink}` }} />
      {scissors && <Scissors x={x + H} y={y - 40 + 0} angle={snips.length ? 28 - 24 * pulse : 14} size={76 * Math.max(0.8, s)} />}
      <div style={{ position: 'absolute', left: x + W + 20, top: y + H / 2 - 40, fontSize: 64, fontWeight: 900, lineHeight: 1.2 }}>{num}</div>
      <DimArrow x1={x} x2={x + W} y={y + H + 8 + 43 * 0.9 + 8} gap={48} sw={5} hs={14} />
      <div style={{ position: 'absolute', left: x + W / 2 - 30, top: y + H + 8, width: 60, textAlign: 'center', fontSize: 72, fontWeight: 900, fontStyle: 'italic', color: VIO, transform: `scale(${1 + 0.35 * qp})` }}>?</div>
    </div>
  );
};
const BIG = { w: 630, h: 300 };
const VAR = { w: 600, h: 190 };

// ---------- question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; variant?: boolean; m?: number[]; dim?: boolean }> = ({ x = 60, y = 125, w, variant = false, m = [], dim = false }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  const n = variant ? 10 : 12;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, opacity: dim ? 0.92 : 1, ...fadeUp(f, 0, 8) }}>
      A rectangle is {mk(g(0), `${n} cm wide`)} and {mk(g(1), `more than ${n} cm long`)}, with {mk(g(2), 'whole-number sides')}.{' '}
      {variant
        ? <>Cut the {mk(g(3), 'largest squares the same way')} and get {mk(g(4), 'exactly 4 squares')}. How many lengths are possible?</>
        : <>Zoe cuts off the largest square she can, then {mk(g(3), 'the largest square she can from what is left, and so on, until the last piece is a square')}. She gets {mk(g(4), 'exactly 4 squares')}. How many lengths are possible?</>}
    </div>
  );
};
const VALS = [1, 2, 3, 4, 6];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <OffFig x={645} y={300} w={BIG.w} h={BIG.h} num="12" snips={[wf(scene, 0, 'snips'), wf(scene, 0, 'again'), wf(scene, 0, 'again', 0, 0, 1)]} qAt={wf(scene, 0, 'how long')} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 3, 'one two three four six', 'possible');
  return (
    <>
      <OffFig x={645 + 655 * k} y={300 - 130 * k} w={BIG.w} h={BIG.h} s={1 - 0.4 * k} num="12" />
      <QCard w={1200} m={[wf(scene, 1, 'wide'), wf(scene, 1, 'longer than'), wf(scene, 1, 'whole-number'), wf(scene, 2, 'cuts'), wf(scene, 3, 'exactly')]} />
      <ChoiceRow x={60} y={700} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <OffFig x={708} y={200} w={BIG.w} h={BIG.h} s={0.8} num="12" />
    <Chip x={420} y={610} center start={wf(scene, 0, 'width stays twelve', 2)} color={GRN} soft size={52}>width = 12</Chip>
    <Chip x={960} y={610} center start={wf(scene, 0, 'more than twelve')} color={VIO} soft size={52}>length <span style={{ color: RED, fontWeight: 900 }}>&gt;</span> 12</Chip>
    <Chip x={1500} y={610} center start={wf(scene, 0, 'exactly')} color={GRN} soft size={52}>exactly 4 squares</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1230} dim />
    <ChoiceRow x={60} y={700} size={52} />
    <OffFig x={1000} y={640} w={BIG.w} h={BIG.h} s={0.4} num="12" />
    <Countdown scene={scene} seconds={5} x={1620} y={450} tick={TICK} />
  </>
);

// ---------- solution 1: the case cards ----------
const CASES: [string, string][] = [['4', '4 squares of 12'], ['3', '3 squares of 12'], ['2', '2 squares of 12'], ['1', '1 square of 12']];
const CaseCards: React.FC<{ x: number; y: number; starts: number[]; active?: (f: number) => number; bad?: number; badAt?: number; good?: number[] }> = ({ x, y, starts, active, bad, badAt = INF }) => {
  const f = useCurrentFrame();
  const act = active ? active(f) : -1;
  return (
    <>
      {CASES.map(([, t], i) => {
        if (f < starts[i]) return null;
        const p = pop(f, starts[i]);
        const isBad = bad === i && f >= badAt;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * 130, width: 860, height: 108, whiteSpace: 'nowrap', boxSizing: 'border-box', background: '#fff', border: `6px solid ${isBad ? RED : act === i ? GRN : C.line}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', fontSize: 52, fontWeight: 900, color: C.ink, transform: `scale(${Math.min(1, p)})`, opacity: ease(f, starts[i], 6), boxShadow: act === i ? `0 0 0 6px ${hexA(GRN, 0.18)}` : '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ width: 64, height: 64, borderRadius: '50%', background: isBad ? RED : act === i ? GRN : MET, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>{CASES[i][0]}</span>
            <span>{t}</span>
            {isBad && <span style={{ marginLeft: 'auto', color: RED, fontSize: 48 }}>✗ too many</span>}
          </div>
        );
      })}
    </>
  );
};

const SolSetup: SceneComponent = ({ scene }) => {
  const SX = 90, SY = 330, P = 14;
  const [a, b] = sq(scene, 1, 'twelve twelve', 'cuts');
  const less = wf(scene, 1, 'as many as fit', 2);
  const cs = sq(scene, 2, 'four three two one', 'first');
  return (
    <>
      {/* the long generic strip: 3 squares of 12 and a leftover narrower than 12 */}
      <Hatch x={SX + 3 * 12 * P} y={SY} w={100} h={12 * P} start={at(scene, 1)} />
      <Cell x={SX} y={SY} s={12 * P} col={GRN} start={a + 4} label={12} />
      <Cell x={SX + 12 * P} y={SY} s={12 * P} col={GRN} start={b + 8} label={12} />
      <Cell x={SX + 24 * P} y={SY} s={12 * P} col={GRN} start={wf(scene, 1, 'squares') + 6} label={12} lstart={wf(scene, 1, 'squares') + 6} />
      <Label x={SX + 3 * 12 * P + 50} y={SY + 12 * P + 14} start={less} size={48} color={RED} w={330}>less than 12</Label>
      <CaseCards x={960} y={170} starts={cs} />
      <Win from={wf(scene, 2, 'five')} to={INF}>
        <div style={{ position: 'absolute', left: 960, top: 170 + 4 * 130, width: 860, height: 108, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 26, display: 'flex', alignItems: 'center', padding: '0 28px', fontSize: 48, fontWeight: 900, color: RED, whiteSpace: 'nowrap', opacity: 0.8 }}>5 or more ✗</div>
      </Win>
    </>
  );
};

const SolFourThree: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const P = 14, SX = 100, SY = 300;
  const t4 = [wf(scene, 0, 'four'), wf(scene, 0, 'squares', 0, 4), wf(scene, 0, 'of twelve', 1, 0), wf(scene, 0, 'work')];
  const t3 = [wf(scene, 1, 'three'), wf(scene, 1, 'squares', 0, 4), wf(scene, 1, 'twelve')];
  return (
    <>
      <CaseCards x={960} y={170} starts={[0, 0, 0, 0]} active={(f) => (f >= L1 ? 1 : 0)} bad={1} badAt={wf(scene, 2, 'too many')} />
      {/* L1: four 12-squares, nothing left */}
      <StripFig L={48} x={SX} y={SY} ppc={P} starts={t4} end={L1} />
      <Label x={SX + 24 * P} y={SY + 12 * P + 14} size={60} weight={900} color={OK} start={wf(scene, 0, 'forty-eight')} end={L1}>48</Label>
      {/* L2: three squares, nothing left */}
      <StripFig L={36} x={SX} y={SY} ppc={P} starts={t3} outlineAt={L1} />
      <Chip x={SX + 18 * P} y={SY + 12 * P + 14} center start={wf(scene, 1, 'make only three', 2)} end={L2} color={RED} size={52}>only 3 squares</Chip>
      {/* L3: three squares plus a leftover strip */}
      <Hatch x={SX + 36 * P} y={SY} w={70} h={12 * P} start={wf(scene, 2, 'leftover')} />
      <Chip x={SX + 24 * P} y={SY + 12 * P + 14} center start={wf(scene, 2, 'two more', 1)} color={RED} size={52}>+ 2 or more</Chip>
    </>
  );
};

const CaseTag: React.FC<{ text: string }> = ({ text }) => (
  <Chip x={100} y={170} start={0} color={MET} soft size={52}>{text}</Chip>
);

const SolTwo: SceneComponent = ({ scene }) => {
  const P = 14, SX = 100, SY = 340;
  const L1 = at(scene, 1), L2 = at(scene, 3);
  const [s1, s2] = [wf(scene, 0, 'two'), wf(scene, 0, 'squares', 0, 2)];
  const sixA = wf(scene, 2, 'six'), sixB = wf(scene, 2, 'six', 0, 0, 1);
  const snap = wf(scene, 2, 'equal');
  const LX = SX + 24 * P;
  return (
    <>
      <CaseTag text="Case: 2 squares of 12" />
      <StripFig L={24} x={SX} y={SY} ppc={P} starts={[s1 + 4, s2 + 10]} />
      <Hatch x={LX} y={SY} w={100} h={12 * P} start={wf(scene, 0, 'strip')} end={L1} />
      {/* L2: the first square is as wide as the strip; what is left must match it */}
      <Cell x={LX} y={SY} s={6 * P} col={VIO} start={wf(scene, 1, 'first')} end={snap} />
      <Hatch x={LX} y={SY + 6 * P} w={6 * P} h={6 * P} start={wf(scene, 1, 'left')} end={snap} col={VIO} />
      <Label x={LX + 230} y={SY + 8 * P} center={false} start={wf(scene, 1, 'left')} end={snap} size={48} weight={900} color={VIO}>same size?</Label>
      <Hatch x={LX} y={SY} w={6 * P} h={12 * P} start={snap} end={sixA} />
      <Label x={LX + 50} y={SY + 50} start={wf(scene, 0, 'strip')} end={L1} size={72} weight={900} color={VIO}><i>?</i></Label>
      <Label x={LX + 3 * P} y={SY + 50} start={snap} end={sixA} size={72} weight={900} color={VIO}><i>?</i></Label>
      <Bracket x={LX + 112} y={SY} len={12 * P} vertical start={wf(scene, 0, 'twelve', 0, 0, 1)} end={L2} />
      <Label x={LX + 142} y={SY + 6 * P - 32} center={false} start={wf(scene, 0, 'twelve', 0, 0, 1)} end={L2} size={60} weight={900}>12</Label>
      <Chip x={SX + 12 * P} y={SY + 12 * P + 30} center start={wf(scene, 0, 'exactly')} end={L1} color={VIO} soft size={52}>exactly 2 squares</Chip>
      <Cell x={LX} y={SY} s={6 * P} col={VIO} start={sixA + 2} label={6} />
      <Cell x={LX} y={SY + 6 * P} s={6 * P} col={VIO} start={sixB + 2} label={6} />
      <EqSplit x={100} y={620} parts={[[T`12`, wf(scene, 3, 'twelve')], [T`+\,12`, wf(scene, 3, 'twelve', 0, 0, 1)], [T`+\,6`, wf(scene, 3, 'six')], [T`=\,30`, wf(scene, 3, 'thirty')]]} lastColor={OK} size={64} />
    </>
  );
};

const SolOne: SceneComponent = ({ scene }) => {
  const P = 14, SX = 100, SY = 340, OX = 900;
  const L2 = at(scene, 2), L3 = at(scene, 4), L4 = at(scene, 5), L5 = at(scene, 6);
  const three = sq(scene, 4, 'three equal squares', 'option one');
  const bigAt = wf(scene, 5, 'square'), smallA = wf(scene, 5, 'equal'), smallB = wf(scene, 5, 'small');
  const brace = wf(scene, 5, 'side', 0, 8, 0);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  return (
    <>
      <CaseTag text="Case: 1 square of 12" />
      <Cell x={SX} y={SY} s={12 * P} col={GRN} start={w(0, 'one') + 6} label={12} lstart={w(0, 'twelve')} />
      {/* leftover strip, width unknown, then narrower than 12 */}
      <Hatch x={SX + 12 * P} y={SY} w={100} h={12 * P} start={w(0, 'strip')} end={L3} />
      <Label x={SX + 12 * P + 50} y={SY + 50} start={w(0, 'strip')} end={L3} size={72} weight={900} color={VIO}><i>?</i></Label>
      <Chip x={SX + 12 * P + 110} y={SY + 12 * P + 24} center start={w(1, 'three', 0)} end={L3} color={VIO} soft size={52}>exactly 3 squares</Chip>
      {/* why only two options */}
      <Chip x={300} y={SY + 12 * P + 150} center start={wf(scene, 2, 'same')} end={L3} color={MET} soft size={48}>3 the same</Chip>
      <Chip x={800} y={SY + 12 * P + 150} center start={wf(scene, 3, 'big')} end={L3} color={MET} soft size={48}>1 big + 2 equal</Chip>
      {/* option one */}
      <Label x={SX} y={268} center={false} start={L3} size={52} weight={900} color={GRN}>Option 1</Label>
      {[0, 1, 2].map((k) => (
        <Cell key={k} x={SX + 12 * P} y={SY + k * 4 * P} s={4 * P} col={VIO} start={three[k] + 2} />
      ))}
      <Label x={SX + 12 * P + 4 * P + 18} y={SY + 4 * P + 4} center={false} start={w(4, 'four', 0)} size={52} weight={900} color={VIO}>4 × 4</Label>
      <EqSplit x={SX} y={580} size={64} parts={[[T`12`, w(4, 'twelve')], [T`+\,4`, wf(scene, 4, 'plus four')], [T`=\,16`, w(4, 'sixteen')]]} lastColor={OK} />
      {/* option two */}
      <Label x={OX} y={170} center={false} start={L4} size={52} weight={900} color={VIO}>Option 2</Label>
      <Cell x={OX} y={SY} s={12 * P} col={GRN} start={L4} />
      <Cell x={OX + 12 * P} y={SY} s={8 * P} col={VIO} start={bigAt} />
      <Cell x={OX + 12 * P} y={SY + 8 * P} s={4 * P} col={AMB} start={smallA} />
      <Cell x={OX + 12 * P + 4 * P} y={SY + 8 * P} s={4 * P} col={AMB} start={smallB} />
      <Label x={OX + 20 * P + 22} y={SY + 4 * P - 34} center={false} start={w(5, 'big')} size={52} weight={900} color={VIO}>big</Label>
      <Label x={OX + 20 * P + 22} y={SY + 10 * P - 34} center={false} start={w(5, 'small')} size={52} weight={900} color={AMB}>small</Label>
      <Bracket x={OX + 12 * P} y={SY - 26} len={8 * P} start={brace} end={L5} />
      <Label x={OX + 16 * P} y={SY - 98} start={wf(scene, 5, 'two small')} end={L5} size={52} weight={900}>big = 2 small</Label>
      {/* big + small = 12 */}
      <Bracket x={OX + 20 * P + 170} y={SY} len={12 * P} vertical start={w(6, 'big')} />
      <Label x={OX + 20 * P + 208} y={SY + 6 * P - 34} center={false} start={w(6, 'twelve')} size={60} weight={900}>12</Label>
      <EqSplit x={1500} y={SY - 10} size={56} parts={[[T`3\ \text{small} =`, w(6, 'three')], [T`12`, wf(scene, 6, 'twelve', 0, 0, 1)]]} />
      <EqSplit x={1500} y={SY + 90} size={56} parts={[[T`\text{small} =`, wf(scene, 6, 'small', 0, 0, 2)], [T`4`, w(6, 'four')]]} />
      <EqSplit x={1500} y={SY + 190} size={56} parts={[[T`\text{big} =`, wf(scene, 6, 'big', 0, 0, 1)], [T`8`, w(6, 'eight')]]} />
      <EqSplit x={OX} y={680} size={64} parts={[[T`12`, w(7, 'twelve')], [T`+\,8`, w(7, 'eight')], [T`=\,20`, w(7, 'twenty')]]} lastColor={OK} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const P = 10, SX = 260;
  const L = [16, 20, 30, 48];
  const t = [wf(scene, 0, 'sixteen'), wf(scene, 0, 'twenty'), wf(scene, 0, 'thirty'), wf(scene, 0, 'forty-eight')];
  const ans = at(scene, 1, 0.05);
  const end = lineEnd(scene, 1);
  return (
    <>
      {L.map((n, i) => {
        const y = 125 + i * 142;
        return (
          <div key={n}>
            <Label x={110} y={y + 20} center={false} start={t[i]} size={64} weight={900} color={OK}>{n}</Label>
            <StripFig L={n} x={SX} y={y} ppc={P} starts={layout(n, 12).map((_, k) => t[i] + 4 + k * 7)} />
          </div>
        );
      })}
      <ChoiceRow x={100} y={700} greenAt={ans} />
      <BadgePill x={900} y={330} text="4 lengths" start={ans} />
      <Confetti x={1250} y={300} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

const BadgePill: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 70, padding: '10px 56px', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{text}</div>
  );
};

// ---------- solution 2: build it backwards ----------
const U = 48;
const FAINT = 'rgba(141, 154, 179, 0.16)';
const Shape: React.FC<{ x: number; y: number; w: number; h: number; u?: number; start: number; end?: number; flash?: boolean; pulseAt?: number; bycol?: boolean }> = ({
  x, y, w, h, u = U, start, end = INF, flash = true, pulseAt, bycol = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sqs = layout(w, h);
  const p = ease(f, start, 10);
  const pl = pulseAt === undefined ? 0 : snipPulse(f, pulseAt) ;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * u, height: h * u, opacity: p * (1 - ease(f, end - 7, 7)), transform: `scale(${(0.92 + 0.08 * p) * (1 + 0.1 * pl)})`, transformOrigin: '50% 50%', filter: pl > 0.05 ? `drop-shadow(0 0 ${14 * pl}px ${VIO})` : undefined }}>
      {sqs.map((q, k) => {
        const hot = flash && k === 0 && f < start + 44;
        const col = bycol ? sizeCol(q.s * 1) : MET;
        return (
          <div key={k} style={{ position: 'absolute', left: q.x * u, top: q.y * u, width: q.s * u, height: q.s * u, boxSizing: 'border-box', border: `4px solid ${hot ? GRN : col}`, background: hot ? hexA(GRN, 0.5) : bycol ? hexA(col, 0.25) : FAINT, borderRadius: 3 }} />
        );
      })}
    </div>
  );
};

const Arr: React.FC<{ p: [number, number, number, number]; start: number; end?: number; col?: string }> = ({ p: [x1, y1, x2, y2], start, end = INF, col = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * t, ey = y1 + (y2 - y1) * t;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (r: number) => ex - Math.cos(a + r) * 22, hy = (r: number) => ey - Math.sin(a + r) * 22;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={col} strokeWidth={6} strokeLinecap="round" />
      {t > 0.85 && <polygon points={`${ex},${ey} ${hx(0.45)},${hy(0.45)} ${hx(-0.45)},${hy(-0.45)}`} fill={col} />}
    </svg>
  );
};

const TS: Record<string, { x: number; y: number; w: number; h: number; col: number }> = {
  s11: { x: 150, y: 230, w: 1, h: 1, col: 0 }, s21: { x: 150, y: 450, w: 2, h: 1, col: 0 },
  s32: { x: 620, y: 220, w: 3, h: 2, col: 1 }, s31: { x: 620, y: 520, w: 3, h: 1, col: 1 },
  s53: { x: 1230, y: 130, w: 5, h: 3, col: 2 }, s52: { x: 1230, y: 320, w: 5, h: 2, col: 2 },
  s43: { x: 1230, y: 470, w: 4, h: 3, col: 2 }, s41: { x: 1230, y: 670, w: 4, h: 1, col: 2 },
};
const TL: Record<string, [string, number, number]> = {
  s11: ['1 × 1', 224, 225], s21: ['2 × 1', 150, 508], s32: ['3 × 2', 620, 326], s31: ['3 × 1', 620, 578],
  s53: ['5 × 3', 1500, 172], s52: ['5 × 2', 1500, 338], s43: ['4 × 3', 1500, 512], s41: ['4 × 1', 1500, 664],
};
const TA: Record<string, [number, number, number, number]> = {
  a1: [174, 290, 174, 442], a2: [258, 466, 606, 272], a3: [258, 490, 606, 544],
  a4: [774, 255, 1216, 200], a5: [774, 285, 1216, 368], a6: [774, 534, 1216, 542], a7: [774, 556, 1216, 694],
};
/** The whole tree. `st` = start frame per shape / arrow key (absent = already there), `lab` = start per label. */
const Tree: React.FC<{ st: Record<string, number>; lab?: Record<string, number>; labels?: boolean; flash?: boolean; pulse?: number[] }> = ({ st, lab = {}, labels = true, flash = true, pulse = [] }) => (
  <>
    {Object.entries(TA).map(([k, p]) => (st[k] === undefined ? <Arr key={k} p={p} start={-100} /> : <Arr key={k} p={p} start={st[k]} />))}
    {Object.entries(TS).map(([k, s]) => (
      <Shape key={k} x={s.x} y={s.y} w={s.w} h={s.h} start={st[k] ?? -100} flash={flash} pulseAt={pulse[s.col]} />
    ))}
    {labels && Object.entries(TL).map(([k, [t, x, y]]) => (
      <Label key={k} x={x} y={y} center={false} size={52} weight={900} color={C.ink} start={lab[k] ?? -100}>{t}</Label>
    ))}
  </>
);

/** A "✓ n goes into 12" tick: the check and number first, the rest on its own frame. */
const Tick: React.FC<{ x: number; y: number; a: number; b: number; n: number; into?: number; suffix?: string }> = ({ x, y, a, b, n, into = 12, suffix = ' goes into' }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: OK, transform: `scale(${Math.min(1, pop(f, a))})`, transformOrigin: '0 50%' }}>
      ✓ {n}<span style={{ opacity: ease(f, b, 8) }}>{suffix} {into}</span>
    </div>
  );
};

const Rewind: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x - 55, top: y - 55, opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)), transform: `rotate(${-(f - start) * 3}deg)` }} width={110} height={110} viewBox="-55 -55 110 110">
      <path d="M 0 -38 A 38 38 0 1 0 38 0" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      <polygon points="-18,-60 -18,-16 -50,-38" fill={VIO} />
    </svg>
  );
};

const STRETCH: [string, number, number, number, number, number][] = [
  ['5 × 3', 5, 3, 20, 12, 0], ['5 × 2', 5, 2, 30, 12, 1], ['4 × 3', 4, 3, 16, 12, 2], ['4 × 1', 4, 1, 48, 12, 3],
];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const st = {
    s11: w(0, 'last', 0, 0, 0), a1: w(3, 'glue'), s21: w(3, 'two'),
    a2: w(4, 'long'), s32: w(4, 'get three', 1), a3: w(4, 'short'), s31: w(4, 'three by one'),
    a4: w(5, 'grows'), s53: w(5, 'five by three'), a5: w(5, 'or to'), s52: w(5, 'five by two'),
    a6: w(6, 'grows'), s43: w(6, 'four by three'), a7: w(6, 'or else'), s41: w(6, 'four by one'),
  };
  const lab = {
    s11: w(1, 'one by one', 2), s21: w(3, 'two by one', 2), s32: w(4, 'three by two', 2), s31: w(4, 'three by one', 2),
    s53: w(5, 'five by three', 2), s52: w(5, 'five by two', 2), s43: w(6, 'four by three', 2), s41: w(6, 'four by one', 2),
  };
  const same = w(2, 'same size');
  const B0 = A(7), C0 = A(10);
  const rowY = (k: number) => 150 + k * 175;
  const shapeCx = 110;
  const eqParts: [string, number][][] = [
    [[T`5 \times 3`, w(7, 'five')], [T`\to\,20`, w(7, 'twenty')], [T`\times\,12`, w(7, 'twelve', 0, 0, 1)]],
    [[T`5 \times 2`, w(8, 'five')], [T`\to\,30`, w(8, 'thirty')], [T`\times\,12`, w(8, 'twelve')]],
    [[T`4 \times 3`, w(8, 'four')], [T`\to\,16`, w(8, 'sixteen')], [T`\times\,12`, w(8, 'sixteen', 0, 8)]],
    [[T`4 \times 1`, w(8, 'four', 0, 0, 1)], [T`\to\,48`, w(8, 'forty-eight')], [T`\times\,12`, w(8, 'forty-eight', 0, 8)]],
  ];
  const grow = [w(7, 'becomes'), w(8, 'becomes'), w(8, 'becomes', 0, 0, 1), w(8, 'forty-eight', 0, -14)];
  const smallAt = w(7, 'shape');
  const tickA = [w(9, 'three'), w(9, 'two'), w(9, 'three'), w(9, 'one')];
  const tickB = w(9, 'goes');
  return (
    <>
      {/* L1-L6: the tree grows */}
      <Win from={0} to={B0}>
        <Tree st={st} lab={lab} />
        <Rewind x={560} y={330} start={w(0, 'backwards')} end={A(4)} />
        <Label x={224} y={290} center={false} start={w(0, 'last')} end={same} size={52} weight={800} color={VIO}>last piece</Label>
        <Label x={224} y={290} center={false} start={same} end={A(3)} size={52} weight={800} color={VIO}>same size</Label>
        <Label x={256} y={284} center={false} start={st.a2} size={52} weight={800} color={MET}>long side</Label>
        <Label x={300} y={548} center={false} start={st.a3} size={52} weight={800} color={MET}>short side</Label>
        <Chip x={960} y={690} center start={w(3, 'whole')} end={A(4)} color={GRN} soft size={52}>new square = a whole side</Chip>
        <Label x={1500} y={770} start={w(6, 'four', 0, 0, 2)} size={52} weight={900} color={GRN}>4 squares each</Label>
      </Win>
      {/* L7-L9: stretch each shape until the short side is 12 */}
      <Win from={B0} to={C0}>
        {STRETCH.map(([lbl, sw, sh, L, , k], i) => {
          const u = 32;
          const small = { x: shapeCx, y: rowY(k) + (96 - sh * u) / 2 };
          const g = ease(f, grow[i], 22);
          const wpx = (sw * u) + (L * 8 - sw * u) * g;
          return (
            <div key={lbl}>
              <Shape x={small.x} y={small.y} w={sw} h={sh} u={u} start={smallAt + i * 3} flash={false} end={grow[i] - 2} />
              <div style={{ position: 'absolute', left: 950, top: rowY(k), width: wpx, height: 96, opacity: ease(f, grow[i], 6) }}>
                {layout(L, 12).map((q, j) => {
                  const sc = wpx / (L * 8);
                  return <div key={j} style={{ position: 'absolute', left: q.x * 8 * sc, top: q.y * 8, width: q.s * 8 * sc, height: q.s * 8, boxSizing: 'border-box', border: `4px solid ${sizeCol(q.s)}`, background: hexA(sizeCol(q.s), 0.25), borderRadius: 3 }} />;
                })}
              </div>
              <EqSplit x={330} y={rowY(k) + 16} size={56} parts={eqParts[i]} />
              <Tick x={1400} y={rowY(k) + 18} a={tickA[i]} b={tickB} n={sh} />
            </div>
          );
        })}
        <Chip x={1500} y={rowY(0) + 20} center start={w(7, 'twelve')} end={A(9)} color={VIO} soft size={52}>short side = 12</Chip>
      </Win>
      {/* L10: when to pick it */}
      <Win from={C0} to={INF}>
        <Tree st={{}} labels={false} flash={false} pulse={[w(10, 'shapes'), w(10, 'to'), w(10, 'build')]} />
        <Card x={200} y={735} w={1000} h={100} start={w(10, 'pick')} color={VIO} />
        <Label x={700} y={753} start={w(10, 'pick')} size={56} weight={900}>Pick it when: <span style={{ color: VIO, opacity: ease(f, w(10, 'only'), 8) }}>only a few squares</span></Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ letter: string; v: number; start: number; end?: number }> = ({ letter, v, start, end = INF }) => (
  <Chip x={150} y={185} start={start} end={end} color={RED} size={60}>{letter} · {v}</Chip>
);
const LenTile: React.FC<{ x: number; y: number; n: number; start: number; lit: boolean; litAt?: number; end?: number }> = ({ x, y, n, start, lit, litAt = start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = lit && f >= litAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 220, height: 120, boxSizing: 'border-box', borderRadius: 24, background: on ? hexA(OK, 0.18) : '#eceef3', border: `6px solid ${on ? OK : '#c9ceda'}`, color: on ? OK : '#aab0bf', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8), transform: `scale(${Math.min(1, pop(f, start))})` }}>{n}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = A(1), L2 = A(2), L3 = A(3), L4 = A(4), L6 = A(6);
  const P = 24;
  const sizeAt = [w(3, 'twelve'), w(3, 'eight'), w(3, 'fours')];
  void f;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      <TrapChip letter="E" v={6} start={w(0, 'six')} end={L2} />
      <TrapChip letter="C" v={3} start={w(2, 'three')} end={L4} />
      <TrapChip letter="B" v={2} start={w(4, 'two')} end={L6} />
      <TrapChip letter="A" v={1} start={w(6, 'one')} />
      {/* E: forgot length > 12 */}
      <Label x={150} y={310} center={false} start={w(0, 'forgot')} end={L1} size={60} weight={900} color={RED}>forgot: length &gt; 12</Label>
      <Win from={L1} to={L2}>
        {[0, 1, 2, 3].map((k) => (
          <Cell key={k} x={200 + k * P * 3} y={380} s={P * 3} col={AMB} start={w(1, 'four') + k * 5} />
        ))}
        <Label x={200} y={380 + P * 3 + 12} center={false} start={w(1, 'twelve')} size={52} weight={900}>12 × 3</Label>
        <Cell x={760} y={380} s={P * 9} col={VIO} start={w(1, 'a nine')} />
        {[0, 1, 2].map((k) => (
          <Cell key={k} x={760 + P * 9} y={380 + k * P * 3} s={P * 3} col={AMB} start={w(1, 'three threes') + k * 6} />
        ))}
        <Label x={760} y={380 + P * 9 + 12} center={false} start={w(1, 'nine', 0, 0, 0)} size={52} weight={900}>12 × 9</Label>
        <Chip x={200} y={560} start={w(1, 'three', 0, 0, 1)} color={RED} size={52}>length &lt; 12</Chip>
        <Chip x={760} y={690} start={w(1, 'threes')} color={RED} size={52}>length &lt; 12</Chip>
      </Win>
      {/* C: leftover strip always equal squares -> 20 has three sizes */}
      <Label x={150} y={310} center={false} start={w(2, 'strip')} end={L3} size={56} weight={900} color={RED}>leftover strip = equal squares?</Label>
      <Win from={L3} to={L4}>
        <Label x={150} y={310} center={false} start={w(3, 'twenty')} size={60} weight={900} color={OK}>20</Label>
        <StripFig L={20} x={150} y={400} ppc={14} starts={[sizeAt[0], sizeAt[1], sizeAt[2], sizeAt[2] + 8]} outlineAt={w(3, 'twenty')} amber labels={false} />
        <Label x={150 + 6 * 14} y={400 + 6 * 14 - 34} start={sizeAt[0]} size={52} weight={900}>12</Label>
        <Label x={150 + 12 * 14 + 4 * 14} y={400 + 4 * 14 - 34} start={sizeAt[1]} size={52} weight={900}>8</Label>
        <Label x={150 + 12 * 14 + 2 * 14} y={400 + 12 * 14 + 12} start={sizeAt[2]} size={52} weight={900} color={AMB}>4</Label>
        <Label x={150 + 12 * 14 + 6 * 14} y={400 + 12 * 14 + 12} start={sizeAt[2] + 8} size={52} weight={900} color={AMB}>4</Label>
        <Chip x={700} y={440} start={w(3, 'three')} color={RED} size={60}>3 sizes</Chip>
      </Win>
      {/* B: only one square of 12 */}
      <Win from={L4} to={L6}>
        <LenTile x={200} y={440} n={16} start={w(4, 'one')} lit litAt={w(4, 'one')} />
        <LenTile x={470} y={440} n={20} start={w(4, 'one', 0, 6)} lit />
        <LenTile x={740} y={440} n={30} start={w(5, 'thirty')} lit={false} />
        <LenTile x={1010} y={440} n={48} start={w(5, 'forty-eight')} lit={false} />
        <Label x={875} y={590} start={w(5, 'misses')} size={60} weight={900} color={RED}>missed</Label>
      </Win>
      {/* A: only 48 */}
      <Win from={L6} to={INF}>
        <LenTile x={200} y={440} n={16} start={w(6, 'in a row')} lit={false} />
        <LenTile x={470} y={440} n={20} start={w(6, 'in a row', 0, 5)} lit={false} />
        <LenTile x={740} y={440} n={30} start={w(6, 'in a row', 0, 10)} lit={false} />
        <LenTile x={1010} y={440} n={48} start={w(6, 'forty-eight')} lit />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={125} w={1800} variant m={[wf(scene, 0, 'ten'), wf(scene, 0, 'more than'), wf(scene, 0, 'whole-number'), wf(scene, 1, 'cut'), wf(scene, 1, 'exactly')]} />
    <OffFig x={660} y={470} w={VAR.w} h={VAR.h} num="10" qAt={wf(scene, 1, 'how many')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={125} w={1300} variant />
    <OffFig x={160} y={560} w={VAR.w} h={VAR.h} s={0.7} num="10" />
    <Countdown scene={scene} seconds={5} x={1620} y={450} tick={TICK} />
  </>
);

const VShapes: [string, number, number][] = [['5 × 3', 5, 3], ['5 × 2', 5, 2], ['4 × 3', 4, 3], ['4 × 1', 4, 1]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const A = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const L3 = A(2), L4 = A(3);
  const t0 = [w(0, 'five by three'), w(0, 'five by two'), w(0, 'four by three'), w(0, 'four by one')];
  const xs = [150, 560, 970, 1380];
  const good = [false, true, false, true];
  const tickAt = [w(1, 'doesn\'t', 0, -20) , w(1, 'two'), w(1, 'but'), w(1, 'one')];
  void tickAt;
  return (
    <>
      <Win from={0} to={L3}>
        {VShapes.map(([lbl, sw, sh], i) => (
          <div key={lbl}>
            <Shape x={xs[i]} y={300} w={sw} h={sh} u={40} start={t0[i]} flash={false} />
            <Label x={xs[i]} y={300 + 3 * 40 + 24} center={false} start={t0[i] + 6} size={52} weight={900}>{lbl}</Label>
          </div>
        ))}
        <Chip x={960} y={150} center start={w(1, 'stretch')} end={L3} color={VIO} soft size={52}>short side → 10</Chip>
        <Tick x={xs[1]} y={300 + 3 * 40 + 100} a={w(1, 'two')} b={w(1, 'go')} n={2} into={10} suffix=" into" />
        <Tick x={xs[3]} y={300 + 3 * 40 + 100} a={w(1, 'one')} b={w(1, 'go', 0, 6)} n={1} into={10} suffix=" into" />
        <Chip x={xs[0]} y={300 + 3 * 40 + 100} start={w(1, 'doesn\'t', 0, -10)} color={RED} soft size={52}>✗ 3 into 10</Chip>
        <Chip x={xs[2]} y={300 + 3 * 40 + 100} start={w(1, 'doesn\'t', 0, -2)} color={RED} soft size={52}>✗ 3 into 10</Chip>
      </Win>
      <Win from={L3} to={INF}>
        <Shape x={xs[1]} y={150} w={5} h={2} u={32} start={0} flash={false} />
        <Shape x={xs[3]} y={150} w={4} h={1} u={32} start={0} flash={false} />
        <EqSplit x={300} y={330} size={64} parts={[[T`5 \times 2`, w(2, 'five')], [T`\to\,25`, w(2, 'twenty-five')], [T`\times\,10`, w(2, 'ten')]]} lastColor={OK} />
        <EqSplit x={300} y={450} size={64} parts={[[T`4 \times 1`, w(2, 'four')], [T`\to\,40`, w(2, 'forty')], [T`\times\,10`, w(2, 'ten', 0, 0, 1)]]} lastColor={OK} />
        <Label x={960} y={600} start={L4} end={A(4)} size={80} weight={900} color={VIO}>How many lengths?</Label>
        <Confetti x={1560} y={520} start={end} seed={7} />
        <Badge x={1560} y={520} value="2" start={A(4) + 2} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const rounds = [w(0, 'count'), w(0, 'the', 0, 0, 1), w(0, 'rounds')];
  const P = 14, RX = 1250, RY0 = 380;
  const mini: [number, number][] = [[1, 1], [2, 1], [3, 2], [5, 3]];
  const mx = [100, 220, 400, 640];
  const ts = [w(1, 'glue'), w(1, 'squares'), w(1, 'from'), w(1, 'last')];
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={100} y={250} center={false} start={w(0, 'biggest-square')} size={60} weight={900} w={1000}>Cuts come in rounds of equal squares</Label>
        <Label x={100} y={420} center={false} start={w(0, 'so')} size={60} weight={900} color={GRN} w={1000}>Count the rounds</Label>
        <StripFig L={20} x={RX} y={RY0} ppc={P} starts={[w(0, 'biggest-square'), w(0, 'cuts'), w(0, 'in'), w(0, 'rounds')]} amber labels={false} />
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ position: 'absolute', left: [RX + 44, RX + 300, RX + 300][k], top: [RY0 + 12 * P + 20, RY0 + 30, RY0 + 110][k], width: 80, height: 80, borderRadius: '50%', background: [GRN, VIO, AMB][k], color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, rounds[k])})` }}>{k + 1}</div>
        ))}
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Label x={100} y={230} center={false} start={w(1, 'work')} size={60} weight={900} color={VIO}>Glue squares on, backwards</Label>
        {mini.map(([sw, sh], i) => (
          <Shape key={i} x={mx[i]} y={460 + (72 - sh * 24)} w={sw} h={sh} u={24} start={ts[i]} flash={false} />
        ))}
        {[0, 1, 2].map((i) => (
          <Arr key={i} p={[mx[i] + mini[i][0] * 24 + 14, 496, mx[i + 1] - 14, 496]} start={ts[i + 1] - 6} />
        ))}
        <Arr p={[820, 496, 1060, 496]} start={w(1, 'then')} />
        <Label x={940} y={420} start={w(1, 'stretch')} size={52} weight={900} color={GRN}>stretch</Label>
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, w(1, 'fit'), 10) }}>
          <StripFig L={20} x={1090} y={450} ppc={8} starts={[0, 0, 0, 0]} labels={false} amber />
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Cut a paper strip into its biggest squares, and tally them yourself. See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': SolSetup,
  'sol1-four-three': SolFourThree,
  'sol1-two': SolTwo,
  'sol1-one': SolOne,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 630 x 300 rectangle with its first dashed cut. No answer, no lengths, no choices.
export const Thumb: React.FC = () => {
  const S = 0.82, W = 630 * S, H = 300 * S;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Keep', <span key="u" style={{ color: RED }}>Cutting…</span>]}>
      <div style={{ position: 'relative', width: 680, height: 560 }}>
        <div style={{ position: 'absolute', left: 20, top: 160, width: W, height: H, boxSizing: 'border-box', border: `10px solid ${C.ink}`, borderRadius: 10, background: '#fff' }} />
        <div style={{ position: 'absolute', left: 20, top: 160, width: H, height: H, boxSizing: 'border-box', border: `10px solid ${GRN}`, background: hexA(GRN, 0.3), borderRadius: 10 }} />
        <div style={{ position: 'absolute', left: 20 + H - 4, top: 130, height: H + 30, borderLeft: `8px dashed ${C.ink}` }} />
        <Scissors x={20 + H} y={92} angle={16} size={140} />
        <div style={{ position: 'absolute', left: 20 + W + 16, top: 160 + H / 2 - 56, fontSize: 104, fontWeight: 900 }}>12</div>
        <DimArrow x1={20} x2={20 + W} y={160 + H + 76} gap={60} sw={8} hs={24} />
        <div style={{ position: 'absolute', left: 20 + W / 2 - 40, top: 160 + H + 4, width: 80, textAlign: 'center', fontSize: 120, fontWeight: 900, fontStyle: 'italic', color: VIO }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void VT;
void gc;
void vc;
void rc;
void Eq;
void Strike;
void Badge;
void W;
