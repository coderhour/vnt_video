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

export const SLUG = '2026-12-21-gcf-times-lcm';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from whisper alignment, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const bc = (s: string | number) => T`\textcolor{#3c83f6}{${s}}`;
const W = (t: string) => <span>{t}</span>;
/** The two secret numbers: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const AB = <><V>a</V> ≤ <V>b</V></>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; tsize?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: string; boxBg?: string }> = ({
  x, y, parts, size = 60, tsize = 52, center = false, color = C.ink, lastColor, end = INF, box, boxBg = '#fff',
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const bo = ease(f, parts[0][1], 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(box ? { border: `6px solid ${box}`, borderRadius: 28, padding: '8px 34px', background: boxBg, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: (1 - ease(f, end - 7, 7)) * bo } : {}) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: tsize, fontWeight: 800, color: C.ink }}>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A "secret number" box: italic letter in the corner, a value (or "?") in the middle. */
const NumBox: React.FC<{ x: number; y: number; w?: number; h?: number; letter: string; value: React.ReactNode; start: number; vsize?: number }> = ({ x, y, w = 260, h = 200, letter, value, start, vsize = 110 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${VIO}`, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', transform: `scale(${pop(f, start)})`, transformOrigin: '50% 50%' }}>
      <div style={{ position: 'absolute', left: 20, top: 6, fontSize: 56, fontWeight: 900, fontStyle: 'italic', color: VIO }}>{letter}</div>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 22, fontSize: vsize, fontWeight: 900, color: C.ink }}>{value}</div>
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many pairs of {mk(m1, <>positive integers {AB}</>)} have {mk(m2, 'greatest common factor times least common multiple equal to 720')} and {mk(m3, 'greatest common factor greater than 1')}?
    </div>
  );
};
const CHOICES = ['4', '10', '11', '14', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rosa = wf(scene, 0, "rosa's");
  const gcf = wf(scene, 0, 'gcf');
  const parts: Part[] = [[W('GCF'), gcf], [W('×'), wf(scene, 0, 'times')], [W('LCM'), wf(scene, 0, 'lcm')], [W('= 720'), wf(scene, 0, 'seven')]];
  return (
    <>
      <Chip x={960} y={190} center start={rosa} color={GRN} size={60}>Rosa</Chip>
      <NumBox x={520} y={310} letter="a" value="?" start={0} />
      <NumBox x={1140} y={310} letter="b" value="?" start={0} />
      <div style={{ position: 'absolute', left: 960, top: 600, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', gap: 22, alignItems: 'center', background: '#fff', border: `6px solid rgba(12,194,129,${ease(f, wf(scene, 0, 'lcm'), 10)})`, borderRadius: 999, padding: '10px 48px', fontSize: 84, fontWeight: 900, opacity: ease(f, gcf, 10), boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
        {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}>{t}</span>)}
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const pulses = ['four', 'ten', 'eleven', 'fourteen', 'fifteen'].map((w) => wf(scene, 4, w));
  return (
    <>
      <NumBox x={lerp(520, 1380)} y={lerp(310, 140)} w={lerp(260, 200)} h={lerp(200, 130)} letter="a" value="?" start={0} vsize={lerp(110, 72)} />
      <NumBox x={lerp(1140, 1620)} y={lerp(310, 140)} w={lerp(260, 200)} h={lerp(200, 130)} letter="b" value="?" start={0} vsize={lerp(110, 72)} />
      <QCard y={300} w={1800} sz={50} m1={wf(scene, 1, 'positive')} m2={wf(scene, 2, 'greatest')} m3={wf(scene, 3, 'greatest')} />
      <ChoiceRow x={120} y={650} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Label x={150} y={150} start={0} size={60} weight={900} color={GRN}>What we know</Label>
    <Parts x={150} y={250} parts={[[W('GCF ='), wf(scene, 0, 'gcf')], [W('greatest common factor'), wf(scene, 0, 'greatest')]]} />
    <Parts x={150} y={340} parts={[[W('LCM ='), wf(scene, 0, 'lcm')], [W('least common multiple'), wf(scene, 0, 'least')]]} />
    <Chip x={150} y={450} start={wf(scene, 0, 'two')} color={GRN} size={64}>GCF ≥ 2</Chip>
    <NumBox x={1150} y={320} w={230} h={170} letter="a" value="?" start={wf(scene, 1, 'since')} vsize={90} />
    <Label x={1410} y={360} start={wf(scene, 1, 'bigger')} size={90} weight={900}>≤</Label>
    <NumBox x={1500} y={320} w={230} h={170} letter="b" value="?" start={wf(scene, 1, 'b')} vsize={90} />
    <Parts x={150} y={620} parts={[[<>{AB}:</>, wf(scene, 1, 'bigger')], [W('each pair counts once'), wf(scene, 1, 'each')]]} />
    <Chip x={150} y={720} start={wf(scene, 1, 'smaller')} color={VIO} soft size={52}>smaller number first</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the key fact ----------
const Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const glow = wf(scene, 1, 'two', 0, 1);
  const rule1 = wf(scene, 3, 'gcf');
  const e12 = wf(scene, 2, 'prime');
  const tr1 = wf(scene, 2, 'smaller'), tr2 = wf(scene, 2, 'bigger');
  const gl = ease(f, glow, 10) * (1 - ease(f, L3 - 8, 8));
  return (
    <>
      <NumBox x={100} y={170} w={270} h={200} letter="a" value="12" start={wf(scene, 0, 'twelve')} />
      <NumBox x={410} y={170} w={270} h={200} letter="b" value="18" start={wf(scene, 0, 'eighteen')} />
      <Chip x={100} y={410} start={wf(scene, 0, 'six')} color={GRN} size={56}>GCF 6</Chip>
      <Chip x={410} y={410} start={wf(scene, 0, 'thirty-six')} color={VIO} size={56}>LCM 36</Chip>
      {/* L2: both products */}
      <Win from={0} to={L3}>
        <Parts x={780} y={190} parts={[[T`6 {}\times{} 36 =`, wf(scene, 1, 'six')]]} />
        <Parts x={1180} y={190} parts={[[T`216`, wf(scene, 1, 'two')]]} lastColor={OK} />
        <Parts x={780} y={280} parts={[[T`12 {}\times{} 18 =`, wf(scene, 1, 'twelve')]]} />
        <Parts x={1180} y={280} parts={[[T`216`, wf(scene, 1, 'two', 0, 1)]]} lastColor={OK} />
        <div style={{ position: 'absolute', left: 1150, top: 172, width: 250, height: 196, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.10)', opacity: gl }} />
      </Win>
      {/* L3: prime view */}
      <Win from={e12} to={L3}>
        <Parts x={780} y={400} parts={[[`12 = ${gc('2^2')} {}\\times{} ${vc('3')}`, e12]]} />
        <Parts x={780} y={490} parts={[[`18 = ${gc('2')} {}\\times{} ${vc('3^2')}`, e12 + 8]]} />
      </Win>
      <Win from={tr1} to={L4}>
        <Parts x={780} y={580} parts={[[T`\text{GCF} =`, wf(scene, 2, 'gcf')], [`${gc('2')} {}\\times{} ${vc('3')}`, tr1], [W('smaller powers'), wf(scene, 2, 'power')]]} />
        <Parts x={780} y={670} parts={[[T`\text{LCM} =`, wf(scene, 2, 'lcm')], [`${gc('2^2')} {}\\times{} ${vc('3^2')}`, tr2], [W('bigger ones'), wf(scene, 2, 'one')]]} />
      </Win>
      {/* L4: together */}
      <Parts x={780} y={190} size={64} parts={[[gc('2^2,'), wf(scene, 3, 'hold')], [gc('2,'), wf(scene, 3, 'every')], [vc('3,'), wf(scene, 3, 'prime')], [vc('3^2'), wf(scene, 3, 'of')]]} />
      <Label x={780} y={280} start={wf(scene, 3, 'a')} size={52}>the primes of <V>a</V> and <V>b</V></Label>
      <Parts x={780} y={380} size={72} box={GRN} parts={[[T`\text{GCF}`, rule1], [T`{}\times{} \text{LCM}`, wf(scene, 3, 'times')], [`= ${vc('a')} {}\\times{} ${vc('b')}`, wf(scene, 3, 'always')]]} />
      {/* L5: the rule becomes a x b = 720 */}
      <Parts x={780} y={560} size={80} box={OK} boxBg="#e8f9f0" parts={[[`${vc('a')} {}\\times{} ${vc('b')} =`, wf(scene, 4, 'a')], [T`720`, wf(scene, 4, 'seven')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the pair ladder ----------
const PAIRS: [number, number][] = [[1, 720], [2, 360], [3, 240], [4, 180], [5, 144], [6, 120], [8, 90], [9, 80], [10, 72], [12, 60], [15, 48], [16, 45], [18, 40], [20, 36], [24, 30]];
const COPRIME = [0, 4, 7, 11];
const COLX = [150, 700, 1250];
const RYL = (k: number) => 225 + k * 72;
const PairRow: React.FC<{ i: number; start: number; strike?: number; keep?: number }> = ({ i, start, strike = INF, keep = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [a, b] = PAIRS[i];
  const x = COLX[Math.floor(i / 5)], y = RYL(i % 5);
  const struck = f >= strike;
  const kept = f >= keep && !struck;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 330, height: 62, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      background: kept ? 'rgba(33,196,93,0.20)' : '#fff', border: `4px solid ${struck ? RED : kept ? OK : C.line}`, color: struck ? RED : C.ink, fontSize: 52, fontWeight: 800, opacity: ease(f, start, 6), boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
      {a} × {b}
      {struck && <div style={{ position: 'absolute', left: 10, top: 26, width: 310 * ease(f, strike, 12), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

const Slot: React.FC<{ fillAt: number; value: string }> = ({ fillAt, value }) => {
  const f = useCurrentFrame();
  const on = f >= fillAt;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 130, height: 92, boxSizing: 'border-box', borderRadius: 22, fontSize: 76, fontWeight: 900,
      border: on ? `6px solid ${OK}` : `6px dashed ${C.muted}`, background: on ? OK : 'transparent', color: '#fff', transform: on ? `scale(${Math.min(1.12, pop(f, fillAt))})` : undefined }}>{on ? value : ''}</span>
  );
};

const List: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L7 = at(scene, 7);
  const rowStart: number[] = [];
  const one = wf(scene, 1, 'seven'), two = wf(scene, 1, 'three'), three = wf(scene, 1, 'two', 0, 1);
  const onUp = wf(scene, 1, 'on up');
  PAIRS.forEach((_, i) => {
    rowStart[i] = i === 0 ? one : i === 1 ? two : i === 2 ? three : i === 14 ? wf(scene, 2, 'and thirty', 1) : onUp + (i - 3) * 2;
  });
  const strikes: Record<number, number> = { 0: wf(scene, 3, 'out', 0, 1), 4: wf(scene, 4, 'prime'), 7: wf(scene, 4, 'either'), 11: wf(scene, 5, 'out') };
  const keep = wf(scene, 6, 'every other');
  const notesEnd45 = wf(scene, 5, 'twos');
  const notesEnd6 = wf(scene, 6, 'shares');
  const c = wf(scene, 8, 'c');
  const end = lineEnd(scene, 8);
  return (
    <>
      <Parts x={150} y={140} parts={[[W('Factor pairs of'), wf(scene, 0, 'factor')], [W('720,'), wf(scene, 0, 'seven')], [W('smaller first'), wf(scene, 0, 'smallest')]]} tsize={56} />
      {PAIRS.map((_, i) => <PairRow key={i} i={i} start={rowStart[i]} strike={strikes[i] ?? INF} keep={COPRIME.includes(i) ? INF : keep} />)}
      <Chip x={1230} y={135} start={wf(scene, 3, 'gcf')} color={RED} soft size={48}>cross out GCF = 1</Chip>
      <Label x={150} y={598} start={wf(scene, 2, 'thirty', 0, 1)} end={L3} size={50}>next factor: 30, already a partner</Label>
      <Chip x={1230} y={598} start={wf(scene, 2, 'fifteen')} end={L7} color={GRN} soft size={56}>15 pairs</Chip>
      <Label x={150} y={598} start={wf(scene, 4, 'share')} end={notesEnd45} size={50}>144 = 2⁴ × 3²: no 5</Label>
      <Label x={150} y={656} start={wf(scene, 4, 'either')} end={notesEnd45} size={50}>80 = 2⁴ × 5: no 3</Label>
      <Label x={150} y={598} start={wf(scene, 5, 'twos')} end={notesEnd6} size={50}>16 is all twos</Label>
      <Label x={150} y={656} start={wf(scene, 5, 'odd')} end={notesEnd6} size={50}>45 is odd</Label>
      <Parts x={150} y={598} end={L7} parts={[[W('shares a'), wf(scene, 6, 'shares')], [W('2'), wf(scene, 6, 'two')], [W('or a'), wf(scene, 6, 'or')], [W('3'), wf(scene, 6, 'three')]]} tsize={52} />
      <Chip x={1580} y={RYL(4) - 4} start={wf(scene, 6, 'six')} color={GRN} size={48}>GCF 6</Chip>
      <Parts x={150} y={588} parts={[[T`15`, wf(scene, 7, 'fifteen')], [T`{}-{}4 =`, wf(scene, 7, 'four')], [<Slot key="s" fillAt={wf(scene, 8, 'eleven')} value="11" />, wf(scene, 7, 'leaves')]]} size={76} />
      <ChoiceRow x={150} y={750} size={48} greenAt={c} />
      <Confetti x={520} y={700} start={wf(scene, 8, 'eleven')} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: prime packets ----------
const Pk: React.FC<{ label: string; color: string; start: number; x0: number; y0: number; x1?: number; y1?: number; moveAt?: number }> = ({ label, color, start, x0, y0, x1 = x0, y1 = y0, moveAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = ease(f, moveAt, 18);
  return (
    <div style={{ position: 'absolute', left: x0 + (x1 - x0) * k, top: y0 + (y1 - y0) * k, width: 330, height: 96, boxSizing: 'border-box', borderRadius: 24, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.18)', transform: `scale(${pop(f, start)})` }}>
      <Tex tex={label} size={60} color="#fff" />
    </div>
  );
};
const Tile: React.FC<{ x: number; y: number; v: number; start: number; color: string }> = ({ x, y, v, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 76, height: 76, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `5px solid ${color}`, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, start)})` }}>{v}</div>;
};
const Dial: React.FC<{ y: number; label: string; n: number; tiles: number; chip: string; chipAt: number; color: string }> = ({ y, label, n, tiles, chip, chipAt, color }) => (
  <>
    <Label x={140} y={y + 8} start={tiles} size={50}>{label}</Label>
    {Array.from({ length: n }, (_, k) => <Tile key={k} x={450 + k * 86} y={y} v={k} start={tiles + k * 6} color={color} />)}
    <Chip x={920} y={y - 2} start={chipAt} color={color} size={52}>{chip}</Chip>
  </>
);
const Cell: React.FC<{ x: number; y: number; text: string; color: string; start: number }> = ({ x, y, text, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 180, height: 96, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `6px solid ${color}`, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, transform: `scale(${pop(f, start)})` }}>{text}</div>;
};

const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5), L8 = at(scene, 8);
  const X = [140, 520, 900];
  const cx = [wf(scene, 1, 'sixteen'), wf(scene, 1, 'nine'), wf(scene, 1, 'and five', 1)];
  const ty = [450, 560, 670];
  const COL = [GRN, VIO, AMB];
  const ca = 520, cb = 830;
  // table rows: [a-cell start, or start, b-cell start, tag start]
  const tbl: [number, number, number, number][] = [
    [wf(scene, 6, 'a', 0, 0), wf(scene, 6, 'or'), wf(scene, 6, 'b'), wf(scene, 6, 'two')],
    [wf(scene, 6, 'nine'), wf(scene, 6, 'nine'), wf(scene, 6, 'nine'), wf(scene, 6, 'and')],
    [wf(scene, 6, 'five', 0, 0), wf(scene, 6, 'five', 0, 0), wf(scene, 6, 'five', 0, 0), wf(scene, 6, 'two', 0, 1)],
  ];
  const labs = ['16', '9', '5'];
  return (
    <>
      <Chip x={140} y={180} start={wf(scene, 0, 'faster')} end={wf(scene, 0, 'break')} color={GRN} size={56}>a faster way: no list!</Chip>
      <Parts x={140} y={180} size={72} end={L8} parts={[[T`720 =`, wf(scene, 0, 'seven')], [gc('2^4'), wf(scene, 1, 'fourth')], [`{}\\times{} ${vc('3^2')}`, wf(scene, 1, 'squared')], [`{}\\times{} ${ac('5')}`, wf(scene, 1, 'five')]]} />
      <Label x={140} y={290} start={wf(scene, 0, 'break')} end={cx[0]} size={52}>break it into primes</Label>
      <Win from={0} to={L8}>
      <Pk label="16 = 2^4" color={GRN} start={cx[0]} x0={X[0]} y0={290} x1={X[0]} y1={ty[0]} moveAt={L5} />
      <Pk label="9 = 3^2" color={VIO} start={cx[1]} x0={X[1]} y0={290} x1={X[0]} y1={ty[1]} moveAt={L5 + 6} />
      <Pk label="5" color={AMB} start={cx[2]} x0={X[2]} y0={290} x1={X[0]} y1={ty[2]} moveAt={L5 + 12} />
      </Win>
      <Chip x={1300} y={300} start={wf(scene, 1, 'three', 0, 1)} end={L5} color={GRN} soft size={52}>3 packets</Chip>
      <Win from={0} to={L5}>
        <Dial y={450} label="power of 2" n={5} tiles={wf(scene, 2, 'zero')} chip="5 choices" chipAt={wf(scene, 2, 'five')} color={GRN} />
        <Dial y={540} label="power of 3" n={3} tiles={wf(scene, 3, 'three')} chip="3 choices" chipAt={wf(scene, 3, 'choices')} color={VIO} />
        <Dial y={630} label="power of 5" n={2} tiles={wf(scene, 3, 'and')} chip="2 choices" chipAt={wf(scene, 3, 'two')} color={AMB} />
        <Parts x={1250} y={450} parts={[[T`5`, wf(scene, 3, 'five')], [T`{}\times{} 3`, wf(scene, 3, 'three', 0, 1)], [T`{}\times{} 2`, wf(scene, 3, 'two', 0, 1)], [T`= 30`, wf(scene, 3, 'thirty')]]} />
        <Parts x={1250} y={560} parts={[[T`30 \div 2 =`, wf(scene, 4, 'thirty')], [T`15`, wf(scene, 4, 'fifteen')], [W('pairs'), wf(scene, 4, 'pairs')]]} lastColor={OK} />
        <Label x={1250} y={660} start={wf(scene, 4, 'since')} size={48}>720 is not a square</Label>
      </Win>
      {/* L6-L8: GCF 1 table */}
      <Win from={L5} to={L8}>
        <NumBox x={520} y={330} w={180} h={100} letter="" value={<V>a</V>} start={wf(scene, 5, 'pairs')} vsize={64} />
        <NumBox x={830} y={330} w={180} h={100} letter="" value={<V>b</V>} start={wf(scene, 5, 'pairs')} vsize={64} />
        <Parts x={1250} y={345} parts={[[W('GCF 1:'), wf(scene, 5, 'gcf')], [W('no shared prime'), wf(scene, 5, 'share')]]} tsize={52} />
        {labs.map((l, i) => (
          <div key={l}>
            <Cell x={ca} y={ty[i]} text={l} color={COL[i]} start={tbl[i][0]} />
            <Label x={735} y={ty[i] + 22} start={tbl[i][1]} size={52} weight={700} color={C.muted}>or</Label>
            <Cell x={cb} y={ty[i]} text={l} color={COL[i]} start={tbl[i][2]} />
            <Chip x={1040} y={ty[i] + 14} start={tbl[i][3]} color={COL[i]} soft size={50}>2 ways</Chip>
          </div>
        ))}
        <Parts x={1330} y={450} parts={[[T`2`, wf(scene, 6, 'two', 0, 1)], [T`{}\times{} 2`, wf(scene, 6, 'two', 0, 2)], [T`{}\times{} 2`, wf(scene, 6, 'two', 0, 3)], [T`= 8`, wf(scene, 6, 'eight')]]} />
        <Parts x={1330} y={545} parts={[[T`8 \div 2 =`, wf(scene, 7, 'twice')], [T`4`, wf(scene, 7, 'four')]]} lastColor={OK} />
        <Label x={1330} y={640} w={540} start={wf(scene, 7, 'each')} size={48}>both orders count</Label>
        <Label x={1330} y={775} start={wf(scene, 7, 'only')} size={48} color={OK}>4 pairs with GCF 1</Label>
      </Win>
      <Parts x={960} y={390} center size={110} parts={[[T`15`, wf(scene, 8, 'fifteen')], [T`{}-{}4 =`, wf(scene, 8, 'four')], [T`11`, wf(scene, 8, 'eleven')]]} lastColor={OK} />
      <Label x={960} y={580} center start={wf(scene, 8, 'use')} size={56} color={GRN}>packets win when a list is long</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; chip: string; chipAt: number; children?: React.ReactNode }> = ({ y, start, chip, chipAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: y, width: 1720, height: 100, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />
      <Chip x={130} y={y + 14} start={chipAt} color={RED} size={52}>{chip}</Chip>
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const dx = 400;
  return (
    <>
      <TrapCard y={160} start={0} chip="E · 15" chipAt={wf(scene, 0, 'fifteen')}>
        <Parts x={dx} y={178} tsize={52} parts={[[W('forgot GCF > 1: kept every pair'), wf(scene, 0, 'forgets')]]} />
      </TrapCard>
      <TrapCard y={275} start={at(scene, 1)} chip="A · 4" chipAt={wf(scene, 1, 'four')}>
        <Parts x={dx} y={293} tsize={52} parts={[[W('counted the pairs to throw away'), wf(scene, 1, 'counted')]]} />
      </TrapCard>
      <TrapCard y={390} start={at(scene, 2)} chip="D · 14" chipAt={wf(scene, 2, 'fourteen')}>
        <Parts x={dx} y={408} tsize={52} parts={[[W('crossed out only'), wf(scene, 2, 'crossed')], [T`1\,\times`, wf(scene, 2, 'one')], [T`720`, wf(scene, 2, 'seven')]]} />
        <Parts x={1380} y={405} parts={[[T`15 - 1 = 14`, wf(scene, 2, 'one')]]} size={56} />
      </TrapCard>
      <Parts x={dx} y={505} tsize={48} parts={[[W('skips 1, still shares nothing:'), wf(scene, 3, 'skip')], [T`5\,\times`, wf(scene, 3, 'five')], [T`144`, wf(scene, 3, 'forty-four')]]} size={56} color={RED} />
      <TrapCard y={620} start={at(scene, 4)} chip="B · 10" chipAt={wf(scene, 4, 'ten')}>
        <Parts x={dx} y={638} tsize={52} parts={[[W('started the list at'), wf(scene, 4, 'started')], [W('2 (14 pairs)'), wf(scene, 4, 'two')]]} />
        <Parts x={1380} y={635} parts={[[T`14 - 4 = 10`, wf(scene, 4, 'four')]]} size={56} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Parts x={960} y={290} center size={84} box={GRN} parts={[[T`\text{GCF} {}\times{} \text{LCM} =`, wf(scene, 0, 'times')], [T`420`, wf(scene, 0, 'four')]]} />
    <Parts x={960} y={460} center size={84} box={VIO} parts={[[T`\text{GCF} > 1`, wf(scene, 0, 'one')]]} />
    <Label x={960} y={620} center start={wf(scene, 1, 'how')} size={72} weight={900}>How many pairs?</Label>
    <Label x={960} y={725} center start={wf(scene, 1, 'smaller')} size={56} color={VIO}>{AB}, smaller number first</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Parts x={140} y={270} size={76} box={GRN} parts={[[T`\text{GCF} {}\times{} \text{LCM} = 420`, 0]]} />
    <Parts x={140} y={440} size={76} box={VIO} parts={[[T`\text{GCF} > 1`, 0]]} />
    <Label x={140} y={590} start={0} size={72} weight={900}>How many pairs?</Label>
    <Label x={140} y={690} start={0} size={56} color={VIO}>{AB}, smaller number first</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, nth);
  const CX = (i: number) => 140 + i * 290;
  const cardAt = [w(0, 'packets'), w(0, 'packets') + 4, w(0, 'packets') + 8, w(0, 'packets') + 12];
  const cards: [string, string][] = [['4', GRN], ['3', VIO], ['5', AMB], ['7', BLU]];
  const pairs = ['2 × 210', '6 × 70', '10 × 42', '14 × 30'];
  const p0 = w(4, 'pairs');
  return (
    <>
      <Win from={0} to={L4}>
        <Parts x={140} y={185} size={72} parts={[[T`420 =`, w(0, 'four')], [gc('4'), w(0, 'four', 1)], [`{}\\times{} ${vc('3')}`, w(0, 'three')], [`{}\\times{} ${ac('5')}`, w(0, 'five')], [`{}\\times{} ${bc('7')}`, w(0, 'seven')]]} />
        {cards.map(([t, c], i) => (
          <div key={t} style={{ position: 'absolute', left: CX(i), top: 300, width: 250, height: 96, boxSizing: 'border-box', borderRadius: 24, background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: ease(useCurrentFrame(), cardAt[i], 6), transform: `scale(${pop(useCurrentFrame(), cardAt[i])})`, boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{i === 0 ? <Tex tex="4 = 2^2" size={60} color="#fff" /> : t}</div>
        ))}
        <Label x={1300} y={322} start={w(1, 'three')} size={48} color={GRN}>power of 2: 0, 1 or 2</Label>
        <Chip x={CX(0)} y={405} start={w(1, 'three')} color={GRN} soft size={48}>3 choices</Chip>
        <Chip x={CX(1)} y={405} start={w(1, 'two')} color={VIO} soft size={48}>2 choices</Chip>
        <Chip x={CX(2)} y={405} start={w(1, 'two', 1)} color={AMB} soft size={48}>2 choices</Chip>
        <Chip x={CX(3)} y={405} start={w(1, 'two', 2)} color={BLU} soft size={48}>2 choices</Chip>
        <Parts x={140} y={500} parts={[[T`3`, w(1, 'three')], [T`{}\times{} 2`, w(1, 'two')], [T`{}\times{} 2`, w(1, 'two', 1)], [T`{}\times{} 2`, w(1, 'two', 2)], [T`= 24`, w(1, 'twenty-four')]]} />
        <Parts x={140} y={600} parts={[[T`24 \div 2 =`, w(1, 'makes')], [T`12`, w(1, 'twelve')], [W('pairs'), w(1, 'pairs')]]} lastColor={OK} />
        <Parts x={1050} y={500} parts={[[T`2^4 =`, w(2, 'two')], [T`16`, w(2, 'sixteen')]]} />
        <Parts x={1050} y={600} parts={[[T`16 \div 2 =`, w(2, 'halve')], [T`8`, w(2, 'eight')]]} lastColor={OK} />
        <Label x={1050} y={700} start={w(2, 'eight')} size={50}>pairs with GCF 1</Label>
      </Win>
      <Win from={L4} to={INF}>
        <Parts x={960} y={240} center size={110} parts={[[T`12`, w(3, 'twelve')], [T`{}-{}8 =`, w(3, 'eight')], [<Slot key="s" fillAt={at(scene, 4) + 0} value="4" />, w(3, 'leaves')]]} />
        {pairs.map((p, i) => <Chip key={p} x={960 + (i - 1.5) * 400} y={540} center start={p0 + i * 5} color={OK} size={52}>{p}</Chip>)}
      </Win>
      <Confetti x={1200} y={280} start={L5} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Parts x={960} y={250} center size={90} box={GRN} parts={[[T`\text{GCF}`, wf(scene, 0, 'gcf')], [T`{}\times{} \text{LCM}`, wf(scene, 0, 'times')], [`= ${vc('a')} {}\\times{} ${vc('b')}`, wf(scene, 0, 'multiplied')]]} />
    <Parts x={960} y={480} center tsize={64} parts={[[W('all pairs'), wf(scene, 1, 'all')], [W('−'), wf(scene, 1, 'subtract')], [W('pairs sharing no prime'), wf(scene, 1, 'share')]]} />
    <SignOff start={at(scene, 2, 0.1)} text={`Next time a GCF and an LCM team up, multiply them first. Have\u00a0fun\u00a0with\u00a0it!`} />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-key': Key,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two secret boxes and the condition pill. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Share a', <span key="u" style={{ color: RED }}>Factor?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <div style={{ display: 'flex', gap: 36 }}>
        {['a', 'b'].map((l) => (
          <div key={l} style={{ position: 'relative', width: 250, height: 210, boxSizing: 'border-box', borderRadius: 34, background: '#fff', border: `8px solid ${VIO}`, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
            <div style={{ position: 'absolute', left: 22, top: 4, fontSize: 64, fontWeight: 900, fontStyle: 'italic', color: VIO }}>{l}</div>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 26, fontSize: 130, fontWeight: 900 }}>?</div>
          </div>
        ))}
      </div>
      <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>GCF × LCM = 720</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
