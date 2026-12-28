import { Fragment } from 'react';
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

export const SLUG = '2026-12-28-three-heads-or-tht-wait';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const HC = '#0cc281';
const TC = '#9aa3ad';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of a word (exact token) in line i, from words.json. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (strings are KaTeX, nodes are plain text of size `ns`). */
/** `{}` gives a +, = or \cdot at the edge of a part the normal space on both sides. */
const sp = (t: string) => t.replace(/ ([+=])$/, ' $1 {}').replace(/^([+=]|\\cdot) /, '{} $1 ');
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; ns?: number; center?: boolean; color?: string; lastColor?: string; end?: number; hl?: [number, number, number] }> = ({
  x, y, parts, size = 60, ns = 52, center = false, color = C.ink, lastColor, end = INF, hl,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const pulse = hl && hl[0] === i ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hl[1]) / hl[2]))) : 0;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: ns, fontWeight: 800, color: C.ink, background: pulse > 0.02 ? `rgba(245,159,10,${0.35 * pulse})` : 'transparent', borderRadius: 14, padding: typeof t === 'string' ? 0 : '0 8px' }}>
            {typeof t === 'string' ? <Tex tex={sp(t)} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; frac?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, frac = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: frac ? 36 : 999, padding: frac ? '12px 28px' : '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

// ---------- coins ----------
type K = 'H' | 'T' | '?';
const CoinView: React.FC<{ k: K; size: number; glow?: boolean; mirror?: boolean; style?: React.CSSProperties }> = ({ k, size, glow = false, mirror = false, style }) => {
  const q = k === '?';
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', background: k === 'H' ? HC : k === 'T' ? TC : '#fff', color: q ? VIO : '#fff', border: q ? `6px dashed ${VIO}` : 'none',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, Math.round(size * 0.56)), fontWeight: 900,
      boxShadow: glow ? `0 0 0 8px rgba(245,159,10,0.55), 0 3px 10px rgba(30,40,80,0.18)` : '0 3px 10px rgba(30,40,80,0.18)', ...style }}>
      <span style={{ display: 'block', transform: mirror ? 'rotateY(180deg)' : 'none' }}>{k}</span>
    </div>
  );
};

const Coin: React.FC<{ k: K; x: number; y: number; size?: number; start?: number; end?: number; to?: K; flipAt?: number; glowFrom?: number; glowTo?: number; dim?: number; rot?: number }> = ({
  k, x, y, size = 96, start = 0, end = INF, to, flipAt = INF, glowFrom = INF, glowTo = INF, dim = 1, rot = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = to ? ease(f, flipAt, 16) : 0;
  const back = p > 0.5;
  return (
    <CoinView k={back && to ? to : k} size={size} mirror={back} glow={f >= glowFrom && f < glowTo}
      style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim, transform: `scale(${Math.min(1, pop(f, start))}) rotateY(${p * 180}deg) rotate(${rot}deg)` }} />
  );
};

const CoinRow: React.FC<{ x: number; y: number; letters: K[]; size?: number; gap?: number; starts?: number[]; end?: number; dim?: number; glows?: Record<number, [number, number]> }> = ({
  x, y, letters, size = 96, gap = 12, starts, end = INF, dim = 1, glows = {},
}) => (
  <>
    {letters.map((k, i) => (
      <Coin key={i} k={k} x={x + i * (size + gap)} y={y} size={size} start={starts ? starts[i] : 0} end={end} dim={dim} glowFrom={glows[i]?.[0]} glowTo={glows[i]?.[1]} />
    ))}
  </>
);

/** A target pill: three coins in a white capsule. `midTo` flips the middle coin at `midAt`. */
const TPill: React.FC<{ x: number; y: number; letters: K[]; size?: number; start?: number; end?: number; midTo?: K; midAt?: number; bc?: string; dim?: number }> = ({
  x, y, letters, size = 88, start = 0, end = INF, midTo, midAt = INF, bc = C.line, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = 3 * size + 2 * 10 + 36;
  const h = size + 28;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `4px solid ${bc}`, borderRadius: h / 2, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }}>
      {letters.map((k, i) => (
        <Coin key={i} k={k} x={14 + i * (size + 10)} y={10} size={size} start={start} to={i === 1 ? midTo : undefined} flipAt={midAt} />
      ))}
    </div>
  );
};

// ---------- state boxes (200 x 150: the coins on top, the letter below) ----------
const BW = 200;
const BH = 150;
const SBox: React.FC<{ x: number; y: number; pair: string; letter?: string; letterAt?: number; start?: number; end?: number; glowFrom?: number; glowTo?: number; dim?: number; tag?: string }> = ({
  x, y, pair, letter, letterAt = INF, start = 0, end = INF, glowFrom = INF, glowTo = INF, dim = 1, tag,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= glowFrom && f < glowTo;
  const n = pair.length;
  const left = (BW - 12 - (n * 64 + (n - 1) * 8)) / 2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: BW, height: BH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${g ? AMB : C.line}`, borderRadius: 28, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim,
      boxShadow: g ? '0 0 0 8px rgba(245,159,10,0.25)' : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1, pop(f, start))})` }}>
      {pair.split('').map((k, i) => (
        <Coin key={i} k={k as K} x={left + i * 72} y={8} size={64} start={start} />
      ))}
      {tag && <div style={{ position: 'absolute', left: 0, width: '100%', textAlign: 'center', top: 6, fontSize: 48, lineHeight: 1.2, fontWeight: 800, color: C.muted }}>{tag}</div>}
      {letter && (
        <div style={{ position: 'absolute', left: 0, width: '100%', textAlign: 'center', top: 64, fontSize: 72, lineHeight: 1.05, fontStyle: 'italic', fontWeight: 900, color: VIO, opacity: ease(f, letterAt, 8), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, letterAt))})` }}>{letter}</div>
      )}
    </div>
  );
};

// ---------- arrows ----------
const Arr: React.FC<{ pts: [number, number, number, number]; curve?: string; ang?: number; start: number; end?: number; color?: string }> = ({ pts, curve, ang, start, end = INF, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1, x2, y2] = pts;
  const p = ease(f, start, 14);
  const a = ang ?? (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={curve ?? `M ${x1} ${y1} L ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      {p > 0.9 && <polygon points="0,0 -28,-15 -28,15" fill={color} transform={`translate(${x2} ${y2}) rotate(${a})`} />}
    </svg>
  );
};


type Edge = { pts: [number, number, number, number]; curve?: string; ang?: number; lab: string; lx: number; ly: number };
const GE: Record<string, Edge> = {
  S_H: { pts: [300, 405, 372, 322], lab: 'H ½', lx: 255, ly: 325 },
  S_T: { pts: [300, 555, 372, 640], lab: 'T ½', lx: 255, ly: 590 },
  H_HH: { pts: [572, 285, 698, 285], lab: 'H ½', lx: 635, ly: 212 },
  H_T: { pts: [470, 347, 470, 613], lab: 'T ½', lx: 410, ly: 450 },
  HH_T: { pts: [735, 347, 566, 611], lab: 'T ½', lx: 528, ly: 440 },
  T_T: { pts: [545, 765, 395, 765], curve: 'M 545 765 C 575 835, 365 835, 395 765', ang: -65, lab: 'T ½', lx: 315, ly: 790 },
  T_TH: { pts: [572, 700, 698, 700], lab: 'H ½', lx: 635, ly: 635 },
  TH_HH: { pts: [830, 613, 830, 350], lab: 'H ½', lx: 775, ly: 455 },
  TH_STOP: { pts: [902, 670, 1000, 525], lab: 'T ½', lx: 1030, ly: 600 },
  HH_STOP: { pts: [902, 290, 1000, 440], lab: 'H ½', lx: 1035, ly: 335 },
};
const GEdge: React.FC<{ e: string; start: number; end?: number }> = ({ e, start, end = INF }) => {
  const g = GE[e];
  const col = g.lab.startsWith('H') ? GRN : TC;
  return (
    <>
      <Arr pts={g.pts} curve={g.curve} ang={g.ang} start={start} end={end} color={col} />
      <Label x={g.lx} y={g.ly} start={start + 4} end={end} size={48} weight={900} color={col}>{g.lab}</Label>
    </>
  );
};
// the five boxes: [coins, letter, x, y] (top-left corners; centres start (210,480), H (470,270), T (470,690), TH (770,690), HH (770,270))
const BOXES: [string, string, number, number][] = [['', 'F', 110, 405], ['H', 'w', 370, 195], ['T', 'x', 370, 615], ['TH', 'y', 700, 615], ['HH', 'z', 700, 195]];

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 140, w, sz, start = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A fair coin is flipped {mk(m1, 'again and again')} until either {mk(m2, 'HHH or THT')} appears as three flips in a row. What is the {mk(m3, 'expected number of flips')}?
    </div>
  );
};
const CH = ['5', T`\dfrac{17}{3}`, T`\dfrac{35}{6}`, '6', '7'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, alignItems: 'center', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.max(0.94, pop(f, greenAt)) : 1;
        const col = green ? '#fff' : C.ink;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: col, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: c.startsWith('\\') ? '12px 24px' : '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, fontSize: Math.max(48, size - 8) }}>{'ABCDE'[i]}</span>
            {c.startsWith('\\') ? <Tex tex={c} size={size} color={col} /> : c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const HHH: K[] = ['H', 'H', 'H'];
const THT: K[] = ['T', 'H', 'T'];
const HTT: K[] = ['H', 'T', 'T'];

// ---------- intro ----------
const SEQ: K[] = ['T', 'T', 'H', 'H', 'T', 'T', 'H', 'H', 'T', 'T'];
const Intro: SceneComponent = ({ scene }) => {
  const pa = wd(scene, 0, 'patterns');
  return (
    <>
      <TPill x={480} y={170} letters={HHH} start={pa} />
      <TPill x={880} y={170} letters={THT} start={pa + 4} />
      <CoinRow x={100} y={420} letters={SEQ} starts={SEQ.map((_, i) => i * 12)} />
      <Label x={1400} y={430} start={wd(scene, 0, 'flips')} size={100} weight={900} color={VIO}>? flips</Label>
      <Chip x={800} y={620} center start={wd(scene, 0, 'expect')} color={VIO} size={68}>Comment your guess!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 4, 'five'), wd(scene, 4, 'seventeen'), wd(scene, 4, 'thirty-five'), wd(scene, 4, 'six', 1), wd(scene, 4, 'seven')];
  return (
    <>
      <CoinRow x={100} y={420} letters={SEQ} starts={SEQ.map(() => -30)} end={14} />
      <QCard y={140} w={1800} sz={52} start={8} m1={wd(scene, 1, 'again')} m2={wd(scene, 2, 'heads')} m3={wd(scene, 3, 'expected')} />
      <TPill x={120} y={450} letters={HHH} start={wd(scene, 2, 'heads')} />
      <TPill x={520} y={450} letters={THT} start={wd(scene, 2, 'tails')} />
      <ChoiceRow x={120} y={635} size={60} start={22} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1800} sz={48} start={-30} />
    <ChoiceRow x={60} y={325} size={48} start={-30} />
    <EqSplit x={100} y={510} parts={[[W('Expected ='), wd(scene, 0, 'expected')], [W('average number of flips'), wd(scene, 0, 'average')], [W('over many games'), wd(scene, 0, 'over')]]} ns={54} />
    <EqSplit x={100} y={615} parts={[[W('Either pattern ends the game'), wd(scene, 1, 'either')]]} ns={54} />
    <TPill x={1130} y={590} letters={HHH} start={wd(scene, 1, 'pattern')} />
    <TPill x={1480} y={590} letters={THT} start={wd(scene, 1, 'ends')} />
    <EqSplit x={100} y={725} parts={[[W('Every flip counts,'), wd(scene, 1, 'every')], [W('including the last one'), wd(scene, 1, 'last')]]} ns={54} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1240} sz={48} start={-30} />
    <ChoiceRow x={60} y={520} size={48} start={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the key ----------
const Key: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const strip: K[] = ['T', 'T', 'H', 'H', 'T', 'T', 'H', 'H'];
  return (
    <>
      <Win from={0} to={L2}>
        {strip.map((k, i) => (
          <Coin key={i} k={k} x={300 + i * 150} y={330} size={120} start={i * 8} dim={i < 6 ? 0.3 : 1} glowFrom={i >= 6 ? w(0, 'grow') : INF} />
        ))}
        <EqSplit x={960} y={200} center ns={64} parts={[[W('only the end of the strip'), w(0, 'endings')], [W('can grow into a pattern'), w(0, 'grow')]]} />
      </Win>
      <Win from={L2} to={INF}>
        <TPill x={100} y={200} letters={HHH} size={110} start={w(1, 'three')} />
        <Coin k="H" x={700} y={205} size={110} start={w(1, 'heads', 1)} glowFrom={w(1, 'heads', 1)} />
        <Label x={905} y={225} start={w(1, 'or')} size={56} weight={900} color={C.muted}>or</Label>
        <Coin k="H" x={1000} y={205} size={110} start={w(1, 'heads', 2)} glowFrom={w(1, 'heads', 2)} />
        <Coin k="H" x={1130} y={205} size={110} start={w(1, 'heads', 3)} glowFrom={w(1, 'heads', 3)} />
        <TPill x={100} y={520} letters={THT} size={110} start={w(1, 'other')} />
        <Coin k="T" x={700} y={525} size={110} start={w(1, 'tails')} glowFrom={w(1, 'tails')} />
        <Label x={905} y={545} start={w(1, 'or', 1)} size={56} weight={900} color={C.muted}>or</Label>
        <Coin k="T" x={1000} y={525} size={110} start={w(1, 'tails', 1)} glowFrom={w(1, 'tails', 1)} />
        <Coin k="H" x={1130} y={525} size={110} start={w(1, 'heads', 4)} glowFrom={w(1, 'heads', 4)} />
      </Win>
    </>
  );
};

// ---------- solution 1: boxes ----------
const Boxes: SceneComponent = ({ scene }) => {
  const g0 = wd(scene, 0, 'box');
  const la = [wd(scene, 1, 'f'), wd(scene, 1, 'w'), wd(scene, 1, 'x'), wd(scene, 2, 'y'), wd(scene, 2, 'z')]; // F w x y z
  const order = [1, 4, 2, 3]; // H, HH, T, TH arrive on "box", the start box on "start"
  return (
    <>
      {BOXES.map(([pair, v, x, y], k) => {
        const lt = k === 0 ? la[0] : k === 1 ? la[1] : k === 2 ? la[2] : k === 3 ? la[3] : la[4];
        return (
          <SBox key={v} x={x} y={y} pair={pair} start={k === 0 ? wd(scene, 0, 'start') : g0 + order.indexOf(k) * 8} letter={v} letterAt={lt} tag={k === 0 ? 'start' : undefined}
            glowFrom={lt} glowTo={lt + 45} />
        );
      })}
      <EqSplit x={1130} y={330} ns={56} parts={[[W('letter ='), wd(scene, 0, 'letter')]]} />
      <EqSplit x={1130} y={430} ns={56} parts={[[W('average flips left'), wd(scene, 0, 'average')]]} />
    </>
  );
};

// ---------- solution 1: equations ----------
const EQX = 1160;
const Eqs: SceneComponent = ({ scene }) => {
  const a = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const one = w(1, 'one');
  // glow windows: start, H (w), T (x), TH (y), HH (z)
  const win: [number, number][] = [[a[6], INF], [a[4], a[6]], [a[0], a[2]], [a[2], a[3]], [a[3], a[4]]];
  return (
    <>
      {BOXES.map(([pair, v, x, y], k) => (
        <SBox key={v} x={x} y={y} pair={pair} start={-30} letter={v} letterAt={-30} tag={k === 0 ? 'start' : undefined} glowFrom={win[k][0]} glowTo={win[k][1]} />
      ))}
      {/* L0-L1: from T */}
      <GEdge e="T_TH" start={w(0, 'moves')} end={a[2]} />
      <GEdge e="T_T" start={w(0, 'stays')} end={a[2]} />
      {/* L2: from TH */}
      <Chip x={1020} y={443} center start={w(2, 'ends')} color={OK} size={48}>STOP</Chip>
      <GEdge e="TH_STOP" start={w(2, 'ends')} end={a[3]} />
      <GEdge e="TH_HH" start={w(2, 'gives')} end={a[3]} />
      {/* L3: from HH */}
      <GEdge e="HH_STOP" start={w(3, 'ends')} end={a[4]} />
      <GEdge e="HH_T" start={w(3, 'goes')} end={a[4]} />
      {/* L4-L5: from the first H */}
      <GEdge e="H_HH" start={w(4, 'gives')} end={a[6]} />
      <GEdge e="H_T" start={w(4, 'goes')} end={a[6]} />
      {/* L6: from the start */}
      <GEdge e="S_H" start={w(6, 'goes')} />
      <GEdge e="S_T" start={w(6, 'tails')} />
      {/* equation rows */}
      <EqSplit x={EQX} y={150} size={52} hl={[1, one, 24]} parts={[[T`${vc('x')} =`, w(1, 'x')], [T`1 +`, one], [T`\dfrac{1}{2}`, w(1, 'half')], [vc('x'), w(1, 'x', 1)], [T`+ \dfrac{1}{2}`, w(1, 'plus', 1)], [vc('y'), w(1, 'y')]]} />
      <Label x={EQX + 140} y={92} center={false} size={48} color={AMB} start={one} end={a[2]}>this flip</Label>
      <EqSplit x={EQX} y={290} size={52} parts={[[T`${vc('y')} =`, w(2, 'y')], [T`1 +`, w(2, 'one')], [T`\dfrac{1}{2}`, w(2, 'half')], [vc('z'), w(2, 'z')]]} />
      <EqSplit x={EQX} y={430} size={52} parts={[[T`${vc('z')} =`, w(3, 'z')], [T`1 +`, w(3, 'one')], [T`\dfrac{1}{2}`, w(3, 'half')], [vc('x'), w(3, 'x')]]} />
      <EqSplit x={EQX} y={570} size={52} parts={[[T`${vc('w')} =`, w(5, 'w')], [T`1 +`, w(5, 'one')], [T`\dfrac{1}{2}`, w(5, 'half')], [vc('z'), w(5, 'z')], [T`+ \dfrac{1}{2}`, w(5, 'plus', 1)], [vc('x'), w(5, 'x')]]} />
      <EqSplit x={EQX} y={710} size={52} parts={[[T`${vc('F')} =`, w(6, 'f')], [T`1 +`, w(6, 'one')], [T`\dfrac{1}{2}`, w(6, 'half')], [vc('w'), w(6, 'w', 1)], [T`+ \dfrac{1}{2}`, w(6, 'plus', 1)], [vc('x'), w(6, 'x', 1)]]} />
    </>
  );
};

// ---------- solution 1: solve ----------
const RR: React.FC<{ x: number; y: number; tex: string; size: number; hl?: [number, number] }> = ({ x, y, tex, size, hl }) => {
  const f = useCurrentFrame();
  const on = hl && f >= hl[0] && f < hl[1] ? 1 : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: on ? 'rgba(245,159,10,0.22)' : 'transparent', borderRadius: 16, padding: '0 12px' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const end = lineEnd(scene, 7);
  const rx = 1320;
  const f1 = 1 - ease(f, a[5], 10);
  const f2 = 1 - ease(f, a[6], 10);
  const f3 = 1 - ease(f, a[7], 10);
  const rows = [
    ['x', T`${vc('x')} = 1 + \dfrac{1}{2}${vc('x')} + \dfrac{1}{2}${vc('y')}`, [a[1], a[2]]],
    ['y', T`${vc('y')} = 1 + \dfrac{1}{2}${vc('z')}`, [a[2], a[3]]],
    ['z', T`${vc('z')} = 1 + \dfrac{1}{2}${vc('x')}`, [a[2], a[3]]],
    ['w', T`${vc('w')} = 1 + \dfrac{1}{2}${vc('z')} + \dfrac{1}{2}${vc('x')}`, [a[5], a[6]]],
    ['F', T`${vc('F')} = 1 + \dfrac{1}{2}${vc('w')} + \dfrac{1}{2}${vc('x')}`, [a[6], a[7]]],
  ] as const;
  return (
    <>
      {/* the five rows, small, right */}
      <div style={{ opacity: ease(f, 0, 10) }}>
        {rows.map(([k, tex, hl], i) => <RR key={k} x={rx} y={120 + i * 143} size={52} tex={tex} hl={[hl[0], hl[1]]} />)}
      </div>
      {/* L0: the loop x -> y -> z -> x */}
      <Win from={0} to={a[1]}>
        <SBox x={100} y={330} pair="T" letter="x" letterAt={-30} start={w(0, 'boxes')} glowFrom={w(0, 'x')} glowTo={a[1]} />
        <SBox x={440} y={330} pair="TH" letter="y" letterAt={-30} start={w(0, 'boxes') + 6} glowFrom={w(0, 'y')} glowTo={a[1]} />
        <SBox x={780} y={330} pair="HH" letter="z" letterAt={-30} start={w(0, 'boxes') + 12} glowFrom={w(0, 'z')} glowTo={a[1]} />
        <Arr pts={[300, 405, 436, 405]} start={w(0, 'y')} color={VIO} />
        <Arr pts={[640, 405, 776, 405]} start={w(0, 'z')} color={VIO} />
        <Arr pts={[880, 480, 200, 480]} curve="M 880 485 C 880 640, 200 640, 200 485" ang={-90} start={w(0, 'z', 0) + 14} color={VIO} />
      </Win>
      {/* L1-L4: two columns of rows */}
      <div style={{ opacity: f1 }}>
        <EqSplit x={100} y={140} size={52} parts={[[T`\dfrac{1}{2}${vc('x')} = 1 + \dfrac{1}{2}${vc('y')}`, w(1, 'half')]]} />
        <EqSplit x={100} y={275} size={52} parts={[[T`${vc('x')} =`, w(1, 'x', 2)], [T`2 +`, w(1, 'two')], [vc('y'), w(1, 'y')]]} />
        <EqSplit x={100} y={390} size={52} parts={[[T`${vc('y')} = 1 + \dfrac{1}{2}\left(1 + \dfrac{1}{2}${vc('x')}\right)`, w(2, 'into')]]} />
        <EqSplit x={100} y={555} size={52} parts={[[T`${vc('y')} =`, w(2, 'y', 1)], [T`\dfrac{3}{2}`, w(2, 'three')], [T`+ \dfrac{1}{4}`, w(2, 'one')], [vc('x'), w(2, 'x')]]} />
        <EqSplit x={740} y={140} size={52} parts={[[T`${vc('x')} =`, w(3, 'x')], [T`\dfrac{7}{2}`, w(3, 'seven')], [T`+ \dfrac{1}{4}`, w(3, 'one')], [vc('x'), w(3, 'x', 1)]]} />
        <EqSplit x={740} y={285} size={52} parts={[[T`\dfrac{3}{4}`, w(3, 'three')], [vc('x'), w(3, 'x', 2)], [T`= \dfrac{7}{2}`, w(3, 'seven', 1)]]} />
        <EqSplit x={740} y={430} size={52} parts={[[T`${vc('x')} =`, w(4, 'x')], [T`\dfrac{14}{3}`, w(4, 'fourteen')]]} />
        <EqSplit x={740} y={575} size={52} parts={[[T`${vc('z')} =`, w(4, 'z')], [T`1 + \dfrac{1}{2}${vc('x')} = \dfrac{10}{3}`, w(4, 'ten')]]} />
      </div>
      {/* L5: w */}
      <div style={{ opacity: f2 }}>
        <EqSplit x={100} y={140} size={60} parts={[[T`${vc('w')} =`, w(5, 'w')], [T`1 +`, w(5, 'one')], [T`\dfrac{5}{3}`, w(5, 'five')], [T`+ \dfrac{7}{3}`, w(5, 'seven')]]} />
        <EqSplit x={100} y={330} size={52} parts={[[T`\dfrac{5}{3} = \dfrac{1}{2}${vc('z')}`, w(5, 'thirds')]]} />
        <EqSplit x={560} y={330} size={52} parts={[[T`\dfrac{7}{3} = \dfrac{1}{2}${vc('x')}`, w(5, 'thirds', 1)]]} />
        <EqSplit x={100} y={540} size={84} parts={[[T`${vc('w')} =`, w(5, 'that\'s')], [T`5`, w(5, 'five', 1)]]} />
      </div>
      {/* L6: F */}
      <div style={{ opacity: f3 }}>
        <EqSplit x={100} y={140} size={60} parts={[[T`${vc('F')} =`, w(6, 'f')], [T`1 +`, w(6, 'one')], [T`\dfrac{5}{2}`, w(6, 'five')], [T`+ \dfrac{7}{3}`, w(6, 'thirds')]]} />
        <EqSplit x={100} y={330} size={52} parts={[[T`\dfrac{5}{2} = \dfrac{1}{2} \cdot 5`, w(6, 'five')]]} />
        <EqSplit x={560} y={330} size={52} parts={[[T`\dfrac{7}{3} = \dfrac{1}{2} \cdot \dfrac{14}{3}`, w(6, 'thirds')]]} />
        <EqSplit x={100} y={540} size={90} parts={[[T`${vc('F')} = \;?`, w(6, 'is', 1)]]} />
      </div>
      {/* the results so far stay up while they are used */}
      <EqSplit x={640} y={540} size={52} end={a[6]} parts={[[T`${vc('x')} = \dfrac{14}{3},\quad ${vc('z')} = \dfrac{10}{3}`, a[5]]]} />
      <EqSplit x={640} y={540} size={52} end={a[7]} parts={[[T`${vc('x')} = \dfrac{14}{3},\quad ${vc('w')} = 5`, a[6]]]} />
      {/* reveal */}
      <EqSplit x={100} y={260} size={140} parts={[[T`${vc('F')} =`, a[7]], [T`\dfrac{35}{6}`, w(7, 'thirty-five')]]} lastColor={OK} />
      <ChoiceRow x={100} y={672} size={52} start={a[7]} greenAt={end} />
      <Confetti x={1000} y={400} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  // tree from "T H": [x1, y1, x2, y2, appears at]
  const lines: [number, number, number, number, number][] = [
    [294, 420, 436, 280, w(2, 'tails', 1)], [294, 420, 436, 560, w(2, 'heads', 1)], [524, 560, 696, 440, w(2, 'heads', 2)], [524, 560, 696, 604, w(3, 'tails')],
  ];
  const third = w(4, 'second');
  const rows: [string, number, number][] = [['T', 200, w(6, 'tails')], ['HT', 330, w(6, 'tails', 0) + 8], ['HHT', 460, w(6, 'tails', 0) + 16], ['HHH', 590, w(6, 'heads')]];
  const hhhAt = w(6, 'heads');
  return (
    <>
      {/* L0: one unknown, x */}
      <Win from={0} to={L1}>
        <EqSplit x={960} y={150} center ns={64} parts={[[W('One unknown:'), w(0, 'one')], [<span key="x"><V>x</V> =</span>, w(0, 'x')]]} />
        <Coin k="T" x={890} y={330} size={140} start={w(0, 'x')} />
        <EqSplit x={960} y={560} center ns={60} parts={[[W('average flips left'), w(0, 'average')], [W('after a T'), w(0, 'after')]]} />
      </Win>
      {/* L1: wait for the first H */}
      <Win from={L1} to={L2}>
        <Coin k="T" x={760} y={290} size={120} start={L1} dim={0.5} />
        <Coin k="T" x={900} y={290} size={120} start={w(1, 'wait')} />
        <Coin k="H" x={1040} y={290} size={120} start={w(1, 'heads')} glowFrom={w(1, 'heads')} />
        <EqSplit x={960} y={490} center ns={60} parts={[[W('wait for H:'), w(1, 'wait')], [W('2 flips'), w(1, 'two', 1)]]} />
        <EqSplit x={960} y={620} center ns={56} parts={[[W('1 in'), w(1, 'one')], [W('2'), w(1, 'two')], [W('chance each flip'), w(1, 'chance')]]} />
      </Win>
      {/* L2-L5: the tree from T H */}
      <Win from={L2} to={L6}>
        <Coin k="T" x={106} y={376} size={88} start={w(2, 'tails')} dim={0.5} />
        <Coin k="H" x={206} y={376} size={88} start={w(2, 'heads')} />
        {lines.map(([x1, y1, x2, y2, s], i) => {
          const q = ease(f, s, 12);
          return (
            <svg key={i} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
              <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * q} y2={y1 + (y2 - y1) * q} stroke={MET} strokeWidth={6} strokeLinecap="round" />
            </svg>
          );
        })}
        <Coin k="T" x={436} y={236} size={88} start={w(2, 'tails', 1)} />
        <Coin k="H" x={436} y={516} size={88} start={w(2, 'heads', 1)} />
        <Coin k="H" x={696} y={396} size={88} start={w(2, 'heads', 2)} />
        <Coin k="T" x={696} y={560} size={88} start={w(3, 'tails')} glowFrom={w(3, 'back')} />
        <Chip x={540} y={246} start={w(2, 'ends')} color={OK} size={48}>STOP</Chip>
        <Chip x={800} y={406} start={w(2, 'heads', 2) + 8} color={OK} size={48}>STOP</Chip>
        <Chip x={800} y={570} start={w(3, 'back')} color={AMB} size={48}>back to x</Chip>
        <Chip x={800} y={662} start={w(3, 'four')} color={AMB} soft frac size={52}><Tex tex={T`\dfrac{1}{4}`} size={52} color={AMB} /></Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
          <path d="M 436 232 L 436 216 L 524 216 L 524 232" fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" opacity={ease(f, w(4, 'flip'), 10)} />
          <path d="M 696 232 L 696 216 L 784 216 L 784 232" fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" opacity={ease(f, third, 10)} />
        </svg>
        <Label x={480} y={150} start={w(4, 'flip')} size={56} weight={900} color={VIO}>1 flip</Label>
        <Label x={880} y={150} start={third} size={56} weight={900} color={VIO}>2nd flip: half the time</Label>
        <Chip x={1130} y={240} start={w(4, 'three')} color={VIO} frac size={60}><Tex tex={T`\dfrac{3}{2}`} size={60} color="#fff" /> flips</Chip>
        <EqSplit x={1120} y={430} size={60} parts={[[T`${vc('x')} =`, w(5, 'x')], [T`2`, w(5, 'two')], [T`+ \dfrac{3}{2}`, w(5, 'three')], [T`+ \dfrac{1}{4}`, w(5, 'one')], [vc('x'), w(5, 'x', 1)]]} />
        <EqSplit x={1120} y={600} size={72} parts={[[T`${vc('x')} =`, w(5, 'x', 2)], [T`\dfrac{14}{3}`, w(5, 'fourteen')]]} />
      </Win>
      {/* L6-L10: the opening from the start */}
      <Win from={L6} to={INF}>
        <EqSplit x={100} y={128} ns={56} parts={[[W('Back at the start:'), w(6, 'back')]]} />
        <EqSplit x={720} y={100} size={52} parts={[[T`${vc('x')} = \dfrac{14}{3}`, w(6, 'back')]]} />
        {rows.map(([seq, y, s]) => (
          <Fragment key={seq}>
            {seq.split('').map((k, i) => <Coin key={i} k={k as K} x={100 + i * 100} y={y} size={88} start={seq === 'HHH' ? hhhAt + i * 10 : s + i * 4} />)}
            {seq === 'HHH'
              ? <Chip x={430} y={y + 8} start={w(6, 'ends')} color={OK} size={48}>STOP</Chip>
              : <Chip x={100 + seq.length * 100 + 20} y={y + 8} start={s + 10} color={AMB} size={48}>to x</Chip>}
          </Fragment>
        ))}
        <Chip x={630} y={574} start={w(6, 'eight')} color={AMB} soft frac size={52}><Tex tex={T`\dfrac{1}{8}`} size={52} color={AMB} /></Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: ease(f, L8, 10) }} width={1920} height={1080}>
          <path d="M 640 220 L 665 220 L 665 528 L 640 528" fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <Chip x={690} y={320} start={w(8, 'eighths')} color={AMB} soft frac size={56}><Tex tex={T`\dfrac{7}{8}`} size={56} color={AMB} /></Chip>
        {/* L7: the opening takes 7/4 flips */}
        <Win from={L7} to={L8}>
          <EqSplit x={1000} y={140} size={60} parts={[[T`1`, w(7, 'one')], [T`+ \dfrac{1}{2}`, w(7, 'half')], [T`+ \dfrac{1}{4}`, w(7, 'fourth')], [T`= \dfrac{7}{4}`, w(7, 'seven')]]} />
          <EqSplit x={1000} y={310} ns={52} parts={[[W('flip 1: always'), w(7, 'flip')]]} />
          <EqSplit x={1000} y={380} ns={52} parts={[[W('flip 2: only after H'), w(7, 'half')]]} />
          <EqSplit x={1000} y={450} ns={52} parts={[[W('flip 3: only after H H'), w(7, 'fourth')]]} />
        </Win>
        {/* L8-L9: put it together */}
        <Win from={L8} to={INF}>
          <EqSplit x={1000} y={140} size={60} parts={[[T`${vc('F')} =`, w(8, 'f')], [T`\dfrac{7}{4}`, w(8, 'fourths')], [T`+ \dfrac{7}{8}`, w(8, 'eighths')], [T`\cdot \dfrac{14}{3}`, w(8, 'thirds')]]} />
          <EqSplit x={1000} y={310} size={60} parts={[[T`\dfrac{21}{12}`, w(9, 'twenty-one')], [T`+ \dfrac{49}{12}`, w(9, 'forty-nine')]]} />
          <EqSplit x={1000} y={490} size={80} parts={[[T`${vc('F')} =`, w(9, 'again')], [T`\dfrac{35}{6}`, w(9, 'six')]]} lastColor={OK} />
          <Confetti x={1400} y={620} start={lineEnd(scene, 9)} seed={5} />
          <Chime start={lineEnd(scene, 9)} />
        </Win>
        <Card x={260} y={745} w={1400} h={90} start={w(10, 'pick')} color={VIO} />
        <Label x={960} y={762} start={w(10, 'pick') + 6} size={50} weight={900} color={VIO}>Keeps falling back to the same ending? One unknown.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const hdr = (val: React.ReactNode, letter: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{letter}: {val}</Chip>
  );
  const share = w(1, 'share');
  const rowA: K[] = ['H', 'H', 'T', 'H', 'T'];
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('6', 'D', w(0, 'six'), L[2])}
      {hdr('5', 'A', w(2, 'five'), L[3])}
      {hdr('17/3', 'B', w(3, 'seventeen'), L[4])}
      {hdr('7', 'E', w(4, 'seven'), INF)}
      {/* D: 6 */}
      <EqSplit x={150} y={300} end={L[2]} ns={52} parts={[[W('From the 3rd flip on:'), w(0, 'third')], [W('a fresh'), w(0, 'fresh')], [W('1 in 4'), w(0, 'one')], [W('chance'), w(0, 'chance')]]} />
      <EqSplit x={150} y={380} end={L[2]} size={80} parts={[[T`2`, w(1, 'two')], [T`+ 4`, w(1, 'four')], [T`= 6`, w(1, 'tries')]]} />
      <Chip x={345} y={185} start={share} end={L[2]} color={RED} soft size={60}>✗</Chip>
      <CoinRow x={150} y={540} letters={rowA} size={88} gap={12} starts={rowA.map(() => L[1] + 4)} end={L[2]} glows={{ 1: [share, INF], 2: [share, INF] }} />
      <CoinRow x={150} y={660} letters={rowA} size={88} gap={12} starts={rowA.map(() => L[1] + 4)} end={L[2]} glows={{ 1: [share, INF], 2: [share, INF] }} />
      {f >= L[1] && f < L[2] && (
        <>
          <div style={{ position: 'absolute', left: 138, top: 528, width: 312, height: 112, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 24, opacity: ease(f, L[1] + 4, 10) }} />
          <div style={{ position: 'absolute', left: 238, top: 648, width: 312, height: 112, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 24, opacity: ease(f, L[1] + 4, 10) }} />
        </>
      )}
      <Label x={760} y={620} center={false} size={56} weight={900} color={RED} start={share} end={L[2]}>they share flips</Label>
      {/* A: 5 */}
      <SBox x={150} y={300} pair="H" letter="w" letterAt={w(2, 'our')} start={w(2, 'our')} end={L[3]} />
      <EqSplit x={420} y={335} end={L[3]} size={84} parts={[[T`${vc('w')} = 5`, w(2, 'w')]]} />
      <Coin k="H" x={150} y={520} size={96} start={w(2, 'first')} end={L[3]} />
      {f >= w(2, 'forgets') && f < L[3] && <div style={{ position: 'absolute', left: 138, top: 508, width: 120, height: 120, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 60 }} />}
      <Label x={290} y={540} center={false} size={52} weight={900} color={RED} start={w(2, 'forgets')} end={L[3]}>first flip: not counted</Label>
      {/* B: 17/3 */}
      <EqSplit x={150} y={320} end={L[4]} size={84} parts={[[T`1 + ${vc('x')}`, w(3, 'one')], [T`= \dfrac{17}{3}`, w(3, 'x')]]} />
      <Coin k="T" x={150} y={560} size={96} start={w(3, 'first')} end={L[4]} />
      <Label x={290} y={580} center={false} size={52} weight={900} color={RED} start={w(3, 'tails')} end={L[4]}>only when flip 1 is T</Label>
      {/* E: 7 */}
      <TPill x={150} y={300} letters={HHH} size={88} start={w(4, 'heads')} />
      <EqSplit x={540} y={325} ns={56} parts={[[W('alone:'), w(4, 'alone')], [W('14 flips'), w(4, 'fourteen')], [W('on average'), w(4, 'on')]]} />
      <EqSplit x={150} y={500} size={80} parts={[[T`14 \div 2`, w(5, 'cut')], [T`= 7`, w(5, 'half')]]} />
      <Chip x={340} y={185} start={w(5, 'doesn\'t')} color={RED} soft size={60}>✗</Chip>
      <Label x={150} y={660} center={false} size={52} weight={900} color={RED} start={w(5, 'doesn\'t')}>a second pattern needn't halve it</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; y: number; m1?: number; m2?: number; m3?: number }> = ({ w, sz, y, m1 = INF, m2 = INF, m3 = INF }) => (
  <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>
    Now the game stops at {mk(m1, 'HHH')} or {mk(m2, 'HTT')}. What is the {mk(m3, 'expected number of flips')}?
  </div>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={230} w={1800} sz={56} m1={wd(scene, 0, 'heads')} m2={wd(scene, 0, 'heads', 3)} m3={wd(scene, 1, 'expected')} />
    <TPill x={300} y={500} letters={HHH} size={110} start={wd(scene, 0, 'heads')} />
    <TPill x={850} y={500} letters={HTT} size={110} start={wd(scene, 0, 'heads', 3)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={-30} color={GRN} size={50}>Your turn!</Chip>
    <VCard y={220} w={1240} sz={48} />
    <TPill x={100} y={560} letters={HHH} size={88} start={-30} />
    <TPill x={480} y={560} letters={HTT} size={88} start={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const end = lineEnd(scene, 6);
  const RX = 720;
  const ay = 590; // y box top
  return (
    <>
      <Win from={0} to={L1}>
        <TPill x={100} y={190} letters={HHH} size={110} start={0} />
        <TPill x={100} y={370} letters={HTT} size={110} start={0} />
        <Coin k="T" x={700} y={300} size={120} start={w(0, 'wait')} dim={0.3} />
        <Coin k="T" x={840} y={300} size={120} start={w(0, 'wait', 0) + 6} dim={0.3} />
        <Coin k="H" x={980} y={300} size={120} start={w(0, 'first')} glowFrom={w(0, 'heads', 1)} />
        <EqSplit x={700} y={500} ns={64} parts={[[W('first H:'), w(0, 'first')], [W('2 flips'), w(0, 'two')]]} />
      </Win>
      <Win from={L1} to={INF}>
        <SBox x={150} y={150} pair="H" letter="w" letterAt={w(1, 'w')} start={w(1, 'after')} glowFrom={w(2, 'w')} glowTo={w(2, 'z', 1)} />
        <SBox x={150} y={370} pair="HH" letter="z" letterAt={w(1, 'z')} start={w(1, 'let')} glowFrom={w(2, 'z', 1)} glowTo={at(scene, 3)} />
        <SBox x={150} y={ay - 20} pair="HT" letter="y" letterAt={w(1, 'y')} start={w(1, 'let', 1)} glowFrom={at(scene, 3)} glowTo={at(scene, 4)} />
      </Win>
      <GEdge2 end={at(scene, 4)} t={w(3, 'tails', 1)} h={w(3, 'goes')} strip={w(3, 'heads', 1)} ay={ay - 20} />
      <EqSplit x={RX} y={120} size={52} parts={[[T`${vc('w')} =`, w(2, 'w')], [T`1 +`, w(2, 'one')], [T`\dfrac{1}{2}`, w(2, 'half')], [vc('z'), w(2, 'z')], [T`+ \dfrac{1}{2}`, w(2, 'plus', 1)], [vc('y'), w(2, 'y')]]} />
      <EqSplit x={RX} y={260} size={52} parts={[[T`${vc('z')} =`, w(2, 'z', 1)], [T`1 +`, w(2, 'one', 1)], [T`\dfrac{1}{2}`, w(2, 'half', 2)], [vc('y'), w(2, 'y', 1)]]} />
      <EqSplit x={RX} y={400} size={52} parts={[[T`${vc('y')} =`, w(3, 'y')], [T`1 +`, w(3, 'one')], [T`\dfrac{1}{2}`, w(3, 'half')], [vc('w'), w(3, 'w', 1)]]} />
      <EqSplit x={RX} y={540} size={52} parts={[[T`${vc('w')} = \dfrac{3}{2} + \dfrac{3}{4}${vc('y')}`, w(4, 'box')]]} />
      <EqSplit x={RX} y={680} size={52} parts={[[T`${vc('w')} =`, w(4, 'w')], [T`\dfrac{9}{4}`, w(4, 'nine')], [T`+ \dfrac{3}{8}`, w(4, 'three')], [vc('w'), w(4, 'w', 1)]]} />
      <EqSplit x={1330} y={240} size={60} parts={[[T`${vc('w')} =`, w(5, 'w')], [T`\dfrac{18}{5}`, w(5, 'eighteen')]]} />
      <EqSplit x={1330} y={415} size={60} parts={[[T`2`, w(5, 'two')], [T`+ \dfrac{18}{5}`, w(5, 'flips')], [T`= \;?`, w(5, 'answer')]]} />
      <EqSplit x={1330} y={605} size={96} parts={[[T`\dfrac{28}{5}`, w(6, 'five')]]} lastColor={OK} />
      <Confetti x={1550} y={650} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};
/** The y box's two arrows: tails stops, heads goes back to w (strip H T H, only the last H lit). */
const GEdge2: React.FC<{ t: number; h: number; strip: number; end: number; ay: number }> = ({ t, h, strip, end, ay }) => (
  <>
    <Arr pts={[352, ay + 95, 470, ay + 95]} start={t} color={TC} />
    <Label x={411} y={ay + 106} start={t + 4} size={48} weight={900} color={TC}>T ½</Label>
    <Chip x={480} y={ay + 62} start={t + 10} color={OK} size={48}>STOP</Chip>
    <Arr pts={[352, ay + 30, 357, 245]} curve={`M 352 ${ay + 30} C 540 ${ay + 30}, 540 245, 357 245`} ang={180} start={h} color={GRN} />
    <Label x={560} y={420} start={h + 4} size={48} weight={900} color={GRN}>H ½</Label>
    <Coin k="H" x={1400} y={130} size={88} start={strip} end={end} dim={0.35} />
    <Coin k="T" x={1500} y={130} size={88} start={strip} end={end} dim={0.35} />
    <Coin k="H" x={1600} y={130} size={88} start={strip + 6} end={end} glowFrom={strip + 6} />
    <Label x={1400} y={235} center={false} start={strip + 12} end={end} size={48} weight={900} color={AMB}>back to w</Label>
  </>
);

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const g = w(0, 'box');
  return (
    <>
      <EqSplit x={100} y={220} ns={64} parts={[[W('Game stops on a pattern'), w(0, 'stops')]]} />
      <EqSplit x={100} y={340} ns={64} parts={[[W('→ one box per ending'), w(0, 'give')]]} />
      <EqSplit x={100} y={460} ns={64} parts={[[W('→ one equation per box'), w(0, 'write')]]} />
      {BOXES.map(([pair, v], k) => (
        <SBox key={v} x={1130 + (k % 3) * 230} y={230 + Math.floor(k / 3) * 180} pair={pair} letter={v} letterAt={g + k * 8} start={g + k * 8} tag={k === 0 ? 'start' : undefined} />
      ))}
      <SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-key': Key,
  'sol1-boxes': Boxes,
  'sol1-eqs': Eqs,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two stop patterns and a row of flips ending in a "?". No answer, no choices.
const TP: React.FC<{ letters: K[] }> = ({ letters }) => (
  <div style={{ display: 'flex', gap: 8, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 60, padding: '8px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
    {letters.map((k, i) => <CoinView key={i} k={k} size={80} />)}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['When', 'Does It', <span key="s" style={{ color: '#ef4343' }}>Stop?</span>]}>
    <div style={{ width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
      <div style={{ display: 'flex', gap: 14 }}>
        <TP letters={HHH} />
        <TP letters={THT} />
      </div>
      <div style={{ background: '#ef4343', color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 64, fontWeight: 900, marginTop: -24, marginBottom: -24 }}>STOP</div>
      <div style={{ display: 'flex', gap: 8 }}>
        {(['T', 'T', 'H', 'H', 'T', '?'] as K[]).map((k, i) => <CoinView key={i} k={k} size={96} style={i === 5 ? { transform: 'rotate(-14deg)' } : undefined} />)}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
