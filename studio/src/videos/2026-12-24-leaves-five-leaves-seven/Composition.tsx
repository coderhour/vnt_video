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

export const SLUG = '2026-12-24-leaves-five-leaves-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 4, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
  );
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- shared pieces for this question ----------
const AMB = '#e8890c';
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** A big number card (a candidate pile size). `st` = [frame, state] changes its colour. */
const NumCard: React.FC<{ x: number; y: number; n: number | string; start: number; st?: [number, 'ok' | 'bad'][]; w?: number; size?: number; end?: number }> = ({ x, y, n, start, st = [], w = 200, size = 84, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = st.filter(([a]) => f >= a).pop()?.[1];
  const col = k === 'ok' ? OK : k === 'bad' ? RED : '#cfd4e2';
  const bg = k === 'ok' ? 'rgba(33,196,93,0.16)' : k === 'bad' ? '#fde4e4' : '#fff';
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 62, width: w, height: 124, boxSizing: 'border-box', borderRadius: 26, background: bg, border: `6px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: INK, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, start))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{n}</div>
  );
};

/** A pack tile ("6" or "10"). */
const PTile: React.FC<{ x: number; y: number; n: 6 | 10; color: string; start: number; end?: number }> = ({ x, y, n, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = n === 6 ? 96 : 150;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 38, width: w, height: 76, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${color}`, background: '#fff', color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>{n}</div>
  );
};

/** Loose cookies (round dots), appearing one after another. */
const Dots: React.FC<{ x: number; y: number; n: number; color: string; start: number; d?: number; gap?: number; stag?: number; end?: number; dashedFirst?: boolean }> = ({ x, y, n, color, start, d = 40, gap = 52, stag = 3, end = INF, dashedFirst }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {range(0, n - 1).map((i) => {
        const a = ease(f, start + i * stag, 8) * (1 - ease(f, end - 7, 7));
        if (a <= 0) return null;
        const dash = dashedFirst && i === 0;
        return <div key={i} style={{ position: 'absolute', left: x + i * gap - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: dash ? '#fff' : color, border: dash ? `5px dashed ${MET}` : 'none', opacity: a, transform: `scale(${0.6 + 0.4 * a})` }} />;
      })}
    </>
  );
};

/** The packs-and-leftovers row: `k` tiles of n, then `r` loose cookies. `more` = x of a "…" that hides how many packs there are. */
const PackRow: React.FC<{ x: number; y: number; n: 6 | 10; k: number; r: number; color: string; start: number; tLeft: number; end?: number; more?: number }> = ({ x, y, n, k, r, color, start, tLeft, end = INF, more }) => {
  const w = n === 6 ? 108 : 160;
  const dx = more ? more + 100 : x + (k - 1) * w + (n === 6 ? 90 : 120);
  return (
    <>
      {range(0, k - 1).map((i) => <PTile key={i} x={x + i * w} y={y} n={n} color={color} start={start + i * 4} end={end} />)}
      {more && <Label x={more} y={y - 48} start={start + k * 4} end={end} size={64} color={color}>…</Label>}
      <Dots x={dx} y={y} n={r} color={color} start={tLeft} end={end} />
    </>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 10), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: 'left center' }} />;
};

const QC: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers {mk(m1, 'from 1 to 500')} leave {mk(m2, 'a remainder of 5 when divided by 6')} and {mk(m3, 'a remainder of 7 when divided by 10')}?
    </div>
  );
};
const VC: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; br?: boolean }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, br }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Take the whole numbers {mk(m1, 'from 1 to 300')}. {br && <br />}How many leave {mk(m2, 'a remainder of 3 when divided by 8')}, {br && <br />}and {mk(m3, 'a remainder of 1 when divided by 6')}?
    </div>
  );
};

const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['8', '16', '17', '33', '34'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; bad?: number[]; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, bad = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const isBad = bad[i] !== undefined && f >= bad[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : isBad ? '#fde4e4' : C.card, color: green ? '#fff' : isBad ? RED : C.ink, border: `4px solid ${green ? OK : isBad ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : isBad ? RED : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
            {isBad && <div style={{ position: 'absolute', left: 10, right: 10, top: '50%', height: 7, borderRadius: 4, background: RED, opacity: ease(f, bad[i], 8) }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t6 = wf(scene, 0, 'six'), t5 = wf(scene, 0, 'five'), t10 = wf(scene, 0, 'ten'), t7 = wf(scene, 0, 'seven');
  return (
    <>
      <Label x={450} y={190} start={t6 - 4} size={72} color={VIO}>Packs of 6</Label>
      <PackRow x={120} y={400} n={6} k={3} r={5} color={VIO} start={t6} tLeft={t5 - 6} />
      <Label x={640} y={500} start={t5} size={64} color={VIO}>5 left</Label>
      <Label x={1400} y={190} start={t10 - 4} size={72} color={AMB}>Packs of 10</Label>
      <PackRow x={1060} y={400} n={10} k={2} r={7} color={AMB} start={t10} tLeft={t7 - 24} />
      <Label x={1560} y={500} start={t7} size={64} color={AMB}>7 left</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 1, 'from one'), t500 = wf(scene, 1, 'five hundred');
  const pulses = ['eight', 'sixteen', 'seventeen', 'thirty three', 'thirty four'].map((w) => wf(scene, 3, w));
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 220, width: 1680 * ease(f, t1, 20), height: 10, borderRadius: 5, background: VIO, opacity: 0.5 }} />
      <Label x={120} y={140} start={t1} size={56} color={VIO}>1</Label>
      <Label x={1800} y={140} start={t500} size={56} color={VIO}>500</Label>
      <QC y={280} w={1800} sz={52} m1={t1} m2={wf(scene, 2, 'remainder of five')} m3={wf(scene, 2, 'remainder of seven')} />
      <ChoiceRow x={120} y={620} size={64} start={20} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const tPile = wf(scene, 0, 'pile'), tSix = wf(scene, 0, 'sixes'), t5 = wf(scene, 0, 'five');
  const tTen = wf(scene, 1, 'tens'), t7 = wf(scene, 1, 'seven'), tBoth = wf(scene, 1, 'both');
  return (
    <>
      <QC y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={310} size={48} />
      <div style={{ position: 'absolute', left: 100, top: 470, width: 200, height: 200, borderRadius: '50%', boxSizing: 'border-box', background: C.card, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: INK, opacity: ease(f, tPile, 10) }}>?</div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M310 540 L400 505" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, tSix, 10)} />
        <path d="M310 600 L400 635" stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, tTen, 10)} />
      </svg>
      <PackRow x={450} y={500} n={6} k={3} more={860} r={5} color={VIO} start={tSix} tLeft={t5 - 6} />
      <Label x={1620} y={465} start={t5} size={56} color={VIO}>5 left</Label>
      <PackRow x={480} y={640} n={10} k={2} more={860} r={7} color={AMB} start={tTen} tLeft={t7 - 8} />
      <Label x={1620} y={605} start={t7} size={56} color={AMB}>7 left</Label>
      <Chip x={960} y={730} center start={tBoth} end={L2} color={OK} size={52}>Both at once</Chip>
      <Chip x={960} y={730} center start={L2} color={INK} size={52} soft>How many pile sizes?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QC x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={600} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: first number ----------
const First: SceneComponent = ({ scene }) => {
  const XS = [260, 620, 980, 1340, 1700];
  const cs = sq(scene, 1, 'seven seventeen twenty thirty forty', 'list');
  const tNo5 = wf(scene, 2, 'leaves');
  const tPass = wf(scene, 3, 'it passes');
  const t27 = wf(scene, 4, 'leaves', 0, 0, 0), t37 = wf(scene, 4, 'leaves', 0, 0, 1), t47 = wf(scene, 4, 'leaves', 0, 0, 2);
  const rem = (i: number, t: number, txt: string, c: string) => <Label x={XS[i]} y={430} start={t} size={56} color={c} weight={900}>{txt}</Label>;
  return (
    <>
      <EqSplit x={960} y={110} center size={72} parts={[[W('Tens leave 7'), wf(scene, 0, 'tens')], [W('→ ends in 7'), wf(scene, 0, 'ends')]]} end={at(scene, 1)} />
      <NumCard x={XS[0]} y={300} n={7} start={cs[0]} st={[[tNo5, 'bad']]} />
      <NumCard x={XS[1]} y={300} n={17} start={cs[1]} st={[[tPass, 'ok']]} />
      <NumCard x={XS[2]} y={300} n={27} start={cs[2]} st={[[t27, 'bad']]} />
      <NumCard x={XS[3]} y={300} n={37} start={cs[3]} st={[[t37, 'bad']]} />
      <NumCard x={XS[4]} y={300} n={47} start={cs[4]} st={[[t47, 'ok']]} />
      <Label x={960} y={520} start={at(scene, 2)} size={56} color={VIO}>Now divide each one by 6</Label>
      {rem(0, tNo5, 'leaves 1', RED)}
      {rem(1, wf(scene, 3, 'five'), 'leaves 5', OK)}
      {rem(2, t27, 'leaves 3', RED)}
      {rem(3, t37, 'leaves 1', RED)}
      {rem(4, t47, 'leaves 5', OK)}
      <EqSplit x={960} y={640} center size={76} parts={[[T`17 =`, wf(scene, 3, 'seventeen')], [T`2 \times 6`, wf(scene, 3, 'two')], [T`{}+ 5`, wf(scene, 3, 'and five')]]} end={at(scene, 4)} />
    </>
  );
};

// ---------- solution 1: the step ----------
const Step: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tStep = wf(scene, 0, 'step of thirty', 2);
  const tTwo = wf(scene, 2, 'two');
  const tAgain = wf(scene, 2, 'again');
  return (
    <>
      <NumCard x={360} y={330} n={17} start={4} st={[[4, 'ok']]} />
      <NumCard x={1560} y={330} n={47} start={wf(scene, 0, 'forty')} st={[[4, 'ok']]} />
      <NumCard x={760} y={330} n={27} start={tTwo} st={[[0, 'bad']]} w={170} size={72} />
      <NumCard x={1160} y={330} n={37} start={tTwo + 6} st={[[0, 'bad']]} w={170} size={72} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M470 250 Q960 80 1450 250" stroke={VIO} strokeWidth={10} fill="none" strokeLinecap="round" opacity={ease(f, tStep, 16)} />
        <path d="M1425 205 L1452 252 L1398 255" stroke={VIO} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, tStep + 12, 6)} />
      </svg>
      <Label x={960} y={30} start={tStep} size={72} color={VIO} weight={900}>+30</Label>
      <EqSplit x={960} y={450} center size={72} parts={[[T`30`, wf(scene, 1, 'thirty')], [T`= 5 \times 6`, wf(scene, 1, 'five sixes')], [T`= 3 \times 10`, wf(scene, 1, 'three tens')]]} />
      <Chip x={960} y={620} center start={tAgain - 10} color={RED} soft size={52}>27 + 30 = 57: still leaves 3</Chip>
      <Chip x={960} y={720} center start={tAgain + 16} color={RED} soft size={52}>37 + 30 = 67: still leaves 1</Chip>
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const cs = sq(scene, 0, 'seventeen forty seventy');
  const tRev = wf(scene, 4, 'seventeen');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Seq x={960} y={150} items={[['17', cs[0]], ['47', cs[1]], ['77', cs[2]], ['…', wf(scene, 0, 'far')]]} size={72} />
      <EqSplit x={960} y={290} center size={72} parts={[[T`16 \times 30`, wf(scene, 1, 'sixteen')], [T`= 480`, wf(scene, 1, 'four hundred')]]} />
      <EqSplit x={960} y={410} center size={72} lastColor={OK} parts={[[T`480 + 17`, wf(scene, 1, 'add')], [T`= 497`, wf(scene, 1, 'ninety seven')]]} />
      <EqSplit x={960} y={530} center size={72} lastColor={RED} parts={[[T`497 + 30`, wf(scene, 2, 'one more')], [T`= 527`, wf(scene, 2, 'five hundred')], [T`> 500`, wf(scene, 2, 'too big')]]} />
      <EqSplit x={760} y={680} center size={84} end={tRev} parts={[[T`1`, wf(scene, 3, 'start')], [T`{}+ 16`, wf(scene, 3, 'sixteen')], [T`{}= {?}`, wf(scene, 3, 'that makes')]]} />
      <EqSplit x={760} y={680} center size={84} parts={[[T`1 + 16 = 17`, tRev]]} />
      <Badge x={1650} y={560} value="17" start={tRev} size={260} />
      <Confetti x={1650} y={560} start={tRev} seed={7} />
      <Chip x={1650} y={740} center start={wf(scene, 4, 'choice')} color={OK} size={64}>Choice C ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: blocks of thirty ----------
const K = 3.44, BX = 100, SY = 215;
const bx = (n: number) => BX + n * K;
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 5), L3 = at(scene, 3);
  const tB = wf(scene, 0, 'blocks');
  const tOnly = wf(scene, 1, 'only seventeen passes');
  const cs = sq(scene, 1, 'seven seventeen twenty', 'thirty');
  const tEx = wf(scene, 2, 'exactly one');
  const tMore = wf(scene, 4, 'one more winner');
  const dot = (b: number, t: number) => <Dot key={b} x={b === 16 ? bx(490) : bx(17 + 30 * b)} y={SY + 40} value="" start={t} color={OK} size={44} />;
  return (
    <>
      <div style={{ position: 'absolute', left: BX + 2, top: SY, width: 500 * K - 4, height: 80, boxSizing: 'border-box', borderRadius: 12, border: `4px solid ${VIO}`, opacity: ease(f, 0, 10) * (1 - ease(f, tB, 40)) }} />
      <Label x={BX + 10} y={135} start={0} size={56} color={VIO}>1</Label>
      <Label x={1800} y={135} start={0} size={56} color={VIO}>500</Label>
      {range(0, 16).map((b) => {
        const last = b === 16;
        return <div key={b} style={{ position: 'absolute', left: bx(30 * b) + 2, top: SY, width: (last ? 20 : 30) * K - 4, height: 80, boxSizing: 'border-box', borderRadius: 12, border: `4px solid ${last ? '#c4cad6' : VIO}`, background: last ? 'rgba(154,163,173,0.14)' : b % 2 ? 'rgba(123,97,255,0.10)' : 'rgba(123,97,255,0.22)', opacity: ease(f, tB + b * 3, 8) }} />;
      })}
      {dot(0, tOnly)}
      {range(1, 15).map((b) => dot(b, tEx + (b - 1) * 3))}
      <Win from={wf(scene, 1, 'from one')} to={L3}>
        <Label x={960} y={335} start={0} size={56} color={VIO}>block 1: numbers 1 to 30</Label>
      </Win>
      <NumCard x={560} y={500} n={7} start={cs[0]} st={[[tOnly, 'bad']]} end={L3} />
      <NumCard x={960} y={500} n={17} start={cs[1]} st={[[tOnly, 'ok']]} end={L3} />
      <NumCard x={1360} y={500} n={27} start={cs[2]} st={[[tOnly, 'bad']]} end={L3} />
      <div style={{ position: 'absolute', left: BX, top: SY + 92, width: (bx(480) - BX) * ease(f, wf(scene, 3, 'sixteen blocks'), 16), height: 10, borderRadius: 5, background: OK }} />
      <EqSplit x={bx(240)} y={SY + 112} center size={72} color={OK} parts={[[W('16 blocks'), wf(scene, 3, 'sixteen blocks')], [W('= 480'), wf(scene, 3, 'four hundred')]]} />
      <Label x={1740} y={SY + 112} start={wf(scene, 3, 'twenty numbers')} size={56} color={MET} weight={900}>20 left</Label>
      <Label x={bx(240)} y={SY + 200} start={wf(scene, 3, 'winners')} size={56} color={OK} weight={900}>16 winners</Label>
      <Label x={960} y={515} start={wf(scene, 4, 'act like')} end={L5} size={60} color={VIO} weight={900}>481 to 500 acts like 1 to 20</Label>
      {dot(16, tMore)}
      <EqSplit x={960} y={640} center size={84} end={L5} parts={[[T`16 + 1`, wf(scene, 4, 'sixteen')], [T`= 17`, wf(scene, 4, 'seventeen')]]} />
      <Card x={240} y={520} w={1440} h={230} start={L5} color={VIO} />
      <Label x={960} y={575} start={L5 + 4} size={60} color={INK} w={1300}><div style={{ textAlign: 'center' }}>Pick it when the range is long and the pattern repeats</div></Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const bad = [wf(scene, 2, 'choice a'), wf(scene, 0, 'choice b'), INF, wf(scene, 4, 'choice d'), wf(scene, 6, 'choice e')];
  const t497 = wf(scene, 0, 'ninety seven');
  const tCnt = wf(scene, 1, 'counted');
  const tSix = wf(scene, 2, 'sixty');
  return (
    <>
      <ChoiceRow x={120} y={130} size={56} greenAt={0} bad={bad} />
      {/* B */}
      <Win from={wf(scene, 0, 'last number') - 6} to={L(2)}>
        <Label x={300} y={340} start={0} size={60} center={false}>17, 47, 77, …, 467,</Label>
      </Win>
      <Chip x={900} y={330} start={wf(scene, 0, 'last number')} end={L(2)} color={MET} soft size={56}>497</Chip>
      {f >= t497 && f < L(2) && <Strike x={895} y={375} w={170} start={t497} />}
      <Label x={1300} y={340} start={wf(scene, 0, 'leave out')} end={L(1)} size={60} color={RED} weight={900} center={false}>left out</Label>
      <Dots x={560} y={620} n={17} color={OK} start={tCnt} dashedFirst stag={2} end={L(2)} />
      <Label x={560} y={700} start={wf(scene, 1, 'not the start')} end={L(2)} size={52} color={RED}>start not counted</Label>
      <Label x={1000} y={500} start={tCnt + 10} end={L(2)} size={56} color={OK} weight={900}>16 hops</Label>
      {/* A */}
      <Win from={tSix - 6} to={L(4)}>
        {range(0, 7).map((b) => <div key={b} style={{ position: 'absolute', left: bx(60 * b) + 2, top: 280, width: 60 * K - 4, height: 80, boxSizing: 'border-box', borderRadius: 12, border: `4px solid ${AMB}`, background: 'rgba(232,137,12,0.14)', opacity: ease(f, tSix + b * 4, 8) }} />)}
        <div style={{ position: 'absolute', left: bx(480) + 2, top: 280, width: 20 * K - 4, height: 80, boxSizing: 'border-box', borderRadius: 12, border: '4px solid #c4cad6', background: 'rgba(154,163,173,0.14)' }} />
      </Win>
      <Label x={960} y={400} start={wf(scene, 2, 'blocks of sixty')} end={L(4)} size={60} color={AMB} weight={900}>blocks of 60</Label>
      <EqSplit x={960} y={500} center size={72} end={L(4)} parts={[[T`6 \times 10 = 60`, wf(scene, 2, 'six times ten')]]} />
      <Label x={960} y={620} start={wf(scene, 3, 'eight')} end={L(4)} size={60} color={AMB} weight={900}>8 full blocks of 60</Label>
      <Label x={960} y={720} start={wf(scene, 3, 'thirty already')} end={L(4)} size={60} color={OK} weight={900}>30 already works for 6 and 10</Label>
      {/* D */}
      <Chip x={380} y={340} center start={wf(scene, 4, 'seventeen')} end={L(6)} color={AMB} size={64}>17</Chip>
      <Label x={960} y={340} start={wf(scene, 4, 'fifteen')} end={L(6)} size={64} color={AMB} weight={900}>+15, +15, +15, …</Label>
      <Chip x={1540} y={340} center start={wf(scene, 4, 'ninety seven')} end={L(6)} color={AMB} size={64}>497</Chip>
      <EqSplit x={960} y={520} center size={80} end={L(6)} parts={[[T`17 + 15`, wf(scene, 5, 'seventeen')], [T`= \textcolor{#ef4343}{32}`, wf(scene, 5, 'thirty two')]]} />
      <Label x={960} y={650} start={wf(scene, 5, 'ends in')} end={L(6)} size={60} color={RED} weight={900}>ends in 2, not 7</Label>
      {/* E */}
      <Chip x={380} y={340} center start={wf(scene, 6, 'at two', 1)} color={AMB} size={64}>2</Chip>
      <Label x={960} y={340} start={wf(scene, 6, 'at two', 1)} size={64} color={AMB} weight={900}>+15, +15, +15, …</Label>
      <Label x={960} y={500} start={wf(scene, 6, 'two leaves two')} size={64} color={RED} weight={900}>2 ÷ 6 leaves 2</Label>
      <Label x={960} y={620} start={wf(scene, 6, 'both times')} size={64} color={RED} weight={900}>2 ÷ 10 leaves 2</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VC br x={120} y={270} w={1680} sz={60} m1={wf(scene, 0, 'one to three hundred')} m2={wf(scene, 1, 'remainder of three')} m3={wf(scene, 1, 'remainder of one')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VC x={60} y={270} w={1240} sz={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const cs = sq(scene, 0, 'three eleven nineteen', 'eight');
  const rs = sq(scene, 0, 'three five one', 'by six');
  const tRev = wf(scene, 4, 'twelve');
  const end = lineEnd(scene, 4);
  const XS = [560, 960, 1360];
  return (
    <>
      <Label x={960} y={135} start={wf(scene, 0, 'divide')} size={56} color={VIO}>Remainder 3 when divided by 8</Label>
      <NumCard x={XS[0]} y={292} n={3} start={cs[0]} />
      <NumCard x={XS[1]} y={292} n={11} start={cs[1]} />
      <NumCard x={XS[2]} y={292} n={19} start={cs[2]} st={[[rs[2], 'ok']]} />
      <Label x={250} y={385} start={wf(scene, 0, 'by six')} size={56} color={VIO}>÷ 6:</Label>
      {['leaves 3', 'leaves 5', 'leaves 1'].map((t, i) => <Label key={i} x={XS[i]} y={385} start={rs[i]} size={56} color={i === 2 ? OK : MET} weight={900}>{t}</Label>)}
      <EqSplit x={960} y={470} center size={72} parts={[[T`24`, wf(scene, 1, 'twenty four')], [T`= 3 \times 8`, wf(scene, 1, 'three eights')], [T`= 4 \times 6`, wf(scene, 1, 'four sixes')]]} />
      <Label x={960} y={565} start={wf(scene, 1, 'no smaller')} size={52} color={VIO}>no smaller number is a multiple of both</Label>
      <EqSplit x={600} y={650} center size={72} parts={[[T`11 \times 24`, wf(scene, 2, 'eleven steps')], [T`= 264`, wf(scene, 2, 'two hundred sixty')]]} />
      <EqSplit x={600} y={745} center size={72} lastColor={OK} parts={[[T`264 + 19`, wf(scene, 2, 'nineteen more')], [T`= 283`, wf(scene, 2, 'two hundred eighty')]]} />
      <EqSplit x={1450} y={650} center size={64} lastColor={RED} parts={[[T`283 + 24`, wf(scene, 3, 'the next one')], [T`= 307`, wf(scene, 3, 'three hundred seven')], [T`> 300`, wf(scene, 3, 'too big')]]} />
      <EqSplit x={1450} y={745} center size={72} end={tRev} parts={[[T`1`, wf(scene, 3, 'start')], [T`{}+ 11`, wf(scene, 3, 'eleven')], [T`{}= {?}`, wf(scene, 3, 'steps')]]} />
      <EqSplit x={1450} y={745} center size={72} parts={[[T`1 + 11 = 12`, tRev]]} />
      <Badge x={1640} y={490} value="12" start={tRev} size={240} />
      <Confetti x={1640} y={490} start={tRev} seed={12} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <Label x={140} y={150} start={wf(scene, 0, 'find')} end={L2 + 400} size={64} center={false} weight={900}><span style={{ color: VIO }}>1.</span> Find the first number that passes</Label>
      <Label x={140} y={300} start={wf(scene, 0, 'then the step')} end={L2 + 400} size={64} center={false} weight={900}><span style={{ color: VIO }}>2.</span> Find the step that keeps both</Label>
      <Label x={140} y={450} start={wf(scene, 1, 'smallest')} end={L2 + 400} size={64} center={false} weight={900}><span style={{ color: VIO }}>→</span> The step: smallest number both go into</Label>
      <Label x={140} y={600} start={wf(scene, 1, 'count the start')} end={L2 + 400} size={64} center={false} weight={900} color={OK}><span style={{ color: VIO }}>3.</span> Count the start!</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': First,
  'sol1-step': Step,
  'sol1-count': Count,
  sol2: Blocks,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: one pile ("?") and two ways to pack it. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Two tests,', <span key="u" style={{ color: RED }}>one pile?</span>]}>
    <svg width={660} height={520} viewBox="0 0 660 520">
      <circle cx={130} cy={260} r={110} fill="#fff" stroke={INK} strokeWidth={10} />
      <text x={130} y={262} textAnchor="middle" dominantBaseline="central" fontSize={150} fontWeight={900} fill={INK}>?</text>
      <path d="M250 200 L420 110" stroke={VIO} strokeWidth={14} strokeLinecap="round" fill="none" />
      <path d="M385 100 L425 108 L405 148" stroke={VIO} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <text x={440} y={125} fontSize={84} fontWeight={900} fill={VIO}>by 6</text>
      <path d="M250 320 L420 410" stroke={AMB} strokeWidth={14} strokeLinecap="round" fill="none" />
      <path d="M385 420 L425 412 L405 372" stroke={AMB} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <text x={440} y={445} fontSize={84} fontWeight={900} fill={AMB}>by 10</text>
    </svg>
  </ThumbFrame>
);
