import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-pick-till-sure-twenty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUTE = '#b8bfcc';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Row: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

// ---------- tiles ----------
type P2 = [number, number];
type TS = { k?: 'idle' | 'pick' | 'skip' | 'clash'; ring?: string; lift?: number };
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const mix = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const Tile: React.FC<{ n: number; at: P2; s?: TS; size?: number; op?: number }> = ({ n, at: [x, y], s = {}, size = 76, op = 1 }) => {
  if (op <= 0) return null;
  const k = s.k ?? 'idle';
  const bg = k === 'pick' ? GRN : k === 'clash' ? RED : k === 'skip' ? '#fff' : '#e4e8f0';
  const col = k === 'pick' || k === 'clash' ? '#fff' : k === 'skip' ? C.muted : C.ink;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 - (s.lift ?? 0), width: size, height: size, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, letterSpacing: -2, background: bg, color: col, opacity: op,
      border: s.ring ? `6px solid ${s.ring}` : k === 'skip' ? `4px dashed ${MUTE}` : 'none', boxShadow: s.ring ? `0 0 14px ${s.ring}` : 'none' }}>
      {n}
    </div>
  );
};
/** Tile centre in the 1..20 strip (76 px tiles, gap 10) or the 1..24 strip (64 px, gap 10). */
const strip = (y: number) => (k: number): P2 => [143 + 86 * (k - 1), y];
const strip24 = (y: number) => (k: number): P2 => [109 + 74 * (k - 1), y];
const Tiles: React.FC<{ n?: number; pos: (k: number, f: number) => P2; st?: (k: number, f: number) => TS; size?: number; op?: (k: number, f: number) => number }> = ({ n = 20, pos, st = () => ({}), size, op = () => 1 }) => {
  const f = useCurrentFrame();
  return <>{range(1, n).map((k) => <Tile key={k} n={k} at={pos(k, f)} s={st(k, f)} size={size} op={op(k, f)} />)}</>;
};

/** The 14 safe picks: 1, 4, 16 / 3, 12 / 5, 20 / 7 / 9 / the five loners. */
const DODGE = [1, 4, 16, 3, 12, 5, 20, 7, 9, 11, 13, 15, 17, 19];
const dodge = (k: number): TS => ({ k: DODGE.includes(k) ? 'pick' : 'skip' });

// ---------- the chain board ----------
const CHAINS = [[1, 2, 4, 8, 16], [3, 6, 12], [5, 10, 20], [7, 14], [9, 18]];
const LONERS = [11, 13, 15, 17, 19];
const CHAINS24 = [[1, 2, 4, 8, 16], [3, 6, 12, 24], [5, 10, 20], [7, 14], [9, 18], [11, 22]];
const LONERS24 = [13, 15, 17, 19, 21, 23];
const BX = (c: number) => 120 + 150 * c;
const BY = (r: number) => 190 + 103 * r;
const BY24 = (r: number) => 175 + 95 * r;
const boardPos = (rows: number[][], by: (r: number) => number) => {
  const m: Record<number, P2> = {};
  rows.forEach((r, ri) => r.forEach((n, ci) => (m[n] = [BX(ci), by(ri)])));
  return m;
};
const POS = boardPos([...CHAINS, LONERS], BY);
const POS24 = boardPos([...CHAINS24, LONERS24], BY24);
/** "×2" arrows between chain neighbours. */
const Arrows: React.FC<{ chains?: number[][]; pos?: Record<number, P2>; op?: (b: number, f: number) => number; color?: (a: number, b: number, f: number) => string | undefined }> = ({ chains = CHAINS, pos = POS, op = () => 1, color }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {chains.flatMap((c) => c.slice(1).map((b, i) => {
        const a = c[i], [x1, y] = pos[a], x2 = pos[b][0], hot = color?.(a, b, f);
        return <path key={b} d={`M ${x1 + 46} ${y} H ${x2 - 47} m -13 -12 l 13 12 l -13 12`} fill="none" stroke={hot ?? C.muted} strokeWidth={hot ? 11 : 6} strokeLinecap="round" strokeLinejoin="round" opacity={op(b, f)} />;
      }))}
    </Stage>
  );
};
/** Round count at the end of a board row. */
const Count: React.FC<{ x: number; y: number; v: number; start: number }> = ({ x, y, v, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>{v}</div>;
};

// ---------- question card and choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz?: number; n?: number; m?: number[] }> = ({ x = 60, y, w, sz = 50, n = 20, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Different whole numbers are chosen {mk(m[0], `from 1 to ${n}`)}. What is the {mk(m[1], 'fewest')} numbers that must be chosen {mk(m[2], 'to be sure')} that one of them is {mk(m[3], 'exactly twice')} another?
    </div>
  );
};
const CHOICES = ['11', '13', '14', '15', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; strikes?: number[] }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, strikes = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const st = strikes[i] === undefined ? 0 : ease(f, strikes[i], 12);
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : st > 0 ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
            {st > 0 && <span style={{ position: 'absolute', left: 14, top: '47%', width: `calc(${st} * (100% - 28px))`, height: 8, borderRadius: 4, background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const go = wf(scene, 0, 'picking');
  return (
    <>
      <Tiles pos={strip(480)} st={(k, f) => {
        const i = [5, 13, 18].indexOf(k), t = go + i * 12;
        return i >= 0 && f >= t ? { k: 'pick', lift: 34 * ease(f, t, 10) } : {};
      }} />
      <Chip x={960} y={250} center start={wf(scene, 0, 'must')} color={VIO} size={64}>one is double another?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1800} sz={54} m={[wf(scene, 1, 'from'), wf(scene, 2, 'fewest'), wf(scene, 2, 'be sure'), wf(scene, 2, 'exactly')]} />
    <ChoiceRow x={400} y={465} size={54} start={14} pulses={['eleven', 'thirteen', 'fourteen', 'fifteen', 'sixteen'].map((w) => wf(scene, 3, w))} />
    <Tiles pos={strip(680)} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'six'), b = wf(scene, 0, 'three');
  const y = 640;
  return (
    <>
      <QCard y={125} w={1800} sz={48} />
      <ChoiceRow x={60} y={376} />
      <Tiles pos={strip(520)} />
      <Tile n={6} at={[143, y]} s={{ k: 'pick' }} op={ease(f, a, 8)} />
      <Tile n={12} at={[229, y]} s={{ k: 'pick' }} op={ease(f, wf(scene, 0, 'twelve'), 8)} />
      <Row x={290} y={y - 38} size={60} parts={[[T`12 = 2 \times 6`, wf(scene, 0, 'twelve is')], [<span key="d" style={{ color: OK }}>✓ double</span>, wf(scene, 0, 'twice')]]} />
      <Tile n={3} at={[1010, y]} op={ease(f, b, 8)} />
      <Tile n={12} at={[1096, y]} op={ease(f, wf(scene, 0, 'twelve', 0, 0, 2), 8)} />
      <Row x={1157} y={y - 38} size={60} parts={[[T`12 = 4 \times 3`, wf(scene, 0, 'twelve is', 0, 0, 1)], [<span key="d" style={{ color: RED }}>✕ not double</span>, wf(scene, 0, 'four')]]} />
      <Chip x={105} y={740} start={wf(scene, 1, 'be sure')} color={VIO} soft>to be sure = it must happen</Chip>
      <Chip x={1010} y={740} start={wf(scene, 1, 'no matter')} color={VIO} soft>whatever gets picked</Chip>
    </>
  );
};

const makePause = (n: number): SceneComponent => ({ scene }) => (
  <>
    <Tiles n={n} pos={n === 20 ? strip(190) : strip24(190)} size={n === 20 ? 76 : 64} />
    <QCard y={280} w={1240} n={n} />
    {n === 20 && <ChoiceRow x={60} y={640} size={50} />}
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: build the chains ----------
const Chains: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const go: Record<number, number> = {};
  const say = (i: number, items: [number, string, number?][]) => items.forEach(([n, w, nth]) => (go[n] = wf(scene, i, w, 0, -4, nth ?? 0)));
  say(2, [[1, 'one', 1], [2, 'two'], [4, 'four'], [8, 'eight'], [16, 'sixteen']]);
  say(3, [[3, 'three', 1], [6, 'six'], [12, 'twelve'], [5, 'five', 1], [10, 'ten'], [20, 'twenty']]);
  say(4, [[7, 'seven'], [14, 'fourteen'], [9, 'nine'], [18, 'eighteen']]);
  LONERS.forEach((n, i) => (go[n] = wf(scene, 5, 'eleven', 0, -4) + i * 7));
  const down = wf(scene, 1, 'sort');
  const g = wf(scene, 2, 'thirty-two');
  const f = useCurrentFrame();
  const clash = wf(scene, 0, 'a number'), hv = wf(scene, 6, 'halve'), odd = wf(scene, 6, 'odd'), side = wf(scene, 7, 'side');
  const ghost = ease(f, g, 8) * (1 - ease(f, L(3) - 8, 8));
  return (
    <>
      <Label x={105} y={150} center={false} start={wf(scene, 0, 'dodger')} end={L(1)} size={64} color={VIO} weight={900}>Dodger: pick all you can</Label>
      <Chip x={960} y={560} center start={wf(scene, 0, 'never')} end={L(1)} color={RED} soft size={60}>never a number and its double</Chip>
      <Arrows op={(b, ff) => ease(ff, go[b] + 12, 8)} color={(a, b, ff) => (a === 6 && b === 12 && ff >= side ? C.blue : undefined)} />
      <Tiles
        pos={(k, ff) => mix(strip(380 + 412 * ease(ff, down, 24))(k), POS[k], ease(ff, go[k], 14))}
        st={(k, ff) => {
          if ((k === 6 || k === 12) && ff >= clash && ff < L(1)) return { ring: RED };
          if (ff >= L(6) && ff < L(7) - 4) {
            if (k === 12 && ff >= hv) return { ring: C.blue };
            if (k === 6 && ff >= hv + 14) return { ring: C.blue };
            if (k === 3 && ff >= odd) return { ring: VIO };
          }
          if (ff >= side && (k === 6 || k === 12)) return { ring: C.blue };
          return {};
        }} />
      {/* 32 is past 20 */}
      <Tile n={32} at={[BX(5), BY(0)]} s={{ k: 'skip' }} op={ghost} />
      <Label x={BX(5) + 60} y={BY(0) - 30} center={false} start={g} end={L(3)} color={RED} weight={900}>✕ 32 is over 20</Label>
      <Label x={1000} y={330} center={false} start={wf(scene, 1, 'doubling')} end={L(6)} size={64} color={VIO} weight={900}>Doubling chains</Label>
      <Label x={1000} y={425} center={false} start={wf(scene, 1, 'chains')} end={L(6)} size={56} color={C.ink}>→ means × 2</Label>
      <Label x={BX(4) + 70} y={BY(5) - 30} center={false} start={wf(scene, 5, 'alone')} color={C.muted}>stand alone</Label>
      <Row x={1000} y={250} parts={[[T`12 \div 2 = 6`, hv]]} size={68} end={L(7)} />
      <Row x={1000} y={345} parts={[[T`6 \div 2 = 3`, wf(scene, 6, 'until')]]} size={68} end={L(7)} />
      <Label x={1000} y={450} center={false} start={odd} end={L(7)} size={56} color={VIO} weight={900}>3 is odd: stop</Label>
      <Label x={1000} y={530} center={false} start={wf(scene, 6, 'starts')} end={L(7)} size={56}>3 starts the chain</Label>
      <Row x={1000} y={260} parts={[[T`12 = 2 \times 6`, wf(scene, 7, 'double')]]} size={72} />
      <Chip x={1000} y={375} start={side} color={C.blue} size={60}>always side by side</Chip>
    </>
  );
};

// ---------- solution 1: the most a dodger can pick ----------
const CountUp: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const pick: Record<number, number> = {
    1: wf(scene, 0, 'one'), 4: wf(scene, 0, 'four'), 16: wf(scene, 0, 'sixteen'),
    3: wf(scene, 1, 'three', 0, 0, 1), 12: wf(scene, 1, 'twelve'), 5: wf(scene, 1, 'five'), 20: wf(scene, 1, 'twenty'),
    7: wf(scene, 2, 'seven'), 9: wf(scene, 2, 'nine'),
  };
  LONERS.forEach((n, i) => (pick[n] = wf(scene, 2, 'five') + i * 4));
  const bad = wf(scene, 0, 'four picks'), badEnd = L(1) - 3;
  const end = lineEnd(scene, 6);
  const X = 860, P = 960;
  return (
    <>
      <Arrows color={(a, b, f) => (f >= bad && f < badEnd && (b === 8 || a === 8) ? RED : undefined)} />
      <Tiles pos={(k) => POS[k]} st={(k, f) => {
        if (f >= bad && f < badEnd) {
          if (k === 8) return { k: 'clash' };
          if (k === 4 || k === 16) return { k: 'pick', ring: RED };
        }
        return pick[k] && f >= pick[k] ? { k: 'pick' } : {};
      }} />
      <Count x={X} y={BY(0)} v={3} start={wf(scene, 0, 'sixteen') + 8} />
      <Count x={X} y={BY(1)} v={2} start={wf(scene, 1, 'two')} />
      <Count x={X} y={BY(2)} v={2} start={wf(scene, 1, 'two') + 6} />
      <Count x={X} y={BY(3)} v={1} start={wf(scene, 2, 'one')} />
      <Count x={X} y={BY(4)} v={1} start={wf(scene, 2, 'one') + 6} />
      <Count x={X} y={BY(5)} v={5} start={wf(scene, 2, 'safe')} />
      <Chip x={P} y={330} start={wf(scene, 0, 'no')} end={L(3)} color={VIO} soft size={56}>never two neighbors</Chip>
      <Label x={P} y={BY(0) - 34} center={false} start={bad} end={badEnd} size={56} color={RED} weight={900}>✕ 4 picks: neighbors!</Label>
      <Label x={P} y={BY(0) - 34} center={false} start={L(1)} end={L(3)} size={56} color={VIO} weight={900}>← the most per row</Label>
      <Row x={P} y={155} size={62} lastColor={OK} parts={[[T`3`, L(3)], [T`+\,2`, wf(scene, 3, 'two')], [T`+\,2`, wf(scene, 3, 'two', 0, 0, 1)], [T`+\,1`, wf(scene, 3, 'one')], [T`+\,1`, wf(scene, 3, 'one', 0, 0, 1)], [T`+\,5`, wf(scene, 3, 'five')], [T`= 14`, wf(scene, 3, 'fourteen')]]} />
      <Chip x={P} y={275} start={wf(scene, 3, 'no')} end={L(4)} color={OK} size={52}>the most with no doubles</Chip>
      <Chip x={P} y={275} start={wf(scene, 4, 'fourteen')} color={OK} size={52}>14: still a dodge</Chip>
      <Chip x={P} y={385} start={wf(scene, 4, 'one more')} end={L(5)} color={C.blue} size={52}>1 more: no dodge left</Chip>
      <Row x={P} y={385} size={76} lastColor={OK} parts={[[T`14`, wf(scene, 5, 'fourteen')], [T`+\,1`, wf(scene, 5, 'plus')], [T`=`, wf(scene, 5, 'which')], [T`15`, L(6)]]} />
      <ChoiceRow x={400} y={762} start={L(5)} greenAt={end} />
      <Confetti x={1420} y={620} start={end} seed={4} />
      <Badge x={1420} y={620} value="15" start={L(6) + 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: boxes ----------
const PAIRS = [[1, 2], [3, 6], [4, 8], [5, 10], [7, 14], [9, 18]];
const SINGLES = [11, 12, 13, 15, 16, 17, 19, 20];
type Box = { x: number; y: number; w: number; nums: number[] };
const BOXES: Box[] = [
  ...PAIRS.map((nums, i) => ({ x: 222 + 256 * i, y: 230, w: 196, nums })),
  ...SINGLES.map((n, i) => ({ x: 302 + 172 * i, y: 400, w: 112, nums: [n] })),
];
const BOXPOS: Record<number, P2> = {};
BOXES.forEach((b) => b.nums.forEach((n, i) => (BOXPOS[n] = [b.x + (b.nums.length === 1 ? 56 : 54 + 88 * i), b.y + 54])));

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const go: Record<number, number> = {};
  const say = (i: number, items: [number, string][]) => items.forEach(([n, w]) => (go[n] = wf(scene, i, w, 0, -4)));
  say(1, [[1, 'one'], [2, 'two'], [3, 'three'], [6, 'six'], [4, 'four'], [8, 'eight']]);
  say(2, [[5, 'five'], [10, 'ten'], [7, 'seven'], [14, 'fourteen'], [9, 'nine'], [18, 'eighteen']]);
  SINGLES.forEach((n, i) => (go[n] = wf(scene, 3, 'each', 0, -8) + i * 5));
  const drop = wf(scene, 4, 'drop'), two = wf(scene, 4, 'two', 0, -8);
  const tokOut = L(6), when = L(7);
  const own = wf(scene, 6, 'dodger');
  const sample = ease(f, wf(scene, 0, 'boxes'), 10) * (1 - ease(f, L(1) - 6, 10));
  const token = (cx: number, cy: number, t: number, key: string) => {
    const o = ease(f, t, 5) * (1 - ease(f, tokOut, 8));
    return o > 0 ? <circle key={key} cx={cx} cy={cy - 60 * (1 - ease(f, t, 10))} r={16} fill={C.blue} opacity={o} /> : null;
  };
  const sampleTile: React.CSSProperties = { width: 100, height: 100, borderRadius: 18, background: '#e4e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 };
  return (
    <>
      <Chip x={960} y={122} center start={wf(scene, 0, 'two')} end={when} color={VIO} soft size={50}>2 picks in one box = a number and its double</Chip>
      <div style={{ position: 'absolute', left: 735, top: 330, width: 450, height: 170, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: sample, fontSize: 52, fontWeight: 900, color: VIO }}>
        <div style={sampleTile}>?</div>× 2 =<div style={sampleTile}>?</div>
      </div>
      {BOXES.map((b, i) => {
        const pair = b.nums.length === 2, o = ease(f, go[b.nums[0]] - 4, 10);
        const hot = i === 1 && f >= two && f < tokOut;
        return <div key={i} style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `${hot ? 9 : 5}px solid ${hot ? RED : pair ? VIO : MUTE}`, background: '#fff', opacity: o }} />;
      })}
      <Stage>
        {BOXES.map((b, i) => token(b.x + b.w / 2 - (i === 1 ? 24 : 0), b.y + 119, drop + i * 4, `t${i}`))}
        {token(BOXES[1].x + BOXES[1].w / 2 + 24, BOXES[1].y + 119, two, 'extra')}
      </Stage>
      <Tiles
        pos={(k, ff) => mix(strip(792)(k), BOXPOS[k], ease(ff, go[k], 14))}
        op={(k, ff) => (SINGLES.includes(k) ? Math.abs(2 * ease(ff, go[k], 14) - 1) ** 2 : 1)} // fade mid-flight: they cross the equation row
        st={(k, ff) => {
          if ((k === 3 || k === 6) && ff >= wf(scene, 5, 'pair') && ff < tokOut) return { k: 'clash' };
          const i = DODGE.indexOf(k);
          return i >= 0 && ff >= own + i * 2 ? { k: 'pick' } : {};
        }} />
      <Chip x={222} y={600} start={wf(scene, 2, 'six')} end={L(4)} color={VIO} size={56}>6 pairs</Chip>
      <Row x={620} y={600} size={68} end={L(4)} parts={[[T`20 - 12 = 8`, L(3)], [W('numbers left'), wf(scene, 3, 'left')]]} />
      <Row x={222} y={570} size={68} end={when} parts={[[T`6`, wf(scene, 4, 'six')], [T`+\,8`, wf(scene, 4, 'eight')], [T`= 14`, wf(scene, 4, 'fourteen')], [W('boxes'), wf(scene, 4, 'boxes')]]} />
      <Chip x={860} y={572} start={wf(scene, 4, 'fifteen')} end={tokOut} color={C.blue}>15 picks</Chip>
      <Chip x={1140} y={572} start={wf(scene, 4, 'two')} end={L(6)} color={RED} soft>some box gets 2</Chip>
      <Row x={222} y={672} size={68} end={tokOut} parts={[[T`6 = 2 \times 3`, wf(scene, 5, 'a number')]]} />
      <Chip x={860} y={674} start={wf(scene, 5, 'always')} end={when} color={OK}>15 picks: always enough</Chip>
      <Chip x={222} y={776} start={wf(scene, 6, 'picked')} end={when} color={GRN} soft>14 picks, 1 per box: no doubles, so not enough</Chip>
      <Label x={960} y={610} start={when} size={56} color={VIO} weight={900}>When to use it</Label>
      <Chip x={960} y={700} center start={wf(scene, 7, 'pairs')} color={VIO} soft size={56}>pairs are easy to spot → a quick proof</Chip>
    </>
  );
};

// ---------- traps (one at a time on the numbered strip) ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const swap = wf(scene, 3, 'dodger');
  const X = 105;
  const head = (i: number, to: number, t: string) => <Label x={X} y={140} center={false} start={L(i)} end={to} size={64} color={RED} weight={900}>{t}</Label>;
  return (
    <>
      <Tiles pos={strip(300)} st={(k, f) => {
        if (f < L(2)) return f >= wf(scene, 0, 'most') ? dodge(k) : {};
        if (f < L(4)) return f >= swap ? dodge(k) : k >= 11 && f >= wf(scene, 2, 'eleven', 0, 0, 1) + (k - 11) * 2 ? { k: 'pick' } : {};
        if (f < L(6)) {
          if (k % 2) return f >= wf(scene, 4, 'odd') ? { k: 'pick' } : {};
          if (k === 8 && f >= wf(scene, 5, 'eight')) return { k: 'skip', ring: VIO };
          if (k === 16 && f >= wf(scene, 5, 'sixteen')) return { k: 'pick', ring: VIO };
          const w = ({ 4: 'four', 12: 'twelve', 20: 'twenty' } as Record<number, string>)[k];
          return w && f >= wf(scene, 4, w) ? { k: 'pick' } : {};
        }
        return {};
      }} />
      {/* C 14 */}
      {head(0, L(2), 'Choice C: 14')}
      <Label x={X} y={410} center={false} start={wf(scene, 0, 'most')} end={L(2)} size={60}><span style={{ color: OK }}>14</span> = the most with no doubles</Label>
      <Chip x={X} y={505} start={wf(scene, 1, 'escapes')} end={L(2)} color={RED} soft size={56}>14 picks can still escape</Chip>
      <Chip x={X} y={620} start={wf(scene, 1, 'one more')} end={L(2)} color={VIO} size={56}>to be sure: one more</Chip>
      {/* A 11 */}
      {head(2, L(4), 'Choice A: 11')}
      <Row x={X} y={405} size={72} end={L(4)} parts={[[T`10`, wf(scene, 2, 'ten')], [T`+\,1`, wf(scene, 2, 'added')], [T`= 11`, wf(scene, 2, 'one')]]} />
      <Chip x={X} y={515} start={wf(scene, 3, 'fourteen')} end={L(4)} color={OK} size={56}>14 safe numbers</Chip>
      <Chip x={X} y={620} start={wf(scene, 3, 'eleven')} end={L(4)} color={RED} soft size={56}>11 picks can still escape</Chip>
      {/* B 13 */}
      {head(4, L(6), 'Choice B: 13')}
      <Row x={X} y={405} size={72} end={L(6)} parts={[[T`10`, wf(scene, 4, 'ten')], [T`+\,3`, wf(scene, 4, 'twenty')], [T`= 13`, wf(scene, 4, 'stopped')]]} />
      <Chip x={X} y={515} start={wf(scene, 5, 'safe')} end={L(6)} color={OK} size={56}>16 is safe too</Chip>
      <Chip x={680} y={515} start={wf(scene, 5, 'eight')} end={L(6)} color={VIO} soft size={56}>8 was not picked</Chip>
      <Chip x={X} y={620} start={wf(scene, 5, 'thirteen')} end={L(6)} color={RED} soft size={56}>13 is not even the most</Chip>
      {/* E 16 */}
      {head(6, INF, 'Choice E: 16')}
      <Label x={X} y={410} center={false} start={wf(scene, 6, 'sure')} size={60}>16 picks: sure to work</Label>
      <Chip x={X} y={505} start={wf(scene, 6, 'fewest')} color={RED} soft size={56}>but not the fewest</Chip>
      <Chip x={X} y={620} start={wf(scene, 6, 'fifteen')} color={OK} size={56}>15 picks already do it</Chip>
      <ChoiceRow x={400} y={742} strikes={[wf(scene, 3, 'enough'), wf(scene, 5, 'most'), wf(scene, 1, 'more'), INF, wf(scene, 6, 'fewest')]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tiles n={24} pos={strip24(340)} size={64} />
    <Label x={960} y={420} start={wf(scene, 0, 'one')} size={64} color={VIO} weight={900}>numbers 1 to 24</Label>
    <Win from={at(scene, 1)}><QCard y={540} w={1800} sz={54} n={24} /></Win>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  // when each tile shows, and when it turns green
  const show: Record<number, number> = {};
  [1, 2, 4, 8, 16].forEach((n, i) => (show[n] = w(0, 'one') + i * 9));
  const say = (i: number, items: [number, string, number?][]) => items.forEach(([n, p, nth]) => (show[n] = w(i, p, nth)));
  say(1, [[3, 'three', 1], [6, 'six'], [12, 'twelve'], [24, 'twenty-four']]);
  say(2, [[5, 'five'], [10, 'ten'], [20, 'twenty'], [7, 'seven'], [14, 'fourteen'], [9, 'nine'], [18, 'eighteen'], [11, 'eleven'], [22, 'twenty-two']]);
  LONERS24.forEach((n, i) => (show[n] = w(3, 'thirteen') + i * 5));
  const pick: Record<number, number> = {};
  [1, 4, 16].forEach((n) => (pick[n] = w(0, 'three')));
  [3, 12].forEach((n) => (pick[n] = w(1, 'two')));
  [5, 20].forEach((n) => (pick[n] = w(2, 'two')));
  [7, 9, 11].forEach((n) => (pick[n] = w(2, 'one')));
  LONERS24.forEach((n) => (pick[n] = w(3, 'alone')));
  const end = lineEnd(scene, 5);
  const X = 990, P = 1090;
  return (
    <>
      <Arrows chains={CHAINS24} pos={POS24} op={(b, ff) => ease(ff, show[b], 8)} />
      <Tiles n={24} pos={(k) => POS24[k]} op={(k) => ease(f, show[k], 8)} st={(k, ff) => (pick[k] && ff >= pick[k] ? { k: 'pick' } : {})} />
      <Count x={X} y={BY24(0)} v={3} start={w(0, 'three')} />
      <Count x={X} y={BY24(1)} v={2} start={w(1, 'two')} />
      <Count x={X} y={BY24(2)} v={2} start={w(2, 'two')} />
      {[3, 4, 5].map((r) => <Count key={r} x={X} y={BY24(r)} v={1} start={w(2, 'one') + (r - 3) * 5} />)}
      <Count x={X} y={BY24(6)} v={6} start={w(3, 'six')} />
      <Label x={P} y={BY24(0) - 34} center={false} start={w(0, 'stops')} end={L(1)} size={56} color={VIO} weight={900}>still stops at 16</Label>
      <Label x={P} y={BY24(1) - 34} center={false} start={w(1, 'grows')} end={L(2)} size={56} color={VIO} weight={900}>one longer: 24 joins</Label>
      <Row x={P} y={BY24(4) - 42} size={64} end={L(5)} parts={[[T`1 + 1 + 1 = 3`, w(2, 'each')]]} />
      <Row x={P} y={150} size={64} lastColor={OK} parts={[[T`3`, w(4, 'three')], [T`+\,2`, w(4, 'two')], [T`+\,2`, w(4, 'two', 1)], [T`+\,3`, w(4, 'three', 1)], [T`+\,6`, w(4, 'six')], [T`= 16`, w(4, 'sixteen')]]} />
      <Row x={P} y={270} size={72} lastColor={OK} parts={[[T`16`, w(4, 'sixteen', 1)], [T`+\,1`, w(4, 'plus')], [T`=`, w(4, 'which')], [T`17`, L(5)]]} />
      <Confetti x={1450} y={560} start={end} seed={9} />
      <Badge x={1450} y={560} value="17" start={L(5) + 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const pos: Record<number, P2> = { 3: [810, 480], 6: [960, 480], 12: [1110, 480] };
  const t = wf(scene, 0, 'chains');
  return (
    <>
      <Label x={960} y={220} start={wf(scene, 0, 'split')} end={L1} size={72} weight={900}>Split the numbers into chains</Label>
      <Label x={960} y={600} start={wf(scene, 0, 'double')} end={L1} size={60} color={VIO}>each number is double the one before</Label>
      <Arrows chains={[[3, 6, 12]]} pos={pos} op={(b) => ease(f, t + (b === 6 ? 6 : 14), 8)} />
      {[3, 6, 12].map((n, i) => <Tile key={n} n={n} at={pos[n]} op={ease(f, t + i * 8, 8)} s={f >= wf(scene, 1, 'no') ? { k: n === 6 ? 'skip' : 'pick' } : {}} />)}
      <Label x={960} y={220} start={L1} size={72} weight={900}>Take the most with no two neighbors</Label>
      <Chip x={960} y={600} center start={wf(scene, 1, 'add')} color={GRN} size={72}>then add 1</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(20),
  'sol1-chains': Chains,
  'sol1-count': CountUp,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(24),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the 20 tiles with three scattered picks (no doubles among them). No answer, chains or boxes.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Dodge', <span key="r" style={{ color: RED }}>the Pair?</span>]}>
    <div style={{ position: 'relative', width: 608, height: 640 }}>
      <div style={{ position: 'absolute', right: 0, top: 0, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 72, fontWeight: 900 }}>× 2 ?</div>
      <div style={{ position: 'absolute', top: 146, display: 'grid', gridTemplateColumns: 'repeat(5, 112px)', gap: 12 }}>
        {range(1, 20).map((n) => {
          const pick = [5, 13, 18].includes(n);
          return <div key={n} style={{ width: 112, height: 112, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, background: pick ? GRN : '#e4e8f0', color: pick ? '#fff' : C.ink, transform: pick ? 'translateY(-14px)' : undefined, boxShadow: pick ? '0 14px 20px rgba(30,40,80,0.22)' : undefined }}>{n}</div>;
        })}
      </div>
    </div>
  </ThumbFrame>
);
