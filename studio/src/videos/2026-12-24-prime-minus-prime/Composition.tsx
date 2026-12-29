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

export const SLUG = '2026-12-24-prime-minus-prime';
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
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;


// ---------- prime tiles + the found list ----------
const TW = 96;
const TH = 84;
const PTile: React.FC<{ x: number; y: number; start?: number; end?: number; w?: number; h?: number; color?: string; fill?: string; ink?: string; size?: number; dim?: number; glow?: number; children?: React.ReactNode }> = ({
  x, y, start = 0, end = INF, w = TW, h = TH, color = '#cfd4e2', fill = '#fff', ink = C.ink, size = 52, dim = 1, glow = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= glow ? 30 * Math.max(0, 1 - (f - glow) / 50) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${color}`, background: fill, color: ink, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: dim * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: `0 0 ${g}px ${OK}` }}>
      {children}
    </div>
  );
};
const GREENT = { color: OK, fill: 'rgba(12,194,129,0.14)' };
const REDT = { color: RED, fill: 'rgba(239,67,67,0.12)', ink: RED };
const VIOT = { color: VIO, fill: VT };

type FItem = { v: number; at: number; from?: [number, number] };
const FX = 330;
/** The "found" list: tiles in a row; a tile with `from` slides in from a grid tile. */
const FoundStrip: React.FC<{ items: FItem[]; y: number; labelAt?: number; glowAt?: number; end?: number }> = ({ items, y, labelAt = -1000, glowAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      <Label x={100} y={y + 12} center={false} size={52} color={C.muted} start={labelAt}>found:</Label>
      {items.map((it, k) => {
        if (f < it.at) return null;
        const dx = FX + k * 112;
        let x = dx, yy = y;
        if (it.from) {
          const u = Math.min(1, (f - it.at) / 20);
          const e = u * u * (3 - 2 * u);
          x = it.from[0] + (dx - it.from[0]) * e;
          yy = it.from[1] + (y - it.from[1]) * e;
        }
        const glow = it.v === 2 && f >= glowAt ? 0.5 + 0.5 * Math.sin((f - glowAt) / 4) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: yy, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${OK}`, background: '#d8f3ea', fontSize: 52, fontWeight: 900, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${it.from ? 1 : Math.min(1.1, pop(f, it.at))})`, boxShadow: glow ? `0 0 ${14 + 24 * glow}px ${OK}` : 'none' }}>{it.v}</div>
        );
      })}
    </>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m3, 'prime numbers less than 100')} can be written as the {mk(m1, 'difference of two primes')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = 60, y = 150, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many primes less than 50 can be written as a prime minus the square of a prime?
    </div>
  );
};
const CHOICES = ['7', '8', '9', '10', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'take'), b = wf(scene, 0, 'away'), c = wf(scene, 0, 'another'), d = wf(scene, 0, 'answer'), e = wf(scene, 0, 'prime', 0, 0, 1);
  return (
    <>
      <PTile x={240} y={330} w={460} h={170} start={a} color={GRN} size={76}>prime</PTile>
      <Label x={780} y={340} size={130} color={C.muted} start={b}>−</Label>
      <PTile x={860} y={330} w={460} h={170} start={c} color={VIO} size={76}>prime</PTile>
      <Label x={1400} y={340} size={130} color={C.muted} start={d}>=</Label>
      <Label x={1530} y={340} size={130} color={AMB} start={d + 4}>?</Label>
      <Label x={1530} y={520} size={64} color={AMB} start={e}>prime?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['seven', 'eight', 'nine', 'ten', 'twenty five'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard y={160} w={1800} sz={52} m3={wf(scene, 1, 'prime')} m1={wf(scene, 2, 'difference')} />
      <ChoiceRow x={60} y={480} size={68} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <QCard y={140} w={1800} sz={50} />
      <ChoiceRow x={60} y={342} size={56} />
      <EqSplit x={100} y={490} size={70} parts={[[T`13 - 7 =`, w(0, 'thirteen')], [rc('6'), w(0, 'six')]]} />
      <Label x={560} y={500} center={false} size={56} color={RED} start={w(0, 'prime')}>✗ not prime</Label>
      <Chip x={100} y={650} start={w(1, 'prime')} color={GRN} soft size={56}>prime</Chip>
      <Chip x={400} y={650} start={w(1, 'one')} color={VIO} soft size={56}>{'< 100'}</Chip>
      <Chip x={720} y={650} start={w(1, 'counts')} color={AMB} soft size={56}>count each once</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={150} />
    <ChoiceRow x={60} y={450} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: odd or even ----------
const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const tiles = [2, 3, 5, 7, 11, 13, 17];
  const t0 = w(0, 'every');
  const two0 = w(0, 'two');
  const odd0 = w(0, 'odd');
  const goes = w(2, 'goes');
  return (
    <>
      {tiles.map((p, k) => (
        <PTile key={p} x={100 + k * 140} y={260} start={t0 + k * 4} end={L4} {...(p === 2 && f >= two0 ? VIOT : {})}>{p}</PTile>
      ))}
      <Label x={100 + 48} y={356} center start={two0 + 2} end={L4} size={52} color={VIO}>even</Label>
      {tiles.slice(1).map((p, k) => (
        <Label key={p} x={100 + (k + 1) * 140 + 48} y={356} center start={odd0 + k * 3} end={L4} size={52} color={C.muted}>odd</Label>
      ))}
      <FoundStrip y={150} labelAt={L2} items={[{ v: 2, at: goes, from: [100, 260] }]} />
      <Win from={at(scene, 1) - 2} to={L2}>
        <EqSplit x={100} y={470} parts={[[T`\text{odd} - \text{odd} =`, w(1, 'minus')], [T`\text{even}`, w(1, 'even')]]} />
      </Win>
      <Chip x={100} y={600} start={w(1, 'is two', 1)} end={L3} color={VIO} soft size={56}>only even prime: 2</Chip>
      <Win from={L2 - 2} to={L3}>
        <EqSplit x={100} y={470} parts={[[T`5 - 3 =`, w(2, 'five')], [gc('2'), w(2, 'is two', 1)]]} />
      </Win>
      {(() => {
        const o = sq(scene, 3, 'odd odd even', 'an');
        return (
          <Win from={L3 - 2} to={L5}>
            <EqSplit x={100} y={470} parts={[[T`\text{odd} =`, o[0]], [T`\text{odd} - {}`, o[1]], [vc(T`\text{even}`), o[2]]]} />
          </Win>
        );
      })()}
      <Win from={L4 - 2} to={L5}>
        <EqSplit x={100} y={580} parts={[[T`\square - {}`, w(4, 'even')], [vc('2'), w(4, 'two')]]} />
        <Chip x={100} y={690} start={w(4, 'smallest')} color={GRN} soft size={56}>smallest prime</Chip>
      </Win>
      <Win from={L5 - 2} to={L6}>
        <EqSplit x={100} y={470} parts={[[T`\text{our prime} =`, w(5, 'our')], [T`\square - ${vc('2')}`, w(5, 'minus')]]} />
      </Win>
      <Win from={L6 - 2}>
        <Card x={90} y={450} w={1180} h={150} start={L6} color={GRN} />
        <EqSplit x={130} y={480} parts={[[T`\text{our prime} + ${vc('2')} =`, w(6, 'add')], [T`\square`, w(6, 'land')]]} />
        <Chip x={900} y={482} start={w(6, 'prime', 0, 1)} color={OK} size={52}>prime?</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: the list ----------
const P25 = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const PASS = [3, 5, 11, 17, 29, 41, 59, 71];
const gpos = (n: number): [number, number] => {
  const k = P25.indexOf(n);
  return [100 + (k % 9) * 190, 300 + Math.floor(k / 9) * 130];
};
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const cues = [
    ...sq(scene, 1, 'three five five seven eleven thirteen seventeen nineteen'),
    ...sq(scene, 2, 'twenty thirty forty forty'),
    ...sq(scene, 3, 'fifty sixty seventy seventy'),
  ];
  const pAt = (p: number) => cues[2 * PASS.indexOf(p)];
  const okAt = (p: number) => cues[2 * PASS.indexOf(p) + 1];
  const L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const grey = w(4, 'fail');
  const red: Record<number, number> = { 13: w(4, 'thirteen'), 19: w(4, 'nineteen'), 89: w(5, 'fails') };
  const v89 = w(5, 'eighty');
  const items: FItem[] = [{ v: 2, at: -1000 }, ...PASS.map((p) => ({ v: p, at: okAt(p) + 8, from: gpos(p) }))];
  const gStart = w(0, 'every');
  return (
    <>
      {P25.map((n) => {
        const [x, y] = gpos(n);
        const pk = PASS.indexOf(n);
        let style: Partial<React.ComponentProps<typeof PTile>> = {};
        if (n === 2 || (pk >= 0 && f >= okAt(n))) style = GREENT;
        else if (pk >= 0 && f >= pAt(n)) style = VIOT;
        else if (n in red && f >= red[n]) style = REDT;
        else if (n === 89 && f >= v89) style = VIOT;
        const dim = pk < 0 && n !== 2 && !(n in red) && f >= grey ? 0.3 : 1;
        return <PTile key={n} x={x} y={y} start={gStart} w={150} dim={dim} {...style}>{n}</PTile>;
      })}
      {PASS.map((p, k) => {
        const q = cues[2 * k + 1];
        const [x, y] = gpos(p + 2);
        if (f < q || f > q + 45) return null;
        return <div key={p} style={{ position: 'absolute', left: x - 6, top: y - 6, width: 162, height: TH + 12, boxSizing: 'border-box', borderRadius: 28, border: `6px solid ${OK}`, opacity: 1 - ease(f, q + 25, 18), transform: `scale(${pop(f, q)})` }} />;
      })}
      <FoundStrip y={150} items={items} labelAt={0} glowAt={w(6, 'two')} />
      {PASS.map((p, k) => (
        <EqSplit key={p} x={100} y={672} end={k < 7 ? cues[2 * k + 2] : L4} parts={[[T`${p} + 2 =`, cues[2 * k]], [gc(p + 2), cues[2 * k + 1]]]} />
      ))}
      <Win from={L4 - 2} to={L6}>
        <EqSplit x={100} y={672} end={L5} parts={[[T`13 + 2 =`, w(4, 'thirteen')], [rc('15'), w(4, 'fifteen')]]} />
        <EqSplit x={100} y={752} end={L5} parts={[[T`19 + 2 =`, w(4, 'nineteen')], [rc('21'), w(4, 'twenty')]]} />
      </Win>
      <Win from={L5 - 2} to={L6}>
        <EqSplit x={100} y={672} parts={[[T`89 + 2 =`, w(5, 'eighty')], [T`91`, w(5, 'ninety')]]} />
        <Label x={720} y={682} center={false} size={52} color={AMB} start={w(5, 'looks')}>looks prime…</Label>
        <EqSplit x={100} y={752} parts={[[T`91 =`, w(5, 'ninety', 0, 1)], [rc(T`7 \times 13`), w(5, 'seven')]]} />
      </Win>
      <Label x={1380} y={162} center={false} size={52} color={GRN} start={w(6, 'eight')}>8 odd primes</Label>
      <Win from={L7 - 2}>
        <Badge x={1600} y={720} value="9" start={L7} />
        <Confetti x={1600} y={720} start={L7} seed={4} />
        <ChoiceRow x={100} y={690} size={64} start={L7} greenAt={w(7, 'choice')} />
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: look between the twins ----------
const TX = [300, 810, 1320];
const TYY = 190;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const between = w(1, 'between');
  const MULT6 = Array.from({ length: 16 }, (_, k) => 6 * (k + 1));
  const GOOD = [6, 12, 18, 30, 42, 60, 72];
  const c3 = [w(3, 'check six', 1), w(3, 'twelve'), w(3, 'eighteen')];
  const c96 = w(3, 'ninety six');
  const postAt = (m: number) => {
    const k = m / 6 - 1;
    return k < 3 ? c3[k] : Math.round(c3[2] + ((k - 2) * (c96 - c3[2])) / 13);
  };
  const g = sq(scene, 4, 'six twelve eighteen thirty forty sixty seventy');
  const greyAt = w(4, 'that');
  const smaller = [3, 5, 11, 17, 29, 41, 59, 71];
  const sm0 = w(5, 'smaller');
  const items: FItem[] = [...smaller.map((v, k) => ({ v, at: sm0 + k * 6 })), { v: 2, at: w(6, 'two') }];
  return (
    <>
      <PTile x={TX[0]} y={TYY} w={300} h={110} end={L5} start={w(0, 'two primes')} size={60} {...VIOT}><i>p</i></PTile>
      <PTile x={TX[2]} y={TYY} w={300} h={110} end={L5} start={w(0, 'two primes', 1)} size={60} {...VIOT}><span><i>p</i> + 2</span></PTile>
      <PTile x={TX[1]} y={TYY} w={300} h={110} end={L5} start={between} size={60} {...(f >= w(2, 'middle') ? GREENT : {})}><i>m</i></PTile>
      <Label x={960} y={TYY + 28} size={52} color={VIO} start={w(0, 'apart')} end={between}>2 apart</Label>
      <Chip x={960} y={400} center start={w(0, 'twin')} end={L1} color={VIO} soft size={52}>twin primes</Chip>
      <Label x={TX[0] + 150} y={310} size={52} color={C.muted} start={w(1, 'odd')} end={L5}>odd</Label>
      <Label x={TX[2] + 150} y={310} size={52} color={C.muted} start={w(1, 'odd')} end={L5}>odd</Label>
      <Label x={TX[1] + 150} y={310} size={52} color={VIO} start={w(1, 'even')} end={L5}>even</Label>
      <Label x={TX[1] + 150} y={372} size={52} color={GRN} start={w(2, 'middle')} end={L5}>multiple of 3</Label>
      <Win from={L2 - 2} to={L3}>
        <Label x={960} y={460} size={52} color={C.ink} start={w(2, 'three')}>{'every 3 in a row: one is a multiple of 3'}</Label>
        <Label x={960} y={530} size={52} color={RED} start={w(2, 'isn\'t')}>twins above 3: never a multiple of 3</Label>
      </Win>
      <Chip x={960} y={470} center start={w(3, 'multiple of six', 2)} end={L4 + 1} color={GRN} size={52}>multiple of 6</Chip>
      {MULT6.map((m) => {
        const good = GOOD.includes(m);
        const gk = GOOD.indexOf(m);
        const on = good && f >= g[gk];
        const dim = !good && f >= greyAt ? 0.3 : 1;
        return <PTile key={m} x={100 + (m / 6 - 1) * 110} y={620} w={96} size={48} start={postAt(m)} end={L5} dim={dim} {...(on ? GREENT : {})}>{m}</PTile>;
      })}
      <Chip x={100} y={470} start={L4 + 2} end={L5} color={VIO} soft size={52}>primes on both sides?</Chip>
      <Chip x={1000} y={470} start={w(4, 'seven')} end={w(5, 'eight')} color={GRN} size={52}>7 middles</Chip>
      <Win from={L5 - 2}>
        <EqSplit x={100} y={466} parts={[[T`\text{small twins:}`, w(5, 'small')], [T`3,`, w(5, 'three')], [T`5`, w(5, 'five')]]} />
        <Chip x={1000} y={470} start={w(5, 'eight')} color={GRN} size={52}>8 pairs</Chip>
        <FoundStrip y={680} items={items} labelAt={sm0} />
        <EqSplit x={100} y={572} end={L7} parts={[[T`5 - 3 =`, w(6, 'five')], [gc('2'), w(6, 'three') + 10]]} />
      </Win>
      <Win from={L6 - 2}>
        <Badge x={1620} y={330} value="9" start={w(6, 'nine')} />
        <Chime start={lineEnd(scene, 6)} />
      </Win>
      <Chip x={100} y={568} start={w(7, 'long')} color={VIO} soft size={52}>long list: fewer tests</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const smaller = [3, 5, 11, 17, 29, 41, 59, 71];
  const on = w(0, 'on');
  const every = w(3, 'every');
  return (
    <>
      <Card x={60} y={140} w={880} h={330} start={0} />
      <Label x={100} y={160} center={false} size={72} weight={900} color={RED} start={w(0, 'eight')}>B · 8</Label>
      <Label x={290} y={160} center={false} size={72} weight={900} color={RED} start={w(0, 'leaves')}>✗</Label>
      <Label x={100} y={262} center={false} size={52} color={RED} start={w(0, 'leaves')}>left out</Label>
      <PTile x={330} y={250} start={w(0, 'two')} {...REDT}>2</PTile>
      {smaller.map((v, k) => (
        <PTile key={v} x={100 + k * 100} y={350} w={92} size={48} start={on + k * 4} {...GREENT}>{v}</PTile>
      ))}
      <Card x={980} y={140} w={880} h={330} start={at(scene, 1)} />
      <Label x={1020} y={160} center={false} size={72} weight={900} color={RED} start={w(1, 'seven')}>A · 7</Label>
      <Label x={1210} y={160} center={false} size={72} weight={900} color={RED} start={w(1, 'forgot')}>✗</Label>
      <Label x={1020} y={262} center={false} size={52} color={RED} start={w(1, 'forgot')}>forgot 3 too</Label>
      <EqSplit x={1020} y={350} parts={[[T`5 - 2 =`, w(1, 'five')], [gc('3'), w(1, 'three', 0, 1)]]} />
      <Card x={60} y={500} w={880} h={330} start={at(scene, 2)} />
      <Label x={100} y={520} center={false} size={72} weight={900} color={RED} start={w(2, 'ten')}>D · 10</Label>
      <Label x={345} y={520} center={false} size={72} weight={900} color={RED} start={w(2, 'took')}>✗</Label>
      <EqSplit x={100} y={625} parts={[[T`91 =`, w(2, 'ninety')], [rc(T`7 \times 13`), w(2, 'ninety') + 8]]} />
      <Label x={100} y={726} center={false} size={52} color={RED} start={w(2, 'prime')}>✗ not prime</Label>
      <Chip x={500} y={715} start={w(2, 'eighty')} color={VIO} soft size={52}>89 let in</Chip>
      <Card x={980} y={500} w={880} h={330} start={at(scene, 3)} />
      <Label x={1020} y={520} center={false} size={72} weight={900} color={RED} start={w(3, 'twenty')}>E · 25</Label>
      <Label x={1270} y={520} center={false} size={72} weight={900} color={RED} start={w(3, 'counts')}>✗</Label>
      <Label x={1400} y={532} center={false} size={52} color={RED} start={w(3, 'without')}>no test</Label>
      {P25.map((n, k) => (
        <PTile key={n} x={1010 + (k % 9) * 91} y={622 + Math.floor(k / 9) * 64} w={86} h={59} size={48} start={every + k * 2} {...GREENT}>{n}</PTile>
      ))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <EqSplit x={960} y={320} center size={84} parts={[[T`\text{prime} - (\text{prime})^2 =\;?`, wf(scene, 0, 'square')]]} />
    <Win from={at(scene, 1) - 2}>
      <div style={{ position: 'absolute', left: 0, top: 560, width: 1920, height: 300 }}><VCard x={60} y={0} w={1800} sz={52} /></div>
    </Win>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1240} sz={50} y={275} />
    <EqSplit x={100} y={560} size={76} parts={[[T`\text{prime} - (\text{prime})^2 =\;?`, 0]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const ODD50 = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
const V_PASS = [3, 7, 13, 19, 37, 43];
const vpos = (n: number): [number, number] => {
  const k = ODD50.indexOf(n);
  return [80 + (k % 7) * 250, 270 + Math.floor(k / 7) * 170];
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const works = w(0, 'works');
  const pc = sq(scene, 4, 'three seven thirteen nineteen thirty forty');
  const land = w(4, 'land');
  const six = w(6, 'six');
  const items: FItem[] = [{ v: 2, at: works, from: [800, 330] }, ...V_PASS.map((p, k) => ({ v: p, at: six + k * 5, from: vpos(p) }))];
  const R5: Record<number, number> = {
    5: w(5, 'nine'), 11: w(5, 'fifteen'), 31: w(5, 'thirty'),
  };
  const greyAt = w(5, 'multiples');
  const nonPass = ODD50.filter((p) => !V_PASS.includes(p));
  return (
    <>
      <FoundStrip y={700} items={items} labelAt={works} glowAt={w(6, 'two')} />
      <Win to={L1}>
        <EqSplit x={100} y={250} parts={[[T`11 - 9 =`, w(0, 'eleven')], [gc('2'), w(0, 'is two', 1)]]} />
        <EqSplit x={100} y={350} parts={[[T`9 =`, w(0, 'nine', 0, 1)], [T`3^2`, w(0, 'three')]]} />
      </Win>
      <Win from={L1 - 2} to={L4}>
        <EqSplit x={100} y={150} parts={[[T`\text{odd} =`, w(1, 'odd')], [T`\text{odd} - {}`, w(1, 'subtraction')], [vc(T`\text{even}`), w(1, 'even')]]} />
        <Chip x={100} y={270} start={w(1, 'one')} end={L2} color={VIO} soft size={52}>one of the two is even</Chip>
      </Win>
      <Win from={L2 - 2} to={w(3, 'new')}>
        <PTile x={100} y={250} w={400} h={100} size={52} start={w(2, 'bigger')} {...VIOT}>bigger prime</PTile>
        <Chip x={560} y={254} start={w(2, 'four')} color={VIO} soft size={52}>above 4</Chip>
        <Label x={100} y={400} center={false} size={52} color={RED} start={w(2, 'can\'t')}>✗ it can't be the even one</Label>
        <Label x={100} y={480} center={false} size={52} color={GRN} start={w(2, 'odd')}>so it is odd</Label>
      </Win>
      <Win from={L3 - 2} to={L4}>
        <EqSplit x={1000} y={250} parts={[[T`\text{square} =`, w(3, 'square')], [T`\text{even}`, w(3, 'even')]]} />
        <EqSplit x={1000} y={350} parts={[[T`2^2 =`, w(3, 'two')], [T`4`, w(3, 'four')]]} />
        <Card x={90} y={470} w={1180} h={150} start={w(3, 'new')} color={GRN} />
        <EqSplit x={130} y={500} parts={[[T`\text{our prime} + {}`, w(3, 'test')], [T`4 =`, w(3, 'four', 0, 1)], [T`\square`, w(3, 'four', 0, 1) + 6]]} />
        <Chip x={900} y={502} start={w(3, 'four', 0, 1) + 12} color={OK} size={52}>prime?</Chip>
      </Win>
      {ODD50.map((n) => {
        const [x, y] = vpos(n);
        const pk = V_PASS.indexOf(n);
        let style: Partial<React.ComponentProps<typeof PTile>> = {};
        if (pk >= 0 && f >= pc[pk]) style = GREENT;
        else if (n in R5 && f >= R5[n]) style = REDT;
        const dim = nonPass.includes(n) && !(n in R5) && f >= greyAt ? 0.3 : 1;
        return <PTile key={n} x={x} y={y} start={L4} dim={dim} {...style}>{n}</PTile>;
      })}
      {ODD50.map((n) => {
        const [x, y] = vpos(n);
        const pk = V_PASS.indexOf(n);
        const s = pk >= 0 ? land + pk * 4 : n in R5 ? R5[n] : greyAt;
        if (f < s) return null;
        return <Label key={n} x={x} y={y + 90} center={false} size={52} color={pk >= 0 ? OK : n in R5 ? RED : C.muted} start={s}>{`→ ${n + 4}`}</Label>;
      })}
      <Label x={1130} y={715} center={false} size={52} color={GRN} start={six}>6 odd primes</Label>
      <Chip x={100} y={150} start={L4} color={GRN} soft size={52}>our prime + 4 = prime?</Chip>
      <Win from={L7 - 2}>
        <Badge x={1620} y={735} value="7" start={L7} />
        <Confetti x={1620} y={735} start={L7} seed={9} />
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  return (
    <>
      <Chip x={960} y={150} center start={w(0, 'odd')} color={GRN} soft size={64}>odd difference</Chip>
      <Label x={960} y={260} start={w(0, 'needs')} size={64} color={C.muted}>↓</Label>
      <Chip x={960} y={340} center start={w(0, 'even')} color={VIO} soft size={64}>one even number</Chip>
      <Label x={960} y={450} start={w(0, 'only')} size={64} color={C.muted}>↓</Label>
      <Chip x={960} y={530} center start={w(0, 'two')} color={GRN} size={72}>it's the prime 2</Chip>
      <Chip x={80} y={690} start={w(1, 'check')} color={GRN} size={68}>check 2 on its own</Chip>
      <Chip x={830} y={690} start={w(1, 'different')} color={VIO} soft size={68}>it follows a different rule</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Subtract two primes and see where you land. Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-parity': Parity,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two tiles labelled prime, no numbers, no answer.
export const Thumb: React.FC = () => {
  const box = (color: string) => (
    <div style={{ width: 190, height: 190, boxSizing: 'border-box', borderRadius: 34, border: `10px solid ${color}`, background: '#fff', boxShadow: '0 6px 16px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>prime</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Ones', <span key="p" style={{ color: RED }}>Work?</span>]}>
      <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#fff', borderRadius: 44, padding: '36px 36px', boxShadow: '0 8px 28px rgba(30,40,80,0.12)', border: `5px solid ${C.line}` }}>
          {box(GRN)}
          <div style={{ fontSize: 130, fontWeight: 900, color: C.muted, margin: '0 10px' }}>−</div>
          {box(VIO)}
        </div>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 56px', fontSize: 110, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>= ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void MET;
void NEU;
void W;
void Eq;
void V;
void TW;
