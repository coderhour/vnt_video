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

export const SLUG = '2026-12-24-nines-and-twelves-both';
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
const BLU = '#3c83f6';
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

/** A tray ("9") or carton ("12") tile. */
const PTile: React.FC<{ x: number; y: number; n: 9 | 12; color: string; start: number; end?: number }> = ({ x, y, n, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = n === 9 ? 130 : 170;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 38, width: w, height: 76, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${color}`, background: '#fff', color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>{n}</div>
  );
};

/** Loose eggs (round dots), appearing one after another. */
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

/** The trays-and-leftovers row: `k` tiles of n, "…" at `more` (hides how many), then `r` loose eggs. */
const PackRow: React.FC<{ x: number; y: number; n: 9 | 12; k: number; r: number; color: string; start: number; tLeft: number; more: number }> = ({ x, y, n, k, r, color, start, tLeft, more }) => {
  const w = n === 9 ? 150 : 190;
  return (
    <>
      {range(0, k - 1).map((i) => <PTile key={i} x={x + i * w} y={y} n={n} color={color} start={start + i * 4} />)}
      <Label x={more} y={y - 48} start={start + k * 4} size={64} color={color}>…</Label>
      <Dots x={more + 100} y={y} n={r} color={color} start={tLeft} />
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
      How many whole numbers {mk(m1, 'from 1 to 500')} leave {mk(m2, 'a remainder of 4 when divided by 9')} and {mk(m3, 'a remainder of 7 when divided by 12')}?
    </div>
  );
};
const VC: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; br?: boolean }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, br }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Take the whole numbers {mk(m1, 'from 1 to 150')}. {br && <br />}How many leave {mk(m2, 'a remainder of 7 when divided by 9')}, {br && <br />}and {mk(m3, 'a remainder of 4 when divided by 6')}?
    </div>
  );
};

const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['13', '14', '15', '27', '41'];
const CI = 1;
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; bad?: number[]; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, bad = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === CI && f >= greenAt;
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
  const f = useCurrentFrame();
  const tClue = wf(scene, 0, 'two'), tClue2 = wf(scene, 0, 'leftover'), t500 = wf(scene, 0, 'five hundred'), tBoth = wf(scene, 0, 'both');
  return (
    <>
      <Chip x={480} y={200} center start={tClue} color={VIO} soft size={72}>by 9: 4 left</Chip>
      <Chip x={1440} y={200} center start={tClue2} color={BLU} soft size={72}>by 12: 7 left</Chip>
      <div style={{ position: 'absolute', left: 120, top: 520, width: 1680 * ease(f, t500, 20), height: 10, borderRadius: 5, background: VIO, opacity: 0.5 }} />
      <Label x={120} y={430} start={t500} size={56} color={VIO}>1</Label>
      <Label x={1800} y={430} start={t500} size={56} color={VIO}>500</Label>
      <Chip x={960} y={640} center start={tBoth} color={OK} size={64}>Both at once</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 1, 'from one'), t500 = wf(scene, 1, 'five hundred');
  const pulses = ['thirteen', 'fourteen', 'fifteen', 'twenty seven', 'forty one'].map((w) => wf(scene, 3, w));
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 220, width: 1680 * ease(f, t1, 20), height: 10, borderRadius: 5, background: VIO, opacity: 0.5 }} />
      <Label x={120} y={140} start={t1} size={56} color={VIO}>1</Label>
      <Label x={1800} y={140} start={t500} size={56} color={VIO}>500</Label>
      <QC y={280} w={1800} sz={52} m1={t1} m2={wf(scene, 2, 'remainder of four')} m3={wf(scene, 2, 'remainder of seven')} />
      <ChoiceRow x={120} y={620} size={64} start={20} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
/** The pile and its two ways of packing; how many trays and cartons stays hidden. */
const Pile: React.FC<{ tPile?: number; tNine?: number; t4?: number; tTwelve?: number; t7?: number }> = ({ tPile = 0, tNine = 0, t4 = 0, tTwelve = 0, t7 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 470, width: 200, height: 200, borderRadius: '50%', boxSizing: 'border-box', background: C.card, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: INK, opacity: ease(f, tPile, 10) }}>?</div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M310 540 L400 505" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, tNine, 10)} />
        <path d="M310 600 L400 635" stroke={BLU} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, tTwelve, 10)} />
      </svg>
      <PackRow x={450} y={500} n={9} k={3} more={900} r={4} color={VIO} start={tNine} tLeft={t4 - 6} />
      <PackRow x={480} y={640} n={12} k={2} more={900} r={7} color={BLU} start={tTwelve} tLeft={t7 - 8} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const tPile = wf(scene, 0, 'pile'), tNine = wf(scene, 0, 'trays'), t4 = wf(scene, 0, 'four');
  const tTwelve = wf(scene, 1, 'cartons'), t7 = wf(scene, 1, 'seven'), tBoth = wf(scene, 1, 'both');
  return (
    <>
      <QC y={140} w={1800} sz={48} />
      <ChoiceRow x={60} y={328} size={48} />
      <Pile tPile={tPile} tNine={tNine} t4={t4} tTwelve={tTwelve} t7={t7} />
      <Label x={1480} y={465} start={t4} size={56} color={VIO}>4 left</Label>
      <Label x={1480} y={605} start={t7} size={56} color={BLU}>7 left</Label>
      <Chip x={960} y={730} center start={tBoth} end={L2} color={OK} size={52}>Both at once</Chip>
      <Chip x={960} y={730} center start={L2} color={INK} size={52} soft>How many pile sizes?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QC x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={430} size={48} />
    <div style={{ position: 'absolute', left: -40, top: 100 }}><Pile /></div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: first number ----------
const First: SceneComponent = ({ scene }) => {
  const XS = [330, 740, 1150, 1560];
  const cs = sq(scene, 1, 'seven nineteen thirty forty', 'start at seven');
  const tNo9 = wf(scene, 2, 'leaves');
  const t19 = wf(scene, 2, 'and one');
  const tPass = wf(scene, 3, 'it passes');
  const t4 = wf(scene, 3, 'and four');
  const rem = (i: number, t: number, txt: string, c: string) => <Label x={XS[i]} y={430} start={t} size={56} color={c} weight={900}>{txt}</Label>;
  return (
    <>
      <EqSplit x={960} y={130} center size={72} parts={[[W('÷ 12 leaves 7'), wf(scene, 0, 'twelve')], [W('→ +12 each time'), wf(scene, 0, 'apart')]]} end={at(scene, 2)} />
      <NumCard x={XS[0]} y={300} n={7} start={cs[0]} st={[[tNo9, 'bad']]} />
      <NumCard x={XS[1]} y={300} n={19} start={cs[1]} st={[[t19, 'bad']]} />
      <NumCard x={XS[2]} y={300} n={31} start={cs[2]} st={[[tPass, 'ok']]} />
      <NumCard x={XS[3]} y={300} n={43} start={cs[3]} />
      <Label x={960} y={135} start={at(scene, 2)} size={56} color={VIO}>Now divide each one by 9</Label>
      {rem(0, tNo9, 'leaves 7', RED)}
      {rem(1, t19, 'leaves 1', RED)}
      {rem(2, t4, 'leaves 4', OK)}
      <EqSplit x={960} y={580} center size={76} lastColor={RED} end={at(scene, 3)} parts={[[T`19 =`, wf(scene, 2, 'nineteen')], [T`2 \times 9`, wf(scene, 2, 'two')], [T`{}+ 1`, t19]]} />
      <EqSplit x={960} y={580} center size={76} lastColor={OK} parts={[[T`31 =`, wf(scene, 3, 'thirty')], [T`3 \times 9`, wf(scene, 3, 'three')], [T`{}+ 4`, t4]]} />
    </>
  );
};

// ---------- solution 1: the step ----------
const Step: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tNext = wf(scene, 0, 'next one');
  const t12 = wf(scene, 2, 'twelve'), t24 = wf(scene, 2, 'twenty'), t36 = wf(scene, 2, 'thirty');
  const tNo = wf(scene, 2, "isn't"), tNeither = wf(scene, 2, 'neither'), tYes = wf(scene, 2, 'four');
  const tPlus = wf(scene, 3, 'thirty six');
  const cs = sq(scene, 3, 'thirty sixty hundred on', 'each time');
  return (
    <>
      <NumCard x={300} y={330} n={31} start={4} st={[[4, 'ok']]} />
      <NumCard x={1560} y={330} n="?" start={tNext} end={cs[1]} />
      <NumCard x={1560} y={330} n={67} start={cs[1]} st={[[cs[1], 'ok']]} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M410 250 Q930 80 1450 250" stroke={VIO} strokeWidth={10} fill="none" strokeLinecap="round" opacity={ease(f, tNext, 16)} />
        <path d="M1425 205 L1452 252 L1398 255" stroke={VIO} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, tNext + 12, 6)} />
      </svg>
      <Label x={930} y={30} start={tNext} end={tPlus} size={72} color={VIO} weight={900}>step: ?</Label>
      <Label x={930} y={30} start={tPlus} size={72} color={VIO} weight={900}>+36</Label>
      <Chip x={560} y={575} center start={wf(scene, 1, 'twelve')} end={cs[0]} color={BLU} soft size={52}>multiple of 12</Chip>
      <Chip x={1360} y={575} center start={wf(scene, 1, 'also')} end={cs[0]} color={VIO} soft size={52}>multiple of 9</Chip>
      <NumCard x={560} y={480} n={12} start={t12} st={[[tNo, 'bad']]} w={170} size={72} />
      <NumCard x={960} y={480} n={24} start={t24} st={[[tNeither, 'bad']]} w={170} size={72} />
      <NumCard x={1360} y={480} n={36} start={t36} st={[[tYes, 'ok']]} w={170} size={72} />
      <EqSplit x={960} y={700} center size={72} end={cs[0]} parts={[[T`36`, t36], [T`= 4 \times 9`, tYes], [T`= 3 \times 12`, wf(scene, 2, 'nines')]]} />
      <Seq x={960} y={745} items={[['31', cs[0]], ['67', cs[1]], ['103', cs[2]], ['…', cs[3]]]} size={72} />
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const tRev = wf(scene, 4, 'fourteen');
  const end = lineEnd(scene, 4);
  return (
    <>
      <EqSplit x={960} y={170} center size={72} parts={[[T`13 \times 36`, wf(scene, 0, 'thirteen')], [T`= 468`, wf(scene, 0, 'four hundred')]]} />
      <EqSplit x={960} y={300} center size={72} lastColor={OK} parts={[[T`468 + 31`, wf(scene, 1, 'add')], [T`= 499`, wf(scene, 1, 'ninety nine')]]} />
      <EqSplit x={960} y={430} center size={72} lastColor={RED} parts={[[T`499 + 36`, wf(scene, 2, 'one more')], [T`= 535`, wf(scene, 2, 'five hundred')], [T`> 500`, wf(scene, 2, 'too big')]]} />
      <EqSplit x={760} y={620} center size={84} end={tRev} parts={[[T`1`, wf(scene, 3, 'start')], [T`{}+ 13`, wf(scene, 3, 'plus')], [T`{}= {?}`, wf(scene, 3, 'that makes')]]} />
      <EqSplit x={760} y={620} center size={84} parts={[[T`1 + 13 = 14`, tRev]]} />
      <Badge x={1650} y={560} value="14" start={tRev} size={260} />
      <Confetti x={1650} y={560} start={tRev} seed={7} />
      <Chip x={1650} y={740} center start={wf(scene, 4, 'choice')} color={OK} size={64}>Choice B ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: five more eggs ----------
const Eggs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L6 = at(scene, 6);
  const t5 = wf(scene, 0, 'five'), t4 = wf(scene, 1, 'four'), t7 = wf(scene, 1, 'seven');
  const tB1 = wf(scene, 1, 'become', 0, 0, 0), tB2 = wf(scene, 1, 'become', 0, 0, 1);
  const tNine = wf(scene, 1, 'nine'), tTwelve = wf(scene, 1, 'twelve');
  const R1 = 470, R2 = 620;
  return (
    <>
      <Win from={0} to={L3}>
        <div style={{ position: 'absolute', left: 100, top: 150, width: 200, height: 200, borderRadius: '50%', boxSizing: 'border-box', background: C.card, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: INK }}>n</div>
      </Win>
      <Dots x={360} y={250} n={5} color={AMB} start={t5} end={L3} />
      <Label x={640} y={220} start={t5 + 10} end={L2} size={56} color={AMB} weight={900} center={false}>+ 5</Label>
      {/* row of nines: 4 loose + 5 extra = a full tray */}
      <Label x={60} y={R1 - 32} start={t4} end={L3} size={52} color={VIO} weight={900} center={false}>by 9</Label>
      <Dots x={300} y={R1} n={4} color={VIO} start={t4} end={L3} />
      <Dots x={508} y={R1} n={5} color={AMB} start={tB1} end={L3} />
      <Win from={tNine - 4} to={L3}>
        <div style={{ position: 'absolute', left: 268, top: R1 - 34, width: 480, height: 68, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${OK}` }} />
      </Win>
      <Label x={790} y={R1 - 32} start={tNine} end={L3} size={56} color={OK} weight={900} center={false}>9: a full tray</Label>
      {/* row of twelves */}
      <Label x={60} y={R2 - 32} start={t7} end={L3} size={52} color={BLU} weight={900} center={false}>by 12</Label>
      <Dots x={300} y={R2} n={7} color={BLU} start={t7} end={L3} />
      <Dots x={664} y={R2} n={5} color={AMB} start={tB2} end={L3} />
      <Win from={tTwelve - 4} to={L3}>
        <div style={{ position: 'absolute', left: 268, top: R2 - 34, width: 636, height: 68, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${OK}` }} />
      </Win>
      <Label x={940} y={R2 - 32} start={tTwelve} end={L3} size={56} color={OK} weight={900} center={false}>12: a full carton</Label>
      {/* line 2 */}
      <EqSplit x={1200} y={165} center size={72} end={L3} parts={[[T`n + 5`, wf(scene, 2, 'plus')], [W('is a multiple of 9 and of 12'), wf(scene, 2, 'multiple')]]} />
      <EqSplit x={1200} y={285} center size={72} end={L3} lastColor={VIO} parts={[[W('so n + 5 is a multiple of 36'), wf(scene, 2, 'thirty six')]]} />
      <EqSplit x={960} y={140} center size={72} end={L6} lastColor={VIO} parts={[[W('n + 5 is a multiple of 36'), L3]]} />
      {/* line 3 */}
      <EqSplit x={620} y={245} center size={76} end={L6} parts={[[T`n \le 500`, wf(scene, 3, 'most')]]} />
      <EqSplit x={1260} y={245} center size={76} end={L6} parts={[[T`n + 5 \le 505`, wf(scene, 3, 'five hundred five')]]} />
      {/* line 4 */}
      <EqSplit x={960} y={360} center size={76} end={L6} lastColor={OK} parts={[[T`14 \times 36`, wf(scene, 4, 'fourteen')], [T`= 504`, wf(scene, 4, 'five hundred four')], [W('✓ fits'), wf(scene, 4, 'fits')]]} />
      <EqSplit x={960} y={470} center size={76} end={L6} lastColor={RED} parts={[[T`504 + 36`, wf(scene, 4, 'one more')], [T`= 540`, wf(scene, 4, 'is too')], [T`> 505`, wf(scene, 4, 'too many')]]} />
      {/* line 5 */}
      <EqSplit x={960} y={600} center size={68} parts={[[T`36 - 5 = 31,`, wf(scene, 5, 'take')], [T`\;\ldots,\;`, wf(scene, 5, 'multiples')], [T`504 - 5 = 499`, wf(scene, 5, 'numbers')]]} />
      <Chip x={960} y={715} center start={wf(scene, 5, 'fourteen')} color={OK} size={60}>14 numbers ✓</Chip>
      {/* line 6 */}
      <Card x={240} y={220} w={1440} h={230} start={L6} color={VIO} />
      <Label x={960} y={263} start={L6 + 4} size={60} color={INK} w={1300}><div style={{ textAlign: 'center' }}>Pick it when the same number of extras fills up both groups</div></Label>
    </>
  );
};

// ---------- traps ----------
const K = 3;
const bx = (n: number) => 100 + n * K;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // Each trap stays until the next one's number is spoken, so its result holds 2 s.
  const tC = wf(scene, 1, 'fifteen'), tD = wf(scene, 2, 'twenty seven'), tE = wf(scene, 4, 'forty one'), tF = wf(scene, 5, 'seven');
  const bad = [wf(scene, 0, 'choice a'), INF, wf(scene, 1, 'choice c'), wf(scene, 2, 'choice d'), wf(scene, 4, 'choice e')];
  const t499 = wf(scene, 0, 'ninety nine');
  const tCnt = wf(scene, 0, 'counts the steps');
  return (
    <>
      <ChoiceRow x={120} y={145} size={56} greenAt={0} bad={bad} />
      {/* A */}
      <Win from={wf(scene, 0, 'last number') - 6} to={tC}>
        <Label x={300} y={340} start={0} size={60} center={false}>31, 67, 103, …, 463,</Label>
      </Win>
      <Chip x={900} y={330} start={wf(scene, 0, 'last number')} end={tC} color={MET} soft size={56}>499</Chip>
      {f >= t499 && f < tC && <Strike x={895} y={375} w={170} start={t499} />}
      <Label x={1200} y={340} start={t499} end={tC} size={60} color={RED} weight={900} center={false}>left out</Label>
      <Dots x={560} y={620} n={14} color={OK} start={tCnt} dashedFirst stag={2} end={tC} />
      <Label x={560} y={700} start={wf(scene, 0, 'not the start')} end={tC} size={52} color={RED}>start not counted</Label>
      <Label x={924} y={520} start={tCnt + 10} end={tC} size={56} color={OK} weight={900}>13 steps</Label>
      {/* C */}
      <div style={{ position: 'absolute', left: bx(0), top: 480, width: (bx(500) - bx(0)) * ease(f, tC, 14), height: 30, borderRadius: 8, background: 'rgba(123,97,255,0.22)', border: `4px solid ${VIO}`, boxSizing: 'border-box', opacity: f >= tC && f < tD ? 1 : 0 }} />
      {f >= tC && f < tD && <div style={{ position: 'absolute', left: bx(500) - 3, top: 440, width: 6, height: 110, borderRadius: 3, background: INK }} />}
      <Label x={bx(500)} y={380} start={tC + 6} end={tD} size={56} color={INK} weight={900}>500</Label>
      <Chip x={bx(499) - 170} y={290} center start={tC + 10} end={tD} color={OK} soft size={56}>499</Chip>
      <Chip x={bx(535) + 20} y={600} center start={wf(scene, 1, 'thirty five')} end={tD} color={RED} soft size={56}>535</Chip>
      <Label x={1420} y={612} start={wf(scene, 1, 'past')} end={tD} size={60} color={RED} weight={900}>past the end</Label>
      {/* D */}
      <Chip x={380} y={340} center start={wf(scene, 2, 'thirty one')} end={tE} color={AMB} size={64}>31</Chip>
      <Label x={960} y={340} start={wf(scene, 2, 'eighteen')} end={tE} size={64} color={AMB} weight={900}>+18, +18, +18, …</Label>
      <Chip x={1540} y={340} center start={wf(scene, 2, 'ninety nine')} end={tE} color={AMB} size={64}>499</Chip>
      <EqSplit x={960} y={470} center size={80} end={tE} parts={[[T`18 = 2 \times 9`, wf(scene, 3, 'eighteen')]]} />
      <Label x={960} y={575} start={wf(scene, 3, "isn't")} end={tE} size={60} color={RED} weight={900}>not a multiple of 12</Label>
      <EqSplit x={960} y={670} center size={80} end={tE} parts={[[T`49`, wf(scene, 3, 'forty nine')], [T`= 4 \times 12 + \textcolor{#ef4343}{1}`, wf(scene, 3, 'leaves one')]]} />
      {/* E */}
      {range(0, 40).map((b) => <div key={b} style={{ position: 'absolute', left: bx(12 * b) + 1, top: 400, width: 12 * K - 2, height: 80, boxSizing: 'border-box', borderRadius: 6, border: `3px solid ${BLU}`, background: 'rgba(60,131,246,0.16)', opacity: f >= tE && f < tF ? ease(f, tE + b * 2, 6) : 0 }} />)}
      <div style={{ position: 'absolute', left: bx(492) + 1, top: 400, width: 8 * K - 2, height: 80, boxSizing: 'border-box', borderRadius: 6, border: '3px solid #c4cad6', background: 'rgba(154,163,173,0.14)', opacity: f >= tE && f < tF ? ease(f, tE + 90, 8) : 0 }} />
      <Label x={960} y={320} start={wf(scene, 4, 'full twelves')} end={tF} size={60} color={BLU} weight={900}>41 full twelves</Label>
      <EqSplit x={960} y={560} center size={76} end={tF} parts={[[T`500 = 41 \times 12 + 8`, wf(scene, 4, 'five hundred')]]} />
      {/* last */}
      <NumCard x={560} y={400} n={7} start={wf(scene, 5, 'seven')} st={[[wf(scene, 5, 'failed'), 'bad']]} />
      <NumCard x={1360} y={400} n={19} start={wf(scene, 5, 'nineteen')} st={[[wf(scene, 5, 'failed'), 'bad']]} />
      <Label x={560} y={490} start={wf(scene, 5, 'seven')} size={56} color={OK} weight={900}>12 test ✓</Label>
      <Label x={1360} y={490} start={wf(scene, 5, 'nineteen')} size={56} color={OK} weight={900}>12 test ✓</Label>
      <Label x={560} y={580} start={wf(scene, 5, 'failed')} size={56} color={RED} weight={900}>9 test ✗</Label>
      <Label x={1360} y={580} start={wf(scene, 5, 'failed')} size={56} color={RED} weight={900}>9 test ✗</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VC br x={60} y={270} w={1680} sz={60} m1={wf(scene, 0, 'one to one hundred fifty')} m2={wf(scene, 1, 'remainder of seven')} m3={wf(scene, 1, 'remainder of four')} />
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
  const cs = sq(scene, 0, 'seven sixteen', 'gives');
  const rs = sq(scene, 0, 'one four', 'by six');
  const tRev = wf(scene, 4, 'eight');
  const end = lineEnd(scene, 4);
  const XS = [700, 1220];
  const t18 = wf(scene, 1, 'eighteen');
  return (
    <>
      <Label x={960} y={135} start={wf(scene, 0, 'nine')} size={56} color={VIO}>Remainder 7 when divided by 9</Label>
      <NumCard x={XS[0]} y={292} n={7} start={cs[0]} st={[[rs[0], 'bad']]} />
      <NumCard x={XS[1]} y={292} n={16} start={cs[1]} st={[[rs[1], 'ok']]} />
      <Label x={300} y={385} start={wf(scene, 0, 'by six')} size={56} color={VIO}>÷ 6:</Label>
      <Label x={XS[0]} y={385} start={rs[0]} size={56} color={RED} weight={900}>leaves 1</Label>
      <Label x={XS[1]} y={385} start={rs[1]} size={56} color={OK} weight={900}>leaves 4</Label>
      <EqSplit x={960} y={535} center size={72} parts={[[T`18`, t18], [T`= 2 \times 9`, t18 + 8], [T`= 3 \times 6`, t18 + 16]]} />
      <Label x={960} y={468} start={wf(scene, 1, 'nine')} size={52} color={RED}>9 is not a multiple of 6</Label>
      <EqSplit x={600} y={645} center size={72} parts={[[T`7 \times 18`, wf(scene, 2, 'seven')], [T`= 126`, wf(scene, 2, 'hundred twenty six')]]} />
      <EqSplit x={600} y={732} center size={72} lastColor={OK} parts={[[T`126 + 16`, wf(scene, 2, 'add')], [T`= 142`, wf(scene, 2, 'forty two')]]} />
      <EqSplit x={1450} y={645} center size={64} lastColor={RED} parts={[[T`142 + 18`, wf(scene, 3, 'next')], [T`= 160`, wf(scene, 3, 'hundred sixty')], [T`> 150`, wf(scene, 3, 'too big')]]} />
      <EqSplit x={1450} y={732} center size={72} end={tRev} parts={[[T`1`, wf(scene, 3, 'start')], [T`{}+ 7`, wf(scene, 3, 'seven')], [T`{}= {?}`, wf(scene, 3, 'steps')]]} />
      <EqSplit x={1450} y={732} center size={72} parts={[[T`1 + 7 = 8`, tRev]]} />
      <Badge x={1640} y={490} value="8" start={tRev} size={240} />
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
      <Label x={140} y={600} start={wf(scene, 1, "don't forget")} end={L2 + 400} size={64} center={false} weight={900} color={OK}><span style={{ color: VIO }}>3.</span> Count the start!</Label>
      <SignOff start={at(scene, 2, 0.4)} text="See you next time!" />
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
  sol2: Eggs,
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
  <ThumbFrame chip="AMC 8 Practice" lines={['4 left,', <span key="u" style={{ color: RED }}>or 7?</span>]}>
    <svg width={660} height={520} viewBox="0 0 660 520">
      <circle cx={130} cy={260} r={110} fill="#fff" stroke={INK} strokeWidth={10} />
      <text x={130} y={262} textAnchor="middle" dominantBaseline="central" fontSize={150} fontWeight={900} fill={INK}>?</text>
      <path d="M250 200 L400 120" stroke={VIO} strokeWidth={14} strokeLinecap="round" fill="none" />
      <path d="M365 108 L405 118 L385 158" stroke={VIO} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x={430} y={60} width={180} height={130} rx={24} fill="#fff" stroke={VIO} strokeWidth={10} />
      <text x={520} y={128} textAnchor="middle" dominantBaseline="central" fontSize={96} fontWeight={900} fill={VIO}>9</text>
      <path d="M250 320 L400 400" stroke={BLU} strokeWidth={14} strokeLinecap="round" fill="none" />
      <path d="M365 412 L405 402 L385 362" stroke={BLU} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x={430} y={330} width={200} height={130} rx={24} fill="#fff" stroke={BLU} strokeWidth={10} />
      <text x={530} y={398} textAnchor="middle" dominantBaseline="central" fontSize={96} fontWeight={900} fill={BLU}>12</text>
    </svg>
  </ThumbFrame>
);
