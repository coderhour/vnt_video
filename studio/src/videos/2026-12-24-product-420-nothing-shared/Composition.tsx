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

export const SLUG = '2026-12-24-product-420-nothing-shared';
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 20, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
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

const Ring: React.FC<{ children: React.ReactNode; start: number }> = ({ children, start }) => {
  const f = useCurrentFrame();
  return <span style={{ display: 'inline-block', padding: '0 14px', borderRadius: 999, border: `6px solid ${RED}`, borderColor: f >= start ? RED : 'transparent', fontWeight: 900 }}>{children}</span>;
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many pairs of {mk(m1, <>positive integers (<V>a</V>, <V>b</V>)</>)} {mk(m4, <>with <V>a</V> &lt; <V>b</V></>)} have {mk(m2, <><V>a</V> · <V>b</V> = 420</>)} and {mk(m3, 'no common factor greater than\u00a01')}?
    </div>
  );
};
const CHOICES = ['3', '4', '6', '8', '12'];
const ANS = 3;
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === ANS && f >= greenAt;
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

/** A card with a pair (or any text) in it. */
const Pair: React.FC<{ x: number; y: number; w: number; start: number; color?: string; fill?: string; sz?: number; strike?: number; fg?: string; children: React.ReactNode }> = ({ x, y, w, start, color = C.line, fill = '#fff', sz = 56, strike = INF, fg = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const struck = f >= strike;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', background: fill, border: `5px solid ${struck ? RED : color}`, color: struck ? RED : fg, fontSize: sz, fontWeight: 800, boxShadow: '0 3px 10px rgba(30,40,80,0.06)', transform: `scale(${Math.min(1.08, pop(f, start))})` }}>
      {children}
      {struck && <div style={{ position: 'absolute', left: 10, top: 36, width: (w - 20) * ease(f, strike, 12), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

const Slot: React.FC<{ fillAt: number; value: string }> = ({ fillAt, value }) => {
  const f = useCurrentFrame();
  const on = f >= fillAt;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 130, height: 92, boxSizing: 'border-box', borderRadius: 22, fontSize: 76, fontWeight: 900,
      border: on ? `6px solid ${OK}` : `6px dashed ${C.muted}`, background: on ? OK : 'transparent', color: on ? '#fff' : C.muted, transform: on ? `scale(${Math.min(1.12, pop(f, fillAt))})` : undefined }}>{on ? value : '?'}</span>
  );
};

/** A square prime tile. */
const PTile: React.FC<{ x: number; y: number; v: number; start: number; color: string; ring?: number }> = ({ x, y, v, start, color, ring = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${color}`, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: f >= ring ? `0 0 0 10px rgba(245,159,10,0.35)` : undefined }}>{v}</div>;
};
const DOT = (x: number, y: number, start: number) => <Label key={`d${x}`} x={x} y={y} start={start} size={72} weight={900} center>·</Label>;
const PCOL = [GRN, GRN, VIO, AMB, BLU];
const PVAL = [2, 2, 3, 5, 7];

/** A packet card; hops to (x1, y1) at moveAt. */
const Pk: React.FC<{ label: string; color: string; start: number; x0: number; y0: number; x1?: number; y1?: number; moveAt?: number; w?: number }> = ({ label, color, start, x0, y0, x1 = x0, y1 = y0, moveAt = INF, w = 260 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = ease(f, moveAt, 18);
  return (
    <div style={{ position: 'absolute', left: x0 + (x1 - x0) * k, top: y0 + (y1 - y0) * k, width: w, height: 96, boxSizing: 'border-box', borderRadius: 24, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.18)', transform: `scale(${pop(f, start)})` }}>
      {label}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mul = wf(scene, 0, 'multiply');
  return (
    <>
      <NumBox x={520} y={190} letter="a" value="?" start={0} />
      <NumBox x={1140} y={190} letter="b" value="?" start={0} />
      <Label x={960} y={240} center start={mul} size={110} weight={900}>·</Label>
      <div style={{ position: 'absolute', left: 960, top: 460, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 999, padding: '10px 48px', fontSize: 96, fontWeight: 900, opacity: ease(f, wf(scene, 0, 'four'), 10), boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>= 420</div>
      <Chip x={960} y={680} center start={wf(scene, 0, 'nothing')} color={VIO} soft size={60}>no common factor &gt; 1</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['three', 'four', 'six', 'eight', 'twelve'].map((w) => wf(scene, 3, w));
  const f = useCurrentFrame();
  const pul = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - wf(scene, 2, 'common')) / 30)));
  return (
    <>
      <QCard y={300} w={1800} sz={50} m1={wf(scene, 1, 'positive')} m2={wf(scene, 1, 'multiply')} m4={wf(scene, 2, 'smaller')} m3={wf(scene, 2, 'common')} />
      <Parts x={140} y={520} parts={[[<><V>a</V> · <V>b</V> =</>, wf(scene, 1, 'multiply')], [W('420'), wf(scene, 1, 'four')]]} tsize={72} size={72} />
      <Parts x={900} y={520} parts={[[<><V>a</V> &lt; <V>b</V></>, wf(scene, 2, 'smaller')]]} tsize={72} />
      <div style={{ position: 'absolute', left: 1130, top: 522, opacity: ease(f, wf(scene, 2, 'common'), 8), transform: `scale(${1 + 0.08 * pul})`, transformOrigin: '0 50%' }}>
        <Chip x={0} y={0} start={wf(scene, 2, 'common')} color={VIO} soft size={56}>no common factor &gt; 1</Chip>
      </div>
      <ChoiceRow x={120} y={700} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const sh = wf(scene, 1, 'share');
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={340} size={48} />
      <Pair x={80} y={470} w={330} start={wf(scene, 0, 'twenty')} color={OK} fill="rgba(33,196,93,0.14)">20 · 21</Pair>
      <Chip x={450} y={475} start={wf(scene, 0, 'share')} color={OK} size={52}>✓ share only 1</Chip>
      <Pair x={80} y={600} w={330} start={wf(scene, 1, 'two')} color={RED}><Ring start={sh}>2</Ring>&nbsp;·&nbsp;210</Pair>
      <Chip x={450} y={605} start={wf(scene, 1, 'out')} color={RED} size={52}>✗ both even</Chip>
      <Parts x={80} y={725} parts={[[<>2 = <Ring start={sh}>2</Ring></>, wf(scene, 1, 'even')]]} tsize={52} />
      <Parts x={400} y={725} parts={[[<>210 = <Ring start={sh}>2</Ring> · 105</>, wf(scene, 1, 'even') + 10]]} tsize={52} />
      <Pair x={1000} y={470} w={380} start={wf(scene, 2, 'smaller')} color={OK} fill="rgba(33,196,93,0.14)">(20, 21)</Pair>
      <Chip x={1420} y={475} start={wf(scene, 2, 'once')} color={OK} size={52}>✓</Chip>
      <Pair x={1000} y={600} w={380} start={wf(scene, 2, 'each')} color={C.muted} fill="#f0f1f5" fg={C.muted}>(21, 20)</Pair>
      <Label x={1000} y={725} start={wf(scene, 2, 'counts')} size={52} color={C.muted}>same pair: counts once</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the pair ladder ----------
const PAIRS: [number, number][] = [[1, 420], [2, 210], [3, 140], [4, 105], [5, 84], [6, 70], [7, 60], [10, 42], [12, 35], [14, 30], [15, 28], [20, 21]];
const COLX = [150, 700];
const RYL = (k: number) => 230 + k * 85;
const List: SceneComponent = ({ scene }) => {
  const st: number[] = [
    wf(scene, 1, 'one'), wf(scene, 1, 'two'), wf(scene, 1, 'three'), wf(scene, 1, 'four', 0, 1),
    wf(scene, 2, 'five'), wf(scene, 2, 'six'), wf(scene, 2, 'seven'), wf(scene, 2, 'ten'),
    wf(scene, 3, 'twelve'), wf(scene, 3, 'fourteen'), wf(scene, 3, 'fifteen'), wf(scene, 3, 'twenty'),
  ];
  return (
    <>
      <Parts x={150} y={130} parts={[[W('Factor pairs of'), wf(scene, 0, 'pair')], [W('420,'), wf(scene, 0, 'four')], [W('smaller first'), wf(scene, 0, 'smaller')]]} tsize={56} />
      {PAIRS.map(([a, b], i) => <Pair key={i} x={COLX[Math.floor(i / 6)]} y={RYL(i % 6)} w={400} start={st[i]} sz={52}>{a} · {b}</Pair>)}
      <Label x={1250} y={230} start={wf(scene, 4, 'next')} size={52}>next factor: 21</Label>
      <Label x={1250} y={310} start={wf(scene, 4, 'already')} size={52} color={C.muted}>already in 20 · 21</Label>
      <Chip x={1250} y={430} start={wf(scene, 4, 'twelve')} color={GRN} soft size={72}>12 pairs</Chip>
      <Label x={1250} y={600} start={wf(scene, 1, 'hundred')} size={52} color={VIO}>1 · 420 counts too:</Label>
      <Label x={1250} y={670} start={wf(scene, 1, 'hundred')} size={52} color={VIO}>they share only 1</Label>
    </>
  );
};

// ---------- solution 1: cross out ----------
const TX = [460, 740, 1020, 1300, 1580];
const Cross: SceneComponent = ({ scene }) => {
  const t = [wf(scene, 0, 'two'), wf(scene, 0, 'two', 0, 1), wf(scene, 0, 'three'), wf(scene, 0, 'five'), wf(scene, 0, 'seven')];
  const glow = wf(scene, 1, 'two');
  const tags = [wf(scene, 1, 'three'), wf(scene, 1, 'five'), wf(scene, 1, 'seven')];
  const strikes = [wf(scene, 2, 'two'), wf(scene, 2, 'six'), wf(scene, 2, 'ten'), wf(scene, 2, 'fourteen')];
  const rows: [number, number][] = [[2, 210], [6, 70], [10, 42], [14, 30]];
  return (
    <>
      <Parts x={140} y={185} size={80} parts={[[T`420 =`, wf(scene, 0, 'four')]]} />
      {PVAL.map((v, i) => <PTile key={i} x={TX[i]} y={175} v={v} start={t[i]} color={PCOL[i]} ring={i < 2 ? glow : INF} />)}
      {[1, 2, 3, 4].map((i) => DOT(TX[i] - 85, 185, t[i]))}
      {[2, 3, 4].map((i, k) => <Chip key={i} x={TX[i] + 55} y={310} center start={tags[k]} color={PCOL[i]} soft size={52}>once</Chip>)}
      <Label x={655} y={310} center start={glow} size={52} color={AMB}>can be shared</Label>
      {rows.map(([a, b], i) => <Pair key={i} x={100 + i * 450} y={500} w={400} start={wf(scene, 2, 'cross')} strike={strikes[i]} sz={56}>{a} · {b}</Pair>)}
      <Label x={140} y={640} start={wf(scene, 2, 'both')} size={56} color={RED}>both even: they share a 2</Label>
    </>
  );
};

// ---------- solution 1: answer ----------
const Ans1: SceneComponent = ({ scene }) => {
  const e = wf(scene, 1, 'eight');
  return (
    <>
      <Parts x={960} y={230} center size={110} parts={[[T`12`, wf(scene, 0, 'twelve')], [T`{}-{}4 =`, wf(scene, 0, 'minus')], [<Slot key="s" fillAt={e} value="8" />, wf(scene, 0, 'leaves')]]} />
      <Label x={650} y={385} center start={wf(scene, 0, 'twelve')} size={48} color={C.muted}>pairs listed</Label>
      <Label x={985} y={385} center start={wf(scene, 0, 'crossed')} size={48} color={RED}>crossed out</Label>
      <ChoiceRow x={150} y={520} size={64} greenAt={e} />
      <Confetti x={1180} y={300} start={e} seed={7} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: prime packets ----------
const PX = [460, 650, 840, 1030, 1220];
const PKX = [300, 640, 980, 1320];
const PKC = [GRN, VIO, AMB, BLU];
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const tog = wf(scene, 1, 'together');
  const four = wf(scene, 1, 'four');
  const pk = [four, wf(scene, 2, 'three'), wf(scene, 2, 'five'), wf(scene, 2, 'seven')];
  const mv = [wf(scene, 3, 'goes'), wf(scene, 3, 'one'), wf(scene, 3, 'or'), wf(scene, 3, 'other')];
  const slot: [number, number][] = [[170, 640], [1010, 640], [460, 640], [1300, 640]];
  const eq = [wf(scene, 3, 'two'), wf(scene, 3, 'two', 0, 1), wf(scene, 3, 'two', 0, 2), wf(scene, 3, 'two', 0, 3)];
  return (
    <>
      <Win from={0} to={L3}>
        <Parts x={140} y={185} size={80} parts={[[T`420 =`, 0]]} />
        {PVAL.map((v, i) => <PTile key={i} x={PX[i]} y={175} v={v} start={0} color={PCOL[i]} />)}
        {[1, 2, 3, 4].map((i) => DOT(PX[i] - 40, 185, 0))}
        <div style={{ position: 'absolute', left: PX[0] - 20, top: 155, width: PX[1] - PX[0] + 150, height: 150, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${GRN}`, background: 'rgba(12,194,129,0.10)', opacity: ease(useCurrentFrame(), tog, 10) }} />
      </Win>
      <Chip x={140} y={330} start={wf(scene, 0, 'faster')} end={wf(scene, 0, 'think')} color={GRN} size={56}>a faster way: no list!</Chip>
      <Label x={140} y={330} start={wf(scene, 0, 'think')} end={L3} size={56} color={GRN}>think in packets</Label>
      <Label x={740} y={330} start={wf(scene, 1, 'both')} end={wf(scene, 1, 'so')} size={52} color={RED}>both would be even</Label>
      <Chip x={1500} y={305} start={wf(scene, 2, 'packets')} end={L3} color={GRN} soft size={56}>4 packets</Chip>
      <Win from={0} to={L4}>
        <Win from={wf(scene, 3, 'each')} to={L4}>
          <NumBox x={140} y={540} w={700} h={280} letter="a" value="" start={wf(scene, 3, 'each')} />
          <NumBox x={980} y={540} w={700} h={280} letter="b" value="" start={wf(scene, 3, 'each')} />
          <Parts x={140} y={185} size={90} parts={[[T`2`, eq[0]], [T`{}\times{} 2`, eq[1]], [T`{}\times{} 2`, eq[2]], [T`{}\times{} 2`, eq[3]], [T`= 16`, wf(scene, 3, 'sixteen')]]} />
        </Win>
        {[0, 1, 2, 3].map((i) => <Pk key={i} label={['4', '3', '5', '7'][i]} color={PKC[i]} start={pk[i]} x0={PKX[i]} y0={420} x1={slot[i][0]} y1={slot[i][1]} moveAt={mv[i]} w={i < 2 ? 260 : 260} />)}
      </Win>
      <Win from={L4} to={L5}>
        <Parts x={960} y={190} center parts={[[W('16 ways,'), L4], [<span style={{ color: RED }}>but each pair counted twice</span>, wf(scene, 4, 'twice')]]} tsize={60} />
        <Pair x={400} y={380} w={440} start={wf(scene, 4, 'twenty')} sz={64}>(20, 21)</Pair>
        <Pair x={1080} y={380} w={440} start={wf(scene, 4, 'then')} sz={64}>(21, 20)</Pair>
        <Label x={960} y={510} center start={wf(scene, 4, 'then')} size={60}>same two numbers</Label>
      </Win>
      <Win from={L5} to={INF}>
        <Chip x={960} y={180} center start={wf(scene, 5, 'smaller')} color={VIO} soft size={56}>smaller number first</Chip>
        <Parts x={960} y={300} center size={120} parts={[[T`16 \div 2 =`, wf(scene, 5, 'halve')], [T`8`, wf(scene, 5, 'eight')]]} lastColor={OK} />
        <Label x={960} y={480} center start={wf(scene, 5, 'same')} size={64} color={OK}>same answer!</Label>
        <Label x={960} y={640} center start={wf(scene, 6, 'when', 0, 1)} size={56} color={GRN}>packets win when the list is long</Label>
      </Win>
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
      <Chip x={130} y={y + 11} start={chipAt} color={RED} size={48}>{chip}</Chip>
      {children}
    </>
  );
};
const SETS = ['{4, 3}', '{4, 5}', '{4, 7}', '{3, 5}', '{3, 7}', '{5, 7}'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dx = 400;
  const L5 = at(scene, 5);
  const s0 = wf(scene, 2, 'six', 0, 1);
  const sx = (i: number) => 140 + i * 215;
  const tw = wf(scene, 4, 'twice');
  const tt = ease(f, tw, 12);
  const miss = wf(scene, 6, 'five');
  const A = [wf(scene, 5, 'each') + 4, wf(scene, 5, 'each') + 10, wf(scene, 5, 'each') + 16];
  return (
    <>
      <TrapCard y={150} start={0} chip="E · 12" chipAt={wf(scene, 0, 'twelve')}>
        <Parts x={dx} y={168} tsize={52} parts={[[W('kept all 12 pairs, none crossed out'), wf(scene, 0, 'kept')]]} />
      </TrapCard>
      <TrapCard y={265} start={at(scene, 1)} chip="B · 4" chipAt={wf(scene, 1, 'four')}>
        <Parts x={dx} y={283} tsize={52} parts={[[W('counted the 4 pairs to throw away'), wf(scene, 1, 'counted')]]} />
      </TrapCard>
      <TrapCard y={380} start={at(scene, 2)} chip="C · 6" chipAt={wf(scene, 2, 'six')}>
        <Parts x={dx} y={398} tsize={52} parts={[[W('picked 2 of the 4 packets: 6 ways'), wf(scene, 2, 'picked')]]} />
      </TrapCard>
      <Win from={at(scene, 2)} to={L5}>
        {SETS.map((s, i) => <Pair key={s} x={sx(i)} y={500} w={195} start={s0 + i * 4} sz={48} color={RED}>{s}</Pair>)}
        <div style={{ position: 'absolute', left: sx(1) + 97, top: 590, width: sx(4) - sx(1), height: 22, boxSizing: 'border-box', borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderBottom: `6px solid ${VIO}`, borderRadius: '0 0 16px 16px', opacity: tt }} />
        <Label x={(sx(1) + sx(4)) / 2 + 97} y={630} center start={tw} size={50} color={VIO}>both give 20 · 21</Label>
        <Parts x={140} y={690} tsize={52} parts={[[W('1 · 420: no packet vs 4 packets'), wf(scene, 3, 'none')]]} />
        <Parts x={140} y={758} tsize={52} parts={[[W('3 · 140: 1 packet vs 3 packets'), wf(scene, 3, 'three')]]} />
      </Win>
      <TrapCard y={500} start={L5} chip="A · 3" chipAt={wf(scene, 5, 'three')}>
        <Parts x={dx} y={518} tsize={52} parts={[[W('two packets each:'), wf(scene, 5, 'two')], [T`6 \div 2 = 3`, wf(scene, 5, 'each')]]} size={56} />
      </TrapCard>
      {['12 · 35', '15 · 28', '20 · 21'].map((p, i) => <Pair key={p} x={140 + i * 330} y={625} w={300} start={A[i]} sz={52} color={OK}>{p}</Pair>)}
      {['1 · 420', '3 · 140', '4 · 105', '5 · 84', '7 · 60'].map((p, i) => <Pair key={p} x={140 + i * 340} y={735} w={310} start={miss + i * 4} sz={52} color={AMB}>{p}</Pair>)}
      <Label x={1160} y={636} start={miss} size={52} color={AMB}>missed these 5 ↓</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={960} y={180} center start={wf(scene, 0, 'positive')} size={56}><V>a</V>, <V>b</V>: positive whole numbers</Label>
    <Parts x={960} y={290} center size={84} box={GRN} parts={[[<><V>a</V> · <V>b</V> =</>, wf(scene, 0, 'multiply')], [W('600'), wf(scene, 0, 'six')]]} tsize={84} />
    <Parts x={960} y={460} center box={VIO} parts={[[W('no common factor greater than 1'), wf(scene, 0, 'common')]]} tsize={64} />
    <Label x={960} y={620} center start={wf(scene, 1, 'how')} size={72} weight={900}>How many pairs?</Label>
    <Label x={960} y={725} center start={wf(scene, 1, 'smaller')} size={56} color={VIO}><V>a</V> &lt; <V>b</V>, smaller number first</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Parts x={140} y={270} size={76} box={GRN} parts={[[<><V>a</V> · <V>b</V> = 600</>, 0]]} tsize={76} />
    <Label x={430} y={168} start={0} size={56}><V>a</V>, <V>b</V>: positive whole numbers</Label>
    <Parts x={140} y={440} box={VIO} parts={[[W('no common factor greater than 1'), 0]]} tsize={60} />
    <Label x={140} y={590} start={0} size={72} weight={900}>How many pairs?</Label>
    <Label x={140} y={690} start={0} size={56} color={VIO}><V>a</V> &lt; <V>b</V>, smaller number first</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, nth);
  const CX = [140, 640, 1140];
  const cards: [string, string, number][] = [['8', GRN, w(0, 'eight')], ['3', VIO, w(0, 'three')], ['25', AMB, w(0, 'twenty-five')]];
  const pairs = ['1 · 600', '3 · 200', '8 · 75', '24 · 25'];
  const ps = [w(4, 'one'), w(4, 'three'), w(4, 'eight'), w(4, 'twenty-four')];
  const eq0 = w(2, 'two');
  return (
    <>
      <Win from={0} to={L4}>
        <Parts x={140} y={185} size={80} parts={[[T`600 =`, w(0, 'six')], [gc('8'), w(0, 'eight')], [`{}\\times{} ${vc('3')}`, w(0, 'three')], [`{}\\times{} ${ac('25')}`, w(0, 'twenty-five')]]} />
        {cards.map(([t, c, s], i) => <Pk key={t} label={t} color={c} start={s} x0={CX[i]} y0={300} w={300} />)}
        <Chip x={1500} y={310} start={w(0, 'packets')} color={GRN} soft size={56}>3 packets</Chip>
        <Parts x={CX[0] + 20} y={420} box={GRN} size={64} parts={[[T`2 {}\times{} 2 {}\times{} 2`, w(1, 'twos')]]} />
        <Parts x={CX[2] + 40} y={420} box={AMB} size={64} parts={[[T`5 {}\times{} 5`, w(1, 'fives')]]} />
        <Parts x={140} y={560} parts={[[T`2 {}\times{} 2 {}\times{} 2`, eq0], [T`= 8`, w(2, 'eight')]]} size={72} />
        <Parts x={140} y={680} parts={[[T`8 \div 2 =`, w(2, 'halve')], [<Slot key="s" fillAt={INF} value="4" />, w(2, 'halve')]]} size={72} />
      </Win>
      <Win from={L4} to={INF}>
        <Parts x={960} y={240} center size={110} parts={[[T`8 \div 2 =`, 0], [<Slot key="s" fillAt={L4 + 2} value="4" />, 0]]} />
        {pairs.map((p, i) => <Chip key={p} x={960 + (i - 1.5) * 400} y={540} center start={ps[i]} color={OK} size={52}>{p}</Chip>)}
      </Win>
      <Confetti x={1200} y={280} start={L4} seed={11} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const mv = [0, 1, 2, 3].map((i) => wf(scene, 0, 'goes') + i * 8);
  const slot: [number, number][] = [[230, 370], [1050, 370], [480, 370], [1300, 370]];
  return (
    <>
      <NumBox x={200} y={250} w={700} h={260} letter="a" value="" start={wf(scene, 0, 'when')} />
      <NumBox x={1020} y={250} w={700} h={260} letter="b" value="" start={wf(scene, 0, 'when')} />
      {[0, 1, 2, 3].map((i) => <Pk key={i} label={['4', '3', '5', '7'][i]} color={PKC[i]} start={wf(scene, 0, 'prime')} x0={[330, 630, 930, 1230][i]} y0={580} x1={slot[i][0]} y1={slot[i][1]} moveAt={mv[i]} w={220} />)}
      <Parts x={960} y={700} center tsize={64} parts={[[W('2 ways for each packet,'), wf(scene, 1, 'count')], [W('then ÷ 2'), wf(scene, 1, 'halve')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the sorting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': List,
  'sol1-cross': Cross,
  'sol1-answer': Ans1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 420 branching into two blank cards. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Pairs?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div style={{ width: 360, height: 190, boxSizing: 'border-box', borderRadius: 34, background: '#fff', border: `8px solid ${GRN}`, boxShadow: '0 8px 24px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900 }}>420</div>
      <svg width="340" height="90" viewBox="0 0 340 90" style={{ overflow: 'visible' }}><path d="M150 -14 L30 104 M190 -14 L310 104" fill="none" stroke={RED} strokeWidth="12" strokeLinecap="round" /></svg>
      <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
        {['a', 'b'].map((l, i) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            {i === 1 && <span style={{ fontSize: 90, fontWeight: 900 }}>×</span>}
            <div style={{ position: 'relative', width: 220, height: 190, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `8px solid ${VIO}`, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
              <div style={{ position: 'absolute', left: 18, top: 2, fontSize: 56, fontWeight: 900, fontStyle: 'italic', color: VIO }}>{l}</div>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 22, fontSize: 110, fontWeight: 900 }}>?</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
