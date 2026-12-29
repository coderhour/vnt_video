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

export const SLUG = '2026-12-24-one-two-three-all-used';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const GT = 'rgba(12, 194, 129, 0.18)';
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
/** Word timings of line i; hyphenated words ("twenty-two") become two words at the same frame. */
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return raw.flatMap(([w, t]) => w.split('-').map((p) => [p, t] as [string, number]));
};
const TOK = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = TOK(phrase);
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
    const toks = TOK(after);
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

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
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

const Tick: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 90, height: 90, borderRadius: '50%', background: OK, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>✓</div>
  );
};


const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>✕</div>
  );
};

// ---------- tiles: digit colours 1/7 green, 2/8 violet, 3/9 orange ----------
const AMBT = '#fff1d6';
const dcol = (d: number | string): [string, string] => {
  const k = Number(d);
  if (k === 1 || k === 7) return [GT, GRN];
  if (k === 2 || k === 8) return [VT, VIO];
  if (k === 3 || k === 9) return [AMBT, AMB];
  return [NEU, '#cfd4e2'];
};
const solid = (d: number) => (d === 1 || d === 7 ? GRN : d === 2 || d === 8 ? VIO : AMB);
const Tile: React.FC<{ x: number; y: number; s: number; d: number | string; sc?: number; o?: number; plain?: boolean; fs?: number }> = ({ x, y, s, d, sc = 1, o = 1, plain = false, fs }) => {
  const [bg, bd] = plain ? [NEU, '#cfd4e2'] : dcol(d);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s * 1.12, boxSizing: 'border-box', borderRadius: s * 0.16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? s * 0.62, fontWeight: 900,
      background: bg, border: `${Math.max(4, s * 0.045)}px solid ${bd}`, color: C.ink, opacity: o, transform: `scale(${sc})`, boxShadow: '0 4px 12px rgba(30,40,80,0.10)' }}>
      {d}
    </div>
  );
};
const Slot: React.FC<{ x: number; y: number; s: number; hot?: string }> = ({ x, y, s, hot }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s * 1.12, boxSizing: 'border-box', borderRadius: s * 0.16, border: `4px dashed ${hot ?? '#cfd4e2'}`, background: hot ? 'rgba(255,255,255,0.7)' : 'transparent' }} />
);
const pitch = (s: number, g: number) => s + g;
const rowW = (n: number, s: number, g: number) => n * s + (n - 1) * g;

/** A row of slots; slot i shows its digit once f >= starts[i] (no start = stays empty). */
const Row: React.FC<{ x: number; y: number; n: number; s?: number; g?: number; digits?: (number | string)[]; starts?: number[]; start?: number; end?: number; hot?: Record<number, string>; hotAt?: number }> = ({
  x, y, n, s = 130, g = 16, digits = [], starts = [], start = 0, end = INF, hot = {}, hotAt = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => <Slot key={i} x={x + i * pitch(s, g)} y={y} s={s} hot={f >= hotAt ? hot[i] : undefined} />)}
      {digits.map((d, i) => (starts[i] !== undefined && f >= starts[i] ? <Tile key={i} x={x + i * pitch(s, g)} y={y} s={s} d={d} sc={Math.min(1.1, pop(f, starts[i]))} /> : null))}
    </div>
  );
};

/** The key chips: round digits that light up when used. */
const Keys: React.FC<{ x: number; y: number; ds: number[]; appear?: number[]; lit?: number[]; pulses?: number[]; cross?: number; gap?: number; r?: number; vertical?: boolean }> = ({
  x, y, ds, appear = [0, 0, 0], lit = [INF, INF, INF], pulses = [], cross, gap = 24, r = 44, vertical = false,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {ds.map((d, i) => {
        if (f < appear[i]) return null;
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 22)));
        const on = f >= lit[i];
        const crossed = cross === d && f >= (cross >= 0 ? (pulses[i] ?? 0) : 0);
        return (
          <div key={d} style={{ position: 'absolute', left: vertical ? x : x + i * (2 * r + gap), top: vertical ? y + i * (2 * r + gap) : y, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box',
            background: on && !crossed ? solid(d) : NEU, color: on && !crossed ? '#fff' : MET, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
            transform: `scale(${Math.min(1, pop(f, appear[i])) * (1 + 0.25 * p)})`, boxShadow: on ? '0 4px 14px rgba(30,40,80,0.18)' : 'none' }}>
            {d}
            {crossed && <div style={{ position: 'absolute', left: -8, top: r - 6, width: 2 * r + 16, height: 12, borderRadius: 6, background: RED, opacity: 0.75, transform: 'rotate(-35deg)' }} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many five-digit numbers use {mk(m1, 'only the digits 1, 2 and 3')}, with each of these digits {mk(m2, 'used at least once')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number }> = ({ x = 60, y = 150, w, sz, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many four-digit numbers use only the digits 7, 8 and 9, with each of these digits {mk(m, 'used at least once')}?
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '93'], ['B', '147'], ['C', '150'], ['D', '153'], ['E', '243']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, c], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{l}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A chip that glides from one centre to another and rests there. */
const Mv: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; color: string; end?: number; children: React.ReactNode }> = ({ from, to, start, dur = 22, color, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '0 10px', lineHeight: 1.2, fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.25)', opacity: ease(f, start, 6) }}>{children}</div>
  );
};

// ---------- the three circles: "no 1", "no 2", "no 3" ----------
const VR = 230, VD = 260, VP = VD / Math.sqrt(3);
const vc3 = (gx: number, gy: number): [number, number][] => [[gx - VD / 2, gy - VP / 2], [gx + VD / 2, gy - VP / 2], [gx, gy + VP]];
/** Where a number pill fits inside the part shared by exactly two circles: digit 1 = no 2 + no 3, digit 2 = no 1 + no 3, digit 3 = no 1 + no 2. */
const SPOT: [number, number][] = [[128, 100], [-128, 100], [0, -158]];
const NAMES = ['no 1', 'no 2', 'no 3'];
const Venn: React.FC<{ gx: number; gy: number; starts: number[]; hot?: number[] }> = ({ gx, gy, starts, hot = [] }) => {
  const f = useCurrentFrame();
  const c = vc3(gx, gy);
  const lab: [number, number][] = [[gx - 225, gy - 115], [gx + 225, gy - 115], [gx, gy + VP + 95]];
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {c.map(([cx, cy], k) => {
        if (f < starts[k]) return null;
        const col = solid(k + 1), on = hot.includes(k);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: cx - VR, top: cy - VR, width: 2 * VR, height: 2 * VR, borderRadius: '50%', boxSizing: 'border-box', background: k === 0 ? 'rgba(12,194,129,0.10)' : k === 1 ? 'rgba(123,97,255,0.10)' : 'rgba(245,158,11,0.12)',
              border: `${on ? 12 : 6}px solid ${col}`, transform: `scale(${Math.min(1, pop(f, starts[k]))})`, opacity: ease(f, starts[k], 8) }} />
            <Label x={lab[k][0]} y={lab[k][1] - 32} start={starts[k]} size={52} color={col} weight={900}>{NAMES[k]}</Label>
          </div>
        );
      })}
    </div>
  );
};

const KX = 100;
const TXQ = 560; // tiles of the question figure

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t = wf(scene, 0, 'three');
  const [n1, n2, n3] = sq(scene, 0, 'nobody gets left');
  const x0 = 960 - rowW(5, 130, 16) / 2;
  return (
    <>
      <Row x={x0} y={440} n={5} start={wf(scene, 0, 'five')} />
      <Keys x={960 - (3 * 88 + 2 * 24) / 2} y={270} ds={[1, 2, 3]} appear={[t, t + 8, t + 16]} lit={[t, t + 8, t + 16]} pulses={[n1, n2, n3]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'ninety'), wf(scene, 3, 'forty seven'), wf(scene, 3, 'hundred fifty'), wf(scene, 3, 'hundred fifty', 0, 0, 1), wf(scene, 3, 'two hundred')];
  const [k1, k2, k3] = sq(scene, 1, 'one two three', 'digits');
  return (
    <>
      <QCard y={150} w={1800} sz={52} m1={wf(scene, 1, 'just')} m2={wf(scene, 2, 'at least')} />
      <ChoiceRow x={120} y={360} size={56} pulses={pulses} />
      <Row x={TXQ} y={520} n={5} />
      <Keys x={KX} y={549} ds={[1, 2, 3]} lit={[0, 0, 0]} pulses={[k1, k2, k3]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const a = sq(scene, 0, 'one two three three one', 'fine');
  const b = sq(scene, 1, 'one one two two one', 'but');
  const lit1 = [a[0], a[1], a[2]], lit2 = [b[0], b[2], INF];
  return (
    <>
      <QCard w={1800} sz={48} y={145} />
      <ChoiceRow x={60} y={345} size={48} />
      <Win from={0} to={L2}>
        <Row x={TXQ} y={480} n={5} digits={[1, 2, 3, 3, 1]} starts={a} />
        <Keys x={KX} y={509} ds={[1, 2, 3]} lit={lit1} />
        <Tick x={1340} y={500} start={wf(scene, 0, 'works')} />
      </Win>
      <Win from={L2}>
        <Row x={TXQ} y={480} n={5} digits={[1, 1, 2, 2, 1]} starts={b} />
        <Keys x={KX} y={509} ds={[1, 2, 3]} lit={lit2} />
        <Cross x={1340} y={500} start={wf(scene, 1, 'fails')} />
        <Label x={1450} y={505} center={false} start={wf(scene, 1, 'no three')} size={56} color={RED} weight={900}>no 3</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={450} size={48} />
    <Row x={420} y={590} n={5} />
    <Keys x={60} y={619} ds={[1, 2, 3]} lit={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count everything ----------
const FX = 455, FS = 170, FG = 40, FY = 340; // five big tiles
const fx = (i: number) => FX + i * (FS + FG);
const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const ch = wf(scene, 1, 'three choices');
  const th = sq(scene, 1, 'three three three three three', 'each');
  const any = wf(scene, 0, 'any', 0, 0, 1);
  const pulses = [any, any + 8, any + 16];
  return (
    <>
      <Win from={0} to={L3}>
        <Keys x={960 - (3 * 88 + 2 * 24) / 2} y={200} ds={[1, 2, 3]} lit={[0, 0, 0]} pulses={pulses} />
        <Row x={FX} y={FY} n={5} s={FS} g={FG} />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i}>
            <Label x={fx(i) + FS / 2} y={FY + 40} start={ch + i * 4} size={110} color={GRN} weight={900}>3</Label>
            <Label x={fx(i) + FS / 2} y={FY + 215} start={ch + i * 4} size={48} color={C.muted}>choices</Label>
          </div>
        ))}
        <EqSplit x={960} y={650} center size={72} parts={[[T`3`, th[0]], [T`{\times}\,3`, th[1]], [T`{\times}\,3`, th[2]], [T`{\times}\,3`, th[3]], [T`{\times}\,3`, th[4]], [T`= 243`, wf(scene, 1, 'two hundred')]]} />
      </Win>
      <Win from={L3}>
        <div style={{ position: 'absolute', left: 300, top: 320, width: 480, height: 270, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `6px solid ${GRN}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        <Label x={540} y={345} start={L3} size={56} color={C.ink} weight={900}>all numbers</Label>
        <Label x={540} y={430} start={L3} size={110} color={GRN} weight={900}>243</Label>
        <Label x={880} y={400} start={wf(scene, 2, 'take away')} size={110} color={RED} weight={900}>−</Label>
        <div style={{ position: 'absolute', left: 1000, top: 320, width: 620, height: 270, boxSizing: 'border-box', borderRadius: 30, border: `6px dashed ${RED}`, opacity: ease(f, wf(scene, 2, 'take away'), 10) }} />
        <Label x={1310} y={385} start={wf(scene, 2, 'misses')} size={56} color={RED} weight={900}>numbers that</Label>
        <Label x={1310} y={455} start={wf(scene, 2, 'misses')} size={56} color={RED} weight={900}>miss a digit</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: the groups that miss a digit ----------
const GX = 410, GY = 457;
const SolMiss: SceneComponent = ({ scene }) => {
  const hold = at(scene, 2) + 18; // "= 32" stays 2 s
  const two = wf(scene, 0, 'two choices');
  const tw = sq(scene, 1, 'two two two two two', 'each');
  const noThree = wf(scene, 0, 'no three');
  const c3 = hold, c1 = hold + 8, c2 = wf(scene, 2, 'the two');
  const r = wf(scene, 2, 'three groups');
  const d = sq(scene, 3, 'minus ninety leaves');
  return (
    <>
      <Win from={0} to={hold}>
        <Keys x={960 - (3 * 88 + 2 * 24) / 2} y={200} ds={[1, 2, 3]} lit={[0, 0, 0]} cross={3} pulses={[INF, INF, noThree]} />
        <Row x={FX} y={FY} n={5} s={FS} g={FG} />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i}>
            <Label x={fx(i) + FS / 2} y={FY + 40} start={two + i * 4} size={110} color={VIO} weight={900}>2</Label>
            <Label x={fx(i) + FS / 2} y={FY + 215} start={two + i * 4} size={48} color={C.muted}>choices</Label>
          </div>
        ))}
        <EqSplit x={960} y={650} center size={72} parts={[[T`2`, tw[0]], [T`{\times}\,2`, tw[1]], [T`{\times}\,2`, tw[2]], [T`{\times}\,2`, tw[3]], [T`{\times}\,2`, tw[4]], [T`= 32`, wf(scene, 1, 'thirty two')]]} />
      </Win>
      <Venn gx={GX} gy={GY} starts={[c1, c2, c3]} />
      <Label x={860} y={200} center={false} start={wf(scene, 2, 'thirty two')} size={60}>32 in each circle</Label>
      <EqSplit x={860} y={300} parts={[[T`3\,{\times}`, r], [T`32`, wf(scene, 2, 'thirty two')], [T`= 96`, wf(scene, 2, 'ninety six')]]} lastColor={OK} />
      <EqSplit x={860} y={440} parts={[[T`243\,{-}`, wf(scene, 3, 'two hundred')], [T`96`, d[1]], [T`=`, d[2]], [T`147`, wf(scene, 3, 'hundred forty')]]} />
      <Chip x={1400} y={445} start={wf(scene, 3, 'twice')} color={AMB} soft size={64}>?</Chip>
    </>
  );
};

// ---------- solution 1: put back what was taken twice ----------
const SolBack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const spot = SPOT.map(([dx, dy]): [number, number] => [GX + dx, GY + dy]);
  const TS = 100, TG = 10, TX = 860, TY = 250;
  const src: [number, number] = [TX + rowW(5, TS, TG) / 2, TY + TS * 0.56];
  const ones = sq(scene, 0, 'one one one one one', 'look');
  const noTwo = wf(scene, 0, 'no two'), noThree = wf(scene, 0, 'no three');
  const tw = wf(scene, 2, 'twos'), th = wf(scene, 2, 'threes');
  const dg = f < tw ? 1 : f < th ? 2 : 3;
  const put = wf(scene, 3, 'put');
  const hot = f < noTwo ? [] : f < noThree ? [1] : f < tw ? [1, 2] : f < th ? [0, 2] : f < put ? [0, 1] : [];
  const n = sq(scene, 3, 'hundred forty seven plus makes', 'back');
  const E = lineEnd(scene, 4), g = wf(scene, 4, 'fifty');
  return (
    <>
      <Venn gx={GX} gy={GY} starts={[0, 0, 0]} hot={hot} />
      {[0, 1, 2, 3, 4].map((i) => (f >= ones[i] && f < put ? <Tile key={i} x={TX + i * (TS + TG)} y={TY} s={TS} d={dg} sc={Math.min(1.1, pop(f, f < tw ? ones[i] : f < th ? tw : th))} /> : null))}
      <Mv from={src} to={spot[0]} start={noThree + 12} color={GRN}>11111</Mv>
      <Mv from={src} to={spot[1]} start={tw + 6} color={VIO}>22222</Mv>
      <Mv from={src} to={spot[2]} start={th + 6} color={AMB}>33333</Mv>
      <Chip x={TX} y={430} start={wf(scene, 1, 'twice')} end={put} color={RED} size={52}>taken away 2 times</Chip>
      {[1, 2, 3].map((d, k) => <Mv key={d} from={spot[k]} to={[TX + 90 + k * 200, src[1]]} start={put + k * 6} color={solid(d)}>{String(d).repeat(5)}</Mv>)}
      <Label x={TX} y={400} center={false} start={wf(scene, 3, 'once each')} size={60} color={OK} weight={900}>put back once each</Label>
      <EqSplit x={TX} y={600} parts={[[T`147`, n[0]], [T`{+}\,3`, n[1]], [T`=`, n[2]], [T`150`, g]]} lastColor={OK} />
      <ChoiceRow x={800} y={760} size={48} start={L5} greenAt={g} />
      <Confetti x={1500} y={620} start={E} seed={3} />
      <Chime start={E} />
    </>
  );
};

// ---------- solution 2: sort by repeats ----------
const Dots: React.FC<{ x: number; y: number; cols: number[]; start: number; r?: number; gap?: number }> = ({ x, y, cols, start, r = 34, gap = 14 }) => (
  <>{cols.map((c, i) => <Dot key={i} x={x + i * (2 * r + gap)} y={y} d={0} start={start + i * 3} color={solid(c)} r={r} />)}</>
);
const Dot: React.FC<{ x: number; y: number; d: number; start: number; color: string; r?: number }> = ({ x, y, start, color, r = 40 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }} />;
};
const PatCard: React.FC<{ x: number; y: number; tex: string; cols: number[]; start: number }> = ({ x, y, tex, cols, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 640, height: 250, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `6px solid ${VIO}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }} />
      <Eq x={x + 320} y={y + 25} center start={start} tex={tex} size={80} />
      <Dots x={x + 320 - (cols.length * 68 + (cols.length - 1) * 14) / 2 + 0} y={y + 150} cols={cols} start={start + 10} />
    </>
  );
};
const SOLY = 230;
const Sol2: SceneComponent = ({ scene }) => {
  const x0 = 960 - rowW(5, 130, 16) / 2;
  const e = wf(scene, 1, 'each');
  const placed = [e, wf(scene, 1, 'takes'), wf(scene, 1, 'spot')];
  const ex = wf(scene, 1, 'extra');
  return (
    <>
      <Row x={x0} y={SOLY} n={5} digits={[1, 2, 3]} starts={placed} hot={{ 3: MET, 4: MET }} hotAt={ex} />
      <Label x={x0 + 3 * 146 + 65} y={SOLY + 150} start={ex} size={48} color={C.muted} weight={900}>extra</Label>
      <Label x={x0 + 4 * 146 + 65} y={SOLY + 150} start={ex} size={48} color={C.muted} weight={900}>extra</Label>
      <PatCard x={240} y={500} tex={T`3 + 1 + 1`} cols={[1, 1, 1, 2, 3]} start={wf(scene, 2, 'one digit')} />
      <PatCard x={1040} y={500} tex={T`2 + 2 + 1`} cols={[1, 1, 2, 2, 3]} start={wf(scene, 2, 'two different')} />
    </>
  );
};

const Sol2Three: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const x0 = 960 - rowW(5, 130, 16) / 2;
  const a = sq(scene, 0, 'one one one two three', 'like');
  const sm = wf(scene, 1, 'smaller'), lg = wf(scene, 1, 'larger');
  const m = sq(scene, 1, 'five four twenty', 'smaller');
  const rest = wf(scene, 2, 'rest');
  const q = sq(scene, 2, 'three twenty sixty', 'rest');
  return (
    <>
      <Win from={0} to={L2}>
        <Row x={x0} y={SOLY} n={5} digits={[1, 1, 1, 2, 3]} starts={a} />
      </Win>
      <Label x={960} y={405} start={wf(scene, 0, 'three ways')} size={60} color={GRN} weight={900}>which digit is the triple: 3 ways</Label>
      <Win from={L2}>
        <Row x={x0} y={SOLY} n={5} digits={[1, 2, 1, 3, 1]} starts={[rest, sm + 8, rest, lg + 8, rest]} />
        <Label x={960} y={140} start={m[0]} end={m[1]} size={64} color={VIO} weight={900}>5 spots</Label>
        <Label x={960} y={140} start={m[1]} end={L3} size={64} color={AMB} weight={900}>4 spots</Label>
        <EqSplit x={960} y={520} center size={72} parts={[[T`5`, m[0]], [T`{\times}\,4`, m[1]], [T`= 20`, m[2]]]} />
      </Win>
      <Win from={L3}>
        <EqSplit x={960} y={650} center size={72} parts={[[T`3\,{\times}`, q[0]], [T`20`, q[1]], [T`= 60`, q[2]]]} />
      </Win>
    </>
  );
};

const Combos: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  return (
    <>
      {pairs.map(([a, b], k) => {
        if (f < start + k * 20) return null;
        const col = k % 3, row = Math.floor(k / 3);
        return (
          <div key={k} style={{ position: 'absolute', left: x + col * 230, top: y + row * 100, display: 'flex', gap: 8, opacity: ease(f, start + k * 20, 6) }}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 42, height: 56, borderRadius: 8, boxSizing: 'border-box', background: i === a || i === b ? GRN : '#fff', border: `4px solid ${i === a || i === b ? GRN : '#cfd4e2'}` }} />)}
          </div>
        );
      })}
    </>
  );
};
const Sol2Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const x0 = 960 - rowW(5, 130, 16) / 2;
  const a = sq(scene, 0, 'one one two two three', 'like');
  const sp = wf(scene, 1, 'five spots'), four = wf(scene, 1, 'four spots');
  const pick = wf(scene, 2, 'pick'), rest = wf(scene, 3, 'rest');
  const w = sq(scene, 2, 'four three six', 'order');
  const m = sq(scene, 3, 'three five six ninety', 'rest');
  const s = sq(scene, 3, 'sixty ninety hundred', 'ninety');
  const ways = wf(scene, 0, 'three ways'), six = wf(scene, 2, 'six ways');
  return (
    <>
      <Win from={0} to={L2}>
        <Row x={x0} y={SOLY} n={5} digits={[1, 1, 2, 2, 3]} starts={a} />
      </Win>
      <Win from={L2} to={L3}>
        <Row x={x0} y={SOLY} n={5} digits={[0, 0, 0, 0, 3]} starts={[INF, INF, INF, INF, four + 4]} hot={{ 0: AMB, 1: AMB, 2: AMB, 3: AMB, 4: AMB }} hotAt={f < four ? sp : INF} />
        <Label x={960} y={140} start={sp} end={four} size={60} color={AMB} weight={900}>5 spots</Label>
        <Label x={960} y={140} start={four} size={60} color={C.muted} weight={900}>4 left for the pairs</Label>
      </Win>
      {/* L3: pick two of the four */}
      <Win from={L3} to={L4}>
        <Row x={x0} y={SOLY} n={5} digits={[0, 0, 0, 0, 3]} starts={[INF, INF, INF, INF, 0]} hot={{ 0: GRN, 1: GRN, 2: VIO, 3: VIO }} hotAt={pick} />
      </Win>
      <Win from={L4}>
        <Row x={x0} y={SOLY} n={5} digits={[1, 1, 2, 2, 3]} starts={[0, 0, rest, rest, 0]} />
      </Win>
      {/* the three factors stay listed on the left */}
      <Label x={100} y={430} center={false} start={ways} size={56} color={AMB} weight={900}>which digit is single: 3 ways</Label>
      <Label x={100} y={515} center={false} start={sp} size={56} color={AMB} weight={900}>its spot: 5 ways</Label>
      <Label x={100} y={600} center={false} start={six} size={56} color={GRN} weight={900}>smaller pair: 6 ways</Label>
      <Win from={L3} to={m[0]}>
        <EqSplit x={1050} y={410} size={72} parts={[[T`\dfrac{4 \times 3}{2}`, w[0]], [T`= 6`, w[2]]]} lastColor={OK} />
        <Combos x={1050} y={620} start={wf(scene, 2, 'smaller')} />
      </Win>
      <EqSplit x={1050} y={430} size={72} parts={[[T`3`, m[0]], [T`{\times}\,5`, m[1]], [T`{\times}\,6`, m[2]], [T`= 90`, m[3]]]} />
      <EqSplit x={1050} y={560} size={72} parts={[[T`60\,{+}`, s[0]], [T`90`, s[1]], [T`= 150`, s[2]]]} lastColor={OK} />
      <Chip x={960} y={710} center start={wf(scene, 4, 'few')} color={VIO} soft size={56}>few repeat patterns</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; from: number; a0: number; a1: number; children: React.ReactNode }> = ({ x, y, w, h, from, a0, a1, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const act = ease(f, a0, 8) * (1 - ease(f, a1 - 6, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 10) * (0.4 + 0.6 * act) }}>
      {children}
    </div>
  );
};
const Head: React.FC<{ letter: string; value: string; t0: number; t1: number; strike?: number }> = ({ letter, value, t0, t1, strike = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 30, top: 6, display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: 76, fontWeight: 900 }}>
      <span style={{ color: RED, opacity: ease(f, t0, 8) }}>{letter} ·</span>
      <span style={{ opacity: ease(f, t1, 8), color: C.ink, textDecoration: f >= strike ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 8 }}>{value}</span>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const miss = wf(scene, 0, 'miss');
  const a96 = sq(scene, 0, 'ninety three', 'digit');
  const bTake = wf(scene, 1, 'takes away'), bForget = wf(scene, 1, 'forgets');
  const dSix = wf(scene, 2, 'six'), dThree = wf(scene, 2, 'of three', 1);
  const all1 = wf(scene, 3, 'all ones');
  return (
    <>
      <TrapCard x={40} y={140} w={900} h={300} from={L(0)} a0={L(0)} a1={L(1)}>
        <Head letter="A" value="93" t0={wf(scene, 0, 'choice')} t1={wf(scene, 0, 'ninety')} strike={wf(scene, 0, 'others')} />
        <Label x={30} y={105} center={false} start={miss} size={52} color={RED} weight={800}>numbers that miss a digit</Label>
        <EqSplit x={30} y={185} parts={[[T`96 - 3 =`, a96[0]], [T`93`, a96[1]]]} />
      </TrapCard>
      <TrapCard x={980} y={140} w={900} h={300} from={L(1)} a0={L(1)} a1={L(2)}>
        <Head letter="B" value="147" t0={wf(scene, 1, 'choice')} t1={wf(scene, 1, 'hundred')} strike={bForget} />
        <Label x={30} y={105} center={false} start={bTake} size={52} color={C.ink} weight={800}>took away the 3 groups</Label>
        <Chip x={30} y={182} start={wf(scene, 1, 'put')} color={RED} soft size={48}>+ 3</Chip>
        <Label x={250} y={193} center={false} start={wf(scene, 1, 'put')} size={52} color={RED} weight={900}>never put back</Label>
      </TrapCard>
      <TrapCard x={40} y={460} w={900} h={370} from={L(2)} a0={L(2)} a1={L(4)}>
        <Head letter="D" value="153" t0={wf(scene, 2, 'choice')} t1={wf(scene, 2, 'hundred')} strike={wf(scene, 3, 'all ones')} />
        <Chip x={30} y={115} start={dSix} color={RED} soft size={56}>+ 6</Chip>
        <Chip x={220} y={115} start={dThree} color={OK} soft size={56}>+ 3</Chip>
        <Strike x={34} y={160} w={140} start={dThree} />
        <Chip x={30} y={245} start={all1} color={GRN} size={48}>11111</Chip>
        <Label x={260} y={258} center={false} start={wf(scene, 3, 'twice')} size={48} color={RED} weight={900}>out twice</Label>
        <Label x={510} y={258} center={false} start={wf(scene, 3, 'just')} size={48} color={OK} weight={900}>back just once</Label>
      </TrapCard>
      <TrapCard x={980} y={460} w={900} h={370} from={L(4)} a0={L(4)} a1={INF}>
        <Head letter="E" value="243" t0={wf(scene, 4, 'choice')} t1={wf(scene, 4, 'two hundred')} strike={wf(scene, 4, 'forgets')} />
        <Chip x={30} y={130} start={wf(scene, 4, 'every')} color={VIO} soft size={56}>each digit used</Chip>
        <Strike x={34} y={178} w={460} start={wf(scene, 4, 'must')} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const k = sq(scene, 0, 'seven eight nine', 'digits');
  return (
    <>
      <VCard y={150} w={1800} sz={52} m={wf(scene, 1, 'at least')} />
      <Row x={560} y={460} n={4} start={wf(scene, 0, 'four')} />
      <Keys x={KX} y={489} ds={[7, 8, 9]} appear={k} lit={k} />
      <Chip x={1380} y={500} start={wf(scene, 1, 'how many')} color={GRN} size={64}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} y={150} />
    <Row x={420} y={560} n={4} />
    <Keys x={60} y={589} ds={[7, 8, 9]} lit={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const a = sq(scene, 0, 'three three three three eighty', 'each');
  const c = sq(scene, 1, 'sixteen three forty');
  const L = [wf(scene, 2, 'sevens'), wf(scene, 2, 'eights'), wf(scene, 2, 'nines')];
  const d = sq(scene, 3, 'thirty add', 'minus');
  const g = wf(scene, 4, 'thirty');
  return (
    <>
      <EqSplit x={200} y={150} parts={[[T`3`, a[0]], [T`{\times}\,3`, a[1]], [T`{\times}\,3`, a[2]], [T`{\times}\,3`, a[3]], [T`= 81`, wf(scene, 0, 'eighty')]]} />
      <EqSplit x={200} y={250} parts={[[W('one digit left out:'), wf(scene, 1, 'leave')], [T`2 \times 2 \times 2 \times 2`, wf(scene, 1, 'two choices')], [T`= 16`, c[0]]]} />
      <EqSplit x={200} y={345} parts={[[T`3 \times 16 =`, wf(scene, 1, 'groups')], [T`48`, c[2]]]} />
      <Chip x={200} y={450} start={L[0]} color={GRN} size={48}>7777</Chip>
      <Chip x={420} y={450} start={L[1]} color={VIO} size={48}>8888</Chip>
      <Chip x={640} y={450} start={L[2]} color={AMB} size={48}>9999</Chip>
      <Label x={880} y={455} center={false} start={wf(scene, 2, 'put')} size={56} color={OK} weight={900}>put back: 3</Label>
      <EqSplit x={200} y={545} parts={[[T`81 - 48 =`, wf(scene, 3, 'eighty')], [T`33`, d[0]]]} />
      <EqSplit x={200} y={650} parts={[[T`33 + 3 =`, d[1]], [T`36`, g]]} lastColor={OK} />
      <Badge x={1600} y={420} value="36" start={g} />
      <Label x={1600} y={550} start={g} size={56} color={OK} weight={900}>numbers</Label>
      <Confetti x={1600} y={420} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Chip x={560} y={250} start={wf(scene, 0, 'count')} color={GRN} size={60}>1 · Count everything</Chip>
    <Chip x={560} y={390} start={wf(scene, 0, 'take')} color={RED} size={60}>2 · Take away the misses</Chip>
    <Chip x={560} y={530} start={wf(scene, 1, 'twice')} color={VIO} size={60}>3 · Put back what left twice</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': SolAll,
  'sol1-miss': SolMiss,
  'sol1-back': SolBack,
  sol2: Sol2,
  'sol2-three': Sol2Three,
  'sol2-pairs': Sol2Pairs,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the three key chips above five empty tiles. No answer, no method.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Nobody', <span key="u" style={{ color: RED }}>Left Out?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <div style={{ display: 'flex', gap: 22 }}>
        {[1, 2, 3].map((d) => (
          <div key={d} style={{ width: 110, height: 110, borderRadius: '50%', background: solid(d), color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ width: 96, height: 128, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, background: NEU, color: VIO, border: '6px solid #cfd4e2' }}>?</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
