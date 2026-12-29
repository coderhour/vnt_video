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

export const SLUG = '2026-12-24-past-eight-past-nine';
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

/** A big number card. `st` = [frame, state] changes its colour. */
const NumCard: React.FC<{ x: number; y: number; n: number | string; start: number; st?: [number, 'ok' | 'bad'][]; w?: number; size?: number; end?: number }> = ({ x, y, n, start, st = [], w = 200, size = 84, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = st.filter(([a]) => f >= a).pop()?.[1];
  const col = k === 'ok' ? OK : k === 'bad' ? RED : '#cfd4e2';
  const bg = k === 'ok' ? 'rgba(33,196,93,0.16)' : k === 'bad' ? '#fde4e4' : '#fff';
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 62, width: w, height: 124, boxSizing: 'border-box', borderRadius: 26, background: bg, border: `6px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: INK, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.08, pop(f, start))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{n}</div>
  );
};

/** A rule card ("multiple of 8, + 3"); its border turns red at frame `bad`. */
const RuleCard: React.FC<{ x: number; y: number; w: number; h: number; text: string; color: string; start: number; bad?: number; size?: number }> = ({ x, y, w, h, text, color, start, bad = INF, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const isBad = f >= bad;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 30, background: isBad ? '#fde4e4' : '#fff', border: `7px solid ${isBad ? RED : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color: isBad ? RED : color, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.06, pop(f, start))})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{text}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 10), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: 'left center' }} />;
};

/** A small square cube (the blocks of solution 2). `dim` = frame from which it fades to a ghost. */
const Cell: React.FC<{ x: number; y: number; c: string; start: number; dim?: number; end?: number }> = ({ x, y, c, start, dim = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 52, height: 52, borderRadius: 12, background: c, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * (1 - 0.78 * ease(f, dim, 10)), transform: `scale(${Math.min(1.1, pop(f, start))})` }} />;
};
const PITCH = 58;

const QC: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many positive whole numbers {mk(m1, 'less than 1000')} are {mk(m2, '3 more than a multiple of 8')} and {mk(m3, '2 more than a multiple of 9')}?
    </div>
  );
};
const VC: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; br?: boolean }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, br }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Take the positive whole numbers {mk(m1, 'less than 300')}. {br && <br />}How many are {mk(m2, '2 more than a multiple of 5')}, {br && <br />}and {mk(m3, '3 more than a multiple of 7')}?
    </div>
  );
};

const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['11', '12', '13', '14', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; bad?: number[]; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, bad = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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
  const t8 = wf(scene, 0, 'eight'), t9 = wf(scene, 0, 'nine'), tW = wf(scene, 0, 'which');
  return (
    <>
      <RuleCard x={120} y={200} w={780} h={140} text="multiple of 8, + 3" color={GRN} start={t8} size={60} />
      <RuleCard x={1020} y={200} w={780} h={140} text="multiple of 9, + 2" color={VIO} start={t9} size={60} />
      {/* an empty number line: ticks, no numbers */}
      <div style={{ position: 'absolute', left: 120, top: 497, width: 1680 * ease(f, 4, 24), height: 8, borderRadius: 4, background: '#cfd4e2' }} />
      {range(0, 20).map((i) => <div key={i} style={{ position: 'absolute', left: 120 + i * 84 - 3, top: 480, width: 6, height: 42, borderRadius: 3, background: '#cfd4e2', opacity: ease(f, 10 + i, 6) }} />)}
      <Label x={960} y={590} start={tW} size={72} color={INK} weight={900}>Which numbers obey both?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tPos = wf(scene, 1, 'positive'), tLess = wf(scene, 1, 'less than');
  const pulses = ['eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'].map((w) => wf(scene, 3, w));
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 220, width: 1680 * ease(f, tPos, 20), height: 10, borderRadius: 5, background: VIO, opacity: 0.5 }} />
      <Label x={120} y={140} start={tPos} size={56} color={VIO}>1</Label>
      <Label x={1620} y={140} start={tLess} size={56} color={VIO}>less than 1000</Label>
      <QC y={280} w={1800} sz={52} m1={tLess} m2={wf(scene, 2, 'three more')} m3={wf(scene, 2, 'two more')} />
      <ChoiceRow x={120} y={620} size={64} start={20} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const tBad = wf(scene, 1, 'breaks');
  return (
    <>
      <QC y={136} w={1800} sz={48} />
      <ChoiceRow x={60} y={316} size={48} />
      <RuleCard x={120} y={430} w={780} h={120} text="multiple of 8, + 3" color={GRN} start={4} />
      <RuleCard x={1020} y={430} w={780} h={120} text="multiple of 9, + 2" color={VIO} start={4} bad={tBad} />
      <EqSplit x={510} y={562} center size={76} parts={[[T`19 =`, wf(scene, 0, 'try')], [T`16`, wf(scene, 0, 'sixteen')], [T`{}+ 3`, wf(scene, 0, 'plus')]]} />
      <Dot x={510} y={735} value="✓" start={wf(scene, 0, 'obeys')} color={OK} size={100} />
      <EqSplit x={1410} y={562} center size={76} parts={[[T`19 =`, wf(scene, 1, 'nineteen')], [T`18`, wf(scene, 1, 'eighteen')], [T`{}+ 1`, wf(scene, 1, 'plus')]]} />
      <Dot x={1410} y={735} value="✗" start={tBad} color={RED} size={100} />
      <Chip x={960} y={688} center start={wf(scene, 1, 'need both')} color={INK} size={52} soft>Need both</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QC x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={550} tick={TICK} />
  </>
);

// ---------- solution 1: first number ----------
const First: SceneComponent = ({ scene }) => {
  const XS = [260, 620, 980];
  const cs = sq(scene, 1, 'two eleven twenty', 'list');
  const tNo = wf(scene, 2, 'too small');
  const t11 = wf(scene, 3, 'eleven');
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Win to={L1}><QC y={330} w={1800} sz={52} m3={wf(scene, 0, 'two more')} /></Win>
      <Label x={960} y={145} start={wf(scene, 0, 'two more')} end={L1} size={64} color={VIO} weight={900}>2 more than a multiple of 9</Label>
      <Label x={960} y={145} start={wf(scene, 1, 'zero')} end={L2} size={64} color={VIO} weight={900}>0 is a multiple of 9</Label>
      <NumCard x={XS[0]} y={300} n={2} start={cs[0]} st={[[tNo, 'bad']]} />
      <NumCard x={XS[1]} y={300} n={11} start={cs[1]} st={[[t11, 'ok']]} />
      <NumCard x={XS[2]} y={300} n={20} start={cs[2]} />
      <Label x={1340} y={250} start={wf(scene, 1, 'so on')} size={80} color={INK} weight={900}>…</Label>
      <Strike x={XS[0] - 80} y={308} w={160} start={tNo} />
      <Label x={960} y={470} start={L2} end={at(scene, 3)} size={60} color={GRN} weight={900}>3 more than a multiple of 8?</Label>
      <Label x={XS[0]} y={380} start={tNo} size={56} color={RED} weight={900}>too small</Label>
      <EqSplit x={960} y={560} center size={76} parts={[[T`11 =`, t11], [T`8`, wf(scene, 3, 'eight')], [T`{}+ 3`, wf(scene, 3, 'plus')], [T`\checkmark`, wf(scene, 3, 'three') + 6]]} lastColor={OK} />
      <EqSplit x={960} y={670} center size={76} parts={[[T`11 = 9 + 2`, wf(scene, 3, 'both')], [T`\checkmark`, wf(scene, 3, 'both') + 12]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the jump ----------
const Step: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tArr = wf(scene, 0, 'how far');
  const t8 = wf(scene, 0, 'multiple of eight'), t9 = wf(scene, 1, 'multiple of nine');
  const tX = wf(scene, 2, 'eight times nine'), t72 = wf(scene, 2, 'seventy two');
  const tNo = wf(scene, 3, 'nothing in between');
  return (
    <>
      <NumCard x={360} y={330} n={11} start={4} st={[[4, 'ok']]} />
      <NumCard x={1560} y={330} n="?" start={tArr} />
      <div style={{ position: 'absolute', left: 500, top: 288, width: 920, height: 84, borderRadius: 42, background: '#d9dde6', opacity: ease(f, tNo, 12) }} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M470 250 Q960 80 1450 250" stroke={VIO} strokeWidth={10} fill="none" strokeLinecap="round" opacity={ease(f, tArr, 16)} />
        <path d="M1425 205 L1452 252 L1398 255" stroke={VIO} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, tArr + 12, 6)} />
      </svg>
      <Label x={960} y={184} start={t72} size={72} color={VIO} weight={900}>+72</Label>
      <Chip x={960} y={420} center start={t8} color={GRN} soft size={52}>the jump: a multiple of 8</Chip>
      <Chip x={960} y={540} center start={t9} color={VIO} soft size={52}>the jump: a multiple of 9</Chip>
      <EqSplit x={960} y={680} center size={76} parts={[[T`8 \times 9`, tX], [T`= 72`, t72]]} />
      <Label x={960} y={294} start={tNo} size={60} color={RED} weight={900}>nothing in between works</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const HX = (n: number) => 120 + n * 1.6;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tE = wf(scene, 0, 'eleven'), t83 = wf(scene, 0, 'eighty three'), t155 = wf(scene, 0, 'one hundred fifty five');
  const tRev = wf(scene, 4, 'fourteen');
  const end = lineEnd(scene, 4);
  const tJ = wf(scene, 1, 'thirteen');
  const t1019 = wf(scene, 2, 'one thousand nineteen');
  return (
    <>
      <Seq x={960} y={130} items={[['11', tE], ['83', t83], ['155', t155], ['…', wf(scene, 0, 'on we go')]]} size={72} />
      <EqSplit x={960} y={223} center size={72} parts={[[T`13 \times 72`, wf(scene, 1, 'thirteen')], [T`= 936`, wf(scene, 1, 'nine hundred thirty six')]]} />
      <EqSplit x={960} y={318} center size={72} parts={[[T`936 + 11`, wf(scene, 1, 'add')], [T`= 947`, wf(scene, 1, 'nine hundred forty seven')]]} />
      <EqSplit x={960} y={413} center size={72} lastColor={RED} parts={[[T`947 + 72`, wf(scene, 2, 'one more')], [T`= 1019`, t1019], [T`> 1000`, wf(scene, 2, 'too big')]]} />
      <EqSplit x={960} y={512} center size={84} end={tRev} parts={[[T`1`, wf(scene, 3, 'start')], [T`{}+ 13`, wf(scene, 3, 'thirteen')], [T`{}= {?}`, wf(scene, 3, 'that makes')]]} />
      <EqSplit x={960} y={512} center size={84} parts={[[T`1 + 13 = 14`, tRev]]} />
      {/* the hops along a number line, 0 to 1050 */}
      <div style={{ position: 'absolute', left: 120, top: 697, width: 1680, height: 6, borderRadius: 3, background: '#cfd4e2', opacity: ease(f, tE, 10) }} />
      {range(0, 13).map((k) => <Dot key={k} x={HX(11 + 72 * k)} y={700} value="" size={36} color={VIO} start={k < 3 ? [tE, t83, t155][k] : tJ + (k - 3) * 3} />)}
      <Dot x={HX(1019)} y={700} value="" size={36} color={RED} start={t1019} />
      <div style={{ position: 'absolute', left: HX(1000) - 5, top: 640, width: 10, height: 120, borderRadius: 5, background: RED, opacity: ease(f, wf(scene, 2, 'one more'), 8) }} />
      <Label x={HX(1000)} y={575} start={wf(scene, 2, 'too big')} size={52} color={RED} weight={900}>1000</Label>
      <Label x={HX(11)} y={730} start={tE} size={48} color={VIO}>11</Label>
      <Label x={HX(947)} y={730} start={wf(scene, 1, 'nine hundred forty seven')} size={48} color={VIO}>947</Label>
      <Badge x={1650} y={270} value="14" start={tRev} size={260} />
      <Confetti x={1650} y={270} start={tRev} seed={14} />
      <Chip x={1650} y={450} center start={wf(scene, 4, 'choice')} color={OK} size={60}>Choice D ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: nines = an eight plus one ----------
const Blocks: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L7 = at(scene, 7);
  const tList = wf(scene, 4, 'can be'), tPick = wf(scene, 8, 'when the two');
  const tSome = wf(scene, 0, 'some nines');
  const tTake = wf(scene, 1, 'take out');
  const row = (y: number, t: number) => (
    <>
      {range(0, 7).map((i) => <Cell key={i} x={100 + i * PITCH} y={y} c={GRN} start={t + i * 2} dim={tTake} />)}
      <Cell x={100 + 8 * PITCH} y={y} c={AMB} start={t + 16} />
    </>
  );
  const loose = wf(scene, 3, 'leftover');
  const full = wf(scene, 3, 'full');
  const c3 = [wf(scene, 2, 'that one'), wf(scene, 2, 'the two'), wf(scene, 2, 'is three', 1)];
  return (
    <>
      <Win to={tSome}><RuleCard x={570} y={300} w={780} h={140} text="multiple of 9, + 2" color={VIO} start={4} size={60} /></Win>
      <Win from={0} to={tList}>
        <EqSplit x={620} y={134} center size={72} parts={[[T`9 + 9 + \cdots + 9`, tSome], [T`{}+ 2`, wf(scene, 0, 'plus two')]]} />
        {row(250, tSome)}
        {row(330, tSome + 10)}
        <Label x={360} y={388} start={tSome + 20} size={56} color={INK}>⋮</Label>
        {range(0, 1).map((i) => <Cell key={i} x={100 + i * PITCH} y={470} c={VIO} start={wf(scene, 0, 'plus two') + i * 4} />)}
        <Label x={260} y={462} start={wf(scene, 0, 'plus two')} size={56} color={VIO} center={false}>+ 2</Label>
        <EqSplit x={1450} y={240} center size={72} parts={[[T`9 =`, wf(scene, 1, 'each')], [T`8`, wf(scene, 1, 'an eight', 1)], [T`{}+ 1`, wf(scene, 1, 'plus one')]]} />
        <Label x={1450} y={350} start={tTake} end={L3} size={56} color={GRN} weight={900}>take out the 8s</Label>
        <Label x={1450} y={420} start={wf(scene, 1, 'behind')} end={L3} size={56} color={AMB} weight={900}>1 left behind</Label>
        <Label x={1450} y={150} start={wf(scene, 2, 'want')} size={56} color={VIO} weight={900}>we want 3 left over</Label>
        <Cell x={100} y={600} c={AMB} start={c3[0]} />
        <Cell x={100 + PITCH} y={600} c={VIO} start={c3[1]} />
        <Cell x={100 + 2 * PITCH} y={600} c={VIO} start={c3[1] + 6} />
        <EqSplit x={1450} y={490} center size={72} parts={[[T`1 + 2`, wf(scene, 2, 'that one')], [T`= 3`, c3[2]]]} lastColor={OK} />
        <Label x={1450} y={610} start={wf(scene, 3, 'eight more')} size={56} color={VIO} weight={900}>8 more nines</Label>
        {range(0, 7).map((i) => <Cell key={`a${i}`} x={100 + i * PITCH} y={720} c={AMB} start={loose + i * 3} end={full} />)}
        {range(0, 7).map((i) => <Cell key={`g${i}`} x={100 + i * PITCH} y={720} c={GRN} start={full} />)}
        <EqSplit x={1450} y={705} center size={72} parts={[[T`8 \times 1`, loose], [T`= 8`, full]]} lastColor={OK} />
      </Win>
      <Win from={tList} to={tPick}>
        <Label x={120} y={146} start={tList} size={64} center={false} color={VIO} weight={900}>Number of 9s:</Label>
        <Seq x={790} y={130} items={[['1', sq(scene, 4, 'one nine seventeen', 'can be')[0]], ['9', sq(scene, 4, 'one nine seventeen', 'can be')[1]], ['17', sq(scene, 4, 'one nine seventeen', 'can be')[2]], ['…', wf(scene, 4, 'so on')]]} size={80} />
        <Label x={1300} y={148} start={wf(scene, 4, 'up by eight')} size={60} color={AMB} weight={900}>going up by 8</Label>
        <EqSplit x={960} y={380} center size={72} end={L7} parts={[[T`110 \times 9`, wf(scene, 5, 'one hundred ten')], [T`= 990`, wf(scene, 5, 'nine hundred ninety')]]} />
        <EqSplit x={960} y={490} center size={72} end={L7} parts={[[T`990 + 2`, wf(scene, 5, 'plus two')], [T`< 1000`, wf(scene, 5, 'plus two', 1) + 8]]} />
        <Label x={1560} y={504} start={wf(scene, 5, 'plus two', 1) + 16} end={L7} size={48} color={RED}>one more 9 passes 1000</Label>
        <EqSplit x={960} y={600} center size={72} end={L7} lastColor={OK} parts={[[T`105 \le 110`, wf(scene, 6, 'one hundred five')], [T`\checkmark`, wf(scene, 6, 'one hundred five') + 10]]} />
        <EqSplit x={960} y={710} center size={72} end={L7} lastColor={RED} parts={[[T`113 > 110`, wf(scene, 6, 'one hundred thirteen')]]} />
        <EqSplit x={960} y={350} center size={72} parts={[[T`\dfrac{105 - 1}{8}`, wf(scene, 7, 'from one')], [T`{}= 13`, wf(scene, 7, 'thirteen')]]} />
        <EqSplit x={960} y={570} center size={76} lastColor={OK} parts={[[T`13 + 1`, wf(scene, 7, 'with the start')], [T`= 14`, wf(scene, 7, 'fourteen')]]} />
      </Win>
      <Card x={240} y={330} w={1440} h={300} start={tPick} color={VIO} />
      <Label x={960} y={400} start={tPick + 4} size={60} color={INK} w={1300}><div style={{ textAlign: 'center' }}>Pick it when the two divisors<br />are just 1 apart: 8 and 9</div></Label>
    </>
  );
};

// ---------- traps ----------
const TX = (i: number) => 140 + i * 112;
const WALL = TX(13) + 0.74 * 112;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const bad = [wf(scene, 3, 'choice a'), wf(scene, 2, 'choice b'), wf(scene, 0, 'choice c'), INF, wf(scene, 4, 'choice e')];
  const t947 = wf(scene, 0, 'nine hundred forty seven');
  const tCnt = wf(scene, 1, 'counted');
  const tC = wf(scene, 0, 'last number');
  const tB = wf(scene, 2, 'left out');
  const tE = wf(scene, 4, 'one thousand nineteen');
  const tWall = wf(scene, 4, 'one thousand', 0, 0, 1);
  return (
    <>
      <ChoiceRow x={120} y={160} size={56} greenAt={0} bad={bad} />
      {range(0, 13).map((i) => {
        const grey = (i === 13 && f >= tC && f < tCnt) || ((i === 0 || i === 13) && f >= tB && f < L(3));
        const dashed = i === 0 && f >= tCnt && f < L(2);
        const ring = i === 0 && f >= L(3) && f < L(4);
        const a = ease(f, 4 + i * 2, 8);
        return (
          <div key={i} style={{ position: 'absolute', left: TX(i) - 22, top: 448, width: 44, height: 44, borderRadius: '50%', boxSizing: 'border-box', background: dashed ? '#fff' : grey ? '#c4cad6' : OK, border: dashed ? `5px dashed ${MET}` : ring ? `6px solid ${AMB}` : 'none', boxShadow: ring ? `0 0 0 8px rgba(232,137,12,0.3)` : 'none', opacity: a }} />
        );
      })}
      {/* C: the last one dropped; or the jumps counted without the start */}
      <Label x={TX(13)} y={510} start={t947} end={tCnt} size={52} color={RED} weight={900}>947</Label>
      <Strike x={TX(13) - 50} y={540} w={100} start={t947} end={tCnt} />
      <Label x={960} y={640} start={tC} end={tCnt} size={60} color={OK} weight={900}>13 numbers</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(0, 12).map((i) => <path key={i} d={`M${TX(i) + 8} 440 Q${TX(i) + 56} 385 ${TX(i + 1) - 8} 440`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" opacity={ease(f, tCnt + i * 3, 8) * (1 - ease(f, L(2) - 7, 7))} />)}
      </svg>
      <Label x={960} y={640} start={tCnt + 10} end={L(2)} size={60} color={OK} weight={900}>13 jumps</Label>
      <Label x={TX(0) - 40} y={515} start={wf(scene, 1, 'jumps')} end={L(2)} size={52} color={RED} center={false}>start not counted</Label>
      {/* B: both ends dropped */}
      <Label x={TX(0)} y={510} start={tB} end={L(3)} size={52} color={RED} weight={900}>11</Label>
      <Strike x={TX(0) - 40} y={540} w={80} start={tB} end={L(3)} />
      <Label x={TX(13)} y={510} start={tB} end={L(3)} size={52} color={RED} weight={900}>947</Label>
      <Strike x={TX(13) - 50} y={540} w={100} start={tB} end={L(3)} />
      <Label x={960} y={640} start={tB} end={L(3)} size={60} color={OK} weight={900}>12 numbers</Label>
      {/* A: only the first number */}
      <Label x={TX(0)} y={510} start={wf(scene, 3, 'first number')} end={L(4)} size={60} color={AMB} weight={900}>11</Label>
      <Label x={960} y={640} start={wf(scene, 3, 'but the question')} end={L(4)} size={60} color={AMB} weight={900}>but how many work?</Label>
      {/* E: one past the wall */}
      <div style={{ position: 'absolute', left: WALL - 5, top: 405, width: 10, height: 95, borderRadius: 5, background: RED, opacity: ease(f, tWall, 8) * (f >= tWall ? 1 : 0) }} />
      <Label x={WALL} y={335} start={tWall} size={52} color={RED} weight={900}>1000</Label>
      <Dot x={TX(13) + 112} y={470} value="" size={44} color={RED} start={tE} />
      <Label x={TX(13) + 112} y={515} start={tE} size={52} color={RED} weight={900}>1019</Label>
      <Label x={960} y={640} start={wf(scene, 4, 'counts')} size={60} color={RED} weight={900}>15 numbers: one too many</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VC br x={120} y={270} w={1680} sz={60} m1={wf(scene, 0, 'less than')} m2={wf(scene, 1, 'two more')} m3={wf(scene, 1, 'three more')} />
    <RuleCard x={120} y={640} w={800} h={120} text="multiple of 5, + 2" color={GRN} start={wf(scene, 1, 'two more')} />
    <RuleCard x={1000} y={640} w={800} h={120} text="multiple of 7, + 3" color={VIO} start={wf(scene, 1, 'three more')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VC x={60} y={270} w={1240} sz={50} />
    <RuleCard x={60} y={580} w={600} h={110} text="multiple of 5, + 2" color={GRN} start={4} size={48} />
    <RuleCard x={690} y={580} w={600} h={110} text="multiple of 7, + 3" color={VIO} start={4} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const cs = sq(scene, 0, 'three ten seventeen', 'multiple of seven');
  const tRev = wf(scene, 4, 'nine');
  const end = lineEnd(scene, 4);
  const XS = [560, 960, 1360];
  const t17 = wf(scene, 0, 'seventeen is');
  return (
    <>
      <Label x={960} y={135} start={wf(scene, 0, 'multiple of seven')} size={56} color={VIO}>3 more than a multiple of 7</Label>
      <NumCard x={XS[0]} y={292} n={3} start={cs[0]} />
      <NumCard x={XS[1]} y={292} n={10} start={cs[1]} />
      <NumCard x={XS[2]} y={292} n={17} start={cs[2]} st={[[wf(scene, 0, 'works'), 'ok']]} />
      <EqSplit x={960} y={375} center size={72} lastColor={OK} parts={[[T`17 =`, t17], [T`15`, wf(scene, 0, 'fifteen')], [T`{}+ 2`, wf(scene, 0, 'plus two')]]} />
      <EqSplit x={600} y={500} center size={72} parts={[[T`5 \times 7`, wf(scene, 1, 'five')], [T`= 35`, wf(scene, 1, 'thirty five')]]} />
      <EqSplit x={600} y={595} center size={72} parts={[[T`8 \times 35`, wf(scene, 2, 'eight jumps')], [T`= 280`, wf(scene, 2, 'two hundred eighty')]]} />
      <EqSplit x={600} y={690} center size={72} lastColor={OK} parts={[[T`280 + 17`, wf(scene, 2, 'seventeen more')], [T`= 297`, wf(scene, 2, 'two hundred ninety seven')]]} />
      <EqSplit x={1400} y={595} center size={64} lastColor={RED} parts={[[T`297 + 35`, wf(scene, 3, 'the next one')], [T`= 332`, wf(scene, 3, 'three hundred thirty two')], [T`> 300`, wf(scene, 3, 'too big')]]} />
      <EqSplit x={1400} y={690} center size={72} end={tRev} parts={[[T`1`, wf(scene, 3, 'start')], [T`{}+ 8`, wf(scene, 3, 'eight')], [T`{}= {?}`, wf(scene, 3, 'jumps')]]} />
      <EqSplit x={1400} y={690} center size={72} parts={[[T`1 + 8 = 9`, tRev]]} />
      <Badge x={1640} y={400} value="9" start={tRev} size={240} />
      <Confetti x={1640} y={400} start={tRev} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <Label x={140} y={190} start={wf(scene, 0, 'find')} end={L2 + 400} size={64} center={false} weight={900}><span style={{ color: VIO }}>1.</span> Find the first number that obeys both</Label>
      <Label x={140} y={360} start={wf(scene, 0, 'then the jump')} end={L2 + 400} size={64} center={false} weight={900}><span style={{ color: VIO }}>2.</span> Find the jump that keeps both</Label>
      <Label x={140} y={530} start={wf(scene, 1, 'count the start')} end={L2 + 400} size={64} center={false} weight={900} color={OK}><span style={{ color: VIO }}>3.</span> Count the start, and every jump that fits</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy jumping!" />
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

// YouTube thumbnail: the two rules and a "?" between them. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Obey both', <span key="u" style={{ color: RED }}>rules?</span>]}>
    <svg width={660} height={520} viewBox="0 0 660 520">
      <rect x={20} y={10} width={620} height={150} rx={36} fill="#fff" stroke={GRN} strokeWidth={12} />
      <text x={330} y={92} textAnchor="middle" dominantBaseline="central" fontSize={104} fontWeight={900} fill={GRN}>8s + 3</text>
      <circle cx={330} cy={260} r={70} fill="#fff" stroke={INK} strokeWidth={10} />
      <text x={330} y={264} textAnchor="middle" dominantBaseline="central" fontSize={100} fontWeight={900} fill={INK}>?</text>
      <rect x={20} y={360} width={620} height={150} rx={36} fill="#fff" stroke={VIO} strokeWidth={12} />
      <text x={330} y={442} textAnchor="middle" dominantBaseline="central" fontSize={104} fontWeight={900} fill={VIO}>9s + 2</text>
    </svg>
  </ThumbFrame>
);
