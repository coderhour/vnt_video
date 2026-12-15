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

export const SLUG = '2026-12-14-grow-to-sixty-factors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the voiced WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

const tc = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;
const vc = (s: string | number) => tc('#7b61ff', s);
const K = vc('k');
const BASE_PLAIN = T`2^3 \cdot 3^4`;
const BASE_COL = T`${tc('#0cc281', '2^3')} \cdot ${tc('#f59f0a', '3^4')}`;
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. Size >= 62 so W() text is >= 48 px. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 62, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end = INF, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const x = x1 + (x2 - x1) * p;
  const y = y1 + (y2 - y1) * p;
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <polygon points="0,0 -34,-20 -34,20" fill={color} transform={`translate(${x} ${y}) rotate(${ang})`} opacity={p > 0.15 ? 1 : 0} />
    </svg>
  );
};

// ---------- option boxes: one box per prime, labelled with its number of options ----------
type Seq = [string, number][];
const cur = (seq: Seq | undefined, f: number) => {
  let r: string | null = null;
  if (seq) for (const [s, t] of seq) if (f >= t) r = s;
  return r;
};
const OBox: React.FC<{ x: number; y: number; w?: number; h?: number; start?: number; end?: number; color: string; prime: Seq; labels?: Seq; list?: Seq }> = ({
  x, y, w = 300, h = 300, start = 0, end = INF, color, prime, labels, list,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pr = cur(prime, f);
  const lb = cur(labels, f);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      {pr && <Tex tex={tc(color, pr)} size={104} />}
      {list && (
        <div style={{ display: 'flex', gap: 12, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}>
          {list.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6) }}>{t}{i < list.length - 1 ? ',' : ''}</span>)}
        </div>
      )}
      {lb && <div style={{ fontSize: 52, fontWeight: 900, color, whiteSpace: 'pre-line', textAlign: 'center', lineHeight: 1.1 }}>{lb}</div>}
    </div>
  );
};
const BX = [30, 360, 690]; // box slots (left x) in the 3-box layouts

// ---------- question card + choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the {mk(m3, 'smallest')} {mk(m2, <>positive whole number <Tex tex={K} size={sz + 2} /></>)} such that {mk(m1, <Tex tex={T`2^3 \cdot 3^4 \cdot ${K}`} size={sz + 2} />)} has {mk(m4, <>exactly <Tex tex="60" size={sz + 2} /> positive factors</>)}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number }> = ({ x = 60, y = 150, w, sz, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the smallest positive whole number <Tex tex={K} size={sz + 2} /> such that <Tex tex={T`2^3 \cdot 3 \cdot ${K}`} size={sz + 2} /> has {mk(m, <>exactly <Tex tex="24" size={sz + 2} /> positive factors</>)}?
    </div>
  );
};

const CHOICES = ['20', '25', '30', '40', '60'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const chipCx = (x: number, i: number, cw = 220, gap = 24) => x + cw / 2 + i * (cw + gap);
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; cw?: number; gap?: number; pulses?: number[]; greenAt?: number; start?: number; focus?: [number, number][]; rings?: Record<number, string> }> = ({
  x, y, size = 52, cw = 220, gap = 24, pulses = [], greenAt = INF, start = 0, focus, rings = {},
}) => {
  const f = useCurrentFrame();
  let fi = -1;
  let focused = false;
  if (focus) for (const [t, idx] of focus) if (f >= t) { fi = idx; focused = idx >= 0; }
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const on = !focused || fi === i;
        const ring = focused && fi === i ? rings[i] : undefined;
        return (
          <div key={i} style={{ width: cw, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : ring ?? (p > 0.05 ? VIO : 'transparent')}`, borderRadius: 18, padding: '6px 0', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: on ? 1 : 0.35, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Mult: React.FC<{ x: number; y: number; text: string; lit: number; color: string }> = ({ x, y, text, lit, color }) => {
  const f = useCurrentFrame();
  const on = f >= lit;
  const p = on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - lit) / 22)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${p})`, background: on ? color : '#fff', color: on ? '#fff' : MET, border: `6px solid ${on ? color : '#cfd4e2'}`, borderRadius: 999, padding: '4px 56px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: on ? `0 8px 28px ${color}55` : 'none' }}>
      {text}
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e8 = wf(scene, 0, 'by eight', 1);
  const e7 = wf(scene, 0, 'times seven', 1);
  const more = wf(scene, 0, 'more factors');
  return (
    <>
      <Chip x={60} y={175} start={wf(scene, 0, 'esme')} color={VIO} soft size={52}>Esme</Chip>
      <div style={{ position: 'absolute', left: 960, top: 200, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...fadeUp(f, 0, 10) }}>
        <Tex tex={BASE_PLAIN} size={170} />
      </div>
      <Arrow x1={800} y1={430} x2={600} y2={560} start={4} />
      <Arrow x1={1120} y1={430} x2={1320} y2={560} start={4} />
      <Arrow x1={800} y1={430} x2={600} y2={560} start={e8} color={AMB} />
      <Arrow x1={1120} y1={430} x2={1320} y2={560} start={e7} color={OK} />
      <Mult x={560} y={600} text="× 8" lit={e8} color={AMB} />
      <Mult x={1360} y={600} text="× 7" lit={e7} color={OK} />
      <Chip x={1360} y={760} center start={more} color={OK} size={64}>more factors!</Chip>
      <Confetti x={1360} y={700} start={more} seed={4} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'twenty'), wf(scene, 4, 'twenty-five'), wf(scene, 4, 'thirty'), wf(scene, 4, 'forty'), wf(scene, 4, 'sixty')];
  return (
    <>
      <QCard y={150} w={1800} sz={52} m1={wf(scene, 1, 'two cubed')} m2={wf(scene, 2, 'positive whole number')} m3={wf(scene, 3, 'smallest')} m4={wf(scene, 3, 'exactly sixty')} />
      <ChoiceRow x={60} y={450} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={150} />
    <ChoiceRow x={60} y={375} size={48} />
    <Eq x={100} y={540} start={wf(scene, 0, 'a k')} tex={T`2^3 \cdot 3^4 \cdot ${K}`} size={76} />
    <Chip x={880} y={540} start={wf(scene, 0, 'exactly')} color={VIO} soft size={56}>⚑ target:&nbsp;<Tex tex="60" size={64} />&nbsp;factors</Chip>
    <Label x={100} y={650} start={wf(scene, 1, 'lots')} center={false} size={56} color={C.muted}>Many values of k could work</Label>
    <Label x={100} y={730} start={wf(scene, 1, 'we want')} center={false} size={60} weight={900}>→ we want the <span style={{ color: VIO }}>SMALLEST</span></Label>
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const [z2, t3] = sq(scene, 1, 'zero three');
  const [z3, f4] = sq(scene, 1, 'zero four', 'and');
  const mid = (a: number, b: number, n: number) => (a + ((b - a) * n) / 4);
  const l2 = (i: number) => (i === 0 ? z2 : i === 3 ? t3 : mid(z2, t3, i * (4 / 3)));
  const l3 = (i: number) => (i === 0 ? z3 : i === 4 ? f4 : mid(z3, f4, i));
  const twoList: Seq = [0, 1, 2, 3].map((i) => [String(i), Math.round(l2(i))]);
  const threeList: Seq = [0, 1, 2, 3, 4].map((i) => [String(i), Math.round(l3(i))]);
  const [fq, tw, tf] = [wf(scene, 2, 'four'), wf(scene, 2, 'twenty'), wf(scene, 2, 'sixty')];
  return (
    <>
      <Eq x={960} y={150} center start={0} tex={BASE_COL} size={100} />
      <OBox x={420} y={310} w={450} h={360} start={wf(scene, 1, 'twos')} color={TEAL} prime={[['2', 0]]} list={twoList}
        labels={[['4 options', wf(scene, 1, 'four', 0, 0, 1)]]} />
      <OBox x={1050} y={310} w={450} h={360} start={wf(scene, 1, 'zero', 0, 0, 1)} color={AMB} prime={[['3', 0]]} list={threeList}
        labels={[['5 options', wf(scene, 1, 'five')]]} />
      <EqSplit x={110} y={715} parts={[[T`4 \times 5 =`, fq], [T`20`, tw], [W('factors'), tw]]} />
      <EqSplit x={880} y={715} parts={[[T`60 \div 20 =`, tf], [T`3`, wf(scene, 2, 'three')]]} />
      <Chip x={1330} y={718} start={wf(scene, 2, 'three')} color={VIO} size={54}>need × 3</Chip>
    </>
  );
};

// ---------- solution 1: every way (cases) ----------
const KCell: React.FC<{ text: string; y0: number; y1: number; appear: number; sortAt: number; pulse: number; isAns?: boolean; gAt: number }> = ({ text, y0, y1, appear, sortAt, pulse, isAns, gAt }) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  const m = ease(f, sortAt, 26);
  const x = 1600 + (1290 - 1600) * m;
  const y = y0 + (y1 - y0) * m;
  const pu = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  const g = !!isAns && f >= gAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transformOrigin: '0 50%', transform: `scale(${(1 + 0.12 * pu) * (g ? Math.min(1.08, pop(f, gAt)) : 1)})`, opacity: ease(f, appear, 8),
      color: g ? OK : C.ink, background: g ? 'rgba(33,196,93,0.15)' : 'transparent', borderRadius: 20, padding: '0 16px', marginLeft: -16 }}>
      <Tex tex={g ? T`${K} = ${text}\;\checkmark` : T`${K} = ${text}`} size={64} />
    </div>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const sortAt = L(10);
  const gAt = w(10, 'choice a');
  const pulse = w(9, 'five candidates');
  const RY = (i: number) => 235 + i * 85; // ledger row y
  const SY = (i: number) => 200 + i * 95; // sorted slot y
  const [fiveSq, rest] = [w(8, 'five squared'), w(8, 'stays at')];
  const [s6, s5, s2] = sq(scene, 11, 'six five two', 'give');
  const [e2, e3, e5] = sq(scene, 7, 'two three five', 'k is');
  const twosLabels: Seq = [['4 options', 0], ['4 → 6\noptions', w(6, 'two more')], ['4 → 5\noptions', w(7, 'one more two')], ['4 options', rest], ['6 options', s6]];
  const threesLabels: Seq = [['5 options', 0], ['5 → 6\noptions', w(7, 'one more three')], ['5 options', rest]];
  const fiveLabels: Seq = [['2 options', w(5, 'doubles')], ['3 options', w(8, 'triples')], ['2 options', s2]];
  const fivePrime: Seq = [['5', 0], ['5^2', w(8, 'squared')], ['5', w(11, 'a five', 1)]];
  return (
    <>
      {/* L1: three ways to grow */}
      <Win from={0} to={L(1)}>
        <Chip x={180} y={150} center start={w(0, 'twos')} color={TEAL} soft size={52}>+ twos</Chip>
        <Chip x={510} y={150} center start={w(0, 'threes')} color={AMB} soft size={52}>+ threes</Chip>
        <Chip x={880} y={150} center start={w(0, 'new primes')} color={VIO} soft size={52}>+ new prime</Chip>
        <Arrow x1={180} y1={235} x2={180} y2={310} start={w(0, 'twos')} color={TEAL} />
        <Arrow x1={510} y1={235} x2={510} y2={310} start={w(0, 'threes')} color={AMB} />
        <Arrow x1={840} y1={235} x2={840} y2={310} start={w(0, 'new primes')} color={VIO} />
      </Win>
      <ChoiceRow x={930} y={745} size={48} cw={176} gap={16} greenAt={gAt} start={0} />
      {/* L2 */}
      <EqSplit x={30} y={135} end={L(2)} parts={[[T`\text{twos} \times \text{threes} \ge`, w(1, 'twos')], [T`4 \times 5 =`, w(1, 'at least')], [T`20`, w(1, 'twenty')]]} />
      <Chip x={30} y={225} end={L(2)} start={w(1, 'triple')} color={VIO} soft size={50}>new primes: at most × 3</Chip>
      <Eq x={700} y={221} end={L(2)} start={w(1, 'triple')} tex={T`60 \div 20 = 3`} size={60} />
      {/* boxes */}
      <OBox x={BX[0]} y={320} color={TEAL} prime={[['2', 0]]} labels={twosLabels} />
      <OBox x={BX[1]} y={320} color={AMB} prime={[['3', 0]]} labels={threesLabels} />
      <OBox x={BX[2]} y={320} start={w(4, 'five')} color={VIO} prime={fivePrime} labels={fiveLabels} />
      <Chip x={825} y={635} center start={w(4, 'smallest')} end={L(5)} color={VIO} soft size={48}>smallest new prime</Chip>
      <Chip x={840} y={635} center start={w(5, 'doubles')} end={w(8, 'triples')} color={VIO} size={52}>× 2</Chip>
      <Chip x={470} y={700} center soft start={w(5, 'seven')} end={L(6)} color={VIO} size={48}>× 7 = new prime → × 2</Chip>
      <Chip x={840} y={635} center start={w(8, 'triples')} end={L(9)} color={VIO} size={52}>× 3</Chip>
      {/* group headers + case rows (left) */}
      <EqSplit x={30} y={160} end={L(4)} parts={[[W('No new prime:'), w(2, 'no new')], [W('twos × threes ='), w(2, 'twos')], [T`60`, w(2, 'sixty')]]} />
      <EqSplit x={30} y={160} end={L(9)} parts={[[W('One new prime:'), w(4, 'one new')], [W('twos × threes ='), w(5, 'twos')], [T`30`, w(5, 'thirty')]]} />
      <EqSplit x={30} y={690} end={L(4)} parts={[[T`${K} = 2^8 =`, w(3, 'to be')], [T`256`, w(3, 'two hundred fifty-six')]]} />
      <EqSplit x={30} y={765} end={L(4)} parts={[[T`${K} = 2^6 \cdot 3 =`, w(3, 'or')], [T`192`, w(3, 'one hundred ninety-two')]]} />
      <Win from={L(6)} to={w(7, 'k is')}>
        <EqSplit x={30} y={700} parts={[[T`${K} =`, w(6, 'k is')], [T`4 \times 5 =`, w(6, 'four times five')], [T`20`, w(6, 'twenty')]]} />
      </Win>
      <Win from={w(7, 'k is') - 8} to={w(8, 'k is')}>
        <EqSplit x={30} y={700} parts={[[T`${K} =`, w(7, 'k is')], [T`2`, e2], [T`\times 3`, e3], [T`\times 5 =`, e5], [T`30`, w(7, 'thirty')]]} />
      </Win>
      <Win from={w(8, 'k is') - 8} to={L(10)}>
        <EqSplit x={30} y={700} parts={[[T`${K} = 5^2 =`, w(8, 'k is')], [T`25`, w(8, 'twenty-five')]]} />
      </Win>
      <Win from={L(11)} to={INF}>
        <Eq x={30} y={690} start={w(11, 'two')} tex={T`${tc('#0cc281', '2^5')} \cdot ${tc('#f59f0a', '3^4')} \cdot ${vc('5')}`} size={68} />
        <EqSplit x={30} y={770} parts={[[T`6`, s6], [T`\times 5`, s5], [T`\times 2 =`, s2], [T`60`, w(11, 'sixty')]]} />
      </Win>
      {/* ledger (right): split -> k */}
      <Label x={1090} y={150} start={w(2, 'try')} end={sortAt} center={false} size={48} color={C.muted}>twos × threes × new</Label>
      <Label x={1600} y={150} start={w(2, 'try')} end={sortAt} center={false} size={52} color={VIO} weight={900}><span style={{ fontStyle: 'italic' }}>k</span></Label>
      <EqSplit x={1090} y={RY(0)} end={sortAt} parts={[[T`12 \times 5`, w(2, 'twelve times five')]]} />
      <EqSplit x={1090} y={RY(1)} end={sortAt} parts={[[T`10 \times 6`, w(2, 'ten times six')]]} />
      <EqSplit x={1090} y={RY(2)} end={sortAt} parts={[[T`6 \times 5 \times 2`, w(6, 'six times five')]]} />
      <EqSplit x={1090} y={RY(3)} end={sortAt} parts={[[T`5 \times 6 \times 2`, w(7, 'five times six')]]} />
      <EqSplit x={1090} y={RY(4)} end={sortAt} parts={[[T`4 \times 5 \times 3`, fiveSq]]} />
      <Label x={1130} y={RY(5) + 10} start={w(3, 'other splits')} end={sortAt} center={false} size={48} color={MET}>other splits → bigger</Label>
      <KCell text="256" y0={RY(0)} y1={SY(0)} appear={w(3, 'two hundred fifty-six')} sortAt={sortAt} pulse={pulse} gAt={gAt} />
      <KCell text="192" y0={RY(1)} y1={SY(1)} appear={w(3, 'one hundred ninety-two')} sortAt={sortAt} pulse={pulse} gAt={gAt} />
      <KCell text="20" y0={RY(2)} y1={SY(4)} appear={w(6, 'twenty')} sortAt={sortAt} pulse={pulse} isAns gAt={gAt} />
      <KCell text="30" y0={RY(3)} y1={SY(2)} appear={w(7, 'thirty')} sortAt={sortAt} pulse={pulse} gAt={gAt} />
      <KCell text="25" y0={RY(4)} y1={SY(3)} appear={w(8, 'twenty-five')} sortAt={sortAt} pulse={pulse} gAt={gAt} />
      <Chime start={lineEnd(scene, 10)} />
    </>
  );
};

// ---------- solution 2: test in order ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RX = 60;
  const m0 = w(0, 'test them');
  const m1 = w(0, 'order');
  const mp = ease(f, m0, m1 - m0 + 10);
  const mx = chipCx(RX, 0) + (chipCx(RX, 4) - chipCx(RX, 0)) * mp;
  return (
    <>
      <ChoiceRow x={RX} y={160} size={56} greenAt={INF} />
      {f >= m0 && f < L(1) + 20 && (
        <div style={{ position: 'absolute', left: mx, top: 255, transform: 'translateX(-50%)', fontSize: 72, fontWeight: 900, color: VIO, opacity: ease(f, m0, 6) * (1 - ease(f, L(1) + 4, 12)) }}>▲</div>
      )}
      <Label x={1560} y={270} start={m0} end={L(1)} center={false} size={50} color={VIO}>test in order</Label>
      <Chip x={960} y={330} center start={w(1, 'the answer')} end={L(2)} color={VIO} soft size={50}>The answer is one of these → first one that works wins</Chip>
      {/* L3 */}
      <Win from={L(2)} to={L(4)}>
        <EqSplit x={60} y={470} parts={[[T`20 =`, w(2, 'twenty')], [T`4 \times 5`, w(2, 'four times five')]]} />
        <OBox x={620} y={330} w={310} start={w(2, 'twos')} color={TEAL} prime={[['2', 0]]} labels={[['4 options', w(2, 'four options')], ['4 → 6\noptions', w(2, 'six')]]} />
        <OBox x={970} y={330} w={310} start={w(2, 'twos')} color={AMB} prime={[['3', 0]]} labels={[['5 options', w(2, 'four options')]]} />
        <OBox x={1320} y={330} w={310} start={w(2, 'the five')} color={VIO} prime={[['5', 0]]} labels={[['2 options', w(2, 'two options')]]} />
      </Win>
      {/* L4 */}
      <EqSplit x={620} y={660} end={L(4)} parts={[[T`6 \times 5 \times 2 =`, w(3, 'six')], [T`60`, w(3, 'sixty')]]} />
      <Chip x={60} y={252} start={w(3, 'it works')} color={OK} size={50}>works, stop ✓</Chip>
      {/* L5 */}
      <Chip x={960} y={400} center start={w(4, 'when would')} color={TEAL} soft size={50}>When to use it: time is short</Chip>
      <Chip x={960} y={500} center start={w(4, 'solution one')} color={VIO} soft size={50}>Solution 1 proves nothing smaller works</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RX = 380;
  const focus: [number, number][] = [[0, 1], [L(1), 2], [L(2), 3], [L(4), 4], [L(6), -1]];
  const rings = { 1: AMB, 2: AMB, 3: RED, 4: RED };
  const [x4, x5, x6] = sq(scene, 3, 'seven five two', 'gives');
  const [a4, a3, a5] = sq(scene, 5, 'four three five');
  const [b6, b6b, b2] = sq(scene, 5, 'six six two', 'gives');
  return (
    <>
      <ChoiceRow x={RX} y={150} size={52} focus={focus} rings={rings} />
      {/* L1: choice B */}
      <Win from={0} to={L(1)}>
        <Eq x={400} y={320} start={w(0, 'twenty-five')} tex={T`${tc('#0cc281', '2^3')} \cdot ${tc('#f59f0a', '3^4')} \cdot ${vc('5^2')}`} size={72} />
        <EqSplit x={400} y={430} parts={[[T`4 \times 5 \times 3 =`, w(0, 'really')], [T`60`, w(0, 'sixty')]]} />
        <Chip x={1100} y={436} start={w(0, 'factors')} color={AMB} size={50}>✓ works</Chip>
        <Eq x={400} y={545} start={w(0, 'twenty')} tex={T`20 < 25`} size={72} />
        <Chip x={880} y={550} start={w(0, 'smaller')} color={AMB} soft size={50}>not the smallest</Chip>
      </Win>
      {/* L2: choice C */}
      <Win from={L(1)} to={L(2) + 20}>
        <Eq x={560} y={330} start={w(1, 'extra two')} tex={tc('#0cc281', '2^4')} size={84} />
        <Label x={610} y={450} start={w(1, 'extra two')} size={50} color={TEAL}>extra 2</Label>
        <Eq x={720} y={330} start={w(1, 'extra three')} tex={T`\cdot ${tc('#f59f0a', '3^5')}`} size={84} />
        <Label x={815} y={450} start={w(1, 'extra three')} size={50} color={AMB}>extra 3</Label>
        <Eq x={940} y={330} start={w(1, 'a five')} tex={T`\cdot ${vc('5')}`} size={84} />
        <Label x={1000} y={450} start={w(1, 'a five')} size={50} color={VIO}>+ 5</Label>
        <Chip x={1480} y={338} start={w(1, 'works')} color={AMB} size={50}>✓ works</Chip>
        <Eq x={400} y={560} start={w(1, 'twenty')} tex={T`20 < 30`} size={72} />
        <Chip x={880} y={565} start={w(1, 'bigger')} color={AMB} soft size={50}>but bigger</Chip>
      </Win>
      {/* L3: choice D */}
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={960} y={370} center size={84} parts={[[T`40 =`, w(2, 'forty')], [T`60`, w(2, 'sixty')], [T`-`, w(2, 'minus')], [T`20`, w(2, 'twenty')]]} />
        <Chip x={960} y={560} center start={w(2, 'subtracted')} color={RED} soft size={54}>the subtraction trap</Chip>
      </Win>
      <Win from={L(3)} to={L(4) + 20}>
        <EqSplit x={400} y={310} parts={[[T`40 =`, w(3, 'forty')], [T`8 \times 5`, w(3, 'eight times five')]]} size={72} />
        <Eq x={400} y={420} start={w(3, 'that gives')} tex={T`${tc('#0cc281', '2^6')} \cdot ${tc('#f59f0a', '3^4')} \cdot ${vc('5')}`} size={72} />
        <EqSplit x={400} y={530} size={72} parts={[[T`7`, x4], [T`\times 5`, x5], [T`\times 2 =`, x6], [T`70`, w(3, 'seventy')]]} />
        <Chip x={1380} y={540} start={w(3, 'too many')} color={RED} size={54}>too many</Chip>
      </Win>
      {/* L5: choice E */}
      <Win from={L(4)} to={L(5)}>
        <div style={{ position: 'absolute', left: 990, top: 340, width: 880, height: 100, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', paddingLeft: 30, fontSize: 56, fontWeight: 700, gap: 14, whiteSpace: 'nowrap' }}>
          <span>exactly</span>
          <span style={{ border: `6px solid ${RED}`, borderRadius: 999, padding: '0 22px', color: RED, fontWeight: 900 }}>60</span>
          <span>positive factors</span>
        </div>
        <Arrow x1={1330} y1={335} x2={1466} y2={250} start={w(4, 'copied')} color={RED} />
        <Label x={1130} y={262} start={w(4, 'copied')} size={54} color={RED}>copied</Label>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={400} y={340} size={76} parts={[[T`60 =`, w(5, 'sixty')], [T`4`, a4], [T`\times 3`, a3], [T`\times 5`, a5]]} />
        <EqSplit x={400} y={470} size={76} parts={[[T`6`, b6], [T`\times 6`, b6b], [T`\times 2 =`, b2], [T`72`, w(5, 'seventy-two')]]} />
        <Chip x={1330} y={480} start={w(5, 'seventy-two')} color={RED} size={54}>too many</Chip>
      </Win>
      <Win from={L(6)} to={INF}>
        <Label x={960} y={340} start={w(6, 'when several')} size={84} weight={900}>Several k work?</Label>
        <Label x={960} y={470} start={w(6, 'list them')} size={68} weight={900} color={VIO}>List them ALL, THEN pick the smallest.</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Eq x={960} y={330} center start={wf(scene, 0, 'two cubed')} end={at(scene, 1)} tex={T`${tc('#0cc281', '2^3')} \cdot ${tc('#f59f0a', '3')}`} size={150} />
    <Win from={at(scene, 1)} to={INF}>
      <VCard w={1800} sz={54} y={250} m={wf(scene, 1, 'twenty-four')} />
    </Win>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={TEAL} size={52}>Your turn!</Chip>
    <VCard w={1240} sz={50} y={270} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const [q1, q2, q3] = sq(scene, 0, 'four two eight');
  const twosL: Seq = [['4 options', w(0, 'four')], ['4 → 6\noptions', w(2, 'six')], ['4 options', w(3, 'but')]];
  const threesL: Seq = [['2 options', q2], ['2 → 3\noptions', w(3, 'to three')]];
  const fiveP: Seq = [['5^2', 0], ['5', w(1, 'a five')]];
  const fiveL: Seq = [['3 options', w(1, 'triples')], ['2 options', w(1, 'doubles')]];
  void q1; void q3;
  return (
    <>
      <OBox x={BX[0]} y={160} start={w(0, 'two cubed')} color={TEAL} prime={[['2', 0]]} labels={twosL} />
      <OBox x={BX[1]} y={160} start={w(0, 'three')} color={AMB} prime={[['3', 0]]} labels={threesL} />
      <OBox x={BX[2]} y={160} start={w(1, 'five')} color={VIO} prime={fiveP} labels={fiveL} />
      <Chip x={BX[1] + 150} y={475} center start={w(3, 'same growth')} color={OK} size={50}>same growth, cheaper</Chip>
      <Win from={0} to={L(1)}>
        <EqSplit x={30} y={560} parts={[[T`4 \times 2 =`, q1], [T`8`, w(0, 'eight')], [W('factors'), w(0, 'factors')]]} />
        <Chip x={620} y={566} start={w(0, 'three times')} color={VIO} size={54}>need × 3</Chip>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={30} y={570} parts={[[vc('5^2'), w(1, 'five squared')], [T`\to \times 3 \to`, w(1, 'triples')], [T`${K} = 25`, w(1, 'twenty-five')]]} />
        <EqSplit x={30} y={670} parts={[[vc('5'), w(1, 'a five')], [T`\to \times 2`, w(1, 'doubles')]]} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={30} y={570} parts={[[T`4`, w(2, 'four')], [T`\times 5`, w(2, 'five')]]} />
        <EqSplit x={30} y={670} parts={[[T`${K} = 20`, w(2, 'twenty')]]} />
      </Win>
      {/* candidates */}
      <Eq x={1280} y={170} start={w(1, 'twenty-five')} tex={T`${K} = 25`} size={76} />
      <Eq x={1280} y={270} start={w(2, 'twenty')} tex={T`${K} = 20`} size={76} />
      <Eq x={1280} y={370} start={w(4, 'smallest')} end={w(5, 'fifteen')} tex={T`${K} = \,?`} size={76} />
      <Eq x={1500} y={480} center start={w(5, 'fifteen')} tex={T`${K} = 15`} size={160} color={OK} />
      <Eq x={1500} y={700} center start={w(5, 'three times five')} tex={T`3 \times 5`} size={84} />
      <Confetti x={1500} y={560} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} start={wf(scene, 0, 'add one')} end={L2} size={84} weight={900}>Add 1 to each exponent</Label>
      <Label x={960} y={350} start={wf(scene, 0, 'then multiply')} end={L2} size={72} weight={800} color={VIO}>then multiply</Label>
      <Chip x={960} y={510} center start={wf(scene, 0, 'that counts')} end={L2} color={TEAL} size={64}>= number of factors</Chip>
      <Label x={960} y={240} start={wf(scene, 1, 'to hit')} end={L3} size={80} weight={900}>Target count?</Label>
      <Label x={960} y={350} start={wf(scene, 1, 'list every')} end={L3} size={68} weight={800} color={TEAL}>List every way to grow it</Label>
      <Chip x={960} y={500} center start={wf(scene, 1, 'keep the')} end={L3} color={VIO} soft size={64}>keep the smallest k</Chip>
      <Label x={960} y={320} start={wf(scene, 2, 'guess how')} end={at(scene, 3)} size={80} weight={900}>Guess the factor count</Label>
      <Label x={960} y={440} start={wf(scene, 2, 'check it')} end={at(scene, 3)} size={72} weight={800} color={TEAL}>then check it</Label>
      <SignOff start={at(scene, 3, 0.1)} text="Happy factor hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-count': Count,
  'sol1-cases': Cases,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the base number with a glowing x7 and a plain x8. No answer, no choices, no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Times 7', 'Beats', <span key="u" style={{ color: RED }}>Times 8?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Tex tex={BASE_PLAIN} size={130} />
      <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
        <div style={{ background: '#fff', color: MET, border: '6px solid #cfd4e2', borderRadius: 999, padding: '4px 40px', fontSize: 86, fontWeight: 900 }}>× 8</div>
        <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 100, fontWeight: 900, boxShadow: `0 0 40px ${OK}`, transform: 'rotate(-4deg)' }}>× 7</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
