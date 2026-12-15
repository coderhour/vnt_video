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

export const SLUG = '2026-12-14-drop-any-number';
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
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tok(after);
    let found = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return tok(words).map((w) => {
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
const W = (t: string) => <span>{t}</span>;
const Tk = <span style={{ color: OK, fontWeight: 900 }}>✓</span>;

// ---------- building blocks ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Bracket under a run of tiles. */
const Br: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x1, top: y, width: (x2 - x1) * ease(f, start, 14), height: 18, boxSizing: 'border-box', borderBottom: `7px solid ${color}`, borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderRadius: '0 0 12px 12px', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** Text that reads "?" until `at`, then the value in green. */
const Rev: React.FC<{ at: number; value: string; size?: number }> = ({ at: a, value, size = 64 }) => {
  const f = useCurrentFrame();
  const done = f >= a;
  return <span style={{ fontSize: size, fontWeight: 900, color: done ? OK : VIO, display: 'inline-block', transform: `scale(${done ? 0.8 + 0.2 * pop(f, a) : 1})` }}>{done ? value : '?'}</span>;
};

// ---------- the six tiles ----------
type Tone = 'q' | 'x' | 'ok' | 'num' | 'red' | 'amb' | 'grey';
type TS = { text?: string; tone?: Tone; lift?: number; dim?: number; glow?: number; tag?: string; tagTone?: Tone; hide?: boolean; cross?: boolean; pop?: number };
const TONES: Record<Tone, { bg: string; fg: string; bd: string }> = {
  q: { bg: VT, fg: VIO, bd: VIO },
  x: { bg: VT, fg: VIO, bd: VIO },
  ok: { bg: 'rgba(33,196,93,0.16)', fg: OK, bd: OK },
  num: { bg: NEU, fg: C.ink, bd: '#cfd4e2' },
  red: { bg: '#fff', fg: RED, bd: RED },
  amb: { bg: 'rgba(245,159,10,0.16)', fg: '#b86e00', bd: AMB },
  grey: { bg: '#f1f2f6', fg: C.muted, bd: '#d9dce6' },
};
const lifted = (f: number, s: number, e = INF) => ease(f, s, 12) * (1 - ease(f, e, 12));
const tileLeft = (i: number, n: number, cx: number, tw: number, gap: number) => cx - (n * tw + (n - 1) * gap) / 2 + i * (tw + gap);

const TileRow: React.FC<{ cx: number; y: number; n?: number; tw?: number; th?: number; fs?: number; gap?: number; start?: number; end?: number; st: (i: number, f: number) => TS }> = ({
  cx, y, n = 6, tw = 150, th = 110, fs = 56, gap = 22, start = 0, end = INF, st,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const op = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      {Array.from({ length: n }, (_, i) => {
        const s = st(i, f);
        if (s.hide) return null;
        const t = TONES[s.tone ?? 'q'];
        const left = tileLeft(i, n, cx, tw, gap);
        const lift = s.lift ?? 0;
        const tg = s.tag ? TONES[s.tagTone ?? 'ok'] : null;
        return (
          <div key={i}>
            {lift > 0.05 && <div style={{ position: 'absolute', left, top: y, width: tw, height: th, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${t.bd}`, opacity: 0.55 * lift }} />}
            <div style={{ position: 'absolute', left, top: y, width: tw, height: th, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: fs, fontWeight: 900, background: t.bg, color: t.fg, border: `6px solid ${t.bd}`, fontStyle: s.tone === 'x' ? 'italic' : 'normal', whiteSpace: 'nowrap',
              transform: `translateY(${-lift * 70}px) scale(${s.pop ?? 1})`, opacity: 1 - 0.65 * (s.dim ?? 0), boxShadow: s.glow ? `0 0 ${10 + 22 * s.glow}px ${VIO}` : 'none' }}>
              {s.text ?? '?'}
              {s.cross && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 10, borderRadius: 5, background: RED, transform: 'rotate(-14deg)' }} />}
            </div>
            {tg && s.tag && (
              <div style={{ position: 'absolute', left: left + tw / 2, top: y - 62 - lift * 70, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: tg.bg, color: tg.fg, border: `4px solid ${tg.bd}`, borderRadius: 999, padding: '0 8px', fontSize: 48, fontWeight: 900, lineHeight: '54px' }}>{s.tag}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const PROMPT = 'Six different positive whole numbers have a sum of 150. If any one of them is removed, the mean of the other five is a whole number. What is the greatest possible value of the largest number?';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 12) }}>
      {mk(m1, 'Six different positive whole numbers')} have a {mk(m2, 'sum of 150')}. {mk(m3, 'If any one of them is removed, the mean of the other five is a whole number')}. What is the {mk(m4, 'greatest possible value of the largest number')}?
    </div>
  );
};
const CHOICES = ['75', '100', '125', '135', '145'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; redAt?: Record<number, number>; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, redAt = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * Math.min(1.1, gp)})`, textDecoration: red ? 'line-through' : 'none', textDecorationThickness: 5 }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const IN = { cx: 960, y: 330, tw: 180, th: 140, fs: 64, gap: 28 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 0, 'drops');
  const a2 = wf(scene, 0, 'numbers') + 3;
  const avg = wf(scene, 0, 'average');
  const whole = wf(scene, 0, 'whole');
  return (
    <>
      <Label x={960} y={235} start={wf(scene, 0, 'six')} size={60} color={VIO}>six numbers</Label>
      <TileRow {...IN} st={(i, ff) => ({ tone: 'q', lift: i === 3 ? lifted(ff, a1, a1 + 36) : i === 0 ? lifted(ff, a2, a2 + 66) : 0 })} />
      {f >= avg && (
        <div style={{ position: 'absolute', left: 1058, top: 560, transform: `translateX(-50%) scale(${pop(f, avg)})`, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${OK}`, borderRadius: 999, padding: '6px 36px', fontSize: 60, fontWeight: 900, color: C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
          average = whole {f >= whole ? Tk : null}
        </div>
      )}
    </>
  );
};

// ---------- question ----------
const QT = { cx: 565, y: 200, tw: 150, th: 110, fs: 56, gap: 22 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'seventy-five'), wf(scene, 4, 'one hundred'), wf(scene, 4, 'twenty-five'), wf(scene, 4, 'thirty-five'), wf(scene, 4, 'forty-five')];
  return (
    <>
      <TileRow cx={960 - 395 * k} y={330 - 130 * k} tw={180 - 30 * k} th={140 - 30 * k} fs={64 - 8 * k} gap={28 - 6 * k} st={() => ({ tone: 'q' })} />
      <Chip x={1110} y={222} start={wf(scene, 1, 'one hundred')} color={VIO} soft size={56}>sum 150</Chip>
      <QCard y={350} w={1800} sz={50} m1={wf(scene, 1, 'six')} m2={wf(scene, 1, 'one hundred')} m3={wf(scene, 2, 'if')} m4={wf(scene, 3, 'greatest')} />
      <ChoiceRow x={60} y={690} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const rows: [string, number][] = [
    ['no repeats', wf(scene, 0, 'repeats')],
    ['no zero (positive numbers)', wf(scene, 0, 'zero')],
    ['total 150', wf(scene, 0, 'fifty')],
    ['remove any one → the 5 left have a whole mean', wf(scene, 0, 'remove')],
  ];
  const g = wf(scene, 1, 'biggest');
  return (
    <>
      <TileRow {...QT} st={(i, ff) => ({ tone: 'q', glow: i === 5 && ff >= g ? 0.5 + 0.5 * Math.sin(ff / 6) : 0 })} />
      <Chip x={1110} y={222} start={0} color={VIO} soft size={56}>sum 150</Chip>
      <Label x={QT.cx + 5 * 172 + 75 - 565 + 565} y={132} start={g} size={52} color={GRN}>▲ biggest</Label>
      <Card x={60} y={340} w={1800} h={490} start={0} color={VIO} />
      <Label x={100} y={355} start={0} center={false} size={56} color={VIO} weight={900}>What we know</Label>
      {rows.map(([t, s], i) => (
        <Label key={i} x={100} y={435 + i * 72} start={s} center={false} size={52}>{t}</Label>
      ))}
      <Label x={100} y={745} start={g} center={false} size={52} color={GRN} weight={900}>Goal: the largest as big as possible</Label>
    </>
  );
};

// ---------- pause 1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={560} size={48} />
    <TileRow cx={420} y={690} tw={100} th={80} fs={48} gap={14} st={() => ({ tone: 'q' })} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the remove-one test ----------
const S1 = { cx: 565, y: 300, tw: 150, th: 110, fs: 56, gap: 22 };
const SolTest: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const x = wf(scene, 2, 'x');
  const x2 = wf(scene, 3, 'multiple', 0, 0, 1);
  const L4 = at(scene, 3);
  const sh = (i: number) => tileLeft(i, 6, S1.cx, S1.tw, S1.gap);
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={100} y={180} parts={[[T`\text{mean} =`, wf(scene, 0, 'mean')], [T`\text{total}`, wf(scene, 0, 'total')], [T`\div \text{how many}`, wf(scene, 0, 'divided')]]} />
        <EqSplit x={100} y={290} size={64} parts={[[W('5 numbers, whole mean'), wf(scene, 1, 'five')], [W('→ total is a multiple of 5'), wf(scene, 1, 'total')]]} />
        <EqSplit x={100} y={400} parts={[[T`\text{total} = 5 \times`, wf(scene, 1, 'multiple')], [T`\text{whole number}`, wf(scene, 1, 'five', 0, 0, 1)]]} />
      </Win>
      <TileRow {...S1} start={L3} st={(i, ff) => (i === 0 ? { text: ff >= x ? 'x' : '?', tone: ff >= x2 ? 'ok' : ff >= x ? 'x' : 'q', lift: lifted(ff, x) } : { tone: 'q' })} />
      <Br x1={sh(1)} x2={sh(5) + S1.tw} y={S1.y + S1.th + 16} start={wf(scene, 2, 'five left')} />
      <EqSplit x={(sh(1) + sh(5) + S1.tw) / 2} y={S1.y + S1.th + 44} center parts={[[T`150`, wf(scene, 2, 'fifty')], [T`- \,x`, wf(scene, 2, 'minus')]]} />
      <EqSplit x={100} y={620} parts={[[gc(150), L4], [Tk, wf(scene, 3, 'already')], [T`\text{multiple of } 5`, wf(scene, 3, 'multiple')]]} />
      <Label x={60} y={168} center={false} start={x2} size={52} color={OK}>x: multiple of 5</Label>
    </>
  );
};

// ---------- solution 1: all six ----------
const SolAll: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const sweep = (i: number) => wf(scene, 0, 'x') + i * 8;
  const tagAt = (i: number) => wf(scene, 0, 'multiple') + i * 5;
  const seven = wf(scene, 1, 'seven');
  const CX = 960, TW = 130, TH = 100, G = 16, CY = 540;
  const cl = (i: number) => tileLeft(i, 6, CX, TW, G);
  const rem = wf(scene, 1, 'removing');
  const cardEnd = scene.frames - 6;
  return (
    <>
      <TileRow {...S1} y={250} cx={565} st={(i, ff) => {
        const s = sweep(i);
        const on = ff >= s && ff < s + 12;
        return { tone: on ? 'x' : ff >= tagAt(i) ? 'ok' : 'q', text: on ? 'x' : '?', glow: on ? 1 : 0, tag: ff >= tagAt(i) ? '×5' : undefined };
      }} />
      <EqSplit x={960} y={400} center size={80} parts={[[W('every number is a'), wf(scene, 0, 'every')], [W('multiple of 5'), wf(scene, 0, 'multiple')]]} end={L2 - 4} />
      <Card x={360} y={440} w={1200} h={400} start={seven} end={cardEnd} />
      <TileRow cx={CX} y={CY} tw={TW} th={TH} fs={52} gap={G} start={seven} end={cardEnd} st={(i, ff) => (i === 0 ? { text: '7', tone: 'red', lift: lifted(ff, rem) } : { tone: 'q' })} />
      <Br x1={cl(1)} x2={cl(5) + TW} y={CY + TH + 14} start={rem} end={cardEnd} color={RED} />
      <EqSplit x={cl(1)} y={CY + TH + 38} end={cardEnd} parts={[[T`150 - 7 =`, rem + 4], [T`143`, wf(scene, 1, 'forty-three')]]} />
      <Label x={cl(1)} y={CY + TH + 114} start={wf(scene, 1, 'not')} end={cardEnd} size={52} color={RED} center={false}>✗ not a multiple of 5</Label>
    </>
  );
};

// ---------- solution 1: make the largest as big as it can be ----------
const SolMax: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = wf(scene, 0, 'largest');
  const shr = wf(scene, 0, 'shrink');
  const L3 = at(scene, 2);
  const fill = sq(scene, 1, 'five ten fifteen twenty twenty-five', 'smallest are');
  const dimAt = [wf(scene, 2, 'minus'), wf(scene, 2, 'minus', 0, 0, 1), wf(scene, 3, 'minus'), wf(scene, 3, 'minus', 0, 0, 1), wf(scene, 4, 'twenty-five')];
  const vals = ['5', '10', '15', '20', '25'];
  const r6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const RX = 1230;
  const row = (k: number) => 190 + k * 84;
  const sh = (i: number) => tileLeft(i, 6, S1.cx, S1.tw, S1.gap);
  return (
    <>
      <TileRow {...S1} y={250} st={(i, ff) => {
        if (i === 5) return ff >= r6 ? { text: '75', tone: 'ok', pop: 0.85 + 0.15 * pop(ff, r6) } : { tone: 'q', glow: ff >= big ? 0.5 + 0.5 * Math.sin(ff / 6) : 0 };
        if (ff >= fill[i]) return { text: vals[i], tone: 'ok', dim: ease(ff, dimAt[i], 10), pop: 0.9 + 0.1 * pop(ff, fill[i]) };
        return { tone: 'q' };
      }} />
      <Label x={sh(5) + 75} y={380} start={big} size={52} color={VIO}>largest</Label>
      <Label x={(sh(0) + sh(4) + S1.tw) / 2} y={380} start={shr} end={L3} size={52} color={GRN}>shrink ↓</Label>
      <EqSplit x={RX} y={row(0)} parts={[[T`150`, wf(scene, 2, 'fifty')], [T`- 5 =`, wf(scene, 2, 'minus')], [T`145`, wf(scene, 2, 'forty-five')]]} />
      <EqSplit x={RX} y={row(1)} parts={[[T`145 - 10 =`, wf(scene, 2, 'minus', 0, 0, 1)], [T`135`, wf(scene, 2, 'thirty-five')]]} />
      <EqSplit x={RX} y={row(2)} parts={[[T`135 - 15 =`, wf(scene, 3, 'minus')], [T`120`, wf(scene, 3, 'one hundred twenty')]]} />
      <EqSplit x={RX} y={row(3)} parts={[[T`120 - 20 =`, wf(scene, 3, 'minus', 0, 0, 1)], [T`100`, wf(scene, 3, 'one hundred', 0, 0, 1)]]} />
      <EqSplit x={RX} y={row(4)} parts={[[T`100 - 25 =`, wf(scene, 4, 'minus')], [<Rev key="r" at={r6} value="75" size={64} />, wf(scene, 4, 'twenty-five')]]} />
      <ChoiceRow x={60} y={700} size={48} greenAt={r6} />
      <Confetti x={1620} y={740} start={end} seed={5} />
      <Badge x={1620} y={740} value="75" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 1: check ----------
const SolCheck: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const T6 = { cx: 960, y: 230, tw: 180, th: 140, fs: 64, gap: 28 };
  const tAt = sq(scene, 0, 'five ten fifteen twenty twenty-five seventy-five', 'list');
  const vals = ['5', '10', '15', '20', '25', '75'];
  const up = wf(scene, 1, 'seventy-five');
  const back = wf(scene, 1, 'remove', 0, -10, 1);
  const up2 = wf(scene, 1, 'remove', 0, 0, 1);
  const L = (i: number) => tileLeft(i, 6, T6.cx, T6.tw, T6.gap);
  const by = T6.y + T6.th + 16;
  return (
    <>
      <TileRow {...T6} st={(i, ff) => ({ text: vals[i], tone: 'ok', hide: ff < tAt[i], pop: 0.9 + 0.1 * pop(ff, tAt[i]), lift: i === 5 ? lifted(ff, up, back) : i === 0 ? lifted(ff, up2) : 0 })} />
      <Chip x={720} y={440} center start={wf(scene, 0, 'all')} end={L2} color={OK} soft size={52}>all different ✓</Chip>
      <Chip x={1220} y={440} center start={wf(scene, 0, 'total')} end={L2} color={OK} soft size={52}>sum 150 ✓</Chip>
      <Br x1={L(0)} x2={L(4) + T6.tw} y={by} start={wf(scene, 1, 'the rest')} end={back} />
      <EqSplit x={(L(0) + L(4) + T6.tw) / 2} y={by + 30} center end={back} parts={[[T`75`, wf(scene, 1, 'seventy-five', 0, 0, 1)]]} />
      <EqSplit x={L(0)} y={580} parts={[[T`75 \div 5 =`, wf(scene, 1, 'mean')], [T`15`, wf(scene, 1, 'fifteen')], [Tk, wf(scene, 1, 'fifteen', 0, 8)]]} />
      <Br x1={L(1)} x2={L(5) + T6.tw} y={by} start={wf(scene, 1, 'forty-five')} />
      <EqSplit x={(L(1) + L(5) + T6.tw) / 2} y={by + 30} center parts={[[T`145`, wf(scene, 1, 'forty-five')]]} />
      <EqSplit x={1000} y={580} parts={[[T`145 \div 5 =`, wf(scene, 1, 'mean', 0, 0, 1)], [T`29`, wf(scene, 1, 'twenty-nine')], [Tk, wf(scene, 1, 'twenty-nine', 0, 8)]]} />
    </>
  );
};

// ---------- solution 2: shrink by five ----------
const Sol2: SceneComponent = ({ scene }) => {
  const div = wf(scene, 0, 'divide');
  const grow = wf(scene, 3, 'times');
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const small = sq(scene, 2, 'one two three four five', 'least');
  const f15 = wf(scene, 3, 'fifteen', 0, 0, 1);
  const f75 = wf(scene, 3, 'seventy-five');
  return (
    <>
      <TileRowK scene={scene} div={div} grow={grow} small={small} f15={f15} f75={f75} />
      <EqSplit x={100} y={470} end={L4} parts={[[T`150 \div 5 =`, wf(scene, 1, 'divided')], [T`30`, wf(scene, 1, 'thirty')]]} />
      <EqSplit x={100} y={575} end={L4} parts={[[W('six different whole numbers, sum 30'), wf(scene, 1, 'now')]]} />
      <EqSplit x={100} y={470} parts={[[T`30`, wf(scene, 3, 'thirty')], [T`- 15 =`, wf(scene, 3, 'minus')], [T`15`, f15]]} />
      <EqSplit x={100} y={575} lastColor={OK} parts={[[T`15 \times 5 =`, grow], [T`75`, f75]]} />
      <Card x={1010} y={430} w={850} h={380} start={L5} color={VIO} />
      <Label x={1050} y={450} start={wf(scene, 4, 'every')} center={false} size={50} color={C.ink} w={780}>Every number shares a factor?</Label>
      <Label x={1050} y={560} start={wf(scene, 4, 'shrink')} center={false} size={56} color={VIO}>shrink →</Label>
      <Label x={1050} y={640} start={wf(scene, 4, 'solve')} center={false} size={56} color={VIO}>solve →</Label>
      <Label x={1050} y={720} start={wf(scene, 4, 'scale')} center={false} size={56} color={GRN}>scale back up</Label>
    </>
  );
};
const TileRowK: React.FC<{ scene: Scene; div: number; grow: number; small: number[]; f15: number; f75: number }> = ({ scene, div, grow, small, f15, f75 }) => {
  const f = useCurrentFrame();
  const k = ease(f, div, 25) * (1 - ease(f, grow, 22));
  const tw = 150 - 45 * k, th = 110 - 30 * k, fs = 56 - 8 * k, gap = 22 - 8 * k;
  const brEnd = grow;
  const left = (i: number) => tileLeft(i, 6, 565, tw, gap);
  const post = f >= grow;
  return (
    <>
      <TileRow cx={565} y={250} tw={tw} th={th} fs={fs} gap={gap} st={(i, ff) => {
        const tag = ff >= div + i * 3 && ff < grow ? '÷ 5' : undefined;
        if (i === 5) return ff >= f75 ? { text: '75', tone: 'ok', tag } : ff >= f15 ? { text: '15', tone: 'ok', tag } : { tone: 'q', tag, tagTone: 'amb' };
        if (ff >= small[i]) return { text: post ? String((i + 1) * 5) : String(i + 1), tone: 'ok', tag, tagTone: 'amb', pop: 0.9 + 0.1 * pop(ff, small[i]) };
        return { tone: 'q', tag, tagTone: 'amb' };
      }} />
      <Br x1={left(0)} x2={left(4) + tw} y={250 + th + 16} start={wf(scene, 2, 'fifteen')} end={brEnd} />
      <EqSplit x={(left(0) + left(4) + tw) / 2} y={250 + th + 40} center end={brEnd} parts={[[T`15`, wf(scene, 2, 'fifteen')]]} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const redAt = { 4: 0, 3: L3, 2: L5, 1: L6 };
  const used = sq(scene, 2, 'one two three four five', 'used');

  const bx = 930;
  const ts = wf(scene, 1, 'squeeze');
  const mini2 = (i: number) => tileLeft(i, 5, 1425, 110, 12);
  const endAll = scene.frames - 8;
  return (
    <>
      <ChoiceRow x={60} y={160} size={52} greenAt={0} redAt={redAt} />
      {/* 145 */}
      <Card x={60} y={270} w={1800} h={540} start={0} end={L3} />
      <EqSplit x={120} y={295} end={L3} parts={[[T`150 -`, wf(scene, 0, 'taking')], [T`5`, wf(scene, 0, 'five')], [T`= 145`, wf(scene, 0, 'five', 0, 6)]]} />
      <TileRow cx={bx} y={520} n={5} start={wf(scene, 1, 'five')} end={L3} st={(i, ff) => ({ tone: 'q', hide: ff < wf(scene, 1, 'five') + i * 8 })} />
      <Win from={ts} to={L3}>
        <div style={{ position: 'absolute', left: bx - 460, top: 480, width: 920, height: 180, boxSizing: 'border-box', borderRadius: 24, border: `7px dashed ${AMB}` }} />
      </Win>
      <Chip x={bx + 340} y={400} center start={wf(scene, 1, 'five', 0, 0, 1)} end={L3} color={AMB} size={56}>total 5</Chip>
      <Label x={bx} y={700} start={wf(scene, 1, 'impossible')} end={L3} size={72} color={RED} weight={900}>✗ Impossible!</Label>
      {/* 135 */}
      <Card x={60} y={270} w={1800} h={540} start={L3} end={L5} />
      <Label x={120} y={290} start={wf(scene, 2, 'what')} end={L5} center={false} size={52}>what you&apos;d get if you skipped the rule</Label>
      <TileRow cx={700} y={440} start={L3} end={L5} st={(i, ff) => (i === 5 ? { text: '135', tone: 'amb' } : { text: String(i + 1), tone: 'num', hide: ff < used[i], lift: i === 0 ? lifted(ff, wf(scene, 3, 'one')) : 0 })} />
      <EqSplit x={120} y={620} end={L5} parts={[[T`150 - 1 =`, wf(scene, 3, 'one')], [T`149`, wf(scene, 3, 'forty-nine')]]} />
      <Label x={120} y={715} start={wf(scene, 3, 'not')} end={L5} center={false} size={52} color={RED}>✗ not a multiple of 5</Label>
      {/* 125 */}
      <Card x={60} y={270} w={870} h={310} start={L5} end={endAll} />
      <EqSplit x={110} y={290} parts={[[T`150 -`, wf(scene, 4, 'taking')], [T`25`, wf(scene, 4, 'twenty-five', 0, 0, 1)], [T`= 125`, wf(scene, 4, 'twenty-five', 0, 6, 1)]]} end={endAll} />
      <TileRow cx={495} y={420} n={5} tw={110} th={90} fs={48} gap={12} start={L5} end={endAll} st={(i, ff) => ({ text: String((i + 1) * 5), tone: i === 4 ? 'red' : 'ok', cross: i === 4, hide: ff < (i === 4 ? wf(scene, 4, 'twenty-five', 0, 0, 1) : wf(scene, 4, 'all')) })} />
      {/* 100 */}
      <Card x={990} y={270} w={870} h={310} start={L6} end={endAll} />
      <EqSplit x={1020} y={290} size={52} end={endAll} parts={[[T`150 -`, wf(scene, 5, 'taking')], [T`5`, wf(scene, 5, 'five')], [T`- 10`, wf(scene, 5, 'ten')], [T`- 15`, wf(scene, 5, 'fifteen')], [T`- 20`, wf(scene, 5, 'twenty')], [T`= 100`, wf(scene, 5, 'twenty', 0, 8)]]} />
      <TileRow cx={1425} y={420} n={5} tw={110} th={90} fs={48} gap={12} start={L6} end={endAll} st={(i, ff) => {
        const at5 = [wf(scene, 5, 'five'), wf(scene, 5, 'ten'), wf(scene, 5, 'fifteen'), wf(scene, 5, 'twenty'), wf(scene, 5, 'twenty-five')][i];
        return { text: String((i + 1) * 5), tone: i === 4 ? 'grey' : 'ok', hide: ff < at5 };
      }} />
      <Label x={mini2(4) + 55} y={520} start={wf(scene, 5, 'leaving')} end={endAll} size={48} color={RED}>left out</Label>
      {/* both */}
      <TileRow cx={960} y={610} n={5} start={wf(scene, 6, 'underneath')} end={endAll} st={(i) => ({ text: String((i + 1) * 5), tone: 'ok' })} />
      <Br x1={tileLeft(0, 5, 960, 150, 22)} x2={tileLeft(4, 5, 960, 150, 22) + 150} y={610 + 110 + 14} start={wf(scene, 6, 'at least')} end={endAll} />
      <EqSplit x={960} y={610 + 110 + 36} center end={endAll} parts={[[W('at least'), wf(scene, 6, 'at least')], [T`75`, wf(scene, 6, 'seventy-five')]]} />
    </>
  );
};

// ---------- variant ----------
const V5 = { cx: 960, y: 300, n: 5, tw: 180, th: 140, fs: 64, gap: 28 };
const Variant: SceneComponent = ({ scene }) => {
  const fiv = wf(scene, 0, 'five');
  return (
    <>
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <TileRow {...V5} st={(i, ff) => ({ tone: 'q', hide: ff < fiv + i * 7 })} />
      <Chip x={960} y={480} center start={wf(scene, 0, 'one hundred two')} color={VIO} soft size={60}>sum 102</Chip>
      <Label x={960} y={590} start={wf(scene, 1, 'remove')} size={52}>remove any one → the 4 left have a whole mean</Label>
      <Label x={960} y={690} start={wf(scene, 1, 'largest')} size={64} color={VIO} weight={900}>largest = ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={52}>Your turn!</Chip>
    <TileRow cx={420} y={300} n={5} tw={110} th={90} fs={48} gap={14} st={() => ({ tone: 'q' })} />
    <Chip x={60} y={450} start={0} color={VIO} soft size={56}>sum 102</Chip>
    <Label x={60} y={570} start={0} center={false} size={52} w={1200}>remove any one → the 4 left have a whole mean</Label>
    <Label x={60} y={700} start={0} center={false} size={64} color={VIO} weight={900}>largest = ?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VA = { cx: 479, y: 260, n: 5, tw: 150, th: 110, fs: 56, gap: 22 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const x = wf(scene, 0, 'x');
  const sm = sq(scene, 2, 'two six ten fourteen', 'smallest are');
  const vals = ['2', '6', '10', '14'];
  const r5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const mult = wf(scene, 0, 'multiple');
  const rem2 = wf(scene, 1, 'every');
  const sh = (i: number) => tileLeft(i, 5, VA.cx, VA.tw, VA.gap);
  const y2 = wf(scene, 5, 'works');
  return (
    <>
      <TileRow {...VA} st={(i, ff) => {
        if (ff < L3 - 6) {
          if (i === 0) return { text: 'x', tone: 'x', lift: lifted(ff, x, L3 - 20), tag: ff >= rem2 ? 'rem 2' : undefined, tagTone: 'amb' };
          return { tone: 'q', tag: ff >= rem2 ? 'rem 2' : undefined, tagTone: 'amb' };
        }
        if (i === 4) return ff >= r5 ? { text: '70', tone: 'ok', pop: 0.85 + 0.15 * pop(ff, r5) } : { tone: 'q' };
        const shown = ff >= sm[i];
        return { text: shown ? vals[i] : '?', tone: shown ? 'ok' : 'q', pop: shown ? 0.9 + 0.1 * pop(ff, sm[i]) : 1 };
      }} />
      <Label x={60} y={125} center={false} start={mult} end={rem2} size={52} color={OK}>x: multiple of 4</Label>
      <Br x1={sh(1)} x2={sh(4) + VA.tw} y={VA.y + VA.th + 16} start={wf(scene, 0, 'four left')} end={L3} />
      <EqSplit x={(sh(1) + sh(4) + VA.tw) / 2} y={VA.y + VA.th + 44} center end={L3} parts={[[T`102`, wf(scene, 0, 'two', 0, 0, 0)], [T`- \,x`, wf(scene, 0, 'minus')]]} />
      <Br x1={sh(0)} x2={sh(3) + VA.tw} y={VA.y + VA.th + 16} start={wf(scene, 2, 'they')} />
      <EqSplit x={(sh(0) + sh(3) + VA.tw) / 2} y={VA.y + VA.th + 44} center parts={[[T`32`, wf(scene, 2, 'thirty-two')]]} />
      <EqSplit x={60} y={520} parts={[[T`102 \div 4 \to`, wf(scene, 1, 'divided')], [T`\text{remainder } 2`, wf(scene, 1, 'remainder')]]} />
      <EqSplit x={60} y={620} parts={[[T`102 - 32 =`, wf(scene, 3, 'one hundred two')], [<Rev key="r" at={r5} value="70" size={64} />, wf(scene, 3, 'thirty-two')]]} />
      <EqSplit x={60} y={720} parts={[[T`70 \div 4 \to`, wf(scene, 5, 'seventy')], [T`\text{remainder } 2`, wf(scene, 5, 'leaves')], [Tk, wf(scene, 5, 'two', 0, 6)]]} />
      <Label x={sh(4) + VA.tw + 24} y={VA.y + 28} center={false} start={y2} size={52} color={OK}>✓ list works</Label>
      <Confetti x={1500} y={450} start={end} seed={9} />
      <Badge x={1500} y={450} value="70" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={230} start={wf(scene, 0, 'if')} end={L2} size={64} weight={900}>Remove any one → whole mean</Label>
      <Label x={960} y={340} start={wf(scene, 0, 'each')} end={L2} size={60} weight={800} color={VIO}>⇒ every number has the same</Label>
      <Label x={960} y={430} start={wf(scene, 0, 'same')} end={L2} size={60} weight={800} color={VIO}>remainder as the total</Label>
      <Label x={960} y={260} start={wf(scene, 1, 'divide')} end={L2 + 400} size={64} weight={900} color={GRN}>÷ how many are left</Label>
      <Label x={960} y={380} start={wf(scene, 1, 'shrink')} end={L2 + 400} size={60} weight={800}>others as small as allowed</Label>
      <Label x={960} y={480} start={wf(scene, 1, 'largest')} end={L2 + 400} size={60} weight={800} color={VIO}>→ the largest gets the rest</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Pick six numbers of your own, drop one, and test the mean. Have fun averaging!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-test': SolTest,
  'sol1-all': SolAll,
  'sol1-max': SolMax,
  'sol1-check': SolCheck,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): six tiles, one lifting out. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Largest', <span key="u" style={{ color: RED }}>= ?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      {Array.from({ length: 6 }, (_, i) => {
        const left = 5 + i * 108;
        const last = i === 5;
        const lift = i === 2;
        return (
          <div key={i}>
            {lift && <div style={{ position: 'absolute', left, top: 200, width: 100, height: 130, boxSizing: 'border-box', borderRadius: 18, border: `6px dashed ${VIO}`, opacity: 0.5 }} />}
            <div style={{ position: 'absolute', left, top: lift ? 120 : 200, width: 100, height: 130, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, background: VT, color: VIO, border: `6px solid ${VIO}`, boxShadow: last ? `0 0 34px ${VIO}` : 'none' }}>?</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 330, top: 400, transform: 'translateX(-50%) rotate(-3deg)', whiteSpace: 'nowrap', background: AMB, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>sum 150</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
