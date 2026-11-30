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

export const SLUG = '2026-11-29-twos-threes-fives';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (words.json; hyphenated numbers are one word, e.g. "twenty-four"). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/\s+/).filter(Boolean);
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
const PCOL: Record<number, string> = { 2: GRN, 3: VIO, 5: AMB };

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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, pad = '8px 28px', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: pad, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; shake?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, shake }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sx = shake === undefined ? 0 : Math.sin((f - shake) * 1.6) * 7 * Math.max(0, 1 - (f - shake) / 26) * (f >= shake ? 1 : 0);
  return <div style={{ position: 'absolute', left: x + sx, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round count / status mark. */
const Dot: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode; pulse?: number }> = ({ x, y, start, end = INF, color = OK, children, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pu = 1 + 0.25 * Math.sin(Math.PI * interpolate(f, [pulse, pulse + 22], [0, 1], clamp));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 72, height: 72, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, start) * pu})`, boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>
      {children}
    </div>
  );
};

// ---------- prime tiles ----------
const Tiles: React.FC<{ cx: number; y: number; scale: number; pulses?: number[]; dim?: number }> = ({ cx, y, scale, pulses = [], dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 240 * scale, top: y, width: 480, height: 140, display: 'flex', gap: 30, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: dim }}>
      {[2, 3, 5].map((n, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * interpolate(f, [pulses[i], pulses[i] + 22], [0, 1], clamp));
        return (
          <div key={n} style={{ width: 140, height: 140, borderRadius: '50%', background: PCOL[n], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, transform: `scale(${1 + 0.16 * p})`, boxShadow: '0 8px 20px rgba(30,40,80,0.18)' }}>{n}</div>
        );
      })}
    </div>
  );
};
const PTile: React.FC<{ n: number; cx: number; y: number; d?: number; start?: number; end?: number }> = ({ n, cx, y, d = 96, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - d / 2, top: y, width: d, height: d, borderRadius: '50%', background: PCOL[n], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(d * 0.6), fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 5px 14px rgba(30,40,80,0.18)' }}>{n}</div>
  );
};

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const Q24: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many whole numbers {mk(m1, 'less than 1000')} have {mk(m2, 'no prime factors other than 2, 3 and 5')}, and have {mk(m3, 'exactly 24 positive factors')}?
    </div>
  );
};
const Q20: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; show20?: number; howAt?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, show20 = 0, howAt = 0, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Whole numbers {mk(m1, 'less than 1000')}, {mk(m2, 'no prime factors other than 2, 3 and 5')}, <span style={{ opacity: ease(f, show20, 10) }}>exactly <b style={{ color: GRN }}>20</b> positive factors.</span>{' '}
      <span style={{ opacity: ease(f, howAt, 10) }}>How many?</span>
    </div>
  );
};
const CHOICES = ['4', '5', '6', '8', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * interpolate(f, [pulses[i], pulses[i] + 26], [0, 1], clamp));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- limit bar and its chips ----------
const BX0 = 140, BX1 = 1440, BY = 745;
const bx = (v: number) => BX0 + 1.3 * v;
const LANE_Y = [672, 598, 524];
const Bar: React.FC<{ start?: number; end?: number }> = ({ start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const p = ease(f, start, 26);
  const o = 1 - ease(f, end - 7, 7);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: BX1, top: 500, width: 440, height: 280, background: 'rgba(239,67,67,0.07)', borderRadius: '0 24px 24px 0', opacity: p }} />
      <div style={{ position: 'absolute', left: BX0, top: BY - 5, width: (BX1 - BX0) * p, height: 10, borderRadius: 5, background: MET }} />
      <div style={{ position: 'absolute', left: BX0 - 4, top: BY - 22, width: 8, height: 44, borderRadius: 4, background: MET, opacity: p }} />
      <div style={{ position: 'absolute', left: BX1 - 7, top: BY - 62, width: 14, height: 88, borderRadius: 7, background: RED, opacity: ease(f, start + 14, 10) }} />
      <div style={{ position: 'absolute', left: BX0 - 60, top: BY + 26, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, start + 8, 8) }}>0</div>
      <div style={{ position: 'absolute', left: BX1 - 90, top: BY + 26, width: 180, textAlign: 'center', fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, start + 18, 8) }}>1000</div>
    </div>
  );
};
const BarChip: React.FC<{ x: number; lane: number; start: number; end?: number; color?: string; text: string; from?: [number, number]; pulse?: number; size?: number; drop?: boolean }> = ({
  x, lane, start, end = INF, color = OK, text, from, pulse = INF, size = 48, drop = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ty = LANE_Y[lane];
  const p = ease(f, start, 26);
  const px = drop ? ease(f, start + 8, 18) : p; // drop = fall first, then go right (passes below the card)
  const py = drop ? ease(f, start, 8) : p;
  const cx = from ? from[0] + (x - from[0]) * px : x;
  const cy = from ? from[1] + (ty - from[1]) * py : ty;
  const sc = (from ? 1 : pop(f, start)) * (1 + 0.2 * Math.sin(Math.PI * interpolate(f, [pulse, pulse + 24], [0, 1], clamp)));
  const landed = !from || px > 0.97;
  return (
    <>
      {lane > 0 && landed && color === OK && <div style={{ position: 'absolute', left: cx - 2, top: cy + 66, width: 4, height: BY - (cy + 66), background: color, opacity: 0.55 * (1 - ease(f, end - 7, 7)) }} />}
      <div style={{ position: 'absolute', left: cx, top: cy, transform: `translateX(-50%) scale(${sc})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: size, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{text}</div>
    </>
  );
};

// ---------- pattern table ----------
const PAT = [T`24`, T`12 \times 2`, T`8 \times 3`, T`6 \times 4`, T`6 \times 2 \times 2`, T`4 \times 3 \times 2`];
const TY = (k: number) => 190 + k * 72;
const TX1 = 80, TX2 = 400, TX3 = 880;
const Status: React.FC<{ k: number; start: number; end?: number; color: string; children: React.ReactNode; soft?: boolean }> = ({ k, start, end, color, children, soft }) => (
  <Chip x={TX3} y={TY(k) + 2} start={start} end={end} color={color} soft={soft} size={48} pad="0px 24px">{children}</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = scene.frames;
  const [t2, t3, t5] = sq(scene, 0, 'twos threes fives');
  const bAt = wf(scene, 0, 'twenty-four factors');
  const hAt = wf(scene, 0, 'how many');
  const k = ease(f, n - 30, 28);
  const q = n - 16;
  return (
    <>
      <Tiles cx={960} y={250 - 150 * k} scale={1.45 - 0.8 * k} pulses={[t2, t3, t5]} />
      <Chip x={960} y={510} center start={bAt} end={n - 28} color={GRN} soft size={64}>24 factors</Chip>
      <Chip x={960} y={650} center start={hAt} end={n - 28} color={VIO} size={80}>How many?</Chip>
      <Label x={960} y={140} start={0} end={n - 40} size={56} weight={900} color={C.muted}>Felix&apos;s numbers</Label>
      <Q24 w={1800} sz={52} y={215} start={q} />
      <ChoiceRow x={120} y={450} size={56} start={q} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 3, 'four five six eight twenty-four');
  return (
    <>
      <Tiles cx={960} y={100} scale={0.65} />
      <Q24 w={1800} sz={52} y={215} start={-50} m1={wf(scene, 1, 'less than')} m2={wf(scene, 2, 'prime factors')} m3={wf(scene, 2, 'exactly twenty-four')} />
      <ChoiceRow x={120} y={450} size={56} start={-50} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const [sixty, two, sqd, three, five] = sq(scene, 0, 'sixty two squared three five', 'like');
  const gap = 130;
  return (
    <>
      <Q24 w={1800} sz={48} y={130} start={-50} />
      <ChoiceRow x={60} y={318} size={48} start={-50} />
      <Chip x={100} y={460} start={sixty} end={L2} color={VIO} size={64}>60</Chip>
      <PTile n={2} cx={490} y={452} start={two} end={L2} />
      <PTile n={2} cx={490 + gap} y={452} start={sqd} end={L2} />
      <PTile n={3} cx={490 + 2 * gap} y={452} start={three} end={L2} />
      <PTile n={5} cx={490 + 3 * gap} y={452} start={five} end={L2} />
      <EqSplit x={100} y={600} size={72} end={L2} parts={[[T`60 =`, sixty], [T`2^2`, sqd], [T`\times 3`, three], [T`\times 5`, five]]} />
      <Chip x={100} y={452} start={wf(scene, 1, 'twenty-four')} color={GRN} soft size={56}>exactly 24 factors</Chip>
      <Chip x={1000} y={452} start={wf(scene, 1, 'under one')} color={RED} soft size={56}>under 1000</Chip>
      <Bar start={wf(scene, 1, 'under one')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Q24 w={1240} sz={48} y={170} start={-50} />
    <ChoiceRow x={60} y={470} size={48} start={-50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const GX = 760, GY = 390, CW = 200, CH = 105;
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const [e18, e2, e3] = sq(scene, 0, 'eighteen two three');
  const z1 = wf(scene, 1, 'none or one');
  const z2 = wf(scene, 1, 'none one or two');
  const ch = wf(scene, 2, 'two ways times three ways');
  const cells = ['1', '2', '3', '6', '9', '18'];
  const cs = sq(scene, 2, 'one two three six nine eighteen', 'makes six');
  const six = wf(scene, 2, 'makes six', 1);
  return (
    <>
      <EqSplit x={960} y={125} center size={76} parts={[[T`18 =`, e18], [T`2`, e2], [T`\times 3^2`, e3]]} />
      {/* L2: the grid */}
      <Label x={GX + CW} y={250} start={z1} size={48} color={GRN} weight={900}>twos: 0 or 1</Label>
      <Eq x={GX + CW / 2} y={318} center start={z1} tex={T`2^0`} size={60} />
      <Eq x={GX + CW * 1.5} y={318} center start={z1 + 14} tex={T`2^1`} size={60} />
      <Label x={420} y={520} start={z2} size={48} color={VIO} weight={900}>threes: 0, 1, 2</Label>
      {[0, 1, 2].map((r) => (
        <Eq key={r} x={GX - 100} y={GY + r * CH + 16} center start={z2 + r * 12} tex={T`3^${r}`} size={60} />
      ))}
      {[0, 1, 2].flatMap((r) => [0, 1].map((c) => {
        const idx = r * 2 + c;
        const s = Math.min(z1, z2) + 4;
        return (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: GX + c * CW, top: GY + r * CH, width: CW - 8, height: CH - 8, boxSizing: 'border-box', borderRadius: 18, border: `4px solid ${C.line}`, background: '#fff', opacity: ease(f, s, 10), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: OK }}>
            {f >= cs[idx] ? <span style={{ transform: `scale(${pop(f, cs[idx])})`, display: 'inline-block' }}>{cells[idx]}</span> : null}
          </div>
        );
      }))}
      <EqSplit x={1300} y={470} size={64} parts={[[T`2 \times 3`, ch - 2], [W('ways'), ch + 10]]} />
      <Chip x={1300} y={590} start={six} color={OK} size={60}>6 factors</Chip>
      <Chip x={960} y={735} center start={wf(scene, 2, 'each exponent')} color={VIO} soft size={50}>each exponent + 1, multiplied</Chip>
      <div style={{ position: 'absolute', left: 0, top: L3 }} />
    </>
  );
};

// ---------- solution 1: split 24 ----------
const Split: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const rows = [
    wf(scene, 3, 'twenty-four alone'), wf(scene, 3, 'twelve times two'), wf(scene, 3, 'eight times three'),
    wf(scene, 3, 'six times four'), wf(scene, 3, 'six times two times two'), wf(scene, 3, 'four times three times two'),
  ];
  const ap = wf(scene, 1, 'a plus one');
  const bp = wf(scene, 1, 'b plus one');
  const cp = wf(scene, 1, 'c plus one');
  const a_ = vc('a'), b_ = vc('b'), c_ = vc('c');
  const tl = (n: number) => wf(scene, 0, ['two to', 'three to', 'five to'][n]);
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={80} y={150} size={64} parts={[[T`n =`, wf(scene, 0, 'now write')], [T`2^{${a_}}`, tl(0)], [T`\times 3^{${b_}}`, tl(1)], [T`\times 5^{${c_}}`, tl(2)]]} />
        <EqSplit x={80} y={260} size={64} parts={[[T`(${a_} + 1)`, ap], [T`(${b_} + 1)`, bp], [T`(${c_} + 1)`, cp], [T`= 24`, wf(scene, 1, 'twenty-four')]]} />
        <Label x={80} y={380} center={false} w={880} start={wf(scene, 2, 'one per prime')} size={48} color={VIO} weight={900}>one factor per prime,<br />each = exponent + 1</Label>
        <Chip x={80} y={540} start={wf(scene, 2, 'split twenty-four')} color={GRN} soft size={52}>split 24 into ≤ 3 factors</Chip>
      </Win>
      <Eq x={80} y={118} start={L4} tex={T`(${a_} + 1)(${b_} + 1)(${c_} + 1) = 24`} size={56} />
      {PAT.map((p, k) => <Eq key={k} x={TX1} y={TY(k)} start={rows[k]} tex={p} size={56} />)}
      {/* right column: a factor for each prime */}
      <Tiles cx={1500} y={150} scale={1.15} pulses={[ap, bp, cp]} />
      <Eq x={1500 - 196} y={325} center start={ap} tex={T`${a_} + 1`} size={56} />
      <Eq x={1500} y={325} center start={bp} tex={T`${b_} + 1`} size={56} />
      <Eq x={1500 + 196} y={325} center start={cp} tex={T`${c_} + 1`} size={56} />
    </>
  );
};

// ---------- solution 1: test the patterns ----------
const WALL_X = 1650;
const Test: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [bg, nx, th] = sq(scene, 0, 'biggest then then', 'give the');
  void bg;
  const arrow = (n: number, y: number, s: number, label: string) => (
    <div style={{ position: 'absolute', left: 1260, top: y, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, opacity: ease(useCurrentFrame(), s, 10) * (1 - ease(useCurrentFrame(), L(5) - 7, 7)) }}>
      <span style={{ color: C.ink }}>{label}</span><span style={{ color: MET }}>→</span>
      <div style={{ width: 66, height: 66, borderRadius: '50%', background: PCOL[n], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{n}</div>
    </div>
  );
  const hint = (label: string, y: number, s: number, n: number) => arrow(n, y, s, label);
  return (
    <>
      <Label x={80} y={118} center={false} start={wf(scene, 0, 'six patterns')} size={56} weight={900} color={VIO}>6 patterns</Label>
      {PAT.map((p, k) => <Eq key={k} x={TX1} y={TY(k)} start={-100} tex={p} size={56} />)}
      <Card x={1230} y={170} w={650} h={290} start={wf(scene, 0, 'biggest exponent')} end={L(5)} color={VIO} />
      {hint('biggest exponent', 195, wf(scene, 0, 'biggest exponent'), 2)}
      {hint('next', 270, nx, 3)}
      {hint('then', 345, th, 5)}
      <Bar />
      {/* line 2: 2^23 and 2^11 x 3 */}
      <Eq x={TX2} y={TY(0)} start={wf(scene, 1, 'twenty-third')} tex={T`2^{23}`} size={56} />
      <Eq x={TX2} y={TY(1)} start={wf(scene, 1, 'eleventh')} tex={T`2^{11} \times 3`} size={56} />
      <Status k={0} start={wf(scene, 1, 'way too')} color={RED} soft>too big</Status>
      <Status k={1} start={wf(scene, 1, 'way too', 0, 6)} color={RED} soft>too big</Status>
      <BarChip x={WALL_X} lane={0} start={wf(scene, 1, 'way too')} from={[TX3 + 120, TY(0)]} color={RED} text="too big" drop />
      <BarChip x={WALL_X} lane={1} start={wf(scene, 1, 'way too', 0, 6)} from={[TX3 + 120, TY(1)]} color={RED} text="too big" drop />
      {/* line 3: 1152 */}
      <EqSplit x={TX2} y={TY(2)} size={56} parts={[[T`2^7 \times 3^2`, wf(scene, 2, 'seventh')], [T`= 1152`, wf(scene, 2, 'fifty-two')]]} />
      <Status k={2} start={wf(scene, 2, 'just over')} color={RED} soft>just over</Status>
      <BarChip x={1565} lane={2} start={wf(scene, 2, 'just over')} from={[TX3 + 120, TY(2)]} color={RED} text="1152" drop />
      {/* line 4: 864 */}
      <EqSplit x={TX2} y={TY(3)} size={56} parts={[[T`2^5`, wf(scene, 3, 'fifth')], [T`\times 3^3`, wf(scene, 3, 'cubed')], [T`= 864`, wf(scene, 3, 'sixty-four')]]} />
      <BarChip x={bx(864)} lane={0} start={wf(scene, 3, 'sixty-four', 0, 4)} from={[TX2 + 400, TY(3)]} text="864" />
      <Status k={3} start={wf(scene, 5, 'one number')} color={OK}>1</Status>
      {/* line 5: 480 */}
      <EqSplit x={TX2} y={TY(4)} size={56} parts={[[T`2^5`, wf(scene, 4, 'fifth')], [T`\times 3 \times 5`, wf(scene, 4, 'three times five', 0, 0)], [T`= 480`, wf(scene, 4, 'eighty')]]} />
      <BarChip x={bx(480)} lane={0} start={wf(scene, 4, 'eighty', 0, 4)} from={[TX2 + 440, TY(4)]} text="480" />
      <Status k={4} start={wf(scene, 5, 'one number', 0, 6)} color={OK}>1</Status>
      {/* line 6 */}
      <Label x={1260} y={190} center={false} w={600} start={wf(scene, 5, 'passes one thousand')} size={52} weight={900} color={RED}>every other way is over 1000</Label>
    </>
  );
};

// ---------- solution 1: the last pattern ----------
const CARD_X = [150, 320, 490]; // tile centres
const CARD_Y = 228;
const ExpCard: React.FC<{ v: number; show: number; stage: number; moves: [number, number][] }> = ({ v, show, stage, moves }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  let cur = stage;
  let xx = stage;
  for (const [t, to] of moves) {
    if (f < t) break;
    xx = cur + (to - cur) * ease(f, t, 18);
    cur = to;
  }
  return (
    <div style={{ position: 'absolute', left: xx - 55, top: CARD_Y, width: 110, height: 110, borderRadius: 22, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, transform: `scale(${pop(f, show)})`, boxShadow: '0 8px 20px rgba(123,97,255,0.35)' }}>{v}</div>
  );
};
const Last: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const e0 = sq(scene, 0, 'exponents three two one');
  const [m1a, m1b, m1c] = sq(scene, 1, 'cubed squared five');
  const m2a = wf(scene, 1, 'two cubed', 0, 0, 1);
  const m2b = wf(scene, 1, 'cubed three', 1, 0, 1);
  const m2c = wf(scene, 1, 'five squared');
  const [m3a, m3b, m3c] = sq(scene, 2, 'squared cubed five');
  const g1 = wf(scene, 1, 'sixty', 0, 0);
  const g2 = wf(scene, 1, 'hundred', 0, 0, 1);
  const g3 = wf(scene, 2, 'forty');
  const out = [wf(scene, 3, 'three hundred fifty', 2), wf(scene, 3, 'five hundred', 1), wf(scene, 3, 'two hundred fifty', 2)];
  const cardsIn = e0;
  const sx = [680, 800, 920];
  const stat = sq(scene, 4, 'one one three');
  return (
    <>
      <Chip x={80} y={125} start={wf(scene, 0, 'four times three times two')} color={AMB} soft size={56}><Tex tex={T`4 \times 3 \times 2`} size={56} color={AMB} /></Chip>
      <Dot x={470} y={128} start={wf(scene, 2, 'all three')}>3</Dot>
      <Tiles cx={320} y={345} scale={1} pulses={[]} />
      <ExpCard v={3} show={cardsIn[1]} stage={sx[0]} moves={[[m1a - 6, CARD_X[0]], [m3b - 8, CARD_X[1]]]} />
      <ExpCard v={2} show={cardsIn[2]} stage={sx[1]} moves={[[m1b - 6, CARD_X[1]], [m2c - 8, CARD_X[2]], [m3a - 8, CARD_X[0]]]} />
      <ExpCard v={1} show={cardsIn[3]} stage={sx[2]} moves={[[m1c - 6, CARD_X[2]], [m2b - 8, CARD_X[1]], [m3c - 8, CARD_X[2]]]} />
      {/* equations on the right */}
      <EqSplit x={1000} y={240} size={60} end={L4} parts={[[T`2^3`, m1a], [T`\times 3^2`, m1b], [T`\times 5`, m1c], [T`= 360`, g1]]} />
      <EqSplit x={1000} y={330} size={60} end={L4} parts={[[T`2^3`, m2a], [T`\times 3`, m2b], [T`\times 5^2`, m2c], [T`= 600`, g2]]} />
      <EqSplit x={1000} y={420} size={60} end={L4} parts={[[T`2^2`, m3a], [T`\times 3^3`, m3b], [T`\times 5`, m3c], [T`= 540`, g3]]} />
      <Chip x={1000} y={540} start={wf(scene, 2, 'all three')} end={L4} color={OK} soft size={50}>all under 1000</Chip>
      <EqSplit x={1000} y={240} size={60} end={L5} parts={[[T`2 \times 3^3 \times 5^2`, out[0] - 40], [rc('= 1350'), out[0]]]} />
      <EqSplit x={1000} y={330} size={60} end={L5} parts={[[T`2^2 \times 3 \times 5^3`, out[1] - 40], [rc('= 1500'), out[1]]]} />
      <EqSplit x={1000} y={420} size={60} end={L5} parts={[[T`2 \times 3^2 \times 5^3`, out[2] - 40], [rc('= 2250'), out[2]]]} />
      <Bar />
      <BarChip x={bx(864)} lane={0} start={-100} text="864" pulse={L6} />
      <BarChip x={bx(480)} lane={0} start={-100} text="480" pulse={L6} />
      <BarChip x={bx(360)} lane={0} start={g1 + 4} from={[1560, 250]} text="360" pulse={L6} />
      <BarChip x={bx(600)} lane={0} start={g2 + 4} from={[1560, 340]} text="600" pulse={L6} />
      <BarChip x={bx(540)} lane={1} start={g3 + 4} from={[1560, 430]} text="540" pulse={L6} />
      <BarChip x={1640} lane={2} start={out[0]} end={L5} color={RED} text="1350" />
      <BarChip x={1640} lane={1} start={out[1]} end={L5} color={RED} text="1500" />
      <BarChip x={1640} lane={0} start={out[2]} end={L5} color={RED} text="2250" />
      {/* line 5-6: the count */}
      <ChoiceRow x={1000} y={125} size={48} start={L5} greenAt={L6} />
      <Win from={L5} to={INF}>
        <Eq x={1000} y={240} start={L5} tex={T`6 \times 4`} size={56} />
        <Eq x={1000} y={330} start={L5} tex={T`6 \times 2 \times 2`} size={56} />
        <Eq x={1000} y={420} start={L5} tex={T`4 \times 3 \times 2`} size={56} />
      </Win>
      <Dot x={1420} y={236} start={stat[0]}>1</Dot>
      <Dot x={1420} y={326} start={stat[1]}>1</Dot>
      <Dot x={1420} y={416} start={stat[2]}>3</Dot>
      <EqSplit x={1000} y={525} size={64} parts={[[T`1 + 1 + 3 =`, stat[0]], [T`5`, L6 + 2]]} lastColor={OK} />
      <Confetti x={1760} y={340} start={end} seed={5} />
      <Badge x={1760} y={340} value="5" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by the fives ----------
const LY = (k: number) => 130 + k * 158;
const Lane: React.FC<{ k: number; start: number; label: string; dim?: number }> = ({ k, start, label, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: LY(k), width: 1790, height: 150, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `4px solid ${C.line}`, boxShadow: '0 4px 16px rgba(30,40,80,0.06)', opacity: ease(f, start, 10) * dim }} />
      <div style={{ position: 'absolute', left: 116, top: LY(k) + 38, fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, start, 10), whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number) => at(scene, i);
  const y = (k: number) => LY(k) + 38;
  const a_ = vc('a'), b_ = vc('b');
  const [c72, c96, c108] = sq(scene, 2, 'seventy-two ninety-six eight');
  const cnt = wf(scene, 2, 'three numbers');
  return (
    <>
      <Lane k={0} start={s(0)} label="no 5" />
      <Lane k={1} start={s(1)} label="one 5" />
      <Lane k={2} start={s(3)} label="two 5s" />
      <Lane k={3} start={s(4)} label="3+ 5s" />
      {/* lane 1 */}
      <Eq x={400} y={y(0)} start={wf(scene, 0, 'with no fives')} tex={T`2^{${a_}} \times 3^{${b_}}`} size={56} />
      <Chip x={820} y={y(0) - 4} start={wf(scene, 0, 'with no fives')} color={GRN} soft size={48}>24 factors</Chip>
      <Chip x={1420} y={y(0) - 4} start={wf(scene, 0, 'sixty-four')} color={OK} size={52}>864</Chip>
      {/* lane 2 */}
      <Eq x={400} y={y(1)} start={wf(scene, 1, 'single five')} tex={T`5 \times \text{rest}`} size={56} />
      <Eq x={720} y={y(1)} start={wf(scene, 1, 'under two')} tex={T`\text{rest} < 200`} size={56} />
      <Chip x={262} y={y(1) - 4} start={wf(scene, 1, 'doubles')} color={AMB} soft size={48} pad="0px 18px">×2</Chip>
      <Chip x={1050} y={y(1) - 4} start={wf(scene, 1, 'twelve')} color={GRN} soft size={48}>12 factors</Chip>
      <Chip x={1384} y={y(1) - 4} start={c72} color={OK} size={48}>72</Chip>
      <Chip x={1504} y={y(1) - 4} start={c96} color={OK} size={48}>96</Chip>
      <Chip x={1624} y={y(1) - 4} start={c108} color={OK} size={48}>108</Chip>
      <Dot x={1775} y={LY(1) + 38} start={cnt}>3</Dot>
      {/* lane 3 */}
      <Eq x={400} y={y(2)} start={wf(scene, 3, 'two fives')} tex={T`5^2 \times \text{rest}`} size={56} />
      <Eq x={800} y={y(2)} start={wf(scene, 3, 'under forty')} tex={T`\text{rest} < 40`} size={56} />
      <Chip x={282} y={y(2) - 4} start={wf(scene, 3, 'triples')} color={AMB} soft size={48} pad="0px 18px">×3</Chip>
      <Chip x={1120} y={y(2) - 4} start={wf(scene, 3, 'eight')} color={GRN} soft size={48}>8 factors</Chip>
      <Chip x={1420} y={y(2) - 4} start={wf(scene, 3, 'twenty-four')} color={OK} size={48}>24</Chip>
      <Chip x={1540} y={y(2) - 4} start={wf(scene, 3, 'six hundred')} color={OK} size={52}>→ 600</Chip>
      {/* lane 4 */}
      <Eq x={400} y={y(3)} start={wf(scene, 4, 'three fives')} tex={T`5^3 \times \text{rest}`} size={56} />
      <Eq x={800} y={y(3)} start={wf(scene, 4, 'one thousand five')} tex={rc(T`\geq 1500`)} size={56} />
      <Chip x={1120} y={y(3) - 4} start={wf(scene, 4, 'six hundred twenty-five')} color={RED} soft size={48}><span>5<sup style={{ fontSize: 32 }}>4</sup> = 625: only 5 factors</span></Chip>
      {/* line 5 */}
      <Dot x={1775} y={LY(0) + 38} start={wf(scene, 5, 'one plus')}>1</Dot>
      <Dot x={1775} y={LY(2) + 38} start={wf(scene, 5, 'plus one')}>1</Dot>
      <EqSplit x={120} y={760} size={64} parts={[[T`1 + 3 + 1 =`, wf(scene, 5, 'one plus')], [T`5`, wf(scene, 5, 'five again')]]} lastColor={OK} />
      <Chip x={620} y={762} start={wf(scene, 5, 'again')} color={AMB} size={48}>again!</Chip>
      <Chip x={890} y={762} start={wf(scene, 5, 'big prime')} color={VIO} soft size={48}>a big prime eats the limit</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const Lx = (i: number) => (i < 3 ? L[i + 1] : INF);
  const cardPos = [[80, 135], [980, 135], [80, 490], [980, 490]];
  const dimOf = (i: number) => (f >= L[i] && f < Lx(i) ? 1 : 0.38);
  const hd = (i: number, v: string) => (
    <Chip x={cardPos[i][0] + 30} y={cardPos[i][1] + 22} start={L[i]} color={RED} size={60}>{v}</Chip>
  );
  const px = (i: number) => cardPos[i][0] + 30;
  const py = (i: number) => cardPos[i][1];
  const orders = ['3,2,1', '3,1,2', '2,3,1', '2,1,3', '1,3,2', '1,2,3'];
  const oAt = wf(scene, 2, 'six orders');
  const redAt = wf(scene, 2, 'other two');
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Card key={i} x={cardPos[i][0]} y={cardPos[i][1]} w={860} h={330} start={L[i]} dim={dimOf(i)} shake={i === 2 ? redAt : undefined} />)}
      {/* 4 */}
      {hd(0, '4')}
      {[360, 480, 540, 600].map((n, k) => <Chip key={n} x={px(0) + k * 150} y={py(0) + 130} start={wf(scene, 0, 'three primes', 0, k * 4)} color={OK} size={48}>{n}</Chip>)}
      <Chip x={px(0) + 610} y={py(0) + 130} start={wf(scene, 0, 'sixty-four')} color={MET} size={48}>864</Chip>
      <Label x={px(0)} y={py(0) + 235} center={false} start={wf(scene, 0, 'three primes')} size={48} color={OK} weight={900}>all three primes</Label>
      <Label x={px(0) + 560} y={py(0) + 235} center={false} start={wf(scene, 0, 'missed')} size={48} color={RED} weight={900}>missed!</Label>
      {/* 6 */}
      {hd(1, '6')}
      <Chip x={px(1) + 150} y={py(1) + 120} start={wf(scene, 1, 'six patterns')} color={VIO} soft size={52}>6 patterns</Chip>
      <Strike x={px(1) + 140} y={py(1) + 158} w={310} start={wf(scene, 1, 'instead')} />
      <Label x={px(1) + 300} y={py(1) + 225} center start={wf(scene, 1, 'numbers that')} size={50} color={RED} weight={900}>patterns ≠ numbers</Label>
      {/* 8 */}
      {hd(2, '8')}
      {orders.map((o, k) => (
        <Chip key={o} x={px(2) + 130 + (k % 3) * 215} y={py(2) + 22 + Math.floor(k / 3) * 84} start={oAt + k * 3} color={k < 3 || f < redAt ? VIO : RED} soft size={48}>{o}</Chip>
      ))}
      <Chip x={px(2)} y={py(2) + 220} start={wf(scene, 2, 'other two')} color={OK} size={48}>480</Chip>
      <Chip x={px(2) + 140} y={py(2) + 220} start={wf(scene, 2, 'other two', 0, 6)} color={OK} size={48}>864</Chip>
      <Eq x={px(2) + 345} y={py(2) + 215} start={wf(scene, 2, 'other two', 1, 8)} tex={T`6 + 2 = 8`} size={56} />
      {/* 24 */}
      {hd(3, '24')}
      <Chip x={px(3)} y={py(3) + 125} start={wf(scene, 3, 'factor count')} color={GRN} soft size={52}>24 factors</Chip>
      <Label x={px(3)} y={py(3) + 228} center={false} start={wf(scene, 3, 'asks')} size={64} weight={900} color={RED}>≠</Label>
      <Chip x={px(3) + 80} y={py(3) + 225} start={wf(scene, 3, 'how many numbers')} color={VIO} size={52}>how many numbers?</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tiles cx={960} y={130} scale={0.65} />
    <Q20 x={110} y={330} w={1700} sz={58} m1={wf(scene, 0, 'less than')} m2={wf(scene, 0, 'prime factors')} show20={wf(scene, 1, 'exactly')} howAt={wf(scene, 1, 'how many')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Q20 w={1240} sz={48} y={170} start={-50} show20={-50} howAt={-50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant: the answer ----------
const VPAT = [T`20`, T`10 \times 2`, T`5 \times 4`, T`5 \times 2 \times 2`];
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const L6 = at(scene, 5);
  const rows = [wf(scene, 0, 'twenty alone'), wf(scene, 0, 'ten times two'), wf(scene, 0, 'five times four'), wf(scene, 0, 'five times two times two')];
  const [t2, t3] = sq(scene, 4, 'two two');
  return (
    <>
      <Label x={80} y={118} center={false} start={rows[0]} size={56} weight={900} color={VIO}>20 factors</Label>
      {VPAT.map((p, k) => <Eq key={k} x={TX1} y={TY(k)} start={rows[k]} tex={p} size={56} />)}
      <Bar start={0} />
      {/* line 2 */}
      <Label x={TX2} y={TY(0) + 6} center={false} start={wf(scene, 1, 'huge')} size={50} weight={900} color={RED}>huge</Label>
      <EqSplit x={TX2} y={TY(1)} size={56} parts={[[T`2^9 \times 3`, wf(scene, 1, 'ninth')], [T`= 1536`, wf(scene, 1, 'thirty-six')]]} />
      <Status k={0} start={wf(scene, 1, 'huge')} color={RED} soft>too big</Status>
      <Status k={1} start={wf(scene, 1, 'thirty-six')} color={RED} soft>too big</Status>
      <BarChip x={1640} lane={0} start={wf(scene, 1, 'thirty-six', 0, 4)} from={[TX2 + 480, TY(1)]} color={RED} text="1536" />
      {/* line 3 */}
      <EqSplit x={TX2} y={TY(2)} size={56} parts={[[T`2^4`, wf(scene, 2, 'two to the fourth')], [T`\times 3^3`, wf(scene, 2, 'three cubed')], [T`= 432`, wf(scene, 2, 'thirty-two')]]} />
      <EqSplit x={860} y={TY(2)} size={56} parts={[[T`2^3`, wf(scene, 2, 'two cubed')], [T`\times 3^4`, wf(scene, 2, 'three to the fourth')], [T`= 648`, wf(scene, 2, 'forty-eight')]]} />
      <BarChip x={bx(432)} lane={0} start={wf(scene, 2, 'thirty-two', 0, 4)} from={[TX2 + 400, TY(2)]} text="432" pulse={L6} />
      <BarChip x={bx(648)} lane={0} start={wf(scene, 2, 'forty-eight', 0, 4)} from={[1290, TY(2)]} text="648" pulse={L6} />
      {/* line 4 */}
      <EqSplit x={TX2} y={TY(3)} size={56} parts={[[T`2^4`, wf(scene, 3, 'two to the fourth')], [T`\times 15`, wf(scene, 3, 'fifteen')], [T`= 240`, wf(scene, 3, 'forty')]]} />
      <EqSplit x={860} y={TY(3)} size={56} parts={[[T`3^4`, wf(scene, 3, 'three to the fourth')], [T`\times 10`, wf(scene, 3, 'times ten', 1)], [T`= 810`, wf(scene, 3, 'eight hundred ten', 2)]]} />
      <BarChip x={bx(240)} lane={0} start={wf(scene, 3, 'forty', 0, 4)} from={[TX2 + 400, TY(3)]} text="240" pulse={L6} />
      <BarChip x={bx(810)} lane={0} start={wf(scene, 3, 'eight hundred ten', 2, 4)} from={[1290, TY(3)]} text="810" pulse={L6} />
      {/* line 5-6 */}
      <Dot x={1340} y={TY(2) - 2} start={t2}>2</Dot>
      <Dot x={1340} y={TY(3) - 2} start={t3}>2</Dot>
      <EqSplit x={100} y={500} size={72} parts={[[T`2 + 2 =`, t2 - 4], [T`4`, L6 + 2]]} lastColor={OK} />
      <Badge x={1680} y={270} value="4" start={end} />
      <Label x={1680} y={405} start={end} size={56} weight={900} color={OK}>4 numbers</Label>
      <Confetti x={1680} y={270} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'split')} end={L2} size={74} weight={900}>Split the factor count</Label>
      <Label x={960} y={350} start={wf(scene, 0, 'patterns')} end={L2} size={60} weight={800} color={C.muted}>into patterns</Label>
      <Chip x={960} y={500} center start={wf(scene, 0, 'hand')} end={L2} color={GRN} size={62}>hand the exponents to the primes</Chip>
      <Label x={960} y={260} start={wf(scene, 1, 'give big')} end={L3 + 400} size={74} weight={900} color={GRN}>Big exponents, small primes</Label>
      <Label x={960} y={370} start={wf(scene, 1, 'stop')} end={L3 + 400} size={60} weight={800}>stop at the limit</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Have a great week!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-split': Split,
  'sol1-test': Test,
  'sol1-last': Last,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the three prime tiles, "24 factors" and the limit bar. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', 'Under', <span key="u" style={{ color: RED }}>1000?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', gap: 24 }}>
        {[2, 3, 5].map((n) => (
          <div key={n} style={{ width: 170, height: 170, borderRadius: '50%', background: PCOL[n], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, boxShadow: '0 8px 20px rgba(30,40,80,0.2)' }}>{n}</div>
        ))}
      </div>
      <div style={{ background: '#fff', border: `6px solid ${GRN}`, color: GRN, borderRadius: 999, padding: '4px 44px', fontSize: 72, fontWeight: 900, transform: 'rotate(-3deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.15)' }}>24 factors</div>
      <div style={{ position: 'relative', width: 560, height: 90, marginTop: 10 }}>
        <div style={{ position: 'absolute', left: 0, top: 30, width: 560, height: 14, borderRadius: 7, background: MET }} />
        <div style={{ position: 'absolute', left: 546, top: 0, width: 18, height: 50, borderRadius: 9, background: RED }} />
        <div style={{ position: 'absolute', left: 0, top: 52, fontSize: 52, fontWeight: 900 }}>0</div>
        <div style={{ position: 'absolute', right: -20, top: 52, fontSize: 52, fontWeight: 900, color: RED }}>1000</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
