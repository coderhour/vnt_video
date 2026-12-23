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

export const SLUG = '2026-12-21-same-digit-sums';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const PLATE = '#ffd43b';

type Words = Record<string, [string, number][]>;
/** Word list of line i, hyphenated words split ("twenty-three" -> twenty, three), all lower case. */
const WS = (s: Scene, i: number): [string, number][] => {
  const out: [string, number][] = [];
  for (const [w, f] of (WORDS as unknown as Words)[`${s.id}:${i}`]) {
    for (const p of w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean)) out.push([p, f]);
  }
  return out;
};

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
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
  return s.lines[i].from + 2; // never throw on a timing lookup (app player)
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const ENDS = T`\text{ends' total}`;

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
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.86, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; right?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, right = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : right ? '-100%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** A red cross, drawn as text. */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: RED, lineHeight: 1, transform: `scale(${pop(f, start)})` }}>✗</div>;
};
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string }> = ({ x, y, start, end = INF, size = 72, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, lineHeight: 1, transform: `scale(${pop(f, start)})` }}>✓</div>;
};

// ---------- digit tiles: ends green, middle violet, sums neutral ----------
type Kind = 'end' | 'mid' | 'sum' | 'bad';
const KC: Record<Kind, { bg: string; bd: string; fg: string }> = {
  end: { bg: GT, bd: GRN, fg: C.ink },
  mid: { bg: VT, bd: VIO, fg: C.ink },
  sum: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  bad: { bg: '#fff', bd: RED, fg: RED },
};
type TileP = { x: number; y: number; w: number; h: number; fs: number; t?: string; tAt?: number; kind: Kind; start?: number; end?: number; hotAt?: number; badAt?: [string, number, number?] };
const Tile: React.FC<TileP> = ({ x, y, w, h, fs, t = '', tAt = 0, kind, start = 0, end = INF, hotAt = INF, badAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bad = badAt && f >= badAt[1] && f < (badAt[2] ?? INF);
  const k = KC[bad ? 'bad' : kind];
  const hot = f >= hotAt && !bad;
  const shown = bad ? badAt![0] : f >= tAt ? t : '';
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
      background: k.bg, color: k.fg, border: `6px solid ${hot ? AMB : k.bd}`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.08, 0.85 + 0.15 * p)})`,
      boxShadow: hot ? `0 0 22px ${AMB}` : 'none' }}>
      {shown}
    </div>
  );
};

type TS = { t?: string; at?: number; start?: number; hotAt?: number; badAt?: [string, number, number?] };
/** Add-stack: number over its mirror, a bar, then the sum row (3 or 4 tiles). Ends green, middle violet. Sum tiles neutral. */
const Stack: React.FC<{ x: number; y: number; w?: number; h?: number; fs?: number; top?: TS[]; bot?: TS[]; sum?: TS[]; sumKinds?: Kind[]; start?: number; end?: number; sumAt?: number; plusAt?: number }> = ({
  x, y, w = 100, h = 110, fs = 68, top = [{}, {}, {}], bot = [{}, {}, {}], sum, sumKinds, start = 0, end = INF, sumAt, plusAt,
}) => {
  const f = useCurrentFrame();
  const g = 10;
  const col = (i: number) => x + i * (w + g);
  const kinds: Kind[] = ['end', 'mid', 'end'];
  const r1 = y + h + g;
  const bar = r1 + h + g + 2;
  const r2 = bar + 20;
  const sums = sum ?? [{}, {}, {}];
  const off = sums.length === 4 ? -1 : 0;
  return (
    <>
      {top.map((s, i) => <Tile key={`t${i}`} x={col(i)} y={y} w={w} h={h} fs={fs} t={s.t} tAt={s.at} kind={kinds[i]} start={s.start ?? start} end={end} hotAt={s.hotAt} badAt={s.badAt} />)}
      {bot.map((s, i) => <Tile key={`b${i}`} x={col(i)} y={r1} w={w} h={h} fs={fs} t={s.t} tAt={s.at} kind={kinds[i]} start={s.start ?? start} end={end} hotAt={s.hotAt} badAt={s.badAt} />)}
      {f >= (plusAt ?? start) && f < end && <div style={{ position: 'absolute', left: x - 62, top: r1 + h / 2 - 40, fontSize: 72, fontWeight: 900, color: C.ink, lineHeight: '80px', opacity: ease(f, plusAt ?? start, 8) }}>+</div>}
      {f >= (sumAt ?? start) && f < end && (() => {
        const lead = off < 0 ? ease(f, sums[0].start ?? 0, 10) : 0;
        return <div style={{ position: 'absolute', left: x - 8 - lead * (w + g), top: bar, width: (3 + lead) * (w + g) + 6, height: 8, borderRadius: 4, background: C.ink, opacity: ease(f, sumAt ?? start, 8) }} />;
      })()}
      {sums.map((s, i) => (
        <Tile key={`s${i}`} x={col(i + off)} y={r2} w={w} h={h} fs={fs} t={s.t} tAt={s.at} kind={sumKinds ? sumKinds[i] : 'sum'} start={s.start ?? sumAt ?? start} end={end} hotAt={s.hotAt} badAt={s.badAt} />
      ))}
    </>
  );
};

// ---------- the bus plates (intro) ----------
const PlateBox: React.FC<{ y: number; t: string; tAt: number; start: number; flip?: number; pulse?: number; green?: boolean }> = ({ y, t, tAt, start, flip, pulse, green }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const fl = flip === undefined ? 1 : ease(f, flip, 14);
  const pp = pulse === undefined ? 1 : pop(f, pulse);
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 520, height: 150, boxSizing: 'border-box', borderRadius: 26, background: green ? '#fff' : PLATE, border: `8px solid ${green ? OK : '#2b2b2b'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, letterSpacing: 14, color: '#2b2b2b',
      opacity: ease(f, start, 8) * (flip === undefined ? 1 : fl > 0.02 ? 1 : 0), transform: `perspective(900px) rotateY(${(1 - fl) * 90}deg) scale(${Math.min(1.06, 0.9 + 0.1 * pp)})`,
      boxShadow: '0 8px 22px rgba(30,40,80,0.16)' }}>
      {f >= tAt ? t : ''}
    </div>
  );
};
const Plates: React.FC<{ ox: number; oy: number; sc: number; scene: Scene }> = ({ ox, oy, sc, scene }) => {
  const f = useCurrentFrame();
  const b1 = wf(scene, 0, 'number', 0, 0);
  const num = wf(scene, 0, 'twenty three');
  const plus = wf(scene, 0, 'plus');
  const rev = wf(scene, 0, 'reverse');
  const four = wf(scene, 0, 'four');
  return (
    <div style={{ position: 'absolute', left: ox, top: oy, width: 520, height: 520, transformOrigin: '0 0', transform: `scale(${sc})` }}>
      <PlateBox y={0} t="123" tAt={num} start={b1} />
      <PlateBox y={175} t="321" tAt={rev + 8} start={rev} flip={rev} />
      {f >= plus && <div style={{ position: 'absolute', left: -78, top: 195, fontSize: 112, fontWeight: 900, lineHeight: '110px', opacity: ease(f, plus, 8) }}>+</div>}
      {f >= rev + 14 && <div style={{ position: 'absolute', left: 0, top: 346, width: 520 * ease(f, rev + 14, 10), height: 10, borderRadius: 5, background: C.ink }} />}
      <PlateBox y={366} t="444" tAt={four} start={four} pulse={four} green />
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const CH = ['16', '20', '23', '24', '32'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, 'three-digit numbers with ones digit not 0')}, when added to {mk(m2, 'the number formed by reversing their digits')}, give a sum whose {mk(m3, 'digits are all the same')}, like 123 + 321 = 444?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; greenIdx?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, greenIdx = 3, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === greenIdx && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {LET[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Chip x={150} y={180} start={wf(scene, 0, 'tyler\'s')} color={VIO} size={56}>Tyler&apos;s bus</Chip>
    <Plates ox={700} oy={170} sc={1} scene={scene} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'sixteen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty three'), wf(scene, 3, 'twenty four'), wf(scene, 3, 'thirty two')];
  return (
    <>
      <Plates ox={700 - 640 * k + 0} oy={170 - 20 * k} sc={1 - 0.58 * k} scene={scene} />
      <QCard x={340} y={150} w={1540} sz={48} m1={wf(scene, 1, 'three digit')} m2={wf(scene, 1, 'reverse')} m3={wf(scene, 2, 'all')} />
      <ChoiceRow x={340} y={470} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 1, 'one hundred twelve');
  const s2 = wf(scene, 1, 'two hundred eleven');
  const s3 = wf(scene, 1, 'twenty three');
  const fail = wf(scene, 1, 'that one');
  const TW = 96, TH = 104, G = 8;
  const X0 = 90, Y0 = 690;
  const cx = (i: number) => X0 + i * (TW + G);
  const row = (digs: string, x: number, start: number, kinds: Kind[]) =>
    digs.split('').map((d, i) => <Tile key={`${x}${i}`} x={x + i * (TW + G)} y={Y0} w={TW} h={TH} fs={64} t={d} kind={kinds[i]} start={start} />);
  void cx;
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={402} size={48} />
      <Label x={90} y={520} center={false} size={48} color={VIO} start={wf(scene, 0, 'all the same')}>all digits equal:</Label>
      <Chip x={470} y={508} start={wf(scene, 0, 'forty four')} color={OK} soft size={64}>444</Chip>
      <Chip x={700} y={508} start={wf(scene, 0, 'fifty five')} color={OK} soft size={64}>555</Chip>
      {/* L2: 112 + 211 = 323 */}
      {row('112', X0, a, ['end', 'mid', 'end'])}
      {f >= s2 - 6 && <div style={{ position: 'absolute', left: X0 + 3 * (TW + G) + 4, top: Y0 + 4, fontSize: 64, fontWeight: 900, opacity: ease(f, s2 - 6, 8) }}>+</div>}
      {row('211', X0 + 3 * (TW + G) + 66, s2, ['end', 'mid', 'end'])}
      {f >= s3 - 6 && <div style={{ position: 'absolute', left: X0 + 6 * (TW + G) + 70, top: Y0 + 4, fontSize: 64, fontWeight: 900, opacity: ease(f, s3 - 6, 8) }}>=</div>}
      {[0, 1, 2].map((i) => (
        <Tile key={i} x={X0 + 6 * (TW + G) + 140 + i * (TW + G)} y={Y0} w={TW} h={TH} fs={64} t={'323'[i]} kind="sum" start={s3} badAt={i === 1 ? ['2', s3] : undefined} />
      ))}
      <Chip x={X0 + 9 * (TW + G) + 190} y={Y0 + 8} start={fail} color={RED} size={56}>✗ fails</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1280} sz={48} y={150} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: columns ----------
const Columns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 880, Y = 215, w = 130, h = 150, g = 14;
  const col = (i: number) => X + i * (w + g);
  const L2 = at(scene, 1);
  const mirror = wf(scene, 0, 'mirror image');
  const addEach = wf(scene, 0, 'add');
  const arrows = ease(f, mirror, 18);
  const bar = Y + 2 * (h + g) + 2;
  const sumY = bar + 20;
  const glow = (i: number, start: number, color: string) =>
    f >= start ? <div key={i} style={{ position: 'absolute', left: col(i) - 14, top: Y - 14, width: w + 28, height: sumY + h - Y + 28, borderRadius: 30, border: `6px solid ${color}`, background: color === GRN ? 'rgba(12,194,129,0.08)' : 'rgba(123,97,255,0.08)', opacity: ease(f, start, 10) }} /> : null;
  return (
    <>
      <Label x={X - 100} y={Y + 25} center={false} right start={wf(scene, 0, 'number')} size={52}>the number</Label>
      <Label x={X - 100} y={Y + h + g + 25} center={false} right start={mirror - 10} size={52} color={C.muted}>its mirror</Label>
      {[0, 1, 2].map((i) => <Tile key={`a${i}`} x={col(i)} y={Y} w={w} h={h} fs={80} kind={(['end', 'mid', 'end'] as Kind[])[i]} start={wf(scene, 0, 'number')} />)}
      {[0, 1, 2].map((i) => <Tile key={`b${i}`} x={col(i)} y={Y + h + g} w={w} h={h} fs={80} kind={(['end', 'mid', 'end'] as Kind[])[i]} start={mirror - 10} />)}
      {f >= mirror - 10 && <div style={{ position: 'absolute', left: X - 70, top: Y + h + g + 35, fontSize: 80, fontWeight: 900, opacity: ease(f, mirror - 10, 8) }}>+</div>}
      {/* first and last swap places */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <defs>
          <marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill={C.ink} /></marker>
        </defs>
        {[[0, 2], [2, 0], [1, 1]].map(([a, b], k) => {
          const x1 = col(a) + w / 2, x2 = col(b) + w / 2, y1 = Y + h / 2 + 30, y2 = Y + h + g + h / 2 - 30;
          const len = Math.hypot(x2 - x1, y2 - y1);
          return f >= mirror ? <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeWidth={7} strokeDasharray={len} strokeDashoffset={len * (1 - arrows)} markerEnd={arrows > 0.95 ? 'url(#ah)' : undefined} opacity={k === 2 ? 0 : 0.75 * (1 - ease(f, L2, 8))} /> : null;
        })}
      </svg>
      {f >= addEach && <div style={{ position: 'absolute', left: col(0) - 8, top: bar, width: 3 * (w + g) + 6, height: 8, borderRadius: 4, background: C.ink, opacity: ease(f, addEach, 8) }} />}
      {[0, 1, 2].map((i) => <Tile key={`s${i}`} x={col(i)} y={sumY} w={w} h={h} fs={80} kind="sum" start={addEach + 6} />)}
      {/* L2: column brackets */}
      {glow(0, wf(scene, 1, 'hundreds'), GRN)}
      {glow(2, wf(scene, 1, 'ones'), GRN)}
      {glow(1, wf(scene, 1, 'tens'), VIO)}
      <Label x={col(0) + w / 2} y={sumY + h + 30} w={260} start={wf(scene, 1, 'end digits')} size={50} color={GRN}>ends&apos; total</Label>
      <Label x={col(2) + w / 2} y={sumY + h + 30} w={260} start={wf(scene, 1, 'end digits')} size={50} color={GRN}>ends&apos; total</Label>
      <Label x={col(1) + w / 2} y={Y - 90} start={wf(scene, 1, 'middle')} size={54} color={VIO}>middle × 2</Label>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: 0 }}>{L2}</div>
    </>
  );
};

// ---------- solution 1: no carry ----------
const LeftStack: React.FC<{ scene: Scene; sum?: TS[]; sumKinds?: Kind[] }> = ({ sum, sumKinds }) => (
  <Stack x={200} y={215} sum={sum} sumKinds={sumKinds} start={0} />
);

const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color: string; hotAt?: number; children: React.ReactNode }> = ({ x, y, w, h = 104, start, end = INF, color, hotAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const hot = f >= hotAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${hot ? AMB : color}`, background: color === GRN ? GT : color === VIO ? VT : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap',
      opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.06, 0.88 + 0.12 * pop(f, start))})`, boxShadow: hot ? `0 0 20px ${AMB}` : 'none' }}>
      {children}
    </div>
  );
};

const NoCarry: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const PX = 700;
  // number-line sketch (L3)
  const nl0 = w(2, 'halfway');
  const lineY = 690;
  const dots = [[860, w(2, 'ends')], [1780, w(2, 'ends')], [1320, nl0]];
  const nlOn = f >= w(2, 'so', 0, 0) + 40 && f < L4;
  return (
    <>
      <Win from={0} to={INF}>
        <LeftStack scene={scene}
          sum={[{ at: w(0, 'total', 0, 0, 0) + 4 }, {}, { at: 0 }]} />
      </Win>
      <Chip x={330} y={640} center start={w(0, 'nothing')} color={GRN} size={56}>no carry</Chip>

      {/* L1-L4 right panel */}
      <Win from={0} to={L5}>
        <Box x={PX} y={290} w={340} start={w(0, 'total', 0, -2)} color={GRN}>{`ends' total`}</Box>
        <Box x={PX + 370} y={290} w={340} start={w(0, 'twice')} color={VIO}>2 × middle</Box>
        <Box x={PX + 740} y={290} w={340} start={w(0, 'total', 0, 0, 1) - 2} color={GRN}>{`ends' total`}</Box>
        {/* L2: outside digits already match */}
        {f >= w(1, 'already') && (
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d={`M ${PX + 170} 280 C ${PX + 170} 215, ${PX + 910} 215, ${PX + 910} 280`} fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round"
              strokeDasharray={900} strokeDashoffset={900 * (1 - ease(f, w(1, 'already'), 20))} />
          </svg>
        )}
        <Tick x={PX + 520} y={165} start={w(1, 'match')} />
        <Label x={PX + 600} y={175} center={false} size={50} color={OK} start={w(1, 'already')}>already match</Label>
        <Box x={PX + 370} y={290} w={340} start={w(1, 'middle')} color={VIO} hotAt={w(1, 'middle')}>2 × middle</Box>
        <Label x={PX + 540} y={405} start={w(1, 'too')} size={48} color="#c77700">must match them too</Label>
        {/* L3 */}
        <Eq x={PX} y={470} start={w(2, 'ends', 0, 0)} tex={T`\text{ends' total} = 2 \times \text{middle}`} />
        {nlOn && (
          <>
            <div style={{ position: 'absolute', left: 840, top: lineY - 4, width: 960 * ease(f, nl0 - 20, 22), height: 8, borderRadius: 4, background: MET }} />
            {dots.map(([x, s], i) => (
              <div key={i}>
                <div style={{ position: 'absolute', left: x - 22, top: lineY - 22, width: 44, height: 44, borderRadius: '50%', background: i === 2 ? VIO : GRN, transform: `scale(${pop(f, i === 2 ? nl0 : (s as number) + 4)})` }} />
              </div>
            ))}
            <Label x={860} y={lineY + 30} size={48} color={GRN} start={w(2, 'between')}>end</Label>
            <Label x={1780} y={lineY + 30} size={48} color={GRN} start={w(2, 'between')}>end</Label>
            <Label x={1320} y={lineY + 30} size={48} color={VIO} start={nl0}>middle</Label>
          </>
        )}
        {/* L4: staircase 1, 2, 3 */}
        {[1, 2, 3].map((n, i) => {
          const s = w(3, ['one', 'two', 'three'][i]);
          const bx = 880 + i * 190, bh = n * 90;
          return (
            <Win key={n} from={s} to={L5}>
              <div style={{ position: 'absolute', left: bx, top: 835 - bh, width: 190, height: bh, boxSizing: 'border-box', background: n === 2 ? VT : GT, border: `6px solid ${n === 2 ? VIO : GRN}`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>{n}</div>
            </Win>
          );
        })}
        <Label x={1500} y={600} center={false} w={380} start={w(3, 'evenly')} size={54} color={VIO}>same step each time</Label>
      </Win>

      {/* L5-L8 */}
      <Win from={L5} to={INF}>
        <EqSplit x={PX} y={160} parts={[[ENDS + T`\le`, w(4, 'add')], [T`9`, w(4, 'nine')]]} />
        <EqSplit x={PX + 560} y={160} parts={[[T`1 \le`, w(4, 'one')], [T`\text{middle} \le`, w(4, 'one', 0, 5)], [T`4`, w(4, 'four')]]} />
        {/* table */}
        <Chip x={PX} y={270} start={w(5, 'one', 0, 0)} color={VIO} soft size={52}>middle 1</Chip>
        <Chip x={PX + 300} y={270} start={w(5, 'one', 0, 0, 2)} color={C.ink} soft size={52}>111</Chip>
        <Label x={PX + 530} y={276} center={false} size={52} start={w(5, 'one', 0, 0, 2)}>1 number</Label>

        <Chip x={PX} y={375} start={w(5, 'two')} color={VIO} soft size={52}>middle 2</Chip>
        <Label x={PX + 300} y={381} center={false} size={52} start={w(5, 'four')} color={GRN}>{`ends' total 4`}</Label>
        <Chip x={PX + 20} y={475} start={w(5, 'three')} color={C.ink} soft size={52}>123</Chip>
        <Chip x={PX + 190} y={475} start={w(5, 'three')} color={C.ink} soft size={52}>222</Chip>
        <Chip x={PX + 360} y={475} start={w(5, 'three')} color={C.ink} soft size={52}>321</Chip>
        <Label x={PX + 560} y={481} center={false} size={52} start={w(5, 'three')}>3 numbers</Label>

        <Chip x={PX} y={580} start={w(6, 'three')} color={VIO} soft size={52}>middle 3</Chip>
        <Label x={PX + 300} y={586} center={false} size={52} start={w(6, 'six')} color={GRN}>{`ends' total 6`}</Label>
        <Label x={PX + 650} y={586} center={false} size={52} start={w(6, 'five')}>5 numbers</Label>
        <Chip x={PX} y={680} start={w(6, 'four')} color={VIO} soft size={52}>middle 4</Chip>
        <Label x={PX + 300} y={686} center={false} size={52} start={w(6, 'eight')} color={GRN}>{`ends' total 8`}</Label>
        <Label x={PX + 650} y={686} center={false} size={52} start={w(6, 'seven')}>7 numbers</Label>

        <EqSplit x={PX} y={770} size={64} parts={[[T`1`, w(7, 'one')], [T`+ 3`, w(7, 'three')], [T`+ 5`, w(7, 'five')], [T`+ 7`, w(7, 'seven')], [T`=`, w(7, 'is')], [T`\boxed{16}`, w(7, 'sixteen')]]} />
      </Win>
      <div style={{ display: 'none' }}>{L3}{L6}{L7}{L8}</div>
    </>
  );
};


// ---------- helpers for the later scenes ----------
/** Plain words, each part fading in at its own frame (size >= 48). */
const Say: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', fontSize: size, fontWeight: 800, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>{t}</span>
      ))}
    </div>
  );
};

/** A three-digit number as a pill: ends green, middle violet. */
const NumChip: React.FC<{ x: number; y: number; t: string; start: number; fs?: number; boost?: number; end?: number }> = ({ x, y, t, start, fs = 56, boost = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const b = f >= boost ? 1 + 0.22 * pop(f, boost) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${f >= boost ? AMB : MET}`, borderRadius: 999, padding: '4px 26px', fontSize: fs, fontWeight: 900, letterSpacing: 4,
      opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.06, 0.85 + 0.15 * pop(f, start)) * b})`, transformOrigin: '0 50%', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ color: GRN }}>{t[0]}</span><span style={{ color: VIO }}>{t[1]}</span><span style={{ color: GRN }}>{t[2]}</span>
    </div>
  );
};

/** A carry "1" that appears over one column, then slides to the next. */
const CarryBubble: React.FC<{ x0: number; x1: number; y: number; appear: number; go: number; end?: number }> = ({ x0, x1, y, appear, go, end = INF }) => {
  const f = useCurrentFrame();
  if (f < appear || f >= end) return null;
  const k = ease(f, go, 22);
  const x = x0 + (x1 - x0) * k;
  return (
    <div style={{ position: 'absolute', left: x - 38, top: y - 38 - 26 * Math.sin(Math.PI * k), width: 76, height: 76, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900,
      transform: `scale(${pop(f, appear)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>1</div>
  );
};

// ---------- solution 1: carries ----------
const Carry: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const PX = 700;
  const colX = (i: number) => 200 + i * 110 + 50;
  const four = w(1, 'fourth');
  const ones = w(2, 'eleven') - 10;
  const redEnd = L6 + 60;
  const two = w(4, 'two');
  const tileAt = (i: number) => ones + i * 8;
  const sum: TS[] = [
    { start: four, t: '1', at: tileAt(0) },
    { t: '1', at: tileAt(1), badAt: ['2', two, redEnd] },
    { t: '1', at: tileAt(2) },
    { t: '1', at: tileAt(3), hotAt: w(3, 'one', 0, 0, 0) },
  ];
  sum[0].start = four;
  const eq = (i: number) => i;
  void eq;
  const end = lineEnd(scene, 7);
  const nums = ['209', '308', '407', '506', '605', '704', '803', '902'];
  const n0 = w(5, 'two hundred nine');
  const n7 = w(5, 'nine hundred two');
  return (
    <>
      <Stack x={200} y={240} sum={sum} sumKinds={['sum', 'sum', 'sum', 'sum']} start={0} />
      {/* carry bubbles above the top row */}
      <CarryBubble x0={colX(1)} x1={colX(0)} y={178} appear={w(0, 'spills')} go={w(0, 'front')} end={L3 - 100} />
      <CarryBubble x0={colX(2)} x1={colX(1)} y={178} appear={w(1, 'ones', 0, 0)} go={w(1, 'spill')} end={L5} />
      <CarryBubble x0={colX(1)} x1={colX(0)} y={178} appear={w(4, 'carries')} go={w(4, 'carries', 0, 8)} end={redEnd} />
      <Cross x={545} y={513} start={two} end={redEnd} size={80} />

      {/* L1-L2 */}
      <Win from={0} to={L3}>
        <Label x={PX + 210} y={210} start={w(0, 'front')} size={48} color={C.muted}>front</Label>
        <Label x={PX + 960 - 120} y={210} start={w(0, 'back')} size={48} color={C.muted}>back</Label>
        <Box x={PX} y={290} w={420} start={w(0, 'grows')} color={RED}>{`ends' total + 1`}</Box>
        <Label x={PX + 500} y={282} start={w(0, "doesn't")} size={96} color={RED}>≠</Label>
        <Box x={PX + 600} y={290} w={330} start={w(0, 'back', 0, 6)} color={GRN}>{`ends' total`}</Box>
        <EqSplit x={PX} y={440} parts={[[ENDS + T`\ge`, w(1, 'reach')], [T`10`, w(1, 'ten')]]} />
        <Chip x={PX} y={550} start={four} color={VIO} soft size={52}>4 digits</Chip>
      </Win>

      {/* L3 */}
      <Win from={L3} to={L4}>
        <EqSplit x={PX} y={170} parts={[[T`999 + 999 =`, w(2, 'plus')], [T`1998`, w(2, 'itself', 0, 8)]]} />
        <EqSplit x={PX} y={260} parts={[[T`\text{sum} <`, w(2, 'under')], [T`2000`, w(2, 'thousand')]]} />
        <Say x={PX} y={350} parts={[['the only match:', w(2, 'matching')]]} />
        <div style={{ position: 'absolute', left: PX, top: 420, fontSize: 170, fontWeight: 900, letterSpacing: 10, color: C.ink, opacity: ease(f, w(2, 'one', 0, 0, 1), 8), transform: `scale(${0.85 + 0.15 * pop(f, w(2, 'one', 0, 0, 1))})`, transformOrigin: '0 50%' }}>1111</div>
      </Win>

      {/* L4 */}
      <Win from={L4} to={L5}>
        <EqSplit x={PX} y={210} parts={[[ENDS + T`=`, w(3, 'ends')], [T`11`, w(3, 'eleven')]]} />
      </Win>
      <Win from={L4} to={L6}>
        <EqSplit x={100} y={700} parts={[[T`\text{tens column: }`, w(3, 'tens')], [T`2 \times \text{middle}`, w(3, 'twice')], [T`+ 1`, w(3, 'plus')]]} />
      </Win>

      {/* L5 */}
      <Win from={L5} to={redEnd}>
        <EqSplit x={PX} y={190} parts={[[T`\text{middle } 0:\ 2 \times 0 + 1 =`, w(4, 'zero')], [T`1`, w(4, 'zero', 0, 8)]]} />
        <Tick x={PX + 830} y={190} start={w(4, 'zero', 0, 12)} />
        <EqSplit x={PX} y={300} parts={[[T`\text{middle } 5:\ 2 \times 5 + 1 =`, w(4, 'five')], [T`11`, w(4, 'five', 0, 8)]]} />
        <EqSplit x={PX} y={410} parts={[[T`\text{hundreds: } 11 + 1 =`, w(4, 'hundreds')], [T`12`, w(4, 'hundreds', 0, 10)]]} />
        <Cross x={PX + 830} y={300} start={two} size={72} />
      </Win>

      {/* L6 */}
      <Win from={L6} to={INF}>
        <Chip x={PX} y={520} start={w(5, 'zero')} color={VIO} soft size={52}>middle 0</Chip>
        <Chip x={PX + 300} y={520} start={w(5, 'eleven')} color={GRN} soft size={52}>{`ends' total 11`}</Chip>
        <Chip x={PX + 760} y={520} start={w(5, 'eight')} color={C.ink} soft size={52}>8 numbers</Chip>
        {nums.map((n, k) => <NumChip key={n} x={100 + k * 222} y={650} t={n} start={Math.round(n0 + ((n7 - n0) * k) / 7)} boost={k === 0 ? n0 : INF} />)}
        <EqSplit x={100} y={775} parts={[[T`209 + 902 = 1111`, n7]]} />
      </Win>

      {/* L7-L8 */}
      <Win from={L7} to={INF}>
        <EqSplit x={PX} y={200} size={100} parts={[[T`16`, w(6, 'sixteen')], [T`+ 8`, w(6, 'eight')], [T`=`, w(6, 'makes')], [T`24`, L8]]} lastColor={OK} />
        <Confetti x={1500} y={300} start={end} seed={21} />
      </Win>
      <ChoiceRow x={PX} y={760} size={48} start={L8} greenAt={w(7, 'd')} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L2}{L4}</div>
    </>
  );
};

// ---------- solution 2 ----------
const TG = [['111', 0, 0], ['222', 1, 0], ['333', 2, 0], ['444', 0, 1], ['555', 1, 1], ['666', 2, 1], ['777', 0, 2], ['888', 1, 2], ['999', 2, 2]] as const;
const TC = (c: number) => 100 + c * 190;
const TR = (r: number) => 300 + r * 100;
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 5), L8 = at(scene, 7), L9 = at(scene, 8), L10 = at(scene, 9);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const PX = 700;
  const evens: Record<string, number> = { '222': w(8, 'twenty two'), '444': w(8, 'forty four'), '666': w(8, 'sixty six'), '888': w(8, 'eighty eight') };
  return (
    <>
      <EqSplit x={960} y={165} center parts={[[T`\text{sum} =`, w(0, 'sum')], [T`101 \times`, w(0, 'one')], [T`(\text{ends' total})`, w(0, 'total')], [T`\;+\; 20 \times`, w(0, 'plus')], [T`(\text{middle})`, w(0, 'middle')]]} />

      {/* 333 target, struck at L4 */}
      <Chip x={TC(2)} y={TR(0)} start={w(1, 'three hundred', 0, 0)} end={L9} color={C.ink} soft size={56}>333</Chip>
      <Strike x={TC(2) - 6} y={TR(0) + 38} w={170} start={w(4, 'multiple')} end={L9} />

      {/* L2-L3: 333 needs the ends' total to end in 3 */}
      <Win from={w(1, 'twenty') - 6} to={L4 + 40}>
        <Eq x={PX} y={290} start={w(1, 'twenty')} tex={T`20 \times (\text{middle}) \text{ ends in } 0`} />
        <EqSplit x={PX} y={385} parts={[[T`\text{so}`, w(2, 'must')], [ENDS + T`\text{ ends in }`, w(2, 'end')], [T`3`, w(2, 'in', 0, 0) + 6]]} />
        <EqSplit x={PX} y={480} parts={[[T`\text{ends' total } 13 \to 1313`, w(2, 'thirteen')]]} />
        <Strike x={PX - 8} y={525} w={690} start={w(2, 'far')} />
        <Label x={PX + 740} y={484} center={false} size={52} color={RED} start={w(2, 'too')}>too big</Label>
      </Win>

      {/* L4-L5 */}
      <Win from={L4} to={L5}>
        <EqSplit x={PX} y={290} parts={[[T`101 \times 3 =`, w(3, 'times')], [T`303`, w(3, 'three hundred three')]]} />
        <EqSplit x={PX} y={385} parts={[[T`333 - 303 =`, w(3, 'with')], [T`30`, w(3, 'thirty')]]} />
        <EqSplit x={PX} y={480} parts={[[T`30 \div 20`, w(4, 'thirty')]]} />
        <Cross x={PX + 340} y={470} start={w(4, 'multiple')} />
        <Label x={PX + 450} y={486} center={false} size={50} color={RED} start={w(4, 'multiple')}>not a multiple of 20</Label>
      </Win>

      {/* L6-L8 */}
      <Win from={L5} to={L9}>
        <EqSplit x={PX} y={270} parts={[[ENDS + T`=`, w(5, 'ends')], [T`k`, w(5, 'repeated')]]} />
        <Say x={PX} y={360} parts={[['k = the repeated digit', w(5, 'repeated')]]} color={VIO} />
        <EqSplit x={PX} y={455} parts={[[T`20 \times \text{middle} =`, w(6, 'twenty')], [T`10k`, w(6, 'ten')]]} />
        <EqSplit x={PX} y={560} parts={[[T`k = 2 \times \text{middle}`, w(7, 'must')], [T`\quad \text{so } k \text{ is even}`, w(7, 'even')]]} />
        <EqSplit x={PX} y={650} parts={[[T`\text{middle} = k \div 2`, w(7, 'half')]]} />
      </Win>

      {/* L9-L10 target list */}
      <Win from={L9} to={INF}>
        <Label x={100} y={236} center={false} size={48} color={C.muted} start={L9 + 4}>target sums</Label>
        {TG.map(([n, c, r]) => {
          if (n === '333') return null;
          const even = evens[n] !== undefined;
          return even ? (
            <Chip key={n} x={TC(c)} y={TR(r)} start={evens[n]} color={OK} size={56}>{n}</Chip>
          ) : (
            <Chip key={n} x={TC(c)} y={TR(r)} start={w(8, 'leaves')} color={MET} soft size={56}>{n}</Chip>
          );
        })}
        {TG.filter(([n]) => !evens[n]).map(([n, c, r]) => (
          <Strike key={n} x={TC(c) - 6} y={TR(r) + 38} w={n === '333' ? 0 : 170} start={w(8, 'leaves', 0, 8)} />
        ))}
        <Chip x={TC(2)} y={TR(0)} start={L9 - 2} end={L9 + 1} color={C.ink} soft size={56}>333</Chip>
      </Win>
      {/* 333 stays as a struck grey chip in the list */}
      <Win from={L9} to={INF}>
        <Chip x={TC(2)} y={TR(0)} start={0} color={MET} soft size={56}>333</Chip>
        <Strike x={TC(2) - 6} y={TR(0) + 38} w={170} start={0} />
      </Win>
      <Win from={L10} to={INF}>
        <Chip x={TC(0)} y={640} start={w(9, 'thousand')} color={OK} size={56}>1111</Chip>
        <EqSplit x={TC(0) + 250} y={640} size={54} parts={[[ENDS + T`\ 11`, w(9, 'eleven')], [T`\quad \text{middle } 0`, w(9, 'zero')]]} />
        <Chip x={1250} y={450} start={w(9, 'twenty four')} color={OK} size={110}>24</Chip>
        <Label x={1530} y={480} center={false} size={64} color={OK} start={w(9, 'twenty four')}>numbers</Label>
      </Win>
      <Chip x={960} y={745} center start={w(10, 'few')} color={VIO} size={64}>Few targets? Test them.</Chip>
      <div style={{ display: 'none' }}>{L8}</div>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CW = 900, CHH = 330;
  const pos = [[40, 150], [980, 150], [40, 500], [980, 500]];
  const [ax, ay] = pos[0], [cx, cy] = pos[1], [bx, by] = pos[2], [ex, ey] = pos[3];
  // B: the second pair slides onto the first
  const merge = ease(f, w(2, 'counted'), 16);
  const pairs = (
    <>
      <Chip x={bx + 30} y={by + 106} start={w(2, 'nine')} color={VIO} soft size={52}>(2, 9)</Chip>
      {f >= w(2, 'nine', 0, 0, 1) && f < w(2, 'counted') + 22 && (
        <div style={{ position: 'absolute', left: bx + 270 - 240 * merge, top: by + 106, opacity: ease(f, w(2, 'two', 0, 0, 1) - 6, 6) * (1 - ease(f, w(2, 'counted') + 8, 12)), transform: `scale(${pop(f, w(2, 'nine', 0, 0, 1))})`,
          background: '#fff', color: VIO, border: `4px solid ${VIO}`, borderRadius: 999, padding: '6px 28px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>(9, 2)</div>
      )}
    </>
  );
  return (
    <>
      <Card x={ax} y={ay} w={CW} h={CHH} start={w(0, 'choice')} />
      <Chip x={ax + 30} y={ay + 24} start={w(0, 'sixteen')} color={RED} size={56}>A 16</Chip>
      <Say x={ax + 30} y={ay + 140} parts={[['leaves out the sum', w(0, 'leaves')], ['1111', w(0, 'one', 0, 0, 1)]]} />

      <Card x={cx} y={cy} w={CW} h={CHH} start={w(1, 'choice')} />
      <Chip x={cx + 30} y={cy + 24} start={w(1, 'twenty three')} color={RED} size={56}>C 23</Chip>
      <Say x={cx + 30} y={cy + 140} parts={[['leaves out the', w(1, 'leaves')], ['222', w(1, 'twenty two')], ['case', w(1, 'case')]]} />
      <Say x={cx + 30} y={cy + 225} parts={[['it has just 1 number:', w(1, 'just')], ['111', w(1, 'one', 0, 0, 1)]]} />

      <Card x={bx} y={by} w={CW} h={CHH} start={w(2, 'choice')} />
      <Chip x={bx + 30} y={by + 24} start={w(2, 'twenty')} color={RED} size={56}>B 20</Chip>
      <EqSplit x={bx + 340} y={by + 30} parts={[[T`16`, w(2, 'sixteen')], [T`+ 4`, w(2, 'four')]]} />
      {pairs}
      <Label x={bx + 30} y={by + 192} center={false} size={52} color={RED} start={w(2, 'one')}>counted as one pair</Label>
      <Label x={bx + 30} y={by + 250} center={false} size={48} color={RED} start={w(2, 'one')}>in the 1111 case</Label>

      <Card x={ex} y={ey} w={CW} h={CHH} start={w(3, 'choice')} />
      <Chip x={ex + 30} y={ey + 24} start={w(3, 'thirty two')} color={RED} size={56}>E 32</Chip>
      <Say x={ex + 30} y={ey + 130} parts={[['8 numbers', w(3, 'numbers')], ['for 1111', w(3, 'one')]]} />
      <Say x={ex + 30} y={ey + 205} parts={[['counted twice', w(3, 'twice')]]} color={RED} />
      <EqSplit x={ex + 440} y={ey + 205} parts={[[T`24 + 8`, w(3, 'twice', 0, 8)]]} />
    </>
  );
};

// ---------- variant ----------
const VarRow: React.FC<{ x0: number; y: number; tw: number; th: number; fs: number; g: number; sumAt: number; fillAt: number; hotAt?: number; sumStart?: number }> = ({ x0, y, tw, th, fs, g, sumAt, fillAt, hotAt = INF }) => {
  const f = useCurrentFrame();
  const gw = 3 * tw + 2 * g;
  const k: Kind[] = ['end', 'mid', 'end'];
  const x2 = x0 + gw + 80;
  const xe = x2 + gw + 60;
  return (
    <>
      {[0, 1, 2].map((i) => <Tile key={`a${i}`} x={x0 + i * (tw + g)} y={y} w={tw} h={th} fs={fs} kind={k[i]} />)}
      <div style={{ position: 'absolute', left: x0 + gw + 18, top: y + th / 2 - 38, fontSize: 64, fontWeight: 900, lineHeight: '76px' }}>+</div>
      {[0, 1, 2].map((i) => <Tile key={`b${i}`} x={x2 + i * (tw + g)} y={y} w={tw} h={th} fs={fs} kind={k[i]} />)}
      <div style={{ position: 'absolute', left: x2 + gw + 12, top: y + th / 2 - 38, fontSize: 64, fontWeight: 900, lineHeight: '76px' }}>=</div>
      {['1', '3', '3', '2'].map((d, i) => <Tile key={`s${i}`} x={xe + i * (tw + g)} y={y} w={tw} h={th} fs={fs} kind="sum" t={d} tAt={fillAt} start={sumAt} hotAt={i === 3 ? hotAt : INF} />)}
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};
const VarCard: React.FC<{ w: number; sz: number; y: number; num: number; how: number }> = ({ w, sz, y, num, how }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A three-digit number with ones digit not 0, plus its reverse, makes <span style={{ opacity: ease(f, num, 8), fontWeight: 900, color: VIO }}>1332</span>. <span style={{ opacity: ease(f, how, 8) }}>How many such numbers are there?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const num = w(0, 'thirty two');
  return (
    <>
      <VarCard w={1800} sz={56} y={170} num={num} how={at(scene, 1)} />
      <VarRow x0={120} y={520} tw={110} th={120} fs={72} g={8} sumAt={w(0, 'makes')} fillAt={num} />
      <Chip x={960} y={720} center start={w(1, 'how')} color={GRN} size={64}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard w={1250} sz={50} y={150} num={0} how={0} />
    <VarRow x0={70} y={600} tw={90} th={100} fs={60} g={8} sumAt={0} fillAt={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const two = w(0, 'two', 0, 0, 0);
  const list = ['369', '468', '567', '666', '765', '864', '963'];
  const l0 = w(3, 'three'), l6 = w(3, 'three', 0, 0, 1);
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L2}>
        <VarRow x0={100} y={165} tw={80} th={90} fs={56} g={6} sumAt={0} fillAt={0} hotAt={w(0, 'in two')} />
        <Label x={100} y={285} center={false} size={48} color={C.muted} start={w(0, 'in two')}>last digit is 2</Label>
        <EqSplit x={100} y={380} parts={[[ENDS + T`=`, w(0, 'ends', 0, 0, 1)], [T`2`, w(0, 'two', 0, 0, 1)], [T`\text{or}`, w(0, 'or')], [T`12`, w(0, 'twelve')]]} />
      </Win>
      <Win from={0} to={L2 + 75}>
        <EqSplit x={100} y={740} parts={[[T`\text{total } 2 \to \text{sum} <`, w(0, 'keeps')], [T`400`, w(0, 'four')]]} />
        <Cross x={760} y={728} start={w(0, 'four', 0, 6)} size={64} />
      </Win>

      {/* L2-L3 */}
      <Win from={L2} to={L4}>
        <EqSplit x={100} y={210} parts={[[ENDS + T`=`, w(1, 'twelve')], [T`12`, w(1, 'twelve', 0, 6)]]} />
        <EqSplit x={100} y={310} parts={[[T`101 \times 12 =`, w(1, 'times')], [T`1212`, w(1, 'twelve', 0, 0, 1)]]} />
        <EqSplit x={100} y={440} parts={[[T`1332 - 1212 =`, w(2, 'leftover')], [T`120`, w(2, 'twenty')]]} />
        <EqSplit x={100} y={540} parts={[[T`120 = 20 \times`, w(2, 'is')], [T`6`, w(2, 'six')]]} />
        <Tile x={1250} y={300} w={130} h={150} fs={90} kind="end" start={w(2, 'middle')} />
        <Tile x={1394} y={300} w={130} h={150} fs={90} kind="mid" t="6" tAt={w(2, 'six', 0, 0, 1)} start={w(2, 'middle')} />
        <Tile x={1538} y={300} w={130} h={150} fs={90} kind="end" start={w(2, 'middle')} />
      </Win>

      {/* L4-L5 */}
      <Win from={L4} to={INF}>
        <EqSplit x={100} y={200} parts={[[ENDS + T`= 12`, w(3, 'twelve')]]} />
        {list.map((n, k) => (
          <NumChip key={n} x={100 + k * 250} y={430} t={n} fs={72} start={Math.round(l0 + ((l6 - l0) * k) / 6)} />
        ))}
      </Win>
      <Confetti x={1500} y={260} start={end} seed={7} />
      <Badge x={1500} y={260} value="7" start={w(4, 'seven')} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L3}{two}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={250} center start={wf(scene, 0, 'split')} color={GRN} size={72}>1. Split by carries</Chip>
    <Chip x={960} y={420} center start={wf(scene, 0, 'count')} color={VIO} soft size={72}>2. Count digit pairs in each case</Chip>
    <SignOff start={at(scene, 1, 0.1)} text="Keep those digits in step. Until we meet again!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-columns': Columns,
  'sol1-nocarry': NoCarry,
  'sol1-carry': Carry,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the add-stack 123 + 321 = 444 beside ghost tiles. No answer, no choices.
const TT: React.FC<{ x: number; y: number; t?: string; kind: Kind | 'ghost' }> = ({ x, y, t = '', kind }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 74, height: 100, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900,
    background: kind === 'ghost' ? 'transparent' : KC[kind].bg, color: kind === 'ghost' ? MET : C.ink, border: kind === 'ghost' ? `5px dashed ${MET}` : `6px solid ${KC[kind].bd}` }}>{t}</div>
);
export const Thumb: React.FC = () => {
  const ks: Kind[] = ['end', 'mid', 'end'];
  const L = (c: number) => 36 + c * 82;
  const R = (c: number) => 330 + c * 82;
  const rows = [90, 200, 330];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Every', 'Digit', <span key="u" style={{ color: RED }}>Equal?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        {'123'.split('').map((d, i) => <TT key={`a${i}`} x={L(i)} y={rows[0]} t={d} kind={ks[i]} />)}
        {'321'.split('').map((d, i) => <TT key={`b${i}`} x={L(i)} y={rows[1]} t={d} kind={ks[i]} />)}
        <div style={{ position: 'absolute', left: -8, top: rows[1] + 14, fontSize: 64, fontWeight: 900 }}>+</div>
        <div style={{ position: 'absolute', left: 30, top: 312, width: 252, height: 8, borderRadius: 4, background: C.ink }} />
        {'444'.split('').map((d, i) => <TT key={`c${i}`} x={L(i)} y={rows[2]} t={d} kind="sum" />)}
        {[0, 1, 2].map((i) => <TT key={`ga${i}`} x={R(i + 1)} y={rows[0]} t="?" kind="ghost" />)}
        {[0, 1, 2].map((i) => <TT key={`gb${i}`} x={R(i + 1)} y={rows[1]} t="?" kind="ghost" />)}
        <div style={{ position: 'absolute', left: 350, top: rows[1] + 14, fontSize: 64, fontWeight: 900, color: MET }}>+</div>
        <div style={{ position: 'absolute', left: 404, top: 312, width: 262, height: 8, borderRadius: 4, background: MET }} />
        {[1, 2, 3].map((i) => <TT key={`gc${i}`} x={R(i)} y={rows[2]} t="?" kind="ghost" />)}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void Strike;
void Eq;
